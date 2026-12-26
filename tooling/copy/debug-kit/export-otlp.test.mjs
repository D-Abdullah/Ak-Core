// The shape of what is sent to the local view. It does not show that the view accepts it.
import assert from 'node:assert/strict';
import { test } from 'node:test';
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
