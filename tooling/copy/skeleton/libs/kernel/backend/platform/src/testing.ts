/**
 * Gives a test an empty, migrated database. It refuses any database whose name does not end in `_test`,
 * because it deletes everything in it. The running apps never call it.
 */
import { DataSource } from 'typeorm';
import { openForApplication, readApplicationRole, setUpApplicationRole } from './app-role.js';
import { createDataSource } from './database.js';
import type { DatabaseParts } from './database.js';

/**
 * Creates the database if needed, removes everything in it, runs the migrations of the modules and sets up
 * the user of the application. What comes back is the connection of the owner, a superuser, for whom no row
 * rule holds: a test uses it to prepare and to look, and gives `openTestApplication` to the code that it tests.
 */
export async function emptyTestDatabase(url: string, ...modules: DatabaseParts[]): Promise<DataSource> {
  const name = new URL(url).pathname.slice(1);
  if (!/^[a-z0-9_]+_test$/.test(name)) throw new Error(`Refusing to empty the database ${name}: not a test database`);

  const server = await new DataSource({ type: 'postgres', url: new URL('/postgres', url).href }).initialize();
  const found: unknown[] = await server.query('SELECT 1 FROM pg_database WHERE datname = $1', [name]);
  if (found.length === 0) await server.query(`CREATE DATABASE "${name}"`);
  await server.destroy();

  const dataSource = await createDataSource(url, ...modules).initialize();
  await dataSource.dropDatabase();
  // TypeORM removes tables, views and types only; a function of a migration would still be there.
  const functions: { signature: string }[] = await dataSource.query(
    "SELECT oid::regprocedure::text AS signature FROM pg_proc WHERE pronamespace = 'public'::regnamespace",
  );
  for (const { signature } of functions) await dataSource.query(`DROP FUNCTION ${signature} CASCADE`);
  await dataSource.runMigrations();
  await setUpApplicationRole(dataSource, readApplicationRole(), modules);
  return dataSource;
}

/** The address of the same database for the user of the application. */
export function applicationUrl(url: string): string {
  const { user, password } = readApplicationRole();
  const address = new URL(url);
  address.username = user;
  address.password = encodeURIComponent(password);
  return address.href;
}

/** A connection like the one of the API and the worker: the user of the application, bound by the row rules. */
export const openTestApplication = (url: string, ...modules: DatabaseParts[]): Promise<DataSource> =>
  openForApplication(createDataSource(applicationUrl(url), ...modules));
