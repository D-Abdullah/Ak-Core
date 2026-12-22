# Part 13 — API Contracts: OpenAPI, Swagger, Postman

## 13.1 API standards

| Topic | Standard |
|---|---|
| Style | Resource-oriented REST, plural nouns, JSON, `camelCase` fields |
| Versioning | URI major version `/api/v1`; additive changes only within a version; deprecations announced with `Deprecation`/`Sunset` headers |
| Errors | RFC 9457 Problem Details (`type, title, status, detail, instance, code, errors[]`), localized `title/detail` from `Accept-Language`, stable machine `code` |
| Pagination | Cursor-based by default (`limit`, `cursor`, response `nextCursor`); offset only for small admin tables |
| Filtering/sorting | `filter[field]=value`, `sort=-createdAt,name`; allowlisted fields only |
| Idempotency | `Idempotency-Key` header on non-idempotent creates of value (orders, payments, bookings, messages) |
| Concurrency | `ETag` + `If-Match` on updates of human-edited resources |
| Auth | Bearer access token; refresh via httpOnly cookie (web) or secure storage (mobile); API keys (pack) for integrations |
| Rate limits | `RateLimit-*` headers; 429 with `Retry-After` |
| Dates | ISO 8601 UTC; money as `{ amount: integer minor units, currency }` |
| Webhooks (inbound) | Signature verified, timestamp tolerance, stored raw, processed idempotently via inbox |
| Realtime | Event catalog with payload schemas, versioned names `entity.event.v1` |

## 13.2 OpenAPI and Swagger

- Generated from the shared Zod contracts (Part 11.4) plus `@nestjs/swagger` operation metadata on every controller (`standardSchemaConverter` with `zod-openapi`); examples for every request/response; error responses documented with Problem Details schemas.
- The generated `docs/08-api/openapi.yaml` (OpenAPI 3.1) is committed. CI regenerates it and fails on unreviewed diff.
- Lint with Spectral using an AK-Core ruleset (naming, required descriptions, examples, security on every operation, error schemas, pagination shape).
- Breaking-change detection against the last released spec (oasdiff or equivalent); breaking changes need a new major version or an approved exception.
- Swagger UI served at `/api/docs` in dev and staging (behind auth in staging); disabled or protected in production.
- API guide `docs/08-api/API-GUIDE.md`: auth flow, errors, pagination, idempotency, rate limits, webhooks, examples in curl.

## 13.3 Postman

- Collection generated from `openapi.yaml` (openapi-to-postman converter or Postman API) into `docs/08-api/postman/<project>.postman_collection.json`, organized by module folders.
- Environments: `local`, `staging` (production only for read-only smoke) with variables (`baseUrl`, `accessToken`, `tenantId`); secrets never committed.
- Collection-level pre-request script for auth token refresh; tests on every request (status, schema, key fields).
- Critical journeys as ordered folders (e.g., `Journey: sign up → book → pay → ticket`) runnable with Newman/Postman CLI in CI against staging.
- Postman collection regenerated whenever the spec changes; hand-written tests preserved through a merge step.

## 13.4 Backend verification (gate `BACKEND-VERIFIED`)

- All unit/integration/contract tests green; coverage ≥ 85% lines on domain + application layers of critical modules (money, auth, permissions, inventory), ≥ 70% overall backend.
- OpenAPI lint clean, no undocumented endpoint, every endpoint has a permission and examples.
- Postman/Newman journeys green against a fresh environment with seed data.
- Security checks: dependency audit, Semgrep, secret scan, authz negative tests (every role × forbidden action), OWASP ZAP baseline against staging-like env.
- Performance smoke: k6 scenarios for top endpoints meet NFR targets at expected load.
- Independent Codex review of the full backend diff with zero blockers.
- Evidence records stored; phase summary presented for owner approval (`BACKEND_REVIEWED`).

---
