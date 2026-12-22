// Browser proof of the CSS fixes of audit round 1 (P2-02 to P2-10). Run it on two trees: the fixed one must pass, the old one must fail.
// Usage: node css-proof.mjs <design/ak-default dir> <package.json of a folder with playwright installed>
import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs'; import { join, resolve } from 'node:path';
const D = resolve(process.argv[2]); const { chromium } = createRequire(resolve(process.argv[3]))('playwright');
const css = readFileSync(join(D, 'tokens.css'), 'utf8') + readFileSync(join(D, 'components/bundle.css'), 'utf8').replace(/@import url\([^)]*\);/g, '');
const b = await chromium.launch(); let bad = 0, n = 0;
const ok = (name, pass, got) => { n++; if (!pass) bad++; console.log(`${pass ? 'PASS' : 'FAIL'} ${name}  got ${JSON.stringify(got)}`); };
async function page(body, { attrs = '', w = 1280, ...ctx } = {}) { const c = await b.newContext({ viewport: { width: w, height: 800 }, ...ctx }); const p = await c.newPage();
  await p.setContent(`<!doctype html><html lang="en" ${attrs}><head><style>${css}</style></head><body>${body}</body></html>`); return p; }
const cs = (p, sel, k) => p.$eval(sel, (e, key) => getComputedStyle(e)[key], k);
const size = (p, sel) => p.$eval(sel, (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10]; });

{ const p = await page('<dialog class="ak-dialog" id="a">x</dialog><dialog class="ak-drawer" id="b">x</dialog><dialog class="ak-palette" id="c">x</dialog><div popover class="ak-popover" id="d">x</div><dialog class="ak-dialog" id="e" open>x</dialog>');
  for (const i of ['a', 'b', 'c', 'd']) { const v = await cs(p, `#${i}`, 'display'); ok(`P2-02 closed #${i} is hidden`, v === 'none', v); }
  const v = await cs(p, '#e', 'display'); ok('P2-02 open dialog shows', v !== 'none', v); }
for (const t of ['hc', 'hc-dark']) { const p = await page('<table class="ak-cal"><tr><td><button class="ak-cal__day" data-in-range>4</button></td></tr></table>', { attrs: `data-theme="${t}"` });
  const v = await cs(p, '.ak-cal__day', 'outlineStyle'); ok(`P2-03 range day has a cue in ${t}`, v === 'dashed', v); }
{ const p = await page('<a class="ak-link body-sm" data-standalone href="#">a</a>'); const v = await size(p, 'a'); ok('P2-04 standalone link is at least 24 x 24', v[0] >= 24 && v[1] >= 24, v); }
for (const [name, opt] of [['platform on a part', {}], ['platform on <html>, coarse pointer', { hasTouch: true, isMobile: true, w: 390 }]]) {
  const inner = '<div class="ak-rate"><label><input type="radio" name="r"><span>1</span></label></div><label class="ak-check"><input type="checkbox"><span>x</span></label><button class="ak-switch" role="switch"><span class="ak-switch__track"></span><span>x</span></button>';
  const p = await page(opt.w ? inner : `<div data-ak-platform="app">${inner}</div>`, { ...opt, attrs: opt.w ? 'data-ak-platform="app"' : '' });
  for (const s of ['.ak-rate > label', '.ak-check', '.ak-switch']) { const v = await size(p, s); ok(`P2-05 ${s} is at least 48 x 48 px (${name})`, v[0] >= 47.5 && v[1] >= 47.5, v); /* both sides since round 2 (DS102A-06) */ } }
{ const p = await page('<button class="ak-btn">x</button>', { w: 390, attrs: 'data-ak-platform="web" data-ak-density="compact"' }); const v = await size(p, '.ak-btn'); ok('P2-06 compact Web button at 390 px is at least 44 x 44 px', v[0] >= 43.5 && v[1] >= 43.5, v); }
{ const p = await page('<div dir="ltr" lang="en"><svg class="ak-icon" data-ak-mirror id="l"></svg></div><svg class="ak-icon" data-ak-mirror id="r"></svg>', { attrs: 'dir="rtl"' });
  const l = await cs(p, '#l', 'transform'), r = await cs(p, '#r', 'transform'); ok('P2-07 icon in an English part is not mirrored', l === 'none', l); ok('P2-07 icon in the Arabic page is mirrored', r.startsWith('matrix(-1'), r); }
{ const p = await page('<dialog class="ak-drawer" open data-closing>x</dialog>', { attrs: 'dir="rtl"' }); const v = await cs(p, 'dialog', 'animationName'); ok('P2-08 closing drawer in RTL uses the exit animation', v === 'ak-fade-out', v); }
{ const p = await page('<div class="ak-btngroup"><button class="ak-btn" aria-pressed="true" id="p">x</button></div><span style="background: SelectedItem" id="s">x</span><button aria-pressed="true" id="o">x</button>', { forcedColors: 'active' });
  const v = [await cs(p, '#p', 'backgroundColor'), await cs(p, '#s', 'backgroundColor')]; const o = await cs(p, '#o', 'forcedColorAdjust');
  const h = await p.evaluate(() => { const e = document.createElement('i'); e.style.background = 'Highlight'; document.body.append(e); return getComputedStyle(e).backgroundColor; });
  ok('P2-09 pressed button in a group takes a system colour', v[0] === v[1] || v[0] === h, [...v, h]); ok('P2-09 a control outside the system is left alone', o === 'auto', o); }
{ const p = await page('<button class="ak-btn" data-variant="primary" aria-disabled="true">x</button>'); const a = await cs(p, '.ak-btn', 'backgroundColor'); await p.hover('.ak-btn'); await p.waitForTimeout(400); const h = await cs(p, '.ak-btn', 'backgroundColor'); ok('P2-10 disabled button keeps its colour under the pointer', a === h, [a, h]); }
await b.close(); console.log(`${n} checks, ${bad} failed`); process.exit(bad ? 1 : 0);
