// A frame of a built file leads to the line of the source, and `trace` prints it.
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { sourceOf } from './source.mjs';
import { timeline } from './trace.mjs';

// One mapping: line 1, column 1 of the built file is line 2, column 3 of app.ts.
const MAP = { version: 3, sources: ['app.ts'], sourcesContent: ['const a = 1;\n  a.missing.slice();\n'], names: [], mappings: 'AACE' };

test('a browser error shows its source line, and says so when the map is missing', (t) => {
  const maps = mkdtempSync(join(tmpdir(), 'maps-'));
  t.after(() => rmSync(maps, { recursive: true, force: true }));
  writeFileSync(join(maps, 'main-AB12.js.map'), JSON.stringify(MAP));
  assert.equal(sourceOf('send main-AB12.js:1:1', maps), 'app.ts:2: a.missing.slice();');
  assert.equal(sourceOf('send main-OTHER.js:1:1', maps), undefined);

  const line = {
    time: '2026-12-25T10:00:00.000Z', level: 'error', event: 'client.report', service: 'web', traceId: 'a'.repeat(32), code: 'CLIENT_UNCAUGHT',
    error: { name: 'TypeError', message: 'x', stack: '    at send (main-AB12.js:1:1)' },
  };
  assert.match(timeline(JSON.stringify(line), 'a'.repeat(32), {}, [], maps), /app\.ts:2: a\.missing\.slice\(\);/);
  assert.match(timeline(JSON.stringify(line), 'a'.repeat(32), {}), /No source map for/);
});

test('a damaged map is named, and the trace and the other frames are still shown', (t) => {
  const maps = mkdtempSync(join(tmpdir(), 'maps-'));
  t.after(() => rmSync(maps, { recursive: true, force: true }));
  writeFileSync(join(maps, 'main-AB12.js.map'), JSON.stringify(MAP));
  writeFileSync(join(maps, 'cut-CD34.js.map'), JSON.stringify(MAP).slice(0, 40));
  writeFileSync(join(maps, 'odd-EF56.js.map'), 'null');
  const failed = (file) =>
    JSON.stringify({
      time: '2026-12-25T10:00:00.000Z', level: 'error', event: 'client.report', service: 'web', traceId: 'a'.repeat(32), code: 'CLIENT_UNCAUGHT',
      error: { name: 'TypeError', message: 'x', stack: `    at send (${file}:1:1)` },
    });
  const out = timeline(['cut-CD34.js', 'odd-EF56.js', 'main-AB12.js'].map(failed).join('\n'), 'a'.repeat(32), {}, [], maps);
  assert.match(out, /3 line\(s\) from web/);
  assert.match(out, /app\.ts:2: a\.missing\.slice\(\);/);
  assert.match(out, /Unusable source map cut-CD34\.js\.map/);
  assert.match(out, /Unusable source map odd-EF56\.js\.map/);
});
