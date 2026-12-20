// Hydration proof for the Angular kit. @angular/platform-server is not installed, so the "server" is a first Chromium page: Angular runs there
// with ngServerMode = true and PLATFORM_ID "server", Angular's own ɵannotateForHydration marks the result, and the markup, the transfer state
// and Angular's own event-dispatch script are put together as platform-server does. A second page without any of that state then hydrates it
// with withIncrementalHydration and withEventReplay. This is an emulation of the server render, not platform-server itself.
// usage: node ssr-proof.mjs <distDir> <platforms/angular> <package.json of a folder with playwright installed>
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { kit, serve } from './ng-server.mjs';
const NM = resolve(process.argv[3], 'node_modules');
const { chromium } = createRequire(resolve(process.argv[4]))('playwright');
const { imports, files } = kit(process.argv[2], NM);
const contract = readFileSync(resolve(NM, '@angular/core/event-dispatch-contract.min.js'), 'utf8');
const BUTTONS = '<button akButton id="p" (pressed)="n.p = n.p + 1"><span>p</span></button><button akButton id="b" [busy]="true" (click)="n.bc = n.bc + 1" (pressed)="n.bp = n.bp + 1">b</button><button akButton id="m" (click)="n.mc = n.mc + 1" (pressed)="n.mp = n.mp + 1">m</button>';
const FIELDS = '<ak-text-field label="Deferred" hint="H" error="X" /><ak-checkbox label="DefCheck" hint="H" />';
const app = String.raw`
import '@angular/compiler';
import { Component, signal, TransferState, PLATFORM_ID, inject, ɵannotateForHydration } from '@angular/core';
import { bootstrapApplication, platformBrowser, provideClientHydration, withEventReplay, withIncrementalHydration } from '@angular/platform-browser';
import * as K from 'kit';
const BUTTONS = ${JSON.stringify(BUTTONS)}, FIELDS = ${JSON.stringify(FIELDS)};
const T = {
  ids: '@defer (hydrate on interaction) { <div id="block">' + FIELDS + '</div> } @if (extra()) { <ak-text-field label="Eager" hint="E" error="Y" /><ak-checkbox label="EagerCheck" hint="E" /> }',
  replay: BUTTONS,
  block: '@defer (hydrate on interaction) { <div>' + BUTTONS + '</div> }',
};
const server = !!globalThis.ngServerMode;
const run = async (name) => {
  const C = class { constructor() { this.n = { p: 0, bc: 0, bp: 0, mc: 0, mp: 0 }; this.extra = signal(false); window.h = this; } };
  const Cmp = Component({ selector: 'x-app', template: T[name], imports: [K.AkButton, K.AkTextField, K.AkCheckbox] })(C) ?? C;
  const providers = [provideClientHydration(withEventReplay(), withIncrementalHydration()), ...(server ? [{ provide: PLATFORM_ID, useValue: 'server' }] : [])];
  const a = window.app = await bootstrapApplication(Cmp, { providers }, server ? { platformRef: platformBrowser() } : undefined); await a.whenStable(); return a;
};
window.render = async (name) => {
  document.body.prepend(document.createComment('nghm'), document.createElement('x-app')); const a = await run(name);
  const ev = ɵannotateForHydration(a, document);
  return { body: document.querySelector('x-app').outerHTML, state: a.injector.get(TransferState).toJson(), regular: [...ev.regular], capture: [...ev.capture] };
};
window.hydrate = run;
window.ready = true;`;
const map = `<script type="importmap">${JSON.stringify({ imports })}</script>`; const mod = '<script type="module" src="/app.js"></script>';
const pages = new Map([['/app.js', ['text/javascript', app]], ['/server', ['text/html', `<!doctype html><html><head><script>globalThis.ngServerMode = true</script>${map}</head><body>${mod}</body></html>`]]]);
const { server, origin } = await serve(files, pages);
const browser = await chromium.launch(); let bad = 0;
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
  const ids = [...document.querySelectorAll('x-app [id^="ak-"]')].map((e) => e.id); const inputs = [...document.querySelectorAll('x-app input')]; const bad = [];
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
console.log(`chromium ${browser.version()}; failed: ${bad}`); await browser.close(); server.close(); process.exit(bad ? 1 : 0);
