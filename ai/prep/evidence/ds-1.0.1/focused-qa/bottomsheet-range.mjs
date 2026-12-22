// node bottomsheet-range.mjs [design/ak-default folder]: the item count field of the BottomSheet card gives its range (1 to 50), its value (12) and the visible
// limit as its description to assistive technology, in both panels (K06-A-09; DS101B-10: the ARIA snapshot of the card does not hold these values).
// The values are read from Chromium's accessibility tree, not from the attributes. Exit code 1 on any difference.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(process.argv[2] ?? fileURLToPath(new URL('../../../../../design/ak-default', import.meta.url)));
const { chromium } = createRequire(join(root, 'qa', 'package.json'))('playwright');
const WANT = { ar: { name: 'عدد العناصر', description: 'حتى 50 عنصرًا في الطلب الواحد' }, en: { name: 'Items', description: 'Up to 50 items in one request' } };
// what a person can see: rendered, with a box, and no transparent element around it (DS102B-14)
const SEEN = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true }); };
// a card holds no link to the component CSS, so the probe adds it as the runner does; without it a value that the CSS hides looks visible
const css = readFileSync(join(root, 'tokens.css'), 'utf8') + readFileSync(join(root, 'components', 'bundle.css'), 'utf8').replace(/@import url\([^)]*\);/g, '');
const b = await chromium.launch(); const bad = [];
try {
  const p = await b.newPage(); await p.goto(pathToFileURL(join(root, 'components', 'BottomSheet', 'preview.html')).href); await p.addStyleTag({ content: css }); const cdp = await p.context().newCDPSession(p);
  for (const [lang, w] of Object.entries(WANT)) {
    const all = p.locator(`.pv-panel[lang="${lang}"] [role="spinbutton"]`); const n = await all.count(); if (n !== 1) { bad.push(lang); console.log(`FAIL ${lang} | ${n} spinbuttons, expected 1`); continue; }
    await all.evaluate((e) => { window.__probe = e; }); const { result } = await cdp.send('Runtime.evaluate', { expression: 'window.__probe' });
    const { nodes: [x] } = await cdp.send('Accessibility.getPartialAXTree', { objectId: result.objectId, fetchRelatives: false }); const prop = (k) => x.properties?.find((q) => q.name === k)?.value.value;
    const hint = await all.evaluate((e, see) => { const h = e.closest('.pv-row')?.querySelector('.ak-field__hint'); return h && eval(see)(h) ? h.textContent.trim() : ''; }, `(${SEEN})`);
    for (const [what, got, want] of [['role', x.role?.value, 'spinbutton'], ['name', x.name?.value, w.name], ['minimum', prop('valuemin'), 1], ['maximum', prop('valuemax'), 50], ['value', Number(x.value?.value), 12], ['description', x.description?.value, w.description], ['visible hint', hint, w.description]]) {
      const ok = got === want; if (!ok) bad.push(lang); console.log(`${ok ? 'PASS' : 'FAIL'} ${lang} | ${what} | ${got}${ok ? '' : ` | expected ${want}`}`); }
  }
} finally { await b.close(); }
console.log(bad.length ? `BOTTOMSHEET RANGE FAILED: ${[...new Set(bad)].join(', ')}` : 'BOTTOMSHEET RANGE OK'); process.exit(bad.length ? 1 : 0);
