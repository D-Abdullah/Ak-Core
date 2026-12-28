-- Shows the plan of one query as the application gets it, behind the row rules, and changes nothing.
-- How to run it: references/slow-query.md of the skill ak-database. Put your query in the place of the sample.
-- It ends with ROLLBACK, because EXPLAIN ANALYZE really runs the statement.
\set ON_ERROR_STOP on
\if :{?tenant}
\else
  \set tenant 01900000-0000-7000-8000-000000000001
\endif
\if :{?app_user}
\else
  \set app_user app_runtime
\endif

BEGIN;
SET LOCAL ROLE :"app_user";
-- The time limit of the API and the worker.
SET LOCAL statement_timeout = '5s';
SELECT set_config('app.tenant_id', :'tenant', true) AS tenant;

EXPLAIN (ANALYZE, BUFFERS, SETTINGS)
SELECT id, label FROM pings
WHERE tenant_id = :'tenant' AND label LIKE 'n12%'
ORDER BY created_at DESC, id DESC LIMIT 10;

ROLLBACK;
