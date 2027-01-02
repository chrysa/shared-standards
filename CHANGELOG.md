# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]
### Bug Fixes

- **web:** Align @vitest/coverage-v8 with vitest 4 (#540)

- **audit:** --fresh origin-accurate mode for makefile conformance audit (#555)

- **audit:** Archetype-exempt config/native repos in makefile conformance (#556)

- **opencode:** Drop stray _tag from distributed template (#572)

- **repos:** Mark catalog + server as migrated (#574)

- **docker:** Native language-agnostic healthchecks (CT-004) (#584)

- **context-files:** Make generated handover.md markdownlint-clean (#590)

- Regenerate CLAUDE.md agent view and llms-full.txt from the canon (#606)

- Forbid assistant session-link trailers in commit guidance (#607)

- **templates:** Grant the open-source PR link caller read access to issues and PRs [sc-5277] (#616)

- **quality-gate:** Count only unacknowledged secrets and ignore stale coverage reports [sc-5280] (#622)

- **quality-gate:** Stop scanning .secrets.baseline and fail closed on malformed findings [sc-5284] (#624)

- **setup:** Install the Apache-only rtk-oss edition and verify its checksum [sc-5379] (#628)

- **templates:** Drop the daily schedule from pr-dependencies [sc-5298] (#627)

- **quality-gate:** Exit 2 when verify has no baseline instead of 0 (#637)

- **pre-commit:** Anchor the test excludes on any path depth (#346)

- **quality-gate:** Count ruff "Found N error(s)" in the Lint metric (#697)

- **ci:** Accept version tags for official actions/* in CI-010 (#700)

- **scripts:** Stop bypassing git hooks in fleet apply scripts (#690)


### CI

- Distribute enforce-shortcut-link caller to the fleet (#542)

- Accept a linked GitHub issue in the PR link gate (open-source repo) [sc-5278] (#618)

- **sonar:** Migrate to sonarqube-scan-action v6.0.0 (#687)

- **quality-gate:** Uv sync --locked when uv.lock is present (#688)


### Documentation

- **adr:** D-0011 — spec→plan enforcement gate (opt-in, off by default) (#521)

- **standards:** Resolve rights against the common LDAP directory (#523)

- **standards:** Display numbers with a space thousands separator (#524)

- **standards:** Prefer fewest cache files, redirect cache dirs to /tmp (#545)

- **standards:** Develop is a protected branch (ADR D-0015) (#561)

- **standards:** Required status checks (ADR D-0016) (#563)

- **architecture:** Add root ARCHITECTURE.md overview (#566)

- **templates:** Document real session commands, drop phantom make wrappers (#565)

- **standards:** Sync agentic + realtime doctrine from Notion (2026-09-27) (#575)

- **standards:** Native, language-agnostic healthchecks (CT-004) (#581)

- **standards:** Require a generated CHANGELOG.md in every repo

- **standards:** Accept a linked GitHub issue on open-source repos (DEC-V3-006) [sc-5277] (#614)

- **standards:** GHCR internal, Docker Hub + PyPI Trusted Publishing for open-source repos [sc-5276] (#615)

- **standards:** Add AI-080 common LLM contract and make the chrysa-LLM gateway optional (#634)

- **standards:** Publish open-source images under the chrys4 Docker Hub namespace (#635)

- **adr:** D-0019 SonarCloud project visibility mirrors the GitHub repo [sc-5825] (#655)

- **standards:** Error-tracking norm follows the plan's native features [sc-5931] (#668)

- **standards:** Refresh UI on focus and surface notifications in tab title (#673)

- **packaging:** Add uv as the reference environment and dependency manager (#685)

- **standards:** Notifications go to Discord, not Slack (TE-001) [sc-6071] (#691)

- **standards:** Say how CHANGELOG.md is produced, and add make changelog


### Features

- **skills:** Promote hunt from the extraction pen into the canon (#519)

- **hooks:** Promote git-safety-guard (block destructive git) + fix quoted-arg false positive (#520)

- **hooks:** Spec→plan enforcement gate — opt-in, off by default (D-0011) (#522)

- **context-pack:** Portable AI context-pack brick + generator (#526)

- **context-files:** Generated per-repo context set + drift gate (D-0012) (#527)

- **context-pack:** Add derived DEPENDENCIES, ecosystem-place, security, ADR index (#529)

- **scm:** Require a Shortcut story link on every PR (#537)

- **distribute:** Techno-aware skill fan-out scoped to repo profiles (D-0013) (#552)

- **standards:** Local AI orchestration & local-first domain (STD-AIORCH-001) (#557)

- **branch-policy:** Gate develop like main (ADR D-0015) (#560)

- **product:** Legal, consent & operability for public web surfaces (#559)

- **branch-policy:** Require Docker tests + SonarCloud (ADR D-0016) (#562)

- **claude:** Add standards-drift-auditor subagent and rollout-status skill (#568)

- **opencode:** Multi-provider fleet config — ollama default, claude/chatgpt opt-in (#570)

- **scripts:** Add apply-repo-settings for fleet merge settings and labels (#580)

- **standards:** Latest stable / latest LTS version policy (#578)

- **claude:** Add /wf-* workflow commands and orchestration scripts (#579)

- **audit:** Add audit-changelog.sh to check every dev repo ships CHANGELOG.md

- **claude:** Publish shared agents, commands and skills as the chrysa-standards plugin (#632)

- **design:** Adopt versioned DESIGN.md contracts (#648)

- **pre-commit:** Pin default_language_version.python to python3.14 (#694)

- **standards:** Replace deprecated pre-commit-tools hooks with native rules (remplace #646) (#698)


### Miscellaneous

- Sync chrysa shared standards (#512)

- **deps:** Bump actions/setup-node from 4 to 7 (#517)

- **deps:** Bump actions/setup-python from 6 to 7 (#516)

- **deps:** Bump chrysa/github-actions/.github/workflows/secret-scan.yml from 1.8.1 to 1.8.2 (#515)

- **deps:** Bump softprops/action-gh-release from 3.0.2 to 3.0.3 (#514)

- **deps:** Bump chrysa/github-actions from 1.8.1 to 1.8.2 (#513)

- **ci:** Standardize dependabot config (grouped GA, 7d cooldown, Friday cron) [skip ci]

- **ci:** Drop pre-commit autoupdate workflow from deploy script

- **ci:** Remove pre-commit autoupdate workflow template

- **ci:** Remove pre-commit autoupdate workflow

- **deps-dev:** Bump vitest from 3.2.6 to 4.1.11 in /console/web (#531)

- **repos:** Classify homepage as non-dev (vendored upstream fork) (#532)

- Sync chrysa shared standards (#533)

- **repos:** Classify dev-kit + 2 Unity games missing from repos.yml (#534)

- Register guardian-core (exempt:lib) (#536)

- Sync chrysa shared standards (#543)

- Sync chrysa shared standards (#546)

- **repos:** Register dev-focus in repos.yml (container) (#550)

- **deps:** Bump anyio from 4.14.1 to 4.14.2 in /console (#551)

- **repos:** Reclassify logos + content-organizer to real runtime tier (#554)

- **standards:** Enroll noesis + content-extractor (#558)

- **claude:** Non-blocking .claude config drift pre-commit hook (#567)

- **standards:** Freeze Python version policy (ADR D-0015) (#564)

- Sync chrysa shared standards (#573)

- **deps:** Bump pyjwt from 2.13.0 to 2.15.0 in /console (#577)

- Apply prism-ai-lint repairs and generated config (#589)

- Remove assistant attribution (#592)

- **deps:** Bump js-yaml from 4.3.0 to 4.3.2 in /console/web (#596)

- **deps:** Bump browserslist from 4.28.4 to 4.29.3 in /console/web (#597)

- **deps:** Bump source-map-js from 1.2.1 to 1.2.2 in /console/web (#595)

- **deps:** Bump mcp from 1.28.1 to 1.30.0 in /console (#605)

- **deps:** Bump postcss-selector-parser from 6.1.4 to 6.1.5 in /console/web (#612)

- **deps:** Bump certifi from 2026.6.17 to 2026.10.18 in /console (#611)

- **deps-dev:** Bump vite from 6.4.3 to 6.4.4 in /console/web (#610)

- **dependabot:** Add catch-all groups so only majors open single PRs (#609)

- Apply prism-ai-lint at full capacity (#613)

- Drop the agent-config registry dependency [sc-5281] (#620)

- **scripts:** Seed the tooling stories through the portfolio-viz gateway [sc-5339] (#626)

- **dependabot:** Group chrysa foundation updates in a chrysa-socles group (#633)

- **repos:** Drop pre-commit-hooks-changelog from the distribution fleet (#636)

- **repos:** Register 12 active repos that had no Dependabot config (#638)

- Align Claude Code and Codex rules with prism-ai-lint --align (#640)

- Sync chrysa shared standards (#641)

- **agents:** Run review and security subagents on sonnet [sc-6023] (#669)

- **repos:** Register steamdeck-config as exempt:native dev repo (#645)

- **deps-dev:** Bump vite from 6.4.4 to 6.4.5 in /console/web (#672)

- Apply prism-ai-lint v3.1.0 (#678)

- **deps:** Bump i18next from 23.16.8 to 26.3.4 in /console/web (#681)

- **deps:** Bump cross-spawn from 7.0.6 to 7.1.2 in /console/web (#683)

- Apply prism-ai-lint develop@f6bfc26 (#704)


### Build

- **uv:** Lock the scripts toolchain and the console image with native uv (#686)

- **uv:** Drop remaining pip in console Makefile and setup scripts (#689)


## [1.1.0-419] - 2026-09-05
### Bug Fixes

- **scripts:** Security-gate propagation attribution + PR slug fallback (#518)


## [1.1.0-418] - 2026-09-04
### Features

- **standards:** Security scanning as an ecosystem gate (pre-commit + CI) (#506)


## [1.1.0-417] - 2026-09-03
### Bug Fixes

- **ruff-merge:** Distribute canonical extend-exclude fleet-wide (#508)


### Documentation

- **standards:** Default to dev mode when running an app locally (#510)


### Release

- Promote develop to main — ruff canonical exclude + dev-mode default (#511)


## [1.1.0-414] - 2026-09-03
### Features

- **scripts:** Idempotent security-gate propagation tool (#509)


## [1.1.0-413] - 2026-09-02
### Bug Fixes

- **makefile:** Add canonical ci target (#432)

- **pre-commit:** Exclude stdout-contract scripts from print detection (#434)

- **pre-commit:** Never key-sort .pre-commit-config.yaml (baseline + policy) (#460)

- **quality-gate:** Ignore pytest progress markers in coverage parsing (#468)

- **pii:** Content-only fingerprint so allowlisted false positives survive edits (#482)

- **ci:** Wire host-script coverage for all tested modules (#494)

- **console,ci:** Clear the two real CI failures blocking the promotion


### CI

- Ops-sync (Shortcut+Slack)

- **hooks:** Gate drift of managed skill/agent copies (#466)

- **sonar:** Wire host scripts coverage into the analysis (#488)


### Documentation

- **decoupling:** DC-009 — library vs API, state ownership decides (#435)

- **standards:** Require hypermedia/HATEOAS in API responses (AP-014) (#464)

- **standards:** CI-036 — image-dependent host-skips need a mandatory CI counterpart (closes #475) (#477)

- **standards:** CI-048 — every change advances the version, nothing lands flat (closes #478) (#480)

- **standards:** Documentation and Notion maintained in lockstep with the code (#484)

- **standards:** Forbid continue-on-error that swallows a real failure (CI-037) (#486)

- **standards:** Local dev in-container, live-synced, debug+autoreload — never the prod server (#490)

- **standards:** Product-agnostic rules + extract settled stack to STACK.chrysa.md (#504)

- **standards:** Container-first non-negotiable with host-OS exception (#503)


### Features

- **standards:** OP-023 — dashboards are code (#445)

- **standards:** DC-009 — validated registry for interchangeable integrations (#447)

- **standards:** DA-013/014 — reversible, bounded, immutable-once-applied migrations (#443)

- **standards:** TS-007..011 — isolation · assert messages · negative path · parallel-safe · doc floor (#441)

- **standards:** FE-081 — data-mutating interactions confirm outcome via toast (#437)

- **standards:** Harden the loading-state trio into gates (FE-037/038/070) (#457)

- **standards:** GV-042/043 — baseline security & lawful by construction (clean re-land of #453) (#458)

- **standards:** STD-SCM-001 — type-driven issues & pull requests (#439)

- **standards:** Efficient store access + index filtered columns (socle perf) (#449)

- **standards:** Caching correctness contract + background-jobs discipline (socle) (#455)

- **standards:** STD-EVENTING-001 — eventing & real-time streaming (backend) (#451)

- **ruff:** Arm PLR2004 with its canonical tests/** exemption (closes #272) (#471)

- **pre-commit:** Top-level exclude for distributed canonicals (closes #469) (#473)

- **standards:** TOOLING-ECOSYSTEM annexe (Shortcut·Sentry·GitHub·Notion·Slack) (#497)

- **standards:** Generate agent views from canon (slim core + on-demand rules) (#499)

- **scripts:** GROUP_ID support in tooling-ecosystem seed script (#500)

- **distribute:** Deliver slim-core standards system to consumers (#502)


### Miscellaneous

- Sync chrysa shared standards (#430)

- **deps:** Bump astral-sh/setup-uv from 9.0.0 to 10.0.1 (#459)

- Dependabot

- CODEOWNERS

- PR template

- Retire ops-sync

- Sync chrysa transverse standards (#461)

- Sync chrysa transverse standards (#462)

- Sync chrysa shared standards (#493)

- **repos:** Register 11 active repos missing from the fleet registry (#496)


### Tests

- **quality-gate:** Cover the progress-marker coverage-parser fix (salvaged from #472) (#474)


### Release

- Promote develop to main — standards agnosticism, slim-core, container-first (#507)


## [1.1.0-364] - 2026-08-30
### Bug Fixes

- **scripts:** Detect multi-line per-file-ignore arrays in ruff-merge (#492)


## [1.1.0-363] - 2026-08-17
### Features

- **standards:** Domains-drift gate + standards-authoring skill (#426)


### Miscellaneous

- **standards:** De-scope session-lifecycle Make targets (#428)


### Release

- Promote domains-drift gate, standards-authoring skill, session-lifecycle de-scope to main (#429)


## [1.1.0-360] - 2026-08-16
### Features

- **standards:** A11y disability-coverage, chrysa-LLM gateway, named-args, pnpm (#406)

- **standards:** STD-DATA-001 → DATA-MIGRATIONS.md annexe (DA-nnn) (#412)

- **standards:** STD-OPS-001 → OBSERVABILITY-OPS.md annexe (OP-nnn) (#414)

- **standards:** STD-API-001 → API-CONTRACTS.md annexe (AP-nnn) (#416)

- **standards:** STD-SUPPLY-001 supply-chain rules in CI-CD.md (CI-015..019) (#418)

- **standards:** STD-DEPLOY-001 deployment & promotion (CI-060..064) (#420)

- **standards:** GV-015 as machine-readable standards/domains.yaml (#423)


### Miscellaneous

- Sync chrysa shared standards (#403)

- **deps:** Bump chrysa/github-actions/.github/workflows/secret-scan.yml from 1.7.0 to 1.8.1 (#404)

- **deps:** Bump chrysa/github-actions from 1.7.0 to 1.8.1 (#405)

- Sync chrysa shared standards (#408)

- **standards:** STD-*/XX-nnn hybrid ID taxonomy (D-0010, GV-015) (#410)

- Sync chrysa shared standards (#421)


### Release

- Promote standards corpus (D-0010, DATA/OPS/API/SUPPLY/DEPLOY, domains.yaml) to main (#424)


## [1.1.0-346] - 2026-08-11
### Bug Fixes

- **standards:** Remove orphan merge-conflict markers from the canon (#381)

- **ruff:** A nested pyproject that shadows the root must receive the rules (#387)

- **standards:** Clone-profile parses yaml-sorter block format (#395)

- Corrections audit fleet 2026-08-07 (#392)

- **ci:** Repair size-label 403 + exempt release promotion from issue-link (#402)


### Documentation

- **pre-commit-merge:** Date the measured figure and record its outcome (#371)

- **standards:** Define "local model" as on-machine or self-hosted (pillar 1) (#398)


### Features

- **scripts:** Pin third-party actions by commit SHA (CI-010) (#369)

- **quality-gate:** Make quality_gate.py a canonical distributed file (#373)

- **quality-gate:** Adopt CommandSpec into the canonical, keeping the XML fallback (#375)

- **standards:** Target ISO/IEC 27001 alongside GDPR (GV-040/GV-041) (#383)

- **standards:** Perf/cost budgets (CI-053) + AI quality/eval (AG-012–015) (#379)

- **standards:** Favicon + app icons on every web surface (FE-052) (#385)

- **standards:** CI on every repo (CI-006) + CD on deployable products (CI-047) (#386)

- **standards:** Profile clone, no-env hook, AG-016, ADR D-0009 (Rain concepts) (#393)

- **standards:** External servers via env + reactive real-time frontends (#396)

- **standards:** Dependency directories are a build output, not a source artifact (#397)


### Miscellaneous

- Sync chrysa shared standards (#378)

- Reconcile main into develop (rev floor, CT-019, archived flags) (#382)

- Sync chrysa shared standards (#384)

- **deps:** Bump chrysa/github-actions from 1.6.0 to 1.7.0 (#388)

- **deps:** Bump astral-sh/setup-uv from 7.6.0 to 9.0.0 (#389)

- **deps:** Bump pnpm/action-setup from 6.0.9 to 6.0.10 (#390)

- **deps:** Bump chrysa/github-actions/.github/workflows/secret-scan.yml from 1.6.0 to 1.7.0 (#391)


### Release

- Promote develop to main (#400)


## [1.1.0-320] - 2026-08-07
### Bug Fixes

- **pre-commit:** Rev alignment is a floor, never a downgrade (#380)


## [1.1.0-319] - 2026-08-07
### Features

- **standards:** CT-019 — a compose file declares intent, not Compose defaults (#377)


## [1.1.0-318] - 2026-08-07
### Miscellaneous

- **repos:** Flag my-resume and orchestrator as archived (#376)


## [1.1.0-317] - 2026-08-05
### Bug Fixes

- **stacks:** Detect a stack below the repo root, not only at it (#366)

- **release-template:** Use the shared gitversion and changelog actions (#367)


### Miscellaneous

- Sync chrysa shared standards (#364)


### Release

- Release template uses the shared gitversion/changelog actions (#368)


## [1.1.0-313] - 2026-08-05
### Features

- **standards:** A game is DRM-free and fully playable solo offline (AR-045) (#362)


### Miscellaneous

- Sync chrysa shared standards (#361)


### Release

- A game is DRM-free and fully playable solo offline (AR-045) (#363)


## [1.1.0-310] - 2026-08-05
### Bug Fixes

- **scripts:** One unreadable file no longer silences the rest of the repo (#348)

- **scripts:** Retry a throttled read instead of measuring the API weather (#352)

- **pre-commit:** Un-anchor the tests/ excludes so nested test trees match (#351)

- **pre-commit:** Anchor the test excludes on any path depth (#346)

- **scripts:** Match a secrets: inherit that carries a trailing comment (#355)

- **scripts:** A commented example is not a secrets: inherit violation (#356)

- **pre-commit-merge:** Let a policy exclude win over what a repo already has (#359)


### Features

- **scripts:** Replace secrets: inherit with the list the callee declares (CI-021) (#354)

- **standards:** GitVersion and git-cliff in the CI annexe (CI-045) (#357)


### Miscellaneous

- **deps-dev:** Bump postcss from 8.5.18 to 8.5.23 in /console/web (#333)

- Sync chrysa shared standards (#349)

- **deps:** Bump cryptography from 49.0.0 to 50.0.0 in /console (#353)


### Release

- GitVersion/git-cliff in CI-045, and CI-021 sweep tooling (#360)


## [1.1.0-297] - 2026-08-03
### CI

- Concurrency group and job timeouts (annexe CI-030, CI-031) (#342)


### Features

- **standards:** Every product that is operated ships a management backoffice (#343)

- **standards:** Version the container apart from the app, and show what is deployed (#344)


### Miscellaneous

- Sync chrysa shared standards (#341)


### Release

- Management backoffice standard (#347)


## [1.1.0-292] - 2026-08-03
### Bug Fixes

- **scripts:** Parse the jobs section correctly on key-sorted workflows (#339)

- **pre-commit-merge:** Govern the code-quality hooks as python-stack hooks (#337)


### Features

- **standards:** A session is secured and it expires (#334)


### Miscellaneous

- Sync chrysa shared standards (#338)


### Release

- A session is secured and it expires (#340)


## [1.1.0-287] - 2026-08-03
### CI

- Concurrency group and job timeouts (annexe CI-030, CI-031) (#319)


### Features

- **standards:** Every form is a hostile input surface (#332)


### Miscellaneous

- Sync chrysa shared standards (#323)


### Release

- Every form is a hostile input surface (#335)


## [1.1.0-283] - 2026-08-03
### Bug Fixes

- **scripts:** When the sweep duplicated a timeout, the repo's own value wins (#327)


### Features

- **standards:** Per-person data implies a user account (#329)

- **standards:** The frontend says when the backend is unreachable or unstable (FE-050) (#330)

- **standards:** If a user can supply a file, the product accepts an upload (#328)


### Release

- Per-person data implies a user account (#331)


## [1.1.0-278] - 2026-08-03
### Bug Fixes

- **scripts:** Drop the duplicate timeout the first sweep left behind (#324)


### Features

- **standards:** Readable, standardised code — and no gratuitous lambdas (#325)


### Release

- Readable standardised code, no gratuitous lambdas (#326)


## [1.1.0-275] - 2026-08-03
### Bug Fixes

- **ci:** Drop the duplicated timeout-minutes in distribute-standards (#321)

- **scripts:** CI sweep writes at the file's own indentation, and patches every job (#322)


### CI

- Concurrency group and job timeouts (annexe CI-030, CI-031) (#317)


### Features

- **scripts:** Audit the fleet against annexe CI, fix what is deterministic (#316)

- **standards:** Only a publicly useful port is published (CT-015) (#318)


### Miscellaneous

- Sync chrysa shared standards (#315)


### Release

- Container port exposure (CT-015) (#320)


## [1.1.0-268] - 2026-08-02
### Features

- **standards:** Annexe CI-CD — pipeline architecture, pinning, least privilege (#313)


### Miscellaneous

- Sync chrysa shared standards (#312)


### Release

- CI/CD annexe (#314)


## [1.1.0-265] - 2026-08-02
### Bug Fixes

- **repos:** Reconcile status with GitHub's archived flag, and gate it (#305)

- **ci:** Run CI on develop — the branch every feature PR targets (#304)


### CI

- Pin chrysa/github-actions at v1.6.0 (#309)


### Features

- **standards:** An agent writes only where the owner owns (#307)

- **scripts:** Keep the fleet's chrysa/github-actions pins on one current tag (#308)


### Miscellaneous

- Sync chrysa shared standards (#303)

- **repos:** Rename windows-autonome to workstation-os (#302)

- Untrack guideline-report.html and ignore it fleet-wide (#310)


### Refactor

- **ci:** Forward the distribute-standards script extraction to develop (#306)


### Release

- Agent write-scope, CI-on-develop sweep, github-actions pin sweep (#311)


## [1.1.0-255] - 2026-08-01
### Features

- **standards:** The release promotion is a merge commit, not a squash (#299)


### Miscellaneous

- Sync chrysa shared standards (#297)


### Release

- Release promotion is a merge commit (#300)


## [1.1.0-252] - 2026-08-01
### Bug Fixes

- **hooks:** Guard claude hook commands against missing hook files (#287)

- **standards:** Merge the ruff rules into every pyproject, not the first (#291)

- **lint:** Clear the canonical repo's own Ruff findings (#296)


### CI

- **release:** Release on markdown changes — the standards ARE the product (#286)


### Documentation

- **standards:** Record the deliberate Ruff exclusions (#288)


### Features

- **standards:** Repository architecture legible to an agent (Claude-optimised) (#282)

- **standards:** Everything is semantic — markup, data and URLs (#294)


### Miscellaneous

- Sync chrysa shared standards (#283)

- Sync chrysa shared standards (#285)

- **compliance:** Refresh the branch-policy ledger — 70/70 conform (#292)

- Merge main back into develop after the squashed release promotions


### Release

- Semantic web standard (markup, data, URLs) (#295)


## [1.1.0-239] - 2026-08-01
### Refactor

- **ci:** Move the distribute-standards run blocks into scripts/ci (#293)


## [1.1.0-238] - 2026-08-01
### CI

- **actions:** Pin every third-party action by commit SHA (#289)


## [1.1.0-237] - 2026-08-01
### Release

- Floating assistant + agent-legible architecture standards (#284)


## [1.1.0-236] - 2026-08-01
### CI

- **branch-policy:** Allow the develop → main release PR (#280)


### Features

- **standards:** Branch model, duplication, HTTP codes, Python OO, portability (#277)

- **standards:** In-app floating assistant where it earns its place (#281)


### Release

- Standards batch — branch model, duplication, HTTP constants, Python OO, portability, modular Makefiles (#279)


## [1.1.0-232] - 2026-07-31
### Miscellaneous

- Sync chrysa shared standards (#276)


## [1.1.0-231] - 2026-07-31
### Miscellaneous

- **deps:** Bump chrysa/github-actions from 1.4.4 to 1.4.9 (#270)

- **deps:** Bump chrysa/github-actions/.github/workflows/secret-scan.yml from 1.4.4 to 1.4.9 (#269)


### Refactor

- **workflows:** Notion sync workflows call the new composite actions (#275)


## [1.1.0-228] - 2026-07-31
### Documentation

- **standards:** Ban secrets inherit and centralise pre-commit hooks (#266)


### Features

- **distribution:** Apply the canonical Ruff rules as step 3b (#268)


## [1.1.0-226] - 2026-07-31
### Bug Fixes

- Align the gate on canonical targets, free the duplicate ADR id, apply D-0007 (#265)


## [1.1.0-225] - 2026-07-31
### Features

- **scripts:** Merge the canonical Ruff rule set into a repo's pyproject (#263)


## [1.1.0-224] - 2026-07-31
### Features

- **pre-commit:** Distribute the three code-quality hooks (#261)


## [1.1.0-223] - 2026-07-31
### Bug Fixes

- **quality-gate:** Stop reading pytest progress as the coverage figure (#259)


### Documentation

- **standards:** Sync auth SSO, error resilience & global loading from Notion (2026-07-31) (#254)

- **standards:** Pre-commit.com framework mandatory, no docker in shared hooks (#256)

- **standards:** GitHub Actions reuse-first, custom actions centralised, thin workflows (#257)


## [1.1.0-219] - 2026-07-31
### Bug Fixes

- **console:** Keep CORS dev origins under the line-length limit (#253)


### Documentation

- **standards:** Add typed errors, table dispatch, testable decomposition, basic optimisations (#250)


## [1.1.0-217] - 2026-07-30
### Bug Fixes

- **distribute:** Skip archived targets instead of failing the fan-out (#248)


## [1.1.0-216] - 2026-07-30
### Miscellaneous

- Bump guideline-checker to v1.30.10 (#246)


## [1.1.0-215] - 2026-07-29
### Bug Fixes

- Recognise worktrees, and clear this repo's own quality gate (#245)


### Miscellaneous

- Sync chrysa shared standards (#244)


## [1.1.0-213] - 2026-07-29
### Documentation

- **standards:** Centralize the standards corpus into normative annexes (#242)


### Features

- **pre-commit:** Guard the .claude/ mirror across the fleet (#243)


## [1.1.0-211] - 2026-07-29
### Miscellaneous

- Sync chrysa shared standards (#240)


## [1.1.0-210] - 2026-07-29
### Documentation

- **standards:** Mandate native pre-commit.com runner (never wrapped in make) (#234)

- **adr:** 0006 decouple skills technical/persona (#235)


### Miscellaneous

- Sync chrysa shared standards (#237)

- **repo:** Drop opencode.json and the unfilled DECISIONS template (#239)


## [1.1.0-206] - 2026-07-29
### Bug Fixes

- **scripts:** Normalize EOF in distribute-standards.sh (#233)


### Features

- **standards:** Project-init dependency (level 3, all code repos) (#236)


## [1.1.0-204] - 2026-07-29
### Features

- **pre-commit:** Distribute the unittest ban to the fleet (#232)


## [1.1.0-203] - 2026-07-28
### Miscellaneous

- Sync chrysa shared standards (#229)


## [1.1.0-200] - 2026-07-27
### CI

- Bump guideline-checker to v1.15.4 (#227)


## [1.1.0-199] - 2026-07-26
### CI

- Adopt guideline-checker blocking gate (#226)


## [1.1.0-198] - 2026-07-26
### Features

- **pre-commit:** Enroll Claude Code asset validation fleet-wide (#224)


### Miscellaneous

- **deps:** Bump actions/download-artifact from 7 to 8 (#217)

- **deps:** Bump actions/labeler from 6 to 7 (#218)

- **deps:** Bump chrysa/github-actions from 1.4.0 to 1.4.4 (#219)

- **deps:** Bump pnpm/action-setup from 4 to 6 (#220)

- **deps:** Bump actions/checkout from 7.0.0 to 7.0.1 (#221)

- **deps:** Bump chrysa/github-actions/.github/workflows/secret-scan.yml from 1.3.0 to 1.4.4 (#222)

- **deps:** Bump actions/setup-python from 6.3.0 to 7.0.0 (#223)


## [1.1.0-190] - 2026-07-24
### CI

- **distribute:** Trigger on release + manual only, drop push:main (#215)


### Miscellaneous

- Sync chrysa shared standards (#214)

- **deps-dev:** Bump postcss from 8.5.15 to 8.5.18 in /console/web (#216)


## [1.1.0-187] - 2026-07-20
### CI

- **sonar:** Feed web TS coverage to SonarCloud (#183 Phase 2) (#210)


### Documentation

- **standards:** ESLint-under-TS7 uses @babel/eslint-parser (#211)


### Features

- **standards:** Artifact isolation + Dockerfile prod/dev + URL-nav + container ownership (#213)


### Miscellaneous

- Sync chrysa shared standards (#209)

- Sync chrysa shared standards (#212)


## [1.1.0-182] - 2026-07-19
### Bug Fixes

- **governance:** Align onboarding formalization with inline standards model (#202) (#206)

- **console:** Guard Standard editor on load failure (P0) (#208)


### Documentation

- **standards:** Shared-UI-library contract + CLI UX standard (ADR-0005) (#207)


### Features

- **governance:** Formalize pillars + refutable ADR for next projects (#205)


### Miscellaneous

- Sync chrysa shared standards (#203)


## [1.1.0-177] - 2026-07-19
### CI

- **distribute:** Push-on-main cadence + clarify chrysa-skills is standalone (#204)


## [1.1.0-176] - 2026-07-19
### Refactor

- **distribute:** Inline standards into CLAUDE.md, retire vendored .chrysa/STANDARDS.md (#202)


## [1.1.0-175] - 2026-07-19
### Documentation

- **standards:** UI state survives reload & propagates on focus (#199)


### Features

- **governance:** Canonical ADR format + strategic pillars (#193)

- **governance:** Pillars + refutable ADR format in the distributed baseline (#195)

- **cleanup:** Canonical .gitignore + fleet purge scripts (#200)


### Miscellaneous

- Sync chrysa shared standards (#192)

- **standards:** Frontend stack → React 19 + TypeScript 7 + Vite 8 (#194)

- Sync chrysa shared standards (#196)

- **deps:** Bump actions/checkout from 4 to 7 (#198)

- **deps:** Bump actions/setup-node from 6 to 7 (#197)


## [1.1.0-166] - 2026-07-17
### Bug Fixes

- **security:** Scope git add permission to tracked files (#85 follow-up) (#191)


## [1.1.0-165] - 2026-07-14
### Miscellaneous

- **repos:** Register 3 active Python repos as status:dev (#190)


## [1.1.0-164] - 2026-07-14
### Features

- **pre-commit:** Universal-safe excludes for python detection hooks (#189)


## [1.1.0-163] - 2026-07-14
### Miscellaneous

- **pre-commit:** Bump pre-commit-tools to v0.1.1-97 (#188)


## [1.1.0-162] - 2026-07-13
### Features

- **web:** Vitest v8 coverage for Sonar TS (Phase 2, #183 part 1) (#187)


## [1.1.0-161] - 2026-07-12
### Bug Fixes

- **sync:** Never clobber a repo's hand-tuned ci.yml on fleet sync (#186)


## [1.1.0-160] - 2026-07-12
### CI

- Make ci.yml canonical so the Sonar fix survives the fleet sync (#173) (#182)

- Adopt depends-on/depends-on-action as the PR merge-order standard (#185)


### Documentation

- **legal:** Add CGU + mentions légales (skill /cgu)


### Miscellaneous

- Sync chrysa shared standards (#181)

- **deps:** Bump astral-sh/setup-uv from 5 to 7 (#184)

- Sync pending local changes (fleet sync)


## [1.1.0-154] - 2026-07-10
### CI

- Fix SonarCloud coverage config — single analysis over real sources (#173) (#179)


### Miscellaneous

- Sync chrysa shared standards (#180)


## [1.1.0-152] - 2026-07-10
### Miscellaneous

- **deps-dev:** Bump vitest from 2.1.9 to 3.2.6 in /console/web (#178)


## [1.1.0-151] - 2026-07-10
### Bug Fixes

- **ci:** Point SonarCloud at console/standards_console, not scripts (#174)


### Miscellaneous

- Sync chrysa shared standards (#175)

- **deps:** Bump vite from 5.4.21 to 8.1.4 in /console/web (#177)


## [1.1.0-148] - 2026-07-10
### Features

- **mcp:** Dogfood standards-mcp in .mcp.json (#176)


## [1.1.0-147] - 2026-07-10
### Features

- **console:** Standards MCP server (read-only, stdio) (#171)


### Miscellaneous

- Sync chrysa shared standards (#166)

- **deps:** Bump raven-actions/actionlint from 2.1.2 to 2.2.0 (#170)

- **deps:** Bump chrysa/github-actions/.github/workflows/secret-scan.yml from 1.2.3 to 1.3.0 (#168)

- **deps:** Bump chrysa/github-actions from 1.1.0 to 1.3.0 (#167)

- **deps:** Bump actions/checkout from 6.0.3 to 7.0.0 (#169)


## [1.1.0-141] - 2026-06-28
### Documentation

- **standards:** Codify Makefile targets convention (#162)


### Features

- PII (GDPR) detection via Presidio (pre-commit + CI) (#164)


## [1.1.0-139] - 2026-06-28
### Documentation

- **standards:** Require Notion logging for all progress and modifications (#159)


### Features

- **standards:** Require semantic URLs and self-describing code (#158)

- **console:** Standards management console (FastAPI API + React SPA) (#160)


### Miscellaneous

- **deps:** Bump actions/checkout from 6.0.2 to 7.0.0 (#156)

- **deps:** Bump raven-actions/actionlint from 2.0.1 to 2.1.2 (#155)

- **deps:** Bump actions/setup-python from 6.2.0 to 6.3.0 (#154)

- **deps:** Bump chrysa/github-actions/.github/workflows/secret-scan.yml from 1.2.1 to 1.2.3 (#153)

- Sync chrysa shared standards (#161)


## [1.1.0-131] - 2026-06-26
### CI

- **quality-gate:** Bump distributed template to v1.2.3


### Miscellaneous

- Sync chrysa shared standards (#152)


## [1.1.0-129] - 2026-06-25
### Documentation

- **standards:** Require constants in external YAML, ban hardcoded values (#151)


## [1.1.0-128] - 2026-06-24
### Documentation

- **ledger:** Reconcile Phase-4 IA campaign tail (#148)


### Features

- **standards:** Codify Playwright E2E scaffold for fullstack tier (#149)


## [1.1.0-126] - 2026-06-24
### Bug Fixes

- Resolve SonarCloud BLOCKER & CRITICAL findings (#147)


## [1.1.0-125] - 2026-06-22
### Features

- **sonar:** File findings as GitHub issues + fix coverage upload (#145)


## [1.1.0-124] - 2026-06-22
### Documentation

- **ledger:** Mark mirrador design pass done (#137) (#140)

- **ledger:** Dev-nexus design pass done (#327) (#141)

- **skill:** Document D-0004 private-distribution fetch (BuildKit secret) (#142)


### Features

- **design:** Brand-themes design system foundation (#143)


### Miscellaneous

- Sync chrysa shared standards (#139)


## [1.1.0-119] - 2026-06-22
### Bug Fixes

- **distribute:** Substitute real repo name in Sonar CI block (#138)


## [1.1.0-118] - 2026-06-21
### Bug Fixes

- **ci-template:** Sonar sources = ${PACKAGE}, not '.' (durable indexed-twice fix) (#137)


## [1.1.0-117] - 2026-06-21
### Miscellaneous

- **baseline:** Bump pre-commit-tools to v0.1.1-95 (makefile-check fix) (#136)


## [1.1.0-116] - 2026-06-21
### Miscellaneous

- **compliance:** GitVersion ledger 61/61 ok (cosmetic tail merged) (#135)


## [1.1.0-115] - 2026-06-21
### Miscellaneous

- **compliance:** Refresh GitVersion + cliff conformance ledgers (#134)


## [1.1.0-114] - 2026-06-21
### Miscellaneous

- **ci:** Bump canonical action pins to match fleet (kill sync downgrade) (#133)


## [1.1.0-113] - 2026-06-21
### Style

- **audit-main.sh:** Strip trailing whitespace + fix EOF (pre-commit) (#132)


## [1.1.0-112] - 2026-06-21
### Bug Fixes

- **pre-commit-merge:** Never distribute repo:local hooks (fleet pre-commit red) (#131)


## [1.1.0-111] - 2026-06-20
### Miscellaneous

- **standards:** Codify no-package archetype exemption (#130)


## [1.1.0-110] - 2026-06-20
### Miscellaneous

- **standards:** Land GitHub-truth audit-main.sh (#129)


## [1.1.0-109] - 2026-06-20
### Miscellaneous

- **standards:** Apply-layer deploys CODEOWNERS + add LICENSE (#128)


## [1.1.0-108] - 2026-06-20
### Features

- **conformance:** Canonical drift gate for GitVersion.yml + cliff.toml (#126)


## [1.1.0-107] - 2026-06-20
### Miscellaneous

- **deps:** Bump peter-evans/create-pull-request from 7 to 8 (#116)

- Sync chrysa shared standards (#123)


## [1.1.0-105] - 2026-06-20
### Miscellaneous

- **deps:** Bump gregsdennis/dependencies-action from 1.4.1 to 1.4.2 (#117)

- **deps:** Bump chrysa/github-actions/.github/workflows/secret-scan.yml from 1.2.0 to 1.2.1 (#119)

- **deps:** Bump actions/checkout from 6 to 7 (#118)

- **repos:** Reconcile repos.yml with GitHub truth (#125)


## [1.1.0-101] - 2026-06-20
### Features

- **standards:** Codify container-runtime policy + conformance audit (#121)


## [1.1.0-100] - 2026-06-19
### Bug Fixes

- **distribute:** Target each repo default branch instead of hardcoded develop (#120)


### Miscellaneous

- **workflows:** Pin chrysa/github-actions reusable workflows to v1.2.1 (#122)


## [1.1.0-98] - 2026-06-19
### CI

- Pin gregsdennis/dependencies-action to @v1.4.1 (#114)


### Miscellaneous

- **compliance:** Refresh makefile-conformance ledger (2026-06-19) (#115)


## [1.1.0-95] - 2026-06-15
### Bug Fixes

- **scripts:** Clean fleet skills/agents audit noise (9019->7 warnings) (#110)


### Documentation

- **standards:** Persona is the surface, the layout serves the project (#103)

- **manifest:** Ratify compose service + container naming standard (#104)

- **standard:** Mandate base-makefile + react-app-generator as canonical scaffolding sources (#105)

- **standard:** Add fastapi-app-generator as canonical FastAPI backend scaffolder (#106)

- **standard:** Generalize CI to reusable ci-python caller (GitVersion preserved) (#107)

- **standard:** Generalize CI to reusable ci-python caller, preserve GitVersion (#111)


## [1.1.0-88] - 2026-06-13
### Features

- **makefile:** Base-makefile conformance audit + sync tooling (#102)


## [1.1.0-87] - 2026-06-13
### Documentation

- **standards:** C2 RUF022 ordering; ledger pytest family (#100)


## [1.1.0-86] - 2026-06-12
### Documentation

- **copilot:** Add Django per-stack instructions (django.md) (#98)

- **standards:** Public API Contract + interface review ledger; setuptools backend (#99)


### Design

- **standards:** Replace uniform Neon Brutalist with 4 personas (#101)


## [1.1.0-83] - 2026-06-09
### Miscellaneous

- **claude:** Dump shared agents + .mcp.json + settings (#97)


## [1.1.0-82] - 2026-06-08
### Bug Fixes

- **claude:** Markdownlint MD040 on commands/agents fenced blocks (#95)


### Features

- **templates:** In-app feedback (report-a-bug) templates (#96)


## [1.1.0-80] - 2026-06-08
### Bug Fixes

- **templates:** Grant write permissions to dependabot-auto-merge caller (#94)


### Documentation

- Standardize artifact distribution (PyPI public + private GHCR) (#92)


## [1.1.0-78] - 2026-06-08
### CI

- **pre-commit:** Wire makefile-check hook (v0.1.1-94) (#93)


## [1.1.0-77] - 2026-06-08
### Miscellaneous

- **makefile:** Declare tier (lib) (#91)


## [1.1.0-76] - 2026-06-08
### Bug Fixes

- **branch-protection:** Review-only default + canonical test/sonar contexts (#90)


### Documentation

- **standard:** Archetype-tiered Makefile contract (§1) (#87)


## [1.1.0-74] - 2026-06-07
### Documentation

- **design:** Add Neon Brutalist design system + token template (#89)


## [1.1.0-73] - 2026-06-07
### Features

- **standards:** Canonical CI + hygiene baseline + repo-normalization toolchain (#88)


## [1.1.0-72] - 2026-06-06
### Features

- **claude:** Slash commands + subagents from awattar best-practices (#85)


## [1.1.0-71] - 2026-06-06
### Features

- **ci:** Release-gated lint templates (move lint to pre-commit) (#86)


### Miscellaneous

- **deps:** Bump actions/checkout from 4 to 6 (#83)


## [1.1.0-69] - 2026-06-05
### Documentation

- Add standardized documentation structure template (#82)


## [1.1.0-68] - 2026-06-04
### CI

- Fix dead label-sync action in template (marocchino 404 -> crazy-max v6) (#81)


### Documentation

- **manifest:** Landing page + full Playwright E2E standards (v1.1) (#80)


### Miscellaneous

- **claude:** Migrate hooks to nested {hooks:[...]} format (#77)


## [1.1.0-65] - 2026-06-03
### Miscellaneous

- **standards:** Realign gitignore + sonar pin (#78)


## [1.1.0-64] - 2026-06-03
### Bug Fixes

- **claude:** Wrap PreCompact/Notification hooks in hooks array (#75)


### CI

- **actions:** Fix checkout@v4 and upload-artifact@v4 across all workflows (#74)

- **secret-scan:** Use reusable workflow (fixes gitleaks 403 perms) (#76)


## [1.1.0-61] - 2026-05-31
### Features

- **ui-ux:** UX/UI ergonomics standard, skill module + audit tooling (#73)


## [1.1.0-60] - 2026-05-27
### Miscellaneous

- **ci:** Bump python version to 3.14 in quality gate (#71)


## [1.1.0-59] - 2026-05-26
### Bug Fixes

- **ci:** Replace deprecated marocchino/create-labels with EndBug/label-sync@v2


### Miscellaneous

- **labels:** Add labels.yml for sync-labels workflow

- **pre-commit:** Update pre-commit-tools to v0.1.1-92


## [1.1.0-53] - 2026-05-24
### Miscellaneous

- **ci:** Upgrade GitHub Actions to latest versions in workflow templates (#67)


## [1.1.0-52] - 2026-05-24
### Documentation

- **instructions:** Update base and react19 copilot instructions (#66)


## [1.1.0-50] - 2026-05-23
### Miscellaneous

- **standards:** Bump pre-commit-tools to v0.1.1-76, remove duplicate copilot sections, add quality-gate workflow (#64)


## [1.1.0-49] - 2026-05-23
### Documentation

- **standards:** Update React 19 standards from Notion Engineering Standards 2026-05-21 (#62)

- **standards:** Update React 19 with TanStack Router, loading, i18n; add codegraph to gitignore (#63)


## [1.1.0-47] - 2026-05-21
### Miscellaneous

- Migrate sonar-scan to sonar-scan-python (#59)

- Add standards compliance files (#60)

- Exclude .codegraph/ and local override from vcs (#61)


## [1.1.0-44] - 2026-05-17
### Bug Fixes

- **ci:** Bump actions/checkout to v6 in sonar.yml (#53)

- **ci:** Remove cache:pip in CI, skip no-commit-to-branch (#54)

- **ci:** Downgrade sonarqube-scan-action v8->v4.2.1 for SonarCloud (#55)

- **workflows:** Replace incorrect uses: comments with copy-to-use instructions (#58)


### CI

- **sonar:** Pin sonarqube-scan-action to v8.0.0 (#52)

- Centralize sonar scanning via chrysa/github-actions/sonar-scan@v1 (#56)


## [1.1.0-38] - 2026-05-16
### Bug Fixes

- **ci:** Use actions/checkout@v4 in SonarCloud workflow


### CI

- Add SonarCloud analysis workflow


### Miscellaneous

- **sonar:** Add sonar-project.properties for SonarCloud


## [1.1.0-35] - 2026-05-15
### CI

- Update to Python 3.14 and chrysa/github-actions composites (#50)

- Migrate CI workflows to use github-actions composite actions (#51)


### Miscellaneous

- Migrate specs to docs/specs/, add docs/adr/, fix CI standards

- Add setup scripts, regression-gate workflow, update templates and standards


## [1.1.0-31] - 2026-05-11
### CI

- **pre-commit:** Bump chrysa/pre-commit-tools to v0.1.1-73 (#49)


## [1.1.0-30] - 2026-05-10
### CI

- **pre-commit:** Bump chrysa/pre-commit-tools to v0.1.1-72 (#48)


## [1.1.0-29] - 2026-05-10
### Bug Fixes

- **standards:** Fix release.yml git email (#47)


### Documentation

- **standard:** Add §12 local test procedure for all projects (#44)


### Miscellaneous

- **deps:** Bump peter-evans/create-pull-request from 7.0.6 to 8.1.1 (#45)

- **deps:** Bump actions/setup-python from 5.5.0 to 6.2.0 (#46)


## [1.1.0-25] - 2026-05-04
### Miscellaneous

- **ci:** Update actions/checkout from v4 to v5 (#43)


## [1.1.0-24] - 2026-05-03
### Bug Fixes

- **claude:** Use relative paths in hooks settings (#19)


### CI

- Add FUNDING.yml (sponsoring)

- Add FUNDING.yml (sponsoring)


### Documentation

- Add W18 sprint notes

- Add architecture SVG diagrams (#31)


### Features

- Add CODEOWNERS + issue templates + expand base.md standards (closes #13, closes #14)

- Add sonar.yml and release.yml reusable workflows (#20)

- Add labeler, pr-size, pages reusable workflows (#23)

- Copilot-instructions templates for project types (#36)

- **devex:** Add VS Code tasks templates for Python and full-stack projects (#37)

- Add dependabot-auto-merge template, quality-gate tooling, and CI improvements


### Miscellaneous

- Upgrade workflow templates to checkout@v6, setup-python@v6, node 22 (#18)

- **deps:** Bump actions/github-script from 8 to 9 (#28)

- **dx:** Add Claude Code optimization config (#29)

- Add automation & industrialization guidelines (#32)

- **bootstrap:** Auto-sync CI config (#35)

- **deps:** Bump actions/checkout from 4 to 6 (#34)

- **deps:** Bump actions/setup-python from 5 to 6 (#33)

- Merge upstream changes into main

- Sync local changes

- **deps:** Bump actions/setup-node from 4 to 6 (#41)

- **deps:** Bump actions/checkout from 4 to 6 (#40)

- **deps:** Bump actions/setup-python from 5 to 6 (#39)

- **ci:** Pre-commit hooks and GitHub Actions hardening (#42)


## [1.0.0] - 2026-04-24
### Bug Fixes

- **claude:** Use relative paths in hooks settings


### Features

- Initial Claude Code hook suite, Copilot instructions, and shared templates

- Add sonar.yml + release.yml reusable workflows + pre-commit autoupdate


### Miscellaneous

- Bootstrap shared-standards governance scaffold

- **deps:** Bump actions/checkout from 4 to 6

- **deps:** Bump actions/setup-python from 5 to 6

- **deps:** Bump actions/github-script from 7 to 8

- **deps:** Bump actions/labeler from 5 to 6

- Upgrade workflow templates to checkout@v6, setup-python@v6, node 22 (closes #4)

- **bootstrap:** Auto-sync via chrysa-bootstrap.sh


<!-- generated by git-cliff: https://git-cliff.org -->
