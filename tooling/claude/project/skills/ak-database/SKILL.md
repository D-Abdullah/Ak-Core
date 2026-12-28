---
name: ak-database
description: How data is stored, changed and deleted in this project - tables, keys, money, Arabic text, migrations in steps, slow queries, imports and deletion, with PostgreSQL and TypeORM. Use for "design the tables", "data model", "add a column", "make this field required", "the migration guard refuses", "rename a column", "this query is slow", "which index", "import the old data", "delete the customer's data", "how long do we keep it", "check the database". The same requests in Arabic count. Not for who may see or do something (ak-access-tenancy), not for writing the module around a table (ak-backend), not for backup and restore (ak-recovery), and not for a running system that is down (ak-operations).
---
# ak-database: how it is stored, changed and deleted

PostgreSQL 18.7 and TypeORM 1.1.4, as pinned. **Always stop for the owner:** a deletion of real data, a record in `libs/migration-cleanups.json`, anything on a database that is not local.

| You are asked for | Go to |
|---|---|
| New tables, or a model for a new part | `ak-data-model`, then the two parts after it |
| A changed column, a rule, a refusal of the guard | `typeorm-migration-safety` and [references/change-in-steps.md](references/change-in-steps.md) |
| Something slow, an index | [references/slow-query.md](references/slow-query.md) |
| "Is our database in order?" | `data-integrity-review` |
| Old data from another system | `data-migration-planning` |
| Delete, keep, "forget this customer" | [references/deletion.md](references/deletion.md) |

Read first: `libs/kernel/backend/platform/README.md` (tenants, rights), `docs/07-data/README.md` (money, time, where a change goes), and the good examples `libs/domain/ping/src/ping.entity.ts` and `stock/stock.entity.ts` beside it. This file does not repeat them.

## ak-data-model

Write it into `docs/07-data/DATA-MODEL.md` before the first table: entities with their one owner module, the rules that must always hold, rows in three years, how long each is kept. For each entity ask, and write the answer down:

1. Can one become many (address, phone, price)? Then a table of its own now.
2. Does an old value matter (price, rule, state)? A row for each period; a payment keeps its own amount.
3. Which rule must hold also when the code is wrong? It goes into the database: `CHECK`, unique, foreign key. The count of the stock sample shows one.
4. Which lists and searches exist? Each gets its query and its index. No query, no index.

Another module's table is named by its ID, without a foreign key, and read through that module. The owner approves the model; then come the tables.

## postgresql-schema-design

- **`tenant_id uuid NOT NULL` in every table**, child tables too. Unique: `(tenant_id, …)`. A foreign key inside the module: `(tenant_id, item_id) REFERENCES items (tenant_id, id)`, for which `items` needs `UNIQUE (tenant_id, id)`. PostgreSQL makes no index for it: add one.
- **Key:** a UUID that the code makes (`randomUUIDv7()`), so that the event can name the row. An identity column works, but `tenantRows.insert` does not give its number back. Never `serial`: the guard passes it, and the first insert fails with `permission denied for sequence`.
- **State:** `text` with a named `CHECK`, never an enum type: no value can be taken out, and the row rules keep its index from being used. Give every rule a name (`ck_orders__state`); you need it to change it.
- **Money:** `bigint` in the smallest unit with `char(3)` for the currency. **Time:** `timestamptz`; a day without a time is `date`.
- **Arabic and English order.** The image sorts by character codes: capital letters before small ones, and a name with a plain alef far from the same name with a hamza on it. A column that people see sorted: `name text COLLATE "ar-x-icu" NOT NULL` (Arabic first, then Latin) or `"und-x-icu"` (Latin first), in `CREATE TABLE` or `ADD COLUMN`; the index then has the same order. `CREATE COLLATION` is refused by the guard.
- **The same word in two forms.** An alef with madda can be stored as one character or as two, and unique takes both. Store `text.normalize('NFC')`. For searching, a second column with the simplified form.
- **Unique and empty:** two rows with NULL are both accepted. If one is the limit: `UNIQUE NULLS NOT DISTINCT (…)`.
- **No two bookings at once:** `UNIQUE (tenant_id, room_id, during WITHOUT OVERLAPS)` with `during tstzrange NOT NULL`, in a new table; needs `CREATE EXTENSION IF NOT EXISTS btree_gist` in a migration before. A check in the code alone loses the race.

## typeorm-entity-mapping

- An entity describes, it changes nothing. **Never take over what TypeORM would generate:** on the starting application its comparison wants to drop every foreign key, `CHECK` and index that is written in SQL. Migrations are written by hand; `synchronize` stays false.
- Name the type and the column (`@Column('timestamptz', { name: 'created_at' })`). Nothing compares the entity with the table: `nullable` and `| null` are yours to keep true.
- What comes back: `bigint` and `numeric` as text (for money the transformer `minorUnits` in `stock.entity.ts`), `date` as text, `timestamptz` as a `Date` **without its microseconds**. A row written by `DEFAULT now()` is therefore not found again by the time that you read. Let the code write the time, as `ping.service.ts` does, or page by time and `id` with a column `timestamptz(3)`.
- `tenantRows` reads one table and knows no relations. Read the second one with `In(ids)`, not one query for each row.
- After a refused insert the transaction is dead, also when you catch the error. Catch it outside, and ask `violatedConstraint(error)` which rule it was.

## typeorm-migration-safety

The guard and its page `tooling/patterns/README.md` own the rules. It reads the form; it cannot see these:

1. **A rule with `NOT VALID` binds new and changed rows at once.** Put into the release that adds the column, it breaks the release that still runs. Rule one release later, after the fill; in the same release only when a true default already fills the rows that the old release writes.
2. **`DEFAULT uuidv7()` or `clock_timestamp()` in `ADD COLUMN` rewrites the whole table** and passes. A literal and `now()` do not.
3. **A plain `CREATE INDEX` passes and stops all writes** until it is built. Large table: `CONCURRENTLY`, alone in its migration.
4. **A table owner that is no superuser** (hosted database) is bound by the row rules: a fill and the check of a foreign key fail there, and only there. The way is in the reference, last part.
5. **A column that is no longer written, but still `NOT NULL`, stops every insert.** `DROP NOT NULL` runs before that release.

A refusal is read, never worked around: `[…] a new required column needs a default` means steps, not a default that is untrue. Only a removal can get a record, and the record is a decision of the owner. Row rules and `GRANT` go into `rowRules` and `rights`. Never edit a migration that has run; after one that you ran by hand, run `migrate` once more. A lock that is not free within 5 seconds ends the migration: run it again at a quieter moment, do not raise the limit.

## postgresql-index-and-query-tuning

**Look at the plan as the application, not as `app`.** Behind the row rules `LIKE`, `lower(…)`, trigram, `jsonb`, `numeric` and enum conditions do not use their index; the superuser sees a fast plan that the API never gets. Open [references/slow-query.md](references/slow-query.md): what works instead, a second database with enough rows, and `plan.sql`. No index without the plan before and after.

## data-integrity-review

```bash
docker compose exec -T postgres sh -c 'psql -X -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < .claude/skills/ak-database/audit.sql
```

It reads only the catalog. "Owner" is a person here; the role that owns the tables is the "table owner". `FAULT` is corrected; `LOOK` needs a reason that somebody can say (one stands in the starting application: payments of a hold). Then by hand: which rule of the data model stands only in the code? What do two requests at the same moment do: is the row read with `one(where, true)` in the transaction that changes it? Before a new rule: count the rows that break it for all tenants, after `SET row_security = off`: a role that the row rules bind then gets an error, and not a false 0.

## data-migration-planning

Moving data in from another system. This part is a plan, not a tried script: rehearse it before you trust it. On paper first: source, who stops writing there and when, order of tables, what counts as the same record, what happens to rows that do not fit, the way back.

1. Load into a schema of its own that the application cannot reach (`CREATE SCHEMA intake`, by hand in `psql`: the guard refuses it in a migration), all columns as `text`, with the ID of the old system. A row without that ID, or with one that comes twice, goes to the list of step 2: nothing could tell later what became of it.
2. List what does not fit, with the reason, and give it to the owner. Nothing is dropped or repaired in silence. Usual with Arabic data: Arabic digits are no number for PostgreSQL, invisible direction marks in phone numbers, one name in two spellings.
3. Move with `INSERT … SELECT`, tenant by tenant, in one transaction. Each moved row carries its `old_id` (only rows that people add later have none), with `UNIQUE (tenant_id, old_id)`, and `ON CONFLICT (tenant_id, old_id) DO NOTHING`, always with these columns: without them a clash with another unique rule, such as the e-mail address, is swallowed too. Now it stops the run, and the row goes to the list.
4. Account for **each** old ID, not for sums alone: new, there already and the same, there already and **changed**, or refused with its reason. Compare column by column with `IS NOT DISTINCT FROM`. A changed one is not written over: the owner decides. Every ID is in exactly one group; then compare sums by currency and ten records by eye.
5. Rehearse on a second database and write the time down. For the real run: backup tried (`ak-recovery`), yes of the owner. The `intake` schema holds personal data: its end is part of the plan.

## data-retention-and-deletion

Open [references/deletion.md](references/deletion.md) before the first line. In short: who asked, what must stay, how long, in backups too; count, show, wait for the yes. `deleted_at` is not a deletion, and a restore brings deleted people back. How long something must stay by law: **to be confirmed by a professional**.

## Check and hand over

```bash
bash scripts/app/schema-first.sh && docker compose run --rm --build tools pnpm exec vitest run migration tenant
```

First copy `schema-first.sh` of this skill to the path in this command and put in the requests that write to your table. It runs: guard, then the new schema under the release that still runs, then that release must write and finish a row. Only after it `docker compose up --build --wait`. The whole suite runs once for the pull request. This is high-risk work: two reviewers. Say in the hand over: each step and its release, how far the way back goes, both plans of a query, what waits for the owner.

An agent that reads a database gets a connection that only reads (a role with `SELECT` alone, statements in a read-only transaction), on local data without real people: what it reads goes to the model. No such tool is installed; adding one is a yes of the owner (`ak-agent-safety`).

**Work goes on in:** `ak-backend` (module, jobs), `ak-access-tenancy` (who may), `ak-tests`, `ak-recovery`, `ak-release`. Sources with dates: end of each reference; sorting: <https://www.postgresql.org/docs/18/collation.html>, read 2026-12-28.
