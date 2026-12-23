#!/usr/bin/env node
// Tries the swap test of the Page Map standard, section 7, on a template and three component previews of AK Default with a given project theme.
// Usage: node ai/prep/evidence/b4/swap-trial.mjs <theme css> <empty work folder>   (prints the log)
// It reads computed values in headless Chrome: colours and corners of every element, in four themes, before and after.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ds = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../../../design/ak-default');
const theme = fs.readFileSync(process.argv[2], 'utf8'); const work = path.resolve(process.argv[3]);
if (fs.readdirSync(work).length) throw new Error('give an empty work folder');
const rd = (f) => fs.readFileSync(path.join(ds, f), 'utf8');
const components = rd('exports/ak-components.css'), brand = rd('exports/brands/demo-aubergine.css');
// Corners that no personality of the brand layer uses, so that a kept corner shows in every project.
const corners = '[data-ak-brand="demo-aubergine"] { --radius-control: 1px; --radius-card: 3px; --radius-dialog: 5px; }';
let body = '';
const probe = `<script>addEventListener('load', () => { const out = [...document.body.querySelectorAll('*')].map((e) => { const c = getComputedStyle(e);
  return [c.color, c.backgroundColor, c.borderTopColor, c.fill, c.borderTopLeftRadius]; }); document.body.innerHTML = ''; const p = document.createElement('pre'); p.id = 'probe'; p.textContent = JSON.stringify(out); document.body.append(p); });</script>`;
const page = (css, mode, on) => `<!DOCTYPE html><html lang="en" data-theme="${mode}"${on ? ' data-ak-brand="demo-aubergine"' : ''}><head><meta charset="utf-8"><style>${css}\n${components}</style>${probe}</head>${body}`;
const read = (name, html) => {
  const f = path.join(work, `${name}.html`); fs.writeFileSync(f, html);
  const r = spawnSync('google-chrome', ['--headless', `--user-data-dir=${path.join(work, 'chrome')}`, '--window-size=1280,800', '--virtual-time-budget=3000', '--dump-dom', `file://${f}`], { encoding: 'utf8', maxBuffer: 1 << 28 });
  const m = r.stdout.match(/<pre id="probe">(.*?)<\/pre>/s); if (!m) throw new Error(`${name}: no result from the browser`); return JSON.parse(m[1]);
};
const count = (rows, i) => { const c = {}; for (const r of rows) if (r[i] !== '0px') c[r[i]] = (c[r[i]] ?? 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} x${n}`).join(', '); };
console.log(spawnSync('google-chrome', ['--version'], { encoding: 'utf8' }).stdout.trim());
for (const name of ['TemplateAdminList', 'Dialog', 'ChartKit', 'Checkbox']) for (const mode of ['light', 'dark', 'hc', 'hc-dark']) {
  const src = rd(`components/${name}/preview.html`); body = src.slice(src.indexOf('<body'));
  const before = read(`${name}-${mode}-before`, page(theme, mode, false)), after = read(`${name}-${mode}-after`, page(`${theme}\n${brand}\n${corners}`, mode, true)), replaced = read(`${name}-${mode}-replaced`, page(brand, mode, true));
  if (before.length !== after.length) throw new Error('the pages differ in their elements');
  const kept = {}; let changed = 0;
  before.forEach((r, i) => { if (r.slice(0, 4).join() !== after[i].slice(0, 4).join()) changed++; });
  for (const i of [0, 1, 2]) { const now = new Set(after.map((r) => r[i])); for (const r of before) if (now.has(r[i])) kept[r[i]] = (kept[r[i]] ?? 0) + 1; }
  console.log(`\n## ${name}, ${mode}: ${before.length} elements, ${changed} with another colour`);
  console.log(`  corners before: ${count(before, 4)}\n  corners after:  ${count(after, 4)}\n  corners with the block replaced instead: ${count(replaced, 4)}`);
  console.log(`  colours found before and after: ${Object.keys(kept).join(' | ')}`);
}
