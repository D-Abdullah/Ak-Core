# Platform

**Purpose:** what every backend module and app needs, written once. It has no business rule and is not one of the 30 kernel modules.

**Owns:** the tables `outbox_events`, `setting_values` and `setting_changes`, and the wall between tenants in the database (`src/app-role.ts`).

**Public entry:** `src/index.ts`.

**Events:** none of its own. It carries the events of the modules from the outbox to the queue.

| Need | Use |
|---|---|
| Read or write rows of a tenant | `tenantRows(manager, Entity)`, never the repository itself |
| Give the application its rights on a new table | name the table in `rights` of the module's `DatabaseParts`, with only what it needs; without that the application gets `permission denied`. For the key use an identity column or a UUID; a `serial` column needs a right on its sequence, which cannot be declared |
| Run SQL of your own for one tenant, inside the platform or a test | `inTenant(manager, work)` |
| Tell others that something happened | `addToOutbox(manager, topic, ids)` in the same transaction as the change |
| Handle such an event | register a handler in `JobRegistry`; `run` must cope with running twice, and `giveUp` records a failure for good |
| Log | `log.info({ ids }, 'module.event')`: only the fields of `LOG_FIELDS`, every text cleaned, any other event name replaced by `log.event_refused`; a `code` of the catalogue on warnings and errors, no `console`, no personal data |
| Take the log lines of pages | `clientLogs` (mounted by `configureHttp`): public, so limited in size, in rate for each client (IPv6 by /64) and in bytes of log for all together (`CLIENT_LOG_LIMITS`) |
| A switch or a setting | define it with `switchSetting` or `integerSetting`, add it to the registry (`apps/api/src/settings-registry.ts`), read it with `RuntimeSettings.isOn` or `.integer`. The database writes the history |
| Refuse a request with a code of the catalogue | `throw new Refused(code, status)` |
| Trace and tenant of the current work | `currentContext()`; open one with `runInContext` |

## The wall between tenants

`tenantRows` adds the tenant in the code. The database checks it again, so that code that forgets the tenant finds nothing: every table in the schema `public` with a `tenant_id` has the row rule `tenant_wall`, for reading and for writing, forced for the owner too. `inTenant` sets the tenant of `currentContext()` with `set_config(…, true)`, which ends with the transaction, so nothing stays on a connection of the pool. Inside a running transaction the earlier tenant comes back when the work has ended; never start two such calls on one transaction at the same time. With no tenant set, no row is seen and none can be written.

`setUpApplicationRole` creates the user, the rules and the rights. `migrate` runs it after the migrations, each time, and it changes only what differs. Do not write row rules or `GRANT` into a migration: the migration guard refuses them, and the name of the user is a setting. After a migration that you ran by hand, run `migrate` once more. A module that takes a row rule away, or a way back to an older release, needs `DROP POLICY <rule> ON <table>` by hand first, because `migrate` stops on a rule that no module declares.

| Work for many tenants | How it passes the wall |
|---|---|
| Migrations | They run as the owner. The owner of the local stack is a superuser and sees every row. Any other owner is bound too and gets an error, never a silent change of nothing |
| Sample rows (`seedPings`) | Each row is written in its own tenant, with `runInContext` and `inTenant` |
| Outbox | The worker has to find the events of every tenant. Two more row rules (`relay_reads`, `relay_locks`) show it events that wait, and nothing else, for one statement; they let it change none. It then marks each event in the tenant of that event |
| Jobs, their retries and `giveUp` | Each job runs in the tenant that it carries |
| Switches and settings | One tenant at a time, `set-setting.js` too |
| Matching payments (`reconcile.ts` of the stock sample) | It reads no database. Whoever fetches the two lists does it for each tenant in turn |

Another way through goes into `rowRules` of the module, and into the list in `apps/api/src/tenant-tables.test.ts`, which fails until a person has added it there. Never give the application a user with `BYPASSRLS`.

**What the wall does not stop:** SQL that an attacker gets the application to run, because it can set a tenant itself; a unique key that says "exists already" about a row of another tenant; a table without `tenant_id`, or outside the schema `public`. A new name in `POSTGRES_APP_USER` leaves the old user behind: remove its rights and the user by hand.

**Where later work goes:** OpenTelemetry spans in `src/log.ts` and `src/context.ts`; new error codes in `libs/contracts/platform/src/catalogue.ts`; sign-in replaces `TenantResolver` in `src/http.ts`.

**Run and test alone:** it has no process of its own. `docker compose run --rm --build tools pnpm exec vitest run platform` checks the promises of the job runner; the tests of the modules exercise the rest.

**Common faults:** a lock outside a transaction is refused, because it would end before you use the row. `Two handlers for ...`: an event has one handler; publish a second event if two modules need it. `No work context`: wrap a script or a test in `runInContext`.
