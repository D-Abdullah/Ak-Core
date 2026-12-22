// Tests of the F3 rule of records-check.mjs with made-up gate summaries (RC101-R2-06): F3 may be fixed only after a gate on the expected commit with a clean tree. At the end: tests of its rules for the decisions and the known limit (RC101-R4-03, 06, 07).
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

/** The F3 line of the check, with the records as they are (F3 is fixed since the final gate of 2026-12-22) or with F3 written as pending and the totals of that time. */
function f3(t, { gate, fixed = true, expected = SHA, latest = LATEST }) {
  const root = mkdtempSync(join(tmpdir(), 'records-gate-')); t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const f of FILES) cpSync(join(REPO, f), join(root, f)); const put = (f, text) => { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text); };
  const change = (f, pairs) => { let s = readFileSync(join(root, f), 'utf8'); for (const [a, b] of pairs) { assert.equal(s.split(a).length, 2, `${f}: ${a}`); s = s.replace(a, b); } put(f, s); };
  if (!fixed) { change(FILES[2], [['| F3 | minor | Fixed (record), by the final gate |', '| F3 | minor | Pending, closes with the final gate |'], ['a tool or a text: 26. Closes with the final gate: 0 (F3)', 'a tool or a text: 25. Closes with the final gate: 1 (F3)']]); change(FILES[3], [['26 are fixed, one of them by the final gate (F3', '25 are fixed, 1 closes with the final gate (F3']]); }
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
test('RC101-R4-02: F3 fixed after a gate whose end is not in the complete format: refused', (t) => {
  refused(t, { gate: summary().replace(' pinned=', ',') }, /not the pinned Node/); refused(t, { gate: summary().replace(' pinned=24.23.0', '') }, /not the pinned Node/); refused(t, { gate: `${summary()}one more line\n` }, /not the pinned Node/); refused(t, { gate: summary().replace(/^(node=.*\n)(dirty=.*\n)/m, '$2$1') }, /not the pinned Node/);
});
test('RC101-R4-02: F3 fixed after a gate with its commit and its Node version in two headers: refused', (t) => {
  refused(t, { gate: summary().replace(' node=v', '\n# ds-qa-round 2026-12-22T00:00:00Z node=v') }, /not the expected commit/); refused(t, { gate: summary().replace(/ node=v\S+ npm=\S+/, '') }, /not the expected commit/);
});

/** One line of the check, with the records changed by the pairs [file, from, to]; an empty "from" adds "to" at the end. */
function line(t, changes, re) {
  const root = mkdtempSync(join(tmpdir(), 'records-gate-')); t.after(() => rmSync(root, { recursive: true, force: true })); for (const f of FILES) cpSync(join(REPO, f), join(root, f));
  for (const [f, a, b] of changes) { const s = readFileSync(join(root, f), 'utf8'); if (a) assert.ok(s.includes(a), `${f}: ${a}`); writeFileSync(join(root, f), a ? s.replaceAll(a, b) : `${s.trimEnd()}\n${b}\n`); }
  const r = spawnSync(process.execPath, [CHECK, root], { encoding: 'utf8' }); return r.stdout.split('\n').find((l) => re.test(l)) ?? `no such line: ${r.stderr}`;
}
const [REG, DEC, , , GOV, MIG] = FILES, LR = /^(PASS|FAIL) LR-05 /, OWN = readFileSync(join(REPO, DEC), 'utf8'), without = OWN.split('\n').filter((l) => /^\| PD-(104|113|115) \|/.test(l)); // when they are merged, these tests put their own rows in their place
const D = { 104: '| PD-104 | 2026-12-22 | made up | test |', 113: "| PD-113 | 2026-12-22 | AK Default 1.0.1, after review round 3: the low-screen fix (PRB-DS-265) stays for the kit's own confirmation dialog only; menus and small popovers return to their behaviour of 1.0.0. Known issue: at 400% zoom the end of a long menu is out of reach; it must be closed before the 2.0 gate. This is an exception to PD-096 for this one case. | test |", 115: '| PD-115 | 2026-12-22 | **Choice of the agent under PD-114, not confirmed by the owner yet.** The known issue PRB-DS-266 also names calendars | test |' };
const decided = (t, ...rows) => line(t, [...without.map((l) => [DEC, `${l}\n`, '']), [DEC, '', rows.join('\n')]], LR);
test('RC101-R4-03: the decisions are merged, with PD-113 as the owner wrote it and PD-115: accepted', (t) => assert.match(decided(t, D[104], D[113], D[115]), /^PASS/));
test('RC101-R4-03: PD-113 declines the exception, is about something else, or has no date: refused', (t) => {
  for (const wrong of [D[113].replace('This is an exception to PD-096 for this one case', 'This is no exception to PD-096: PRB-DS-266 must be fixed in 1.0.1'), '| PD-113 | 2026-12-22 | The name of a branch | test |', D[113].replace('; it must be closed before the 2.0 gate', '')]) assert.match(decided(t, D[104], wrong, D[115]), /^FAIL/); });
test('RC101-R4-03: PD-115 or PD-113 is missing, or PD-115 is about something else: refused', (t) => { for (const rows of [[D[104], D[113]], [D[104], D[115]], [D[104], D[113], '| PD-115 | 2026-12-22 | The name of a branch | test |']]) assert.match(decided(t, ...rows), /^FAIL/); });

const LIMIT = / RC101-R4-06 /, HYDRATION = /change log has the known limit of Angular/;
test('RC101-R4-06: the change log, the migration guide and the register name every part of the known limit: accepted', (t) => assert.match(line(t, [], LIMIT), /^PASS/));
for (const [part, text] of [['the start', 'start or '], ['ordinary calendars', '-56 to 312 px'], ['ordinary filter panels', 'last button of a filter panel is below'], ['the width', '10 px wider'], ['the palette at 200% text', '8 px high'], ['the key hint at 200% text', 'last key hint'], ['the last line at 200% text', 'last line of a long text']])
  test(`RC101-R4-06: one of the three texts does not name ${part}: refused`, (t) => { for (const f of [GOV, MIG, REG]) assert.match(line(t, [[f, text, '...']], LIMIT), /^FAIL/, f); });
test('RC101-R4-06: the migration guide has no advice for a calendar without a place of its own: refused', (t) => assert.match(line(t, [[MIG, 'anchor it to its field or set `margin: 0`', 'keep it short']], LIMIT), /^FAIL/));
test('RC101-R4-07: the limit of Angular is written for every link, for every early click, or without its version: refused', (t) => { assert.match(line(t, [], HYDRATION), /^PASS/);
  for (const [a, b] of [[' with a click handler (every `akButton` has one)', ''], ['clicked with a pointer before the page', 'clicked before the page'], ['; a link without a handler still navigates', ''], ['(a limit of Angular 22.3.2;', '(a limit of Angular;']]) assert.match(line(t, [[GOV, a, b]], HYDRATION), /^FAIL/, a); });
test('R4-03: the register gives PD-115 as confirmed, or not at all: refused', (t) => { for (const [a, b] of [['not confirmed by the owner yet', 'confirmed by the owner'], ['PD-115', 'PD-113']]) assert.match(line(t, [[REG, a, b]], / PRB-DS-266 the known issue is one open major row/), /^FAIL/); });
