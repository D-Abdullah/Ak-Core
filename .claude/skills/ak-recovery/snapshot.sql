-- Used by backup.sh, inside the database container: the dump and the counts see the same moment, so both can be
-- compared while the application keeps writing.
SET row_security = off;
BEGIN ISOLATION LEVEL REPEATABLE READ, READ ONLY;
SELECT pg_export_snapshot() AS snapshot \gset
\setenv SNAPSHOT :snapshot
\! pg_dump --snapshot="$SNAPSHOT" --lock-wait-timeout=10s -Fc -U "$POSTGRES_USER" -d "$PGDATABASE" -f "$DUMP"
\if :SHELL_ERROR
  SELECT 'pg_dump failed'::int;
\endif
\i :counts
COMMIT;
