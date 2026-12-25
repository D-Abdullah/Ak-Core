// The shape of what is sent to the local view. It does not show that the view accepts it.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toOtlp } from './export-otlp.mjs';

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
