/**
 * Every migration can be undone and applied again.
 */
import { afterAll, describe, expect, it } from 'vitest';
import type { DataSource } from 'typeorm';
import { freshDatabase } from './ping.testkit.js';

let dataSource: DataSource;

afterAll(async () => {
  await dataSource?.destroy();
});

async function tables(): Promise<string[]> {
  const rows: { table_name: string }[] = await dataSource.query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name <> 'migrations'",
  );
  return rows.map((row) => row.table_name).sort();
}

describe('migrations', () => {
  it('give every table a tenant column, and can be undone and applied again', async () => {
    ({ dataSource } = await freshDatabase());
    expect(await tables()).toEqual(['outbox_events', 'pings']);
    const tenantColumns: unknown[] = await dataSource.query(
      "SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND column_name = 'tenant_id' AND is_nullable = 'NO'",
    );
    expect(tenantColumns).toHaveLength(2);

    await dataSource.undoLastMigration();
    await dataSource.undoLastMigration();
    expect(await tables()).toEqual([]);

    await dataSource.runMigrations();
    expect(await tables()).toEqual(['outbox_events', 'pings']);
  });
});
