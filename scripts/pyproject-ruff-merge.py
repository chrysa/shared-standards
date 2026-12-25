#!/usr/bin/env python3
"""Idempotently merge the canonical Ruff rule set into a repo's pyproject.toml.

The standards block mechanises its code-quality rules through Ruff, but the fleet
has no distributable Ruff config: `ruff.toml` is forbidden, every setting lives in
`[tool.ruff]` of the repo's own `pyproject.toml`. So the rule set cannot be copied
as a file — it has to be merged into a table that already carries repo-specific
tuning. That is this script.

Union by rule code, appended to `[tool.ruff.lint] select`. Existing entries win and
are never reordered, removed, or reformatted; `ignore` and repo-owned `per-file-ignores`
are left untouched — with one exception: the canonical test-ignore that a high-volume
rule requires to be armable (see CANONICAL_TEST_IGNORES). Running it twice is a no-op.

The default set is LOT 1 — the structural, low-volume rules measured as armable
fleet-wide (see the standards block: complexity, dead branches, obvious perf traps).
It now also arms PLR2004 (magic values) paired with its tests exemption: 86% of the
~2519 fleet findings were in tests (shared-standards#272, re-measured 2026-08-29), so
exempting `tests/**` leaves ~350 src findings as the tracked `no hardcoded constants`
extraction backlog. RUF001 (ambiguous unicode, fires on French prose) stays excluded.

Usage: pyproject-ruff-merge.py <pyproject.toml> [--check] [--rules C901,PERF401]
  --check  : exit 1 if any canonical rule is missing (no write), listing them.
  --rules  : comma list overriding the canonical set.
Exit: 0 ok / 1 drift (with --check) or error.
"""

from __future__ import annotations

import re
import sys
import tomllib
from pathlib import Path

# LOT 1 — armable now. Each code is a structural signal the standards block already
# demands in prose; volumes measured over 65 repos on 2026-07-31.
CANONICAL_RULES: tuple[str, ...] = (
    "C901",  # complex-structure — the `complexity <= 10` gate
    "PERF203",  # try-except-in-loop
    "PERF401",  # manual-list-comprehension
    "PLR0402",  # manual-from-import
    "PLR0911",  # too-many-return-statements
    "PLR0912",  # too-many-branches
    "PLR0915",  # too-many-statements — the `max function lines` gate's cousin
    "PLR1714",  # repeated-equality-comparison — the dispatch-ladder smell
    "PLR1730",  # if-stmt-min-max
    "PLR5501",  # collapsible-else-if
    "RUF005",  # collection-literal-concatenation
    "RUF006",  # asyncio-dangling-task
    "RUF007",  # zip-instead-of-pairwise
    "RUF009",  # function-call-in-dataclass-default-argument
    "RUF012",  # mutable-class-default — sibling of the mutable-default hook
    "RUF013",  # implicit-optional
    "RUF022",  # unsorted-dunder-all
    "RUF043",  # pytest-raises-ambiguous-pattern
    "RUF059",  # unused-unpacked-variable
    "RUF100",  # unused-noqa — autofixable, keeps suppressions honest
    "PLR2004",  # magic-value-comparison — the `no hardcoded constants` gate; tests/** exempt (see CANONICAL_TEST_IGNORES)
    # LOT 2 — native replacements for the chrysa/pre-commit-tools hooks deprecated in
    # favour of Ruff (see pre-commit-tools DEPRECATIONS.md). Legacy `# <hook>: disable`
    # comments are rewritten to `# noqa: <code>` by migrate-deprecated-hook-comments.py.
    "T100",  # debugger — replaces debugger-detection
    "T203",  # p-print — replaces python-pprint-detection; tests exempt
    "E722",  # bare-except — replaces no-bare-except
    "B006",  # mutable-argument-default — replaces python-mutable-default
    "LOG015",  # root-logger-call — replaces python-logger-detection
    "ASYNC210",  # blocking HTTP call in async — replaces no-sync-in-async
    "ASYNC212",  # blocking httpx call in async
    "ASYNC220",  # subprocess in async
    "ASYNC221",  # run-process in async
    "ASYNC222",  # wait-for-process in async
    "ASYNC230",  # blocking open() in async
    "ASYNC251",  # time.sleep in async
)

# The one per-file-ignore this distributor manages: high-volume rules whose findings
# in tests are legitimate (HTTP status codes, fixtures) and must not gate CI. Measured
# 2026-08-29 (shared-standards#272): 86% of PLR2004's ~2519 fleet findings live in
# tests, so arming it fleet-wide requires exempting them here — the remaining ~350 src
# findings are the tracked `no hardcoded constants` extraction backlog. Every other
# per-file-ignore is repo-owned and left untouched.
# T201/T203 join it: the print hooks they replace always excluded tests (T201 is only
# managed once armed — see DELIBERATELY_EXCLUDED).
CANONICAL_TEST_IGNORES: dict[str, tuple[str, ...]] = {
    "**/tests/**": ("PLR2004", "T201", "T203"),
    "**/test_*.py": ("PLR2004", "T201", "T203"),
    "**/conftest.py": ("PLR2004", "T201", "T203"),
}

# Rules the `PLR*`/`RUF` shorthand in the standards block would imply, excluded on
# purpose. Named here so the decision is visible at the point of distribution rather
# than only in an issue — see STANDARDS.chrysa.md, *known anti-patterns*.
DELIBERATELY_EXCLUDED: dict[str, str] = {
    "T201": (
        "print — 1866 findings on 64 repos (2026-11-06; scripts/ 736, src/ 337, functional/ 220): "
        "the python-print-detection hook only ever saw changed files. It stays the gate until "
        "that backlog is cleared, then T201 joins LOT 2 and the hook is pruned"
    ),
    "RUF001": "ambiguous-unicode — 493 findings on 4 repos, all French prose; arm locally with allowed-confusables",
}

# Canonical files DISTRIBUTED into every consumer (not repo-authored): the standards
# console's `scripts/quality_gate.py` and the `.claude/` tooling (ape hook, generated
# rules). They already sit in the pre-commit top-level `exclude:` so CI is green — but a
# bare `ruff check .` (run outside pre-commit) does not honour that exclude and re-flags
# them fleet-wide. Mirroring the exclude into `[tool.ruff] extend-exclude` aligns
# ruff-direct with the gate, so the canonical copies stop counting as repo debt.
CANONICAL_EXTEND_EXCLUDE: tuple[str, ...] = (".claude", "scripts/quality_gate.py")

_SELECT_RE = re.compile(
    r"(?P<head>^select\s*=\s*\[)(?P<body>.*?)(?P<tail>^\s*\])", re.DOTALL | re.MULTILINE
)


def _lint_table(data: dict) -> dict:
    return data.get("tool", {}).get("ruff", {}).get("lint", {})


def selected_rules(data: dict) -> list[str]:
    """Return the codes already selected, whichever table style the repo uses."""
    lint = _lint_table(data)
    if "select" in lint:
        return list(lint["select"])
    # Pre-0.2 layout: select sat directly under [tool.ruff].
    return list(data.get("tool", {}).get("ruff", {}).get("select", []))


# A Ruff selector is a linter prefix (`A`, `ASYNC`, `T20`) optionally followed by the
# start of a rule number, so `A` (flake8-builtins) does not cover `ASYNC210`. A plain
# string prefix test would read it as covered. `PL` is the one linter prefix shorter
# than the letters of its codes (PLC/PLE/PLR/PLW). Unknown cases fail closed.
_CODE_LETTERS_RE = re.compile(r"[A-Z]+")
_MULTI_LETTER_LINTERS = frozenset({"PL"})


def selector_covers(code: str, selector: str) -> bool:
    """Whether a Ruff select/ignore selector covers the code."""
    if selector == "ALL":
        return True
    if not code.startswith(selector):
        return False
    letters = _CODE_LETTERS_RE.match(code)
    return (
        letters is None
        or len(selector) >= len(letters.group(0))
        or selector in _MULTI_LETTER_LINTERS
    )


def missing_rules(data: dict, rules: tuple[str, ...]) -> list[str]:
    """Return canonical codes absent from the target, preserving canonical order.

    Ruff selectors are prefixes: a repo selecting `RUF` already enforces `RUF100`,
    and `ALL` enforces everything. Adding the individual code on top would be pure
    noise, so a selector covering the code counts as present.
    """
    current = set(selected_rules(data))
    if "ALL" in current:
        return []
    return [
        rule for rule in rules if not any(selector_covers(rule, sel) for sel in current)
    ]


def _section_span(text: str, header: str) -> tuple[int, int] | None:
    """Return the [start, end) offsets of a TOML table body, or None if absent."""
    match = re.search(rf"^\[{re.escape(header)}\]\s*$", text, re.MULTILINE)
    if match is None:
        return None
    start = match.end()
    nxt = re.search(r"^\[", text[start:], re.MULTILINE)
    return (start, start + nxt.start() if nxt else len(text))


def _with_trailing_comma(body: str) -> str:
    """Close the last entry with a comma, without writing it inside a comment.

    `"F",  # pyflakes` already ends the entry; naively appending a comma to the
    stripped body would produce `# pyflakes,` — valid TOML, corrupted comment.
    """
    lines = body.rstrip("\n").split("\n")
    for index in range(len(lines) - 1, -1, -1):
        code = lines[index].split("#", 1)[0].rstrip()
        if not code:
            continue  # blank or comment-only line: keep looking upwards
        if code.endswith((",", "[")):
            break
        comment = lines[index][len(lines[index].split("#", 1)[0]) :]
        lines[index] = f"{code}," + (f"  {comment.strip()}" if comment.strip() else "")
        break
    return "\n".join(lines)


def _append_to_select(section: str, rules: list[str]) -> str | None:
    """Add the missing codes to an existing `select = [...]` array.

    Both array styles occur in the fleet: one entry per line (the common shape,
    often with a trailing comment per code) and a single-line `["E", "F"]`. The
    array's own layout is kept — a one-line array stays one line.
    """
    opening = re.search(r"^select\s*=\s*\[", section, re.MULTILINE)
    if opening is None:
        return None
    closing = section.find("]", opening.end())
    if closing == -1:
        return None
    body = section[opening.end() : closing]

    if "\n" not in body:
        inline = body.strip()
        prefix = (
            f"{inline}, "
            if inline and not inline.endswith(",")
            else f"{inline} "
            if inline
            else ""
        )
        added = ", ".join(f'"{rule}"' for rule in rules)
        return section[: opening.end()] + prefix + added + section[closing:]

    body = _with_trailing_comma(body)
    indent_match = re.search(r"\n(\s+)\S", body)
    indent = indent_match.group(1) if indent_match else "    "
    added = "".join(f'\n{indent}"{rule}",' for rule in rules)
    closing_indent = re.search(r"\n([ \t]*)$", body)
    tail = f"\n{closing_indent.group(1)}" if closing_indent else "\n"
    return (
        section[: opening.end()] + body.rstrip("\n") + added + tail + section[closing:]
    )


def merge(text: str, rules: list[str]) -> str:
    """Return `text` with every rule in `rules` present in the Ruff select list."""
    if not rules:
        return text
    span = _section_span(text, "tool.ruff.lint")
    if span is not None:
        start, end = span
        merged = _append_to_select(text[start:end], rules)
        if merged is not None:
            return text[:start] + merged + text[end:]
        block = "select = [\n" + "".join(f'    "{rule}",\n' for rule in rules) + "]\n"
        return text[:start] + "\n" + block + text[start:end].lstrip("\n") + text[end:]
    block = (
        "\n[tool.ruff.lint]\nselect = [\n"
        + "".join(f'    "{rule}",\n' for rule in rules)
        + "]\n"
    )
    if not text.endswith("\n"):
        text += "\n"
    return text + block


def _current_ignores(data: dict) -> dict:
    """Return the repo's per-file-ignores mapping, whichever table style it uses."""
    lint = _lint_table(data)
    if "per-file-ignores" in lint:
        return dict(lint["per-file-ignores"])
    return dict(data.get("tool", {}).get("ruff", {}).get("per-file-ignores", {}))


def missing_test_ignores(
    data: dict, rules: tuple[str, ...] = CANONICAL_RULES
) -> dict[str, list[str]]:
    """Return, per canonical glob, the codes not yet ignored there (canonical order).

    A glob absent from the repo, or present without the code, needs the code added.
    A glob that already lists the code (or a covering prefix) counts as present.
    Only codes of the active rule set are managed: an ignore is the companion of an
    armed rule, so a --rules= override leaves the ignores of unarmed codes alone.
    """
    current = _current_ignores(data)
    out: dict[str, list[str]] = {}
    for glob, codes in CANONICAL_TEST_IGNORES.items():
        have = set(current.get(glob, []))
        need = [
            c
            for c in codes
            if c in rules and not any(selector_covers(c, sel) for sel in have)
        ]
        if need:
            out[glob] = need
    return out


def _ensure_ignores(text: str, missing: dict[str, list[str]]) -> str:
    """Idempotently add the canonical test-ignores, touching no other ignore entry."""
    if not missing:
        return text
    # Prefer an existing per-file-ignores table (new-style, then pre-0.2 layout).
    for header in ("tool.ruff.lint.per-file-ignores", "tool.ruff.per-file-ignores"):
        span = _section_span(text, header)
        if span is None:
            continue
        start, end = span
        section = text[start:end]
        appended: list[str] = []
        for glob, codes in missing.items():
            row = re.search(
                rf'^"{re.escape(glob)}"\s*=\s*\[(?P<body>.*?)\]',
                section,
                re.MULTILINE | re.DOTALL,
            )
            if row is None:
                # Glob absent: queue a fresh row to append at the end of the table body.
                appended.append(f'"{glob}" = [{", ".join(f'"{c}"' for c in codes)}]')
            else:
                inner = row.group("body").strip()
                prefix = (
                    f"{inner}, "
                    if inner and not inner.rstrip().endswith(",")
                    else f"{inner} "
                    if inner
                    else ""
                )
                section = (
                    section[: row.start("body")]
                    + prefix
                    + ", ".join(f'"{c}"' for c in codes)
                    + section[row.end("body") :]
                )
        if appended:
            section = section.rstrip("\n") + "\n" + "\n".join(appended) + "\n"
        return text[:start] + section + text[end:]
    # No table at all: append a canonical new-style one.
    block = "\n[tool.ruff.lint.per-file-ignores]\n" + "".join(
        f'"{glob}" = [{", ".join(f'"{c}"' for c in codes)}]\n'
        for glob, codes in missing.items()
    )
    if not text.endswith("\n"):
        text += "\n"
    return text + block


def missing_extend_exclude(data: dict) -> list[str]:
    """Return canonical exclude paths absent from `[tool.ruff] extend-exclude`."""
    have = set(data.get("tool", {}).get("ruff", {}).get("extend-exclude", []))
    return [path for path in CANONICAL_EXTEND_EXCLUDE if path not in have]


def _ensure_extend_exclude(text: str, missing: list[str]) -> str:
    """Idempotently add the canonical excludes to `[tool.ruff] extend-exclude`.

    Handles the three shapes seen in the fleet: an inline array, a multi-line array,
    and no key/table at all. Touches no existing entry.
    """
    if not missing:
        return text
    added = ", ".join(f'"{path}"' for path in missing)
    span = _section_span(text, "tool.ruff")
    if span is not None:
        start, end = span
        section = text[start:end]
        opening = re.search(r"^extend-exclude\s*=\s*\[", section, re.MULTILINE)
        if opening is not None:
            closing = section.find("]", opening.end())
            body = section[opening.end() : closing]
            if "\n" not in body:
                inner = body.strip()
                prefix = (
                    f"{inner}, "
                    if inner and not inner.endswith(",")
                    else f"{inner} "
                    if inner
                    else ""
                )
                section = section[: opening.end()] + prefix + added + section[closing:]
            else:
                body = _with_trailing_comma(body)
                indent_match = re.search(r"\n(\s+)\S", body)
                indent = indent_match.group(1) if indent_match else "    "
                extra = "".join(f'\n{indent}"{path}",' for path in missing)
                closing_indent = re.search(r"\n([ \t]*)$", body)
                tail = f"\n{closing_indent.group(1)}" if closing_indent else "\n"
                section = (
                    section[: opening.end()]
                    + body.rstrip("\n")
                    + extra
                    + tail
                    + section[closing:]
                )
            return text[:start] + section + text[end:]
        # [tool.ruff] exists without the key — add it right under the header.
        return (
            text[:start]
            + f"\nextend-exclude = [{added}]\n"
            + text[start:end].lstrip("\n")
            + text[end:]
        )
    # No bare [tool.ruff] table — insert one before the first [tool.ruff…] table, else append.
    block = f"[tool.ruff]\nextend-exclude = [{added}]\n\n"
    first = re.search(r"^\[tool\.ruff", text, re.MULTILINE)
    if first is not None:
        return text[: first.start()] + block + text[first.start() :]
    if not text.endswith("\n"):
        text += "\n"
    return text + "\n" + block


def _resolve_target(argv: list[str]) -> Path | None:
    """The single positional argument, or None when the usage is wrong."""
    args = [a for a in argv if not a.startswith("--")]
    if len(args) != 1:
        sys.stderr.write(__doc__ or "")
        return None
    target = Path(args[0])
    if not target.is_file():
        sys.stderr.write(f"{target}: not found\n")
        return None
    return target


def _resolve_rules(argv: list[str]) -> tuple[str, ...]:
    """The canonical set, unless --rules= overrides it."""
    for arg in argv:
        if arg.startswith("--rules="):
            return tuple(
                code.strip() for code in arg.split("=", 1)[1].split(",") if code.strip()
            )
    return CANONICAL_RULES


def main(argv: list[str]) -> int:
    target = _resolve_target(argv)
    if target is None:
        return 2
    rules = _resolve_rules(argv)

    text = target.read_text(encoding="utf-8")
    try:
        data = tomllib.loads(text)
    except tomllib.TOMLDecodeError as exc:
        sys.stderr.write(f"{target}: invalid TOML — {exc}\n")
        return 2

    missing = missing_rules(data, rules)
    # Canonical test-ignores are companions of armed rules (PLR2004, T201, T203); only
    # the codes of the active set are managed.
    ignores = missing_test_ignores(data, rules)
    excludes = missing_extend_exclude(data)
    if "--check" in argv:
        problems = []
        if missing:
            problems.append(f"missing Ruff rules: {', '.join(missing)}")
        if ignores:
            problems.append(f"missing test-ignores: {', '.join(ignores)}")
        if excludes:
            problems.append(f"missing extend-exclude: {', '.join(excludes)}")
        if problems:
            sys.stderr.write(f"{target}: " + "; ".join(problems) + "\n")
            return 1
        return 0
    if not missing and not ignores and not excludes:
        return 0
    return _write_merged(target, text, missing, ignores, excludes)


def _write_merged(
    target: Path,
    text: str,
    missing: list[str],
    ignores: dict[str, list[str]],
    excludes: list[str],
) -> int:
    """Merge missing codes + test-ignores + canonical excludes, refusing invalid TOML."""
    merged = _ensure_extend_exclude(
        _ensure_ignores(merge(text, missing), ignores), excludes
    )
    try:
        tomllib.loads(merged)
    except tomllib.TOMLDecodeError as exc:  # never hand back a broken pyproject
        sys.stderr.write(f"{target}: merge would produce invalid TOML — {exc}\n")
        return 2
    target.write_text(merged, encoding="utf-8")
    parts = []
    if missing:
        parts.append(", ".join(missing))
    if ignores:
        parts.append("test-ignores " + ", ".join(ignores))
    if excludes:
        parts.append("extend-exclude " + ", ".join(excludes))
    sys.stdout.write(f"{target}: added {'; '.join(parts)}\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
