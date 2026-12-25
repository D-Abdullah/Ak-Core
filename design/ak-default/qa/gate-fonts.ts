// AK Default — the shipped fonts in the browser gate (2.0, T0.6; F1). qa/shipped-fonts.json names the font families whose files are in exports/fonts/. The gate loads exactly
// those files, through the @font-face rules of exports/fonts/font-face.css, and asks the browser which face it really drew the text with, whether a weight or a slant was faked, and whether a box cuts the dots or marks of an Arabic line. While the list is empty and the folder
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

// Marks every visible text whose font stack holds a shipped family. The browser names the fonts of an element together with those of the elements inside it (a code in a sentence), so
// all and families are those of both. all: the shipped files hold each character, so nothing else may draw the text; some: at least one character
// The text inside a textarea, progress or meter element is never drawn as such, so it has no font.
// fake: no file has the weight or the slant, and the browser may draw a false one. A slant is wanted in one case only: an emphasis element whose text is not Arabic (css/type.css). cut: an ancestor hides what leaves its box, and the ink of the Arabic text leaves it by more than half a pixel
const TEXTS = (faces: Face[]) => `(() => { const F = ${JSON.stringify(faces.map(({ family, range, weight }) => ({ family, range, weight })))}.map((f) => ({ family: f.family, top: Math.max(...f.weight.split(' ').map(Number)), has: f.range.split(',').map((r) => r.trim().replace(/^U\\+/i, '').split('-').map((x) => parseInt(x, 16))).map(([a, b]) => [a, b ?? a]) }));
  const pen = document.createElement('canvas').getContext('2d');
  const cut = (e, s) => { let box = null, a = e; for (; a; a = a.parentElement) { const v = getComputedStyle(a); if (/^(hidden|clip)$/.test(v.overflowY) && v.display !== 'inline') { box = a; break; } if (/^(auto|scroll)$/.test(v.overflowY)) return 0; } if (!box) return 0;
    const b = box.getBoundingClientRect(); let worst = 0; pen.font = s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily; pen.direction = s.direction;
    for (const n of e.childNodes) { if (n.nodeType !== 3 || !/[\\u0600-\\u06ff]/.test(n.textContent)) continue; const g = document.createRange(); g.selectNodeContents(n); const lines = [...g.getClientRects()].filter((l) => l.width > 1); if (!lines.length) continue;
      const m = pen.measureText(n.textContent), last = lines.at(-1); // the rectangle of a line runs from the ascent to the descent of the first font of the stack
      if (last.bottom <= b.bottom + 2 && last.top < b.bottom) worst = Math.max(worst, last.bottom - m.fontBoundingBoxDescent + m.actualBoundingBoxDescent - b.bottom); if (lines[0].top >= b.top - 2) worst = Math.max(worst, b.top - (lines[0].top + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent)); }
    return Math.round(worst * 10) / 10; };
  const textOf = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').replace(/\\s+/g, '');
  const facesOf = (e) => { const stack = getComputedStyle(e).fontFamily.split(',').map((x) => x.trim().replace(/^["']|["']$/g, '')); return F.filter((f) => stack.includes(f.family)); };
  const heldBy = (t, fs) => [...t].filter((c) => fs.some((f) => f.has.some(([a, b]) => c.codePointAt(0) >= a && c.codePointAt(0) <= b))).length;
  const out = []; for (const e of document.querySelectorAll('body *')) { const t = textOf(e), r = e.getBoundingClientRect();
    if (!t || !r.width || !r.height || e.closest('.ak-sr-only, svg, textarea, progress, meter') || !e.checkVisibility({ visibilityProperty: true })) continue;
    const s = getComputedStyle(e), mine = facesOf(e); if (!mine.length || !heldBy(t, mine)) continue;
    const emphasis = e.closest('em, i, cite, dfn') && !e.matches(':lang(ar)') && !/[\\u0600-\\u06ff]/.test(t);
    const parts = [e, ...e.querySelectorAll('*')].filter(textOf).map((x) => ({ t: textOf(x), fs: facesOf(x) }));
    e.setAttribute('data-qa-font', String(out.length)); out.push({ text: t.slice(0, 40), all: parts.every((p) => heldBy(p.t, p.fs) === [...p.t].length), families: [...new Set(parts.flatMap((p) => p.fs.map((f) => f.family)))], cut: cut(e, s),
      fake: [s.fontStyle !== 'normal' && !emphasis && /style/.test(s.fontSynthesis) && s.fontStyle, /weight/.test(s.fontSynthesis) && +s.fontWeight >= 600 && Math.max(...mine.map((f) => f.top)) < 600 && 'weight ' + s.fontWeight].filter(Boolean).join(', ') }); }
  return out; })()`;
const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

// What the browser drew with (Chrome DevTools Protocol, CSS.getPlatformFontsForNode): the real font of each text, by the name inside the font file and not by the name in the style sheet
export const fontsUsed = async (page: any, faces: Face[]) => {
  const texts: { text: string; all: boolean; families: string[]; fake: string; cut: number }[] = await page.evaluate(TEXTS(faces)), wrong: string[] = [];
  const cdp = await page.context().newCDPSession(page); await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument'), { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '[data-qa-font]' });
  if (nodeIds.length !== texts.length) throw new Error(`${texts.length} texts, ${nodeIds.length} nodes`);
  for (const [i, nodeId] of nodeIds.entries()) { const t = texts[i], { fonts }: { fonts: { familyName: string; isCustomFont: boolean; glyphCount: number }[] } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
    const ours = fonts.filter((f) => f.isCustomFont && t.families.some((x) => plain(f.familyName).startsWith(plain(x))));
    if (!fonts.length || (t.all ? ours.length !== fonts.length : !ours.length)) wrong.push(`"${t.text}" (${t.families.join(', ')}) is drawn with ${fonts.map((f) => `${f.familyName}${f.isCustomFont ? '' : ' of this computer'}`).join(', ') || 'no font'}`); }
  await cdp.detach();
  // the rules of the gate are the first style sheet of the page, so the first faces of the document are ours, in the same order
  const loaded: number[] = await page.evaluate(`[...document.fonts].slice(0, ${faces.length}).flatMap((f, i) => (f.status === 'loaded' ? [i] : []))`);
  for (const t of texts) if (t.fake) wrong.push(`"${t.text}" (${t.families.join(', ')}) is drawn with a false ${t.fake}: no shipped file has it`);
  return { checked: texts.length, wrong, loaded, cut: texts.filter((t) => t.cut > 0.5).map((t) => `"${t.text}" loses ${t.cut} px of its dots or marks`) };
};
