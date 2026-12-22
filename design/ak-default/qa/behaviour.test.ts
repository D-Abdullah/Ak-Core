// AK Default — behaviour tests in Chromium for things that no card shows (1.0.1, RC101-01, 02, 04 and 05; RC101-R2-02 and 04, F-02, F-06). `npm run qa` runs them after run.ts.
// Usage: node behaviour.test.ts [--tree <another design/ak-default folder>]   (with an older tree: to show that a test failed before its fix)
// RC101-02 and RC101-05 are about texts: the browser shows what the platform does, and the texts must say the same.
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const at = process.argv.indexOf('--tree');
if (process.argv.length > 2 && (at !== 2 || process.argv.length !== 4)) { console.error('usage: node behaviour.test.ts [--tree <design/ak-default folder>]'); process.exit(2); }
const DS = at < 0 ? join(dirname(fileURLToPath(import.meta.url)), '..') : resolve(process.argv[at + 1]);
const read = (f: string) => readFileSync(join(DS, f), 'utf8');
const css = (base: string) => ['exports/' + base, 'exports/ak-components.css', 'exports/brands/demo-aubergine.css'].map(read).join('\n');
let ran = 0, failed = 0;
const check = (id: string, what: string, ok: boolean, got?: unknown) => { ran++; if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${id} ${what}${ok ? '' : `\n     got ${JSON.stringify(got ?? null).slice(0, 500)}`}`); };
const browser = await chromium.launch();

// ── RC101-01: the nearest data-theme decides for a brand element, at any depth
const MODES = ['light', 'dark', 'hc', 'hc-dark'] as const;
const PROBES = ['--color-bg-canvas', '--color-bg-surface', '--color-text-primary', '--color-text-secondary', '--color-text-link', '--color-border-default', '--color-action-primary-bg', '--color-action-primary-bg-hover', '--button-primary-bg', '--color-focus-ring', '--elevation-1', '--elevation-3', '--elevation-5'];
const chains = (n: number): string[][] => (n === 0 ? [[]] : chains(n - 1).flatMap((c) => MODES.map((m) => [...c, m])));
const CHAINS = [1, 2, 3, 4].flatMap(chains); // 340 orders, up to four areas deep
const BRAND = 'data-ak-brand="demo-aubergine"', PROBE = `<i style="forced-color-adjust: none"></i>`;
const nest = (c: string[], own: boolean) => { const outer = own ? c.slice(0, -1) : c; return outer.reduceRight((h, m) => `<div data-theme="${m}">${h}</div>`, `<div class="b" ${BRAND}${own ? ` data-theme="${c.at(-1)}"` : ''}>${PROBE}</div>`); };
const page = async (base: string, body: string, attrs = '', media: Record<string, string> = {}, width = 1280) => { const p = await browser.newPage({ viewport: { width, height: 800 } }); await p.emulateMedia({ reducedMotion: 'reduce', ...media });
  await p.setContent(`<!doctype html><html lang="en" ${attrs}><head><style>${css(base)}</style></head><body>${body}</body></html>`); return p; };
const looks = (p: any, tokens = PROBES): Promise<string[]> => p.evaluate((names: string[]) => { const probes = [...document.querySelectorAll<HTMLElement>('.b > i')]; const out = probes.map(() => '');
  for (const n of names) { const shadow = n.startsWith('--elevation'); for (const e of probes) { e.style.color = shadow ? '' : `var(${n})`; e.style.boxShadow = shadow ? `var(${n})` : ''; } probes.forEach((e, i) => { const s = getComputedStyle(e); out[i] += `${n}=${shadow ? s.boxShadow : s.color};`; }); } return out; }, tokens);
const SETTINGS: [string, Record<string, string>][] = [['no system setting', {}], ['system dark', { colorScheme: 'dark' }], ['system contrast', { contrast: 'more' }], ['system dark and contrast', { colorScheme: 'dark', contrast: 'more' }], ['forced colours', { forcedColors: 'active' }], ['forced colours, system dark', { forcedColors: 'active', colorScheme: 'dark' }]];
for (const base of ['ak-default.css', 'ak-default-fallback.css']) {
  const direct = async (media: Record<string, string>) => { const o: Record<string, string> = {}; for (const m of MODES) { const p = await page(base, nest([], false), `data-theme="${m}"`, media); o[m] = (await looks(p))[0]; await p.close(); } return o; }; // the brand directly in one theme on <html>
  const plain = await direct({});
  check('RC101-01', `${base}: the four modes of the brand differ`, new Set(Object.values(plain)).size === 4, plain);
  for (const [name, media] of SETTINGS) { const want = 'forcedColors' in media ? await direct(media) : plain; // the focus ring has system colours, which follow the system
    for (const root of ['', 'data-theme="hc"', 'data-theme="dark"']) { const wrong: string[] = [];
      for (const own of [false, true]) { const p = await page(base, CHAINS.map((c) => nest(c, own)).join(''), root, media); (await looks(p)).forEach((l, i) => { if (l !== want[CHAINS[i].at(-1)!]) wrong.push(CHAINS[i].join(' > ') + (own ? ' (on the brand element)' : ' > brand')); }); await p.close(); }
      check('RC101-01', `${base}, ${name}, root ${root || 'without a theme'}: ${2 * CHAINS.length} nested areas show the nearest theme`, !wrong.length, { wrong: wrong.length, first: wrong.slice(0, 4) }); }
    if ('forcedColors' in media) continue;
    const mode = `${'contrast' in media ? 'hc' : ''}${'contrast' in media && 'colorScheme' in media ? '-' : ''}${'colorScheme' in media ? 'dark' : ''}` || 'light'; // without a theme anywhere the system decides, except dark on Web
    if (base === 'ak-default-fallback.css') continue; // the brand file itself follows the system with light-dark()
    for (const [attrs, expected] of [['', mode], ['data-ak-platform="web"', mode.replace(/^dark$/, 'light').replace(/-dark$/, '')]]) for (const onRoot of [false, true]) {
      const p = await page(base, onRoot ? PROBE : nest([], false), `${attrs}${onRoot ? ` class="b" ${BRAND}` : ''}`, media); if (onRoot) await p.evaluate(() => { document.body.className = 'b'; });
      const [l] = await looks(p); check('RC101-01', `${base}, ${name}, no theme, ${attrs || 'no platform'}, brand on ${onRoot ? '<html>' : 'a part'}: ${expected}`, l === plain[expected], { l, want: plain[expected] }); await p.close(); } }
}
{ // an area with its own theme inside a brand element that stands in another theme keeps the brand colours of its own mode (light and dark; high contrast states its own values)
  const p = await page('ak-default.css', `<div data-theme="dark"><div ${BRAND}><div data-theme="light" class="b">${PROBE}</div></div></div><div data-theme="light"><div ${BRAND}><div data-theme="dark" class="b">${PROBE}</div></div></div><div data-theme="light"><div class="b" ${BRAND}>${PROBE}</div></div><div data-theme="dark"><div class="b" ${BRAND}>${PROBE}</div></div>`, 'data-theme="light"');
  const colour = (s: string) => s.split(';').filter((x) => !x.startsWith('--elevation')).join(';'); const r = (await looks(p)).map(colour);
  check('RC101-01', 'dark > brand > light area and light > brand > dark area: the brand colours of the area', r[0] === r[2] && r[1] === r[3], r); await p.close(); }
{ // a Web part without a theme has the light colour scheme; a brand in it still belongs to the area
  const plain = await page('ak-default.css', nest([], false), 'data-theme="dark"'), p = await page('ak-default.css', `<div data-ak-platform="web">${nest([], false)}</div>`, 'data-theme="dark"');
  const [a] = await looks(plain), [b] = await looks(p); check('RC101-01', 'dark > Web part without a theme > brand: dark', a === b, { a, b }); await plain.close(); await p.close(); }

// ── F-06: areas inside a brand element. The brand stands before or on each of up to three nested areas, so at least one area is inside it or on it
{ const TOKENS = [...PROBES, '--elevation-dialog', '--color-scrim'], SHADOWS = TOKENS.filter((n) => n.startsWith('--elevation'));
  const cases = [1, 2, 3].flatMap(chains).flatMap((c) => c.flatMap((_, i) => [false, true].map((own) => ({ c, i, own }))));
  const html = ({ c, i, own }: { c: string[]; i: number; own: boolean }) => c.reduceRight((h, m, k) => (k !== i ? `<div data-theme="${m}">${h}</div>` : own ? `<div ${BRAND} data-theme="${m}">${h}</div>` : `<div ${BRAND}><div data-theme="${m}">${h}</div></div>`), `<div class="b">${PROBE}</div>`);
  for (const base of ['ak-default.css', 'ak-default-fallback.css', '../tokens.css']) { const want: Record<string, string> = {}, shadows: Record<string, string> = {};
    for (const m of MODES) { let p = await page(base, nest([], false), `data-theme="${m}"`); want[m] = (await looks(p, TOKENS))[0]; const tint = await p.evaluate(() => { const e = document.querySelector<HTMLElement>('.b > i')!; e.style.color = 'var(--palette-neutral-12)'; return getComputedStyle(e).color.replace(/^rgb\(|\)$/g, ''); }); await p.close();
      p = await page(base, `<div class="b">${PROBE}</div>`, `data-theme="${m}"`); const own = await p.evaluate(() => { const e = document.querySelector<HTMLElement>('.b > i')!; e.style.color = 'var(--palette-neutral-12)'; return getComputedStyle(e).color.replace(/^rgb\(|\)$/g, ''); }); shadows[m] = (await looks(p, SHADOWS))[0].replaceAll(`rgba(${own}, `, m === 'light' ? `rgba(${tint}, ` : `rgba(${own}, `); await p.close(); }
    for (const [root, media] of [['', {}], ['', { colorScheme: 'dark' }], ['', { contrast: 'more' }], ...MODES.map((m) => [`data-theme="${m}"`, {}])] as [string, Record<string, string>][]) {
      const p = await page(base, cases.map(html).join(''), root, media), got = await looks(p, TOKENS), shade = await looks(p, SHADOWS); await p.close();
      const wrong = cases.filter(({ c }, k) => got[k] !== want[c.at(-1)!]).map(({ c, i, own }) => [...c.slice(0, i), own ? 'brand =' : 'brand', ...c.slice(i)].join(' > ')), plain = cases.filter(({ c }, k) => shade[k] !== shadows[c.at(-1)!]);
      const name = `${base}, root ${root || 'without a theme'}${Object.keys(media).length ? `, system ${JSON.stringify(media)}` : ''}: ${cases.length} orders of brand and areas`;
      check('F-06', `${name}: the innermost area has the colours and shadows of the brand in its own theme`, !wrong.length, { wrong: wrong.length, first: wrong.slice(0, 4) });
      check('F-06', `${name}: the shadows are those of the same area without a brand, in light with the tint of the brand`, !plain.length, { wrong: plain.length }); } } }

// ── RC101-04: an open swipe row moves by the width of the actions that show
const act = (hidden: string) => `<button class="ak-swipe__action" data-tone="neutral"${hidden}><span>Edit</span></button>`, H = ' hidden', U = ' hidden="until-found"';
const measure = (p: any) => p.evaluate(() => { const row = document.querySelector('.ak-swipe__row')!; const sum = [...document.querySelectorAll('.ak-swipe__action')].reduce((n, b) => n + b.getBoundingClientRect().width, 0); return { moved: Math.abs(new DOMMatrix(getComputedStyle(row).transform).m41), start: parseFloat(getComputedStyle(row).paddingInlineStart), sum }; });
const fits = (r: { moved: number; sum: number }) => Math.abs(r.moved - r.sum) < 0.6;
for (const dir of ['ltr', 'rtl']) for (const width of [320, 1280]) {
  for (const set of [[''], ['', ''], ['', '', ''], ['', H], [H, ''], ['', H, ''], [H, H, ''], ['', '', H], [H], ['', U, H]]) {
    const p = await page('ak-default.css', `<div dir="${dir}"${set.length === 2 && !set.some(Boolean) ? ' style="--ak-swipe-count: 1"' : ''}><div class="ak-swipe body-md" data-open><div class="ak-swipe__row"><span class="ak-list__text"><span>Layla Hassan</span></span></div><div class="ak-swipe__actions">${set.map(act).join('')}</div></div></div>`, 'data-theme="light"', {}, width);
    const name = `${dir}, ${width} px, ${set.length} action(s)${set.length === 2 && !set.some(Boolean) ? ' inside a part that sets another count' : ''}${set.some(Boolean) ? ` (${set.map((h) => (h === H ? 'hidden' : h ? 'until-found' : 'shown')).join(', ')})` : ''}`;
    const r = await measure(p); check('RC101-04', `${name}: the row moves by the actions that show`, fits(r) && r.start >= r.sum, r);
    if (set.length === 3 && set[1] === H && !set[0]) { await p.evaluate(() => { document.querySelectorAll<HTMLElement>('.ak-swipe__action')[1].hidden = false; }); const s = await measure(p); await p.evaluate(() => { for (const b of [...document.querySelectorAll<HTMLElement>('.ak-swipe__action')].slice(1)) b.hidden = true; }); const t = await measure(p);
      check('RC101-04', `${name}, then three and one: the row follows`, fits(s) && fits(t) && s.sum > r.sum && t.sum < r.sum, { r, s, t }); }
    await p.close(); } }
// RC101-R2-04: a row whose action group is hidden or missing does not move; all 121 sets of no to four actions keep the count of those that show, at most three
{ const swipe = (inner: string) => `<div class="ak-swipe body-md" data-open><div class="ak-swipe__row"><span class="ak-list__text"><span>Layla Hassan</span></span></div>${inner}</div>`, group = (set: string[], attrs = '') => `<div class="ak-swipe__actions"${attrs}>${set.map(act).join('')}</div>`;
  const all = (p: any): Promise<{ moved: number; start: number; sum: number; one: number }[]> => p.evaluate(() => [...document.querySelectorAll('.ak-swipe')].map((s) => { const row = s.querySelector('.ak-swipe__row')!, c = getComputedStyle(row), b = [...s.querySelectorAll('.ak-swipe__action')], w = b.map((e) => (e.checkVisibility() ? e.getBoundingClientRect().width : 0)); return { moved: new DOMMatrix(c.transform).m41, start: parseFloat(c.paddingInlineStart), sum: w.reduce((x, y) => x + y, 0), one: Math.max(0, ...w) }; }));
  const sets = (n: number): string[][] => (n === 0 ? [[]] : sets(n - 1).flatMap((x) => ['', H, U].map((h) => [...x, h]))), SETS = [0, 1, 2, 3, 4].flatMap(sets);
  const NONE: [string, string][] = [['two actions in a hidden group', group(['', ''], H)], ['one action in a hidden group', group([''], H)], ['three actions in a hidden group', group(['', '', ''], H)], ['two actions in a group that is hidden="until-found"', group(['', ''], U)], ['no group', ''], ['an empty group', group([])]];
  for (const dir of ['ltr', 'rtl']) for (const width of [320, 1280]) { const sign = dir === 'rtl' ? 1 : -1;
    const p = await page('ak-default.css', `<div dir="${dir}">${NONE.map(([, h]) => swipe(h)).join('')}</div>`, 'data-theme="light"', {}, width); const r = await all(p);
    NONE.forEach(([name], i) => check('RC101-R2-04', `${dir}, ${width} px, ${name}: the row does not move`, r[i].moved === 0 && r[i].start < 48, r[i]));
    const shown = await p.evaluate(() => { document.querySelector<HTMLElement>('.ak-swipe__actions')!.hidden = false; }).then(() => all(p)); await p.evaluate(() => { document.querySelector<HTMLElement>('.ak-swipe__actions')!.hidden = true; }); const again = await all(p); await p.close();
    check('RC101-R2-04', `${dir}, ${width} px: the group is shown and hidden again, and the row follows`, shown[0].sum > 0 && Math.abs(shown[0].moved - sign * shown[0].sum) < 0.6 && again[0].moved === 0, { shown: shown[0], again: again[0] });
    const q = await page('ak-default.css', `<div dir="${dir}">${[...SETS, ['']].map((x, i) => swipe(i < SETS.length ? group(x) : `<div>${group(['', ''])}</div>`)).join('')}</div>`, 'data-theme="light"', {}, width); const a = await all(q); await q.close(); const one = Math.max(...a.map((x) => x.one));
    const wrong = SETS.filter((x, i) => Math.abs(a[i].moved - sign * one * Math.min(3, x.filter((h) => h !== H).length)) > 0.6); check('RC101-R2-04', `${dir}, ${width} px: ${SETS.length} sets of actions that are shown, hidden or until-found: the row moves by those that show, at most three`, SETS.length === 121 && one > 60 && !wrong.length, wrong.slice(0, 4));
    check('RC101-R2-04', `${dir}, ${width} px: a group inside another element still opens the row`, Math.abs(a.at(-1)!.moved - sign * 2 * one) < 0.6, a.at(-1)); } }

// ── RC101-02: before hydration the page is plain HTML. `disabled` stops a submit button and does not stop a link
{ const hits: string[] = []; const html = { a: '<a class="ak-btn" id="t" aria-busy="true" disabled href="/hit">Open request</a>', b: '<a class="ak-btn" id="t" role="button" aria-busy="true" aria-disabled="true">Open request</a>', c: '<form action="/hit"><input name="q" value="1"><button class="ak-btn" id="t" aria-busy="true" disabled>Send request</button></form>', d: '<form action="/hit"><button class="ak-btn" id="t" aria-busy="true">Send request</button></form>' } as Record<string, string>;
  const server = createServer((q, s) => { const k = (q.url ?? '/').slice(1).replace(/\?.*/, ''); if (k === 'hit') hits.push(k); s.setHeader('content-type', 'text/html'); s.end(`<!doctype html><html lang="en" data-theme="light"><head><title>t</title><style>${css('ak-default.css')}</style></head><body><button id="first">First</button>${html[k] ?? ''}</body></html>`); });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r)); const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const go = async (k: string) => { const out: Record<string, boolean> = {}; const p = await browser.newPage();
    for (const how of ['pointer', 'Enter', 'Tab and Enter']) { await p.goto(`${origin}/${k}`); hits.length = 0; const box = await p.locator('#t').boundingBox();
      if (how === 'pointer') await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2); else { if (how === 'Enter') await p.evaluate(() => document.getElementById('t')!.focus()); else { await p.locator('#first').focus(); await p.keyboard.press('Tab'); } if (await p.evaluate(() => document.activeElement?.id !== 'first')) await p.keyboard.press('Enter'); }
      await p.waitForTimeout(250); out[how] = hits.length > 0 || !p.url().endsWith(`/${k}`); } await p.close(); return out; };
  const all = (o: Record<string, boolean>, v: boolean) => Object.values(o).every((x) => x === v);
  const a = await go('a'), b = await go('b'), c = await go('c'), d = await go('d'); server.close();
  check('RC101-02', 'platform: a busy link with href and disabled still opens, by pointer and by key', all(a, true), a);
  check('RC101-02', 'platform: a busy submit button without disabled still submits', all(d, true), d);
  check('RC101-02', 'the documented way for a link, no href and aria-disabled: no navigation and no request', all(b, false), b);
  check('RC101-02', 'the documented way for a submit button, disabled: no request', all(c, false), c);
  const plain = (s: string) => s.replace(/\n \* ?/g, ' ').replace(/\s+/g, ' ');
  for (const f of ['governance/migration.md', 'platforms/README.md', 'platforms/angular/src/lib/ak-button.ts']) { const t = plain(read(f));
    check('RC101-02', `${f} tells a button from a link`, /link ignores `disabled`/.test(t) && /without `href` .{0,120}`aria-disabled="true"` until/.test(t) && !/bind `disabled` too/i.test(t), t.match(/.{0,60}bind `disabled`.{0,80}/i)?.[0] ?? 'no such advice'); } }

// ── RC101-05 and RC101-R2-02: a scrolling dialog body needs its own tab stop, whatever controls it holds. Chromium 132 and later add
//    one to a scroll area without keyboard-focusable content (https://developer.chrome.com/blog/keyboard-focusable-scrollers) and no switch turns that off; tabindex="-1" on the body does. It stands for a browser that adds none
{ const NONE = 'tabindex="-1"', text = '<p>One more line of the request.</p>'.repeat(60);
  const reach = async (attrs: string, control: string) => { const p = await browser.newPage({ viewport: { width: 800, height: 600 } }); await p.setContent(`<!doctype html><html lang="en"><body><dialog id="d" aria-label="Request"><button id="top">Help</button><div id="body" ${attrs} style="max-block-size: 160px; overflow: auto">${control}${text}</div><button id="end">Close</button></dialog></body></html>`);
    await p.evaluate(() => { (document.getElementById('d') as HTMLDialogElement).showModal(); document.getElementById('top')!.focus(); }); let inside = false;
    for (let i = 0; i < 4 && !inside; i++) { await p.keyboard.press('Tab'); inside = await p.evaluate(() => document.getElementById('body')!.contains(document.activeElement)); }
    if (inside) for (let i = 0; i < 40; i++) await p.keyboard.press('PageDown'); await p.waitForTimeout(300);
    const end = await p.evaluate(() => { const b = document.getElementById('body')!; return b.scrollTop + b.clientHeight >= b.scrollHeight - 1; }); await p.close(); return inside && end; };
  const stop = 'tabindex="0" role="region" aria-label="Request details"';
  for (const [name, control] of [['only a disabled field', '<input aria-label="Note" disabled>'], ['only a control with tabindex="-1"', '<button tabindex="-1">Copy</button>'], ['no control', '']]) {
    check('RC101-05', `platform: a body with ${name} and no tab stop cannot be scrolled with the keyboard`, !(await reach(NONE, control)));
    check('RC101-05', `the documented way, a body with ${name}: Tab reaches it and Page Down shows its end`, await reach(stop, control)); }
  const RULE = /A body that can scroll needs tabindex="0", role="region" and a name, whatever controls it holds/;
  for (const f of ['source/docs.ts', 'components/Dialog/README.md']) { const t = read(f); check('RC101-R2-02', `${f}: every dialog body that can scroll needs a tab stop, whatever controls it holds`, RULE.test(t) && !/Tab reaches nothing|has no control in it/.test(t), t.match(/A body that can scroll[^:]*/)?.[0]); }
  check('RC101-R2-02', 'components/Drawer/README.md has the same rule for the side panel', /A body that can scroll needs tabindex="0", role="region" and a name, as in Dialog/.test(read('components/Drawer/README.md'))); check('RC101-R2-02', 'components/MobileDrawer/README.md says when a body needs none', /only links and buttons needs no tab stop of its own/.test(read('components/MobileDrawer/README.md')));
  // a body written as the guideline of the tree under test says: the control takes the scroll keys, and the end of the body must still be reached
  const advised = RULE.test(read('components/Dialog/README.md')) ? stop : '', CONTROLS = [['a select', '<select aria-label="Reason"><option>One<option>Two<option>Three</select>'], ['a range slider', '<input type="range" aria-label="Limit">'], ['a listbox that takes the keys', '<div role="listbox" tabindex="0" aria-label="Team" onkeydown="event.preventDefault()"><div role="option" aria-selected="true">Team 7</div></div>']];
  const walk = async (dir: string, kind: string, attrs: string, control: string) => { const p = await page('ak-default.css', `<dialog class="ak-${kind}" id="d" aria-label="Request"><div class="ak-${kind}__header"><button id="top">Help</button></div><div class="ak-${kind}__body" id="body" ${attrs}>${control}${text}</div><div class="ak-${kind}__footer"><button id="end">Close</button></div></dialog>`, `data-theme="light" dir="${dir}"`);
    await p.evaluate(() => { (document.getElementById('d') as HTMLDialogElement).showModal(); document.getElementById('top')!.focus(); }); let most = 0, scrolls = false; // each stop in the body gets the scroll keys; then the scroll animation ends
    for (let i = 0; i < 4; i++) { await p.keyboard.press('Tab'); if (!(await p.evaluate(() => document.getElementById('body')!.contains(document.activeElement)))) continue; for (const k of ['PageDown', 'End', 'ArrowDown']) for (let n = 0; n < 12; n++) await p.keyboard.press(k);
      await p.evaluate(async () => { const b = document.getElementById('body')!; for (let same = 0, y = -1; same < 3; ) { await new Promise((r) => setTimeout(r, 60)); same = b.scrollTop === y ? same + 1 : 0; y = b.scrollTop; } });
      const r = await p.evaluate(() => { const b = document.getElementById('body')!; return { can: b.scrollHeight > b.clientHeight + 100, at: (b.scrollTop + b.clientHeight) / b.scrollHeight }; }); scrolls ||= r.can; most = Math.max(most, r.at); } await p.close(); return scrolls && most > 0.995; };
  for (const dir of ['ltr', 'rtl']) for (const kind of ['dialog', 'sidepanel']) for (const [name, control] of CONTROLS) {
    check('RC101-R2-02', `platform: ${dir}, ${kind} body with only ${name} and no tab stop: the end is out of reach`, !(await walk(dir, kind, '', control)));
    check('RC101-R2-02', `${dir}, ${kind} body with only ${name}, written as the guideline says: the keyboard reaches the end`, await walk(dir, kind, advised, control)); }
  for (const dir of ['ltr', 'rtl']) { const n = 40, p = await page('ak-default.css', `<dialog class="ak-drawer" id="d" aria-label="Menu"><nav class="ak-drawer__body" id="body" aria-label="Main"><ul class="ak-navlist">${Array.from({ length: n }, (_, i) => `<li><a class="ak-navitem" href="#${i}"><span>Page ${i}</span></a></li>`).join('')}</ul></nav></dialog>`, `data-theme="light" dir="${dir}"`);
    await p.evaluate(() => { (document.getElementById('d') as HTMLDialogElement).showModal(); document.querySelector('a')!.focus(); }); for (let i = 1; i < n; i++) await p.keyboard.press('Tab'); const r = await p.evaluate(() => { const b = document.getElementById('body')!, x = document.activeElement!.getBoundingClientRect(), y = b.getBoundingClientRect(); return { on: document.activeElement!.textContent, top: b.scrollTop, seen: x.top >= y.top && x.bottom <= y.bottom + 1 }; }); await p.close();
    check('RC101-R2-02', `${dir}, drawer body with only links: Tab reaches the last one and shows it`, r.on === `Page ${n - 1}` && r.top > 0 && r.seen, r); } }

// ── F-02: the focus ring of a body that is a tab stop is on all four sides. The scrollbars are shown (Playwright hides them), because a scroll area has one on most desktops
{ const bars = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] }); const LOOKS: [string, string, Record<string, string>][] = [...MODES.map((m) => [m, m, {}] as [string, string, Record<string, string>]), ['forced colours', 'light', { forcedColors: 'active' }], ['forced colours, system dark', 'dark', { forcedColors: 'active', colorScheme: 'dark' }]];
  const fields = Array.from({ length: 14 }, (_, i) => `<div class="ak-field"><label class="ak-field__label label" for="f${i}">Field ${i}</label><div class="ak-control"><input id="f${i}" value="Value"></div></div><p>Text ${i}</p>`).join('');
  for (const [name, mode, media] of LOOKS) for (const kind of ['dialog', 'sidepanel', 'drawer']) for (const [head, foot] of [[true, true], [true, false], [false, true], [false, false]]) { const sides: number[][] = []; let colour = true;
    const p = await bars.newPage({ viewport: { width: 800, height: 500 } }); await p.emulateMedia({ reducedMotion: 'reduce', ...media });
    await p.setContent(`<!doctype html><html lang="en" data-theme="${mode}"><head><style>${css('ak-default.css')}\n* { transition: none !important; }</style></head><body><dialog class="ak-${kind}" id="d" aria-label="Request">${head ? `<div class="ak-${kind}__header"><h2 class="heading-md">Request</h2></div>` : ''}<div class="ak-${kind}__body" id="body" tabindex="0" role="region" aria-label="Request details">${fields}</div>${foot ? `<div class="ak-${kind}__footer"><span>Three items</span></div>` : ''}</dialog><i id="ring" style="color: var(--color-focus-ring)"></i></body></html>`);
    for (const top of [0, 333, 99999]) { const at = (on: boolean) => p.evaluate(({ on, top }: { on: boolean; top: number }) => { const d = document.getElementById('d') as HTMLDialogElement, b = document.getElementById('body')!; if (!d.open) d.showModal(); if (on) b.focus({ focusVisible: true, preventScroll: true } as FocusOptions); else (document.activeElement as HTMLElement).blur(); b.scrollTop = top; }, { on, top });
      await at(false); const off = (await p.screenshot()).toString('base64'); await at(true); const on = (await p.screenshot()).toString('base64');
      const r = await p.evaluate(async ({ off, on }: { off: string; on: string }) => { const px = async (s: string) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d')!; c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height); };
        const A = await px(off), B = await px(on), b = document.getElementById('body')!.getBoundingClientRect(), ring = getComputedStyle(document.getElementById('ring')!).color.match(/\d+/g)!.slice(0, 3).map(Number); let other = 0;
        const like = (I: ImageData, k: number) => [0, 1, 2].every((j) => Math.abs(I.data[k + j] - ring[j]) < 8);
        // a ring pixel is one that the focus changes; a line of the content at the same place can have the colour of the ring already (high contrast)
        const hit = (x: number, y: number) => { const k = (y * A.width + x) * 4; if (x < 0 || y < 0 || x >= A.width || y >= A.height) return false; if ([0, 1, 2].every((j) => Math.abs(A.data[k + j] - B.data[k + j]) < 24)) return like(A, k) && like(B, k); if (!like(B, k)) other++; return true; };
        const l = Math.round(b.left), t = Math.round(b.top), e = Math.round(b.right) - 1, z = Math.round(b.bottom) - 1, part = (n: number, f: (i: number, d: number) => boolean) => { let c = 0; for (let i = 0; i < n; i++) if (f(i, 0) || f(i, 1)) c++; return Math.round((100 * c) / n); }; // the two pixels inside each edge
        return { sides: [part(e - l, (i, d) => hit(l + i, t + d)), part(e - l, (i, d) => hit(l + i, z - d)), part(z - t, (i, d) => hit(l + d, t + i)), part(z - t, (i, d) => hit(e - d, t + i))], other }; }, { off, on }); sides.push(r.sides); colour &&= r.other < 60; } await p.close();
    check('F-02', `${name}, ${kind}, ${head ? 'with' : 'no'} header, ${foot ? 'with' : 'no'} footer: ring pixels on top, bottom, left and right at three scroll positions`, sides.flat().every((n) => n >= 90) && ('forcedColors' in media || colour), { sides, colour }); }
  await bars.close(); }

console.log(`chromium ${browser.version()}; ${ran} checks, failed: ${failed}`); await browser.close(); process.exit(failed ? 1 : 0);
