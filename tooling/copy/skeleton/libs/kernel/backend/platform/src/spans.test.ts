/** Timed steps write one line each, and errors reach the adapter as cleaned fields only. */
import assert from 'node:assert/strict';
import { afterEach, test } from 'vitest';
import { localErrorTarget, useErrorTarget, type ErrorReport } from './error-reports.js';
import { log } from './log.js';
import { timed } from './spans.js';

/** The lines that the work writes, parsed. */
async function capture(work: () => unknown): Promise<Record<string, unknown>[]> {
  const written: string[] = [];
  const write = process.stdout.write.bind(process.stdout);
  process.stdout.write = ((chunk: string) => (written.push(String(chunk)), true)) as typeof process.stdout.write;
  try {
    await work();
  } finally {
    process.stdout.write = write;
  }
  return written.map((line) => JSON.parse(line) as Record<string, unknown>);
}

afterEach(() => useErrorTarget(localErrorTarget));

test('a timed step writes its time and outcome, and keeps the result and the error', async () => {
  const lines = await capture(async () => {
    assert.equal(await timed('provider.call', 'payment', async () => 7), 7);
    await assert.rejects(timed('db.transaction', 'payment.open', async () => Promise.reject(new Error('no'))), /no/);
  });
  assert.deepEqual(
    lines.map((line) => [line.event, line.component, line.outcome]),
    [['provider.call', 'payment', 'ok'], ['db.transaction', 'payment.open', 'failed']],
  );
  for (const line of lines) assert.equal(typeof line.ms, 'number');
});

test('an error reaches the target cleaned and without unlisted fields; other levels do not', async () => {
  const reports: ErrorReport[] = [];
  useErrorTarget((report) => reports.push(report));
  await capture(() => {
    log.warn({ code: 'FRAMEWORK_WARNING' }, 'a.b');
    log.error({ code: 'INTERNAL_ERROR', error: new Error('no user jane@example.com'), customerName: 'Jane Roe' }, 'a.b');
  });
  assert.equal(reports.length, 1);
  assert.equal(reports[0]?.code, 'INTERNAL_ERROR');
  assert.match(String(reports[0]?.traceId), /^[0-9a-f]{32}$/);
  assert.ok(!/jane|Jane/.test(JSON.stringify(reports)));
});

test('a target that fails breaks neither the work nor the log line', async () => {
  useErrorTarget(() => {
    throw new Error('the tool is down');
  });
  const lines = await capture(() => log.error({ code: 'INTERNAL_ERROR' }, 'a.b'));
  assert.equal(lines.length, 1);
});
