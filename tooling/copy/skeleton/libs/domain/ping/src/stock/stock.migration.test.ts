/**
 * The tables of the sample and of the settings can be made, undone and made again.
 */
import { afterAll, expect, it } from 'vitest';
import type { DataSource } from 'typeorm';
import { emptyTestDatabase, settingsDatabase } from '@app/platform';
import { stockDatabase } from './stock.entity.js';

let dataSource: DataSource;

afterAll(async () => {
  await dataSource?.destroy();
});

const made = async () =>
  (
    (await dataSource.query(
      `SELECT table_name AS name FROM information_schema.tables WHERE table_schema = 'public' AND table_name <> 'migrations'
       UNION ALL SELECT proname FROM pg_proc WHERE pronamespace = 'public'::regnamespace`,
    )) as { name: string }[]
  )
    .map((row) => row.name)
    .sort();

it('the migrations leave nothing behind when undone, and run again', async () => {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error('TEST_DATABASE_URL is not set. Run the tests with: docker compose run --rm --build tools');
  dataSource = await emptyTestDatabase(url, settingsDatabase, stockDatabase);
  const all = await made();
  expect(all).toContain('stock_holds');

  await dataSource.undoLastMigration();
  await dataSource.undoLastMigration();
  expect(await made()).toEqual([]);

  await dataSource.runMigrations();
  expect(await made()).toEqual(all);
});
