// Pictures and measurements of one running page in Arabic and English. It judges no taste: it prints what can be counted.
// It needs the browser of design/ak-default/qa (npm ci there, once). It opens the page as a visitor who is not signed in.
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import process from 'node:process';

const HELP = `Usage, from the project root: node .claude/skills/ak-luxury-finish/look.mjs <Arabic address> <English address> <folder for the pictures>
The two addresses may be the same: the script also stores the language under the key "language", as the first app of a project does.
Exit code 0: everything countable was checked, nothing to repair.
Exit code 1: something to repair, listed as REPAIR; NOT CHECKED lines may stand beside it.
Exit code 2: nothing to repair was found, but something could not be checked, listed as NOT CHECKED, also a contrast that could not be measured. Never a pass.`;
const [arabic, english, folder] = process.argv.slice(2);
const faults = [], doubts = [];
const fault = (where, text) => { faults.push(text); console.log(`  REPAIR ${where}: ${text}`); };
const doubt = (where, text) => { doubts.push(text); console.log(`  NOT CHECKED ${where}: ${text}`); };
const stop = (message) => { console.error(`NOT CHECKED, the script stops here: ${message}`); process.exit(faults.length ? 1 : 2); };
if (!folder) stop(HELP);

const WIDTHS = { 390: 844, 1280: 800 };
/** Signs of loading are the only things that may repeat without end. */
const SIGNS = '.ak-spinner, .ak-skeleton, .ak-progress, .ak-typing, [role="progressbar"], [aria-busy="true"]';

/** Runs before the page: helpers for the other functions, and a note of every CSS and Web Animations movement. */
function prepare(signs) {
  const shown = (e) => e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().width > 0;
  const name = (e) => (e.getAttribute('aria-label') || e.textContent).trim();
  /** Part of the header of the page, or of whatever stands outside its content. */
  const above = (e) => {
    const head = e.closest('header, [role="banner"]');
    if (head) return !head.closest('article, section, aside, footer');
    return document.querySelector('main, [role="main"]') ? !e.closest('main, [role="main"], footer, [role="contentinfo"]') : Boolean(e.closest('nav')) && !e.closest('footer');
  };
  const moves = new Map();
  window.look = { shown, name, above, moves };
  const note = () => {
    for (const a of document.getAnimations()) {
      const time = a.effect?.getTiming(), target = a.effect?.target;
      if (!target || !time) continue;
      const parts = new Set(a.effect.getKeyframes().flatMap((k) => Object.keys(k)).filter((k) => !['offset', 'computedOffset', 'easing', 'composite'].includes(k)));
      const id = `${target.tagName.toLowerCase()}.${[...target.classList].join('.')}`;
      moves.set(id, { id, ms: Number(time.duration) || 0, endless: time.iterations === Infinity && !target.closest(signs), scroll: a.timeline !== document.timeline,
        travels: [...parts].some((p) => /^(transform|translate|scale|rotate|top|left|right|bottom|inset.*|margin.*|width|height)$/i.test(p)), title: target.matches('h1, h1 *') || Boolean(target.querySelector?.('h1')) });
    }
    requestAnimationFrame(note);
  };
  document.addEventListener('DOMContentLoaded', note);
}

/** Runs in the page: what a reader meets on the first screen, and faults of Arabic text anywhere. */
function measure() {
  const { shown, name, above } = window.look;
  const heads = [...document.querySelectorAll('h1')].filter(shown), title = heads[0];
  let next = 0;
  const styles = new Map(), spaced = new Set(), clipped = new Set();
  /** True when a box around the text cuts a part of a line; a line that is hidden as a whole was hidden on purpose. */
  const cut = (box, rects, size, height) => {
    // The rectangle of a text is taller than its line. What Arabic letters and marks need is 1.65 of the size, around the middle.
    const half = Math.min(height || Infinity, size * 1.65) / 2;
    const lines = rects.map((r) => ({ top: (r.top + r.bottom) / 2 - half, bottom: (r.top + r.bottom) / 2 + half }));
    for (let up = box, skip = false; up && up !== document.body; up = up.parentElement) {
      const css = getComputedStyle(up);
      if (skip && css.position === 'static') continue;
      if (/hidden|clip/.test(css.overflowY) && up.clientHeight) {
        const edge = up.getBoundingClientRect(), top = edge.top + parseFloat(css.borderTopWidth), bottom = edge.bottom - parseFloat(css.borderBottomWidth);
        if (lines.some((l) => { const seen = Math.min(l.bottom, bottom) - Math.max(l.top, top); return seen > half / 2 && seen < half * 2 - 1; })) return true;
      }
      if (css.position === 'fixed') return false;
      skip = css.position === 'absolute';
    }
    return false;
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const text = walker.currentNode.data.trim(), box = walker.currentNode.parentElement;
    if (!text || !box.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || box.closest('.ak-sr-only')) continue;
    const range = document.createRange(); range.selectNodeContents(walker.currentNode);
    const place = range.getBoundingClientRect(), css = getComputedStyle(box), size = parseFloat(css.fontSize);
    if (!place.width) continue;
    if (place.top < innerHeight && place.bottom > 0) {
      styles.set(`${Math.round(size)}px/${css.fontWeight}`, text.slice(0, 24));
      if (!title?.contains(box)) next = Math.max(next, size);
    }
    if (!/[\u0600-\u06FF]/.test(text)) continue;
    if (css.letterSpacing !== 'normal' && parseFloat(css.letterSpacing) !== 0) spaced.add(text.slice(0, 30));
    if ((css.overflowY === 'hidden' && parseFloat(css.lineHeight) / size < 1.65) || cut(box, [...range.getClientRects()], size, parseFloat(css.lineHeight))) clipped.add(text.slice(0, 30));
  }
  const main = [...document.querySelectorAll('.ak-btn[data-variant="primary"]')].filter(shown).map((e) => e.getBoundingClientRect());
  const links = [...document.querySelectorAll('a')].filter(shown);
  return {
    styles: [...styles.keys()].sort((a, b) => parseFloat(b) - parseFloat(a)), next, spaced: [...spaced], clipped: [...clipped],
    title: title ? parseFloat(getComputedStyle(title).fontSize) : 0, titles: heads.length,
    links: links.filter(above).map(name), unplaced: document.querySelector('main, [role="main"]') ? 0 : links.length,
    primaries: main.filter((r) => r.top < innerHeight && r.bottom > 0).length, allPrimaries: main.length,
  };
}

/** Runs in the page: names what a script of the page keeps moving. One jump, as when a picture arrives, is not movement. */
async function wander(signs) {
  const known = document.getAnimations().map((a) => a.effect?.target).filter(Boolean);
  const all = [...document.body.querySelectorAll('*')].filter((e) => e.checkVisibility() && !e.closest(signs) && !known.some((k) => k.contains(e)));
  const at = (e) => { const r = e.getBoundingClientRect(); return [r.x + scrollX, r.y + scrollY, r.width, r.height].map((n) => n.toFixed(1)).join(); };
  const jumps = new Map(all.map((e) => [e, 0]));
  let last = all.map(at);
  for (let i = 0; i < 6; i += 1) {
    await new Promise((done) => setTimeout(done, 100));
    const now = all.map(at);
    now.forEach((p, n) => { if (p !== last[n]) jumps.set(all[n], jumps.get(all[n]) + 1); });
    last = now;
  }
  const moving = all.filter((e) => jumps.get(e) > 2);
  return moving.filter((e) => !moving.some((other) => other !== e && other.contains(e))).map((e) => `${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : ''}.${[...e.classList].join('.')}`);
}

/** Runs in the page: the controls of the header that say that they open something, and the names of the other buttons. */
function doors() {
  const { shown, name, above } = window.look;
  const all = [...document.querySelectorAll('button, summary, a, [role="button"]')].filter((e) => shown(e) && above(e));
  const opens = (e) => e.matches('summary, [aria-expanded], [aria-controls], [aria-haspopup], [popovertarget], [commandfor]') && !(e.form && e.type !== 'button' && !e.matches('[popovertarget], [commandfor]'));
  window.look.before = new Set([...document.querySelectorAll('a')].filter(shown));
  return { known: all.filter(opens), others: all.filter((e) => !opens(e) && !e.matches('a[href]')).map(name) };
}

const place = (address) => { const { origin, pathname, hash } = new URL(address); return `${origin}${pathname.replace(/\/$/, '')}${hash.startsWith('#/') ? hash.replace(/\/$/, '').replace(/^#$/, '') : ''}`; };
const noisy = new Set();
let browser;

async function open(lang, width, options = {}) {
  const asked = lang === 'ar' ? arabic : english;
  const context = await browser.newContext({ viewport: { width, height: WIDTHS[width] ?? 800 }, reducedMotion: 'reduce', serviceWorkers: 'block', ...options });
  await context.addInitScript((l) => { try { localStorage.setItem('language', l); } catch { /* a page without storage */ } }, lang);
  await context.addInitScript(prepare, SIGNS);
  const page = await context.newPage();
  const broken = (error) => stop(`the page did not open: ${error.message.split('\n')[0]}`);
  const answer = await page.goto(asked, { waitUntil: 'load' }).catch(broken);
  if (answer && !answer.ok()) stop(`the page answered ${answer.status()}: ${page.url()}`);
  await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {
    if (!noisy.has(lang)) console.log(`${lang}: the page keeps asking its server for more; looked at 5 s after it had loaded`);
    noisy.add(lang);
  });
  stay(page, asked);
  // A face with "font-display: optional" is not used on a first visit when it comes late. The second load has it at hand.
  const late = await page.evaluate(() => document.fonts.ready.then((all) => [...all].some((f) => f.display === 'optional' && f.status === 'loaded')));
  if (late) {
    // It must start like a first visit too: an intro that plays once per session would be over before this script looks.
    await context.clearCookies();
    await page.evaluate(() => { for (const kind of ['sessionStorage', 'localStorage']) try { window[kind].clear(); } catch { /* a page without storage */ } });
    const again = await page.reload({ waitUntil: 'load' }).catch(broken);
    if (again && again.status() >= 400) stop(`the page answered ${again.status()} on its second load, without its cookies: ${page.url()}`);
    await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
    stay(page, asked);
    await page.evaluate(() => document.fonts.ready);
  }
  const html = await page.evaluate(() => [document.documentElement.lang, document.documentElement.dir]);
  if (html[0].slice(0, 2) !== lang || (lang === 'ar') !== (html[1] === 'rtl')) stop(`${page.url()} says lang="${html[0]}" dir="${html[1]}", but ${lang} was asked for`);
  return page;
}
function stay(page, asked) {
  if (place(page.url()) !== place(asked)) stop(`${asked} led to ${page.url()}, which is another page. Give the final address; a page behind a sign-in cannot be looked at with this script`);
}
const scroll = (page) => page.evaluate(async () => {
  for (let y = 0; y < document.body.scrollHeight; y += innerHeight / 2) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((done) => setTimeout(done, 120)); }
  scrollTo({ top: 0, behavior: 'instant' }); await new Promise((done) => setTimeout(done, 200));
});

/** Finds the links that the phone hides by pressing what says that it opens something. Nothing pressed here may change data or leave the page. */
async function menu(lang, names) {
  if (!names.length) return;
  const found = new Set(), unsure = new Set();
  for (let i = 0, count = 1; i < count; i += 1) {
    const page = await open(lang, 390), asked = page.url();
    await page.context().route('**/*', (route) => {
      const request = route.request();
      let leaves = request.isNavigationRequest();
      try { leaves = leaves && !request.frame().parentFrame(); } catch { /* a new window that has no frame yet */ }
      if (!leaves && ['GET', 'HEAD'].includes(request.method())) return route.fallback();
      unsure.add(`stopped while the buttons were tried: ${leaves ? 'opening' : request.method()} ${new URL(request.url()).pathname}`);
      return route.abort('aborted');
    });
    const all = await page.evaluateHandle(doors);
    const { others, labels } = await all.evaluate((a) => ({ others: a.others, labels: a.known.map(window.look.name) }));
    count = labels.length;
    if (others.length) unsure.add(`not pressed, because nothing says what it opens (aria-expanded, popovertarget): ${others.join(', ')}`);
    if (count) {
      const button = await all.evaluateHandle((a, n) => a.known[n], i);
      await button.asElement().click({ timeout: 2000 }).catch(() => unsure.add(`could not be pressed: ${labels[i]}`));
      await page.waitForTimeout(400);
      if (place(page.url()) !== place(asked)) unsure.add(`went to another address: ${labels[i]}`);
      else for (const name of await page.evaluate(() => [...document.querySelectorAll('a')].filter((e) => window.look.shown(e) && !window.look.before.has(e)).map(window.look.name))) found.add(name);
    }
    const complete = names.every((name) => found.has(name));
    if (complete) await page.screenshot({ path: join(folder, `${lang}-390-menu.png`) });
    await page.context().close();
    if (complete) return;
  }
  const lost = names.filter((name) => !found.has(name)).join(' | ');
  if (unsure.size) doubt(`${lang} 390`, `links of the header that the phone does not show: ${lost}. Open the menu yourself. ${[...unsure].join('; ')}`);
  else fault(`${lang} 390`, `links of the header that no button of the header opens on the phone: ${lost}`);
}

async function look() {
  const need = createRequire(resolve('design/ak-default/qa/package.json'));
  let axe;
  try {
    axe = need.resolve('axe-core/axe.min.js');
    browser = await need('playwright').chromium.launch();
  } catch (error) { stop(`no browser: run "npm ci" and "npx --no-install playwright install chromium" in design/ak-default/qa, and start this from the project root. ${error.message.split('\n')[0]}`); }
  mkdirSync(folder, { recursive: true });

  for (const lang of ['ar', 'en']) {
    let phone;
    for (const width of [390, 1280]) {
      const where = `${lang} ${width}`, page = await open(lang, width), asked = page.url(), m = await page.evaluate(measure);
      console.log(`${where}: title ${Math.round(m.title)} px, next largest text on the first screen ${Math.round(m.next)} px, ratio ${m.next ? (m.title / m.next).toFixed(2) : 'none'}; ${m.styles.length} text styles on the first screen (${m.styles.join(' ')}); primary buttons ${m.primaries} on it, ${m.allPrimaries} on the page`);
      if (m.titles !== 1) fault(where, `${m.titles} h1 headings`);
      if (m.primaries > 1) fault(where, `${m.primaries} primary buttons on the first screen`);
      if (width === 390) phone = m;
      else if (m.links.length) await menu(lang, m.links.filter((name) => !phone.links.includes(name)));
      else if (m.unplaced) doubt(lang, 'the menu: there is no header, nav or main element, so nothing says which links belong to it');
      else console.log(`${lang}: no links outside the content, so there is no menu to check`);
      if (m.spaced.length) fault(where, `Arabic with letter spacing: ${m.spaced.join(' | ')}`);
      if (m.clipped.length) fault(where, `Arabic that a box cuts, or with a line height under 1.65 in a box that cuts: ${m.clipped.join(' | ')}`);
      await page.screenshot({ path: join(folder, `${lang}-${width}-first.png`) });
      await page.addScriptTag({ path: axe });
      const unknown = new Map();
      for (const theme of ['light', 'dark']) {
        await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
        await scroll(page);
        await page.screenshot({ path: join(folder, `${lang}-${width}-${theme}.png`), fullPage: true });
        const { bad, unsure } = await page.evaluate(() => window.axe.run({ runOnly: ['color-contrast'], elementRef: true }).then((r) => {
          const nodes = (list) => list.flatMap((v) => v.nodes);
          return { bad: nodes(r.violations).map((n) => n.target.join(' ')), unsure: nodes(r.incomplete).map((n) => ({ why: n.any[0]?.message ?? 'no reason given', text: `${n.element.tagName.toLowerCase()} "${n.element.textContent.trim().slice(0, 30)}"` })) };
        }));
        if (bad.length) fault(`${where} ${theme}`, `contrast too low: ${bad.slice(0, 4).join(' | ')}${bad.length > 4 ? ` and ${bad.length - 4} more` : ''}`);
        for (const { why, text } of unsure) {
          const entry = unknown.get(why) ?? { themes: new Set(), texts: new Set() };
          entry.themes.add(theme); entry.texts.add(text); unknown.set(why, entry);
        }
      }
      for (const [why, { themes, texts }] of unknown) doubt(`${where} ${[...themes].join(' and ')}`, `contrast not measured, look at ${[...texts].join(' | ')}. ${why}`);
      const left = await page.evaluate(() => [...window.look.moves.values()].filter((v) => v.travels && (v.ms >= 10 || v.endless) && !v.scroll).map((v) => v.id));
      left.push(...await page.evaluate(wander, SIGNS));
      if (left.length) fault(where, `still moves with reduced motion: ${left.join(' | ')}`);
      else {
        const picture = () => page.screenshot({ fullPage: true, animations: 'disabled', mask: [page.locator(SIGNS)] });
        const first = await picture();
        await page.waitForTimeout(1100);
        if (!first.equals(await picture())) doubt(where, 'with reduced motion the picture changes by itself, and no element was seen to move: a video, a canvas, a clock? Look at it');
      }
      stay(page, asked);
      await page.context().close();
    }
    const small = await open(lang, 320);
    const wide = await small.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (wide > 0) fault(`${lang} 320`, `the page is ${wide} px wider than the screen`);
    await small.context().close();

    const live = await open(lang, 1280, { reducedMotion: 'no-preference' });
    await scroll(live);
    const moves = await live.evaluate(() => [...window.look.moves.values()]);
    console.log(`${lang} CSS and Web Animations while loading and scrolling: ${moves.map((v) => `${v.id} ${v.scroll ? 'with the scroll' : `${v.ms} ms`}`).join(' | ') || 'none'}`);
    for (const v of moves) {
      if (v.endless) fault(lang, `never stops: ${v.id}`);
      if (v.title) fault(lang, `the title is animated: ${v.id}`);
    }
    await live.context().close();
  }
  await browser.close();
}

await look().catch((error) => stop(`the script failed: ${String(error?.message ?? error).split('\n')[0]}`));
console.log(`${faults.length} to repair, ${doubts.length} not checked. Pictures: ${folder}${faults.length + doubts.length ? '' : '. Now look at them.'}`);
process.exit(faults.length ? 1 : doubts.length ? 2 : 0);
