# Keeping and deleting

**A deletion of real data always stops for the owner**, however small, also when the request came from the person whose data it is. Prepare everything, show the numbers, wait for the yes. The rules in `docs/standards/12-system-patterns.md`, section 8, hold; this page says how to do it here.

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

## 3. The code

The platform has no way to delete, on purpose. The first module that needs one adds this to `tenantRows` in `libs/kernel/backend/platform/src/database.ts`, after `update` (a change of shared code: it gets its own review):

```ts
    /** Deletes the rows that match, for good, and says how many there were. No condition is refused: it would mean every row of the tenant. */
    remove: async (where: FindOptionsWhere<Row>): Promise<number> => {
      if (Object.keys(where).length === 0) throw new Error('remove needs a condition');
      const result = await rows((repository) => repository.delete(own(where)));
      return result.affected ?? 0;
    },
```

The module adds `'DELETE'` to its `rights`, for this table only. Without it: `permission denied for table`. A run that deletes old rows goes in small steps, because one statement may take 5 seconds:

```ts
  async removeOld(before: Date): Promise<number> {
    const pings = tenantRows(this.dataSource.manager, PingRow);
    const finished = { createdAt: LessThan(before), status: Not('pending' as const) };
    let removed = 0;
    for (;;) {
      const old = await pings.find({ createdAt: 'ASC' }, CLEAN_UP_STEP, finished);
      if (old.length === 0) return removed;
      removed += await pings.remove({ ...finished, id: In(old.map((ping) => ping.id)) });
    }
  }
```

`CLEAN_UP_STEP` is 500. It runs for one tenant, so the caller starts it once for each. The condition stands in both calls: a row that changed in between stays. How it is started on a schedule: `ak-backend`.

- **Several tables of one person:** one transaction, children first, then an event with the ID (`addToOutbox`), so that the other modules delete theirs.
- **`ON DELETE CASCADE` deletes without the right.** PostgreSQL checks neither the `DELETE` right nor the row rules for the rows it takes along: an application without any right to delete a child row removes it through its parent. Use it only for parts that mean nothing alone, never for money or history. Without it the deletion stops at the foreign key, which is the better first answer.
- A foreign key without an index of its own makes each deletion read the whole other table: `audit.sql` lists them.
- `update` of `tenantRows` also changes rows that have `deleted_at`; `find` and `one` leave them out when the entity has a `@DeleteDateColumn`. Put `deletedAt: IsNull()` into each `update`. A unique rule needs `WHERE deleted_at IS NULL`, or the same e-mail address can never sign up again.

## 4. Before, during, after

1. Count first, per table and tenant, as a read. Show it to the owner with one sentence for each table: goes, stays, why.
2. A backup that was tried (`ak-recovery`). It is the only way back. Say how long it keeps the deleted data.
3. After the yes: delete, count again, compare with the first numbers. A different number is a stop, not a detail.
4. Write down: which request, which IDs, when, who agreed, how many rows. No name in it.
5. **A restore brings the deleted people back.** The list of step 4 therefore stands outside this database, beside the backups, and is run again after every restore, before anybody works with the result.

A deletion is never a migration: the guard refuses `DELETE`, and a record would only hide a decision that belongs to the owner.

## 5. The test

Own tenant and other tenant, a row that must stay, a second run that finds nothing, no condition at all. In the trial: 1,202 of 1,203 rows of one tenant went, the waiting one stayed, all 1,203 of the other tenant stayed. TypeORM 1.1 refuses `undefined` and `null` in a condition with an error; never set `invalidWhereValuesBehavior` to `ignore`: a missing ID would then delete every row of the tenant.

## Sources

Read on 2026-12-28: <https://www.postgresql.org/docs/18/ddl-rowsecurity.html> (keys pass the row rules), TypeORM 1.1.4 `apps/website/docs/working-with-entity-manager/3-find-options.md` (soft deletion). The rest was seen on PostgreSQL 18.7 in a copy of the starting application. This page is not legal advice.
