/**
 * The path of a browser error into the log: nothing typed or secret gets through, too large and too many are
 * refused, and what could not be sent waits and is sent later.
 */
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import express from 'express';
import { test } from 'vitest';
import {
  CLIENT_BODY_LIMIT,
  CLIENT_QUEUE_MAX,
  ClientQueue,
  SINGLE_TENANT_ID,
  clientBatchSchema,
  safeFrames,
  safeMessage,
  toClientEvent,
} from '@app/contracts-platform';
import type { ClientBatch, ClientInfo, Report } from '@app/contracts-platform';
import { clientLogs } from './client-logs.js';
import type { ClientLogLimits } from './client-logs.js';
import { log } from './log.js';

const TRACE = 'a'.repeat(32);
const info: ClientInfo = { release: '1.2.0', device: 'phone', browser: 'Chrome 130', language: 'ar' };
const report: Report = { code: 'CLIENT_UNCAUGHT', traceId: TRACE, page: '/', online: true };
const event = toClientEvent(report, 1000)!;
type LogLine = Record<string, unknown> & { error?: { stack: string } };
const batch = (events: unknown[], extra: object = {}) => JSON.stringify({ ...info, sentAt: 3000, events, ...extra });

/**
 * Runs the address alone, posts to it and returns the statuses and the log lines. `at` sets the clock of the
 * budgets and `wall` the time of day, which is the same when not given; `realClocks` leaves the address its own.
 */
async function post(
  requests: { body: string; headers?: Record<string, string>; at?: number; wall?: number; before?: () => unknown }[],
  limits?: ClientLogLimits,
  tenantOf = () => SINGLE_TENANT_ID,
  realClocks = false,
) {
  let clock = 0;
  let day = 0;
  const handler = realClocks ? clientLogs(tenantOf, limits) : clientLogs(tenantOf, limits, () => clock, () => day);
  const app = express().use('/logs', handler);
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/logs`;
  const lines: string[] = [];
  const write = process.stdout.write.bind(process.stdout);
  process.stdout.write = ((chunk: string) => (lines.push(String(chunk)), true)) as typeof process.stdout.write;
  const statuses: number[] = [];
  try {
    for (const { body, headers, at, wall, before } of requests) {
      clock = at ?? Date.now();
      day = wall ?? clock;
      await before?.();
      const response = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body });
      statuses.push(response.status);
    }
  } finally {
    process.stdout.write = write;
    server.close();
  }
  return { statuses, text: lines.join(''), lines: lines.map((line) => JSON.parse(line) as LogLine) };
}

test('a message is kept only when the browser wrote it, and without what was looked up', () => {
  assert.equal(safeMessage("Cannot read properties of undefined (reading 'Jane Roe')"), 'Cannot read properties of undefined');
  assert.equal(safeMessage('this.items.map is not a function'), 'this.items.map is not a function');
  for (const typed of ['no user Jane Roe', 'Unexpected token, "0170 1234567" is not valid JSON', 'card 4111111111111111 is not a function']) {
    assert.equal(safeMessage(typed), undefined, typed);
  }
});

test('a stack keeps names and positions, never the message, the address or a query', () => {
  const stack = 'Error: secret line\n    at Jane (x.js:1:1)\n    at App.send (https://shop.example/main-AB.js?token=s3cret:10:200)\n    at https://shop.example/chunk.js:2:3';
  assert.deepEqual(safeFrames(stack, 'secret line\n    at Jane (x.js:1:1)'), ['App.send main-AB.js:10:200', 'chunk.js:2:3']);
});

test('a secret or typed text of an error never reaches the log', async () => {
  const error = Object.assign(new TypeError('user jane@example.com typed hunter2'), {
    stack: 'TypeError: user jane@example.com typed hunter2\n    at send (http://x/main.js:1:2)',
    customerName: 'Jane Roe',
  });
  const line = toClientEvent({ ...report, error, component: 'Jane Roe', steps: ['click Button', 'click Jane Roe typed this'] }, 1000);
  const { statuses, text, lines } = await post([{ body: batch([line]) }]);
  assert.deepEqual(statuses, [204]);
  for (const secret of ['jane', 'Jane', 'hunter2']) assert.ok(!text.includes(secret), secret);
  assert.equal(lines[0]?.service, 'web');
  assert.equal(lines[0]?.code, 'CLIENT_UNCAUGHT');
  assert.equal(lines[0]?.level, 'error');
  assert.equal(lines[0]?.traceId, TRACE);
  assert.match(lines[0]?.error?.stack ?? '',/send \(main\.js:1:2\)/);
});

test('the address trusts no field: an unknown one, a free message or a wrong value is refused', async () => {
  const wrong = [
    batch([{ ...event, service: 'api' }]),
    batch([{ ...event, name: 'Error', message: 'whatever a caller likes' }]),
    batch([{ ...event, code: 'INTERNAL_ERROR' }]),
    batch([{ ...event, traceId: 'x\nforged' }]),
    batch([event], { level: 'error' }),
    batch([]),
    'not json',
  ];
  const { statuses, lines } = await post(wrong.map((body) => ({ body })));
  assert.deepEqual(statuses, wrong.map(() => 400));
  assert.deepEqual(lines.map((l) => l.event), ['client.refused']);
  // A query is not refused: the server removes it itself before its check, and it never reaches the log.
  const query = await post([{ body: batch([{ ...event, page: '/?q=secret' }]) }]);
  assert.deepEqual([query.statuses, query.lines[0]?.page], [[204], '/']);
  assert.ok(!query.text.includes('secret'));
});

test('too large, compressed and another content type are refused', async () => {
  const { statuses } = await post([
    { body: 'x'.repeat(CLIENT_BODY_LIMIT + 1) },
    { body: batch([event]), headers: { 'content-encoding': 'gzip' } },
    { body: batch([event]), headers: { 'content-type': 'text/plain' } },
    { body: batch(Array.from({ length: 11 }, () => event)) },
  ]);
  assert.deepEqual(statuses, [413, 400, 400, 400]);
});

test('too many requests are refused, for one address and for all together', async () => {
  const limits = { source: { burst: 2, perMinute: 1 }, all: { burst: 3, perMinute: 1 } };
  const from = (address: string) => ({ body: batch([event]), headers: { 'x-forwarded-for': `10.9.9.9, ${address}` } });
  const { statuses, text, lines } = await post(['a', 'a', 'a', 'b', 'c'].map(from), limits);
  assert.deepEqual(statuses, [204, 204, 429, 204, 429]);
  assert.equal(lines.filter((l) => l.event === 'client.refused').length, 1);
  assert.ok(!text.includes('10.9.9.9'));
});

test('lines wait without a connection, survive a reload and are sent later in groups', async () => {
  let stored: string | null = null;
  let online = false;
  let clock = 1000;
  const sent: ClientBatch[] = [];
  const queue = () =>
    new ClientQueue({
      info,
      load: () => stored,
      save: (text) => (stored = text),
      send: async (body) => {
        if (!online) return 0;
        sent.push(JSON.parse(body) as ClientBatch);
        return 204;
      },
      now: () => (clock += 1),
    });

  const first = queue();
  for (let i = 0; i < CLIENT_QUEUE_MAX + 5; i += 1) first.add({ ...report, code: 'CLIENT_API_FAILED', status: 500, path: `p${i}` });
  assert.equal(first.add({ ...report, code: 'CLIENT_API_FAILED', status: 500, path: 'p54' }), undefined, 'a repeat');
  assert.equal(await first.flush(), false);
  assert.equal(first.waiting, CLIENT_QUEUE_MAX);

  const later = queue();
  assert.equal(later.waiting, CLIENT_QUEUE_MAX);
  online = true;
  while (await later.flush());
  assert.equal(sent.flatMap((b) => b.events).length, CLIENT_QUEUE_MAX);
  assert.ok(sent.every((b) => b.events.length <= 10));
  assert.equal(sent[0]?.events[0]?.path, 'p5', 'the oldest were dropped');
});

test('lines dropped in one visit are reported once a send works', async () => {
  const sent: ClientBatch[] = [];
  let status = 0;
  const queue = new ClientQueue({
    info,
    load: () => '{broken',
    save: () => {
      throw new Error('storage is full');
    },
    send: async (body) => (status && sent.push(JSON.parse(body) as ClientBatch), status),
    now: () => 1000,
  });
  for (let i = 0; i < CLIENT_QUEUE_MAX + 2; i += 1) queue.add({ ...report, path: `p${i}`, code: 'CLIENT_API_FAILED', status: i });
  status = 204;
  while (await queue.flush());
  const note = sent.flatMap((b) => b.events).find((e) => e.code === 'CLIENT_LINES_DROPPED');
  assert.equal(note?.count, 2);
});

test('a batch that the server calls wrong is thrown away, one that it cannot take now is kept', async () => {
  for (const [status, left] of [[400, 0], [429, 1], [500, 1]] as const) {
    const queue = new ClientQueue({ info, load: () => null, save: () => undefined, send: async () => status, now: () => 1 });
    queue.add(report);
    await queue.flush();
    assert.equal(queue.waiting, left, String(status));
  }
});

test('a flood from many addresses stays a small part of the log, and later there is room again', async () => {
  const frame = `${'f'.repeat(50)} ${'m'.repeat(50)}.js:1234567:1234567`;
  const full = { ...event, name: 'TypeError', frames: Array(8).fill(frame), steps: Array(10).fill('click SegmentedControl') };
  const body = batch(Array(10).fill(full));
  assert.ok(body.length < CLIENT_BODY_LIMIT);
  const flood = Array.from({ length: 700 }, (_, i) => ({
    body,
    at: Math.floor((i * 60_000) / 700),
    headers: { 'x-forwarded-for': `2001:db8:${i.toString(16)}::1` },
  }));
  const minute = await post(flood);
  // The API keeps 30 MB of log. All clients together may write 100 kB of it in one minute.
  assert.ok(Buffer.byteLength(minute.text) <= 100_000, `${Buffer.byteLength(minute.text)} bytes in one minute`);
  assert.ok(minute.statuses.includes(204) && minute.statuses.includes(429));
  const later = await post([...flood.map((request) => ({ ...request, at: 0 })), { body, at: 60_000, headers: { 'x-forwarded-for': '10.0.0.1' } }]);
  assert.equal(later.statuses.at(-1), 204);
});

/** Ten events of the longest kind that a client may send in one batch. */
function fullBatch() {
  const frame = `${'f'.repeat(50)} ${'m'.repeat(50)}.js:1234567:1234567`;
  const body = batch(Array(10).fill({ ...event, name: 'TypeError', frames: Array(8).fill(frame), steps: Array(10).fill('click SegmentedControl') }));
  assert.ok(body.length > 0.8 * CLIENT_BODY_LIMIT && body.length <= CLIENT_BODY_LIMIT, `${body.length}`);
  return body;
}

test('one address that uses its full share for ten minutes takes nothing from another', async () => {
  const body = fullBatch();
  const from = (address: string, at: number) => ({ body, at, headers: { 'x-forwarded-for': address } });
  const requests = Array.from({ length: 10 }, (_, minute) => [
    ...Array.from({ length: 30 }, (__, i) => from('10.0.0.1', minute * 60_000 + i * 1900)),
    from('10.0.0.2', minute * 60_000 + 58_000),
  ]).flat();
  const { statuses } = await post(requests);
  const other = statuses.filter((_, i) => i % 31 === 30);
  assert.deepEqual(other, Array(10).fill(204));
  const greedy = statuses.filter((status, i) => i % 31 !== 30 && status === 204).length;
  assert.ok(greedy >= 10 && greedy <= 13, `${greedy} batches of the first address`);
});

test('addresses that take all they can get leave room for a quiet one', { timeout: 30_000 }, async () => {
  const body = fullBatch();
  const from = (address: string, at: number, text = body) => ({ body: text, at, headers: { 'x-forwarded-for': address } });
  // Ten ordinary lines, from an address that was quiet: a new one every ten seconds.
  const report = batch(Array(10).fill(event));
  // Each new address has one batch like a quiet one, so those of the greedy take the first minutes.
  for (const [count, settled] of [[3, 1], [8, 5]] as const) {
    const requests = Array.from({ length: 10 }, (_, minute) =>
      [
        ...Array.from({ length: 20 }, (__, i) => Array.from({ length: count }, (___, n) => from(`10.0.0.${n + 1}`, minute * 60_000 + i * 2900))).flat(),
        ...Array.from({ length: 6 }, (__, i) => from(`10.0.${minute + 1}.${i}`, minute * 60_000 + 5000 + i * 10_000, report)),
      ].toSorted((a, b) => a.at - b.at),
    ).flat();
    const { statuses } = await post(requests);
    const quiet = statuses.filter((_, i) => requests[i]!.body === report);
    assert.deepEqual(quiet.slice(settled * 6), Array((10 - settled) * 6).fill(204), `the quiet ones, beside ${count}`);
    // The greedy are slowed down, not shut out.
    assert.ok(statuses.filter((status, i) => requests[i]!.body === body && status === 204).length >= 10);
  }
});

test('a path that the format does not take costs no line: it is cut or covered', async () => {
  const long = `api/v1/${'part/'.repeat(30)}end`;
  const cases: [path: string, written: string][] = [
    ['api/v1/pings', 'api/v1/pings'],
    ['api/v1/reports/summary.pdf', 'api/v1/reports/_'],
    ['api/v1/users/jane.roe@example.com/pings', 'api/v1/users/_/pings'],
    ['api/v1/pings%3Ftoken%3Dabc', 'api/v1/pings'],
    ['api/v1/pings?token=abc', 'api/v1/pings'],
    ['api/v1/pings#token=abc', 'api/v1/pings'],
    ['api/v1/caf\u00e9', 'api/v1/_'],
    [long, `api/v1/${'part/'.repeat(14)}_`],
    ['x'.repeat(200), '_'],
    ['', '_'],
  ];
  const lines = cases.map(([path]) => toClientEvent({ ...report, code: 'CLIENT_API_FAILED', status: 500, page: path, path }, 1000));
  assert.deepEqual(lines.map((line) => line?.path), cases.map(([, written]) => written));
  assert.deepEqual(lines.map((line) => line?.page), cases.map(([, written]) => written));
  assert.ok(lines.every((line) => line!.path!.length <= 80));
  const { statuses } = await post([{ body: batch(lines) }]);
  assert.deepEqual(statuses, [204]);
});

test('a time or a value over its limit is capped, and the line is kept', () => {
  const line = toClientEvent({ ...report, code: 'CLIENT_API_SLOW', ms: 7_200_000, value: 9_000_000 }, 1000);
  assert.deepEqual([line?.ms, line?.value], [3_600_000, 3_600_000]);
});

test('a release with a slash or a space does not lose every batch', async () => {
  for (const [release, written] of [['release/1.2 beta', 'release-1.2-beta'], ['x'.repeat(60), 'x'.repeat(40)], ['', 'unknown'], ['1.2.0+7', '1.2.0+7']]) {
    const sent: string[] = [];
    const queue = new ClientQueue({ info: { ...info, release: release! }, load: () => null, save: () => undefined, send: async (body) => (sent.push(body), 204), now: () => 1000 });
    queue.add(report);
    await queue.flush();
    const { statuses, lines } = await post([{ body: sent[0]! }]);
    assert.deepEqual(statuses, [204], release);
    assert.equal(lines[0]?.release, written);
  }
});

/** An invented secret with a slash in it: what follows the slash must go as well. */
const CANARY = ['demo', 'CanaryTail'].join('/');
const WITH_QUERY = [
  `api/v1/pings?token=${CANARY}`,
  `api/v1/pings#token=${CANARY}`,
  `api/v1/pings;token=${CANARY}`,
  `api/v1/pings%3Ftoken=${CANARY}`,
  `api/v1/pings%3ftoken=${CANARY}`,
  `api/v1/pings%23token=${CANARY}`,
  `api/v1/pings%3Btoken=${CANARY}`,
  `api/v1/pings%3btoken=${CANARY}`,
  `api/v1/pings%253Ftoken=${CANARY}`,
  `api/v1/pings%25253ftoken=${CANARY}`,
];

test('the whole query goes before a path is cut into parts, however its first sign is written', () => {
  const read = (path: string) => toClientEvent({ ...report, page: path, path }, 1000);
  for (const written of WITH_QUERY) {
    const line = read(written);
    assert.deepEqual([line?.page, line?.path], ['api/v1/pings', 'api/v1/pings'], written);
    assert.equal(read(line!.path!)?.path, line!.path, 'a second pass changes nothing');
  }
  assert.equal(read(`https://example.test/pings%3Ftoken=${CANARY}`)?.path, 'https://_/pings');
});

test('the server cleans a raw batch itself, by the same rules, and refuses no line for a limit', async () => {
  const raw = (extra: object) => ({ ...event, ...extra });
  const events = [
    raw({ page: 'reports/summary.pdf', path: `api/v1/${'part/'.repeat(30)}end` }),
    raw({ ms: 7_200_000.6, value: 9_000_000 }),
    raw({ ms: 1.5 }),
    ...WITH_QUERY.slice(0, 7).map((path) => raw({ page: path, path })),
  ];
  const { statuses, text, lines } = await post([{ body: batch(events, { release: 'release/1.2 beta' }) }]);
  assert.deepEqual(statuses, [204]);
  assert.ok(!text.includes('CanaryTail'), 'no part of a query');
  assert.deepEqual([lines[0]?.page, lines[0]?.path], ['reports/_', `api/v1/${'part/'.repeat(14)}_`]);
  assert.deepEqual([lines[1]?.ms, lines[1]?.value, lines[2]?.ms], [3_600_000, 3_600_000, 2]);
  assert.ok(lines.every((line) => line.release === 'release-1.2-beta'));
});

test('the server hides a secret before it cuts or covers anything, whatever a client sends', async () => {
  const events = [
    { ...event, page: 'reset/password%3D/CanaryTail', path: 'reset/password%20:%20/CanaryTail' },
    { ...event, path: `${'long-part/'.repeat(5)}token:CanaryTail${'x'.repeat(40)}` },
  ];
  const releases = ['1.0 token=CanaryTail', `${'x'.repeat(30)} password: CanaryTail`];
  const { statuses, text } = await post(releases.map((release) => ({ body: batch(events, { release }) })));
  assert.deepEqual(statuses, [204, 204]);
  assert.ok(!/canary/i.test(text), text);
});

test('the server covers no wrong shape, unknown field or wrong type', async () => {
  const long = 'x'.repeat(200);
  const wrong = [
    batch([{ ...event, page: 5 }]),
    batch([{ ...event, page: null }]),
    batch([{ ...event, path: null }]),
    batch([{ ...event, ms: '3' }]),
    batch([{ ...event, ms: -1 }]),
    batch([{ ...event, value: -1 }]),
    batch([{ ...event, path: long, extra: 1 }]),
    batch([event], { release: 5 }),
    batch([event], { release: 'a/b', extra: 1 }),
    batch(Array.from({ length: 11 }, () => ({ ...event, path: long }))),
    batch([null]),
    batch([[event]]),
    JSON.stringify([JSON.parse(batch([event])) as unknown]),
    JSON.stringify({ ...info, sentAt: 3000, events: { 0: event } }),
  ];
  const { statuses } = await post(wrong.map((body, i) => ({ body, headers: { 'x-forwarded-for': `10.0.1.${i}` } })));
  assert.deepEqual(statuses, wrong.map(() => 400));
});

test('the schema itself takes no release, path or amount outside its limits', () => {
  const good = JSON.parse(batch([event])) as ClientBatch;
  assert.ok(clientBatchSchema.safeParse(good).success);
  for (const release of ['', 'a/b', 'a b', 'x'.repeat(41)]) assert.ok(!clientBatchSchema.safeParse({ ...good, release }).success, release);
  for (const extra of [{ path: 'a.b' }, { page: 'x'.repeat(81) }, { ms: 3_600_001 }, { value: 3_600_001 }]) {
    assert.ok(!clientBatchSchema.safeParse({ ...good, events: [{ ...event, ...extra }] }).success, JSON.stringify(extra));
  }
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

test('a wall clock that jumps back costs nobody a line, and the log keeps the time of day', async () => {
  const real = Date.now;
  let back = 0;
  Date.now = () => real() - back;
  try {
    const one = (address: string, jump: number) => ({ body: batch([event]), headers: { 'x-forwarded-for': address }, before: () => (back = jump) });
    const hour = 3_600_000;
    const { statuses, lines } = await post([one('a', 0), one('b', hour), one('c', hour), one('a', 0)], undefined, undefined, true);
    assert.deepEqual(statuses, [204, 204, 204, 204]);
    assert.ok(Date.parse(lines[1]!.occurredAt as string) < real() - hour / 2);
    // What a limit gives back comes with the time that passes: an empty budget fills while the day stands back.
    const little = { source: { burst: 10, perMinute: 1 }, all: { burst: 1, perMinute: 6000 } };
    const later = () => new Promise((resolve) => setTimeout(resolve, 100, (back = hour)));
    const drained = await post([one('a', 0), { body: batch([event]), before: later }], little, undefined, true);
    assert.deepEqual(drained.statuses, [204, 204]);
  } finally {
    Date.now = real;
  }
});

test('a clock of the budgets that goes back makes no debt and gives no credit twice', async () => {
  const limits = { source: { burst: 100, perMinute: 1 }, all: { burst: 2, perMinute: 1 } };
  const at = (time: number) => ({ body: batch([event]), at: time });
  const { statuses } = await post([600_000, 0, 0, 600_000, 660_000, 660_000].map(at), limits);
  assert.deepEqual(statuses, [204, 204, 429, 429, 204, 429]);
});

test('only so many addresses are remembered: the oldest is forgotten first', { timeout: 60_000 }, async () => {
  const once = { burst: 1, perMinute: 1 };
  const many = { burst: 1e9, perMinute: 1 };
  const from = (address: string) => ({ body: batch([event]), at: 0, headers: { 'x-forwarded-for': address } });
  const others = Array.from({ length: 1000 }, (_, i) => `10.1.${i >> 8}.${i & 255}`);
  const { statuses } = await post(['a', 'a', ...others, 'a'].map(from), { source: once, all: many, bytes: many });
  assert.deepEqual([statuses[0], statuses[1], statuses.at(-1)], [204, 429, 204]);
});

test('the largest batch that a client may send is accepted, however it writes its numbers', async () => {
  const short = fullBatch().replaceAll('"at":1000', '"at":8e12,"ms":3e6,"value":1e-6,"count":1e5');
  // The 100 steps share the room that is left, so that every character of the body counts.
  let room = CLIENT_BODY_LIMIT - short.length - 100 * ' x'.length;
  const body = short.replaceAll('click SegmentedControl', () => {
    const more = Math.min(room, 39);
    room -= more;
    return `click SegmentedControl x${'x'.repeat(more)}`;
  });
  assert.equal(body.length, CLIENT_BODY_LIMIT);
  assert.deepEqual((await post([{ body, at: 0 }, { body, at: 60_000 }])).statuses, [204, 204]);
});

test('a batch refused for everybody costs its address nothing', async () => {
  const size = 3000;
  const limits: ClientLogLimits = {
    source: { burst: 100, perMinute: 1 },
    all: { burst: 100, perMinute: 1 },
    sourceBytes: { burst: size, perMinute: 1 },
    bytes: { burst: size, perMinute: size },
  };
  const from = (address: string, count: number, at: number) => ({ body: batch(Array(count).fill(event)), at, headers: { 'x-forwarded-for': address } });
  // The first takes most of the common budget; the second is refused by it, and accepted once it is full again.
  const { statuses } = await post([from('a', 4, 0), from('b', 4, 0), from('b', 4, 1), from('b', 4, 60_000)], limits);
  assert.deepEqual(statuses, [204, 429, 429, 204]);
});

test('addresses of one network of version 6 share one limit', async () => {
  const limits = { source: { burst: 1, perMinute: 1 }, all: { burst: 100, perMinute: 1 } };
  const from = (address: string) => ({ body: batch([event]), at: 0, headers: { 'x-forwarded-for': address } });
  const same = ['2001:db8:1:2::1', '2001:DB8:1:2:ffff::9', '[2001:0db8:0001:0002::7]', '2001:db8:1:2:3:4:5.6.7.8'];
  const other = ['2001:db8:1:3::1', '10.0.0.1', '10.0.0.2', '::ffff:10.0.0.3', '::ffff:10.0.0.1'];
  const { statuses } = await post([...same, ...other].map(from), limits);
  assert.deepEqual(statuses, [204, 429, 429, 429, 204, 204, 204, 204, 429]);
});

test('a tenant that cannot be told stops neither the process nor the line', async () => {
  const nobody = () => {
    throw new Error('not signed in');
  };
  const { statuses, lines } = await post([{ body: batch([event]) }, { body: batch([event]) }], undefined, nobody);
  assert.deepEqual(statuses, [204, 204]);
  assert.deepEqual(lines.map((line) => [line.event, line.tenantId, line.traceId]), Array(2).fill(['client.report', null, TRACE]));
});

test('a failure while a batch is written is answered, and the next batch still works', async () => {
  const write = log.error;
  let calls = 0;
  log.error = ((...args: Parameters<typeof write>) => {
    if (++calls === 1) throw new Error('the disk is full');
    write(...args);
  }) as typeof write;
  try {
    const { statuses } = await post([{ body: batch([event]) }, { body: batch([event]) }]);
    assert.deepEqual(statuses, [500, 204]);
  } finally {
    log.error = write;
  }
});

test('an ID that a user sees is always recorded, once', () => {
  const queue = new ClientQueue({ info, load: () => null, save: () => undefined, send: async () => 0, now: () => 1000 });
  const failed: Report = { ...report, code: 'CLIENT_API_FAILED', path: 'pings', status: 0 };
  const [b, c] = ['b'.repeat(32), 'c'.repeat(32)];
  assert.ok(queue.add(failed));
  assert.equal(queue.add({ ...failed, traceId: b }), undefined, 'the same failure again');
  assert.equal(queue.add({ ...failed, traceId: b }, true)?.traceId, b, 'and now its ID is shown');
  assert.equal(queue.add({ ...failed, traceId: b }, true), undefined, 'it is recorded already');
  assert.equal(queue.add({ ...failed, traceId: c }, true)?.traceId, c);
  assert.equal(queue.add(failed, true), undefined, 'recorded before it was shown');
});
