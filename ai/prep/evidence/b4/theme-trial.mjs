#!/usr/bin/env node
// Tries the recipe of the Page Map standard, section 7: a project theme made by the AK Default build in a copy.
// Usage: node ai/prep/evidence/b4/theme-trial.mjs <empty work folder>   (prints the log; changes nothing in the repository)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const pinned = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../../../design/ak-default');
const work = path.resolve(process.argv[2] ?? '');
if (!process.argv[2] || !fs.existsSync(work) || fs.readdirSync(work).length) throw new Error('give an empty work folder');
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const run = (cwd, cmd, ...a) => { const r = spawnSync(cmd, a, { cwd, encoding: 'utf8', maxBuffer: 1 << 28 }); return { code: r.status, out: `${r.stdout}${r.stderr}`.trim() }; };
const sums = (dir) => run(dir, 'sha256sum', '-c', '--quiet', 'SHA256SUMS').code;

// One edit: file, old text (exactly once), new text.
const M = 'source/model.ts', B = 'source/build.ts';
const row = (name, value, usage, alias) => `['${name}', '${value}', '${usage}'${alias ? `, '${alias}'` : ''}]`;
const U = { control: 'Semantic: all form controls and buttons.', card: 'Semantic: cards, panels, popovers, menus, toasts.', dialog: 'Semantic: dialogs, drawers, sheets.' };
const OLD = { control: ['4px', 'radius-sm'], card: ['8px', 'radius-md'], dialog: ['12px', 'radius-lg'] };
const radius = (values) => Object.entries(values).map(([k, [v, alias]]) => [M, row(`radius-${k}`, OLD[k][0], U[k], OLD[k][1]), row(`radius-${k}`, v, U[k], alias)]);
const valuesOnly = radius({ control: ['8px', 'radius-sm'], card: ['12px', 'radius-md'], dialog: ['20px', 'radius-lg'] });
const sharp = radius({ control: ['0px', 'radius-none'], card: ['2px', 'radius-xs'], dialog: ['4px', 'radius-sm'] });
const soft = radius({ control: ['8px', 'radius-md'], card: ['12px', 'radius-lg'], dialog: ['20px', 'radius-xl'] });
const round = radius({ control: ['9999px', 'radius-full'], card: ['16px'], dialog: ['24px'] });
const face = [[M, 'display: \'"Fraunces", "Amiri", ', 'display: \'"IBM Plex Sans", "IBM Plex Sans Arabic", ']];
const brisk = [['duration-fast', 120, 90], ['duration-base', 200, 150], ['duration-slow', 320, 240], ['duration-deliberate', 480, 360], ['duration-page', 600, 450],
  ['motion-duration-enter', 200, 150], ['motion-duration-exit', 120, 90], ['motion-duration-feedback', 120, 90], ['motion-duration-overlay', 320, 240]]
  .map(([n, a, b]) => [M, `['${n}', '${a}ms'`, `['${n}', '${b}ms'`]);
const expressive = [...[['duration-fast', 120, 150], ['duration-base', 200, 250], ['duration-slow', 320, 400], ['duration-deliberate', 480, 600], ['duration-page', 600, 750],
  ['motion-duration-enter', 200, 250], ['motion-duration-exit', 120, 150], ['motion-duration-feedback', 120, 150], ['motion-duration-overlay', 320, 400]]
  .map(([n, a, b]) => [M, `['${n}', '${a}ms'`, `['${n}', '${b}ms'`]),
  [M, "['motion-easing-enter', 'cubic-bezier(0.22, 1, 0.36, 1)', 'Semantic: enters.', 'easing-decelerate']", "['motion-easing-enter', 'cubic-bezier(0.3, 0, 0, 1)', 'Semantic: enters.', 'easing-emphasized']"]];
const motif = [[B, '.ak-rule { border: 0; border-block-start: var(--border-width-hairline) solid', '.ak-rule { border: 0; border-block-start: var(--border-width-hairline) dotted']];
const CASES = [
  ['unchanged', []], ['corners: only the values, alias not moved', valuesOnly], ['sharp', sharp], ['soft', soft], ['round, card and dialog without an alias', round],
  ['expressive: times only', expressive.slice(0, 9)], ['expressive: times and the easing of enters', expressive],
  ['complete candidate: soft, one typeface, brisk, dotted rule', [...soft, ...face, ...brisk, ...motif]],
];

console.log(`node ${process.version}; pinned folder: SHA256SUMS exit=${sums(pinned)}`);
CASES.forEach(([name, edits], i) => {
  const dir = path.join(work, `case-${i}`, 'design', 'ak-default');
  fs.mkdirSync(path.dirname(dir), { recursive: true }); fs.cpSync(pinned, dir, { recursive: true });
  for (const [f, a, b] of edits) {
    const p = path.join(dir, f), t = fs.readFileSync(p, 'utf8');
    if (t.split(a).length !== 2) throw new Error(`${name}: ${t.split(a).length - 1} matches for ${a}`);
    fs.writeFileSync(p, t.replace(a, () => b));
  }
  const r = run(dir, 'node', 'source/build.ts');
  console.log(`\n## ${name}\nedits=${edits.length} build exit=${r.code}`);
  if (r.code !== 0) console.log(r.out.split('\n').filter((l) => /differs|alias|fail|Error|never used/i.test(l)).slice(0, 6).map((l) => `  | ${l.slice(0, 220)}`).join('\n'));
  else {
    const css = fs.readFileSync(path.join(dir, 'exports/ak-default.css'), 'utf8');
    for (const n of ['radius-control', 'radius-card', 'radius-dialog', 'font-display', 'motion-duration-enter', 'duration-base', 'motion-easing-enter']) console.log(`  --${n}: ${css.match(new RegExp(`--${n}: ([^;]+);`))?.[1]}`);
    console.log(`  .ak-rule dotted: ${/\.ak-rule \{[^}]*dotted/.test(css)}`);
    for (const f of ['exports/ak-default.css', 'exports/prompt-digest.txt', 'exports/ak-components.css', 'exports/fonts/font-face.css'])
      console.log(`  ${f}: ${sha(path.join(dir, f)).slice(0, 16)} ${sha(path.join(dir, f)) === sha(path.join(pinned, f)) ? 'same as the release' : 'changed'}`);
  }
  if (!edits.length) console.log(`  SHA256SUMS of the copy: exit=${sums(dir)}`);
  // The kept slot patch must give the same theme again.
  if (r.code === 0 && edits.length) {
    const patch = run(work, 'diff', '-ru', path.join(pinned, 'source'), path.join(dir, 'source')).out + '\n';
    const again = path.join(work, `again-${i}`, 'design', 'ak-default'); fs.mkdirSync(path.dirname(again), { recursive: true }); fs.cpSync(pinned, again, { recursive: true });
    const rel = patch.split(path.join(pinned, 'source')).join('a').split(path.join(dir, 'source')).join('b'); fs.writeFileSync(path.join(work, `slots-${i}.patch`), rel);
    const p = run(path.join(again, 'source'), 'patch', '-p1', '-s', '-i', path.join(work, `slots-${i}.patch`)); const b2 = run(again, 'node', 'source/build.ts');
    console.log(`  again from the slot patch: patch exit=${p.code} build exit=${b2.code} theme file ${sha(path.join(again, 'exports/ak-default.css')) === sha(path.join(dir, 'exports/ak-default.css')) ? 'equal' : 'DIFFERENT'}`);
  }
});
console.log(`\npinned folder afterwards: SHA256SUMS exit=${sums(pinned)}`);
