// Behaviour proof for the Angular kit: the ngc output of the kit runs in Chromium through an import map. usage: node ng-proof.mjs <distDir> <platforms/angular> <package.json of a folder with playwright installed>
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { kit, selfTest, serve } from './ng-server.mjs';
const NM = resolve(process.argv[3], 'node_modules');
const { chromium } = createRequire(resolve(process.argv[4]))('playwright');
const DIST = process.argv[2];
const { imports, files } = kit(DIST, NM);
const app = String.raw`
import '@angular/compiler';
import { Component, signal, APP_ID, LOCALE_ID, PLATFORM_ID, Injector, createEnvironmentInjector, ViewEncapsulation, inject } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { createFlexibleConnectedPositionStrategy, createGlobalPositionStrategy } from '@angular/cdk/overlay';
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
  list: (sel, n, o = {}) => mount('<button id="before">b</button><ak-tabs label="L" ' + (o.field ? '[(selected)]="field"' : '[selected]="sel()" (selectedChange)="log.push($event); sel.set($event)"') + '>@for (x of xs(); track x) { <ak-tab [label]="x">{{ x }}</ak-tab> }</ak-tabs>', { sel: signal(sel), field: sel, xs: signal(['A', 'B', 'C', 'D'].slice(0, n)), log: [] }),
  anchor: (attrs) => mount('<button id="before">b</button><a akButton id="x" ' + (attrs ?? '') + ' [attr.href]="href()" [busy]="busy()" (click)="n = n + 1" (pressed)="p = p + 1">x</a><button id="after">a</button>', { href: signal(null), busy: signal(false), n: 0, p: 0 }),
  tabs: (s, o = {}) => mount(TABS, { sel: signal(s), ov: signal(false) }, o.shadow ? { enc: ViewEncapsulation.ShadowDom } : {}),
  toast: () => mount('@if (on()) { <ak-toast-region /> }', { on: signal(false) }),
  toastInDialog: () => mount('<dialog id="dlg"><button id="in">i</button><ak-toast-region /></dialog>'),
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
// RC101-R3-01: a dialog of a product in the CDK, with .ak-dialog on its host and the pane that the product asks for
class ProductBase {}
const ProductClass = Component({ selector: 'x-product', host: { class: 'ak-dialog' }, template: '<div class="ak-dialog__header"><h2 class="heading-md">Request</h2></div><div class="ak-dialog__body body-md"><p>One line of the request.</p></div><div class="ak-dialog__footer"><button>Close</button></div>' })(ProductBase) ?? ProductBase;
T.product = (how) => { const i = window.app.injector, trg = document.getElementById('trg'); window.h.dialogs.dialog.open(ProductClass, { pane: () => ({ width: '320px' }), width: () => ({ width: '480px' }), place: () => ({ width: '300px', positionStrategy: createGlobalPositionStrategy(i).top('24px').end('16px') }), connected: () => ({ width: '280px', positionStrategy: createFlexibleConnectedPositionStrategy(i, trg).withPositions([{ originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top' }]) }) }[how]()); };
window.mount2 = () => mount('<ak-text-field label="L" [formControl]="fc" />', { fc: new FormControl('ab') });
const KINDS = { ...Object.fromEntries(['primary', 'secondary', 'ghost', 'destructive', 'link'].map((v) => ['button ' + v, '<button akButton variant="' + v + '" [disabled]="off()">x</button>'])), 'anchor without href': '<a akButton [attr.aria-disabled]="off() ? \'true\' : null">x</a>',
  ...Object.fromEntries(['ghost', 'secondary', 'primary'].map((v) => ['icon button ' + v, '<button akIconButton label="x" variant="' + v + '" [disabled]="off()">x</button>'])), 'text field': '<ak-text-field label="x" [formControl]="fc" />', 'checkbox off': '<ak-checkbox label="x" [formControl]="fc" />', 'checkbox on': '<ak-checkbox label="x" [formControl]="fc" />', 'switch off': '<ak-switch label="x" [formControl]="fc" />', 'switch on': '<ak-switch label="x" [formControl]="fc" />' };
window.kinds = Object.keys(KINDS);
T.kind = (k) => mount(KINDS[k], { off: signal(false), fc: new FormControl(k === 'text field' ? 'v' : k.endsWith(' on')) });
T.own = () => mount('<button akButton id="b" [busy]="busy()" [disabled]="off()">x</button><button akButton id="o" aria-disabled="true" [disabled]="off()">x</button>', { busy: signal(false), off: signal(false) });
window.paint = () => { const out = []; for (const e of document.querySelectorAll('#out *')) for (const p of [null, '::after']) { const s = getComputedStyle(e, p); if (p && s.content === 'none') continue; out.push([e.tagName + (p ?? ''), s.color, s.backgroundColor, s.borderTopColor, s.borderBottomColor, s.opacity, s.insetInlineStart].join(' ')); } return out.join('|'); };
window.tokens = () => { const p = document.createElement('i'); document.body.append(p); const r = ['action-disabled-text', 'text-disabled'].map((n) => { p.style.color = 'var(--color-' + n + ')'; return getComputedStyle(p).color; }); p.remove(); return r; };
window.ready = true;`;
const html = `<!doctype html><html lang="en"><body><div id="out"></div><script type="importmap">${JSON.stringify({ imports })}</script><script type="module" src="/app.js"></script></body></html>`;
const srv = await serve(files, new Map([['/ds.css', ['text/css', ['ak-default.css', 'ak-components.css'].map((f) => readFileSync(resolve(process.argv[3], '../../exports', f), 'utf8')).join('\n').replace(/@import[^;]+;/g, '') + '\n*, *::after { transition: none !important; animation: none !important; }']], ['/', ['text/html', html]], ['/app.js', ['text/javascript', app]]])); const { server } = srv;
const browser = await chromium.launch();
const page = await browser.newPage();
const logs = []; page.on('console', (m) => logs.push(m.text())); page.on('pageerror', (e) => logs.push('PAGEERROR ' + e.message));
await page.clock.install();
await page.goto(srv.origin + '/');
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
await selfTest(srv, check);
// DS102B-12: an anchor without href
const anchorState = () => page.evaluate(() => { const e = document.getElementById('x'); return [e.getAttribute('role'), e.getAttribute('tabindex'), h.p, h.n].join(); });
const keysOn = async () => { await page.locator('#before').focus(); await page.keyboard.press('Tab'); const reached = await active() === 'x'; await page.keyboard.press('Enter'); await page.keyboard.press('Space'); await settle(); return reached; };
await run('DS102B-12', async () => {
  await page.evaluate(() => T.anchor()); await settle(); const r = await keysOn(); let st = await anchorState(); check('DS102B-12', 'no href: in the tab order, Enter and Space activate once each', r && st === 'button,0,2,2', { r, st });
  await page.evaluate(() => h.busy.set(true)); await settle(); await keysOn(); await page.locator('#x').click(); st = await anchorState(); check('DS102B-12', 'busy blocks keys and pointer', st === 'button,0,2,2', st);
  await page.evaluate(() => { h.busy.set(false); h.href.set('#here'); }); await settle(); st = await anchorState(); check('DS102B-12', 'href set later: link semantics again', st === ',,2,2', st);
  await page.locator('#before').focus(); await page.keyboard.press('Tab'); await page.keyboard.press('Space'); await settle(); const sp = await anchorState(); await page.keyboard.press('Enter'); await settle(); const en = await anchorState();
  check('DS102B-12', 'with href: Space does nothing, Enter follows the link once', sp === ',,2,2' && en === ',,3,3' && await page.evaluate(() => location.hash) === '#here', { sp, en });
  await page.evaluate(() => document.getElementById('x').removeAttribute('href')); await settle(); const r2 = await keysOn(); st = await anchorState(); check('DS102B-12', 'href removed from the element after render: works by keyboard', r2 && st === 'button,0,5,5', { r2, st });
});
await run('DS102B-12', async () => {
  await page.evaluate(() => T.anchor('role="link"')); await settle(); const r = await keysOn(); const st = await anchorState(); check('DS102B-12', 'own role="link" is kept: Enter only', r && st === 'link,0,1,1', { r, st });
});
await run('DS102B-12', async () => {
  await page.evaluate(() => T.anchor('role="button" tabindex="0" (keydown.enter)="p = p + 100"')); await settle(); const r = await keysOn(); const st = await anchorState(); check('DS102B-12', 'own tabindex and key handler: kept, and no second activation', r && st === 'button,0,100,0', { r, st });
  await page.evaluate(() => h.href.set('#y')); await settle(); const st2 = await anchorState(); check('DS102B-12', 'own attributes stay when href comes', st2.startsWith('button,0'), st2);
});
await run('DS102B-12', async () => {
  await page.evaluate(() => T.anchor('aria-disabled="true"')); await settle(); await page.locator('#before').focus(); await page.keyboard.press('Tab'); const a = await active(); await page.locator('#x').click({ force: true }); const st = await anchorState(); check('DS102B-12', 'aria-disabled: not in the tab order and no pointer activation', a === 'after' && st.endsWith(',,0,0'), { a, st });
});
await run('R3-P3-02', async () => {
  await page.evaluate(() => T.anchor()); await settle(); const flip = (v) => page.evaluate((x) => { const e = document.getElementById('x'); if (x) e.setAttribute('aria-disabled', 'true'); else e.removeAttribute('aria-disabled'); }, v);
  await flip(true); await settle(); let st = await anchorState(); check('R3-P3-02', 'switched off at run time: still a button, no tab stop', st === 'button,,0,0', st);
  await flip(false); await settle(); const r = await keysOn(); st = await anchorState(); check('R3-P3-02', 'switched on again: tab stop and keys are back', r && st === 'button,0,2,2', { r, st });
  await flip(true); await page.evaluate(() => h.href.set('#z')); await settle(); st = await anchorState(); check('R3-P3-02', 'href while switched off: no generated role stays', st === ',,2,2', st);
});
await run('R3-P3-02', async () => {
  await page.evaluate(() => T.anchor('role="link" tabindex="-1" aria-disabled="true"')); await settle(); const st = await anchorState(); check('R3-P3-02', 'switched off with an own role and tabindex: both are kept', st === 'link,-1,0,0', st);
});
// R2-P3-05: the index follows the tabs
for (const field of [false, true]) await run('R2-P3-05', async () => {
  await page.evaluate((f) => T.list(2, 3, { field: f }), field); await settle(); const state = () => page.evaluate((f) => [f ? h.field : h.sel(), [...document.querySelectorAll('[role=tab]')].findIndex((e) => e.getAttribute('aria-selected') === 'true'), [...document.querySelectorAll('[role=tabpanel]')].filter((e) => !e.hidden).length].join(), field);
  const how = field ? 'plain field' : 'signal'; await page.evaluate(() => h.xs.set(['A', 'B'])); await settle(); let st = await state(); check('R2-P3-05', `${how}: last tab removed, model and tab agree`, st === '1,1,1', st);
  await page.evaluate(() => h.xs.set(['A', 'B', 'E'])); await settle(); st = await state(); check('R2-P3-05', `${how}: a new tab does not take the selection`, st === '1,1,1', st);
  await page.evaluate(() => h.xs.set([])); await settle(); await page.evaluate(() => h.xs.set(['A', 'B', 'C'])); await settle(); st = await state(); check('R2-P3-05', `${how}: the index waits while there are no tabs`, st === '1,1,1', st);
});
await run('R2-P3-05', async () => {
  await page.evaluate(() => T.list(2, 0)); await settle(); await page.evaluate(() => h.xs.set(['A', 'B', 'C'])); await settle(); const r = await page.evaluate(() => [h.sel(), h.log.length].join()); check('R2-P3-05', 'tabs that load later keep the requested index without an event', r === '2,0', r);
});
for (const [hostDir, listDir, want] of [['ltr', 'rtl', 0], ['rtl', 'ltr', 2]]) await run('R2-P3-09', async () => {
  await page.evaluate(() => T.list(1, 3)); await settle(); await page.evaluate(([a, b]) => { document.querySelector('ak-tabs').dir = a; document.querySelector('[role=tablist]').dir = b; }, [hostDir, listDir]);
  await page.locator('[role=tab]').nth(1).focus(); await page.keyboard.press('ArrowRight'); const i = await page.evaluate(() => [...document.querySelectorAll('[role=tab]')].indexOf(document.activeElement)); check('R2-P3-09', `host ${hostDir}, list ${listDir}: ArrowRight goes to ${want}`, i === want, i);
});
await run('R2-P3-10', async () => {
  await page.evaluate(() => T.list(1, 3)); await settle(); await page.locator('[role=tab]').nth(1).focus();
  const r = await page.evaluate(() => { const e0 = document.activeElement; const bad = []; for (const m of ['altKey', 'ctrlKey', 'metaKey', 'shiftKey']) for (const key of ['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Enter']) { const e = new KeyboardEvent('keydown', { key, [m]: true, bubbles: true, cancelable: true }); e0.dispatchEvent(e); if (e.defaultPrevented || document.activeElement !== e0) bad.push(m + key); e0.focus(); } return bad; });
  check('R2-P3-10', 'keys with a modifier are left to the browser', r.length === 0, r); await page.keyboard.press('ArrowLeft'); check('R2-P3-10', 'plain ArrowLeft still moves', (await active()) === 'A', await active());
});
// toasts
await run('R2-P3-08', async () => {
  await page.evaluate(async () => { await T.toast(); h.on.set(true); h.id = h.toasts.show('info', 'x', undefined, 20000); }); await settle(); const t = page.locator('.ak-toast');
  await page.clock.runFor(12000); await t.dispatchEvent('mouseenter'); await page.clock.runFor(60000); await t.dispatchEvent('mouseleave'); await page.clock.runFor(7000); await settle(); const a = await toastCount(); await page.clock.runFor(1500); await settle(); const b = await toastCount();
  check('R2-P3-08', 'after a pause at 12 of 20 s it closes about 8 s later', a === 1 && b === 0, { a, b });
});
await run('R2-P3-08', async () => {
  await page.evaluate(async () => { await T.toast(); h.on.set(true); h.toasts.show('info', 'x'); }); await settle(); const t = page.locator('.ak-toast');
  await page.clock.runFor(9500); await t.dispatchEvent('mouseenter'); await page.clock.runFor(5000); await t.dispatchEvent('mouseleave'); await page.clock.runFor(2500); await settle(); const a = await toastCount(); await page.clock.runFor(800); await settle(); const b = await toastCount();
  check('R2-P3-08', 'a pause at 9.5 of 10 s leaves 3 s', a === 1 && b === 0, { a, b });
});
await run('R2-P3-08', async () => {
  const r = await page.evaluate(async () => {
    await T.toast(); h.on.set(true); const id = h.toasts.show('info', 'x', { label: 'Undo', run() {} }); await app.whenStable(); const b = document.querySelector('.ak-toast button'); b.focus(); const item = h.toasts.items()[0];
    let n = 0; const st = window.setTimeout; window.setTimeout = (f, ms, ...a) => { if (ms >= 1000) n++; return st(f, ms, ...a); };
    h.toasts.dismiss(id); document.querySelector('.ak-toast')?.dispatchEvent(new FocusEvent('focusout', { bubbles: true })); h.toasts.resume(item); window.setTimeout = st; return n;
  }); check('R2-P3-08', 'focusout or resume after a dismissal starts no timer', r === 0, r);
});
await run('R2-P3-06', async () => {
  await page.evaluate(async () => { await T.toast(); h.on.set(true); window.n = 0; h.toasts.show('info', 'x', { label: 'Undo', run: () => window.n++ }, 2147483647); }); await settle(); await page.clock.fastForward(86_400_000); await settle();
  await page.locator('.ak-toast button').first().click(); await settle(); check('R2-P3-06', 'the documented largest timeout keeps the action after a day', await page.evaluate(() => window.n) === 1 && await toastCount() === 0);
});
await page.evaluate(() => new Promise((ok, no) => { const l = document.createElement('link'); l.id = 'ds'; l.rel = 'stylesheet'; l.href = '/ds.css'; l.onload = ok; l.onerror = no; document.head.append(l); }));
for (const kind of await page.evaluate(() => window.kinds)) await run('R3-PLAT-N1', async () => {
  const bad1 = [];
  for (const mode of ['light', 'dark', 'hc', 'hc-dark']) {
    await page.evaluate(async ([k, m]) => { document.documentElement.dataset.theme = m; await T.kind(k); }, [kind, mode]); await settle(); const on = await page.evaluate(() => paint());
    await page.evaluate(() => { h.off.set(true); h.fc.disable(); }); await settle(); const off = await page.evaluate(() => paint()); const tok = await page.evaluate(() => tokens());
    await page.evaluate(() => { h.off.set(false); h.fc.enable(); }); await settle(); const again = await page.evaluate(() => paint()); if (on === off || !tok.some((c) => off.includes(c)) || again !== on) bad1.push({ mode, same: on === off, back: again === on }); await page.evaluate(() => window.reset());
  }
  check('R3-PLAT-N1', `${kind}: disabled has the disabled colours in the four modes, and they go again`, bad1.length === 0, bad1); await page.evaluate(() => T.own());
});
await run('R3-PLAT-N1', async () => {
  await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; return T.own(); }); await settle(); const at = () => page.evaluate(() => ['b', 'o'].map((i) => document.getElementById(i).getAttribute('aria-disabled')).join()); const seen = [await at()];
  for (const [busy, off] of [[true, true], [false, true], [false, false]]) { await page.evaluate(([b, o]) => { h.busy.set(b); h.off.set(o); }, [busy, off]); await settle(); seen.push(await at()); }
  check('R3-PLAT-N1', 'busy and disabled keeps the busy look; an own aria-disabled is never removed', seen.join(' ') === ',true ,true true,true ,true', seen);
});
for (const mode of ['light', 'dark', 'hc', 'hc-dark']) await run('R3-PLAT-N1', async () => {
  const p = []; for (const k of ['switch off', 'switch on', 'checkbox off', 'checkbox on']) { await page.evaluate(async ([x, m]) => { document.documentElement.dataset.theme = m; await T.kind(x); h.fc.disable(); }, [k, mode]); await settle(); p.push(await page.evaluate(() => paint())); await page.evaluate(() => window.reset()); }
  check('R3-PLAT-N1', `${mode}: disabled on and off look different`, p[0] !== p[1] && p[2] !== p[3], p); await page.evaluate(() => T.own());
});
await page.evaluate(() => { document.getElementById('ds').remove(); delete document.documentElement.dataset.theme; });
const MAX = 2147483647;
for (const ms of [MAX, 1e12]) await run('R3-P3-04', async () => {
  await page.evaluate(async (t) => { await T.toast(); h.on.set(true); window.n = 0; h.toasts.show('info', 'keep', { label: 'Undo', run: () => window.n++ }, t); h.toasts.show('info', 'short'); }, ms); await settle();
  await page.clock.fastForward(MAX); await settle(); await page.clock.fastForward(MAX); await settle(); let left = (await page.locator('.ak-toast p').allTextContents()).join(); check('R3-P3-04', `timeoutMs ${ms}: still there after twice the setTimeout maximum, the ordinary toast is gone`, left === 'keep', left);
  if (left !== 'keep') return; const t = page.locator('.ak-toast'); await t.dispatchEvent('mouseenter'); await t.dispatchEvent('mouseleave'); await page.evaluate(() => h.on.set(false)); await settle(); await page.evaluate(() => h.on.set(true)); await settle(); await page.clock.fastForward(MAX); await settle(); await page.clock.fastForward(MAX); await settle();
  left = (await page.locator('.ak-toast p').allTextContents()).join(); check('R3-P3-04', `timeoutMs ${ms}: also after hover and after a new region`, left === 'keep', left); await page.locator('.ak-toast button').first().click(); await settle(); check('R3-P3-04', `timeoutMs ${ms}: the action runs once and closes it`, await page.evaluate(() => window.n) === 1 && await toastCount() === 0);
});
const remount = async () => { await page.evaluate(() => h.on.set(false)); await settle(); await page.evaluate(() => h.on.set(true)); await settle(); };
await run('R3-P3-05', async () => {
  await page.evaluate(async () => { await T.toast(); h.on.set(true); h.toasts.show('info', 'x'); }); await settle();
  for (let i = 0; i < 3; i++) { await page.clock.runFor(3000); await remount(); } const a = await toastCount(); await page.clock.runFor(1000); await settle(); const b = await toastCount(); check('R3-P3-05', 'three new regions in 9 s: it still closes 10 s after the first one showed it', a === 1 && b === 0, { a, b });
  await page.evaluate(() => { h.toasts.show('info', 'next'); }); await settle(); await page.clock.runFor(9000); const c = await toastCount(); await page.clock.runFor(1000); await settle(); const d = await toastCount(); check('R3-P3-05', 'the next toast has its own full time', c === 1 && d === 0, { c, d });
});
await run('R3-P3-05', async () => {
  await page.evaluate(async () => { await T.toast(); h.on.set(true); h.id = h.toasts.show('info', 'x'); }); await settle(); await page.clock.runFor(9000); await page.evaluate(() => h.toasts.pause(h.id)); await remount(); await page.clock.runFor(60000); const a = await toastCount();
  await page.evaluate(() => h.toasts.resume(h.toasts.items()[0])); await page.clock.runFor(2800); await settle(); const b = await toastCount(); await page.clock.runFor(400); await settle(); const c = await toastCount(); check('R3-P3-05', 'paused at 9 s, new region, resumed: closes after the minimum of 3 s', a === 1 && b === 1 && c === 0, { a, b, c });
});
for (const tone of ['info', 'danger']) await run('R2-N1', async () => {
  await page.evaluate(async (t) => { await T.toast(); h.on.set(true); window.esc = 0; document.body.onkeydown = () => { window.esc++; }; h.toasts.show(t, 'one'); h.toasts.show(t, 'two'); }, tone); await settle();
  await page.locator('.ak-toast button').first().focus(); await page.keyboard.press('Escape'); await settle(); const left = await page.locator('.ak-toast').allTextContents(); const esc = await page.evaluate(() => { document.body.onkeydown = null; return window.esc; });
  check('R2-N1', `Escape closes the focused ${tone} toast only and goes no further`, left.length === 1 && left[0].includes('two') && esc === 0, { left, esc });
});
// Final review of 1.0.1
for (const tone of ['info', 'danger']) await run('FR-P2-04', async () => {
  await page.evaluate(async (t) => { await T.toastInDialog(); document.getElementById('dlg').showModal(); h.toasts.show(t, 'one'); }, tone); await settle();
  await page.locator('.ak-toast button').first().focus(); await page.keyboard.press('Escape'); await settle(); const isOpen = () => page.evaluate(() => document.getElementById('dlg').open); const a = [await toastCount(), await isOpen()].join();
  await page.locator('#in').focus({ timeout: 2000 }).catch(() => {}); await page.keyboard.press('Escape'); await settle(); check('FR-P2-04', `Escape in a ${tone} toast closes the toast and not the native dialog around it; the next Escape closes the dialog`, a === '0,true' && await isOpen() === false, a);
});
await run('FR-P2-01', async () => {
  await page.evaluate(() => { location.hash = ''; return T.anchor('aria-disabled="true"'); }); await page.evaluate(() => h.href.set('#off')); await settle(); await page.locator('#x').click({ force: true }); await page.locator('#x').focus(); await page.keyboard.press('Enter'); await settle();
  const st = [await anchorState(), await page.evaluate(() => location.hash)].join(); check('FR-P2-01', 'a link with href that is switched off: no navigation, no (click), no (pressed), by pointer or key', st === ',,0,0,', st);
});
// RC101-R2-02 and PRB-DS-265: the confirm dialog on a very low screen (320 x 256 is 1280 x 1024 at 400% zoom). Real keys and a real wheel; a target counts as seen when 70% of its line, or the whole button, shows
// inside the screen and inside every part that clips it. 200% text: the type follows the text size of the browser on data-ak-platform="web"
const AR = { title: 'إلغاء الطلب REQ-2026-004812؟', consequence: 'سيُبلَّغ المراجع عمر نبيل بالإلغاء، وينتقل مرفقا الطلب إلى الأرشيف. لا يمكن التراجع عن هذا الإجراء. ', confirmLabel: 'إلغاء الطلب', cancelLabel: 'الاحتفاظ بالطلب' }, EN = { title: 'Cancel request REQ-2026-004812?', consequence: "The reviewer, Omar Nabil, will be notified, and the request's 2 attachments move to the archive. This can't be undone. ", confirmLabel: 'Cancel request', cancelLabel: 'Keep request' };
const wait = (ms) => new Promise((r) => setTimeout(r, ms)); // the page has a fake clock; scrolling uses the real one
const still = async () => { for (let last = '', n = 0; n < 3; ) { await wait(40); const y = await page.evaluate(() => ['ak-confirm-dialog', '.ak-dialog__body'].map((q) => document.querySelector(q).scrollTop).join()); n = y === last ? n + 1 : 0; last = y; } };
const lookFor = () => page.evaluate(() => { const host = document.querySelector('ak-confirm-dialog'), body = host.querySelector('.ak-dialog__body'), lines = (e) => { const r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()]; }, clip = (box, list) => list.reduce(([t, b], e) => { const q = e.getBoundingClientRect(); return [Math.max(t, q.top), Math.min(b, q.bottom)]; }, box);
  const outer = clip([0, innerHeight], [host]), inner = clip(outer, [body]), seen = (r, [t, b], part) => Math.min(r.bottom, b) - Math.max(r.top, t) >= r.height * part - 1, h = lines(host.querySelector('h2')), p = lines(host.querySelector('p')), btn = [...host.querySelectorAll('button')].map((b) => b.getBoundingClientRect());
  return Object.entries({ 'first line of the title': seen(h[0], outer, 0.7), 'last line of the title': seen(h.at(-1), outer, 0.7), 'first line of the text': seen(p[0], inner, 0.7), 'last line of the text': seen(p.at(-1), inner, 0.7), 'confirm button': seen(btn[0], outer, 1), 'cancel button': seen(btn[1], outer, 1) }).filter(([, ok]) => ok).map(([k]) => k); });
const ALL = 6, open = async (dir, times, size, [width, height]) => { await page.setViewportSize({ width, height }); await page.evaluate(({ dir, size }) => { const e = document.documentElement; e.dir = dir; e.lang = dir === 'rtl' ? 'ar' : 'en'; e.dataset.akPlatform = 'web'; e.style.fontSize = `${size}px`; return T.dialog(); }, { dir, size }); await settle();
  const t = dir === 'rtl' ? AR : EN; await page.evaluate((d) => { window.res = undefined; h.dialogs.confirm(d).then((v) => { window.res = v; }); }, { ...t, consequence: t.consequence.repeat(times) }); await settle(); };
const low = async (id, fn) => { const view = page.viewportSize(), css = await page.addStyleTag({ url: '/ds.css' }); await run(id, fn); await page.keyboard.press('Escape'); await page.clock.runFor(50); await page.evaluate(() => { const e = document.documentElement; e.removeAttribute('dir'); e.lang = 'en'; delete e.dataset.akPlatform; e.style.fontSize = ''; }); await css.evaluate((e) => e.remove()); await page.setViewportSize(view); };
const box = (q) => page.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((n) => Math.round(n)); }, q);
for (const size of [16, 32]) for (const dir of ['ltr', 'rtl']) for (const [text, times] of [['short', 1], ['long', 6]]) await low('PRB-DS-265', async () => { const name = `confirm dialog at 320 x 256, ${dir}, ${text} text, ${size === 16 ? 'usual' : '200%'} text size`; await open(dir, times, size, [320, 256]);
  const r = await page.evaluate(() => { const d = document.querySelector('ak-confirm-dialog'), b = d.querySelector('.ak-dialog__body'), q = d.getBoundingClientRect(); return { inside: q.top >= 0 && q.left >= 0 && q.bottom <= innerHeight && q.right <= innerWidth, wide: Math.max(d.scrollWidth - d.clientWidth, b.scrollWidth - b.clientWidth), height: Math.round(q.height), bodyScrolls: b.scrollHeight > b.clientHeight + 1, stop: b.getAttribute('tabindex') === '0' && b.getAttribute('role') === 'region' && document.getElementById(b.getAttribute('aria-labelledby'))?.textContent.includes('REQ-') === true }; });
  check('PRB-DS-265', `${name}: the dialog is inside the screen, and nothing is wider than it`, r.inside && r.wide <= 0, r); check('RC101-R2-02', `${name}: a body that scrolls has a named tab stop`, !r.bodyScrolls || r.stop, r);
  const start = await active(); const keys = new Set(await lookFor()), stops = []; let ring = null;
  for (let n = 0; n < 4; n++) { await page.keyboard.press('Tab'); await still(); (await lookFor()).forEach((k) => keys.add(k)); const on = await page.evaluate(() => document.activeElement.matches('.ak-dialog__body') ? 'body' : document.activeElement.textContent.trim()); stops.push(on);
    if (on === 'body') { ring = await page.evaluate(() => { const c = getComputedStyle(document.activeElement); return `${c.outlineStyle} ${parseFloat(c.outlineWidth) > 0 && parseFloat(c.outlineOffset) < 0}`; }); for (const k of ['End', 'PageDown', 'PageDown', 'Home', 'PageUp', 'PageUp']) { await page.keyboard.press(k); await still(); (await lookFor()).forEach((x) => keys.add(x)); } } }
  check('PRB-DS-265', `${name}: the keyboard shows the title, the first and last line of the text and both buttons`, keys.size === ALL, { seen: [...keys], stops }); check('PRB-DS-265', `${name}: the focus starts on the safe action, stays in the dialog, and the body has the ring inside`, start === (dir === 'rtl' ? AR : EN).cancelLabel && new Set(stops).size === 3 && ring === 'solid true', { start, stops, ring });
  const wheel = new Set(); for (const dy of [0, 9999, 9999, 9999, -9999, -9999, -9999]) { const [l, t, w, h] = await box('.ak-dialog__body'); await page.mouse.move(l + w / 2, Math.min(Math.max(t + h / 2, 20), 236)); if (dy) await page.mouse.wheel(0, dy); await wait(200); await still(); (await lookFor()).forEach((k) => wheel.add(k)); }
  check('PRB-DS-265', `${name}: scrolling shows the same`, wheel.size === ALL, [...wheel]); console.log(`     PRB-DS-265 ${name}: dialog ${r.height} px high, body scrolls: ${r.bodyScrolls}`); });
for (const at of [[320, 256], [568, 320], [390, 844], [1280, 800]]) for (const dir of ['ltr', 'rtl']) await low('PRB-DS-265', async () => { await open(dir, 1, 16, at); const kit = await box('ak-confirm-dialog');
  await page.evaluate(() => { const k = document.querySelector('ak-confirm-dialog'), d = document.createElement('dialog'); d.id = 'native'; d.className = 'ak-dialog'; d.dataset.size = 'sm'; d.innerHTML = k.innerHTML; document.body.append(d); d.showModal(); }); const native = await box('#native'); await page.evaluate(() => document.getElementById('native').remove());
  check('PRB-DS-265', `${at.join(' x ')}, ${dir}: the confirm dialog has the place and height of a native modal <dialog class="ak-dialog">, and its width but for the 6 px that the browser keeps`, [[0, 6], [1, 1], [2, 6], [3, 1]].every(([i, d]) => Math.abs(kit[i] - native[i]) <= d) && Math.abs(kit[0] * 2 + kit[2] - native[0] * 2 - native[2]) <= 2, { kit, native });
  await page.mouse.click(Math.max(kit[0] - 4, 1), kit[1] + kit[3] / 2); await settle(); check('PRB-DS-265', `${at.join(' x ')}, ${dir}: a click on the scrim beside it still closes it as cancelled`, await page.evaluate(() => window.res === false && !document.querySelector('ak-confirm-dialog')), await page.evaluate(() => String(window.res))); });
// RC101-R3-01: only AkDialogs.confirm() is placed by the kit. A product dialog with .ak-dialog on its host keeps the place and the size of its pane. Compared with 66339d7: ../final-review/rc101-r3/compare-surfaces.mjs
for (const [how, name, width] of [['pane', 'a pane of 320 px', 320], ['width', 'the width of the CDK, 480 px', 480], ['place', 'a position strategy, 24 px from the top and 16 px from the end', 300], ['connected', 'a position strategy, connected to its trigger', 280]]) for (const dir of ['ltr', 'rtl']) await low('RC101-R3-01', async () => {
  await page.setViewportSize({ width: 1280, height: 800 }); await page.evaluate((dir) => { document.documentElement.dir = dir; return T.dialog(); }, dir); await settle(); await page.evaluate((how) => T.product(how), how); await settle();
  const r = await page.evaluate(() => { const b = (e) => { const q = e.getBoundingClientRect(); return { left: q.left, right: q.right, top: q.top, bottom: q.bottom }; }, s = document.querySelector('x-product'); return { host: b(s), pane: b(s.closest('.cdk-overlay-pane')), trigger: b(document.getElementById('trg')), position: getComputedStyle(s).position }; });
  const near = (a, b) => Math.abs(a - b) < 1, { host, pane, trigger } = r, rtl = dir === 'rtl', placed = { place: () => near(pane.top, 24) && near(rtl ? pane.left : 1280 - pane.right, 16), connected: () => near(pane.top, trigger.bottom) && near(rtl ? pane.right : pane.left, rtl ? trigger.right : trigger.left) }[how] ?? (() => near(pane.left, 1280 - pane.right));
  check('RC101-R3-01', `product dialog in the CDK, ${name}, ${dir}: the pane has its width and place, and the dialog stands in it`, near(pane.right - pane.left, width) && placed() && host.left >= pane.left - 0.5 && host.right <= pane.right + 0.5 && near(host.top, pane.top) && r.position !== 'fixed', r); });
console.log(`chromium ${browser.version()}; failed: ${bad}`);
await browser.close(); server.close(); process.exit(bad ? 1 : 0);
