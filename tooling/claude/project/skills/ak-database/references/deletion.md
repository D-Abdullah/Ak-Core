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
5. **Write the record of the deletion** at once, also when the run broke off: look up which IDs of the list are still in the table, tenant by tenant and never with a mixed list, in a read-only transaction as in step 2. Those rows stayed, and the list without them is what was really deleted. Into a file beside the backups: tenant, these IDs, which request, when, who agreed. No name of the person who was deleted. The first list has no use any more.
6. **Count again** as in step 2. More rows gone than the record has is a stop.
7. **A restore brings the deleted people back.** They go again before anybody works with the result: part 6. When the last backup that holds these rows has run out, the record goes too, with the yes of the owner.

A deletion is never a migration: the guard refuses `DELETE`, and a record would only hide a decision that belongs to the owner.

## 6. After a restore: delete again

`removeListed` does not help: it also asks whether a row is still due, and in the backup the row may still wait or be in use, so the person would stay. The service gets this method, before the first real deletion:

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

1. It takes the IDs from the record of the deletion (part 5, step 5): only what was really deleted, tenant by tenant. Never the first list: rows of it that had stayed would go too.
2. It deletes by tenant and recorded ID alone, and asks for nothing else. No address and no job calls it.
3. Keep the one transaction. Without it an interrupted run left 198 of 1198 recorded rows, and the next run returned 198: a number that no longer fits the record.
4. Compare the number of deleted rows with the number of recorded IDs. A wrong tenant gives 0 without an error. Fewer is right only for rows that the backup does not hold.
5. Then check that none is left: look up all recorded IDs as the table owner, for all tenants, with `SET LOCAL row_security = off` as in part 5, step 2. Without that line a hosted database shows 0 although the rows are there; with it there may be an error, and then look tenant by tenant.
6. The yes of the owner for it is part of the yes for the restore (`ak-recovery`). Tell them the number of rows before.

**Until step 5 finds none, a restore is not finished while recorded people are back:** nobody works with the result, and the owner hears it.

Tried on 2026-12-29 with `pg_dump` and `pg_restore` on PostgreSQL 18.7, invented rows, two tenants, 1198 recorded IDs: exactly these went, also the three that still waited in the backup. Two rows that were opened again before the yes stayed, the other tenant lost nothing, the wrong tenant and a second run deleted 0. A run that was killed in its last step, and one whose last statement was refused after 5 seconds, deleted nothing; the next run deleted all 1198. **Not tried:** several tables with foreign keys (children first, all in this one transaction), a hosted database, and millions of rows, where one transaction holds its locks for long. Run this test with your own table: a backup from before the deletion, the rows that had stayed, the other tenant, an interruption.

## 7. The test of a deletion

Two tenants and more rows than one step. A row that becomes due after the list was made stays. A listed row that is no longer due stays. A second run, and the list of another tenant, delete nothing. A row in the bin that is due goes, a newer one stays. No condition, and only the tenant as condition, are refused. All of this was run with the code of this page.

TypeORM 1.1 refuses `undefined` and `null` in a condition with an error. Never set `invalidWhereValuesBehavior` to `ignore`: a missing ID would then delete every row of the tenant.

## Sources

Read on 2026-12-28: <https://www.postgresql.org/docs/18/ddl-rowsecurity.html> (keys pass the row rules), TypeORM 1.1.4 <https://github.com/typeorm/typeorm/blob/1.1.4/apps/website/docs/working-with-entity-manager/3-find-options.md> (soft deletion). The rest was seen on PostgreSQL 18.7 in a copy of the starting application. This page is not legal advice.
