# Patterns

**Purpose:** the checks of a large and sensitive system that run outside the application. Plain Node; the migration guard also needs the installed TypeScript, so it runs in the `tools` image. The rules are in `docs/standards/12-system-patterns.md`. In a project this folder is `tooling/patterns/`.

| File | What it does |
|---|---|
| `migration-guard.mjs` | Refuses a migration that loses data or breaks the release that still runs, and anything it cannot read. Part of `pnpm verify` |
| `race.mjs` | Many buyers ask a running system for the last item at once, round after round |
| `load.k6.js` | Load test of the holds for k6 |
| `load.mjs` | The same load with Node alone, where k6 is not installed |
| `load-limits.json` | The limits that both load tests read |

`race` and both load tests add items and holds: run them against a local or test system only.

```bash
docker compose run --rm --build tools node tooling/patterns/migration-guard.mjs
node tooling/patterns/race.mjs --url http://127.0.0.1:47810 --buyers 50 --rounds 10
node tooling/patterns/load.mjs --url http://127.0.0.1:47810
k6 run --no-usage-report -e BASE_URL=http://127.0.0.1:47810 tooling/patterns/load.k6.js
```

**When the guard refuses:** write the change in steps (add, fill, switch, clean up much later). The clean-up step itself needs a record in `libs/migration-cleanups.json`:

```json
[{ "migration": "DropOldNote1830000000000", "statement": "ALTER TABLE orders DROP COLUMN note",
   "date": "2027-03-01", "reason": "replaced by the column remark", "unusedSince": "1.4.0" }]
```

`statement` is the line that the guard printed. A record lifts a removal, a rename, a type change, an overwrite, a new required rule (`SET NOT NULL`), and a default that is dropped or can be NULL; it cannot lift what the guard cannot read.

**What the guard allows:** `CREATE TABLE`, indexes that are not unique, `ADD COLUMN` without a rule, `DROP NOT NULL`, `SET DEFAULT`, `NOT VALID` then `VALIDATE CONSTRAINT`, `CREATE UNIQUE INDEX CONCURRENTLY` then `USING INDEX`, backfills `WHERE column IS NULL`, `INSERT`, types, sequences, extensions, views, comments, and functions and triggers on tables of the same migration. A unique, check or foreign key rule may stand on a table that the same migration creates. The SQL is written out in `up`, as `runner.query` calls or through a helper of the same file. A file with a migration only declares: a test or a script keeps its migrations in a file beside it.

Everything else is refused, row-level security and grants too: allowing a new form is a reviewed change of the guard. Row rules and rights are declared in the module (`rowRules` and `rights` of its `DatabaseParts`); `migrate` sets them up after the migrations.

**An index on a table that has rows:** a plain `CREATE INDEX` passes, but it stops all writes to the table until it is built. On a large table use `CREATE INDEX CONCURRENTLY`. PostgreSQL refuses that inside a transaction, so the migration says so and holds this one statement, with a name for the index:

```ts
class IndexOrderCode1830000000000 implements MigrationInterface {
  transaction = false as const;
  async up(runner: QueryRunner) {
    await runner.query('CREATE UNIQUE INDEX CONCURRENTLY orders_code ON orders (code)');
  }
  async down(runner: QueryRunner) {
    await runner.query('DROP INDEX orders_code');
  }
}
```

A unique rule follows in the next migration: `ALTER TABLE orders ADD CONSTRAINT orders_code UNIQUE USING INDEX orders_code`. Migrations run over `createMigrationSource`, which has no time limit for a statement; the connection of the programs stops one after 5 seconds.

**When such a build fails** (a duplicate value, a lost connection, a wait of more than 5 seconds for a lock), nothing is rolled back. An invalid index stays: queries do not use it, but every write pays for it. The migration is not recorded, and running it again fails with "already exists". Look for it with `SELECT indexrelid::regclass FROM pg_index WHERE NOT indisvalid`, remove the cause, run `DROP INDEX CONCURRENTLY orders_code` by hand, and run the migrations again.

**What it cannot see:** a setting under a worked-out key in an object that comes from another file or out of a function call other than `Object.assign` and `Object.freeze`, or in through a parameter of a function, SQL that runs outside a migration, a statement that is safe in form and slow on a large table, an index expression that fails for new values, code in a package or outside `libs/` and `apps/`, and whether the earlier release still needs what a record removes. It is made for mistakes; it does not replace the review against someone who hides a change on purpose.

**Run the tests** from the root of a project: `node --test "tooling/patterns/*.test.mjs"`.
