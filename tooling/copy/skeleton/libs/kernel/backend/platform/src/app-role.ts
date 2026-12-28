/**
 * The database user of the application, and the wall between tenants that binds it. The owner of the tables
 * calls `setUpApplicationRole` after the migrations, each time: it works for a new database and for one that
 * is years old, and it changes only what differs. Three things hold afterwards. The user may log in and
 * nothing more, and owns nothing. Every table with a `tenant_id` shows and takes only rows of the tenant that
 * `inTenant` has set. A table that no module names in its `rights` is closed.
 * It does not protect against SQL that an attacker gets the application to run: such SQL can set a tenant too.
 */
import { createHash, createHmac, pbkdf2Sync, randomBytes } from 'node:crypto';
import type { DataSource, EntityManager } from 'typeorm';
import { z } from 'zod';
import type { DatabaseParts, RowRule } from './database.js';
import { readSettings } from './settings.js';

/** Name and password of the database user of the API and the worker. */
export interface ApplicationRole {
  user: string;
  password: string;
}

const roleSettings = z.object({
  /** Lower case, so that the name is the same with and without quotes. */
  APP_DATABASE_USER: z.string().regex(/^[a-z_][a-z0-9_]{0,62}$/),
  /** Printable ASCII: PostgreSQL rewrites other characters before it compares them. */
  APP_DATABASE_PASSWORD: z.string().regex(/^[!-~]+$/),
});

/** Reads the user that the owner sets up. The API and the worker get the same two values as their own login. */
export function readApplicationRole(env: NodeJS.ProcessEnv = process.env): ApplicationRole {
  const settings = readSettings(roleSettings, env);
  return { user: settings.APP_DATABASE_USER, password: settings.APP_DATABASE_PASSWORD };
}

// Both sides of the wall: what can be reached, and what a new or changed row may look like. Written the way
// PostgreSQL gives it back, so that `buildWall` sees that nothing has changed. NULLIF, because a connection
// that had a tenant in an earlier transaction answers '' and not NULL.
const OWN_ROWS = "(tenant_id = (NULLIF(current_setting('app.tenant_id'::text, true), ''::text))::uuid)";
const WALL = 'tenant_wall';

const quoted = (name: string) => `"${name.replaceAll('"', '""')}"`;

/**
 * Creates or corrects the user of the application, the wall and the rights, in one transaction: all of it or
 * nothing. It refuses a user that could get past the wall and does not repair it, because someone uses it for
 * something else.
 */
export async function setUpApplicationRole(owner: DataSource, role: ApplicationRole, modules: readonly DatabaseParts[]): Promise<void> {
  await owner.transaction(async (manager) => {
    // Two installs at the same moment take turns.
    await manager.query("SELECT pg_advisory_xact_lock(hashtext('app.application_role'))");
    await setUpLogin(manager, role);
    await buildWall(manager, modules.flatMap((module) => module.rowRules ?? []));
    await grantRights(manager, role.user, modules);
  });
}

async function setUpLogin(manager: EntityManager, { user, password }: ApplicationRole): Promise<void> {
  const [found] = await manager.query<{ [fault: string]: boolean }[]>(
    `SELECT rolname = current_user OR rolname = session_user AS "is the owner of the tables",
            rolsuper AS "is a superuser", rolbypassrls AS "may bypass row rules", rolcreaterole AS "may create roles",
            rolcreatedb AS "may create databases", rolreplication AS "may replicate",
            EXISTS (SELECT FROM pg_auth_members WHERE member = r.oid) AS "is a member of another role",
            EXISTS (SELECT FROM pg_shdepend WHERE refclassid = 'pg_authid'::regclass AND refobjid = r.oid AND deptype = 'o') AS "owns something"
     FROM pg_roles r WHERE rolname = $1`,
    [user],
  );
  const faults = Object.entries(found ?? {}).flatMap(([fault, present]) => (present ? [fault] : []));
  if (faults.length > 0) throw new Error(`The database user ${user} cannot be the user of the application: it ${faults.join(', ')}`);

  if (!found) await manager.query(`CREATE ROLE ${quoted(user)} NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS`);
  await manager.query(`ALTER ROLE ${quoted(user)} LOGIN PASSWORD '${scramVerifier(password)}'`);

  await manager.query(`GRANT USAGE ON SCHEMA public TO ${quoted(user)}`);
  const [may] = await manager.query<{ create: boolean }[]>(`SELECT has_schema_privilege($1, 'public', 'CREATE') AS "create"`, [user]);
  // Databases that were made before PostgreSQL 15 let everybody create tables there.
  if (may?.create) throw new Error(`The database user ${user} may create tables. As the owner: REVOKE CREATE ON SCHEMA public FROM PUBLIC`);
}

/** What PostgreSQL stores for a password. Made here, so that the password itself is never in a statement or a log. */
function scramVerifier(password: string): string {
  const rounds = 4096;
  const salt = randomBytes(16);
  const salted = pbkdf2Sync(password, salt, rounds, 32, 'sha256');
  const key = (name: string) => createHmac('sha256', salted).update(name).digest();
  const stored = createHash('sha256').update(key('Client Key')).digest();
  return `SCRAM-SHA-256$${rounds}:${salt.toString('base64')}$${stored.toString('base64')}:${key('Server Key').toString('base64')}`;
}

interface StoredRule {
  table: string;
  name: string;
  definition: string;
}

/** Closes every table that has a `tenant_id`, whether a module names it or not. */
async function buildWall(manager: EntityManager, extra: readonly RowRule[]): Promise<void> {
  const tables = await manager.query<{ name: string; closed: boolean }[]>(
    `SELECT c.relname AS name, c.relrowsecurity AND c.relforcerowsecurity AS closed
     FROM pg_class c JOIN pg_attribute a ON a.attrelid = c.oid
     WHERE c.relnamespace = 'public'::regnamespace AND c.relkind IN ('r', 'p') AND a.attname = 'tenant_id' AND NOT a.attisdropped
     ORDER BY c.relname`,
  );
  const stored = await manager.query<StoredRule[]>(
    `SELECT tablename AS "table", policyname AS name, concat_ws(' ', permissive, roles::text, cmd, 'USING', qual, 'CHECK', with_check) AS definition
     FROM pg_policies WHERE schemaname = 'public'`,
  );
  const stray = extra.find((rule) => !tables.some((table) => table.name === rule.table));
  if (stray) throw new Error(`The row rule ${stray.name} is for ${stray.table}, which is not a table with a tenant_id`);

  for (const { name: table, closed } of tables) {
    const wanted = [{ name: WALL, command: 'ALL', using: OWN_ROWS, check: OWN_ROWS }, ...extra.filter((rule) => rule.table === table)];
    const present = stored.filter((rule) => rule.table === table);
    const unknown = present.find((rule) => !wanted.some((one) => one.name === rule.name));
    // Rules add up, so one that nobody declared may be a hole. Removing it could be one too.
    if (unknown) throw new Error(`The table ${table} has the row rule ${unknown.name}, which no module declares in rowRules: declare it or drop it`);

    // Only what differs: each of these statements stops the readers of the table for a moment.
    if (!closed) await manager.query(`ALTER TABLE ${quoted(table)} ENABLE ROW LEVEL SECURITY, FORCE ROW LEVEL SECURITY`);
    for (const { name, command, using, check } of wanted) {
      const before = present.find((rule) => rule.name === name);
      const definition = ['PERMISSIVE', '{public}', command, 'USING', using, 'CHECK', ...(check ? [check] : [])].join(' ');
      if (before?.definition === definition) continue;
      if (before) await manager.query(`DROP POLICY ${quoted(name)} ON ${quoted(table)}`);
      await manager.query(`CREATE POLICY ${quoted(name)} ON ${quoted(table)} FOR ${command} USING (${using})${check ? ` WITH CHECK (${check})` : ''}`);
    }
  }
}

/** Takes back every right and gives the declared ones, so that a right that is no longer declared is gone. */
async function grantRights(manager: EntityManager, user: string, modules: readonly DatabaseParts[]): Promise<void> {
  for (const kind of ['TABLES', 'SEQUENCES']) await manager.query(`REVOKE ALL ON ALL ${kind} IN SCHEMA public FROM ${quoted(user)}`);
  const tables = await manager.query<{ name: string }[]>(
    "SELECT relname AS name FROM pg_class WHERE relnamespace = 'public'::regnamespace AND relkind IN ('r', 'p')",
  );
  for (const [table, rights] of modules.flatMap((module) => Object.entries(module.rights))) {
    // A view reads with the rights of its owner, whom the row rules may not bind.
    if (!tables.some((one) => one.name === table)) throw new Error(`A module asks for rights on ${table}, which is not a table`);
    if (rights.length > 0) await manager.query(`GRANT ${rights.join(', ')} ON ${quoted(table)} TO ${quoted(user)}`);
  }
}

/**
 * Opens the connection of a running program, and refuses a user whom the row rules do not bind: a superuser,
 * one that may bypass them, or the owner of a table. A wrong login then stops the program at its start; it
 * would otherwise work well and have no wall.
 */
export async function openForApplication(dataSource: DataSource): Promise<DataSource> {
  await dataSource.initialize();
  try {
    const [user] = await dataSource.query<{ name: string; unbound: boolean }[]>(
      `SELECT rolname AS name, rolsuper OR rolbypassrls OR EXISTS (
         SELECT FROM pg_class c WHERE c.relnamespace = 'public'::regnamespace AND pg_has_role(r.oid, c.relowner, 'MEMBER')
       ) AS unbound
       FROM pg_roles r WHERE rolname = current_user`,
    );
    if (user?.unbound !== false) {
      throw new Error(`The database user ${user?.name} is not bound by the row rules of the tenants. Use the user of the application, see apps/README.md`);
    }
    return dataSource;
  } catch (error) {
    await dataSource.destroy();
    throw error;
  }
}
