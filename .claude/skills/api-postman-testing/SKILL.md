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
