// AK Default — the shipped fonts in the browser gate (2.0, T0.6; F1). qa/shipped-fonts.json names the font families whose files are in exports/fonts/. The gate loads exactly
// those files, through the @font-face rules of exports/fonts/font-face.css, and asks the browser which face it really drew the text with. While the list is empty and the folder
// holds no font, the gate says so: the cards are then drawn with the fonts of the computer.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export type Face = { family: string; weight: string; file: string; range: string; css: string };
const FONTS = ['exports', 'fonts'];
const value = (rule: string, name: string) => new RegExp(`(?:^|[;{\\s])${name}\\s*:\\s*([^;}]+)`).exec(rule)?.[1].trim() ?? '';
export const faceId = (f: Face) => `shipped face ${f.family} ${f.weight} (${f.file})`; // the name of its counter: pages on which the browser loaded it

export const readFonts = (root: string, shipped: string[]) => {
  const folder = join(root, ...FONTS), sheet = readFileSync(join(folder, 'font-face.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const all: Face[] = (sheet.match(/@font-face\s*\{[^}]*\}/g) ?? []).map((css) => ({ css, family: value(css, 'font-family').replace(/^["']|["']$/g, ''), weight: value(css, 'font-weight') || '400', range: value(css, 'unicode-range') || 'U+0-10FFFF',
    file: /url\(["']?\/assets\/fonts\/([^"')]+)["']?\)/.exec(css)?.[1] ?? '' }));
  const faces = all.filter((f) => shipped.includes(f.family)), files = readdirSync(folder).filter((f) => /\.(woff2?|ttf|otf)$/i.test(f)), problems: { rule: string; detail: string }[] = [];
  for (const s of shipped) if (!faces.some((f) => f.family === s)) problems.push({ rule: 'font-face-missing', detail: `${s} is in qa/shipped-fonts.json, but font-face.css has no @font-face for it` });
  for (const f of faces) if (!f.file || !existsSync(join(folder, f.file))) problems.push({ rule: 'font-file-missing', detail: `${f.family} ${f.weight}: exports/fonts/${f.file || '(no /assets/fonts/ address)'} does not exist` });
  for (const f of files) if (!faces.some((x) => x.file === f)) problems.push({ rule: 'font-file-unused', detail: `exports/fonts/${f}: no @font-face of a family in qa/shipped-fonts.json uses it` });
  // font-display: optional or swap would let the first paint, and with it the result, depend on the speed of the machine
  return { faces, problems, css: faces.map((f) => f.css.replace(/font-display\s*:\s*[a-z]+/, 'font-display: block')).join('\n') };
};

// Marks every visible text whose font stack holds a shipped family. all: the shipped files hold each of its characters, so nothing else may draw it; some: at least one character
const TEXTS = (faces: Face[]) => `(() => { const F = ${JSON.stringify(faces.map(({ family, range }) => ({ family, range })))}.map((f) => ({ family: f.family, has: f.range.split(',').map((r) => r.trim().replace(/^U\\+/i, '').split('-').map((x) => parseInt(x, 16))).map(([a, b]) => [a, b ?? a]) }));
  const out = []; for (const e of document.querySelectorAll('body *')) { const t = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').replace(/\\s+/g, ''), r = e.getBoundingClientRect();
    if (!t || !r.width || !r.height || e.closest('.ak-sr-only, svg') || !e.checkVisibility({ visibilityProperty: true })) continue;
    const stack = getComputedStyle(e).fontFamily.split(',').map((x) => x.trim().replace(/^["']|["']$/g, '')), mine = F.filter((f) => stack.includes(f.family)); if (!mine.length) continue;
    const held = [...t].filter((c) => mine.some((f) => f.has.some(([a, b]) => c.codePointAt(0) >= a && c.codePointAt(0) <= b))).length; if (!held) continue;
    e.setAttribute('data-qa-font', String(out.length)); out.push({ text: t.slice(0, 40), all: held === [...t].length, families: [...new Set(mine.map((f) => f.family))] }); }
  return out; })()`;
const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

// What the browser drew with (Chrome DevTools Protocol, CSS.getPlatformFontsForNode): the real font of each text, by the name inside the font file and not by the name in the style sheet
export const fontsUsed = async (page: any, faces: Face[]) => {
  const texts: { text: string; all: boolean; families: string[] }[] = await page.evaluate(TEXTS(faces)), wrong: string[] = [];
  const cdp = await page.context().newCDPSession(page); await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument'), { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '[data-qa-font]' });
  if (nodeIds.length !== texts.length) throw new Error(`${texts.length} texts, ${nodeIds.length} nodes`);
  for (const [i, nodeId] of nodeIds.entries()) { const t = texts[i], { fonts }: { fonts: { familyName: string; isCustomFont: boolean; glyphCount: number }[] } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
    const ours = fonts.filter((f) => f.isCustomFont && t.families.some((x) => plain(f.familyName).startsWith(plain(x))));
    if (!fonts.length || (t.all ? ours.length !== fonts.length : !ours.length)) wrong.push(`"${t.text}" (${t.families.join(', ')}) is drawn with ${fonts.map((f) => `${f.familyName}${f.isCustomFont ? '' : ' of this computer'}`).join(', ') || 'no font'}`); }
  await cdp.detach();
  // the rules of the gate are the first style sheet of the page, so the first faces of the document are ours, in the same order
  const loaded: number[] = await page.evaluate(`[...document.fonts].slice(0, ${faces.length}).flatMap((f, i) => (f.status === 'loaded' ? [i] : []))`);
  return { checked: texts.length, wrong, loaded };
};
