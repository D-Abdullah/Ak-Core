-- The exact number of rows of every table, for comparing a restored database with its source. It only reads.
-- With row_security off, a login that the row rules bind gets an error here and never a count of 0.
--   docker compose exec -T postgres sh -c 'psql -v ON_ERROR_STOP=1 -At -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < <this file>
SET row_security = off;
SELECT schemaname || '.' || tablename,
       (xpath('/row/n/text()', query_to_xml(format('SELECT count(*) AS n FROM %I.%I', schemaname, tablename), false, true, '')))[1]::text::bigint
FROM pg_tables
WHERE schemaname NOT IN ('pg_catalog', 'information_schema')
ORDER BY 1;
