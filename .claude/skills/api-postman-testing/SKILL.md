---
name: api-postman-testing
description: 'Use when a repo exposes an HTTP API and needs its Postman/newman collection — writing or reviewing the collection, adding pm.test assertions, wiring the newman CI gate, or the make api-test target. Trigger when adding/changing an endpoint, or when an API repo has no tests/postman/ collection.'
---

# API Postman Testing

## When to invoke
Auto-invoke when: a repo exposes an HTTP API and you add or change an endpoint,
write/review a Postman (or Bruno) collection, add `pm.test` assertions, wire the
`newman` CI gate, or set up the `make api-test` target. If an API repo has no
`tests/postman/` collection, that is the first thing to fix.

## The standard (STANDARDS.chrysa.md)
Every HTTP API ships a committed, CI-run collection with tests. Non-negotiable:
- Collection versioned under `tests/postman/collection.json` (Postman v2.1 JSON).
- **Every endpoint** has a request; **every request** asserts status code,
  response schema, and the key business invariants — a request without a test is
  incomplete.
- Runs headless in CI via `newman` as a **blocking gate**, kept in sync with the
  OpenAPI spec (new/changed endpoint without a collection entry fails review).
- Export stays open/portable (Bruno is an accepted equivalent).
- Environment files carry **no secrets** — variables injected at runtime.

## Layout
```
tests/postman/
  collection.json                  # Postman v2.1 export — the source of truth
  ci.postman_environment.json      # base_url + non-secret vars only
  README.md                        # how to run locally + in CI
```

## Assertions — every request
```javascript
// Status
pm.test("status is 200", () => pm.response.to.have.status(200));

// Schema (ajv via tv4 built into newman)
const schema = {
  type: "object",
  required: ["id", "name", "created_at"],
  properties: {
    id: { type: "integer" },
    name: { type: "string" },
    created_at: { type: "string", format: "date-time" }
  }
};
pm.test("body matches schema", () => pm.response.to.have.jsonSchema(schema));

// Business invariant — not just "it responded"
pm.test("created project is active", () => {
  pm.expect(pm.response.json().status).to.eql("active");
});

// Negative test — at least one per resource
pm.test("404 on unknown id", () => {
  // request pinned to /projects/999999 in a separate item
});
```

## Chaining (no hardcoded ids)
```javascript
// In the POST /projects request — capture, don't hardcode
pm.test("capture id", () => {
  pm.collectionVariables.set("project_id", pm.response.json().id);
});
// A later request uses {{project_id}} in its URL.
```
Read `base_url` from `{{base_url}}`; never inline `http://localhost:...` in a
request (mirrors *no hardcoded constants* + *no hardcoded localhost*).

## Make target (canonical)
```makefile
api-test: ## Run the Postman collection against a running API (newman)
	@npx --yes newman run tests/postman/collection.json \
		--environment tests/postman/ci.postman_environment.json \
		--env-var "base_url=$${BASE_URL:-http://localhost:8000}" \
		--reporters cli,junit --reporter-junit-export newman-results.xml
```
Local dev runs it against the `dev` compose service; CI runs it against the
started API. Never wrap this in `pre-commit` (it needs a live API) — it is a CI
gate, not a commit/push hook.

## CI wiring
Call the reusable workflow, do not copy newman steps per repo:
```yaml
jobs:
  api-tests:
    uses: chrysa/shared-standards/.github/workflows/api-postman-tests.yml@main
    with:
      collection: tests/postman/collection.json
      environment: tests/postman/ci.postman_environment.json
      start-command: "docker compose up -d --wait api"
      base-url: "http://localhost:8000"
```

## Keep in sync with OpenAPI
The API already exposes an OpenAPI spec (`api-design` skill). A new endpoint in
the spec without a matching collection item is a review failure. Where possible,
diff the spec's path set against the collection's request set in CI and fail on
drift.

## Contract-first pipeline (API ↔ frontend)
The OpenAPI spec is the single source of truth. Never hand-write the spec, never
hand-edit the collection. One direction only:

```
modify API code → make openapi → make postman → make mock → frontend integration tests
       │              │               │              │                    │
   the code     generated spec    Portman        Prism mock       tests hit the mock,
   is truth    (never by hand)   (from spec)    (from spec)        not the real backend
```

### Make targets
```makefile
openapi: ## Generate the OpenAPI spec FROM the code (never hand-write it)
	@python manage.py spectacular --file openapi.json   # DRF: drf-spectacular
	# FastAPI: python -c "import json,app; print(json.dumps(app.app.openapi()))" > openapi.json

postman: openapi ## Generate the Postman collection FROM the spec (Portman, not by hand)
	@npx --yes @apideck/portman -l openapi.json -o tests/postman/collection.json \
		--postmanConfigFile tests/postman/portman-config.json

mock: openapi ## Serve a mock of the API straight from the spec (Prism)
	@npx --yes @stoplight/prism-cli mock openapi.json -p 4010
```

**Portman, not `openapi-to-postmanv2`** — Portman injects `pm.test` assertions
(status, schema, business invariants) from the spec + its config. The business
invariants live in `tests/postman/portman-config.json`, never edited into the
generated collection output (which is overwritten on every `make postman`).

**Prism, not Postman's hosted mock** — Postman Mock Server is hosted/proprietary
and needs a cloud key (violates vendor/GAFAM-independence + no-secrets). Prism
mocks the OpenAPI spec locally with zero conversion, so there is no collection→mock
drift. (Mockoon CLI is the fallback if a Postman-collection-driven mock is ever
required — it imports the v2.1 export and runs local; but prefer Prism from spec.)

### Two hard rules — a mock that lies is worse than no mock
1. **Every response in the spec carries an `example`.** Prism serves examples; a
   spec whose responses have no example produces a mock that proves nothing.
2. **Those same examples are validated against the real backend in CI**
   (`schemathesis run openapi.json --base-url …`, or the newman `api-test` gate).
   Otherwise the spec and the backend drift and the frontend tests pass against a
   fiction.

### Boundary — what a green mock does and does not prove
A green frontend run against the mock proves **contract conformance** (shapes,
status codes, field names line up) — it does **not** prove backend *behaviour*.
Keep **at least one real e2e path** that hits the started backend (the `api-test`
newman gate covers this). Mock = fast, wide, contract-level; e2e = slow, narrow,
behaviour-level. You need both.

### CI wiring (frontend side)
```yaml
jobs:
  frontend-mock-tests:
    uses: chrysa/shared-standards/.github/workflows/frontend-mock-tests.yml@main
    with:
      openapi: openapi.json
      test-command: "npm run test:integration"
      base-url-env: "VITE_API_BASE_URL"   # Prism URL injected into this env var
```

## Forbidden
- ❌ Secrets in the environment file or committed anywhere in `tests/postman/`.
- ❌ Hardcoded `localhost`/ids inside requests — use `{{base_url}}` / captured vars.
- ❌ A request with no `pm.test`.
- ❌ Running newman inside a pre-commit hook (needs a live API — CI only).
- ❌ An endpoint shipped without a collection entry.

## Related
- `api-design` — REST shapes, status codes, resource naming (design first).
- `contract-testing` — provider/consumer contracts for `@chrysa/*` libraries
  (different scope: library contracts, not live-API integration).
