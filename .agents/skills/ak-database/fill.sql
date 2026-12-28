-- Fills a new column in the old rows, 5000 at a time, so that no request waits long. Copy it to infra/scripts/, put in
-- your table, column and value, and run it as references/change-in-steps.md of the skill ak-database says.
-- It goes once through the table by its key and always ends. It can be stopped and started again at any time, and it
-- never writes over a value that is there. It fails while a row is still empty, and when the tenant has no row at all.
\set ON_ERROR_STOP on
\if :{?tenant}
  -- For a role that the row rules bind: the rows of this one tenant. Run it once for each tenant.
  -- An empty or broken ID stops here.
  SELECT :'tenant'::uuid AS tenant;
  SET app.tenant_id = :'tenant';
  SET row_security = on;
\else
  -- All tenants. A role that the row rules bind gets an error here, instead of "0 rows, all done".
  SET app.tenant_id = '';
  SET row_security = off;
\endif

DO $$
DECLARE
  -- Also asked for by name: a superuser sees every tenant, whatever is set.
  only_tenant uuid := nullif(current_setting('app.tenant_id'), '')::uuid;
  done uuid := '00000000-0000-0000-0000-000000000000';
  step uuid[];
BEGIN
  LOOP
    SELECT array_agg(id ORDER BY id) INTO step
    FROM (SELECT id FROM pings WHERE label_key IS NULL AND (only_tenant IS NULL OR tenant_id = only_tenant) AND id > done ORDER BY id LIMIT 5000) AS empty;
    EXIT WHEN step IS NULL;
    UPDATE pings SET label_key = normalize(lower(label), NFC) WHERE id = ANY (step) AND label_key IS NULL;
    COMMIT;
    done := step[cardinality(step)];
    RAISE NOTICE '% rows looked at', cardinality(step);
  END LOOP;
END $$;

DO $$
DECLARE
  only_tenant uuid := nullif(current_setting('app.tenant_id'), '')::uuid;
  all_rows bigint;
  still_empty bigint;
  without_source bigint;
BEGIN
  SELECT count(*), count(*) FILTER (WHERE label_key IS NULL), count(*) FILTER (WHERE label_key IS NULL AND label IS NULL)
  INTO all_rows, still_empty, without_source FROM pings WHERE only_tenant IS NULL OR tenant_id = only_tenant;
  IF only_tenant IS NOT NULL AND all_rows = 0 THEN
    RAISE EXCEPTION 'the tenant % has no row in this table: is the ID right?', only_tenant;
  END IF;
  IF still_empty > 0 THEN
    RAISE EXCEPTION '% rows are still empty, % of them because the old column is empty too', still_empty, without_source;
  END IF;
  RAISE NOTICE '%: % rows, none of them empty', coalesce('tenant ' || only_tenant, 'all tenants'), all_rows;
END $$;
