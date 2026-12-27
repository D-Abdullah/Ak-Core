// The shape of what is sent to the local view. It does not show that the view accepts it.
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { toMetrics, toOtlp, toTraces } from './export-otlp.mjs';

test('lines are grouped by service and keep their trace, level and fields', () => {
  const line = { time: '2026-12-25T10:00:00.000Z', level: 'error', event: 'job.failed', service: 'worker', traceId: 'a'.repeat(32), code: 'JOB_FAILED' };
  const [resource] = toOtlp([line], 'wt').resourceLogs;
  assert.deepEqual(resource.resource.attributes.map((a) => a.value.stringValue), ['worker', 'wt']);
  const [record] = resource.scopeLogs[0].logRecords;
  assert.equal(record.timeUnixNano, `${Date.parse(line.time)}000000`);
  assert.equal(record.severityNumber, 17);
  assert.equal(record.traceId, line.traceId);
  assert.deepEqual(record.attributes, [{ key: 'code', value: { stringValue: 'JOB_FAILED' } }]);
});

test('timed lines become spans and metrics; errors and slow ones are all there', () => {
  const at = (event, ms, more) => ({ time: '2026-12-25T10:00:10.000Z', level: 'info', event, service: 'api', traceId: 'a'.repeat(32), ms, ...more });
  const lines = [
    at('request.done', 900, { method: 'POST', path: '/api/v1/holds/01900000-0000-7000-8000-000000000001', status: 500 }),
    at('db.transaction', 100, { component: 'payment.open', outcome: 'ok' }),
    at('provider.call', 700, { component: 'payment', outcome: 'failed' }),
    at('job.done', 3, { service: 'worker', topic: 'ping.requested' }),
    at('outbox.added', undefined),
  ];
  const spans = toTraces(lines, 'wt').resourceSpans.flatMap((r) => r.scopeSpans[0].spans);
  assert.deepEqual(spans.map((s) => s.name), ['request POST /api/v1/holds/:id', 'transaction payment.open', 'provider payment', 'job ping.requested']);
  const [request, transaction, provider, job] = spans;
  assert.equal(request.status.code, 2);
  assert.equal(provider.status.code, 2);
  // By these times the transaction ran inside the longer provider call; the job hangs under the request.
  assert.equal(transaction.parentSpanId, provider.spanId);
  assert.equal(provider.parentSpanId, request.spanId);
  assert.equal(job.parentSpanId, request.spanId);
  assert.equal(BigInt(request.endTimeUnixNano) - BigInt(request.startTimeUnixNano), 900_000_000n);
  const [api] = toMetrics(lines, 'wt').resourceMetrics;
  const [count, duration] = api.scopeMetrics[0].metrics;
  assert.equal(count.sum.dataPoints.reduce((sum, p) => sum + Number(p.asInt), 0), 3);
  assert.equal(duration.histogram.dataPoints.reduce((sum, p) => sum + Number(p.count), 0), 3);
});

test('twice the requests cost about twice the reads, not four times', () => {
  const reads = (count) => {
    let total = 0;
    const lines = Array.from({ length: count }, (_, i) => {
      const line = { time: '2026-12-25T10:00:10.000Z', level: 'info', event: 'request.done', service: 'api', ms: 5, method: 'GET', path: '/', status: 200 };
      return Object.defineProperty(line, 'traceId', { enumerable: true, get: () => ((total += 1), i.toString(16).padStart(32, '0')) });
    });
    toTraces(lines, 'wt');
    return total;
  };
  const [once_, twice] = [reads(200), reads(400)];
  assert.ok(twice < 3 * once_, `${once_} reads, then ${twice}`);
});

/** Runs the command against a view that answers every signal with `answer(signal)`. */
async function send(t, answer) {
  const view = createServer((request, response) => {
    request.resume().on('end', () => response.end(answer(request.url.slice('/v1/'.length))));
  }).listen(0, '127.0.0.1');
  await once(view, 'listening');
  const cwd = mkdtempSync(join(tmpdir(), 'otlp-'));
  t.after(() => (view.close(), rmSync(cwd, { recursive: true, force: true })));
  const line = { time: '2026-12-25T10:00:00.000Z', level: 'info', event: 'request.done', service: 'api', traceId: 'a'.repeat(32), ms: 5, method: 'GET', path: '/', status: 200 };
  writeFileSync(join(cwd, 'a.log'), [line, { ...line, ms: 6 }, { ...line, ms: 7 }].map((l) => JSON.stringify(l)).join('\n'));
  const script = fileURLToPath(new URL('export-otlp.mjs', import.meta.url));
  return new Promise((done) =>
    execFile(process.execPath, [script, '--url', `http://127.0.0.1:${view.address().port}`, 'a.log'], { cwd }, (error, stdout, stderr) =>
      done({ status: error?.code ?? 0, stdout, stderr }),
    ),
  );
}

test('records that the view rejects are counted and the export fails', async (t) => {
  const partial = { logs: { rejectedLogRecords: '1' }, traces: { rejectedSpans: 2, errorMessage: 'too old' }, metrics: { rejectedDataPoints: '1' } };
  const rejected = await send(t, (signal) => JSON.stringify({ partialSuccess: partial[signal] }));
  assert.equal(rejected.status, 1, rejected.stderr);
  assert.match(rejected.stdout, /log line\(s\): 2 accepted, 1 rejected/);
  assert.match(rejected.stdout, /span\(s\): 1 accepted, 2 rejected \(too old\)/);
  assert.match(rejected.stdout, /data point\(s\): 1 accepted, 1 rejected/);
  // A warning with nothing rejected, an empty answer and `{}` are all full acceptance.
  for (const answer of [JSON.stringify({ partialSuccess: { rejectedSpans: '0', errorMessage: 'careful' } }), '', '{}']) {
    const accepted = await send(t, () => answer);
    assert.equal(accepted.status, 0, accepted.stderr);
    assert.match(accepted.stdout, /3 line\(s\) and 3 span\(s\) sent\./);
  }
});
