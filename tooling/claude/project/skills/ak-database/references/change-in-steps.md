# A change in steps: a required column on a table with rows

The rules of the guard are in `tooling/patterns/README.md`. This page has the way, once, with every command tried on the starting application with 12,000 old rows of two tenants (2026-12-28). The example: every ping gets a `label_key`, by which the search finds the first letters.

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

Then let the release that still runs meet the new schema, before you replace it:

```bash
docker compose run --rm --build tools node tooling/patterns/migration-guard.mjs
docker compose run --rm --build --no-deps migrate
curl -sS -X POST http://127.0.0.1:47810/api/v1/pings -H 'content-type: application/json' -d '{"label":"old release, new schema"}'
docker compose up --build --wait
```

The second line builds and runs only `migrate`; the API and the worker stay the old ones. So the third line is the real test: it must answer 201 and the ping must turn `done`. Use the calls that write to your table. The last line starts the new release.

## Between the releases: fill the old rows

Only when no process of the older release runs any more; it would go on adding empty rows.

- **Small table, and the guard knows the function:** a migration with `UPDATE pings SET label_key = lower(label) WHERE label_key IS NULL`.
- **Large table, or a function that the guard refuses** (`normalize`): a script that a person runs, kept in `infra/scripts/`. One `UPDATE` of a whole large table holds all its rows until it ends, and the API gives up after 5 seconds.

```sql
-- Fills label_key in the rows from before the column, in steps, and can be started again at any time.
-- An owner whom the row rules bind gets an error now, instead of "0 rows, all done".
SET row_security = off;
DO $$
DECLARE
  filled bigint;
BEGIN
  LOOP
    UPDATE pings SET label_key = normalize(lower(label), NFC)
    WHERE id IN (SELECT id FROM pings WHERE label_key IS NULL LIMIT 5000 FOR UPDATE SKIP LOCKED);
    GET DIAGNOSTICS filled = ROW_COUNT;
    COMMIT;
    RAISE NOTICE '% rows filled', filled;
    EXIT WHEN filled = 0;
  END LOOP;
END $$;
SELECT count(*) AS still_empty FROM pings WHERE label_key IS NULL;
```

```bash
docker compose exec -T postgres sh -c 'psql -X -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < infra/scripts/fill-label-key.sql
```

`still_empty` is 0, or you run it again. Not with `psql -1` or inside `BEGIN`: then `COMMIT` is refused. The value has to be the one that the code writes: a test compares `labelKey(text)` with the SQL for words in both languages.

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
- Run the four commands of release 1 again. An empty row that was left stops `VALIDATE`; run alone, `migrate` then fails while the old release goes on working. With `up` first, the API would already be down.
- The validated check is enough. `SET NOT NULL` afterwards is a `removal` for the guard and needs its record; it then reads no rows again.

**The way back:** from release 2 to 1 always. To the release before 1 no more: its `migrate` stops at its own sample rows, which break the rule, and its API cannot write. Say so in the release plan.

## What else breaks on the way

- Tests that write the table with SQL of their own: `git grep -n "INTO pings"`. They get the column; a rule is never loosened for them.
- `ping.migration.test.ts` counts the steps back: one more `undoLastMigration()` for each new migration.

## Other changes

| Change | Steps |
|---|---|
| Rename, or another type | New column; code writes both; fill; code reads the new one; a release later nobody writes the old one; clean up with a record |
| One more allowed value of a `CHECK` | First a release in which every reader knows the value: the page checks answers with the enum of the contract, and one unknown value makes the whole list fail. Then one migration that adds the wider rule under a new name `NOT VALID` and drops the old one (with a record), the next one validates. Only then code writes the value |
| Unique rule | Find the duplicates first and let the owner decide which stays. Then the two migrations in `tooling/patterns/README.md` |
| Foreign key | `UNIQUE (tenant_id, id)` on the other table, an index on the own columns, the key `NOT VALID`, then `VALIDATE` |
| Take a column away | One release that neither reads nor writes it (take it out of the entity, or TypeORM still selects it), then the removal with a record. The data is gone: the owner says yes first |

## When the owner of the tables is not a superuser

Usual with a hosted database, and **invisible on your machine and in the tests**, where the owner is one. The row rules bind that owner too, so in `migrate` these stop with `query would be affected by row-level security policy`: a fill (`UPDATE`), and `VALIDATE` of a foreign key. Adding columns, `VALIDATE` of a `CHECK` and building indexes work.

- By hand, as the owner, for each table that the change touches, the other table of a foreign key too: `ALTER TABLE pings NO FORCE ROW LEVEL SECURITY`. Then `migrate`, which forces the rules again at its end. In between only the owner sees all rows; the API and the worker stay bound. A script like the one above needs the same, and one more `migrate` after it.
- **Never answer the message with `row_security = on`.** The fill then changes 0 rows, the count of empty rows says 0 too, and `VALIDATE` marks a foreign key as valid although rows point at nothing. Both were seen.

## Sources

Read on 2026-12-28: <https://www.postgresql.org/docs/18/sql-altertable.html> (defaults without a rewrite, `NOT VALID`, locks), <https://www.postgresql.org/docs/18/ddl-rowsecurity.html> (`row_security`, owner), TypeORM 1.1.4, `apps/website/docs/migrations/`. The part about an owner without superuser was tried with `psql` on a second database with the same row rule, not with a hosted service.
