/**
 * The wall between tenants, with the user that the application really connects as and SQL that forgets to ask
 * for the tenant: PostgreSQL itself must refuse. The statements are written out and not sent through
 * `tenantRows`, because the question is what happens when somebody does not use it.
 */
import { randomUUIDv7 } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { emptyTestDatabase } from '@app/platform';
import { APP_DATABASES } from './database.js';

const MINE = '01900000-0000-7000-8000-00000000000a';
const OTHER = '01900000-0000-7000-8000-00000000000b';
/** What PostgreSQL answers when a row rule refuses a write. */
const REFUSED = /violates row-level security policy/;
const TRACE = 'a'.repeat(32);

/** The owner of the tables: it prepares the rows and looks at what is really stored. */
let owner: DataSource;
/** One connection, as the user of the API and the worker. Every request below gets this same connection. */
let app: DataSource;
let myRow: string;
let otherRow: string;

beforeAll(async () => {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error('TEST_DATABASE_URL is not set. Run the tests with: docker compose run --rm --build tools');
  owner = await emptyTestDatabase(url, ...APP_DATABASES);
  // Without a user of its own the application runs as the owner: these tests must fail then, not be skipped.
  const username = process.env.APP_DATABASE_USER ?? process.env.PGUSER;
  const password = process.env.APP_DATABASE_PASSWORD ?? process.env.PGPASSWORD;
  const address = new URL(url);
  address.username = username ?? '';
  address.password = password ?? '';
  app = await new DataSource({ type: 'postgres', url: address.href, extra: { max: 1 } }).initialize();
});

beforeEach(async () => {
  [myRow, otherRow] = [randomUUIDv7(), randomUUIDv7()];
  await owner.query('DELETE FROM pings');
  await owner.query(
    `INSERT INTO pings (id, tenant_id, label, status, trace_id, created_at)
     VALUES ($1, $2, 'mine', 'done', $5, now()), ($3, $4, 'other', 'done', $5, now())`,
    [myRow, MINE, otherRow, OTHER, TRACE],
  );
});

afterAll(async () => {
  await app?.destroy();
  await owner?.destroy();
});

/** One request: a transaction for one tenant, or for none. */
const request = <Result>(tenant: string | undefined, work: (manager: EntityManager) => Promise<Result>): Promise<Result> =>
  app.transaction(async (manager) => {
    if (tenant) await manager.query("SELECT set_config('app.tenant_id', $1, true)", [tenant]);
    return work(manager);
  });

const labels = async (manager: EntityManager | DataSource, where = '') =>
  ((await manager.query(`SELECT label FROM pings ${where} ORDER BY label`)) as { label: string }[]).map((row) => row.label);
const insert = (manager: EntityManager | DataSource, tenant: string) =>
  manager.query("INSERT INTO pings (id, tenant_id, label, status, trace_id, created_at) VALUES ($1, $2, 'planted', 'done', $3, now())", [randomUUIDv7(), tenant, TRACE]);
/** What is really stored, whoever it belongs to. */
const stored = () => labels(owner);

describe('a statement aimed at the row of another tenant', () => {
  it('reads nothing', async () => {
    expect(await request(MINE, (m) => labels(m, `WHERE id = '${otherRow}'`))).toEqual([]);
  });

  it('reads only the own rows when it forgets to ask for the tenant', async () => {
    expect(await request(MINE, (m) => labels(m))).toEqual(['mine']);
  });

  it('changes nothing', async () => {
    await request(MINE, (m) => m.query("UPDATE pings SET label = 'changed' WHERE id = $1", [otherRow]));
    expect(await stored()).toEqual(['mine', 'other']);
  });

  it('cannot add a row for another tenant', async () => {
    await expect(request(MINE, (m) => insert(m, OTHER))).rejects.toThrow(REFUSED);
    expect(await stored()).toEqual(['mine', 'other']);
  });

  it('cannot give an own row to another tenant', async () => {
    await expect(request(MINE, (m) => m.query('UPDATE pings SET tenant_id = $1 WHERE id = $2', [OTHER, myRow]))).rejects.toThrow(REFUSED);
  });

  it('deletes nothing', async () => {
    // Refused or without effect: both are right, a missing row is not.
    await request(MINE, (m) => m.query('DELETE FROM pings WHERE id = $1', [otherRow])).catch(() => undefined);
    expect(await stored()).toEqual(['mine', 'other']);
  });
});

describe('a statement without a tenant', () => {
  it('reads nothing, inside a transaction and outside one', async () => {
    expect(await request(undefined, (m) => labels(m))).toEqual([]);
    expect(await labels(app)).toEqual([]);
  });

  it('changes, adds and deletes nothing', async () => {
    await app.query("UPDATE pings SET label = 'changed'");
    await expect(insert(app, MINE)).rejects.toThrow(REFUSED);
    await app.query('DELETE FROM pings').catch(() => undefined);
    expect(await stored()).toEqual(['mine', 'other']);
  });
});

describe('two requests on one pooled connection', () => {
  const connection = async (manager: EntityManager | DataSource) =>
    ((await manager.query('SELECT pg_backend_pid() AS pid')) as { pid: number }[])[0]?.pid;

  it('gives each request its own rows and leaves nothing for the next one', async () => {
    const first = await request(MINE, async (m) => ({ pid: await connection(m), rows: await labels(m) }));
    const between = await labels(app);
    const second = await request(OTHER, async (m) => ({ pid: await connection(m), rows: await labels(m) }));
    expect(second.pid).toBe(first.pid);
    expect([first.rows, between, second.rows]).toEqual([['mine'], [], ['other']]);
  });

  it('leaves nothing after a request that failed', async () => {
    await expect(request(MINE, (m) => m.query('SELECT 1 / 0'))).rejects.toThrow('division by zero');
    expect(await labels(app)).toEqual([]);
  });
});
