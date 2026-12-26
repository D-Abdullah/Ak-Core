// AK Default — every page card with every demo theme: the contrast rule of axe and sideways overflow, in four modes, Arabic and English, at 390 and 1280 px.
// Usage: cd qa && node theme-pages.ts [--only TemplateWebHome,TemplatePricing] [--theme demo-forest]. Build first; it reads components/ and exports/brands/.
// Every page must show the template, with the same number of texts in each mode. It does not check the rest of axe, hover or pressed colours, focus rings or
// clipped text: run.ts does that for AK Default itself. Text that axe does not decide is measured here; over a background image it is only counted and printed.
// Exit 1 on a finding, 2 when the call is refused or no page was checked.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { cardPath, cards, LANGS, MODES, serve } from './card-page.ts';
import { loadSteady } from './gate-load.ts';
import { THEMES } from '../source/tokens/theme.ts';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const AXE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const WIDTHS = [390, 1280];

const refuse = (why: string): never => { console.error(`qa/theme-pages.ts: ${why}`); process.exit(2); };
const options = (() => {
  try { return parseArgs({ options: { only: { type: 'string' }, theme: { type: 'string' } } }).values; }
  catch (e) { return refuse((e as Error).message); }
})();
/** The names of a comma-separated option, each of which must be known; every known name when the option is absent. */
const chosen = (option: string, value: string | undefined, known: string[]) => {
  if (value === undefined) return known;
  const names = value.split(',').map((x) => x.trim()).filter(Boolean), bad = names.filter((x) => !known.includes(x));
  if (!names.length || bad.length) refuse(`--${option}: ${bad.length ? `unknown ${bad.join(', ')}` : 'no name given'}`);
  return [...new Set(names)];
};
const pages = chosen('only', options.only, cards().map((c) => c.name).filter((n) => n.startsWith('Template')));
const themes = chosen('theme', options.theme, Object.keys(THEMES));

// Names what sticks out of the page on either side. Only the outermost element is named, so one wide block is one name
const OVERFLOWERS = `(() => { const W = document.documentElement.clientWidth, out = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > W + 1 || r.left < -1); };
  return [...new Set([...document.body.querySelectorAll('*')].filter((e) => !e.closest('.ak-sr-only') && out(e) && !(e.parentElement !== document.body && out(e.parentElement)))
    .map((e) => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\\s+/).join('.') : '')))].slice(0, 5).join(', '); })()`;
// A page shell cuts what is wider than itself, so such a part does not widen the document and nobody can scroll to it. Parts inside a box that scrolls or cuts by
// its own rule (a table, a carousel, a shortened text) are meant that way, and a fixed or hidden part is not in the flow of the page
const CUT = `(() => { const cuts = (e) => getComputedStyle(e).overflowX !== 'visible';
  return [...document.querySelectorAll('.ak-shell')].flatMap((shell) => { const s = shell.getBoundingClientRect(); if (!s.width) return [];
    const out = (e) => { const r = e.getBoundingClientRect(); if (!r.width || !r.height || (r.right <= s.right + 1 && r.left >= s.left - 1)) return false;
      if (e.closest('.ak-sr-only, .ak-skip-link, dialog, [popover]') || getComputedStyle(e).visibility === 'hidden') return false;
      for (let x = e; x && x !== shell; x = x.parentElement) { if (getComputedStyle(x).position === 'fixed' || (x !== e && cuts(x))) return false; }
      return true; };
    return [...shell.querySelectorAll('*')].filter((e) => out(e) && !(e.parentElement !== shell && out(e.parentElement)))
      .map((e) => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\\s+/).join('.') : '')); }).slice(0, 5).join(', '); })()`;
// axe does not judge every text. It leaves some undecided (one character, overlapped, a picture behind), and it passes over most Arabic words without saying so:
// to find icon fonts it compares the width of a first letter with the drawn word, and joined letters look like one. So every shown text that axe did not decide
// is measured here from the computed colours, by the same sum as in run.ts (which does not export it), with the opacity of every ancestor composited. Over a
// background image there is no one colour, so such a text is only counted. For each instance of the template the answer says what is shown and what was judged
const CONTRAST = (card: string, lang: string) => `(async () => { const r = await axe.run(document, { runOnly: { type: 'rule', values: ['color-contrast'] } });
  const canvas = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true });
  const rgb = (c) => { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = c; canvas.fillRect(0, 0, 1, 1); const d = canvas.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (top, c) => { const k = c[3] * (1 - top[3]); return [top[0] + c[0] * k, top[1] + c[1] * k, top[2] + c[2] * k, top[3] + k]; }; // top holds colour times alpha
  const channel = (x) => (x / 255 <= 0.03928 ? x / 255 / 12.92 : ((x / 255 + 0.055) / 1.055) ** 2.4);
  const lum = (c) => 0.2126 * channel(c[0]) + 0.7152 * channel(c[1]) + 0.0722 * channel(c[2]);
  // the colour on the screen where the box of e is, with or without a colour painted on top; an opacity fades an element with everything inside it
  const paint = (e, top) => { let p = over([0, 0, 0, 0], top || [0, 0, 0, 0]), image = false;
    for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); image ||= p[3] < 0.999 && s.backgroundImage !== 'none'; p = over(p, rgb(s.backgroundColor)); const o = parseFloat(s.opacity); p = p.map((v) => v * o); }
    return { colour: over(p, [255, 255, 255, 1]), image }; };
  const shown = (e) => e.getClientRects().length > 0 && e.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  // the elements that hold a word or a number that is on the screen; a control that is switched off has no contrast rule
  const texts = [...document.body.querySelectorAll('*')].filter((e) => !e.closest('.ak-sr-only, svg, select, script, style, template, :disabled, [aria-disabled="true"], [inert]') && !e.closest('label')?.control?.disabled
    && shown(e) && !/inset\\(50%\\)/.test(getComputedStyle(e).clipPath) && [...e.childNodes].some((n) => { if (n.nodeType !== 3 || !/[\\p{L}\\p{N}]/u.test(n.textContent)) return false;
      const g = document.createRange(); g.selectNodeContents(n); const q = g.getBoundingClientRect(); return q.width > 0 && q.height > 0; }));
  const of = (list) => list.flatMap((v) => v.nodes).map((node) => ({ node, e: document.querySelector(node.target.join(' ')) }));
  const passes = of(r.passes), failed = of(r.violations), undecided = of(r.incomplete);
  const judged = new Set([...passes, ...failed].map((x) => x.e)), left = new Map(undecided.map((x) => [x.e, x.node.target.join(' ')]));
  const tag = (x) => x.tagName.toLowerCase() + (typeof x.className === 'string' && x.className ? '.' + x.className.trim().split(/\\s+/).join('.') : '');
  for (const e of texts) if (!judged.has(e) && !left.has(e)) left.set(e, (e.parentElement ? tag(e.parentElement) + ' > ' : '') + tag(e) + ' "' + e.textContent.trim().replace(/\\s+/g, ' ').slice(0, 30) + '"');
  let measured = 0, unmeasured = 0; const bad = [];
  for (const [e, label] of left) { if (!e) { unmeasured++; continue; }
    const under = paint(e), s = getComputedStyle(e); if (under.image) { unmeasured++; continue; }
    const text = paint(e, rgb(e.closest('svg') ? s.fill : s.webkitTextFillColor)).colour;
    const pair = [lum(text), lum(under.colour)].sort((a, b) => a - b), ratio = (pair[1] + 0.05) / (pair[0] + 0.05), big = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && +s.fontWeight >= 700);
    measured++; judged.add(e); if (ratio < (big ? 3 : 4.5)) bad.push(label + ' ' + (Math.floor(ratio * 100) / 100) + ':1 (measured)'); }
  for (const x of failed) { const d = x.node.any.map((y) => y.data).find((y) => y && y.fgColor); bad.push(x.node.target.join(' ') + (d ? ' ' + d.fgColor + ' on ' + d.bgColor + ' ' + d.contrastRatio + ':1' : '')); }
  const instances = [...document.querySelectorAll('.pv-panel[lang="${lang}"] [data-ak-component="${card}"]')].map((root) => {
    const inside = texts.filter((e) => root.contains(e)); return { shown: shown(root), texts: inside.length, judged: inside.filter((e) => judged.has(e)).length }; });
  return { passed: passes.length, measured, unmeasured, bad, instances }; })()`;

const { server, port } = await serve('127.0.0.1', 0);
const browser = await chromium.launch();
const findings = new Map<string, string[]>(); // one fault shows in many runs: it is printed once, with the places
const found = (what: string, where: string) => { findings.set(what, [...(findings.get(what) ?? []), where]); };
let checked = 0, texts = 0, measured = 0, unmeasured = 0;

const check = async (card: string, name: string, lang: string) => {
  const theme = THEMES[name], context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage(), at = `${card} ${name} ${lang}`;
  page.on('pageerror', (e: Error) => found(`${card}: page error ${String(e)}`, at));
  page.on('response', (r: any) => { if (r.status() >= 400) found(`${card}: ${new URL(r.url()).pathname} answered ${r.status()}`, at); });
  await loadSteady(page, async () => {
    await page.goto(`http://127.0.0.1:${port}${cardPath(card, lang, MODES[0])}`, { waitUntil: 'load' });
    await page.addStyleTag({ url: `/exports/brands/${name}.css` });
    await page.addStyleTag({ content: '* { transition: none !important; }' }); // a mode switch must show its end colours at once
  });
  await page.evaluate(([brand, motion, motif]: string[]) => { const root = document.documentElement; root.dataset.akBrand = brand; root.dataset.akMotion = motion; if (motif === 'off') root.dataset.akMotif = 'off'; }, [name, theme.motion, theme.motif]);
  // a brand file that did not load would let every check pass on AK Default itself
  const radius = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--radius-card').trim());
  if (theme.radius['radius-card'] && radius !== theme.radius['radius-card']) found(`${card}: the theme ${name} is not applied (--radius-card is "${radius}")`, at);
  // the pages set Arabic headlines in the text face; the headline face of a theme must win over that
  const face = await page.evaluate(() => [...document.querySelectorAll('.ak-home, .ak-hero, .ak-pub, .ak-acc')].map((e) => getComputedStyle(e).getPropertyValue('--font-display').trim()));
  if (theme.type['font-display'] && face.some((f: string) => f !== theme.type['font-display'])) found(`${card}: the headline face of the theme ${name} is overridden`, at);
  await page.addScriptTag({ content: AXE });
  await page.evaluate(() => document.fonts.ready);
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    const counts: [string, number][] = []; // the shown texts of the template in each mode
    for (const mode of MODES) {
      await page.evaluate((m: string) => { document.documentElement.dataset.theme = m; return new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))); }, mode);
      const where = `${name} ${lang} ${mode} ${width}px`;
      const scroll: number = await page.evaluate(() => document.documentElement.scrollWidth);
      if (scroll > width + 1) found(`${card}: sideways overflow at ${width}px, ${await page.evaluate(OVERFLOWERS)}`, `${where} (${scroll}px)`);
      const cut: string = await page.evaluate(CUT);
      if (cut) found(`${card}: cut at the edge of the page shell, ${cut}`, where);
      const contrast: { passed: number; measured: number; unmeasured: number; bad: string[]; instances: { shown: boolean; texts: number; judged: number }[] } = await page.evaluate(CONTRAST(card, lang));
      texts += contrast.passed; measured += contrast.measured; unmeasured += contrast.unmeasured;
      for (const node of contrast.bad) found(`${card}: contrast ${node}`, where);
      // asked of each theme, language, mode and width on its own: the totals of the whole run say nothing about one empty page
      const { instances } = contrast;
      if (!instances.length || instances.some((i) => !i.shown || !i.texts)) found(`${card}: the template is not shown, or shows no text`, where);
      else if (instances.some((i) => !i.judged)) found(`${card}: no text of the template could be judged for contrast`, where);
      counts.push([mode, instances.reduce((n, i) => n + i.texts, 0)]);
    }
    // a mode changes colours, never what is on the page
    const most = Math.max(...counts.map(([, n]) => n));
    for (const [mode, n] of counts) if (n < most) found(`${card}: shows ${n} texts, ${most} in another mode`, `${name} ${lang} ${mode} ${width}px`);
  }
  await context.close();
};

const queue = pages.flatMap((card) => themes.flatMap((theme) => LANGS.map((lang) => [card, theme, lang] as const)));
const done = new Set<string>();
try {
  await Promise.all(Array.from({ length: 3 }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) { await check(...next); done.add(next[0]); checked++; }
  }));
} catch (e) {
  refuse(`a page could not be checked (a theme file that did not load ends here too): ${String(e).slice(0, 300)}`);
} finally { await browser.close(); server.close(); }

for (const [what, where] of [...findings].sort()) console.log(`FINDING ${what}\n  at ${where.slice(0, 4).join('; ')}${where.length > 4 ? ` and ${where.length - 4} more` : ''}`);
console.log(`${done.size} page card(s), ${themes.join(' and ')}: ${checked} page loads, each in ${MODES.length} modes at ${WIDTHS.join(' and ')} px; contrast: ${texts} texts judged good by axe, ${measured} that axe did not decide measured here, ${unmeasured} over a picture and not measured`);
if (!checked || !texts) refuse('no page was checked');
console.log(findings.size ? `FINDINGS ${findings.size}` : 'THEMES ON PAGES OK: 0 findings');
process.exit(findings.size ? 1 : 0);
