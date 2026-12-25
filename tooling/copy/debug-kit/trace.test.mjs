// `trace` and `errors` on stored sample logs: a good story, broken lines, chains that stop, and the first
// failure.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { loadCatalogue } from './catalogue.mjs';
import { report } from './errors.mjs';
import { missingParts, parse, read, story } from './logs.mjs';
import { timeline } from './trace.mjs';

const catalogue = await loadCatalogue();
const data = (name) => read([fileURLToPath(new URL(`testdata/${name}`, import.meta.url))]);
const ONE = '1'.repeat(32);

test('a good story is one timeline without a failure or a gap, also found by the record', () => {
  const out = timeline(data('good.log'), ONE, catalogue);
  assert.match(out, /6 line\(s\) from api, worker/);
  assert.match(out, /No line reports a failure/);
  assert.doesNotMatch(out, /Missing|>>/);
  assert.equal(story(parse(data('good.log')).lines, 'b1').length, 6);
});

test('broken lines and lines of another format are counted, not guessed', () => {
  const { lines, broken, other } = parse(data('broken.log'));
  assert.deepEqual([lines.length, broken, other], [5, 1, 2]);
  assert.match(timeline(data('broken.log'), '2'.repeat(32), catalogue), /1 broken line/);
});

test('a chain that stops is named: not published, no server line, job without end', () => {
  const { lines } = parse(data('broken.log'));
  const missing = (digit) => missingParts(story(lines, digit.repeat(32))).join(' ');
  assert.match(missing('2'), /e2 \(ping.requested\) was written but never published/);
  assert.match(missing('3'), /no server line/);
  assert.match(missing('4'), /started and did not end/);
});

test('both sides stand in time order and the first failure is marked and explained', () => {
  const out = timeline(data('failed.log'), '5'.repeat(32), catalogue);
  const marked = out.split('\n').filter((line) => line.startsWith('>> '));
  assert.equal(marked.length, 1);
  assert.match(marked[0], /api .*request.failed .*INTERNAL_ERROR/);
  // A warning about a habit is not the first failure, and the page's line comes after the server's.
  assert.ok(out.indexOf('framework.warn') < out.indexOf('>> '));
  assert.ok(out.indexOf('>> ') < out.indexOf('CLIENT_API_FAILED'));
  assert.match(out, /at PingService.create/);
  assert.match(out, /First step: Open the trace/);
  assert.match(out, /web +\* error client.report/);
});

test('nothing found is said, and control characters of a line are not passed on', () => {
  assert.match(timeline(data('good.log'), 'f'.repeat(32), catalogue), /^No line with/);
  const hostile = JSON.stringify({ level: 'error', time: '2026-12-25T10:00:00Z', service: 'web', event: 'client.report', traceId: 't', page: '\u001b[2J' });
  assert.ok(!timeline(hostile, 't', catalogue).includes('\u001b'));
});

test('errors lists what is new since the last run', () => {
  const first = report(data('failed.log'), 0, catalogue);
  assert.match(first.text, /1 x INTERNAL_ERROR api request.failed/);
  assert.match(first.text, /1 x CLIENT_API_FAILED web/);
  assert.equal(report(data('failed.log'), first.newest, catalogue).text, 'Nothing new.');
});
