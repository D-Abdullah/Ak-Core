// AK Default — look sheets: each card in Arabic and English × phone and desktop × light and dark, eight pictures on one sheet, for a person to judge.
// Usage: node look.ts --only Button,TemplateWebHome [--group Marketing] [--out <dir>]
// Writes <Card>.html, <Card>.png (the same sheet as one image) and pictures/<Card>-<language>-<width>-<mode>.png.
// Default folder: .scratch/output/look/<date-time>/ in the main checkout, also from a linked worktree.
// Exit code 1: a page error, a failed or an outside request, or no pictures. Exit code 2: wrong usage, or an unknown card or group.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium, type Page } from 'playwright';
import { cardPath, cards, fontsShipped, serve } from './card-page.ts';

const usage = (msg: string): never => { console.error(`qa/look.ts: ${msg}\nUsage: node look.ts --only <Card,Card> [--group <Group,Group>] [--out <dir>]`); process.exit(2); };
const options = () => { try { return parseArgs({ options: { only: { type: 'string' }, group: { type: 'string' }, out: { type: 'string' } } }).values; } catch (e) { return usage((e as Error).message); } };
const { only, group, out } = options();
if (only === undefined && group === undefined) usage('name the cards with --only or --group');
if (out === '') usage('--out needs a folder');
const all = cards();
const names = (option: string, value: string | undefined, known: string[]) => {
  if (value === undefined) return [];
  const found = value.split(',').map((x) => x.trim()).filter(Boolean), unknown = found.filter((x) => !known.includes(x));
  if (!found.length) usage(`--${option} needs at least one name`);
  if (unknown.length) usage(`unknown --${option} value(s): ${unknown.join(', ')}${option === 'group' ? ` (known: ${known.join(', ')})` : ''}`);
  return found;
};
const wantedCards = names('only', only, all.map((c) => c.name)), wantedGroups = names('group', group, [...new Set(all.map((c) => c.group))]);
const chosen = all.filter((c) => wantedCards.includes(c.name) || wantedGroups.includes(c.group));

const defaultFolder = () => {
  const main = /^worktree (.+)$/m.exec(execFileSync('git', ['worktree', 'list', '--porcelain'], { cwd: import.meta.dirname, encoding: 'utf8' }))?.[1];
  if (!main) throw new Error('git names no main checkout; give a folder with --out');
  const now = new Date(), two = (n: number) => String(n).padStart(2, '0');
  return join(main, '.scratch', 'output', 'look', `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}-${two(now.getHours())}${two(now.getMinutes())}${two(now.getSeconds())}`);
};

const LIMIT = 4000; // px of page height in one picture; a longer page is cut, and its label says so
const SIZES = [{ name: 'phone', width: 390, height: 844, shown: 300 }, { name: 'desktop', width: 1280, height: 800, shown: 640 }];
const problems = new Set<string>();
type Picture = { file: string; label: string; shown: number };

const watch = (page: Page, label: string, origin: string) => {
  const note = (what: string) => problems.add(`${label}: ${what}`);
  page.on('pageerror', (e) => note(`page error: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') note(`console error: ${m.text()}`); });
  page.on('request', (r) => { if (!/^(data|blob):/.test(r.url()) && !r.url().startsWith(`${origin}/`)) note(`outside request: ${r.url()}`); });
  page.on('requestfailed', (r) => note(`failed request: ${r.url()} (${r.failure()?.errorText})`));
  page.on('response', (r) => { if (r.status() >= 400) note(`status ${r.status()}: ${r.url()}`); });
};

const sheet = (card: string, pictures: Picture[]) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${card} — look sheet</title>
<style>body { margin: 0; padding: 16px; width: max-content; background: #d9d9d9; color: #111; font: 16px/1.4 sans-serif; } h1 { margin: 0 0 12px; font-size: 24px; }
main { display: grid; grid-template-columns: repeat(4, max-content); gap: 16px; align-items: start; } figure { margin: 0; } figcaption { margin-bottom: 4px; font-weight: 600; } img { display: block; }</style></head>
<body><h1>${card}</h1><main>
${pictures.map((p) => `<figure><figcaption>${p.label}</figcaption><a href="pictures/${p.file}"><img src="pictures/${p.file}" width="${p.shown}" alt="${card}, ${p.label}"></a></figure>`).join('\n')}
</main></body></html>
`;

const run = async () => {
  const folder = out === undefined ? defaultFolder() : resolve(out); mkdirSync(join(folder, 'pictures'), { recursive: true });
  const { server, port } = await serve('127.0.0.1', 0), origin = `http://127.0.0.1:${port}`;
  let count = 0, sheets = 0;
  try {
    const browser = await chromium.launch();
    try {
      for (const { name } of chosen) {
        const pictures: Picture[] = [];
        for (const lang of ['ar', 'en']) for (const size of SIZES) for (const mode of ['light', 'dark']) {
          const label = `${lang === 'ar' ? 'Arabic' : 'English'}, ${size.name} ${size.width}, ${mode}`, file = `${name}-${lang}-${size.width}-${mode}.png`;
          const page = await browser.newPage({ viewport: { width: size.width, height: size.height }, reducedMotion: 'reduce', colorScheme: mode === 'dark' ? 'dark' : 'light' });
          try {
            watch(page, `${name} (${label})`, origin);
            await page.goto(origin + cardPath(name, lang, mode), { waitUntil: 'load' });
            // Pictures below the first screen may wait for a scroll that never comes
            await page.evaluate(async () => { const images = [...document.images]; for (const i of images) i.loading = 'eager'; const broken = await Promise.all(images.map((i) => i.decode().then(() => '', () => i.currentSrc || i.src || 'an image without a source'))); await document.fonts.ready; return broken.filter(Boolean); }).then((broken) => { for (const src of broken) problems.add(`${name}: a picture that cannot be read: ${src.replace(origin, '').slice(0, 120)}`); });
            // A card with language panels must have one for this language, or the picture has a false label
            if (await page.evaluate((l) => document.querySelector('.pv-dirs') !== null && document.querySelector(`.pv-dirs > .pv-panel[lang="${l}"]`) === null, lang)) problems.add(`${name}: no panel in ${lang === 'ar' ? 'Arabic' : 'English'}`);
            const full = await page.evaluate(() => document.documentElement.scrollHeight), height = Math.min(full, LIMIT);
            await page.screenshot({ path: join(folder, 'pictures', file), fullPage: true, animations: 'disabled', clip: { x: 0, y: 0, width: size.width, height } });
            pictures.push({ file, label: full > LIMIT ? `${label} (cut: ${LIMIT} of ${full} px)` : label, shown: size.shown }); count++;
          } catch (e) { problems.add(`${name} (${label}): ${(e as Error).message}`); } finally { await page.close(); }
        }
        if (!pictures.length) continue;
        const html = join(folder, `${name}.html`), png = join(folder, `${name}.png`); writeFileSync(html, sheet(name, pictures));
        const page = await browser.newPage({ viewport: { width: 2000, height: 800 } });
        try { await page.goto(pathToFileURL(html).href, { waitUntil: 'load' }); await page.screenshot({ path: png, fullPage: true }); sheets++; console.log(png); } finally { await page.close(); }
      }
    } finally { await browser.close(); }
  } finally { server.close(); }
  if (!count) problems.add('no pictures were written');
  if (!fontsShipped()) console.log('Note: exports/fonts/ holds no font files yet, so the pictures show the fonts of this computer.');
  console.log(`${count} pictures, ${sheets} sheets, ${problems.size} problems: ${folder}`);
  for (const p of problems) console.error(`PROBLEM ${p}`);
  process.exitCode = problems.size ? 1 : 0;
};
await run().catch((e: Error) => { console.error(`qa/look.ts: ${e.message}`); process.exitCode = 1; });
