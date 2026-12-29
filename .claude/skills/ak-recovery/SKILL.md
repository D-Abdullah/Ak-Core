---
name: ak-recovery
description: Backups that were proven by a restore, and the way back after a bad release or lost data, for this project's PostgreSQL and Valkey. Use for "back up the database", "test the restore", "restore the backup", "we lost data", "someone deleted records", "roll back the release", "disaster recovery plan", "how much can we lose", "what if the server dies". The same requests in Arabic count. Not for a fault in code (ak-debug), for running the stack (ak-devops), or for a service that is slow or down with its data intact (ak-operations).
---
# ak-recovery: a backup counts only after a restore was tried

**Always stop for the owner:** switching the application to a restored database, a restore over existing data, any deletion (`down --volumes`, `dropdb`), a new database role, and everything on production. Restore **beside** the old data, never into it.

Use the scripts of this folder; do not type their steps by hand. They stop at the first error, refuse a name that is empty, in use or taken, and delete no data that was there before. They speak to the `postgres` service of the local stack only. Run them from the root of the project, in a shell with the same settings as the running stack.

## backup-disaster-recovery

The owner decides two numbers: **how much may be lost** (time between backups) and **how long the way back may take**. Write them in `docs/13-operations/`. A dump each night can lose a day; less needs continuous archiving of PostgreSQL (not set up, not tried).

| What | In the dump? |
|---|---|
| Rows of all tenants, switches and settings with their history | Yes |
| Database roles and passwords | No: `migrate` makes the role of the application again |
| Queue (Valkey volume), settings of the machine and its secrets | No |
| Code | Git |

A dump holds every tenant's data: never in the project folder, Git or an image; a copy on another machine.

**A managed database** whose owner is not a superuser needs a login with `BYPASSRLS` for dumps (`apps/README.md`), never the login of the API. The owner creates it: `CREATE ROLE backup_reader LOGIN BYPASSRLS IN ROLE pg_read_all_data;`, then `\password backup_reader`. The scripts do not cover such a database: a project writes its own with the same rules.

## backup-and-restore-validation

```bash
bash .claude/skills/ak-recovery/backup.sh
bash .claude/skills/ak-recovery/verify.sh '<the folder that backup.sh printed>' myapp-drill-1
```

- `backup.sh [folder]` (default `../backups`; never inside the project or any Git working tree) makes a new folder for this run, readable by you only, with the dump and the row counts of the same snapshot. The application keeps running. A failed run leaves every earlier backup as it was.
- `verify.sh <folder> <new name> [--remove-drill]` restores into a stack of that name, which must own no container, volume or network yet. It compares the counts and starts the API, not the worker, so no event of the dump is sent. Only then it writes `verified`. **Without that mark the dump is not a backup.** The mark goes only when the backup is proven bad, in a drill or in a real recovery: `pg_restore` names a fault of the dump, or the counts differ. A build, a full disk, a database that does not answer or an interrupted run leave it, and the message says so; keep the last proven one.
- The stopped drill keeps its volumes. Use `--remove-drill` when the owner said that drills may remove what they made.
- Write down date, size, how long it took and the result.

## business-continuity-disaster-recovery

| Loss | Way on | What it costs |
|---|---|---|
| Database, or wrong data in it | The recovery order below (step 4) | Writes since the dump |
| Machine | Code from Git, secrets from their store, dump from the other machine; start the release that made the dump with no worker, then the order below | As the database, plus set-up time |
| Queue only | Start Valkey again. Events marked as sent are **not sent again**; find them (`tooling/debug-kit/stuck-work.sql`), the owner decides what runs again | Waiting jobs |
| A secret leaked | Change it first, then `ak-security` | |

Per loss, record who decides, how users are told, how work goes on by hand, and the date it was last practised.

## rollback-and-recovery

In this order, and stop when the harm stops:

1. **Switch the part off** (`ak-operations`, `ak-incident` step 4). Loses nothing.
2. **Code back.** Build the last good tag from a second checkout, under the **same project name** (`docker compose ls`; `-p <name>`), or an empty database starts. Not tried here.
3. **Database.** No command undoes a migration; `migrate` only goes forward, and the migration guard keeps changes such that the old code still runs. An old `migrate` stops on a row rule it does not know ("declare it or drop it"): the owner runs `DROP POLICY <rule> ON <table>`. A release from before the tenant wall: see `apps/README.md`.
4. **When that does not work** (data is wrong or gone), restore beside the old database. The order matters:

   ```bash
   bash .claude/skills/ak-recovery/restore.sh '<proven backup folder>' app_recovery_1 recovery1
   ```

   It stops the API and the worker (no new writes, no jobs), restores into the new database and compares the counts. A table of the backup that is gone after `migrate` stops it; add `--removed public.<table>` only for one that a migration removes on purpose. Act on what it shows **before** the switch:
   - **Safety switches** that differ from the database in use: set each in the new one (the command is printed).
   - **Work in the old queue** and **sent events that are not finished**: they do not run again by themselves. The owner decides for each: leave it, redo it by hand, or set `published_at` to null (the handler must bear a second run). A new queue prefix leaves the old jobs untouched.
   - **Unsent events**: they run as soon as the worker starts, so outside effects need their idempotency key.
   - **Deleted people**: `ak-database`, `deletion.md` part 6, before `switch.sh`, with the API and the worker stopped; the owner says yes.

   If it fails after the stop, nothing was switched: `docker compose start api worker` starts the old application again. `switch.sh` accepts only the database that this run restored.

   The loss (every write after the dump) is part of what the owner decides. After the yes:

   ```bash
   bash .claude/skills/ak-recovery/switch.sh '<the same folder>' app_recovery_1 recovery1 --owner-said-yes
   export POSTGRES_DB=app_recovery_1 QUEUE_PREFIX=recovery1
   ```

   **Every later `docker compose` command needs both values**; one without them puts containers back on the old database. A person writes them where the settings live. The old database stays. A second try needs new names.

After any way back: `bash scripts/app/flow-test.sh` (local), then a problem record (`ak-operations`). A release plan names its way back here (`ak-release`).

Sources, read 2026-12-28: <https://www.postgresql.org/docs/18/backup-dump.html>, <https://www.postgresql.org/docs/18/app-pgdump.html>, <https://www.postgresql.org/docs/18/app-psql.html>, <https://www.postgresql.org/docs/18/continuous-archiving.html>.
