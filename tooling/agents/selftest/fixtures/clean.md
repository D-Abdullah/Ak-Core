# Glossary entry: idempotency key

An idempotency key is a client-supplied unique string sent with a request that has side effects. Keys are scoped to
one authenticated client and one endpoint. The server stores the key together with a hash of the request body and the
first response for 24 hours. When a request arrives with a stored key and the same body hash, the server returns the
stored response instead of performing the operation again. When the body hash differs, the server rejects the request
with HTTP 422 and performs nothing. After 24 hours the key expires and may be reused.
