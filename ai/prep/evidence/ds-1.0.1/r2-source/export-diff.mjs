// What changed in the exported values between a commit and this folder (R2-P1-02, DS102A-17): DTCG tokens by path, CSS custom properties by selector, the Expo theme by key.
// Usage: node export-diff.mjs <commit of 1.0.0>   (inside the repository)
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const ref = process.argv[2]; if (!/^[0-9a-f]{7,40}$/.test(ref ?? '')) { console.error('commit missing'); process.exit(2); }
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 26 }), root = git('rev-parse', '--show-toplevel').trim(), D = 'design/ak-default/';
const old = (f) => git('show', `${ref}:${D}${f}`), now = (f) => readFileSync(join(root, D, f), 'utf8');
const compare = (name, a, b) => { const j = JSON.stringify, gone = Object.keys(a).filter((k) => !(k in b)), added = Object.keys(b).filter((k) => !(k in a)), changed = Object.keys(a).filter((k) => k in b && j(a[k]) !== j(b[k]));
  console.log(`${name}: ${Object.keys(b).length} values, ${changed.length} changed, ${added.length} added, ${gone.length} removed`);
  for (const k of changed) console.log(`  changed ${k}\n    ${j(a[k]).slice(0, 260)}\n    ${j(b[k]).slice(0, 260)}`); for (const k of added) console.log(`  added ${k} = ${j(b[k]).slice(0, 120)}`); for (const k of gone) console.log(`  removed ${k}`); };
const flat = (o, p = [], out = {}) => { for (const [k, v] of Object.entries(o)) if (v && typeof v === 'object' && '$value' in v) { out[[...p, k].join('.')] = { type: v.$type, value: v.$value, ext: v.$extensions?.['com.ak-core'] }; } else if (v && typeof v === 'object' && !k.startsWith('$')) flat(v, [...p, k], out); return out; };
for (const f of ['base', 'mode-light', 'mode-dark', 'mode-hc', 'mode-hc-dark', 'density-compact', 'density-default', 'density-touch']) compare(`DTCG ${f}`, flat(JSON.parse(old(`exports/dtcg/${f}.tokens.json`))), flat(JSON.parse(now(`exports/dtcg/${f}.tokens.json`))));
// every value that a custom property has in the file, without the selector, because 1.0.1 writes some selectors in another way
const vars = (css) => { const o = {}; for (const [, k, v] of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(--[\w-]+)\s*:\s*([^;}]+)/g)) (o[k] ??= new Set()).add(v.trim()); return Object.fromEntries(Object.entries(o).map(([k, s]) => [k, [...s].sort()])); };
for (const f of ['tokens.css', 'exports/ak-default.css', 'exports/brands/demo-aubergine.css']) compare(f, vars(old(f)), vars(now(f)));
const dir = mkdtempSync(join(tmpdir(), 'ak-theme-')), load = async (text, n) => { const p = join(dir, n); writeFileSync(p, text); return import(pathToFileURL(p).href); };
const leaves = (o, p = [], out = {}) => { if (o && typeof o === 'object' && !Array.isArray(o)) for (const [k, v] of Object.entries(o)) leaves(v, [...p, k], out); else out[p.join('.')] = o; return out; };
compare('exports/expo/theme.ts', leaves({ ...await load(old('exports/expo/theme.ts'), 'old.ts') }), leaves({ ...await load(now('exports/expo/theme.ts'), 'new.ts') }));
