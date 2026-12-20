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
  ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((i) => [`color-dataviz-seq-${i}`, 'sequential ramp step: charts label values in text (color-dataviz-label) and runViz gates CVD separation'])),
  ...Object.fromEntries([2, 3, 4, 5, 6].map((i) => [`color-dataviz-div-${i}`, 'diverging ramp middle step: values are labelled in text; the ramp ends (div-1, div-7) are checked as UI'])),
};
export function contrastCoverage(colorRoles: string[], pairs: [string, string, Kind][] = PAIRS, exempt: Record<string, string> = CONTRAST_EXEMPT): string[] {
  const inPair = new Set(pairs.flatMap(([f, b]) => [f, b])), roles = new Set(colorRoles), fails: string[] = [];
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
const DIR_SEL = /\[dir=|:dir\(/;
export function lintCss(file: string, css: string) {
  const fails: string[] = [];
  const fixedCanvas = /ak-lint:\s*fixed-canvas/.test(css);
  const blank = (s: string) => s.replace(/[^\n]/g, ' '); // keeps offsets, so line numbers stay right
  const body = css.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/@import[^;]+;/g, blank).replace(/url\([^)]*\)/g, (m) => 'url()' + blank(m.slice(5))) /* content round 2 (DTC-04): keep an empty url() so the shorthand lint sees the image slot */
    .replace(/"[^"\n]*"|'[^'\n]*'/g, (s) => s[0] + blank(s.slice(1, -1)) + s[0]); // string contents (content, attribute values) are not values
  const lineOf = (i: number) => body.slice(0, i).split('\n').length;
  const stack: string[] = []; // enclosing preludes (selectors, @media, @keyframes)
  const translates: { line: number; key: string; kind: 'keyframes' | 'class' }[] = [];
  const dirRules: string[] = []; const keyframes = new Set<string>();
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
    for (const u of units) if (parseFloat(u) !== 0 && !(fixedCanvas && /(px|em)$/.test(u))) fails.push(`${L} raw length/duration ${u}`);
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
    if (!physicalOk && tx.some((x) => !isZero(x)) && !DIR_SEL.test(stack.join(' '))) {
      const kf = stack.find((p) => /^@keyframes\s/.test(p));
      if (kf) translates.push({ line, key: kf.replace(/^@keyframes\s+/, '').trim(), kind: 'keyframes' });
      else { const sel = stack.filter((p) => !p.startsWith('@')).at(-1) ?? ''; const cls = (sel.split(',')[0].match(/\.[a-z][\w-]*/gi) ?? []).at(-1) ?? sel; translates.push({ line, key: cls, kind: 'class' }); }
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
      if (/^@keyframes\s/.test(text)) keyframes.add(text.replace(/^@keyframes\s+/, '').trim());
      if (DIR_SEL.test(text)) dirRules.push(text);
      stack.push(text); pending = null; continue;
    }
    if (t === '}' || t === ';') { if (pending) decl(pending.text, pending.at, m.index); pending = null; if (t === '}') stack.pop(); continue; }
    pending = { text: t, at: m.index + (t.length - t.trimStart().length) };
  }
  if (pending) decl(pending.text, pending.at, body.length);
  for (const x of translates) {
    const whole = new RegExp(`${x.key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-])`); // whole class name, not a prefix (D-10 round-3 review fixes, DT3-03)
    const twin = x.kind === 'keyframes' ? x.key.endsWith('-rtl') || keyframes.has(`${x.key}-rtl`) : dirRules.some((r) => whole.test(r));
    if (!twin) fails.push(`${file}:${x.line} horizontal translate or shadow offset without an RTL twin (${x.kind === 'keyframes' ? `@keyframes ${x.key}-rtl` : `a [dir="rtl"] rule for ${x.key}`})`);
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
// "reserve a table", "reserve your seat", "your room is reserved", "Reserve now" or a bare "Reserve" label; the generic senses are not ("reserve space for
// the image", "All rights reserved", "red is reserved for status").
// Arabic: matched after normalisation (marks and tatweel removed; أ إ آ ٱ → ا; ى → ي; word-final ه → ة), with stacked proclitics (و/ف, then ب/ل/ك,
// then ال/لل) on nouns and the future/person prefixes (س, then ي/ت/ن/ا) on the verb stems; any suffix.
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
const RESERVE_RE = new RegExp([
  `(?<![\\p{L}\\p{N}_-])(?:pre-?)?reserv(?:e|es|ed|ing)\\s+(?:an?|the|your|my|our|their|his|her|this|that|another|\\d+|one|two|three|four|five|six)\\s+(?:[\\p{L}\\p{N}-]+\\s+){0,2}?${BOOKABLE}(?![\\p{L}\\p{N}_-])`, // reserve a (quiet corner) table
  `(?<![\\p{L}\\p{N}_-])reserv(?:e|es|ed|ing)\\s+(?:tables|rooms|seats|spots|places|slots|desks|tickets|appointments)(?![\\p{L}\\p{N}_-])`, // reserve tables
  `(?<![\\p{L}\\p{N}_-])${BOOKABLE}\\s+(?:(?:is|are|was|were|has\\s+been|have\\s+been)\\s+)?(?:now\\s+|already\\s+)?reserved(?!\\s+for\\b)(?![\\p{L}\\p{N}_-])`, // your table is reserved
  '(?<![\\p{L}\\p{N}_-])reserve\\s+(?:now|online|today)(?![\\p{L}\\p{N}_-])', // reserve now
  '(?<=>\\s*)reserved?(?=\\s*<)', // a label or status that is only "Reserve" or "Reserved"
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
export type CopyException = { file: string; term: string; text: string; count: number; reason: string };
export function bannedCopy(glossary: string): CopyTerm[] {
  const rows = glossary.split('\n').filter((l) => /^\| /.test(l) && !/Concept|---/.test(l));
  // capitalised terms, Arabic terms and lowercase phrases; single lowercase words (order, user, job) are review-only because they occur inside allowed names
  const terms = rows.flatMap((l) => (l.split('|')[4] ?? '').split(/[,/]/)).map((t) => t.replace(/\(.*?\)/g, '').trim()).filter((t) => /^[A-Z][A-Za-z ]+$/.test(t) || /[\u0600-\u06FF]/.test(t) || /^[a-z]+ [a-z ]+$/.test(t));
  return [...[...new Set(terms)].map((t): CopyTerm => [t, new RegExp(`(?<![A-Za-z])${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z])`)]),
    ['Deposit', /\bDeposit\b/], ['العربون', /العربون/], ['Are you sure', /Are you sure/i], ['OK', /^OK$/], ['Visa', /\bVisa\b/], ['Mastercard', /Mastercard/], ['WhatsApp', /WhatsApp/], ['واتساب', /واتساب/], ['ادفع', /ادفع /], ['Create request', /Create request/]];
}
// What a reader or a screen reader is given: every text run between tags and every aria-label, title, placeholder, alt and value attribute, with its line
export function copySegments(html: string): { line: number; text: string }[] {
  const t = html.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g, blankOut); const out: { line: number; text: string }[] = [];
  const push = (raw: string, at: number) => { const text = raw.replace(/\s+/g, ' ').trim(); if (text) out.push({ line: t.slice(0, at).split('\n').length, text }); };
  for (const m of t.matchAll(/(?<=^|>)[^<>]+(?=<|$)/g)) push(m[0], m.index! + m[0].search(/\S|$/));
  for (const m of t.matchAll(/\s(?:aria-label|title|placeholder|alt|value)="([^"]*)"/g)) push(m[1], m.index! + 1);
  return out;
}
export function copyTermHits(file: string, html: string, terms: CopyTerm[]): { file: string; line: number; term: string; text: string }[] {
  return copySegments(html).flatMap((s) => terms.filter(([, re]) => re.test(s.text)).map(([term]) => ({ file, line: s.line, term, text: s.text })));
}
export function copyGate(cards: [file: string, html: string][], terms: CopyTerm[], exceptions: CopyException[]): string[] {
  const fails: string[] = [], key = (x: { file: string; term: string; text: string }) => JSON.stringify([x.file, x.term, x.text]);
  const allowed = new Map<string, CopyException>(), seen = new Map<string, number>();
  for (const x of exceptions) { const at = `source/copy-exceptions.json: ${x.file} "${x.term}" in "${x.text}"`;
    if (!x.reason || x.reason.trim().length < 15) fails.push(`${at}: an exception needs a reason`);
    if (allowed.has(key(x))) fails.push(`${at}: listed twice`);
    allowed.set(key(x), x); }
  for (const h of cards.flatMap(([f, html]) => copyTermHits(f, html, terms))) { seen.set(key(h), (seen.get(key(h)) ?? 0) + 1);
    if (!allowed.has(key(h))) fails.push(`${h.file}:${h.line}: banned copy "${h.term}" in "${h.text}" (foundations/10-content-glossary.md); fix the copy or add a reviewed exception to source/copy-exceptions.json`); }
  for (const [k, x] of allowed) { const n = seen.get(k) ?? 0; if (n !== x.count) fails.push(`source/copy-exceptions.json: ${x.file} "${x.term}" in "${x.text}": ${n === 0 ? 'stale exception, nothing matches it' : `expected ${x.count} place(s), found ${n}`}`); }
  return fails;
}
