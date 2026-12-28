/**
 * The limits of a client line, as the page applies them and the schema holds them. The same rules on the side of
 * the server are tested with the log address, in client-logs.test.ts.
 */
import assert from 'node:assert/strict';
import { test } from 'vitest';
import { CLIENT_BATCH_MAX, ClientQueue, boundedBatch, clientBatchSchema, toClientEvent } from '@app/contracts-platform';
import type { ClientBatch, ClientInfo, Report } from '@app/contracts-platform';

const TRACE = 'a'.repeat(32);
const info: ClientInfo = { release: '1.2.0', device: 'phone', browser: 'Chrome 130', language: 'ar' };
const report: Report = { code: 'CLIENT_UNCAUGHT', traceId: TRACE, page: '/', online: true };
const event = toClientEvent(report, 1000)!;

test('a time or a value over its limit is capped, and the line is kept', () => {
  const line = toClientEvent({ ...report, code: 'CLIENT_API_SLOW', ms: 7_200_000, value: 9_000_000 }, 1000);
  assert.deepEqual([line?.ms, line?.value], [3_600_000, 3_600_000]);
});

test('the schema itself takes no release, path or amount outside its limits', () => {
  const good: ClientBatch = { ...info, sentAt: 3000, events: [event] };
  assert.ok(clientBatchSchema.safeParse(good).success);
  for (const release of ['', 'a/b', 'a b', 'x'.repeat(41)]) assert.ok(!clientBatchSchema.safeParse({ ...good, release }).success, release);
  for (const extra of [{ path: 'a.b' }, { page: 'x'.repeat(81) }, { ms: 3_600_001 }, { value: 3_600_001 }]) {
    assert.ok(!clientBatchSchema.safeParse({ ...good, events: [{ ...event, ...extra }] }).success, JSON.stringify(extra));
  }
});

test('a list of too many events is not cleaned, only refused', () => {
  const events = (count: number) => (boundedBatch({ events: Array(count).fill({ path: 'a.b' }) }) as { events: { path: string }[] }).events;
  assert.equal(events(CLIENT_BATCH_MAX)[0]?.path, '_');
  assert.equal(events(CLIENT_BATCH_MAX + 1)[0]?.path, 'a.b');
});

test('a path of very many parts is read once, and cut between parts as before', () => {
  const read = (path: string) => toClientEvent({ ...report, path }, 1000)?.path;
  const start = performance.now();
  assert.equal(read(Array(4096).fill('a').join('/')), `${'a/'.repeat(39)}_`);
  assert.equal(read('a/'.repeat(50_000)), `${'a/'.repeat(39)}_`);
  assert.ok(performance.now() - start < 2000, 'far under the 20 seconds of a join for each part');
  const a = (n: number) => 'a'.repeat(n);
  assert.deepEqual(
    // Only the start of a very long text is read: what follows it is not looked at.
    [a(80), a(81), `${a(78)}/b`, `${a(78)}/bc`, `${a(79)}/b`, `${'.'.repeat(3000)}/ok`].map(read),
    [a(80), '_', `${a(78)}/b`, `${a(78)}/_`, '_', '_'],
  );
});

test('a missing or empty page or path raises no error in the code that reports errors', () => {
  for (const missing of [undefined, null]) {
    const line = toClientEvent({ ...report, page: missing as unknown as string, path: missing as unknown as string }, 1000);
    assert.equal(line?.page, '_');
  }
});

test('two failures on paths that are written alike are two failures, and the path as it was stays here', async () => {
  let stored = '';
  const sent: string[] = [];
  const queue = new ClientQueue({ info, load: () => null, save: (text) => (stored = text), send: async (body) => (sent.push(body), 204), now: () => 1000 });
  const failed = (path: string, traceId = TRACE) => queue.add({ ...report, code: 'CLIENT_API_FAILED', status: 500, path, traceId });
  assert.ok(failed('r/a.pdf'));
  assert.ok(failed('r/b.pdf', 'b'.repeat(32)), 'another file');
  assert.equal(failed('r/a.pdf'), undefined, 'the same file again');
  assert.equal(failed('r/a.pdf?since=2'), undefined, 'and with a query, which is no part of the path');
  await queue.flush();
  assert.equal((JSON.parse(sent[0]!) as ClientBatch).events.length, 2);
  assert.ok(!`${stored}${sent.join('')}`.includes('pdf'));
});
