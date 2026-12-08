# Glossary entry: idempotency key

An idempotency key is a client-supplied unique string sent with a request that has side effects. The server stores the
key together with the first response for a fixed retention period (24 hours in this example). When a request arrives with
a key that is already stored, the server returns the stored response instead of performing the operation again.
