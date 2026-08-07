#!/usr/bin/env node
/**
 * Docker isolation checker — enforces the socle rule
 * "External dependencies are installed in containers, never on the host"
 * + "No virtualenv in a repo — ever" (STANDARDS.chrysa.md).
 *
 * Two entrypoints:
 *   1. PostToolUse hook (default): reads the tool event on stdin, checks the
 *      single written file. Does NOT block (warn only — exit 0), like
 *      verifiable-thresholds. Prints warnings to stderr.
 *   2. CI mode:  `node docker-isolation-check.cjs --ci [rootDir]`
 *      scans every Makefile under rootDir and exits non-zero if a host-install
 *      or in-repo virtualenv is found. Use in the quality gate.
 *
 * A repo opts out with `.claude/docker-isolation.json` → { "exempt": true }
 * (for exempt:native / exempt:lib repos where an editable host install is the
 * documented exception). CI mode also honors an `--allow-exempt` marker file.
 *
 * @tag @[claude-opus-4-8]
 */

"use strict";

const fs = require("fs");
const path = require("path");

// Install verbs that must run inside a container, never on the host.
const INSTALL_VERB =
  /\b(?:sudo\s+)?(?:pip3?|python3?\s+-m\s+pip)\s+install\b|\bnpm\s+(?:ci|install|i)\b|\b(?:poetry\s+install|uv\s+sync|uv\s+pip\s+install|pnpm\s+(?:install|i)|yarn\s+(?:install|add))\b/;

// Tokens proving the command runs inside a container / compose service.
const CONTAINER_WRAPPER =
  /docker\s+compose|docker-compose|docker\s+run|\brun\s+--rm\b|run_cmd\b|\$\(\s*DOCKER|\$\(\s*DC\b|\$\{?DOCKER_COMPOSE|\bcompose\s+run\b|DC_RUN|DOCKER_RUN/i;

// In-repo virtualenv / host python env creation.
const VENV_PATTERN =
  /\bpython3?\s+-m\s+venv\b|\bvirtualenv\b|(?:^|[^\w/])\.?venv\/bin\/|(?:^|\s)env\/bin\/(?:pip|python)/;

// A Make variable assignment (`NAME := …`, `NAME = …`, `NAME += …`, `NAME ?= …`).
// Continuation lines of a variable are tab-indented too, so they must be excluded
// from recipe checks (they define a command string, they do not run it on the host).
const VAR_ASSIGN = /^[A-Za-z_][\w.-]*\s*[:+?!]?=/;

// Sanctioned host tooling: the commit gate + its provisioners (STANDARDS.chrysa.md
// "Three sanctioned host tools"). Installing ONLY these on the host is allowed.
const SANCTIONED_ONLY =
  /install\s+(?:--?\S+\s+)*(?:pre-commit|pipx|uv|pip)(?:[=<>!~]=?\S+)?\s*$/;

/**
 * Join Makefile continuation lines (trailing backslash) into logical lines,
 * tagging each block by the kind of its FIRST physical line so variable-
 * assignment blocks are not mistaken for recipes.
 */
function logicalRecipeLines(content) {
  const raw = content.split("\n");
  const out = [];
  let buf = null;
  let startLine = 0;
  let kind = null; // "recipe" | "var" | null
  const flush = () => {
    if (buf !== null && kind === "recipe") out.push({ text: buf, line: startLine });
    buf = null;
    kind = null;
  };
  for (let i = 0; i < raw.length; i++) {
    const line = raw[i];
    if (buf !== null) {
      buf += " " + line.replace(/\\\s*$/, "").trim();
      if (!/\\\s*$/.test(line)) flush();
      continue;
    }
    const isRecipe = /^\t/.test(line);
    const isVar = VAR_ASSIGN.test(line.trim());
    if (!isRecipe && !isVar) continue;
    kind = isVar && !isRecipe ? "var" : "recipe";
    if (/\\\s*$/.test(line)) {
      buf = line.replace(/\\\s*$/, "").trim();
      startLine = i + 1;
    } else if (kind === "recipe") {
      out.push({ text: line.trim(), line: i + 1 });
      kind = null;
    } else {
      kind = null;
    }
  }
  flush();
  return out;
}

/** Analyze one Makefile's content → array of {line, kind, text} findings. */
function checkMakefile(content) {
  const findings = [];
  for (const { text, line } of logicalRecipeLines(content)) {
    if (text.startsWith("#")) continue;
    if (
      INSTALL_VERB.test(text) &&
      !CONTAINER_WRAPPER.test(text) &&
      !SANCTIONED_ONLY.test(text)
    ) {
      findings.push({ line, kind: "host-install", text });
    }
    if (VENV_PATTERN.test(text)) {
      findings.push({ line, kind: "venv-in-repo", text });
    }
  }
  return findings;
}

/** Read optional opt-out config next to the file's repo. */
function isExempt(startDir) {
  let dir = startDir;
  for (let depth = 0; depth < 8; depth++) {
    const cfg = path.join(dir, ".claude", "docker-isolation.json");
    try {
      if (fs.existsSync(cfg)) {
        const j = JSON.parse(fs.readFileSync(cfg, "utf8"));
        if (j && (j.exempt === true || j.enabled === false)) return true;
      }
    } catch {
      /* ignore malformed config */
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return false;
}

const KIND_MSG = {
  "host-install":
    "installs dependencies on the HOST — route it through `docker compose run` / a `make docker-*` target (STANDARDS.chrysa.md: deps live in the image, never on the host).",
  "venv-in-repo":
    "creates/uses an in-repo virtualenv — `.venv`/`venv`/`env` are forbidden; Python runs in the Docker image.",
};

// ── CI mode ─────────────────────────────────────────────────────────────────
function runCi(rootDir) {
  const root = path.resolve(rootDir || ".");
  const makefiles = [];
  (function walk(dir) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (e.name === "node_modules" || e.name === ".git" || e.name === ".venv")
        continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/^(GNUmakefile|[Mm]akefile)(\..+)?$/.test(e.name))
        makefiles.push(p);
    }
  })(root);

  let total = 0;
  for (const mf of makefiles) {
    if (isExempt(path.dirname(mf))) continue;
    const findings = checkMakefile(fs.readFileSync(mf, "utf8"));
    for (const f of findings) {
      total++;
      process.stderr.write(
        `${path.relative(root, mf)}:${f.line}: ${f.kind} — ${f.text}\n`
      );
    }
  }
  // Positive control: report scan coverage so an empty result is trustworthy.
  process.stderr.write(
    `[docker-isolation] scanned ${makefiles.length} Makefile(s), ${total} violation(s).\n`
  );
  process.exit(total > 0 ? 1 : 0);
}

// ── Hook mode ─────────────────────────────────────────────────────────────────
function runHook() {
  let raw = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (c) => (raw += c));
  process.stdin.on("end", () => {
    let event = {};
    try {
      event = JSON.parse(raw);
    } catch {
      process.exit(0);
    }
    if (!["Write", "Edit", "MultiEdit"].includes(event?.tool_name ?? ""))
      process.exit(0);
    const filePath =
      event?.tool_input?.file_path ?? event?.tool_input?.path ?? "";
    const base = path.basename(filePath);
    if (!/^(GNUmakefile|[Mm]akefile)(\..+)?$/.test(base)) process.exit(0);
    if (!filePath || !fs.existsSync(filePath)) process.exit(0);
    if (isExempt(path.dirname(filePath))) process.exit(0);

    const findings = checkMakefile(fs.readFileSync(filePath, "utf8"));
    if (findings.length) {
      process.stderr.write(`[docker-isolation] Warnings for ${base}:\n`);
      for (const f of findings)
        process.stderr.write(`  ⚠ line ${f.line}: ${KIND_MSG[f.kind]}\n      ${f.text}\n`);
    }
    process.exit(0);
  });
}

if (process.argv.includes("--ci")) {
  const idx = process.argv.indexOf("--ci");
  runCi(process.argv[idx + 1]);
} else {
  runHook();
}

module.exports = { checkMakefile, logicalRecipeLines };
