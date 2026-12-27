-- Work of the sample application that is stuck or was done twice. It only reads. An empty answer is good.
--   docker compose exec -T postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < tooling/debug-kit/stuck-work.sql
-- A module with orders or payments adds its own questions here: a record without its event, two records with
-- one idempotency key, a payment of the provider without a record.
BEGIN TRANSACTION READ ONLY;

\echo 'Events written more than a minute ago and not published (worker or queue away):'
SELECT id, topic, trace_id, created_at FROM outbox_events
WHERE published_at IS NULL AND created_at < now() - interval '1 minute' ORDER BY created_at LIMIT 50;

\echo 'Checks that wait longer than ten minutes (job lost or never finished):'
SELECT id, trace_id, created_at FROM pings
WHERE status = 'pending' AND created_at < now() - interval '10 minutes' ORDER BY created_at LIMIT 50;

\echo 'The same event written twice:'
SELECT topic, payload, count(*) AS times, min(trace_id) AS first_trace FROM outbox_events
GROUP BY topic, payload HAVING count(*) > 1 LIMIT 50;

COMMIT;
