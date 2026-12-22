// Browser proof for the Codex round-2 CSS findings (R2-P1-01, R2-P2-CSS-01 to -09) and their neighbours, on the exported CSS.
// Usage: node css-proof-r2.mjs <design/ak-default dir> <package.json of a folder with playwright installed>
import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs'; import { join, resolve } from 'node:path';
const D = resolve(process.argv[2]); const { chromium } = createRequire(resolve(process.argv[3]))('playwright');
const css = ['exports/ak-default.css', 'exports/ak-components.css', 'exports/brands/demo-aubergine.css'].map((f) => readFileSync(join(D, f), 'utf8')).join('\n').replace(/@import url\([^)]*\);/g, '');
const b = await chromium.launch(); let fails = 0, checks = 0; const per = {};
const ok = (id, good, text) => { checks++; per[id] ??= [0, 0]; per[id][good ? 0 : 1]++; if (!good) { fails++; console.log(`FAIL ${id} ${text}`); } };
const page = async (media, html, body) => { const c = await b.newContext({ viewport: { width: 1280, height: 800 }, ...media }); const p = await c.newPage();
  await p.setContent(`<!doctype html><html lang="en" ${html}><head><style>${css} *, *::before, *::after { transition: none !important; animation: none !important; } body { margin: 0; background: var(--color-bg-canvas); }</style></head><body>${body}</body></html>`); return p; };
const lib = () => { const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  window.rgba = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
  const L = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  window.ratio = (x, y) => { const [p, q] = [L(rgba(x)), L(rgba(y))].sort((m, n) => n - m); return (p + 0.05) / (q + 0.05); };
  window.bgOf = (e) => { for (; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (rgba(c)[3] > 250) return c; } return 'white'; }; };
const MODES = ['light', 'dark', 'hc', 'hc-dark'];

// R2-P1-01: both OS preferences together give exactly the explicit high-contrast mode, with and without a brand
const PROBE = () => { const el = document.querySelector('#p'); const s = getComputedStyle(el), out = {}; const names = new Set();
  for (const sh of document.styleSheets) { const walk = (rs) => { for (const r of rs) { if (r.style) for (const n of r.style) if (n.startsWith('--color-') || n.startsWith('--elevation-') || n === '--border-width-control') names.add(n); if (r.cssRules) walk(r.cssRules); } }; walk(sh.cssRules); }
  const t = document.createElement('i'); el.append(t); for (const n of names) { if (n.startsWith('--color-')) { t.style.color = ''; t.style.color = `var(${n})`; out[n] = getComputedStyle(t).color; } else out[n] = s.getPropertyValue(n).trim(); } t.remove(); return out; };
for (const platform of ['admin', 'web', 'app']) for (const scheme of ['light', 'dark']) for (const brand of ['none', 'root', 'descendant']) {
  const at = `data-ak-platform="${platform}" ${brand === 'root' ? 'data-ak-brand="demo-aubergine"' : ''}`, body = `<div ${brand === 'descendant' ? 'data-ak-brand="demo-aubergine"' : ''} id="p"></div>`;
  const want = platform !== 'web' && scheme === 'dark' ? 'hc-dark' : 'hc';
  const a = await page({ contrast: 'more', colorScheme: scheme }, at, body), e = await page({ colorScheme: scheme }, `${at} data-theme="${want}"`, body);
  const [x, y] = [await a.evaluate(PROBE), await e.evaluate(PROBE)]; const diff = Object.keys(y).filter((k) => x[k] !== y[k]);
  ok('R2-P1-01', !diff.length, `${platform}, system ${scheme} + more contrast, brand ${brand}: ${diff.length} of ${Object.keys(y).length} tokens differ from ${want}: ${diff.slice(0, 4).map((k) => `${k}=${x[k]}`).join('; ').slice(0, 160)}`);
  await a.close(); await e.close(); }

// R2-P2-CSS-01 and -06: button states. Text contrast of every state without real hover; disabled wins over every other state
const ctx = { plain: ['<div data-c="plain">', '</div>'], banner: ['<div class="ak-banner" data-c="banner">', '</div>'], 'banner warning': ['<div class="ak-banner" data-tone="warning" data-c="banner warning">', '</div>'], bulkbar: ['<div class="ak-bulkbar" data-c="bulkbar">', '</div>'], ctaband: ['<div class="ak-ctaband" data-c="ctaband"><div class="ak-ctaband__actions">', '</div></div>'] };
const variants = { plain: ['primary', 'secondary', 'ghost', 'destructive', 'link'], banner: ['ghost'], 'banner warning': ['ghost'], bulkbar: ['ghost', 'link'], ctaband: ['primary'] };
const st = ['', 'hover', 'active']; const bodyStates = Object.entries(ctx).map(([c, [o, z]]) => o + variants[c].map((v) => st.map((s) => ['', 'aria-disabled="true"'].map((d) => `<button class="ak-btn" data-variant="${v}" ${s && `data-ak-state="${s}"`} ${d} data-n="${v}/${s || 'rest'}/${d ? 'disabled' : 'on'}">Text</button>${/ghost|secondary/.test(v) && c !== 'ctaband' && !/banner/.test(c) ? `<button class="ak-iconbtn" data-variant="${v}" aria-label="x" ${s && `data-ak-state="${s}"`} ${d} data-n="icon ${v}/${s || 'rest'}/${d ? 'disabled' : 'on'}">X</button>` : ''}`).join('')).join('')).join('') + z).join('')
  + `<div class="ak-btngroup" data-c="group">${st.map((s) => ['', 'aria-disabled="true"'].map((d) => ['false', 'true'].map((pr) => `<button class="ak-btn" data-variant="secondary" aria-pressed="${pr}" ${s && `data-ak-state="${s}"`} ${d} data-n="pressed ${pr}/${s || 'rest'}/${d ? 'disabled' : 'on'}">Text</button>`).join('')).join('')).join('')}</div>`;
for (const m of MODES) { const p = await page({}, `data-theme="${m}"`, bodyStates); await p.evaluate(lib);
  const r = await p.$$eval('[data-n]', (es) => es.map((e) => { const s = getComputedStyle(e); return { c: e.closest('[data-c]').dataset.c, n: e.dataset.n, icon: e.classList.contains('ak-iconbtn'), fg: s.color, bg: s.backgroundColor, bd: s.borderColor, r: ratio(s.color, bgOf(e)) }; }));
  for (const x of r) { const id = x.c === 'group' ? 'R2-P2-CSS-06' : 'R2-P2-CSS-01';
    if (x.n.endsWith('/on')) ok(id, x.r >= 4.5, `${m} ${x.c} ${x.n}: text contrast ${x.r.toFixed(2)}:1`);
    else { const base = r.find((y) => y.c === 'plain' && y.n === (x.icon ? 'icon ghost/rest/disabled' : 'primary/rest/disabled')); ok(id, x.fg === base.fg && (x.icon || x.bg === base.bg), `${m} ${x.c} ${x.n}: disabled colours lost (${x.fg} on ${x.bg})`); } }
  const g = (n) => r.find((y) => y.n === n).bd; ok('R2-P2-CSS-06', g('pressed true/rest/disabled') !== g('pressed false/rest/disabled'), `${m} disabled pressed and disabled not pressed have the same edge`); await p.close(); }
// the same cascade rule for the other controls that carry a disabled state: the disabled text colour stays in every combined state
const combos = [['ak-tab', 'button', 'aria-selected="true"'], ['ak-menuitem', 'button', 'data-destructive'], ['ak-page', 'a', 'aria-current="page"'], ['ak-iconbtn', 'button', 'aria-pressed="true"']];
for (const m of MODES) { const p = await page({}, `data-theme="${m}"`, combos.map(([c, t, a], i) => `<${t} class="${c}" aria-disabled="true" data-g="${i}" data-n="${c}">T</${t}>` + [a, `${a} data-ak-state="hover"`, `${a} data-ak-state="active"`].map((q) => `<${t} class="${c}" aria-disabled="true" ${q} data-g="${i}" data-n="${c} ${q.replace(/"/g, '')}">T</${t}>`).join('')).join('')
  + `<table class="ak-cal"><tr>${['', 'aria-selected="true"'].map((q) => `<td ${q}><button class="ak-cal__day" aria-disabled="true" data-g="cal" data-n="day ${q.replace(/"/g, '')}">1</button></td>`).join('')}</tr></table>`);
  const r = await p.$$eval('[data-n]', (es) => es.map((e) => ({ g: e.dataset.g, n: e.dataset.n, fg: getComputedStyle(e).color }))); await p.evaluate(lib);
  for (const x of r) { const base = r.find((y) => y.g === x.g); ok('R2-P2-CSS-06', x.g === 'cal' ? true : x.fg === base.fg, `${m} ${x.n}: ${x.fg} instead of ${base.fg}`); }
  const dis = await p.evaluate(() => { const t = document.createElement('i'); document.body.append(t); t.style.color = 'var(--color-text-on-accent)'; const c = getComputedStyle(t).color; t.remove(); return c; });
  ok('R2-P2-CSS-06', r.find((x) => x.n.startsWith('day aria-selected')).fg !== dis, `${m} a disabled selected day keeps the enabled selected colours`); await p.close(); }

// R2-P2-CSS-02: marks of disabled checked controls
for (const [m, media] of [...MODES.map((x) => [x, {}]), ['light', { forcedColors: 'active' }], ['hc', { forcedColors: 'active' }]]) { const p = await page(media, `data-theme="${m}"`, '<label class="ak-check"><input type="checkbox" checked disabled data-k="checked"></label><label class="ak-check"><input type="checkbox" class="mix" disabled data-k="mixed"></label><label class="ak-check"><input type="radio" checked disabled data-k="radio"></label>');
  await p.evaluate(lib); await p.$eval('.mix', (e) => { e.indeterminate = true; });
  for (const x of await p.$$eval('[data-k]', (es) => es.map((e) => { const a = getComputedStyle(e, '::after'), mark = e.type === 'radio' ? a.backgroundColor : e.dataset.k === 'mixed' ? a.borderTopColor : a.borderBottomColor; return { k: e.dataset.k, r: ratio(mark, getComputedStyle(e).backgroundColor) }; })))
    ok('R2-P2-CSS-02', x.r >= 1.5, `${m}${media.forcedColors ? ' + forced colours' : ''} disabled ${x.k}: mark on fill ${x.r.toFixed(2)}:1`), console.log(`INFO ${m}${media.forcedColors ? ' + forced colours' : ''} disabled ${x.k}: mark on fill ${x.r.toFixed(2)}:1`); await p.close(); }

// R2-P2-CSS-03 and -04: widths of short targets, thumbs of a range slider
const short = `<div class="ak-segmented">${['i', 'l'].map((t, i) => `<label data-k="segment"><input type="radio" name="s" ${i ? '' : 'checked'}><span>${t}</span></label>`).join('')}</div><div class="ak-tabs__list"><button class="ak-tab" data-k="tab">i</button></div><button class="ak-btn" data-variant="link" data-k="link button">i</button><ul class="ak-topnav__list"><li><a class="ak-topnav__link" href="#" data-k="nav link">i</a></li></ul><table class="ak-table"><tr><td><a class="ak-id" href="#" data-k="record id">1</a></td><td><a href="#" data-k="table link">1</a></td><td><button class="ak-table__sort" data-k="sort button">i</button></td></tr></table>
  <label class="ak-check" data-k="check"><input type="checkbox"><span>i</span></label><label class="ak-check" data-k="radio"><input type="radio"><span>i</span></label><label class="ak-check" data-k="check alone"><input type="checkbox" aria-label="a"></label>
  <button class="ak-switch" role="switch" data-k="switch"><span class="ak-switch__track"></span><span>i</span></button><button class="ak-btn" data-variant="ghost" data-size="sm" data-k="small button">i</button><button class="ak-iconbtn" data-size="sm" data-k="small icon button">i</button>
  <div class="ak-errsum"><ul><li><a href="#" data-k="error link">i</a></li></ul></div><div class="ak-msg__sources"><a href="#" data-k="source link">i</a></div><div class="ak-chat__suggest"><button data-k="suggestion">i</button></div>
  <a class="ak-link" data-standalone href="#" data-k="standalone link">i</a><a class="ak-page" href="#" data-k="page">1</a><header class="ak-topnav"><a class="ak-topnav__brand" href="#" data-k="brand">A</a></header><div class="ak-sidebar__head"><a class="ak-topnav__brand ak-sidebar__brand" href="#" data-k="sidebar brand">A</a></div><span class="ak-chip"><span>i</span><button data-k="chip remove">x</button></span>
  <nav class="ak-breadcrumbs"><ol><li><a href="#" data-k="breadcrumb">i</a></li></ol></nav><footer class="ak-footer"><a href="#" data-k="footer link">i</a></footer><div class="ak-rate"><label data-k="rating"><input type="radio" name="r"><span>1</span></label></div>
  <div class="ak-slider" style="inline-size: 300px"><div class="ak-slider__track"><input type="range" min="0" max="100" value="20" aria-label="a"><input type="range" min="0" max="100" value="80" aria-label="b"></div></div>`;
for (const [at, min, media] of [['data-ak-platform="admin"', 24, {}], ['data-ak-platform="web"', 24, {}], ['data-ak-density="touch"', 44, {}], ['data-ak-platform="web"', 44, { viewport: { width: 390, height: 800 } }], ['data-ak-platform="admin"', 44, { hasTouch: true, isMobile: true }], ['data-ak-platform="app"', 48, {}]]) { const p = await page(media, at, short);
  for (const x of await p.$$eval('[data-k]', (es) => es.filter((e) => e.checkVisibility()).map((e) => { const r = e.getBoundingClientRect(); return { k: e.dataset.k, w: r.width, h: r.height }; }))) ok('R2-P2-CSS-03', x.w >= min - 0.01 && x.h >= min - 0.01, `${at} ${media.isMobile ? 'coarse' : ''} ${x.k}: ${x.w.toFixed(1)} × ${x.h.toFixed(1)}, needs ${min}`);
  const t = await p.evaluate(() => [...document.querySelectorAll('.ak-slider input')].map((i) => { i.scrollIntoView({ block: 'center' }); const r = i.getBoundingClientRect(), y = r.y + r.height / 2; let n = 0, best = 0, cx = 0; for (let x = r.left; x < r.right; x += 0.5) { if (document.elementFromPoint(x, y) === i) { n += 0.5; if (n > best) { best = n; cx = x - n / 2; } } else n = 0; } let v = 0; for (let yy = r.top - 20; yy < r.bottom + 20; yy += 0.5) if (document.elementFromPoint(cx, yy) === i) v += 0.5; return [best, v]; }));
  for (const [w, h] of t) ok('R2-P2-CSS-04', w >= min - 1 && h >= min - 1, `${at} ${media.isMobile ? 'coarse' : ''} thumb hit run ${w} × ${h}, needs ${min}`); await p.close(); }

// R2-P2-CSS-05: day size on narrow screens: full height, width of the column
const cal = `<div style="padding: 0 16px"><div class="ak-calpop"><table class="ak-cal"><thead><tr>${'SMTWTFS'.split('').map((d) => `<th>${d}</th>`).join('')}</tr></thead><tbody><tr>${[1, 2, 3, 4, 5, 6, 7].map((d) => `<td><button class="ak-cal__day">${d}</button></td>`).join('')}</tr></tbody></table></div></div>`;
for (const w of [320, 360, 390]) for (const [plat, min] of [['app', 48], ['web', 44]]) { const p = await page({ viewport: { width: w, height: 700 } }, `data-ak-platform="${plat}"`, cal);
  const r = await p.$$eval('.ak-cal__day', (es) => ({ w: Math.min(...es.map((e) => e.getBoundingClientRect().width)), h: Math.min(...es.map((e) => e.getBoundingClientRect().height)), col: Math.min(...es.map((e) => e.parentElement.getBoundingClientRect().width)), over: document.documentElement.scrollWidth > innerWidth }));
  console.log(`INFO calendar ${plat} ${w} px: day ${r.w.toFixed(1)} × ${r.h.toFixed(1)}, column ${r.col.toFixed(1)}`);
  ok('R2-P2-CSS-05', r.h >= min && r.w >= Math.min(min, r.col) - 0.1 && !r.over, `${plat} ${w} px: day ${r.w.toFixed(1)} × ${r.h.toFixed(1)} in a ${r.col.toFixed(1)} px column, height needs ${min}${r.over ? ', page overflows' : ''}`); await p.close(); }

// R2-P2-CSS-07: inset ring of a swipe action; and the solid ring on an in-range day in forced colours
for (const m of MODES) { const p = await page({}, `data-theme="${m}"`, '<div class="ak-swipe" data-open><div class="ak-swipe__actions"><button class="ak-swipe__action">A</button></div></div>'); await p.keyboard.press('Tab');
  const s = await p.evaluate(() => getComputedStyle(document.activeElement).boxShadow); ok('R2-P2-CSS-07', (s.match(/inset/g) ?? []).length === 2, `${m} swipe action ring: ${s}`); await p.close(); }
for (const [at, media] of [['data-theme="hc"', {}], ['', { contrast: 'more' }], ['data-theme="light"', {}]]) { const p = await page({ forcedColors: 'active', ...media }, at, '<table class="ak-cal"><tr><td><button class="ak-cal__day" data-in-range>1</button></td></tr></table>'); await p.keyboard.press('Tab');
  const s = await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle); ok('R2-P2-CSS-07', s === 'solid', `forced colours ${at || 'OS contrast'}: focused in-range day has a ${s} outline`); await p.close(); }

// R2-P2-CSS-08 and -09: headers stay at the top; the second header never covers the frozen first one; the divider follows the grid's own direction
const grid = (two, dir = '') => `<div class="ak-table-wrap" style="max-block-size: 160px" ${dir}><table class="ak-table ak-grid" ${two ? 'data-frozen="2"' : ''} ${dir}><thead><tr>${[1, 2, 3, 4, 5, 6].map((c) => `<th>Column ${c}</th>`).join('')}</tr></thead><tbody>${Array.from({ length: 12 }, (_, r) => `<tr>${[1, 2, 3, 4, 5, 6].map((c) => `<td>Cell ${r} ${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
for (const w of [390, 600, 1024]) for (const two of [false, true]) for (const dir of ['ltr', 'rtl']) { const p = await page({ viewport: { width: w, height: 700 } }, `dir="${dir}"`, grid(two));
  const r = await p.evaluate((rtl) => { const el = document.querySelector('.ak-table-wrap'); el.scrollTop = 120; el.scrollLeft = rtl ? -60 : 60; const t = el.getBoundingClientRect().top + el.clientTop; const ths = [...el.querySelectorAll('th')]; const f = ths[0].getBoundingClientRect(), wb = el.getBoundingClientRect(); const x = rtl ? f.right - 50 : f.left + 50, inside = x > wb.left && x < wb.right && getComputedStyle(ths[0]).insetInlineStart !== 'auto';
    const x2 = rtl ? f.left + 3 : f.right - 3; return { off: ths.map((h) => Math.round(h.getBoundingClientRect().top - t)), top: !inside || (document.elementFromPoint(x2, t + 10) === ths[0]), left: Math.round(rtl ? wb.right - f.right : f.left - wb.left) }; }, dir === 'rtl');
  ok('R2-P2-CSS-08', r.off.every((o) => Math.abs(o) <= 1), `${w} px ${dir} ${two ? 'advanced' : 'plain'} grid: header offsets after scrolling ${r.off.join(', ')}`);
  ok('R2-P2-CSS-08', r.top, `${w} px ${dir} ${two ? 'advanced' : 'plain'} grid: another header covers the frozen first header`); await p.close(); }
for (const inner of ['ltr', 'rtl']) { const s = []; for (const outer of ['ltr', 'rtl']) { const p = await page({ viewport: { width: 390, height: 700 } }, `dir="${outer}"`, grid(true, `dir="${inner}"`)); s.push(await p.$eval('tbody td', (e) => getComputedStyle(e).boxShadow)); await p.close(); }
  ok('R2-P2-CSS-09', s[0] === s[1], `${inner} grid: divider differs between an LTR and an RTL page (${s.join(' / ')})`); }
await b.close(); for (const [k, [g, f]] of Object.entries(per)) console.log(`${f ? 'FAIL' : 'PASS'} ${k}: ${g} pass, ${f} fail`);
console.log(`${fails} of ${checks} checks fail`); process.exit(fails ? 1 : 0);
