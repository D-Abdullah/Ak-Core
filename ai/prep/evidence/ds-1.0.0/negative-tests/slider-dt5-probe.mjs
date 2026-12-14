// AK Default 1.0.0 content pass — probe for round-5 tech items DT5-02 (re-check of the other typed field) and DT5-03 (track tap beside met thumbs).
// Usage: node slider-dt5-probe.mjs <design/ak-default dir with qa/node_modules>. Prints one line per case and "probe=PASS|FAIL"; exit 1 on FAIL.
import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs';
const D = (await import('node:path')).resolve(process.argv[2]); const require = createRequire(D + '/qa/'); const { chromium } = require('playwright');
const css = readFileSync(D + '/tokens.css', 'utf8') + readFileSync(D + '/components/bundle.css', 'utf8').replace(/@import url\([^)]*\);/g, '');
const html = readFileSync(D + '/components/Slider/preview.html', 'utf8').replace('<head>', `<head><style>${css}</style>`);
const b = await chromium.launch(); let bad = 0;
const ok = (name, cond, detail) => { console.log(`${cond ? 'PASS' : 'FAIL'} ${name} — ${detail}`); if (!cond) bad++; };
const fs = (lang) => `.pv-panel[lang="${lang}"] fieldset.ak-slider:has([data-ak-slider-typed])`;
const state = (pg, lang) => pg.evaluate(`(() => { const f = document.querySelector('${fs(lang)}'); const r = f.querySelectorAll('input[type=range]'); const t = f.querySelectorAll('[data-ak-slider-typed]');
  return { min: +r[0].value, max: +r[1].value, typed: [...t].map((x) => x.value), invalid: [...t].map((x) => x.getAttribute('aria-invalid') === 'true') }; })()`);
const page = async () => { const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); const pg = await ctx.newPage(); await pg.setContent(html); return [ctx, pg]; };
const typeIn = async (pg, lang, k, v) => { const f = pg.locator(`${fs(lang)} [data-ak-slider-typed]`).nth(k); await f.fill(v); await f.press('Tab'); };

// DT5-02: an order error on one field clears when the other field (typed or thumb) makes the pair valid, and stays when it does not.
for (const lang of ['en', 'ar']) {
  let [ctx, pg] = await page();
  await typeIn(pg, lang, 0, '900'); let s = await state(pg, lang);
  ok(`${lang} typed Minimum 900 above Maximum 600`, s.invalid[0] && s.min === 250, JSON.stringify(s));
  await typeIn(pg, lang, 1, '650'); s = await state(pg, lang);
  ok(`${lang} then Maximum 650 (still below 900): Minimum error stays`, s.invalid[0] && !s.invalid[1] && s.max === 650 && s.min === 250, JSON.stringify(s));
  await typeIn(pg, lang, 1, '1000'); s = await state(pg, lang);
  ok(`${lang} then Maximum 1000: Minimum re-checked, error cleared, 900 applied`, !s.invalid[0] && !s.invalid[1] && s.min === 900 && s.max === 1000, JSON.stringify(s));
  await ctx.close(); [ctx, pg] = await page();
  await typeIn(pg, lang, 0, '900');
  const thumb = pg.locator(`${fs(lang)} input[type=range]`).nth(1); await thumb.focus(); await thumb.press('End'); s = await state(pg, lang);
  ok(`${lang} Minimum 900 invalid, then Maximum thumb to End: error cleared, 900 applied`, !s.invalid[0] && s.min === 900 && s.max === 1000, JSON.stringify(s));
  await ctx.close();
}

// DT5-03: thumbs met at 500; a tap on the track on the low side moves the Minimum thumb down, on the high side the Maximum thumb up; LTR and RTL.
for (const lang of ['en', 'ar']) for (const side of ['low', 'high']) {
  const [ctx, pg] = await page();
  await pg.evaluate(`(() => { const r = document.querySelectorAll('${fs(lang)} input[type=range]'); r[1].value = 500; r[1].dispatchEvent(new Event('input', { bubbles: true })); r[0].value = 500; r[0].dispatchEvent(new Event('input', { bubbles: true })); })()`);
  const met = await pg.evaluate(`document.querySelector('${fs(lang)}').hasAttribute('data-ak-thumbs-met')`);
  const tr = pg.locator(`${fs(lang)} .ak-slider__track`); const bb = await tr.boundingBox();
  const rtl = lang === 'ar'; const frac = side === 'low' ? 0.2 : 0.8; const x = bb.x + bb.width * (rtl ? 1 - frac : frac);
  await pg.mouse.click(x, bb.y + bb.height / 2); const s = await state(pg, lang);
  const want = side === 'low' ? s.min < 500 && s.max === 500 : s.max > 500 && s.min === 500;
  ok(`${lang} (${rtl ? 'RTL' : 'LTR'}) met thumbs, tap ${side} side`, met && want, `met=${met} min=${s.min} max=${s.max}`);
  await ctx.close();
}
await b.close(); console.log(`probe=${bad ? 'FAIL' : 'PASS'}`); process.exit(bad ? 1 : 0);
