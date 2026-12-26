// Each alert fires for its planted fault and names a runbook that exists; a healthy system fires none.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { firing } from './alerts.mjs';
import { Receiver, SILENT_MS, simulate } from './device-sim.mjs';

const NOW = Date.parse('2026-12-25T12:00:00.000Z');
const at = (secondsAgo, event, fields = {}) => ({ time: new Date(NOW - secondsAgo * 1000).toISOString(), level: 'info', service: 'api', traceId: 'a'.repeat(32), event, ...fields });
const names = (lines, now = NOW) => firing(lines, now).map((alert) => alert.name);

const healthy = [
  at(200, 'outbox.added', { eventId: 'e1' }),
  at(199, 'outbox.published', { eventId: 'e1' }),
  at(198, 'job.started', { jobId: 'e1' }),
  ...Array.from({ length: 40 }, (_, i) => at(i, 'request.done', { status: i ? 200 : 500 })),
  at(3600, 'payment.no_answer', { code: 'PAYMENT_UNKNOWN' }),
];

test('a healthy system fires nothing, also with one server error and an old payment fault', () => {
  assert.deepEqual(names(healthy), []);
});

test('each planted fault fires its own alert, with a runbook that exists', () => {
  const planted = {
    'payment-failed': [at(10, 'payment.no_answer', { code: 'PAYMENT_UNKNOWN' })],
    backlog: [at(120, 'outbox.added', { eventId: 'e2', traceId: 'b'.repeat(32) })],
    'error-rate': [1, 2, 3].map((s) => at(s, 'request.done', { status: 503 })),
  };
  for (const [name, lines] of Object.entries(planted)) {
    const alerts = firing([...healthy, ...lines], NOW);
    assert.deepEqual(alerts.map((a) => a.name), [name]);
    assert.ok(existsSync(alerts[0].runbook), alerts[0].runbook);
  }
  assert.deepEqual(names([1, 2, 3, 4, 5].map((s) => at(s, 'client.report', { code: 'CLIENT_UNCAUGHT' }))), ['error-rate']);
  // Published and never taken is a backlog too; an event of a failed request is not.
  assert.deepEqual(names([at(120, 'outbox.added', { eventId: 'e3' }), at(119, 'outbox.published', { eventId: 'e3' })]), ['backlog']);
  assert.deepEqual(names([at(120, 'outbox.added', { eventId: 'e4' }), at(120, 'request.failed', { status: 400 })]), []);
});

test('a simulated device that stops is silent, and one that goes on is not', async () => {
  let now = NOW;
  const lines = [];
  const write = (text) => lines.push(JSON.parse(text));
  const receiver = new Receiver({ write, now: () => now });
  await simulate({ messages: 6, offline: [0, 0], receive: (m) => receiver.receive(m), write, now: () => now });
  receiver.checkSilence();
  assert.deepEqual(names(lines, now), []);
  now += SILENT_MS + 1000;
  receiver.checkSilence();
  assert.deepEqual(names(lines, now), ['silent-device']);
});

test('the command ends with 1 and names the runbook, with 0 when quiet, with 2 when it read nothing', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'alerts-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const run = (lines) => {
    writeFileSync(join(cwd, 'a.log'), lines.map((l) => JSON.stringify(l)).join('\n'));
    const script = fileURLToPath(new URL('alerts.mjs', import.meta.url));
    return spawnSync(process.execPath, [script, '--now', new Date(NOW).toISOString(), 'a.log'], { cwd, encoding: 'utf8' });
  };
  const fired = run([at(10, 'payment.refund_due', { code: 'PAYMENT_REFUND_DUE' })]);
  assert.equal(fired.status, 1);
  assert.match(fired.stdout, /ALERT payment-failed[^]*Runbook: .*payment-failed\.md/);
  assert.equal(run(healthy).status, 0);
  assert.equal(run([]).status, 2);
});

test('a failed request does not hide an event that was published and never taken', () => {
  const published = [at(120, 'outbox.added', { eventId: 'e5' }), at(119, 'outbox.published', { eventId: 'e5' })];
  assert.deepEqual(names([...published, at(118, 'request.failed', { status: 500 })]), ['backlog']);
  // A failure that came before the event cannot have rolled it back.
  assert.deepEqual(names([at(121, 'request.failed', { status: 400 }), at(120, 'outbox.added', { eventId: 'e6' })]), ['backlog']);
});

test('a failed job takes back only the event that it wrote itself', () => {
  const job = (event, secondsAgo, jobId) => at(secondsAgo, event, { service: 'worker', jobId, attempt: 1 });
  const added = at(120, 'outbox.added', { service: 'worker', eventId: 'e7' });
  // The one job that ran when the event was written failed: the event never existed.
  assert.deepEqual(names([job('job.started', 121, 'a'), added, job('job.failed', 119, 'a')]), []);
  // Another job of the same trace, which ran later, says nothing about it.
  assert.deepEqual(names([added, job('job.started', 62, 'b'), job('job.failed', 61, 'b')]), ['backlog']);
  assert.deepEqual(names([job('job.started', 121, 'a'), added, job('job.done', 119, 'a'), job('job.started', 62, 'b'), job('job.failed', 61, 'b')]), ['backlog']);
  // Neither does the job of another process, nor one of two that ran at once: the lines cannot tell, so it alerts.
  assert.deepEqual(names([job('job.started', 121, 'a'), { ...added, service: 'api' }, job('job.failed', 119, 'a')]), ['backlog']);
  assert.deepEqual(names([job('job.started', 122, 'a'), job('job.started', 121, 'b'), added, job('job.failed', 119, 'a')]), ['backlog']);
  assert.deepEqual(names([added, job('job.failed', 119, 'a')]), ['backlog']);
});

test('lines after the time asked about change nothing, for any of the four alerts', () => {
  const cases = {
    'payment-failed': [[], [at(-30, 'payment.no_answer', { code: 'PAYMENT_UNKNOWN' })]],
    backlog: [[at(120, 'outbox.added', { eventId: 'e8' })], [at(-30, 'outbox.published', { eventId: 'e8' }), at(-31, 'job.started', { jobId: 'e8' })]],
    'silent-device': [[at(10, 'device.silent', { code: 'DEVICE_SILENT', deviceId: 'd1' })], [at(-30, 'device.message', { deviceId: 'd1' })]],
    'error-rate': [[1, 2, 3].map((s) => at(s, 'request.done', { status: 503 })), Array.from({ length: 200 }, () => at(-30, 'request.done', { status: 200 }))],
  };
  for (const [name, [then, later]] of Object.entries(cases)) {
    assert.deepEqual(firing([...then, ...later], NOW), firing(then, NOW), name);
    if (then.length) assert.deepEqual(names(then), [name]);
  }
});

test('lines that cannot be read make the result incomplete, and the text of other programs does not', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'alerts-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const run = (text, file = 'a.log') => {
    writeFileSync(join(cwd, 'a.log'), text);
    const script = fileURLToPath(new URL('alerts.mjs', import.meta.url));
    return spawnSync(process.execPath, [script, '--now', new Date(NOW).toISOString(), file], { cwd, encoding: 'utf8' });
  };
  const good = healthy.map((l) => JSON.stringify(l)).join('\n');
  const cut = run(`${good}\n{"time":"2026-12-25T11:59:59.000Z","level":"warn","event":"payment.no_ans`);
  assert.equal(cut.status, 2);
  assert.match(cut.stdout, /1 line\(s\) could not be read: the result is incomplete/);
  assert.doesNotMatch(cut.stdout, /No alert\. Read/);
  // A record whose time cannot be read cannot be judged either.
  const untimed = run(`${good}\n${JSON.stringify({ ...at(1, 'a.b'), time: 'soon' })}`);
  assert.equal(untimed.status, 2);
  assert.match(untimed.stdout, /1 line\(s\) could not be read/);
  // What fires is still shown.
  const fired = run(`${JSON.stringify(at(10, 'payment.no_answer', { code: 'PAYMENT_UNKNOWN' }))}\n{"time":"2026`);
  assert.equal(fired.status, 1);
  assert.match(fired.stdout, /ALERT payment-failed/);
  assert.match(fired.stdout, /1 line\(s\) could not be read/);
  const others = [
    'postgres-1  | 2026-12-25 11:59:00.000 UTC [1] LOG:  database system is ready',
    'valkey-1    | 1:M 25 Dec 2026 11:59:00.000 * Ready to accept connections',
    'web-1       | {"level":"info","ts":1798200000,"msg":"serving"}',
    'api-1       | { code: 1 }',
    'api-1       | {',
  ];
  const mixed = run(`${others.join('\n')}\n${good}`);
  assert.equal(mixed.status, 0, mixed.stdout);
  const missing = run(good, 'no-such.log');
  assert.equal(missing.status, 2);
  assert.match(missing.stdout, /could not be read/);
});

test('twice the records cost about twice the reads, not four times', () => {
  const reads = (count) => {
    let total = 0;
    const counted = (line) =>
      Object.defineProperties({ ...line }, Object.fromEntries(['event', 'traceId'].map((name) => [name, { enumerable: true, get: () => ((total += 1), line[name]) }])));
    const lines = Array.from({ length: count }, (_, i) => [
      at(120, 'outbox.added', { eventId: `e${i}`, traceId: String(i) }),
      at(120, 'device.silent', { code: 'DEVICE_SILENT', deviceId: `d${i}`, traceId: String(i) }),
    ]).flat();
    firing(lines.map(counted), NOW);
    return total;
  };
  const [once, twice] = [reads(200), reads(400)];
  assert.ok(twice < 3 * once, `${once} reads, then ${twice}`);
});
