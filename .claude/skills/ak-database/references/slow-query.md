# A slow query: plan first, as the application, then the index

**The one thing to know here:** the plan that you get with `psql` is not the plan that the API gets. The table owner of the local stack is a superuser, and no row rule holds for it. Behind the wall PostgreSQL may use an index for a condition only when the operator is marked `LEAKPROOF`; otherwise it reads every row of the tenant, or the whole table, and compares afterwards. An index can look perfect in your test and never be used.

Measured on 400,000 rows, half of them of one tenant (PostgreSQL 18.7, 2026-12-28):

| Condition, each with a fitting index | As superuser | As the application |
|---|---|---|
| `=`, `<`, `BETWEEN` on uuid, text, integer, bigint, boolean, date, timestamptz | index | index |
| `ORDER BY created_at DESC, id DESC LIMIT 10`; partial index `WHERE state = 'open'` | index | index |
| `name_key ^@ 'abc'` (starts with), column `COLLATE "C"` | index, 0.03 ms | index, 0.05 ms |
| `LIKE 'abc%'` | index, 0.02 ms | **whole table**, 37 ms |
| `lower(email) = …`, any function around the column | index, 0.04 ms | **whole table**, 32 ms |
| `ILIKE '%abc%'` with a trigram index, `jsonb @>`; full text and array operators are not leakproof either | index (the first two) | **whole table** (the first two) |
| `=` on `numeric` and on an enum type | index | **all rows of the tenant, or the table** |

## What to do instead

| You want | Write |
|---|---|
| Compare without case | A column with the finished form (`email_key`), written by the code, and `=` on it. In a new table also `GENERATED ALWAYS AS (lower(email)) STORED`; without the word `STORED` it cannot have an index |
| First letters | The same with `COLLATE "C"`, and `Between(key, key + '\u{10FFFF}')` through `tenantRows`; `Like` cannot use the index |
| Letters in the middle, full text | Fine without an index while a tenant has some ten thousand rows: the index on `tenant_id` narrows it (20,000 rows of one tenant among 400,000: 10 ms). More: a decision with the owner, for example a table with one row for each word |
| A key inside `jsonb` | Its own column |
| A closed list of states | `text` with a `CHECK`, no enum type |

A unique index on `lower(email)` still keeps duplicates out; only reading does not use it. Do not mark a function `LEAKPROOF`, take the row rules away or give the application `BYPASSRLS` to make a query fast.

## 1. Which statement

PostgreSQL logs each statement above 500 ms, without its values: `docker compose logs postgres | grep duration`. The API stops one after 5 seconds. A list that is slow without a slow statement has another cause: many small queries, for example one for each row (`ak-debug`).

## 2. A second database with enough rows

Never fill or measure on real data. The structure alone, with the row rules and rights:

```bash
docker compose exec -T postgres sh -ec 'pg_dump -U "$POSTGRES_USER" --schema-only --file /tmp/app_plan.sql "$POSTGRES_DB"
createdb -U "$POSTGRES_USER" app_plan
psql -X -q -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d app_plan -f /tmp/app_plan.sql
rm /tmp/app_plan.sql' && echo "the structure is there"
```

The dump goes into a file first: in a pipe a dump that failed would leave an empty database and look like a success.

Then invented rows, in the shape of the real ones: as many as expected in three years, one large tenant beside many small ones, the rare state really rare. For the sample, in a file `.scratch/rows.sql`:

```sql
INSERT INTO pings (id, tenant_id, label, status, trace_id, created_at)
SELECT uuidv7(),
       CASE WHEN g % 2 = 0 THEN '01900000-0000-7000-8000-000000000001'::uuid
            ELSE ('01900000-0000-7000-8000-' || lpad((g % 200 + 100)::text, 12, '0'))::uuid END,
       'n' || g, CASE WHEN g % 500 = 0 THEN 'pending' ELSE 'done' END, md5(g::text), now() - g * interval '1 minute'
FROM generate_series(1, 300000) g;
VACUUM ANALYZE pings;
```

```bash
docker compose exec -T postgres sh -c 'psql -X -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d app_plan' < .scratch/rows.sql
```

Without `ANALYZE` the planner guesses, and the plan says nothing.

## 3. The plan, as the application

Put your query into a copy of `plan.sql` and run the copy. It changes to the user of the application, sets a tenant as `inTenant` does, and can only read:

```bash
cp .claude/skills/ak-database/plan.sql .scratch/plan.sql
docker compose exec -T postgres sh -c 'psql -X -U "$POSTGRES_USER" -d app_plan' < .scratch/plan.sql
```

`EXPLAIN ANALYZE` really runs a statement, and a rollback does not take back everything (the next number of an identity column is used up). So a statement that writes is refused there. For such a one write plain `EXPLAIN` without `ANALYZE`, also in the copy: it shows the plan and runs nothing.

Another tenant or user: `psql … -v tenant=<uuid> -v app_user=<name>`. Try the large tenant, a small one, and one without rows.

| In the plan | Means |
|---|---|
| `Index Cond` holds only `tenant_id`, your condition stands under `Filter`, `Rows Removed by Filter` is high | The table above, or a missing index |
| `Seq Scan` in a tenant with few rows of the table | The same |
| `One-Time Filter: … current_setting('app.tenant_id')` | The wall. It costs nothing |
| 0 rows everywhere | No tenant, or the wrong one |
| `rows=` far from the actual rows | Old statistics: `ANALYZE`, then look again |

## 4. The index, then the same plan again

`tenant_id` first, then the columns with `=`, then the one that is sorted or compared; `id` last when the list is read page by page. A rare state: a partial index. Each index costs every write: none without a query in the code that needs it. As a migration: `references/change-in-steps.md` and `tooling/patterns/README.md` (large table: `CONCURRENTLY`). Keep both plans, before and after, for the pull request.

`app_plan` holds invented rows only. Tell the owner that it is there; it is removed after their yes.

## Sources

Read on 2026-12-28: <https://www.postgresql.org/docs/18/rules-privileges.html> ("an index scan cannot be selected for queries on … tables with row-level security policies" when the function is not `LEAKPROOF`), <https://www.postgresql.org/docs/18/ddl-rowsecurity.html>. Which operators are leakproof: `pg_proc.proleakproof` of the running 18.7; ask again after a new major version.
