# Part 17 — Integration and Wiring

## 17.1 Typed clients from the contract

- Generate TypeScript API clients from `openapi.yaml` into `libs/api-client` (e.g., `orval` or `openapi-generator`), for Angular (HttpClient-based) and Expo (fetch-based), typed with the shared Zod schemas from `libs/contracts`. Regenerated in CI; manual edits forbidden.
- Mock layer: the same spec drives MSW handlers for frontend development and component tests, so frontend work never waits on backend availability and mocks cannot drift from the contract.

## 17.2 Wiring checklist (stage F1)

| Area | Done when |
|---|---|
| Auth | Sign-up/in/out, OTP, social, passkeys, refresh, session expiry, MFA (admin), guest-to-account conversion work on Web, APP, Admin |
| Permissions | UI hides/disables by permission; server still enforces; forbidden routes show the permission-denied page |
| Flags | UI reads the signed flag snapshot; flagged features appear/disappear without deploy |
| Data | Every page uses real endpoints; pagination, filters, sorting, empty/error states verified with real responses |
| Mutations | Optimistic updates only where safe; idempotency keys on value operations; conflict (412) handling |
| Realtime | Subscriptions per page, reconnection, missed-event recovery via refetch |
| Uploads | Presigned flow, progress, retry, type/size validation, variants displayed |
| Payments | Full sandbox flow incl. failure, cancel, webhook-delayed confirmation, refund |
| i18n | Both locales end to end incl. server messages (Problem Details localized) |
| Admin ↔ backend | Every admin page performs its actions; audit entries appear; System Console reflects jobs |
| Mobile | Deep links, push notifications, offline banner, app resume, secure storage |

## 17.3 Integration testing (stage F2)

- Contract tests: consumer expectations (frontend clients) verified against the provider (API) in CI.
- E2E journeys (Playwright for Web/Admin, Maestro or Detox for mobile) on a full stack in Docker with seed data: each PRD journey has at least one happy path and one failure path.
- Cross-platform scenario tests: e.g., admin changes price → web shows new price; customer books on APP → admin sees booking in realtime.

---
