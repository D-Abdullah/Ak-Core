// Tests of the F3 rule of records-check.mjs with made-up gate summaries (RC101-R2-06): F3 may be fixed only after a gate on the expected commit with a clean tree.
// Run: node --test records-gate.test.mjs   (AK_RECORDS_CHECK=<file> tests another version of the script). The records are copied to a temporary folder; the repository is not changed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
const REPO = resolve(import.meta.dirname, '../../../../../..'), CHECK = process.env.AK_RECORDS_CHECK ?? join(import.meta.dirname, '../records-check.mjs');
const FILES = ['ai/prep/PROBLEM-REGISTER.md', 'ai/prep/DECISIONS.md', 'ai/prep/reviews/triage-ak-default-1.0.1-final.md', 'design/ak-default/governance/qa-report.md', 'design/ak-default/governance/governance.md', 'design/ak-default/governance/migration.md', 'design/ak-default/components/Popover/README.md', 'design/ak-default/platforms/README.md', '.nvmrc'];
const SHA = 'a'.repeat(40), OTHER = 'b'.repeat(40), LATEST = '{"made-up":"result of the gate"}\n';
const STEPS = ['00-checksums', '01-build-1', '02-build-2', '03-determinism', '04-rebuild-equals-repo', '05-npm-ci-qa', '06-playwright-chromium', '07-typecheck', '08-npm-ci-angular', '09-npm-ci-expo', '10-platforms', '11-qa'];
const summary = ({ head = SHA, dirty = 0, overall = 'PASS', node = '24.23.0', header = node, pin = '24.23.0', fail = '' } = {}) => [`# ds-qa-round 2026-12-22T00:00:00Z head=${head} node=v${header} npm=11.13.0`, '# ds-content=0123456789abcdef (made up)', ...STEPS.map((s) => `${s.padEnd(28)} ${s === fail ? 'FAIL (1)' : 'PASS'}`), `node=${node} pinned=${pin}`, `dirty=${dirty}`, `overall=${overall}`, ''].join('\n');

/** The F3 line of the check, with the records as they are or with F3 written as fixed and the totals corrected. */
function f3(t, { gate, fixed = true, expected = SHA, latest = LATEST }) {
  const root = mkdtempSync(join(tmpdir(), 'records-gate-')); t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const f of FILES) cpSync(join(REPO, f), join(root, f)); const put = (f, text) => { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text); };
  const change = (f, pairs) => { let s = readFileSync(join(root, f), 'utf8'); for (const [a, b] of pairs) { assert.equal(s.split(a).length, 2, `${f}: ${a}`); s = s.replace(a, b); } put(f, s); };
  if (fixed) { change(FILES[2], [['| F3 | minor | Pending, closes with the final gate |', '| F3 | minor | Fixed |'], ['a tool or a text: 25. Closes with the final gate: 1 (F3)', 'a tool or a text: 26. Closes with the final gate: 0 (F3)']]); change(FILES[3], [['25 are fixed, 1 closes with the final gate (F3', '26 are fixed, 0 closes with the final gate (F3']]); }
  put('design/ak-default/qa/results/latest.json', latest); if (gate !== undefined) { put('ai/prep/evidence/ds-1.0.1/final-gate/SUMMARY.txt', gate); put('ai/prep/evidence/ds-1.0.1/final-gate/qa-results/latest.json', LATEST); }
  const r = spawnSync(process.execPath, [CHECK, root, ...(expected ? [expected] : [])], { encoding: 'utf8' }), line = r.stdout.split('\n').find((l) => / RC101-06 F3 is /.test(l)) ?? r.stderr; return { ok: line.startsWith('PASS'), line, out: r.stdout };
}
const accepted = (t, o) => { const r = f3(t, o); assert.ok(r.ok, r.line); return r; }, refused = (t, o, why) => { const r = f3(t, o); assert.ok(!r.ok, `accepted: ${r.line}`); if (why) assert.match(r.line, why); };

test('F3 fixed after a passing gate on the expected commit with a clean tree: accepted, and the totals agree', (t) => { const r = accepted(t, { gate: summary() }); assert.match(r.out, /^PASS RC101-06 the totals of the triage/m); assert.match(r.out, /^PASS RC101-06 the QA report has the same totals/m); });
test('F3 pending without a gate, or with one that does not count: accepted', (t) => { accepted(t, { fixed: false, expected: '' }); accepted(t, { fixed: false, gate: summary({ head: OTHER }) }); });
test('F3 fixed without a gate: refused', (t) => refused(t, {}));
test('F3 fixed after a gate on another commit: refused', (t) => refused(t, { gate: summary({ head: OTHER }) }, /not the expected commit/));
test('F3 fixed, and nobody says which commit is expected: refused', (t) => refused(t, { gate: summary(), expected: '' }, /no expected commit given/));
test('F3 fixed after a gate on a changed tree: refused, also when it says PASS', (t) => { refused(t, { gate: summary({ dirty: 1, overall: 'DRAFT-PASS' }) }); refused(t, { gate: summary({ dirty: 1 }) }, /tree not clean/); });
test('F3 fixed after a gate with another Node version: refused', (t) => refused(t, { gate: summary({ node: '24.16.0' }) }, /not the pinned Node/));
test('RC101-R3-08: F3 fixed after a gate whose header names another Node version than its end: refused', (t) => refused(t, { gate: summary({ header: '24.16.0' }) }, /not the pinned Node/));
test('RC101-R3-08: F3 fixed after a gate that names a wrong version everywhere, also as its pin: refused', (t) => refused(t, { gate: summary({ node: '24.16.0', pin: '24.16.0' }) }, /not the pinned Node/));
test('RC101-R3-08: F3 fixed after a gate with a step of another name, or in another order: refused', (t) => { refused(t, { gate: summary().replace(/^11-qa /m, '11-unrelated ') }, /steps missing/); refused(t, { gate: summary().replace(/^(01-build-1.*\n)(02-build-2.*\n)/m, '$2$1') }, /steps missing/); });
test('F3 fixed after a mixed summary: refused', (t) => {
  refused(t, { gate: summary({ head: OTHER }) + summary() }); refused(t, { gate: summary() + summary({ head: OTHER, dirty: 1, overall: 'DRAFT-PASS' }) }); // two runs in one file
  refused(t, { gate: summary({ fail: '11-qa' }) }, /steps missing/); refused(t, { gate: summary().replace(/^11-qa.*\n/m, '') }, /steps missing/); refused(t, { gate: `${summary()}overall=FAIL\n` }); refused(t, { gate: summary().replace(/^dirty=.*\n/m, '') });
});
test('F3 fixed with another latest.json than the one of the gate: refused', (t) => refused(t, { gate: summary(), latest: '{"old":true}\n' }, /latest\.json is not the result/));
