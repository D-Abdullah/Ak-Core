// Do the two tightened proofs of the platform kits fail on a broken kit? RC101-R3-07: links that stop to open although nobody clicked them early. RC101-R3-09: a fixed height and a cut line in the parts after a long label.
// Run: AK_DIST=<ngc output of the Angular kit> AK_EXPO=<platforms/expo with node_modules> node --test proofs.test.mjs   (AK_PROOFS=<folder> tests another version of the proofs). The kits are broken in a temporary copy.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { appendFileSync, cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
const DS = resolve(import.meta.dirname, '../../../../../../design/ak-default'), PROOFS = resolve(process.env.AK_PROOFS ?? join(import.meta.dirname, '../../r1-platforms')), { AK_DIST, AK_EXPO } = process.env;
if (!AK_DIST || !AK_EXPO) throw new Error('AK_DIST and AK_EXPO are needed, see the usage');
const copy = (t, from) => { const to = mkdtempSync(join(tmpdir(), 'broken-kit-')); t.after(() => rmSync(to, { recursive: true, force: true })); cpSync(from, to, { recursive: true }); return to; };
const run = (name, ...args) => { const r = spawnSync(process.execPath, [join(PROOFS, name), ...args], { encoding: 'utf8' }); return { status: r.status, out: r.stdout + r.stderr }; };

test('RC101-R3-07: a kit whose links do not open after hydration, also without an early click: ssr-proof.mjs fails', (t) => {
  const dist = copy(t, AK_DIST); // the page with the way out of the README stays whole, so that only the rule under test can see the fault
  appendFileSync(join(dist, 'lib/ak-button.js'), `\nif (!globalThis.ngServerMode && typeof document !== 'undefined' && !location.pathname.endsWith('NoPointer')) document.addEventListener('click', (e) => { if (e.target.closest?.('a.ak-btn[href="#y"]')) e.preventDefault(); }, true);\n`);
  const r = run('ssr-proof.mjs', dist, join(DS, 'platforms/angular'), join(DS, 'qa/package.json')), lines = r.out.split('\n').filter((l) => /RC101-R2-05/.test(l)).map((l) => l.slice(0, 220)).join('\n');
  t.diagnostic(`exit ${r.status}\n${lines}`);
  assert.match(r.out, /^FAIL RC101-R2-05 only the recommended unavailable link, early activation: none: the link opens after hydration/m); assert.match(r.out, /^FAIL RC101-R2-05 only the recommended unavailable link, early activation: key: the link opens after hydration/m);
  assert.match(r.out, /^LIMIT RC101-R2-05 only the recommended unavailable link, early activation: pointer/m); assert.equal(r.status, 1);
});

test('RC101-R3-09: a text field with a fixed height and a hint of one line, both after its long label: rn-proof.mjs fails and names both', (t) => {
  const src = copy(t, resolve(AK_EXPO, 'src')), f = join(src, 'AkTextField.tsx'); let s = readFileSync(f, 'utf8');
  for (const [a, b] of [['minHeight: t.size.controlTouch, minWidth', 'height: 40, minHeight: t.size.controlTouch, minWidth'], ['{hint ? <Text style', '{hint ? <Text numberOfLines={1} style']]) { assert.equal(s.split(a).length, 2, a); s = s.replace(a, b); } writeFileSync(f, s);
  const r = run('rn-proof.mjs', src, resolve(AK_EXPO)); t.diagnostic(`exit ${r.status}\n${r.out.split('\n').filter((l) => /PRB-DS-265|RC101-R3-09|failed/.test(l)).map((l) => l.slice(0, 260)).join('\n')}`);
  assert.match(r.out, /^FAIL PRB-DS-265 no control of the kit has a fixed height.*TextInput has a fixed height.*Text limits its text/m); assert.equal(r.status, 1);
});
