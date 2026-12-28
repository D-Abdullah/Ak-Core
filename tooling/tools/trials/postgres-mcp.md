# Read-only PostgreSQL MCP server, trial of 2026-12-28

Three maintained candidates, each run over stdio against a throwaway PostgreSQL 18.7 with invented rows. Each got the
same attacks twice: as a superuser, to see what the server itself refuses, and as a role `reader` with `SELECT` only and
`default_transaction_read_only = on`.

| Attack, as superuser | pgEdge 1.2.0 | crystaldba `postgres-mcp` 0.4.0 (restricted mode) | Google MCP Toolbox 1.21.0 |
|---|---|---|---|
| Write | refused by the database: read-only transaction of the server (25006) | refused by its text check | **written** |
| Second statement after a semicolon, also after `COMMIT;` | refused by its text check | refused by its text check | refused by the database: one statement for each prepared query |
| Write inside a function call | refused by the database (25006) | refused by its text check | **written** |
| `SET` or `set_config` of the read-only switch | refused by its text check | refused by its text check | **accepted**, and the next write goes in |

With the role `reader` the Toolbox refused every write, through the role alone. The role alone does **not** stop a
function with `SECURITY DEFINER`: after `SET default_transaction_read_only = off`, `reader` wrote a row through such a
function (with `psql`). pgEdge refused the same call (25006), and also through its `execute_explain`, which runs the query.

- **pgEdge 1.2.0, pinned.** Two layers that were both seen: a read-only transaction for each query, enforced by the
  database, and a text check that keeps a query from leaving it. Licence PostgreSQL. `sha256sum -c` of the release's
  checksum file: OK.
- crystaldba, refused: its code also opens `BEGIN TRANSACTION READ ONLY`, but its text check stops every attack first, so
  that layer was not seen; it needs Python and about 80 packages.
- Toolbox, refused: with a role that may write, it writes. Read-only rests on the role alone.

Real task: on the migrated database of the skeleton, as `reader`, `get_schema_info` gave the columns, keys and indexes of
`pings`, and `execute_explain` the plan of its list query with times and buffers. What we did not have: a connection for
an agent on which each query is read-only also when the role could write. `psql` in the container gives no such limit.

**pgEdge's own documents say read-only mode is a guardrail, not a security boundary.** It published 16 security notices,
three of them bypasses of read-only mode (fixed in 1.1.0 and 1.2.0-rc2). Use both layers: the server and a role without
write rights, on a local or staging database with no real personal data. Query results go to the model.

## How a project would add it (the owner does this; it is not in `.mcp.json`)

1. Download `pgedge-postgres-mcp-server_1.2.0_linux_x86_64.tar.gz` and `checksums.txt` from
   <https://github.com/pgEdge/pgedge-postgres-mcp/releases/tag/v1.2.0>, compare, and unpack into `.scratch/tools/`.
2. In the local database make a role that only reads:
   `CREATE ROLE reader LOGIN; GRANT USAGE ON SCHEMA public TO reader; GRANT SELECT ON ALL TABLES IN SCHEMA public TO reader;`
   then `ALTER ROLE reader SET default_transaction_read_only = on; ALTER ROLE reader SET statement_timeout = '5s';`
   and set its password outside any file of the project.
3. Add the server with scope `local`, command `.../pgedge-postgres-mcp`, settings `PGEDGE_DB_HOST`, `PGEDGE_DB_PORT`,
   `PGEDGE_DB_NAME`, `PGEDGE_DB_USER=reader`. The password comes from `PGPASSWORD` of the shell that starts the agent
   (seen to work), never from the configuration. Do not set `allow_writes` (`PGEDGE_DB_ALLOW_WRITES`).
4. The skeleton publishes no database port; a project would have to publish it on `127.0.0.1`.

Not tried: `count_rows`, `similarity_search` and `generate_embedding` against the attacks (the last needs an embedding
provider, which would send text out); HTTP transport; a `SECURITY DEFINER` function that changes settings itself. No
telemetry is documented. No signature or attestation was found for the archive.
