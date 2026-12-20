// node slider-plurals.mjs [design/ak-default folder]: move the days slider of the Slider card and compare the visible value and aria-valuetext with the expected
// plural forms, in the Arabic and the English panel (K06-M-01). Exit code 1 on any difference, a missing slider or a missing panel.
// Corrected 2026-12-20 (DS101B-07): the card and Playwright are found from the design-system folder (default: this repository's), and the result is asserted.
// Round 2 (DS102B-14): the value must also be visible. slider-plurals.txt is the output of the first version; the output of this version is in ../negative-tests/results-*/.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(process.argv[2] ?? fileURLToPath(new URL('../../../../../design/ak-default', import.meta.url)));
const { chromium } = createRequire(join(root, 'qa', 'package.json'))('playwright');
const START = 15;
const WANT = {
  ar: { 0: 'في يوم الاستحقاق', 1: 'قبل يوم واحد', 2: 'قبل يومين', 3: 'قبل 3 أيام', 11: 'قبل 11 يومًا', 15: 'قبل 15 يومًا', 25: 'قبل 25 يومًا' },
  en: { 0: 'On the due date', 1: '1 day before', 2: '2 days before', 3: '3 days before', 11: '11 days before', 15: '15 days before', 25: '25 days before' },
};
// what a person can see: rendered, with a box, and no transparent element around it (DS102B-14)
const SEEN = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true }); };
// a card holds no link to the component CSS, so the probe adds it as the runner does; without it a value that the CSS hides looks visible
const css = readFileSync(join(root, 'tokens.css'), 'utf8') + readFileSync(join(root, 'components', 'bundle.css'), 'utf8').replace(/@import url\([^)]*\);/g, '');
const b = await chromium.launch(); const bad = [];
try {
  const p = await b.newPage(); await p.goto(pathToFileURL(join(root, 'components', 'Slider', 'preview.html')).href); await p.addStyleTag({ content: css });
  for (const [lang, want] of Object.entries(WANT)) {
    const got = await p.evaluate(([l, values, see]) => { const SEEN = eval(see); return [...document.querySelectorAll('[data-ak-unit="days-before"]')].filter((s) => s.closest('[lang]').lang === l).map((s) => {
      const i = s.querySelector('input'), o = s.querySelector('output'), read = (v) => ({ v, text: o.textContent, aria: i.getAttribute('aria-valuetext'), seen: SEEN(o) }); const start = read(Number(i.value));
      return { start, rows: values.map((v) => { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); return read(v); }) }; }); }, [lang, Object.keys(want).map(Number), `(${SEEN})`]);
    if (got.length !== 1) { bad.push(lang); console.log(`FAIL ${lang} | ${got.length} days sliders, expected 1`); continue; }
    const shown = got[0].start.seen && got[0].rows.every((x) => x.seen); if (!shown) bad.push(lang); console.log(`${shown ? 'PASS' : 'FAIL'} ${lang} | value visible | ${shown}`);
    for (const [what, r, v] of [['start', got[0].start, START], ...got[0].rows.map((x) => ['set', x, x.v])]) {
      const ok = r.v === v && r.text === want[v] && r.aria === want[v]; if (!ok) bad.push(lang);
      console.log(`${ok ? 'PASS' : 'FAIL'} ${lang} | ${what} ${r.v} | ${r.text} | aria-valuetext ${r.aria}${ok ? '' : ` | expected ${v}: ${want[v]}`}`); }
  }
} finally { await b.close(); }
console.log(bad.length ? `SLIDER PLURALS FAILED: ${[...new Set(bad)].join(', ')}` : 'SLIDER PLURALS OK'); process.exit(bad.length ? 1 : 0);
