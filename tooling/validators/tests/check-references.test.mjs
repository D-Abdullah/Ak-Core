// Tests for tooling/validators/check-references.mjs (node:test, no dependencies; Node >= 22).
// Run: node --test 'tooling/validators/tests/*.test.mjs'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const checker = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'check-references.mjs');
const fence = '```';

const run = (files) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-refs-'));
  for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), text);
  const r = spawnSync(process.execPath, [checker, '--root', dir, '--strict-ids'], { encoding: 'utf8' });
  fs.rmSync(dir, { recursive: true, force: true });
  return { status: r.status, summary: JSON.parse(r.stdout.split('\n')[0]), out: r.stdout };
};

const defined = '| FR-001 | A defined requirement |\n\nSee FR-001.\n';

test('IDs inside example fences are exempt and counted in the summary', () => {
  const doc = `${defined}\n${fence}yaml example\nrequirementRefs: [FR-031, FR-032]\n${fence}\n\n${fence}json example\n{ "scope": "FR-088" }\n${fence}\n`;
  const r = run({ 'a.md': doc });
  assert.equal(r.status, 0, r.out);
  assert.equal(r.summary.exampleReferencesExempted, 3);
  assert.equal(r.summary.unresolvedIdReferences, 0);
  assert.doesNotMatch(r.out, /UNRESOLVED-ID/);
});

test('IDs in ordinary fences and prose are still reported', () => {
  const doc = `${defined}\n${fence}yaml\nrequirementRefs: [FR-031]\n${fence}\n\nProse cites FR-099.\n`;
  const r = run({ 'a.md': doc });
  assert.equal(r.status, 1);
  assert.equal(r.summary.exampleReferencesExempted, 0);
  assert.equal(r.summary.unresolvedIdReferences, 2);
  assert.match(r.out, /UNRESOLVED-ID a\.md:\d+ FR-031/);
  assert.match(r.out, /UNRESOLVED-ID a\.md:\d+ FR-099/);
});

test('the example flag ends with its fence', () => {
  const doc = `${defined}\n${fence}yaml example\nx: FR-031\n${fence}\n\nAfter the fence FR-032 is real text.\n`;
  const r = run({ 'a.md': doc });
  assert.equal(r.status, 1);
  assert.equal(r.summary.exampleReferencesExempted, 1);
  assert.match(r.out, /UNRESOLVED-ID a\.md:\d+ FR-032/);
});
