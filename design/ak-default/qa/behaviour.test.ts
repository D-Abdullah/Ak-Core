// AK Default — behaviour tests in Chromium for things that no card shows (1.0.1, RC101-01, 02, 04 and 05; RC101-R2-02 and 04, F-02, F-06, RC101-R3-05 and 06, PRB-DS-265). `npm run qa` runs them after run.ts.
// Usage: node behaviour.test.ts [--tree <another design/ak-default folder>]   (with an older tree: to show that a test failed before its fix)
// RC101-02 and RC101-05 are about texts: the browser shows what the platform does, and the texts must say the same.
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chartCases } from './charts-cases.ts';

const { chromium } = createRequire(import.meta.url)('playwright');
const at = process.argv.indexOf('--tree');
if (process.argv.length > 2 && (at !== 2 || process.argv.length !== 4)) { console.error('usage: node behaviour.test.ts [--tree <design/ak-default folder>]'); process.exit(2); }
const DS = at < 0 ? join(dirname(fileURLToPath(import.meta.url)), '..') : resolve(process.argv[at + 1]);
const read = (f: string) => readFileSync(join(DS, f), 'utf8');
const css = (base: string) => ['exports/' + base, 'exports/ak-components.css', 'exports/brands/demo-aubergine.css', 'exports/brands/demo-forest.css'].map(read).join('\n');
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

// RC101-R3-06: what the texts say about hidden is what the CSS does: it counts on the group and on its actions, and not on an element around the group
check('RC101-R3-06', 'the SwipeActions guideline and the migration guide say where hidden goes', /put hidden on the action or on \.ak-swipe__actions; hidden on an element around the group does not count, and the row still moves/.test(read('components/SwipeActions/README.md')) && /`hidden` on an element around the group does not count/.test(read('governance/migration.md')));
for (const dir of ['ltr', 'rtl']) { const row = (wrap: string, own: string, one: string) => `<div class="ak-swipe body-md" data-open><div class="ak-swipe__row"><span class="ak-list__text"><span>Layla Hassan</span></span></div><div${wrap}><div class="ak-swipe__actions"${own}>${act(one)}${act(one)}</div></div></div>`;
  const p = await page('ak-default.css', `<div dir="${dir}">${row('', H, '')}${row('', '', H)}${row(H, '', '')}</div>`, 'data-theme="light"'); const moved: number[] = await p.evaluate(() => [...document.querySelectorAll('.ak-swipe__row')].map((e) => Math.abs(new DOMMatrix(getComputedStyle(e).transform).m41))); await p.close();
  check('RC101-R3-06', `${dir}: hidden on the group or on both actions: the row does not move; on an element around the group: it moves, as the texts say`, moved[0] === 0 && moved[1] === 0 && moved[2] > 100, moved); }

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
  for (const f of ['source/docs/overlays.ts', 'components/Dialog/README.md']) { const t = read(f); check('RC101-R2-02', `${f}: every dialog body that can scroll needs a tab stop, whatever controls it holds`, RULE.test(t) && !/Tab reaches nothing|has no control in it/.test(t), t.match(/A body that can scroll[^:]*/)?.[0]); }
  check('RC101-R2-02', 'components/Drawer/README.md has the same rule for the side panel', /A body that can scroll needs tabindex="0", role="region" and a name, as in Dialog/.test(read('components/Drawer/README.md'))); const drawer = read('components/MobileDrawer/README.md'); check('RC101-R2-02', 'components/MobileDrawer/README.md says when a body needs none', /A body in which Tab reaches all of the content, such as one with only enabled links and buttons, needs no tab stop of its own/.test(drawer));
  check('RC101-R3-05', 'components/MobileDrawer/README.md: disabled buttons and links with tabindex="-1" do not count as reached', /Any other body that can scroll needs tabindex="0", for example one with text, with disabled buttons or with links that have tabindex="-1"/.test(drawer) && !/only links and buttons needs/.test(drawer));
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
    check('RC101-R2-02', `${dir}, drawer body with only links: Tab reaches the last one and shows it`, r.on === `Page ${n - 1}` && r.top > 0 && r.seen, r);
    // RC101-R3-05: the same drawer when no entry takes the focus. Without a tab stop its end is out of reach (tabindex="-1" stands for a browser that adds none, as above); with the one of the guideline the keys reach it, and the nav keeps its role and name
    const off = async (attrs: string) => { const q = await page('ak-default.css', `<dialog class="ak-drawer" id="d" aria-label="Menu"><button id="top">Close</button><nav class="ak-drawer__body" id="body" aria-label="Main" ${attrs}><ul class="ak-navlist">${Array.from({ length: n }, (_, i) => `<li>${i % 2 ? `<a class="ak-navitem" href="#${i}" tabindex="-1"><span>Page ${i}</span></a>` : `<button class="ak-navitem" disabled><span>Page ${i}</span></button>`}</li>`).join('')}</ul></nav></dialog>`, `data-theme="light" dir="${dir}"`);
      await q.evaluate(() => { (document.getElementById('d') as HTMLDialogElement).showModal(); document.getElementById('top')!.focus(); }); await q.keyboard.press('Tab'); for (let i = 0; i < 20; i++) await q.keyboard.press('PageDown'); await q.waitForTimeout(300);
      const end = await q.evaluate(() => { const b = document.getElementById('body')!; return b.scrollHeight > b.clientHeight + 100 && b.scrollTop + b.clientHeight >= b.scrollHeight - 1; }), named = await q.getByRole('navigation', { name: 'Main' }).count(); await q.close(); return { end, named }; };
    const none = await off(NONE), own = await off('tabindex="0"'); check('RC101-R3-05', `platform: ${dir}, drawer body with only disabled buttons and links with tabindex="-1", no tab stop: the end is out of reach`, !none.end, none); check('RC101-R3-05', `${dir}, the same body written as the guideline says: the keyboard reaches the end, and it is still the navigation`, own.end && own.named === 1, own); } }

// ── F-02: the focus ring of a body that is a tab stop is on all four sides. The scrollbars are shown (Playwright hides them), because a scroll area has one on most desktops; in right-to-left it is on the left, which is inline-end there (LR-04)
{ const bars = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] }); const LOOKS: [string, string, Record<string, string>][] = [...MODES.map((m) => [m, m, {}] as [string, string, Record<string, string>]), ['forced colours', 'light', { forcedColors: 'active' }], ['forced colours, system dark', 'dark', { forcedColors: 'active', colorScheme: 'dark' }]];
  const fields = Array.from({ length: 14 }, (_, i) => `<div class="ak-field"><label class="ak-field__label label" for="f${i}">Field ${i}</label><div class="ak-control"><input id="f${i}" value="Value"></div></div><p>Text ${i}</p>`).join('');
  for (const dir of ['ltr', 'rtl']) for (const [name, mode, media] of LOOKS) for (const kind of ['dialog', 'sidepanel', 'drawer']) for (const [head, foot] of [[true, true], [true, false], [false, true], [false, false]]) { const sides: number[][] = []; let colour = true, bar = 0;
    const p = await bars.newPage({ viewport: { width: 800, height: 500 } }); await p.emulateMedia({ reducedMotion: 'reduce', ...media });
    await p.setContent(`<!doctype html><html lang="en" dir="${dir}" data-theme="${mode}"><head><style>${css('ak-default.css')}\n* { transition: none !important; }</style></head><body><dialog class="ak-${kind}" id="d" aria-label="Request">${head ? `<div class="ak-${kind}__header"><h2 class="heading-md">Request</h2></div>` : ''}<div class="ak-${kind}__body" id="body" tabindex="0" role="region" aria-label="Request details">${fields}</div>${foot ? `<div class="ak-${kind}__footer"><span>Three items</span></div>` : ''}</dialog><i id="ring" style="color: var(--color-focus-ring)"></i></body></html>`);
    for (const top of [0, 333, 99999]) { const at = (on: boolean) => p.evaluate(({ on, top }: { on: boolean; top: number }) => { const d = document.getElementById('d') as HTMLDialogElement, b = document.getElementById('body')!; if (!d.open) d.showModal(); if (on) b.focus({ focusVisible: true, preventScroll: true } as FocusOptions); else (document.activeElement as HTMLElement).blur(); b.scrollTop = top; }, { on, top });
      await at(false); const off = (await p.screenshot()).toString('base64'); await at(true); const on = (await p.screenshot()).toString('base64');
      const r = await p.evaluate(async ({ off, on }: { off: string; on: string }) => { const px = async (s: string) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d')!; c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height); };
        const A = await px(off), B = await px(on), b = document.getElementById('body')!.getBoundingClientRect(), ring = getComputedStyle(document.getElementById('ring')!).color.match(/\d+/g)!.slice(0, 3).map(Number); let other = 0;
        const like = (I: ImageData, k: number) => [0, 1, 2].every((j) => Math.abs(I.data[k + j] - ring[j]) < 8);
        // a ring pixel is one that the focus changes; a line of the content at the same place can have the colour of the ring already (high contrast)
        const hit = (x: number, y: number) => { const k = (y * A.width + x) * 4; if (x < 0 || y < 0 || x >= A.width || y >= A.height) return false; if ([0, 1, 2].every((j) => Math.abs(A.data[k + j] - B.data[k + j]) < 24)) return like(A, k) && like(B, k); if (!like(B, k)) other++; return true; };
        const l = Math.round(b.left), t = Math.round(b.top), e = Math.round(b.right) - 1, z = Math.round(b.bottom) - 1, part = (n: number, f: (i: number, d: number) => boolean) => { let c = 0; for (let i = 0; i < n; i++) if (f(i, 0) || f(i, 1)) c++; return Math.round((100 * c) / n); }; // the two pixels inside each edge
        return { sides: [part(e - l, (i, d) => hit(l + i, t + d)), part(e - l, (i, d) => hit(l + i, z - d)), part(z - t, (i, d) => hit(l + d, t + i)), part(z - t, (i, d) => hit(e - d, t + i))], other }; }, { off, on }); sides.push(r.sides); colour &&= r.other < 60; } bar = await p.evaluate(() => document.getElementById('body')!.clientLeft); await p.close();
    check(dir === 'rtl' ? 'LR-04' : 'F-02', `${dir === 'rtl' ? 'rtl, scrollbar on the left (inline-end), ' : ''}${name}, ${kind}, ${head ? 'with' : 'no'} header, ${foot ? 'with' : 'no'} footer: ring pixels on top, bottom, left and right at three scroll positions`, sides.flat().every((n) => n >= 90) && ('forcedColors' in media || colour) && (dir === 'rtl' ? bar >= 10 : bar === 0), { sides, colour, bar }); }
  await bars.close(); }

// ── PRB-DS-265: the modal dialogs of the cards on a very low screen (320 x 256 is 1280 x 1024 at 400% zoom), with the text of the card and a long one, at 100% and 200% text size. Everything can be scrolled into view,
//    a control that gets the focus shows, and nothing is wider than the screen. A line of text counts as seen from 70% of its height, a control when all of it shows, or 44 px (a touch target). The Angular confirm dialog: ai/prep/evidence/ds-1.0.1/r1-platforms/ng-proof.mjs
//    Not here, because it is open: menu, popover, filter panel, listbox, calendar and sheets with the popover attribute, and at 200% text size the result list of the command palette and its last key hint in Arabic (PRB-DS-266, to be closed before the gate of 2.0)
{ const LONG = { ar: ' يبقى الطلب مفتوحًا حتى يراجعه عمر نبيل، ثم ينتقل مع مرفقاته إلى الأرشيف.', en: ' The request stays open until Omar Nabil has reviewed it, and then moves to the archive with its attachments.' };
  const AT = { top: 'inset-block-start: 4px', middle: 'inset-block-start: 110px', bottom: 'inset-block-end: 4px' }, OWN = 'box-sizing: border-box; max-block-size: 100%; overflow: auto';
  const LOW: [string, string, 'dialog' | 'popover' | 'anchored' | 'fixed', string?][] = [['Dialog', '.ak-dialog', 'dialog'], ['Drawer', '.ak-sidepanel', 'dialog'], ['MobileDrawer', '.ak-drawer', 'dialog'], ['CommandPalette', '.ak-palette', 'dialog'], ['BottomSheet', '.ak-sheet', 'dialog'], ['ActionSheet', '.ak-actionsheet', 'dialog'],
    ['Toast', '.ak-toast-region', 'fixed', OWN], ['ConsentBanner', '.ak-consent', 'fixed', OWN]]; // these two are placed by the product, with the declarations that governance/migration.md gives
  check('PRB-DS-265', 'governance/migration.md gives these declarations for a toast region and a consent banner', read('governance/migration.md').includes(`\`${OWN}\``) && /\.ak-toast-region[^|]*\.ak-consent/.test(read('governance/migration.md')));
  const card = await browser.newPage(); const opened = async (html: string, how: string, lang: 'ar' | 'en', size: number, times: number, at: string, own = '', view = { width: 320, height: 256 }) => { const p = await browser.newPage({ viewport: view }); await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.setContent(`<!doctype html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}" data-theme="light" data-ak-platform="web" style="font-size: ${size}px"><head><style>${css('ak-default.css')}\n* { transition: none !important; } #s[data-own] { position: fixed; inset-block-end: 0; inset-inline: 0; ${own} }</style></head><body style="margin: 0"><button id="t" popovertarget="s" style="position: fixed; inset-inline-start: 8px; ${at}">T</button><div id="w"></div></body></html>`);
    await p.evaluate(({ html, how, long }: { html: string; how: string; long: string }) => { const w = document.getElementById('w')!; w.innerHTML = html; let s = w.firstElementChild as HTMLElement; if (how === 'dialog' && s.tagName !== 'DIALOG') { const d = document.createElement('dialog'); for (const a of s.attributes) d.setAttribute(a.name, a.value); d.append(...s.childNodes); s.replaceWith(d); s = d; } s.removeAttribute('open'); s.id = 's';
      if (long) (s.querySelector('p:not(.ak-actionsheet__title)') ?? s.querySelector('.ak-menuitem__meta, .ak-option span, h2, strong') ?? s).append(long);
      if (how === 'dialog') (s as HTMLDialogElement).showModal(); else if (how === 'fixed') s.dataset.own = ''; else { if (how === 'anchored') s.style.setProperty('position-area', 'block-end span-inline-end'); s.setAttribute('popover', ''); document.getElementById('t')!.click(); } }, { html, how, long: LONG[lang].repeat(times) }); return p; };
  const missed = (p: any, open: string): Promise<string[]> => p.evaluate((open: string) => { const s = document.getElementById('s')!, out: string[] = [], C = 'button, input, select, textarea, a[href], [role="option"], [role="switch"]';
    const chain = (e: Element) => { const a: Element[] = []; for (let x: Element | null = e; x && x !== s; ) { x = x.parentElement; if (x) a.push(x); } return a; }, scrolls = (e: Element) => /auto|scroll/.test(getComputedStyle(e).overflowY);
    const seen = (rect: () => DOMRect, up: Element[], part: number, most = 56) => { let t = 0, b = innerHeight; for (const e of up) if (getComputedStyle(e).overflowY !== 'visible') { const q = e.getBoundingClientRect(); t = Math.max(t, q.top); b = Math.min(b, q.bottom); } const r = rect(); return Math.min(r.bottom, b) - Math.max(r.top, t) >= Math.min(r.height, most) * part - 1.5; };
    const into = (rect: () => DOMRect, up: Element[]) => { for (const e of up) if (scrolls(e)) { const r = rect(), q = e.getBoundingClientRect(); e.scrollTop += (r.top + r.bottom) / 2 - (q.top + q.bottom) / 2; } }; // as a person scrolls: an area that hides its overflow stays as it is
    for (const e of s.querySelectorAll<HTMLElement>('*')) { if (!e.checkVisibility() || (open && e.closest(open))) continue; const name = (e.getAttribute('aria-label') ?? e.textContent ?? '').trim().slice(0, 24);
      if (e.matches(C)) { const box = () => e.getBoundingClientRect(); into(box, chain(e)); if (!seen(box, chain(e), 1, 44)) out.push(`scroll, control: ${name}`); for (const x of [s, ...s.querySelectorAll('*')]) x.scrollTop = 0; if (e.matches('[role="option"]')) e.scrollIntoView({ block: 'nearest' }); else { (document.activeElement as HTMLElement).blur(); e.focus(); } if ((e === document.activeElement || e.matches('[role="option"]')) && !seen(box, chain(e), 0.7)) out.push(`focus, control: ${name}`); }
      const own = [...e.childNodes].filter((n) => n.nodeType === 3 && n.nodeValue!.trim()); if (!own.length || e.closest('option, .ak-vh, textarea')) continue; const line = (last: boolean) => () => { const r = document.createRange(); r.selectNodeContents(last ? own.at(-1)! : own[0]); const l = [...r.getClientRects()]; return last ? l.at(-1)! : l[0]; };
      for (const last of [false, true]) if (line(last)()?.width > 1) { into(line(last), [e, ...chain(e)]); if (!seen(line(last), [e, ...chain(e)], 0.7)) out.push(`scroll, ${last ? 'last' : 'first'} line: ${name}`); } }
    const q = s.getBoundingClientRect(); if (q.left < -0.5 || q.right > innerWidth + 0.5) out.push(`wider than the screen: ${Math.round(q.left)} to ${Math.round(q.right)}`); return out; }, open);
  for (const [name, sel, how, own] of LOW) for (const lang of ['ar', 'en'] as const) { await card.goto(`file://${join(DS, 'components', name, 'preview.html')}`); const html: string = await card.evaluate(({ sel, lang }: { sel: string; lang: string }) => [...document.querySelectorAll(sel)].find((e) => e.closest<HTMLElement>('[lang]')?.lang === lang)!.outerHTML, { sel, lang });
    for (const size of [16, 32]) { const wrong: string[] = [], open = sel !== '.ak-palette' || size === 16 ? '' : lang === 'ar' ? '.ak-palette__list, .ak-palette__foot > :last-child' : '.ak-palette__list'; // what is open, PRB-DS-266; the width, the field and the other hints are tested
      for (const times of [0, 6]) for (const [where, at] of Object.entries(AT)) { if ((how === 'dialog' || how === 'fixed') && where !== 'top') continue; const p = await opened(html, how, lang, size, times, at, own); (await missed(p, open)).forEach((m) => wrong.push(`${times ? 'long' : 'usual'} text, trigger ${where}: ${m}`)); await p.close(); }
      check('PRB-DS-265', `320 x 256, ${lang}, ${size === 16 ? 'usual' : '200%'} text size: ${sel} as ${{ dialog: 'a modal dialog', popover: 'a popover', anchored: 'a popover beside its trigger', fixed: 'a part at the edge of the screen, with the declarations of migration.md' }[how]}: all of it${open ? ` but ${open} (PRB-DS-266)` : ''} can be reached`, !wrong.length, { wrong: wrong.length, first: wrong.slice(0, 4) }); } }
  await card.close();
  // keys only: a long sheet scrolls from the control that has the focus
  for (const lang of ['ar', 'en'] as const) for (const [kind, how] of [['ak-sheet', 'dialog']]) { const p = await opened(`<div class="${kind}" role="dialog" aria-label="Request"><button class="ak-btn" id="first">Close</button><p>${'One more line of the request. '.repeat(30)}<b id="last">End</b></p></div>`, how, lang, 16, 0, AT.top); await p.focus('#first'); for (let i = 0; i < 4; i++) { await p.keyboard.press('End'); await p.waitForTimeout(250); }
    const r = await p.evaluate(() => { const q = document.getElementById('last')!.getBoundingClientRect(), s = document.getElementById('s')!.getBoundingClientRect(); return { bottom: Math.round(q.bottom), box: Math.round(s.bottom), screen: innerHeight }; }); await p.close(); check('PRB-DS-265', `320 x 256, ${lang}, long .${kind} as a ${how}: the keyboard reaches the last line`, r.bottom <= Math.min(r.box, r.screen) + 1, r); }
  // where there is room, a popover stays beside its trigger, below it or flipped above it, and has its own height
  for (const lang of ['ar', 'en'] as const) for (const view of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) for (const [where, at, above] of [['top', AT.top, false], ['bottom', AT.bottom, true]] as const) { const p = await opened(`<div class="ak-popover" role="dialog" aria-label="Request"><p>${'One more line of the request. '.repeat(20)}</p></div>`, 'popover', lang, 16, 0, at, '', view);
    const r = await p.evaluate(() => { const s = document.getElementById('s')!, a = s.getBoundingClientRect(), t = document.getElementById('t')!.getBoundingClientRect(); return { above: Math.round(t.top - a.bottom), below: Math.round(a.top - t.bottom), limit: getComputedStyle(s).maxBlockSize, inside: a.top >= 0 && a.bottom <= innerHeight }; }); await p.close();
    check('PRB-DS-265', `${view.width} x ${view.height}, ${lang}, trigger at the ${where}: the popover is ${above ? 'flipped above' : 'below'} it, without a limit`, (above ? r.above : r.below) === 8 && r.limit === 'none' && r.inside, r); } }

// ── T1.3: a chart follows its container. Its text keeps its size (at least 11 px as drawn), no label touches another one or leaves the screen, and every chart has a title, a sentence and its numbers as a table
{ const card = read('components/ChartKit/preview.html');
  for (const lang of ['ar', 'en'] as const) { const part = new RegExp(`<section class="pv-panel" dir="\\w+" lang="${lang}"[^>]*>([\\s\\S]*?)</section>`).exec(card)![1];
    for (const width of [320, 390, 768, 1280]) { const p = await page('ak-default.css', `<main dir="${lang === 'ar' ? 'rtl' : 'ltr'}" lang="${lang}">${part}</main>`, 'data-theme="light"', {}, width);
      const r = await p.evaluate(() => [...document.querySelectorAll('.ak-chart:is([data-ak-chart="bar"], [data-ak-chart="line"], [data-ak-chart="area"])')].map((f) => { const svg = f.querySelector(':scope > svg')!, texts = [...svg.querySelectorAll('text')], name = (e: Element) => e.textContent!.trim();
        const box = texts.map((t) => ({ t: name(t), b: t.getBoundingClientRect(), px: parseFloat(getComputedStyle(t).fontSize) * Math.hypot((t as SVGTextElement).getScreenCTM()!.a, (t as SVGTextElement).getScreenCTM()!.b) }));
        const cells = [...f.querySelectorAll('table td')].map((c) => parseFloat(c.textContent!)), said = document.getElementById(svg.getAttribute('aria-describedby') ?? '');
        return { texts: box.length, small: box.filter((x) => x.px < 11).map((x) => `${x.t} ${x.px.toFixed(1)} px`), out: box.filter((x) => x.b.left < 0 || x.b.right > innerWidth).map((x) => x.t),
          touch: box.flatMap((x, i) => box.slice(i + 1).filter((y) => x.b.left < y.b.right && y.b.left < x.b.right && x.b.top < y.b.bottom && y.b.top < x.b.bottom).map((y) => `${x.t} / ${y.t}`)),
          title: !!f.querySelector('figcaption')?.textContent!.trim(), sentence: !!said && f.contains(said) && /\.$/.test(name(said)), marks: [...svg.querySelectorAll('text.s1')].map((t) => parseFloat(/[\d.]+/.exec(t.textContent!)?.[0] ?? 'NaN')).every((n) => cells.includes(n)) && cells.length > 0 }; }));
      const whole = await p.evaluate(() => [...document.querySelectorAll('.ak-chart[data-ak-chart]')].map((f) => !!f.querySelector('figcaption')?.textContent!.trim() && !!f.querySelector('.ak-chart__summary')?.textContent!.trim() && f.querySelectorAll('.ak-chart__data tbody td').length >= 3 && !!f.querySelector(':scope > svg'))); await p.close();
      check('T1.3', `${lang}, ${width} px: chart text of at least 11 px that touches nothing and stays on the screen`, r.length === 3 && r.every((x: any) => x.texts > 5 && !x.small.length && !x.touch.length && !x.out.length), r);
      check('T1.3', `${lang}, ${width} px: each chart has a title, a sentence and its numbers as a table`, r.length === 3 && r.every((x: any) => x.title && x.sentence && x.marks) && whole.length === 5 && whole.every(Boolean), { r, whole }); } }
  // every chart token changes the drawing
  const p = await page('ak-default.css', `<main>${card}</main>`, 'data-theme="light"', {}, 390);
  const drawn = () => p.evaluate(() => { const at = (s: string) => getComputedStyle(document.querySelector(`.ak-chart ${s}`)!); return { 'chart-line-width-default': at('.line:not([data-emphasis])').strokeWidth, 'chart-line-width-emphasis': at('.line[data-emphasis]')?.strokeWidth, 'chart-point-size': at('.point').strokeWidth, 'chart-bar-radius': at('.bar').rx, 'chart-bar-gap': document.querySelector('.ak-chart .bar')!.getBoundingClientRect().width, 'chart-area-opacity': at('.area').fillOpacity, 'chart-grid-width': at('.grid').strokeWidth, 'chart-height': document.querySelector('.ak-chart > svg')!.getBoundingClientRect().height } as Record<string, unknown>; }).catch((e: Error) => ({ error: e.message }) as Record<string, unknown>);
  const before = await drawn(); await p.evaluate(() => { for (const [k, v] of Object.entries({ 'chart-line-width-default': '5px', 'chart-line-width-emphasis': '6px', 'chart-point-size': '15px', 'chart-bar-radius': '7px', 'chart-bar-gap': '40px', 'chart-area-opacity': '0.5', 'chart-grid-width': '4px', 'chart-height': '333px' })) document.documentElement.style.setProperty(`--${k}`, v); }); const after = await drawn(); await p.close();
  const same = Object.keys(before).filter((k) => before[k] === after[k]); check('T1.3', 'each of the eight chart tokens changes what is drawn', Object.keys(before).length === 8 && !same.length, { same, before, after }); }

// ── Motion (2.0, T1.2): the nearest level decides, reveals need no script and end complete, and nothing moves where nothing may move
{ const NAMES = ['--motion-duration-route', '--motion-distance-reveal', '--ak-motion-in'], LEVELS = { quiet: '120ms 0px none', standard: '320ms 8px ak-rise', expressive: '600ms 24px ak-rise' } as const, STILL = '0ms 0px none', KEPT = { reducedMotion: 'no-preference' };
  const areas: [string, keyof typeof LEVELS][] = [['<div data-ak-motion="expressive"><div data-ak-motion="quiet">@</div></div>', 'quiet'], ['<div data-ak-motion="quiet"><div data-ak-motion="expressive">@</div></div>', 'expressive'], ['<div data-ak-motion="quiet"><div data-ak-motion="standard">@</div></div>', 'standard'],
    ['<div data-ak-platform="admin"><div data-ak-motion="expressive">@</div></div>', 'quiet'], ['<div data-ak-platform="app"><div data-ak-motion="expressive">@</div></div>', 'standard'], ['<div data-ak-motion="expressive"><div data-ak-platform="web">@</div></div>', 'expressive']];
  for (const base of ['ak-default.css', 'ak-default-fallback.css']) for (const media of [KEPT, { reducedMotion: 'reduce' }]) { const p = await page(base, areas.map(([h]) => h.replace('@', '<i class="m"></i>')).join(''), '', media);
    const got: string[] = await p.evaluate((n: string[]) => [...document.querySelectorAll('.m')].map((e) => n.map((x) => getComputedStyle(e).getPropertyValue(x).trim()).join(' ')), NAMES); await p.close(); const want = areas.map(([, l]) => (media === KEPT ? LEVELS[l] : STILL));
    check('T1.2', `${base}, ${media.reducedMotion}: areas inside areas have the motion level of the nearest one`, got.length === want.length && got.every((x, i) => x === want[i]), got); }
  const long = `<div style="block-size: 1200px"></div><section class="ak-reveal" style="block-size: 900px">Tall</section><ul class="ak-stagger"><li style="block-size: 30px">Item</li><li style="block-size: 30px">Item</li><li style="block-size: 30px">Item</li><li style="block-size: 30px">Item</li><li style="block-size: 30px">Item</li><li style="block-size: 30px">Item</li><li style="block-size: 30px">Item</li><li style="block-size: 30px">Item</li></ul><section class="ak-reveal" style="block-size: 40px">Last</section>`;
  const state = (p: any): Promise<string[]> => p.evaluate(() => [...document.querySelectorAll('.ak-reveal, .ak-stagger > *')].map((e) => { const s = getComputedStyle(e); return `${s.opacity} ${s.translate}`; })), there = (x: string) => /^1 (none|0px)$/.test(x);
  for (const level of ['standard', 'expressive', 'quiet'] as const) { const p = await page('ak-default.css', long, `data-ak-motion="${level}"`, KEPT), before = await state(p);
    check('T1.2', `${level}: below the screen a reveal ${level === 'quiet' ? 'is there, complete' : 'waits'}`, before.length === 10 && before.every((x) => (level === 'quiet' ? there(x) : x === `0 0px ${x === before[0] || x === before[9] ? (level === 'standard' ? 8 : 24) : 8}px`)), before);
    await p.emulateMedia({ media: 'print', ...KEPT }); const print = await state(p); check('T1.2', `${level}: print shows everything`, print.length === 10 && print.every(there), print); await p.emulateMedia({ media: 'screen', ...KEPT });
    await p.evaluate(() => scrollTo(0, 99999)); await p.waitForTimeout(100); const end = await state(p); check('T1.2', `${level}: at the end of the page everything is complete, small last parts too`, end.length === 10 && end.every(there), end); await p.close(); }
  { const p = await page('ak-default.css', long, 'data-ak-motion="expressive"'), r = await state(p), n = await p.evaluate(() => document.getAnimations().length); await p.close(); check('T1.2', 'reduced motion: a reveal below the screen is there and no animation exists', n === 0 && r.length === 10 && r.every(there), { n, r }); }
  for (const media of [KEPT, { reducedMotion: 'reduce' }]) { const p = await browser.newPage(); await p.emulateMedia(media); await p.goto(`file://${join(DS, 'components', 'SectionHeader', 'preview.html')}`); await p.addStyleTag({ content: css('ak-default.css') }); await p.waitForTimeout(1200); // the card file names no style sheet
    const played: string[] = await p.evaluate(() => { const area = document.querySelector('[lang="en"] [data-replay]') as HTMLElement; area.click(); return ['quiet', 'standard', 'expressive'].map((l) => document.querySelector(`[lang="en"] [data-ak-motion="${l}"]`)!.getAnimations({ subtree: true }).map((a) => a.effect!.getComputedTiming().duration).join(' ')); }); await p.close();
    const want = media === KEPT ? ['', '320 200 200 200', '480 200 200 200'] : ['', '', '']; check('T1.2', `SectionHeader, ${media.reducedMotion}: the button plays the three levels again`, played.join() === want.join(), played); }
  { const p = await page('ak-default.css', '', 'style="--motion-duration-overlay: 500ms; --motion-distance-reveal: 90px"'), got = await p.evaluate(() => ['--motion-duration-overlay', '--motion-distance-reveal'].map((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim()).join(' ')); await p.close(); check('T1.2', 'reduced motion wins over the values that a product sets on <html>', got === '0ms 0px', got); }
  for (const media of [KEPT, { reducedMotion: 'reduce' }]) { const p = await page('ak-default.css', '<div class="ak-popover" id="p" popover>Text</div>', '', media);
    const names: string[] = await p.evaluate(() => { const e = document.getElementById('p')!, now = () => e.getAnimations().map((a) => (a as CSSAnimation).animationName).join(' '); e.showPopover(); const open = now(); e.setAttribute('data-closing', ''); return [open, now()]; }); await p.close();
    check('T1.2', `${media.reducedMotion}: a popover ${media === KEPT ? 'comes in, and its exit replaces the entrance' : 'opens without a movement'}`, media === KEPT ? names.join() === 'ak-rise,ak-fade-out' : names[0] === '', names); } }

// ── Visitor preferences (2.0, T1.6): applied before the first paint, kept across a reload, never less than the system asks, and the page works without the script
{ const card = read('components/Preferences/preview.html').split('<body class="pv">')[1].split('</body>')[0].replace(/<script[\s\S]*?<\/script>/g, '');
  const spinner = '<span class="ak-spinner" id="spin"></span><p class="body-md" id="text">Text</p>';
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><script src="/exports/web/ak-preferences.js"></script><style>${css('ak-default.css')}</style></head><body><script>window.atBody = document.documentElement.getAttribute('data-ak-pref-text') + ' ' + (document.body && getComputedStyle(document.body).fontSize)</script>${card}${spinner}</body></html>`;
  const visit = async (media: Record<string, string> = {}, options: Record<string, unknown> = {}, init = '') => { const c = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...options }); if (init) await c.addInitScript(init);
    await c.route('http://ak.test/**', (route: any) => { const path = new URL(route.request().url()).pathname; return path === '/' ? route.fulfill({ contentType: 'text/html', body: html }) : route.fulfill({ contentType: 'text/javascript', body: read(path.slice(1)) }); });
    const p = await c.newPage(); const errors: string[] = []; p.on('pageerror', (e: Error) => errors.push(e.message)); await p.emulateMedia({ reducedMotion: 'no-preference', ...media }); await p.goto('http://ak.test/'); return { c, p, errors }; };
  const look = (p: any) => p.evaluate(() => { const root = getComputedStyle(document.documentElement), of = (n: string) => root.getPropertyValue(n).trim();
    return { attrs: ['text', 'motion', 'contrast'].map((n) => document.documentElement.getAttribute(`data-ak-pref-${n}`) ?? '-').join(' '), size: getComputedStyle(document.getElementById('text')!).fontSize,
      motion: `${of('--motion-distance-reveal')} ${of('--ak-motion-in')}`, spin: getComputedStyle(document.getElementById('spin')!).animationName, ink: of('--color-text-primary'), edge: of('--border-width-control'),
      status: [...document.querySelectorAll('[data-ak-pref-status]')].map((e) => e.textContent).join('|'), checked: [...document.querySelectorAll<HTMLInputElement>('[data-ak-pref]')].map((i) => (i.checked ? 1 : 0)).join('') }; });
  const focused = (p: any) => p.evaluate(() => { const e = document.activeElement as HTMLInputElement, r = e.getBoundingClientRect(); return { what: e.getAttribute('data-ak-pref') ?? e.className ?? e.tagName, value: e.value ?? '', width: r.width, x: r.x, right: r.right, height: r.height, lang: e.closest('[lang]')?.getAttribute('lang') }; });

  for (const [lang, said] of [['ar', ['صار الخط كبيرًا.', 'قلّلنا الحركة.', 'صار التباين أعلى.']], ['en', ['Text is now large.', 'Motion is reduced.', 'Contrast is higher.']]] as const) {
    const { c, p, errors } = await visit(); const panel = p.locator(`section[lang="${lang}"]`), status = () => panel.locator('[role="status"]').textContent();
    const hidden = await panel.locator('.ak-skip-link').evaluate((e: Element) => e.getBoundingClientRect().width);
    await panel.locator('.ak-skip-link').focus(); const link = await focused(p);
    check('T1.6', `${lang}: the skip link is off screen until it has the focus, then it stands at the start corner`, hidden <= 1 && link.width > 40 && link.height >= 24 && (lang === 'ar' ? link.right > 1200 : link.x < 80), { hidden, link });
    await p.keyboard.press('Enter'); const landed = await p.evaluate(() => document.activeElement?.getAttribute('tabindex'));
    check('T1.6', `${lang}: Enter on the skip link moves the focus to the main content`, landed === '-1', landed);
    await p.keyboard.press('Tab'); await p.keyboard.press('ArrowDown'); const large = await status(), radio = await focused(p);
    await p.keyboard.press('Tab'); await p.keyboard.press('Space'); const motion = await status(); await p.keyboard.press('Tab'); await p.keyboard.press('Space'); const contrast = await status();
    check('T1.6', `${lang}: by keyboard, with a status text for each change`, radio.value === 'large' && large === said[0] && motion === said[1] && contrast === said[2], { radio, large, motion, contrast });
    const chosen = await look(p); await p.reload(); const again = await look(p), atBody = await p.evaluate(() => (window as any).atBody);
    check('T1.6', `${lang}: the three choices take effect`, chosen.attrs === 'large reduce more' && chosen.size === '18px' && chosen.motion === '0px none' && chosen.spin === 'none' && chosen.edge === '2px', chosen);
    check('T1.6', `${lang}: they survive a reload, in the controls of both languages too`, again.attrs === chosen.attrs && again.size === chosen.size && again.checked === '0101101011', again);
    check('T1.6', `${lang}: they are there before the body is painted`, atBody === 'large 18px', atBody);
    check('T1.6', `${lang}: no script error`, !errors.length, errors); await c.close(); }

  for (const [theme, mode] of [['', 'hc'], ['light', 'hc'], ['dark', 'hc-dark']] as const) {
    const { c, p } = await visit(); const ink = (attrs: Record<string, string>, brand: string) => p.evaluate(([a, b]: [Record<string, string>, string]) => { const r = document.documentElement; for (const n of ['data-theme', 'data-ak-pref-contrast', 'data-ak-brand']) r.removeAttribute(n); for (const [k, v] of Object.entries(a)) if (v) r.setAttribute(k, v); if (b) r.setAttribute('data-ak-brand', b); const s = getComputedStyle(r); return ['--color-text-primary', '--color-border-default', '--color-action-primary-bg'].map((n) => s.getPropertyValue(n).trim()).join(' '); }, [attrs, brand] as const);
    const probe = () => p.evaluate(() => { const i = document.createElement('i'); document.body.append(i); const out = ['--color-text-primary', '--color-border-default', '--color-action-primary-bg'].map((n) => { i.style.color = `var(${n})`; return getComputedStyle(i).color; }).join(' '); i.remove(); return out; });
    for (const brand of ['', 'demo-aubergine', 'demo-forest']) { await ink({ 'data-theme': mode }, brand); const want = await probe(); await ink({ 'data-theme': theme, 'data-ak-pref-contrast': 'more' }, brand); const got = await probe();
      check('T1.6', `${theme || 'no theme'}${brand ? `, ${brand}` : ''}: more contrast gives the colours of ${mode}`, got === want, { got, want }); }
    await c.close(); }

  { const { c, p } = await visit({ reducedMotion: 'reduce', contrast: 'more' }); const panel = p.locator('section[lang="en"]'), box = (n: string) => panel.locator(`[data-ak-pref="${n}"]`);
    const before = await look(p); await box('motion').check(); await box('motion').uncheck(); const m = await panel.locator('[role="status"]').textContent(), still = await look(p);
    await box('contrast').check(); await box('contrast').uncheck(); const k = await panel.locator('[role="status"]').textContent(), after = await look(p);
    check('T1.6', 'switching a choice off does not lower what the system asks, and the status says so', still.motion === '0px none' && after.motion === '0px none' && after.ink === before.ink && after.edge === '2px' && m === 'Motion stays reduced because your device asks for it.' && k === 'Contrast stays high because your device asks for it.', { before, after, m, k }); await c.close(); }

  for (const bad of ['{', 'null', '"large"', '[1]', '{"text":"huge","motion":"no","contrast":true}']) { const { c, p, errors } = await visit({}, {}, `localStorage.setItem('ak-preferences', ${JSON.stringify(bad)})`); const r = await look(p);
    check('T1.6', `a stored ${bad} is ignored`, r.attrs === '- - -' && r.checked === '1000010000' && !errors.length, { r, errors }); await c.close(); }

  { const { c, p, errors } = await visit({}, {}, `Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError'); } })`);
    await p.locator('section[lang="en"] [value="larger"]').check(); const r = await look(p);
    check('T1.6', 'storage blocked: the choice works on the page and the status says it is not saved', r.attrs === 'larger - -' && r.size === '20px' && r.status.includes('the choice is not saved') && !errors.length, { r, errors }); await c.close(); }

  { const { c, p } = await visit({}, { javaScriptEnabled: false }); const r = await p.locator('fieldset:disabled').count(), note = await p.locator('section[lang="en"] noscript p, section[lang="en"] p:has-text("need JavaScript")').first().isVisible(), size = await p.locator('#text').evaluate((e: Element) => getComputedStyle(e).fontSize);
    check('T1.6', 'without the script: the controls are disabled, a note says why, the page has its default look', r === 4 && note && size === '16px', { r, note, size }); await c.close(); }

  { const p = await page('ak-default.css', '<div class="ak-container" style="inline-size: 600px"><div class="ak-split"><div>Main</div><aside>Side</aside></div></div><div class="ak-container"><div class="ak-split"><div>Main</div><aside>Side</aside></div></div>');
    const columns: number[] = await p.evaluate(() => [...document.querySelectorAll('.ak-split')].map((e) => getComputedStyle(e).gridTemplateColumns.split(' ').length));
    check('T1.6', 'a split in a narrow container has one column, in a wide one two', columns.join() === '1,2', columns); await p.close(); }

  { // 320 px with the largest text: no card may get a sideways scroll that it did not have
    const styles = read('tokens.css') + read('components/bundle.css').replaceAll("url('../exports/fonts/", "url('http://ak.test/exports/fonts/"), cards: string[] = JSON.parse(read('qa/cards.json'));
    const p = await browser.newPage({ viewport: { width: 320, height: 800 } }); const wide: string[] = [];
    for (const name of cards) { const source = read(`components/${name}/preview.html`).replace('<head>', () => `<head><style>${styles}</style>`);
      for (const dir of ['rtl', 'ltr']) { await p.setContent(source.replace('<html lang="en">', `<html lang="${dir === 'rtl' ? 'ar' : 'en'}" dir="${dir}">`));
        const width = () => p.evaluate(() => document.documentElement.scrollWidth); const before = await width(); await p.evaluate(() => document.documentElement.setAttribute('data-ak-pref-text', 'larger')); const after = await width();
        if (after > Math.max(320, before)) wide.push(`${name} ${dir} ${before} → ${after}`); } }
    check('T1.6', `320 px, largest text: none of the ${cards.length} cards gets wider, Arabic and English`, cards.length > 100 && !wide.length, wide); await p.close(); } }

// ── Money field and choice card: what their cards do
{ const p = await browser.newPage(); const errors: string[] = []; p.on('pageerror', (e: Error) => errors.push(e.message));
  await p.goto(`file://${join(DS, 'components', 'MoneyField', 'preview.html')}`);
  const field = p.locator('[lang="ar"] [data-ak-variant="default"]'), input = field.locator('input');
  await input.focus(); const typing = await input.inputValue();
  await input.selectText(); await p.keyboard.insertText('٢٬٥٠٠٫٥'); const pasted = await input.inputValue();
  await input.blur(); const shown = await input.inputValue(), spoken = await field.locator('[data-ak-money-full]').textContent();
  check('T2.1', 'money field: plain digits while typing, Arabic digits become 0-9, grouped on leaving, the spoken amount follows', typing === '1250.00' && pasted === '2500.5' && shown === '2,500.50' && !!spoken?.startsWith('2,500.50 ') && !errors.length, { typing, pasted, shown, spoken, errors });
  const state = () => field.evaluate((f: Element) => ({ invalid: f.querySelector('input')!.getAttribute('aria-invalid'), message: !f.querySelector<HTMLElement>('[data-ak-money-error]')!.hidden }));
  await input.fill('5'); await input.blur(); const low = await state(); await input.fill('6000'); await input.blur(); const high = await state(); await input.fill('100'); await input.blur(); const fine = await state();
  check('T2.1', 'money field: below the minimum and above the maximum show the message, a value between them clears it', low.invalid === 'true' && low.message && high.invalid === 'true' && high.message && fine.invalid === null && !fine.message, { low, high, fine });
  await p.close(); }
{ const p = await browser.newPage(); await p.goto(`file://${join(DS, 'components', 'ChoiceCard', 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
  const group = p.locator('.pv-panel[lang="en"] [data-ak-variant="single"]'), extra = group.locator('.ak-choice__extra');
  const before = await extra.isVisible(); await group.locator('.ak-choice__title', { hasText: 'Printed copy' }).click(); const after = await extra.isVisible();
  check('T2.1', 'choice card: a press on the card chooses it and only then shows its extra field', !before && after, { before, after }); await p.close(); }

// ── Popups of the form cards at 400% zoom: every option, day and item can be scrolled into the 320 x 256 viewport
{ const styles = read('tokens.css') + read('components/bundle.css');
  for (const [card, sel] of [['Combobox', '.ak-listbox'], ['MultiSelect', '.ak-listbox'], ['DatePicker', '.ak-calpop'], ['DateRangePicker', '.ak-calpop'], ['TimePicker', '.ak-listbox'], ['PhoneInput', '.ak-listbox'], ['SplitButton', '.ak-menu']]) for (const lang of ['ar', 'en']) {
    const p = await browser.newPage({ viewport: { width: 320, height: 256 } }); await p.emulateMedia({ reducedMotion: "reduce" }); await p.goto(`file://${join(DS, 'components', card, 'preview.html')}`);
    const html: string = await p.evaluate(([s, l, c]: string[]) => { const panel = document.querySelector(`.pv-panel[lang="${l}"]`)!, pop = panel.querySelector(s)!.outerHTML; return c === 'SplitButton' ? panel.querySelector('.ak-splitbtn')!.outerHTML + pop : pop; }, [sel, lang, card]);
    await p.setContent(`<!doctype html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}"><head><style>${styles}</style></head><body>${html}</body></html>`);
    const lost: string[] = await p.evaluate((s: string) => { const pop = document.querySelector<HTMLElement>(s)!; pop.setAttribute('popover', 'manual'); pop.showPopover();
      const targets = [...pop.querySelectorAll<HTMLElement>('button, [role=option], [role=menuitem], a[href], td')].filter((e) => e.getClientRects().length);
      const out = targets.filter((e) => { e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const q = e.getBoundingClientRect(); return q.top < -0.5 || q.left < -0.5 || q.bottom > innerHeight + 0.5 || q.right > innerWidth + 0.5; });
      return targets.length ? out.map((e) => (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 20)) : ['no target found']; }, sel);
    check('T2.1', `${card} ${lang}: the popup is fully reachable at 320 x 256`, !lost.length, lost.slice(0, 4)); await p.close(); } }

// ── T2.3: month calendar — keys of the grid, the choice and the request for another month (without the script none of them happens)
for (const [lang, forward] of [['en', 'ArrowRight'], ['ar', 'ArrowLeft']]) {
  const p = await browser.newPage(); await p.goto(`file://${join(DS, 'components', 'MonthCalendar', 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
  const month = p.locator(`.pv-panel[lang="${lang}"] [data-ak-variant="states"]`);
  await month.evaluate((m: Element) => { (window as any).asked = []; m.addEventListener('ak-month', (e: any) => (window as any).asked.push(e.detail.step)); });
  const at = () => p.evaluate(() => Number(document.activeElement?.querySelector('.ak-month__num')?.textContent));
  const chosen = () => month.evaluate((m: Element) => [...m.querySelectorAll('td[aria-selected="true"] .ak-month__num')].map((n) => Number(n.textContent)).join());
  const said = () => month.locator('[data-ak-month-chosen]').textContent();
  await month.locator('.ak-cal__day[tabindex="0"]').focus(); const start = await at();
  await p.keyboard.press(forward); const next = await at(); await p.keyboard.press('ArrowDown'); const below = await at();
  await p.keyboard.press('ArrowUp'); await p.keyboard.press('Enter'); const picked = await chosen(), words = await said();
  await p.keyboard.press('Home'); const first = await at(); await p.keyboard.press('End'); const last = await at();
  const stops = await month.locator('.ak-cal__day[tabindex="0"]').count();
  check('T2.3', `month calendar ${lang}: one tab stop, arrows move a day and a week, Home and End the week, Enter chooses and says the day`, start === 16 && next === 17 && below === 24 && picked === '17' && !!words?.includes('17') && last - first === 6 && first <= 17 && last >= 17 && stops === 1, { start, next, below, picked, words, first, last, stops });
  await month.locator('.ak-cal__day[aria-label*="Full"], .ak-cal__day[data-day-info="full"]').first().click({ force: true }); const after = await chosen();
  await month.locator('.ak-cal__day[tabindex="0"]').focus(); await p.keyboard.press('PageDown'); await p.keyboard.press('PageUp'); const asked = await p.evaluate(() => (window as any).asked.join());
  check('T2.3', `month calendar ${lang}: a full day is not chosen; Page Down asks for the next month and Page Up stops at the limit`, after === '17' && asked === '1', { after, asked }); await p.close(); }

// ── T2.3: the chart adapter
await chartCases(browser, check, DS);

console.log(`chromium ${browser.version()}; ${ran} checks, failed: ${failed}`); await browser.close(); process.exit(failed ? 1 : 0);
