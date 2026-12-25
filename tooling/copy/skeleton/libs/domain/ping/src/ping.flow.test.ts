/**
 * The whole way of a ping through real PostgreSQL and Valkey: request, database, outbox, queue, job, result.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { INestApplicationContext } from '@nestjs/common';
import { newTraceId, problemSchema, SINGLE_TENANT_ID, toTraceparent } from '@app/contracts-platform';
import { pingIdSchema, pingListSchema, pingSchema } from '@app/contracts-ping';
import { runInContext } from '@app/platform';
import { PingService } from './ping.service.js';
import { startTestSystem, until } from './ping.testkit.js';

let system: Awaited<ReturnType<typeof startTestSystem>>;
let worker: INestApplicationContext;
const lines: { event: string; traceId: string; tenantId: string | null }[] = [];

beforeAll(async () => {
  const write = process.stdout.write.bind(process.stdout);
  vi.spyOn(process.stdout, 'write').mockImplementation((chunk, ...rest) => {
    const text = String(chunk);
    if (text.startsWith('{"level"')) {
      lines.push(JSON.parse(text));
      return true;
    }
    return write(chunk, ...(rest as []));
  });
  system = await startTestSystem();
  worker = await system.startWorker();
});

afterAll(async () => {
  await system?.close();
  vi.restoreAllMocks();
});

function post(body: string, traceId: string): Promise<Response> {
  return fetch(`${system.apiUrl}/api/v1/pings`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', traceparent: toTraceparent(traceId) },
    body,
  });
}

async function listed() {
  return pingListSchema.parse(await (await fetch(`${system.apiUrl}/api/v1/pings`)).json()).items;
}

describe('a ping', () => {
  it('is processed by the worker under the trace ID of its request', async () => {
    const traceId = newTraceId();
    const response = await post(JSON.stringify({ label: 'flow check' }), traceId);
    expect(response.status).toBe(201);
    expect(response.headers.get('traceparent')).toContain(traceId);
    const { id } = pingSchema.parse(await response.json());

    const done = await until(async () => (await listed()).find((ping) => ping.id === id && ping.status === 'done'));
    expect(done.traceId).toBe(traceId);
    expect(done.processedAt).not.toBeNull();

    const events = await until(async () => {
      const names = lines.filter((line) => line.traceId === traceId).map((line) => line.event);
      return names.includes('job.done') && names;
    });
    expect(events).toEqual(
      expect.arrayContaining(['ping.created', 'request.done', 'outbox.published', 'job.started', 'ping.finished', 'job.done']),
    );
  });

  it('is marked failed when the job fails at every attempt', async () => {
    const broken = vi.spyOn(worker.get(PingService, { strict: false }), 'complete').mockRejectedValue(new Error('planted'));
    const traceId = newTraceId();
    const { id } = pingSchema.parse(await (await post(JSON.stringify({ label: 'will fail' }), traceId)).json());

    await until(async () => (await listed()).find((ping) => ping.id === id && ping.status === 'failed'), 25000);
    expect(broken).toHaveBeenCalledTimes(5);
    expect(lines.filter((line) => line.traceId === traceId && line.event === 'job.failed')).toHaveLength(5);
    broken.mockRestore();
  });
});

describe('a ping and its event', () => {
  it('are saved together or not at all', async () => {
    // Makes the commit of a new ping fail, after both rows have been written.
    await system.dataSource.query(`
      CREATE FUNCTION refuse() RETURNS trigger LANGUAGE plpgsql AS 'BEGIN RAISE EXCEPTION ''planted''; END';
      CREATE CONSTRAINT TRIGGER refuse AFTER INSERT ON pings DEFERRABLE INITIALLY DEFERRED
        FOR EACH ROW EXECUTE FUNCTION refuse()`);
    const traceId = newTraceId();
    try {
      expect((await post(JSON.stringify({ label: 'never' }), traceId)).status).toBe(500);
      const events: unknown[] = await system.dataSource.query('SELECT 1 FROM outbox_events WHERE trace_id = $1', [traceId]);
      expect(events).toEqual([]);
    } finally {
      await system.dataSource.query('DROP TRIGGER refuse ON pings; DROP FUNCTION refuse()');
    }
  });

  it('change nothing when the event is delivered again', async () => {
    const traceId = newTraceId();
    const { id } = pingSchema.parse(await (await post(JSON.stringify({ label: 'once' }), traceId)).json());
    const done = await until(async () => (await listed()).find((ping) => ping.id === id && ping.status === 'done'));

    const pings = worker.get(PingService, { strict: false });
    const tenantId = SINGLE_TENANT_ID;
    await runInContext({ tenantId, traceId }, () => pings.complete(pingIdSchema.parse(id)));
    await runInContext({ tenantId, traceId }, () => pings.fail(pingIdSchema.parse(id)));
    expect((await listed()).find((ping) => ping.id === id)).toEqual(done);
  });
});

describe('a refused request', () => {
  it.each([
    ['an empty label', JSON.stringify({ label: '  ' })],
    ['a NUL character', JSON.stringify({ label: 'a\u0000b' })],
    ['an unknown field', JSON.stringify({ label: 'a', tenantId: 'other' })],
    ['broken JSON', '{"label":'],
  ])('with %s gets a problem with its trace ID and saves nothing', async (_name, body) => {
    const before = await listed();
    const traceId = newTraceId();
    const response = await post(body, traceId);

    expect(response.status).toBe(400);
    expect(response.headers.get('content-type')).toContain('application/problem+json');
    expect(problemSchema.parse(await response.json())).toMatchObject({ code: 'REQUEST_INVALID', traceId });
    expect(await listed()).toEqual(before);
    await until(async () => lines.some((line) => line.traceId === traceId && line.event === 'request.failed'));
  });
});
