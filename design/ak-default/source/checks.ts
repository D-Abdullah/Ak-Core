// AK Default — verification: contrast (WCAG 2.x gate + APCA advisory), CVD separation, tier discipline.
import { wcag, apca, deltaE, SIMS } from './color.ts';
const rgbaParts = (c: string) => c.match(/[\d.]+/g)!.map(Number);
const toHex = (r: number, g: number, b: number) => '#' + [r, g, b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
// round 1 (D-10, Codex P1-02): translucent colours are composited, never skipped. fg over bg; a translucent bg over color-bg-canvas of the same mode.
export function composite(c: string, under: string): string {
  if (!c.startsWith('rgba')) return c;
  const [r, g, b, a = 1] = rgbaParts(c); const u = under.startsWith('#') ? [1, 3, 5].map((i) => parseInt(under.slice(i, i + 2), 16)) : rgbaParts(under);
  return toHex(r * a + u[0] * (1 - a), g * a + u[1] * (1 - a), b * a + u[2] * (1 - a));
}
import { PRIMS, ALPHA, SEM, COMP, MODES, SHADOW, RADIUS, DURATION, EASING, type Mode } from './model.ts';

export function resolve(name: string, mode: Mode, depth = 0, prims: Record<string, { hex: string }> = PRIMS): string {
  if (depth > 16) throw new Error(`alias chain too deep: ${name}`);
  if (SEM[name]) return resolve(SEM[name][mode], mode, depth + 1, prims);
  if (COMP[name]) return resolve(COMP[name][0], mode, depth + 1, prims);
  if (prims[name]) return prims[name].hex;
  if (ALPHA[name]) return ALPHA[name];
  throw new Error(`unknown token: ${name}`);
}

type Kind = 'text' | 'large' | 'ui' | 'deco' | 'exempt';
const BG = ['color-bg-canvas', 'color-bg-surface', 'color-bg-surface-raised', 'color-bg-surface-sunken', 'color-bg-overlay'];
export const PAIRS: [string, string, Kind][] = [];
for (const t of ['color-text-primary', 'color-text-secondary', 'color-text-muted', 'color-text-link', 'color-text-link-hover']) for (const b of BG) PAIRS.push([t, b, 'text']);
for (const b of ['color-bg-hover', 'color-bg-selected', 'color-accent-subtle', 'color-bg-active']) for (const t of ['color-text-primary', 'color-text-secondary', 'color-text-muted']) PAIRS.push([t, b, 'text']);
PAIRS.push(['color-text-inverse', 'color-bg-inverse', 'text'], ['color-tooltip-text', 'color-tooltip-bg', 'text'], ['color-border-inverse', 'color-bg-inverse', 'ui']);
for (const s of ['', '-hover', '-active']) {
  PAIRS.push(['color-text-on-accent', `color-action-primary-bg${s}`, 'text'], ['color-action-destructive-text', `color-action-destructive-bg${s}`, 'text']);
  PAIRS.push(['color-action-secondary-text', `color-action-secondary-bg${s}`, 'text']);
}
PAIRS.push(['color-action-ghost-text', 'color-action-ghost-bg', 'text'], ['color-action-ghost-text', 'color-action-ghost-bg-hover', 'text'], ['color-action-ghost-text', 'color-action-ghost-bg-active', 'text']);
PAIRS.push(['color-action-secondary-border', 'color-bg-surface', 'ui']);
for (const f of ['success', 'warning', 'danger', 'info']) {
  PAIRS.push([`color-feedback-${f}-text`, `color-feedback-${f}-bg`, 'text'], [`color-feedback-${f}-text`, 'color-bg-surface', 'text']);
  PAIRS.push([`color-feedback-${f}-icon`, `color-feedback-${f}-bg`, 'ui'], [`color-feedback-${f}-icon`, 'color-bg-surface', 'ui']);
}
for (const b of ['color-bg-canvas', 'color-bg-surface', 'color-bg-surface-sunken', 'color-bg-overlay']) {
  PAIRS.push(['color-border-strong', b, 'ui'], ['color-border-control-hover', b, 'ui'], ['color-border-focus', b, 'ui'], ['color-border-selected', b, 'ui']);
}
// two-tone focus: the outer ring must separate from the inner gap color
PAIRS.push(['color-focus-ring', 'color-focus-ring-inner', 'ui']);
PAIRS.push(['color-signature-text', 'color-bg-surface', 'large'], ['color-signature-text', 'color-bg-canvas', 'large'], ['color-signature-on-fill', 'color-signature-fill', 'text']);
PAIRS.push(['color-text-primary', 'color-highlight', 'text'], ['color-text-primary', 'color-selection', 'text']);
PAIRS.push(['color-dataviz-label', 'color-bg-surface', 'text'], ['color-dataviz-axis', 'color-bg-surface', 'ui']);
for (let i = 1; i <= 8; i++) PAIRS.push([`color-dataviz-cat-${i}`, 'color-bg-surface', 'ui']);
for (const i of [1, 7]) PAIRS.push([`color-dataviz-div-${i}`, 'color-bg-surface', 'ui']);
PAIRS.push(['color-text-disabled', 'color-bg-surface', 'exempt'], ['color-action-disabled-text', 'color-action-disabled-bg', 'exempt'], ['color-action-disabled-border', 'color-bg-surface', 'exempt']);
// content round 2 (Codex P1-01): every contrast-bearing colour role is checked or exempt with a reason (contrastCoverage below).
for (const s of ['', '-hover', '-active']) PAIRS.push(['color-action-primary-text', `color-action-primary-bg${s}`, 'text']);
// 'deco': borders and lines that separate areas but do not identify a control or carry meaning on their own (WCAG 1.4.11 does not
// require 3:1 for them; text, icons or a control border carry the meaning). Floor 1.2:1 so a role can never vanish into its background:
// an AK Default convention (ASSUMPTION, not a WCAG threshold).
for (const f of ['success', 'warning', 'danger', 'info']) PAIRS.push([`color-feedback-${f}-border`, `color-feedback-${f}-bg`, 'deco'], [`color-feedback-${f}-border`, 'color-bg-surface', 'deco']);
PAIRS.push(['color-accent-subtle-border', 'color-accent-subtle', 'deco'], ['color-accent-subtle-border', 'color-bg-surface', 'deco']);
for (const b of ['color-bg-canvas', 'color-bg-surface']) PAIRS.push(['color-border-default', b, 'deco'], ['color-border-subtle', b, 'deco']);
PAIRS.push(['color-border-overlay', 'color-bg-overlay', 'deco'], ['color-dataviz-grid', 'color-bg-surface', 'deco']);
export const DECO_MIN = 1.2;
// Colour roles with no contrast pair, each with the reason. A new colour role must get a pair or an entry here, or the build fails.
export const CONTRAST_EXEMPT: Record<string, string> = {
  'color-scrim': 'dims the page behind a modal; never a foreground and never the only cue (the dialog has its own surface and border)',
  'color-skeleton': 'decorative loading placeholder: aria-hidden, the loading state is announced as text (role=status)',
  ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((i) => [`color-dataviz-seq-${i}`, 'sequential ramp step: charts label values in text (color-dataviz-label); runViz gates the order and the distance of neighbouring steps (normal and 3 CVD simulations)'])),
  ...Object.fromEntries([2, 3, 4, 5, 6].map((i) => [`color-dataviz-div-${i}`, 'diverging ramp middle step: values are labelled in text; the ramp ends (div-1, div-7) are checked as UI'])),
  // roles of the "exempt" pairs (1.0.1): their ratios are shown in the table but not enforced
  'color-text-disabled': 'label of a disabled control (WCAG 1.4.3 exempts inactive components); never used for information',
  'color-action-disabled-text': 'label of a disabled control (WCAG 1.4.3 exempts inactive components); the reason is given in other text',
  'color-action-disabled-bg': 'fill of a disabled control (WCAG 1.4.11 exempts inactive components)',
  'color-action-disabled-border': 'edge of a disabled control (WCAG 1.4.11 exempts inactive components)',
};
export function contrastCoverage(colorRoles: string[], pairs: [string, string, Kind][] = PAIRS, exempt: Record<string, string> = CONTRAST_EXEMPT): string[] {
  // only enforced pairs count as coverage; an "exempt" pair needs a reasoned exemption of its foreground role (1.0.1)
  const inPair = new Set(pairs.filter(([, , k]) => k !== 'exempt').flatMap(([f, b]) => [f, b])), roles = new Set(colorRoles), fails: string[] = [];
  for (const [f, b, k] of pairs) if (k === 'exempt' && !exempt[f]?.trim()) fails.push(`contrast coverage: exempt pair ${f} on ${b} has no reasoned CONTRAST_EXEMPT entry for ${f}`);
  for (const r of colorRoles) if (!inPair.has(r) && !exempt[r]) fails.push(`contrast coverage: colour role ${r} has no contrast pair and no exemption (add a pair in source/checks.ts PAIRS or a reasoned CONTRAST_EXEMPT entry)`);
  for (const [r, why] of Object.entries(exempt)) {
    if (!roles.has(r)) fails.push(`contrast coverage: exemption for unknown colour role ${r}`);
    else if (inPair.has(r)) fails.push(`contrast coverage: ${r} is both paired and exempt`);
    else if (!why.trim()) fails.push(`contrast coverage: exemption for ${r} has no reason`);
  }
  return fails;
}

const isHC = (m: Mode) => m === 'hc' || m === 'hc-dark';
function need(k: Kind, m: Mode) { return k === 'text' ? (isHC(m) ? 7 : 4.5) : k === 'large' ? (isHC(m) ? 4.5 : 3) : k === 'ui' ? 3 : k === 'deco' ? DECO_MIN : 0; }

export type PairResult = { fg: string; bg: string; kind: Kind; res: Partial<Record<Mode, { ratio: number; lc: number; ok: boolean }>> };
export function runContrast(prims: Record<string, { hex: string }> = PRIMS, tag = '') {
  const rows: PairResult[] = [], fails: string[] = [];
  for (const [fg, bg, kind] of PAIRS) {
    const r: PairResult = { fg, bg, kind, res: {} };
    for (const m of MODES) {
      const b = composite(resolve(bg, m, 0, prims), resolve('color-bg-canvas', m, 0, prims)), f = composite(resolve(fg, m, 0, prims), b);
      if (!/^#[0-9a-f]{6}$/i.test(f) || !/^#[0-9a-f]{6}$/i.test(b)) { fails.push(`${tag}${m}: ${fg} on ${bg} cannot be evaluated (${f} on ${b})`); continue; }
      const ratio = wcag(f, b), ok = ratio >= need(kind, m) - 1e-9;
      r.res[m] = { ratio, lc: apca(f, b), ok };
      if (!ok && kind !== 'exempt') fails.push(`${tag}${m}: ${fg} on ${bg} = ${ratio.toFixed(2)} (needs ${need(kind, m)})`);
    }
    if (Object.keys(r.res).length !== MODES.length) fails.push(`${tag}${fg} on ${bg}: result missing in ${MODES.filter((m) => !r.res[m]).join(', ')}`); // every pair, every mode
    rows.push(r);
  }
  return { rows, fails };
}

// CVD: categorical series must stay ≥ 6 ΔE (OKLab×100) apart for every pair, every mode, normal + 3 simulations.
export const VIZ_MIN = 6;
// Sequential ramp (1.0.1): every step must be lighter or darker than the one before it, always in the same direction, and neighbours must stay ≥ 5 ΔE apart
// in normal vision and the 3 simulations (an AK Default floor, ASSUMPTION; values are also labelled in text). Returns the problems of one ramp.
export const SEQ_MIN = 5;
export function seqRampProblems(ramp: string[], tag: string): string[] {
  const fails: string[] = [], lum = ramp.map((h) => wcag(h, '#000000')), dir = Math.sign(lum[lum.length - 1] - lum[0]);
  for (let i = 1; i < ramp.length; i++) {
    if (!dir || Math.sign(lum[i] - lum[i - 1]) !== dir) fails.push(`${tag}: sequential step ${i + 1} breaks the light-to-dark order`);
    for (const sim of SIMS) { const d = deltaE(ramp[i - 1], ramp[i], sim); if (d < SEQ_MIN) fails.push(`${tag} ${sim ?? 'normal'}: sequential steps ${i}↔${i + 1} ΔE ${d.toFixed(1)} < ${SEQ_MIN}`); }
  }
  return fails;
}
export function runViz() {
  const out: Record<string, { sim: string; min: number; pair: string }[]> = {}, fails: string[] = [];
  for (const m of MODES) {
    const hx = Array.from({ length: 8 }, (_, i) => resolve(`color-dataviz-cat-${i + 1}`, m));
    out[m] = SIMS.map((sim) => {
      let min = 1e9, pair = '';
      for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) { const d = deltaE(hx[i], hx[j], sim); if (d < min) { min = d; pair = `${i + 1}↔${j + 1}`; } }
      if (min < VIZ_MIN) fails.push(`${m} ${sim ?? 'normal'}: min ΔE ${min.toFixed(1)} (${pair})`);
      return { sim: sim ?? 'normal', min, pair };
    });
    fails.push(...seqRampProblems(Array.from({ length: 7 }, (_, i) => resolve(`color-dataviz-seq-${i + 1}`, m)), m));
    // diverging ends must separate under every simulation
    const e1 = resolve('color-dataviz-div-1', m), e7 = resolve('color-dataviz-div-7', m);
    for (const sim of SIMS) { const d = deltaE(e1, e7, sim); if (d < 15) fails.push(`${m} ${sim ?? 'normal'}: diverging ends ΔE ${d.toFixed(1)} < 15`); }
  }
  return { out, fails };
}

// Tier discipline: primitives hold literal values; semantic → primitive or semantic; component → semantic only.
export function runTiers() {
  const fails: string[] = [];
  for (const [name, s] of Object.entries(SEM)) for (const m of MODES) {
    const ref = s[m];
    if (!(PRIMS[ref] || ALPHA[ref] || SEM[ref])) fails.push(`semantic ${name}[${m}] → ${ref} is not a primitive or semantic token`);
    if (COMP[ref]) fails.push(`semantic ${name} references component ${ref}`);
  }
  for (const [name, [ref]] of Object.entries(COMP)) if (!SEM[ref]) fails.push(`component ${name} → ${ref} must reference a semantic token`);
  for (const [name, row] of Object.entries(SHADOW)) if (row.aliasOf && !SHADOW[row.aliasOf]) fails.push(`shadow ${name} alias missing`);
  for (const r of [...RADIUS, ...DURATION, ...EASING]) if (r[3]) {
    const tgt = [...RADIUS, ...DURATION, ...EASING].find((x) => x[0] === r[3]);
    if (!tgt) fails.push(`${r[0]} aliases missing ${r[3]}`); else if (tgt[1] !== r[1]) fails.push(`${r[0]} value ${r[1]} differs from its alias ${r[3]} (${tgt[1]})`);
  }
  // ramps monotonic (warning 9–10 is the documented exception)
  for (const fam of ['neutral', 'accent', 'signature', 'success', 'warning', 'danger', 'info']) for (const dk of ['', 'dark-']) {
    const L = Array.from({ length: 12 }, (_, i) => PRIMS[`palette-${fam}-${dk}${i + 1}`].lch[0]);
    for (let i = 1; i < 12; i++) {
      const bad = dk ? L[i] < L[i - 1] : L[i] > L[i - 1];
      if (bad && !(fam === 'warning' && !dk && (i === 8 || i === 10))) fails.push(`ramp ${fam}${dk ? ' dark' : ''} not monotonic at step ${i + 1}`);
    }
  }
  return fails;
}

// Raw-value lint for hand-written CSS (previews, base layer). Allowed: var() without a raw fallback, 0, %, unitless numbers (ratios), keywords.
// A file may opt out, with a reason, via: /* ak-lint: fixed-canvas <reason> */ — this exempts px/em lengths, font-weight and line-height (fixed artboards such as Cover and specimens), never colours
// Round 1 (D-10, DT-03/DT-04): var() fallbacks are linted, every length unit (ch, vw, vh, vi, dvh, cq*, pt …) counts, angles are limited to
// orientation steps (multiples of 45deg / 1/8 turn), named colours are checked in every colour property, unitless SVG stroke lengths fail,
// and physical left/right properties fail (logical properties only, README rule 4).
const NAMED = 'aliceblue|antiquewhite|aqua|aquamarine|azure|beige|bisque|black|blanchedalmond|blue|blueviolet|brown|burlywood|cadetblue|chartreuse|chocolate|coral|cornflowerblue|cornsilk|crimson|cyan|darkblue|darkcyan|darkgoldenrod|darkgray|darkgreen|darkgrey|darkkhaki|darkmagenta|darkolivegreen|darkorange|darkorchid|darkred|darksalmon|darkseagreen|darkslateblue|darkslategray|darkslategrey|darkturquoise|darkviolet|deeppink|deepskyblue|dimgray|dimgrey|dodgerblue|firebrick|floralwhite|forestgreen|fuchsia|gainsboro|ghostwhite|gold|goldenrod|gray|green|greenyellow|grey|honeydew|hotpink|indianred|indigo|ivory|khaki|lavender|lavenderblush|lawngreen|lemonchiffon|lightblue|lightcoral|lightcyan|lightgoldenrodyellow|lightgray|lightgreen|lightgrey|lightpink|lightsalmon|lightseagreen|lightskyblue|lightslategray|lightslategrey|lightsteelblue|lightyellow|lime|limegreen|linen|magenta|maroon|mediumaquamarine|mediumblue|mediumorchid|mediumpurple|mediumseagreen|mediumslateblue|mediumspringgreen|mediumturquoise|mediumvioletred|midnightblue|mintcream|mistyrose|moccasin|navajowhite|navy|oldlace|olive|olivedrab|orange|orangered|orchid|palegoldenrod|palegreen|paleturquoise|palevioletred|papayawhip|peachpuff|peru|pink|plum|powderblue|purple|rebeccapurple|red|rosybrown|royalblue|saddlebrown|salmon|sandybrown|seagreen|seashell|sienna|silver|skyblue|slateblue|slategray|slategrey|snow|springgreen|steelblue|tan|teal|thistle|tomato|turquoise|violet|wheat|white|whitesmoke|yellow|yellowgreen';
// Round 2 (D-10, DT2-02): the lint reads declarations, not lines (a value split over lines is one value); named colours are checked in every
// property that can hold a colour, custom properties, gradients and scrollbar-color included; left/right keywords (background-position,
// transform-origin …), 4-value shorthands whose inline sides differ, mirrored border-radius corners and a horizontal translate without an
// RTL twin (a [dir="rtl"] / :dir(rtl) rule for the same class, or a <name>-rtl keyframes) fail. A declaration that is physical on purpose
// (a check mark, a chevron that a [dir="rtl"] rule rotates) is followed by /* ak-lint: physical <reason> */ and skips the left/right checks only.
// D-10 round-3 review fixes (DT3-03/DT3-04): the physical-direction lint also reads gradient directions (to/at left|right) in every property, horizontal
// percentage positions, clip-path inset() with different inline sides, anchor(left|right), position-area left/right keywords and raw
// lengths in @container queries; an RTL twin is matched by whole class name (".ak-swipe" no longer matches ".ak-swipe__row"). The
// ak-lint: physical comment binds only to the declaration it directly follows on the same line, needs a reason (a word of 3+ letters),
// and fails when it exempts nothing or follows no declaration, so a misplaced comment cannot hide another declaration.
// D-10 round-4 review fixes (DT4-03): every gradient layer's angle is read (not only the first); radial and conic gradients "at <x>" with a
// horizontal position other than center/50% fail; a background, mask or object position whose horizontal part is a length, var() or calc()
// (not only a percentage or 0) fails, the background shorthand included; a box-shadow, text-shadow or drop-shadow() with a non-zero x
// offset needs an RTL twin, like a translate; e-/w-resize cursors (ne, nw, se, sw too) fail; a raw length in any unit (ch, vw, cqi …) in an
// @media or @container prelude fails.
const NAMED_RE = new RegExp(`(?<![\\w-])(${NAMED})(?![\\w-])`, 'i');
// properties whose values are names, not colours (animation names, fonts, grid areas, counters …); every other property is checked for named colours
const NON_COLOR_PROPS = /^(font-family|font|animation(-name)?|transition(-property)?|grid-template-areas|grid-area|grid-(row|column)(-start|-end)?|will-change|container(-name)?|counter-(reset|increment|set)|view-transition-name|list-style(-type)?|content|anchor-name|position-anchor|position-try(-fallbacks)?|position-area|quotes|font-feature-settings|font-variation-settings)$/i;
const LEN_UNITS = 'px|rem|em|ex|ch|ic|lh|rlh|cap|vw|vh|vi|vb|vmin|vmax|dvw|dvh|dvi|dvb|svw|svh|lvw|lvh|cqw|cqh|cqi|cqb|cqmin|cqmax|pt|pc|cm|mm|in|q|ms|s';
const SHORTHAND_4 = /^(margin|padding|inset|scroll-margin|scroll-padding|border-width|border-style|border-color)$/;
const splitTop = (v: string) => { const out: string[] = []; let depth = 0, cur = ''; for (const ch of v.trim()) { if (ch === '(') depth++; if (ch === ')') depth--; if (/\s/.test(ch) && !depth) { if (cur) out.push(cur); cur = ''; } else cur += ch; } if (cur) out.push(cur); return out; };
const splitComma = (v: string) => { const out: string[] = []; let depth = 0, cur = ''; for (const ch of v) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ',' && !depth) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out; };
// the horizontal component of a <position> (1–4 values): a lone top/bottom means center; with keywords the horizontal one may come second
const horizontalOf = (t: string[]) => { if (!t.length) return ''; if (t.length === 1) return /^(top|bottom|center)$/.test(t[0]) ? 'center' : t[0];
  if (/^(top|bottom)$/.test(t[0])) return t.length === 2 ? t[1] : t.length === 3 ? (/^(left|right|center)$/.test(t[1]) ? t[1] + ' ' + t[2] : t[2]) : t[2] + ' ' + t[3];
  return t.length === 4 || (t.length === 3 && /^(left|right)$/.test(t[0])) ? t[0] + ' ' + t[1] : t[0]; };
const COLOR_TOKEN = /^(#[0-9a-f]{3,8}|(rgba?|hsla?|hwb|oklch|oklab|lab|lch|color|color-mix|light-dark)\(.*\)|currentcolor|transparent|canvastext|canvas|graytext|highlight|var\(--(color|shadow-color)[\w-]*.*\))$/i;
const LEN_VAR = /^var\(--(space|size|border-width|radius|blur|density|ak-hit)[\w-]*/i; // length tokens (content round 2, DTC-05)
const LENGTHISH = (x: string) => /^-?(\d|\.\d)/.test(x) || /^calc\(/i.test(x) || LEN_VAR.test(x);
const isZero = (a: string) => /^-?0(\.0+)?([a-z%]*)$/i.test(a.trim());
// A focus rule must draw something (1.0.1): the last outline wins, with its longhands; !important, zero widths, a missing or "none" style and a
// transparent colour are read. A box-shadow draws when one layer has a non-zero length.
const declsOf = (body: string) => body.split(';').map((d) => { const i = d.indexOf(':'); return i < 0 ? ['', ''] : [d.slice(0, i).trim().toLowerCase(), d.slice(i + 1).replace(/!\s*important/i, '').replace(/\s+/g, ' ').trim()]; });
export function drawsOutline(body: string): boolean {
  let style = 'none', width = 'medium', color = 'auto';
  const STYLE = /^(none|hidden|auto|dotted|dashed|solid|double|groove|ridge|inset|outset)$/i, isWidth = (t: string) => LENGTHISH(t) || /^(thin|medium|thick)$/i.test(t);
  for (const [p, v] of declsOf(body)) {
    if (p === 'outline') { const t = splitTop(v); style = t.find((x) => STYLE.test(x)) ?? 'none'; width = t.find(isWidth) ?? 'medium'; color = t.find((x) => !STYLE.test(x) && !isWidth(x)) ?? 'auto'; }
    else if (p === 'outline-style') style = v; else if (p === 'outline-width') width = v; else if (p === 'outline-color') color = v;
  }
  return !/^(none|hidden)$/i.test(style) && !isZero(width) && !/^transparent$/i.test(color);
}
export function drawsShadow(body: string): boolean {
  const v = declsOf(body).filter(([p]) => p === 'box-shadow').at(-1)?.[1];
  return !!v && !/^none$/i.test(v) && splitComma(v).some((layer) => splitTop(layer).some((t) => LENGTHISH(t) && !isZero(t)) && !/(^|\s)transparent(\s|$)/i.test(layer));
}
// Fixed artboards that may use ak-lint: fixed-canvas, each a hand-written foundation card; the marker anywhere else fails (1.0.1)
export const FIXED_CANVAS_FILES = ['components/Cover/preview.html'];
const RTL_SEL = /\[dir=["']?rtl["']?\]|:dir\(rtl\)/;
const noDir = (sel: string) => sel.replace(/(?:html|:root)?\[dir=["']?(?:rtl|ltr)["']?\]\s+(?=[.:#[a-z*])/g, '').replace(/\[dir=["']?(?:rtl|ltr)["']?\]|:dir\((?:rtl|ltr)\)/g, '').replace(/\s+/g, ' ').trim();
// Value of a length expression with every var() replaced by a fixed number of its own, so that "-x" and "x * -1" compare equal. null = not readable.
export function lengthValue(expr: string): number | null {
  const ids: string[] = []; let i = 0; // var(--a) → a number that depends on the name only
  const src = expr.replace(/var\(\s*(--[\w-]+)[^()]*\)/g, (_, n: string) => { let h = 7; for (const c of n) h = (h * 31 + c.charCodeAt(0)) % 99991; ids.push(n); return String(1000 + h / 7); }).replace(/(\d)(%|[a-z]+)(?![\w(])/gi, '$1').replace(/\s+/g, ' ').trim();
  const ws = () => { while (src[i] === ' ') i++; };
  const atom = (): number => { ws(); const neg = src[i] === '-' ? (i++, -1) : 1; ws();
    const fn = /^(calc|min|max|clamp)?\(/.exec(src.slice(i));
    if (fn) { i += fn[0].length; const args = [sum()]; ws(); while (src[i] === ',') { i++; args.push(sum()); ws(); } if (src[i++] !== ')') return NaN;
      return neg * (fn[1] === 'min' ? Math.min(...args) : fn[1] === 'max' ? Math.max(...args) : fn[1] === 'clamp' ? Math.max(args[0], Math.min(args[1], args[2])) : args[0]); }
    const n = /^\d*\.?\d+/.exec(src.slice(i)); if (!n) return NaN; i += n[0].length; return neg * Number(n[0]); };
  const product = (): number => { let v = atom(); for (;;) { ws(); if (src[i] === '*') { i++; v *= atom(); } else if (src[i] === '/') { i++; v /= atom(); } else return v; } };
  function sum(): number { let v = product(); for (;;) { ws(); if (src[i] === '+') { i++; v += product(); } else if (src[i] === '-') { i++; v -= product(); } else return v; } }
  const v = sum(); ws(); return i === src.length && Number.isFinite(v) ? v : null;
}
const mirrors = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => { const p = lengthValue(x), q = lengthValue(b[i]); return p !== null && q !== null && Math.abs(p + q) < 1e-6; });
export function lintCss(file: string, css: string) {
  const fails: string[] = [];
  const canvasNote = /\/\*\s*ak-lint:\s*fixed-canvas\b([^*]*)\*\//.exec(css);
  const fixedCanvas = !!canvasNote && FIXED_CANVAS_FILES.includes(file) && /[A-Za-z]{3,}/.test(canvasNote[1]);
  if (canvasNote && !FIXED_CANVAS_FILES.includes(file)) fails.push(`${file}: ak-lint: fixed-canvas is only for the foundation artboards in FIXED_CANVAS_FILES (source/checks.ts)`);
  else if (canvasNote && !fixedCanvas) fails.push(`${file}: ak-lint: fixed-canvas comment without a reason (a word of 3+ letters)`);
  const blank = (s: string) => s.replace(/[^\n]/g, ' '); // keeps offsets, so line numbers stay right
  const body = css.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/@import[^;]+;/g, blank).replace(/url\([^)]*\)/g, (m) => 'url()' + blank(m.slice(5))) /* content round 2 (DTC-04): keep an empty url() so the shorthand lint sees the image slot */
    .replace(/"[^"\n]*"|'[^'\n]*'/g, (s) => s[0] + blank(s.slice(1, -1)) + s[0]); // string contents (content, attribute values) are not values
  const lineOf = (i: number) => body.slice(0, i).split('\n').length;
  const stack: string[] = []; // enclosing preludes (selectors, @media, @keyframes)
  const rawStack: string[] = []; // the same preludes with their attribute values ([dir="rtl"])
  // A horizontal offset (translate, shadow) and its RTL twin (1.0.1): the twin has the same selector with an RTL condition, the same property, conditions
  // that the first rule has too, and the negated offsets. For @keyframes x the twin is @keyframes x-rtl, used by an RTL rule.
  type Offset = { line: number; prop: string; xs: string[]; sels: string[]; ctx: string[] };
  const offsets: Offset[] = [], rtlOffsets: Offset[] = [], rtlAnimations: string[] = [];
  const kfOffsets = new Map<string, { line: number; xs: string[] }>();
  const PHYS_COMMENT = /\/\*\s*ak-lint:\s*physical\b[^*]*\*\//g;
  const boundPhys = new Set<number>(); // offsets of ak-lint: physical comments that directly follow a declaration
  const decl = (raw: string, at: number, end: number) => {
    const after = /^;?[ \t]*(\/\*\s*ak-lint:\s*physical\b([^*]*)\*\/)/.exec(css.slice(end, end + 400));
    if (after) boundPhys.add(end + after[0].length - after[1].length);
    const physicalOk = !!after && /[A-Za-z]{3,}/.test(after[2]);
    const phys: string[] = []; // physical-direction failures of this declaration (an ak-lint: physical comment exempts these only)
    const d0 = raw.replace(/\s+/g, ' ').trim(); if (!d0 || d0.startsWith('@')) return;
    const ci = d0.indexOf(':'); if (ci < 1) return;
    const line = lineOf(at), L = `${file}:${line}`;
    const prop = d0.slice(0, ci).trim().toLowerCase(), value = d0.slice(ci + 1).trim();
    // var(--x) is removed; a fallback (var(--x, 12px)) stays in the value and is linted like any value
    const v = value.replace(/var\(--[a-z0-9-]+\s*\)/g, '').replace(/var\(--[a-z0-9-]+\s*,/g, ' (');
    if (/#[0-9a-fA-F]{3,8}\b/.test(v)) fails.push(`${L} raw hex color`);
    if (/\b(rgba?|hsla?|hwb|oklch|oklab|lab|lch|color)\(/.test(v)) fails.push(`${L} raw color function`);
    if (!NON_COLOR_PROPS.test(prop) && NAMED_RE.test(v)) fails.push(`${L} named color in ${prop}`);
    const units = v.match(new RegExp(`(?<![\\w-])-?\\d*\\.?\\d+(${LEN_UNITS})\\b`, 'gi')) || [];
    for (const u of units) if (parseFloat(u) !== 0 && !(fixedCanvas && /(px|\dem)$/.test(u))) fails.push(`${L} raw length/duration ${u}`);
    for (const a of v.match(/(?<![\w-])-?\d*\.?\d+(deg|grad|rad|turn)\b/g) || []) {
      const deg = /turn$/.test(a) ? parseFloat(a) * 360 : /grad$/.test(a) ? parseFloat(a) * 0.9 : /rad$/.test(a) ? parseFloat(a) * 180 / Math.PI : parseFloat(a);
      if (Math.abs(deg % 45) > 1e-9) fails.push(`${L} raw angle ${a} (only orientation steps of 45deg)`);
    }
    if (/^(stroke-dasharray|stroke-dashoffset|stroke-width)$/.test(prop) && /(?<![\w-])(?!0(?![.\d]))\d*\.?\d+(?![\w%.])/.test(v)) fails.push(`${L} unitless SVG stroke length (use a size token)`);
    // logical properties only (README rule 4): physical left/right fail
    if (/^((margin|padding|border|inset|scroll-margin|scroll-padding)-(left|right)(-[a-z]+)?|border-(top|bottom)-(left|right)-radius|left|right)$/.test(prop)) phys.push(`${L} physical left/right property (use inline-start/end)`);
    if (/^(text-align|float|clear|justify-self|justify-items)$/.test(prop) && /^(left|right)\b/.test(v.trim())) phys.push(`${L} physical left/right value (use start/end)`);
    if (/^(background-position(-x)?|background|transform-origin|object-position|mask-position|perspective-origin|offset-position|offset-anchor)$/.test(prop) && /(?<![\w-])(left|right)(?![\w-])/.test(v)) phys.push(`${L} physical left/right keyword in ${prop}`);
    if (SHORTHAND_4.test(prop)) { const t = splitTop(value); if (t.length === 4 && t[1] !== t[3]) phys.push(`${L} 4-value ${prop} with different left and right sides (use the -inline / -block longhands)`); }
    if (prop === 'border-radius') { const t = splitTop(value.split('/')[0]); const [a, b = a, c = a, d = b] = t; if (a !== b || c !== d) phys.push(`${L} border-radius with different left and right corners (use border-start-start-radius …)`); }
    // D-10 round-3 review fixes (DT3-03): gradients in any property (background-image, mask, border-image …), percentage positions, clip-path, anchor positioning
    for (const ang of value.matchAll(/(?:linear|repeating-linear)-gradient\(\s*(-?\d*\.?\d+)(deg|turn|grad|rad)/g)) { const deg = ang[2] === 'turn' ? +ang[1] * 360 : ang[2] === 'grad' ? +ang[1] * 0.9 : ang[2] === 'rad' ? +ang[1] * 180 / Math.PI : +ang[1]; // every layer (D-10 round-4 review fixes, DT4-03)
      if (Math.abs(Math.sin(deg * Math.PI / 180)) > 1e-9) phys.push(`${L} gradient angle ${ang[1]}${ang[2]} runs left/right in ${prop} (needs an RTL twin, or is symmetric: say so with ak-lint: physical)`); }
    for (const at of value.matchAll(/(?:radial|conic|repeating-radial|repeating-conic)-gradient\(([^,]*?)\bat\s+([^,]+)/g)) { const x = horizontalOf(splitTop(at[2])); if (x && !/^(center|50%)$/.test(x)) phys.push(`${L} gradient centre "at ${at[2].trim()}" is a left/right position in ${prop} (use center, or an RTL twin)`); }
    if (/gradient\(/.test(v) && /(?<![\w-])(to|at)\s+(left|right)(?![\w-])/.test(v)) phys.push(`${L} gradient direction to/at left|right in ${prop} (needs an RTL twin or a logical layout)`);
    if (/^(background-position(-x)?|object-position|mask-position|transform-origin|perspective-origin|offset-position|offset-anchor)$/.test(prop))
      for (const layer of splitComma(value)) { const x = prop === 'background-position-x' ? splitTop(layer)[0] : horizontalOf(splitTop(layer)); if (x && !/^(center|50%)$/.test(x) && !/^(left|right)$/.test(x)) phys.push(`${L} horizontal position ${x} in ${prop} is a left offset (use center, or an RTL twin)`); }
    if (/^(background|mask)$/.test(prop)) for (const layer of splitComma(value)) { const toks = splitTop(layer.split('/')[0]); const POS = /^(-?\d*\.?\d+[a-z%]*|calc\(.*\)|center|top|bottom)$/i;
      // a var() is a position when it follows an image (url(), a gradient, image-set()) or a position token, or comes before a position token
      // and is not the layer's first token (the colour slot); otherwise it is a colour or image (DT5-04)
      // content round 2 (DTC-04): after an image (repeat, attachment and box keywords skipped) a var() is a position only when another
      // position token or var() follows it or a "/" (size) follows; a lone var() after an image is the layer's colour
      const KW = /^(no-repeat|repeat(-x|-y)?|space|round|scroll|fixed|local|(border|padding|content)-box|text)$/i;
      const hasSize = layer.includes('/');
      const isPos: boolean[] = []; toks.forEach((t, i) => { isPos[i] = POS.test(t); });
      for (let pass = 0; pass < 2; pass++) toks.forEach((t, i) => { if (!/^var\(/.test(t) || isPos[i]) return;
        let j = i - 1; while (j >= 0 && KW.test(toks[j])) j--; const prev = toks[j] ?? '';
        const next = toks[i + 1]; const followed = next !== undefined && (POS.test(next) || /^var\(/.test(next)) || (i === toks.length - 1 && hasSize);
        if ((/^(url|image-set|image|(repeating-)?(linear|radial|conic)-gradient)\(/.test(prev) && followed) || (i > 0 && isPos[i - 1]) || (i > 0 && isPos[i + 1])) isPos[i] = true; });
      const pos = toks.filter((_, i) => isPos[i]);
      const x = pos.length ? horizontalOf(pos) : ''; if (x && !/^(center|50%)$/.test(x)) phys.push(`${L} horizontal position ${x} in the ${prop} shorthand is a left offset (use center, or an RTL twin)`); }
    if (prop === 'cursor' && /(?<![\w-])(n|s)?[ew]-resize(?![\w-])/.test(v)) phys.push(`${L} cursor ${v.trim()} points left/right (use ew-resize or col-resize, or an RTL twin)`);
    if (prop === 'clip-path') for (const m of value.matchAll(/inset\(((?:[^()]|\((?:[^()]|\([^()]*\))*\))*)\)/g)) /* nested var()/calc() inside inset() (D-10 round-4 review fixes, DT4-03) */ { const t = splitTop(m[1].split(/\s+round\s+/)[0]); if (t.length === 4 && t[1] !== t[3]) phys.push(`${L} clip-path inset() with different left and right sides`); }
    if (/anchor\([^)]*(?<![\w-])(left|right)(?![\w-])/.test(value)) phys.push(`${L} anchor(left|right) (use inside/outside, start/end)`);
    if (/^(position-area|inset-area)$/.test(prop) && /(?<![\w-])(span-)?(left|right)(?![\w-])/.test(v)) phys.push(`${L} ${prop} left/right keyword (use inline-start/end)`);
    // a horizontal translate needs an RTL twin
    const tx = [...value.matchAll(/translateX\(((?:[^()]|\((?:[^()]|\([^()]*\))*\))*)\)/g)].map((x) => x[1])
      .concat([...value.matchAll(/translate(?:3d)?\(((?:[^(),\s]|\((?:[^()]|\([^()]*\))*\))+)/g)].map((x) => x[1]))
      .concat(prop === 'translate' ? [splitTop(value)[0] ?? '0'] : [])
      // a shadow's x offset is a horizontal displacement too (D-10 round-4 review fixes, DT4-03): it needs the same RTL twin as a translate
      // a leading colour (colour-first shadow syntax) is skipped before the x offset is read (DT5-05)
      // content round 2 (DTC-05): a leading var() that is not a length token and is followed by two lengths is the colour too, whatever its name
      .concat(/^(box-shadow|text-shadow)$/.test(prop) ? splitComma(value).map((sh) => { const t = splitTop(sh).filter((x) => x !== 'inset'); return t.length > 2 && (COLOR_TOKEN.test(t[0]) || (/^var\(/.test(t[0]) && !LEN_VAR.test(t[0]) && LENGTHISH(t[1]) && LENGTHISH(t[2]))) ? t.slice(1) : t; }).filter((t) => t.length >= 2).map((t) => t[0]) : [])
      .concat([...value.matchAll(/drop-shadow\(\s*((?:[^()\s]|\((?:[^()]|\([^()]*\))*\))+)/g)].map((x) => x[1]));
    if (after && !physicalOk) fails.push(`${L} ak-lint: physical comment without a reason (a word of 3+ letters)`);
    if (physicalOk && !phys.length && !tx.some((x) => !isZero(x))) fails.push(`${L} ak-lint: physical comment exempts nothing in this declaration (it binds to the declaration it follows on the same line)`);
    if (!physicalOk) fails.push(...phys);
    const sels = splitComma(rawStack.filter((p) => !p.startsWith('@')).at(-1) ?? '').map((x) => x.trim()), isRtl = sels.every((x) => RTL_SEL.test(x));
    if (isRtl && /^animation(-name)?$/.test(prop)) rtlAnimations.push(value);
    const kf = stack.find((p) => /^@keyframes\s/.test(p))?.replace(/^@keyframes\s+/, '').trim();
    if (!physicalOk && tx.some((x) => !isZero(x))) {
      const xs = tx.map((x) => x.trim());
      if (kf) { const k = kfOffsets.get(kf); if (k) k.xs.push(...xs); else kfOffsets.set(kf, { line, xs }); }
      else (isRtl ? rtlOffsets : offsets).push({ line, prop, xs, sels, ctx: rawStack.filter((p) => p.startsWith('@')) });
    }
    // audit 2, T-07: unitless raw values in properties that have tokens
    if (/^(font-weight|line-height|z-index)$/.test(prop) && /^-?\d*\.?\d+\s*(!important)?$/.test(v.trim()) && !fixedCanvas && !(prop === 'z-index' && /^0\b/.test(v.trim()))) fails.push(`${L} raw ${prop} ${v.trim()}`);
    if (!fixedCanvas && prop === 'font' && /\d/.test(v)) fails.push(`${L} font shorthand with raw numbers`);
    if (!fixedCanvas && ((prop === 'font-weight' && /^(bold|bolder|lighter|normal)\b/.test(v.trim())) || (prop === 'font' && /\b(bold|bolder|lighter)\b/.test(v)))) fails.push(`${L} font-weight keyword`);
  };
  const seg = /[^{};]+|[{};]/g; let m: RegExpExecArray | null; let pending: { text: string; at: number } | null = null;
  while ((m = seg.exec(body))) {
    const t = m[0];
    if (t === '{') {
      const text = (pending?.text ?? '').replace(/\s+/g, ' ').trim(), at = pending?.at ?? m.index;
      if (/^@(media|container)/.test(text) && new RegExp(`(?<![\\w-])\\d*\\.?\\d+(${LEN_UNITS})\\b`, 'i').test(text.replace(/(?<![\w-])0(px|em|rem)?\b/g, ''))) fails.push(`${file}:${lineOf(at)} raw breakpoint in ${text.split(/\s/)[0]} (use {bp-*} placeholders)`);
      stack.push(text); rawStack.push(css.slice(at, m.index).replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\s+/g, ' ').trim()); pending = null; continue;
    }
    if (t === '}' || t === ';') { if (pending) decl(pending.text, pending.at, m.index); pending = null; if (t === '}') { stack.pop(); rawStack.pop(); } continue; }
    pending = { text: t, at: m.index + (t.length - t.trimStart().length) };
  }
  if (pending) decl(pending.text, pending.at, body.length);
  for (const x of offsets) for (const sel of x.sels) {
    const twin = rtlOffsets.some((r) => r.prop === x.prop && r.sels.some((q) => noDir(q) === noDir(sel)) && r.ctx.every((c) => x.ctx.includes(c)) && mirrors(x.xs, r.xs));
    if (!twin) fails.push(`${file}:${x.line} horizontal translate or shadow offset without an RTL twin (the same selector with :dir(rtl) or [dir="rtl"], the same property and the negated offset for ${sel})`);
  }
  for (const [name, k] of kfOffsets) if (!name.endsWith('-rtl')) {
    const t = kfOffsets.get(`${name}-rtl`);
    if (!t || !mirrors(k.xs, t.xs)) fails.push(`${file}:${k.line} horizontal translate or shadow offset without an RTL twin (@keyframes ${name}-rtl with the negated offsets)`);
    else if (!rtlAnimations.some((v) => new RegExp(`(?<![\\w-])${name}-rtl(?![\\w-])`).test(v))) fails.push(`${file}:${k.line} @keyframes ${name}-rtl is not used by any :dir(rtl) or [dir="rtl"] rule`);
  }
  for (const m of css.matchAll(PHYS_COMMENT)) if (!boundPhys.has(m.index!)) fails.push(`${file}:${css.slice(0, m.index).split('\n').length} ak-lint: physical comment does not directly follow a declaration on the same line`);
  return fails;
}

// ───────────────────────── domain-terms lint (1.0.0 content pass, CONFLICT-PREP-023; owner 2026-12-13; widened in content round 2: DTC-01/02/03, DDC-01)
// Sample content is domain-free: no term of the former venue/event booking domain, no booking-shaped story (capacity, availability, reservation,
// cancellation terms, per-unit pricing) and no market-specific data may appear in shipped content. build.ts runs it; the negative-test harness
// (ai/prep/evidence/ds-1.0.0/negative-tests/lint-cases.ts) imports it without running the build.
// English: case-insensitive, whole words; a hyphen is a word boundary ("pre-booking", "booking-id" are hits). Explicitly not hits: the CSS property
// "pointer-events" ("pointer events"), Angular's "$event", and in code files (.ts/.tsx/.js/.mjs) the identifier "event" before . : ) , and the DOM
// type "Event" after < : | (e.g. "event.preventDefault()", "(event: Event)", "output<Event>()"). "bookmark", "KeyboardEvent", "addEventListener" are
// not hits (no word boundary). The noun "reservation(s)" is always a hit. The verb "reserve" is a hit only in a booking sense (1.0.1, K-04: RESERVE_RE):
// "reserve a table", "reserve your seat", "your room is reserved", "table reserved for 8 PM", "Reserve now" or a bare "Reserve" label, in an accessible name
// too; the generic senses are not ("reserve space for the image", "All rights reserved", "red is reserved for status").
// Arabic: matched after normalisation (marks and tatweel removed; أ إ آ ٱ → ا; ى → ي; word-final ه → ة), with stacked proclitics (و/ف, then ب/ل/ك,
// then ال/لل) on nouns and the future/person prefixes (س, then ي/ت/ن/ا) on the verb stems; any suffix.
// Attributes that a reader or a screen reader is given as text; shared by the copy gate and the reserve rule (1.0.1)
export const COPY_ATTRS = 'aria-label|aria-description|aria-valuetext|aria-roledescription|aria-placeholder|aria-braillelabel|aria-brailleroledescription|title|placeholder|alt|value|label';
export const DOMAIN_TERMS_EN = ['book', 'books', 'booked', 'booking', 'bookings', 'rebook', 'venue', 'venues', 'hall', 'halls', 'guest', 'guests', 'wedding', 'weddings',
  'event', 'events', 'catering', 'buffet', 'buffets', 'banquet', 'banquets', 'ceremony', 'ceremonies', 'rsvp', 'rsvps', 'attendee', 'attendees', 'hospitality',
  'reservation', 'reservations', 'capacity', 'capacities', 'availability', 'availabilities', 'cancellation', 'cancellations', 'per unit',
  'gold', 'platinum', 'cairo', 'zamalek', 'maadi', 'heliopolis', 'giza', 'alexandria', 'nile', 'egp', 'egypt', 'egyptian'];
export const DOMAIN_NOUNS_AR = ['حجز', 'حجوزات', 'محجوز', 'قاعة', 'قاعات', 'قاعتين', 'قاعتان', 'ضيف', 'ضيوف', 'ضيافة', 'زفاف', 'مناسبة', 'مناسبات', 'فعالية', 'فعاليات', 'بوفيه',
  'سعة', 'القاهرة', 'الزمالك', 'المعادي', 'النيل', 'الاسكندرية', 'اسكندرية', 'الجيزة', 'هليوبوليس', 'جنيه', 'ذهبي', 'بلاتيني'];
export const DOMAIN_NOUNS_AR_DEFINITE = ['توفر', 'توافر']; // only with the article: "التوفر" (availability); the bare form is the common verb "provides"
export const DOMAIN_VERBS_AR = ['حجز']; // يحجز، نحجز، سأحجز، احجز …
export const DOMAIN_PHRASES_AR: [string, RegExp][] = [
  ['للوحدة', /(?<!\p{L})[وف]?للوحدة(?!\p{L})/gu], ['لكل وحدة', /(?<!\p{L})[وف]?(?:ب|ل)?كل\s+وحدة(?!\p{L})/gu], ['تتسع لـ', /(?<!\p{L})[وف]?[يت]تسع(?!\p{L})/gu],
  ['خصّص لي مكانًا', /(?<!\p{L})[وف]?خصص\s+لي\s+مكان/gu], ['سياسة الإلغاء', /سياسة\s+الالغاء/gu], ['إلغاء مجاني', /(?<!\p{L})[وف]?(?:ب|ل|ال)?الغاء\s+مجاني/gu],
  ['مصر', /(?<!\p{L})[وفبلك]?(?:ال)?مصر(?:ي|ية|يين|يون)?(?!\p{L})/gu], ['ج.م', /(?<!\p{L})(?:ج\s?\.\s?م(?:\s?\.)?|ج\s+م\s?\.)(?!\p{L})/gu],
];
export const normAr = (s: string) => s.replace(/\p{M}/gu, '').replace(/\u0640/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ه(?!\p{L})/gu, 'ة');
const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+');
const AR_PRE_NOUN = '[وف]?[بلك]?(?:ال|لل)?', AR_PRE_DEF = '[وف]?[بلك]?(?:ال|لل)', AR_PRE_VERB = '[وف]?س?[يتنا]';
const BOOKABLE = '(?:tables?|rooms?|seats?|spots?|places?|slots?|desks?|dates?|tickets?|appointments?|beds?|cars?|courts?|stays?|tours?|sessions?|spaces?)';
const IS_RESERVED = '(?:(?:is|are|was|were|has\\s+been|have\\s+been)\\s+)?(?:now\\s+|already\\s+)?reserved';
// "reserved for status" is generic; "reserved for 8 PM", "for tonight", "for 14 March", "for you" or "for two people" is a booking (1.0.1)
const WHEN_OR_WHO = '(?:you|me|us|him|them|tonight|today|tomorrow|now|noon|midnight|(?:this|next|the)\\s+(?:morning|afternoon|evening|night|weekend|week|month)|(?:mon|tues|wednes|thurs|fri|satur|sun)day|\\d{1,2}(?::\\d{2})?\\s*[ap]\\.?m|\\d{1,2}:\\d{2}|\\d{1,2}\\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|(?:jan|feb|mar|apr|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\s+\\d|(?:\\d+|one|two|three|four|five|six)\\s+(?:people|persons|adults|nights?|hours?))';
const RESERVE_RE = new RegExp([
  `(?<![\\p{L}\\p{N}_-])(?!reserv(?:e|es|ed|ing)\\s+(?:an?|the)\\s+spaces?\\s+for\\s+(?!${WHEN_OR_WHO}))(?:pre-?)?reserv(?:e|es|ed|ing)\\s+(?:an?|the|your|my|our|their|his|her|this|that|another|\\d+|one|two|three|four|five|six)\\s+(?:[\\p{L}\\p{N}-]+\\s+){0,2}?${BOOKABLE}(?![\\p{L}\\p{N}_-])`, // reserve a (quiet corner) table; not "reserve the space for the image"
  `(?<![\\p{L}\\p{N}_-])reserv(?:e|es|ed|ing)\\s+(?:tables|rooms|seats|spots|places|slots|desks|tickets|appointments)(?![\\p{L}\\p{N}_-])`, // reserve tables
  `(?<![\\p{L}\\p{N}_-])${BOOKABLE}\\s+${IS_RESERVED}(?:(?!\\s+for\\b)|(?=\\s+for\\s+${WHEN_OR_WHO}))(?![\\p{L}\\p{N}_-])`, // the table is reserved; table reserved for 8 PM, for tonight, for you
  `(?<![\\p{L}\\p{N}_-])(?:your|my|our|their|his|her)\\s+(?:[\\p{L}\\p{N}-]+\\s+){0,2}?${BOOKABLE}\\s+${IS_RESERVED}(?![\\p{L}\\p{N}_-])`, // your room is reserved for (anything)
  '(?<![\\p{L}\\p{N}_-])reserve\\s+(?:now|online|today)(?![\\p{L}\\p{N}_-])', // reserve now
  '(?<=>\\s*)reserved?(?=\\s*<)', // a label or status that is only "Reserve" or "Reserved"
  `(?<=\\s(?:${COPY_ATTRS})\\s*=\\s*(?:"\\s*|'\\s*|))reserved?(?=\\s*(?:["'>]|\\s))(?!\\s+[\\p{L}])`, // the same as an accessible name or a button value
].join('|'), 'giu');
const DOMAIN_RE: [string, RegExp, 'en' | 'ar'][] = [
  ['reserve (booking sense)', RESERVE_RE, 'en'],
  ...DOMAIN_TERMS_EN.map((t) => [t, new RegExp(`(?<![\\p{L}\\p{N}_$])${esc(t)}(?![\\p{L}\\p{N}_])`, 'giu'), 'en'] as [string, RegExp, 'en']),
  // a term written with its article (القاهرة) is matched as article + stem, so للقاهرة and بالقاهرة are hits too
  ...DOMAIN_NOUNS_AR.map((t) => [t, new RegExp(`(?<!\\p{L})${t.startsWith('ال') ? AR_PRE_DEF + normAr(t.slice(2)) : AR_PRE_NOUN + normAr(t)}\\p{L}*`, 'gu'), 'ar'] as [string, RegExp, 'ar']),
  ...DOMAIN_NOUNS_AR_DEFINITE.map((t) => [`ال${t}`, new RegExp(`(?<!\\p{L})${AR_PRE_DEF}${t}\\p{L}*`, 'gu'), 'ar'] as [string, RegExp, 'ar']),
  ...DOMAIN_VERBS_AR.map((t) => [t, new RegExp(`(?<!\\p{L})${AR_PRE_VERB}${t}\\p{L}*`, 'gu'), 'ar'] as [string, RegExp, 'ar']),
  ...DOMAIN_PHRASES_AR.map(([t, re]) => [t, re, 'ar'] as [string, RegExp, 'ar']),
  ['LE / £E currency', /(?<![\p{L}])L\.?E\.?(?=\s?\d)|(?<=\d\s?)L\.?E\.?(?![\p{L}])|£\s?E(?![\p{L}])/gu, 'en'], ['+20 phone', /(?<![\w+])\+20[\s\d]/g, 'en'],
];
const blankOut = (s: string) => s.replace(/[^\n]/g, ' ');
export function domainTermHits(file: string, text: string): string[] {
  let t = text.replace(/pointer[-\s]events?/gi, blankOut).replace(/\$event\b/g, blankOut);
  if (/\.(ts|tsx|js|mjs)$/.test(file)) t = t.replace(/\bevent(?=\s*[.:),])/g, blankOut).replace(/(?<=[<:|]\s*)Event\b/g, blankOut);
  const out: string[] = [];
  t.split('\n').forEach((ln, i) => { const ar = normAr(ln);
    for (const [term, re, lang] of DOMAIN_RE) { re.lastIndex = 0; const m = re.exec(lang === 'ar' ? ar : ln); if (m) out.push(`${file}:${i + 1}: domain term "${m[0].trim()}" (${term}) — sample content must be domain-free (foundations/09-sample-data.md)`); } });
  return out;
}

// ───────────────────────── copy gate (audit 2, D-09/D-22; 1.0.1, K-02)
// Banned copy = the "Do not use" terms of the glossary (foundations/10-content-glossary.md) plus fixed patterns for brands and phrasing. A term that another
// glossary row allows ("Refresh", "New request") or that is wrong only in context ("Create") is still a hit: it passes only where
// source/copy-exceptions.json lists that card, term and exact text with a reason. There is no term-wide allow-list.
export type CopyTerm = [term: string, re: RegExp];
// in = a class of an element around the place ("ak-pagehead__actions"), so the same words in another region of the card are still a hit
export type CopyException = { file: string; term: string; text: string; in: string; count: number; reason: string };
export function bannedCopy(glossary: string): CopyTerm[] {
  const rows = glossary.split('\n').filter((l) => /^\| /.test(l) && !/Concept|---/.test(l));
  // capitalised terms, Arabic terms and lowercase phrases; single lowercase words (order, user, job) are review-only because they occur inside allowed names
  const terms = rows.flatMap((l) => (l.split('|')[4] ?? '').split(/[,/]/)).map((t) => t.replace(/\(.*?\)/g, '').trim()).filter((t) => /^[A-Z][A-Za-z ]+$/.test(t) || /[\u0600-\u06FF]/.test(t) || /^[a-z]+ [a-z ]+$/.test(t));
  return [...[...new Set(terms)].map((t): CopyTerm => [t, new RegExp(`(?<![A-Za-z])${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z])`)]),
    ['Deposit', /\bDeposit\b/], ['العربون', /العربون/], ['Are you sure', /Are you sure/i], ['OK', /^OK$/], ['Visa', /\bVisa\b/], ['Mastercard', /Mastercard/], ['WhatsApp', /WhatsApp/], ['واتساب', /واتساب/], ['ادفع', /ادفع(?!\p{L})/u], ['Create request', /Create request/]];
}
const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ensp: ' ', emsp: ' ', thinsp: ' ', shy: '', zwj: '', zwnj: '', lrm: '', rlm: '', ndash: '–', mdash: '—', hellip: '…', rsquo: '’', lsquo: '‘' };
export const decodeEntities = (s: string) => s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z]+));?/gi, (m, hex, dec, name) => { const c = hex ? parseInt(hex, 16) : dec ? +dec : -1;
  return c >= 0 ? (c === 0xad || (c >= 0x200b && c <= 0x200f) ? '' : c <= 0x10ffff ? String.fromCodePoint(c) : m) : ENTITIES[name.toLowerCase()] ?? m; });
// What a reader or a screen reader is given: every text run between tags and every text attribute (COPY_ATTRS; double, single or no quotes), decoded, with its line
// and the classes of the elements around it (classes). A label that markup splits ("Log<br>in") is also given as one text, with the runs it joins (runs).
export type CopySegment = { line: number; text: string; classes: string[]; runs: string[] };
export function copySegments(html: string): CopySegment[] {
  const t = html.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g, blankOut); const out: CopySegment[] = [];
  // the classes of the open elements after each tag; the cards are written by the build, so every element that is not void is closed
  const marks: { at: number; open: string[] }[] = [{ at: -1, open: [] }]; let open: { tag: string; cls: string }[] = [];
  for (const m of t.matchAll(/<(\/?)([a-z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/gi)) { const tag = m[2].toLowerCase();
    if (m[1]) { const i = open.map((x) => x.tag).lastIndexOf(tag); if (i >= 0) open = open.slice(0, i); }
    else if (!/\/$/.test(m[3]) && !/^(area|br|col|hr|img|input|link|meta|source|track|wbr)$/.test(tag)) open = [...open, { tag, cls: /\sclass\s*=\s*(?:"([^"]*)"|'([^']*)')/.exec(m[3])?.slice(1).find(Boolean) ?? '' }];
    marks.push({ at: m.index! + m[0].length, open: open.flatMap((x) => x.cls.split(/\s+/)).filter(Boolean) }); }
  const around = (at: number) => { let lo = 0, hi = marks.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (marks[mid].at <= at) lo = mid; else hi = mid - 1; } return marks[lo].open; };
  const norm = (raw: string) => decodeEntities(raw).replace(/\s+/g, ' ').trim();
  const push = (raw: string, at: number, runs: string[] = []) => { const text = norm(raw); if (text) out.push({ line: t.slice(0, at).split('\n').length, text, classes: around(at), runs }); };
  for (const m of t.matchAll(/(?<=^|>)[^<>]+(?=<|$)/g)) push(m[0], m.index! + m[0].search(/\S|$/));
  for (const m of t.matchAll(new RegExp(`\\s(?:${COPY_ATTRS})\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>\`]+))`, 'gi'))) push(m[1] ?? m[2] ?? m[3] ?? '', m.index! + 1);
  for (const m of t.matchAll(/<(button|a|label|summary|option|legend|figcaption|h[1-6]|p)(?=[\s>])[^>]*>([\s\S]*?)<\/\1>/gi)) if (m[2].includes('<')) {
    const runs = m[2].split(/<[^>]*>/).map(norm).filter(Boolean); if (runs.length > 1) push(runs.join(' '), m.index! + m[0].indexOf('>') + 1, runs); }
  return out;
}
export function copyTermHits(file: string, html: string, terms: CopyTerm[]): { file: string; line: number; term: string; text: string; classes: string[] }[] {
  // a joined label is a hit only for a term that none of its runs shows alone (those are hits already)
  return copySegments(html).flatMap((s) => terms.filter(([, re]) => re.test(s.text) && !s.runs.some((r) => re.test(r))).map(([term]) => ({ file, line: s.line, term, text: s.text, classes: s.classes })));
}
export function copyGate(cards: [file: string, html: string][], terms: CopyTerm[], exceptions: CopyException[]): string[] {
  const fails: string[] = [], key = (x: { file: string; term: string; text: string }, region: string) => JSON.stringify([x.file, x.term, x.text, region]);
  const allowed = new Map<string, CopyException>(), seen = new Map<string, number>();
  for (const x of exceptions) { const at = `source/copy-exceptions.json: ${x.file} "${x.term}" in "${x.text}"`, k = key(x, x.in);
    if (!/^[\w-]+$/.test(x.in ?? '')) fails.push(`${at}: an exception needs "in", one class of an element around the place`);
    if (!x.reason || x.reason.trim().length < 15) fails.push(`${at}: an exception needs a reason`);
    if (!Number.isInteger(x.count) || x.count < 1) fails.push(`${at}: count must be a whole number of 1 or more`);
    if (allowed.has(k)) fails.push(`${at}: listed twice`);
    allowed.set(k, x); }
  for (const h of cards.flatMap(([f, html]) => copyTermHits(f, html, terms))) { const k = h.classes.map((c) => key(h, c)).find((x) => allowed.has(x)); if (k) seen.set(k, (seen.get(k) ?? 0) + 1);
    else fails.push(`${h.file}:${h.line}: banned copy "${h.term}" in "${h.text}" (foundations/10-content-glossary.md); fix the copy or add a reviewed exception to source/copy-exceptions.json`); }
  for (const [k, x] of allowed) { const n = seen.get(k) ?? 0; if (n === 0 || n !== x.count) fails.push(`source/copy-exceptions.json: ${x.file} "${x.term}" in "${x.text}": ${n === 0 ? 'stale exception, nothing matches it' : `expected ${x.count} place(s) inside .${x.in}, found ${n}`}`); }
  return fails;
}
// The approval that a document states for the last approved release: version, date and decision come from one record (LAST_RELEASE in model.ts)
export const approvalText = (r: { version: string; date: string; decision: string }) => `APPROVED by the owner ${r.date} (${r.decision})`;

// ───────────────────────── export gates (1.0.1)
// One layer of a CSS box-shadow as numbers (px); the only place that reads a shadow string. Throws instead of exporting a value that is not a number.
export type ShadowLayer = { color: string; x: number; y: number; blur: number; spread: number; inset: boolean };
export function shadowLayers(css: string): ShadowLayer[] {
  if (css.trim() === 'none') return [];
  return splitComma(css).map((layer) => {
    const t = splitTop(layer), color = t.filter((x) => /^rgba?\(/.test(x)), len = t.filter((x) => !/^rgba?\(/.test(x) && x !== 'inset'), n = len.map((x) => /^-?\d*\.?\d+(px)?$/.test(x) ? parseFloat(x) : NaN);
    if (color.length !== 1 || n.length < 2 || n.length > 4 || n.some((x) => !Number.isFinite(x))) throw new Error(`shadow layer cannot be read: "${layer.trim()}" in "${css}"`);
    const [x, y, blur = 0, spread = 0] = n; return { color: color[0], x, y, blur, spread, inset: t.includes('inset') };
  });
}

// DTCG sets: every alias must resolve in every mode × density combination to a token of the same type, without a cycle, and no value may hold null or a
// number that is not finite. sets = base, modes and densities as the files are written (a later set overrides an earlier one, as the resolver does).
type Tree = { [k: string]: any };
const dtcgTokens = (tree: Tree, path: string[] = [], out = new Map<string, Tree>()) => { for (const [k, v] of Object.entries(tree)) if (!k.startsWith('$') && v && typeof v === 'object') { if ('$value' in v) out.set([...path, k].join('.'), v); else dtcgTokens(v, [...path, k], out); } return out; };
export function dtcgProblems(base: Tree, modes: Record<string, Tree>, densities: Record<string, Tree>): string[] {
  const fails = new Set<string>();
  const flat = (v: unknown): unknown[] => Array.isArray(v) ? v.flatMap(flat) : v && typeof v === 'object' ? Object.values(v).flatMap(flat) : [v];
  for (const [m, ms] of Object.entries(modes)) for (const [d, ds] of Object.entries(densities)) {
    const all = new Map([...dtcgTokens(base), ...dtcgTokens(ms), ...dtcgTokens(ds)]);
    const refs = (t: Tree) => flat(t.$value).filter((x): x is string => typeof x === 'string').map((x) => /^\{(.+)\}$/.exec(x)?.[1]).filter((x): x is string => !!x);
    const done = new Set<string>();
    const visit = (name: string, chain: string[]) => {
      if (chain.includes(name)) { fails.add(`DTCG (${m}, ${d}): alias cycle ${[...chain.slice(chain.indexOf(name)), name].join(' → ')}`); return; }
      if (done.has(name)) return; const t = all.get(name)!;
      for (const r of refs(t)) { const to = all.get(r);
        if (!to) fails.add(`DTCG (${m}, ${d}): ${name} → ${r} does not exist`);
        else { if (typeof t.$value === 'string' && to.$type !== t.$type) fails.add(`DTCG (${m}, ${d}): ${name} (${t.$type}) → ${r} (${to.$type}) has another type`); visit(r, [...chain, name]); } }
      done.add(name); };
    for (const [name, t] of all) { if (flat(t.$value).some((x) => x === null || x === undefined || (typeof x === 'number' && !Number.isFinite(x)))) fails.add(`DTCG (${m}, ${d}): ${name} has an empty or non-finite value`); visit(name, []); }
  }
  return [...fails];
}
// token-map.csv rows against the written sets: the path must be a token in the base set or in every mode (or density) set, and an extension field must exist there
export function mapRowProblem(path: string, field: string, base: Tree, modes: Record<string, Tree>, densities: Record<string, Tree>): string | null {
  const at = (t: Tree) => path.split('.').reduce<any>((o, k) => o?.[k], t), isTok = (t: any) => t && typeof t === 'object' && '$value' in t;
  const b = at(base), hits = isTok(b) ? [b] : [modes, densities].map((g) => Object.values(g).map(at)).find((g) => g.length && g.every(isTok));
  if (!hits) return `dtcg_path ${path} is not a token in the DTCG sets`;
  return field && !hits.every((t: any) => t.$extensions?.['com.ak-core']?.[field] !== undefined) ? `dtcg_extension ${field} does not exist on ${path}` : null;
}
// A ts_key is a whole TypeScript member expression ("breakpoints['2xl']", not "breakpoints.2xl") that resolves in the exported objects
export const tsMember = (seg: string) => /^[A-Za-z_$][\w$]*$/.test(seg) ? `.${seg}` : `['${seg}']`;
export function tsKeyProblem(key: string, root: Tree): string | null {
  if (!/^[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*|\['[^'\\]+'\]|\[(?:mode|density)\])*$/.test(key)) return `ts_key ${key} is not a valid TypeScript expression`;
  const parts = [...key.replace('[mode]', "['light']").replace('[density]', "['default']").matchAll(/\['([^']+)'\]|([A-Za-z_$][\w$]*)/g)].map((m) => m[1] ?? m[2]);
  return parts.reduce<any>((o, k) => o?.[k], root) === undefined ? `ts_key ${key} does not resolve in exports/expo/theme.ts` : null;
}

// Preview cards: what the CSS lint must read (the template when there is one, also one that has never been built) and cards without a source
export const HAND_WRITTEN_CARDS = ['ColorRoles', 'Cover', 'DataViz', 'TypeSpecimen'];
export function cardSources(templates: string[], cards: string[], handWritten: string[] = HAND_WRITTEN_CARDS): { lint: string[]; fails: string[] } {
  return { lint: [...new Set([...templates, ...cards])].sort(), fails: [
    ...cards.filter((c) => !templates.includes(c) && !handWritten.includes(c)).map((c) => `components/${c}: preview.html has no template in source/previews and is not a hand-written foundation card`),
    ...handWritten.filter((c) => !cards.includes(c)).map((c) => `components/${c}: hand-written foundation card is missing`),
    ...handWritten.filter((c) => templates.includes(c)).map((c) => `components/${c}: is both hand-written and generated`)] };
}
// Inventory rows, cards and guidelines must be the same set, and the approved list may only name components of the approved release
export function inventoryProblems(inventory: string[], previews: string[], docs: string[]): string[] {
  const fails: string[] = [], twice = inventory.filter((x, i) => inventory.indexOf(x) !== i);
  for (const x of twice) fails.push(`source/inventory.ts: ${x} is listed twice`);
  for (const x of inventory) { if (!previews.includes(x)) fails.push(`source/inventory.ts: ${x} has no preview card`); if (!docs.includes(x)) fails.push(`source/inventory.ts: ${x} has no guideline in source/docs.ts`); }
  for (const x of previews) if (!inventory.includes(x)) fails.push(`source/previews/${x}.html.tpl has no row in source/inventory.ts`);
  return fails;
}
// Version fields of the platform packages (package.json, and package-lock.json at the top and for the root package) equal VERSION
export function versionProblems(files: [file: string, json: Tree][], version: string): string[] {
  return files.flatMap(([f, j]) => [j.version, ...(j.packages ? [j.packages['']?.version] : [])].filter((v) => v !== version).map((v) => `${f}: version ${v} is not ${version} (source/model.ts)`));
}
