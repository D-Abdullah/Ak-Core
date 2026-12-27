# Platform

**Purpose:** what every backend module and app needs, written once. It has no business rule and is not one of the 30 kernel modules.

**Owns:** the tables `outbox_events`, `setting_values` and `setting_changes`.

**Public entry:** `src/index.ts`.

**Events:** none of its own. It carries the events of the modules from the outbox to the queue.

| Need | Use |
|---|---|
| Read or write rows of a tenant | `tenantRows(manager, Entity)`, never the repository itself |
| Tell others that something happened | `addToOutbox(manager, topic, ids)` in the same transaction as the change |
| Handle such an event | register a handler in `JobRegistry`; `run` must cope with running twice, and `giveUp` records a failure for good |
| Log | `log.info({ ids }, 'module.event')`: only the fields of `LOG_FIELDS`, every text cleaned, any other event name replaced by `log.event_refused`; a `code` of the catalogue on warnings and errors, no `console`, no personal data |
| Take the log lines of pages | `clientLogs` (mounted by `configureHttp`): public, so limited in size, in rate for each client (IPv6 by /64) and in bytes of log for all together (`CLIENT_LOG_LIMITS`) |
| A switch or a setting | define it with `switchSetting` or `integerSetting`, add it to the registry (`apps/api/src/settings-registry.ts`), read it with `RuntimeSettings.isOn` or `.integer`. The database writes the history |
| Refuse a request with a code of the catalogue | `throw new Refused(code, status)` |
| Trace and tenant of the current work | `currentContext()`; open one with `runInContext` |

**Where later work goes:** OpenTelemetry spans in `src/log.ts` and `src/context.ts`; new error codes in `libs/contracts/platform/src/catalogue.ts`; sign-in replaces `TenantResolver` in `src/http.ts`.

**Run and test alone:** it has no process of its own. `docker compose run --rm --build tools pnpm exec vitest run platform` checks the promises of the job runner; the tests of the modules exercise the rest.

**Common faults:** `Two handlers for ...`: an event has one handler; publish a second event if two modules need it. `No work context`: wrap a script or a test in `runInContext`.
