#!/usr/bin/env bash
# apply-repo-standard.sh · Apply the FULL chrysa repo standard to a repo.
# Source: chrysa/shared-standards/scripts/apply-repo-standard.sh
#
# Composes, idempotently:
#   1. Hygiene files   .editorconfig, .gitattributes, CONTRIBUTING.md, LICENSE (public only)
#   1b. Governance     .github/CODEOWNERS (create-if-absent)
#   2. Stack CI        .github/workflows/ci.yml from workflows/ci-{python,node}.yml (+ token sub)
#   3. Pre-commit      merge Full §8 baseline into .pre-commit-config.yaml (scripts/pre-commit-merge.py)
#   3b. Ruff rules     merge the canonical LOT 1 selection into pyproject.toml (scripts/pyproject-ruff-merge.py)
#   4. Process layer   delegates to apply-ci-process.sh (process workflows + dependabot + github-config)
#
# Token substitution for CI (auto-detected, override via env):
#   PACKAGE, SOURCES, TESTS, REPO_NAME, PROJECT_KEY
#
# Usage:
#   bash apply-repo-standard.sh <repo_path>          # one repo
#   bash apply-repo-standard.sh --all                # all status:dev repos in repos.yml
#   bash apply-repo-standard.sh --dry-run <path>     # preview, no writes
#   bash apply-repo-standard.sh --check <path>       # report pre-commit drift only
#
# Exit: 0 ok · 1 error · 2 repo absent
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
STD_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
CHRYSA_ROOT="${CHRYSA_ROOT:-$(cd "$STD_ROOT/.." && pwd)}"
TPL="$STD_ROOT/templates"
WF="$STD_ROOT/workflows"
REPOS_YML="$STD_ROOT/repos.yml"
YEAR="${YEAR:-2026}"

DRY_RUN=false
CHECK=false
TARGET_ALL=false
NO_CI=false
TARGET_REPO=""

for arg in "$@"; do
    case "$arg" in
        --dry-run) DRY_RUN=true ;;
        --check)   CHECK=true ;;
        --all)     TARGET_ALL=true ;;
        --no-ci)   NO_CI=true ;;
        -h|--help) sed -n '2,30p' "$0" | sed 's/^# \?//'; exit 0 ;;
        *)         [[ -z "$TARGET_REPO" ]] && TARGET_REPO="$arg" ;;
    esac
done

log()  { echo "[$(date +%H:%M:%S)] $*"; }
ok()   { echo -e "  \033[32m✓\033[0m $*"; }
warn() { echo -e "  \033[33m⚠\033[0m $*"; }
err()  { echo -e "  \033[31m✗\033[0m $*" >&2; }
info() { echo -e "  \033[34m→\033[0m $*"; }

# repos.yml lookups (flat list of `- name:`/`status:`/`public:` triples).
repo_field() {
    local name="$1" field="$2"
    awk -v n="$name" -v f="$field" '
        $1=="-" && $2=="name:" { cur=$3 }
        cur==n && $1==f":" { print $2; exit }
    ' "$REPOS_YML"
}

repo_is_public() { [[ "$(repo_field "$1" public)" == "true" ]]; }

# Detect the top-level python package dir (has __init__.py, not tests/build/venv).
detect_package() {
    local repo="$1" name; name="${REPO_NAME:-$(basename "$repo")}"
    local d
    for d in "$repo"/*/; do
        d="${d%/}"; local b; b="$(basename "$d")"
        case "$b" in tests|test|build|dist|docs|.*|venv|node_modules) continue ;; *) ;; esac
        [[ -f "$d/__init__.py" ]] && { basename "$d"; return; }
    done
    echo "${name//-/_}"
}

deploy_file() {
    local src="$1" dest="$2"
    if $DRY_RUN; then info "[dry-run] would write $dest"; return; fi
    mkdir -p "$(dirname "$dest")"
    cp "$src" "$dest"
    ok "$(basename "$dest")"
}

deploy_hygiene() {
    local repo="$1" name; name="${REPO_NAME:-$(basename "$repo")}"
    deploy_file "$TPL/.editorconfig"  "$repo/.editorconfig"
    deploy_file "$TPL/.gitattributes" "$repo/.gitattributes"
    if $DRY_RUN; then
        info "[dry-run] would write $repo/CONTRIBUTING.md (REPO_NAME=$name)"
    else
        sed "s/\${REPO_NAME}/$name/g" "$TPL/CONTRIBUTING.md" > "$repo/CONTRIBUTING.md"
        ok "CONTRIBUTING.md"
    fi
    if repo_is_public "$name"; then
        if $DRY_RUN; then
            info "[dry-run] would write $repo/LICENSE (public, MIT, YEAR=$YEAR)"
        else
            sed "s/\${YEAR}/$YEAR/g" "$TPL/LICENSE.mit" > "$repo/LICENSE"
            ok "LICENSE (MIT)"
        fi
    else
        info "private repo · LICENSE skipped"
    fi
}

# The quality gate is a CANONICAL file, not a starter: templates/quality_gate.py is the
# single source of truth and consumers converge on it. Create-if-absent was how 11 repos
# ended up with 11 different parsers, one of which reported a repo at 42% coverage as 85%
# and passed its own gate (shared-standards#274).
#
# A repo that deliberately EXTENDS the gate opts out by carrying the marker below on its
# own copy — an explicit, greppable declaration rather than a hardcoded exception list
# (guideline-checker adds a CommandSpec layer the canonical does not have).
QUALITY_GATE_OPT_OUT="quality-gate: repo-managed"

deploy_quality_gate() {
    local repo="$1" src="$TPL/quality_gate.py" dest="$repo/scripts/quality_gate.py"
    [[ -f "$src" ]] || { warn "template missing: quality_gate.py"; return 0; }
    if [[ -f "$dest" ]] && grep -qF "$QUALITY_GATE_OPT_OUT" "$dest"; then
        info "quality_gate.py: repo-managed (opt-out marker) · left untouched"
        return 0
    fi
    if [[ -f "$dest" ]] && cmp -s "$src" "$dest"; then
        return 0
    fi
    if $DRY_RUN; then info "[dry-run] would sync $dest to the canonical quality gate"; return 0; fi
    mkdir -p "$repo/scripts"
    cp "$src" "$dest"
    ok "quality_gate.py synced to canonical"
}

# The context-file generator is a CANONICAL, DISTRIBUTED script (ADR D-0012): the single
# source of truth is templates/gen_context_files.py; every repo converges on it and runs it
# ON ITSELF to (re)generate handover.md / context-map.json / llms-full.txt / ai-instructions.md
# from its own content. We sync the generator, then run it once so the sync PR also carries
# the freshly-generated files. Vendor-neutral, deterministic, degrades gracefully on a repo
# lacking a README/pyproject/changelog.
deploy_context_files() {
    local repo="$1" src="$TPL/gen_context_files.py" dest="$repo/scripts/gen_context_files.py"
    [[ -f "$src" ]] || { warn "template missing: gen_context_files.py"; return 0; }
    if $DRY_RUN; then info "[dry-run] would sync $dest and regenerate the context files"; return 0; fi
    mkdir -p "$repo/scripts"
    if ! { [[ -f "$dest" ]] && cmp -s "$src" "$dest"; }; then
        cp "$src" "$dest"
        ok "gen_context_files.py synced to canonical"
    fi
    if python3 "$dest" >/dev/null 2>&1; then
        ok "context files regenerated (handover / context-map / llms-full / ai-instructions)"
    else
        warn "context files: generator run failed · skipped"
    fi
}

# The reference-docs generator is a CANONICAL, DISTRIBUTED script pair (ADR D-0018): the single
# source of truth is templates/gen_docs.py + templates/gen_docs_extractors.py; every repo
# converges on them and runs the generator ON ITSELF so the sync PR also carries the first
# docs/reference output. A repo that has not opted in via project-profile.yml is never blocked
# by a missing generated file (only a stale one), see gen_docs.py. The LF pin for docs/reference
# ships with templates/.gitattributes (deploy_hygiene) so the byte-exact drift check is stable.
deploy_docs_generator() {
    local repo="$1" name src dest
    if $DRY_RUN; then info "[dry-run] would sync gen_docs.py + gen_docs_extractors.py and generate docs/reference"; return 0; fi
    mkdir -p "$repo/scripts"
    for name in gen_docs.py gen_docs_extractors.py; do
        src="$TPL/$name"; dest="$repo/scripts/$name"
        [[ -f "$src" ]] || { warn "template missing: $name"; return 0; }
        if ! { [[ -f "$dest" ]] && cmp -s "$src" "$dest"; }; then
            cp "$src" "$dest"
            ok "$name synced to canonical"
        fi
    done
    local out
    if out=$(cd "$repo" && python3 -m scripts.gen_docs 2>&1); then
        ok "reference docs generated (docs/reference)"
    else
        warn "reference docs: generator run failed · skipped (${out##*$'\n'})"
    fi
}

# Release tooling + repo meta. Create-if-absent only — never clobber an existing
# CHANGELOG (real history), opencode.json, AGENTS.md, etc.
deploy_release_tooling() {
    local repo="$1" name; name="${REPO_NAME:-$(basename "$repo")}"
    local pairs=(
        "CHANGELOG.md:CHANGELOG.md"
        "cliff.toml:cliff.toml"
        "GitVersion.yml:GitVersion.yml"
        "opencode.json:opencode.json"
        "AGENTS.md:AGENTS.md"
    )
    local p src dest
    for p in "${pairs[@]}"; do
        src="$TPL/${p%%:*}"; dest="$repo/${p##*:}"
        [[ -f "$src" ]] || { warn "template missing: $(basename "$src")"; continue; }
        [[ -e "$dest" ]] && continue                       # no clobber
        if $DRY_RUN; then info "[dry-run] would create $dest"; continue; fi
        mkdir -p "$(dirname "$dest")"
        sed "s/\${REPO_NAME}/$name/g" "$src" > "$dest"
        ok "$(basename "$dest") (created)"
    done
}

# Governance files (create-if-absent): CODEOWNERS. Never clobber a hand-tuned one.
deploy_governance() {
    local repo="$1" dest="$repo/.github/CODEOWNERS" src="$TPL/CODEOWNERS"
    [[ -f "$src" ]] || { warn "template missing: CODEOWNERS"; return; }
    [[ -e "$dest" ]] && { info "CODEOWNERS exists · preserved"; return; }
    if $DRY_RUN; then info "[dry-run] would create $dest"; return; fi
    mkdir -p "$(dirname "$dest")"
    cp "$src" "$dest"
    ok "CODEOWNERS (created)"
}

deploy_stack_ci() {
    local repo="$1" name; name="${REPO_NAME:-$(basename "$repo")}"
    local tpl dest="$repo/.github/workflows/ci.yml"
    local pkg sources tests project_key
    # Gap-aware, like deploy_governance (CODEOWNERS) and the Tier-1 process
    # workflows: never clobber an existing ci.yml. Repos hand-tune their CI
    # (extra jobs, deploy, quality gates, secret-scan); re-templating from the
    # generic stack template silently reverts that hygiene on every fleet sync.
    # Bootstrap the template only when a repo has no ci.yml; to intentionally
    # re-template, delete the file first.
    if [[ -e "$dest" ]]; then
        info "ci.yml exists · preserved (never clobber hand-tuned CI)"
        return
    fi
    if [[ -f "$repo/pyproject.toml" ]] || ls "$repo"/requirements*.txt &>/dev/null; then
        tpl="$WF/ci-python.yml"
        pkg="$(detect_package "$repo")"
        tests="tests"; [[ -d "$repo/tests" ]] || tests="tests"
        sources="$pkg $tests"
    elif [[ -f "$repo/package.json" ]]; then
        tpl="$WF/ci-node.yml"
        pkg=""; sources="src"; tests=""
    else
        warn "no python/node stack detected · CI skipped"
        return
    fi
    project_key="${PROJECT_KEY:-chrysa_${name}}"
    if $DRY_RUN; then
        info "[dry-run] would write ci.yml from $(basename "$tpl") (pkg=$pkg key=$project_key)"
        return
    fi
    mkdir -p "$(dirname "$dest")"
    sed -e "s/\${PACKAGE}/$pkg/g" \
        -e "s/\${SOURCES}/$sources/g" \
        -e "s/\${TESTS}/$tests/g" \
        -e "s/\${REPO_NAME}/$name/g" \
        -e "s/\${PROJECT_KEY}/$project_key/g" \
        "$tpl" > "$dest"
    ok "ci.yml ($(basename "$tpl"))"
}

# Comma list of pre-commit stacks for a repo: python,docker,jsts,react,fastapi
# Find a marker file at the repo root OR in a first/second-level subdirectory, skipping
# vendored trees. The fleet's dominant layout puts the app under backend/ or api/, so a
# root-only probe classified those repos as non-Python and their Python hooks were never
# governed (shared-standards #365) — the same root-anchoring mistake as `^tests?/`.
find_marker() {
    local repo="$1" name="$2"
    find "$repo" -maxdepth 3 -name "$name" -not -path '*/node_modules/*' -not -path '*/.git/*' \
        -not -path '*/.venv/*' -not -path '*/vendor/*' -print -quit 2>/dev/null
}

# Comma list of pre-commit stacks for a repo: python,docker,jsts,react,fastapi
detect_pc_stacks() {
    local repo="$1" s="" pkg
    { [[ -n "$(find_marker "$repo" 'pyproject.toml')" ]] || [[ -n "$(find_marker "$repo" 'requirements*.txt')" ]]; } && s+="python,"
    [[ -n "$(find_marker "$repo" 'Dockerfile*')" ]] && s+="docker,"
    pkg="$(find_marker "$repo" 'package.json')"
    if [[ -n "$pkg" ]]; then
        s+="jsts,"
        grep -q '"react"' "$pkg" 2>/dev/null && s+="react,"
    fi
    { grep -riqs --include='pyproject.toml' --include='requirements*.txt' \
        --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.venv \
        'fastapi' "$repo" 2>/dev/null; } && s+="fastapi,"
    echo "${s%,}"
}

merge_precommit() {
    local repo="$1" baseline="$STD_ROOT/.pre-commit-config.yaml"
    local target="$repo/.pre-commit-config.yaml"
    local stacks; stacks="$(detect_pc_stacks "$repo")"
    if [[ ! -f "$target" ]]; then
        deploy_file "$baseline" "$target"
        $DRY_RUN || info "stacks=$stacks · trim non-applicable blocks from copied baseline"
        return
    fi
    if $CHECK; then
        if python3 "$SCRIPT_DIR/pre-commit-merge.py" "$baseline" "$target" --check --stacks "$stacks"; then
            ok "pre-commit §8 compliant (stacks=$stacks)"
        else
            warn "pre-commit drift (stacks=$stacks, see above)"
        fi
        return
    fi
    if $DRY_RUN; then
        python3 "$SCRIPT_DIR/pre-commit-merge.py" "$baseline" "$target" --check --stacks "$stacks" \
            && info "[dry-run] pre-commit already compliant (stacks=$stacks)" \
            || info "[dry-run] would merge missing baseline hooks (stacks=$stacks)"
        return
    fi
    python3 "$SCRIPT_DIR/pre-commit-merge.py" "$baseline" "$target" --stacks "$stacks" && ok "pre-commit merged (stacks=$stacks)"
}

# Ruff's config is per-pyproject and cannot be copied (the standard forbids
# ruff.toml), so the canonical rule set is merged into whichever pyproject owns
# the repo's Python package — root, or one level down in a monorepo.
find_pyprojects() {
    # Every pyproject that can own Python, not just the first: a monorepo may
    # carry backend/ and agent/ side by side, and returning one silently left
    # the other outside the rule set (measured on satisfactory-factory-manager).
    local repo="$1" found=1 has_root=1 candidate
    if [[ -f "$repo/pyproject.toml" ]]; then
        echo "$repo/pyproject.toml"
        found=0 has_root=0
    fi
    for candidate in "$repo"/*/pyproject.toml; do
        [[ -f "$candidate" ]] || continue
        # Returning at the root left a nested config that *shadows* it outside
        # the rule set: Ruff resolves to the nearest pyproject that declares a
        # [tool.ruff] section, so chrysa-portfolio-viz/backend — which declares
        # five — escaped all 20 canonical codes while the root read as compliant.
        # A nested file with no [tool.ruff] is skipped on purpose: it inherits
        # the root's rules today, and writing a `select` into it would sever that
        # inheritance and drop the root's other Ruff settings along with it.
        if ((has_root == 0)) && ! grep -q '^\[tool\.ruff' "$candidate"; then
            continue
        fi
        echo "$candidate"
        found=0
    done
    return $found
}

merge_ruff_rules() {
    local repo="$1" targets
    if ! targets="$(find_pyprojects "$repo")"; then
        # Reported in every mode: a repo with Python but no pyproject cannot
        # receive the rules at all, and silence would read as compliance.
        info "no pyproject.toml · ruff rules not applicable"
        return 0
    fi
    local merger="$SCRIPT_DIR/pyproject-ruff-merge.py"
    [[ -f "$merger" ]] || { warn "pyproject-ruff-merge.py missing · ruff rules skipped"; return 0; }
    # LOT 2 arms the Ruff codes of the deprecated pre-commit-tools hooks; their legacy
    # `# <hook>: disable` comments must become `# noqa: <code>` first or CI breaks.
    local comments="$SCRIPT_DIR/migrate-deprecated-hook-comments.py"
    if $CHECK; then
        (cd "$repo" && python3 "$comments" --check) && ok "no legacy hook opt-out comment" \
            || warn "legacy hook opt-out comments to convert (see above)"
    elif $DRY_RUN; then
        (cd "$repo" && python3 "$comments" --check) >/dev/null 2>&1 \
            && info "[dry-run] no legacy hook opt-out comment" \
            || info "[dry-run] would convert legacy hook opt-out comments to noqa"
    else
        (cd "$repo" && python3 "$comments") && ok "legacy hook opt-out comments converted"
    fi
    local target rel
    while IFS= read -r target; do
        [[ -n "$target" ]] || continue
        rel="${target#"$repo"/}"
        if $CHECK; then
            python3 "$merger" "$target" --check && ok "ruff rules compliant · $rel" \
                || warn "ruff rule drift in $rel (see above)"
            continue
        fi
        if $DRY_RUN; then
            python3 "$merger" "$target" --check >/dev/null 2>&1 \
                && info "[dry-run] ruff rules already complete · $rel" \
                || info "[dry-run] would add the canonical ruff rules to $rel"
            continue
        fi
        python3 "$merger" "$target" >/dev/null && ok "ruff rules merged into $rel"
    done <<< "$targets"
}

apply_one() {
    local repo="$1" name; name="${REPO_NAME:-$(basename "$repo")}"
    [[ -d "$repo" ]]      || { err "$repo absent"; return 2; }
    # `.git` is a directory in a normal clone but a file in a worktree; -e covers both.
    [[ -e "$repo/.git" ]] || { warn "$name: not a git repo · skip"; return 0; }
    log "═══ $name ═══"
    # Ruff before pre-commit: a deprecated hook is pruned only once the Ruff code that
    # replaces it is armed in pyproject.toml (pre-commit-merge.py replacement_policy).
    if $CHECK; then merge_ruff_rules "$repo"; merge_precommit "$repo"; return 0; fi
    deploy_hygiene "$repo"
    deploy_release_tooling "$repo"
    deploy_quality_gate "$repo"
    deploy_context_files "$repo"
    deploy_docs_generator "$repo"
    deploy_governance "$repo"
    if $NO_CI; then info "ci.yml · skipped (--no-ci)"; else deploy_stack_ci "$repo"; fi
    merge_ruff_rules "$repo"
    merge_precommit "$repo"
    local proc="$SCRIPT_DIR/apply-ci-process.sh"
    if [[ -x "$proc" || -f "$proc" ]]; then
        local flags=""; $DRY_RUN && flags="--dry-run"
        bash "$proc" $flags "$repo" || warn "apply-ci-process returned non-zero"
    else
        warn "apply-ci-process.sh missing · process layer skipped"
    fi
}

apply_all() {
    log "Mode --all · status:dev repos from repos.yml"
    local name st
    awk '$1=="-" && $2=="name:"{n=$3} $1=="status:"{print n, $2}' "$REPOS_YML" \
    | while read -r name st; do
        [[ "$st" == "dev" ]] || { info "skip $name ($st)"; continue; }
        apply_one "$CHRYSA_ROOT/$name"
    done
}

if $TARGET_ALL; then
    apply_all
elif [[ -n "$TARGET_REPO" ]]; then
    apply_one "$TARGET_REPO"
else
    err "Usage: $0 [--all | <repo_path>] [--dry-run] [--check]"
    exit 1
fi
