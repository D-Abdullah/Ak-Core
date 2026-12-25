# Patterns

**Purpose:** the checks of a large and sensitive system that run outside the application. Plain Node, no package to install. The rules are in `docs/standards/12-system-patterns.md`. In a project this folder is `tooling/patterns/`.

| File | What it does |
|---|---|
| `migration-guard.mjs` | Refuses a migration that loses data or breaks the release that still runs, and anything it cannot read. Part of `pnpm verify` |
| `race.mjs` | Many buyers ask a running system for the last item at once, round after round |
| `load.k6.js` | Load test of the holds for k6 |
| `load.mjs` | The same load with Node alone, where k6 is not installed |
| `load-limits.json` | The limits that both load tests read |

`race` and both load tests add items and holds: run them against a local or test system only.

```bash
node tooling/patterns/migration-guard.mjs
node tooling/patterns/race.mjs --url http://127.0.0.1:47810 --buyers 50 --rounds 10
node tooling/patterns/load.mjs --url http://127.0.0.1:47810
k6 run --no-usage-report -e BASE_URL=http://127.0.0.1:47810 tooling/patterns/load.k6.js
```

**When the guard refuses:** write the change in steps (add, fill, switch, clean up much later). The clean-up step itself needs a record in `libs/migration-cleanups.json`:

```json
[{ "migration": "DropOldNote1830000000000", "statement": "ALTER TABLE orders DROP COLUMN note",
   "date": "2027-03-01", "reason": "replaced by the column remark", "unusedSince": "1.4.0" }]
```

`statement` is the line that the guard printed. A record lifts a removal, a rename, a type change or an overwrite; it cannot lift what the guard cannot read.

**What the guard allows:** `CREATE TABLE`, indexes that are not unique, `ADD COLUMN` without a rule, `DROP NOT NULL`, `SET DEFAULT`, `NOT VALID` then `VALIDATE CONSTRAINT`, `CREATE UNIQUE INDEX CONCURRENTLY` then `USING INDEX`, backfills `WHERE column IS NULL`, `INSERT`, and functions and triggers on tables of the same migration. The SQL is written out in `up`, as `runner.query` calls or through a helper of the same file.

Everything else is refused, row-level security and grants too: allowing a new form is a reviewed change of the guard.

**What it cannot see:** SQL that runs outside a migration, a statement that is safe in form and slow on a large table (a plain `CREATE INDEX` locks writes), and whether the earlier release still needs what a record removes.

**Run the tests** from the root of a project: `node --test "tooling/patterns/*.test.mjs"`.
