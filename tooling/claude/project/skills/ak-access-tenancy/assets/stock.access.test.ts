/**
 * Who may do what with the stock, over HTTP and as the user of the application: allowed and refused, own
 * tenant and other tenant. A new address of this module gets a row in RIGHTS.
 */
import { randomUUIDv7 } from 'node:crypto';
import { Controller, Get, Module } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { newTraceId, tenantIdSchema } from '@app/contracts-platform';
import type { TenantId } from '@app/contracts-platform';
import {
  buildRegistry,
  callerOf,
  configureHttp,
  emptyTestDatabase,
  endSessions,
  FrameworkLog,
  openTestApplication,
  PlatformModule,
  runInContext,
  SESSION_COOKIE,
  sessionDatabase,
  settingsDatabase,
  signInForTest,
} from '@app/platform';
import { stockDatabase } from './stock.entity.js';
import { StockApiModule } from './stock.module.js';
import { stockSettings } from './stock.settings.js';

const DATABASES = [settingsDatabase, sessionDatabase, stockDatabase];
const mine = tenantIdSchema.parse(randomUUIDv7());
const other = tenantIdSchema.parse(randomUUIDv7());

/** An address that somebody forgot to mark. */
@Controller('forgotten')
class ForgottenController {
  @Get()
  read() {
    return { open: true };
  }
}

let owner: DataSource;
let application: DataSource;
let api: INestApplication;
let url: string;

beforeAll(async () => {
  const database = process.env.TEST_DATABASE_URL;
  if (!database) throw new Error('TEST_DATABASE_URL is not set. Run the tests with: docker compose run --rm --build tools');
  owner = await emptyTestDatabase(database, ...DATABASES);
  application = await openTestApplication(database, ...DATABASES);
  @Module({ imports: [PlatformModule.forRoot(application, buildRegistry(stockSettings)), StockApiModule], controllers: [ForgottenController] })
  class TestModule {}
  api = (await Test.createTestingModule({ imports: [TestModule] }).compile()).createNestApplication({ bodyParser: false, logger: new FrameworkLog() });
  configureHttp(api);
  await api.listen(0, '127.0.0.1');
  url = await api.getUrl();
});

afterAll(async () => {
  await api?.close();
  await owner?.destroy();
});

/** A new person of a tenant, and the cookie of the browser. */
async function signIn(tenantId: TenantId, role: string) {
  const { id, headers } = await signInForTest(owner, role, tenantId);
  return { id, cookie: headers.cookie ?? '' };
}

async function ask(cookie: string | undefined, method: string, path: string, body?: object, headers: Record<string, string> = { 'sec-fetch-site': 'same-origin' }) {
  const response = await fetch(`${url}/api/v1/${path}`, {
    method,
    headers: { ...headers, ...(cookie && { cookie }), ...(body && { 'content-type': 'application/json' }) },
    ...(body && { body: JSON.stringify(body) }),
  });
  const { traceId, ...answer } = (await response.json()) as { traceId?: string; id?: string; code?: string };
  return { status: response.status, traceId, answer };
}

const ITEM = { quantity: 1, priceMinor: 100, currency: 'EGP' };
const newItem = async (tenantId: TenantId) => (await ask((await signIn(tenantId, 'editor')).cookie, 'POST', 'stock/items', ITEM)).answer.id ?? 'none';

/** One row for each address: what each kind of caller gets. */
const RIGHTS = [
  { method: 'GET', path: (item: string) => `stock/items/${item}`, visitor: 401, reader: 200, editor: 200, unknown: 403 },
  { method: 'POST', path: () => 'stock/items', body: ITEM, visitor: 401, reader: 403, editor: 201, unknown: 403 },
  { method: 'GET', path: () => 'forgotten', visitor: 401, reader: 403, editor: 403, unknown: 403 },
] as const;

describe('the rights of each role', () => {
  it.each(RIGHTS.flatMap((row) => (['visitor', 'reader', 'editor', 'unknown'] as const).map((role) => ({ ...row, role, status: row[role] }))))(
    '$method $path as $role: $status',
    async ({ method, path, role, status, ...row }) => {
      const cookie = role === 'visitor' ? undefined : (await signIn(mine, role)).cookie;
      expect((await ask(cookie, method, path(await newItem(mine)), 'body' in row ? row.body : undefined)).status).toBe(status);
    },
  );

  it('are asked before the body is looked at', async () => {
    const { cookie } = await signIn(mine, 'reader');
    expect((await ask(cookie, 'POST', 'stock/items', { wrong: true })).status).toBe(403);
  });
});

describe('a row of another tenant', () => {
  it('gets the same answer as a row that does not exist', async () => {
    const { cookie } = await signIn(mine, 'editor');
    const theirs = await ask(cookie, 'GET', `stock/items/${await newItem(other)}`);
    const nothing = await ask(cookie, 'GET', `stock/items/${randomUUIDv7()}`);
    expect(theirs.status).toBe(404);
    expect([theirs.status, theirs.answer]).toEqual([nothing.status, nothing.answer]);
  });

  it('stays closed when the caller names the other tenant', async () => {
    const { cookie } = await signIn(mine, 'editor');
    const item = await newItem(other);
    const named = { 'sec-fetch-site': 'same-origin', 'x-tenant-id': other, 'x-test-tenant': other };
    expect((await ask(cookie, 'GET', `stock/items/${item}?tenantId=${other}`, undefined, named)).status).toBe(404);
  });
});

describe('a session', () => {
  const read = async (cookie: string) => ask(cookie, 'GET', `stock/items/${randomUUIDv7()}`);

  it.each([
    ['was ended', 'UPDATE sessions SET revoked_at = now() WHERE member_id = $1'],
    ['has run out', "UPDATE sessions SET expires_at = now() - interval '1 second' WHERE member_id = $1"],
    ['belongs to somebody who was removed', 'UPDATE members SET active = false WHERE id = $1'],
  ])('opens nothing from the next request on when it %s', async (_, change) => {
    const { id, cookie } = await signIn(mine, 'reader');
    expect((await read(cookie)).status).toBe(404);
    await owner.query(change, [id]);
    expect(await read(cookie)).toMatchObject({ status: 401, answer: { code: 'SIGN_IN_REQUIRED' } });
  });

  it('ends for its person alone', async () => {
    const [leaves, stays] = [await signIn(mine, 'reader'), await signIn(mine, 'reader')];
    const caller = await callerOf(application, leaves.cookie.slice(SESSION_COOKIE.length + 1), newTraceId());
    await runInContext(caller!, () => endSessions(application.manager));
    expect([(await read(leaves.cookie)).status, (await read(stays.cookie)).status]).toEqual([401, 404]);
  });

  it('is not asked for by the health check', async () => {
    expect((await fetch(`${url}/health/ready`)).status).toBe(200);
  });

  it('gets the new role from the next request on', async () => {
    const { id, cookie } = await signIn(mine, 'editor');
    await owner.query("UPDATE members SET role = 'reader' WHERE id = $1", [id]);
    expect((await ask(cookie, 'POST', 'stock/items', ITEM)).status).toBe(403);
  });

  it('of nobody opens nothing', async () => {
    for (const token of ['', 'x', 'a'.repeat(43), 'a'.repeat(64)]) expect((await read(`${SESSION_COOKIE}=${token}`)).status).toBe(401);
  });

  it('cannot be read from the database without its token', async () => {
    await signIn(mine, 'reader');
    expect(await application.query('SELECT id FROM sessions')).toEqual([]);
  });

  it.each([
    ['another site', { 'sec-fetch-site': 'cross-site' }, 403],
    ['a neighbour under the same domain', { 'sec-fetch-site': 'same-site' }, 403],
    ['another site in an older browser', { origin: 'https://other.example' }, 403],
    ['an unknown place', {}, 403],
    ['our own page in an older browser', { origin: 'own' }, 201],
  ])('is not used for a change that comes from %s', async (_, from, status) => {
    const { cookie } = await signIn(mine, 'editor');
    const headers = Object.fromEntries(Object.entries(from).map(([name, value]) => [name, value === 'own' ? url : value])) as Record<string, string>;
    expect((await ask(cookie, 'POST', 'stock/items', ITEM, headers)).status).toBe(status);
  });
});

it('a session that cannot be looked up is a failure of the server and not a visitor', async () => {
  const { cookie } = await signIn(mine, 'reader');
  const away = vi.spyOn(application, 'transaction').mockRejectedValueOnce(Object.assign(new Error('planted'), { code: 'ECONNREFUSED' }));
  expect(await ask(cookie, 'GET', 'forgotten')).toMatchObject({ status: 503, answer: { code: 'SERVICE_UNAVAILABLE' } });
  away.mockRestore();
});

it('keeps the trace of a request that is refused', async () => {
  const traceId = newTraceId();
  const response = await fetch(`${url}/api/v1/forgotten`, { headers: { traceparent: `00-${traceId}-00f067aa0ba902b7-01` } });
  expect(await response.json()).toMatchObject({ code: 'SIGN_IN_REQUIRED', traceId });
});
