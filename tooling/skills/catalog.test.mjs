// Tests of catalog.mjs. They write only in temporary folders.
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { CATALOG, render } from './catalog.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const text = readFileSync(join(REPO, CATALOG), 'utf8');
const SOURCES = ['VERSION', '.claude/settings.json', 'tooling/skills/map.json', 'tooling/claude/project/skills',
  'tooling/evals/routing', 'tooling/tools/README.md', 'docs/spec/tool-inspection-2026-12.md'];

/** A copy of the sources of the catalog, to change one of them. */
function copy(t) {
  const root = mkdtempSync(join(tmpdir(), 'ak-catalog-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const path of SOURCES) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    cpSync(join(REPO, path), join(root, path), { recursive: true });
  }
  return root;
}

test('the catalog says what exists', () => {
  assert.ok(render(text) === text, 'run node tooling/skills/catalog.mjs');
});

test('a second run changes nothing', () => {
  const once = render(text.replace('| VERIFIED |', '| PLANNED |'));
  assert.equal(render(once), once);
  assert.equal(once, text);
});

test('a skill that is gone is no longer VERIFIED', (t) => {
  const root = copy(t);
  rmSync(join(root, 'tooling/claude/project/skills/ak-debug/SKILL.md'));
  const out = render(text, root);
  assert.notEqual(out, text);
  assert.match(out, /^\| `ak-debug` \| PLANNED \| — \|/m);
  assert.match(out, /^\| `systematic-debugging` \|.*\| PLANNED \| `ak-debug\/SKILL\.md` \|$/m);
});

test('without a measurement nothing is VERIFIED', (t) => {
  const root = copy(t);
  writeFileSync(join(root, 'tooling/evals/routing/README.md'), 'not measured\n');
  assert.match(render(text, root), /: 0 `VERIFIED`, 47 `IMPLEMENTED`/);
});

test('a skill that only the owner starts is IMPLEMENTED', () => {
  assert.match(text, /^\| `ak-sync` \| IMPLEMENTED \| only when the owner types it \|/m);
});

test('the counts of the catalog', () => {
  assert.match(text, /^The catalog holds \*\*273\*\* specialist entries: P0 76, P1 132, P2 and P3 65 /m);
});
