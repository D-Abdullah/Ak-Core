// Pictures and measurements of one running page in Arabic and English. It judges no taste: it prints what can be counted.
// Usage, from the project root: node .claude/skills/ak-luxury-finish/look.mjs <Arabic address> <English address> <folder for the pictures>
// The two addresses may be the same: the script also stores the language under the key "language", as the first app of a project does.
// It needs the browser of design/ak-default/qa (npm ci there, once). Exit code: 0 nothing found, 1 something to repair, 2 it could not look.
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import process from 'node:process';

const [arabic, english, folder] = process.argv.slice(2);
const stop = (message) => { console.error(message); process.exit(2); };
if (!folder) stop('Usage: look.mjs <Arabic address> <English address> <folder for the pictures>');
let chromium, axe;
try {
  const need = createRequire(resolve('design/ak-default/qa/package.json'));
  ({ chromium } = need('playwright'));
  axe = need.resolve('axe-core/axe.min.js');
} catch (error) { stop(`No browser tools: run "npm ci" in design/ak-default/qa, and start this from the project root. ${error.message.split('\n')[0]}`); }
mkdirSync(folder, { recursive: true });

const WIDTHS = { 390: 844, 1280: 800 };
const faults = [];
const fault = (where, text) => { faults.push(text); console.log(`  REPAIR ${where}: ${text}`); };

/** Runs in the page: what a reader meets on the first screen, and faults of Arabic text anywhere. */
function measure() {
  const shown = (e) => e.checkVisibility() && e.getBoundingClientRect().width > 0;
  const heads = [...document.querySelectorAll('h1')].filter(shown), title = heads[0];
  let next = 0;
  const styles = new Map(), spaced = new Set(), clipped = new Set();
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
    if (css.overflowY === 'hidden' && parseFloat(css.lineHeight) / size < 1.65) clipped.add(text.slice(0, 30));
  }
  const main = [...document.querySelectorAll('.ak-btn[data-variant="primary"]')].filter(shown).map((e) => e.getBoundingClientRect());
  return {
    styles: [...styles.keys()].sort((a, b) => parseFloat(b) - parseFloat(a)), next, spaced: [...spaced], clipped: [...clipped],
    title: title && parseFloat(getComputedStyle(title).fontSize), titles: heads.length,
    links: [...document.querySelectorAll('header a')].filter(shown).map((e) => e.textContent.trim()),
    primaries: main.filter((r) => r.top < innerHeight && r.bottom > 0).length, allPrimaries: main.length,
  };
}

/** Runs before the page: notes every movement, with what moves and for how long. */
function watch() {
  window.moves = new Map();
  const look = () => {
    for (const a of document.getAnimations()) {
      const time = a.effect?.getTiming(), target = a.effect?.target;
      if (!target || !time) continue;
      const parts = new Set(a.effect.getKeyframes().flatMap((k) => Object.keys(k)).filter((k) => !['offset', 'computedOffset', 'easing', 'composite'].includes(k)));
      const name = `${target.tagName.toLowerCase()}.${[...target.classList].join('.')}`;
      window.moves.set(name, { name, ms: Number(time.duration) || 0, endless: time.iterations === Infinity && !target.closest('.ak-spinner, .ak-skeleton, .ak-progress, .ak-typing, [role="progressbar"], [aria-busy="true"]'), scroll: a.timeline !== document.timeline,
        travels: [...parts].some((p) => /^(transform|translate|scale|rotate|top|left|right|bottom|inset.*|margin.*|width|height)$/i.test(p)), title: target.matches('h1, h1 *') || Boolean(target.querySelector?.('h1')) });
    }
    requestAnimationFrame(look);
  };
  document.addEventListener('DOMContentLoaded', look);
}

const browser = await chromium.launch();
async function open(lang, width, options = {}) {
  const context = await browser.newContext({ viewport: { width, height: WIDTHS[width] ?? 800 }, reducedMotion: 'reduce', ...options });
  await context.addInitScript((l) => { try { localStorage.setItem('language', l); } catch { /* a page without storage */ } }, lang);
  await context.addInitScript(watch);
  const page = await context.newPage();
  const answer = await page.goto(lang === 'ar' ? arabic : english, { waitUntil: 'networkidle' }).catch((error) => stop(`The page did not open: ${error.message.split('\n')[0]}`));
  if (answer && !answer.ok()) stop(`The page answered ${answer.status()}: ${page.url()}`);
  await page.evaluate(() => document.fonts.ready);
  const html = await page.evaluate(() => [document.documentElement.lang, document.documentElement.dir]);
  if (html[0].slice(0, 2) !== lang || (lang === 'ar') !== (html[1] === 'rtl')) stop(`${page.url()} says lang="${html[0]}" dir="${html[1]}", but ${lang} was asked for`);
  return page;
}
const scroll = (page) => page.evaluate(async () => {
  for (let y = 0; y < document.body.scrollHeight; y += innerHeight / 2) { scrollTo(0, y); await new Promise((done) => setTimeout(done, 120)); }
  scrollTo(0, 0); await new Promise((done) => setTimeout(done, 200));
});

/** Presses each button of the header on a phone and returns the links that never appear. */
async function unreachable(lang, names) {
  if (!names.length) return names;
  const page = await open(lang, 390), buttons = page.locator('header button:visible'), found = new Set();
  for (let i = 0; i < await buttons.count(); i += 1) {
    await buttons.nth(i).click({ timeout: 2000 }).catch(() => { /* covered by what the last button opened */ });
    await page.waitForTimeout(400);
    for (const name of await page.evaluate(() => [...document.querySelectorAll('a')].filter((e) => e.checkVisibility({ visibilityProperty: true }) && !e.closest('main, footer')).map((e) => e.textContent.trim()))) found.add(name);
    if (names.every((name) => found.has(name))) { await page.screenshot({ path: join(folder, `${lang}-390-menu.png`) }); break; }
    await page.keyboard.press('Escape');
  }
  await page.context().close();
  return names.filter((name) => !found.has(name));
}

for (const lang of ['ar', 'en']) {
  let phone;
  for (const width of [390, 1280]) {
    const where = `${lang} ${width}`, page = await open(lang, width), m = await page.evaluate(measure);
    console.log(`${where}: title ${Math.round(m.title)} px, next largest text on the first screen ${Math.round(m.next)} px, ratio ${(m.title / m.next).toFixed(2)}; ${m.styles.length} text styles on the first screen (${m.styles.join(' ')}); primary buttons ${m.primaries} on it, ${m.allPrimaries} on the page`);
    if (m.titles !== 1) fault(where, `${m.titles} h1 headings`);
    if (m.primaries > 1) fault(where, `${m.primaries} primary buttons on the first screen`);
    if (width === 390) phone = m;
    else {
      const lost = await unreachable(lang, m.links.filter((name) => !phone.links.includes(name)));
      if (lost.length) fault(`${lang} 390`, `links of the header that no button of the header opens on the phone: ${lost.join(' | ')}`);
    }
    if (m.spaced.length) fault(where, `Arabic with letter spacing: ${m.spaced.join(' | ')}`);
    if (m.clipped.length) fault(where, `Arabic with a line height under 1.65 in a box that cuts: ${m.clipped.join(' | ')}`);
    await page.screenshot({ path: join(folder, `${lang}-${width}-first.png`) });
    await page.addScriptTag({ path: axe });
    for (const theme of ['light', 'dark']) {
      await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
      await scroll(page);
      await page.screenshot({ path: join(folder, `${lang}-${width}-${theme}.png`), fullPage: true });
      const bad = await page.evaluate(() => window.axe.run({ runOnly: ['color-contrast'] }).then((r) => r.violations.flatMap((v) => v.nodes.map((n) => n.target.join(' ')))));
      if (bad.length) fault(`${where} ${theme}`, `contrast too low: ${bad.slice(0, 4).join(' | ')}${bad.length > 4 ? ` and ${bad.length - 4} more` : ''}`);
    }
    const left = await page.evaluate(() => [...window.moves.values()].filter((v) => v.travels && v.ms > 0 && !v.scroll).map((v) => v.name));
    if (left.length) fault(where, `still moves with reduced motion: ${left.join(' | ')}`);
    await page.context().close();
  }
  const small = await open(lang, 320);
  const wide = await small.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (wide > 0) fault(`${lang} 320`, `the page is ${wide} px wider than the screen`);
  await small.context().close();

  const live = await open(lang, 1280, { reducedMotion: 'no-preference' });
  await scroll(live);
  const moves = await live.evaluate(() => [...window.moves.values()]);
  console.log(`${lang} movements while loading and scrolling: ${moves.map((v) => `${v.name} ${v.scroll ? 'with the scroll' : `${v.ms} ms`}`).join(' | ') || 'none'}`);
  for (const v of moves) {
    if (v.endless) fault(lang, `never stops: ${v.name}`);
    if (v.title) fault(lang, `the title is animated: ${v.name}`);
  }
  await live.context().close();
}
await browser.close();
console.log(faults.length ? `${faults.length} to repair. Pictures: ${folder}` : `Nothing countable to repair. Pictures: ${folder}. Now look at them.`);
process.exit(faults.length ? 1 : 0);
