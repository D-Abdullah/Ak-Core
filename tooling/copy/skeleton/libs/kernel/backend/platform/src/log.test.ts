/** The log format: only listed fields, and nothing that looks like a secret or personal data. */
import assert from 'node:assert/strict';
import { test } from 'vitest';
import { SINGLE_TENANT_ID } from '@app/contracts-platform';
import { runInContext } from './context.js';
import { log } from './log.js';

/** The lines that the work writes, parsed. */
function capture(work: () => void): Record<string, unknown>[] {
  const written: string[] = [];
  const write = process.stdout.write.bind(process.stdout);
  process.stdout.write = ((chunk: string) => (written.push(String(chunk)), true)) as typeof process.stdout.write;
  try {
    work();
  } finally {
    process.stdout.write = write;
  }
  return written.map((line) => JSON.parse(line) as Record<string, unknown>);
}

test('a field outside the list is left out and named', () => {
  const [line] = capture(() => log.info({ businessId: 'b1', customerName: 'Jane Roe', body: { card: '4111' } }, 'a.b'));
  assert.equal(line?.businessId, 'b1');
  assert.deepEqual(line?.dropped, ['customerName', 'body']);
  assert.ok(!JSON.stringify(line).includes('Jane'));
});

test('secrets, addresses and numbers are removed from errors and free text; IDs stay', () => {
  const id = '01900000-0000-7000-8000-000000000001';
  // Put together here, so that the secret scanner of the repository does not take the test for a leak.
  const address = ['postgres://app', 'hunter2@db/app'].join(':');
  const error = new Error(
    `insert failed for jane@example.com +49 170 1234567 at ${address} password=hunter2 Bearer abc.def row ${id} Key (email)=(x@y.de)`,
  );
  const [line] = capture(() => log.error({ code: 'INTERNAL_ERROR', error, path: '/a?token=s3cret', detail: 'call 0170 1234567' }, 'a.b'));
  const text = JSON.stringify(line);
  for (const secret of ['jane@', '1234567', 'hunter2', 'abc.def', 's3cret', 'x@y.de']) assert.ok(!text.includes(secret), secret);
  assert.ok(text.includes(id));
  const [kept] = capture(() => log.info({ detail: 'at /repo/node_modules/.pnpm/rxjs@7.8.2/dist/index.js:1:2' }, 'a.b'));
  assert.ok(String(kept?.detail).includes('rxjs@7.8.2/dist/index.js'));
});

test('no way of calling the logger writes text around the list and the cleaner', () => {
  const loose = log as unknown as Record<string, ((...args: unknown[]) => unknown) | undefined>;
  const address = 'jane@example.com';
  const calls: (() => unknown)[] = [
    () => loose.info?.(new Error(`no user ${address}`)),
    () => loose.info?.({}, `user ${address}`),
    () => loose.info?.(`user ${address}`),
    () => loose.info?.({}, 'user.%s', address),
    () => loose.info?.({}, 'user.found', address),
    () => loose.info?.({}, address),
    () => loose.info?.({ event: address, msg: address, time: address, level: address }, 'a.b'),
    () => (loose.child?.({ email: address }) as typeof log | undefined)?.info({}, 'a.b'),
    () => {
      loose.setBindings?.({ email: address });
      log.info({}, 'a.b');
    },
    ...['businessId', 'code', 'method', 'component', 'traceId', 'release', 'language'].map((name) => () => loose.info?.({ [name]: address }, 'a.b')),
  ];
  for (const call of calls) {
    const lines = capture(() => void call());
    assert.ok(!JSON.stringify(lines).includes('jane'), `${String(call)} wrote ${JSON.stringify(lines)}`);
    for (const line of lines) assert.match(String(line.event), /^[a-z_]+(\.[a-z_]+)+$/);
  }
});

test('IDs, times and names of a good line are written as they are', () => {
  const fields = {
    businessId: '20261234567', jobId: 'e1', topic: 'ping.requested', deviceId: '490154203237518', code: 'JOB_FAILED',
    occurredAt: '2026-12-25T10:00:00.000Z', release: '1.2.0+20261225', path: '/api/v1/pings', method: 'GET', status: 200,
  };
  const context = { traceId: 'a'.repeat(32), tenantId: SINGLE_TENANT_ID };
  const [line] = capture(() => runInContext(context, () => log.info(fields, 'job.giveup_failed')));
  const { time, ...rest } = line!;
  assert.ok(Date.parse(String(time)));
  assert.deepEqual(rest, { ...fields, ...context, level: 'info', event: 'job.giveup_failed', service: 'app' });
});
