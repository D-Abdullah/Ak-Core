/**
 * Two tenants on one database: neither sees or changes the rows of the other, from the request to the job.
 */
import { randomUUIDv7 } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { newTraceId, tenantIdSchema } from '@app/contracts-platform';
import type { TenantId } from '@app/contracts-platform';
import { pingListSchema, pingSchema } from '@app/contracts-ping';
import type { Ping } from '@app/contracts-ping';
import { currentContext, runInContext, tenantRows, TenantResolver } from '@app/platform';
import { PingRow } from './ping.entity.js';
import { PingService } from './ping.service.js';
import { startTestSystem, until } from './ping.testkit.js';

const anna = tenantIdSchema.parse(randomUUIDv7());
const basim = tenantIdSchema.parse(randomUUIDv7());

/** Only for this test: the running apps never take the tenant from the caller. */
class HeaderTenant extends TenantResolver {
  resolve(request: { headers: Record<string, unknown> }): TenantId {
    return tenantIdSchema.parse(request.headers['x-test-tenant']);
  }
}

let system: Awaited<ReturnType<typeof startTestSystem>>;
let annas: Ping;
let basims: Ping;

beforeAll(async () => {
  system = await startTestSystem(new HeaderTenant());
  annas = await create(anna, 'of anna');
  basims = await create(basim, 'of basim');
});

afterAll(async () => {
  await system?.close();
});

async function create(tenant: TenantId, label: string): Promise<Ping> {
  const response = await fetch(`${system.apiUrl}/api/v1/pings`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-test-tenant': tenant },
    body: JSON.stringify({ label }),
  });
  return pingSchema.parse(await response.json());
}

async function listed(tenant: TenantId): Promise<Ping[]> {
  const response = await fetch(`${system.apiUrl}/api/v1/pings`, { headers: { 'x-test-tenant': tenant } });
  return pingListSchema.parse(await response.json()).items;
}

describe('one tenant', () => {
  it('sees its own pings and none of another tenant', async () => {
    expect((await listed(anna)).map((ping) => ping.id)).toEqual([annas.id]);
    expect((await listed(basim)).map((ping) => ping.id)).toEqual([basims.id]);
  });

  it('cannot finish the ping of another tenant', async () => {
    const pings = system.api.get(PingService, { strict: false });
    await runInContext({ tenantId: basim, traceId: newTraceId() }, () => pings.complete(annas.id));

    expect((await listed(anna))[0]?.status).toBe('pending');
  });

  it('keeps its tenant from the request into the job', async () => {
    const tenantsSeen: string[] = [];
    const worker = await system.startWorker();
    const pings = worker.get(PingService, { strict: false });
    const complete = pings.complete.bind(pings);
    pings.complete = (id) => {
      tenantsSeen.push(`${id}:${currentContext().tenantId}`);
      return complete(id);
    };
    await until(async () => (await listed(anna))[0]?.status === 'done' && (await listed(basim))[0]?.status === 'done');

    expect(tenantsSeen.sort()).toEqual([`${annas.id}:${anna}`, `${basims.id}:${basim}`].sort());
    const rows = await system.dataSource.getRepository(PingRow).find();
    expect(rows.map((row) => row.tenantId).sort()).toEqual([anna, basim].sort());
  });

  it('cannot reach another tenant by naming it in a condition or a change', async () => {
    const as = <Result>(tenant: TenantId, work: () => Result) => runInContext({ tenantId: tenant, traceId: newTraceId() }, work);
    const rows = () => tenantRows(system.dataSource.manager, PingRow);
    const before = await system.dataSource.getRepository(PingRow).findOneByOrFail({ id: annas.id });

    // Basim names Anna in the condition: still only his own rows are searched.
    const reached = await as(basim, () => rows().update({ id: annas.id, tenantId: anna } as never, { label: 'taken' }));
    expect(reached).toBe(0);
    // Anna's change carries Basim: the row stays hers.
    await as(anna, () => rows().update({ id: annas.id }, { label: 'moved?', tenantId: basim } as never));

    const after = await system.dataSource.getRepository(PingRow).findOneByOrFail({ id: annas.id });
    expect(after.tenantId).toBe(before.tenantId);
    expect(after.label).toBe('moved?');
  });

  it('gets health answers without any tenant', async () => {
    expect((await fetch(`${system.apiUrl}/health/live`)).status).toBe(200);
    expect((await fetch(`${system.apiUrl}/health/ready`)).status).toBe(200);
  });

  it('cannot reach tenant data without a tenant at all', async () => {
    await expect(system.api.get(PingService, { strict: false }).list()).rejects.toThrow('No work context');
  });
});
