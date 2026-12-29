# Keeping and deleting

**A deletion of real data always stops for the owner**, however small, also when the request came from the person whose data it is. Prepare everything, show the numbers, wait for the yes. The rules in `docs/standards/12-system-patterns.md`, section 8, hold; this page says how to do it here. "Owner" is the person who decides; the role of the database that owns the tables is called "table owner".

## 1. Write it down first

One row for each kind of data, in `docs/07-data/DATA-MODEL.md`, part 4:

| Kind | Tables and columns | Why it is kept | How long, from which moment | Then | Must stay, and why |
|---|---|---|---|---|---|

Ask the owner once: who may ask for a deletion, how is it proven that they are that person, how long does each kind stay, is there a dispute or an audit that stops it. An empty cell is "not decided", and then nothing is deleted. How long an invoice, a contract or a record of staff has to stay is law of the country: **to be confirmed by a professional**.

| Then | When | How |
|---|---|---|
| Delete the row | Nothing else needs it | `remove`, below |
| Empty the personal columns | The row has to stay (an invoice, a count) | `update` to a fixed value. Say what is left: an ID, a date and a town can still name a person |
| `deleted_at` | People want to take it back for some days | **Not a deletion.** It is step one, with a job that deletes after the time |

## 2. Where one person is

- The own rows, found through the ID in every module. A module deletes its own tables; nobody else's code does.
- Free text: notes, labels, attached files, messages.
- `setting_changes`: `changed_by` and `reason` can never be changed. Write a staff ID there, not a name.
- Outbox and jobs carry IDs only. Keep it so: a copy in a payload is a second place to delete from. The row may be gone when a job runs: that is "nothing to do", not an error.
- The log holds IDs and no personal data by rule. Outside services and exports are not reached by any `DELETE`: list them.
- **Backups keep everything until they run out.** Say this to the person who asks, with the number of days.

## 3. What did the owner say yes to?

| | A list | A rule |
|---|---|---|
| For | One request, one clean-up, one person | "Finished rows go 90 days after they were made", every night |
| The owner approves | These rows, with their number | The sentence, written in the table of part 1, and the number of rows of the first run |
| Code | `listDue`, then `removeListed` | `removeByRule` |
| A row that becomes due after the yes | **Stays.** It is for the next list | Goes, the rule covers it |

A rule that deletes what people put into the bin goes through `listDue` and `removeListed` too, at each run, because it needs the record of part 5: in a backup such a row may still be in use. Never use the code of a rule for a list. It looks for due rows again at each step, so it also takes a row that finished while it ran, which nobody approved.

## 4. The code

The platform has no way to delete, on purpose. The first module that needs one adds this to `tenantRows` in `libs/kernel/backend/platform/src/database.ts`, after `update` (a change of shared code: it gets its own review):

```ts
    /** Deletes the rows that match, for good, and says how many there were. It needs a condition besides the tenant: without one it would take every row of the tenant. */
    remove: async (where: FindOptionsWhere<Row>): Promise<number> => {
      if (Object.keys(where).every((key) => key === 'tenantId')) throw new Error('remove needs a condition besides the tenant');
      const result = await rows((repository) => repository.delete(own(where)));
      return result.affected ?? 0;
    },
```

The module adds `'DELETE'` to its `rights`, for this table only. Without it: `permission denied for table`. In the service, with one place that says what is due:

```ts
const CLEAN_UP_STEP = 500;
/** Finished, and made before that time. */
const due = (before: Date) => ({ createdAt: LessThan(before), status: Not('pending' as const) });
```

```ts
  /** The IDs of the rows of this tenant that are due at that time. It deletes nothing: the owner decides about this list. */
  async listDue(before: Date): Promise<PingId[]> {
    const pings = tenantRows(this.dataSource.manager, PingRow);
    const ids: PingId[] = [];
    for (;;) {
      const last = ids.at(-1);
      const step = await pings.find({ id: 'ASC' }, CLEAN_UP_STEP, { ...due(before), ...(last && { id: MoreThan(last) }) });
      if (step.length === 0) return ids;
      ids.push(...step.map((ping) => ping.id));
    }
  }

  /** Deletes the rows that stand in the approved list and are still due. `before` is the time of the list, not now. */
  async removeListed(approved: readonly PingId[], before: Date): Promise<number> {
    const pings = tenantRows(this.dataSource.manager, PingRow);
    let removed = 0;
    for (let from = 0; from < approved.length; from += CLEAN_UP_STEP) {
      removed += await pings.remove({ ...due(before), id: In(approved.slice(from, from + CLEAN_UP_STEP)) });
    }
    return removed;
  }
```

```ts
  /** Deletes by a rule that the owner approved. The caller works out `before` once, at the start of the run. */
  async removeByRule(before: Date): Promise<number> {
    const pings = tenantRows(this.dataSource.manager, PingRow);
    let removed = 0;
    for (;;) {
      const step = await pings.find({ id: 'ASC' }, CLEAN_UP_STEP, due(before));
      if (step.length === 0) return removed;
      removed += await pings.remove({ ...due(before), id: In(step.map((ping) => ping.id)) });
    }
  }
```

Small steps, because one statement may take 5 seconds. Each call works for one tenant, so the caller runs it once for each. For one person `due` is the ID of that person instead of a time. How a run is started on a schedule: `ak-backend`.

- **`deleted_at` is a plain column:** `@Column('timestamptz', { name: 'deleted_at', nullable: true })`, not `@DeleteDateColumn`. With that one, `find` and `one` hide the row also from the job that has to delete it: the job reports 0, everything looks right, and the data stays for good. With the plain column nothing is hidden, so put `deletedAt: IsNull()` into each read and each `update` for people. The job uses `{ deletedAt: LessThan(before) }`. A unique rule needs `WHERE deleted_at IS NULL`, or the same e-mail address can never sign up again.
- **Several tables of one person:** one transaction, children first, then an event with the ID (`addToOutbox`), so that the other modules delete theirs.
- **`ON DELETE CASCADE` deletes without the right.** PostgreSQL checks neither the `DELETE` right nor the row rules for the rows it takes along: an application without any right to delete a child row removes it through its parent. Use it only for parts that mean nothing alone, never for money or history. Without it the deletion stops at the foreign key, which is the better first answer.
- A foreign key without an index of its own makes each deletion read the whole other table: `audit.sql` lists them.

## 5. Before, during, after

1. **Fix the list:** `listDue` for each tenant, with one time for all. Write it into a file beside the backups, outside this database: tenant, time, IDs. No name and no other value in it.
2. **Count the same rows with SQL,** as the table owner. The two numbers must agree:

```sql
BEGIN TRANSACTION READ ONLY;
SET LOCAL row_security = off;
SELECT tenant_id, count(*) AS due FROM pings
WHERE created_at < '2026-09-29T00:00:00Z' AND status <> 'pending'
GROUP BY tenant_id ORDER BY tenant_id;
COMMIT;
```

   The second line matters. A table owner whom the row rules bind (hosted database) otherwise reads 0 before and 0 after, and both look like success. With it there is an error; then count tenant by tenant, with `SET LOCAL app.tenant_id = '<tenant>'` in the place of that line.
3. **Show the owner** each table with its number and one sentence: goes, stays, why. A backup that was tried (`ak-recovery`) is the only way back; say how long it keeps the deleted data.
4. **After the yes:** `removeListed` with exactly this list and its time. It may delete fewer than the list has: those rows have changed since. They stay; tell the owner, and never fill up with others.
5. **Write the record of the deletion** at once, also when the run broke off: look up which IDs of the list are still in the table, tenant by tenant and never with a mixed list, in a read-only transaction as in step 2. Those rows stayed, and the list without them is what was really deleted. One file for each tenant and table, in a folder beside the backups, such as `../deletions/20261229T101500Z-<tenant>-pings.txt`. Its first line holds the time, the tenant and the table, then comes one ID on each line, and nothing else:

```text
20261229T101500Z 01900000-0000-7000-8000-000000000001 pings
01900000-0000-7000-8000-00000000b001
01900000-0000-7000-8000-00000000b002
```

   The time is that of this look, in UTC (`date -u +%Y%m%dT%H%M%SZ`), never the start of the run: a dump that was made in between would otherwise look newer than the deletion. Which request it was and who agreed goes into a second file of the same name with `.about.md`. No name of the person who was deleted. The first list has no use any more.

   **A row that is brought back later under its old ID is struck from its record at once,** in the same piece of work: take its line out of every record. Otherwise the next restore deletes it again. A record without an ID left is not run any more.
6. **Count again** as in step 2. More rows gone than the record has is a stop.
7. **A restore brings the deleted people back.** They go again before `switch.sh`, while the API and the worker are stopped: part 6. When the last backup that holds these rows has run out, the record goes too, with the yes of the owner.

A deletion is never a migration: the guard refuses `DELETE`, and a record would only hide a decision that belongs to the owner.

## 6. After a restore: delete again

**When:** after `restore.sh` and before `switch.sh` of `ak-recovery`. `restore.sh` has stopped the API and the worker. They stay stopped until the last look below has found nothing, and nobody else opens the restored database.

**Which records:** every record whose time is after the time of the dump, and none that is older. An older one names rows that the dump does not hold, or that somebody has brought back since. The time of the dump is in the name of its folder: `myapp-20261228T224512Z-x1Y2z3`. When the folder was renamed, `pg_restore --list app.dump` shows it as "Archive created at", with its time zone. Copy the time from the folder name of the backup, never type it from memory: the command trusts it as given, and a wrong one lets an old record through or refuses a right one. The time of a record is its first word and the start of its name. Several records run one after the other, the oldest first. Never take the first list of a deletion: rows of it that had stayed would go too. A record is missing or has no time: stop and ask the owner.

`removeListed` does not help here: it also asks whether a row is still due, and in the backup the row may still wait or be in use, so the person would stay. Before the first real deletion the project gets three pieces. The method in `ping.service.ts`:

```ts
  /**
   * Only after a restore, never as the normal way: deletes again what stands in the record of a deletion, all of it or
   * nothing. It does not ask whether a row is due, because the backup may hold it in an older state.
   */
  async deleteAgainAfterRestore(recorded: readonly PingId[]): Promise<number> {
    return this.dataSource.transaction(async (manager) => {
      const pings = tenantRows(manager, PingRow);
      let removed = 0;
      for (let from = 0; from < recorded.length; from += CLEAN_UP_STEP) {
        removed += await pings.remove({ id: In(recorded.slice(from, from + CLEAN_UP_STEP)) });
      }
      return removed;
    });
  }
```

Keep the one transaction. Without it an interrupted run left 198 of 1198 recorded rows. No address and no job calls it.

The way in for the command, `libs/domain/ping/src/ping.again.ts`, exported from the `index.ts` of the module as `seedPings` is:

```ts
/**
 * Deletes the recorded rows of one tenant again, for the command that runs after a restore. Nothing else calls it.
 */
import type { DataSource } from 'typeorm';
import { newTraceId, tenantIdSchema } from '@app/contracts-platform';
import { pingIdSchema } from '@app/contracts-ping';
import { runInContext } from '@app/platform';
import { PingService } from './ping.service.js';

/** Says how many rows it deleted. */
export function deletePingsAgain(dataSource: DataSource, tenant: string, recorded: readonly string[]): Promise<number> {
  const ids = recorded.map((id) => pingIdSchema.parse(id));
  return runInContext({ tenantId: tenantIdSchema.parse(tenant), traceId: newTraceId() }, () => new PingService(dataSource).deleteAgainAfterRestore(ids));
}
```

The command, `apps/api/src/delete-again.ts`. It deletes as the user of the application, behind the wall, and looks as the table owner, over all tenants:

```ts
/**
 * Only after a restore: deletes again what one record of a deletion names, in the restored database, and looks whether
 * one of these rows is left in any tenant. Without --owner-said-yes it only looks. It ends with an error while a row is
 * left. It needs both users of the database, so it runs in the service `migrate`.
 *
 *   node apps/api/dist/delete-again.js <restored database> <time of the dump> [--owner-said-yes] <the words of the record>
 */
import 'reflect-metadata';
import { z } from 'zod';
import { deletePingsAgain } from '@app/ping';
import { commonSettings, configureLog, createMigrationSource, openForApplication, readApplicationRole, readSettings } from '@app/platform';
import { appDataSource } from './database.js';

/** A reason to stop that the operator has to read. */
class Stop extends Error {}

const YES = '--owner-said-yes';
const TIME = z.string().regex(/^\d{8}T\d{6}Z$/);
const GIVEN = z.object({ database: z.string().min(1), dump: TIME, deletedAt: TIME, tenant: z.uuid(), table: z.literal('pings'), ids: z.array(z.uuid()).min(1) });

const env = readSettings(commonSettings);
configureLog('delete-again', env.LOG_LEVEL);
const words = process.argv.slice(2);
const [database, dump, deletedAt, tenant, table, ...ids] = words.filter((word) => word !== YES);

/** The same database, for the user of the application. */
function applicationUrl(): string {
  const { user, password } = readApplicationRole();
  const address = new URL(env.DATABASE_URL);
  address.username = encodeURIComponent(user);
  address.password = encodeURIComponent(password);
  return address.href;
}

// The owner of the tables, with row_security=off: it sees every tenant, or gets an error. Never a wrong 0.
const owner = await createMigrationSource(env.DATABASE_URL).initialize();
const number = async (sql: string, ...values: unknown[]) => (await owner.query<{ n: number }[]>(sql, values))[0]?.n ?? NaN;
const left = () => number('SELECT count(*)::int AS n FROM pings WHERE id = ANY ($1::uuid[])', ids);

/**
 * Another session could write a row back after the look. One that has just ended is listed for a moment longer.
 * PostgreSQL hides the type of other sessions from a user without the right to see it: NULL counts as a session.
 */
async function refuseOthers(): Promise<void> {
  for (let look = 0; look < 20; look += 1) {
    const others = await number(
      "SELECT count(*)::int AS n FROM pg_stat_activity WHERE datname = current_database() AND pid <> pg_backend_pid() AND backend_type IS DISTINCT FROM 'autovacuum worker'",
    );
    if (others === 0) return;
    await owner.query('SELECT pg_sleep(0.1)');
  }
  throw new Stop('somebody else is connected to this database. Stop the API, the worker and every other session, then run this again');
}

try {
  const given = GIVEN.safeParse({ database, dump, deletedAt, tenant, table, ids });
  if (!given.success) throw new Stop(`wrong or missing: ${[...new Set(given.error.issues.map((issue) => issue.path[0]))].join(', ')}`);
  const [now] = await owner.query<{ name: string }[]>('SELECT current_database() AS name');
  if (now?.name !== database) throw new Stop(`this is the database ${now?.name}, not ${database}: set POSTGRES_DB for this command`);
  if (given.data.deletedAt <= given.data.dump) throw new Stop('this deletion is older than the dump: its rows are not in it, or somebody has brought them back');

  await refuseOthers();
  const found = await left();
  let deleted = 0;
  if (words.includes(YES)) {
    const application = await openForApplication(appDataSource(applicationUrl()));
    try {
      deleted = await deletePingsAgain(application, given.data.tenant, given.data.ids);
    } finally {
      await application.destroy();
    }
    await refuseOthers();
  }
  const still = await left();
  process.stdout.write(`recorded ${ids.length}, found ${found}, deleted ${deleted}, still there ${still}\n`);
  if (still > 0) throw new Stop(words.includes(YES) ? 'recorded rows are still there. Nobody works with this database; ask the owner' : 'nothing was deleted, this was only a look');
} catch (error) {
  if (!(error instanceof Stop)) throw error;
  process.stderr.write(`Refused: ${error.message}\n`);
  process.exitCode = 1;
} finally {
  await owner.destroy();
}
```

For each record, first the look, then after the yes the deletion. The yes of the owner is part of the yes for the restore (`ak-recovery`); tell them the number "found" before:

```bash
record=../deletions/20261229T101500Z-01900000-0000-7000-8000-000000000001-pings.txt
POSTGRES_DB=app_recovery_1 docker compose run --rm --no-deps migrate node apps/api/dist/delete-again.js app_recovery_1 20261228T224512Z $(cat "$record")
POSTGRES_DB=app_recovery_1 docker compose run --rm --no-deps migrate node apps/api/dist/delete-again.js app_recovery_1 20261228T224512Z --owner-said-yes $(cat "$record")
```

It refuses to start, and to end well, while another session is in the restored database. Who that is:

```bash
bash .claude/skills/ak-recovery/stack.sh psql -c "SELECT pid, usename, application_name, state FROM pg_stat_activity WHERE datname = 'app_recovery_1'"
```

**The last look:** when all records have run, the first of the two commands once more for each record, so for each tenant. Each has to say `still there 0` and end with 0. Only then `switch.sh`. **Until the last look finds none, a restore is not finished while recorded people are back:** nobody works with the result, and the owner hears it.

**The last look decides, not the number of deleted rows:**

| What it says | What it means |
|---|---|
| `found 0`, `still there 0` | Right for a second run, also when the answer of the first was lost, and for rows that an earlier record has taken. In a first run it can also be a record with wrong IDs |
| `found` lower than `recorded`, in a first run | Those rows were made after the dump, or an earlier record had them. If you cannot show which, **stop and ask the owner** before the switch |
| `still there` above 0 | The record names the wrong tenant (then `deleted 0`: the wall hides the rows), or something kept them. **Stop and ask the owner** |
| `somebody else is connected` | Find the session, end it, run the command again. A line without `usename` is the cleaning of PostgreSQL itself, which a login that is no superuser cannot tell apart: wait until it is gone. If a session was there after the deletion, the rows are gone but the look does not count |
| `query would be affected by row-level security policy`, a raw error with exit 1 | The row rules bind the table owner itself, as on some hosted databases. Nothing was looked at and nothing deleted. Do not switch and do not take `row_security=off` out: **ask the owner** for a login that passes the row rules (`BYPASSRLS`) and may read the table, and run the command with it |

The command takes the IDs as words, because the lint rule `providers/inside-adapters` lets module and app code read neither a file nor the standard input. The system limits all words together: about 40,000 IDs, less on some machines. Above that the shell says "Argument list too long" and nothing has run. Then cut the record into several, each with the same first line.

**Where the IDs show up:** while the command runs, in the process list of the machine and in `docker inspect` of its container; and an unexpected error prints up to 100 of them. Never paste such an error into a ticket or a chat: pass on only the line that begins with the name of the error, such as `QueryFailedError:`, after a look that no ID is in it.

**Its test,** `libs/domain/ping/src/ping.again.test.ts`, before the first real deletion:

```ts
/**
 * Deleting again after a restore: the recorded rows in any state, of one tenant, and nothing else.
 */
import { randomUUIDv7 } from 'node:crypto';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { newTraceId, tenantIdSchema } from '@app/contracts-platform';
import type { TenantId } from '@app/contracts-platform';
import { openTestApplication, outboxDatabase } from '@app/platform';
import type { DataSource } from 'typeorm';
import { deletePingsAgain } from './ping.again.js';
import { pingDatabase } from './ping.entity.js';
import { freshDatabase } from './ping.testkit.js';

const anna = tenantIdSchema.parse(randomUUIDv7());
const basim = tenantIdSchema.parse(randomUUIDv7());
let owner: DataSource;
let application: DataSource;

const idsOf = async (tenant: TenantId, where = 'true') =>
  (await owner.query<{ id: string }[]>(`SELECT id FROM pings WHERE tenant_id = $1 AND ${where} ORDER BY id`, [tenant])).map((row) => row.id);

beforeEach(async () => {
  const fresh = await freshDatabase();
  owner = fresh.dataSource;
  application = await openTestApplication(fresh.url, outboxDatabase, pingDatabase);
  // As a backup holds them: more rows than two steps, and the first three still wait.
  for (const tenant of [anna, basim]) {
    await owner.query(
      `INSERT INTO pings (id, tenant_id, label, status, trace_id)
       SELECT uuidv7(), $1, 'n' || g, CASE WHEN g <= 3 THEN 'pending' ELSE 'done' END, $2 FROM generate_series(1, 1203) g`,
      [tenant, newTraceId()],
    );
  }
});

afterEach(async () => {
  await application?.destroy();
  await owner?.destroy();
});

it('takes the recorded rows in whatever state they are, and a second run takes nothing', async () => {
  const stay = await idsOf(anna, "label IN ('n500', 'n501')");
  const recorded = await idsOf(anna, "label NOT IN ('n500', 'n501')");
  expect(await deletePingsAgain(application, anna, recorded)).toBe(1201);
  expect(await idsOf(anna)).toEqual(stay);
  expect(await deletePingsAgain(application, anna, recorded)).toBe(0);
  expect(await idsOf(anna)).toEqual(stay);
  expect(await idsOf(basim)).toHaveLength(1203);
});

it('takes nothing with the record of another tenant', async () => {
  expect(await deletePingsAgain(application, anna, await idsOf(basim))).toBe(0);
  expect(await idsOf(anna)).toHaveLength(1203);
  expect(await idsOf(basim)).toHaveLength(1203);
});

it('takes all or nothing when a later step is refused', async () => {
  const recorded = await idsOf(anna);
  const other = owner.createQueryRunner();
  await other.startTransaction();
  // Another session holds the last row, so the last step waits until the database refuses it after 5 seconds.
  await other.query('SELECT 1 FROM pings WHERE id = $1 FOR UPDATE', [recorded.at(-1)]);
  await expect(deletePingsAgain(application, anna, recorded)).rejects.toThrow('statement timeout');
  await other.rollbackTransaction();
  await other.release();
  expect(await idsOf(anna)).toEqual(recorded);
});
```

Tried on 2026-12-29 on PostgreSQL 18.7, with invented rows of two tenants and the scripts of `ak-recovery` from `backup.sh` to `switch.sh`; types, lint without an exception and all tests were green. Three records after the dump took exactly their 1200 rows. Two rows that were brought back and struck stayed, and one that had never gone. The record from before the dump was refused. A record with the wrong tenant, and a row that a trigger kept, ended with an error; a second run ended with `deleted 0` and without one. A foreign session was seen before the run and during it; before the run also by a login that is no superuser and only passes the row rules. A run that was killed in its last step deleted nothing, and the next one deleted all.

**Not tried:** several tables with foreign keys (children first, all in this one transaction), a hosted database, and millions of rows, where one transaction holds its locks for long.


## 7. The test of a deletion

Two tenants and more rows than one step. A row that becomes due after the list was made stays. A listed row that is no longer due stays. A second run, and the list of another tenant, delete nothing. A row in the bin that is due goes, a newer one stays. No condition, and only the tenant as condition, are refused. All of this was run with the code of this page.

TypeORM 1.1 refuses `undefined` and `null` in a condition with an error. Never set `invalidWhereValuesBehavior` to `ignore`: a missing ID would then delete every row of the tenant.

## Sources

Read on 2026-12-28: <https://www.postgresql.org/docs/18/ddl-rowsecurity.html> (keys pass the row rules), TypeORM 1.1.4 <https://github.com/typeorm/typeorm/blob/1.1.4/apps/website/docs/working-with-entity-manager/3-find-options.md> (soft deletion). The rest was seen on PostgreSQL 18.7 in a copy of the starting application. This page is not legal advice.
