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
