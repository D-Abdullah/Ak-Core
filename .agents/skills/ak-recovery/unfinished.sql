-- Work of the sample application in a restored database, used by restore.sh. It only reads. A sent event is not sent
-- again by itself. A module with its own records adds its own question here. To run one sent event again, after the
-- owner's yes: UPDATE outbox_events SET published_at = NULL WHERE id = '<id>';  (the handler must bear a second run)
\echo '   sent, check still pending:'
SELECT e.id AS event, e.topic, p.id AS record, p.created_at
FROM outbox_events e JOIN pings p ON p.id::text = e.payload ->> 'pingId'
WHERE e.published_at IS NOT NULL AND p.status = 'pending' ORDER BY e.created_at;
\echo '   not yet sent: these run as soon as the worker starts'
SELECT id AS event, topic, created_at FROM outbox_events WHERE published_at IS NULL ORDER BY created_at;
\echo '   payments that have no final answer'
SELECT id, state FROM stock_payments WHERE state IN ('started', 'unknown', 'pending', 'refund_due') ORDER BY id;
