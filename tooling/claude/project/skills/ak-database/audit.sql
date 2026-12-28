-- Reads the catalog of PostgreSQL and lists what breaks the rules of this project. It changes nothing and reads
-- no row of a table. Run it as the role that owns the tables, see the skill ak-database, part data-integrity-review.
-- level: FAULT = correct it; LOOK = right only with a reason that somebody can say.
BEGIN TRANSACTION READ ONLY;

WITH tables AS (
  SELECT c.oid, c.relname::text AS name,
         (SELECT a.attnum FROM pg_attribute a WHERE a.attrelid = c.oid AND a.attname = 'tenant_id' AND NOT a.attisdropped) AS tenant
  FROM pg_class c
  WHERE c.relnamespace = 'public'::regnamespace AND c.relkind IN ('r', 'p') AND c.relname <> 'migrations'
    AND NOT EXISTS (SELECT FROM pg_depend d WHERE d.classid = 'pg_class'::regclass AND d.objid = c.oid AND d.deptype = 'e')
), indexes AS (
  -- Only the key columns: a column after INCLUDE is carried along and compares nothing.
  SELECT t.name AS table_name, t.tenant, i.indexrelid, i.indclass, i.indisunique, i.indisprimary, i.indisvalid, i.indisready,
         i.indexrelid::regclass::text AS name, (i.indkey::int2[])[0:i.indnkeyatts - 1] AS keys,
         EXISTS (SELECT FROM pg_stat_progress_create_index p WHERE p.datname = current_database() AND p.index_relid = i.indexrelid) AS is_building
  FROM tables t JOIN pg_index i ON i.indrelid = t.oid
), links AS (
  SELECT t.name AS table_name, t.tenant, other.tenant AS other_tenant, k.*
  FROM tables t JOIN pg_constraint k ON k.conrelid = t.oid AND k.contype = 'f' JOIN tables other ON other.oid = k.confrelid
), columns AS (
  SELECT t.name AS table_name, a.*, y.typname, y.typtype
  FROM tables t JOIN pg_attribute a ON a.attrelid = t.oid AND a.attnum > 0 AND NOT a.attisdropped JOIN pg_type y ON y.oid = a.atttypid
), found (level, place, message) AS (
  SELECT 'LOOK', name, 'has no tenant_id: every tenant sees every row' FROM tables WHERE tenant IS NULL
  UNION ALL
  SELECT 'FAULT', table_name, 'tenant_id may be NULL: such a row belongs to nobody and nobody sees it' FROM columns WHERE attname = 'tenant_id' AND NOT attnotnull
  UNION ALL
  SELECT 'FAULT', name, 'unique without tenant_id among its key columns: one tenant learns what another one has'
  FROM indexes WHERE indisunique AND NOT indisprimary AND tenant IS NOT NULL AND NOT tenant = ANY (keys)
  UNION ALL
  SELECT 'LOOK', name, 'primary key without tenant_id, and no part of it is a uuid or an identity column: a value that people choose can be taken by one tenant only'
  FROM indexes i WHERE indisprimary AND tenant IS NOT NULL AND NOT tenant = ANY (keys) AND NOT EXISTS (
    SELECT FROM columns c WHERE c.table_name = i.table_name AND c.attnum = ANY (i.keys) AND (c.typname = 'uuid' OR c.attidentity <> ''))
  UNION ALL
  SELECT 'LOOK', name, 'this index is being built right now: look again when the build has ended' FROM indexes WHERE NOT indisvalid AND is_building
  UNION ALL
  SELECT 'FAULT', name, 'not valid, and nobody builds it now: the build failed, queries do not use it' || CASE WHEN indisready THEN ', every write pays for it' ELSE '' END
  FROM indexes WHERE NOT indisvalid AND NOT is_building
  UNION ALL
  SELECT 'FAULT', format('%s.%s', table_name, conname), 'foreign key that does not lead from tenant_id to tenant_id: a row can point at another tenant'
  FROM links l WHERE tenant IS NOT NULL AND other_tenant IS NOT NULL AND NOT EXISTS (
    SELECT FROM unnest(l.conkey, l.confkey) AS pair (own, other) WHERE pair.own = l.tenant AND pair.other = l.other_tenant)
  UNION ALL
  SELECT 'LOOK', format('%s.%s', table_name, conname), 'no index starts with the columns of this foreign key: deleting the other row reads the whole table'
  FROM links l WHERE NOT EXISTS (
    SELECT FROM pg_index i WHERE i.indrelid = l.conrelid AND i.indisvalid AND i.indpred IS NULL AND i.indnkeyatts >= cardinality(l.conkey)
      AND (i.indkey::int2[])[0:cardinality(l.conkey) - 1] @> l.conkey)
  UNION ALL
  SELECT 'FAULT', format('%s.%s', t.name, k.conname), 'NOT VALID: old rows were never checked, the last step is missing'
  FROM tables t JOIN pg_constraint k ON k.conrelid = t.oid WHERE NOT k.convalidated
  UNION ALL
  SELECT 'FAULT', format('%s.%s', table_name, attname), 'timestamp without a time zone: use timestamptz' FROM columns WHERE typname = 'timestamp'
  UNION ALL
  SELECT 'LOOK', format('%s.%s', table_name, attname), typname || ' is not exact: right for a measured value such as a latitude, never for money'
  FROM columns WHERE typname IN ('float4', 'float8')
  UNION ALL
  SELECT 'FAULT', format('%s.%s', table_name, attname), 'the type money depends on a setting of the server: use bigint in the smallest unit'
  FROM columns WHERE typname = 'money'
  UNION ALL
  SELECT 'FAULT', format('%s.%s', table_name, attname), 'serial: the application has no right on its sequence, use an identity column or a UUID'
  FROM columns c WHERE attidentity = '' AND EXISTS (
    SELECT FROM pg_attrdef d WHERE d.adrelid = c.attrelid AND d.adnum = c.attnum AND pg_get_expr(d.adbin, d.adrelid) LIKE 'nextval(%')
  UNION ALL
  SELECT 'LOOK', format('%s.%s', table_name, attname), 'enum type: a value cannot be taken out again, and the wall keeps its index from being used; text with a CHECK'
  FROM columns WHERE typtype = 'e'
  UNION ALL
  -- Behind the row rules an index serves a condition only when the operator is leakproof (skill, part index and query).
  SELECT DISTINCT 'LOOK', i.name, 'the application cannot use this index for ' ||
    CASE WHEN 0 = ANY (i.keys) THEN 'its expression' ELSE 'one of its columns' END || ': the row rules stop it'
  FROM indexes i JOIN pg_class c ON c.oid = i.indexrelid JOIN pg_am m ON m.oid = c.relam
  WHERE i.tenant IS NOT NULL AND (0 = ANY (i.keys) OR m.amname <> 'btree' OR EXISTS (
    SELECT FROM unnest(i.indclass::oid[]) AS class (oid) JOIN pg_opclass o ON o.oid = class.oid
      JOIN pg_amop a ON a.amopfamily = o.opcfamily AND a.amopstrategy = 3 AND a.amoplefttype = o.opcintype AND a.amoprighttype = o.opcintype
      JOIN pg_operator p ON p.oid = a.amopopr JOIN pg_proc f ON f.oid = p.oprcode
    WHERE NOT f.proleakproof))
)
SELECT level, place, message FROM found ORDER BY level, place, message;

COMMIT;
