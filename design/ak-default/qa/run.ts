// AK Default — reproducible QA runner (Node >= 22.18 runs .ts without flags; Playwright + axe-core, versions pinned in qa/package.json).
// Usage:  cd qa && npm ci && npx playwright install chromium && node run.ts [--modes light,dark,hc,hc-dark] [--only Button,Dialog] [--aria] [--visual [--compare dir]]
// Not covered: rings that appear only after a transition-delay (transitions are disabled to compare end states). Hover and pressed contrast is checked (first 40 interactive elements per page plus one per further variant; see states()). Needs people or devices: screen-reader speech, real devices, 200 % browser zoom beyond the 640 px reflow approximation.
// --visual writes qa/visual/*.png (4 mode/width pairs); add --compare <baseline dir> to report pixel changes for review.
// --aria compares each card's Playwright ARIA snapshot (names, roles, states) with qa/aria/<Card>.yml and fails on any difference; --aria --update rewrites them after review.
// Optional: FONT_CSS=/path/to/font-face.css to render with the real faces (checks do not depend on it).
// Exit code 1 when any finding is not listed in qa/accepted.json. Results: qa/results/latest.json.
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const AXE = readFileSync(process.env.AXE_PATH ?? require.resolve('axe-core/axe.min.js'), 'utf8');
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const arg = (k: string, d: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const MODES = arg('modes', 'light,dark,hc,hc-dark').split(',');
const ONLY = arg('only', '').split(',').filter(Boolean);
// Accepted entries are scoped: rule + page (+ optional mode, + optional maxNodes for axe) so one entry cannot hide new failures (round 5, T-15)
const ACCEPTED: { rule: string; page?: string; mode?: string; maxNodes?: number; reason: string }[] = JSON.parse(readFileSync(join(HERE, 'accepted.json'), 'utf8'));
const HARNESS_NOISE = new Set(['landmark-one-main', 'page-has-heading-one', 'region', 'landmark-unique', 'landmark-main-is-top-level', 'landmark-no-duplicate-main', 'landmark-complementary-is-top-level']);

const css = readFileSync(join(ROOT, 'tokens.css'), 'utf8') + readFileSync(join(ROOT, 'components', 'bundle.css'), 'utf8').replace(/@import url\([^)]*\);/g, '');
const fonts = process.env.FONT_CSS ? readFileSync(process.env.FONT_CSS, 'utf8') : '';
const pages = readdirSync(join(ROOT, 'components')).filter((c) => existsSync(join(ROOT, 'components', c, 'preview.html')) && (!ONLY.length || ONLY.includes(c))).sort();
const page = (c: string, mode: string) => readFileSync(join(ROOT, 'components', c, 'preview.html'), 'utf8')
  .replace('<head>', `<head><style>${fonts}</style><style>${css}</style>`).replace('<html lang="en">', `<html lang="en" data-theme="${mode}">`);

type Finding = { check: string; rule: string; page: string; mode: string; detail: string; nodes?: number };
const findings: Finding[] = [];
const counts: Record<string, number> = {};
const add = (f: Finding) => { if (!ACCEPTED.some((a) => a.rule === f.rule && (!a.page || a.page === f.page) && (!a.mode || a.mode === f.mode) && (a.maxNodes === undefined || (f.nodes ?? 1) <= a.maxNodes))) findings.push(f); };
const bump = (k: string, n = 1) => { counts[k] = (counts[k] ?? 0) + n; };

// In-page helpers (run in the browser)
const ID_REFS = `(() => { const bad = []; const ids = new Map();
  document.querySelectorAll('[id]').forEach((e) => ids.set(e.id, (ids.get(e.id) || 0) + 1));
  for (const [id, n] of ids) if (n > 1) bad.push('duplicate id #' + id);
  for (const a of ['aria-labelledby', 'aria-describedby', 'aria-controls', 'aria-activedescendant', 'aria-owns', 'aria-errormessage', 'aria-details', 'headers', 'list', 'form'])
    document.querySelectorAll('[' + a + ']').forEach((e) => e.getAttribute(a).split(/\\s+/).filter(Boolean).forEach((id) => { if (!document.getElementById(id)) bad.push(a + ' -> #' + id); }));
  document.querySelectorAll('label[for]').forEach((l) => { const t = document.getElementById(l.htmlFor); if (!t) bad.push('label for -> #' + l.htmlFor); else if (!t.matches('input, select, textarea, button, meter, output, progress')) bad.push('label for -> non-labelable #' + l.htmlFor); });
  document.querySelectorAll('a[href^="#"]').forEach((a) => { const id = a.getAttribute('href').slice(1); if (id && !document.getElementById(id)) bad.push('href -> #' + id); });
  return { checked: document.querySelectorAll('[aria-labelledby],[aria-describedby],[aria-controls],[aria-activedescendant],label[for]').length, bad }; })()`;
// demo: the element's own demo focus state, or its field wrapper's (.ak-control / composer within 2 levels), never a generic ancestor (round 6, T-22)
const FOCUS_STEP = `(() => { const e = document.activeElement; if (!e || e === document.body) return null;
  if (e.dataset.qaSeen) return { again: true }; e.dataset.qaSeen = '1';
  const chain = [e]; let a = e.parentElement; for (let i = 0; i < 3 && a; i++) { chain.push(a); a = a.parentElement; }
  const vis = (s) => [s.boxShadow, s.outlineStyle === 'none' || /rgba\\(0, 0, 0, 0\\)|transparent/.test(s.outlineColor) || parseFloat(s.outlineWidth) === 0 ? 'no-outline' : s.outlineColor + s.outlineWidth, s.borderColor, s.backgroundColor].join('|');
  const f = chain.map((x) => vis(getComputedStyle(x))); e.blur(); const u = chain.map((x) => vis(getComputedStyle(x))); e.focus({ preventScroll: true });
  const r = e.getBoundingClientRect();
  return { name: (e.getAttribute('aria-label') || e.textContent || e.tagName).trim().slice(0, 40), styleChanged: f.some((x, i) => x !== u[i]), demo: e.getAttribute('data-ak-state') === 'focus' || [e.parentElement, e.parentElement && e.parentElement.parentElement].some((w) => w && w.matches('.ak-control[data-ak-state="focus"], .ak-chat__composer[data-ak-state="focus"]')), box: { x: Math.max(0, r.left - 8), y: Math.max(0, r.top - 8), width: r.width + 16, height: r.height + 16 }, visible: r.width > 0 && r.height > 0 }; })()`;
// Clip = the focused element plus up to 3 ancestors that are not much bigger (where rings are drawn: control wrapper, label of a hidden input, stretched-link card), + 8 px
const FOCUS_BOX = `(() => { const e = document.activeElement; let r = e.getBoundingClientRect(); let L = r.left, T = r.top, R = r.right, B = r.bottom;
  let a = e.parentElement; for (let i = 0; i < 3 && a; i++, a = a.parentElement) { const q = a.getBoundingClientRect(); if (q.width * q.height > 400000) break; L = Math.min(L, q.left); T = Math.min(T, q.top); R = Math.max(R, q.right); B = Math.max(B, q.bottom); }
  const x = Math.max(0, Math.floor(L - 8)), y = Math.max(0, Math.floor(T - 8));
  return { x, y, width: Math.max(1, Math.min(innerWidth - x, Math.ceil(R - L + 16))), height: Math.max(1, Math.min(innerHeight - y, Math.ceil(B - T + 16))) }; })()`;
const CONTRAST = `(() => { // round 5, T-14: SVG text (axe skips it) and WCAG 1.4.11 control boundaries
  const rgb = (c) => { const m = c.match(/rgba?\\(([^)]+)\\)/); if (!m) return null; const v = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v[3] ?? 1 }; };
  const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const bg = (e) => { for (let n = e; n; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c && c.a > 0.95) return c; } return { r: 255, g: 255, b: 255, a: 1 }; };
  const blend = (c, under, a) => ({ r: c.r * a + under.r * (1 - a), g: c.g * a + under.g * (1 - a), b: c.b * a + under.b * (1 - a), a: 1 }); // round 6, T-21: translucent colours and opacity are composited, not skipped
  const opac = (e) => { let o = 1; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); o *= parseFloat(s.opacity); if (n.getAttribute && n.getAttribute('fill-opacity')) o *= parseFloat(n.getAttribute('fill-opacity')); } return o; };
  const bad = [];
  document.querySelectorAll('svg text').forEach((t) => { const c0 = rgb(getComputedStyle(t).fill); if (!c0 || !t.textContent.trim()) return; const under = bg(t.closest('svg').parentElement);
    const c = blend(c0, under, c0.a * parseFloat(getComputedStyle(t).fillOpacity || '1') * opac(t)); const r = ratio(c, under); const big = parseFloat(getComputedStyle(t).fontSize) >= 24; if (r < (big ? 3 : 4.5)) bad.push('svg text "' + t.textContent.trim().slice(0, 20) + '" ' + r.toFixed(2)); });
  document.querySelectorAll('input:not([type=hidden]):not([type=range]):not(:disabled), select:not(:disabled), textarea:not(:disabled), .ak-control').forEach((e) => {
    if (e.closest('.ak-control') && e !== e.closest('.ak-control') || e.closest('[aria-disabled="true"], [data-disabled]') || getComputedStyle(e).opacity === '0') return;
    const s = getComputedStyle(e); if (parseFloat(s.borderTopWidth) === 0 && parseFloat(s.borderBottomWidth) === 0) return;
    const c0 = rgb(s.borderBottomColor); if (!c0 || c0.a === 0) return; const under = bg(e.parentElement); const r = ratio(blend(c0, under, c0.a * opac(e)), under); if (r < 3) bad.push('control border ' + (e.getAttribute('aria-label') || e.className || e.tagName).toString().slice(0, 30) + ' ' + r.toFixed(2)); });
  return bad.slice(0, 8); })()`;
const CLIPPED = `(() => [...document.querySelectorAll('.pv-panel *, .pv-mode *, body > *')].filter((e) => {
  if (e.closest('.ak-sr-only') || e.classList.contains('ak-sr-only') || e.matches('input, textarea, select')) return false;
  const s = getComputedStyle(e); if (/inset\\(50%\\)/.test(s.clipPath) || !/hidden|clip/.test(s.overflowX + s.overflowY)) return false; // only the visually-hidden pattern (clip-path: inset(50%)) is skipped (round 5, T-16)
  return e.scrollWidth > e.clientWidth + 1 || (/hidden|clip/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 1);
}).slice(0, 5).map((e) => (e.className && e.className.baseVal === undefined ? e.className : e.tagName).toString().slice(0, 60)))()`;
const TARGET_SEL = 'a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=option], [role=switch], [role=checkbox], [role=radio], [role=link], [role=menuitem], [tabindex="0"]';
const TARGETS = `(() => [...document.querySelectorAll('${TARGET_SEL}')].filter((e) => {
  const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; if (r.width >= 24 && r.height >= 24) return false;
  if (e.matches('a') && getComputedStyle(e).display === 'inline' && e.parentElement && /^(P|LI|DD|TD|SPAN|LABEL)$/.test(e.parentElement.tagName) && e.parentElement.textContent.trim().length > e.textContent.trim().length) return false; // inline-link exception: links inside a sentence only
  if (e.closest('.ak-sr-only') || getComputedStyle(e).opacity === '0' || e.matches('input[type=checkbox], input[type=radio]') && e.closest('label')) return false; // the visible label is the target
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2; // spacing exception: 24px circle around the centre hits no other target
  return [...document.querySelectorAll('${TARGET_SEL}')].some((o) => { if (o === e) return false; const q = o.getBoundingClientRect(); if (!q.width) return false;
    const dx = Math.max(q.left - cx, 0, cx - q.right), dy = Math.max(q.top - cy, 0, cy - q.bottom); return Math.hypot(dx, dy) < 12; });
}).slice(0, 5).map((e) => (e.getAttribute('aria-label') || e.textContent || e.tagName).trim().slice(0, 30)))()`;
// Runs in the browser (passed as a function so Playwright can hand it the two screenshots)
const RING_CONTRAST = async ([a, b]: [string, string]): Promise<number> => {
  const g: any = globalThis;
  const load = async (d: string) => { const i = await g.createImageBitmap(await (await fetch('data:image/png;base64,' + d)).blob()); const c = new g.OffscreenCanvas(i.width, i.height); const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height).data as Uint8ClampedArray; };
  const [f, u] = [await load(a), await load(b)];
  const L = (r: number, gg: number, bb: number) => { const t = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * t(r) + 0.7152 * t(gg) + 0.0722 * t(bb); };
  let n = 0; for (let i = 0; i < f.length; i += 4) { if (f[i] === u[i] && f[i + 1] === u[i + 1] && f[i + 2] === u[i + 2]) continue; const p = L(f[i], f[i + 1], f[i + 2]), q = L(u[i], u[i + 1], u[i + 2]); if ((Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05) >= 3) n++; }
  return n;
};
const NO_CARET = `* { caret-color: transparent !important; transition: none !important; }`; // end states only: transitions would make focused and blurred screenshots catch mid-fade frames
const TEXT_SPACING = `* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-block-end: 2em !important; }`;

// Hover and pressed contrast (0.15.0, round 8): every text node (opacity composited) or, for icon-only controls, the icon against the composited
// background, in the hover and pressed end states. Limits: ::before/::after text is not read; mousedown/pointerdown handlers do run (no click fires)
// — a card that changes state on mousedown must reset it; background images are reported for review, not measured.
const STATE_MARK = `(() => { const sel = 'button, a[href], [role=tab], [role=option], [role=menuitem], [role=button], summary, .ak-chip';
  const all = [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !e.closest('.ak-sr-only, [aria-hidden="true"]') && !e.matches(':disabled, [aria-disabled="true"]') && ((e.textContent || '').trim() || e.querySelector('svg')); });
  // first 40 in DOM order, then one more per distinct component/variant signature so later variants are not skipped (round 8, T-28)
  const sig = (e) => [e.tagName, e.className && e.className.baseVal === undefined ? e.className : '', e.getAttribute('data-variant'), e.getAttribute('role'), e.querySelector('svg') && !(e.textContent || '').trim() ? 'icon' : ''].join('|');
  const seen = new Set(); const pick = [];
  all.forEach((e, k) => { const g = sig(e); if (k < 40 || !seen.has(g)) pick.push(e); seen.add(g); });
  pick.forEach((e, i) => e.setAttribute('data-qa-s', String(i))); return pick.length; })()`;
const STATE_RATIO = `((i) => { const e = document.querySelector('[data-qa-s="' + i + '"]'); if (!e) return null;
  const rgb = (c) => { const m = c.match(/rgba?\\(([^)]+)\\)/); if (!m) return null; const v = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v[3] ?? 1 }; };
  const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const blend = (c, u, a) => ({ r: c.r * a + u.r * (1 - a), g: c.g * a + u.g * (1 - a), b: c.b * a + u.b * (1 - a), a: 1 });
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  let gradient = false;
  const bgOf = (n) => { const layers = []; for (let x = n; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.backgroundImage && s.backgroundImage !== 'none') gradient = true; const c = rgb(s.backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a > 0.95) break; } }
    let base = { r: 255, g: 255, b: 255, a: 1 }; for (let k = layers.length - 1; k >= 0; k--) base = blend(layers[k], base, layers[k].a); return base; };
  const opac = (n) => { let o = 1; for (let x = n; x && x.nodeType === 1; x = x.parentElement) o *= parseFloat(getComputedStyle(x).opacity); return o; };
  const name = (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 40) || e.tagName;
  let worst = null;
  // every visible text node (not only the first), with the opacity chain composited (round 8, T-28)
  const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.textContent.trim() && !n.parentElement.closest('.ak-sr-only, [aria-hidden="true"]') ? 1 : 3 });
  for (let n = w.nextNode(); n; n = w.nextNode()) { const t = n.parentElement; const s = getComputedStyle(t); const fg0 = rgb(s.color); if (!fg0) continue;
    const bg = bgOf(t); const r = ratio(blend(fg0, bg, fg0.a * opac(t)), bg); const big = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && +s.fontWeight >= 700);
    const min = big ? 3 : 4.5; if (!worst || r / min < worst.ratio / worst.min) worst = { ratio: Math.round(r * 100) / 100, min, name }; }
  // icon-only controls: the icon stroke/fill against its background, WCAG 1.4.11 (round 8, T-30)
  if (!worst) { const svg = e.querySelector('svg'); if (svg) { const shape = svg.querySelector('path, circle, rect, line, polyline, polygon, use') || svg; const s = getComputedStyle(shape); const c0 = (s.stroke && s.stroke !== 'none' ? rgb(s.stroke) : null) || (s.fill && s.fill !== 'none' ? rgb(s.fill) : null) || rgb(s.color); /* the drawn shape, not only the <svg> (round 9, T-32) */ if (c0) { const bg = bgOf(svg);
    const r = ratio(blend(c0, bg, c0.a * opac(svg)), bg); worst = { ratio: Math.round(r * 100) / 100, min: 3, name: name + ' (icon)' }; } } }
  if (worst && gradient) worst.gradient = true; // a background image/gradient cannot be measured from styles: reported for review (round 8, T-29)
  return worst; })`;
const states = async (pg: any, c: string, mode: string) => {
  const n: number = await pg.evaluate(STATE_MARK);
  for (let i = 0; i < n; i++) {
    const loc = pg.locator(`[data-qa-s="${i}"]`);
    try { await loc.hover({ timeout: 1500 }); } catch { continue; }
    const h = await pg.evaluate(`${STATE_RATIO}(${i})`); bump(`hover checks (${mode})`);
    if (h?.gradient) add({ check: 'state-contrast', rule: 'state-on-gradient', page: c, mode, detail: `${h.name}: background image under the text, check by eye` });
    else if (h && h.ratio < h.min) add({ check: 'state-contrast', rule: 'hover-contrast', page: c, mode, detail: `${h.name} ${h.ratio}:1` });
    await pg.mouse.down(); const p = await pg.evaluate(`${STATE_RATIO}(${i})`); bump(`pressed checks (${mode})`);
    await pg.mouse.move(0, 0); await pg.mouse.up(); // leave before releasing: no click fires, the card's state is unchanged
    if (p && !p.gradient && p.ratio < p.min) add({ check: 'state-contrast', rule: 'pressed-contrast', page: c, mode, detail: `${p.name} ${p.ratio}:1` });
  }
};

const browser = await chromium.launch();
const open = async (c: string, mode: string, width: number, opts: Record<string, unknown> = {}) => {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', ...opts });
  const pg = await ctx.newPage(); const errors: string[] = []; pg.on('pageerror', (e: Error) => errors.push(String(e)));
  await pg.setContent(page(c, mode), { waitUntil: 'load' }); await pg.addStyleTag({ content: NO_CARET }); await pg.evaluate('document.fonts.ready'); await pg.waitForTimeout(600);
  for (const e of errors) add({ check: 'page', rule: 'page-error', page: c, mode, detail: e });
  return { pg, ctx };
};
// A stop passes only if PIXELS change between focused and blurred (round 5, T-12/T-13): computed-style changes that are not painted
// (forced colors drop box-shadow; transparent or background-coloured rings) do not count. Demo cards showing a forced focus state are noted, not failed.
const walk = async (pg: any, c: string, mode: string) => {
  for (let i = 0; i < 400; i++) {
    await pg.keyboard.press('Tab'); const r = await pg.evaluate(FOCUS_STEP); if (!r || r.again) break; bump(`focus stops (${mode})`);
    if (!r.visible) { add({ check: 'keyboard', rule: 'focus-not-visible', page: c, mode, detail: `${r.name} (zero size)` }); continue; }
    await pg.evaluate('document.activeElement.scrollIntoView({ block: "center", inline: "nearest" })');
    const box = (await pg.evaluate(FOCUS_BOX));
    const focused: Buffer = await pg.screenshot({ clip: box, animations: 'disabled' });
    await pg.evaluate('window.__qaEl = document.activeElement; document.activeElement.blur()');
    const blurred: Buffer = await pg.screenshot({ clip: box, animations: 'disabled' });
    await pg.evaluate('window.__qaEl.focus({ preventScroll: true })');
    if (focused.equals(blurred)) {
      if (r.demo) { // round 7, T-23: a demo only counts if its demo state really paints a >= 3:1 ring (compare with the attribute removed)
        await pg.evaluate(`(() => { const h = document.activeElement.closest('[data-ak-state="focus"]'); window.__qaDemo = h; h.removeAttribute('data-ak-state'); document.activeElement.blur(); })()`);
        const plain: Buffer = await pg.screenshot({ clip: box, animations: 'disabled' });
        await pg.evaluate(`(() => { window.__qaDemo.setAttribute('data-ak-state', 'focus'); window.__qaEl.focus({ preventScroll: true }); })()`);
        const shown: number = await pg.evaluate(RING_CONTRAST, [blurred.toString('base64'), plain.toString('base64')]);
        if (shown >= 20) bump(`demo focus states (${mode})`); else add({ check: 'keyboard', rule: 'focus-not-visible', page: c, mode, detail: `${r.name} (demo state paints no ring)` });
      } else add({ check: 'keyboard', rule: 'focus-not-visible', page: c, mode, detail: r.name });
      continue; }
    // WCAG 1.4.11 / 2.4.13 floor (round 6, T-20): enough changed pixels must differ from what was there by >= 3:1
    const strong: number = await pg.evaluate(RING_CONTRAST, [focused.toString('base64'), blurred.toString('base64')]);
    if (strong < 20 && !r.demo) add({ check: 'keyboard', rule: 'focus-low-contrast', page: c, mode, detail: `${r.name} (${strong} px at >= 3:1)` });
  }
};

for (const c of pages) {
  for (const mode of MODES) {
    const { pg, ctx } = await open(c, mode, 1280);
    await pg.addScriptTag({ content: AXE });
    const res = await pg.evaluate(`axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice'] } }).then((r) => r.violations.map((v) => ({ id: v.id, n: v.nodes.length, t: v.nodes[0].target.join(' ') })))`);
    bump('axe runs');
    for (const v of res) if (!HARNESS_NOISE.has(v.id)) add({ check: 'axe', rule: v.id, page: c, mode, detail: `${v.n} node(s), first ${v.t}`, nodes: v.n });
    for (const b of await pg.evaluate(CONTRAST)) add({ check: 'contrast', rule: b.startsWith('svg') ? 'svg-text-contrast' : 'non-text-contrast', page: c, mode, detail: b });
    const ids = await pg.evaluate(ID_REFS); bump('id references', ids.checked);
    for (const b of ids.bad) add({ check: 'ids', rule: 'id-reference', page: c, mode, detail: b });
    await walk(pg, c, mode);
    await states(pg, c, mode);
    await ctx.close();
  }
  { const { pg, ctx } = await open(c, 'light', 1280, { forcedColors: 'active' }); await walk(pg, c, 'forced-colors'); await ctx.close(); }
  if (process.argv.includes('--aria')) { // accessibility-tree baseline per card: what a screen reader is given (names, roles, states); diff it in review
    const { pg, ctx } = await open(c, 'light', 1280); mkdirSync(join(HERE, 'aria'), { recursive: true });
    const snap = await pg.locator('body').ariaSnapshot(); const file = join(HERE, 'aria', `${c}.yml`); bump('aria snapshots');
    if (process.argv.includes('--update')) writeFileSync(file, snap);
    else if (!existsSync(file)) add({ check: 'aria', rule: 'aria-snapshot-missing', page: c, mode: 'light', detail: 'new card: review the tree, then run --aria --update and commit qa/aria' }); // round 7, T-24
    else if (readFileSync(file, 'utf8') !== snap) add({ check: 'aria', rule: 'aria-snapshot-changed', page: c, mode: 'light', detail: 'review the change, then re-run with --aria --update and commit qa/aria' });
    await ctx.close(); }
  for (const width of [320, 390, 640]) { // 320 = 400 % zoom of 1280 (WCAG 1.4.10); 640 = 200 % zoom (1.4.4)
    const { pg, ctx } = await open(c, 'light', width);
    const sw = await pg.evaluate('document.documentElement.scrollWidth'); bump(`reflow pages @${width}`);
    if (sw > width + 1) add({ check: 'reflow', rule: 'horizontal-scroll', page: c, mode: `${width}px`, detail: `scrollWidth ${sw}` });
    for (const el of await pg.evaluate(CLIPPED)) add({ check: 'reflow', rule: 'clipped-content', page: c, mode: `${width}px`, detail: el });
    if (width === 320) for (const t of await pg.evaluate(TARGETS)) add({ check: 'target-size', rule: 'target-size', page: c, mode: '320px', detail: t });
    await ctx.close();
  }
  if (process.argv.includes('--visual')) { // visual baseline (DS-51): qa/visual/<Card>-<mode>-<width>.png; --compare <dir> reports cards whose pixels changed
    const cmp = arg('compare', ''); mkdirSync(join(HERE, 'visual'), { recursive: true });
    for (const [mode, width] of [['light', 1280], ['light', 390], ['dark', 1280], ['hc-dark', 390]] as const) {
      const { pg, ctx } = await open(c, mode, width); const file = `${c}-${mode}-${width}.png`; const png: Buffer = await pg.screenshot({ fullPage: true, animations: 'disabled' });
      writeFileSync(join(HERE, 'visual', file), png); bump('visual shots');
      if (cmp && existsSync(join(cmp, file)) && !png.equals(readFileSync(join(cmp, file)))) add({ check: 'visual', rule: 'visual-change', page: c, mode: `${mode} ${width}px`, detail: file });
      await ctx.close(); } }
  { const { pg, ctx } = await open(c, 'light', 1280); await pg.addStyleTag({ content: TEXT_SPACING }); await pg.waitForTimeout(100); bump('text-spacing pages');
    for (const el of await pg.evaluate(CLIPPED)) add({ check: 'text-spacing', rule: 'text-spacing-clipped', page: c, mode: '1280px', detail: el }); await ctx.close(); }
  process.stdout.write('.');
}
await browser.close();
mkdirSync(join(HERE, 'results'), { recursive: true });
const summary = { pages: pages.length, modes: MODES, counts, findings };
writeFileSync(join(HERE, 'results', 'latest.json'), JSON.stringify(summary, null, 1));
console.log(`\n${pages.length} pages · ${Object.entries(counts).map(([k, v]) => `${k}: ${v}`).join(' · ')}`);
const by: Record<string, number> = {}; for (const f of findings) by[`${f.check}/${f.rule}`] = (by[`${f.check}/${f.rule}`] ?? 0) + 1;
console.log(findings.length ? `FINDINGS ${findings.length}: ${JSON.stringify(by)}` : 'QA OK: 0 findings outside qa/accepted.json');
process.exit(findings.length ? 1 : 0);
