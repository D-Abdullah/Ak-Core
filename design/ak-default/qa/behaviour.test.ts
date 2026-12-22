// AK Default — behaviour tests in Chromium for things that no card shows (1.0.1, RC101-01, 02, 04 and 05). `npm run qa` runs them after run.ts.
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
const looks = (p: any): Promise<string[]> => p.evaluate((names: string[]) => { const probes = [...document.querySelectorAll<HTMLElement>('.b > i')]; const out = probes.map(() => '');
  for (const n of names) { const shadow = n.startsWith('--elevation'); for (const e of probes) { e.style.color = shadow ? '' : `var(${n})`; e.style.boxShadow = shadow ? `var(${n})` : ''; } probes.forEach((e, i) => { const s = getComputedStyle(e); out[i] += `${n}=${shadow ? s.boxShadow : s.color};`; }); } return out; }, PROBES);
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

// ── RC101-05: a scrolling dialog body needs its own tab stop when Tab reaches nothing in it. Chromium 132 and later add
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
  for (const f of ['source/docs.ts', 'components/Dialog/README.md']) { const t = read(f); check('RC101-05', `${f} names the controls that Tab does not reach`, /can scroll[^:]*Tab reaches nothing[^:]*disabled[^:]*tabindex="-1"/.test(t) && !/has no control in it/.test(t), t.match(/A body that can scroll[^:]*/)?.[0]); } }

console.log(`chromium ${browser.version()}; ${ran} checks, failed: ${failed}`); await browser.close(); process.exit(failed ? 1 : 0);
