// AK Default — behaviour tests in Chromium for things that no card shows (1.0.1, RC101-01, 02, 04 and 05; RC101-R2-02 and 04, F-02, F-06, RC101-R3-05 and 06, PRB-DS-265). `npm run qa` runs them after run.ts.
// Usage: node behaviour.test.ts [--tree <another design/ak-default folder>]   (with an older tree: to show that a test failed before its fix)
// RC101-02 and RC101-05 are about texts: the browser shows what the platform does, and the texts must say the same.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chartCases } from './charts-cases.ts';
import { contentCases } from './content-cases.ts';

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

// ── Arabic emphasis has no slant, only a weight, so it must never have the weight of the words around it
{ const heads = ['display-2xl', 'display-xl', 'display-lg', 'heading-xl', 'heading-lg', 'heading-md', 'heading-sm', 'overline'];
  const words = 'طلباتك <em>المتأخرة</em>';
  const p = await page('ak-default.css', `<div lang="ar">${[...heads.map((c) => `<div class="${c}">${words}</div>`), ...['body-md', 'body-sm', 'caption', 'label'].map((c) => `<p class="${c}">${words}</p>`)].join('')}</div>`, 'dir="rtl"');
  const got = await p.evaluate(() => [...document.querySelectorAll('em')].map((e) => ({ in: e.parentElement!.className, around: getComputedStyle(e.parentElement!).fontWeight, own: getComputedStyle(e).fontWeight, style: getComputedStyle(e).fontStyle })));
  const lost = got.filter((g: any) => g.own === g.around || g.style !== 'normal');
  check('TYPE', 'Arabic emphasis differs in weight from its heading or paragraph, without a slant', got.length === 12 && !lost.length, lost);
  await p.close(); }

// ── The same in the light words of a headline that has two weights (hero, answer, follow, sign-in and the closing line)
{ const words = 'طلباتك <em>المتأخرة</em>';
  const p = await page('ak-default.css', `<div lang="ar"><h1 class="ak-hero__title display-2xl"><span>${words}</span> <strong>اليوم</strong></h1><h2 class="ak-answer__claim"><span class="heading-xl">${words}</span></h2><h2 class="ak-follow__title display-xl">${words}</h2><p class="ak-acc__claim display-lg">${words}</p><p class="ak-close__naskh display-xl"><span>${words}</span></p></div>`, 'dir="rtl"');
  const got = await p.evaluate(() => [...document.querySelectorAll('em')].map((e) => ({ in: e.closest('h1, h2, p')!.className, around: Number(getComputedStyle(e.parentElement!).fontWeight), own: Number(getComputedStyle(e).fontWeight) })));
  check('TYPE', 'Arabic emphasis in the light words of a headline is heavier than they are', got.length === 5 && got.every((g: any) => g.own >= g.around + 200), got);
  await p.close(); }

// ── And in the text of the components: at 500 or more the emphasis is bold or regular, never a step that the eye cannot see
{ const w = 'طلباتك <em>المتأخرة</em>';
  const p = await page('ak-default.css', `<div lang="ar">
    <details class="ak-accordion"><summary data-case="summary">${w}</summary></details>
    <span class="ak-choice__body"><span class="ak-choice__title" data-case="choice title">${w}</span></span>
    <ul class="ak-listbox" role="listbox"><li class="ak-option" role="option" aria-selected="true" data-case="selected option">${w} <span class="ak-option__meta caption" data-case="meta of a selected option">${w}</span></li></ul>
    <div class="ak-tabs__list" role="tablist"><button type="button" class="ak-tab" role="tab" aria-selected="true" data-case="selected tab">${w}</button><button type="button" class="ak-tab" role="tab" aria-selected="false" data-case="other tab">${w}</button></div>
    <table class="ak-table"><thead><tr><th scope="col" data-case="table heading">${w}</th></tr></thead><tbody><tr><th scope="row" data-case="row heading">${w}</th></tr></tbody></table>
    <div class="ak-pricing"><table><tbody><tr><th scope="row" data-case="light row heading of a price table">${w}</th></tr></tbody></table></div>
    <table class="ak-com-mail__lines"><tbody><tr><th scope="row" data-case="light row heading of a mail">${w}</th></tr><tr class="ak-com-mail__sum"><th scope="row" data-case="sum of a mail">${w}</th></tr></tbody></table>
    <button type="button" class="ak-btn" data-variant="primary" data-case="button">${w}</button>
    <div class="ak-field"><label class="ak-field__label label" data-case="field label">${w}</label></div>
    <fieldset class="ak-segmented"><label data-case="chosen segment"><input type="radio" name="s" checked>${w}</label><label data-case="other segment"><input type="radio" name="s">${w}</label></fieldset>
    <h3 class="heading-sm"><a class="ak-link" data-standalone href="#x" data-case="link alone in a heading">${w}</a></h3>
    <p class="body-sm"><strong data-case="strong">${w}</strong></p></div>`, 'dir="rtl"');
  const got = await p.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-case]')].map((e) => { const em = e.querySelector(':scope > em')!; return { in: e.dataset.case, around: Number(getComputedStyle(e).fontWeight), own: Number(getComputedStyle(em).fontWeight), style: getComputedStyle(em).fontStyle }; }));
  const lost = got.filter((g: any) => Math.abs(g.own - g.around) < 200 || g.style !== 'normal');
  check('TYPE', 'Arabic emphasis differs by 200 or more in weight from the component text around it', got.length === 17 && !lost.length, lost);
  await p.close(); }

// ── PRB-DS-265: the modal dialogs of the cards on a very low screen (320 x 256 is 1280 x 1024 at 400% zoom), with the text of the card and a long one, at 100% and 200% text size. Everything can be scrolled into view,
//    a control that gets the focus shows, and nothing is wider than the screen. A line of text counts as seen from 70% of its height, a control when all of it shows, or 44 px (a touch target). The Angular confirm dialog: ai/prep/evidence/ds-1.0.1/r1-platforms/ng-proof.mjs
//    Menu, popover, filter panel (also with its one class), listbox, calendar and the sheets are tested as popovers, and the first five also placed beside their trigger, as a product places them.
//    On a low screen the command palette hides its key hints; the Close button and Escape still close
{ const LONG = { ar: ' يبقى الطلب مفتوحًا حتى يراجعه عمر نبيل، ثم ينتقل مع مرفقاته إلى الأرشيف.', en: ' The request stays open until Omar Nabil has reviewed it, and then moves to the archive with its attachments.' };
  const AT = { top: 'inset-block-start: 4px', middle: 'inset-block-start: 110px', bottom: 'inset-block-end: 4px' }, OWN = 'box-sizing: border-box; max-block-size: 100%; overflow: auto';
  // the fifth value is a class that the card carries and that this case takes away
  const LOW: [string, string, 'dialog' | 'popover' | 'anchored' | 'fixed', string?, string?][] = [['Dialog', '.ak-dialog', 'dialog'], ['Drawer', '.ak-sidepanel', 'dialog'], ['MobileDrawer', '.ak-drawer', 'dialog'], ['CommandPalette', '.ak-palette', 'dialog'], ['BottomSheet', '.ak-sheet', 'dialog'], ['ActionSheet', '.ak-actionsheet', 'dialog'],
    ['BottomSheet', '.ak-sheet', 'popover'], ['ActionSheet', '.ak-actionsheet', 'popover'], ['Popover', '.ak-popover', 'popover'], ['Filters', '.ak-filterpanel', 'popover'], ['Filters', '.ak-filterpanel', 'anchored'], ['Filters', '.ak-filterpanel', 'popover', undefined, 'ak-popover'],
    ['SplitButton', '.ak-menu', 'popover'], ['SplitButton', '.ak-menu', 'anchored'], ['Combobox', '.ak-listbox', 'popover'], ['Combobox', '.ak-listbox', 'anchored'], ['DatePicker', '.ak-calpop', 'popover'], ['DatePicker', '.ak-calpop', 'anchored'], ['DateRangePicker', '.ak-calpop', 'popover'], ['DateRangePicker', '.ak-calpop', 'anchored'],
    ['Toast', '.ak-toast-region', 'fixed', OWN], ['ConsentBanner', '.ak-consent', 'fixed', OWN]]; // these two are placed by the product, with the declarations that governance/migration.md gives
  check('PRB-DS-265', 'governance/migration.md gives these declarations for a toast region and a consent banner', read('governance/migration.md').includes(`\`${OWN}\``) && /\.ak-toast-region[^|]*\.ak-consent/.test(read('governance/migration.md')));
  const card = await browser.newPage(); const opened = async (html: string, how: string, lang: 'ar' | 'en', size: number, times: number, at: string, own = '', view = { width: 320, height: 256 }) => { const p = await browser.newPage({ viewport: view }); await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.setContent(`<!doctype html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}" data-theme="light" data-ak-platform="web" style="font-size: ${size}px"><head><style>${css('ak-default.css')}\n* { transition: none !important; } #s[data-own] { position: fixed; inset-block-end: 0; inset-inline: 0; ${own} }</style></head><body style="margin: 0"><button id="t" popovertarget="s" style="position: fixed; inset-inline-start: 8px; ${at}">T</button><div id="w"></div></body></html>`);
    await p.evaluate(({ html, how, long }: { html: string; how: string; long: string }) => { const w = document.getElementById('w')!; w.innerHTML = html; let s = w.firstElementChild as HTMLElement; if (how === 'dialog' && s.tagName !== 'DIALOG') { const d = document.createElement('dialog'); for (const a of s.attributes) d.setAttribute(a.name, a.value); d.append(...s.childNodes); s.replaceWith(d); s = d; } s.removeAttribute('open'); s.id = 's';
      if (long) (s.querySelector('p:not(.ak-actionsheet__title)') ?? s.querySelector('.ak-menuitem__meta, .ak-option span, h2, strong') ?? s).append(long);
      if (how === 'dialog') (s as HTMLDialogElement).showModal(); else if (how === 'fixed') s.dataset.own = ''; else { if (how === 'anchored') s.style.setProperty('position-area', 'block-end span-inline-end'); s.setAttribute('popover', ''); document.getElementById('t')!.click(); } }, { html, how, long: LONG[lang].repeat(times) }); return p; };
  const missed = (p: any): Promise<string[]> => p.evaluate(() => { const s = document.getElementById('s')!, out: string[] = [], C = 'button, input, select, textarea, a[href], [role="option"], [role="switch"]';
    const chain = (e: Element) => { const a: Element[] = []; for (let x: Element | null = e; x && x !== s; ) { x = x.parentElement; if (x) a.push(x); } return a; }, scrolls = (e: Element) => /auto|scroll/.test(getComputedStyle(e).overflowY);
    // in both directions: what a parent or the screen cuts at the side is as lost as what it cuts below. A control needs 44 px of its width, a line of text all of it
    const seen = (rect: () => DOMRect, up: Element[], part: number, most = 56, wide = Infinity) => { let t = 0, b = innerHeight, l = 0, rt = innerWidth; for (const e of up) { const st = getComputedStyle(e), q = e.getBoundingClientRect(); if (st.overflowY !== 'visible') { t = Math.max(t, q.top); b = Math.min(b, q.bottom); } if (st.overflowX !== 'visible') { l = Math.max(l, q.left); rt = Math.min(rt, q.right); } }
      const r = rect(); return Math.min(r.bottom, b) - Math.max(r.top, t) >= Math.min(r.height, most) * part - 1.5 && Math.min(r.right, rt) - Math.max(r.left, l) >= Math.min(r.width, wide) - 1.5; };
    const into = (rect: () => DOMRect, up: Element[]) => { for (const e of up) if (scrolls(e)) { const r = rect(), q = e.getBoundingClientRect(); e.scrollTop += (r.top + r.bottom) / 2 - (q.top + q.bottom) / 2; if (r.left < q.left || r.right > q.right) e.scrollLeft += (r.left + r.right) / 2 - (q.left + q.right) / 2; } }; // as a person scrolls: an area that hides its overflow stays as it is
    // no surface uses a clip-path for its looks, so any that is not on visually hidden text takes something away
    for (const e of [s, ...s.querySelectorAll('*')]) if (!e.closest('.ak-vh') && getComputedStyle(e).clipPath !== 'none') out.push(`clip-path on ${e.className}`);
    for (const e of s.querySelectorAll<HTMLElement>('*')) { if (!e.checkVisibility()) continue; const name = (e.getAttribute('aria-label') ?? e.textContent ?? '').trim().slice(0, 24);
      if (e.matches(C)) { const box = () => e.getBoundingClientRect(); into(box, chain(e)); if (!seen(box, chain(e), 1, 44, 44)) out.push(`scroll, control: ${name}`); for (const x of [s, ...s.querySelectorAll('*')]) x.scrollTop = 0; if (e.matches('[role="option"]')) e.scrollIntoView({ block: 'nearest' }); else { (document.activeElement as HTMLElement).blur(); e.focus(); } if ((e === document.activeElement || e.matches('[role="option"]')) && !seen(box, chain(e), 0.7, 56, 44)) out.push(`focus, control: ${name}`); }
      const own = [...e.childNodes].filter((n) => n.nodeType === 3 && n.nodeValue!.trim()); if (!own.length || e.closest('option, .ak-vh, textarea')) continue; const line = (last: boolean) => () => { const r = document.createRange(); r.selectNodeContents(last ? own.at(-1)! : own[0]); const l = [...r.getClientRects()]; return last ? l.at(-1)! : l[0]; };
      for (const last of [false, true]) if (line(last)()?.width > 1) { into(line(last), [e, ...chain(e)]); if (!seen(line(last), [e, ...chain(e)], 0.7)) out.push(`scroll, ${last ? 'last' : 'first'} line: ${name}`); } }
    const q = s.getBoundingClientRect(); if (q.left < -0.5 || q.right > innerWidth + 0.5) out.push(`wider than the screen: ${Math.round(q.left)} to ${Math.round(q.right)}`); return out; });
  for (const [name, sel, how, own, drop] of LOW) for (const lang of ['ar', 'en'] as const) { await card.goto(`file://${join(DS, 'components', name, 'preview.html')}`); const html: string = await card.evaluate(({ sel, lang }: { sel: string; lang: string }) => [...document.querySelectorAll(sel)].find((e) => e.closest<HTMLElement>('[lang]')?.lang === lang)!.outerHTML, { sel, lang });
    for (const size of [16, 32]) { const wrong: string[] = [];
      for (const times of [0, 6]) for (const [where, at] of Object.entries(AT)) { if ((how === 'dialog' || how === 'fixed') && where !== 'top') continue; const p = await opened(drop ? html.replace(`${drop} `, '') : html, how, lang, size, times, at, own); (await missed(p)).forEach((m) => wrong.push(`${times ? 'long' : 'usual'} text, trigger ${where}: ${m}`)); await p.close(); }
      check('PRB-DS-265', `320 x 256, ${lang}, ${size === 16 ? 'usual' : '200%'} text size: ${sel}${drop ? ' with its one class' : ''} as ${{ dialog: 'a modal dialog', popover: 'a popover', anchored: 'a popover beside its trigger', fixed: 'a part at the edge of the screen, with the declarations of migration.md' }[how]}: all of it can be reached`, !wrong.length, { wrong: wrong.length, first: wrong.slice(0, 4) }); } }
  // the last line of a long text in a body shows whole, not the 70% that the walk above asks for: a body of 48 px cut a line of 68 px
  for (const [name, sel] of LOW.slice(0, 3)) for (const lang of ['ar', 'en'] as const) { await card.goto(`file://${join(DS, 'components', name, 'preview.html')}`); const html: string = await card.evaluate(({ sel, lang }: { sel: string; lang: string }) => [...document.querySelectorAll(sel)].find((e) => e.closest<HTMLElement>('[lang]')?.lang === lang)!.outerHTML, { sel, lang });
    for (const size of [16, 32]) { const p = await opened(html, 'dialog', lang, size, 0, AT.top);
      const r = await p.evaluate((long: string) => { const e = document.querySelector('#s [class$="__body"]')!.appendChild(document.createElement('p')); e.textContent = long.repeat(6); const range = document.createRange(); range.selectNodeContents(e.lastChild!); const last = () => [...range.getClientRects()].at(-1)!;
        for (let up: Element | null = e; up; up = up.parentElement) if (/auto|scroll/.test(getComputedStyle(up).overflowY)) { const q = up.getBoundingClientRect(), l = last(); up.scrollTop += (l.top + l.bottom) / 2 - (q.top + q.bottom) / 2; }
        const line = last(); let top = 0, bottom = innerHeight;
        for (let up: Element | null = e; up; up = up.parentElement) if (getComputedStyle(up).overflowY !== 'visible' && up !== document.documentElement) { const q = up.getBoundingClientRect(); top = Math.max(top, q.top); bottom = Math.min(bottom, q.bottom); }
        return { shows: Math.round(Math.min(line.bottom, bottom) - Math.max(line.top, top)), of: Math.round(line.height) }; }, LONG[lang]); await p.close();
      check('PRB-DS-266', `320 x 256, ${lang}, ${size === 16 ? 'usual' : '200%'} text size: the last line of a long text in ${sel} shows whole`, r.shows >= r.of - 1, r); } }
  await card.close();
  // keys only: a long sheet scrolls from the control that has the focus
  for (const lang of ['ar', 'en'] as const) for (const [kind, how] of [['ak-sheet', 'dialog']]) { const p = await opened(`<div class="${kind}" role="dialog" aria-label="Request"><button class="ak-btn" id="first">Close</button><p>${'One more line of the request. '.repeat(30)}<b id="last">End</b></p></div>`, how, lang, 16, 0, AT.top); await p.focus('#first'); for (let i = 0; i < 4; i++) { await p.keyboard.press('End'); await p.waitForTimeout(250); }
    const r = await p.evaluate(() => { const q = document.getElementById('last')!.getBoundingClientRect(), s = document.getElementById('s')!.getBoundingClientRect(); return { bottom: Math.round(q.bottom), box: Math.round(s.bottom), screen: innerHeight }; }); await p.close(); check('PRB-DS-265', `320 x 256, ${lang}, long .${kind} as a ${how}: the keyboard reaches the last line`, r.bottom <= Math.min(r.box, r.screen) + 1, r); }
  // where there is room, a listbox and a calendar beside their trigger stay there, below it or flipped above it; the list keeps six rows, and the flip rules of a product still win
  const days = `<table class="ak-cal"><tbody>${'<tr><td><button type="button" class="ak-cal__day">1</button></td></tr>'.repeat(5)}</tbody></table>`;
  const POPUPS = { listbox: `<div class="ak-listbox" role="listbox" aria-label="Reports">${'<div class="ak-option" role="option">Quarterly report</div>'.repeat(20)}</div>`, calendar: `<div class="ak-calpop" role="dialog" aria-label="Date">${days}</div>` };
  for (const [what, html] of Object.entries(POPUPS)) for (const lang of ['ar', 'en'] as const) for (const view of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) for (const [where, at, above] of [['top', AT.top, false], ['bottom', AT.bottom, true]] as const) { const p = await opened(html, 'anchored', lang, 16, 0, at, '', view);
    const r = await p.evaluate(() => { const s = document.getElementById('s')!, a = s.getBoundingClientRect(), t = document.getElementById('t')!.getBoundingClientRect(), row = s.querySelector('[role="option"]'); return { above: Math.round(t.top - a.bottom), below: Math.round(a.top - t.bottom), rows: row ? s.clientHeight / row.getBoundingClientRect().height : 6, cut: row ? 0 : s.scrollHeight - s.clientHeight, inside: a.top >= 0 && a.bottom <= innerHeight }; }); await p.close();
    check('PRB-DS-266', `${view.width} x ${view.height}, ${lang}, ${what} beside a trigger at the ${where}: it is ${above ? 'flipped above' : 'below'} it, ${what === 'listbox' ? 'six rows high' : 'whole'}`, Math.abs(above ? r.above : r.below) <= 1 && r.rows >= 6 && r.rows < 6.5 && r.cut <= 0 && r.inside, r); }
  for (const [kind, html] of Object.entries(POPUPS)) { const p = await opened(html.replace('class="', 'class="product '), 'popover', 'en', 16, 0, AT.top);
    const rules: string = await p.evaluate(() => { const own = document.createElement('style'); own.textContent = '.product { position-try-fallbacks: flip-inline; }'; document.head.append(own); return getComputedStyle(document.getElementById('s')!).getPropertyValue('position-try-fallbacks'); }); await p.close();
    check('PRB-DS-266', `the flip rules a product gives its own class win on a ${kind}`, rules === 'flip-inline', rules); }
  // where there is room, a popover stays beside its trigger, below it or flipped above it, and has its own height
  for (const lang of ['ar', 'en'] as const) for (const view of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) for (const [where, at, above] of [['top', AT.top, false], ['bottom', AT.bottom, true]] as const) { const p = await opened(`<div class="ak-popover" role="dialog" aria-label="Request"><p>${'One more line of the request. '.repeat(20)}</p></div>`, 'popover', lang, 16, 0, at, '', view);
    const r = await p.evaluate(() => { const s = document.getElementById('s')!, a = s.getBoundingClientRect(), t = document.getElementById('t')!.getBoundingClientRect(); return { above: Math.round(t.top - a.bottom), below: Math.round(a.top - t.bottom), limit: getComputedStyle(s).maxBlockSize, cut: s.scrollHeight - s.clientHeight, inside: a.top >= 0 && a.bottom <= innerHeight }; }); await p.close();
    check('PRB-DS-265', `${view.width} x ${view.height}, ${lang}, trigger at the ${where}: the popover is ${above ? 'flipped above' : 'below'} it, nothing of it is cut, and its only limit is the screen less 16 px`, (above ? r.above : r.below) === 8 && r.cut <= 0 && r.limit === `${view.height - 16}px` && r.inside, r); } }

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
// An amount is never changed in silence: what cannot be read stays as typed, is marked invalid and says how to write it
{ const p = await browser.newPage(); const errors: string[] = []; p.on('pageerror', (e: Error) => errors.push(e.message));
  await p.goto(`file://${join(DS, 'components', 'MoneyField', 'preview.html')}`);
  const field = p.locator('.pv-panel[lang="en"] [data-ak-variant="default"]'), input = field.locator('input'), hint = await field.locator('.ak-field__hint').getAttribute('id');
  const after = async (typed: string, attrs: Record<string, string> = {}) => { await input.evaluate((e: Element, a: Record<string, string>) => { for (const n of ['data-decimals', 'data-min', 'data-max']) e.removeAttribute(n); for (const [n, v] of Object.entries(a)) e.setAttribute(n, v); }, { 'data-min': '10', 'data-max': '5000', ...attrs });
    await input.fill(typed); await input.blur();
    return field.evaluate((f: Element) => { const i = f.querySelector('input')!, m = f.querySelector<HTMLElement>('[data-ak-money-error]')!; return { value: i.value, invalid: i.getAttribute('aria-invalid') === 'true' && i.closest('.ak-control')!.hasAttribute('data-invalid'), said: m.hidden ? '' : m.textContent!.trim(), described: i.getAttribute('aria-describedby') ?? '', error: m.id, spoken: f.querySelector('[data-ak-money-full]')!.textContent }; }); };
  const LIMIT = 'Enter an amount between 10 and 5,000', big = { 'data-max': '99999999999999999999' };
  const unreadable = ['12,50', '12،5', '-50', '−50', '1e3', '1.2.3', '1,25', 'SAR 50', '1.250,00', '1.005', '1.234', '5000.004', '1.500', '0,250', '1,250 000', '12 50', '1,0000', '.', '-', '12\u200B50'];
  const wrong: unknown[] = []; let format = '';
  for (const t of unreadable) { const r = await after(t); format ||= r.said; if (r.value !== t || !r.invalid || !r.said || r.said === LIMIT || r.said !== format || r.spoken !== '') wrong.push({ t, ...r }); }
  check('MONEY-1', 'money field: what it cannot read stays as typed, is invalid and says how to write it', !wrong.length, wrong.slice(0, 3));
  const good: [string, string, Record<string, string>, boolean][] = [['1250', '1,250.00', {}, false], ['1 250', '1,250.00', {}, false], ['١٬٢٥٠٫٥', '1,250.50', {}, false], ['۱۲۵۰', '1,250.00', {}, false], ['\u200F1250\u200E', '1,250.00', {}, false], ['  42.5  ', '42.50', {}, false], ['.5', '0.50', { 'data-min': '0' }, false],
    ['007', '7.00', {}, true], ['9.99', '9.99', {}, true], ['10', '10.00', {}, false], ['5000.00', '5,000.00', {}, false], ['5000.01', '5,000.01', {}, true],
    ['12345678901234567.89', '12,345,678,901,234,567.89', big, false], ['12345678901234567.89', '12,345,678,901,234,567.89', { 'data-max': '12345678901234567.88' }, true], ['12345678901234567.89', '12,345,678,901,234,567.89', { ...big, 'data-min': '12345678901234567.90' }, true],
    ['1.234', '1.234', { 'data-decimals': '3', 'data-min': '0' }, false], ['12.5', '12.500', { 'data-decimals': '3' }, false], ['1250', '1,250', { 'data-decimals': '0' }, false]];
  const off: unknown[] = [];
  for (const [t, value, attrs, out] of good) { const r = await after(t, attrs); if (r.value !== value || r.invalid !== out || (out ? !r.said || r.said === format : !!r.said)) off.push({ t, attrs, ...r }); }
  check('MONEY-3', 'money field: a readable amount is grouped and filled to the places of the currency, digit for digit, and compared with its limits', !off.length, off.slice(0, 3));
  const places: unknown[] = [];
  for (const [t, d] of [['12.5', '0'], ['1.2345', '3']]) { const r = await after(t, { 'data-decimals': d }); if (r.value !== t || !r.invalid || !r.said) places.push({ t, d, ...r }); }
  check('MONEY-3', 'money field: more places than data-decimals is an error, not a rounding', !places.length, places);
  const bad = await after('12,50'), fine = await after('100');
  check('MONEY-1', 'money field: the error is in aria-describedby beside the hint, and is removed again', bad.described.split(' ').includes(hint!) && !!bad.error && bad.described.split(' ').includes(bad.error) && !fine.described.split(' ').includes(bad.error) && fine.described.split(' ').includes(hint!), { bad, fine });
  await input.fill('12,50'); await input.blur(); await input.focus(); const kept = await input.inputValue(); await input.blur();
  check('MONEY-1', 'money field: coming back to an unreadable amount leaves it as it is', kept === '12,50', kept);
  // the caret stays where it was while digits are turned into 0-9
  const set = async (value: string, from: number, to = from) => { await input.focus(); await input.evaluate((e: HTMLInputElement, [v, a, b]: [string, number, number]) => { e.value = v; e.setSelectionRange(a, b); }, [value, from, to]); };
  const at = () => input.evaluate((e: HTMLInputElement) => [e.value, e.selectionStart, e.selectionEnd]);
  await set('1250.00', 1); await p.keyboard.insertText('٣'); await p.keyboard.insertText('٤'); const middle = await at();
  await set('1250.00', 1, 3); await p.keyboard.insertText('٧'); const selected = await at();
  await set('1250.00', 2); await p.keyboard.insertText('٨٨\u200F٨'); const paste = await at();
  await set('1250', 4); await p.keyboard.press('Home'); await p.keyboard.insertText('۹'); const persian = await at();
  check('MONEY-2', 'money field: the caret stays in place when digits become 0-9, in the middle, over a selection and after a paste', `${middle}|${selected}|${paste}|${persian}` === '134250.00,3,3|170.00,2,2|1288850.00,5,5|91250,1,1', { middle, selected, paste, persian });
  await set('12', 2); const cdp = await p.context().newCDPSession(p); await cdp.send('Input.imeSetComposition', { text: '٣', selectionStart: 1, selectionEnd: 1 }); const composing = await input.inputValue(); await cdp.send('Input.insertText', { text: '٣' }); const composed = await at();
  check('MONEY-2', 'money field: an input method that is composing is left alone, and the digit becomes 0-9 when it is done', composing === '12٣' && `${composed}` === '123,3,3', { composing, composed });
  await input.blur();
  const messages: string[][] = await p.evaluate(() => [...document.querySelectorAll('input[data-ak-money]')].map((i) => { const e = i.closest('.ak-field')!.querySelector('[data-ak-money-error]'); return [i.closest('[lang]')!.getAttribute('lang')!, e?.getAttribute('data-ak-money-limit') ?? '', e?.getAttribute('data-ak-money-format') ?? '']; }));
  check('MONEY-1', 'money field: every field with data-ak-money has its own limit message and unreadable message, in its language', messages.length === 4 && messages.every(([l, a, b]) => !!a && !!b && a !== b && (l === 'ar') === /[\u0600-\u06FF]/.test(a) && (l === 'ar') === /[\u0600-\u06FF]/.test(b)), messages);
  await field.evaluate((f: Element) => f.querySelector('[data-ak-money-error]')!.remove()); await input.fill('12,50'); await input.blur();
  const bare = await field.evaluate((f: Element) => { const i = f.querySelector('input')!; return { value: i.value, invalid: i.getAttribute('aria-invalid'), box: i.closest('.ak-control')!.hasAttribute('data-invalid') }; });
  check('MONEY-1', 'money field: without an error element the field is still marked invalid', bare.value === '12,50' && bare.invalid === 'true' && bare.box && !errors.length, { bare, errors });
  await p.close(); }
{ const p = await browser.newPage(); await p.goto(`file://${join(DS, 'components', 'ChoiceCard', 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
  const group = p.locator('.pv-panel[lang="en"] [data-ak-variant="single"]'), extra = group.locator('.ak-choice__extra');
  const before = await extra.isVisible(); await group.locator('.ak-choice__title', { hasText: 'Printed copy' }).click(); const after = await extra.isVisible();
  check('T2.1', 'choice card: a press on the card chooses it and only then shows its extra field', !before && after, { before, after }); await p.close(); }

// ── The least width of a field follows the size of the text: at the usual size two typed values of a range stand side by side, with large text one under the other
for (const [width, size, stacked] of [[320, 100, false], [390, 100, false], [320, 200, true], [390, 200, true]] as const) {
  const p = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: 'reduce' });
  await p.goto(`file://${join(DS, 'components', 'Slider', 'preview.html')}`);
  await p.addStyleTag({ content: `${read('tokens.css')}${read('components/bundle.css')} html { font-size: ${size}% }` });
  const got = await p.evaluate(() => ({ page: document.documentElement.scrollWidth, rows: [...document.querySelectorAll('.ak-slider__typed')].map((r) => { const [a, b] = [...r.children].map((f) => f.getBoundingClientRect()); return b.top >= a.bottom; }) }));
  check('FIELD', `${width} px, ${size}% text: the two typed fields of a range are ${stacked ? 'one under the other' : 'side by side'}, with no sideways scroll`,
    got.rows.length >= 2 && got.rows.every((r: boolean) => r === stacked) && got.page <= width, got);
  await p.close();
}

// ── What stands in a field follows the root font size: typed text, placeholder, prefix and suffix. At the usual root size nothing changes, a smaller root never goes below it
//    (iOS zooms into a field below 16px), and no text is cut by its field
for (const lang of ['ar', 'en']) for (const [density, usual] of [['default', 16], ['compact', 14], ['touch', 16]] as const) {
  const word = lang === 'ar' ? 'قيمة' : 'Value';
  const box = (inner: string, name = '', attr = '') => `<div class="ak-control${name}"${attr}>${inner}</div>`;
  const p = await page('ak-default.css', `<div lang="${lang}" data-ak-density="${density}">${box(`<span class="ak-control__affix">+00</span><input aria-label="x" value="${word}" placeholder="${word}"><span class="ak-control__affix">${word}</span>`)}
    ${['search', 'email', 'tel', 'password', 'number'].map((t) => box(`<input type="${t}" aria-label="x" placeholder="${word}">`)).join('')}
    ${box(`<select aria-label="x"><option>${word}</option></select>`, '', ' data-select')}${box(`<textarea aria-label="x">${word}</textarea>`, '', ' data-multiline')}
    ${box('<button type="button" aria-label="-">-</button><input aria-label="x" value="8888"><button type="button" aria-label="+">+</button>', ' ak-numstep')}
    ${box('<button type="button" class="ak-phone__country">XA <span class="ak-phone__code">+00</span></button><input type="tel" aria-label="x" value="000">', ' ak-phone')}
    ${box('<input aria-label="x" value="5.00"><select class="ak-money__select" aria-label="x"><option>XXX</option></select>', ' ak-money')}</div>`, `dir="${lang === 'ar' ? 'rtl' : 'ltr'}"`, {}, 390);
  for (const [root, want] of [[100, usual], [50, usual], [200, usual + 16]] as const) {
    const all = await p.evaluate((size: number) => { document.documentElement.style.fontSize = `${size}%`;
      return [...document.querySelectorAll<HTMLInputElement>('.ak-control :is(input, textarea, select, .ak-control__affix, .ak-phone__country, .ak-phone__code)')].map((e) => {
        const r = e.getBoundingClientRect(), k = e.closest('.ak-control')!.getBoundingClientRect(), own = parseFloat(getComputedStyle(e).fontSize);
        // the letters themselves are measured: the line box of a fallback font can be a little higher than the field
        const c = document.createElement('canvas').getContext('2d')!; c.font = getComputedStyle(e).font; const ink = c.measureText(e.value || e.placeholder || e.textContent!);
        return { what: `${e.tagName} ${e.className || e.type}`, size: own, hint: parseFloat(getComputedStyle(e, '::placeholder').fontSize),
          cut: r.height < ink.actualBoundingBoxAscent + ink.actualBoundingBoxDescent || r.top < k.top - 0.5 || r.bottom > k.bottom + 0.5 || (e.tagName === 'INPUT' && e.scrollWidth > e.clientWidth + 1) }; }); }, root);
    const wrong = all.filter((x: any) => Math.abs(x.size - want) > 0.01 || Math.abs(x.hint - want) > 0.01 || x.cut);
    check('FIELD', `${lang}, ${density}, root font size ${root}%: everything that stands in a field is ${want}px and whole`, all.length === 16 && !wrong.length, { count: all.length, wrong: wrong.slice(0, 5) });
  }
  await p.close();
}

// ── Popups of the form cards at 400% zoom: every option, day and item can be scrolled into the 320 x 256 viewport
{ const styles = read('tokens.css') + read('components/bundle.css');
  for (const [card, sel] of [['Combobox', '.ak-listbox'], ['MultiSelect', '.ak-listbox'], ['DatePicker', '.ak-calpop'], ['DateRangePicker', '.ak-calpop'], ['TimePicker', '.ak-listbox'], ['PhoneInput', '.ak-listbox'], ['SplitButton', '.ak-menu']]) for (const lang of ['ar', 'en']) {
    const p = await browser.newPage({ viewport: { width: 320, height: 256 } }); await p.emulateMedia({ reducedMotion: "reduce" }); await p.goto(`file://${join(DS, 'components', card, 'preview.html')}`);
    const html: string = await p.evaluate(([s, l, c]: string[]) => { const panel = document.querySelector(`.pv-panel[lang="${l}"]`)!, pop = panel.querySelector(s)!.outerHTML; return c === 'SplitButton' ? panel.querySelector('.ak-splitbtn')!.outerHTML + pop : pop; }, [sel, lang, card]);
    await p.setContent(`<!doctype html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}"><head><style>${styles}</style></head><body>${html}</body></html>`);
    const lost: string[] = await p.evaluate((s: string) => { const pop = document.querySelector<HTMLElement>(s)!; pop.setAttribute('popover', 'manual'); pop.showPopover();
      const targets = [...pop.querySelectorAll<HTMLElement>('button, [role=option], [role=menuitem], a[href], td')].filter((e) => e.getClientRects().length);
      // a target that a parent cuts, by its overflow or by a clip-path, is not reachable although its box is inside the viewport
      const cut = (e: Element) => { const q = e.getBoundingClientRect(); if (q.top < -0.5 || q.left < -0.5 || q.bottom > innerHeight + 0.5 || q.right > innerWidth + 0.5) return true;
        for (let up: Element | null = e; up; up = up === pop ? null : up.parentElement) { const st = getComputedStyle(up), a = up.getBoundingClientRect(); if (st.clipPath !== 'none') return true;
          if (up !== e && ((st.overflowY !== 'visible' && (q.top < a.top - 0.5 || q.bottom > a.bottom + 0.5)) || (st.overflowX !== 'visible' && (q.left < a.left - 0.5 || q.right > a.right + 0.5)))) return true; } return false; };
      const out = targets.filter((e) => { e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return cut(e); });
      return targets.length ? out.map((e) => (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 20)) : ['no target found']; }, sel);
    check('T2.1', `${card} ${lang}: the popup is fully reachable at 320 x 256`, !lost.length, lost.slice(0, 4)); await p.close(); } }

// ── A menu or a popover under CSS zoom stays on the screen: a screen unit grows with the zoom, so the middle of the screen is also measured as a share of it
for (const zoom of [1, 1.5, 2]) for (const kind of ['menu', 'popover']) for (const lang of ['ar', 'en']) for (const [width, height] of [[1280, 500], [390, 844]]) {
  const rows = Array.from({ length: 20 }, (_, i) => `<button type="button" class="ak-menuitem">${i + 1}</button>`).join('');
  const p = await page('ak-default.css', `<div lang="${lang}"><button type="button" id="t" popovertarget="o">T</button><div class="ak-${kind} body-sm" popover id="o" role="${kind === 'menu' ? 'menu' : 'dialog'}" aria-label="x" style="position-area: block-end span-inline-end">${rows}</div></div>`, `dir="${lang === 'ar' ? 'rtl' : 'ltr'}" style="zoom: ${zoom}"`, {}, width);
  await p.setViewportSize({ width, height });
  await p.click('#t');
  const got = await p.evaluate(() => { const o = document.getElementById('o')!, r = o.getBoundingClientRect(); o.scrollTop = 1e5;
    const last = o.lastElementChild!.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, last: last.bottom }; });
  check('ZOOM', `${lang}, ${width} x ${height}, zoom ${zoom}: a long ${kind} is on the screen and its last row can be reached`,
    got.top >= 0 && got.left >= 0 && got.bottom <= height + 0.5 && got.right <= width + 0.5 && got.last <= got.bottom + 0.5, got);
  await p.close();
}

// ── The known limit of a centred calendar or filter panel under CSS zoom: both ways that the guide names keep it on the screen (with a place beside its control, or centred with the line of the guide)
for (const zoom of [1.1, 1.5, 2]) for (const kind of ['calpop', 'filterpanel']) for (const way of ['beside', 'centred']) for (const lang of ['ar', 'en']) for (const [width, height] of [[1280, 500], [390, 844]]) {
  const rows = Array.from({ length: 30 }, (_, i) => `<p class="body-sm">${i + 1}</p>`).join('');
  const p = await page('ak-default.css', `<style>.your-class[popover] { max-block-size: calc(100% - var(--space-16)); }</style><div lang="${lang}"><button type="button" id="t" popovertarget="o">T</button><div class="ak-${kind}${way === 'centred' ? ' your-class' : ''}" popover id="o" role="dialog" aria-label="x"${way === 'beside' ? ' style="position-area: block-end span-inline-end"' : ''}>${rows}</div></div>`, `dir="${lang === 'ar' ? 'rtl' : 'ltr'}" style="zoom: ${zoom}"`, {}, width);
  await p.setViewportSize({ width, height });
  await p.click('#t');
  const got = await p.evaluate(() => { const o = document.getElementById('o')!, r = o.getBoundingClientRect(); o.scrollTop = 1e5;
    const last = o.lastElementChild!.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, last: last.bottom }; });
  check('ZOOM', `${lang}, ${width} x ${height}, zoom ${zoom}: a long ${kind}, ${way}, is on the screen and its last row can be reached`,
    got.top >= 0 && got.left >= 0 && got.bottom <= height + 0.5 && got.right <= width + 0.5 && got.last <= got.bottom + 0.5, got);
  await p.close();
}

// ── The last row of the command palette is whole when the list is at its end, on desktop screens, with few results and with many
for (const lang of ['ar', 'en']) for (const [width, height] of [[1280, 700], [1440, 900]]) for (const count of [6, 30]) {
  const rows = Array.from({ length: count }, (_, i) => `<li class="ak-option" role="option" aria-selected="false">${lang === 'ar' ? 'فاتورة مستحقة' : 'Invoice due'} ${i + 1}</li>`).join('');
  const p = await page('ak-default.css', `<dialog class="ak-palette" lang="${lang}" id="o" aria-label="x"><div class="ak-palette__input"><input aria-label="x"></div><div class="ak-palette__list body-sm" role="listbox" aria-label="x"><ul role="none" class="ak-palette__sub">${rows}</ul></div><div class="ak-palette__foot caption"><span><kbd class="ak-kbd">Esc</kbd></span></div></dialog>`, `dir="${lang === 'ar' ? 'rtl' : 'ltr'}"`, {}, width);
  await p.setViewportSize({ width, height });
  const got = await p.evaluate(() => { const d = document.getElementById('o') as HTMLDialogElement; d.showModal(); const list = d.querySelector('.ak-palette__list')!; list.scrollTop = 1e5;
    const row = [...list.querySelectorAll('.ak-option')].at(-1)!.getBoundingClientRect(), box = list.getBoundingClientRect(), foot = d.querySelector('.ak-palette__foot')!.getBoundingClientRect(), all = d.getBoundingClientRect();
    return { rowTop: row.top, rowBottom: row.bottom, listTop: box.top, listBottom: box.bottom, footTop: foot.top, footBottom: foot.bottom, bottom: all.bottom }; });
  check('PALETTE', `${lang}, ${width} x ${height}, ${count} results: the last row shows whole above the key hints`,
    got.rowTop >= got.listTop && got.rowBottom <= got.listBottom && got.listBottom <= got.footTop + 0.5 && got.footBottom <= got.bottom && got.bottom <= height, got);
  await p.close();
}

// ── PRB-DS-266: at 400% zoom (a viewport of 320 × 256 px) every overlay is reached by touch and by keyboard. A page cannot scroll what is fixed on top of it, so each surface
//    has to fit the screen and scroll by itself. Touch is a real swipe (it does not move what only a script can scroll); the keyboard is Tab and Page Down
{ const full = css('ak-default.css');
  // the same style sheet without what it says for a low screen: the must-fail case, so that a check that passes for no reason shows
  const withoutLow = (sheet: string) => { let out = sheet; for (let i = out.search(/@media \(max-height:[^{]*\{/); i >= 0; i = out.search(/@media \(max-height:[^{]*\{/)) { let depth = 0, j = out.indexOf('{', i); for (; j < out.length; j++) { if (out.charAt(j) === '{') depth++; else if (out.charAt(j) === '}' && --depth === 0) break; } out = out.slice(0, i) + out.slice(j + 1); } return out; };
  const btn = (text: string, variant = 'secondary', extra = '') => `<button type="button" class="ak-btn" data-variant="${variant}" ${extra}>${text}</button>`;
  const close = '<button type="button" class="ak-iconbtn" data-variant="ghost" aria-label="Close" data-t="close"><span aria-hidden="true">×</span></button>';
  const lines = (n: number) => Array.from({ length: n }, (_, i) => `<p>Line ${i + 1}: the reviewer is told and the attachments move to the archive.</p>`).join('');
  const end = '<p data-t="end">Last line of the text.</p>', field = (id: string, label: string) => `<div class="ak-field"><label class="ak-field__label label" for="${id}">${label}</label><div class="ak-control"><input id="${id}" value="Alexandra Montgomery-Whitfield"></div></div>`;
  const actions = btn('Cancel', 'ghost', 'data-t="other"') + btn('Add member', 'primary', 'data-t="main"');
  const switches = ['Analytics', 'Marketing'].map((t, i) => `<div class="ak-consent__pref"><div><strong>${t}</strong><span class="caption">Visit counts and most-used pages. You can change this at any time from the footer of every page.</span></div><button type="button" class="ak-switch" role="switch" aria-checked="false" aria-label="${t}" data-t="switch${i}"><span class="ak-switch__track"><span class="ak-switch__thumb"></span></span></button></div>`).join('');
  const items = (n: number, cls: string) => Array.from({ length: n }, (_, i) => `<button type="button" role="menuitem" class="${cls}"${i === n - 1 ? ' data-t="main"' : i === 0 ? ' data-t="first"' : ''}>Action number ${i + 1}</button>`).join('');
  // [name, markup, what touch and keyboard must reach (end = the last line of the text, head = its first line)]
  const CASES: [string, string, string[]][] = [
    ['form dialog', `<dialog class="ak-dialog" id="o" aria-label="Add member"><div class="ak-dialog__header"><h2 class="heading-md">Add a member to the annual report review</h2>${close}</div><div class="ak-dialog__body">${field('a', 'Full name')}${field('b', 'Mobile number')}${end}</div><div class="ak-dialog__footer">${actions}</div></dialog>`, ['close', 'end', 'other', 'main']],
    ['long dialog', `<dialog class="ak-dialog" id="o" data-size="lg" aria-label="Terms"><div class="ak-dialog__header"><h2 class="heading-md">Terms of the request</h2>${close}</div><div class="ak-dialog__body" tabindex="0" role="region" aria-label="Terms text">${lines(14)}${end}</div><div class="ak-dialog__footer">${actions}</div></dialog>`, ['close', 'end', 'other', 'main']],
    ['side drawer', `<dialog class="ak-sidepanel body-sm" id="o" aria-label="Request"><div class="ak-sidepanel__header"><div><p class="caption">REQ-2026-004812</p><h2 class="heading-md">Annual report review · Project Atlas</h2></div>${close}</div><div class="ak-sidepanel__body" tabindex="0" role="region" aria-label="Request details">${lines(8)}${end}</div><div class="ak-sidepanel__footer">${actions}</div></dialog>`, ['close', 'end', 'other', 'main']],
    ['bottom sheet', `<dialog class="ak-sheet body-md" id="o" aria-label="Change item count"><span class="ak-sheet__grabber" aria-hidden="true"></span><div class="ak-sheet__head"><h2 class="heading-sm">Change item count</h2>${close}</div>${field('c', 'Items')}${field('d', 'Note')}${lines(3)}${end}<div class="ak-sheet__actions">${actions}</div></dialog>`, ['close', 'end', 'other', 'main']],
    ['action sheet', `<dialog class="ak-actionsheet" id="o" aria-label="Request actions"><div class="ak-actionsheet__group" role="menu" aria-label="Request actions"><p class="ak-actionsheet__title caption">REQ-2026-004812 · Annual report review</p>${items(6, 'ak-actionsheet__item')}</div><div class="ak-actionsheet__group"><button type="button" class="ak-actionsheet__item" data-cancel data-t="close">Close</button></div></dialog>`, ['first', 'main', 'close']],
    ['command palette', `<dialog class="ak-palette" id="o" aria-label="Command palette"><div class="ak-palette__input"><input aria-label="Search" data-t="other">${close}</div><div class="ak-palette__list body-sm" role="listbox" aria-label="Results">${Array.from({ length: 10 }, (_, i) => `<div class="ak-option" role="option" aria-selected="false"${i === 9 ? ' data-t="end"' : ''}>Result number ${i + 1}</div>`).join('')}</div><div class="ak-palette__foot caption"><span>Arrow keys to move</span><span>Enter to open</span><span>Escape to close</span></div></dialog>`, ['other', 'close', 'end']],
    ['popover', `<button type="button" id="t" popovertarget="o" style="margin-block-start: 120px">Share</button><div class="ak-popover body-sm" popover id="o" role="dialog" aria-label="Share link"><div class="ak-popover__head"><h3 class="heading-sm">Share link</h3>${close}</div>${field('e', 'Link')}${lines(3)}${end}<div class="ak-popover__actions">${actions}</div></div>`, ['close', 'end', 'other', 'main']],
    ['menu', `<button type="button" id="t" popovertarget="o" style="margin-block-start: 120px">Actions</button><div class="ak-menu body-sm" popover id="o" role="menu" aria-label="Actions">${items(12, 'ak-menuitem')}</div>`, ['main']],
    ['consent banner', `<section class="ak-consent body-sm" style="position: fixed; inset-block-end: 0; inset-inline: 0; box-sizing: border-box; max-block-size: 100%; overflow: auto" id="o" aria-label="Your privacy"><h2 class="heading-sm" data-t="head">Your privacy</h2><p>We use necessary cookies to run the site. With your consent we also use cookies to measure visits and improve the site. You can change your choice at any time from the privacy settings at the bottom of the page.</p><div class="ak-consent__actions">${btn('Reject non-essential', 'secondary', 'data-t="other"')}${btn('Accept all', 'secondary', 'data-t="main"')}</div></section>`, ['head', 'other', 'main']],
    ['privacy settings', `<section class="ak-consent body-sm" style="position: fixed; inset-block-end: 0; inset-inline: 0; box-sizing: border-box; max-block-size: 100%; overflow: auto" id="o" aria-label="Privacy settings"><h2 class="heading-sm">Privacy settings</h2><div class="ak-consent__prefs">${switches}</div><div class="ak-consent__actions">${btn('Reject non-essential', 'secondary', 'data-t="other"')}${btn('Save my choices', 'primary', 'data-t="main"')}</div></section>`, ['switch0', 'switch1', 'other', 'main']],
    ['toasts', `<div class="ak-toast-region" style="position: fixed; inset-block-end: 0; inset-inline: 0; box-sizing: border-box; max-block-size: 100%; overflow: auto" id="o" role="region" aria-label="Notifications">${[1, 2, 3, 4].map((n) => `<div class="ak-toast" data-tone="danger" role="alert"><span></span><div class="ak-toast__body body-sm"><p>Could not upload contract number ${n}</p><p>Files can be up to 10 MB.</p></div><div class="ak-toast__actions">${btn('Choose another file', 'ghost', `data-size="sm"${n === 4 ? ' data-t="main"' : n === 1 ? ' data-t="other"' : ''}`)}</div></div>`).join('')}</div>`, ['other', 'main']],
  ];
  // on the screen and not behind anything
  const seen = (p: any, t: string): Promise<boolean> => p.evaluate((t: string) => { const e = document.querySelector<HTMLElement>(`[data-t="${t}"]`)!, r = e.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return r.width > 0 && r.top >= -1 && r.left >= -1 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1 && !!hit && (e === hit || e.contains(hit)); }, t);
  const settle = (p: any) => p.evaluate(async () => { const where = () => [...document.querySelectorAll('*')].map((e) => e.scrollTop).join(); for (let same = 0, last = ''; same < 3; ) { await new Promise((r) => setTimeout(r, 40)); const now = where(); same = now === last ? same + 1 : 0; last = now; } });
  const open = async (sheet: string, body: string, dir: string) => { const c = await browser.newContext({ viewport: { width: 320, height: 256 }, hasTouch: true }), p = await c.newPage(); await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.setContent(`<!doctype html><html lang="en" dir="${dir}" data-theme="light"><head><style>${sheet}</style></head><body>${body}</body></html>`);
    if (body.includes('popovertarget')) await p.click('#t'); else await p.evaluate(() => { const o = document.getElementById('o')!; if (o instanceof HTMLDialogElement) o.showModal(); });
    return { c, p, cdp: await c.newCDPSession(p) }; };
  // swipes inside the nearest area that the person can scroll, towards the target, until it shows
  const swipeTo = async (p: any, cdp: any, t: string) => { for (let i = 0; i < 40 && !(await seen(p, t)); i++) {
      const at = await p.evaluate((t: string) => { const e = document.querySelector<HTMLElement>(`[data-t="${t}"]`)!; let s: HTMLElement | null = e.parentElement;
        while (s && !(/auto|scroll/.test(getComputedStyle(s).overflowY) && s.scrollHeight > s.clientHeight + 1)) s = s.parentElement;
        if (!s) return null; const b = s.getBoundingClientRect(), top = Math.max(0, b.top), bottom = Math.min(innerHeight, b.bottom), r = e.getBoundingClientRect(), by = (r.top + r.bottom) / 2 - (top + bottom) / 2;
        return { x: Math.max(1, Math.min(innerWidth - 1, b.left + b.width / 2)), y: (top + bottom) / 2, by: Math.sign(by) * Math.min(Math.abs(by), 60) }; }, t);
      if (!at || Math.abs(at.by) < 1) break; const x = Math.round(at.x), from = at.y + at.by / 2; // a finger that moves and rests before it lifts, so that nothing flings on
      const touchAt = (type: string, y: number) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
      await touchAt('touchStart', from); for (const part of [0.25, 0.5, 0.75, 1, 1]) await touchAt('touchMove', from - at.by * part); await p.waitForTimeout(60); await touchAt('touchEnd', 0); await settle(p); }
    return seen(p, t); };
  const tabTo = async (p: any, t: string) => { for (let i = 0; i < 40; i++) { if (await p.evaluate((t: string) => document.activeElement === document.querySelector(`[data-t="${t}"]`), t)) { await settle(p); return seen(p, t); } await p.keyboard.press('Tab'); } return false; };
  // the end of a text has no tab stop of its own: from each stop of the overlay, Page Down, as a person would to read on
  const readTo = async (p: any, t: string) => { const key = t === 'head' ? 'PageUp' : 'PageDown'; for (let i = 0; i < 8; i++) { await p.keyboard.press('Tab'); for (let k = 0; k < 6; k++) { if (await seen(p, t)) return true; await p.keyboard.press(key); await settle(p); } } return seen(p, t); };
  const lostBy = async (sheet: string, body: string, targets: string[], dir: string, how: 'touch' | 'keyboard') => { const lost: string[] = [];
    for (const t of targets) { const o = await open(sheet, body, dir); if (!(await (how === 'touch' ? swipeTo(o.p, o.cdp, t) : t === 'end' || t === 'head' ? readTo(o.p, t) : tabTo(o.p, t)))) lost.push(`${t} by ${how}`); await o.c.close(); }
    return lost; };
  const without = withoutLow(full);
  check('PRB-DS-266', 'the style sheet says something for a low screen', without.length < full.length);
  const caught: string[] = [], missed: string[] = [];
  // a surface that cannot scroll by itself, as some of these could not: the must-fail case of the swipe, so that a pass means something
  const stiff = '\n#o { max-block-size: none !important; overflow: visible !important; }';
  for (const [name, body, targets] of CASES) {
    // the list of the palette is walked with the arrow keys by the script of the product, so its last option has no tab stop
    const keys = name === 'command palette' ? targets.filter((t) => t !== 'end') : targets;
    for (const dir of ['ltr', 'rtl']) { const lost = [...(await lostBy(full, body, targets, dir, 'touch')), ...(await lostBy(full, body, keys, dir, 'keyboard'))];
      const o = await open(full, body, dir); const box = await o.p.evaluate(() => { const b = document.getElementById('o')!.getBoundingClientRect(); return { left: b.left, top: b.top, right: b.right, bottom: b.bottom }; }); await o.c.close();
      check('PRB-DS-266', `${dir}, 320 × 256, ${name}: it fits the screen, and touch and keyboard reach ${targets.join(', ')}`, box.left >= -0.5 && box.right <= 320.5 && box.top >= -0.5 && box.bottom <= 256.5 && !lost.length, { box, lost }); }
    if ((await lostBy(without, body, targets, 'ltr', 'touch')).length) caught.push(name);
    if (!(await lostBy(full + stiff, body, targets, 'ltr', 'touch')).length) missed.push(name);
  }
  check('PRB-DS-266', `must fail: each of the ${CASES.length} overlays loses something by touch when it cannot scroll by itself`, !missed.length, { missed });
  check('PRB-DS-266', 'must fail: without the rules for a low screen, both dialogs and the side drawer lose something by touch', ['form dialog', 'long dialog', 'side drawer'].every((n) => caught.includes(n)), { caught });
  // at every height the whole of a menu and of a popover beside its control can be reached; measured when the entrance has ended
  const rows = (n: number) => Array.from({ length: n }, (_, i) => `<button type="button" role="menuitem" class="ak-menuitem"${i === n - 1 ? ' data-t="main"' : ''}>Action number ${i + 1}</button>`).join('');
  const PLACE = { top: 'inset-block-start: 4px', middle: 'inset-block-start: 45%', bottom: 'inset-block-end: 4px' }, POINT = { top: '20px', middle: '50%', bottom: 'calc(100% - 30px)' };
  type Where = keyof typeof PLACE;
  const trigger = (w: Where, label: string) => `<button type="button" id="t" popovertarget="o" style="position: fixed; inset-inline-start: 8px; ${PLACE[w]}">${label}</button>`;
  const list = (n: number, style = '') => `<div class="ak-menu body-sm" popover id="o" role="menu" aria-label="Actions" style="${style}">${rows(n)}</div>`, BESIDE = 'position-area: block-end span-inline-end';
  const SURFACES: Record<string, (n: number, w: Where) => string> = {
    'menu beside its control': (n, w) => trigger(w, 'Actions') + list(n, BESIDE),
    'split button menu': (n, w) => `<div class="ak-splitbtn" style="position: fixed; inset-inline-start: 8px; ${PLACE[w]}"><button type="button" class="ak-btn">Save</button><button type="button" class="ak-btn" id="t" popovertarget="o">More</button></div>` + list(n, BESIDE),
    'menu with no place of its own': (n, w) => trigger(w, 'Actions') + list(n),
    'context menu at a point': (n, w) => trigger(w, 'Actions') + list(n, `inset: auto; inset-inline-start: 40px; inset-block-start: ${POINT[w]}`),
    popover: (n, w) => trigger(w, 'Share') + `<div class="ak-popover body-sm" popover id="o" role="dialog" aria-label="Share link">${rows(n)}</div>`,
  };
  // one window for each screen size and direction; setContent starts each case afresh
  const windowFor = async (view: { width: number; height: number }) => { const c = await browser.newContext({ viewport: view, hasTouch: true, reducedMotion: 'no-preference' }), p = await c.newPage(); return { c, p, cdp: await c.newCDPSession(p) }; };
  const shown = async (p: any, body: string, dir: string) => { await p.mouse.move(0, 0); await p.setContent(`<!doctype html><html lang="en" dir="${dir}" data-theme="light"><head><style>${full}</style></head><body>${body}</body></html>`); await p.click('#t'); await p.evaluate(() => Promise.all(document.getElementById('o')!.getAnimations().map((a) => a.finished)).then(() => null)); };
  const inside = (p: any) => p.evaluate(() => { const b = document.getElementById('o')!.getBoundingClientRect(); return b.left >= -0.5 && b.top >= -0.5 && b.right <= innerWidth + 0.5 && b.bottom <= innerHeight + 0.5; });
  for (const [name, build] of Object.entries(SURFACES)) for (const view of [{ width: 1280, height: 500 }, { width: 1280, height: 800 }, { width: 390, height: 844 }, { width: 320, height: 256 }]) for (const dir of ['ltr', 'rtl']) {
    const lost: string[] = [], { c, p, cdp } = await windowFor(view);
    for (const n of [14, 30]) for (const w of Object.keys(PLACE) as Where[]) { const id = `${n} items, control ${w}`;
      await shown(p, build(n, w), dir); if (!(await inside(p))) lost.push(`${id}: not on the screen`);
      // keyboard: every item shows when it has the focus
      const hidden: number = await p.evaluate(() => [...document.querySelectorAll<HTMLElement>('#o [role=menuitem]')].filter((e) => { e.focus(); const r = e.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !(r.top >= -1 && r.bottom <= innerHeight + 1 && hit && (e === hit || e.contains(hit))); }).length); if (hidden) lost.push(`${id}: ${hidden} items by keyboard`);
      // wheel and touch start from the top again; a touch gesture moves only what a person can scroll
      for (const by of ['wheel', 'touch']) { const at: { x: number; y: number; far: number; tall: number } = await p.evaluate(() => { const o = document.getElementById('o')!; o.scrollTop = 0; const r = o.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(Math.max(1, Math.min(innerHeight - 2, (r.top + Math.min(r.bottom, innerHeight)) / 2))), far: o.scrollHeight, tall: Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) }; });
        if (by === 'wheel') { await p.mouse.move(at.x, at.y); for (let i = 0; i < 4 && !(await seen(p, 'main')); i++) { await p.mouse.wheel(0, at.far); await settle(p); } }
        else for (let i = 0; i < 12 && !(await seen(p, 'main')); i++) { // long swipes; the finger rests before it lifts, so nothing flings on
          const touch = (type: string, y: number) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: at.x, y }] }), up = Math.round(at.tall * 0.4);
          await touch('touchStart', at.y + up); for (const part of [0.25, 0.5, 0.75, 1, 1]) await touch('touchMove', Math.round(at.y + up - 2 * up * part)); await p.waitForTimeout(60); await touch('touchEnd', 0); await settle(p); }
        if (!(await seen(p, 'main'))) lost.push(`${id}: the last item by ${by}`); } }
    await c.close();
    check('MENU-5', `${view.width} x ${view.height}, ${dir}, ${name}: all of 14 and 30 items by keyboard, wheel and touch`, !lost.length, { lost: lost.length, first: lost.slice(0, 4) }); }
  // a long surface keeps its place while the page around it, its own text or the window changes, and a focus set at once after opening stays in view
  for (const name of ['menu beside its control', 'split button menu', 'context menu at a point', 'popover']) for (const dir of ['ltr', 'rtl']) { const { c, p } = await windowFor({ width: 1280, height: 500 });
    const place = () => p.evaluate(() => Math.round(document.getElementById('o')!.scrollTop)), jumps: string[] = [];
    await shown(p, SURFACES[name](30, 'middle') + '<p id="note">0 results</p>', dir); await p.evaluate(() => { document.getElementById('o')!.scrollTop = 300; }); await settle(p);
    const start = await place(); if (start !== 300) jumps.push(`could not scroll: ${start}`);
    for (const [what, act] of [['text of the page', () => p.evaluate(() => { document.getElementById('note')!.textContent = '12 results found'; })], ['text inside', () => p.evaluate(() => { document.querySelector('#o [role=menuitem]')!.textContent = 'Changed action'; })], ['height of the window', () => p.setViewportSize({ width: 1280, height: 460 })]] as [string, () => Promise<unknown>][]) { await act(); await settle(p); const now = await place(); if (now !== 300) jumps.push(`${what}: 300 to ${now}`); }
    const last: boolean = await p.evaluate(async () => { const o = document.getElementById('o')!; o.hidePopover(); document.getElementById('t')!.click(); const e = document.querySelector<HTMLElement>('#o [data-t=main]')!; e.focus(); await Promise.all(o.getAnimations().map((a) => a.finished)); document.getElementById('note')!.textContent = 'again'; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1; }); if (!last) jumps.push('the last item, focused at once after opening, is out of view');
    await c.close(); check('MENU-6', `1280 x 500, ${dir}, ${name}: 30 items keep their place`, !jumps.length, jumps); }
  // with room it stays beside its control, and flips
  { const { c, p } = await windowFor({ width: 1280, height: 800 });
    for (const name of ['menu beside its control', 'split button menu', 'popover']) for (const dir of ['ltr', 'rtl']) for (const [w, above] of [['top', false], ['middle', false], ['bottom', true]] as const) { await shown(p, SURFACES[name](4, w), dir);
      const r = await p.evaluate(() => { const s = document.getElementById('o')!, a = s.getBoundingClientRect(), t = document.getElementById('t')!.getBoundingClientRect(); return { above: Math.round(t.top - a.bottom), below: Math.round(a.top - t.bottom), scrolls: s.scrollHeight > s.clientHeight + 1 }; });
      const gap = name === 'popover' ? 8 : 0;
      check('MENU-5', `1280 x 800, ${dir}, ${name}, control at the ${w}: ${above ? 'flipped above' : 'below'} it, whole`, Math.abs((above ? r.above : r.below) - gap) <= 1 && !r.scrolls, r); }
    await c.close(); }
  // the entrance of a dialog and of a toast moves by the distance of the motion level; a quiet toast does not move
  for (const [level, dialogMoves, toastMoves] of [['quiet', 8, 0], ['standard', 8, 8]] as const) { const p = await browser.newPage(); await p.emulateMedia({ reducedMotion: 'no-preference' });
    await p.setContent(`<!doctype html><html lang="en" data-ak-motion="${level}"><head><style>${full}</style></head><body><dialog class="ak-dialog" open>Dialog</dialog><div class="ak-toast">Toast</div></body></html>`);
    const moved: number[] = await p.evaluate(() => ['.ak-dialog', '.ak-toast'].map((s) => { const e = document.querySelector(s)!; const a = e.getAnimations()[0]; if (!a) return -1; a.pause(); a.currentTime = 0; return new DOMMatrix(getComputedStyle(e).transform).m42; })); await p.close();
    check('PRB-DS-266', `motion level ${level}: a dialog comes in from ${dialogMoves} px, a toast from ${toastMoves} px`, moved[0] === dialogMoves && moved[1] === toastMoves, moved); } }

// ── more contrast and themed areas: a dark or light area keeps its theme and stays readable, with and without a brand, on both base style sheets.
//    The choice on the page (data-ak-pref-contrast on <html>) and the system setting must both do this
{ const probe = '<div class="p" style="background: var(--color-bg-canvas); color: var(--color-text-primary)">Text</div>';
  const area = (m: string, inner: string) => `<div data-theme="${m}">${inner}</div>`;
  const read2 = (p: any): Promise<{ ratio: number; light: number }[]> => p.evaluate(() => { const lum = (c: string) => { const [r, g, b] = c.match(/[\d.]+/g)!.map(Number).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    return [...document.querySelectorAll('.p')].map((e) => { const s = getComputedStyle(e), a = lum(s.color), b = lum(s.backgroundColor); return { ratio: +((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(2), light: +b.toFixed(3) }; }); });
  for (const base of ['ak-default.css', 'ak-default-fallback.css']) for (const brand of ['', 'demo-aubergine', 'demo-forest']) {
    const mark = brand ? ` data-ak-brand="${brand}"` : '', own = (h: string) => (brand ? `<div${mark}>${h}</div>` : h);
    // [what, markup, the theme of the area that holds the text]
    const cases: [string, string, 'light' | 'dark'][] = [['dark area', area('dark', own(probe)), 'dark'], ['light area in a dark area', area('dark', own(area('light', probe))), 'light'], ['dark area in a light area', area('light', own(area('dark', probe))), 'dark']];
    if (brand) cases.push(['dark area inside a brand', own(area('dark', probe)), 'dark'], ['dark area on the brand element', `<div${mark} data-theme="dark">${probe}</div>`, 'dark']);
    for (const [pref, media] of [['', {}], ['data-ak-pref-contrast="more"', {}], ['', { contrast: 'more' }]] as [string, Record<string, string>][]) for (const root of ['', 'data-theme="light"', 'data-theme="dark"', ...(brand ? [mark.trim(), `${mark.trim()} data-theme="dark"`] : [])]) {
      const p = await page(base, cases.map(([, h]) => h).join(''), `${root} ${pref}`, media), got = await read2(p); await p.close();
      const wrong = cases.map(([what, , theme], i) => ({ what, ...got[i], theme })).filter((r) => r.ratio < 7 || (r.theme === 'dark' ? r.light > 0.2 : r.light < 0.6));
      check(base === 'ak-default.css' ? 'W1-02' : 'W1-01', `${base}${brand ? `, ${brand}` : ''}, ${pref ? 'more contrast chosen' : 'contrast' in media ? 'system contrast' : 'no preference'}, <html ${root || 'without a theme'}>: each area keeps its theme and its text 7:1`, got.length === cases.length && !wrong.length, wrong); } } }

// ── emphasis. No italic file ships: the browser slants an emphasised text that is not Arabic. Arabic is never slanted; its emphasis is the weight.
//    Judged by what is drawn, with the fonts that a product gets
{ const faces = read('exports/fonts/font-face.css').replaceAll('/assets/fonts/', 'http://ak.test/fonts/').replace(/font-display: (optional|swap)/g, 'font-display: block');
  const EN = 'Handling of requests', AR = 'معالجة الطلبات', TAGS = ['em', 'i', 'cite', 'dfn'];
  const lines: [string, string][] = [['en plain', `<span>${EN}</span>`], ...TAGS.map((t): [string, string] => [`en ${t}`, `<${t}>${EN}</${t}>`]),
    ['ar plain', `<span lang="ar">${AR}</span>`], ['ar heavy', `<span lang="ar" style="font-weight: 600">${AR}</span>`], ...TAGS.map((t): [string, string] => [`ar ${t}`, `<${t} lang="ar">${AR}</${t}>`]), ['ar in an English em', `<em><span lang="ar">${AR}</span></em>`]];
  const html = `<!doctype html><html lang="en" data-theme="light"><head><meta charset="utf-8"><style>${faces}\n${read('exports/ak-default.css')}\np { inline-size: 400px; margin: 0; padding: 8px; font-size: 32px; line-height: 2; }</style></head><body>${lines.map(([id, h]) => `<p data-id="${id}">${h}</p>`).join('')}</body></html>`;
  const c = await browser.newContext({ viewport: { width: 600, height: 1600 } });
  await c.route('http://ak.test/**', (route: any) => { const path = new URL(route.request().url()).pathname; return path === '/' ? route.fulfill({ contentType: 'text/html', body: html }) : route.fulfill({ contentType: 'font/woff2', body: readFileSync(join(DS, 'exports', path.slice(1))) }); });
  const p = await c.newPage(); await p.goto('http://ak.test/'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
  const drawn: Record<string, string> = {}; for (const [id] of lines) drawn[id] = (await p.locator(`p[data-id="${id}"]`).screenshot()).toString('base64');
  const loaded: string[] = await p.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/["']/g, '')));
  check('W1-05', 'the text faces of the product are loaded for both scripts', loaded.includes('IBM Plex Sans') && loaded.includes('IBM Plex Sans Arabic'), loaded);
  for (const t of TAGS) {
    check('W1-05', `an English <${t}> is drawn slanted, not like plain text`, drawn[`en ${t}`] !== drawn['en plain']);
    check('W1-05', `an Arabic <${t}> is upright and heavier: drawn like weight 600`, drawn[`ar ${t}`] === drawn['ar heavy'] && drawn['ar heavy'] !== drawn['ar plain']); }
  check('W1-05', 'Arabic inside an English emphasis is not slanted', drawn['ar in an English em'] === drawn['ar plain']);
  await c.close(); }

// ── T2.3: month calendar — keys of the grid, the choice and the request for another month (without the script none of them happens)
for (const [lang, forward] of [['en', 'ArrowRight'], ['ar', 'ArrowLeft']]) {
  const p = await browser.newPage(); await p.goto(`file://${join(DS, 'components', 'MonthCalendar', 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
  const month = p.locator(`.pv-panel[lang="${lang}"] [data-ak-variant="states"]`);
  await month.evaluate((m: Element) => { (window as any).days = []; m.addEventListener('ak-day', (e: any) => (window as any).days.push(e.detail)); });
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
  const sent = await p.evaluate(() => (window as any).days);
  // Every day of the card belongs to March 2027, except the loading month.
  const dated = await p.evaluate(() => [...document.querySelectorAll('.ak-cal')].flatMap((g) => [...g.querySelectorAll<HTMLElement>('.ak-cal__day')]
    .filter((d) => d.dataset.date !== `2027-03-${(d.querySelector('.ak-month__num') ?? d).textContent!.padStart(2, '0')}` && !d.dataset.date?.startsWith('2027-04-')).map((d) => d.outerHTML)));
  check('T2.3', `month calendar ${lang}: every day button has its date as YYYY-MM-DD, and "ak-day" sends it with the label`, !dated.length && sent.length === 1 && sent[0].date === '2027-03-17' && sent[0].label === words, { sent, dated: dated.slice(0, 2) });
  check('T2.3', `month calendar ${lang}: a full day is not chosen; Page Down asks for the next month and Page Up stops at the limit`, after === '17' && asked === '1', { after, asked }); await p.close(); }

// ── T1.8: the bold home page on paper. Every text of the five steps becomes a link: the PDF then tells the page and the place of each line, and no PDF reader is needed.
// The sheet and the heading of the next section are links too: the text may not lie over or under them. The real fonts are used, because the page breaks depend on them.
for (const lang of ['en', 'ar']) for (const format of ['A4', 'Letter']) {
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 } }); await p.goto(`file://${join(DS, 'components', 'TemplateWebHome', 'preview.html')}`);
  for (const f of ['tokens.css', 'components/bundle.css']) await p.addStyleTag({ url: `file://${join(DS, f)}` });
  const { names, padding } = await p.evaluate(async (l: string) => {
    for (const other of document.querySelectorAll<HTMLElement>(`.pv-panel:not([lang="${l}"])`)) other.style.display = 'none';
    await document.fonts.ready;
    const panel = document.querySelector(`.pv-panel[lang="${l}"]`)!, names: string[] = [];
    const link = (name: string) => { const a = document.createElement('a'); a.href = `https://mark.invalid/${name}`; names.push(name); return a; };
    const wrap = (e: Element, name: string) => { const a = link(name); a.append(...e.childNodes); e.append(a); };
    panel.querySelectorAll('.ak-follow__steps > li').forEach((li, i) => { for (const e of li.querySelectorAll('time, h3, p')) wrap(e, `step-${i + 1}-${e.localName}`); });
    const sheet = link('sheet'); sheet.style.cssText = 'position: absolute; inset: 0'; sheet.textContent = '\u00a0'; panel.querySelector('.ak-follow .ak-request')!.append(sheet);
    wrap(panel.querySelector('.ak-ledger > h2')!, 'next');
    return { names, padding: parseFloat(getComputedStyle(panel.querySelector('.ak-ledger')!).paddingBlockStart) }; }, lang);
  const pdf = (await p.pdf({ format, printBackground: true })).toString('latin1'); await p.close();
  const objects = new Map([...pdf.matchAll(/(\d+) 0 obj\s([^]*?)\sendobj/g)].map((m) => [m[1], m[2]]));
  type Line = { name: string; page: number; x1: number; y1: number; x2: number; y2: number };
  const lines: Line[] = [...objects.values()].filter((o) => /\/Type \/Page\b/.test(o)).flatMap((o, page) => [...(/\/Annots \[([^\]]*)\]/.exec(o)?.[1] ?? '').matchAll(/(\d+) 0 R/g)].flatMap((ref) => {
    const mark = objects.get(ref[1]) ?? '', name = /mark\.invalid\/([\w-]+)/.exec(mark)?.[1], r = /\/Rect\s*\[([^\]]+)\]/.exec(mark)?.[1].trim().split(/\s+/).map(Number);
    return name && r ? [{ name, page, x1: r[0], y1: r[1], x2: r[2], y2: r[3] }] : []; }));
  // the lines of one heading stand close together, so only different texts are compared; y grows upwards, and a CSS pixel is 0.75 points
  const steps = lines.filter((a) => a.name.startsWith('step-')), next = lines.find((a) => a.name === 'next');
  const over = steps.flatMap((a) => lines.filter((b) => b.name !== 'next' && a.name !== b.name && a.page === b.page && Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1) > 1 && Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1) > 1).map((b) => `page ${a.page + 1}: ${a.name} and ${b.name}`));
  const under = steps.filter((a) => !next || a.page > next.page || (a.page === next.page && a.y1 < next.y2 + padding * 0.75 - 1)).map((a) => `page ${a.page + 1}: ${a.name} under the next section`);
  const lost = names.filter((n: string) => !lines.some((a) => a.name === n));
  check('T1.8', `bold home page on ${format}, ${lang}: all five steps are printed, and nothing lies over them`, names.length === 17 && !lost.length && !over.length && !under.length, { marks: names.length, lost, over, under }); }

// ── T1.8: the floor plan in forced colours. Fill and stroke are not replaced by the browser, so the drawing itself has to take the colours of the palette
for (const colorScheme of ['light', 'dark'] as const) {
  const c = await browser.newContext({ forcedColors: 'active', colorScheme, reducedMotion: 'reduce' }), p = await c.newPage(); await p.goto(`file://${join(DS, 'components', 'TemplateWebHome', 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
  const got = await p.evaluate(() => {
    const probe = document.body.appendChild(document.createElement('i')), system = (name: string) => { probe.style.color = name; return getComputedStyle(probe).color; }, ink = system('CanvasText'), paper = system('Canvas');
    const all = (selector: string) => [...document.querySelectorAll(selector)], wrong = new Set<string>(), parts = ['wall', 'line', 'fill', 'measure'].map((x) => `.ak-floor__${x}`);
    for (const part of parts) for (const e of all(part)) if (getComputedStyle(e).stroke !== ink) wrong.add(`${part}: stroke ${getComputedStyle(e).stroke}`);
    for (const e of all('.ak-floor__fill')) if (getComputedStyle(e).fill !== paper) wrong.add(`shelf: fill ${getComputedStyle(e).fill}`);
    for (const e of all('.ak-floor__pin')) { const s = getComputedStyle(e); if (s.outlineStyle !== 'solid' || s.outlineColor !== ink) wrong.add(`pin: outline ${s.outlineStyle} ${s.outlineColor}`); }
    return { ink, paper, missing: [...parts, '.ak-floor__pin'].filter((x) => !all(x).length), wrong: [...wrong] }; });
  // the second plan is a copy of the first one, and the styles of a copy cannot be read. Its picture can: the tokens are warm, the palette is pure black and white, so every pixel has to be a plain grey. The labels are hidden, because the edges of smoothed letters can be coloured
  await p.addStyleTag({ content: '.ak-floor > :not(svg) { visibility: hidden; }' });
  const plan = p.locator('.pv-panel[lang="en"] .ak-follow .ak-floor__drawing'), shot = (await plan.screenshot()).toString('base64');
  const picture = await p.evaluate(async (data: string) => { const image = new Image(); image.src = `data:image/png;base64,${data}`; await image.decode();
    const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height; const pen = canvas.getContext('2d')!; pen.drawImage(image, 0, 0); const d = pen.getImageData(0, 0, canvas.width, canvas.height).data;
    let warm = 0, ink = 0; const paper = d[4 * (canvas.width * 3 + canvas.width - 3)]; for (let i = 0; i < d.length; i += 4) { if (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) > 3) warm++; if (Math.abs(d[i] - paper) > 250) ink++; } return { warm, ink }; }, shot);
  check('T1.8', `forced colours, ${colorScheme} palette: walls, lines, shelves, measure and pin of the floor plan have the text colour of the palette`, got.ink !== got.paper && !got.missing.length && !got.wrong.length && picture.warm === 0 && picture.ink > 1000, { ...got, picture }); await c.close(); }

// ── T1.8: 200% text on a narrow phone. The shell cuts what is wider than itself and nobody can scroll there, so the width of the document says nothing: every line of text is measured against the shell
for (const lang of ['en', 'ar']) for (const width of [360, 320]) {
  const p = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: 'reduce' }); await p.goto(`file://${join(DS, 'components', 'TemplateWebHome', 'preview.html')}`);
  for (const f of ['tokens.css', 'components/bundle.css']) await p.addStyleTag({ url: `file://${join(DS, f)}` });
  await p.addStyleTag({ content: 'html { font-size: 200% !important; } body, .pv-panel { margin: 0 !important; padding: 0 !important; border: 0 !important; }' });
  const got = await p.evaluate(async (l: string) => {
    for (const other of document.querySelectorAll<HTMLElement>(`.pv-panel:not([lang="${l}"])`)) other.style.display = 'none';
    await document.fonts.ready;
    const shell = document.querySelector(`.pv-panel[lang="${l}"] .ak-shell.ak-home`)!, box = shell.getBoundingClientRect(), cut: string[] = []; let lines = 0;
    // text for screen readers only is cut on purpose, and a part that scrolls by itself can be read
    const skip = (e: Element | null): boolean => { for (; e && e !== shell; e = e.parentElement) { const s = getComputedStyle(e); if (e.clientWidth === 1 || s.clipPath !== 'none' || /auto|scroll/.test(s.overflowX) || s.visibility === 'hidden') return true; } return false; };
    const walk = document.createTreeWalker(shell, NodeFilter.SHOW_TEXT), range = document.createRange();
    while (walk.nextNode()) { const t = walk.currentNode; if (!t.textContent!.trim() || skip(t.parentElement)) continue;
      range.selectNodeContents(t); for (const r of range.getClientRects()) { if (!r.width) continue; lines++; if (r.right > box.right + 1 || r.left < box.left - 1) cut.push(`${t.textContent!.trim().slice(0, 30)}: ${Math.round(r.left - box.left)} to ${Math.round(r.right - box.left)} of ${Math.round(box.width)}`); } }
    return { lines, width: Math.round(box.width), cut: cut.slice(0, 6), count: cut.length }; }, lang);
  check('T1.8', `bold home page, ${lang}, ${width} px with 200% text: no line of text is cut at the edge`, got.lines > 40 && !got.count, got); await p.close(); }

// ── T2.3: the chart adapter
await chartCases(browser, check, DS);
await contentCases(browser, check, DS);

// ── T2.4: card rail — the buttons and the keys move one card in both directions and say the position; without the script the row still scrolls
for (const [lang, forward, words] of [['en', 'ArrowRight', 'Card 2 of 8'], ['ar', 'ArrowLeft', 'البطاقة 2 من 8']]) {
  const p = await browser.newPage({ viewport: { width: 360, height: 800 }, reducedMotion: 'reduce' }); await p.goto(`file://${join(DS, 'components', 'CardRail', 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
  const rail = p.locator(`.pv-panel[lang="${lang}"] [data-ak-variant="scroll"]`), track = rail.locator('.ak-rail__track'), [back, on] = [rail.locator('[data-ak-rail-step="-1"]'), rail.locator('[data-ak-rail-step="1"]')], said = rail.locator('[role="status"]');
  const state = async () => ({ at: await track.evaluate((t: Element) => Math.round(Math.abs(t.scrollLeft))), said: await said.textContent(), back: await back.getAttribute('aria-disabled'), on: await on.getAttribute('aria-disabled') });
  const first = await state(); await on.click(); await p.waitForTimeout(150); const second = await state(); await back.click(); await p.waitForTimeout(150); const again = await state();
  await track.focus(); await p.keyboard.press(forward); await p.waitForTimeout(150); const key = await state(); await p.keyboard.press('End'); await p.waitForTimeout(150); const end = await state(); await p.keyboard.press('Home'); await p.waitForTimeout(150); const home = await state();
  check('T2.4', `card rail ${lang}: the buttons move one card and back, and the position is said`, first.at === 0 && first.back === 'true' && first.on === 'false' && second.at > 100 && second.said === words && second.back === 'false' && again.at === 0, { first, second, again });
  check('T2.4', `card rail ${lang}: the arrow of the reading direction moves one card, End goes to the last card and Home to the first`, key.said === words && key.at === second.at && end.on === 'true' && !!end.said?.includes('8') && end.at > key.at && home.at === 0, { key, end, home }); await p.close(); }
{ const c = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 360, height: 800 }, reducedMotion: 'reduce' }), p = await c.newPage(); await p.setContent(read('components/CardRail/preview.html').replace('<head>', () => `<head><style>${read('tokens.css') + read('components/bundle.css')}</style>`));
  const rail = p.locator('.pv-panel[lang="en"] [data-ak-variant="scroll"]'), track = rail.locator('.ak-rail__track');
  const buttons = await rail.locator('[data-ak-rail-step]').evaluateAll((b: Element[]) => b.filter((e) => (e as HTMLElement).offsetParent !== null).length);
  await track.focus(); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300); const moved = await track.evaluate((t: Element) => ({ at: t.scrollLeft, wide: t.scrollWidth - t.clientWidth }));
  check('T2.4', 'card rail without script: no buttons that do nothing, and the keyboard still scrolls the row', buttons === 0 && moved.wide > 500 && moved.at > 0, { buttons, ...moved }); await c.close(); }

// ── T2.4: media viewer — opens at the pressed picture, moves in the reading direction by key and swipe, zooms, keeps a zoomed picture, and gives the focus back
for (const [lang, forward, back, way] of [['en', 'ArrowRight', 'ArrowLeft', 1], ['ar', 'ArrowLeft', 'ArrowRight', -1]] as const) {
  const p = await browser.newPage({ viewport: { width: 800, height: 700 }, reducedMotion: 'reduce' }); await p.goto(`file://${join(DS, 'components', 'MediaViewer', 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
  const panel = p.locator(`.pv-panel[lang="${lang}"]`), opener = panel.locator('[data-ak-view]').nth(1), dialog = panel.locator('dialog[id]');
  const state = () => dialog.evaluate((d: HTMLDialogElement) => ({ open: d.open, shown: getComputedStyle(d).display !== 'none', at: [...d.querySelectorAll('.ak-viewer__slide')].findIndex((s) => !(s as HTMLElement).hidden), count: d.querySelector('[data-ak-count]')!.textContent!.replace(/\D+/g, ' ').trim(), zoom: d.getAttribute('data-zoom'), inside: d.contains(document.activeElement) }));
  const closed = await state(); await opener.click(); const opened = await state();
  await p.keyboard.press(forward); const next = await state(); await p.keyboard.press(back); const before = await state(); await p.keyboard.press('End'); await p.keyboard.press(forward); const last = await state();
  await p.keyboard.press('Home'); const stage = (await dialog.locator('.ak-viewer__stage').boundingBox())!, y = stage.y + stage.height / 2, mid = stage.x + stage.width / 2;
  const swipe = async (by: number) => { await p.mouse.move(mid, y); await p.mouse.down(); await p.mouse.move(mid + by, y + 4, { steps: 4 }); await p.mouse.up(); };
  await swipe(-200 * way); const swiped = await state(); await swipe(200 * way); const swipedBack = await state();
  await p.keyboard.press('+'); const zoomed = await state(); await p.keyboard.press(forward); await swipe(-200 * way); const held = await state(); await p.keyboard.press('-'); const unzoomed = await state();
  await p.keyboard.press(forward); await p.keyboard.press('Escape'); const done = await state(); const returned = await opener.evaluate((b: Element) => document.activeElement === b);
  check('T2.4', `media viewer ${lang}: a closed viewer is not on the page; a picture opens it at that picture with the focus inside`, !closed.open && !closed.shown && opened.open && opened.at === 1 && opened.count === '2 4' && opened.inside, { closed, opened });
  check('T2.4', `media viewer ${lang}: arrows follow the reading direction and stop at the ends; a swipe does the same`, next.at === 2 && next.count === '3 4' && before.at === 1 && last.at === 3 && swiped.at === 1 && swipedBack.at === 0, { next, before, last, swiped, swipedBack });
  check('T2.4', `media viewer ${lang}: a zoomed picture is not changed by arrows or a swipe; Escape closes and the focus is on the opening picture again`, zoomed.zoom === '2' && held.at === 0 && held.zoom === '2' && unzoomed.zoom === '1' && !done.open && returned, { zoomed, held, unzoomed, done, returned }); await p.close(); }
{ const p = await browser.newPage({ viewport: { width: 320, height: 256 }, reducedMotion: 'reduce' }); await p.goto(`file://${join(DS, 'components', 'MediaViewer', 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
  const panel = p.locator('.pv-panel[lang="en"]'); await panel.locator('[data-ak-view]').first().click(); const dialog = panel.locator('dialog[id]'), reach: boolean[] = [];
  for (const part of ['close', 'zoom-in', 'next']) { const b = dialog.locator(`[data-ak-viewer="${part}"]`); await b.scrollIntoViewIfNeeded(); const box = (await b.boundingBox())!; reach.push(box.y >= 0 && box.y + box.height <= 256 && box.x >= 0 && box.x + box.width <= 320); }
  check('T2.4', 'media viewer at 400% zoom (320 × 256): close, zoom and next can be scrolled into view', reach.every(Boolean), reach); await p.close(); }

// ── T2.4: media viewer — a picture that fails says so and offers a retry that is announced; a loaded one carries no state
{ const p = await browser.newPage({ viewport: { width: 800, height: 700 }, reducedMotion: 'reduce' }); const open = '<div class="ak-viewer__media">', good = 'data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==';
  let n = 0; await p.setContent(read('components/MediaViewer/preview.html').split(open).map((part, i) => i === 0 ? part : `${open}<img alt="x" src="${n++ % 4 === 1 ? good : 'data:image/png;base64,AAAA'}">${part}`).join(''));
  await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
  const panel = p.locator('.pv-panel[lang="en"]'), dialog = panel.locator('dialog[id]');
  await dialog.evaluate((d: HTMLDialogElement) => { (window as any).said = []; d.addEventListener('ak-retry', (e: any) => (window as any).said.push(e.detail.index)); });
  await panel.locator('[data-ak-view]').first().click(); await p.waitForTimeout(200);
  const failedOne: (string | null)[] = await dialog.evaluate((d: HTMLDialogElement) => [...d.querySelectorAll('.ak-viewer__slide')].map((s) => s.getAttribute('data-state')));
  await dialog.locator('.ak-viewer__slide').first().locator('[data-ak-viewer="retry"]').click(); await p.waitForTimeout(200);
  const said: number[] = await p.evaluate(() => (window as any).said);
  check('T2.4', 'media viewer: a picture that fails shows the error with a retry that is announced; a loaded one has no state', failedOne[0] === 'error' && failedOne[1] === null && said.length === 1 && said[0] === 0, { failedOne, said }); await p.close(); }

// ── T2.4: chat thread — the reader of older messages is not moved, new ones are counted, reply and send say what was done, the box sends nothing by itself
for (const lang of ['en', 'ar']) {
  const p = await browser.newPage({ viewport: { width: 800, height: 900 }, reducedMotion: 'reduce' }); await p.goto(`file://${join(DS, 'components', 'ChatThread', 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
  const thread = p.locator(`.pv-panel[lang="${lang}"] [data-ak-component="ChatThread"]`), log = thread.locator('.ak-chat__log'), more = thread.locator('[data-ak-new]'), box = thread.locator('textarea');
  await thread.evaluate((t: Element) => { (window as any).said = []; for (const n of ['ak-send', 'ak-retry']) t.addEventListener(n, (e: any) => (window as any).said.push([n, e.detail])); });
  const gap = () => log.evaluate((l: HTMLElement) => Math.round(l.scrollHeight - l.scrollTop - l.clientHeight));
  const add = () => log.evaluate((l: HTMLElement) => { const m = document.createElement('div'); m.className = 'ak-msg'; m.setAttribute('data-from', 'them'); m.innerHTML = '<div class="ak-msg__bubble"><p class="ak-msg__text">x<br>x<br>x</p></div>'; l.append(m); });
  await log.evaluate((l: HTMLElement) => { l.style.maxBlockSize = '300px'; l.scrollTop = l.scrollHeight; }); await p.waitForTimeout(100); await add(); await p.waitForTimeout(100); const followed = { gap: await gap(), button: await more.isVisible() };
  await log.evaluate((l: HTMLElement) => { l.scrollTop = 0; }); await p.waitForTimeout(100); await add(); await add(); await p.waitForTimeout(100);
  const kept = { top: await log.evaluate((l: HTMLElement) => l.scrollTop), button: await more.isVisible(), words: await more.textContent() }; await more.click(); await p.waitForTimeout(100); const jumped = { gap: await gap(), button: await more.isVisible() };
  check('T2.4', `chat thread ${lang}: at the end a new message scrolls into view; while older ones are read nothing moves and they are counted`, followed.gap < 8 && !followed.button && kept.top === 0 && kept.button && !!kept.words?.endsWith(': 2') && jumped.gap < 8 && !jumped.button, { followed, kept, jumped });
  await thread.locator('[data-ak-reply]').last().click(); const quoted = await thread.locator('[data-ak-replying]').isVisible(), focused = await box.evaluate((b: Element) => b === document.activeElement);
  await box.press('Enter'); await box.pressSequentially('one'); await box.press('Shift+Enter'); await box.pressSequentially('two'); await box.press('Enter');
  await thread.locator('[data-ak-retry]').click(); const said: any[] = await p.evaluate(() => (window as any).said), after = { text: await box.inputValue(), replying: await thread.locator('[data-ak-replying]').isVisible(), url: p.url().includes('?') };
  check('T2.4', `chat thread ${lang}: reply quotes and focuses the box; Enter sends the text once, Shift+Enter is a new line; send again names its message`, quoted && focused && said.length === 2 && said[0][0] === 'ak-send' && said[0][1].text === 'one\ntwo' && !!said[0][1].replyTo?.endsWith('m3') && said[1][0] === 'ak-retry' && said[1][1].id.endsWith('m5') && !after.text && !after.replying && !after.url, { quoted, focused, said, after }); await p.close(); }

// ── T2.4: the photo slot of an avatar — a loaded picture covers the initials, a picture that does not load leaves them as if there were none
{ const p = await browser.newPage(); await p.goto(`file://${join(DS, 'components', 'Avatar', 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
  const avatar = p.locator('.pv-panel[lang="en"] .ak-avatar[data-size="lg"]').first();
  const shot = async (src: string | null) => { await avatar.evaluate(async (a: Element, s: string | null) => { a.querySelector('.ak-avatar__photo')?.remove(); if (s === null) return; const i = document.createElement('img'); i.className = 'ak-avatar__photo'; i.alt = ''; i.src = s; a.append(i); await i.decode().catch(() => {}); await new Promise((r) => setTimeout(r, 50)); }, src); return (await avatar.screenshot()).toString('base64'); };
  const bare = await shot(null), broken = await shot('data:image/png;base64,AAAA'), loaded = await shot('data:image/gif;base64,R0lGODlhAQABAIAAAHd3dwAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==');
  check('T2.4', 'avatar photo slot: a picture that fails shows the initials unchanged, a loaded one covers them', broken === bare && loaded !== bare, { broken: broken === bare, loaded: loaded !== bare }); await p.close(); }

// ── T2.4: table of contents — its links work without the script; with it the section being read is marked, and on a wide page the contents stay in view
for (const lang of ['en', 'ar']) {
  const p = await browser.newPage({ viewport: { width: 1280, height: 600 }, reducedMotion: 'reduce' }); await p.goto(`file://${join(DS, 'components', 'Card', 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
  const article = p.locator(`.pv-panel[lang="${lang}"] .ak-article`), links = article.locator('.ak-toc a'), now = () => article.evaluate((a: Element) => [...a.querySelectorAll('.ak-toc a')].findIndex((l: Element) => l.getAttribute('aria-current') === 'location'));
  await links.nth(2).click(); await p.waitForTimeout(150); const third = await now(); const top = await article.locator('.ak-toc').evaluate((t: Element) => Math.round(t.getBoundingClientRect().top));
  await links.nth(0).click(); await p.waitForTimeout(150); const first = await now();
  check('T2.4', `contents ${lang}: the section being read is marked, and the list is still in view at the last section`, third === 2 && first === 0 && top >= 0 && top < 100, { third, first, top }); await p.close(); }
{ const c = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 600 }, reducedMotion: 'reduce' }), p = await c.newPage(); await p.setContent(read('components/Card/preview.html').replace('<head>', () => `<head><style>${read('tokens.css') + read('components/bundle.css')}</style>`));
  const article = p.locator('.pv-panel[lang="en"] .ak-article'), heading = article.locator('.ak-prose h4').nth(2); await article.locator('.ak-toc a').nth(2).click(); await p.waitForTimeout(150); const at = await heading.evaluate((h: Element) => Math.round(h.getBoundingClientRect().top));
  check('T2.4', 'contents without script: a link brings its section to the top of the screen', at >= 0 && at < 200, { at }); await c.close(); }

// ── T2.2: the sticky action bar. It stays at the lower edge of a phone screen, never covers the field or link that has the focus, lets go on a low screen (400% zoom)
//    and while someone types on touch, and is a side column where there is room
for (const dir of ['ltr', 'rtl']) {
  const links = Array.from({ length: 30 }, (_, i) => `<p><a class="ak-link" data-standalone href="#" data-n="${i}">Term ${i}</a></p>`).join('');
  const body = `<div class="ak-actionlayout"><div class="ak-actionlayout__grid"><div class="ak-actionlayout__main"><textarea id="note" aria-label="Note"></textarea>${links}</div>`
    + '<div class="ak-actionbar" id="bar" role="group" aria-label="Amount and confirmation"><div class="ak-actionbar__info"><p class="ak-actionbar__label caption">To pay now</p><p class="ak-actionbar__value heading-sm">450.00</p></div>'
    + '<div class="ak-actionbar__actions"><button type="button" class="ak-btn" data-variant="primary" id="go">Confirm visit</button></div></div></div></div>';
  const open = async (width: number, height: number, touch = false) => { const c = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, reducedMotion: 'reduce' }), p = await c.newPage();
    await p.setContent(`<!doctype html><html lang="en" dir="${dir}" data-theme="light" data-ak-platform="web"><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>${css('ak-default.css')}\nbody { margin: 0; }</style></head><body>${body}</body></html>`); return { c, p }; };
  const bar = (p: any) => p.evaluate(() => { const b = document.getElementById('bar')!, r = b.getBoundingClientRect(); return { position: getComputedStyle(b).position, left: Math.round(r.left), top: Math.round(r.top), bottom: Math.round(r.bottom), width: Math.round(r.width) }; });
  { const { c, p } = await open(390, 700); const first = await bar(p); const covered: string[] = [];
    for (let i = 0; i < 31; i++) { await p.keyboard.press('Tab'); const hit = await p.evaluate(() => { const a = document.activeElement!.getBoundingClientRect(), b = document.getElementById('bar')!.getBoundingClientRect();
        return a.bottom > b.top + 0.5 && a.top < b.bottom - 0.5 ? (document.activeElement!.textContent || document.activeElement!.id) : ''; }); if (hit) covered.push(hit); }
    check('T2.2', `${dir}, 390 px: the action bar stays at the lower edge of the screen`, first.position === 'sticky' && first.bottom === 700, first);
    check('T2.2', `${dir}, 390 px: the bar covers no field or link that takes the focus`, !covered.length, covered.slice(0, 4)); await c.close(); }
  { const { c, p } = await open(320, 256); const got = await bar(p); let reached = false;
    for (let i = 0; i < 40 && !reached; i++) { await p.keyboard.press('Tab'); reached = await p.evaluate(() => document.activeElement?.id === 'go'); }
    const shown = await p.evaluate(() => { const r = document.getElementById('go')!.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 0.5 && r.left >= 0 && r.right <= innerWidth + 0.5; });
    check('T2.2', `${dir}, 320 × 256: the bar stops sticking and its action is reached with the keyboard`, got.position === 'static' && got.top > 256 && reached && shown, { got, reached, shown }); await c.close(); }
  { const { c, p } = await open(390, 700, true); await p.tap('#note'); const typing = await bar(p); await p.evaluate(() => (document.activeElement as HTMLElement).blur()); const after = await bar(p);
    check('T2.2', `${dir}, touch: the bar lets go while a text field has the focus, and comes back`, typing.position === 'static' && after.position === 'sticky', { typing, after }); await c.close(); }
  { const { c, p } = await open(1280, 800); await p.mouse.wheel(0, 500); await p.waitForTimeout(200); const got = await bar(p); const main = await p.evaluate(() => { const r = document.querySelector('.ak-actionlayout__main')!.getBoundingClientRect(); return { left: Math.round(r.left), right: Math.round(r.right) }; });
    check('T2.2', `${dir}, 1280 px: the bar is a side column after the content and stays in view while the page scrolls`, got.width === 320 && (dir === 'rtl' ? got.left < main.left : got.left >= main.right) && got.top >= 0 && got.top < 40, { got, main }); await c.close(); } }

// ── T2.2: the notification centre. Reading lowers the number on the bell and keeps the focus, the Unread filter needs no script, a new row is announced once,
//    and at 400% zoom the panel is the whole screen with everything in reach
for (const lang of ['en', 'ar']) {
  const open = async (width: number, height: number) => { const p = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' }); await p.goto(`file://${join(DS, 'components', 'NotificationCentre', 'preview.html')}`);
    await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') }); return { p, root: p.locator(`.pv-panel[lang="${lang}"] [data-ak-variant="bell"]`) }; };
  { const { p, root } = await open(1280, 800); const bell = root.locator('.ak-bell'), name = () => bell.getAttribute('aria-label'), said = () => root.locator('[data-ak-notices-live]').textContent();
    const rows = () => root.locator('.ak-notice').evaluateAll((all: HTMLElement[]) => all.filter((r) => r.checkVisibility()).map((r) => r.dataset.id).join());
    await p.evaluate(() => { (window as any).readIds = []; document.addEventListener('ak-notices-read', (e: any) => (window as any).readIds.push(...e.detail.ids)); });
    await bell.click(); const box = await root.locator('.ak-notices').boundingBox(), at = await bell.boundingBox();
    check('T2.2', `${lang}, 1280 px: the bell opens a panel beside it, on the screen`, !!box && !!at && box.width === 480 && box.y >= at.y + at.height && box.x >= 0 && box.x + box.width <= 1280, { box, at });
    const before = await name(); await root.locator('[data-ak-notice-read]').first().click(); const one = await name();
    const next = await p.evaluate(() => (document.activeElement as HTMLElement)?.closest('.ak-notice')?.getAttribute('data-id'));
    check('T2.2', `${lang}: one marked as read lowers the number on the bell, and the focus moves to the next unread row`, before !== one && /2/.test(before!) && /1/.test(one!) && next === 'n3', { before, one, next });
    await root.locator('input[value="unread"]').check(); const filtered = await rows();
    check('T2.2', `${lang}: the Unread filter shows only unread rows`, filtered === 'n3', filtered);
    await root.locator('[data-ak-notices-read]').click(); const none = await root.locator('.ak-notices__none').isVisible(), bare = await name(), badge = await root.locator('.ak-bell__count').isHidden(), words = await said(), ids = await p.evaluate(() => (window as any).readIds.join());
    check('T2.2', `${lang}: all marked as read empties the filtered list, takes the number off the bell, says so and tells the product`, none && !/[0-9]/.test(bare!) && badge && !!words && ids === 'n1,n3' && (await rows()) === '', { none, bare, badge, words, ids });
    await root.locator('input[value="all"]').check();
    const add = (id: string) => root.evaluate((el: HTMLElement, id: string) => { const list = el.querySelector('.ak-notices__day ul')!, row = list.querySelector(`[data-id="${id}"]`) ?? Object.assign(list.querySelector('.ak-notice')!.cloneNode(true) as HTMLElement, {}); (row as HTMLElement).dataset.id = id; row.setAttribute('data-unread', ''); list.prepend(row); }, id);
    await add('n9'); const first = await said(), counted = await name(); await root.evaluate((el: HTMLElement) => { el.querySelector('[data-ak-notices-live]')!.textContent = ''; }); await add('n9'); const again = await said();
    check('T2.2', `${lang}: a new notification is counted and announced once, not again when its row is drawn again`, !!first && first !== words && /1/.test(counted!) && again === '', { first, counted, again });
    await p.close(); }
  { const { p, root } = await open(320, 256); await root.locator('.ak-bell').focus(); await p.keyboard.press('Enter');
    const box = await root.locator('.ak-notices').boundingBox(); const reached = new Set<string>(), hidden: string[] = [];
    for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); const got = await p.evaluate(() => { const a = document.activeElement as HTMLElement, panel = a.closest('.ak-notices'); if (!panel) return null; const r = a.getBoundingClientRect();
        return { key: a.getAttribute('aria-label') ?? a.getAttribute('value') ?? a.textContent!.trim(), seen: r.top >= -0.5 && r.bottom <= innerHeight + 0.5 && r.left >= -0.5 && r.right <= innerWidth + 0.5 }; });
      if (!got) break; reached.add(got.key); if (!got.seen) hidden.push(got.key); }
    const left = await p.evaluate(() => !document.querySelector('.ak-notices:popover-open'));
    check('T2.2', `${lang}, 320 × 256: tabbing past the last control closes the panel, so the focus is never behind it`, left);
    await root.locator('.ak-bell').focus(); await p.keyboard.press('Enter'); await p.keyboard.press('Tab');
    await p.keyboard.press('Escape'); const back = await p.evaluate(() => (document.activeElement as HTMLElement).classList.contains('ak-bell') && !document.querySelector('.ak-notices:popover-open'));
    check('T2.2', `${lang}, 320 × 256: the panel is the whole screen, the keyboard reaches every control in view, and Escape returns to the bell`, !!box && box.width === 320 && box.height === 256 && reached.size >= 9 && !hidden.length && back, { box, reached: [...reached], hidden, back }); await p.close(); } }

// ── T2.2: the web header as a page uses it. The menu button is there below the desktop width, the panel and the phone menu work from the markup alone
//    (also in a browser without invoker commands), the skip link is the first stop, and at 400% zoom every entry of the menu is reached by keyboard and touch
{ const open = async (card: string, width: number, height: number, touch = false, older = false) => { const c = await browser.newContext({ viewport: { width, height }, hasTouch: touch, reducedMotion: 'reduce' }), p = await c.newPage();
    await p.goto(`file://${join(DS, 'components', card, 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
    if (older) await p.evaluate(() => { for (const b of document.querySelectorAll('[commandfor]')) { b.removeAttribute('commandfor'); b.removeAttribute('command'); } }); return { c, p }; };
  const focused = (p: any) => p.evaluate(() => { const a = document.activeElement as HTMLElement, r = a.getBoundingClientRect(), inside = a.closest('dialog, [popover]');
    return { name: a.getAttribute('aria-label') ?? a.textContent!.trim(), inside: inside?.matches('.ak-drawer') ? 'drawer' : inside?.matches('.ak-navpanel') ? 'panel' : '', seen: r.width > 1 && r.top >= -0.5 && r.bottom <= innerHeight + 0.5 && r.left >= -0.5 && r.right <= innerWidth + 0.5 }; });
  // the name in the top bar is never cut: with large text on a narrow phone it goes to a second line, at the usual size it keeps one
  for (const [width, size, lines] of [[320, 200, 0], [360, 200, 0], [390, 100, 1], [1280, 100, 1], [1280, 200, 0]]) {
    const p = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: 'reduce' });
    await p.goto(`file://${join(DS, 'components', 'TopNav', 'preview.html')}`);
    await p.addStyleTag({ content: `${read('tokens.css')}${read('components/bundle.css')} html { font-size: ${size}% }` });
    const got = await p.evaluate(() => [...document.querySelectorAll<HTMLElement>('header .ak-topnav__brand')].map((a) => ({ lang: a.closest('[lang]')!.getAttribute('lang'),
      shows: a.clientWidth, needs: a.scrollWidth, lines: Math.round(a.getBoundingClientRect().height / parseFloat(getComputedStyle(a).lineHeight)) })));
    check('T2.2', `${width} px, ${size}% text: the whole name of the top bar shows, in Arabic and English${lines ? ', on one line' : ''}`,
      got.length >= 2 && got.every((g: any) => g.needs <= g.shows && (!lines || g.lines === lines)), got);
    await p.close(); }
  { const { c, p } = await open('TopNav', 1280, 800); await p.keyboard.press('Tab'); const skip = await focused(p); await p.keyboard.press('Enter');
    const landed = await p.evaluate(() => document.activeElement?.id);
    check('T2.2', 'the skip link is the first stop, shows when it has the focus and moves the focus to the content', skip.seen && landed === 'topnav-ar-main', { skip, landed }); await c.close(); }
  for (const lang of ['en', 'ar']) {
    const panel = `.pv-panel[lang="${lang}"]`;
    for (const width of [320, 390, 1023]) { const { c, p } = await open('TopNav', width, 800); const shown = await p.locator(`${panel} .ak-topnav__menu`).isVisible(), links = await p.locator(`${panel} .ak-topnav__list`).isVisible();
      check('T2.2', `${lang}, ${width} px: the header has its menu button and no row of links`, shown && !links, { shown, links }); await c.close(); }
    { const { c, p } = await open('TopNav', 1280, 800); const button = p.locator(`${panel} .ak-topnav__link[popovertarget]`), box = p.locator(`${panel} .ak-navpanel[popover]`); const closed = await box.isHidden();
      await button.focus(); await p.keyboard.press('Enter'); const at = await box.boundingBox(), from = await button.boundingBox(); await p.keyboard.press('Tab'); const first = await focused(p); await p.keyboard.press('Escape');
      const back = await button.evaluate((b: Element) => b === document.activeElement), gone = await box.isHidden();
      check('T2.2', `${lang}, 1280 px: a panel of links opens below its button with the keyboard, Escape closes it and returns to the button`, closed && !!at && at.y >= from!.y + from!.height && at.x >= 0 && at.x + at.width <= 1280 && first.inside === 'panel' && back && gone, { closed, at, from, first, back, gone }); await c.close(); }
    for (const older of [false, true]) { const name = older ? 'without invoker commands' : 'with invoker commands';
      const { c, p } = await open('TopNav', 320, 256, true, older); const menu = p.locator(`${panel} .ak-topnav__menu`), drawer = p.locator(`${panel} .ak-drawer`);
      await menu.tap(); const up = await drawer.evaluate((d: HTMLElement) => ({ shown: d.checkVisibility(), modal: d.matches(':modal') }));
      await p.locator(`${panel} .ak-drawer summary`).tap(); const reached: string[] = [], unseen: string[] = []; await drawer.locator('.ak-drawer__header button').focus();
      for (let i = 0; i < 12; i++) { if (i) await p.keyboard.press('Tab'); const got = await focused(p); if (got.inside !== 'drawer' || reached.includes(got.name)) continue; reached.push(got.name); if (!got.seen) unseen.push(got.name); }
      const cta = drawer.locator('.ak-drawer__footer .ak-btn').first(); await cta.scrollIntoViewIfNeeded(); const last = await cta.boundingBox();
      check('T2.2', `${lang}, 320 × 256, ${name}: touch opens the menu${older ? '' : ' as a modal dialog'}, and keyboard and touch reach every entry`, up.shown && up.modal === !older && reached.length >= 10 && !unseen.length && !!last && last.y >= 0 && last.y + last.height <= 256, { up, reached, unseen, last });
      const squeezed = await drawer.locator('.ak-drawer__body').evaluate((b: HTMLElement) => b.scrollHeight - b.clientHeight);
      check('T2.2', `${lang}, 320 × 256, ${name}: the list of the menu is not squeezed into its own scroll area between the head and the foot`, squeezed <= 1, squeezed);
      await drawer.locator('.ak-drawer__header button').tap(); const tapped = await drawer.isHidden(); await menu.focus(); await p.keyboard.press('Enter'); await p.keyboard.press('Escape');
      const back = await menu.evaluate((b: Element) => b === document.activeElement);
      check('T2.2', `${lang}, 320 × 256, ${name}: the close button and Escape close the menu, and the focus returns to the menu button`, tapped && (await drawer.isHidden()) && back, { tapped, back }); await c.close(); } } }

// ── BL-008: without invoker commands the menu button would open the drawer as a popover. The script of the MobileDrawer card opens it as a modal dialog
//    instead, so that the page behind it is inert. Where the browser has invoker commands the script does nothing. The build puts it into every page with the menu.
{ const cards = readdirSync(join(DS, 'components'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
  const times = (card: string) => read(`components/${card}/preview.html`).split('window.akDrawerFallback = true').length - 1;
  const menus = cards.filter((card) => /<dialog class="ak-drawer [^>]*popover/.test(read(`components/${card}/preview.html`)));
  const wrong = [...menus, 'MobileDrawer'].filter((card) => times(card) !== 1).map((card) => ({ card, times: times(card) }));
  check('BL-008', 'every built page with a phone menu holds its script exactly once, and so does the card of the drawer', menus.length >= 30 && !wrong.length, { pages: menus.length, wrong: wrong.slice(0, 5) }); }
for (const card of ['TopNav', 'TemplateCart']) for (const lang of ['en', 'ar']) {
  const open = async (older: boolean) => { const c = await browser.newContext({ viewport: { width: 390, height: 700 }, reducedMotion: 'reduce' }), p = await c.newPage();
    if (older) await p.addInitScript(() => { delete (HTMLButtonElement.prototype as any).commandForElement; });
    await p.goto(`file://${join(DS, 'components', card, 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
    if (older) await p.evaluate(() => { for (const b of document.querySelectorAll('[commandfor]')) { b.removeAttribute('commandfor'); b.removeAttribute('command'); } });
    const at = p.locator(`.pv-panel[lang="${lang}"]`), menu = at.locator('.ak-topnav__menu'), drawer = at.locator('.ak-drawer'), shut = drawer.locator('.ak-drawer__header button'), behind = at.locator('.ak-topnav__brand').first();
    return { c, p, menu, drawer, shut, behind }; };
  const free = (l: any) => l.evaluate((e: HTMLElement) => { const had = document.activeElement as HTMLElement; e.focus(); const got = document.activeElement === e; had.focus(); return got; });
  const focused = (l: any) => l.evaluate((e: Element) => e === document.activeElement);
  { const { c, p, menu, drawer, shut, behind } = await open(true);
    await menu.click();
    const up = { modal: await drawer.evaluate((d: Element) => d.matches(':modal')), close: await focused(shut), behind: await free(behind) };
    let out = 0; for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); if (await p.evaluate(() => document.activeElement !== document.body && !document.activeElement!.closest('.ak-drawer'))) out++; }
    check('BL-008', `${card}, ${lang}, without invoker commands: the open drawer is modal, takes the focus, and the page behind it cannot take it`, up.modal && up.close && !up.behind && !out, { ...up, out });
    const closed: unknown[] = [];
    for (const way of ['button', 'Escape', 'outside']) {
      if (!(await drawer.isVisible())) await menu.click();
      if (way === 'button') await shut.click(); else if (way === 'Escape') await p.keyboard.press('Escape'); else await p.mouse.click(lang === 'ar' ? 8 : 382, 350);
      const got = { way, gone: await drawer.isHidden(), back: await focused(menu), behind: await free(behind) };
      if (!(got.gone && got.back && got.behind)) closed.push(got);
    }
    check('BL-008', `${card}, ${lang}, without invoker commands: the close button, Escape and a tap outside close it, the focus returns to the menu button and nothing stays inert`, !closed.length, closed);
    if (await drawer.isVisible()) await p.keyboard.press('Escape');
    await drawer.evaluate((d: HTMLElement) => d.showPopover()); await shut.click(); const left = await drawer.isVisible();
    check('BL-008', `${card}, ${lang}, without invoker commands: the close button also closes a drawer that was opened as a popover before the script ran`, !left);
    if (left) await drawer.evaluate((d: HTMLElement) => d.hidePopover());
    await menu.click();
    await p.setViewportSize({ width: 1280, height: 700 }); await p.waitForTimeout(100);
    const wide = { gone: await drawer.isHidden(), behind: await free(behind), modals: await p.locator('dialog:modal').count() };
    check('BL-008', `${card}, ${lang}, without invoker commands: a window that grows past the breakpoint closes the drawer, and nothing stays inert`, wide.gone && wide.behind && !wide.modals, wide); await c.close(); }
  { const { c, p, menu, drawer } = await open(false); await menu.click();
    const got = { modal: await drawer.evaluate((d: Element) => d.matches(':modal')), ran: await p.evaluate(() => !!(window as any).akDrawerFallback) };
    await p.setViewportSize({ width: 1280, height: 700 }); await p.waitForTimeout(100);
    check('BL-008', `${card}, ${lang}, with invoker commands: the script stays out of the way`, got.modal && !got.ran && (await drawer.isVisible()), got); await c.close(); } }

// ── T2.2: the phone parts on the web. The floating button stays above a tab bar that a home indicator made taller, a low screen scrolls as one, and tabs can be links
{ const items = Array.from({ length: 12 }, (_, i) => `<p><a href="#" class="ak-link" data-standalone>Item ${i}</a></p>`).join('');
  const screen = `<div id="frame" style="block-size: 100vh; display: grid; grid-template-rows: minmax(0, 1fr)"><div class="ak-scaffold" id="s"><header class="ak-apphead"><h1 class="ak-apphead__title heading-lg">Members</h1></header><main class="ak-scaffold__body" id="b">${items}</main>`
    + '<div class="ak-fabdock"><button type="button" class="ak-fab" id="fab">Add member</button></div><nav class="ak-tabbar" id="bar" aria-label="Sections"><a class="ak-tabbar__item" href="#" aria-current="page">Home</a><a class="ak-tabbar__item" href="#">Account</a></nav></div></div>';
  { const p = await page('ak-default.css', screen, 'data-theme="light"', {}, 390); const s = await p.context().newCDPSession(p); await s.send('Emulation.setSafeAreaInsetsOverride', { insets: { bottom: 34 } });
    const got = await p.evaluate(() => ({ bar: Math.round(document.getElementById('bar')!.getBoundingClientRect().height), top: Math.round(document.getElementById('bar')!.getBoundingClientRect().top), fab: Math.round(document.getElementById('fab')!.getBoundingClientRect().bottom) }));
    check('T2.2', 'with a home indicator the floating button stays above the tab bar', got.bar >= 98 && got.fab <= got.top, got); await p.close(); }
  { const p = await page('ak-default.css', screen, 'data-theme="light"', {}, 320); await p.setViewportSize({ width: 320, height: 256 });
    const got = await p.evaluate(() => { const b = document.getElementById('b')!, s = document.getElementById('s')!; return { nested: b.scrollHeight - b.clientHeight, whole: s.scrollHeight > s.clientHeight }; });
    check('T2.2', '320 × 256: the app screen scrolls as one, the content is not left a slit between header and tab bar', got.nested <= 1 && got.whole, got); await p.close(); }
  for (const lang of ['en', 'ar']) { const p = await browser.newPage({ viewport: { width: 390, height: 800 } }); await p.goto(`file://${join(DS, 'components', 'TabBar', 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
    const got = await p.locator(`.pv-panel[lang="${lang}"] [data-ak-variant="links"] a`).evaluateAll((all: HTMLElement[]) => all.map((a) => ({ line: getComputedStyle(a).textDecorationLine, high: a.getBoundingClientRect().height, current: a.getAttribute('aria-current') })));
    check('T2.2', `${lang}: tabs that are links look like tabs, are at least 44 px high and name the current page`, got.length === 3 && got.every((a: any) => a.line === 'none' && a.high >= 44) && got.filter((a: any) => a.current === 'page').length === 1, got); await p.close(); } }

// ── T2.2: the stepper on a phone and on paper. Only the current step shows its name on a phone, but all names are still read out, and a printed page names every step
{ const list = '<ol class="ak-steps" aria-label="Steps">' + [['complete', 'Details'], ['', 'Review'], ['upcoming', 'Confirmation']].map(([state, name]) =>
    `<li class="ak-step"${state ? ` data-state="${state}"` : ' aria-current="step"'}><span class="ak-step__label"><span>${name}</span></span><span class="ak-step__meta">${name} state</span></li>`).join('') + '</ol>';
  const seen = (all: HTMLElement[]) => all.map((e) => e.getBoundingClientRect().width > 4 && getComputedStyle(e).display !== 'none');
  { const p = await page('ak-default.css', list, 'data-theme="light"', {}, 390);
    const read = await p.locator('ol').ariaSnapshot(), shown = await p.locator('.ak-step__label > span').evaluateAll(seen);
    check('T2.2', 'on a phone the stepper shows the current name only and reads out all of them', shown.join() === 'false,true,false' && ['Details', 'Review', 'Confirmation', 'Details state', 'Confirmation state'].every((t) => read.includes(t)), { shown, read }); await p.close(); }
  { const p = await page('ak-default.css', list, 'data-theme="light"', {}, 700); await p.emulateMedia({ media: 'print' });
    const shown = await p.locator('.ak-step__label > span, .ak-step__meta').evaluateAll(seen);
    check('T2.2', 'on paper every step is named', shown.length === 6 && shown.every(Boolean), shown); await p.close(); } }

// ── T3.3: the work pages. The request list filters, searches, says when nothing matches, and acts on a selection
for (const [lang, width] of [['en', 1280], ['ar', 390]] as const) {
  const p = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: 'reduce' }); await p.goto(`file://${join(DS, 'components', 'TemplateAdminList', 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
  const card = p.locator(`.pv-panel[lang="${lang}"]`), rows = card.locator('tbody tr:visible'), search = card.locator('[data-search]'), bulk = card.locator('.ak-bulkbar'), none = card.locator('.ak-empty');
  await search.fill('zzz'); const empty = { rows: await rows.count(), none: await none.isVisible() };
  check('T3.3', `${lang}: a search without a match shows the empty result and no table`, empty.rows === 0 && empty.none && !(await card.locator('table').isVisible()), empty);
  await card.locator('[data-reset]').click();
  check('T3.3', `${lang}: Show all requests clears the search and brings the six rows back`, (await rows.count()) === 6 && (await search.inputValue()) === '' && !(await none.isVisible()), await rows.count());
  await card.locator('.ak-segmented label').nth(2).click();
  check('T3.3', `${lang}: the unassigned filter shows the two requests that nobody holds`, (await rows.count()) === 2, await rows.count());
  for (const box of await rows.locator('input').all()) await box.check();
  const selected = { bar: await bulk.isVisible(), text: await card.locator('[data-selected-count]').textContent() };
  check('T3.3', `${lang}: a selection opens the bulk bar with its count`, selected.bar && !!selected.text?.includes('2'), selected);
  await card.locator('[data-take]').click();
  const after = { bar: await bulk.isVisible(), owners: await card.locator('tr[data-owner="none"]').count(), done: await card.locator('[data-done]').textContent() };
  check('T3.3', `${lang}: Take selected gives the rows a person, closes the bar and says so`, !after.bar && after.owners === 0 && !!after.done?.includes('2'), after);
  await p.close(); }

// A table that became cards: a wrapped name or address in the other script stays on the side of the table, not on that of its own script
for (const [dir, name, value] of [['rtl', 'right', 'left'], ['ltr', 'left', 'right']] as const) {
  const texts = ['Example Organization for Office Supplies and Maintenance Ltd.', '\u0645\u062b\u0627\u0644 '.repeat(14).trim()];
  const p = await page('ak-default.css', `<div dir="${dir}" class="ak-table-wrap" data-stack><table class="ak-table"><tbody>${texts.map((t) => `<tr><td><bdi>${t}</bdi></td><td data-label="A"><bdi>${t}</bdi></td></tr>`).join('')}</tbody></table></div>`, 'data-theme="light"', {}, 240);
  /* Every line of the text is measured against the room inside its cell, so a value that sits at the wrong edge as a whole is seen too. */
  type Side = { lines: number; below: boolean; side: string };
  const sidesOf = (cells: Element[]): Side[] => cells.map((td: Element) => { const range = document.createRange(); range.selectNodeContents(td);
    const s = getComputedStyle(td), cell = td.getBoundingClientRect(), from = cell.left + parseFloat(s.paddingLeft), to = cell.right - parseFloat(s.paddingRight), lines = [...range.getClientRects()], last = lines[lines.length - 1]!;
    return { lines: new Set(lines.map((l) => Math.round(l.top))).size, below: last.top - cell.top > last.height, side: Math.abs(last.left - from) < 2 ? 'left' : Math.abs(last.right - to) < 2 ? 'right' : 'neither' }; });
  const long: Side[] = await p.locator('td').evaluateAll(sidesOf);
  check('T4.7', `${dir}: in a table of cards a wrapped text in either script keeps the side of the table`, long.every((c) => c.lines > 1) && long.map((c) => c.side).join() === [name, value, name, value].join(), long); await p.close();
  // A short value beside a long column name moves below it: as an element, as bare text and as two elements
  const label = 'A rather long name of a column', short = ['<bdi>Example value</bdi>', 'Example value', '<bdi>First value</bdi><bdi>Second value 12345</bdi>'];
  const q = await page('ak-default.css', `<div dir="${dir}" class="ak-table-wrap" data-stack><table class="ak-table"><tbody>${short.map((t) => `<tr><td data-label="${label}">${t}</td></tr>`).join('')}</tbody></table></div>`, 'data-theme="light"', {}, 240);
  const moved: Side[] = await q.locator('td').evaluateAll(sidesOf);
  check('T4.7', `${dir}: in a table of cards a value that moves below its column name stays at the end edge`, moved.every((c) => c.below && c.side === value), moved); await q.close();
  // Parts that centre their own text keep it
  const c = await page('ak-default.css', `<div dir="${dir}" class="ak-table-wrap" data-stack><table class="ak-table"><tbody><tr class="ak-table__empty"><td colspan="2"><div class="ak-empty"><p>${texts[0]}</p></div></td></tr><tr><td><button class="ak-btn">${texts[0]}</button></td></tr></tbody></table></div>`, 'data-theme="light"', {}, 240);
  const aligned = await c.locator('.ak-empty, .ak-btn').evaluateAll((all: Element[]) => all.map((e) => getComputedStyle(e).textAlign));
  check('T4.7', `${dir}: in a table of cards the empty state and a button keep their centred text`, aligned.join() === 'center,center', aligned); await c.close();
  const h = await page('ak-default.css', `<div dir="${dir}" class="ak-table-wrap" data-stack><table class="ak-table"><tbody>${'<tr><th scope="row">Name</th><td data-label="A">1</td></tr>'.repeat(2)}</tbody></table></div>`, 'data-theme="light"', {}, 240);
  const head = await h.evaluate(() => { const th = document.querySelector('th')!; return { row: th.parentElement!.clientWidth, width: th.offsetWidth, line: getComputedStyle(th).borderBlockEndWidth }; });
  check('T4.7', `${dir}: in a table of cards the row header is as wide as its card and has no line below it`, head.width === head.row && head.line === '0px', head); await h.close();
  // A value that cannot wrap and is wider than its card: its start stays in sight, the rest can be scrolled to
  const u = await page('ak-default.css', `<div dir="${dir}" class="ak-table-wrap" data-stack><table class="ak-table"><tbody><tr><td data-label="A"><span class="ak-id">550e8400-e29b-41d4-a716-446655440000</span></td></tr></tbody></table></div>`, 'data-theme="light"', {}, 240);
  const cut = await u.evaluate((d: string) => { const cell = document.querySelector('td')!.getBoundingClientRect(), id = document.querySelector('.ak-id')!.getBoundingClientRect(); return { wider: id.width > cell.width, before: Math.round(d === 'rtl' ? id.right - cell.right : cell.left - id.left) }; }, dir);
  check('T4.7', `${dir}: in a table of cards a value wider than its card keeps its start in sight`, cut.wider && cut.before <= 0, cut); await u.close(); }

// The record page: the tabs follow the arrow keys of the writing direction, and an empty question is refused at its field
for (const [lang, next] of [['en', 'ArrowRight'], ['ar', 'ArrowLeft']] as const) {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); await p.goto(`file://${join(DS, 'components', 'TemplateAdminDetail', 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
  const card = p.locator(`.pv-panel[lang="${lang}"]`), tabs = card.locator('[role="tab"]'), field = card.locator('textarea'), error = card.locator('.ak-field__error');
  await tabs.first().focus(); await p.keyboard.press(next);
  const moved = { selected: await tabs.nth(1).getAttribute('aria-selected'), panels: await card.locator('[role="tabpanel"]:visible').count(), list: await card.locator('[role="tabpanel"]:visible .ak-list').count() };
  check('T3.3', `${lang}: ${next} opens the next tab and only its panel`, moved.selected === 'true' && moved.panels === 1 && moved.list === 1, moved);
  await card.locator('.ak-pagehead a').click();
  check('T3.3', `${lang}: the action in the page head opens the conversation and puts the cursor in the question box`, await field.evaluate((e: HTMLElement) => e === document.activeElement), await tabs.first().getAttribute('aria-selected'));
  await card.locator('[type="submit"]').click();
  const bad = { shown: await error.isVisible(), invalid: await field.getAttribute('aria-invalid'), tied: (await field.getAttribute('aria-describedby')) === (await error.getAttribute('id')) };
  check('T3.3', `${lang}: an empty question shows an error tied to its field`, bad.shown && bad.invalid === 'true' && bad.tied, bad);
  await field.fill('How wide is the exit?'); await card.locator('[type="submit"]').click();
  const sent = { last: await card.locator('[data-log] .ak-msg').last().innerText(), error: await error.isVisible(), value: await field.inputValue() };
  check('T3.3', `${lang}: a question joins the conversation and clears the box`, sent.last.includes('How wide is the exit?') && !sent.error && sent.value === '', sent);
  await p.close(); }

// The assistant page: a running answer can be stopped, a failed one tried again, and an empty question is not sent
for (const lang of ['en', 'ar'] as const) {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); await p.goto(`file://${join(DS, 'components', 'TemplateAssistant', 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
  const card = p.locator(`.pv-panel[lang="${lang}"]`), busy = card.locator('[aria-busy="true"]'), stop = card.locator('[data-stop]'), send = card.locator('[data-send]');
  const start = { busy: await busy.count(), stop: await stop.isVisible(), send: await send.isVisible() };
  check('T3.3', `${lang}: while an answer is written there is a stop button and no send button`, start.busy === 1 && start.stop && !start.send, start);
  await stop.click();
  const stopped = { busy: await busy.count(), stop: await stop.isVisible(), send: await send.isVisible(), said: await card.locator('[data-said]').textContent() };
  check('T3.3', `${lang}: Stop ends the answer, says so and brings the send button back`, stopped.busy === 0 && !stopped.stop && stopped.send && !!stopped.said, stopped);
  await card.locator('[data-retry]').click();
  // the answer that comes back is this question's own: words of its own, and the sources of the records policy
  const back = await card.locator('[data-failed]').evaluate((m: Element) => { const copy = m.cloneNode(true) as Element; copy.querySelectorAll('.ak-msg__sources, .ak-msg__who').forEach((e) => e.remove()); return { words: copy.textContent!.trim(), sources: m.querySelector('.ak-msg__sources')?.textContent ?? '' }; });
  check('T3.3', `${lang}: Try again replaces the failed answer with its own words and sources`, (await card.locator('[data-state="failed"]').count()) === 0 && back.words.length > 20 && back.sources.includes('1045') && !back.sources.includes('1042') && !!(await card.locator('[data-said]').textContent()), back);
  const before = await card.locator('[data-log] .ak-msg').count(); await send.click();
  check('T3.3', `${lang}: an empty question is not sent`, (await card.locator('[data-log] .ak-msg').count()) === before && !!(await card.locator('[data-said]').textContent()), before);
  await card.locator('textarea').fill('Which requests are mine?'); await card.locator('textarea').press('Enter');
  const asked = { count: await card.locator('[data-log] .ak-msg').count(), busy: await busy.count() };
  check('T3.3', `${lang}: Enter sends the question and an answer starts`, asked.count === before + 2 && asked.busy === 1, asked);
  await card.locator('textarea').press('Escape');
  check('T3.3', `${lang}: Escape stops the answer`, (await busy.count()) === 0, await busy.count());
  const mark = await card.locator('[data-log] .ak-msg').last().locator('[data-mark-stopped]').isVisible().catch(() => false);
  check('T3.3', `${lang}: a stopped answer is marked in the log`, mark);
  const ask = async (words: string) => { await card.locator('textarea').fill(words); await card.locator('textarea').press('Enter'); await card.locator('[aria-busy="true"]').waitFor({ state: 'detached', timeout: 5000 }).catch(() => {}); return card.locator('[data-log] .ak-msg').last().innerText(); };
  const other = await ask(lang === 'ar' ? 'من في إجازة الأسبوع القادم؟' : 'Who is on leave next week?');
  check('T3.3', `${lang}: a question that was not prepared gets an honest sample answer that ends by itself`, (await busy.count()) === 0 && other.includes(lang === 'ar' ? 'نموذج' : 'sample') && !other.includes('1042') && (await send.isVisible()), other);
  const known = await ask(lang === 'ar' ? 'ما الذي يستحق الرد غدًا؟' : 'What is due tomorrow?');
  check('T3.3', `${lang}: a prepared question gets its own answer`, known.includes('1042'), known);
  await p.close(); }

// ── BL-007: on a phone the message box and Stop of the assistant page are on the first screen, at rest and while an answer is written
for (const lang of ['en', 'ar'] as const) for (const [width, height] of [[390, 844], [360, 640]]) {
  const p = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' }); await p.goto(`file://${join(DS, 'components', 'TemplateAssistant', 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
  // the page as a product ships it: the shell alone, so that the first screen is the first screen of the page
  await p.evaluate((lang: string) => { const shell = document.querySelector(`.pv-panel[lang="${lang}"] [data-ak-component]`)!; document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.body.className = ''; document.body.style.margin = '0'; document.body.replaceChildren(shell); }, lang);
  const seen = () => p.evaluate(() => { const free = (s: string) => { const e = document.querySelector(s)!, r = e.getBoundingClientRect(); return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight + 0.5 && r.left >= 0 && r.right <= innerWidth + 0.5 && e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); };
    return { box: free('textarea'), stop: free('[data-stop]'), wide: document.documentElement.scrollWidth - innerWidth }; });
  const rest = await seen();
  check('BL-007', `${lang}, ${width} × ${height}: the message box and Stop are on the first screen, without sideways scrolling`, rest.box && rest.stop && rest.wide <= 0, rest);
  await p.locator('[data-stop]').click(); await p.evaluate(() => scrollTo(0, 0));
  await p.locator('textarea').fill(lang === 'ar' ? 'ماذا وصل هذا الأسبوع؟' : 'What came in this week?'); await p.locator('textarea').press('Enter');
  const clear = () => p.evaluate(() => { const last = document.querySelector('[data-log] > .ak-msg:last-child')!.getBoundingClientRect(), form = document.querySelector('.ak-chat__composer')!.getBoundingClientRect(); return { top: Math.round(last.top), bottom: Math.round(last.bottom), form: Math.round(form.top) }; });
  const writing = { ...(await seen()), last: await clear(), busy: await p.locator('[aria-busy="true"]').count() };
  check('BL-007', `${lang}, ${width} × ${height}: while an answer is written the box, Stop and the new answer are in sight`, writing.busy === 1 && writing.box && writing.stop && writing.last.top >= 0 && writing.last.bottom <= writing.last.form + 1, writing);
  await p.locator('[aria-busy="true"]').waitFor({ state: 'detached', timeout: 5000 });
  const done = await clear();
  check('BL-007', `${lang}, ${width} × ${height}: the finished answer is not left under the message box`, done.bottom <= done.form + 1, done);
  // every link and button of the conversation that takes the focus is clear of the composer
  await p.evaluate(() => scrollTo(0, 0)); const covered: unknown[] = []; let stops = 0;
  await p.locator('.ak-pagehead__actions a').focus();
  for (let i = 0; i < 20; i++) { await p.keyboard.press('Tab');
    const got = await p.evaluate(() => { const a = document.activeElement!; if (!a.closest('[data-log]')) return null; const r = a.getBoundingClientRect(), f = document.querySelector('.ak-chat__composer')!.getBoundingClientRect(); return { name: a.textContent!.trim(), top: r.top, bottom: r.bottom, form: f.top }; });
    if (got) { stops++; if (got.top < -0.5 || got.bottom > got.form + 0.5) covered.push(got); } }
  check('BL-007', `${lang}, ${width} × ${height}: no link of the conversation that has the focus is hidden behind the composer`, stops >= 4 && !covered.length, { stops, covered: covered.slice(0, 3) });
  await p.addStyleTag({ content: 'html { font-size: 200% !important; }' }); await p.evaluate(() => scrollTo(0, 0)); await p.locator('textarea').focus();
  const big = await p.evaluate(() => { const r = document.querySelector('textarea')!.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, view: innerHeight, wide: document.documentElement.scrollWidth - innerWidth, form: document.querySelector('.ak-chat__composer')!.getBoundingClientRect().height }; });
  check('BL-007', `${lang}, ${width} × ${height}, 200% text: the focused message box is in sight, the composer leaves half the screen free, and nothing scrolls sideways`, big.top >= 0 && big.bottom <= big.view + 0.5 && big.form <= big.view / 2 && big.wide <= 0, big);
  // WebKit does not grow the frame around a message box that is stretched in it, and the text ran out of the frame at 200% text
  const inFrame = await p.evaluate(() => { const a = document.querySelector('textarea')!, r = a.getBoundingClientRect(), f = a.parentElement!.getBoundingClientRect(); return { self: getComputedStyle(a).alignSelf, inside: r.top >= f.top && r.bottom <= f.bottom + 0.5 }; });
  check('BL-007', `${lang}, ${width} × ${height}, 200% text: the message box is inside its frame and not stretched in it`, inFrame.inside && inFrame.self === 'flex-end', inFrame);
  await p.setViewportSize({ width: 320, height: 256 }); const low = await p.locator('.ak-chat__composer').evaluate((f: Element) => getComputedStyle(f).position);
  check('BL-007', `${lang}: on a screen too low to read beside it, the composer does not stick`, low === 'static', low);
  await p.close(); }

// The step flow: Back keeps what was typed, an empty field and an unticked box are refused at their place, and a sent request shows its number
for (const lang of ['en', 'ar'] as const) {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); await p.goto(`file://${join(DS, 'components', 'TemplateFlow', 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
  const card = p.locator(`.pv-panel[lang="${lang}"]`), send = card.locator('[data-step="3"] [type="submit"]'), summary = card.locator('.ak-errsum'), box = card.locator('input[type="checkbox"]');
  await send.click();
  const refused = { summary: await summary.isVisible(), invalid: await box.getAttribute('aria-invalid'), focus: await summary.evaluate((e: HTMLElement) => e === document.activeElement) };
  check('T3.3', `${lang}: sending without the tick is refused, and the summary takes the focus`, refused.summary && refused.invalid === 'true' && refused.focus, refused);
  await card.locator('[data-step="3"] [data-go="1"]').first().click();
  await card.locator('input[name="what"]').fill(''); await card.locator('[data-step="1"] [type="submit"]').click();
  const empty = { step: await card.locator('[data-step="1"]').isVisible(), error: await card.locator('[data-step="1"] .ak-field__error').isVisible() };
  check('T3.3', `${lang}: an empty request line keeps the first step and shows its error`, empty.step && empty.error, empty);
  await card.locator('input[name="what"]').fill('A second lamp'); await card.locator('[data-step="1"] [type="submit"]').click();
  await card.locator('[data-remove]').first().click();
  await card.locator('[data-step="2"] [type="submit"]').click();
  const review = { what: await card.locator('[data-out="what"]').textContent(), files: (await card.locator('[data-out="files"]').textContent()) ?? '', current: await card.locator('.ak-step[aria-current="step"]').count() };
  check('T3.3', `${lang}: the review shows the changed line and the one file that is left`, review.what === 'A second lamp' && review.files.includes('.pdf') && !review.files.includes('.jpg') && review.current === 1, review);
  await card.locator('[data-step="3"] [data-go="2"]').last().click(); await card.locator('[data-step="2"] [data-go="1"]').click();
  check('T3.3', `${lang}: Back keeps what was typed`, (await card.locator('input[name="what"]').inputValue()) === 'A second lamp', await card.locator('input[name="what"]').inputValue());
  await card.locator('[data-step="1"] [type="submit"]').click(); await card.locator('[data-step="2"] [type="submit"]').click(); await box.check(); await send.click();
  const sent = { done: await card.locator('[data-sent]').isVisible(), form: await card.locator('form').isVisible(), number: await card.locator('[data-sent]').innerText() };
  check('T3.3', `${lang}: a ticked request is sent and shows its number in place of the form`, sent.done && !sent.form && sent.number.includes('1046'), sent);
  await p.close(); }

// The step flow: the marker stands on the step that shows, the review shows every answer and a change takes the tick back, and a refused file is named
for (const lang of ['en', 'ar'] as const) {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); await p.goto(`file://${join(DS, 'components', 'TemplateFlow', 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
  const card = p.locator(`.pv-panel[lang="${lang}"]`), box = card.locator('input[type="checkbox"]'), more = card.locator('textarea[name="more"]');
  const marker = () => card.locator('.ak-step').evaluateAll((all: HTMLElement[]) => all.map((li) => li.getAttribute('aria-current') === 'step' ? 'now' : li.dataset.state).join(' '));
  const count = async () => (await card.locator('[data-count]').innerText()).replace(/[^0-9]/g, '');
  const next = (n: number) => card.locator(`[data-step="${n}"] [type="submit"]`).click();
  const seen: string[] = [];
  await card.locator('[data-step="3"] [data-go="1"]').first().click(); seen.push(`${await marker()}|${await count()}`);
  await more.fill(''); await next(1); seen.push(`${await marker()}|${await count()}`);
  await next(2); seen.push(`${await marker()}|${await count()}`);
  check('T3.3', `${lang}: the step marker stands on the step that shows`, seen.join(';') === 'now upcoming upcoming upcoming|14;complete now upcoming upcoming|24;complete complete now upcoming|34', seen);
  const none = await card.locator('[data-out="more"]').innerText().catch(() => '');
  check('T3.3', `${lang}: the review says when the optional details are empty`, none === (lang === 'ar' ? 'لم تُضف تفاصيل' : 'No details added'), none);
  await box.check(); await card.locator('[data-step="3"] [data-go="1"]').first().click(); await more.fill('By the second window'); await next(1); await next(2);
  const after = { more: await card.locator('[data-out="more"]').innerText().catch(() => ''), ticked: await box.isChecked() };
  check('T3.3', `${lang}: the review shows the typed details, and a change takes the tick back`, after.more === 'By the second window' && !after.ticked, after);
  await box.check(); await card.locator('[data-step="3"] input[type="radio"]').nth(1).check(); const channel = await box.isChecked();
  check('T3.3', `${lang}: another way of answering takes the tick back too`, !channel, channel);
  await card.locator('[data-step="3"] [data-go="2"]').last().click();
  const before = await card.locator('.ak-file').count();
  await card.locator('input[type="file"]').setInputFiles([
    { name: 'huge.exe', mimeType: 'application/x-msdownload', buffer: Buffer.alloc(10) },
    { name: 'large.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(11 * 1024 * 1024) },
    { name: 'fake.pdf', mimeType: 'text/html', buffer: Buffer.alloc(10) },
    { name: 'ok.png', mimeType: 'image/png', buffer: Buffer.alloc(10) },
  ]);
  const refused = await card.locator('[data-refused]').innerText().catch(() => ''), names = await card.locator('.ak-file [data-file]').allInnerTexts();
  check('T3.3', `${lang}: a file of another kind or over 10 MB is refused by name with the reason, and the file that fits stays`,
    names.length === before + 1 && names.includes('ok.png') && ['huge.exe', 'large.pdf', 'fake.pdf'].every((n) => refused.includes(n)) && !refused.includes('ok.png') && refused.includes('10'), { refused, names });
  await p.close(); }

// The detail page: a small page of the plan opens larger and Escape closes it
for (const lang of ['en', 'ar'] as const) {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); await p.goto(`file://${join(DS, 'components', 'TemplateDetail', 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
  const card = p.locator(`.pv-panel[lang="${lang}"]`), open = card.locator('.ak-gallery button').first(), large = card.locator('dialog.ak-dialog').first();
  await open.click(); const shown = await large.isVisible(); await p.keyboard.press('Escape');
  check('T3.3', `${lang}: a page of the plan opens larger and Escape closes it`, shown && !(await large.isVisible()), shown);
  await p.close(); }

// ── T3.2: the account pages. Each card page is used as a person would use it, in both languages
for (const lang of ['en', 'ar']) {
  const open = async (card: string) => {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); await p.goto(`file://${join(DS, 'components', card, 'preview.html')}`);
    await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
    return { p, at: p.locator(`.pv-panel[lang="${lang}"]`) };
  };
  const focused = (p: any): Promise<string> => p.evaluate(() => { const e = document.activeElement as HTMLInputElement; return e.name || e.textContent!.trim(); });
  // the message that a field points to, and whether a person sees it
  const tied = (input: any): Promise<boolean> => input.evaluate((e: HTMLElement) => e.getAttribute('aria-invalid') === 'true'
    && (e.getAttribute('aria-describedby') ?? '').split(' ').some((id) => { const m = document.getElementById(id); return !!m && m.classList.contains('ak-field__error') && m.checkVisibility(); }));

  { const { p, at } = await open('TemplateSignIn');
    const form = at.locator('[data-ak-signin]'), email = form.locator('input[name=email]'), password = form.locator('input[name=password]'), send = form.locator('button[type=submit]');
    await send.click();
    check('T3.2', `${lang}, sign-in: empty fields show messages tied to them and the first one has the focus`, (await tied(email)) && (await tied(password)) && (await focused(p)) === 'email', await focused(p));
    await email.fill('nobody@example.com'); await password.fill('short'); await send.click();
    const wrong = { alert: await at.locator('[data-ak-wrong]').isVisible(), email: await email.inputValue(), password: await password.inputValue() };
    check('T3.2', `${lang}, sign-in: a failed sign-in shows one message, keeps the email and empties the password`, wrong.alert && wrong.email === 'nobody@example.com' && wrong.password === '', wrong);
    await password.fill('long enough words'); await send.click();
    const code = at.locator('input[autocomplete=one-time-code]'); await code.fill('000000'); await at.locator('[data-ak-code] button[type=submit]').click();
    check('T3.2', `${lang}, sign-in: a wrong code is an error on the code field`, await tied(code));
    await at.locator('[data-ak-step="code"] [data-ak-go="password"]').click();
    await at.locator('[data-ak-step="password"] [data-ak-go="reset"]').click();
    await at.locator('[data-ak-reset] input').fill('nobody@example.com'); await at.locator('[data-ak-reset] button[type=submit]').click();
    check('T3.2', `${lang}, sign-in: asking for a new password ends on the neutral answer, with its heading focused`, await at.locator('[data-ak-step="sent"] h2').evaluate((h: Element) => h === document.activeElement));
    await p.close(); }

  { const { p, at } = await open('TemplateOnboarding');
    const name = at.locator('input[name=fullname]'); await at.locator('[data-ak-step="1"] button[type=submit]').click();
    check('T3.2', `${lang}, onboarding: saving an empty name is an error on the field`, await tied(name));
    for (const step of ['1', '2', '3']) await at.locator(`[data-ak-step="${step}"] [data-ak-skip]`).click();
    const end = { shown: await at.locator('[data-ak-step="4"]').isVisible(), set: await at.locator('[data-ak-out][data-ak-set]').count() };
    check('T3.2', `${lang}, onboarding: every step can be left out and the end is reached with nothing set`, end.shown && end.set === 0, end);
    const moment = () => at.locator('[data-ak-signature="onboarding-complete"]').evaluate((e: Element) => getComputedStyle(e).animationName);
    const still = await moment(); await p.emulateMedia({ reducedMotion: 'no-preference' }); const moves = await moment();
    check('T3.2', `${lang}, onboarding: the end is the signature moment, and it stands still under reduced motion`, moves === 'ak-rise' && still === 'none', { moves, still });
    await p.close(); }

  { const { p, at } = await open('Progress'); await p.emulateMedia({ forcedColors: 'active' });
    // the pixels in the middle row of the bar: the done part and the rest must differ, and the track must have a line
    const bar = at.locator('progress[value]').first(), box = (await bar.boundingBox())!, png = (await bar.screenshot()).toString('base64');
    const seen = await p.evaluate(async (d: string) => { const i = new Image(); i.src = `data:image/png;base64,${d}`; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d')!; x.drawImage(i, 0, 0);
      const row = x.getImageData(0, Math.floor(i.height / 2), i.width, 1).data; const light = [...Array(i.width).keys()].map((n) => (row[n * 4] + row[n * 4 + 1] + row[n * 4 + 2]) / 3); return { min: Math.min(...light), max: Math.max(...light) }; }, png);
    const line = await bar.evaluate((e: Element) => parseFloat(getComputedStyle(e).borderTopWidth));
    check('T3.2', `${lang}, progress bar in forced colours: the done part differs from the rest and the track has a line`, box.width > 0 && seen.max - seen.min > 150 && line > 0, { ...seen, line }); await p.close(); }

  { const { p, at } = await open('TemplateSettings');
    const form = at.locator('form[data-ak-save]').first(), email = form.locator('input[name=email]'), line = form.locator('[data-ak-state-line]'), alert = form.locator('[data-ak-failed]');
    await email.fill('fail@example.com'); const dirty = (await line.innerText()).trim();
    await form.locator('button[type=submit]').click(); await alert.waitFor({ state: 'visible', timeout: 3000 }).catch(() => {});
    check('T3.2', `${lang}, settings: a change is marked as not saved, and a failed save says so and keeps the value`, !!dirty && (await alert.isVisible()) && (await email.inputValue()) === 'fail@example.com', { dirty });
    await email.fill('layla.h@example.com'); await form.locator('button[type=submit]').click(); await p.waitForTimeout(700);
    const saved = { tone: await line.getAttribute('data-tone'), alert: await alert.isVisible() };
    check('T3.2', `${lang}, settings: a saved group says so and the failure is gone`, saved.tone === 'success' && !saved.alert, saved);
    const ask = at.locator('.ak-acc__leave [data-ak-ask]').last(), box = at.locator('dialog[role=alertdialog]').last(); await ask.click();
    const safe = await box.locator('[data-ak-close="no"]').evaluate((b: Element) => b === document.activeElement);
    await p.keyboard.press('Escape'); const kept = !(await box.isVisible()) && (await at.locator('[data-ak-left]').innerText()).trim() === '';
    check('T3.2', `${lang}, settings: deleting the account asks first, the safe button has the focus, and Escape changes nothing`, safe && kept, { safe, kept }); await p.close(); }

  { const { p, at } = await open('TemplateProfile');
    const before = await at.locator('h1').innerText(), name = at.locator('input[name=fullname]');
    await at.locator('[data-ak-edit]').click(); await name.fill('   '); await at.locator('[data-ak-form] button[type=submit]').click();
    const wrong = await tied(name); await at.locator('[data-ak-cancel]').click(); await at.locator('[data-ak-edit]').click();
    const back = await name.inputValue();
    check('T3.2', `${lang}, profile: an empty name is refused, and Cancel puts the old values back`, wrong && back === before && (await at.locator('h1').innerText()) === before, { wrong, back }); await p.close(); }

  { const { p, at } = await open('TemplateNotifications');
    const unread = at.locator('.ak-notice[data-unread]'), before = await unread.count(); await at.locator('[data-ak-notices-read]').click();
    check('T3.2', `${lang}, notifications: mark all as read leaves no unread row`, before > 0 && (await unread.count()) === 0, { before }); await p.close(); }
}

// ── T3.1: the public pages. The price follows the two questions, the search has its three states, the contact form keeps what was typed, the blog filters by topic
for (const lang of ['en', 'ar']) {
  const open = async (card: string) => { const p = await browser.newPage({ viewport: { width: 390, height: 844 } }); await p.goto(`file://${join(DS, 'components', card, 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
    return { p, root: p.locator(`.pv-panel[lang="${lang}"]`) }; };
  { const { p, root } = await open('TemplatePricing'); const shown = () => root.locator('.ak-pub-answer').evaluateAll((all: HTMLElement[]) => all.filter((a) => a.offsetParent !== null).map((a) => a.dataset.answer));
    const first = await shown(); await root.locator('input[value="l"]').check({ force: true }); await root.locator('input[value="year"]').check({ force: true }); const then = await shown();
    check('T3.1', `${lang}: one plan is shown, and it follows the number of requests and the way of paying`, first.join() === 'm-month' && then.join() === 'l-year', { first, then }); await p.close(); }
  { const { p, root } = await open('TemplateSearch'); const box = root.locator('input[type="search"]'), state = () => root.locator('[data-pub-search]').getAttribute('data-state');
    await box.fill('zzzz'); const typing = await state(); await box.press('Enter'); const none = await state(), way = await root.locator('.ak-pub-search__none [data-clear]').isVisible();
    await box.fill(lang === 'ar' ? 'مخطط' : 'plan'); await box.press('Enter'); const results = await state(), marks = await root.locator('.ak-pub-result:not([hidden]) mark').count();
    await root.locator('input[value="project"]').check({ force: true }); const projects = await root.locator('.ak-pub-result:not([hidden])').count(), said = await root.locator('[data-count]').textContent();
    check('T3.1', `${lang}: search shows typing, no result with a way out, then marked results that the kind filter narrows`, typing === 'typing' && none === 'none' && way && results === 'results' && marks > 0 && projects === 1 && said === (lang === 'ar' ? 'نتيجة واحدة' : '1 result'), { typing, none, way, results, marks, projects, said }); await p.close(); }
  { const { p, root } = await open('TemplateContact'); const send = root.locator('.ak-pub-contact__form form button'), name = root.locator('input[name="name"]');
    await name.fill('Layla'); await send.click(); const summary = root.locator('[data-summary]'), focused = await summary.evaluate((e: Element) => e === document.activeElement);
    const links = await summary.locator('a:visible').count(), kept = await name.inputValue(), invalid = await root.locator('[aria-invalid="true"]').count();
    check('T3.1', `${lang}: a form with two gaps says which, takes the focus to the summary and keeps what was typed`, focused && links === 2 && invalid === 2 && kept === 'Layla', { focused, links, invalid, kept });
    await root.locator('input[name="email"]').fill('layla@example.com'); await root.locator('textarea').fill('Hello'); await send.click();
    const sent = await root.locator('[data-sent]').isVisible(), gone = await send.isHidden(), address = await root.locator('[data-address]').textContent();
    check('T3.1', `${lang}: a complete form shows the sent state with the address`, sent && gone && address === 'layla@example.com', { sent, gone, address }); await p.close(); }
  { const { p, root } = await open('TemplateBlog'); const rows = root.locator('.ak-pub-posts__list > li:visible');
    const all = await rows.count(); await root.locator('input[value="docs"]').check({ force: true }); const docs = await rows.count();
    check('T3.1', `${lang}: the topic filter leaves only the stories of that topic`, all === 4 && docs === 1, { all, docs }); await p.close(); }
}

// ── W3 review, account, public and work pages: what a person does, and what must then be true
for (const lang of ['en', 'ar']) {
  const run = async (id: string, what: string, card: string, width: number, body: (at: any, p: any) => Promise<[boolean, unknown]>) => {
    const p = await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: 'reduce' }); p.setDefaultTimeout(4000);
    try { await p.goto(`file://${join(DS, 'components', card, 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
      const [ok, got] = await body(p.locator(`.pv-panel[lang="${lang}"]`), p); check(id, `${lang}: ${what}`, ok, got);
    } catch (e) { check(id, `${lang}: ${what}`, false, String(e).split('\n')[0]); }
    await p.close(); };
  const digits = (t: string) => (t.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[,٬]/g, '').match(/\d+/g) ?? []).map(Number);

  await run('R7', 'a suggestion can still be chosen a second after typing, with the arrows and Enter', 'TemplateSearch', 390, async (at, p) => {
    const box = at.locator('input[type="search"]'), list = at.locator('[role="listbox"]'), second = list.locator('[role="option"]').nth(1);
    await box.fill('pl'); await p.waitForTimeout(1000); const still = await list.isVisible(), expanded = await box.getAttribute('aria-expanded');
    await box.press('ArrowDown'); await box.press('ArrowDown'); const active = await box.getAttribute('aria-activedescendant');
    const wanted = (await second.innerText()).trim(), selected = await second.getAttribute('aria-selected');
    await box.press('Enter'); const value = await box.inputValue(), closed = await list.isHidden();
    return [still && expanded === 'true' && !!active && selected === 'true' && value === wanted && closed, { still, expanded, active, selected, value, wanted, closed }]; });
  await run('R7', 'Escape, leaving the field and submit close the suggestions, a click chooses one, and an empty box counts nothing', 'TemplateSearch', 390, async (at, p) => {
    const box = at.locator('input[type="search"]'), list = at.locator('[role="listbox"]'), count = at.locator('[data-count]');
    await box.fill('pl'); await box.press('Escape'); const esc = await list.isHidden(), kept = await box.inputValue();
    await box.press('ArrowDown'); const again = await list.isVisible(); await at.locator('h1').click(); const left = await list.isHidden();
    await at.locator('[data-clear]').first().click(); await p.waitForTimeout(800);
    const empty = { count: (await count.innerText()).trim(), list: await list.isVisible(), results: await at.locator('.ak-pub-results').isVisible() };
    await list.locator('[role="option"]').first().click(); const picked = await box.inputValue(), gone = await list.isHidden();
    await box.fill('pl'); await box.press('Enter'); const sent = await list.isHidden();
    return [esc && kept === 'pl' && again && left && empty.count === '' && empty.list && !empty.results && !!picked && gone && sent, { esc, kept, again, left, empty, picked, gone, sent }]; });
  await run('R8', 'marking the matched words leaves the whole text of every result', 'TemplateSearch', 390, async (at) => {
    const texts = () => at.locator('.ak-pub-result [data-mark]').allTextContents();
    const before = await texts(); await at.locator('input[type="search"]').fill(lang === 'ar' ? 'مخطط' : 'plan'); await at.locator('input[type="search"]').press('Enter');
    const after = await texts(), marks = await at.locator('.ak-pub-result mark').count();
    return [marks > 0 && after.join('|') === before.join('|'), { marks, after }]; });

  await run('R8', 'a year costs ten months, and the saving is two months', 'TemplatePricing', 390, async (at) => {
    const price = async (plan: string) => digits((await at.locator(`[data-answer="${plan}"] .ak-price__amount.heading-md`).textContent())!)[0];
    const got: number[][] = [];
    for (const size of ['s', 'm', 'l']) got.push([await price(`${size}-month`), await price(`${size}-year`), digits((await at.locator(`[data-answer="${size}-year"] .ak-price__save`).textContent())!).pop()!]);
    return [got.every(([month, year, save]) => month > 0 && year === 10 * month && save === 2 * month), got]; });
  await run('R17', 'the choice for more requests says from how many to how many', 'TemplatePricing', 390, async (at) => {
    const label = await at.locator('label:has(input[value="l"])').innerText(), found = digits(label);
    return [found.includes(151) && found.includes(500), label]; });
  await run('R16', 'at 320 px with text at 200% no text of the page passes the edge', 'TemplatePricing', 320, async (at, p) => {
    await p.addStyleTag({ content: 'html { font-size: 200% }' });
    const bad = await at.locator('.ak-pub-finder').evaluate((root: Element) => { const out: string[] = [], walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), edge = root.getBoundingClientRect();
      while (walk.nextNode()) { const node = walk.currentNode, el = node.parentElement!; if (!node.textContent!.trim() || !el.checkVisibility() || el.closest('.ak-sr-only')) continue;
        const range = document.createRange(); range.selectNodeContents(node);
        if ([...range.getClientRects()].some((r) => r.right > edge.right + 0.5 || r.left < edge.left - 0.5)) out.push(node.textContent!.trim().slice(0, 30)); }
      return out; });
    return [bad.length === 0, bad]; });

  await run('R8', 'the count says how many rows are shown of all twelve', 'TemplateAdminList', 1280, async (at) => {
    const said = async () => digits(await at.locator('[data-count]').innerText()).join(), all = await said();
    await at.locator('.ak-segmented label').nth(2).click(); const free = await said();
    return [all === '6,12' && free === '2,12', { all, free }]; });
  await run('R11', 'after Take the unassigned filter is empty, and no button does nothing', 'TemplateAdminList', 1280, async (at) => {
    await at.locator('.ak-segmented label').nth(2).click(); const rows = at.locator('tbody tr:visible');
    await at.locator('[data-all]').check(); const buttons = await at.locator('[data-bulk] button').count();
    await at.locator('[data-take]').click(); const after = { rows: await rows.count(), count: digits(await at.locator('[data-count]').innerText())[0], done: (await at.locator('[data-done]').innerText()).trim(), buttons };
    return [after.rows === 0 && after.count === 0 && digits(after.done)[0] === 2 && buttons === 2, after]; });
  await run('R13', 'the dashboard counts the same requests as the list', 'TemplateDashboard', 1280, async (at, p) => {
    const dash = digits((await at.locator('.ak-wrk-facts dd').first().textContent())!)[0];
    await p.goto(`file://${join(DS, 'components', 'TemplateAdminList', 'preview.html')}`);
    const list = digits((await p.locator(`.pv-panel[lang="${lang}"] [data-count]`).textContent())!)[1];
    return [dash === list, { dash, list }]; });
  await run('R8', 'a sent question is confirmed in words', 'TemplateAdminDetail', 390, async (at) => {
    const note = at.locator('[data-sent]'), want = await note.getAttribute('data-text');
    await at.locator('textarea').fill('How wide is the exit?'); await at.locator('[type="submit"]').click(); const said = (await note.textContent())!;
    return [!!want && said === want, { said, want }]; });

  await run('R12', 'onboarding refuses a name of spaces and shows a cleared role as not set', 'TemplateOnboarding', 390, async (at) => {
    const first = at.locator('[data-ak-step="1"]'), name = first.locator('[name=fullname]'), role = first.locator('[name=role]'), out = at.locator('[data-ak-out="role"]');
    const unset = (await out.textContent())!;
    await name.fill('   '); await first.locator('[type=submit]').click(); const spaces = (await name.getAttribute('aria-invalid')) === 'true' && (await first.isVisible());
    await name.fill('Layla'); await role.fill('Manager'); await first.locator('[type=submit]').click(); await at.locator('[data-ak-step="2"] [data-ak-back]').click();
    await role.fill(''); await first.locator('[type=submit]').click(); const cleared = (await out.textContent())!, set = await out.getAttribute('data-ak-set');
    return [spaces && cleared === unset && set === null, { spaces, cleared, unset, set }]; });

  await run('T5.4', 'the avatar of the onboarding is a neutral figure until a name is saved, then shows its initials', 'TemplateOnboarding', 390, async (at) => {
    const first = at.locator('[data-ak-step="1"]'), avatar = at.locator('[data-ak-account] .ak-avatar'), look = async () => ({ text: (await avatar.innerText()).trim(), figure: await avatar.locator('svg').count(), named: (await at.locator('[data-ak-account]').getAttribute('aria-label'))! });
    const before = await look(); await first.locator('[name=fullname]').fill(lang === 'ar' ? 'ليلى حسن' : 'Layla Hassan'); await first.locator('[type=submit]').click(); const after = await look();
    return [before.text === '' && before.figure === 1 && after.text === (lang === 'ar' ? 'ل' : 'LH') && after.figure === 0 && !before.named.includes(':') && after.named === (lang === 'ar' ? 'حسابي: ليلى حسن' : 'My account: Layla Hassan'), { before, after }]; });

  await run('R14', 'a phone of plus signs is refused at its field', 'TemplateSettings', 390, async (at) => {
    const form = at.locator('form[data-ak-save]').first(), phone = form.locator('[name=phone]');
    await phone.fill('++++++++'); await form.locator('[type=submit]').click(); const invalid = await phone.getAttribute('aria-invalid'), said = (await form.locator('[data-ak-state-line]').innerText()).trim();
    return [invalid === 'true' && said === (lang === 'ar' ? 'تغييرات غير محفوظة' : 'Not saved yet'), { invalid, said }]; });
  await run('R8', 'what was saved counts as saved: typing it again leaves nothing to save', 'TemplateSettings', 390, async (at, p) => {
    const form = at.locator('form[data-ak-save]').first(), email = form.locator('[name=email]'), line = form.locator('[data-ak-state-line]');
    await email.fill('layla.h@example.com'); await form.locator('[type=submit]').click(); await p.waitForTimeout(700);
    await email.fill('layla@example.com'); const old = (await line.innerText()).trim(); await email.fill('layla.h@example.com'); const same = (await line.innerText()).trim();
    return [!!old && same === '', { old, same }]; });
  await run('R9', 'the settings name the sample zone as UTC+02:00', 'TemplateSettings', 390, async (at) => {
    const zone = await at.locator('[name=zone]').evaluate((s: HTMLSelectElement) => s.options[s.selectedIndex].text), all = (await at.locator('[name=zone]').textContent())!;
    return [zone.includes('UTC+02:00') && !/GMT|غرينتش/.test(all), { zone, all }]; });
  for (const card of ['TemplateProfile', 'TemplateNotifications', 'NotificationCentre']) await run('R9', `${card} gives the records policy the number 1045`, card, 390, async (at) => {
    const text = (await at.textContent())!;
    return [!text.includes('1057') && text.includes('1045') && !/GMT|غرينتش/.test(text), text.match(/1057|GMT\S*/g)]; });

  await run('R15', 'a new code takes the old error away', 'TemplateSignIn', 390, async (at) => {
    await at.locator('[data-ak-signin] [name=email]').fill('layla@example.com'); await at.locator('[name=password]').fill('long enough words'); await at.locator('[data-ak-signin] [type=submit]').click();
    const code = at.locator('input[autocomplete=one-time-code]'); await code.fill('000000'); await at.locator('[data-ak-code] [type=submit]').click(); const before = await code.getAttribute('aria-invalid');
    await at.locator('[data-ak-resend]').click(); const after = { invalid: await code.getAttribute('aria-invalid'), error: await at.locator('[data-ak-step="code"] .ak-field__error').isVisible(), said: (await at.locator('[data-ak-resent]').textContent())!.length > 0 };
    return [before === 'true' && after.invalid === null && !after.error && after.said, { before, after }]; });
}

// ── T3.4: the checkout and system pages. One payment per press, typed data kept, errors tied to their fields, a day without a free time
{ const openCard = async (card: string, lang: string) => { const p = await browser.newPage({ viewport: { width: 1280, height: 900 } }); await p.goto(`file://${join(DS, 'components', card, 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') }); return { p, panel: p.locator(`.pv-panel[lang="${lang}"]`) }; };
  for (const lang of ['en', 'ar']) {
    { const { p, panel } = await openCard('TemplateCheckout', lang);
      const pay = panel.locator('button[type="submit"]'), email = panel.locator('input[name="email"]'), result = (r: string) => panel.locator(`[data-txn-result="${r}"]`);
      await email.fill('layla@'); await pay.click();
      const bad = await email.evaluate((i: HTMLInputElement) => ({ invalid: i.getAttribute('aria-invalid'), said: document.getElementById(i.getAttribute('aria-describedby') ?? '')?.hidden, focused: i === document.activeElement, kept: i.value }));
      check('T3.4', `${lang}: checkout names an unfinished address under its field and keeps it`, bad.invalid === 'true' && bad.said === false && bad.focused && bad.kept === 'layla@', bad);
      await email.fill('layla@example.org'); await panel.locator('select[name="outcome"]').selectOption('declined'); await pay.click(); await result('declined').waitFor();
      check('T3.4', `${lang}: after a declined card the typed data stays and the person can pay again`, (await email.inputValue()) === 'layla@example.org' && (await pay.getAttribute('aria-disabled')) === null);
      await panel.locator('select[name="outcome"]').selectOption('unknown');
      await panel.locator('form').evaluate((f: HTMLFormElement) => { (window as any).runs = 0; const real = window.setTimeout; (window as any).setTimeout = (fn: () => void, ms: number) => { (window as any).runs++; return real(fn, ms); }; f.requestSubmit(); f.requestSubmit(); });
      await result('unknown').waitFor();
      const after = await p.evaluate(() => (window as any).runs);
      check('T3.4', `${lang}: two presses start one payment, and an unknown result keeps the button shut`, after === 1 && (await pay.getAttribute('aria-disabled')) === 'true', after); await p.close(); }
    { const { p, panel } = await openCard('TemplateReview', lang);
      const go = panel.locator('button[type="submit"]'), box = panel.locator('input[type="checkbox"]'), error = panel.locator('.ak-field__error');
      await go.click(); const named = (await error.isVisible()) && (await box.getAttribute('aria-invalid')) === 'true';
      await box.check(); await go.click();
      check('T3.4', `${lang}: the check page asks for the confirmation before payment`, named && (await error.isHidden()) && (await panel.locator('[data-txn-ok]').isVisible()), named); await p.close(); }
    { const { p, panel } = await openCard('TemplateChooseTime', lang);
      const confirm = panel.locator('button[type="submit"]'), day = (v: string) => panel.locator(`input[name="day"][value="${v}"]`);
      await confirm.click(); const asked = await panel.locator('.ak-field__error').isVisible();
      await day('b').check(); const none = (await panel.locator('[data-txn-empty]').isVisible()) && (await panel.locator('[data-txn-windows="a"]').isHidden());
      await panel.locator('[data-txn-next]').click(); const moved = (await day('c').isChecked()) && (await panel.locator('[data-txn-windows="c"]').isVisible());
      await panel.locator('[data-txn-windows="c"] input').first().check(); const words = await panel.locator('[data-txn-chosen]').innerText();
      await confirm.click();
      check('T3.4', `${lang}: a call needs a time, a day without one leads to the next day, and the choice is said with its zone`, asked && none && moved && words.includes('UTC+02:00') && (await panel.locator('[data-txn-ok]').isVisible()), { asked, none, moved, words }); await p.close(); }
    { const { p, panel } = await openCard('TemplateSessionExpired', lang);
      const password = panel.locator('input[name="password"]'), go = panel.locator('button[type="submit"]');
      await go.click(); const tied = await password.evaluate((i: HTMLInputElement) => i.getAttribute('aria-invalid') === 'true' && document.getElementById(i.getAttribute('aria-describedby') ?? '')?.hidden === false && i === document.activeElement);
      await password.fill('example-Pass-01'); await go.click();
      check('T3.4', `${lang}: signing in again names the empty password and keeps the address`, tied && (await panel.locator('[data-txn-ok]').isVisible()) && (await panel.locator('input[name="email"]').inputValue()) === 'layla@example.com', tied); await p.close(); } } }

// ── W3: what the pages of wave 3 share. The main action is on the first phone screen, the end of a payment is a signature moment, controls stand on one line
for (const lang of ['en', 'ar']) {
  const open = async (card: string, width: number, height: number) => { const p = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' }); await p.goto(`file://${join(DS, 'components', card, 'preview.html')}`);
    await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') }); return { p, at: p.locator(`.pv-panel[lang="${lang}"]`) }; };
  for (const card of ['TemplateCheckout', 'TemplateReview']) { const { p, at } = await open(card, 390, 844);
    await at.locator('.ak-shell').evaluate((e: Element) => e.scrollIntoView({ block: 'start', behavior: 'instant' }));
    const first = await at.locator('.ak-actionbar button').evaluate((e: Element) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); });
    check('W3', `${lang}, ${card}: the main action is on the first phone screen`, first); await p.close(); }
  { const { p, at } = await open('TemplateConfirmation', 1280, 900); const moment = () => at.locator('[data-ak-signature="checkout-success"]').evaluate((e: Element) => getComputedStyle(e).animationName);
    const still = await moment(); await p.emulateMedia({ reducedMotion: 'no-preference' }); const moves = await moment();
    check('W3', `${lang}, confirmation: the paid order is the signature moment, and it stands still under reduced motion`, moves === 'ak-rise' && still === 'none', { moves, still }); await p.close(); }
  { const { p, at } = await open('TemplateNotFound', 1280, 900); const low = (s: string) => at.locator(s).evaluate((e: Element) => e.getBoundingClientRect().bottom);
    const lows = [await low('.ak-txn-lost .ak-control'), await low('.ak-txn-lost form button')];
    check('W3', `${lang}, not found: the search button stands on the line of its field`, Math.abs(lows[0] - lows[1]) <= 1, lows); await p.close(); }
  { const { p, at } = await open('TemplateReview', 390, 844); const mark = await at.locator('.ak-drawer .ak-navitem[aria-current]').evaluateAll((all: Element[]) => all.map((e) => getComputedStyle(e, '::before').content));
    check('W3', `${lang}, review: the menu marks the section that the page belongs to`, mark.length === 1 && mark[0] !== 'none', mark); await p.close(); }
}

// ── T3.7: product and cart. The price follows the options, a removed line can come back, the empty cart says so, the full amount stands before the checkout
for (const lang of ['en', 'ar']) {
  const open = async (card: string, width = 1280, height = 900) => { const p = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' }); await p.goto(`file://${join(DS, 'components', card, 'preview.html')}`);
    await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') }); return { p, at: p.locator(`.pv-panel[lang="${lang}"]`) }; };
  const digits = async (l: any) => (await l.innerText()).replace(/[^0-9.]/g, '');
  for (const card of ['TemplateProduct', 'TemplateCart']) { const { p, at } = await open(card, 390, 844);
    await at.locator('.ak-shell').evaluate((e: Element) => e.scrollIntoView({ block: 'start', behavior: 'instant' }));
    const first = await at.locator('.ak-actionbar .ak-btn').evaluate((e: Element) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); });
    check('T3.7', `${lang}, ${card}: the main action is on the first phone screen`, first); await p.close(); }
  { const { p, at } = await open('TemplateProduct');
    const total = at.locator('.ak-actionbar [data-com-total]'), before = await digits(total);
    await at.locator('input[value="double"]').check(); await at.locator('input[name="export"]').check();
    const after = await digits(total), line = await at.locator('[data-com-export]').isVisible(), parts = [await digits(at.locator('[data-com-base]')), await digits(at.locator('[data-com-tax]'))].join();
    await at.locator('.ak-actionbar button').click();
    check('T3.7', `${lang}: the product total follows the options with tax, and adding is confirmed`, before === '517.50' && after === '1035' && parts === '750,135' && line && (await at.locator('[data-com-added]').isVisible()), { before, after, line, parts }); await p.close(); }
  { const { p, at } = await open('TemplateCart');
    const total = at.locator('.ak-actionbar [data-com-total]'), lines = at.locator('[data-com-line]');
    const start = await digits(total);
    await lines.nth(2).locator('[data-com-step="1"]').click(); const more = await digits(total), amount = await digits(lines.nth(2).locator('[data-com-amount]'));
    await lines.nth(2).locator('[role="spinbutton"]').press('ArrowDown'); const back = await digits(total);
    check('T3.7', `${lang}: the number of a line changes its amount and the total`, start === '949.50' && amount === '300' && more === '1104.75' && back === start, { start, amount, more, back });
    await lines.nth(0).locator('[data-com-remove]').click();
    const gone = await digits(total), undoFocused = await lines.nth(0).locator('[data-com-undo]').evaluate((e: Element) => e === document.activeElement), said = await at.locator('[data-com-said]').innerText();
    await lines.nth(0).locator('[data-com-undo]').click();
    check('T3.7', `${lang}: a removed line leaves the total, offers undo where it stood, and comes back`, gone === '483.75' && undoFocused && said.includes(lang === 'ar' ? 'مراجعة التقرير السنوي' : 'Annual report review') && (await digits(total)) === start, { gone, undoFocused, said });
    for (let i = 0; i < 3; i++) await lines.nth(i).locator('[data-com-remove]').click();
    check('T3.7', `${lang}: with nothing left to pay the cart says so and offers no checkout`, (await at.locator('[data-com-empty]').isVisible()) && (await at.locator('.ak-actionbar').isHidden()) && (await at.locator('[data-com-summary]').isHidden()) && (await at.locator('[data-com-undone]:visible').count()) === 3); 
    const heading = await at.locator('[data-com-empty] h2').innerText(), listed = await at.locator('[data-com-gone] h2').isVisible();
    check('T3.7', `${lang}: the empty state speaks of paying, not of an empty cart, while a line is still listed`, listed && heading === (lang === 'ar' ? 'لا يوجد ما تدفعه الآن' : 'Nothing left to pay for'), { listed, heading }); await p.close(); }
  { // the fee that the checkout lists is named in the cart, with its amount
    const out = await open('TemplateCheckout'), fee = await out.at.locator('.ak-breakdown__line', { hasText: lang === 'ar' ? 'رسوم المعالجة' : 'Processing fee' }).locator('bdi').textContent(); await out.p.close();
    const { p, at } = await open('TemplateCart'), note = (await at.locator('[data-com-summary] > .ak-field__hint').textContent())!;
    check('T3.7', `${lang}: the cart names the fee that the checkout adds, and does not deny it`, !!fee && note.includes(fee) && (lang === 'ar' ? note.includes('رسوم معالجة') && !note.includes('لا رسوم') : note.includes('processing fee') && !note.includes('Nothing else')), { fee, note }); await p.close(); }
  { // every amount that the script writes reads as the build wrote it, sign and spaces included
    const { p, at } = await open('TemplateCart'), total = at.locator('.ak-actionbar [data-com-total] bdi'), line = at.locator('[data-com-line]').nth(2);
    const built = (await total.textContent())!;
    await line.locator('[data-com-step="1"]').click(); const up = await total.textContent();
    await line.locator('[data-com-step="-1"]').click(); const down = await total.textContent();
    check('T3.7', `${lang}: a total of the cart written by the script has the currency sign of the build`, up === built.replace('949.50', '1,104.75') && down === built && up !== built, { built, up, down }); await p.close(); }
  { const { p, at } = await open('TemplateProduct'), total = at.locator('.ak-actionbar [data-com-total] bdi'), built = (await total.textContent())!;
    await at.locator('input[value="double"]').check(); const up = await total.textContent();
    await at.locator('input[value="single"]').check(); const down = await total.textContent();
    check('T3.7', `${lang}: a price of the product written by the script has the currency sign of the build`, up === built.replace('517.50', '862.50') && down === built, { built, up, down }); await p.close(); }
  { // a typed quantity counts at once when it is valid, and is never changed into another one without a word
    const { p, at } = await open('TemplateCart'), total = at.locator('.ak-actionbar [data-com-total]'), line = at.locator('[data-com-line]').nth(2);
    const field = line.locator('[role="spinbutton"]'), error = line.locator('.ak-field__error');
    const state = async () => ({ value: await field.inputValue(), now: await field.getAttribute('aria-valuenow'), bad: (await field.getAttribute('aria-invalid')) === 'true', error: await error.isVisible(), total: await digits(total) });
    await field.fill('5'); const typing = await state();
    check('T3.7', `${lang}: a valid quantity changes the total while the field still has the focus`, typing.total === '1570.50' && typing.now === '5' && !typing.bad, typing);
    await field.fill('\u0663'); await field.press('Tab'); const arabic = await state();
    check('T3.7', `${lang}: an Arabic digit three is three`, arabic.value === '3' && arabic.now === '3' && arabic.total === '1260' && !arabic.bad && !arabic.error, arabic);
    const wrong: unknown[] = [], control = line.locator('.ak-numstep'), wide = async () => (await control.boundingBox())!.width, usual = await wide();
    for (const text of ['25', '', 'abc', '0', '-3', '1e1', '2.5']) {
      await field.fill('3'); await field.press('Tab'); await field.fill(text); await field.press('Tab');
      const got = await state(), message = got.error ? await error.innerText() : '', described = ((await field.getAttribute('aria-describedby')) ?? '').split(' ').length;
      // "25" is typed in one step here, so the last valid number stays 3
      if (!(got.value === text && got.bad && message.includes('1') && message.includes('10') && described === 2 && got.now === '3' && got.total === '1260')) wrong.push({ text, ...got, message, described });
    }
    check('T3.7', `${lang}: a quantity that is empty, no whole number or outside 1 to 10 stays, is marked with the range and is not counted`, !wrong.length, wrong.slice(0, 3));
    const marked = await wide();
    check('T3.7', `${lang}: the message under a quantity does not stretch its control`, Math.abs(marked - usual) <= 1, { usual, marked });
    await line.locator('[data-com-step="1"]').click(); const after = await state();
    check('T3.7', `${lang}: a step from a marked field starts at the last valid number and takes the mark away`, after.value === '4' && !after.bad && !after.error, after);
    const keys: string[] = [];
    for (const key of ['End', 'Home', 'PageUp', 'PageDown']) { await field.press(key); keys.push(await field.inputValue()); }
    check('T3.7', `${lang}: End, Home, Page Up and Page Down of the quantity field go to the limits`, keys.join() === '10,1,10,1', keys); await p.close(); }
  { // BL-001: the range error is spoken when it appears, once, and not when the page loads
    const { p, at } = await open('TemplateCart'), line = at.locator('[data-com-line]').nth(2), field = line.locator('[role="spinbutton"]'), alerts = at.locator('.ak-com-lines').getByRole('alert');
    const loaded = await alerts.count(), said = await at.locator('[data-com-said]').textContent();
    await field.fill('25'); await field.press('Tab');
    const got = { loaded, after: await alerts.count(), text: (await alerts.allInnerTexts()).join(), said: await at.locator('[data-com-said]').textContent() };
    check('BL-001', `${lang}: a quantity out of range puts its message in one live region, which the loaded page has none of`, loaded === 0 && got.after === 1 && got.text.includes('10') && got.said === said, got); await p.close(); }
  { // what is spoken after removing and after undo
    const { p, at } = await open('TemplateCart'), line = at.locator('[data-com-line]').nth(0), said = at.locator('[data-com-said]');
    await line.locator('[data-com-remove]').click(); const removed = await said.textContent();
    await line.locator('[data-com-undo]').click(); const restored = await said.textContent();
    check('T3.7', `${lang}: removal and undo are each spoken with the new total`, removed!.includes(lang === 'ar' ? 'حُذف' : 'Removed') && removed!.includes('483.75') && restored!.includes(lang === 'ar' ? 'عاد إلى السلة' : 'Restored') && restored!.includes('949.50'), { removed, restored }); await p.close(); }
  { // the confirmation must not end up under the bar that sticks to the bottom of a phone
    const { p, at } = await open('TemplateProduct', 390, 844);
    await at.locator('.ak-actionbar button').click();
    const got = await at.locator('[data-com-added]').evaluate((m: Element) => {
      const a = m.getBoundingClientRect(), link = m.querySelector('a')!, l = link.getBoundingClientRect(), b = m.closest('.ak-shell')!.querySelector('.ak-actionbar')!.getBoundingClientRect();
      return { top: a.top, bottom: a.bottom, bar: b.top, view: innerHeight, link: link.contains(document.elementFromPoint(l.left + l.width / 2, l.top + l.height / 2)) };
    });
    check('T3.7', `${lang}: on a phone the message of adding stands above the bar, with its link free`, got.top >= 0 && got.bottom <= Math.min(got.bar, got.view) + 1 && got.link, got); await p.close(); }
  for (const width of [320, 390]) { // at twice the text size the amount goes below the name, so that words stay whole
    const { p, at } = await open('TemplateCart', width, 844);
    await p.addStyleTag({ content: 'html { font-size: 200% !important; } body, .pv-panel { margin: 0 !important; padding: 0 !important; border: 0 !important; }' });
    const thin = await at.locator('.ak-com-line__item').evaluateAll((all: Element[]) => all.map((item) => {
      const text = item.querySelector('.ak-com-line__text')!.getBoundingClientRect(), sum = item.querySelector('.ak-com-line__sum')!.getBoundingClientRect();
      return { share: +(text.width / item.getBoundingClientRect().width).toFixed(2), below: sum.top >= text.bottom };
    }).filter((x) => x.share < 0.95 || !x.below));
    check('T3.7', `${lang}: at ${width} px with 200% text the name of a cart line has the whole line, with the amount below it`, !thin.length, thin); await p.close(); }
  { const { p, at } = await open('TemplateCart', 1280, 900);
    const beside = await at.locator('.ak-com-line__item').evaluateAll((all: Element[]) => all.every((item) => item.querySelector('.ak-com-line__sum')!.getBoundingClientRect().top < item.querySelector('.ak-com-line__text')!.getBoundingClientRect().bottom));
    check('T3.7', `${lang}: on a wide screen the amount of a cart line stands beside its name`, beside); await p.close(); }
  { const { p, at } = await open('TemplateInvoice');
    const cents = async (l: any) => Math.round(Number(await digits(l)) * 100), sign = async (s: string) => cents(at.locator(s));
    let sum = 0; for (const cell of await at.locator('[data-com-row]').all()) sum += await cents(cell);
    const rows = await at.locator('[data-com-row]').count(), sub = await sign('[data-com-sub]'), off = await sign('[data-com-discount]'), tax = await sign('[data-com-tax]'), fee = await sign('[data-com-fee]'), all = await sign('[data-com-total]');
    check('T3.7', `${lang}: the invoice lines add up to its totals, and the total is that of request 1051`, rows === 31 && sum === sub && tax === Math.round((sub - off) * 0.15) && all === sub - off + tax + fee && all === 94950 && (await at.locator('h1').innerText()).includes('INV-2027-0042'), { rows, sum, sub, off, tax, fee, all });
    await p.emulateMedia({ media: 'print' }); await p.setViewportSize({ width: 688, height: 1000 });
    const print = await at.locator('.ak-com-table').evaluate((w: Element) => ({ head: getComputedStyle(w.querySelector('thead')!).display, row: getComputedStyle(w.querySelector('tbody tr')!).display, button: w.closest('main')!.querySelector('.ak-com-noprint')!.getBoundingClientRect().height, tall: w.getBoundingClientRect().height }));
    check('T3.7', `${lang}: in print the invoice keeps a real table with a repeating head, longer than one A4 page, without its button`, print.head === 'table-header-group' && print.row === 'table-row' && print.button === 0 && print.tall > 1017, print);
    // the width of an A4 page is below the breakpoint of phones, where the parties stand in one column on a screen
    const columns = await at.locator('.ak-com-parties').evaluate((e: Element) => getComputedStyle(e).gridTemplateColumns.split(' ').length);
    check('T3.7', `${lang}: in print the three parties of the invoice stand side by side`, columns === 3, columns); await p.close(); }
  { const { p, at } = await open('TemplateEmail', 1280, 900);
    const shape = await at.locator('.ak-com-mail').evaluateAll((all: Element[]) => ({ widths: all.map((m) => Math.round(m.getBoundingClientRect().width)), banned: all.reduce((n, m) => n + m.querySelectorAll('img, svg, script, picture, iframe').length, 0), layout: all.every((m) => m.getAttribute('role') === 'presentation') }));
    const cents = async (l: any) => Math.round(Number((await l.innerText()).replace(/[^0-9.-]/g, '')) * 100); let sum = 0; for (const c of await at.locator('[data-ak-mail="receipt"] [data-com-row]').all()) sum += await cents(c);
    const total = await cents(at.locator('[data-ak-mail="receipt"] [data-com-total]')), codeText = await at.locator('[data-ak-mail="code"]').innerText(), due = await at.locator('[data-ak-mail="reminder"]').innerText();
    await p.setViewportSize({ width: 320, height: 700 }); const spill = await at.locator('.ak-com-mail').evaluateAll((all: Element[]) => Math.max(...all.map((m) => m.scrollWidth - m.parentElement!.clientWidth)));
    check('T3.7', `${lang}: three messages of 600 px at most without pictures or scripts, the receipt adds up to 949.50, the code and the zone are text, and 320 px holds them`,
      shape.widths.length === 3 && shape.widths.every((w: number) => w <= 600) && shape.banned === 0 && shape.layout && sum === total && total === 94950 && codeText.includes('482 917') && due.includes('1039') && due.includes('UTC+02:00') && spill <= 0, { ...shape, sum, total, spill }); await p.close(); }
  // the files that are sent, as an email program gets them: each on its own, at a wide and a narrow window, light and dark
  for (const mail of ['receipt', 'code', 'reminder']) {
    const p = await browser.newPage({ viewport: { width: 600, height: 900 }, reducedMotion: 'reduce' }), asked: string[] = [], file = `exports/email/${mail}.${lang}.html`, url = `file://${join(DS, file)}`;
    p.on('request', (r: any) => { if (r.url() !== url) asked.push(r.url()); });
    const bad: unknown[] = [];
    for (const scheme of ['light', 'dark'] as const) for (const width of [600, 320]) {
      await p.emulateMedia({ colorScheme: scheme }); await p.setViewportSize({ width, height: 900 }); await p.goto(url);
      const seen = await p.evaluate(() => {
        const rgb = (s: string) => s.match(/[\d.]+/g)!.map(Number), lum = (c: number[]) => c.slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((n, v, i) => n + v * [0.2126, 0.7152, 0.0722][i], 0);
        const low: string[] = []; let texts = 0;
        for (const e of document.body.querySelectorAll<HTMLElement>('*')) {
          if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())) continue;
          let under: Element | null = e, bg = [0, 0, 0, 0];
          for (; under; under = under.parentElement) { bg = rgb(getComputedStyle(under).backgroundColor); if (bg[3] !== 0) break; }
          const [a, b] = [lum(rgb(getComputedStyle(e).color)), lum(bg)].sort((x, y) => y - x), ratio = (a + 0.05) / (b + 0.05); texts++;
          if (!under || ratio < 4.5) low.push(`${e.textContent!.trim().slice(0, 30)} ${ratio.toFixed(2)}`);
        }
        const link = document.querySelector('a'), box = document.querySelector<HTMLElement>('table table')!;
        const sides = [...document.querySelectorAll('th[scope="row"]')].map((th) => { const a = th.getBoundingClientRect(), b = th.nextElementSibling!.getBoundingClientRect(); return a.left >= b.right - 1 ? 'label right' : a.right <= b.left + 1 ? 'label left' : 'overlap'; });
        const amounts = [...document.querySelectorAll('th[scope="row"] + td')].map((td) => { const t = td.textContent!; return Math.round(Number(t.replace(/[^0-9.]/g, '')) * 100) * (t.includes('-') ? -1 : 1); });
        return { texts, low, sides, amounts, over: document.documentElement.scrollWidth - innerWidth, wide: Math.round(box.getBoundingClientRect().width), tap: link ? link.getBoundingClientRect().height : null,
          title: document.title === document.querySelector('h1')?.textContent, dir: document.documentElement.dir, ground: getComputedStyle(document.body).backgroundColor };
      });
      const total = seen.amounts.at(-1) ?? 0, sum = seen.amounts.slice(0, -1).reduce((n: number, v: number) => n + v, 0);
      const ok = seen.texts >= 5 && !seen.low.length && seen.over <= 0 && seen.wide <= 600 && (mail === 'code' ? seen.tap === null : seen.tap! >= 44) && seen.title && seen.dir === (lang === 'ar' ? 'rtl' : 'ltr')
        && (mail !== 'receipt' || (seen.amounts.length === 7 && sum === total && total === 94950 && seen.sides.every((s: string) => s === (lang === 'ar' ? 'label right' : 'label left'))))
        && (scheme === 'light') === (seen.ground === 'rgb(249, 247, 244)');
      if (!ok) bad.push({ scheme, width, ...seen });
    }
    // the whole visible button is the link: a click 6 px inside either side edge reaches it
    const edges = await p.evaluate(() => {
      const link = document.querySelector('a'), cell = link?.closest('td'); if (!link || !cell) return null;
      cell.scrollIntoView({ block: 'center' }); const box = cell.getBoundingClientRect(), y = box.top + box.height / 2;
      return [box.left + 6, box.right - 6].map((x) => link.contains(document.elementFromPoint(x, y)));
    });
    check('T3.7', `${file}: a click near either side of the button reaches its link`, mail === 'code' ? edges === null : edges !== null && edges.every(Boolean), edges);
    // a program that drops the padding of links, or the html element, still gets a button of full height and a language
    const kept = await p.evaluate(() => {
      const link = document.querySelector('a'); if (link) { link.style.padding = '0'; link.style.minHeight = '0'; }
      const cell = link?.closest('td'), height = cell ? cell.getBoundingClientRect().height : null;
      for (const name of ['lang', 'dir']) document.documentElement.removeAttribute(name);
      return { height, lang: [document.body.getAttribute('lang'), document.querySelector('body > table')!.getAttribute('lang')] };
    });
    check('T3.7', `${file}: the button keeps 44 px without the padding of its link, and the language stands on the body and the outer table`, (mail === 'code' ? kept.height === null : kept.height! >= 44) && kept.lang.every((l: string | null) => l === lang), kept);
    const source = read(file), left = source.match(/var\(|calc\(|oklch|\d(rem|em)\b|-inline|-block:|display:\s*(flex|grid)|<script|<img|aria-labelledby| id=/g);
    check('T3.7', `${file}: a whole message without a variable or outside request, readable at 600 and 320 px, light and dark`, !bad.length && !asked.length && !left && source.startsWith('<!doctype html>'), { bad: bad.slice(0, 2), asked, left });
    await p.close();
  }
}

// ── W3, the call time and the printed pages. A zone change keeps the moment, a missing time is tied to its group, and paper gets no cut text and no button
for (const lang of ['en', 'ar']) {
  const open = async (card: string, width: number, height: number) => { const p = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' }); await p.goto(`file://${join(DS, 'components', card, 'preview.html')}`);
    await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') }); return { p, at: p.locator(`.pv-panel[lang="${lang}"]`) }; };
  const am = lang === 'ar' ? 'ص' : 'AM', pm = lang === 'ar' ? 'م' : 'PM';
  { const { p, at } = await open('TemplateChooseTime', 1280, 900);
    const zone = at.locator('select[name="zone"]'), words = async () => (await at.locator('[data-txn-chosen]').innerText()).replace(/\s+/g, ' ');
    const marked = () => at.locator('input[name="slot"]:checked').evaluate((i: HTMLInputElement) => i.parentElement!.textContent!.trim()).catch(() => '');
    const day = () => at.locator('input[name="day"]:checked').getAttribute('value');
    await at.locator('[data-txn-windows="a"] input').first().check();
    await zone.selectOption('UTC+00:00');
    const west = { words: await words(), slot: await marked(), moved: await at.locator('[data-txn-moved]').innerText().catch(() => '') };
    check('W3', `${lang}, call time: another zone shows the same moment in that zone and says so`, west.slot === `8:00 ${am}` && west.words.includes(`8:00 ${am}`) && west.words.includes('UTC+00:00') && west.moved.includes('UTC+00:00'), west);
    await zone.selectOption('UTC+02:00'); await at.locator('[data-txn-windows="a"] input').last().check(); await zone.selectOption('UTC+12:00', { timeout: 3000 }).catch(() => {});
    const next = { day: await day(), slot: await marked(), words: await words() };
    check('W3', `${lang}, call time: a moment that falls on the next day takes the shown day with it`, next.day === 'b' && next.slot === `12:00 ${am}` && next.words.includes(lang === 'ar' ? '3 مارس' : '3 Mar'), next);
    await zone.selectOption('UTC+02:00');
    const home = { day: await day(), slot: await marked() };
    check('W3', `${lang}, call time: back in the first zone the first moment stands`, home.day === 'a' && home.slot === `2:00 ${pm}`, home);
    await p.close(); }
  { const { p, at } = await open('TemplateChooseTime', 1280, 900);
    const confirm = at.locator('button[type="submit"]'), error = at.locator('[data-txn-error]');
    const tiedTo = (s: string) => at.locator(s).evaluate((g: Element, l: string) => { const e = g.closest('.pv-panel')!.querySelector('[data-txn-error]'); return !!e && e.checkVisibility() && (g.getAttribute('aria-describedby') ?? '').split(' ').includes(e.id) && g.getAttribute('aria-invalid') === 'true'; }, lang).catch(() => false);
    await confirm.click(); const tied = await tiedTo('[data-txn-windows="a"]'), first = await error.innerText().catch(() => '');
    check('W3', `${lang}, call time: a missing time is an error of the group of times`, tied && (await error.getAttribute('role')) === 'alert', { tied, first });
    await at.locator('input[name="day"][value="b"]').check(); await confirm.click();
    const second = await error.innerText().catch(() => ''), onDay = await tiedTo('[data-txn-days]');
    check('W3', `${lang}, call time: a day without times has its own error, tied to the days`, onDay && second !== first && second.length > 5, { onDay, first, second });
    await p.close(); }
  { const { p, at } = await open('TemplateDocument', 320, 700);
    await p.addStyleTag({ content: `html { font-size: 200%; } .pv-dirs { grid-template-columns: minmax(0, 1fr); } .pv-panel:not([lang="${lang}"]) { display: none; }` });
    const sign = await at.locator('[data-ak-variant="srs"] section.ak-summary').evaluate((card: HTMLElement) => {
      const box = card.getBoundingClientRect(), out: string[] = [], walk = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) { const t = walk.currentNode as Text; if (!t.textContent!.trim()) continue; const r = document.createRange(); r.selectNodeContents(t);
        if ([...r.getClientRects()].some((c) => c.left < box.left - 1 || c.right > box.right + 1)) out.push(t.textContent!.trim().slice(0, 40)); }
      return { out, past: Math.round(Math.max(box.right - innerWidth, -box.left)) };
    });
    check('W3', `${lang}, document: at 320px and 200% text the sign-off card keeps its words inside the screen`, sign.out.length === 0 && sign.past <= 0, sign); await p.close(); }
  for (const card of ['TemplateDocument', 'TemplateConfirmation']) {
    // 680px is the width that A4 leaves between margins of 15mm
    const { p, at } = await open(card, 680, 900);
    await p.addStyleTag({ content: `.pv-dirs { grid-template-columns: minmax(0, 1fr); } .pv-panel:not([lang="${lang}"]) { display: none; }` });
    await p.emulateMedia({ media: 'print', reducedMotion: 'reduce' });
    const paper = await at.evaluate((panel: Element) => {
      const out: string[] = [], walk = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) {
        const t = walk.currentNode as Text; if (!t.textContent!.trim() || !t.parentElement!.checkVisibility() || t.parentElement!.closest('.ak-sr-only')) continue;
        const r = document.createRange(); r.selectNodeContents(t);
        // inside the page, and inside every box that would cut it
        for (const c of r.getClientRects()) { let cut = c.left < -1 || c.right > innerWidth + 1;
          for (let e = t.parentElement; e && !cut; e = e.parentElement) if (getComputedStyle(e).overflowX !== 'visible') { const b = e.getBoundingClientRect(); cut = c.left < b.left - 1 || c.right > b.right + 1; }
          if (cut) { out.push(t.textContent!.trim().slice(0, 40)); break; } }
      }
      const buttons = [...panel.querySelectorAll('button, .ak-btn, .ak-footer')].filter((e) => e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })).map((e) => e.textContent!.trim().slice(0, 30));
      // a column that is squeezed to a letter or two is as unreadable as a cut one
      const crushed = [...panel.querySelectorAll('tbody :is(th, td)')].filter((c) => c.checkVisibility() && c.getBoundingClientRect().width < 40).length;
      return { out: out.slice(0, 6), cut: out.length, crushed, buttons, words: (panel as HTMLElement).innerText.length };
    });
    check('W3', `${lang}, ${card} on A4: no text is cut, no column is crushed and no button or footer is printed`, paper.cut === 0 && paper.crushed === 0 && paper.buttons.length === 0 && paper.words > 300, paper);
    if (card === 'TemplateConfirmation') {
      await p.addStyleTag({ content: '.pv-title { display: none; } body { margin: 0; }' });
      const pdf = (await p.pdf({ format: 'A4', margin: { top: '15mm', bottom: '15mm', left: '15mm', right: '15mm' } })).toString('latin1');
      const pages = (pdf.match(/\/Type\s*\/Page[^s]/g) ?? []).length;
      check('W3', `${lang}, the printed receipt takes one A4 page`, pages === 1, pages);
    }
    await p.close(); }
}

// ── A changed price with large text on a narrow phone: the old and the new amount wrap, and no digit passes the box. The page cuts what does, so nobody could scroll to it
for (const dir of ['ltr', 'rtl']) for (const [width, size] of [[320, 100], [320, 200], [390, 200]]) {
  const amounts = [['SAR 450.00', 'SAR 480.00'], ['SAR 1,250,000.00', 'SAR 1,380,000.00']];
  const html = amounts.map(([old, now]) => `<section class="ak-breakdown body-sm"><ul class="ak-breakdown__lines"><li class="ak-breakdown__line" data-kind="changed"><span>Standard plan</span><span class="ak-breakdown__amount"><del><bdi>${old}</bdi></del> <bdi>${now}</bdi></span></li></ul><p class="ak-breakdown__total heading-sm"><span>Total</span><span class="ak-breakdown__amount"><bdi>${now}</bdi></span></p></section>`).join('');
  const p = await page('ak-default.css', `<div class="ak-shell ak-home" dir="${dir}">${html}</div>`, 'data-theme="light" data-ak-platform="web"', {}, width);
  await p.addStyleTag({ content: `html { font-size: ${size}%; }` });
  const got = await p.evaluate(() => [...document.querySelectorAll('.ak-breakdown bdi')].map((e) => {
    const box = e.closest('.ak-breakdown')!.getBoundingClientRect(), words = document.createRange(); words.selectNodeContents(e);
    const rects = [...words.getClientRects()];
    return { text: e.textContent, inside: rects.every((r) => r.left >= box.left - 0.5 && r.right <= box.right + 0.5), lines: new Set(rects.map((r) => Math.round(r.top))).size };
  }));
  check('PRICE', `${dir}, ${width} px, ${size}% text: every amount of a price breakdown stays inside its box`, got.length === 6 && got.every((a: any) => a.inside), got.filter((a: any) => !a.inside));
  if (size === 100) check('PRICE', `${dir}, ${width} px, usual text: no amount is broken`, got.every((a: any) => a.lines === 1), got.filter((a: any) => a.lines !== 1));
  await p.close();
}

// the styles that a card gets, for the card files, which name none
const cardPage = async (card: string, width: number, height: number) => {
  const p = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  await p.goto(`file://${join(DS, 'components', card, 'preview.html')}`);
  await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
  return p;
};

// ── The notification panel beside a bell with little room below: it flips or takes the middle, and is never cut down to its header
for (const lang of ['en', 'ar']) for (const [height, top] of [[900, 840], [900, 700], [900, 450], [560, 260]]) {
  const p = await cardPage('NotificationCentre', 1280, height);
  const got = await p.evaluate(([lang, top]: [string, number]) => {
    const root = [...document.querySelectorAll('[data-ak-variant="bell"]')].find((e) => e.closest('[lang]')!.getAttribute('lang') === lang)!;
    const bell = root.querySelector<HTMLButtonElement>('.ak-bell')!, panel = root.querySelector<HTMLElement>('.ak-notices')!;
    Object.assign(bell.style, { position: 'fixed', insetInlineEnd: '40px', top: `${top}px` });
    bell.click();
    const r = panel.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, shows: panel.clientHeight, holds: panel.scrollHeight };
  }, [lang, top] as [string, number]);
  check('BELL', `${lang}, 1280 × ${height}, bell at ${top} px: the panel is on the screen, with all of its list or at least 300 px of it`, got.holds > 300 && got.shows >= Math.min(got.holds - 1, 300) && got.top >= 0 && got.bottom <= height, got);
  await p.close();
}

// ── BL-006: rows that come while the list says that it loads (aria-busy) are the load, not news. Every later row is news, also into an empty list
for (const lang of ['en', 'ar']) {
  const run = async (how: 'loading' | 'loaded and empty' | 'no signal') => {
    const p = await browser.newPage();
    await p.setContent(read('components/NotificationCentre/preview.html').replace(/<li class="ak-notice"[\s\S]*?<\/li>/g, ''));
    const got = await p.evaluate(async ([lang, how]: string[]) => {
      const root = document.querySelector(`.pv-panel[lang="${lang}"] [data-ak-variant="bell"]`)!, body = root.querySelector('.ak-notices__body')!, list = body.querySelector('ul')!, live = root.querySelector('[data-ak-notices-live]')!;
      const row = (id: string, title: string) => `<li class="ak-notice" data-id="${id}" data-unread><div class="ak-notice__text"><p class="ak-notice__title"><a href="#">${title}</a></p></div></li>`;
      const later = () => new Promise((done) => setTimeout(done, 20));
      const said: string[] = []; new MutationObserver(() => { if (live.textContent) said.push(live.textContent); }).observe(live, { childList: true });
      if (how !== 'no signal') { body.setAttribute('aria-busy', 'true'); await later(); }
      // the rows and the end of the load in one step, as a product that renders a response does it
      if (how === 'loading') list.innerHTML = row('a', 'First') + row('b', 'Second');
      if (how !== 'no signal') body.removeAttribute('aria-busy');
      await later();
      const load = said.length, badge = root.querySelector('.ak-bell__count')!.textContent;
      list.insertAdjacentHTML('afterbegin', row('c', 'Third')); await later();
      return { load, badge, said };
    }, [lang, how]);
    await p.close(); return got; };
  const loading = await run('loading');
  check('BL-006', `${lang}: the load of a list that says it loads is silent and counted, and a later row is announced once`, loading.load === 0 && loading.badge === '2' && loading.said.length === 1 && loading.said[0].includes('Third'), loading);
  for (const how of ['loaded and empty', 'no signal'] as const) { const got = await run(how);
    check('BL-006', `${lang}, ${how}: the first notification of an empty list is announced once`, got.said.length === 1 && got.said[0].includes('Third'), got); }
}

// ── The 2× zoom of the viewer on a phone: twice the fitted width, and both edges can be scrolled to
for (const lang of ['en', 'ar']) for (const width of [320, 390]) {
  const p = await cardPage('MediaViewer', width, 800);
  const got = await p.evaluate((lang: string) => {
    const dialog = [...document.querySelectorAll<HTMLDialogElement>('dialog[data-ak-component="MediaViewer"]:not([open])')].find((d) => d.closest('[lang]')!.getAttribute('lang') === lang)!;
    dialog.showModal();
    const stage = dialog.querySelector('.ak-viewer__stage')!, media = dialog.querySelector('.ak-viewer__slide:not([hidden]) .ak-viewer__media')!;
    const fitted = media.getBoundingClientRect().width;
    dialog.setAttribute('data-zoom', '2');
    const zoomed = media.getBoundingClientRect().width, area = stage.getBoundingClientRect();
    stage.scrollLeft = -1e6; const left = media.getBoundingClientRect().left - area.left;
    stage.scrollLeft = 1e6; const right = media.getBoundingClientRect().right - area.right;
    return { fitted, zoomed, left, right };
  }, lang);
  check('VIEWER', `${lang}, ${width} px: zoomed, the picture is twice as wide`, got.fitted > 100 && Math.abs(got.zoomed - 2 * got.fitted) <= 2, got);
  check('VIEWER', `${lang}, ${width} px: zoomed, both edges of the picture can be scrolled to`, got.left >= -0.5 && got.right <= 0.5, got);
  await p.close();
}

// ── Contents: aria-current="false" and an empty value say "not this one"
{
  const p = await page('ak-default.css', ['false', '', 'location', 'true', null].map((v) => `<nav class="ak-toc"><ol><li><a href="#s"${v === null ? '' : ` aria-current="${v}"`}>Section</a></li></ol></nav>`).join(''));
  const got = await p.evaluate(() => [...document.querySelectorAll('.ak-toc a')].map((a) => getComputedStyle(a).fontWeight));
  check('TOC', 'only location and true are marked as current', got.join() === '400,400,600,600,400', got);
  await p.close();
}

// ── Card rail on paper: the script's buttons are not printed, with and without the grid variant
for (const variant of ['scroll', 'grid']) {
  const p = await page('ak-default.css', `<section class="ak-rail" data-ready data-ak-variant="${variant}"><div class="ak-rail__controls"><button>Next</button></div><ul class="ak-rail__track"><li>Card</li></ul></section>`, '', { media: 'print' }, 600);
  const got = await p.evaluate(() => [getComputedStyle(document.querySelector('.ak-rail__controls')!).display, document.querySelector('li')!.checkVisibility()]);
  check('RAIL', `${variant}: in print the controls are gone and the cards stay`, got[0] === 'none' && got[1] === true, got);
  await p.close();
}

// ── Floor plan: no label and no chip lies on a line of the drawing where the plan is small
for (const card of ['Hero', 'TemplateWebHome']) for (const width of [320, 390, 768]) {
  const p = await cardPage(card, width, 800);
  await p.evaluate(() => document.fonts.ready);
  const got = await p.evaluate(() => [...document.querySelectorAll('.ak-floor')].filter((f) => f.checkVisibility()).flatMap((floor) => {
    const svg = floor.querySelector('svg')!, use = svg.querySelector('use');
    const drawn = use ? document.querySelector(use.getAttribute('href')!)! : svg;
    const points: [number, number][] = [];
    for (const shape of drawn.querySelectorAll<SVGGeometryElement>('path, rect, circle')) {
      if (shape.classList.contains('ak-floor__measure')) continue;
      const to = (use ? svg : shape).getScreenCTM()!;
      for (let at = 0; at <= shape.getTotalLength(); at++) { const q = shape.getPointAtLength(at).matrixTransform(to); points.push([q.x, q.y]); }
    }
    return [...floor.querySelectorAll('.ak-floor__label, .ak-floor__flag, .ak-floor__size')].filter((l) => l.checkVisibility()).map((label) => {
      // as wide as the words and as high as the line: the room's box runs from wall to wall, and a font's own height is more than its letters take
      const text = label.querySelector('bdi'), words = document.createRange(); words.selectNodeContents(text ?? label);
      const line = label.getBoundingClientRect(), across = (text ? words : label).getBoundingClientRect();
      const r = { left: across.left, right: across.right, top: line.top, bottom: line.bottom };
      return { lang: label.closest('[lang]')!.getAttribute('lang'), label: label.textContent!.trim(), points: points.length, on: points.filter(([x, y]) => x > r.left + 0.5 && x < r.right - 0.5 && y > r.top + 0.5 && y < r.bottom - 0.5).length };
    });
  }));
  check('PLAN', `${card}, ${width} px, both languages: every label of the floor plan stands free`, got.length >= 6 && got.every((l: any) => l.points > 1000 && !l.on), got.filter((l: any) => l.on));
  await p.close();
}

// ── Requirement tables on a phone: the statement has room for a few words a line, the short codes of the matrix take no more than they need
{ const p = await cardPage('TemplateDocument', 390, 800);
  await p.evaluate(() => document.fonts.ready);
  const got = await p.evaluate(() => [...document.querySelectorAll('[data-print="rows"] tbody tr')].filter((r) => r.checkVisibility()).map((row) => ({
    lang: row.closest('[lang]')!.getAttribute('lang'), statement: row.children[0].tagName === 'TH', width: Math.round(row.children[1].getBoundingClientRect().width) })));
  const statements = got.filter((r: any) => r.statement), codes = got.filter((r: any) => !r.statement);
  check('TABLE', 'TemplateDocument, 390 px, both languages: a statement keeps at least 160 px', statements.length >= 6 && statements.every((r: any) => r.width >= 160), statements);
  check('TABLE', 'TemplateDocument, 390 px, both languages: the codes of the traceability matrix are not widened', codes.length >= 4 && codes.every((r: any) => r.width < 160), codes);
  await p.close(); }

// ── Table as cards: the fill and the frame belong to the row, so no cell may paint over the sides of the frame
for (const kind of ['ak-table', 'ak-table ak-grid']) for (const dir of ['ltr', 'rtl']) {
  const row = (attrs: string) => `<tr role="row"${attrs}><th scope="row" role="rowheader">REQ-1</th><td role="cell" data-label="Total">12.00</td></tr>`;
  const p = await page('ak-default.css', `<div dir="${dir}" class="ak-table-wrap" data-stack><table class="${kind}" role="table"><tbody role="rowgroup">${row(' data-selected')}${row(' aria-selected="true"')}${row('')}</tbody></table></div>`, 'data-theme="light"', {}, 390);
  const read3 = () => p.evaluate(() => [...document.querySelectorAll('tbody tr')].map((tr) => ({ frame: getComputedStyle(tr).boxShadow, fill: getComputedStyle(tr).backgroundColor, cells: [...tr.children].map((c) => getComputedStyle(c).backgroundColor) })));
  const got = await read3();
  await p.hover('tbody tr:last-child td');
  const hovered = (await read3())[2];
  const clear = (c: string) => c === 'rgba(0, 0, 0, 0)';
  check('CARDS', `${kind}, ${dir}, 390 px: a selected card has its frame and no cell covers it`, got.slice(0, 2).every((r: any) => r.frame.includes('inset') && !clear(r.fill) && r.cells.every(clear)), got);
  check('CARDS', `${kind}, ${dir}, 390 px: a card under the pointer is filled as one surface`, !clear(hovered.fill) && hovered.cells.every(clear), hovered);
  await p.close();
}

// ── Preview captions: a translated label reads with its language, at the start of its column; a code word stays left to right
for (const card of ['NotificationCentre', 'StickyActionBar', 'TabBar', 'TopNav']) {
  const p = await cardPage(card, 1280, 900);
  const got = await p.evaluate(() => [...document.querySelectorAll('[lang="ar"] p.pv-label')].map((e) => ({ direction: getComputedStyle(e).direction, mono: /mono/i.test(getComputedStyle(e).fontFamily) })));
  check('CAPTION', `${card}: the Arabic captions run from the right in the text face`, got.length > 0 && got.every((c: any) => c.direction === 'rtl' && !c.mono), got);
  await p.close();
}

// ── BL-002: while the typed quantity is out of range, the field, the total, the message and what a screen reader hears tell one story:
//    the last number before the field was touched is the one that counts
for (const lang of ['en', 'ar']) {
  const p = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' }); await p.goto(`file://${join(DS, 'components', 'TemplateCart', 'preview.html')}`);
  await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
  const at = p.locator(`.pv-panel[lang="${lang}"]`), line = at.locator('[data-com-line]').nth(2), field = line.locator('[role="spinbutton"]'), error = line.locator('.ak-field__error');
  const digits = async (l: any) => (await l.innerText()).replace(/[^0-9.]/g, '');
  const state = async () => ({ value: await field.inputValue(), now: await field.getAttribute('aria-valuenow'), heard: await field.getAttribute('aria-valuetext'), bad: (await field.getAttribute('aria-invalid')) === 'true',
    error: await error.isVisible(), total: await digits(at.locator('.ak-actionbar [data-com-total]')), amount: await digits(line.locator('[data-com-amount]')), said: (await at.locator('[data-com-said]').textContent())!.replace(/[^0-9.]/g, '') });
  const type = async (text: string) => { await field.focus(); await field.press('Control+a'); await field.pressSequentially(text); };
  await type('25'); const typing = await state();
  check('BL-002', `${lang}: 25 typed key by key leaves the total at the number before, and the spoken value is what the field shows`,
    typing.value === '25' && typing.now === '1' && typing.total === '949.50' && typing.amount === '150' && typing.heard === '25' && !typing.error && typing.said.includes('949.50'), typing);
  await field.press('Tab'); const left = await state();
  check('BL-002', `${lang}: after the field is left the message stands, and the total still counts the number before`, left.value === '25' && left.now === '1' && left.total === '949.50' && left.bad && left.error && left.heard === '25', left);
  await type('26'); const other = await state();
  check('BL-002', `${lang}: another number out of range is heard as it stands, and the message waits until the field is left`, other.value === '26' && other.heard === '26' && other.total === '949.50' && !other.error, other);
  await field.press('Backspace'); const fixed = await state();
  check('BL-002', `${lang}: a correction takes the message away and counts at once`, fixed.value === '2' && fixed.now === '2' && fixed.total === '1104.75' && fixed.amount === '300' && !fixed.bad && !fixed.error && fixed.heard === null, fixed);
  await field.pressSequentially('5'); await field.press('Tab'); const again = await state();
  check('BL-002', `${lang}: the same wrong number typed again is marked again, and the total counts the number before`, again.value === '25' && again.now === '1' && again.total === '949.50' && again.bad && again.error, again);
  await type('4'); await field.press('Tab'); await type('25'); const kept = await state();
  await field.press('ArrowUp'); const stepped = await state();
  check('BL-002', `${lang}: after a number was accepted it is the one that stays, and a step starts from it`, kept.total === '1415.25' && kept.now === '4' && stepped.value === '5' && stepped.total === '1570.50' && !stepped.bad && stepped.heard === null, { kept, stepped });
  await type('4'); await field.press('Control+a'); await field.press('Delete'); const emptied = await state();
  await field.press('Tab'); const blank = await state();
  check('BL-002', `${lang}: an empty field is heard as empty, not as the number that is counted`, [emptied, blank].every((s) => s.value === '' && s.heard === (lang === 'ar' ? 'فارغ' : 'Blank')) && blank.error, { emptied, blank });
  // markup of 2.0.0 with the new script: the cart has no word for an empty field
  await at.locator('[data-com-cart]').evaluate((cart: Element) => cart.removeAttribute('data-com-blank'));
  await type('4'); await field.press('Control+a'); await field.press('Delete'); const bare = await state();
  check('BL-002', `${lang}: without data-com-blank an empty field is still heard as empty, in the language of the page`, bare.value === '' && bare.heard === (lang === 'ar' ? 'فارغ' : 'Blank'), bare);
  await type('10'); const ten = await state();
  check('BL-002', `${lang}: a number whose first digit is valid too counts when it is whole`, ten.value === '10' && ten.now === '10' && !ten.bad && ten.amount === '1,500'.replace(',', ''), ten);
  await p.close();
}

// ── BL-106: rows that the product adds after it has ended the loading, in the same step, are news: one announcement
for (const lang of ['en', 'ar']) {
  const run = async (how: 'one' | 'two' | 'drawn again' | 'moved' | 'second load' | 'still loading' | 'loaded on top' | 'into a loaded day' | 'load into a new day' | 'older drawn again') => {
    const p = await browser.newPage();
    await p.setContent(read('components/NotificationCentre/preview.html').replace(/<li class="ak-notice"[\s\S]*?<\/li>/g, ''));
    const got = await p.evaluate(async ([lang, how]: string[]) => {
      const root = document.querySelector(`.pv-panel[lang="${lang}"] [data-ak-variant="bell"]`)!, body = root.querySelector('.ak-notices__body')!, list = body.querySelector('ul')!, live = root.querySelector('[data-ak-notices-live]')!;
      const row = (id: string, title: string) => `<li class="ak-notice" data-id="${id}" data-unread><div class="ak-notice__text"><p class="ak-notice__title"><a href="#">${title}</a></p></div></li>`;
      const later = () => new Promise((done) => setTimeout(done, 20));
      const said: string[] = []; new MutationObserver(() => { if (live.textContent) said.push(live.textContent); }).observe(live, { childList: true });
      body.setAttribute('aria-busy', 'true'); await later();
      list.innerHTML = row('a', 'First') + row('b', 'Second');
      body.removeAttribute('aria-busy');
      if (how === 'one' || how === 'two') list.insertAdjacentHTML('afterbegin', row('c', 'Third'));
      if (how === 'two') list.insertAdjacentHTML('afterbegin', row('d', 'Fourth'));
      if (how === 'drawn again') list.innerHTML = row('a', 'First') + row('b', 'Second');
      if (how === 'moved') list.prepend(list.lastElementChild!);
      if (how === 'second load' || how === 'still loading' || how === 'loaded on top') {
        list.insertAdjacentHTML('afterbegin', row('c', 'Third'));
        body.setAttribute('aria-busy', 'true');
        list.insertAdjacentHTML(how === 'loaded on top' ? 'afterbegin' : 'beforeend', row('e', 'Older'));
        if (how !== 'still loading') body.removeAttribute('aria-busy');
      }
      // day groups, the shape the card ships: a heading and a list in .ak-notices__day
      const day = (id: string, title: string) => `<div class="ak-notices__day" id="day-${id}"><h4>${title}</h4><ul>${row(id, title)}</ul></div>`;
      if (how === 'into a loaded day') {
        body.setAttribute('aria-busy', 'true');
        body.insertAdjacentHTML('afterbegin', day('e', 'Older'));
        body.removeAttribute('aria-busy');
        body.querySelector('#day-e ul')!.insertAdjacentHTML('afterbegin', row('c', 'Third'));
      }
      if (how === 'load into a new day') {
        body.insertAdjacentHTML('afterbegin', day('c', 'Third'));
        body.setAttribute('aria-busy', 'true');
        body.querySelector('#day-c ul')!.insertAdjacentHTML('beforeend', row('e', 'Older'));
        body.removeAttribute('aria-busy');
      }
      if (how === 'older drawn again') {
        list.insertAdjacentHTML('beforeend', row('x', 'Oldest'));
        body.setAttribute('aria-busy', 'true');
        list.innerHTML = row('a', 'First') + row('b', 'Second') + row('x', 'Oldest');
        body.removeAttribute('aria-busy');
      }
      await later();
      return { badge: root.querySelector('.ak-bell__count')!.textContent, said };
    }, [lang, how]);
    await p.close(); return got; };
  const one = await run('one');
  check('BL-106', `${lang}: a row added after the end of loading, in the same step, is announced once, and the number counts it`, one.badge === '3' && one.said.length === 1 && one.said[0].includes('Third') && !one.said[0].includes('First'), one);
  const two = await run('two');
  check('BL-106', `${lang}: two such rows are one announcement that says 2`, two.badge === '4' && two.said.length === 1 && two.said[0].includes('2') && !two.said[0].includes('Third'), two);
  for (const how of ['second load', 'still loading', 'loaded on top'] as const) { const got = await run(how);
    check('BL-106', `${lang}: a row added between two loads of one step is announced once (${how})`, got.badge === '4' && got.said.length === 1 && got.said[0].includes('Third') && !got.said[0].includes('Older'), got); }
  for (const how of ['into a loaded day', 'load into a new day'] as const) { const got = await run(how);
    check('BL-106', `${lang}: with day groups, only the live row is announced (${how})`, got.badge === '4' && got.said.length === 1 && got.said[0].includes('Third') && !got.said[0].includes('Older'), got); }
  { const got = await run('older drawn again');
    check('BL-106', `${lang}: an older unread row at the bottom that a load draws again stays silent`, got.badge === '3' && got.said.length === 0, got); }
  for (const how of ['drawn again', 'moved'] as const) { const got = await run(how);
    check('BL-106', `${lang}: the loaded rows ${how} after the end of loading stay silent`, got.badge === '2' && got.said.length === 0, got); }
}

// ── BL-106: the notifications page has its own copy of the script, with the same rule for a load
for (const lang of ['en', 'ar']) {
  const p = await browser.newPage();
  await p.setContent(read('components/TemplateNotifications/preview.html').replace(/<li class="ak-notice"[\s\S]*?<\/li>/g, ''));
  const got = await p.evaluate(async (lang: string) => {
    const root = document.querySelector(`.pv-panel[lang="${lang}"] [data-ak-component="NotificationCentre"]`)!, body = root.querySelector('.ak-notices__body')!, live = root.querySelector('[data-ak-notices-live]')!;
    const row = (id: string, title: string) => `<li class="ak-notice" data-id="${id}" data-unread><div class="ak-notice__text"><p class="ak-notice__title"><a href="#">${title}</a></p></div></li>`;
    const later = () => new Promise((done) => setTimeout(done, 20));
    const said: string[] = []; new MutationObserver(() => { if (live.textContent) said.push(live.textContent); }).observe(live, { childList: true });
    body.setAttribute('aria-busy', 'true'); await later();
    body.insertAdjacentHTML('afterbegin', `<div class="ak-notices__day"><h4>Day</h4><ul>${row('a', 'First')}</ul></div>`);
    body.removeAttribute('aria-busy');
    body.querySelector('ul')!.insertAdjacentHTML('afterbegin', row('c', 'Third'));
    await later();
    return said;
  }, lang);
  check('BL-106', `${lang}: the notifications page announces the row after a load and not the loaded one`, got.length === 1 && got[0].includes('Third') && !got[0].includes('First'), got);
  await p.close();
}

// ── BL-002: a page that names no language anywhere still counts
{
  const p = await browser.newPage(); const errors: string[] = []; p.on('pageerror', (e: Error) => errors.push(e.message));
  await p.goto(`file://${join(DS, 'components', 'TemplateCart', 'preview.html')}`);
  await p.evaluate(() => document.querySelectorAll('[lang]').forEach((e) => e.removeAttribute('lang')));
  const cart = p.locator('[data-com-cart]').first(), field = cart.locator('[data-com-line]').nth(2).locator('[role="spinbutton"]');
  await field.focus(); await field.press('Control+a'); await field.pressSequentially('2');
  const total = (await cart.locator('[data-com-total]').first().innerText()).replace(/[^0-9.]/g, '');
  check('BL-002', 'with no lang anywhere the total follows the typed number', total === '1104.75' && errors.length === 0, { total, errors });
  await p.close();
}

// ── BL-107: on a phone the assistant page follows a finished answer only while the reader follows the newest one
for (const lang of ['en', 'ar'] as const) {
  const run = async (how: 'earlier link' | 'near link' | 'scrolled up' | 'scrolled up, blurred' | 'at the end', viewport = { width: 390, height: 844 }) => {
    const p = await browser.newPage({ viewport, reducedMotion: 'reduce' }); await p.goto(`file://${join(DS, 'components', 'TemplateAssistant', 'preview.html')}`); await p.addStyleTag({ content: read('tokens.css') + read('components/bundle.css') });
    await p.evaluate(([lang, long]: [string, boolean]) => { const shell = document.querySelector(`.pv-panel[lang="${lang}"] [data-ak-component]`)!; document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
      document.body.className = ''; document.body.style.margin = '0'; document.body.replaceChildren(shell);
      const log = shell.querySelector('[data-log]')!; log.querySelector('[aria-busy="true"]')!.remove(); (shell.querySelector('[data-stop]') as HTMLElement).hidden = true; (shell.querySelector('[data-send]') as HTMLElement).hidden = false;
      const old = [...log.children]; if (long) for (let i = 0; i < 4; i++) log.append(...old.map((m) => m.cloneNode(true))); }, [lang, how !== 'near link'] as [string, boolean]);
    const question = viewport.height < 480 ? (lang === 'ar' ? 'لخّص سياسة السجلات' : 'Summarize the records policy') : lang === 'ar' ? 'ما الذي يستحق الرد غدًا؟' : 'What is due tomorrow?';
    await p.locator('textarea').fill(question); await p.locator('textarea').press('Enter');
    await p.evaluate((how: string) => { const links = document.querySelectorAll<HTMLElement>('[data-log] .ak-msg:not([aria-busy]) a');
      if (how === 'earlier link') links[0].focus();
      if (how === 'near link') links[links.length - 1].focus();
      if (how.startsWith('scrolled up')) { if (how.endsWith('blurred')) (document.activeElement as HTMLElement).blur(); scrollTo(0, 0); } }, how);
    const look = () => p.evaluate(() => { const a = document.activeElement as HTMLElement, r = a.getBoundingClientRect(), last = document.querySelector('[data-log] > .ak-msg:last-child')!.getBoundingClientRect(), form = document.querySelector('.ak-chat__composer')!.getBoundingClientRect();
      return { y: Math.round(scrollY), focus: a.tagName, name: a.textContent!.trim().slice(0, 40), top: Math.round(r.top), bottom: Math.round(r.bottom), form: Math.round(form.top), last: Math.round(last.bottom) }; });
    const before = await look(), pending = await p.locator('[aria-busy="true"]').count();
    await p.locator('[aria-busy="true"]').waitFor({ state: 'detached', timeout: 5000 });
    const after = await look(); await p.close(); return { before, after, pending }; };
  for (const how of ['earlier link', 'near link'] as const) { const { before, after, pending } = await run(how);
    check('BL-107', `${lang}: focus on a link (${how}) when the answer ends: the link keeps the focus and stays in sight`, pending === 1 && after.focus === 'A' && after.name === before.name && after.top >= 0 && after.bottom <= after.form + 1 && after.y === before.y, { before, after }); }
  for (const how of ['scrolled up', 'scrolled up, blurred'] as const) { const { before, after, pending } = await run(how);
    check('BL-107', `${lang}: a reader who ${how} stays where they are when the answer ends`, pending === 1 && before.y === 0 && after.y === 0, { before, after }); }
  const end = await run('at the end');
  check('BL-107', `${lang}: a reader at the end is taken along to the finished answer`, end.pending === 1 && end.after.y > end.before.y && end.after.last <= end.after.form + 1 && end.after.focus === 'TEXTAREA', end);
  // on a screen too low for the box to stick, the box that gets the focus has to stay in sight as the answer grows above it
  const low = await run('at the end', { width: 640, height: 400 });
  check('BL-107', `${lang}, 640 × 400: a reader at the message box still sees it when the answer has arrived`, low.pending === 1 && low.after.focus === 'TEXTAREA' && low.after.top >= 0 && low.after.bottom <= 400, low);
}

// ── BL-103: the label, the hint, the error and the counter of a field, and the legend of a group of fields, follow the root font size, with and without a platform.
//    At the usual size nothing changes and a smaller root never goes below it, as for what stands in the field
for (const lang of ['ar', 'en']) for (const [platform, density] of [['', 'default'], ['', 'compact'], ['', 'touch'], ['web', ''], ['admin', ''], ['app', '']]) {
  const word = lang === 'ar' ? 'رقم الجوال' : 'Mobile number', ar = lang === 'ar' ? 1 : 0;
  const p = await page('ak-default.css', `<div lang="${lang}"><div class="ak-field"><label class="ak-field__label label" for="a">${word} <span class="ak-field__optional">${word}</span></label><div class="ak-control"><input id="a"></div>
    <p class="ak-field__hint caption">${word}</p><p class="ak-field__hint body-sm">${word}</p><p class="ak-field__hint body-md">${word}</p><p class="ak-field__error caption"><span>${word}</span></p><div class="ak-field__meta"><span class="ak-field__counter caption">0 / 80</span></div></div>
    <fieldset class="ak-fieldset"><legend class="label">${word}</legend></fieldset></div>`, `dir="${lang === 'ar' ? 'rtl' : 'ltr'}"${platform ? ` data-ak-platform="${platform}"` : ''}${density ? ` data-ak-density="${density}"` : ''}`, {}, 390);
  const usual = [[13, 14], [13, 14], [12, 13], [14, 15], [16, 17], [12, 13], [12, 13], [13, 14]].map((x) => x[ar]); // label, optional, hints (caption, body-sm, body-md), error, counter, legend
  for (const [root, times] of [[100, 1], [50, 1], [200, 2]]) {
    const got: number[] = await p.evaluate((size: number) => { document.documentElement.style.fontSize = `${size}%`;
      return [...document.querySelectorAll('.ak-field__label, .ak-field__optional, .ak-field__hint, .ak-field__error, .ak-field__counter, legend')].map((e) => parseFloat(getComputedStyle(e).fontSize)); }, root);
    check('BL-103', `${lang}, ${platform || 'no platform'}${density ? `, ${density}` : ''}, root font size ${root}%: the texts of a field are ${times === 1 ? 'their usual size' : 'twice as large'}`,
      got.length === usual.length && got.every((v, i) => Math.abs(v - usual[i] * times) < 0.01), { got, want: usual.map((v) => v * times) });
  }
  await p.close();
}

// ── BL-103: the cards with fields at 320 px with 200% text: every text of a field is twice as large, inside the screen, not cut by a box around it and not covered.
//    The class of a hint also dims the lead, the kicker or a note of a page (.body-lg, .overline, or no type class outside a field): those are not hints of a field
{ const cards = readdirSync(join(DS, 'components')).filter((c) => { try { return /ak-field__(label|hint|error)/.test(read(`components/${c}/preview.html`)); } catch { return false; } }).sort();
  const SEL = '.ak-field__label, .ak-field__error, .ak-field__counter, .ak-field__hint:is(.caption, .body-sm, .body-md), :is(.ak-field, .ak-fieldset) .ak-field__hint:not(.body-lg, .overline), legend:not(.ak-sr-only)';
  // The field texts that each card shows, [Arabic, English], written here and not read from the page under test. A new card with a field gets its line.
  // TextField has four fields more in English (its four modes). 0: the card carries a class of a field but shows no field text here
  const WANT: Record<string, [number, number]> = { BottomSheet: [1, 1], Button: [1, 1], Checkbox: [2, 2], ChoiceCard: [4, 4], ChoiceChips: [4, 4], Combobox: [3, 3], ContactForm: [10, 10], DataGridAdvanced: [1, 1], DatePicker: [3, 3], DateRangePicker: [2, 2], DescriptionList: [0, 0], Dialog: [4, 4], Drawer: [1, 1], Faq: [1, 1], FileUpload: [1, 1], Filters: [4, 4], FormField: [8, 8], MapCard: [0, 0], MoneyField: [7, 7], MultiSelect: [1, 1], NewsletterSignup: [2, 2], NumberStepper: [4, 4], OtpInput: [3, 3], Password: [3, 3], PhoneInput: [4, 4], Popover: [1, 1], PullToRefresh: [1, 1], Radio: [3, 3], Rating: [2, 2], SearchField: [2, 2], Select: [6, 6], Slider: [2, 2], Spinner: [1, 1], Stepper: [1, 1], Tabs: [1, 1], TemplateAbout: [4, 4], TemplateAdminDetail: [0, 0], TemplateArticle: [3, 3], TemplateBlog: [9, 9], TemplateCart: [14, 14], TemplateCheckout: [6, 6], TemplateChooseTime: [5, 5], TemplateConfirmation: [2, 2], TemplateContact: [7, 7], TemplateDetail: [1, 1], TemplateFlow: [2, 2], TemplateFlowStates: [1, 1], TemplateInvoice: [2, 2], TemplateLegal: [1, 1], TemplateNotFound: [2, 2], TemplateOnboarding: [2, 2], TemplatePricing: [4, 4], TemplateProduct: [6, 6], TemplateProfile: [0, 0], TemplateReview: [3, 3], TemplateSearch: [5, 5], TemplateServerError: [1, 1], TemplateSessionExpired: [2, 2], TemplateSettings: [4, 4], TemplateSignIn: [2, 2], TemplateStates: [0, 0], TextField: [10, 14], Textarea: [6, 6], TimePicker: [2, 2] };
  const unlisted = cards.filter((c) => !WANT[c]), gone = Object.keys(WANT).filter((c) => !cards.includes(c));
  check('BL-103', `the cards with a field are those of the table: ${cards.length}`, !unlisted.length && !gone.length, { todo: 'update WANT in behaviour.test.ts', unlisted, gone });
  for (const card of cards) { const p = await cardPage(card, 320, 800);
    await p.addStyleTag({ content: 'body, .pv-panel { margin: 0 !important; padding: 0 !important; border: 0 !important; } .pv-dirs { grid-template-columns: minmax(0, 1fr) !important; }' });
    for (const lang of ['ar', 'en']) {
      const got = await p.evaluate(([sel, lang]: string[]) => {
        const all = [...document.querySelectorAll<HTMLElement>(sel)].filter((e) => e.closest('[lang]')!.getAttribute('lang') === lang && !e.closest('.ak-sr-only') && e.checkVisibility({ visibilityProperty: true }));
        document.documentElement.style.fontSize = ''; const before = all.map((e) => parseFloat(getComputedStyle(e).fontSize));
        document.documentElement.style.fontSize = '200%';
        const small: string[] = [], lost: string[] = [], boxless: string[] = [];
        all.forEach((e, i) => {
          const name = `${e.className || e.tagName} "${e.textContent!.trim().slice(0, 30)}"`;
          const box = e.getBoundingClientRect();
          if (!e.checkVisibility({ visibilityProperty: true }) || box.width < 1 || box.height < 1) boxless.push(name);
          const now = parseFloat(getComputedStyle(e).fontSize);
          if (parseFloat(getComputedStyle(e).lineHeight) < now) lost.push(`${name}: its line height is below its font size`);
          if (Math.abs(now - 2 * before[i]) > 0.01) small.push(`${name}: ${before[i]} to ${now}`);
          e.scrollIntoView({ block: 'center', inline: 'nearest' });
          // a person cannot scroll a box with hidden overflow, so what scrollIntoView moved there goes back
          for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const c = getComputedStyle(a); if (c.overflowY === 'hidden') a.scrollTop = 0; if (c.overflowX === 'hidden') a.scrollLeft = 0; }
          const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
          for (let t = walk.nextNode(); t; t = walk.nextNode()) { if (!t.textContent!.trim() || t.parentElement!.closest('.ak-sr-only')) continue;
            const range = document.createRange(); range.selectNodeContents(t);
            if (![...range.getClientRects()].some((r) => r.width >= 1 && r.height >= 1) || !t.parentElement!.checkVisibility({ visibilityProperty: true, opacityProperty: true })) boxless.push(`${name}: its words`);
            for (const r of range.getClientRects()) { if (r.width < 1) continue;
              let out = r.left < -0.5 || r.right > innerWidth + 0.5 || r.bottom + scrollY < 0;
              for (let a: HTMLElement | null = t.parentElement; a && a !== document.body; a = a.parentElement) { const c = getComputedStyle(a), k = a.getBoundingClientRect();
                if (/hidden|clip/.test(c.overflowX) && (r.left < k.left - 0.5 || r.right > k.right + 0.5)) out = true;
                if (/hidden|clip/.test(c.overflowY) && (r.top < k.top - 2 || r.bottom > k.bottom + 2)) out = true; }
              const over = [0.1, 0.5, 0.9].map((f) => document.elementFromPoint(r.left + r.width * f, r.top + r.height / 2)).find((h) => h && !e.contains(h) && !h.contains(e));
              if (out || over) lost.push(`${name}: ${out ? 'cut' : `under ${over!.tagName}.${over!.className}`}`); } }
        });
        document.documentElement.style.fontSize = '';
        return { count: all.length, small, boxless, lost: [...new Set(lost)] };
      }, [SEL, lang]);
      const want = WANT[card]?.[lang === 'ar' ? 0 : 1];
      check('BL-103', `${card}, ${lang}, 320 px: it shows its ${want} field texts`, got.count === want, { todo: 'update WANT in behaviour.test.ts', shows: got.count, want });
      check('BL-103', `${card}, ${lang}, 320 px with 200% text: each of them and its words still show`, !got.boxless.length, { wrong: got.boxless.length, first: got.boxless.slice(0, 4) });
      check('BL-103', `${card}, ${lang}, 320 px: the ${got.count} texts of its fields are twice as large at 200% text`, !got.small.length, { wrong: got.small.length, first: got.small.slice(0, 4) });
      check('BL-103', `${card}, ${lang}, 320 px with 200% text: no text of a field is cut or covered`, !got.lost.length, { wrong: got.lost.length, first: got.lost.slice(0, 4) });
    }
    await p.close(); } }

// ── FIT (2.0.1, BL-129): the text in every input of a card fits its box at 320, 390 and 1280 px, with 100% and 200% text, in both languages.
//    The pages get the fonts of a product; without them the widths would be those of a font of the machine.
//    fit-kept.json holds, per card, how many inputs are measured at each width and size, and what stays cut: by language and field, at which "width/size", by how many px.
//    A person writes a change there after reading it: a run that differs leaves what it found in a file and names it.
{ type Kept = { measured: Record<string, number>; cut: Record<string, Record<string, Record<string, number>>> };
  const kept: Kept = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'fit-kept.json'), 'utf8'));
  const found: Kept = { measured: {}, cut: {} }; let differs = false;
  const FOUND = join(tmpdir(), 'ak-fit-found.json'), GROWS = 2; // px that a named cut may grow by before it fails
  const cards = readdirSync(join(DS, 'components')).filter((c) => { try { return read(`components/${c}/preview.html`).includes('<input'); } catch { return false; } }).sort();
  const gone = Object.keys(kept.measured).filter((c) => !cards.includes(c));
  check('FIT', `every card of fit-kept.json is there: ${cards.length} cards have inputs`, !gone.length, { gone });
  for (const card of cards) {
    const p = await browser.newPage({ viewport: { width: 1280, height: 844 }, reducedMotion: 'reduce' });
    await p.route('http://ds.test/**', (route: any) => { const path = new URL(route.request().url()).pathname.replace(/^\/assets\/fonts\//, '/exports/fonts/');
      if (path.endsWith('.woff2')) return route.fulfill({ contentType: 'font/woff2', body: readFileSync(join(DS, path)) });
      const body = path === '/exports/fonts/font-face.css' ? read(path).replaceAll('font-display: optional', 'font-display: block') : path === '/components/bundle.css' ? read(path).replace(/@font-face\s*\{[^}]*\}\n?/g, '') : read(path);
      return route.fulfill({ contentType: path.endsWith('.css') ? 'text/css' : 'text/html; charset=utf-8', body }); });
    await p.goto(`http://ds.test/components/${card}/preview.html`);
    for (const f of ['exports/fonts/font-face.css', 'tokens.css', 'components/bundle.css']) await p.addStyleTag({ url: `http://ds.test/${f}` });
    await p.addStyleTag({ content: '.pv-dirs { grid-template-columns: minmax(0, 1fr) !important; }' }); // one panel under the other, each as wide as the screen
    await p.evaluate(() => document.fonts.ready);
    const counts: Record<string, number> = {}, narrow: string[] = [], cut: Record<string, Record<string, number>> = {};
    for (const width of [320, 390, 1280]) { await p.setViewportSize({ width, height: 844 });
      for (const size of [100, 200]) { const at = `${width}/${size}`;
        const got: { n: number; narrow: string[]; cut: [string, number][] } = await p.evaluate((size: number) => { document.documentElement.style.fontSize = `${size}%`;
          const span = document.createElement('span'), narrow: string[] = [], cut: [string, number][] = [], seen: Record<string, number> = {}; let n = 0; document.body.append(span);
          const inputs = [...document.querySelectorAll('input')].filter((i) => ['text', 'tel', 'email', 'url', 'search', 'password', 'number'].includes(i.type));
          const langOf = (i: Element) => i.closest('[lang]')!.getAttribute('lang')!, english = inputs.filter((i) => langOf(i) === 'en'), place: Record<string, number> = {};
          for (const i of inputs) {
            // the name of the field, in English for both languages: what labels the input at the same place of the English panel. Two of one name are counted in
            // the order of the page, the hidden ones too
            const lang = langOf(i), at = (place[lang] = (place[lang] ?? 0) + 1) - 1, twin = english[at] ?? i;
            const label = (twin.labels?.[0]?.textContent || twin.getAttribute('aria-label') || twin.placeholder || twin.id).trim().replace(/\s+/g, ' ').slice(0, 60);
            const base = `${lang} | ${label}`; seen[base] = (seen[base] ?? 0) + 1;
            const field = seen[base] > 1 ? `${base} #${seen[base]}` : base;
            const text = i.value || i.placeholder;
            if (!text || !i.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue; // hidden is left out by its visibility, never by its width
            const s = getComputedStyle(i), room = Math.floor(i.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight)); n++;
            if (room < parseFloat(s.fontSize)) { narrow.push(`${field}: ${room} px`); continue; } // not as wide as one letter is high
            span.style.cssText = 'position: absolute; visibility: hidden; white-space: pre; top: 0; left: 0';
            const look = i.value ? s : getComputedStyle(i, '::placeholder');
            for (const k of ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'letterSpacing', 'fontVariantNumeric', 'fontFeatureSettings'] as const) span.style[k] = look[k];
            span.textContent = i.type === 'password' && i.value ? '•'.repeat(i.value.length) : text; span.dir = 'auto'; // an empty password field shows its placeholder
            const over = Math.ceil(span.getBoundingClientRect().width) - room;
            if (over > 1) cut.push([field, over]);
          }
          span.remove(); return { n, narrow, cut }; }, size);
        counts[at] = got.n; narrow.push(...got.narrow.map((x) => `${at}: ${x}`));
        for (const [field, over] of got.cut) (cut[field] ??= {})[at] = over;
      } }
    await p.close();
    const want = kept.measured[card], here = kept.cut[card] ?? {}, numbers = Object.values(counts);
    found.measured[card] = numbers[0]; if (Object.keys(cut).length) found.cut[card] = cut;
    const counted = numbers.every((v) => v === want);
    check('FIT', `${card}: ${want} inputs are measured at each width and size`, counted, { counts, want: want ?? 'a new card: give it its line in fit-kept.json', found: FOUND });
    check('FIT', `${card}: every visible input with a text has room for it to show`, !narrow.length, narrow.slice(0, 6));
    const wrong: string[] = [];
    for (const field of new Set([...Object.keys(cut), ...Object.keys(here)])) for (const at of new Set([...Object.keys(cut[field] ?? {}), ...Object.keys(here[field] ?? {})])) {
      const now = cut[field]?.[at], was = here[field]?.[at];
      if (was === undefined) wrong.push(`new: ${field} at ${at}, ${now} px`);
      else if (now === undefined) wrong.push(`fits now, take it out: ${field} at ${at}`);
      else if (now > was + GROWS) wrong.push(`grown: ${field} at ${at}, ${was} to ${now} px`);
    }
    check('FIT', `${card}: no input cuts its text but where fit-kept.json names it, and by no more than ${GROWS} px above that`, !wrong.length, { wrong: wrong.length, first: wrong.slice(0, 4), found: FOUND });
    differs ||= !counted || wrong.length > 0;
  }
  if (differs) writeFileSync(FOUND, `${JSON.stringify(found, null, 1)}\n`); }

// ── LOW (2.0.1): on a low screen the popups that scroll keep a scroll padding. Without it Firefox leaves a control that gets the focus mostly out of sight
//    (seen at 320 × 256 px with 200% text); Chromium does not, so the rule is checked here and the sight of the control was checked in Firefox by hand
for (const [width, height, low] of [[320, 256, true], [1280, 800, false]] as const) {
  const p = await page('ak-default.css', '<div class="ak-actionsheet">a</div><div class="ak-calpop" popover>b</div><div class="ak-filterpanel" popover>c</div>', 'data-theme="light"', {}, width);
  await p.setViewportSize({ width, height });
  const got: string[] = await p.evaluate(() => ['.ak-actionsheet', '.ak-calpop', '.ak-filterpanel'].map((s) => getComputedStyle(document.querySelector(s)!).scrollPaddingTop));
  if (low) check('LOW', `${width} × ${height}: the action sheet, the calendar and the filter panel have a scroll padding`, got.every((v) => v === '30%'), got);
  else check('LOW', `${width} × ${height}: the calendar and the filter panel have none`, got[1] === 'auto' && got[2] === 'auto', got);
  await p.close();
}

console.log(`chromium ${browser.version()}; ${ran} checks, failed: ${failed}`); await browser.close(); process.exit(failed ? 1 : 0);
