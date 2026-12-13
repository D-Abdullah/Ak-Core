import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs';
const D = process.argv[2]; const require = createRequire(D + '/qa/'); const { chromium } = require('playwright');
const css = readFileSync(D + '/tokens.css', 'utf8') + readFileSync(D + '/components/bundle.css', 'utf8').replace(/@import url\([^)]*\);/g, '');
const html = readFileSync(D + '/components/Slider/preview.html', 'utf8').replace('<head>', `<head><style>${css}</style>`);
const b = await chromium.launch();
const st = (pg) => pg.evaluate(`(() => { const f = document.querySelector('.pv-panel[lang="ar"] fieldset.ak-slider'); const r = f.querySelectorAll('input[type=range]'); const t = f.querySelectorAll('[data-ak-slider-typed]');
  return 'min=' + r[0].value + ' max=' + r[1].value + ' | fields ' + t[0].value + '/' + t[1].value + ' invalid=' + [...t].map((x) => x.getAttribute('aria-invalid') || '-').join(',') + ' msg=' + [...f.querySelectorAll('.ak-field__error:not([hidden]) [data-ak-msg]:not([hidden])')].map((m) => m.textContent).join('|') + ' visibleErr=' + [...f.querySelectorAll('.ak-field__error')].filter((e) => e.getBoundingClientRect().height > 0).length; })()`);
for (const [k, v] of [[1, '600.5'], [1, '٧٠٠'], [1, '۸۰۰'], [1, '٧٠٠٫٥'], [1, 'abc'], [1, '1500'], [0, '12.5'], [0, '900'], [1, '1,000']]) {
  const ctx = await b.newContext(); const pg = await ctx.newPage(); await pg.setContent(html);
  const f = pg.locator('.pv-panel[lang="ar"] [data-ak-slider-typed]').nth(k); await f.fill(v); await f.press('Tab');
  console.log(`typed ${k ? 'Maximum' : 'Minimum'} "${v}" -> ${await st(pg)}`); await ctx.close(); }
// track tap keeps focus; met thumbs
const ctx = await b.newContext(); const pg = await ctx.newPage(); await pg.setContent(html);
const tr = pg.locator('.pv-panel[lang="en"] fieldset .ak-slider__track'); const bb = await tr.boundingBox();
await pg.mouse.click(bb.x + bb.width * 0.9, bb.y + bb.height / 2);
console.log('track tap -> focused', await pg.evaluate(`document.activeElement.getAttribute('aria-label')`), await pg.evaluate(`[...document.querySelectorAll('.pv-panel[lang="en"] fieldset input[type=range]')].map((i) => i.value).join('/')`));
await pg.evaluate(`(() => { const r = document.querySelectorAll('.pv-panel[lang="en"] fieldset input[type=range]'); r[0].value = 500; r[0].dispatchEvent(new Event('input')); r[1].value = 500; r[1].dispatchEvent(new Event('input')); })()`);
const met = await pg.evaluate(`document.querySelector('.pv-panel[lang="en"] fieldset').hasAttribute('data-ak-thumbs-met')`);
const x = bb.x + bb.width * 0.5; await pg.mouse.move(x, bb.y + bb.height / 2); await pg.mouse.down(); await pg.mouse.move(x - 60, bb.y + bb.height / 2, { steps: 5 }); await pg.mouse.up();
console.log('met', met, '-> drag down moved', await pg.evaluate(`[...document.querySelectorAll('.pv-panel[lang="en"] fieldset input[type=range]')].map((i) => i.value).join('/')`));
await b.close();
