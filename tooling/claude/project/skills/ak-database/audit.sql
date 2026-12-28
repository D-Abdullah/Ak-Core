-- Reads the catalog of PostgreSQL and lists what breaks the rules of this project. It changes nothing and reads
-- no row of a table. Run it as the owner, see the skill ak-database, part data-integrity-review.
-- level: FAULT = correct it; LOOK = right only with a reason that somebody can say.
BEGIN TRANSACTION READ ONLY;

WITH tables AS (
  SELECT c.oid, c.relname::text AS name,
         (SELECT a.attnum FROM pg_attribute a WHERE a.attrelid = c.oid AND a.attname = 'tenant_id' AND NOT a.attisdropped) AS tenant
  FROM pg_class c
  WHERE c.relnamespace = 'public'::regnamespace AND c.relkind IN ('r', 'p') AND c.relname <> 'migrations'
    AND NOT EXISTS (SELECT FROM pg_depend d WHERE d.classid = 'pg_class'::regclass AND d.objid = c.oid AND d.deptype = 'e')
), indexes AS (
  SELECT t.name AS table_name, t.tenant, i.*, i.indexrelid::regclass::text AS name, i.indkey::int2[] AS keys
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
  SELECT 'FAULT', name, 'unique without tenant_id: one tenant learns what another one has'
  FROM indexes WHERE indisunique AND NOT indisprimary AND tenant IS NOT NULL AND NOT tenant = ANY (keys)
  UNION ALL
  SELECT 'FAULT', name, 'an index build that failed: queries do not use it, every write pays for it' FROM indexes WHERE NOT indisvalid
  UNION ALL
  SELECT 'FAULT', format('%s.%s', table_name, conname), 'foreign key without tenant_id: a row can point at another tenant'
  FROM links WHERE tenant IS NOT NULL AND other_tenant IS NOT NULL AND NOT tenant = ANY (conkey)
  UNION ALL
  SELECT 'LOOK', format('%s.%s', table_name, conname), 'no index starts with the columns of this foreign key: deleting the other row reads the whole table'
  FROM links l WHERE NOT EXISTS (
    SELECT FROM pg_index i WHERE i.indrelid = l.conrelid AND i.indisvalid AND i.indpred IS NULL
      AND (i.indkey::int2[])[0:cardinality(l.conkey) - 1] @> l.conkey)
  UNION ALL
  SELECT 'FAULT', format('%s.%s', t.name, k.conname), 'NOT VALID: old rows were never checked, the last step is missing'
  FROM tables t JOIN pg_constraint k ON k.conrelid = t.oid WHERE NOT k.convalidated
  UNION ALL
  SELECT 'FAULT', format('%s.%s', table_name, attname), 'timestamp without a time zone: use timestamptz' FROM columns WHERE typname = 'timestamp'
  UNION ALL
  SELECT 'FAULT', format('%s.%s', table_name, attname), typname || ' is not exact or depends on a setting: money is bigint in the smallest unit'
  FROM columns WHERE typname IN ('float4', 'float8', 'money')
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
