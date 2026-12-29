/**
 * Work for one tenant beside and inside work for another one, against a real PostgreSQL: raw SQL sees the rows
 * of the tenant whose work is running, and of no other. app-role.test.ts has the user and the wall itself.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { DataSource, EntityManager } from 'typeorm';
import { newTraceId, SINGLE_TENANT_ID, tenantIdSchema } from '@app/contracts-platform';
import { runInContext } from './context.js';
import { inTenant, tenantRows } from './database.js';
import { addToOutbox, OutboxEvent, outboxDatabase } from './outbox.js';
import { settingsDatabase } from './runtime-settings.js';
import { emptyTestDatabase, openTestApplication, testApplicationRole } from './testing.js';

const MODULES = [outboxDatabase, settingsDatabase];
const MINE = SINGLE_TENANT_ID;
const OTHER = tenantIdSchema.parse('01900000-0000-7000-8000-000000000002');

const url = process.env.TEST_DATABASE_URL ?? '';
let owner: DataSource;
let app: DataSource;

const as = <Result>(work: () => Result, tenantId = MINE) => runInContext({ tenantId, traceId: newTraceId() }, work);

beforeAll(async () => {
  if (!url) throw new Error('TEST_DATABASE_URL is not set. Run the tests with: docker compose run --rm --build tools');
  owner = await emptyTestDatabase(url, ...MODULES);
  app = await openTestApplication(url, ...MODULES);
});

/** One event of each tenant. */
beforeEach(async () => {
  await owner.query('TRUNCATE outbox_events');
  for (const tenant of [MINE, OTHER]) await as(() => addToOutbox(app.manager, 'test', {}), tenant);
});

afterAll(async () => {
  await app?.destroy();
  await owner?.destroy();
});

describe('work for one tenant', () => {
  const tenants = async (manager: EntityManager) =>
    ((await manager.query('SELECT DISTINCT tenant_id AS id FROM outbox_events')) as { id: string }[]).map((row) => row.id);

  it('goes on for its own tenant after work for another one inside it', async () => {
    const seen = await as(() =>
      inTenant(app.manager, async (manager) => {
        const inner = await as(() => inTenant(manager, tenants), OTHER);
        await as(() => addToOutbox(manager, 'inner', {}), OTHER);
        const after = await tenants(manager);
        await expect(as(() => inTenant(manager, () => Promise.reject(new Error('planted'))), OTHER)).rejects.toThrow('planted');
        return [inner, after, await tenants(manager)];
      }),
    );
    expect(seen).toEqual([[OTHER], [MINE], [MINE]]);
  });

  it('goes on for its own tenant after the inner work failed inside a savepoint', async () => {
    const seen = await as(() =>
      inTenant(app.manager, async (manager) => {
        // TypeORM makes a savepoint of a transaction inside a transaction.
        const inner = manager.transaction((nested) => as(() => inTenant(nested, (m) => m.query('SELECT 1 / 0')), OTHER));
        await expect(inner).rejects.toThrow('division by zero');
        return tenants(manager);
      }),
    );
    expect(seen).toEqual([MINE]);
  });

  it('leaves no tenant in a transaction that had none', async () => {
    const left = await app.transaction(async (manager) => {
      await as(() => inTenant(manager, tenants));
      return tenants(manager);
    });
    expect(left).toEqual([]);
  });

  it('keeps two tenants apart that work at the same time on one pool', async () => {
    const calls = Array.from({ length: 400 }, async (_, n) => {
      const tenant = n % 2 ? MINE : OTHER;
      return as(async () => {
        const seen = await inTenant(app.manager, async (manager) => {
          await manager.query('SELECT pg_sleep(random() * 0.01)');
          return tenants(manager);
        });
        const rows = await tenantRows(app.manager, OutboxEvent).find({}, 9);
        // Some fail half way: their connection goes back to the pool all the same.
        if (n % 5 === 0) await inTenant(app.manager, (manager) => manager.query('SELECT 1 / 0')).catch(() => undefined);
        return [...seen, ...rows.map((row) => row.tenantId)].every((id) => id === tenant) && seen.length === 1 && rows.length === 1;
      }, tenant);
    });
    expect((await Promise.all(calls)).filter((right) => !right)).toEqual([]);
    const pids = (await owner.query('SELECT count(*)::int AS n FROM pg_stat_activity WHERE usename = $1', [testApplicationRole().user])) as { n: number }[];
    expect(pids[0]?.n).toBeGreaterThan(1);
  });
});
