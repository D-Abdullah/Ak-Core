# Apps

**Belongs here:** The programs that run: [api/](api/README.md), [worker/](worker/README.md), [web/](web/README.md). `admin/` and `mobile/` come when they are needed.

**Does not belong here:** Shared code (it goes to `libs/`) and documents (they go to `docs/`).

## The starting application

A small application that runs from the first day and shows the patterns to follow. Its first flow has no business meaning:

page -> API -> database row and outbox event (one transaction) -> queue -> worker -> result on the page.

One trace ID goes all the way. Every table and every job carries `tenant_id`, and the database shows the API and the worker only the rows of the tenant they work for. The sample is called `ping`; delete it once real modules exist.

A second part of the same sample, `stock`, shows limited stock and money: holds that end, a fake payment provider behind an adapter, switches and settings. It has no page.

## Start, test, stop

You need Docker with Compose v2. Run everything from the root of the project.

| To | Run |
|---|---|
| Install and start everything | `docker compose up --build --wait` |
| Open the page | `http://127.0.0.1:47810` |
| Check the running stack from the outside, page in a browser included | `bash scripts/app/flow-test.sh` |
| Check that no job is lost in outages (about five minutes) | `bash scripts/app/outage-test.sh` |
| Lint, type check, tests, border check | `docker compose run --rm --build tools` |
| Run one test file | `docker compose run --rm --build tools pnpm exec vitest run ping.tenant` |
| Follow one request, or the error ID a user saw | `node tooling/debug-kit/trace.mjs <id>` |
| See the new warnings and errors | `node tooling/debug-kit/errors.mjs` |
| List the switches and settings, or change one | `docker compose run --rm --build api node apps/api/dist/set-setting.js [<key> <value> --who <name> --reason <text>]` |
| Refuse a migration that loses data | `docker compose run --rm --build tools node tooling/patterns/migration-guard.mjs` |
| Race and load the running stock | see `tooling/patterns/README.md` |
| See what is healthy | `docker compose ps` |
| Stop and keep the data | `docker compose down` |
| Stop and delete the data | `docker compose down --volumes` |

No settings file is needed: every setting has a default for one developer machine.

`bash infra/caddy/web-test.sh` checks the web server of the running stack (`WEB_PORT` from the shell): compression and caching, the 404 pages, the public and licence files, that `web`, `api` and `worker` run without root on a read-only file system, and that no token in an address reaches the log. For that last part it stops the API and starts it again.

## Settings

Set one in the shell, or in a file `.env` beside `compose.yaml` that Git ignores. The flow test reads `WEB_PORT` from the shell only.

| Setting | Default | Meaning |
|---|---|---|
| `WEB_PORT` | `47810` | Port of the page, opened on 127.0.0.1 only |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | `app`, `local-only`, `app` | Database of the local stack. They take effect when its volume is first made; the database name is letters, digits, `-` and `_` |
| `POSTGRES_APP_USER`, `POSTGRES_APP_PASSWORD` | `app_runtime`, `local-app-only` | Database user of the API and the worker. `migrate` sets it up at each start, so a new password works after `docker compose up`. Name: lower case letters, digits and `_`; password: ASCII without spaces |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn` or `error` |
| `QUEUE_PREFIX` | `app` | Prefix of the queue keys |
| `JOB_CONCURRENCY` | `5` | Jobs one worker runs at a time |
| `OUTBOX_POLL_MS` | `250` | Wait between two looks at the outbox |

Compose fills the rest for the containers; it matters only when a part runs outside Docker: `DATABASE_URL`, `PGUSER`, `PGPASSWORD`, `APP_DATABASE_USER` and `APP_DATABASE_PASSWORD` (`migrate` sets up this user; the tests set up one of their own, with the same password and the name `<APP_DATABASE_USER>_test`, and leave the installed one alone), `VALKEY_URL` (`redis://host:port`; a database number or a path is refused at the start, `QUEUE_PREFIX` keeps projects apart), `PORT` (API, 3000), `HEALTH_PORT` (worker, 3001), `TEST_DATABASE_URL` (a database ending in `_test`, which the tests empty).

## The two connections to the database

| Connection | Who uses it | Opened with | What it may do |
|---|---|---|---|
| **Owner** (`POSTGRES_USER`) | `migrate`, the tests that prepare a database, and a person with `psql` | `createMigrationSource` | Change tables and set up the other user. A superuser, as in the local stack, sees every tenant; any other owner is bound by the row rules too |
| **Application** (`POSTGRES_APP_USER`) | The API, the worker and `set-setting.js` | `createDataSource`, then `openForApplication` | Read and write the tables that a module names in its `rights`, and there only rows of the tenant that is set for the transaction. It owns nothing, cannot change a table, and is no superuser |

The API and the worker refuse to start with a user that the row rules do not bind. A database that exists already needs no step of its own: the next `docker compose up --build --wait` runs `migrate`, which creates the user, the row rules and the rights and leaves the data alone. On a server where the owner is not a superuser, it needs the right to create roles (`CREATEROLE`).

**An owner that is not a superuser** (usual with a hosted database) no longer sees the rows of the tenants after this `migrate`, because the row rules are forced for the owner too. `psql` shows 0 rows and no error; `pg_dump` stops with an error. Make backups with a superuser or with a login that has `BYPASSRLS`, which is never the login of the API or the worker. A release from before the row rules, which runs as the owner, then lists nothing and cannot write. The way back to it, as the owner, for each table with a `tenant_id`: `ALTER TABLE <table> NO FORCE ROW LEVEL SECURITY`. The next `migrate` of the new release forces the rules again.

How work for several tenants passes the wall, and what the wall does not stop: [platform](../libs/kernel/backend/platform/README.md).

## Layout

| Folder | Holds |
|---|---|
| `apps/api`, `apps/worker`, `apps/web` | The three programs; they only wire modules together |
| `libs/domain/ping` | The sample module: tables, rules, endpoints, job, and the stock sample |
| `tooling/patterns` | Migration guard, race test and load test |
| `libs/contracts/` | Shapes that both sides check: see [libs/contracts](../libs/contracts/README.md) |
| `libs/kernel/backend/platform` | Trace, tenant and its wall in the database, log, the client log address, errors, outbox, jobs, health |
| `infra/docker`, `infra/caddy` | Images, the local stack and its web server |
| `tooling/eslint`, `scripts/app` | The border, provider and log rules and the checks of the stack |

The page takes its look from `design/ak-default/exports/`: style sheets, fonts and icons, by path from `apps/web/angular.json` and `infra/docker/Dockerfile`. Nothing of it is copied into the code.

## Common faults

| You see | Cause and first step |
|---|---|
| `port is already allocated`, `address already in use` | Something holds the port, sometimes for a moment only: run the command again; if it stays, set `WEB_PORT` |
| The database refuses the password of the owner (`migrate` fails) | The volume keeps the first `POSTGRES_PASSWORD`: set that one again, or `docker compose down --volumes` (deletes the data) |
| `is not bound by the row rules of the tenants` | The API or the worker got the login of the owner: give it the user of the application (see the two connections) |
| `it starts with a stored value of app.…` | The user, the database or the server gives every new connection a value that a row rule reads: a tenant (`app.tenant_id`) or the way of the relay (`app.outbox_relay`). The message has the statement that takes it away. Other stored `app.…` values may stay |
| `has rights that no module declares` | Everybody (`PUBLIC`) may use a table or a view of the project: take the right back with the statement of the message, or name a table in `rights`. What an extension brought, such as the views of `pg_stat_statements`, is not looked at |
| `permission denied for table` | The module does not name the table, or this right, in its `rights` |
| `new row violates row-level security policy` | The row has another tenant than the work, or SQL ran outside `inTenant` |
| `ERR_PNPM_OUTDATED_LOCKFILE` in a build | A `package.json` changed without the lockfile: `docker compose run --rm --user "$(id -u):$(id -g)" lock`, commit `pnpm-lock.yaml` |
| `ERR_PNPM_IGNORED_BUILDS` | A new package wants to run a script while it installs: read it, then decide in `pnpm-workspace.yaml` |
| A lint error with "How to fix" | A module border was crossed: the message says what to do |
| A check stays "Waiting" | `docker compose logs worker`. An event waits in the outbox until the worker and the queue are back. A job is tried for more than six minutes; then, or when its worker died with it twice, the check becomes "Failed" |
| A change does not show | Add `--build` |

## A test that fails sometimes

Do not change the product code before you have seen the fault. Run the one test until it fails:

```bash
docker compose build tools && (
  for i in $(seq 30); do echo "run $i"; docker compose run --rm tools pnpm exec vitest run ping.tenant || exit "$?"; done
)
```

The command ends with an error when the build or one run fails, and your shell stays open (`echo $?` shows the code). Run the whole command again after every change of the code, so that the image is built again. When all 30 runs pass, run the whole suite in the loop (leave the name out): the fault may need another test beside it. The output of the failed run says what was expected and what came. Look at what differs between a good and a bad run: order, time, data left by another test. Then write down one possible cause, test it, and only then repair it. A retry or a longer wait only hides the fault. With an agent, ask for the skill `ak-debug`.

## Not set up yet

Sign-in and permissions (every request is served, for the one tenant), TLS and a production setup, OpenAPI, OpenTelemetry spans and metrics, an error tool with source maps, alerts, and a deploy job (the checks on GitHub start no application). Do not put this stack on a network that others can reach.
