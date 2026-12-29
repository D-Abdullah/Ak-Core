# A change in steps: a required column on a table with rows

The rules of the guard are in `tooling/patterns/README.md`. This page has the way, once, with every command tried on the starting application with 12,000 old rows of two tenants (2026-12-28). The example: every ping gets a `label_key`, by which the search finds the first letters. "Owner" is the person who decides; the role of the database that owns the tables is called "table owner".

## Which way

`ALTER TABLE pings ADD COLUMN label_key text NOT NULL` is refused: the old rows and the release that still runs have no value for it. Ask two questions.

| Old rows | Rows that the running release still writes | Way |
|---|---|---|
| One value is true for all | The same value is true | One statement: `ADD COLUMN channel text NOT NULL DEFAULT 'web'`. Fast on any size |
| Each has its own | A default is true, such as `now()` | One release, four migrations: add the column and `SET DEFAULT`; fill; rule `NOT VALID`; `VALIDATE` |
| Each has its own | Only the new code knows it | **Two releases**, below |

Do not take a default to please the guard. `now()` as the "last change" of old rows is a false statement in every one of them, and nobody can tell them apart later. No true value at all: the column stays optional, or `unknown` is a value that the owner agreed to.

## Release 1: add it, write it, demand nothing

```ts
class AddLabelKey1798500000000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query('ALTER TABLE pings ADD COLUMN label_key text COLLATE "C"');
    await runner.query('CREATE INDEX ix_pings__label_key ON pings (tenant_id, label_key)');
  }

  async down(runner: QueryRunner): Promise<void> {
    await runner.query('ALTER TABLE pings DROP COLUMN label_key');
  }
}
```

(On a large table the index is a migration of its own with `CONCURRENTLY`.) In the entity the field is `string | null` with `nullable: true`. **Every** place that writes the row writes the column: service, job, sample rows. Every place that reads it copes with null.

Then let the release that still runs meet the new schema, before you replace it. Copy `schema-first.sh` of this skill to `scripts/app/`, put in the requests that write to your table, and:

```bash
bash scripts/app/schema-first.sh && docker compose up --build --wait
```

The script runs the guard, then builds and runs only `migrate`, while the API and the worker stay the old ones. Then it asks the old release to write a row (201) and waits until its worker has finished it. It stops at the first thing that fails, and then the new release does not start. After a recovery (`ak-recovery`), export the `POSTGRES_DB` and `QUEUE_PREFIX` of the running stack in this shell first: the script refuses without them, and `docker compose up` alone would go back to the old database.

## Between the releases: fill the old rows

Only when no process of the older release runs any more; it would go on adding empty rows.

- **Small table, and the guard knows the function:** the first migration of release 2, before the one with the rule: `UPDATE pings SET label_key = lower(label) WHERE label_key IS NULL`. Not in release 1: the old release still adds empty rows after it.
- **Large table, or a function that the guard refuses** (`normalize`): `fill.sql` of this skill. One `UPDATE` of a whole large table holds all its rows until it ends, and the API gives up after 5 seconds. Copy it to `infra/scripts/` under a name of your own (`fill-label-key.sql` below), put in your table and your value, then:

```bash
docker compose exec -T postgres sh -c 'psql -X -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < infra/scripts/fill-label-key.sql
```

It goes through the table once by its key, so it also ends when a value cannot be worked out. It fails with the number of rows that are still empty, and says how many of them have an empty source: for those the owner decides what is true. Not with `psql -1` or inside `BEGIN`: then `COMMIT` is refused. The value has to be the one that the code writes: a test compares `labelKey(text)` with the SQL for words in both languages.

## Release 2: demand it

Two migrations; the entity becomes `string` without `nullable`:

```ts
class RequireLabelKey1798600000000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query('ALTER TABLE pings ADD CONSTRAINT ck_pings__label_key CHECK (label_key IS NOT NULL) NOT VALID');
  }

  async down(runner: QueryRunner): Promise<void> {
    await runner.query('ALTER TABLE pings DROP CONSTRAINT ck_pings__label_key');
  }
}

class CheckLabelKey1798600000001 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query('ALTER TABLE pings VALIDATE CONSTRAINT ck_pings__label_key');
  }

  // Undone together with the rule.
  async down(): Promise<void> {}
}
```

- **`NOT VALID` is not harmless.** It skips only the look at old rows. Every insert and every change is checked at once, also a change of another column in an old row that is still empty. The guard cannot see that the running release does not write the column; it passes this rule in release 1 too, and then each request of the old release fails.
- Run `schema-first.sh` again, now with release 1 as the old one. An empty row that was left stops `VALIDATE`, and by then the rule stands: release 1 can add rows, but it cannot change an empty one any more. So fill at once, then `migrate` again.
- The validated check is enough. `SET NOT NULL` afterwards is a `removal` for the guard and needs its record, which the owner decides; it then reads no rows again.

**The way back:** from release 2 to 1 always. To the release before 1 no more: its `migrate` stops at its own sample rows, which break the rule, and its API cannot write. Say so in the release plan.

## What else breaks on the way

- Tests that write the table with SQL of their own: `git grep -n "INTO pings"`. They get the column; a rule is never loosened for them. A test that names a column in code no longer compiles once the column is gone from the entity.
- `ping.migration.test.ts` counts the steps back: one more `undoLastMigration()` for each new migration.

## Other changes

| Change | Steps |
|---|---|
| Rename, or another type | Five steps, below |
| One more allowed value of a `CHECK` | First a release in which every reader knows the value: the page checks answers with the enum of the contract, and one unknown value makes the whole list fail. Then one migration that adds the wider rule under a new name `NOT VALID` and drops the old one (with a record, which the owner decides), the next one validates. Only then code writes the value |
| Unique rule | Find the duplicates first and let the owner decide which stays. Then the two migrations in `tooling/patterns/README.md` |
| Foreign key | `UNIQUE (tenant_id, id)` on the other table, an index on the own columns, the key `NOT VALID`, then `VALIDATE` |
| Take a column away | The last three steps below |

### Rename a column, or take one away

An old column that is `NOT NULL` without a default **stops every insert** of a release that no longer writes it. Tried with `label` to `title`: without `DROP NOT NULL` in step 4, `migrate` stopped at its sample rows, and the API answered each new ping with 500.

1. A release adds the new column and writes both. Then fill, as above.
2. A release reads only the new one, demands it, and still writes both.
3. Nothing reads the old one any more: `git grep` in code, reports and exports.
4. A release that no longer writes the old one, and takes it out of the entity. Its migration is `ALTER TABLE pings ALTER COLUMN label DROP NOT NULL`; it runs before the code of this release, and the guard passes it. A rule of its own on the old column that refuses NULL goes the same way, with a record, which the owner decides. **From here new rows have no old value:** back to the release of step 2 works, to one that still reads the old column no more.
5. Much later the removal, with a record. The data is gone: the owner says yes first.

## When the table owner is not a superuser

Usual with a hosted database, and **invisible on your machine and in the tests**, where the table owner is one. The row rules bind this role too, so in `migrate` these stop with `query would be affected by row-level security policy`: a fill (`UPDATE`), and `VALIDATE` of a foreign key. Adding columns, `VALIDATE` of a `CHECK` and building indexes work. Nothing here is done on a hosted database before the owner has said yes.

**A fill never needs the rules lifted.** Leave it out of the migrations and run `fill.sql` once for each tenant, with `-v tenant=<uuid>`: the rows of that tenant are open to it. It fails for a tenant without rows, and its last line names the tenant and the number of its rows. The list of tenants comes from the project. If one was forgotten, `VALIDATE` of the `CHECK` in release 2 finds its empty rows, because it reads the whole table.

**A foreign key** has to be checked by hand, in one transaction, for both tables. The migration that adds the key `NOT VALID` has run; the next one, with `VALIDATE`, has stopped `migrate`:

```sql
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE lines NO FORCE ROW LEVEL SECURITY;
ALTER TABLE orders NO FORCE ROW LEVEL SECURITY;
ALTER TABLE lines VALIDATE CONSTRAINT fk_lines__order;
ALTER TABLE orders FORCE ROW LEVEL SECURITY;
ALTER TABLE lines FORCE ROW LEVEL SECURITY;
COMMIT;
SELECT relname, relrowsecurity AND relforcerowsecurity AS closed FROM pg_class
WHERE relnamespace = 'public'::regnamespace AND relkind IN ('r', 'p') AND relname <> 'migrations' ORDER BY relname;
```

- One transaction, never single statements: when the check fails or the connection breaks, PostgreSQL takes everything back, and no other connection ever sees the table without its rules. Run the last `SELECT` before and after, also after a failure: each table with a `tenant_id` says `t`.
- Both tables are locked until the end, and the API gives up after 5 seconds. Large tables: at a quiet moment, with the time measured on a second database.
- Then `migrate` again. It finds the key valid already and goes on.
- **Never answer the message with `row_security = on` for all tenants.** The fill then changes 0 rows, the count of empty rows says 0 too, and `VALIDATE` marks a foreign key as valid although rows point at nothing. Both were seen.

## Sources

Read on 2026-12-28: <https://www.postgresql.org/docs/18/sql-altertable.html> (defaults without a rewrite, `NOT VALID`, locks), <https://www.postgresql.org/docs/18/ddl-rowsecurity.html> (`row_security`, owner), TypeORM 1.1.4, <https://github.com/typeorm/typeorm/tree/1.1.4/apps/website/docs/migrations>. The part about a table owner without superuser was tried on a second database of the local stack, with a role of its own, not with a hosted service.
