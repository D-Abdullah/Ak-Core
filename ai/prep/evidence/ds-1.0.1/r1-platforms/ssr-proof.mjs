// Hydration proof for the Angular kit. @angular/platform-server is not installed, so the "server" is a first Chromium page: Angular runs there
// with ngServerMode = true and PLATFORM_ID "server", Angular's own ɵannotateForHydration marks the result, and the markup, the transfer state
// and Angular's own event-dispatch script are put together as platform-server does. A second page without any of that state then hydrates it
// with withIncrementalHydration and withEventReplay. This is an emulation of the server render, not platform-server itself.
// usage: node ssr-proof.mjs <distDir> <platforms/angular> <package.json of a folder with playwright installed> [platforms/README.md whose advice for a link is tested]
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { kit, serve } from './ng-server.mjs';
const NM = resolve(process.argv[3], 'node_modules');
const { chromium } = createRequire(resolve(process.argv[4]))('playwright');
const { imports, files } = kit(process.argv[2], NM);
const readme = readFileSync(process.argv[5] ?? resolve(process.argv[3], '../README.md'), 'utf8');
const contract = readFileSync(resolve(NM, '@angular/core/event-dispatch-contract.min.js'), 'utf8');
const BUTTONS = '<button akButton id="p" (pressed)="n.p = n.p + 1"><span>p</span></button><button akButton id="b" [busy]="true" (click)="n.bc = n.bc + 1" (pressed)="n.bp = n.bp + 1">b</button><button akButton id="m" (click)="n.mc = n.mc + 1" (pressed)="n.mp = n.mp + 1">m</button>';
// R3: anchors without href. d is switched off, e only in the browser, a works, o has its own attributes, u gets an href later
const ANCHORS = '<a akButton id="d" aria-disabled="true" (click)="hit(\'dc\')" (pressed)="hit(\'dp\')">d</a><a akButton id="e" [attr.aria-disabled]="server ? null : \'true\'" (click)="hit(\'ec\')" (pressed)="hit(\'ep\')">e</a><a akButton id="a" (click)="hit(\'ac\')" (pressed)="hit(\'ap\')">a</a><a akButton id="o" role="link" tabindex="0" (pressed)="hit(\'op\')">o</a><a akButton id="u" [attr.href]="href()">u</a><a akButton id="r" href="#r">r</a>';
const FIELDS = '<ak-text-field label="Deferred" hint="H" error="X" /><ak-checkbox label="DefCheck" hint="H" />';
const app = String.raw`
import '@angular/compiler';
import { Component, signal, TransferState, APP_ID, PLATFORM_ID, inject, ɵannotateForHydration } from '@angular/core';
import { bootstrapApplication, platformBrowser, provideClientHydration, withEventReplay, withIncrementalHydration } from '@angular/platform-browser';
import * as K from 'kit';
const BUTTONS = ${JSON.stringify(BUTTONS)}, FIELDS = ${JSON.stringify(FIELDS)}, ANCHORS = ${JSON.stringify(ANCHORS)};
const T = {
  ids: '@defer (hydrate on interaction) { <div id="block">' + FIELDS + '</div> } @if (extra()) { <ak-text-field label="Eager" hint="E" error="Y" /><ak-checkbox label="EagerCheck" hint="E" /> }',
  replay: BUTTONS,
  anchors: ANCHORS,
  off: '<button akButton id="q" [disabled]="server">q</button><button akButton id="s" [disabled]="true">s</button><button akButton id="t" aria-disabled="true" [disabled]="server">t</button><button akIconButton label="i" id="i" [disabled]="server">i</button>',
  // RC101-02: a busy link before hydration, as it was documented (disabled) and as it is now (no href, aria-disabled)
  links: '<a akButton id="x" [busy]="true" [attr.disabled]="server ? \'\' : null" href="#x" (click)="hit(\'xc\')">x</a><a akButton id="y" [busy]="server" [attr.href]="server ? null : \'#y\'" [attr.aria-disabled]="server ? \'true\' : null" (click)="hit(\'yc\')" (pressed)="hit(\'yp\')">y</a>',
  // RC101-R2-05: only the recommended unavailable link; the same with pointer-events: none until it may be used; and the smallest case, plain Angular without the kit
  only: '<a akButton id="y" [attr.href]="server ? null : \'#y\'" [attr.aria-disabled]="server ? \'true\' : null" (click)="hit(\'yc\')" (pressed)="hit(\'yp\')">y</a>',
  onlyNoPointer: '<a akButton id="y" [style.pointer-events]="server ? \'none\' : null" [attr.href]="server ? null : \'#y\'" [attr.aria-disabled]="server ? \'true\' : null" (click)="hit(\'yc\')" (pressed)="hit(\'yp\')">y</a>',
  plain: '<a id="y" [attr.href]="server ? null : \'#y\'" (click)="hit(\'yc\')">y</a><a id="v" href="#v" (click)="hit(\'vc\')">v</a>',
  anchorsBlock: '@defer (hydrate on interaction) { <div>' + ANCHORS + '</div> }',
  block: '@defer (hydrate on interaction) { <div>' + BUTTONS + '</div> }',
};
const server = !!globalThis.ngServerMode;
const run = async (name) => {
  const C = class { constructor() { this.n = { p: 0, bc: 0, bp: 0, mc: 0, mp: 0 }; this.extra = signal(false); this.href = signal(null); this.server = server; this.hits = {}; window.h = this; } hit(k) { this.hits[k] = (this.hits[k] ?? 0) + 1; } };
  const Cmp = Component({ selector: 'x-app', template: T[name], imports: [K.AkButton, K.AkIconButton, K.AkTextField, K.AkCheckbox] })(C) ?? C;
  const providers = [provideClientHydration(withEventReplay(), withIncrementalHydration()), ...(server ? [{ provide: PLATFORM_ID, useValue: 'server' }] : [])];
  const a = window.app = await bootstrapApplication(Cmp, { providers }, server ? { platformRef: platformBrowser() } : undefined); await a.whenStable(); return a;
};
window.render = async (name) => {
  document.body.prepend(document.createComment('nghm'), document.createElement('x-app')); const a = await run(name);
  const ev = ɵannotateForHydration(a, document);
  return { body: document.querySelector('x-app').outerHTML, state: a.injector.get(TransferState).toJson(), regular: [...ev.regular], capture: [...ev.capture] };
};
window.hydrate = run;
// a second application in the same document, rendered in the browser only
window.second = async (id) => { const C = class {}; const Cmp = Component({ selector: 'x-two', template: FIELDS, imports: [K.AkTextField, K.AkCheckbox] })(C) ?? C; document.body.append(document.createElement('x-two')); window.two = await bootstrapApplication(Cmp, { providers: [{ provide: APP_ID, useValue: id }] }); await two.whenStable(); };
window.ready = true;`;
const map = `<script type="importmap">${JSON.stringify({ imports })}</script>`; const mod = '<script type="module" src="/app.js"></script>';
const pages = new Map([['/app.js', ['text/javascript', app]], ['/server', ['text/html', `<!doctype html><html><head><script>globalThis.ngServerMode = true</script>${map}</head><body>${mod}</body></html>`]]]);
const { server, origin } = await serve(files, pages);
const browser = await chromium.launch(); let bad = 0;
let limits = 0; const limit = (id, name) => { limits++; console.log(`LIMIT ${id} ${name}`); }; // not a pass: what the platform itself does, shown without the kit in the same run
const check = (id, name, ok, got) => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} ${id} ${name}${ok ? '' : ` (got ${JSON.stringify(got)})`}`); };
async function hydrated(name) {
  const s = await browser.newPage(); const log = []; s.on('pageerror', (e) => log.push(e.message)); await s.goto(origin + '/server');
  await s.waitForFunction(() => window.ready, null, { timeout: 15000 }).catch(() => { throw new Error('server page: ' + log.join(' | ')); });
  const r = await s.evaluate((n) => window.render(n), name); await s.close();
  const esc = r.state.replace(/</g, '\\u003C');
  pages.set('/' + name, ['text/html', `<!doctype html><html><head>${map}</head><body><!--nghm--><script>${contract}</script><script>window.__jsaction_bootstrap(document.body,"ng",${JSON.stringify(r.regular)},${JSON.stringify(r.capture)});</script>${r.body}<script id="ng-state" type="application/json">${esc}</script>${mod}</body></html>`]);
  const p = await browser.newPage(); p.errors = []; p.on('pageerror', (e) => p.errors.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' || /NG0/.test(m.text())) p.errors.push(m.text()); });
  await p.goto(origin + '/' + name); await p.waitForFunction(() => window.ready, null, { timeout: 15000 }); p.html = r.body; return p;
}
const wiring = (p) => p.evaluate(() => {
  const ids = [...document.querySelectorAll('[id^="ak"]')].map((e) => e.id); const inputs = [...document.querySelectorAll('input')]; const bad = [];
  for (const i of inputs) {
    const own = i.closest('ak-text-field, ak-checkbox'); for (const a of ['aria-labelledby', 'aria-describedby']) for (const id of (i.getAttribute(a) ?? '').split(' ').filter(Boolean)) if (!own.contains(document.getElementById(id))) bad.push(id);
    if (!i.labels.length || ![...i.labels].every((l) => l.control === i && own.contains(l))) bad.push('label of ' + i.id);
  }
  return { ids, inputs: inputs.length, unique: new Set(ids).size === ids.length, bad };
});
try {
  const p = await hydrated('ids'); await p.evaluate(() => window.hydrate('ids')); await p.evaluate(async () => { h.extra.set(true); await app.whenStable(); });
  const same = await p.evaluate(() => document.querySelector('#block input').closest('[ngb]') !== null || document.querySelector('[jsaction]') !== null);
  check('R2-P3-01', 'the server render has the deferred block, still not hydrated', /Deferred/.test(p.html) && same, p.html.slice(0, 200));
  let w = await wiring(p); check('R2-P3-01', 'server block and new client controls: unique ids, own labels and descriptions', w.inputs === 4 && w.unique && !w.bad.length, w);
  const node = await p.evaluateHandle(() => document.querySelector('#block input')); await p.locator('#block input').first().click(); await p.waitForFunction(() => !document.querySelector('[jsaction]'), null, { timeout: 5000 }).catch(() => {}); await p.evaluate(() => app.whenStable());
  w = await wiring(p); const kept = await node.evaluate((n) => n.isConnected && document.activeElement === n); check('R2-P3-01', 'after the block hydrates: the same elements, unique ids, own labels, focus kept', kept && w.inputs === 4 && w.unique && !w.bad.length && w.ids.length === 10, { kept, w });
  check('R2-P3-01', 'no console or hydration error', p.errors.length === 0, p.errors); await p.close();
  {
    const q = await hydrated('ids'); await q.evaluate(() => window.hydrate('ids')); await q.evaluate(() => window.second('s')); const w2 = await wiring(q); const waiting = await q.evaluate(() => document.querySelector('[jsaction]') !== null);
    check('R3-P3-03', "a waiting server block of the default application beside a client application with APP_ID 's': unique ids, own labels and descriptions", waiting && w2.inputs === 4 && w2.unique && !w2.bad.length, { waiting, w2 });
    check('R3-P3-03', 'the client ids keep their form', w2.ids.includes('ak-s-field-1'), w2.ids); check('R3-P3-03', 'no console or hydration error', q.errors.length === 0, q.errors); await q.close();
  }
  {
    const q = await hydrated('off'); const at = () => q.evaluate(() => ['q', 's', 't', 'i'].map((i) => document.getElementById(i).getAttribute('aria-disabled')).join()); const a = await at(); await q.evaluate(() => window.hydrate('off')); const b = await at();
    check('R3-PLAT-N1', 'disabled in the server render: marked there; after hydration only what is still disabled, and an own aria-disabled', a === 'true,true,true,true' && b === ',true,true,' && await q.locator('[data-ak-added]').count() === 0 && q.errors.length === 0, { a, b, e: q.errors }); await q.close();
  }
  {
    const q = await hydrated('links'); const press = async (id) => { await q.evaluate(() => history.replaceState(null, '', location.pathname)); await q.locator('#' + id).click({ force: true }); const a = await q.evaluate(() => location.hash); await q.evaluate(() => history.replaceState(null, '', location.pathname)); await q.locator('#' + id).evaluate((e) => e.focus()); await q.keyboard.press('Enter'); return a + '|' + await q.evaluate(() => location.hash); };
    const x = await press('x'); check('RC101-02', 'before hydration: a busy link with href and disabled opens, by pointer and by key', x === '#x|#x', x);
    const y = await press('y'); const s = await q.evaluate(() => { const e = document.getElementById('y'); return [e.getAttribute('role'), e.getAttribute('tabindex'), e.hasAttribute('href')].join(); });
    check('RC101-02', 'before hydration: a link without href and with aria-disabled="true" opens nothing and is no tab stop', y === '|' && s === 'button,,false', { y, s });
    // the advice itself: a link written as the README says must open nothing. It says either "bind disabled too" (x) or "without href" (y)
    const advice = readme.includes('A link ignores `disabled`: render it without `href`') ? 'y' : readme.includes('so bind `disabled` too where that matters') ? 'x' : 'none';
    const got = { x, y }[advice]; check('RC101-02', `before hydration: a busy link written as the README says (${{ x: 'href and disabled', y: 'no href, aria-disabled' }[advice] ?? 'no advice found'}) opens nothing`, got === '|', got ?? advice);
    // RC101-R2-05: the page that got the early activations is the one that hydrates. Each case: early activation, hydration, then one click, Enter and one more click
    const state = (p) => p.evaluate(() => { const e = document.getElementById('y'); return [e.getAttribute('role'), e.getAttribute('tabindex'), e.getAttribute('aria-disabled'), e.getAttribute('href')].join(); });
    const later = async (p, name, id = 'y') => { await p.evaluate((n) => window.hydrate(n), name); await p.waitForTimeout(500); const replayed = await p.evaluate(() => JSON.stringify(h.hits)), opened = [];
      for (const how of ['click', 'Enter', 'click']) { await p.evaluate(() => history.replaceState(null, '', location.pathname)); if (how === 'click') await p.locator('#' + id).click(); else { await p.locator('#' + id).focus(); await p.keyboard.press('Enter'); } opened.push(await p.evaluate(() => location.hash) === '#' + id); } return { replayed, opened: opened.join(), hits: await p.evaluate(() => JSON.stringify(h.hits)), errors: p.errors }; };
    const early = async (name, how, id = 'y') => { const p = await hydrated(name), e = p.locator('#' + id); if (how === 'pointer') { const b = await e.boundingBox(); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); } else if (how === 'key') { await e.evaluate((x) => x.focus()); await p.keyboard.press('Enter'); } const r = { before: await p.evaluate(() => location.hash), ...await later(p, name, id), state: id === 'y' ? await state(p) : '' }; await p.close(); return r; };
    const OPENS = 'true,true,true', STOPPED = 'false,false,false', twice = (n, ...k) => JSON.stringify(Object.fromEntries(k.map((x) => [x, n])));
    // plain Angular: a link with a (click) binding that got a click before hydration never navigates again; Dispatcher.dispatch in @angular/core/fesm2022/primitives-event-dispatch.mjs calls preventDefault for it
    const plainOff = await early('plain', 'pointer'), plainOn = await early('plain', 'pointer', 'v'), plainNone = await early('plain', 'none'); const angular = plainOff.opened === STOPPED && plainOn.opened === STOPPED && plainNone.opened === OPENS;
    check('RC101-R2-05', 'Angular 22.3.2 without the kit: after a click from before hydration a link with (click) does not navigate any more, without one it does (if this fails, Angular has changed: correct the texts)', angular, { plainOff, plainOn, plainNone });
    const same = await later(q, 'links'); check('RC101-R2-05', 'the original page, after hydration: the link is a link again', await state(q) === ',,,#y', await state(q));
    check('RC101-R2-05', 'the original page: the early click is replayed once and each later activation counts once', same.replayed === twice(1, 'yp', 'yc') && same.hits === twice(4, 'yp', 'yc'), same);
    // RC101-R3-07: the limit is allowed only for a link that got a pointer click before hydration, which its replayed callbacks confirm, beside a plain Angular link that was stopped after the same click. Every other link must open
    const opensOrLimit = (name, r, clicked) => { const stopped = clicked && angular && r.replayed === twice(1, 'yp', 'yc') && plainOff.replayed === twice(1, 'yc') && r.opened === plainOff.opened; if (stopped) limit('RC101-R2-05', `${name}: the link does NOT open after hydration, as in plain Angular`); else check('RC101-R2-05', `${name}: the link opens after hydration`, r.opened === OPENS, r); };
    opensOrLimit('the original page, both links activated early by pointer and key', same, true);
    for (const how of ['pointer', 'key', 'none']) { const r = await early('only', how), n = how === 'pointer' ? 1 : 0; const name = `only the recommended unavailable link, early activation: ${how}`;
      check('RC101-R2-05', `${name}: nothing opens before hydration, then a link again, each callback once per activation`, r.before === '' && r.state === ',,,#y' && r.replayed === (n ? twice(1, 'yp', 'yc') : '{}') && r.hits === twice(3 + n, 'yp', 'yc') && !r.errors.length, r); opensOrLimit(name, r, how === 'pointer'); }
    const calm = await early('onlyNoPointer', 'pointer'); check('RC101-R2-05', 'the way out in the README, the recommended link with pointer-events: none until it may be used: an early click is not replayed, and after hydration the link opens and counts once', calm.before === '' && calm.replayed === '{}' && calm.opened === OPENS && calm.hits === twice(3, 'yp', 'yc') && !calm.errors.length, calm);
    const said = ['../README.md', 'src/lib/ak-button.ts', '../../governance/migration.md'].filter((f) => !/`pointer-events: none`/.test(f === '../README.md' ? readme : readFileSync(resolve(process.argv[3], f), 'utf8'))); check('RC101-R2-05', 'README, class comment and migration guide name the limit and the way out', !said.length, said);
    check('RC101-02', 'no console or hydration error', q.errors.length === 0, q.errors); await q.close();
  }
  for (const name of ['anchors', 'anchorsBlock']) {
    const q = await hydrated(name); const how = name === 'anchors' ? 'whole page' : 'deferred block'; const at = (id) => q.evaluate((i) => { const e = document.getElementById(i); return [e.getAttribute('role'), e.getAttribute('tabindex')].join(); }, id); const all = async () => { const o = {}; for (const id of ['d', 'e', 'a', 'o', 'u', 'r']) o[id] = await at(id); return JSON.stringify(o); };
    const st = await all(); check('R3-P3-02', `${how}: the server markup has the role, and the tab stop unless switched off; own attributes and links as written`, st === JSON.stringify({ d: 'button,', e: 'button,0', a: 'button,0', o: 'link,0', u: 'button,0', r: ',' }), st);
    for (const id of ['d', 'e', 'a']) await q.locator('#' + id).click({ force: true }); await q.evaluate((n) => window.hydrate(n), name); if (name === 'anchorsBlock') await q.locator('#a').click(); await q.waitForTimeout(500); let n = await q.evaluate(() => h.hits);
    const k = name === 'anchors' ? 1 : 2; check('R3-P3-01', `${how}: an early click on an anchor that is switched off runs neither (click) nor (pressed)`, !n.dc && !n.dp && !n.ec && !n.ep, n); check('R3-P3-01', `${how}: an early click on a working anchor counts once`, n.ac === k && n.ap === k, n);
    const s2 = await all(); check('R3-P3-02', `${how}: the same after hydration`, s2 === JSON.stringify({ d: 'button,', e: 'button,', a: 'button,0', o: 'link,0', u: 'button,0', r: ',' }) && await q.locator('[data-ak-added]').count() === 0, s2);
    for (const id of ['a', 'o']) { await q.locator('#' + id).focus(); await q.keyboard.press('Enter'); } n = await q.evaluate(() => h.hits); check('R3-P3-02', `${how}: the keys work on the generated tab stop, and stay with the author on an own one`, n.ap === k + 1 && !n.op, n);
    await q.evaluate(() => h.href.set('#u')); await q.evaluate(() => app.whenStable()); const u = await at('u'); check('R3-P3-02', `${how}: href later: the attributes from the server are removed`, u === ',', u);
    await q.evaluate(() => document.getElementById('d').removeAttribute('aria-disabled')); await q.waitForTimeout(50); await q.locator('#d').click(); n = await q.evaluate(() => h.hits); check('R3-P3-01', `${how}: switched on later, a click counts once`, n.dc === 1 && n.dp === 1 && await at('d') === 'button,0', n);
    check('R3-P3-01', `${how}: no console or hydration error`, q.errors.length === 0, q.errors); await q.close();
  }
  for (const name of ['replay', 'block']) {
    const q = await hydrated(name); for (const id of ['p', 'b', 'm']) await q.locator('#' + id).click();
    const before = await q.evaluate(() => typeof window.h); await q.evaluate((n) => window.hydrate(n), name); if (name === 'block') for (const id of ['p', 'b', 'm']) await q.locator('#' + id).click();
    await q.waitForTimeout(500); const n = await q.evaluate(() => h.n); const k = name === 'block' ? 2 : 1;
    const how = name === 'block' ? 'deferred block, one click before bootstrap and one before or after the block hydrates' : 'one click before hydration';
    check('R2-P3-02', `${how}: (pressed) alone gets each click once`, before === 'undefined' && n.p === k, n); check('R2-P3-02', `${how}: (click) and (pressed) together, each once`, n.mc === k && n.mp === k, n); check('R2-P3-02', `${how}: a busy button activates nothing`, n.bc === 0 && n.bp === 0, n);
    for (const id of ['p', 'b', 'm']) await q.locator('#' + id).click(); const a = await q.evaluate(() => h.n); check('R2-P3-02', `${how}: a later normal click counts once`, a.p === n.p + 1 && a.mc === n.mc + 1 && a.mp === n.mp + 1 && a.bc === n.bc && a.bp === n.bp, a);
    check('R2-P3-02', `${how}: no console or hydration error`, q.errors.length === 0, q.errors); await q.close();
  }
} catch (e) { bad++; console.log('FAIL ' + String(e.message).slice(0, 600)); }
console.log(`chromium ${browser.version()}; failed: ${bad}; limits of the platform: ${limits}`); await browser.close(); server.close(); process.exit(bad ? 1 : 0);
