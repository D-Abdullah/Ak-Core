/**
 * Who may do what with the stock, over HTTP and as the user of the application: allowed and refused, own
 * tenant and other tenant, and what a session is worth. A new address of this module gets a row in RIGHTS.
 */
import { randomUUIDv7 } from 'node:crypto';
import { Module } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { newTraceId, tenantIdSchema } from '@app/contracts-platform';
import type { TenantId } from '@app/contracts-platform';
import {
  buildRegistry,
  callerOf,
  changeMember,
  configureHttp,
  currentActor,
  emptyTestDatabase,
  endSessions,
  FrameworkLog,
  openSession,
  openTestApplication,
  PlatformModule,
  runInContext,
  SESSION_COOKIE,
  sessionDatabase,
  settingsDatabase,
  signInAgain,
  signInForTest,
  type DatabaseParts,
  type Role,
  type TestPerson,
} from '@app/platform';
import { stockDatabase } from './stock.entity.js';
import { StockApiModule } from './stock.module.js';
import { stockSettings } from './stock.settings.js';

/** With the right that an address for changing members will need, so that `changeMember` runs as the application here. */
const memberChanges: DatabaseParts = { ...sessionDatabase, rights: { ...sessionDatabase.rights, members: ['SELECT', 'UPDATE (role, active)'] } };
const DATABASES = [settingsDatabase, memberChanges, stockDatabase];
const mine = tenantIdSchema.parse(randomUUIDv7());
const other = tenantIdSchema.parse(randomUUIDv7());

let owner: DataSource;
let application: DataSource;
let api: INestApplication;
let url: string;

beforeAll(async () => {
  const database = process.env.TEST_DATABASE_URL;
  if (!database) throw new Error('TEST_DATABASE_URL is not set. Run the tests with: docker compose run --rm --build tools');
  owner = await emptyTestDatabase(database, ...DATABASES);
  application = await openTestApplication(database, ...DATABASES);
  @Module({ imports: [PlatformModule.forRoot(application, buildRegistry(stockSettings)), StockApiModule] })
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

type Headers = Record<string, string>;
const signIn = (tenantId: TenantId, role: Role | 'unknown') => signInForTest({ owner, application }, role, tenantId);
/** Runs the work in the tenant of a person, as a request of theirs would. */
const inTenantOf = <Result>({ tenantId }: TestPerson, work: () => Result): Result => runInContext({ tenantId, traceId: newTraceId() }, work);

async function ask(headers: Headers, method: string, path: string, body?: object) {
  const response = await fetch(`${url}/api/v1/${path}`, {
    method,
    headers: { 'idempotency-key': randomUUIDv7(), ...headers, ...(body && { 'content-type': 'application/json' }) },
    ...(body && { body: JSON.stringify(body) }),
  });
  const { traceId, ...answer } = (await response.json()) as { traceId?: string; id?: string; code?: string };
  return { status: response.status, traceId, answer };
}

const ITEM = { quantity: 1, priceMinor: 100, currency: 'EGP' };
/** An item and a running hold of it, made by an editor of the tenant. */
async function fixture(tenantId: TenantId): Promise<{ item: string; free: string; hold: string }> {
  const { headers } = await signIn(tenantId, 'editor');
  const made = async (path: string, body: object) => (await ask(headers, 'POST', path, body)).answer.id ?? 'none';
  const item = await made('stock/items', ITEM);
  return { item, free: await made('stock/items', ITEM), hold: await made('stock/holds', { itemId: item }) };
}
type Fixture = Awaited<ReturnType<typeof fixture>>;

interface Row extends Record<Role | 'visitor' | 'unknown', number> {
  method: string;
  path: (have: Fixture) => string;
  body?: (have: Fixture) => object;
  /** It names a row, so it can name one of another tenant. */
  names?: true;
}
/** One row for each address: what each kind of caller gets. */
const RIGHTS: Row[] = [
  { method: 'GET', path: ({ item }) => `stock/items/${item}`, names: true, visitor: 401, reader: 200, editor: 200, unknown: 403 },
  { method: 'POST', path: () => 'stock/items', body: () => ITEM, visitor: 401, reader: 403, editor: 201, unknown: 403 },
  { method: 'POST', path: () => 'stock/holds', body: ({ free }) => ({ itemId: free }), names: true, visitor: 401, reader: 403, editor: 201, unknown: 403 },
  { method: 'POST', path: ({ hold }) => `stock/holds/${hold}/payment`, names: true, visitor: 401, reader: 403, editor: 201, unknown: 403 },
];

const NAMED = RIGHTS.map((row) => ({ ...row, name: row.path({ item: ':item', free: ':item', hold: ':hold' }) }));

describe('the rights of each role', () => {
  const cells = NAMED.flatMap((row) => (['visitor', 'reader', 'editor', 'unknown'] as const).map((role) => ({ ...row, role, status: row[role] })));
  it.each(cells)('$method $name as $role: $status', async ({ method, path, body, role, status }) => {
    const headers = role === 'visitor' ? { 'sec-fetch-site': 'same-origin' } : (await signIn(mine, role)).headers;
    const have = await fixture(mine);
    expect((await ask(headers, method, path(have), body?.(have))).status).toBe(status);
  });

  it('are asked before the body is looked at', async () => {
    const { headers } = await signIn(mine, 'reader');
    expect((await ask(headers, 'POST', 'stock/items', { wrong: true })).status).toBe(403);
  });
});

describe('a row of another tenant', () => {
  it.each(NAMED.filter(({ names }) => names))('gets the same answer as a row that does not exist: $method $name', async ({ method, path, body }) => {
    const { headers } = await signIn(mine, 'editor');
    const theirs = await fixture(other);
    const nothing = { item: randomUUIDv7(), free: randomUUIDv7(), hold: randomUUIDv7() };
    const [foreign, missing] = [await ask(headers, method, path(theirs), body?.(theirs)), await ask(headers, method, path(nothing), body?.(nothing))];
    expect(foreign.status).toBe(404);
    expect([foreign.status, foreign.answer]).toEqual([missing.status, missing.answer]);
  });

  it('stays closed when the caller names the other tenant', async () => {
    const { headers } = await signIn(mine, 'editor');
    const { item } = await fixture(other);
    const named = { ...headers, 'x-tenant-id': other, 'x-test-tenant': other };
    expect((await ask(named, 'GET', `stock/items/${item}?tenantId=${other}`)).status).toBe(404);
  });
});

describe('a session', () => {
  /** 404 for whoever is signed in, 401 for a visitor. */
  const read = async (headers: Headers) => (await ask(headers, 'GET', `stock/items/${randomUUIDv7()}`)).status;

  it.each([
    ['was ended', 'UPDATE sessions SET revoked_at = now() WHERE member_id = $1'],
    ['has run out', "UPDATE sessions SET expires_at = now() - interval '1 second' WHERE member_id = $1"],
    ['belongs to somebody who was removed', 'UPDATE members SET active = false WHERE id = $1'],
  ])('opens nothing from the next request on when it %s', async (_, change) => {
    const { id, headers } = await signIn(mine, 'reader');
    expect(await read(headers)).toBe(404);
    await owner.query(change, [id]);
    expect(await ask(headers, 'GET', `stock/items/${randomUUIDv7()}`)).toMatchObject({ status: 401, answer: { code: 'SIGN_IN_REQUIRED' } });
  });

  it('has a token that nobody guesses, and ends after half a day at the latest', async () => {
    const person = await signIn(mine, 'reader');
    const token = await inTenantOf(person, () => openSession(application.manager, person.id));
    expect(Buffer.from(token, 'base64url')).toHaveLength(32);
    const [{ hours }] = await owner.query("SELECT max(extract(epoch FROM expires_at - now()) / 3600)::float AS hours FROM sessions WHERE member_id = $1", [person.id]);
    expect(hours).toBeGreaterThan(11);
    expect(hours).toBeLessThanOrEqual(12);
  });

  it('ends in every browser of its person at a sign-out, and for nobody else', async () => {
    const [leaves, stays] = [await signIn(mine, 'reader'), await signIn(mine, 'reader')];
    const phone = await signInAgain(application, leaves);
    expect([await read(leaves.headers), await read(phone), await read(stays.headers)]).toEqual([404, 404, 404]);
    const caller = await callerOf(application, phone.cookie.slice(SESSION_COOKIE.length + 1), newTraceId());
    await runInContext(caller!, () => endSessions(application.manager, currentActor().id));
    expect([await read(leaves.headers), await read(phone), await read(stays.headers)]).toEqual([401, 401, 404]);
  });

  it('that was taken before its person was removed does not come back with the person', async () => {
    const person = await signIn(mine, 'reader');
    expect(await inTenantOf(person, () => changeMember(application.manager, person.id, { active: false }))).toBe(true);
    expect(await read(person.headers)).toBe(401);
    await inTenantOf(person, () => changeMember(application.manager, person.id, { active: true }));
    expect(await read(person.headers)).toBe(401);
    expect(await read(await signInAgain(application, person))).toBe(404);
  });

  it('ends when its person gets another role, and the next one has that role', async () => {
    const person = await signIn(mine, 'editor');
    await inTenantOf(person, () => changeMember(application.manager, person.id, { role: 'reader' }));
    expect(await read(person.headers)).toBe(401);
    expect((await ask(await signInAgain(application, person), 'POST', 'stock/items', ITEM)).status).toBe(403);
  });

  it('is not ended, and nobody is changed, from another tenant', async () => {
    const [stranger, person] = [await signIn(other, 'editor'), await signIn(mine, 'editor')];
    expect(await inTenantOf(stranger, () => changeMember(application.manager, person.id, { role: 'reader', active: false }))).toBe(false);
    expect((await ask(person.headers, 'POST', 'stock/items', ITEM)).status).toBe(201);
  });

  it('ends together with the change of its person or not at all', async () => {
    const person = await signIn(mine, 'editor');
    const both = application.transaction(async (manager) => {
      await inTenantOf(person, () => changeMember(manager, person.id, { role: 'reader' }));
      throw new Error('planted');
    });
    await expect(both).rejects.toThrow('planted');
    expect((await ask(person.headers, 'POST', 'stock/items', ITEM)).status).toBe(201);
  });

  it('gets the new role from the next request on, also when the role was changed by hand', async () => {
    const { id, headers } = await signIn(mine, 'editor');
    await owner.query("UPDATE members SET role = 'reader' WHERE id = $1", [id]);
    expect((await ask(headers, 'POST', 'stock/items', ITEM)).status).toBe(403);
  });

  it('of nobody opens nothing', async () => {
    for (const token of ['', 'x', 'a'.repeat(43), 'a'.repeat(64)]) expect(await read({ cookie: `${SESSION_COOKIE}=${token}` })).toBe(401);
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
  ])('is not used for a change that comes from %s', async (_, from: Headers, status) => {
    const { cookie } = (await signIn(mine, 'editor')).headers;
    const headers = Object.fromEntries(Object.entries(from).map(([name, value]) => [name, value === 'own' ? url : value]));
    expect((await ask({ ...headers, cookie }, 'POST', 'stock/items', ITEM)).status).toBe(status);
  });

  // Two look-ups stand behind a request: the session, then the person. When the database is away in either, a
  // visitor would be the wrong answer: the page would sign everybody out.
  it.each([
    ['session', 0],
    ['person', 1],
  ])('whose %s cannot be looked up is a failure of the server and not a visitor', async (_, before) => {
    const { headers } = await signIn(mine, 'reader');
    const run = application.manager.transaction.bind(application.manager) as (...work: unknown[]) => Promise<unknown>;
    let calls = 0;
    const away = vi.spyOn(application.manager, 'transaction').mockImplementation(((...work: unknown[]) =>
      calls++ === before ? Promise.reject(Object.assign(new Error('planted'), { code: 'ECONNREFUSED' })) : run(...work)) as never);
    const answer = await ask(headers, 'GET', `stock/items/${randomUUIDv7()}`);
    away.mockRestore();
    expect(answer).toMatchObject({ status: 503, answer: { code: 'SERVICE_UNAVAILABLE' } });
  });
});

it('keeps the trace of a request that is refused', async () => {
  const traceId = newTraceId();
  const response = await fetch(`${url}/api/v1/stock/items/${randomUUIDv7()}`, { headers: { traceparent: `00-${traceId}-00f067aa0ba902b7-01` } });
  expect(await response.json()).toMatchObject({ code: 'SIGN_IN_REQUIRED', traceId });
});
