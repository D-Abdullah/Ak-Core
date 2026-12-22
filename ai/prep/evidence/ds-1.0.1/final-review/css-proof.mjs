// Browser proof of the CSS, card and brand fixes of the final review. usage: node css-proof.mjs <design/ak-default> <package.json of a folder with playwright installed>
// Run it on the tree before the fixes too: there it must fail.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
const DS = resolve(process.argv[2]);
const { chromium } = createRequire(resolve(process.argv[3]))('playwright');
const css = ['exports/ak-default.css', 'exports/ak-components.css', 'exports/brands/demo-aubergine.css'].map((f) => readFileSync(resolve(DS, f), 'utf8')).join('\n').replace(/@import[^;]+;/g, '');
const browser = await chromium.launch(); let bad = 0;
const check = (id, name, ok, got) => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} ${id} ${name}${ok ? '' : ` (got ${JSON.stringify(got)})`}`); };
const open = async (body, { attrs = 'data-theme="light"', width = 1280, ...media } = {}) => { const page = await browser.newPage({ viewport: { width, height: 800 } }); await page.emulateMedia({ reducedMotion: 'reduce', ...media });
  await page.setContent(`<!doctype html><html lang="en" ${attrs}><head><style>${css}</style></head><body>${body}</body></html>`); return page; };

// 01 closed overlays
{ const p = await open('<dialog id="a" class="ak-sheet" popover="manual">x</dialog><dialog id="b" class="ak-sheet" popover="manual">x</dialog><dialog id="c" class="ak-sheet" popover="manual">x</dialog>');
  const r = await p.evaluate(() => { document.getElementById('a').showPopover(); document.getElementById('b').show(); return ['a', 'b', 'c'].map((i) => getComputedStyle(document.getElementById(i)).display !== 'none').join(); });
  check('P2-CSS-01', 'a dialog shown as a popover and a popover opened as a dialog are visible, a closed one is not', r === 'true,true,false', r); await p.close(); }

// 02 the Slider card: two thumbs 22 px apart overlap (their boxes are 24 px)
{ const p = await browser.newPage({ viewport: { width: 1280, height: 800 } }); await p.setContent(readFileSync(resolve(DS, 'components/Slider/preview.html'), 'utf8').replace('</head>', () => `<style>${css}</style></head>`));
  const r = await p.evaluate(() => { const t = [...document.querySelectorAll('.ak-slider__track')].find((x) => x.querySelectorAll('input[type=range]').length === 2 && !x.closest('[data-ak-platform="app"]')), s = t.closest('.ak-slider'), [a, b] = t.querySelectorAll('input[type=range]');
    const w = t.getBoundingClientRect().width, set = (px) => { a.step = b.step = 'any'; const span = a.max - a.min; a.value = String(+a.min + span * 0.4); b.value = String(+a.value + span * px / (w - 24)); a.dispatchEvent(new Event('input', { bubbles: true })); return s.hasAttribute('data-ak-thumbs-met'); };
    s.style.setProperty('--ak-hit', '0px'); return { near: set(22), far: set(40) }; });
  check('P2-CSS-02', 'thumbs whose boxes overlap are marked, others are not', r.near === true && r.far === false, r); await p.close(); }

// 06 swipe rows with one, two and three actions
for (const dir of ['ltr', 'rtl']) for (const n of [1, 2, 3]) { const btn = '<button class="ak-swipe__action" data-tone="neutral"><span>Edit</span></button>';
  const p = await open(`<div dir="${dir}" style="inline-size: 360px"><div class="ak-swipe body-md" data-open><div class="ak-swipe__row"><span class="ak-list__text"><span>Layla Hassan</span></span></div><div class="ak-swipe__actions">${btn.repeat(n)}</div></div></div>`);
  const r = await p.evaluate(() => { const row = document.querySelector('.ak-swipe__row').getBoundingClientRect(), act = document.querySelector('.ak-swipe__actions').getBoundingClientRect(), rtl = getComputedStyle(document.querySelector('.ak-swipe')).direction === 'rtl';
    const hit = [...document.querySelectorAll('.ak-swipe__action')].filter((b) => { const q = b.getBoundingClientRect(); return b.contains(document.elementFromPoint((q.left + q.right) / 2, (q.top + q.bottom) / 2)); }).length; return { gap: Math.round(rtl ? row.left - act.right : act.left - row.right), hit }; });
  check('P2-CSS-06', `${dir}, ${n} action(s): the row ends where the actions start and each action can be pressed`, r.gap === 0 && r.hit === n, r); await p.close(); }

// 07 active, focused and invalid cell in the second frozen column
for (const dir of ['ltr', 'rtl']) for (const width of [1280, 390]) { const p = await open(`<div dir="${dir}"><div class="ak-table-wrap"><table class="ak-table ak-grid" role="grid" data-frozen="2"><tbody><tr><th>1</th><td role="gridcell" id="p">a</td><td role="gridcell" id="q">a</td></tr><tr><th>1</th><td role="gridcell" tabindex="0" data-active id="x">b</td><td role="gridcell" data-active id="y">b</td></tr><tr><th>1</th><td data-invalid id="v">b</td><td data-invalid id="w">b</td></tr></tbody></table></div></div>`, { width });
  const s = (i) => p.evaluate((k) => getComputedStyle(document.getElementById(k)).boxShadow, i); const a = [await s('x'), await s('y')], v = [await s('v'), await s('w')], line = [await s('p'), await s('q')];
  await p.evaluate(() => { const y = document.getElementById('y'); y.tabIndex = 0; y.focus({ focusVisible: true }); }); const fy = await s('y'); await p.evaluate(() => document.getElementById('x').focus({ focusVisible: true })); const fx = await s('x');
  check('P2-CSS-07', `${dir}, ${width} px: active, focused and invalid look are the same in the second column as in the third`, a[0] === a[1] && a[0] !== 'none' && v[0] === v[1] && v[0] !== 'none' && fx === fy && fx !== a[0], { a, v, fx, fy });
  check('P2-CSS-07', `${dir}, ${width} px: an ordinary cell of the second column has the line only on a wide page`, (line[0] !== 'none') === (width === 1280) && line[1] === 'none', line); await p.close(); }

// P2-PRICE a pricing block with a wide switch in a narrow place
{ const p = await open(`<div style="inline-size: 200px" id="b"><section class="ak-pricing" id="s"><div class="ak-pricing__head"><h2>Plans</h2><fieldset class="ak-segmented caption" id="f">${'<label><input type="radio" name="g">Up to 150 requests</label>'.repeat(2)}</fieldset></div></section></div>`);
  const r = await p.evaluate(() => { const w = (i) => document.getElementById(i).getBoundingClientRect().width, f = document.getElementById('f'); return { head: Math.round(document.querySelector('.ak-pricing__head').getBoundingClientRect().width - w('b')), scrolls: f.scrollWidth > f.clientWidth }; });
  check('P2-PRICE', 'the head keeps the width of its place and the switch scrolls', r.head <= 0 && r.scrolls, r); await p.close(); }

// 08 high contrast and an area with its own theme
const area = (theme) => `<div ${theme ? `data-theme="${theme}"` : ''}><span class="ak-avatar" data-tone="neutral" id="a">A</span><span class="ak-avatars"><span class="ak-avatar" data-tone="neutral" id="g">A</span></span><button class="ak-cal__day" data-in-range id="d">5</button></div>`;
const edges = (p) => p.evaluate(() => { const e = (i) => { const m = /(\d+)px inset/.exec(getComputedStyle(document.getElementById(i)).boxShadow); return m ? +m[1] : 0; }; return [e('a'), e('g'), ((s) => (s.outlineStyle === 'none' ? 0 : parseFloat(s.outlineWidth)))(getComputedStyle(document.getElementById('d')))].join(); });
for (const [root, theme, contrast, want] of [['data-theme="hc"', '', 'no-preference', '1,1,1'], ['data-theme="hc-dark"', '', 'no-preference', '1,1,1'], ['', '', 'more', '1,1,1'], ['data-theme="light"', '', 'more', '0,0,0'], ['data-theme="light"', '', 'no-preference', '0,0,0'], ['data-theme="hc"', 'light', 'no-preference', '0,0,0'], ['data-theme="hc-dark"', 'dark', 'no-preference', '0,0,0'], ['', 'dark', 'more', '0,0,0'], ['data-theme="light"', 'hc', 'no-preference', '1,1,1']]) {
  const p = await open(area(theme), { attrs: root, contrast }); const r = await edges(p); check('P2-CSS-08', `root ${root || 'without a theme'}, area ${theme || 'none'}, contrast ${contrast}: edges ${want}`, r === want, r); await p.close(); }

// R3-03 the nearest theme decides for a brand element
const brand = (inner) => inner.reduceRight((h, t) => `<div data-theme="${t}">${h}</div>`, '<div data-ak-brand="demo-aubergine" id="b"><i></i></div>');
const look = (p) => p.evaluate(() => { const b = document.getElementById('b'), i = b.querySelector('i'); return ['--color-bg-canvas', '--color-text-secondary', '--color-border-default', '--elevation-3'].map((n) => { i.style.cssText = n.startsWith('--el') ? `box-shadow: var(${n})` : `color: var(${n})`; const s = getComputedStyle(i); return n.startsWith('--el') ? s.boxShadow : s.color; }).join('|'); });
const plain = {}; for (const t of ['light', 'dark', 'hc', 'hc-dark']) { const p = await open(brand([]), { attrs: `data-theme="${t}"` }); plain[t] = await look(p); await p.close(); }
check('R3-03', 'the four modes of the brand differ', new Set(Object.values(plain)).size === 4, plain);
for (const [root, inner, media, want] of [['', ['dark'], { contrast: 'more', colorScheme: 'dark' }, 'dark'], ['', ['light'], { contrast: 'more' }, 'light'], ['', ['light'], { colorScheme: 'dark' }, 'light'], ['', ['hc'], { colorScheme: 'dark' }, 'hc'], ['data-theme="dark"', ['light'], {}, 'light'], ['data-theme="hc"', ['dark'], {}, 'dark'], ['data-theme="hc-dark"', ['light'], {}, 'light'], ['data-theme="dark"', ['hc'], {}, 'hc'], ['', [], { contrast: 'more' }, 'hc'], ['', [], { contrast: 'more', colorScheme: 'dark' }, 'hc-dark'], ['', [], { colorScheme: 'dark' }, 'dark']]) {
  const p = await open(brand(inner), { attrs: root, ...media }); const r = await look(p); check('R3-03', `root ${root || 'without a theme'}, areas ${inner.join(' > ') || 'none'}, system ${JSON.stringify(media)}: ${want}`, r === plain[want], { r, want: plain[want] }); await p.close(); }
console.log(`chromium ${browser.version()}; failed: ${bad}`);
await browser.close(); process.exit(bad ? 1 : 0);
