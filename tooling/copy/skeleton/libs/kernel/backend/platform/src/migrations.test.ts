/**
 * How migrations run, against a real PostgreSQL: an index that is built without blocking writes, the state
 * that a failed build leaves, and a normal migration that leaves nothing when it fails. It does not test
 * the migrations of the modules.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { DataSource } from 'typeorm';
import { createDataSource, createMigrationSource } from './database.js';
import { failing, slowIndex, twoSteps } from './migrations.testkit.js';
import { emptyTestDatabase } from './testing.js';

const url = process.env.TEST_DATABASE_URL ?? '';
let database: DataSource;

/** Runs the migrations of a module over a connection of its own, as a release does. */
async function migrate(source: DataSource): Promise<string[]> {
  await source.initialize();
  try {
    return (await source.runMigrations()).map((one) => one.name);
  } finally {
    await source.destroy();
  }
}
const recorded = async () => ((await database.query('SELECT name FROM migrations ORDER BY id')) as { name: string }[]).map((row) => row.name);
const invalid = async () =>
  ((await database.query('SELECT indexrelid::regclass::text AS name FROM pg_index WHERE NOT indisvalid')) as { name: string }[]).map((row) => row.name);

beforeEach(async () => {
  if (!url) throw new Error('TEST_DATABASE_URL is not set. Run the tests with: docker compose run --rm --build tools');
  database = await emptyTestDatabase(url);
  await database.query('CREATE TABLE parcels (code text NOT NULL)');
  await database.query("INSERT INTO parcels (code) VALUES ('a')");
  // Slower than the longest statement that the running programs allow, as a large table would be.
  await database.query(`
    CREATE FUNCTION slowly(value text) RETURNS text LANGUAGE plpgsql IMMUTABLE AS $$
    BEGIN PERFORM pg_sleep(5.5); RETURN value; END $$`);
});

afterEach(async () => {
  await database?.query('DROP TABLE parcels');
  await database?.query('DROP FUNCTION slowly');
  await database?.destroy();
});

describe('migrations', () => {
  it('build a unique rule on a filled table in two steps', async () => {
    expect(await migrate(createMigrationSource(url, twoSteps))).toEqual(['BuildPlain1700000000002', 'UseIndex1700000000003']);
    await expect(database.query("INSERT INTO parcels (code) VALUES ('a')")).rejects.toThrow('parcels_code_key');
  });

  it('leave an invalid index when a build fails, and go on after it is dropped', async () => {
    await expect(migrate(createDataSource(url, slowIndex))).rejects.toThrow('statement timeout');
    expect(await invalid()).toEqual(['parcels_code']);
    expect(await recorded()).toEqual([]);
    // Running again does not help: the broken index still has the name.
    await expect(migrate(createMigrationSource(url, slowIndex))).rejects.toThrow('already exists');

    await database.query('DROP INDEX CONCURRENTLY parcels_code');
    expect(await migrate(createMigrationSource(url, slowIndex))).toEqual(['BuildIndex1700000000001']);
    expect(await invalid()).toEqual([]);
  });

  it('leave nothing behind when one with a transaction fails', async () => {
    await database.query('CREATE UNIQUE INDEX one_code ON parcels (code)');
    await expect(migrate(createMigrationSource(url, failing))).rejects.toThrow('one_code');
    expect(await database.query("SELECT to_regclass('half') AS found")).toEqual([{ found: null }]);
    expect(await recorded()).toEqual([]);
  });
});
