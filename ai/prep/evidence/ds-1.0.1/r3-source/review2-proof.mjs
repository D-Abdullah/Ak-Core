// Proofs for the second-model review of the round-3 fixes (F1 to F3, F5 to F7). F4 is proved by the cases P2-12a and P2-12b of qa/negative.test.ts.
// Usage: node review2-proof.mjs <ds dir> <ds dir of commit a5e0757, the reference> <package.json with playwright>
import { createRequire } from 'node:module'; import { existsSync, readFileSync } from 'node:fs'; import { join, resolve } from 'node:path';
const D = resolve(process.argv[2]), R = resolve(process.argv[3]); const { chromium } = createRequire(resolve(process.argv[4]))('playwright');
const rd = (d, p) => readFileSync(join(d, p), 'utf8'), sheet = (d, f = 'exports/ak-default.css') => rd(d, f) + rd(d, 'exports/ak-components.css');
const b = await chromium.launch(); let n = 0, bad = 0;
const ok = (id, pass, what, got = '') => { n++; if (!pass) bad++; console.log(`${pass ? 'PASS' : 'FAIL'} ${id} ${what}${got === '' ? '' : `: ${got}`}`); };
const open = async (css, body, { html = '', w = 1280, ...o } = {}) => { const x = await b.newContext({ viewport: { width: w, height: 900 }, ...o }); const p = await x.newPage();
  await p.setContent(`<!doctype html><html lang="en" ${html}><head><style>${css}</style><style>*{transition:none!important;animation:none!important}</style></head><body>${body}</body></html>`); return p; };
const done = (p) => p.context().close(), MODES = ['light', 'dark', 'hc', 'hc-dark'];

// F1: native disabled and busy looks like busy, as on a5e0757; aria-disabled="true" and busy does not change
const SVG = '<svg class="ak-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 12h16"/></svg>', ST = ['', 'data-ak-state="hover"', 'data-ak-state="active"', 'aria-pressed="true"'];
const btn = (c, v, x) => (d) => `<button type="button" class="${c}" data-variant="${v}" ${x} aria-busy="true" ${d}>${SVG}<span>Save</span></button>`;
const base = [...['primary', 'secondary', 'ghost', 'destructive', 'link'].flatMap((v) => ST.map((x) => [`btn ${v} ${x}`, btn('ak-btn', v, x)])), ...['ghost', 'secondary'].flatMap((v) => ST.map((x) => [`iconbtn ${v} ${x}`, btn('ak-iconbtn', v, x)])),
  ...['true', 'false'].flatMap((a) => [[`group pressed=${a}`, (d) => `<div class="ak-btngroup">${btn('ak-btn', 'ghost', `aria-pressed="${a}"`)(d)}</div>`], [`switch ${a}`, (d) => `<button type="button" class="ak-switch" role="switch" aria-checked="${a}" aria-busy="true" ${d}><span class="ak-switch__track"><span class="ak-switch__thumb"></span></span>Sound</button>`]])];
const cases = [...base, ...['ak-bulkbar', 'ak-banner', 'ak-ctaband'].flatMap((c) => base.map(([k, g]) => [`${c} ${k}`, (d) => `<div class="${c}">${g(d)}</div>`]))];
for (const [mode, fc] of [...MODES.map((m) => [m, 'none']), ['light', 'active']]) { const look = async (dir, d, set) => { const p = await open(sheet(dir), `<fieldset ${set ? 'disabled' : ''}>${cases.map(([, g]) => `<div data-case>${g(d)}</div>`).join('')}</fieldset>`, { html: `data-theme="${mode}"`, forcedColors: fc });
    const r = await p.evaluate(() => [...document.querySelectorAll('[data-case]')].map((c) => [...c.querySelectorAll('button, button *')].map((e) => { const s = getComputedStyle(e); return [e.textContent.trim() || e.closest('svg') ? s.color : 'no text', s.backgroundColor, parseFloat(s.borderTopWidth) ? s.borderTopColor : 'no border', s.borderTopWidth, s.boxShadow, s.cursor].join(' '); }).join('|'))); await done(p); return r; };
  const name = `${mode}${fc === 'active' ? ' forced colours' : ''}`, cmp = (x, y) => { const m = cases.filter((_, i) => x[i] !== y[i]).map(([k]) => k.trim()); return [!m.length, `${m.length} of ${cases.length}${m.length ? `, e.g. ${m.slice(0, 3).join(', ')}` : ''}`]; };
  const busy = await look(D, ''); ok('F1', ...((r) => [r[0], `${name}: disabled attribute and busy, cases that do not look busy`, r[1]])(cmp(await look(D, 'disabled'), busy)));
  ok('F1', ...((r) => [r[0], `${name}: fieldset disabled and busy, cases that do not look busy`, r[1]])(cmp(await look(D, '', true), busy)));
  // two intended differences from a5e0757 are left out: P2-CSS-01 (pressed on a bar) and P2-CSS-02 (pressed and disabled in forced colours)
  const same = cmp((await look(D, 'aria-disabled="true"')).map((v, i) => (fc === 'active' && /pressed="?true/.test(cases[i][0]) ? '' : v)), (await look(R, 'aria-disabled="true"')).map((v, i) => (fc === 'active' && /pressed="?true/.test(cases[i][0]) ? '' : v))); ok('F1', same[0], `${name}: aria-disabled and busy, cases that changed since a5e0757`, same[1]); }

// F2: an override on :root reaches an area with its own theme wherever it did on a5e0757, except where the migration row says so
const OV = { 'semantic colour': '--color-action-primary-bg', component: '--button-primary-bg', shadow: '--elevation-2', border: '--border-width-control' };
const reach = async (dir, outer, inner, os) => { const p = await open(sheet(dir) + `:root{--color-action-primary-bg:rgb(255,0,0);--button-primary-bg:rgb(255,0,0);--elevation-2:0 0 1px rgb(255,0,0);--border-width-control:7px}`, `<div data-theme="${inner}" id="c"></div>`, { html: outer ? `data-theme="${outer}"` : '', ...os });
  const r = await p.evaluate((ov) => { const s = getComputedStyle(document.querySelector('#c')); return Object.entries(ov).filter(([, v]) => /255|7px/.test(s.getPropertyValue(v))).map(([k]) => k); }, OV); await done(p); return r; };
const OSS = [['', {}], ['OS dark', { colorScheme: 'dark' }], ['OS contrast', { contrast: 'more' }], ['OS dark and contrast', { colorScheme: 'dark', contrast: 'more' }]];
const OUTER = [...MODES.map((m) => [m, m, {}]), ...OSS.map(([k, o]) => [k || 'no theme', '', o])];
for (const [name, outer, os] of OUTER) for (const inner of MODES) { const was = await reach(R, outer, inner, os), now = await reach(D, outer, inner, os), lost = was.filter((x) => !now.includes(x));
  const hcOut = /hc|contrast/.test(name), dark = /dark/i.test(name), hcIn = /hc/.test(inner); // the documented limits
  const may = [...(hcOut && !hcIn ? ['semantic colour', 'component', 'border'] : []), ...((hcOut || dark) && inner === 'light' ? ['shadow'] : []), ...(hcIn && inner !== outer ? ['component'] : [])];
  ok('F2', lost.every((x) => may.includes(x)), `${inner} inside ${name}: overrides on :root that no longer arrive, beyond the migration row`, lost.filter((x) => !may.includes(x)).join(', ') || `none${lost.length ? ` (documented: ${lost.join(', ')})` : ''}`); }
{ const brand = (d) => rd(d, 'exports/brands/demo-aubergine.css'), shadow = async (d, inner) => { const p = await open(sheet(d) + brand(d), `<div data-ak-brand="demo-aubergine"><div data-theme="${inner}" id="c"></div></div>`); const r = await p.evaluate(() => getComputedStyle(document.querySelector('#c')).getPropertyValue('--elevation-2')); await done(p); return r; };
  for (const inner of ['light', 'dark']) ok('F2', (await shadow(D, inner)) === (await shadow(R, inner)), `${inner} area inside a brand: shadow as on a5e0757`); }
// and every area still has all values of its mode: three levels, and under each OS setting
const VARS = [...new Set([...rd(D, 'tokens.css').matchAll(/^\s*(--(?:color|button|input|card|signature|elevation)-[a-z0-9-]+)\s*:/gm)].map((m) => m[1]))];
const values = (p) => p.evaluate((vars) => { const e = document.querySelector('#c'); return vars.map((v) => { const i = document.createElement('i'); if (/elevation/.test(v)) i.style.boxShadow = `var(${v})`; else i.style.backgroundColor = `var(${v})`; e.append(i); const s = getComputedStyle(i), r = /elevation/.test(v) ? s.boxShadow : s.backgroundColor; i.remove(); return r; }).concat((() => { const i = document.createElement('i'); i.style.border = 'var(--border-width-control) solid'; e.append(i); const r = getComputedStyle(i).borderTopWidth; i.remove(); return r; })()).join(); }, VARS);
for (const f of ['exports/ak-default.css', 'exports/ak-default-fallback.css'].filter((x) => existsSync(join(D, x)))) { const css = sheet(D, f), want = {}; for (const m of MODES) { const p = await open(css, '<div id="c"></div>', { html: `data-theme="${m}"` }); want[m] = await values(p); await done(p); }
  const wrong = []; for (const x of MODES) for (const y of MODES) for (const z of MODES) { const p = await open(css, `<div data-theme="${y}"><div data-theme="${z}" id="c"></div></div>`, { html: `data-theme="${x}"` }); if ((await values(p)) !== want[z]) wrong.push(`${z} in ${y} in ${x}`); await done(p); }
  ok('F2', !wrong.length, `${f}: 64 chains of three modes with a wrong value`, wrong.length ? `${wrong.length}, e.g. ${wrong[0]}` : '0');
  const os = []; for (const [k, o] of OSS) for (const plat of ['', 'data-ak-platform="web"']) for (const z of MODES) { const p = await open(css, `<div data-theme="${z}" id="c"></div>`, { html: plat, ...o }); if ((await values(p)) !== want[z]) os.push(`${z}, ${k || 'OS default'} ${plat}`); await done(p); }
  ok('F2', !os.length, `${f}: 32 areas on a page that follows the OS, with a wrong value`, os.length ? `${os.length}, e.g. ${os[0]}` : '0'); }

// F3: a control with an enabled and a disabled field is not disabled; with only disabled fields it is
for (const [mode, fc] of [...MODES.map((m) => [m, 'none']), ['light', 'active']]) { const c = (a, z, x = '') => `<div class="ak-control ak-phone" ${x}><select ${a}><option>+00</option></select><input ${z}></div>`;
  const p = await open(sheet(D), c('', '') + c('disabled', '') + c('', 'disabled') + c('disabled', 'disabled', 'data-disabled') + c('disabled', 'disabled'), { html: `data-theme="${mode}"`, forcedColors: fc });
  const r = await p.evaluate(() => [...document.querySelectorAll('.ak-control')].map((e) => { const s = getComputedStyle(e); return [s.backgroundColor, s.borderTopColor, s.color, s.cursor].join(' '); })); ok('F3', r[1] === r[0] && r[2] === r[0] && r[4] === r[3] && r[3] !== r[0], `${mode}${fc === 'active' ? ' forced colours' : ''}: one of two fields disabled looks enabled, both look disabled`); await done(p); }

// F5: the second line of an open swipe row wraps from 400 px, as on a5e0757
for (const w of [399, 400, 600]) { const p = await open(sheet(D), '<div class="ak-swipe" data-open><div class="ak-swipe__row"><span class="ak-list__text"><span>Name</span><span class="caption">Team</span></span></div></div>', { w }); const r = await p.evaluate(() => getComputedStyle(document.querySelector('.caption')).whiteSpace); ok('F5', r === (w < 400 ? 'nowrap' : 'normal'), `${w} px: white-space of the second line`, r); await done(p); }

// F6: the claim of the migration row, and why min-inline-size: 0 is not the fix: in a flex row it lets the buttons be clipped
{ const st = '<div class="ak-control ak-numstep"><button type="button">-</button><input value="12"><button type="button">+</button></div>'; const run = async (style, extra = '') => { const p = await open(sheet(D) + extra, `<div style="inline-size: 144px; ${style}">${st}${/flex/.test(style) ? '<span>A long text beside the stepper in the same row</span>' : ''}</div>`, { html: 'data-ak-platform="app"' }); const r = await p.evaluate(() => { const s = document.querySelector('.ak-numstep').getBoundingClientRect(); return { stepper: Math.round(s.width), shown: [...document.querySelectorAll('button')].every((e) => e.getBoundingClientRect().right <= s.right + 0.5) }; }); await done(p); return r; };
  for (const s of ['', 'display: grid; grid-template-columns: minmax(0, 1fr)']) { const r = await run(s); ok('F6', r.stepper <= 144 && r.shown, `144 px, ${s || 'block'}`, JSON.stringify(r)); }
  console.log(`INFO F6 grid with an auto column: ${JSON.stringify(await run('display: grid'))}; flex row with a long text: ${JSON.stringify(await run('display: flex'))}; the same with min-inline-size: 0: ${JSON.stringify(await run('display: flex', '.ak-numstep{min-inline-size:0}'))}`);
  ok('F6', /\| NumberStepper in a narrow place \|.*minmax\(0, 1fr\)/.test(rd(D, 'governance/migration.md')), 'the migration row names the grid column'); }
ok('F7', !/There is no fallback \|/.test(rd(D, 'governance/migration.md')), 'the browser row does not say that there is no fallback');
await b.close(); console.log(`${bad} of ${n} checks fail`); process.exit(bad ? 1 : 0);
