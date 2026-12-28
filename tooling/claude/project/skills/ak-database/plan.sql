-- Shows the plan of one query as the application gets it, behind the row rules, and changes nothing.
-- How to run it: references/slow-query.md of the skill ak-database. Work on a copy of this file and put your query
-- in the place of the sample. EXPLAIN ANALYZE really runs the statement, so the transaction is read only: a statement
-- that writes is refused. For such a one write EXPLAIN alone, without the brackets; it then plans and runs nothing.
\set ON_ERROR_STOP on
\if :{?tenant}
\else
  \set tenant 01900000-0000-7000-8000-000000000001
\endif
\if :{?app_user}
\else
  \set app_user app_runtime
\endif

BEGIN TRANSACTION READ ONLY;
SET LOCAL ROLE :"app_user";
-- The time limit of the API and the worker.
SET LOCAL statement_timeout = '5s';
SELECT set_config('app.tenant_id', :'tenant', true) AS tenant;

EXPLAIN (ANALYZE, BUFFERS, SETTINGS)
SELECT id, label FROM pings
WHERE tenant_id = :'tenant' AND label LIKE 'n12%'
ORDER BY created_at DESC, id DESC LIMIT 10;

ROLLBACK;
