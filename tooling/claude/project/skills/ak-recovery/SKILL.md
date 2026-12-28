---
name: ak-recovery
description: Backups that were proven by a restore, and the way back after a bad release or lost data, for this project's PostgreSQL and Valkey. Use for "back up the database", "test the restore", "restore the backup", "we lost data", "someone deleted records", "roll back the release", "disaster recovery plan", "how much can we lose", "what if the server dies". The same requests in Arabic count. Not for a fault in code (ak-debug), for running the stack (ak-devops), or for a service that is slow or down with its data intact (ak-operations).
---
# ak-recovery: a backup counts only after a restore was tried

**Always stop for the owner:** a restore over existing data, any deletion (`down --volumes`, `dropdb`), a new database role, and everything on production. Restore **beside** the old data, never into it.

## backup-disaster-recovery

The owner decides two numbers: **how much may be lost** (time between backups) and **how long the way back may take**. Write them in `docs/13-operations/`. A dump each night can lose a day; less needs continuous archiving of PostgreSQL (not set up, not tried).

| What | In the dump? |
|---|---|
| Rows of all tenants, switches and settings with their history | Yes |
| Database roles and passwords | No: `migrate` makes the role of the application again |
| Queue (Valkey volume), settings of the machine and its secrets | No |
| Code | Git |

A dump holds every tenant's data: keep it outside the project folder, never in Git or an image, readable by few, a copy on another machine.

**Login.** The local owner is a superuser and can dump. A managed database whose owner is not one needs a separate login with `BYPASSRLS` (`apps/README.md`); without it `pg_dump` stops with "affected by row-level security policy". The owner creates it, never the login of the API: `CREATE ROLE backup_reader LOGIN BYPASSRLS IN ROLE pg_read_all_data;`, then `\password backup_reader`.

## backup-and-restore-validation

Drill on your own local stack, from the root of the project. `drill` is a second stack with its own volume: check with `docker compose ls -a` that the name is free. Writers stop so that both counts mean the same moment.

```bash
docker compose stop api worker
(umask 077 && mkdir -p ../backups)
docker compose exec -T postgres sh -c 'psql -v ON_ERROR_STOP=1 -At -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < .claude/skills/ak-recovery/counts.sql > ../backups/counts.source
(umask 077 && docker compose exec -T postgres sh -c 'pg_dump -Fc -U "$POSTGRES_USER" -d "$POSTGRES_DB"' > ../backups/app.dump)
docker compose up -d --wait
docker compose -p drill up -d --wait postgres
docker compose -p drill exec -T postgres sh -c 'pg_restore --exit-on-error --single-transaction --no-owner --no-acl -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < ../backups/app.dump
docker compose -p drill exec -T postgres sh -c 'psql -v ON_ERROR_STOP=1 -At -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < .claude/skills/ak-recovery/counts.sql > ../backups/counts.restored
diff ../backups/counts.source ../backups/counts.restored
WEB_PORT=47811 docker compose -p drill up --build --wait
curl -sS -X POST http://127.0.0.1:47811/api/v1/pings -H 'content-type: application/json' -d '{"label":"restore drill"}'
curl -sS http://127.0.0.1:47811/api/v1/pings
docker compose -p drill down
```

- `--no-acl` is needed: a new server has no role of the application yet, and the restore stops at the first `GRANT`. The `up` runs `migrate`, which creates the role, the rules and the rights.
- Passed means: every command ended with 0, `diff` is empty, and the new ping turns `done`. The restored database reads and writes as the application. Run a failed or half step again from a **new** drill, not over it.
- The drill's worker runs the events that the dump holds unsent: never give a drill real provider keys or addresses.
- Write down date, size, how long it took and the result. `down` keeps the drill's volume, so the next drill finds tables there and fails: ask the owner to let you remove it (`docker compose -p drill down --volumes`).

## business-continuity-disaster-recovery

| Loss | Way on | What it costs |
|---|---|---|
| Database | New server, restore as above, start the release that made the dump | Writes since the dump |
| Queue only | Start Valkey again. Events already marked as sent are **not sent again**; find them with `tooling/debug-kit/stuck-work.sql` | Waiting jobs; a developer decides how to redo each |
| Machine | New machine: code from Git, secrets from their store, dump from the other machine | As the database, plus set-up time |
| A secret leaked | Change it first, then `ak-security` | |

Per loss, record who decides, how users are told, how work goes on by hand, and the date it was last practised.

## rollback-and-recovery

In this order, and stop when the harm stops:

1. **Switch the part off** (`ak-operations`, `ak-incident` step 4). Loses nothing.
2. **Code back.** Build the last good tag from a second checkout, under the **same project name**: `docker compose -p <name> up --build --wait` (`docker compose ls` shows it). A folder of another name otherwise starts an empty database. Not tried here.
3. **Database.** No command undoes a migration; `migrate` only goes forward, and the migration guard keeps changes such that the old code still runs. An old `migrate` stops on a row rule it does not know ("declare it or drop it"): the owner runs `DROP POLICY <rule> ON <table>`. A release from before the tenant wall: see `apps/README.md`.
4. **When that does not work** (data is wrong or gone): restore into a new database beside the old one. All writes since the dump are lost, so the owner decides, with the list of what is lost. On the local stack:

   ```bash
   docker compose stop api worker
   docker compose exec -T postgres sh -c 'createdb -U "$POSTGRES_USER" app_restored'
   docker compose exec -T postgres sh -c 'pg_restore --exit-on-error --single-transaction --no-owner --no-acl -U "$POSTGRES_USER" -d app_restored' < ../backups/app.dump
   export POSTGRES_DB=app_restored QUEUE_PREFIX=restored
   docker compose up --wait
   ```

   **Every later `docker compose` command needs both values**, the flow test too: one without them puts containers back on the old database. A person writes them where the settings live. The new `QUEUE_PREFIX` leaves the old jobs alone; events that were unsent in the dump run **again**, so outside effects need their idempotency key. Switches and settings are those of the dump's time: list them and set each safety switch again. The old database stays until the owner says otherwise.

After any way back: `bash scripts/app/flow-test.sh` (local), then a problem record (`ak-operations`). A release plan names its way back here (`ak-release`).

Sources, read 2026-12-28: <https://www.postgresql.org/docs/18/backup-dump.html>, <https://www.postgresql.org/docs/18/app-pgdump.html>, <https://www.postgresql.org/docs/18/continuous-archiving.html>.
