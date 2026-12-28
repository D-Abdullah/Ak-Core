/**
 * Who may do what with the pings, with people of two tenants who are signed in: the tenant comes from the session, as
 * in the running API, and goes on into the job. ping.tenant.test.ts looks at the same wall without any sign-in.
 */
import { randomUUIDv7 } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { tenantIdSchema } from '@app/contracts-platform';
import { pingListSchema, pingSchema } from '@app/contracts-ping';
import { signInForTest, type Role, type TestPerson } from '@app/platform';
import { startTestSystem, until } from './ping.testkit.js';

const [here, there] = [tenantIdSchema.parse(randomUUIDv7()), tenantIdSchema.parse(randomUUIDv7())];

let system: Awaited<ReturnType<typeof startTestSystem>>;
beforeAll(async () => {
  system = await startTestSystem();
});
afterAll(async () => {
  await system?.close();
});

const person = (role: Role | 'unknown', tenantId = here) => signInForTest(system.connections, role, tenantId);
const ask = (headers: Record<string, string>, method: string, label?: string) =>
  fetch(`${system.apiUrl}/api/v1/pings`, {
    method,
    headers: { ...headers, 'content-type': 'application/json' },
    ...(label && { body: JSON.stringify({ label }) }),
  });
const listed = async ({ headers }: TestPerson) => pingListSchema.parse(await (await ask(headers, 'GET')).json()).items;

/** One row for each address: what each kind of caller gets. */
const RIGHTS = [
  { method: 'GET', visitor: 401, reader: 200, editor: 200, unknown: 403 },
  { method: 'POST', label: 'a check', visitor: 401, reader: 403, editor: 201, unknown: 403 },
];

describe('the rights of each role', () => {
  it.each(RIGHTS.flatMap((row) => (['visitor', 'reader', 'editor', 'unknown'] as const).map((role) => ({ ...row, role, status: row[role] }))))(
    '$method pings as $role: $status',
    async ({ method, label, role, status }) => {
      const headers = role === 'visitor' ? { 'sec-fetch-site': 'same-origin' } : (await person(role)).headers;
      expect((await ask(headers, method, label)).status).toBe(status);
    },
  );
});

it('a ping stays in the tenant of the person who asked, from the session into the job', async () => {
  const [anna, basim] = [await person('editor', here), await person('editor', there)];
  const annas = pingSchema.parse(await (await ask(anna.headers, 'POST', 'of anna')).json());
  const basims = pingSchema.parse(await (await ask({ ...basim.headers, 'x-test-tenant': here, 'x-tenant-id': here }, 'POST', 'of basim')).json());
  expect((await listed(anna)).map(({ id }) => id)).not.toContain(basims.id);
  expect((await listed(basim)).map(({ id }) => id)).toEqual([basims.id]);

  await system.startWorker();
  const done = async (who: TestPerson, id: string) => (await listed(who)).some((ping) => ping.id === id && ping.status === 'done');
  await until(async () => (await done(anna, annas.id)) && (await done(basim, basims.id)));
  expect((await listed(basim)).map(({ id }) => id)).toEqual([basims.id]);
});
