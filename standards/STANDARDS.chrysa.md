<!--
  CHRYSA TRANSVERSE STANDARDS — MANAGED FILE, DO NOT EDIT HERE.
  Source of truth: chrysa/shared-standards/standards/STANDARDS.chrysa.md
  Inlined into each repo's CLAUDE.md (managed chrysa:standards block) by the
  distribute-standards workflow — no vendored copy, no import. Any manual edit to the block
  will be overwritten on the next sync — change this source and let the PR flow back.
-->

# chrysa — Transverse Standards

These conventions are identical across every chrysa repo. Repo-specific rules live in the
local `CLAUDE.md`; this file is the shared baseline imported by it.

## Normative annexes

This file is the **only** artifact inlined into consumer repos. The annexes below are
**equally normative** — they detail rules stated here in short form. They are not inlined;
read them at
`https://github.com/chrysa/shared-standards/blob/main/standards/annexes/`.
Where an annexe and this file disagree, **this file wins**.

| Annexe                    | Scope                                                          |
| ------------------------- | -------------------------------------------------------------- |
| `FRONTEND.md`             | TypeScript config & rules · React layering · frontend architecture · frontend tests |
| `ARCHITECTURE-DDD.md`     | project profiles · DDD levels · layers & aggregates · Python & C#/.NET structure |
| `AGENTIC-CAPABILITIES.md` | agent actions: manifests, risk R0–R5, sandboxing, audit trail   |
| `PROJECT-DECOUPLING.md`   | inter-project contracts, forbidden linkages, degradation        |
| `CONTAINERS-K3S.md`       | reference stage shape · container responsibility · k3s workload baseline |
| `DATA-MIGRATIONS.md`      | data ownership & classification · versioned schemas · safe migrations · rollback · retention/export |
| `OBSERVABILITY-OPS.md`    | probes · OpenTelemetry (replaceable backend) · alerts+runbooks · SLI/SLO · resource envelope · `/version` · production-ready gate |
| `API-CONTRACTS.md`        | machine-readable contract · versioning & deprecation · typed errors · cursor pagination · hypermedia/HATEOAS links · idempotency · contract tests · events/webhooks |
| `TESTING.md`              | common test levels and rules across languages                   |
| `CI-CD.md`                | pipeline architecture · action pinning · least privilege · cost · what the gate proves |
| `SCM.md`                  | type-driven issues & pull requests · taxonomy & labels · per-type templates · shape gates |
| `EVENTING.md`             | real-time channels · typed channel contracts · non-blocking bounded buffers · fail-safe external access · delivery semantics · transport-as-adapter |
| `AI-ORCHESTRATION.md`     | offline/local-first · prefer local over token-consuming remote work · typed tools before free shell · MCP/A2A protocol boundary · ported vector memory/RAG · memory candidates · untrusted active content · gateway identity/mTLS |
| `TOOLING-ECOSYSTEM.md`    | one truth per tool (Shortcut/Sentry/GitHub/Notion/Discord) · native-before-custom integrations · `sc-<id>` cross-tool thread · canonical journeys · anti-patterns |
| `GOVERNANCE.md`           | rule identity, maturity ladder, enforcement rollout, sources of truth |
| `STACK.chrysa.md`         | chrysa's concrete settled stack — the named products/versions implementing the canon's agnostic categories (deliberately NOT tool-agnostic) |

**Source of truth:** the canon lives in this repo. Notion is a governance and decision view
of the standards corpus, not its authority (`GOVERNANCE.md` GV-000). `chrysa/standards` is
deprecated and archived — nothing is added to it, nothing reads from it.

## Cross-cutting stack (settled ADRs — do not relitigate)

This canon stays **product-agnostic**: it mandates functional categories (a reverse proxy, an
error-tracking service, a local model runtime, a semantic-version tool…), never a named vendor.
The concrete products and versions the ecosystem has actually settled on — the answer to "which
tool implements each category" — live in the annexe
[`STACK.chrysa.md`](https://github.com/chrysa/shared-standards/blob/main/standards/annexes/STACK.chrysa.md).
That record deliberately names products; where it and this canon disagree, **this file wins**.

## Non-negotiable conventions

- **Language**: English — all code, comments, docs, instructions, and config files.
- **Commits**: Conventional Commits (`feat`, `fix`, `chore`, `docs`, `refactor`, `test`, `ci`).
- **Branches**: `feature/`, `bugfix/`, `chore/`, `hotfix/`, `release/` · default branch `develop`.
- **Branch model — `main` is production, `develop` is the workspace.** Every repo runs the
  same two long-lived branches, and the mapping is literal, not decorative:
  1. **`main` = the code deployed in production.** It is a **protected branch**: no direct
     push, no force push, no branch deletion; every change arrives through a pull request.
     Reading `main` answers "what is running in prod right now" — nothing else is on it.
  2. **`develop` is the repository's default branch** (the GitHub default, what a clone
     checks out) and the integration target for all work. A repo whose default branch is
     `main` is a defect, not a variant. `develop` **is a protected branch too** (ADR D-0015):
     it carries the same gate as `main` — every change arrives through a pull request, and
     force-push and deletion are blocked. Direct pushes to `develop` are not allowed.
  3. **Every feature/bugfix/chore PR targets `develop`.** `feature/x` → PR → `develop`.
     A feature PR opened against `main` is closed and retargeted.
  4. **The only way code reaches `main` is a pull request from `develop`** (or, for a
     production emergency, a `hotfix/` branch — which is merged back into `develop` in the
     same breath so the two never diverge). No other source branch may target `main`.
     **The promotion PR is merged with a merge commit, never squashed** — squashing rewrites
     it as a new commit, so `main` and `develop` diverge at every release and the next
     promotion opens with conflicts. *Squash merge only* governs feature PRs into `develop`;
     the release promotion is the documented exception.
  5. **Production is triggered by a new release**, not by a merge: merging `develop` → `main`
     lands the code, and the deployment is driven by the tagged release (the semantic-version
     tool's tag + git-cliff changelog + the release workflow). No manual deploy from a laptop, no push
     that silently ships.
  Protection is configured, not assumed: **both `main` and `develop`** require a PR and
  block force-push and deletion (ADR D-0015), applied by `scripts/apply-branch-policy.sh`
  and machine-checked across the fleet by `scripts/audit-branch-policy.sh`. The gate is
  "a PR exists" (0 required approvals) with `enforce_admins=false`, so the solo owner can
  still admin-merge. On repos that run the canonical CI, the status checks **`Docker
  tests`** and **`SonarCloud`** are additionally required (ADR D-0016) — required only
  where those contexts actually report, so a repo with a different CI shape is never
  gated on a check that cannot run; `enforce_admins=false` keeps admin-merge as the
  escape hatch when CI is red for infra reasons (Actions billing, SonarCloud LOC cap).
- **Merge**: squash merge only (exception: the `develop` → `main` release promotion, merged
  with a merge commit) · force push forbidden · auto-merge requires CI + owner.
- **One PR per issue**, scoped tight. Every PR references an issue (`Closes/Fixes/Refs #N`).
  Exception: label `hotfix`. The `enforce-issue-link` workflow is a blocking status check.
- **Every PR references a Shortcut story — except in public open-source repos (DEC-V3-006),
  where a linked GitHub issue is enough; Shortcut stays the internal tracker.** The story is
  the unit of work tracking; a PR with no story is invisible to the fleet's planning surface
  and is a defect. Carry the reference as `sc-<id>` (or the `app.shortcut.com/.../story/<id>`
  URL) in the branch name (`feat/sc-1234-short-desc`), the PR title, or the PR body — the PR
  template has a required field for it. dependabot is exempt; a genuinely story-less PR must
  carry the `no-story` label, which records the waiver. The `enforce-shortcut-link` workflow
  is a blocking status check. A story beyond `In Progress` must itself link the branch/commit
  (native VCS integration), so the thread reads both ways. On a public open-source repo the
  caller is `templates/workflows-oss/enforce-shortcut-link.yml` (`@v1.11.0`,
  `accept-github-issue: true`): a reference to an issue of that repository (`#123`,
  `closes #123`, `.../issues/123`) satisfies the gate as well — a PR number does not — so an
  external contributor only needs to open an issue first, or reference an existing one.
- **Issues and PRs are type-driven.** Every issue declares exactly one **type** from a fixed
  taxonomy (bug · feature · enhancement · chore · docs · ci · security · research · epic),
  carried as a canonical label and backed by a committed per-type issue form; every PR's type is
  its Conventional Commit type, and its body carries the fields that type needs (a `fix` shows the
  root cause + a regression test, a `feat` its acceptance criteria + a UI proof, a `refactor` a
  no-behaviour-change attestation, a `perf` a before/after measurement). Templates and labels are
  socle-distributed, not per-repo inventions, and the shape is machine-checked (info-first). A
  free-text issue or a one-line PR is a defect. Detail: annexe `SCM.md` (`SC-nnn`).
- **Repo provenance — every code repo depends on `project-init`.** A repository is
  **created by** the `project-init` / `chrysa-init` CLI (shared-standards) at birth **and
  kept in sync** with it thereafter: the scaffolded socle (Makefile contract, docs skeleton,
  this standards block, shared skills, CI templates) is re-applied by `distribute-standards.sh`,
  never hand-diverged. The socle is modulated by the `repos.yml` `runtime:` tier (application
  → full socle; `exempt:lib` / `exempt:native` → the relevant subset; pure `exempt:config` →
  standards block only, no application scaffold), but no code repo opts out. A repo that is
  neither scaffolded by nor kept in sync with `project-init` is a defect, not a variant.
- **Tests: pytest only** — assert-style test functions and `pytest-mock` (`mocker`
  fixture: `mocker.patch`, `mocker.AsyncMock`) for all mocking. The stdlib **`unittest`
  framework (`unittest.TestCase`) and `unittest.mock` imports are forbidden** — no
  `import unittest`, no `from unittest.mock import …`. See the `testing-pytest` skill.
- **Frontend tests: Vitest + Testing Library + MSW — from the scaffold, not later.** The
  *pytest only* rule governs Python; it never exempted the frontend from having tests.
  Network is mocked at transport level (MSW/fakes), behaviour is asserted through the
  accessible tree, and every fixed bug ships a regression test. E2E (Playwright) covers
  critical journeys only; **its gate status is declared per repo** in the local `CLAUDE.md` —
  fleet default is non-blocking. Detail: annexe `FRONTEND.md` §4, `TESTING.md`.
- **TypeScript is strict by contract.** `strict`, `noUncheckedIndexedAccess`,
  `exactOptionalPropertyTypes`, `noImplicitOverride`, `noImplicitReturns`,
  `useUnknownInCatchVariables`, `isolatedModules` are **all** enabled (plus
  `verbatimModuleSyntax` where the toolchain allows). No implicit `any`; `unknown` at
  boundaries; external data validated at **runtime** even when typed; contract types
  generated from OpenAPI/AsyncAPI, never hand-copied. One committed lockfile, frozen CI
  installs, no `latest` dependency. Detail: annexe `FRONTEND.md` §1.
- **TypeScript is linted by the canonical ESLint flat config.** Every TS repo carries
  `templates/eslint.config.js` at its root: `typescript-eslint` `strictTypeChecked` with
  `projectService`, plus `no-console`, `no-unreachable` and
  `@typescript-eslint/no-explicit-any` as errors. These rules replace the deprecated
  pre-commit-tools console/unreachable/any detectors, which stay only until the repo runs
  this config. ESLint runs through pnpm (`pnpm exec eslint .`) in CI or pre-push, never
  through `mirrors-eslint`, which cannot resolve repo-local plugins. Pin TypeScript to
  6.x until typescript-eslint supports TypeScript 7.
- **The JS/TS package manager is `pnpm` — `npm` and `yarn` are forbidden.** Every
  Node/TypeScript repo (app, library, workspace, tooling) installs, runs scripts, and
  resolves dependencies with **pnpm**. Concretely: the committed lockfile is
  **`pnpm-lock.yaml`** (a `package-lock.json` or `yarn.lock` in the tree is a defect — delete
  it and regenerate with pnpm), workspaces are pnpm workspaces (`pnpm-workspace.yaml`) under
  the monorepo task runner, CI installs with **`pnpm install --frozen-lockfile`** (never `npm ci`), images
  install with pnpm in the builder stage, and scripts run as `pnpm <script>` / `pnpm dlx`
  (never `npm run` / `npx`). The version is pinned via `packageManager` in `package.json` and
  provisioned by Corepack, so every machine and runner resolves the same pnpm. This makes
  *one committed lockfile* and *no host installs* concrete for the JS side: the lockfile is
  `pnpm-lock.yaml`, `node_modules` stays a pnpm-managed build output (see *dependency
  directories are a build output*), never materialised on the host. The only `npm` left
  anywhere is the registry it talks to; the command is always `pnpm`.
- **React is a presentation layer, not the domain.** `domain/` and `application/` never
  import React; no `fetch`, browser storage, or vendor SDK in `domain/`. Components and hooks
  stay pure, props/state immutable, derived state computed rather than duplicated;
  `useEffect` synchronises with an external system and does not orchestrate business logic;
  `StrictMode` on for new apps. One API client singleton behind a service layer, one cache
  library for all server state, a root error boundary, and an explicit loading/error/empty
  triad per container. Anything outside the first meaningful paint loads lazily (split routes,
  `loading="lazy"` media, on-demand heavy components) behind a **shape-accurate placeholder**
  that reserves the final dimensions — a skeleton, not a spinner, so arrival shifts no layout.
  Detail: annexe `FRONTEND.md` §2–§3, §7.
- **The frontend says when the backend is unreachable or unstable.** Silence is the worst
  failure mode: a spinner that never resolves, a list that stays empty, a form that swallows a
  submit all read as "the app is broken and lying about it". The API client classifies every
  failure into application state — `unreachable`, `unstable`, `degraded`, `unauthorised`
  (a session problem, not an outage), `offline` (the browser's fault, worded as such) — and a
  **persistent, non-blocking banner in the root shell** states it for the whole app, while each
  container still resolves its own error state. The message says what happened and what to do
  (*"Server unreachable — reconnecting in 12 s"*, never a raw status code), keeps a manual
  **Retry** available, **disables destructive or unsaved actions** instead of failing silently
  on submit, and **preserves in-progress form input** for re-submission on recovery. Reconnection
  uses bounded exponential backoff with jitter — an unbounded retry loop against a struggling
  backend is a defect — and success clears the state and refetches. The banner is a live region
  (`role="alert"` / `role="status"`) and its behaviour is tested against a network error and a
  503. A frontend Definition of Done includes its **API-down state**. Detail: annexe
  `FRONTEND.md` FE-050.
- **The frontend is reactive and real-time by default.** A human-facing surface reflects the
  true state of the system as soon as it changes — the user never stares at stale data and never
  reaches for a manual refresh to find out what happened. Server state is owned by the cache layer
  (TanStack Query) and kept fresh: a mutation invalidates or optimistically updates the queries it
  affects, and data that a *different* actor (another user, a job, a device) can change is
  **pushed, not polled** — a live transport (WebSocket / SSE) updates the UI in place, with polling
  as a bounded fallback only where a push channel is genuinely unavailable. The interface reacts
  immediately to input (optimistic UI, debounced derived state, no blocking spinner for a
  sub-second action) and reconciles with the server result, rolling back visibly on failure. Live
  updates propagate across the app's own tabs and on refocus (see *UI state survives reload &
  focus*). Real-time is **layered over a correct offline/degraded state**, not a substitute for it:
  losing the live channel degrades to the last known state with the API-down banner (FE-050), never
  to a frozen or lying screen. A live update **never disturbs the interaction in progress**: it does not take focus, clear
  or overwrite input being edited, drop a selection, jump the scroll position or move a control
  under the pointer. A surface that shows data a refresh would change is a defect. Detail:
  annexe `FRONTEND.md` FE-080.
- **A real-time backend has channel contracts and never blocks.** The producer/consumer side of a
  real-time system is governed too: every channel carries a **name and a typed, versioned
  contract**; **subscription is decoupled from processing by a bounded buffer** so the receiver
  never blocks on I/O and a slow consumer cannot stall the transport (backlog is a metric with an
  alert); **every call to external infra is guarded** and degrades safely when the dependency is
  down (dependency health is probed on-demand and cached, not hot-polled); **delivery semantics are
  declared** and at-least-once consumers are idempotent; and the **transport is an adapter behind
  the domain's port** (WebSocket/SSE/broker chosen by config, not wired into business code). This is
  the backend twin of the reactive-frontend rule above. Detail: annexe `EVENTING.md` (`EV-nnn`).
- **Every repo declares its profile and DDD level** (`project_profile`, `ddd_level`,
  `bounded_context`, `standards_version`) — architecture is proportionate to business
  complexity, and small tools are not over-architected. Detail: annexe `ARCHITECTURE-DDD.md`.
- **Before UI work, read the product's `DESIGN.md` and the specs it links.** Any change to an
  interface, component, style, navigation, interaction or asset starts from the repository's root
  `DESIGN.md` (and the detailed specs it links, e.g. `frontend/DESIGN.md`) and keeps them true in
  the same change. No agent loads a file because of its name: this rule is the pointer, delivered
  through the generated views, so repository instructions add at most the location of a spec the
  root file does not already link — never a copy of the contract. A repository without a
  human-facing surface has no `DESIGN.md`. Detail: *Design system* below and
  `shared-standards/docs/DESIGN-CONTRACT.md`.
- **Dark mode** mandatory from V1. **Accessibility** WCAG 2.1 AA — Lighthouse a11y score **≥ 90**,
  full keyboard navigation (Tab/Esc/visible focus), contrast ≥ 4.5:1 (3:1 large text), screen-reader
  tested on critical flows (signup, login, checkout).
- **Every site is usable by the majority of disabilities — not only the screen-reader case.**
  WCAG 2.1 AA is the floor; the obligation is that a real person from each major disability
  category can actually complete the product's core tasks. The categories are named and each
  carries a concrete, testable requirement:
  1. **Visual** (blind, low-vision, colour-blind) — screen-reader operable end to end (semantic
     markup + labels + live regions), reflows to 400% zoom and 320 px with no loss of content or
     function, honours `prefers-contrast`, and **never encodes meaning by colour alone** (icon,
     text, or pattern too).
  2. **Motor** (limited dexterity, no pointer, switch/voice control) — fully keyboard-operable
     with a visible focus order and no keyboard trap, touch targets **≥ 44 px**, no action that
     requires a drag, a precise gesture, or a hover-only reveal, and no timeout the user cannot
     extend.
  3. **Auditory** (deaf, hard-of-hearing) — captions on every video, transcript for audio, and
     no information conveyed by sound alone (a visual equivalent for every audio cue).
  4. **Cognitive** (attention, memory, literacy, dyslexia) — plain language, consistent and
     predictable navigation, errors that say what to fix (see *every form is a hostile input
     surface*), no unavoidable time pressure, and progress that survives reload (see *UI state
     survives reload & focus*).
  5. **Vestibular / photosensitivity** — honours `prefers-reduced-motion`, no auto-playing or
     looping motion the user cannot stop, and nothing that flashes more than three times a second.
  A public micro-site or generated page is held to the same bar as the app — accessibility is not
  waived because a surface is small, auto-generated, or "just a showcase". The Definition of Done
  for any human-facing surface includes exercising these five paths, mechanised by the a11y gates
  already required (Lighthouse ≥ 90, axe/keyboard/contrast) plus manual screen-reader and
  keyboard-only passes on the core flow. Detail: annexe `FRONTEND.md`, the `accessibility` skill
  (per-category contract + testable DoD), and the `ui-ux` skill.
- **UI state survives reload & focus** — human-facing surfaces persist their navigation
  and view state (active tab/section, selected sub-view, active context/filters) so a
  **manual reload keeps the current page** — the user lands exactly where they were, never
  reset to a default. Persist to `localStorage` (or the URL for shareable state), guarded
  by a validator that discards stale/removed values. Interface or state changes must
  **propagate across the app's own tabs/windows and on refocus/reload**: listen to the
  browser `storage` event and re-read on `window` `focus`, so a view opened while hidden
  never shows stale state after the user comes back. A reload that loses the user's place,
  or a change that fails to propagate on focus/reload, is a bug.

- **The interface refreshes on focus, and notifications surface in the tab title.** When the
  window or tab regains focus (`focus` / `visibilitychange` to `visible`), the interface
  revalidates its server state, not only its local view state: stale queries are refetched and
  the live channel is checked and reconnected if it dropped. Notifications (new messages,
  completed jobs, errors needing attention) are **counted while the site is in the background**:
  the live channel stays subscribed when the tab is hidden, and unread notifications are
  accumulated in state rather than dropped or deferred until focus. The unread count is shown in
  `document.title` as a prefix (e.g. `(3) Portfolio`), updated as it changes and cleared when the
  user has seen the items. A notification that exists only in the page DOM, or that is lost while
  the tab is hidden, is a defect.
- **Notion logging**: every advancement and modification (progress, decisions, state
  changes) is logged in Notion — the single source of truth **for project state**. Run
  `@notion-sync` after any state change; on conflict about project state, Notion wins.
  This does **not** apply to the standards corpus: there the repo is the canon and Notion is
  a governance view (annexe `GOVERNANCE.md` GV-000).
- **Documentation and Notion are maintained in lockstep with the code — a change that leaves
  them stale is unfinished.** Keeping the docs and the project's Notion current is an
  **obligation of every change**, part of the same unit of work, never a later cleanup.
  Concretely, in the **same PR** as a behaviour or interface change:
  1. **The affected documentation is updated** — the repo `README.md` and the per-folder
     `README.md` (folder-readme rule), the `docs/` pages (the docs-site generator), the ADR for the *why*, the
     API/contract docs, and the setup/ops runbook. `README.md` always reflects the **actual
     current state** (updated at least each release); a `primer.md`/session-state file, where
     the repo carries one, is refreshed too.
  2. **Notion is updated** — every advancement, decision or state change is logged per the
     *Notion logging* rule above (Notion is the source of truth for **project state**;
     `@notion-sync` after any state change). A state change that never reaches Notion is a
     lie by omission about where the project stands.
  Stale documentation is a defect on par with a failing test: a doc that describes behaviour
  the code no longer has misleads every future reader — human or agent — and an agent that
  trusts it acts on a falsehood (this is why *the repository is legible to an agent* depends on
  it). The Definition of Done for any change therefore includes **"the docs and the Notion it
  touches are current"**; a PR that changes behaviour without touching a single doc, or a state
  change never reflected in Notion, is incomplete — reviewers reject it. The one carve-out is
  the standards corpus itself (this repo): there the repo is canon and Notion is only a
  governance view (`GV-000`).
- **Every repo ships generated context files.** A standard, vendor-neutral context set makes
  every repo self-describing for a fresh agent or the returning owner: `handover.md` (what the
  repo is, its place in the ecosystem, its `shared-standards` dependency, its ADRs, and current
  state), `context-map.json` (a machine-readable map — entry points, key dirs, profile/DDD,
  contracts, dependencies — with **no assistant-specific format or vendor name**), `llms-full.txt`
  (a technical digest built from the real code/config), and `ai-instructions.md` (working
  instructions in FR that *point* to the repo's agent views and the canon, never fork them). They
  are **generated from the repo, never hand-filled**, and drift-gated exactly like the agent views
  (`scripts/gen_context_files.py`, the `context-files-drift` gate). ADR `D-0012`.
- **Agent actions are governed.** Any feature where an agent *acts* (writes, calls, runs,
  changes state) needs a versioned manifest with typed I/O and a business owner, least
  privilege, a declared risk level R0–R5 with proportionate confirmation and dry-run,
  and a documented idempotency/timeout/limits/circuit-breaker/rollback envelope. Untrusted
  execution is sandboxed with network off by default; no agent auto-merges to `main`.
  Detail: annexe `AGENTIC-CAPABILITIES.md`.
- **An AI feature is evaluated, not just shipped.** An agent *acting* is governed above; an
  AI feature's *output quality* is a separate obligation. Prompts, models, parameters and
  tools are **versioned**; every critical AI task carries an **evaluation dataset** and
  non-regression tests measuring quality, hallucinations, refusals, latency and cost; each
  answer records the model, its version, the prompt and the sources it used, so it can be
  reproduced and audited; and the product degrades to a **fallback model or a no-AI mode**,
  with human validation proportionate to the risk and an explicit policy for what data is
  sent to a model. A feature whose quality is asserted by feel rather than measured is a
  defect. Detail: annexe `AGENTIC-CAPABILITIES.md` AG-012–AG-015.
- **An agent writes only where the owner owns.** An AI agent may open issues, pull requests,
  comments, branches and releases **only on repositories the owner owns** — the `chrysa`
  account and the organisations under the owner's control. On any third-party repository
  (an upstream project, a dependency, a fork's source, a client's repo) an agent **does not
  file an issue, does not comment, does not open a PR**: it drafts the content locally and
  hands it to the owner, who decides whether and how to send it. This is not a permissions
  detail — an issue is a **public act under a human's name**, and a wrong or noisy one costs
  reputation in a community the agent cannot read. The same limit applies to any outward
  channel an agent could reach (email, chat, social, package registries): drafting is free,
  publishing outside the owner's own perimeter is the owner's call. Inside the perimeter,
  the normal rules still hold — one issue per real problem, no duplicate of an open one, and
  every PR references its issue.
- **A retryable operation proves the retry has no external effects.** Any operation that may be
  retried carries an **idempotency key**, declares a **compensation**, or is marked
  **non-retryable** — a redelivery, a timeout after commit, or a process restart never
  double-applies. Runtime teardown never touches user data, personal-data deletion needs an
  explicit confirmation and a prior backup, and every call reaching outside the system is
  journalled. Detail: annexe `AGENTIC-CAPABILITIES.md` AG-017.
- **A mass-mutation batch returns the explicit list of what it changed.** A session that mutates
  a batch of pages, records or repositories returns **one id per touched element** with the
  nature of the change; the announced count and the returned ids must match, skipped elements are
  listed with their reason, the set is independently replayable, and the list is written to the
  tracker — not only the conversation. No list means the batch is deemed not done. Detail: annexe
  `AGENTIC-CAPABILITIES.md` AG-018.
- **Projects talk through versioned contracts only.** No import from a sibling repo, no path
  dependency, no submodule used as a runtime link, no access to another project's database or
  private models. Each consumer wraps the external contract in a local adapter and degrades
  cleanly when the provider is gone. Detail: annexe `PROJECT-DECOUPLING.md`.
- **Per-person data implies a user account — no exceptions dressed up as simplicity.** The
  moment a product stores or manipulates anything whose *value depends on who is looking*
  — preferences, saved filters and views, favourites, drafts, history, progress, notes,
  annotations, uploads, notification settings, API keys, per-person results — it has **real
  user accounts** behind the identity hierarchy above. The trigger is the data, not the size
  of the app: a "small internal tool" that remembers your filters is already storing personal
  data for several people.
  1. **Ownership is modelled, not implied.** Every per-person row carries its owner
     (`user_id` foreign key), and every read/write is scoped by it in the repository layer —
     not filtered in the UI, not trusted from a request parameter. An endpoint that returns
     another user's row because the id was guessed is the same defect whether the data is a
     medical record or a colour theme.
  2. **`localStorage` is a cache, never the system of record.** Browser storage holds what
     the user can afford to lose on a new device; anything they would be upset to lose lives
     server-side under their account. A product whose personalisation exists only in one
     browser has no personalisation — it has a cookie.
  3. **A shared password is not an account.** One credential handed to several people makes
     every action unattributable, every revocation a fleet-wide password change, and every
     export meaningless. Same for "profiles" selected from a dropdown with no authentication:
     that is a preference switch pretending to be identity.
  4. **Account plumbing is part of the feature, not a later epic** — sign-up/invite, sign-in,
     password or SSO recovery, session expiry, and **deletion of the account with its data**
     ship together with the first per-person field. Retrofitting ownership onto a table that
     already holds everyone's rows is a migration, an audit, and an apology.
  5. **Anonymous stays anonymous.** A genuinely public, read-only surface (a landing page, a
     public catalogue) needs no account — and therefore must not quietly accumulate
     per-person state either. If a feature needs to remember the visitor, it needs an account;
     "we'll just key it by browser fingerprint" is tracking, not architecture.
  This is the precondition of *portable personalisation data* (strategic pillar 3): an export
  command only means something when the data has an owner. Detail on the identity path itself:
  the rule below.
- **Identity goes through the cluster SSO first.** Every interactive product deployed in the
  cluster integrates the **common cluster SSO** as its primary sign-in. The priority protocol is
  **OpenID Connect over OAuth 2.x** (SAML only where an enterprise context requires it), and the
  connection hierarchy is fixed: **1. cluster SSO → 2. external OAuth provider → 3. local
  account**. A local account is a fallback, never the default; where present it uses a modern
  password hash (argon2/bcrypt) and MFA is enforceable through the SSO. This does **not** break
  *projects talk through versioned contracts only* or *portable data*: identity sits behind an
  adapter, so the product stays independently deployable against an alternative identity provider
  (or a standalone local mode) by configuration, without touching the domain.
- **Rights are resolved against the common directory (LDAP), never re-declared per service.**
  The SSO above is the sign-in front door; the **shared LDAP directory is the source of truth for
  *who may do what*** — the people, the groups, and the group memberships that grant rights. Every
  service that requires a connection (interactive product, backend service, admin tool, job runner)
  authorises against that directory: it reads a subject's group/role membership from LDAP and maps
  those to its own permissions, rather than maintaining a parallel, authoritative list of users or
  who-is-an-admin. A right granted or revoked in the directory takes effect everywhere; a local
  role table that shadows the directory is drift, and a security bug. As with sign-in, the directory
  sits **behind an adapter** (the domain speaks `roles`/`permissions`, not LDAP filters), so the
  product stays deployable against an alternative directory or a standalone local mode by
  configuration — but wherever it is deployed in the cluster, the cluster's directory is authoritative.
  The directory is read for authorisation; it is **not** a datastore for a product's own domain data.
- **A session is secured and it expires.** Authenticating is not the end of the security
  story: the *session* is the credential from then on, and a session that never ends is a
  password that can never be changed. Every authenticated product declares, in config, how
  long a session lives — and enforces it **server-side**, because an expiry the client is
  trusted to honour is not an expiry.
  1. **Two bounds, both mandatory.** An **idle timeout** (inactivity, ~15–30 min for admin and
     sensitive surfaces, longer for low-risk ones) *and* an **absolute lifetime** after which
     re-authentication is required whatever the activity (a working day for a normal product,
     shorter for privileged access). Idle alone lets a stolen session live forever under a
     keep-alive; absolute alone leaves an abandoned browser open all afternoon.
  2. **The session token is opaque and server-revocable.** Sign-out, password change, role
     change and account deletion **invalidate the existing sessions immediately** — a
     stateless token that stays valid until its own expiry is a revocation you cannot perform.
     Where JWTs are used, access tokens stay short-lived (minutes) and the long-lived refresh
     token is stored server-side, rotated on use, with **reuse detection** killing the whole
     family.
  3. **Cookies over `localStorage`.** A session cookie is `HttpOnly`, `Secure`, `SameSite=Lax`
     (or `Strict`), host-scoped, with `Path=/` and no broader domain than needed — so a single
     XSS cannot read it. A token in `localStorage` is readable by every script on the page,
     including the one a compromised dependency injected. State-changing requests carry CSRF
     protection.
  4. **The session id is regenerated at every privilege change** — sign-in, elevation, MFA
     completion — which is what closes session fixation. The identifier is generated by a CSPRNG,
     never derived from the user id, an email, or a timestamp.
  5. **Expiry is a first-class experience, not an error.** The app warns before an idle
     timeout, preserves in-progress work, and returns the user to where they were after
     re-authentication (see *UI state survives reload & focus*). A silent redirect to a login
     screen that discards a half-written form is a defect, not a security measure.
  6. **Sessions are observable and revocable by their owner.** An account surface lists the
     active sessions (device, location, last seen) and can end them — including "sign out
     everywhere". Session creation, renewal, expiry and revocation are logged with a
     correlation id, and the log **never** records the token itself.
  Values live in external config (`SESSION_IDLE_TIMEOUT`, `SESSION_ABSOLUTE_LIFETIME`) like
  every other constant — a timeout hardcoded in a middleware is both a *no hardcoded constants*
  violation and a security parameter nobody can tune without a deploy.
- **Every form is a hostile input surface — validate on the server, always.** A form is the
  place where an unknown person hands the product data of their choosing; the browser is their
  machine, so **nothing enforced only in the client is enforced at all**. `required`,
  `maxlength`, `type="email"`, a disabled button, a hidden field, a client-side schema: those
  are ergonomics, and every one of them is re-checked server-side against a typed schema
  (Pydantic on the backend) that is the single authority on what is acceptable.
  1. **Bind to an explicit allowlist of fields.** The handler names the fields it accepts and
     ignores the rest — no mass assignment, no spreading the payload into a model. A user who
     adds `"is_admin": true` to the request body must change nothing.
  2. **State-changing submissions are protected against cross-site forgery** — an anti-CSRF
     token for cookie-based sessions (with `SameSite=Lax|Strict`, `HttpOnly`, `Secure`), or a
     bearer token deliberately sent by the client. A `GET` never changes state, and secrets
     never travel in a URL: query strings land in browser history, logs, and referrers.
  3. **Submission endpoints are rate-limited and bot-resistant** — per-account and per-IP
     limits on anything that sends mail, creates an account, resets a password, or writes to
     the database, with lockout/backoff on repeated authentication failures. Prefer a
     timing-based or honeypot check to a CAPTCHA that punishes the accessible path.
  4. **Errors say what to fix, and nothing about the system.** Field-level messages, all
     failures returned at once rather than one per round trip, and no stack trace, SQL
     fragment, or internal path leaked to the user. Authentication failures stay generic
     ("invalid credentials"), never "unknown email" — enumeration is a data leak.
  5. **Errors are announced, not just coloured.** The invalid field is programmatically
     associated with its message (`aria-describedby`), the error summary receives focus, and
     the failure is conveyed without relying on colour alone — a form that cannot report its
     own errors to a screen reader is broken for the people most likely to be blocked by it.
  6. **The submission is idempotent and the user's work survives failure.** Double submission
     is blocked (idempotency key or POST-redirect-GET), a rejected form re-renders with the
     entered values, and a network failure does not silently discard a long draft.
  7. **What goes in the form is minimised, and what comes out is escaped.** Collect only the
     fields the feature actually needs (GDPR data minimisation), never log a payload with
     credentials or personal data, mark sensitive inputs `autocomplete="off"` only where it
     genuinely helps, and render user-supplied content escaped by default — a stored value is
     an XSS payload until proven otherwise. File fields additionally follow *if a user can
     supply a file, the product accepts an upload* — type, size and content are validated
     server-side there too.
- **Security scanning is a gate, not an afterthought — it runs in pre-commit and in CI.**
  Every repo scans for the two failure modes a human review misses: **leaked secrets** and
  **known-vulnerable code/dependencies**. The scan is wired at both the local boundary
  (pre-commit) and the shared boundary (CI), from the scaffold — never bolted on after an
  incident.
  1. **Secrets never reach a commit.** A secret scanner (gitleaks) runs in pre-commit and in
     CI; a positive is a hard failure, not a warning. `detect-private-key` and the
     `env-file-check` hook stay on. A secret that is already committed is rotated, not
     `.gitignore`d.
  2. **Code is scanned for known weaknesses (SAST).** Python code runs `bandit` (config in
     `pyproject.toml`, tests excluded) in pre-commit and CI; the container/IaC surface runs a
     vulnerability + misconfiguration scan (Trivy filesystem) in CI, and Dockerfiles are
     linted (`hadolint`). High/critical findings fail the build.
  3. **The gate is centralised, not copy-pasted.** The pre-commit hooks come from the
     `project-init` baseline and `chrysa/pre-commit-tools`; the CI jobs are **reusable
     workflows** in `chrysa/github-actions` (`secret-scan.yml`, `sast.yml`) referenced by a
     thin per-repo caller pinned to a tag. A repo does not fork the scan logic — it consumes
     the shared version.
  4. **A container release carries its provenance.** A published image additionally ships an
     SBOM (Syft), a vulnerability scan of the built image (Trivy), and a signature (Cosign) —
     the supply-chain half of *observability & production readiness*.
  5. **A control is never silently disabled.** Skipping or removing a security hook, lowering
     a severity threshold, or `--no-verify` on a security gate is a governed decision recorded
     in `DECISIONS.md`, not a convenience a single commit grants itself. A pre-existing
     unrelated failure is skipped by name (`SKIP=<hook>`), never by turning the gate off.
- **Every project owns its own scope and its own credentials — nothing is shared across
  projects.** Each repository has its own credential: a distinct value, never reused elsewhere,
  and limited to that project whenever the service's plan allows it. One value found in two
  repositories is a defect to rotate and split, not a convenience to keep. One named exception:
  the distribution credential (`RELEASE_TOKEN`), which has to reach every repository — it is
  stored in this repository only, and rotated. From the scaffold:
  1. **SonarCloud: one project key per repo** (`chrysa_<repo>`), analysed under its own
     `SONAR_TOKEN` stored as a per-repo secret, never reused across repos and passed by name
     to the workflow (`secrets: {SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}}`; `secrets: inherit`
     stays banned). Every `status:dev` repo has a SonarCloud project and the `SonarCloud`
     check reports on its PRs — a repo without one is non-compliant debt, tracked and
     resolved, not a tolerated exception.
  2. **Sentry: one project per repo** (slug = repo name, see *Observability — error-tracking →
     GitHub issues*), so one **DSN per project**. The DSN and the Sentry token are per-repo
     secrets, never shared between repos, and every `status:dev` repo ships and actually wires
     its error-tracking project (a provisioned-but-silent project is non-compliant debt).
  3. **The rule generalises to every credentialed tool** (Sonar, Sentry, and any future
     service): the scope is the project. Apart from the exception above, no fleet-wide or
     group-wide credential stands in for a per-project one; a shared token is rotated and
     decomposed into per-project tokens.
- **No hardcoded constants** in code — neither backend (Python) nor frontend (TS).
  All constants and config values (thresholds, business rules, labels, URLs, magic
  numbers) live in **external YAML files** and are loaded at runtime. Code reads them
  through a typed loader (Pydantic Settings backend · generated typed module frontend),
  never as inline literals. Only language-level enums (e.g. `status.HTTP_*`) are exempt.
- **No literal HTTP status codes — use the constants the framework already ships.** A bare
  `200`, `404`, `422`, `500` in code or in a test is forbidden; the value comes from the
  library that defines it: Python `fastapi.status.HTTP_404_NOT_FOUND` (or
  `http.HTTPStatus.NOT_FOUND` outside FastAPI), Django `HTTPStatus`, TypeScript a typed
  status enum/const from the HTTP client layer, C# `System.Net.HttpStatusCode`. This applies
  everywhere the code names a status — route decorators (`status_code=status.HTTP_201_CREATED`),
  raised errors, client-side branching, and **assertions in tests**
  (`assert response.status_code == status.HTTP_403_FORBIDDEN`). The same rule generalises: when
  a standard library or a framework already publishes the constant/enum for a protocol value
  (HTTP methods, MIME types, headers, signal numbers, exit codes), import it — never retype the
  literal. A magic number the reader has to look up is a defect, not a shortcut.
- **No code duplication — the second occurrence is an extraction order.** Copy-pasting a
  function, a fixture, a type, a config block, or a workflow step across files or repos is
  forbidden. The rule is mechanical: the **first** occurrence is code, the **second** is a
  factoring order — the logic moves to the transverse home for its kind and both call sites
  consume it from there. The homes are fixed: shared Python code → **`chrysa-lib`** (or the
  relevant `chrysa/*` library), CI logic → **`chrysa/github-actions`**, commit gates →
  **`chrysa/pre-commit-tools`**, standards/templates → **`shared-standards`**, UI components →
  the design system. Inside one repo, duplication is extracted to a shared module in the same
  layer — never re-typed in a sibling. Rewriting the same logic in different words does not
  make it a different implementation; a near-duplicate diverges silently and costs sixty PRs
  to fix once. Mechanisation: the code-quality analysis service's duplication ratio and `jscpd`-class detectors; a
  reported duplicate block is a defect to factor, not a warning to carry. Legitimate exception:
  a deliberate copy that decouples two projects on purpose (see *projects talk through
  versioned contracts only*) — documented as such, not left implicit.
- **Everything is semantic — the markup, the data, and the URLs.** A surface must be
  understandable by a machine that never sees the pixels: a screen reader, a crawler, an
  AI agent, another service. Meaning lives in the markup and the address, never only in the
  CSS or the JavaScript.
  1. **Semantic URLs.** Resource-oriented and human-readable: lowercase, hyphenated,
     plural-noun collections, a **noun path with no verb or action**
     (`GET /invoices/42`, never `/getInvoice?id=42`, never `/page?id=7`). The path expresses
     the hierarchy (`/projects/42/settings`), the query expresses filtering/pagination/
     selection — not identity. Opaque ids stay out of the path when a stable readable slug
     exists (`/articles/semantic-urls`, optionally `/articles/42-semantic-urls`). A URL is a
     **permanent contract**: it is not renamed on a redesign, and when it must change the old
     one answers `301`, never `404`. REST shapes follow the `api-design` skill; a navigable
     view is always a real URL (see *URL-addressable frontend navigation*).
  2. **Semantic HTML.** The right element for the meaning — `<nav>`, `<main>`, `<header>`,
     `<article>`, `<section>`, `<button>`, `<a href>`, `<table>`, `<form>`, `<time
     datetime>`, `<label for>` — never a `<div>` wired as a control, never a heading level
     picked for its size. One `<h1>` per page and a heading outline with no skipped level;
     images carry meaningful `alt` (or `alt=""` when purely decorative); every input has a
     programmatic label; language is declared (`<html lang>`). **ARIA only fills gaps native
     semantics cannot express** — a native element always beats `role="button"`.
  3. **Structured, machine-readable data.** Any public or shareable page publishes
     **schema.org JSON-LD** appropriate to its type (`Article`, `Product`, `Organization`,
     `BreadcrumbList`, `SoftwareApplication`…), plus the metadata that makes a link
     self-describing: `<title>`, `meta description`, canonical link, Open Graph/Twitter
     cards, `hreflang` on localised pages, a **favicon + app icons + web app manifest**
     (`theme-color` included), and `sitemap.xml` and `robots.txt`. The structured
     data **describes what is actually on the page** — mismatched markup is a defect, not
     an SEO trick. A tab left with the browser's default globe icon is an unfinished page
     (FE-052).
  4. **Semantic code and data shapes.** Intention-revealing names over comments, typed
     contracts over free-form dicts, ISO-8601 dates and explicit units/currency in payloads,
     stable machine-readable codes on errors (see *typed errors*). A field named `data`,
     `value`, or `flag` is a naming defect.
  Mechanisation: the a11y gates already required (Lighthouse ≥ 90, keyboard, contrast) plus
  an HTML-validity/structured-data check on public pages. A page that reads correctly only
  because of CSS is not accessible, not crawlable, and not agent-readable.
- **URL-addressable frontend navigation — mandatory.** Every navigable view/route/tab/
  detail is a **real, semantic URL** (`/projects/42/settings`, not `/#` or a modal with no
  address). Navigating **must change the URL** via the router (History API `pushState`), so:
  1. the change is **recorded in browser history** — Back/Forward move between views, never
     trap or reload the app;
  2. a link is **right-clickable / middle-clickable / ⌘-clickable → open in a new tab**, which
     means it is a genuine `<a href>` (or the router's `<Link>`), **never** a `<div>`/`<button>`
     with an `onClick` that only mutates state;
  3. the URL is **deep-linkable & shareable** — pasting it in a fresh tab lands on the exact
     same view (route params + query for filters/selection/pagination), reproducible without
     prior in-app state.
  Ephemeral UI (transient toasts, open/closed of a purely local menu) may stay stateless, but
  anything a user would bookmark, share, or reload into is a route. This complements
  *UI state survives reload & focus*: persisted view-state that has an addressable identity
  belongs in the URL, not only `localStorage`.
- **A public web surface is legally compliant, consent-respecting, and operable — before it
  ships.** Any surface a stranger can reach on the open web (a product front, a landing page,
  a generated micro-site) is held to a Definition of Done that goes past "it renders". The
  obligations below are non-negotiable for a public surface and marked **N/A** only for a
  surface with no public reach (an internal backoffice behind SSO, a CLI, a headless service);
  the a11y, semantic-markup, form-validation, and GDPR rules already in this canon are
  assumed and not repeated here.
  1. **The legal pages exist and are reachable from every page.** A **privacy policy**, a
     **legal notice** (mentions légales — publisher identity, host, contact), and **terms of
     use** (CGU) are published as real, addressable pages and linked from a persistent footer
     on every public page. They are not lorem-ipsum: they state what the product actually
     does with data. Sourced from the shared `legal/` templates (`mentions-legales.md`,
     `cgu.md`) and the `cgu` / `rgpd-compliance` skills, adapted per product — never invented
     ad hoc, never omitted "for now".
  2. **Cookies and trackers are opt-in, not opt-out.** No non-essential cookie, analytics
     tag, or third-party tracker fires before the user has actively consented; a consent
     banner offers *reject* as prominently as *accept*, records the choice, and the choice is
     revocable. Strictly necessary cookies (the session cookie of *cookies over localStorage*)
     need no consent and are the only ones allowed pre-consent. A pre-ticked box or a
     cookie-wall that only offers "accept" is a defect.
  3. **Applicable local law is checked, not assumed.** The jurisdictions the product serves
     are named, and the obligations they add on top of GDPR/RGPD (consent specifics, age
     gating, sector rules, accessibility law such as the EAA, mandatory notices) are recorded
     in the product's compliance notes before launch. "It works in France" is not a
     substitute for knowing where the users are. Detail: annexe `GOVERNANCE.md`, the
     `rgpd-compliance` and `legal-compliance` skills.
  4. **HTTPS is forced end to end.** Every public surface is served over TLS only: plain
     `http://` **301-redirects** to `https://`, `HSTS` is sent (`Strict-Transport-Security`,
     with a sane `max-age` and, once stable, preload), and no mixed content is loaded. TLS is
     terminated in the platform layer (*the application image never embeds a reverse proxy*);
     the product's obligation is that no reachable route answers in clear text.
  5. **Error states are custom pages that let the user report the bug.** The `404` and `5xx`
     responses render a branded, on-brand page (not the server default, not a stack trace —
     see *errors say what to fix, and nothing about the system*) that keeps the user oriented
     (a way back home, working navigation) and offers a **one-click way to report the
     problem**. The report reaches the team as a GitHub issue via the same path as
     *error-tracking → GitHub issues*, carrying enough context (route, correlation id) to be
     actionable; the user tracks it through product-level statuses only, never the Git thread
     (*bug remontée* obligation). This is the human-facing complement of the automatic
     error-tracking norm.
  6. **No broken links, internal or outbound.** A link that `404`s (or a stale outbound URL)
     is a defect caught before merge: a link-check runs in CI over the built surface, and an
     internal path that must change follows *a URL is a permanent contract* (`301`, never a
     dead end). Renaming a route without a redirect is a broken link by another name.
  7. **Pages are fast, and images earn their bytes.** The frontend meets the declared
     **performance budget** (*performance and cost budgets are declared per profile and
     enforced*): Core Web Vitals in the "good" range and a Lighthouse performance score at the
     per-profile threshold, measured in CI on the built artefact. Images are **compressed and
     served in a modern format** (AVIF/WebP with fallback), sized to their display box,
     lazy-loaded below the fold, and never shipped as a multi-megabyte original — an
     uncompressed hero image is a budget breach, not a detail.
  Mechanisation: a public-surface DoD checklist plus CI gates — TLS/HSTS and header check,
  link-checker, Lighthouse performance + a11y, image-weight budget, and a presence check for
  the legal-page routes and the consent banner. A public surface that ships missing any of
  these is a defect, not a fast follow.
- **Python packaging — `pyproject.toml` is the single source of truth.** `setup.py` and
  `setup.cfg` are **forbidden** for Python packaging (`setup.cfg` allowed only for non-Python
  tooling, e.g. uwsgi). Build backend is **`setuptools`** (never `hatchling`). All tool config
  (`ruff`, `mypy`, `pytest`, `coverage`) lives in `[tool.*]` — external `ruff.toml`, `mypy.ini`,
  `pytest.ini` are forbidden. Distributed libraries use a `src/` layout and follow the Public API
  Contract (`docs/PUBLIC-API-CONTRACT.md`): sorted `__all__`, relative imports in `__init__`,
  `__version__` via `importlib.metadata`, uniform `install()` entrypoint, shared types in `chrysa-lib`.
- **Python is written object-oriented, one class per file.** Behaviour is carried by classes,
  not by a bag of module-level functions sharing state through globals or long parameter
  lists: a cohesive responsibility (a service, a repository, an adapter, a use case, a value
  object) is a **class**, dependencies are injected through `__init__`, and state lives on
  the instance. **One class per module, and the module is named after it** —
  `vehicle_dispatcher.py` holds `VehicleDispatcher`, and nothing else of substance (private
  helpers of that class and its own exception types may live beside it). Method order inside
  a class is fixed: dunder → property → abstract → classmethod → staticmethod → public →
  private, alphabetical within each group. Pure functions remain legitimate where there is
  genuinely no state and no variation point — a stateless transformation, a validator, the
  functional core called by the class — and Pydantic models, dataclasses, enums and
  protocols are classes already. What is forbidden is a `utils.py` grab-bag, a module of
  loosely related procedures threading the same objects through every signature, and two
  unrelated public classes sharing one file.
- **Import the item, not the module — `from x import y; y()`.** Python imports name the
  symbol actually used (`from fastapi import status`, `from datetime import datetime`,
  `from app.services.billing import BillingService`), so call sites read `datetime.now()`
  and `BillingService(...)`, not `datetime.datetime.now()` or a chain of package prefixes.
  Bare `import x` is reserved for the cases where it is genuinely better: a module used as a
  namespace whose name carries meaning at the call site (`import numpy as np`,
  `import json`), or breaking an import cycle. **Forbidden**: wildcard `from x import *`,
  relative imports beyond a package's own `__init__` re-exports, and importing a module only
  to reach one attribute through it. Imports sit at module top level (never inside a function
  except to break a cycle, and that is commented), and are ordered/deduplicated by Ruff
  (`I` rules) — the linter owns the ordering, no hand-sorting.
- **Functions and methods are called with named arguments — positional call sites are the
  exception, not the rule.** A call reads `create_user(name="Ada", role=Role.ADMIN,
  active=True)`, never `create_user("Ada", Role.ADMIN, True)`: the argument names are part of
  what the reader needs, and a bare positional value (especially a bool, a number, or a `None`)
  is a *boolean trap* / magic value the reader has to jump to the signature to decode. So:
  1. **Definitions force it where it matters.** Any function/method taking more than one
     parameter, or **any** boolean/optional/`None`-defaulted parameter, declares them
     **keyword-only** with a bare `*` (`def build(*, source: Source, strict: bool = False)`),
     so callers *must* name them and arguments cannot be silently reordered. Adding a parameter
     then never shifts an existing positional meaning.
  2. **Call sites name their arguments.** Even when a signature still allows positional passing,
     call sites pass by keyword. The narrow, allowed exceptions where positional is clearer:
     a single obvious argument (`len(items)`, `Path(raw)`, `str(value)`), the receiver of a
     dunder, and genuine `*args`/`**kwargs` pass-through.
  3. **Not a substitute for value objects.** Naming four primitives at the call site is better
     than four bare positionals, but a signature that needs many named primitives is still
     *primitive obsession* — the fix is a value object / Pydantic model, then one named argument
     carries it.
  Mechanisation: Ruff `FBT001`/`FBT002` (boolean-positional) already flag the worst case; the
  keyword-only `*` in definitions is the enforcement mechanism the reviewer checks. A public
  API added with a multi-parameter positional signature is a defect.
- **Everything is machine-agnostic and portable — no rule, repo, or script is bound to one
  machine.** A standard, a Makefile target, a script, a hook, a compose file, or a CI job must
  behave identically on any developer machine, any runner, and the server, with nothing but a
  clone and the sanctioned host tools. Concretely, **forbidden**: absolute paths tied to a user
  or host (`/home/<user>/…`, `/Users/<name>/…`, `C:\Users\…`, a hardcoded workspace root), a
  hostname/IP/mount point of a specific box baked into code or config, an assumption that a tool
  was installed a particular way, and "works because my machine has it" reasoning. Instead:
  paths are relative to the repo root (or resolved from `$(git rev-parse --show-toplevel)` /
  the script's own directory), machine-specific values arrive through **environment variables
  with documented defaults** (`.env.example` committed, `.env` never), and anything the code
  needs is provided by the container image. The same portability applies to the standards
  corpus itself: a rule names a *mechanism* (a hook id, a Makefile target, a workflow), never a
  particular machine, user account, or local directory layout. The test is mechanical: a fresh
  clone on an unknown machine, with git + Docker + pre-commit, must reach a green
  `make ci` — if it needs a manual step that only the owner knows, that is a defect.
- **Every external server the service talks to is addressed through the environment — never
  hardcoded.** The location and credentials of anything the service does not itself own — a
  database, cache, broker, object store, another chrysa service's API, a third-party endpoint, an
  SSO/OIDC issuer, an LLM or inference host — arrive as **environment variables** (host, port, URL,
  DSN, region, secret), read once through the typed config loader (Pydantic Settings on the
  backend, the generated typed env module on the frontend), with a committed `.env.example`
  documenting every key and safe local defaults. A hostname, IP, port, or connection string of an
  external server written as a literal in code, a compose file, or a manifest is a defect: it pins
  the build to one environment and breaks *build once, promote the artefact* — the same image can
  no longer travel from local to CI to prod, because its endpoints are baked in. This is the
  transport-level twin of *no hardcoded constants* and of the *adaptation layer*: the endpoint is
  configuration, the client wrapping it is an adapter, and between two chrysa projects the endpoint
  still resolves to a versioned contract, not a private address (*projects talk through versioned
  contracts only*). Secrets travel by env or a secrets manager, never committed (see the `.env`
  rules) — the variable holds the value, the repo holds only the documented key.
- **Data, persistence & migrations follow the `STD-DATA-001` contract.** Every data category
  declares its owner, system of record and classification; schemas and events are versioned and
  migrations are reproducible, ordered, tested, and safe (`expand → migrate → contract`, snapshot
  before destructive change, a rollback or documented restore per migration); backups are
  restore-tested, and data is exportable to an open format with no vendor lock-in. Full rules and
  gates: annexe [`DATA-MIGRATIONS.md`](https://github.com/chrysa/shared-standards/blob/main/standards/annexes/DATA-MIGRATIONS.md)
  (`DA-nnn`).
- **Observability & production readiness follow the `STD-OPS-001` contract.** A deployable
  service exposes startup/liveness/readiness probes, emits structured logs + metrics + traces
  correlated through a common id via **OpenTelemetry with a replaceable backend**, and ships an
  actionable alert + owner + runbook per principal incident. Resource limits and saturation
  behaviour are explicit; graceful shutdown, restart recovery and dependency-loss are tested;
  backup/restore/rollback/degraded mode are documented before the first prod deploy; and the
  service publishes `/version`. Full rules and the Production-Ready gate: annexe
  [`OBSERVABILITY-OPS.md`](https://github.com/chrysa/shared-standards/blob/main/standards/annexes/OBSERVABILITY-OPS.md)
  (`OP-nnn`).
- **APIs, SDKs & public contracts follow the `STD-API-001` contract.** A machine-readable
  contract (OpenAPI/AsyncAPI/JSON Schema) is the canonical interface; public versions are
  explicit with a backward-compatibility guarantee and a dated deprecation policy; errors are
  typed with a machine code + correlation id; collections paginate by cursor; responses are
  **hypermedia-driven (HATEOAS)** — each carries at least a `self` link plus the
  authorization-aware links for the actions and related resources reachable next, so a client
  follows links instead of templating URLs from ids; critical writes
  are idempotent; guards (timeouts, sizes, authz) live in the contract; inter-project contracts
  are tested provider **and** consumer side; SDKs track the public contract, never internal
  models; and events/webhooks are identified, versioned, signed, replay-protected, with bounded
  retry + dead-letter. Full rules and gates: annexe
  [`API-CONTRACTS.md`](https://github.com/chrysa/shared-standards/blob/main/standards/annexes/API-CONTRACTS.md)
  (`AP-nnn`) and the `api-design` skill.
- **Everything runs in a container — the only exception is the slice of a repo genuinely bound to the host OS.** Application code, tooling, dependencies, tests, and the services a project talks to all execute inside images / compose — the container *is* the environment. A repo runs code natively **only** for the part that genuinely requires deep host access (`exempt:native`: desktop apps, OS/hardware agents, editor/IDE extensions, kernel or device work), and **only that part**: its portable pieces (deps, tests, tooling, CI) still containerise. "It is simpler on the host" is not a reason; a real host binding (a syscall, a device, a GUI toolkit, an OS API) is. The three sanctioned host tools (git, Docker, the commit gate) are the only things installed on the machine itself; everything else reaches the developer through `docker compose` / `make docker-*`. A service that could run in a container but does not is drift, not a preference.
- **External dependencies are installed in containers, never on the host.** A project's
  runtime dependencies — language packages (pip/npm/cargo/nuget), databases, brokers, caches,
  system libraries, compilers, CLIs a service shells out to — are declared in the image
  (`Dockerfile`) or in a compose service, and installed **inside the container**. `sudo apt
  install`, `pip install` into the system interpreter, a global `npm -g`, or a locally
  installed Postgres/Redis "to make it work" are **defects**: they make the machine the
  environment, so the build is unreproducible, the version drifts per-machine, and CI and prod
  no longer run what the developer ran. A missing dependency is fixed by editing the image,
  never by installing it on a developer machine. Three sanctioned host tools only, all repo-independent
  and installed **outside** any project tree: **git**, **Docker** itself, and the commit gate
  (`pipx`/`uv install pre-commit`, which provisions its own hook envs — see *the gate is
  host-native*). Everything else runs through `docker compose run` / the `make docker-*`
  targets. Host-bound repos (`exempt:native`: desktop, hardware, editor extensions) are the
  documented exception, and only for the part genuinely bound to the host OS.
- **No virtualenv in a repo — ever.** `venv/`, `.venv/`, `env/` are **forbidden** inside a
  project tree. Python runs in the Docker image (deps baked into the image layer, or a named
  volume for editable installs). A committed or on-disk virtualenv is a bug, not a setup step.
  The only sanctioned local Python is a **uv/pipx tool env stored outside the repo** (e.g.
  `~/.local`, `$UV_CACHE_DIR`), never a folder living next to the source.
- **Tool caches & deps never touch the project tree.** `__pycache__`, `.pytest_cache`,
  `.ruff_cache`, `.mypy_cache`, `.benchmarks`, `node_modules`, and pip/npm/uv download caches
  are regenerable machine artifacts — they must be **invisible in the repo working copy**.
  **Fewest cache files possible is the target:** a cache that earns nothing is disabled outright
  (e.g. `PYTEST_ADDOPTS: -p no:cacheprovider`), and wherever a tool exposes a cache-dir env var it
  is redirected to an **ephemeral out-of-tree location** — `/tmp` for host/CI runs
  (`RUFF_CACHE_DIR: /tmp/ruff_cache`, `MYPY_CACHE_DIR: /tmp/mypy_cache`,
  `PYTHONPYCACHEPREFIX: /tmp/pycache`), a named volume under `/caches` in-container (below). A repo
  or working copy that accumulates cache directories is a defect, not a convenience.
  Enforcement is three-layered and all three are mandatory:
  1. **`.gitignore`** carries the managed canonical block (`templates/gitignore.canonical`) so
     they are never tracked. Appended, not hand-maintained.
  2. **Docker caches live in named volumes**, and every cache-dir env var points **outside**
     the bind mount so nothing is written back into the mounted source:
     ```yaml
     # docker-compose: a container that bind-mounts the repo
     services:
       tests:
         user: "${UID:-1000}:${GID:-1000}"   # host UID — NEVER `user: root`
         environment:
           PYTHONPYCACHEPREFIX: /caches/pycache
           RUFF_CACHE_DIR: /caches/ruff
           MYPY_CACHE_DIR: /caches/mypy
           PYTEST_ADDOPTS: -p no:cacheprovider  # or PYTEST_CACHE_DIR under /caches
           npm_config_cache: /caches/npm
         volumes:
           - .:/code
           - tool-caches:/caches          # named volume, persists across runs
           - node-modules:/code/node_modules   # deps in a volume, shadowing the mount
     volumes:
       tool-caches:
       node-modules:
     ```
  3. **Any container that bind-mounts a repo runs as the host UID** (`user: "${UID}:${GID}"`),
     **never `user: root`** — root-owned artifacts written into a bind mount are unremovable
     without `sudo` and are treated as a defect. Root user is allowed only for containers with
     **no** repo bind mount (e.g. `.:/code` absent).
  4. **Dependency directories are a build output, never a source artifact.** `node_modules` and
     its per-ecosystem equivalents — `vendor/` (Go/PHP), `target/` (Rust/Maven), `.gradle/`,
     `Pods/` (CocoaPods), `bin/`+`obj/` (.NET), and `.venv`/`site-packages` (already forbidden in
     the tree by *no virtualenv in a repo*) — are **generated at build time**, either baked into
     the image layer (`RUN npm ci` / `pip install` / `cargo build` in the `builder` stage) or
     mounted from a **named volume that shadows the bind mount** (`node-modules:/code/node_modules`
     above). They are **never materialised in the working copy on the host**: a `node_modules/`
     (or equivalent) sitting in the project tree is a defect — machine-specific, unreproducible,
     and it shadows the container's own install. The **lockfile is committed; the resolved tree is
     not**, and a fresh clone reaches a green `make ci` without ever running an install on the
     host (see *external dependencies are installed in containers*).
  Regenerable artifacts already in a repo are purged with `scripts/purge-artifacts.sh`.
- **Every tracked file and folder must earn its place — a repo holds only what is useful to it
  now.** A repository contains its own source, its tests, config that is actually loaded, docs
  that are current, and the templates it distributes — nothing else. Forbidden in the working
  tree and in git:
  1. **Superseded or archived documents** whose useful content has been folded elsewhere. Git
     history *is* the archive — a file that "governs nothing", an "undistributed annex kept for
     detail", or a `*_OLD` / `*_backup` copy is deleted, not retained "just in case". Recovering
     it is one `git show` away.
  2. **Scratch and one-off notes** — sprint notes, exported Notion/wiki pages, meeting dumps,
     session scratch. Ephemeral state lives in the tracker (Notion is the source of truth), never
     committed to the repo.
  3. **Stray assets** — diagrams, images or files unrelated to *this* repo's own product (a
     portfolio-wide diagram belongs in the portfolio repo, not a library).
  4. **Idea stubs for projects that live elsewhere** — a placeholder README for a future/other
     project is drift; the project gets its own repo when it starts.
  5. **Generated reports that are not a CI baseline** — an audit/report output is gitignored, not
     committed. Only a file diffed by CI as a drift baseline (e.g. `*.baseline`) is tracked.
  The test is mechanical: a file that governs nothing, is loaded by nothing, and is read by no
  current reader does not belong — delete it. When a deletion would leave dangling references,
  the references are repointed in the same change, never left broken. Checked in PR review; a
  file that fails the test is a defect, not clutter to tolerate.
- **Dockerfiles are multi-stage, with a `production` and a `dev` stage — mandatory.** Every
  application Dockerfile uses named build stages so a single file yields both runtime and
  developer images (`docker build --target production` / `--target dev`). Minimum stages:
  a shared `base` (interpreter + OS deps), a `builder`/`deps` (compiles/installs dependencies),
  a **`production`** target (slim runtime — no dev tooling, non-root `USER`, only the built
  artifact), and a **`dev`** target (production + test/lint/debug tooling, editable install,
  live-reload). A single-stage Dockerfile, or one missing either `production` or `dev`, is a
  defect. Compose services select the target explicitly (`build.target: production|dev|tests`).
  Canonical shape + Python 3.14 example: the `dockerfile-multistage` skill.
  *Exemption — container-collection repos:* a repo whose product **is** a set of standalone
  utility/tool container images (e.g. `usefull-containers`), not one application, is exempt from the
  `production`+`dev` two-stage rule per image — each image is single-purpose. Such images still must
  not embed a reverse proxy and still run as non-root where they bind-mount host paths.
- **App containers ship the app only — the platform layer is the owner's responsibility.** An
  application image/container **never embeds a reverse proxy** (any TLS-terminating or routing
  front). The app container exposes its own port and speaks plain HTTP;
  routing, TLS, virtual hosts, and load-balancing live in the **platform layer** (the owner's
  reverse proxy with automated TLS/ACME certificate management on the host, or `deploy/k8s/`
  ingress), out of the app image. A static
  frontend may use a minimal internal web server to serve its own built assets, but it does **not**
  proxy other services. Baking a reverse proxy into an app container is a defect (couples the app to
  infra, duplicates the platform, and breaks the ownership boundary).
- **Only a publicly useful port is published — everything else stays on the container network.**
  A `ports:` entry exists **only** for what a human or an external system outside the stack
  genuinely consumes: in practice the product's public entry point, and nothing else. Databases,
  caches, brokers and their management UIs, search engines, object storage, internal APIs,
  metrics/`/debug` endpoints and dev tooling communicate **by service name over the container
  network** (`expose:`, or nothing at all — service DNS is enough); publishing one is a defect.
  This is not hygiene, it is exposure: on a Docker host a published port is inserted into
  `nftables`/`iptables` **ahead of** `ufw`/`firewalld`, so `ports: "5432:5432"` puts the database
  on the public internet even when the host firewall denies everything. When a host-side tool
  genuinely needs access, bind the loopback explicitly (`127.0.0.1:5432:5432`) in a local
  override — never in the committed base stack. In Kubernetes the same rule reads: every
  `Service` is `ClusterIP` except the ingress-fronted entry point; `NodePort`, `LoadBalancer`,
  `hostPort` and `hostNetwork` need an ADR (a `hostPort` also bypasses `NetworkPolicy`).
  Detail: annexe `CONTAINERS-K3S.md` CT-015.
- **A compose file is minimal — declare only what the stack needs, default the rest.** A
  `docker-compose*.yml` is a description of *this* stack, not a copy of Compose's defaults. It
  declares the services, their `build.target`/`image`, `depends_on`, `environment`, volumes
  and `restart` — and **nothing Compose already does for you**. Forbidden as
  noise: an explicit `networks:` block re-declaring the default bridge and wiring every service
  to it (Compose already puts all services on a shared default network with service-name DNS —
  see the ports rule), a redundant `container_name`, a `version:` top-level key (obsolete in
  Compose v2), commented-out dead services, copy-pasted blocks that a YAML anchor or an
  `extends`/override file would fold, and env values inlined where an `.env` / `env_file`
  belongs. Environment- or developer-specific settings (a loopback port bind, a source bind
  mount for hot-reload, debug flags) live in `docker-compose.override.yml` or a `*.dev.yml`,
  never in the committed base stack. The test is mechanical: every line in the base compose
  file is one a reader could not have inferred from Compose's defaults — a line that only
  restates a default is deleted. Detail: annexe `CONTAINERS-K3S.md` CT-019.
- **Dev stage must hot-reload.** The `dev` target/service provides live auto-reload so a source edit
  is reflected without a manual rebuild/restart: the backend's autoreload runner and the
  frontend's dev server with HMR, watched via the compose
  `develop.watch` sync or a source bind mount. A `dev` image identical to `production` (no reload) is
  not a dev image. Mechanised by the `compose-dev-hot-reload` hook
  (`chrysa/pre-commit-tools`): a compose service targeting the `dev` stage with neither a bind
  mount nor a `develop.watch` sync action is flagged at commit time.
- **Local dev runs the code in-container, live, in debug mode — never the production server.**
  The local development loop is edit-on-host, run-in-container, and the three properties below
  are non-negotiable because together they make "it ran on my machine" mean "it ran the way the
  container runs it":
  1. **Sources are synchronised host ↔ container.** The code the developer edits on the host is
     the code executing in the running `dev` container, with **no rebuild step** between save and
     effect — via a source **bind mount** (`.:/app`) or Compose `develop.watch` **sync** (not
     `sync+restart` for interpreted code, which defeats the point). A dev workflow that requires
     `docker build` after every edit is a defect: it is not a dev loop, it is a slow CI loop.
  2. **The dev process is the framework's dev server with autoreload, not a production server.**
     The `dev` stage launches the app through its **autoreloading dev runner** — the framework's own
     reload-enabled dev server (backend hot-reload, frontend dev server with HMR) — so a
     source change reloads the process automatically. A **production WSGI/ASGI/static server —
     a multi-worker application server, a static or reverse-proxy server fronting built assets, an
     application server **without** autoreload, a compiled release binary — is forbidden in the `dev`
     stage**: those exist for the
     `production` target (multi-worker, no reload, no debugger), where reloading on every edit and
     exposing a debugger would be exactly wrong. The `dev` and `production` stages differ **here**,
     not only in installed tooling.
  3. **Debug mode is on in dev.** The dev process runs with the framework's debug switch enabled
     (`DEBUG=1`, `--debug`, `--reload`, `NODE_ENV=development`) — verbose errors, the interactive
     debugger/PDB attach, and autoreload — and that switch is **off in production by contract**
     (`DEBUG` false, no debugger, no stack traces to the client; a debug-on production build is a
     security defect, see *every form is a hostile input surface* and the session rules). Debug is
     a **per-environment flag read from config** (*no hardcoded constants*), never a literal baked
     into an image that ships to prod.
  In short: same sources, live, debug-on, dev runner in `dev`; a frozen copy, no reload, debug-off,
  production runner in `production`. A `dev` service that runs `gunicorn`/`serve`, needs a rebuild
  to see a change, or ships with debug off is not a dev environment. Extends *Dev stage must
  hot-reload* and is checked by the same `compose-dev-hot-reload` hook plus review.
- **Default to dev mode when starting an app locally — any other mode only when explicitly asked.** Running an app on the developer machine (yourself, an agent, a `make` target, a README's first step) starts it in the framework's **development mode** by default: the dev server, autoreload on, debug on, the dev-stage container (`target: dev`). A production/staging/prod-like local run happens **only when a mode is explicitly requested** — reproducing a prod-only bug, a perf measurement, a release smoke-test — and is stated as such. Absent an explicit mode, dev is the default; never launch the production server locally to "just run it". This is the local-run counterpart of *local dev runs the code in-container, live, in debug mode* — that rule governs *how* the dev process runs, this one fixes *which* mode is chosen by default.
- **`.dockerignore` mandatory & exhaustive** — at minimum `.git`, `node_modules`, `__pycache__`,
  `.env*`, `*.log`. Base images pin an explicit version or digest (never a bare `FROM …:latest`);
  no secret in build args or image layers (BuildKit secrets or runtime env only). Every application
  Dockerfile declares a `HEALTHCHECK`, and compose services set `restart: unless-stopped`.
- **Healthchecks live in the Dockerfile, and are language-agnostic and native.** The probe is
  the image's `HEALTHCHECK`; a compose `healthcheck:` exists only to override it locally (dev
  port, interval) or for a third-party image that ships none. It never calls the project's
  language runtime (`python -c`, `node -e`, `npm run`, `manage.py`): use the service's own probe
  (`pg_isready`, `redis-cli ping`), else `bash` `/dev/tcp`, else an HTTP client already in the
  base image — never install `curl` just to probe. Detail: annexe `CONTAINERS-K3S.md` CT-004.
- **Setup wizard & config panel** (deployable web apps/services — not libs, CLIs, utilities). A
  first-run **setup wizard** (CLI or web) covers DB, admin user, integrations, secrets and locale;
  it is **idempotent**, detects missing prerequisites with explicit fixes, and offers a CI skip
  (`SETUP_NON_INTERACTIVE=1`). On missing/invalid config at startup or runtime, the app **redirects
  to `/setup`** rather than crashing or showing a generic error. An admin **configuration panel**
  (auth-gated CRUD API) manages runtime config with a versioned audit trail, hot-reload where
  possible (else a `RESTART_REQUIRED` flag), and JSON export/import for backup and cross-env cloning.
- **A game is DRM-free and fully playable solo offline.** The single-player experience is
  complete **without a network, an account, or a licence check** — unplug the machine and the
  game still starts, saves, loads, and can be finished. **No DRM of any kind**: no licence
  server, no phone-home activation, no online entitlement check, no always-on requirement, no
  third-party wrapper gating launch. A copy someone owns keeps working when the servers are
  gone, the company is gone, or the network is down; a build that will not start offline is a
  defect, not an anti-piracy measure. Saves are **local, open and portable** (JSON/SQLite in
  the platform's user directory, copyable, not encrypted against their owner) — the
  *portable personalisation data* pillar applied to a save file. Online features (multiplayer,
  leaderboards, cloud sync, telemetry, stores) are **additive layers over a complete offline
  game**: losing one degrades a feature, never the ability to play. The offline path is
  **tested with the network disabled**, on a machine that never signed in — an offline mode
  nobody exercises is one that has already stopped working. Detail: annexe
  `ARCHITECTURE-DDD.md` AR-045.
- **Every product that is operated ships a management backoffice.** As soon as a product has
  users, content, or work that someone has to *run* — accounts to unlock, an import that
  failed, a job stuck in a queue, a flag to flip — it ships an authenticated **admin
  backoffice** covering that work. The test is blunt: **if operating the product in practice
  means SSH, `psql`, or a hand-written script, the backoffice is missing** — and the day a
  real incident lands, the operator improvises a `UPDATE` on production at 23:00.
  1. **It covers the operations the product actually needs**, not a generic table browser:
     accounts (invite, roles, deactivate, delete with their data), the domain entities support
     is asked about, moderation/quarantine where content is user-supplied, runtime config and
     feature flags (see *setup wizard & config panel*), background jobs and queues with a
     **retry** and a visible failure reason, and the deployed versions of the running pieces.
  2. **Admin power is a role, not a person.** Access is gated by an explicit permission set
     behind the identity hierarchy — never a shared login, never "the first account created",
     never an environment variable holding a master password. Sensitive operations
     (impersonation, export, deletion) are separately granted, and impersonation is announced
     in the UI and terminated by an explicit exit.
  3. **Every admin action is audited** — who, what, when, on which record, with the before and
     after. The audit trail is written by the same path that performs the action, not
     reconstructed from logs, and it is readable *in* the backoffice: an admin surface that
     cannot answer "who changed this and when" is where accountability quietly ends.
  4. **Destructive actions are confirmed, scoped and reversible** — a typed confirmation for
     the irreversible ones, soft delete or quarantine over hard delete, bulk operations bounded
     and previewed before they run. "Delete all" without a preview is an incident generator.
  5. **It shows the least data that answers the question.** A support view surfaces what the
     operator needs and masks the rest; secrets and credentials are never displayed, only
     rotated. Reading a person's data through the backoffice is itself an audited act.
  6. **It is a product surface, held to the product's standards** — same design system, dark
     mode, WCAG 2.1 AA, semantic URLs, i18n, tests and error handling. An admin panel treated
     as a throwaway becomes the least reliable part of the system, operated under stress, by
     the people with the most destructive permissions.
- **The container is versioned separately from the application it hosts, and an admin can see
  what is actually deployed.** An image and an app are two artefacts with two lifecycles: a
  rebuild that only picks up a new base image, a patched OS library or a changed entrypoint
  produces a **new image version carrying the same application version** — and a redeploy of
  the same app on a fresh image is exactly the change an incident review needs to see. So the
  two versions are recorded and surfaced side by side; conflating them turns "we redeployed"
  into an untraceable event.
  1. **Both identities travel with the image.** Every image carries OCI labels — at minimum
     `org.opencontainers.image.version` (the image's own version),
     `org.opencontainers.image.revision` (git SHA), `org.opencontainers.image.created`, plus
     the application version it packages. They are build arguments injected by CI, never
     hand-edited.
  2. **Deployments pin a digest, never a moving tag.** `:latest` is not a version; a
     manifest or compose file references `image@sha256:…` (or an immutable tag) so what runs
     is exactly what was tested — see *build once, promote the artefact* (`CI-046`).
  3. **The service publishes what it is** — a small, unauthenticated-safe endpoint
     (`/version` or the health payload) returning the **application version**, the **image
     tag and digest**, the git SHA, the build timestamp and the environment name. No secret,
     no dependency inventory: enough to answer "which build is this?" and nothing more.
  4. **The frontend shows it to admins, and knows its own.** The admin surface (config panel,
     about screen, footer of an admin page) displays the **frontend build version** — embedded
     at build time, not read at runtime — next to the backend's application version, image
     digest and environment. A support conversation that starts with "which version are you
     on?" and cannot be answered from the interface is a defect.
  5. **A version mismatch is surfaced, not silently tolerated.** When the frontend detects
     that the backend's version changed under it, or that its own build no longer matches the
     API it is talking to, it tells the user and offers a reload rather than failing in
     obscure ways. Deployed versions per environment are also visible from the platform side
     (release notes, deployment log), so "what is in production" never requires a shell.
- **If a user can supply a file, the product accepts an upload.** Wherever the workflow
  involves a file the user already has — an import (CSV, JSON, GPX, ICS…), an avatar or image,
  an attachment or supporting document, a configuration or dataset, a log or a crash dump sent
  for support — the surface ships a **real upload path**. Telling the user to paste the
  contents into a textarea, to drop the file on the server themselves, to send it by mail, or
  to re-type what they already hold is a defect, not a simplification: it moves work onto the
  person who has the least tooling for it.
  1. **A real control, not a styled `<div>`** — a native `<input type="file">` with a
     programmatic label (accept multiple only when the flow does), reachable and operable by
     keyboard, plus drag-and-drop as an *addition* for pointer users, never as the only way in.
     Accepted formats and the size limit are stated **before** the user picks, not discovered
     through a rejection.
  2. **Feedback while it travels** — visible progress, a cancel, and a result state per file
     (accepted / rejected with the reason / retryable). Anything that can take more than a
     couple of seconds is resumable or chunked, and a failed upload never silently loses the
     user's selection.
  3. **The server trusts nothing the client says.** Type is determined by inspecting the
     content, not the extension nor the client-provided MIME; size is capped server-side;
     the filename is sanitised and never used as a filesystem path; archives are bounded
     (decompression limits). Rejections come back as typed errors with a message that says
     what to do.
  4. **Stored behind a port, not in the tree** — files go to an object store or a dedicated
     volume through a `BlobStore`-style adapter (strategic pillar 5), never into the repo,
     the web root, or a path the user can traverse. Content is served through the
     application's authorisation, or by a signed, expiring URL — never by guessable path.
  5. **What comes in must be able to come out.** Every uploaded file is listable, replaceable,
     downloadable and deletable by the user who owns it, and is included in the data export
     (strategic pillar 3). An upload with no delete and no export is lock-in with a progress bar.
- **A floating assistant where it earns its place — never as decoration.** Any human-facing
  product whose users face a **non-obvious surface** (a dense cockpit, a multi-step form or
  wizard, a query/graph/config console, an admin panel with domain jargon) ships an **in-app
  floating assistant**: a persistent, dismissible affordance that answers "what am I looking
  at / what do I do next" **in context**, without leaving the page. The value test comes
  first — a product with two screens and no jargon does not get one, and shipping an empty
  chat bubble is worse than shipping nothing. Where it is warranted, it obeys the same rules
  as the rest of the app:
  1. **Context-aware, not a generic chat box** — it receives the current route, selection and
     visible state, and its opening move is a useful suggestion about *this* screen.
  2. **Opt-in and reversible** — off by default behind a documented flag/config key
     (`ASSISTANT_ENABLED`-style), dismissible, and its position/open state persists per user
     (see *UI state survives reload & focus*). It never steals focus, never blocks the
     underlying surface, and never auto-opens on every visit.
  3. **Governed like any agent** — read-only Q&A is R0/R1; the moment it *acts* (writes, calls,
     runs, changes state) the full agentic envelope applies: versioned manifest, typed I/O,
     least privilege, risk level with proportionate confirmation and dry-run, audit trail.
     Detail: annexe `AGENTIC-CAPABILITIES.md`.
  4. **Provider-independent** — inference goes through the local port with ≥2 tested adapters
     (strategic pillar 1); no vendor SDK in the product's business code, and the assistant
     degrades to a documented help panel when no model is reachable.
  5. **Accessible and quiet** — reachable and closable by keyboard (visible focus, `Esc`
     closes), announced to assistive tech, honours `prefers-reduced-motion`, and respects the
     WCAG 2.1 AA + design-token rules like every other surface. It is lazily loaded behind a
     shape-accurate placeholder so it never delays first paint.
  6. **Scoped and honest** — it answers from the product's own data and docs, says "I don't
     know" rather than inventing, and states what it did after acting.
  A desktop/overlay assistant (the `floating-agent` pattern) follows the same rules outside the
  browser: overlay-only, dismissible, no capture of surfaces the user did not consent to.
- **The repository architecture is legible to an agent — optimised for Claude, not only for
  humans.** An AI agent reads a repo through a narrow window: it cannot skim thirty files to
  infer a convention. So the layout itself carries the answers, and a repo where an agent has
  to guess is a defect.
  1. **One entry point that says what to do now** — `CLAUDE.md` (repo-specific rules, layered
     over the inlined standards block) plus `primer.md` (current state, next action), read
     before anything else. `AGENTS.md`/`copilot-instructions.md` stay generated from the same
     source, never hand-diverged.
  2. **Every non-trivial folder carries a `README.md`** stating role, structure, what belongs
     in it and — critically — **what must not**, so a file lands in the right layer at write
     time instead of in review.
  3. **Predictable, name-addressable structure** — layers named after the architecture
     (`domain/`, `application/`, `infrastructure/`, `interfaces/`), one class per file with
     the module named after it, test file mirroring the source path. Finding *where* something
     lives is a naming derivation, never a search.
  4. **Small units by contract** — the file/function/complexity gates (500 / 50 / 10) exist so
     a unit fits in one read; the same reason bans god-objects and `utils.py` grab-bags.
  5. **Machine-readable seams** — typed signatures, Pydantic/OpenAPI contracts, YAML config
     with a typed loader, `docs/adr/` for the *why*. An agent should be able to answer "what
     breaks if I change this" from types and contracts, not from tribal memory.
  6. **Task-shaped tooling over prose** — the repeatable operations are `make` targets and
     shared skills (`.claude/skills/`), so an agent invokes a named contract instead of
     reconstructing a command line. Every documented command exists in the Makefile.
  7. **Session continuity** — decisions, known issues and progress live in `.claude/memory/`
     (see *Session lifecycle*), so the next session starts from state, not from scratch.
  The test is mechanical: drop a fresh agent in the repo with no conversation history — it
  must find the entry point, the layer to touch, the command to run and the gate to pass,
  from committed files alone.
- **Raised errors are typed** — in any language whose type system allows it. Code raises a
  **domain-specific exception class** (Python: a module `…Error(Exception)` hierarchy rooted in one
  base per bounded context; TypeScript: `class XError extends Error` with a discriminant field, or a
  typed `Result`/`Either`; C#: a derived `Exception`). **Forbidden**: raising a bare `Exception`/
  `RuntimeError`/`Error`, `throw "string"`, `throw {code: …}` object literals, or signalling failure
  by a magic return value (`None`/`-1`/`false`) where an error type is expressible. Catch sites match
  the narrowest type (`except ValidationError`, never bare `except:`/`except Exception` outside a
  top-level boundary), and every error carries a stable machine-readable code plus a message that
  says what to do. The public error taxonomy of a module is part of its contract — documented and
  versioned like its signatures. Detail: the `error-handling` skill.
- **Failures are contained, and observable.** A *local* error must not become a *global* one: a
  failing dependency, task, or request is isolated so the rest of the system keeps serving.
  Beyond the type + stable `code`, an error carries the taxonomy fields it needs to be triaged —
  `category`, `severity`, `retryable`, `scope`, a `correlation_id` threading it across services,
  and both a user-facing and an operator-facing message. Every outbound call has an explicit
  **timeout** and **bounded retries** (never an unbounded retry loop); a repeatedly-failing
  dependency is fronted by a **circuit-breaker**, and independent workloads by a **bulkhead**, so
  one saturated path cannot drown the others. Errors are emitted to the shared observability
  backend (**Mirador** or a compatible one), correlation id included, not just written to a local
  log. A surface's Definition of Done includes its error paths, not only its happy path.
- **Prefer a lookup table to a state machine.** Branching on a value — dispatch, routing, parsing,
  handler/strategy selection, enum → behaviour, status → transition — is expressed as a **hash
  table** (`dict`/`Record`/`Map`) from key to handler or value, **not** as an `if/elif` ladder, a
  `switch`/`match` cascade, or a hand-rolled state machine with a `self._state` variable. The
  mapping is data: declared once, typed (`dict[Status, Handler]`), exhaustive over the key domain
  (checked by the type system or a test), and extended by adding a row — never by editing control
  flow. This keeps cyclomatic complexity flat and makes every branch independently testable. An
  explicit state machine is legitimate only when the transitions genuinely carry state-dependent
  semantics no table can express (concurrent protocol, long-running workflow, parser with a stack);
  choosing one is a documented decision, and even then transitions themselves live in a
  transition **table**, not in nested conditionals.
- **Decompose into small, independently unit-testable methods.** A function does one thing at one
  level of abstraction; anything with its own name, branch, or rule is extracted so it can be
  called and asserted **in isolation, without I/O, without mocks of the whole world**. Concretely:
  pure business rules are separated from orchestration and from I/O (compute in a pure function,
  side effects at the edges), so a test needs no DB/HTTP/filesystem to exercise the rule; a private
  helper that is hard to test in isolation is a signal the seam is in the wrong place, not a reason
  to skip the test. This is what makes the *max function lines 50* / *complexity ≤ 10* gates
  achievable rather than gamed, and it is the mechanism behind the coverage floor: coverage reached
  only through end-to-end paths, with untestable god-functions underneath, does not satisfy this rule.
- **Code is read far more often than it is written — optimise for the reader, and standardise
  the form.** Two properties, and both are reviewable:
  1. **Readable.** A reader — human or agent — understands *what* a unit does from its name and
     signature, and *why* from the surrounding names, without reconstructing it line by line.
     Concretely: intention-revealing names (`is_dispatchable`, not `check`, `flag`, `tmp`, `data`,
     `d`, `x`), no abbreviation that is not domain vocabulary, guard clauses instead of nested
     `if`s, one idea per line, explicit over clever. A comment explains a *why* that the code
     cannot carry; a comment that restates the code is noise, and a comment that compensates for
     an unreadable line is the wrong fix — rename or extract instead.
  2. **Standardised.** The same intent is written the same way everywhere: the formatter and the
     linter own the form (Ruff format + Ruff lint on Python, ESLint + Prettier on TS), and their
     verdict is not negotiated in review. Style is never a review topic — the tool already
     decided. Two files solving the same problem in two different shapes is a defect even when
     both work.
- **Avoid lambdas and anonymous constructs — a named function is the default.** An anonymous
  function has no name, so it cannot be described, called from a test, or found in a traceback:
  the stack frame reads `<lambda>` and the reviewer reads a puzzle. Rules:
  - **Python: a `lambda` is only ever an inline key/predicate that fits on the line it is used
    on** (`sorted(items, key=lambda i: i.rank)`). Assigning a lambda to a name is forbidden —
    `f = lambda x: …` is a `def` written badly (Ruff `E731`). Anything with a branch, a call
    chain, or its own rule becomes a `def` with a name, and prefer `operator.attrgetter`/
    `itemgetter` where they say it more plainly.
  - **TypeScript/JS: arrows stay as short callbacks** (`map`/`filter`/`reduce`, one-to-three-line
    predicates) or as a component's inline handler when it merely forwards. A handler carrying
    logic is a named function, hoisted out of the render path.
  - **Forbidden in every language**: an anonymous function longer than ~3 lines, a nested named
    function over 5 lines (extract it to the top level), a lambda used to defer or fake a
    dependency where an injected object belongs, and clever one-liners — a nested comprehension
    with two `for`s and a condition, a chained ternary — that trade a reader's minute for a
    writer's second.
  The test is mechanical: if you cannot give the expression a name that fits in three words, it
  is doing too much to stay anonymous. Mechanisation: Ruff (`E731`, `C901`, `PLR0912`, `SIM`),
  ESLint (`func-style: declaration`, `max-nested-callbacks: 2`, `complexity`).
- **Basic optimisations and known anti-patterns are caught in review and in CI.** Code is written
  correct-then-obvious first — **no speculative micro-optimisation**, no premature caching, no
  hand-tuned trick without a measurement (profile before optimising; `perf` claims come with
  numbers). But the *basic* wins are non-negotiable because they are algorithmic, not clever:
  1. **Right data structure** — membership test on a `set`/`Map` (O(1)), not a linear scan of a list;
     index/dict lookup instead of a nested loop (O(n²) over a joinable key is a defect);
     a single pass instead of repeated traversals of the same collection.
  2. **No work in a loop that is loop-invariant** — hoist the constant computation, the compiled
     regex, the config read, the connection setup.
  3. **No N+1, and query the store efficiently** — database queries and network/API calls are
     batched or eager-loaded (`selectinload`/`joinedload`, bulk endpoints); a query inside a `for`
     over rows is a defect. In the same spirit: an **existence check** uses a dedicated exists-query,
     never a full fetch then a length; **writes are batched** (bulk create/update) instead of a loop
     of single-row writes; only the **columns/fields actually used** are selected (projection, not
     `SELECT *` into an object graph); and **aggregation runs in the store**, not a Python/JS loop
     summing rows the app just pulled over the wire. Frontend equivalent: no request per list item,
     no re-render per keystroke without debounce, no unmemoised derived state recomputed on every
     render.
  4. **Bounded resources** — no unbounded `SELECT *` / unpaginated list endpoint, no full-file read
     of arbitrary-size input (stream it), explicit timeouts on every outbound call, connections and
     file handles closed via context managers. Every column used to **filter or sort a large table
     is indexed** — an unindexed predicate on a growing table is a latent full scan.
  5. **Known anti-patterns are named and rejected**: god object/function, copy-paste duplication
     (factor into `chrysa-lib` — see *no code duplication*), boolean trap parameters, primitive
     obsession over a value object, deep nesting (guard clauses instead), mutable default arguments,
     shared mutable global state, silent `except: pass` (see *typed errors*), stringly-typed domains,
     circular imports, and dead code kept "just in case" (git is the archive).
  Mechanisation: Ruff (`C901`, `PLR*`, `B`, `SIM`, `PERF`, `RUF`) + Mypy on Python, ESLint
  (`complexity`, `no-await-in-loop`, `react-hooks/exhaustive-deps`) on TS, the code-quality
  analysis service rating **A** with 0 hotspot on both. A finding here is a defect to fix, not a warning to carry.
  The armed Ruff selection is the canonical set distributed by `scripts/pyproject-ruff-merge.py`
  and merged into each repo's `[tool.ruff.lint] select` — the script is the source of truth for
  which codes are on. Two rules that the `PLR*`/`RUF` shorthand above would otherwise imply are
  **deliberately excluded**, and stay excluded until a decision says otherwise:
  - `PLR2004` (magic-value-comparison) — 2519 findings across the 65 repos. Hardcoded constants
    are a chantier with its own remediation (extract to an enum or external config), not a flag
    to flip; arming it would turn every gate red at once.
  - `RUF001` (ambiguous-unicode-character-string) — 493 findings concentrated on 4 repos, all of
    them French user-facing copy using typographic characters (apostrophes, non-breaking spaces).
    The rule is right about the codepoints and wrong about the intent. A repo that wants it may
    arm it locally together with `lint.allowed-confusables`.
- **A cache is a correctness contract, not a sprinkle of speed.** The moment a value is cached,
  three questions must have answers, or the cache is a bug: **how it expires**, **how it is
  invalidated**, and **what it may not hold**. Concretely: caching is **read-through / cache-aside**
  behind the data-access layer, never scattered `get`/`set` calls in business code; every entry has
  a **TTL taken from the per-repo contract** (*no hardcoded constants* — a literal `3600` in a
  decorator is the defect), and the store is **bounded** (a max size / eviction policy — an
  unbounded cache is a memory leak with latency). A **write invalidates or updates** the entries it
  affects in the same path (a read-your-writes guarantee — a stale cache after a mutation is the
  same defect as FE-080's stale screen), and a cache miss under load is **stampede-protected**
  (single-flight / lock / jittered TTL) so an expiry does not turn one slow query into a thousand.
  What is **never cached** is as governed as what is: an **authorization decision** is not cached
  across principals, and **personal/secret data** is cached only within its classification
  (`DA-001`, `GV-040`) with an owner. Cache keys are namespaced and versioned so a shape change
  cannot serve a poisoned old value. A cache nobody can explain the invalidation of is removed.
- **Deferred work is a governed job, not a fire-and-forget.** Any work pushed to a background
  queue / worker / scheduler is, by contract: **idempotent** (safe to run twice — a redelivered or
  retried job produces no double effect, mirroring `EV-030`); **bounded** — an explicit **timeout**,
  a **bounded retry** with backoff, and a **dead-letter / failure sink** so a poison job neither
  retries forever nor vanishes; and **observable** — a failed or stuck job **surfaces** (a metric,
  an alert, an admin-visible state), it is never swallowed silently. A **scheduled** task has a
  named **owner** and a runbook like any incident source (`OP-020`). No **business capability is
  reachable only through a job with no manual/admin trigger** — an operator must be able to inspect,
  retry, and cancel it from the backoffice (*every product ships a management backoffice*). Jobs are
  deferred *work*; a real-time *stream* is `EVENTING.md` — related, not the same. The queue/broker
  is reached through an adapter (pillar 5), its endpoint from the environment.

## Quality gates

- Test coverage **>= 85%** by default. A repo may override upward, never below 80%.
- Lint warnings: **0**. Mypy clean. Code-quality analysis service rating **A**, 0 security hotspot.
- Max function lines 50 · max file lines 500 · cyclomatic complexity heuristic <= 10.
- **Performance and cost budgets are declared per profile and enforced.** Frontend bundle,
  Docker image size, startup time, memory, CPU, latency, throughput, storage and log volume
  each carry a budget; AI paths additionally budget tokens, cost, latency, concurrency and
  cache. CI measures them and **blocks significant regressions** (info → warning → error); an
  overrun carries a justification, an impact measurement and a reduction plan — never a silent
  pass. Detail: annexe `CI-CD.md` CI-053.

## Design system

**Every product with a human-facing interface keeps a versioned `DESIGN.md` contract.** A
repository that ships, prototypes or actively builds such a surface — web app, Django Admin
customisation, native or overlay app, browser/editor extension, interactive TUI, game menu/HUD,
UI library, configured dashboard — keeps a root `DESIGN.md` started from
`shared-standards/templates/DESIGN.template.md`. A repository without one needs no placeholder; a retired or
migrating surface records that status instead of new requirements. The contract:

- **Starts from the product, not an aesthetic** — users, devices, priority tasks, journeys and
  navigation come first; the visual identity is then chosen for that product and justified (the
  brand-brief method in `shared-standards/docs/DESIGN-SYSTEM.md`). No uniform dashboard, palette or library is
  imposed across products. Public `DESIGN.md` catalogues and other references are inspiration
  only: no third-party logo, proprietary typeface, trade dress or layout is copied.
- **Owns no token values** — colours, type, spacing, radii, motion and component variants live
  once, in code (CSS variables, theme files, `@chrysa/ui`, engine assets); `DESIGN.md` links that
  source and records intent and usage rules. Machine-readable token front matter (the Google
  `DESIGN.md` format) is allowed only when the file is the declared source and the code tokens
  are generated from it. A UI library owns a component contract; its consumers keep their own
  identity and journeys.
- **Separates facts from intent** — each statement is marked *implemented* (with a source
  link), *decided* (by whom, when) or *proposed*; known gaps and open choices are listed, never
  presented as shipped.
- **Turns "modern and ergonomic" into observable criteria** — the acceptance list of
  `shared-standards/docs/DESIGN-CONTRACT.md`, adapted to the support: identifiable primary action, predictable
  navigation, density fitted to the content, explicit forms that keep input after an error,
  keyboard use with visible focus, understandable action feedback, behaviour across screen or
  window sizes, functional motion with reduced-motion support, and loading / empty / error /
  offline / stale-data / reconnect states.
- **Records asset provenance** — source or generator, author, licence, required attribution,
  permitted use, formats and location for every font, icon, image and generated asset; assets
  are served locally where feasible. A generated asset is not assumed free of third-party rights.
- **Is one entry point** — the root file may link detailed specs kept next to the frontend
  (`frontend/DESIGN.md`, `web/DESIGN.md`, …); a statement lives in one of them, never both.
- **Ships proof** — a UI change updates the contract and records what was verified (journey,
  viewport or window sizes, keyboard, contrast, failure states, reduced motion) and what could
  not be run. Static lint — `prism-ai-lint` included — checks that the document is well-formed
  and its references resolve; it does not certify usability, visual quality or accessibility.

Every human-facing surface is built from a shared design system — no ad-hoc style values in
components. This complements *dark mode + WCAG 2.1 AA* and the `ui-ux` skill.

- **Design tokens are the single source of style** — colours, typography, spacing, radii,
  shadows, z-index live as tokens (JSON/CSS vars) consumed by code. **No** hardcoded style
  literals in components (mirrors *no hardcoded constants*).
- **Versioned brand kit** — primary/secondary/semantic palette, **≤ 2 type families**, logo
  (variants + clear space), one icon set. Defined and versioned, not per-repo reinvented.
- **Living component library** — reusable components with documented states and variants
  (Storybook or equivalent); one canonical implementation per component.
- **Systematic spacing scale & grid** — spacing on a fixed scale (4/8 px base), shared grid
  and breakpoints; no arbitrary margins.
- **Defined type hierarchy** — explicit type scale (size, weight, line-height, tracking) with
  named roles (`display/title/body/caption`), never ad-hoc sizes.
- **Systematic interaction states & feedback** — every interactive element exposes
  hover/focus/active/disabled; every action gives visible feedback (< 100 ms); visible keyboard
  focus is mandatory.
- **Consistent UX writing** — voice-and-tone guide; error messages say what to do (no raw
  codes); action-oriented labels and CTAs; terminology aligned to the domain glossary.
- **Numbers are displayed with a space thousands separator** — every human-facing number
  (`1 234 567`, `12 500 €`) groups thousands with a **space**, on every surface: frontend,
  backoffice, generated documents, reports, and CLI output. The separator is a **non-breaking
  space** (`U+202F` narrow no-break, or `U+00A0`) so the number never wraps mid-value; the
  decimal mark stays the locale's own. This is a **display** rule only — stored, serialised,
  logged, and API-transported numbers stay raw (unseparated), and formatting happens at the
  view boundary through a shared formatter, never by hand per component (mirrors *no code
  duplication*). Identifiers, years, ports, and version numbers are not quantities and are
  never separated.
- **Standardised, functional motion** — durations and easing are tokens (e.g. 150/250 ms);
  motion explains a change (state transition, feedback, arrival of content) and never decorates.
  Interfaces are **dynamic: content is introduced with a basic entrance effect** — a view, panel,
  list or newly arrived item appears with a short fade and/or small translate (opacity and
  transform only, ≤ 250 ms per element, a stagger capped so a group settles within 400 ms). An
  entrance never delays interactivity, never shifts layout, and is not replayed when content
  already on screen refreshes. Under `prefers-reduced-motion` (or the platform's reduce-motion
  setting) it becomes instant or a plain cross-fade. Detail: annexe `FRONTEND.md` FE-053.
- **Mobile-first responsive** — mobile-first design, breakpoints from tokens, touch targets
  **≥ 44 px**, no fixed widths.
- **Design ↔ dev handoff contract** — design ships exported tokens, component specs (measures,
  states, behaviours) and edge cases; dev consumes the tokens, never redefines the values.

## Makefile targets

- **Referential**: `Forge-Stack-Workshop/base-makefile` (`Makefile.basic`, `Makefile.python`,
  `Makefile.with-sub-folder`) is the single source of truth for target names and behaviour.
- **Canonical naming** — follow base-makefile verbatim, one word where it is one word:
  `typecheck` (**never** `type-check`), `test-cov`, `format-check`, `quality-gate-verify`,
  `docker-test`, `ci`. Renaming or aliasing a canonical target is forbidden.
- **Mandatory socle** — every application repo MUST expose, with these exact names and intent:
  `help install install-dev lint format format-check typecheck test test-cov pre-commit clean
  ci quality-gate-baseline quality-gate-verify`. Non-applicative repos (pure infra/Helm/Terraform,
  config-only, docs) are exempt from the language-specific targets (`typecheck`, `test-cov`) but
  still expose `help lint pre-commit clean`.
- **Docs must match** — every `make <target>` cited in `CLAUDE.md` or `README.md` MUST exist in
  the Makefile (no `make type-check` when the target is `typecheck`).
- **Recipe style** — prefix every recipe line with `@`; add `## Description` after each target so
  it appears in `make help`.
- **Modular Makefiles — 500 lines max, split by domain.** No hand-maintained Makefile exceeds
  **500 lines** (the same file gate as code). Approaching the limit, it is split into thematic
  files under `make/` (`make/common.mk` for shared variables/functions, then `docker.mk`,
  `test.mk`, `quality.mk`, `k8s.mk`, `docs.mk`… as the repo needs), loaded explicitly from the
  root Makefile with `include` / `-include`. The **root Makefile stays an entry point and an
  orchestrator**: it exposes the main commands, loads the thematic files, and serves the global
  `make help`. A target exists **in exactly one file** — duplicates, near-identical variants and
  copy-paste between thematic files are forbidden (*no code duplication* applies to Make too).
  Inclusion is acyclic: a thematic file never includes back into its parent. Target names stay
  predictable and grouped by domain (`test-unit`, `docker-build`, `k8s-deploy`), every public
  target is documented in `make help` from its `## Description`, and any long or business-logic
  recipe moves to a **versioned, testable script** — the Makefile is a command surface, not an
  application language.

## Container-runtime policy

A project runs **only in a container** unless its nature genuinely forbids it. Convenience, "easier
on the host", or "it's just a script" are **not** exemptions — when in doubt, classify `container`.
Every repo carries a `runtime:` field in `repos.yml`, machine-checked by `audit-docker-compliance.sh`:

- `container` — runs as a service. Provides Dockerfile(s) + `docker-compose*` + `HEALTHCHECK` +
  `docker-up`/`docker-down`/`docker-test` targets.
- `exempt:lib` — distributed/imported (library, plugin, pre-commit hook, GitHub Action, CLI). Runs
  in the consumer's environment; provides a `docker-test` target (CI runs the suite in a container).
- `exempt:config` — no executable runtime (config, knowledge base, deploy manifests). Nothing to run.
- `exempt:native` — bound to a host OS, device, cloud platform, or editor (desktop integration,
  hardware, Apps Script, VS Code extension, infra/Helm). Optional `Dockerfile.test` for CI.
- `pending` — pre-code scaffold; flips to `container` at first code.

## Release & changelog config (canonical)

- **Versioning** is the semantic-version tool (`GitVersion.yml`, flat `mode: ContinuousDeployment`) — never bump
  manually. Legacy v5 schemas (`GitHubFlow`, no top-level `mode:`) are incompatible and must be
  **replaced**, not version-bumped.
- **Changelog** is generated by [git-cliff](https://git-cliff.org/) (`cliff.toml`), Keep a
  Changelog format, from Conventional Commits — a non-conventional message is silently
  absent from the changelog, which is why the commit convention is a commit-gate hook.
- `GitVersion.yml` and `cliff.toml` are **canonical files** with a single source of truth in
  shared-standards (repo root + byte-identical `templates/` copy). A `repo: local` pre-commit hook
  (`gitversion-canonical-drift`, `cliff-canonical-drift`) blocks drift; `audit-canonical-conformance.sh`
  audits the fleet.
- **Docs** live in `docs/` (the docs-site generator), deployed to GitHub Pages via `pages.yml`. `README.md` reflects
  the actual current state and is updated on each release.
- **Registry** — application images publish to the **private container registry** (`ghcr.io/chrysa/{repo}`, tags mirror
  the git tag + `:latest`); CI authenticates with the workflow `GITHUB_TOKEN` (or least-privilege
  `packages:write`), never a plaintext PAT. Distributable libraries publish to public PyPI via
  Trusted Publishing (OIDC), never a token in plaintext. **Open-source repositories** also publish a
  public image on Docker Hub (`docker.io/chrys4/{repo}`, version tag + `:latest`) and their PyPI
  package through Trusted Publishing (OIDC); GHCR stays private for internal images (DEC-V3-010,
  2026-10-28).
- **Version policy — latest stable, latest LTS where an LTS track exists.** Every project targets
  the **latest stable version** of each language, runtime, package and dependency. Where an
  ecosystem ships Long-Term-Support releases (Node, Python per its support policy, base OS
  images, major frameworks), target the **latest supported LTS** rather than a bleeding-edge
  non-LTS release. Updates land through Dependabot with a green CI gate; an outdated pin is never
  kept silently. **Exception:** a freeze to an older version is allowed only with an ADR that
  states why a current version breaks a foundational component (e.g. a transitive wheel missing
  for a new Python like `torch` on 3.14), and the freeze is **temporary and dated with its
  lift condition** — it is revisited, not left to rot.

## GitHub Actions (reuse first · custom actions centralised · thin workflows)

CI is assembled from **existing actions**, not written. A workflow is glue — checkout,
setup, invoke the repo's own gate (`pre-commit`, `make ci`) — and every line of logic it
carries is a line that lives in the wrong repo. A pipeline has one job: **tell the truth
about the code, fast, without becoming a codebase of its own**. Full rules, with ids and a
review checklist: annexe [`CI-CD.md`](https://github.com/chrysa/shared-standards/blob/main/standards/annexes/CI-CD.md)
(`CI-000`…`CI-053`) — pipeline architecture, supply-chain pinning, least privilege,
cost/latency, what the gate must prove, feedback.

Five of its rules are load-bearing enough to state here:

- **Every repo runs CI, and every deployable product ships CD** (`CI-006`, `CI-047`). There is
  no repository without a pipeline: CI runs the repo's own gate (`make ci` / `pre-commit`) on
  every push and PR, scaled to the `runtime:` tier. A deployable product (`runtime: container`)
  or a published library delivers through an **automated, environment-gated** pipeline — never a
  laptop deploy — and what CD ships **announces its version** in production (the `/version`
  endpoint + admin surface already required below).
- **A red check means the code is wrong** (`CI-040`). A gate that fails because a repo is not
  onboarded, a tool is missing or billing lapsed trains everyone to ignore red — and the next
  real failure is ignored too. Fix it or remove it the day it appears.
- **A skipped job reports as skipped, never as passed** (`CI-032`). Path filters may skip work;
  they must never turn a required check green without running it. A tick that means "not
  executed" destroys trust in the whole pipeline.
- **No `continue-on-error` that swallows a real failure** (`CI-037`). A step that matters — a
  test, lint, type-check, build, scan, migration, deploy — never runs under
  `continue-on-error: true`: making it fail *green* is the same lie as a skip that reads as a
  pass. A genuinely optional step is guarded **explicitly** (`if:`, a `hashFiles` check, an
  exit-0-on-absent design), never by blanket-tolerating every failure mode; "run even if a
  previous step failed" is `if: always()` (honest), not `continue-on-error` (hidden).
- **Build once, promote the artefact** (`CI-046`). The image digest that was tested is the one
  deployed; rebuilding per environment means production runs something no test ever saw.
- **Every job declares `timeout-minutes:` and every PR workflow a concurrency group**
  (`CI-030`, `CI-031`) — cancelling superseded PR runs, and explicitly **not** cancelling
  deployments.

- **Reuse before writing — always.** The first choice is a **maintained public action**
  (`actions/checkout`, `actions/setup-python`, `actions/setup-node`, `astral-sh/setup-uv`,
  `docker/build-push-action`, `SonarSource/*`, `pypa/gh-action-pypi-publish`, …).
  Re-implementing in a `run:` block something a maintained action already does — caching,
  toolchain setup, publishing, artifact upload — is a defect. Preferring a hand-rolled
  script because "it's shorter" is not a reason.
- **The only home for chrysa-specific actions is `chrysa/github-actions`.** When no public
  action fits, the behaviour becomes a composite action / reusable workflow in that repo
  (`python-setup`, `ruff-check`, `run-tests`, `sonar-scan`, `publish-python-package`, …)
  and consumers reference it: `uses: chrysa/github-actions/<action>@<rev>`. Reusable
  workflow templates live in `shared-standards/workflows/` and are distributed, never
  hand-forked.
- **Repo-local actions are forbidden by default.** No `.github/actions/**` composite in a
  product repo, no inline bash beyond glue, no `scripts/ci-*.sh` that exists only to be
  called by a workflow. The **second occurrence of the same CI logic anywhere in the fleet
  is an extraction order**, not a copy: it moves to `chrysa/github-actions` and both repos
  consume it. A repo-local action is tolerated only as a short-lived spike, with an issue
  tracking its migration.
- **Keep the code minimal.** A job step is a `uses:` or a one-line `run:`. A `run:` block
  past ~15 lines, or any conditional/parsing/retry logic, does not belong in YAML — it
  becomes a tested entrypoint inside the action repo (Python preferred, testable), not a
  heredoc. Duplicated near-identical jobs collapse into a `strategy.matrix`; shared setup
  collapses into a composite action. Workflow YAML is not a programming language and is
  not covered by any test.
- **Pinning & permissions.** Third-party actions are pinned by **commit SHA** (with the
  version in a trailing comment); `chrysa/github-actions` and `actions/*` by tag.
  Workflows declare least-privilege `permissions:` (read by default, `packages:write` /
  `contents:write` only on the job that needs it), never a plaintext PAT where the
  workflow `GITHUB_TOKEN` or OIDC works. Dependabot keeps the `github-actions` ecosystem
  up to date.
- **Secrets are passed explicitly — `secrets: inherit` is banned.** A reusable workflow
  receives only the secrets it actually uses, named one by one under `secrets:`
  (`secrets: {SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}}`). `secrets: inherit` hands the
  callee the caller's entire secret store, so a compromised or careless step reaches
  credentials it was never meant to see, and no one can tell from the call site which
  secrets a workflow consumes. The same rule applies to steps: scope `env:` to the step
  that needs the value, never to the job or the workflow when a single step uses it. A
  workflow whose secret list is not readable at the call site is a defect.

## Pre-commit & git hooks (native, via pre-commit.com — never wrapped in make)

The enforcement engine is **[pre-commit](https://pre-commit.com/)** itself, configured
in `.pre-commit-config.yaml`. pre-commit is the authoritative runner; `make lint` /
`make pre-commit` may exist as thin convenience aliases, but a hook that only runs
through `make` is a defect — every hook MUST be runnable via `pre-commit run` directly,
and CI invokes `pre-commit`, not `make`.

- **Every git hook goes through the framework — no hand-rolled hooks.** A repo's hooks are
  declared as pre-commit hook ids in `.pre-commit-config.yaml` and installed by
  `pre-commit install --hook-type pre-commit --hook-type commit-msg --hook-type pre-push`.
  Hand-written scripts committed under `.git/hooks/` or a repo-local `hooks/` wired via
  `core.hooksPath`, alternative runners (**husky**, **lefthook**, **overcommit**, npm
  `prepare` hook installers), and checks reachable only through `make` or a bespoke
  `scripts/*.sh` are **forbidden**: a gate that is not a pre-commit hook id is not
  discoverable, not pinned, not skippable per-hook (`SKIP=`), and not runnable in CI the
  same way. A repo-specific check is a `repo: local` hook in the config (or a hook published
  by `chrysa/pre-commit-tools`), not a script bolted onto git. The single sanctioned
  exception is the host-global pre-push (`dotfiles/git-hooks-global/pre-push`), which is
  machine-level, not repo-level, and itself only invokes `pre-commit`.
- **The gate is host-native — no strong coupling to the project's containers.** pre-commit
  runs with only `pre-commit` installed on the host (via `pipx`/`uv`, outside any repo); it
  provisions each hook's isolated environment itself (`~/.cache/pre-commit`), so a commit
  needs **no project image and no running container**. Local hooks are `language: system` /
  `python` (or another native language) invoking **host** tools — **never** `docker compose
  run`, and `language: docker` / `language: docker_image` is **forbidden**. A check that
  genuinely needs the project image (Django settings, a DB, a compiled tool) **degrades gracefully on the host**:
  it probes for the tool and skips with a message when absent
  (`command -v <tool> >/dev/null 2>&1 && <run> || echo 'skipping — runs in CI/Docker'`),
  it does **not** spin up a container. Container-side enforcement is CI's job **and is
  mandatory**: a check skipped on the host **and** absent from CI is not a gate — it runs
  nowhere (`CI-036`). Locally the gate is best-effort and never blocks on the Docker daemon
  being up. This does not
  contradict the container-runtime policy — the *application* runs in a container; the
  *commit gate*, like git, is a host tool.
- **Two stages, two scopes — do not mix them:**
  - **commit stage** (`pre-commit run`, default): auto-fixers + fast lints —
    `ruff`, `end-of-file-fixer`, `trailing-whitespace`, `detect-secrets`/`gitleaks`,
    `conventional-pre-commit` (commit-msg), `no-commit-to-branch --branch main`.
    These **mutate** the tree, so they only ever run over the staged/committed diff.
  - **pre-push stage** (`pre-commit run --hook-stage pre-push`): only hooks tagged
    `stages: [pre-push]` (e.g. `regression-gate` from `chrysa/pre-commit-tools`), run
    **natively over the pushed commit range** (`--from-ref <remote>` `--to-ref <local>`).
    A push **verifies, it never mutates** the tree.
- **Forbidden at push time:** `make lint`, and `pre-commit run --all-files`. Running the
  full tree at push re-executes commit-stage **auto-fixers** on unrelated files, mutates
  them, exits non-zero, and **rejects the push over a pre-existing defect in a file you
  never touched**. `--all-files` belongs to CI (where a mutation surfaces as a diff) and
  to a deliberate local audit — never to the push gate.
- **The global pre-push hook** (`dotfiles/git-hooks-global/pre-push`) mirrors pre-commit's
  own installed pre-push hook: it runs the `pre-push` stage over the range only, then the
  code-quality analysis service quality gate. No `make`, no `--all-files`, no tree mutation.
- **The shared hook package is Docker-free by construction.** `chrysa/pre-commit-tools`
  — the hook-decentralisation package the whole fleet consumes — publishes every hook as
  `language: python` (or another native pre-commit language) with its dependencies declared
  in the hook definition. **Forbidden in that package:** `language: docker`,
  `language: docker_image`, and any `docker` / `docker compose` invocation inside a hook
  entrypoint. A published hook MUST run identically on a host where Docker is not installed
  at all; if a check cannot work without the daemon, it is a CI job, not a hook. This keeps
  the fleet gate installable with a single `pipx install pre-commit` and immune to the
  daemon being down.
- Hooks are **pinned by `rev`**; shared hooks come from `chrysa/pre-commit-tools`.
  `detect-secrets`/`gitleaks` respect the repo's secret allowlist.
- **Hook logic is centralised in `chrysa/pre-commit-tools` — `repo: local` is glue only.**
  Every gate is declared in `.pre-commit-config.yaml`, and any hook carrying real logic
  is published as a versioned hook id in `chrysa/pre-commit-tools`, consumed by `rev`.
  `repo: local` is reserved for genuinely repo-specific glue (a path check tied to this
  repo's layout) and stays a few lines; it is never a home for a check other repos could
  want. As with GitHub Actions, the **second occurrence of the same hook anywhere in the
  fleet is an extraction order**, not a copy: it moves to `chrysa/pre-commit-tools` and
  both repos consume it from there. A hook duplicated across repos cannot be fixed once,
  drifts silently, and is the reason a fleet-wide rule change costs sixty pull requests
  instead of one.

## Shared skills (load on demand from shared-standards/.claude/skills/)

- `testing-pytest` — pytest DDD + pytest-mock + constants (writing tests)
- `dockerfile-multistage` — 4-stage Python 3.14 containers (editing Dockerfile)
- `api-design` — REST standards + FastAPI patterns (designing endpoints)
- `async-patterns` — async FastAPI + SQLAlchemy async sessions (async code)
- `clean-architecture` — FastAPI module/layer structure (adding a feature)
- `error-handling` — FastAPI errors + the error-tracking service + logging (handling errors)
- `contract-testing` — library contract / breaking-change tests (@chrysa/* releases)
- `agent-patterns` — the agent-orchestration library + the structured-output library + Claude API (building agents)
- `ui-ux` — UX/UI/ergonomics + WCAG 2.1 AA + dark mode + i18n (human-facing surfaces)
- `accessibility` — per-disability-category contract + testable DoD (any surface, incl. public micro-sites)

## Error handling pattern (all automations)

```text
try:    fn()
except: gh issue create --title "[chrysa] failure" --label "chrysa-error"
```

## Observability — error-tracking → GitHub issues (norm)

Every status:dev repo ships an error-tracking project, and every new error-tracking issue ends
up as exactly one tracked work item. Use the error-tracking service's **native** features first;
what is native depends on the service plan, so check the plan before building anything.

On the plan in use (Sentry Developer, verified 2026-11-09), alert actions are **email only**:
no GitHub, chat, tracker or webhook action, and linking an issue to GitHub or the tracker needs
a paid plan. The mechanism is therefore:

1. The error-tracking alert emails the owner (default alert rules are enough).
2. A mail filter routes those emails to the action label (e.g. `1 Action/Dev`), never to spam.
3. The owner opens the work item by hand when the error matters (tracker story, or GitHub issue
   labelled `sentry`, `bug`).
4. Releases and commits are sent to the error-tracking service from CI, so that a commit message
   `fixes <ISSUE-ID>` resolves the error natively when the release is deployed.

When the plan allows integration alert actions (Sentry Business for automatic GitHub issue
creation, Team for manual linking and chat alerts), switch to the native action — no relay and no
custom provisioning script. Decision record: owner decision DEC-V14-134 (2026-11-09).

Per-project activation checklist:

1. Org GitHub integration installed once in the error-tracking service (Settings → Integrations
   → GitHub) with access to the chrysa repos (needed for suspect commits and releases).
2. The repo has an error-tracking project whose slug matches the repo name.
3. CI sends releases and commits for every deployment.
4. The GitHub repo has a `sentry` label (CI label sync provides it).

## Session lifecycle (primer + memory + hindsight)

A repo **may** carry a session lifecycle so an AI agent keeps context across sessions. The
substance is a set of **committed files**, not a required Make target — the convention below is
what matters; any `make`/slash-command wrappers are an **optional convenience** provided where a
repo has them, not a universal socle target every Makefile must expose.

- `primer.md` (committed) — current state, what to do NOW; read **before** `CLAUDE.md`.
- `.claude/memory/session.md` — volatile session notes, **not** committed (reset each session).
- `.claude/memory/decisions.md`, `known-issues.md`, `progress.md` (append-only history) — committed.
- **Session start** — surface the primer + git context + open PRs (a `prepare` wrapper where present).
- **Session end** — update `primer.md` + `progress.md`, clear `session.md` (a `hindsight` wrapper
  where present), optional Obsidian export.

> **Not a mandated Make target.** `memory-init` / `prepare` / `hindsight` are convenience
> wrappers, not part of the canonical Makefile socle contract (*Makefile targets*), and are not
> assumed to exist in every repo. A repo governs its session state through the committed files
> above; the wrappers and their scripts are added per repo when useful.

## Compliance targets

The fleet is held to two external compliance frameworks. Neither is a separate corpus — each
is operationalised by rules already in this canon; declaring the target names the obligation
those rules must satisfy, and certification is a governance program on top, not a code change.

- **GDPR / RGPD — by construction.** Every product that touches personal data records its
  lawful basis and purpose, minimises and time-bounds what it stores, keeps PII out of logs
  and test data, and supports export / rectification / erasure by a documented command. This
  is *per-person data implies a user account* and *portable personalisation data* applied to a
  legal obligation. Detail: annexe `GOVERNANCE.md` GV-040.
- **ISO/IEC 27001 — the security baseline.** Information security is a governed, documented
  ISMS, not ad-hoc practice. Access control, cryptography, logging and audit, operations and
  change control, supplier security, and incident management each map onto an existing canon
  rule (cluster SSO & session security, secrets handling, observability & audit trail, CI
  gates & protected `main`, project decoupling & supply-chain pinning, typed/contained errors),
  so conformance is reached by satisfying those — not a parallel checklist. The organizational
  artefacts ISO 27001 also demands (ISMS scope, risk assessment & treatment, Statement of
  Applicability, internal audit) are a versioned governance backlog under `docs/`. Detail:
  annexe `GOVERNANCE.md` GV-041.

## Governance — strategic pillars & ADR format

Five non-negotiables hold across every chrysa project, whatever the stack. Breaking one
requires an ADR with a kill-test, not a shrug.

1. **LLM-provider independence** — no vendor SDK in business code; inference goes through a
   local port with **≥2 real, tested adapters** (e.g. Claude + a local model). A prompt that
   only works on one vendor is a bug, not a feature. **"Local model" means a model running on
   the machine or self-hosted** — an interpreter/weights the owner runs (Ollama, llama.cpp, a
   vLLM/TGI server on chrysa infrastructure), never a third-party hosted API dressed up as
   "local". The independence is only proven when one of the tested adapters needs no external
   provider to answer. **Every LLM call reaches its model through the common contract of
   `AI-080`** — an OpenAI-compatible endpoint read from `LLM_BASE_URL` / `LLM_MODEL`, local by
   default — never through a vendor SDK or a hard-coded provider endpoint in a product's business
   code. A shared gateway (e.g. a fleet `chrysa-LLM` service) is **optional**: it is introduced
   only when a measured need — routing or fallback between models, central cost and token
   budgets, shared caching, rate limiting, centralised evaluation or observability — is recorded
   in an ADR, and it then becomes one value of `LLM_BASE_URL`, not a code change. Until then the
   ≥2 tested adapters are proven through that contract (e.g. a local Ollama endpoint and a hosted
   endpoint), and each product degrades to a documented no-AI / fallback mode when its endpoint
   is unreachable. Products built on top of a gateway — e.g. `ai-aggregator` — consume the same
   contract; they are not alternative provider wirings. This is the transport-level application
   of *no code duplication* and *external servers addressed through the environment*: the model
   endpoint arrives by env, and the adapters stay behind that one contract.
2. **GAFAM independence** — every managed-cloud dependency has a documented self-hosted exit
   path; the cloud SDK stays confined to an adapter (`BlobStore`, not `S3Client`).
3. **Portable personalisation data** — all user/personal data is exportable to an open format
   (JSON/SQLite) by a documented command; `export → import → export` is idempotent (tested).
   A stored-but-unexportable field needs an ADR.
4. **k8s config in-project** — manifests live in `deploy/k8s/` of the repo; nothing exists
   only inside a running cluster.
5. **Adaptation layer** — no third-party lib/API/service is imported by the domain directly;
   it goes through an adapter whose port is written in the domain's language, not the vendor's.

**ADR format (refutable).** Any structural decision — new external dependency, LLM/cloud
provider choice, breaking public-API change, data-model change, or a pillar exception — gets
one ADR under `docs/adr/` (series named in the local `CLAUDE.md`). Beyond the classic fields,
every chrysa ADR carries three that make it falsifiable:

- **Fatal hypothesis** — the single, falsifiable belief whose falsity invalidates the decision.
  One only; about the real world (cost, latency, a third party), not an internal intention.
- **Kill-test** — the observable, dated signal that proves it wrong: what to measure, which
  threshold, when checked, what happens on breach. Mechanised as a test where possible.
- **Validation gate** — the pre-agreed condition that unlocks the next step, written *before*
  building.

`Killed` is a valid ADR status: the kill-test fired and the hypothesis was false. A corpus with
no `Killed` entry has kill-tests that are too lax. Scaffold a new record with `/adr-new`.

## AI orchestration & local-first

> Full text: annexe [`AI-ORCHESTRATION.md`](https://github.com/chrysa/shared-standards/blob/main/standards/annexes/AI-ORCHESTRATION.md) (domain `STD-AIORCH-001`). Agent capability manifests (risk R0–R5, sandbox, audit) stay in `AGENTIC-CAPABILITIES.md`.

- **Offline-first, local-first.** A project keeps a useful degraded mode without external network; sensitive data and inference stay local by default, cloud only as an adapter behind an explicit decision (`AI-000`).
- **Prefer local work over remote, token-consuming work.** When a local, deterministic tool (script, linter, compiled check, local model, `gh`/`git`/filesystem query) yields the result, it is preferred over a remote call that spends LLM tokens or a metered API; remote/token work is reserved for tasks that genuinely need a model, and its answers are batched and cached, never re-issued when a local artifact already holds them (`AI-010`).
- **Typed tools before a free shell.** Agent capabilities go through API/SDK/CLI/MCP typed contracts; an arbitrary agent shell is forbidden outside a logged, time-boxed, human-validated sandbox (`AI-020`).
- **Protocol boundary is explicit.** MCP is a typed access layer, not the business contract; the capability model is protocol-agnostic with MCP/A2A/catalogue projections (`AI-030`).
- **Ported, reconstructible memory.** Vector storage and RAG sit behind a port with a reconstructible, provenance-tagged index; auto-extracted memory is a validatable candidate, never a canonical fact directly (`AI-040`, `AI-050`).
- **Untrusted active content is isolated.** Content from an agent, MCP server, document or preview is untrusted by default and sandboxed; embedded instructions are data, not commands (`AI-060`).
- **Gateway identity end to end.** A common API/agent gateway applies auth, scopes, quotas and telemetry without re-implementing auth or business logic; workloads use service identities and least privilege, with mutual TLS when risk or exposure requires (`AI-070`).
- **One LLM contract, read from the environment.** Every product reaches its model through an OpenAI-compatible endpoint configured by `LLM_BASE_URL` and `LLM_MODEL` (plus `LLM_API_KEY` only when the endpoint needs one); the default is the local endpoint of the settled stack, so a fresh checkout answers offline; a cloud model or a gateway is a value of `LLM_BASE_URL`, never a code change (`AI-080`).
