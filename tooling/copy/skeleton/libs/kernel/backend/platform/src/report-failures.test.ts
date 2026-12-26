/** A log line, a report or a timing that fails never changes what the work returns or throws. */
import assert from 'node:assert/strict';
import { afterEach, test } from 'vitest';
import { z } from 'zod';
import { newTraceId, SINGLE_TENANT_ID } from '@app/contracts-platform';
import { localErrorTarget, useErrorTarget } from './error-reports.js';
import { JobRegistry, JobRunner } from './jobs.js';
import type { JobSettings } from './jobs.js';
import { log } from './log.js';
import { timed } from './spans.js';

const stdout = process.stdout.write.bind(process.stdout);
const stderr = process.stderr.write.bind(process.stderr);
let notes: string[] = [];

/** Runs the work with a standard output that cannot be written, or with one that collects. */
async function withOutput(broken: boolean, work: () => unknown): Promise<string[]> {
  const written: string[] = [];
  process.stdout.write = ((chunk: string) => {
    if (broken) throw new Error('the output is gone');
    written.push(String(chunk));
    return true;
  }) as typeof process.stdout.write;
  process.stderr.write = ((chunk: string) => (notes.push(String(chunk)), true)) as typeof process.stderr.write;
  try {
    await work();
  } finally {
    process.stdout.write = stdout;
    process.stderr.write = stderr;
  }
  return written;
}

afterEach(() => useErrorTarget(localErrorTarget));

test('a logger that throws keeps the result and the very error of a timed step, and says so once', async () => {
  notes = [];
  const original = new Error('the transaction was refused');
  await withOutput(true, async () => {
    assert.equal(await timed('provider.call', 'payment', async () => 'captured'), 'captured');
    await assert.rejects(
      timed('db.transaction', 'payment.settle', () => Promise.reject(original)),
      (error) => error === original,
    );
    log.error({ code: 'INTERNAL_ERROR' }, 'a.b');
  });
  assert.equal(notes.length, 1, notes.join(''));
});

test('a logger that throws does not stop a job or make it fail', async () => {
  let runs = 0;
  const registry = new JobRegistry();
  registry.register({ topic: 'test', schema: z.unknown(), run: async () => void (runs += 1), giveUp: async () => {} });
  // Only the handling of one job is asked for, so neither a queue nor a database is needed.
  const runner = new JobRunner({} as JobSettings, registry, undefined as never) as unknown as { run(job: object): Promise<void> };
  const job = { id: '1', name: 'test', attemptsMade: 0, data: { tenantId: SINGLE_TENANT_ID, traceId: newTraceId(), payload: {} } };
  await withOutput(true, () => runner.run(job));
  assert.equal(runs, 1);
});

test('an error target whose promise rejects is heard, and the line is written', async () => {
  const unhandled: unknown[] = [];
  const hear = (reason: unknown) => void unhandled.push(reason);
  process.on('unhandledRejection', hear);
  let asked = 0;
  useErrorTarget(async () => {
    await new Promise((resolve) => setImmediate(resolve));
    asked += 1;
    throw new Error('the network is away');
  });
  const lines = await withOutput(false, async () => {
    log.error({ code: 'INTERNAL_ERROR' }, 'a.b');
    log.error({ code: 'INTERNAL_ERROR' }, 'a.b');
    await new Promise((resolve) => setTimeout(resolve, 50));
  });
  process.off('unhandledRejection', hear);
  assert.equal(asked, 2);
  assert.equal(lines.length, 2);
  assert.deepEqual(unhandled, []);
});

test('fields that cannot be read do not throw into the work', async () => {
  await withOutput(false, () =>
    log.error(
      {
        code: 'INTERNAL_ERROR',
        get detail(): string {
          throw new Error('planted');
        },
      },
      'a.b',
    ),
  );
});
