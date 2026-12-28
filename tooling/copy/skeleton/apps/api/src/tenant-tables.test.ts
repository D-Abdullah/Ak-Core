/**
 * Every table of this installation that belongs to tenants is behind the wall, so that a new module cannot
 * forget it. The list comes from the catalog of PostgreSQL, so a new table is covered without a change here.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { DataSource } from 'typeorm';
import { emptyTestDatabase, readApplicationRole, setUpApplicationRole } from '@app/platform';
import { APP_DATABASES } from './database.js';

/** Both sides of the rule, written out here a second time on purpose: a change of it has to be made twice. */
const OWN_ROWS = "(tenant_id = (NULLIF(current_setting('app.tenant_id'::text, true), ''::text))::uuid)";
/** Every further way through the wall. A new one is a decision, so it is written here too. */
const EXTRA = ['outbox_events relay_locks UPDATE', 'outbox_events relay_reads SELECT'];

let owner: DataSource;

beforeAll(async () => {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error('TEST_DATABASE_URL is not set. Run the tests with: docker compose run --rm --build tools');
  owner = await emptyTestDatabase(url, ...APP_DATABASES);
});

afterAll(async () => {
  await owner?.destroy();
});

const names = async (sql: string, values: unknown[] = []) => ((await owner.query(sql, values)) as { name: string }[]).map((row) => row.name);

const tenantTables = () =>
  names(
    `SELECT c.oid::regclass::text AS name FROM pg_class c JOIN pg_attribute a ON a.attrelid = c.oid
     WHERE a.attname = 'tenant_id' AND NOT a.attisdropped AND c.relkind IN ('r', 'p', 'f', 'm')
       AND c.relnamespace NOT IN ('pg_catalog'::regnamespace, 'information_schema'::regnamespace) ORDER BY 1`,
  );

/** The tenant tables where the row rules are off, not forced for the owner, or not the wall. */
const open = () =>
  names(
    `SELECT c.oid::regclass::text AS name FROM pg_class c JOIN pg_attribute a ON a.attrelid = c.oid
     WHERE a.attname = 'tenant_id' AND NOT a.attisdropped AND c.relkind IN ('r', 'p', 'f', 'm')
       AND c.relnamespace NOT IN ('pg_catalog'::regnamespace, 'information_schema'::regnamespace)
       AND NOT (c.relrowsecurity AND c.relforcerowsecurity AND EXISTS (
         SELECT FROM pg_policies p WHERE p.schemaname = c.relnamespace::regnamespace::text AND p.tablename = c.relname
           AND p.policyname = 'tenant_wall' AND p.cmd = 'ALL' AND p.roles = '{public}' AND p.qual = $1 AND p.with_check = $1))
     ORDER BY 1`,
    [OWN_ROWS],
  );

/** The tables, views and sequences on which the user of the application has any right, also through PUBLIC. */
const reachable = () =>
  names(
    `SELECT c.oid::regclass::text AS name FROM pg_class c
     WHERE c.relnamespace NOT IN ('pg_catalog'::regnamespace, 'information_schema'::regnamespace) AND c.relkind IN ('r', 'p', 'f', 'm', 'v')
       AND (has_table_privilege($1, c.oid, 'SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER')
         OR has_any_column_privilege($1, c.oid, 'SELECT, INSERT, UPDATE, REFERENCES')) ORDER BY 1`,
    [readApplicationRole().user],
  );

describe('the tables of this installation', () => {
  it('are all behind the wall when they have a tenant', async () => {
    expect(await tenantTables()).toContain('pings');
    expect(await open()).toEqual([]);
  });

  it('have no further way through the wall than the ones that are listed here', async () => {
    const extra = await names("SELECT concat_ws(' ', tablename, policyname, cmd) AS name FROM pg_policies WHERE policyname <> 'tenant_wall' ORDER BY 1");
    expect(extra).toEqual(EXTRA);
  });

  it('are open to the application only when a module names them, and then they have a tenant', async () => {
    const declared = APP_DATABASES.flatMap((module) => Object.keys(module.rights)).sort();
    expect(await reachable()).toEqual(declared);
    // A table without a tenant may be right one day; it is then a decision, and this line is where it shows.
    expect(await tenantTables()).toEqual(expect.arrayContaining(declared));
  });

  it('have no function that runs with the rights of its owner', async () => {
    expect(await names("SELECT proname AS name FROM pg_proc WHERE prosecdef AND pronamespace = 'public'::regnamespace")).toEqual([]);
  });

  it('are found when one is open, and closed by the next run of migrate', async () => {
    await owner.query('CREATE TABLE forgotten (id int, tenant_id uuid NOT NULL)');
    try {
      expect(await open()).toEqual(['forgotten']);
      await setUpApplicationRole(owner, readApplicationRole(), APP_DATABASES);
      expect(await open()).toEqual([]);
      expect(await reachable()).not.toContain('forgotten');
    } finally {
      await owner.query('DROP TABLE forgotten');
    }
  });
});
