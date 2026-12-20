// Behaviour proof for the Angular kit: the ngc output of the kit runs in Chromium through an import map. usage: node ng-proof.mjs <distDir> <platforms/angular> <package.json of a folder with playwright installed>
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
const NM = resolve(process.argv[3], 'node_modules');
const { chromium } = createRequire(resolve(process.argv[4]))('playwright');
const DIST = process.argv[2];
const imports = {};
for (const p of ['@angular/core', '@angular/common', '@angular/compiler', '@angular/platform-browser', '@angular/forms', '@angular/cdk', 'rxjs', 'tslib']) {
  const pkg = JSON.parse(readFileSync(join(NM, p, 'package.json'), 'utf8'));
  for (const [k, v] of Object.entries(pkg.exports ?? {})) {
    if (k.includes('*') || k.endsWith('.json')) continue;
    const pick = (x) => typeof x === 'string' ? x : x ? pick(x.es2015 ?? x.module ?? x.import ?? x.default) : null;
    const f = pick(v); if (f && /\.m?js$/.test(f)) imports[p + k.slice(1)] = `/nm/${p}/${f.replace(/^\.\//, '')}`;
  }
}
imports['kit'] = '/kit/public-api.js';
const app = String.raw`
import '@angular/compiler';
import { Component, signal, APP_ID, LOCALE_ID, PLATFORM_ID, Injector, createEnvironmentInjector, ViewEncapsulation, inject } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import * as K from 'kit';
const out = document.getElementById('out');
let apps = [];
window.reset = () => { for (const a of apps) { try { a.destroy(); } catch {} } apps = []; out.innerHTML = ''; };
async function mount(template, fields = {}, opts = {}) {
  const sel = (opts.sel ?? 'x-host') + '-' + (window.seq = (window.seq ?? 0) + 1);
  const C = class { constructor() { Object.assign(this, fields); this.toasts = inject(K.AkToasts); this.dialogs = inject(K.AkDialogs); window.h = this; } };
  const Cmp = Component({ selector: sel, template, encapsulation: opts.enc ?? ViewEncapsulation.None,
    imports: [K.AkButton, K.AkIconButton, K.AkTextField, K.AkCheckbox, K.AkSwitch, K.AkTabs, K.AkTab, K.AkToastRegion, ReactiveFormsModule] })(C) ?? C;
  out.appendChild(document.createElement(sel));
  const a = await bootstrapApplication(Cmp, { providers: opts.providers ?? [] }); apps.push(a); window.app = a; return a;
}
const TABS = '<button id="before">b</button><ak-tabs label="L" [selected]="sel()" (selectedChange)="sel.set($event)"><ak-tab label="One">P1</ak-tab><ak-tab label="Two" [active]="ov()">P2</ak-tab><ak-tab label="Three">P3</ak-tab></ak-tabs><button id="after">a</button>';
window.T = {
  tabs: (s, o = {}) => mount(TABS, { sel: signal(s), ov: signal(false) }, o.shadow ? { enc: ViewEncapsulation.ShadowDom } : {}),
  toast: () => mount('@if (on()) { <ak-toast-region /> }', { on: signal(false) }),
  anchors: () => mount('<a akButton id="bad">x</a><a akButton id="good" href="#x">y</a><button akButton>z</button>'),
  busy: () => mount('<button akButton id="b" [busy]="true" (click)="n = n + 1" (pressed)="n = n + 1">z</button>', { n: 0 }),
  check: () => mount('<ak-checkbox label="All" [indeterminate]="true" [formControl]="fc" />', { fc: new FormControl(false) }),
  // a form that refuses every user change: it writes the old value back inside the change callback, or in a microtask
  veto: (tag, old, late) => { const fc = new FormControl(old); window.wrote = 0; fc.valueChanges.subscribe((v) => { if (v === old) return; window.wrote++; const back = () => fc.setValue(old); if (late) queueMicrotask(back); else back(); });
    return mount('<' + tag + ' label="L" [formControl]="fc" />', { fc }); },
  locale: (id) => mount('<ak-toast-region /><ak-text-field label="L" [optional]="true" />', {}, { providers: id ? [{ provide: LOCALE_ID, useValue: id }] : [] }),
  dialog: () => mount('<input id="other"><button id="trg">t</button>'),
  roots: async (ids) => { for (const [i, id] of ids.entries()) await mount('<ak-text-field label="L" />', {}, { sel: 'x-root' + i, providers: id ? [{ provide: APP_ID, useValue: id }] : [] }); },
  svc: (platform) => { const env = createEnvironmentInjector([{ provide: K.AkToasts, useClass: K.AkToasts }, ...(platform ? [{ provide: PLATFORM_ID, useValue: platform }] : [])], window.app.injector); window.env = env; window.svc = env.get(K.AkToasts); },
};
window.mount2 = () => mount('<ak-text-field label="L" [formControl]="fc" />', { fc: new FormControl('ab') });
window.ready = true;`;
const html = `<!doctype html><html lang="en"><body><div id="out"></div><script type="importmap">${JSON.stringify({ imports })}</script><script type="module" src="/app.js"></script></body></html>`;
const server = createServer((q, r) => {
  const u = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (u === '/') { r.setHeader('content-type', 'text/html'); return r.end(html); }
  r.setHeader('content-type', 'text/javascript');
  if (u === '/app.js') return r.end(app);
  let f = u.startsWith('/nm/') ? join(NM, u.slice(4)) : u.startsWith('/kit/') ? join(DIST, u.slice(5)) : null;
  if (f && !existsSync(f) && existsSync(f + '.js')) f += '.js';
  if (!f || !existsSync(f) || !statSync(f).isFile()) { r.statusCode = 404; return r.end(); }
  r.end(readFileSync(f));
}).listen(0);
await new Promise((r) => server.once('listening', r));
const browser = await chromium.launch();
const page = await browser.newPage();
const logs = []; page.on('console', (m) => logs.push(m.text())); page.on('pageerror', (e) => logs.push('PAGEERROR ' + e.message));
await page.clock.install();
await page.goto(`http://localhost:${server.address().port}/`);
try { await page.waitForFunction(() => window.ready, null, { timeout: 15000 }); } catch (e) { console.log(logs.join('\n')); await browser.close(); server.close(); process.exit(2); }
let bad = 0;
const settle = async () => { await page.clock.runFor(50); await page.evaluate(() => window.app.whenStable()); };
const check = (id, name, ok, got) => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} ${id} ${name}${ok ? '' : ` (got ${JSON.stringify(got)})`}`); };
const run = async (id, fn) => { logs.length = 0; await page.mouse.move(1200, 700); try { await fn(); } catch (e) { bad++; console.log(`FAIL ${id} threw ${String(e.message).split('\n')[0]}`); } const errs = logs.filter((l) => /PAGEERROR|ERROR|NG0/.test(l)); if (errs.length) { bad++; console.log(`FAIL ${id} console errors: ${errs.join(' | ').slice(0, 300)}`); } await page.evaluate(() => window.reset()); };
const active = () => page.evaluate(() => { let a = document.activeElement; while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement; return (a?.id && !/^ak-/.test(a.id) ? a.id : a?.textContent?.trim()); });
const toastCount = () => page.locator('.ak-toast').count();

await run('P3-02', async () => {
  await page.evaluate(async () => { await T.toast(); h.on.set(true); window.n = 0; h.toasts.show('danger', 'Upload failed', { label: 'Retry upload', run: () => window.n++ }); }); await settle();
  const b = page.getByRole('button', { name: 'Retry upload' }); check('P3-02', 'danger toast renders its action', await b.count() === 1, await b.count());
  check('P3-02', 'the action is in the assertive region', await page.locator('[aria-live=assertive] button', { hasText: 'Retry upload' }).count() === 1);
  await page.clock.runFor(60000); check('P3-02', 'danger toast stays', await toastCount() === 1);
  if (await b.count()) { await b.click(); await settle(); const n = await page.evaluate(() => window.n); check('P3-02', 'callback ran once and the toast closed', n === 1 && await toastCount() === 0, n); }
});
await run('P3-03', async () => {
  await page.evaluate(() => T.anchors()); await settle(); const w = logs.filter((l) => l.includes('<a akButton> without href'));
  check('P3-03', 'one development warning, for the anchor without href only', w.length === 1, w.length);
});
for (const [sel, key, leave, expect] of [[1, 'ArrowLeft', 'Tab', 'P2'], [0, 'ArrowRight', 'Shift+Tab', 'before'], [1, 'ArrowRight', 'Shift+Tab', 'before'], [0, 'End', 'Tab', 'P1']]) await run('P3-04', async () => {
  await page.evaluate((s) => T.tabs(s), sel); await settle();
  await page.locator('[role=tab]').nth(sel).focus(); await page.keyboard.press(key); await settle();
  const stops = await page.locator('[role=tab][tabindex="0"]').count();
  await page.keyboard.press(leave); await settle(); const a = await active();
  check('P3-04', `selected ${sel}, ${key}, ${leave} leaves the list to ${expect}; one stop inside`, a === expect && stops === 1, { a, stops });
  const back = await page.locator('[role=tab]').evaluateAll((l) => l.findIndex((x) => x.tabIndex === 0)); check('P3-04', 'outside the list the selected tab is the stop', back === sel, back);
});
await run('P3-05', async () => {
  await page.evaluate(() => T.tabs(0)); await settle(); await page.evaluate(() => h.ov.set(true)); await settle();
  const v = await page.locator('[role=tabpanel]:visible').allTextContents(); check('P3-05', 'one visible panel after [active] is set from outside', v.length === 1 && v[0] === 'P1', v);
  await page.locator('[role=tab]').nth(1).click(); await settle(); const v2 = await page.locator('[role=tabpanel]:visible').allTextContents(); check('P3-05', 'selection still works', v2.join() === 'P2', v2);
});
await run('P3-07', async () => {
  await page.evaluate(async () => { await T.toast(); h.on.set(true); h.toasts.show('info', 'x'); }); await settle();
  await page.locator('.ak-toast').dispatchEvent('mouseenter'); await page.clock.runFor(30000); check('P3-07', 'hover pauses', await toastCount() === 1);
  await page.evaluate(() => h.on.set(false)); await settle(); await page.evaluate(() => h.on.set(true)); await settle(); check('P3-07', 'the new region shows the toast', await toastCount() === 1);
  await page.clock.runFor(10500); await settle(); check('P3-07', 'it closes after the timeout without pointer input', await toastCount() === 0);
});
await run('P3-08', async () => {
  await page.evaluate(async () => { await T.toast(); h.toasts.show('info', 'x'); }); await page.clock.runFor(9000); await page.evaluate(() => h.on.set(true)); await settle();
  await page.clock.runFor(2000); await settle(); check('P3-08', 'visible 2 s after a mount at 9 s', await toastCount() === 1);
  await page.clock.runFor(7500); await settle(); check('P3-08', 'still visible at 9.5 s of display', await toastCount() === 1);
  await page.clock.runFor(1000); await settle(); check('P3-08', 'closed after 10 s of display', await toastCount() === 0);
});
await run('P3-09', async () => {
  const r = await page.evaluate(async () => {
    await T.toast(); const live = new Set(); const st = window.setTimeout, ct = window.clearTimeout;
    window.setTimeout = (f, ms, ...a) => { const id = st(f, ms, ...a); if (ms >= 10000) live.add(id); return id; }; window.clearTimeout = (id) => { live.delete(id); ct(id); };
    T.svc(); svc.show('info', 'x', undefined, 1e9); const before = live.size; env.destroy(); const after = live.size; svc.show('info', 'y'); const late = live.size;
    T.svc('server'); svc.show('info', 'z'); const server = live.size; window.setTimeout = st; window.clearTimeout = ct; return { before, after, late, server };
  });
  check('P3-09', 'a timer runs, none is left after destroy, none starts later or on the server', r.before === 1 && r.after === 0 && r.late === 0 && r.server === 0, r);
});
await run('P3-10', async () => {
  await page.evaluate(() => T.roots(['app-a', 'app-b'])); await settle();
  const r = await page.evaluate(() => { const ids = [...document.querySelectorAll('#out [id]')].map((e) => e.id); return { ids, own: [...document.querySelectorAll('#out label')].every((l) => l.control && l.parentElement.contains(l.control)) }; });
  check('P3-10', 'two roots with their own APP_ID: unique ids, each label has its own input', new Set(r.ids).size === r.ids.length && r.own, r);
});
await run('P3-10', async () => { await page.evaluate(() => T.roots([null])); await settle(); const id = await page.locator('#out input').getAttribute('id'); check('P3-10', 'default APP_ID keeps ak-field-1', id === 'ak-field-1', id); });
for (const pass of [true, false]) await run('P3-11', async () => {
  await page.evaluate(() => T.dialog()); await settle(); await page.locator('#other').focus();
  await page.evaluate((p) => { const t = document.getElementById('trg'); t.onclick = () => { window.res = h.dialogs.confirm({ title: 'Cancel request 1?', consequence: 'c', confirmLabel: 'Cancel request', cancelLabel: 'Keep request' }, p ? t : undefined); }; t.click(); }, pass); await settle();
  const a0 = await active(); await page.keyboard.press('Escape'); await settle(); const a = await active(); const res = await page.evaluate(() => window.res);
  check('P3-11', pass ? 'with a trigger: focus goes to the trigger' : 'without: focus goes to the element focused before', a0 === 'Keep request' && res === false && a === (pass ? 'trg' : 'other'), { a0, a, res });
});
for (const rtl of [false, true]) await run('P3-12', async () => {
  await page.evaluate(async (r) => { document.documentElement.dir = r ? 'rtl' : 'ltr'; await T.tabs(0, { shadow: true }); }, rtl); await settle();
  await page.locator('[role=tab]').nth(0).focus(); const seen = [];
  for (const k of [rtl ? 'ArrowLeft' : 'ArrowRight', 'End', 'Home', rtl ? 'ArrowRight' : 'ArrowLeft']) { await page.keyboard.press(k); await settle(); seen.push(await active()); }
  await page.evaluate(() => { document.documentElement.dir = 'ltr'; });
  check('P3-12', `${rtl ? 'RTL' : 'LTR'} arrows, Home and End inside a shadow root`, seen.join() === 'Two,Three,One,Three', seen);
});
await run('P3-13', async () => {
  await page.evaluate(() => T.busy()); await settle(); await page.evaluate(() => { document.getElementById('b').addEventListener('click', () => { h.n += 10; }); document.getElementById('b').click(); });
  const n = await page.evaluate(() => h.n); check('P3-13', 'busy blocks (click), (pressed) and a later bubble listener', n === 0, n);
});
await run('P3-14', async () => {
  await page.evaluate(() => T.check()); await settle(); const c = page.locator('#out input'); const i0 = await c.evaluate((e) => e.indeterminate); await c.click(); await settle();
  const r = await page.evaluate(() => { const e = document.querySelector('#out input'); const cmp = window.ng?.getComponent?.(document.querySelector('ak-checkbox')); return { native: e.indeterminate, checked: e.checked, form: h.fc.value, state: cmp ? cmp.indeterminate() : 'no ng debug' }; });
  check('P3-14', 'mixed before; after activation native state, public state and form agree', i0 === true && r.native === false && r.state === false && r.checked && r.form === true, r);
});
for (const late of [false, true]) {
  const how = late ? 'in a microtask' : 'inside the callback';
  for (const old of [false, true]) await run('P3-22', async () => {
    await page.evaluate(([o, l]) => T.veto('ak-checkbox', o, l), [old, late]); await settle();
    for (let i = 1; i <= 2; i++) { await page.locator('#out input').click(); await settle(); const r = await page.evaluate(() => ({ native: document.querySelector('#out input').checked, form: h.fc.value, wrote: window.wrote })); check('P3-22', `checkbox ${old}, change refused ${how}, click ${i}: native state = form value`, r.native === old && r.form === old && r.wrote === i, r); }
  });
  await run('P3-22', async () => {
    await page.evaluate((l) => T.veto('ak-text-field', 'ab', l), late); await settle();
    await page.locator('#out input').focus(); await page.keyboard.press('End'); await page.keyboard.type('c'); await settle();
    const r = await page.evaluate(() => ({ native: document.querySelector('#out input').value, form: h.fc.value, wrote: window.wrote })); check('P3-22', `text field, change refused ${how}: native value = form value`, r.native === 'ab' && r.form === 'ab' && r.wrote === 1, r);
  });
  await run('P3-22', async () => {
    await page.evaluate((l) => T.veto('ak-switch', false, l), late); await settle(); await page.locator('#out button').click(); await settle();
    const r = await page.evaluate(() => ({ aria: document.querySelector('#out button').getAttribute('aria-checked'), form: h.fc.value, wrote: window.wrote })); check('P3-22', `switch, change refused ${how}: aria-checked = form value`, r.aria === 'false' && r.form === false && r.wrote === 1, r);
  });
}
await run('P3-22', async () => {
  await page.evaluate(() => mount2()); await settle(); const i = page.locator('#out input'); await i.focus(); await page.keyboard.press('Home'); await page.keyboard.type('xy'); await settle();
  const r = await i.evaluate((e) => [e.value, e.selectionStart]); await page.evaluate(() => h.fc.setValue('new')); await settle(); const v = await i.inputValue();
  check('P3-22', 'normal typing keeps the caret, and a later form write shows', r.join() === 'xyab,2' && v === 'new', { r, v });
});
for (const [loc, want] of [[null, ['Notifications', 'Dismiss notification', '(optional)']], ['ar-SA', ['الإشعارات', 'إغلاق الإشعار', '(اختياري)']]]) await run('P3-15', async () => {
  await page.evaluate((l) => T.locale(l), loc); await page.evaluate(() => { h.toasts.show('info', 'x'); }); await settle();
  const got = [await page.locator('ak-toast-region').getAttribute('aria-label'), await page.locator('.ak-iconbtn').getAttribute('aria-label'), (await page.locator('label span').textContent()).trim()];
  check('P3-15', `defaults for LOCALE_ID ${loc ?? 'default'}`, got.join('|') === want.join('|'), got);
});
console.log(`chromium ${browser.version()}; failed: ${bad}`);
await browser.close(); server.close(); process.exit(bad ? 1 : 0);
