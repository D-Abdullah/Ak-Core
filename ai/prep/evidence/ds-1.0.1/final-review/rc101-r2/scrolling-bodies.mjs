// Which cards show a dialog, side panel or drawer body, and does that body scroll there? A body that scrolls needs the tab stop of the Dialog guideline (RC101-R2-02).
// usage: node scrolling-bodies.mjs [design/ak-default]
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const DS = resolve(process.argv[2] ?? join(import.meta.dirname, '../../../../../../design/ak-default')), BODY = '.ak-dialog__body, .ak-sidepanel__body, .ak-drawer__body';
const { chromium } = createRequire(join(DS, 'qa/package.json'))('playwright');
const files = (d) => readdirSync(d).flatMap((f) => (f === 'node_modules' ? [] : statSync(join(d, f)).isDirectory() ? files(join(d, f)) : [join(d, f)]));
const users = files(DS).filter((f) => /\.(html|ts|tsx|tpl|md)$/.test(f) && /ak-(dialog|sidepanel|drawer)__body/.test(readFileSync(f, 'utf8'))).map((f) => relative(DS, f)).sort(); console.log(`files that name such a body: ${users.join(', ')}`);
let bad = 0; const browser = await chromium.launch();
for (const card of users.filter((f) => f.startsWith('components/') && f.endsWith('preview.html'))) { let bodies = 0, scroll = 0; const open = [];
  for (const width of [320, 360, 390, 640, 768, 1024, 1280]) for (const density of ['compact', 'default', 'touch']) for (const dir of ['ltr', 'rtl']) { const p = await browser.newPage({ viewport: { width, height: 900 } }); await p.goto(pathToFileURL(join(DS, card)).href);
    await p.evaluate(([d, r]) => { document.documentElement.dataset.akDensity = d; for (const e of document.querySelectorAll('[data-ak-density]')) e.dataset.akDensity = d; document.documentElement.dir = r; }, [density, dir]);
    for (const b of await p.evaluate((q) => [...document.querySelectorAll(q)].map((e) => ({ scrolls: e.scrollHeight > e.clientHeight + 1, stop: e.tabIndex === 0 && e.hasAttribute('tabindex') && e.hasAttribute('role') && (e.hasAttribute('aria-label') || e.hasAttribute('aria-labelledby')) })), BODY)) { bodies++; if (b.scrolls) scroll++; if (b.scrolls && !b.stop) open.push(`${width}/${density}/${dir}`); } await p.close(); }
  if (open.length) bad++; console.log(`${open.length ? 'FAIL' : 'PASS'} RC101-R2-02 ${card}: ${bodies} bodies measured, ${scroll} scroll, ${open.length} of them without a tab stop${open.length ? ` (${open.slice(0, 5)})` : ''}`); }
// The Angular kit (ak-dialog.ts) runs in r1-platforms/ng-proof.mjs, RC101-R2-02: in the CDK container its body does not scroll.
console.log(`failed: ${bad}`); await browser.close(); process.exit(bad ? 1 : 0);
