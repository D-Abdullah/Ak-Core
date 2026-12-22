// Does the Expo proof see a constrained text that the kit has formatted? (RC101-R4-04)
// Run: AK_EXPO=<platforms/expo with node_modules> node --test proofs.test.mjs   (AK_PROOFS=<folder> tests another version of the proof). The kit is broken in a temporary copy.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
const PROOFS = resolve(process.env.AK_PROOFS ?? join(import.meta.dirname, '../../r1-platforms')), { AK_EXPO } = process.env; if (!AK_EXPO) throw new Error('AK_EXPO is needed, see the usage');

test('RC101-R4-04: the hint of a text field has a prefix and one line only: rn-proof.mjs fails and names it', (t) => {
  const src = mkdtempSync(join(tmpdir(), 'broken-kit-')); t.after(() => rmSync(src, { recursive: true, force: true })); cpSync(resolve(AK_EXPO, 'src'), src, { recursive: true }); const f = join(src, 'AkTextField.tsx'); let s = readFileSync(f, 'utf8');
  for (const [a, b] of [['{hint ? <Text style', '{hint ? <Text numberOfLines={1} style'], ['}]}>{hint}</Text>', "}]}>{'Hint: ' + hint}</Text>"]]) { assert.equal(s.split(a).length, 2, a); s = s.replace(a, b); } writeFileSync(f, s);
  const r = spawnSync(process.execPath, [join(PROOFS, 'rn-proof.mjs'), src, resolve(AK_EXPO)], { encoding: 'utf8' }), out = r.stdout + r.stderr; t.diagnostic(`exit ${r.status}\n${out.split('\n').filter((l) => /PRB-DS-265|RC101-R[34]|failed/.test(l)).map((l) => l.slice(0, 260)).join('\n')}`);
  assert.match(out, /^FAIL PRB-DS-265 no control of the kit has a fixed height.*Text limits its text/m); assert.equal(r.status, 1);
});
