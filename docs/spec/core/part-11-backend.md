# Part 11 — Backend Architecture and Engineering Rules

## 11.1 Default stack

| Area | Default | Rule |
|---|---|---|
| Workspace | Nx + pnpm monorepo | Module boundaries enforced with Nx tags and lint |
| Language | TypeScript `strict: true` | No unjustified `any`; `noUncheckedIndexedAccess` on |
| Backend | Node.js 24 LTS + NestJS 12 | Modular monolith (`apps/api`) + workers (`apps/worker`) |
| ORM | TypeORM | PostgreSQL first; migrations only, never `synchronize` |
| Primary DB | PostgreSQL | Source of truth for transactional data |
| Cache / queues | Valkey (Redis-compatible) + BullMQ | TTLs and key namespaces mandatory; Redis 8 only by ADR (license) |
| Document DB | MongoDB only by ADR | Only for genuinely document-shaped data with a named owner |
| API | REST + OpenAPI 3.1 | GraphQL only by ADR |
| Realtime | Socket.IO | Events and signaling, never media |
| Contracts & validation | Zod schemas in `libs/contracts` shared by API, web and mobile; NestJS 12 Standard Schema validation (`schema` option on `@Body`, `@Query`, `@Param`); unknown keys rejected (`strict()`) | `@nestjs/swagger` 12 `standardSchemaConverter` + `zod-openapi` turns the same schemas into OpenAPI. One schema → runtime validation, TypeScript types and OpenAPI (Part 11.4) |
| Identifiers | Branded types (`UserId`, `OrderId`) over UUIDv7 strings | Prevents mixing IDs across entities at compile time |
| Error handling | `Result<T, DomainError>` for expected business failures in domain/application layers; exceptions only for unexpected failures; both mapped to Problem Details at the edge | Recorded as an ADR at bootstrap |
| Module format | ESM (NestJS 12 supports ESM projects); CommonJS only when a dependency requires it (ADR) | Aligns with the ecosystem direction |
| Config | Typed config validated by a Zod schema at boot | App fails fast on missing/invalid config |
| Logging | Pino JSON logs with request/trace IDs, PII redaction | No `console.log` |
| Tests | Vitest (unit), Testcontainers (integration), Supertest (HTTP), Pact or schema-based contract tests | Part 18 |

## 11.2 Architecture rules

- **Modular monolith.** Each bounded context is a module with its own folder, entities, migrations, facade and events. Microservices only via ADR with measured need (independent scaling, isolation, deploy cadence).
- **Hexagonal inside complex modules:** `domain/` (entities, value objects, domain services, events — no framework imports), `application/` (use cases, ports), `infrastructure/` (TypeORM repositories, provider adapters), `interface/` (controllers, gateways, jobs). Simple CRUD modules may use a thinner layering, documented in the module README.
- **Module communication:** synchronous calls only through another module's public facade; asynchronous through outbox events. No cross-module repository access, no cross-module joins in application code (use read models or a reporting module).
- **Transactions:** one use case = one transaction boundary (unit of work); external calls happen after commit via outbox, or with explicit compensation.
- **Idempotency:** every endpoint that creates money movement, orders, bookings or messages accepts `Idempotency-Key` and stores the result for replay (24–72 h).
- **Concurrency:** optimistic locking (`version` column) on aggregates edited by humans; `SELECT … FOR UPDATE SKIP LOCKED` or atomic conditional updates for inventory holds; unique constraints as the final guard.
- **Time:** all timestamps `timestamptz` in UTC; business time zone stored per tenant; never compute deadlines in the client.
- **Errors:** typed domain errors mapped to RFC 9457 Problem Details (Part 13).
- **Security defaults:** global auth guard, permission decorator required on every route (lint rule), throttler, Helmet headers, CORS allowlist, request size limits.
- **Performance:** no N+1 (query count assertions in integration tests for list endpoints), pagination mandatory on lists, connection pool sized by measurement, slow-query log on.
- **Clean code:** SOLID where it pays, KISS first, DRY for knowledge (not for coincidental similarity), functions small and named by intent, no dead code, no commented-out code.

## 11.3 Backend build order (inside stage C)

1. Kernel modules enabled for the project, configured and passing their tests.
2. Domain modules in dependency order (from the module map in the TRD).
3. For each module: domain model + invariants (unit tests first) → repositories + migrations → use cases → controllers/DTOs with OpenAPI annotations → events/jobs → integration tests → contract snapshot.
4. Integrations behind adapters with sandbox credentials and recorded fixtures.
5. Seed data: minimal reference data (roles, settings defaults) + rich demo data generator for design/frontend work (realistic Arabic and English content, edge cases like long names, RTL mixed text, zero/huge numbers).

## 11.4 Shared contracts

- `libs/contracts/<module>/` holds Zod schemas for every request, response, event payload and settings object, plus branded ID types and error codes.
- The API validates input with these schemas; the web and mobile apps import the same schemas for form validation and typed responses; event producers and consumers validate payloads with them.
- OpenAPI is generated from the same schemas (a Zod-to-OpenAPI integration chosen and verified at bootstrap) plus controller metadata, so documentation cannot drift from validation.
- Contract changes follow the API compatibility rules (Part 13.1): additive within a major version; breaking changes need a new version or an approved exception.

## 11.5 Resilience and runtime health

- **Timeouts** on every outbound call (HTTP, DB, cache, queue, provider SDK) with explicit budgets per call class; no default infinite waits.
- **Retries** only for idempotent operations, with exponential backoff + jitter and a **retry budget** (cap on retry share of traffic) to avoid retry storms.
- **Circuit breakers** around providers (payments, messaging, AI, search); open circuits trigger the feature's degradation mode and an alert.
- **Bulkheads:** separate connection pools/queues for critical paths (checkout, auth) vs background work; worker concurrency limits per queue.
- **Backpressure:** bounded queues, streaming for large imports/exports, rejection with 429/503 + `Retry-After` instead of collapse.
- **Graceful degradation:** every non-critical dependency has a documented degraded behavior (e.g., search falls back to basic filters, AI assistant hands over to a human, recommendations hidden).
- **Runtime health:** event-loop lag and utilization, heap usage, GC pauses, pool saturation exported as metrics with alerts; graceful shutdown drains requests and jobs.
- **Consistency model:** the TRD states, per aggregate and per read model, whether reads are strongly consistent or eventually consistent and the maximum expected lag.

---
