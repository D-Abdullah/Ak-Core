-- Work of the sample application in a restored database, used by restore.sh. It only reads. A sent event is not sent
-- again by itself. A module with its own records adds its own question here. To run one sent event again, after the
-- owner's yes: UPDATE outbox_events SET published_at = NULL WHERE id = '<id>';  (the handler must bear a second run)
-- A project that has removed a sample has no table of it: the question is then left out, and the output says so.
-- A table that the backup holds and migrate removes is another matter: restore.sh stops before this list.
SELECT to_regclass('pings') IS NOT NULL AS has_checks, to_regclass('stock_payments') IS NOT NULL AS has_payments \gset
\if :has_checks
  \echo '   sent, check still pending:'
  SELECT e.id AS event, e.topic, p.id AS record, p.created_at
  FROM outbox_events e JOIN pings p ON p.id::text = e.payload ->> 'pingId'
  WHERE e.published_at IS NOT NULL AND p.status = 'pending' ORDER BY e.created_at;
\else
  \echo '   left out, there is no table pings: pending checks of the sample'
\endif
\echo '   not yet sent: these run as soon as the worker starts'
SELECT id AS event, topic, created_at FROM outbox_events WHERE published_at IS NULL ORDER BY created_at;
\if :has_payments
  \echo '   payments that have no final answer'
  SELECT id, state FROM stock_payments WHERE state IN ('started', 'unknown', 'pending', 'refund_due') ORDER BY id;
\else
  \echo '   left out, there is no table stock_payments: payments of the sample'
\endif
