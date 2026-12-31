# makefile-tier: lib
.PHONY: help install dev test test-cov test-scripts docker-test lint format typecheck build clean pre-commit ci gen-agent-views gen-context-files gen-docs context-files-report spec-plan-gate-report

help:
	@echo "Available targets:"
	@echo "  install     Install pre-commit hooks"
	@echo "  lint        Run pre-commit hooks"
	@echo "  pre-commit  Run all pre-commit checks"
	@echo "  gen-agent-views  Regenerate agent views from the standards canon"
	@echo "  dev         No dev server — shared-standards is a documentation repo"
	@echo "  test        No tests — shared-standards is a documentation repo"
	@echo "  build       No build artefact — shared-standards is a documentation repo"

install:
	pre-commit install

# Regenerate every agent view (slim CLAUDE.md core, standards/rules/<domain>.md, AGENTS.md,
# .github/copilot-instructions.md) from the canon. The agent-views-drift gate verifies it.
gen-agent-views: ## Regenerate the agent views from standards/STANDARDS.chrysa.md
	python3 -m scripts.gen_agent_views

# Regenerate the per-repo context files (handover, context-map, llms digest, ai-instructions)
# from this repo's own content (ADR D-0012). The context-files-drift gate verifies it.
gen-context-files: ## Regenerate the per-repo context files (ADR D-0012)
	python3 -m scripts.gen_context_files

# Regenerate the reference docs (structure, routes, data model, components) from this repo's
# source (ADR D-0018). The docs-drift gate verifies it.
gen-docs: ## Regenerate the reference docs under docs/reference (ADR D-0018)
	python3 -m scripts.gen_docs

# Kill-test tally for ADR D-0012: the byte size of each generated context file (empty/garbage
# output is visible here) and the number of generator-fix commits (churn signal). The ADR marks
# the decision Killed if churn stays > 3 fix commits/week or > 20% of repos produce empty output.
context-files-report: ## ADR D-0012 kill-test tally (generated sizes + generator-fix commit count)
	@echo "context-files-report — $(shell git rev-parse --abbrev-ref HEAD)"
	@echo "generated file sizes (bytes):"
	@for f in handover.md context-map.json llms-full.txt ai-instructions.md; do \
		if [ -f "$$f" ]; then printf '  %-20s %s\n' "$$f" "$$(wc -c < $$f)"; \
		else printf '  %-20s %s\n' "$$f" "(absent)"; fi; done
	@echo "generator-fix commits (scripts/gen_context_files.py):"
	@echo "  total:      $$(git log --oneline -- scripts/gen_context_files.py | wc -l | tr -d ' ')"
	@echo "  last 28d:   $$(git log --oneline --since='28 days ago' -- scripts/gen_context_files.py | wc -l | tr -d ' ')"

dev:
	@echo "No dev server — shared-standards is a documentation-only repo"

test:
	@echo "No tests — shared-standards is a documentation-only repo"

test-cov:
	@echo "No tests — shared-standards is a documentation-only repo"

# Host-native tests for the canonical scripts (quality_gate parser, pre-commit-merge).
# These run as host tools (pre-commit invokes them without Docker), so they are tested on
# the host and their coverage travels to Sonar next to the console coverage — otherwise a
# scripts/ change is counted as 0% new-code coverage.
test-scripts: ## Run the scripts test suite with coverage (host)
	uv run --locked coverage run --include='scripts/quality_gate.py,scripts/pre-commit-merge.py,scripts/pyproject-ruff-merge.py,scripts/migrate-deprecated-hook-comments.py,scripts/gen_agent_views.py,scripts/gen_context_files.py,scripts/gen_docs.py,scripts/gen_docs_extractors.py,scripts/pii/*.py' -m pytest tests/scripts tests/pii tests/test_pyproject_ruff_merge.py tests/test_pre_commit_merge_exclude.py tests/test_pre_commit_merge_python_pin.py tests/test_pre_commit_merge_deprecated.py tests/test_migrate_deprecated_hook_comments.py tests/test_pre_commit_merge_ruff_install_types.py -q
	uv run --locked coverage xml -o scripts-coverage.xml

# The console app lives in console/ and its suite runs in Docker. CI's `make docker-test` builds its
# dev image, runs the suite in-container, and emits a repo-root coverage.xml whose
# paths are rewritten so SonarCloud (analysing from the repo root) can map them.
docker-test: ## Run the console test suite in Docker; emit repo-root coverage.xml
	docker build -f console/Dockerfile --target dev -t chrysa/standards-console:test console
	docker run --rm chrysa/standards-console:test \
		sh -c "pytest -q --cov=standards_console --cov-report=xml:/tmp/coverage.xml >&2 && cat /tmp/coverage.xml" \
		> coverage.xml
	python3 scripts/rewrite-coverage-paths.py coverage.xml console/standards_console

lint:
	pre-commit run --all-files

format:
	pre-commit run --all-files || true

typecheck:
	@echo "No typecheck — shared-standards is a documentation-only repo"

build:
	@echo "No build artefact — shared-standards is a documentation-only repo"

clean:
	find . -type f -name "*.pyc" -delete 2>/dev/null || true

pre-commit:
	pre-commit run --all-files

ci: lock-check lint typecheck test ## Run the repo CI gate (lock-check + lint + typecheck + test)
	@echo "CI gate passed."

# ── Quality Gates ──────────────────────────────────────────────────────────────

quality-gate-baseline: ## Record baseline metrics for regression detection
	@python3 scripts/quality_gate.py baseline

quality-gate-verify: ## Verify no regression since baseline
	@python3 scripts/quality_gate.py verify

# ── Spec->Plan enforcement gate (ADR D-0011) ───────────────────────────────────

spec-plan-gate-report: ## Kill-test report from reports/.spec-plan-gate.log
	@python3 scripts/spec_plan_gate_report.py

.PHONY: lock lock-check
lock: ## Refresh both uv.lock files (root scripts toolchain + console)
	uv lock
	cd console && uv lock

lock-check: ## Fail if a uv.lock is out of date with its pyproject.toml
	uv lock --check
	cd console && uv lock --check
