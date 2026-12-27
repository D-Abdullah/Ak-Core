// AK Default — illustrations. The drawings are the hand-written SVG files in exports/illustrations/; this file reads them, checks them and puts them into a preview.
// The rules for a new drawing are in exports/illustrations/README.md, the record of author and licence in exports/illustrations/LICENSES.md.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { SEM } from './model.ts';

const DIR = join(import.meta.dirname, '..', 'exports', 'illustrations');
// The only colours of a drawing, each with its one job
export const ILLUSTRATION_COLORS: Record<string, string> = {
  'color-text-primary': 'outline of an object', 'color-border-strong': 'line inside an object', 'color-bg-surface-raised': 'paper, and light on the wall', 'color-bg-surface-sunken': 'wall and inside of an object',
  'color-accent-subtle': 'furniture', 'color-action-primary-bg': 'the one thing the picture is about', 'color-text-on-accent': 'line on that thing', 'color-signature-fill': 'small metal parts', 'color-scrim': 'shade',
};
const SHADE = '0.16'; // how strong the shade is; the same in every drawing
const LINE = 'var(--size-stroke-icon)';
const SHAPES: Record<string, string[]> = {
  g: [], path: ['d'], rect: ['x', 'y', 'width', 'height', 'rx'], circle: ['cx', 'cy', 'r'], ellipse: ['cx', 'cy', 'rx', 'ry'], line: ['x1', 'y1', 'x2', 'y2'], polyline: ['points'], polygon: ['points'],
};
// What every drawing says on its <svg>, besides its size: ready to paste, decorative, mirrored in Arabic
const ROOT: Record<string, string> = { xmlns: 'http://www.w3.org/2000/svg', class: 'ak-illustration', fill: 'none', 'stroke-width': LINE, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false', 'data-ak-mirror': '' };

// A note in a drawing is one plain line. Anything else between <!-- and --> stays in the text and is refused: browsers do not all end a comment at the same place
const NOTE = /<!-- [\w ,.]+ -->\s*/g;
const attributes = (s: string) => [...s.matchAll(/([^\s=]+)="([^"]*)"/g)].map((m): [string, string] => [m[1], m[2]]);

// One drawing. Everything that is not on the short list of shapes and attributes is refused, so a script, a link, a style, a picture or a text cannot get in under any name
export function drawingProblems(svg: string): string[] {
  const fails: string[] = [], body = svg.replace(NOTE, ''), open: string[] = [];
  let at = 0, first = true;
  for (const m of body.matchAll(/<(\/?)([\w:-]+)((?:\s+[^\s=<>"/]+="[^"<>]*")*)\s*(\/?)>/g)) {
    const between = body.slice(at, m.index).trim(), [, end, name, rest, closed] = m; at = m.index + m[0].length;
    if (between) fails.push(`text or code that is no shape: "${between.slice(0, 40)}"`);
    if (end) { if (open.pop() !== name) fails.push(`</${name}> closes another element`); continue; }
    if (!closed) open.push(name);
    const attrs = attributes(rest), twice = attrs.map(([k]) => k).filter((k, i, all) => all.indexOf(k) !== i);
    if (twice.length) fails.push(`<${name}> has ${twice[0]} twice`);
    if (first) { first = false;
      const got = Object.fromEntries(attrs), size = /^0 0 (\d+) (\d+)$/.exec(got.viewBox ?? '');
      if (name !== 'svg') { fails.push(`the first element is <${name}>, not <svg>`); continue; }
      for (const [k, v] of Object.entries(ROOT)) if (got[k] !== v) fails.push(`<svg> needs ${k}="${v}"`);
      for (const [k] of attrs) if (!(k in ROOT) && !['viewBox', 'width', 'height'].includes(k)) fails.push(`the attribute ${k} is not allowed on <svg>`);
      if (!size || got.width !== size[1] || got.height !== size[2] || +size[1] * 3 !== +size[2] * 4) fails.push('<svg> needs a viewBox "0 0 w h" of 4 to 3 and the same width and height');
      continue; }
    if (!Object.hasOwn(SHAPES, name)) { fails.push(`<${name}> is not allowed`); continue; }
    const fill = attrs.find(([k]) => k === 'fill')?.[1], opacity = attrs.find(([k]) => k === 'fill-opacity')?.[1];
    for (const [k, v] of attrs) {
      if (k === 'fill' || k === 'stroke') { const token = /^var\(--([a-z0-9-]+)\)$/.exec(v)?.[1]; if (!token || !Object.hasOwn(ILLUSTRATION_COLORS, token)) fails.push(`<${name}> ${k}="${v}" is not one of the colour tokens of the drawings`); }
      else if (k !== 'fill-opacity' && k !== 'transform' && !SHAPES[name].includes(k)) fails.push(`the attribute ${k} is not allowed on <${name}>`);
      else if (/&|url|var/i.test(v)) fails.push(`<${name}> ${k}="${v}" is not a plain value`); }
    if ((fill === 'var(--color-scrim)' ? SHADE : undefined) !== opacity) fails.push(`<${name}>: a shade is fill="var(--color-scrim)" with fill-opacity="${SHADE}", and nothing else has an opacity`);
  }
  if (first) fails.push('there is no <svg>');
  if (body.slice(at).trim()) fails.push(`text or code that is no shape: "${body.slice(at).trim().slice(0, 40)}"`);
  if (open.length) fails.push(`<${open.at(-1)}> is not closed`);
  return fails;
}

// The licence record: one row per drawing with file, author, date, tool and licence
export function licenceProblems(record: string, drawings: string[]): string[] {
  const rows = record.split('\n').flatMap((l) => (/^\| `[^`]+` \|/.test(l) ? [l.split('|').slice(1, -1).map((c) => c.trim())] : [])), names = rows.map((r) => r[0].replaceAll('`', ''));
  return [...drawings.filter((f) => !names.includes(f)).map((f) => `${f} has no row (file, author, date, tool, licence)`), ...names.filter((f) => !drawings.includes(f)).map((f) => `${f} has a row but no file`),
    ...names.filter((f, i) => names.indexOf(f) !== i).map((f) => `${f} has two rows`),
    ...rows.flatMap((r, i) => (r.length === 5 && r.every(Boolean) && /^\d{4}-\d\d-\d\d$/.test(r[2]) ? [] : [`the row of ${names[i]} needs file, author, date (YYYY-MM-DD), tool and licence`]))];
}

const FILES = existsSync(DIR) ? readdirSync(DIR).sort() : [], DRAWINGS = FILES.filter((f) => f.endsWith('.svg'));
const read = (f: string) => readFileSync(join(DIR, f), 'utf8');

// The whole folder. card = source of the preview that must show every drawing, because only a drawing on a card is looked at in all modes
export function illustrationProblems(card: string): string[] {
  const at = (f: string, fails: string[]) => fails.map((x) => `exports/illustrations/${f}: ${x}`);
  return [...Object.keys(ILLUSTRATION_COLORS).filter((t) => !(t in SEM)).map((t) => `source/illustrations.ts: ${t} is not a colour token`),
    ...(DRAWINGS.length ? [] : ['exports/illustrations: there are no drawings']),
    ...['README.md', 'LICENSES.md'].filter((f) => !FILES.includes(f)).map((f) => `exports/illustrations/${f} is missing`),
    ...FILES.filter((f) => !/^(README|LICENSES)\.md$|^[a-z]+(-[a-z]+)*\.svg$/.test(f)).flatMap((f) => at(f, ['only hand-written SVG drawings with lower-case names belong here'])),
    ...DRAWINGS.flatMap((f) => at(f, [...drawingProblems(read(f)), ...(card.includes(`{{illustration:${f.slice(0, -4)}}}`) ? [] : ['is not shown on the Illustrations card'])])),
    ...(FILES.includes('LICENSES.md') ? at('LICENSES.md', licenceProblems(read('LICENSES.md'), DRAWINGS)) : [])];
}

// The drawing for a page, or undefined when there is none with that name. With a label it is a picture with a name for screen readers, without one it is decoration
export function illustration(name: string, label = ''): string | undefined {
  if (!DRAWINGS.includes(`${name}.svg`)) return undefined;
  const svg = read(`${name}.svg`).replace(NOTE, '').replace(' xmlns="http://www.w3.org/2000/svg"', '').trim();
  return label ? svg.replace('aria-hidden="true"', () => `role="img" aria-label="${label.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')}"`) : svg;
}
