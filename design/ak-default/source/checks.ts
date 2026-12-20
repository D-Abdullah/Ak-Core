// AK Default — verification: contrast (WCAG 2.x gate + APCA advisory), CVD separation, tier discipline.
import { wcag, apca, deltaE, simLum, SIMS } from './color.ts';
const rgbaParts = (c: string) => c.match(/[\d.]+/g)!.map(Number);
const toHex = (r: number, g: number, b: number) => '#' + [r, g, b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
// round 1 (D-10, Codex P1-02): translucent colours are composited, never skipped. fg over bg; a translucent bg over color-bg-canvas of the same mode.
export function composite(c: string, under: string): string {
  if (!c.startsWith('rgba')) return c;
  const [r, g, b, a = 1] = rgbaParts(c); const u = under.startsWith('#') ? [1, 3, 5].map((i) => parseInt(under.slice(i, i + 2), 16)) : rgbaParts(under);
  return toHex(r * a + u[0] * (1 - a), g * a + u[1] * (1 - a), b * a + u[2] * (1 - a));
}
import { PRIMS, ALPHA, SEM, COMP, MODES, DENSITIES, SHADOW, RADIUS, DURATION, EASING, type Mode } from './model.ts';

export function resolve(name: string, mode: Mode, depth = 0, prims: Record<string, { hex: string }> = PRIMS, comp: Record<string, readonly unknown[]> = COMP): string {
  if (depth > 16) throw new Error(`alias chain too deep: ${name}`);
  if (SEM[name]) return resolve(SEM[name][mode], mode, depth + 1, prims);
  if (comp[name]) return resolve(comp[name][0] as string, mode, depth + 1, prims, comp);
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
// Component aliases (1.0.1): the pairs that the component CSS really draws, through the component tokens, so a wrong alias fails although the semantic
// pairs above still pass. Every component colour must be in a pair. States that have no component token use the semantic one, as the CSS does.
export const COMP_PAIRS: [string, string, Kind][] = [
  ...['button-primary-bg', 'button-primary-bg-hover', 'button-primary-bg-active'].map((b): [string, string, Kind] => ['button-primary-text', b, 'text']),
  ...['button-secondary-bg', 'button-secondary-bg-hover', 'color-action-secondary-bg-active'].map((b): [string, string, Kind] => ['button-secondary-text', b, 'text']),
  ...['color-action-ghost-bg', 'button-ghost-bg-hover', 'color-action-ghost-bg-active'].map((b): [string, string, Kind] => ['button-ghost-text', b, 'text']),
  ...['button-destructive-bg', 'button-destructive-bg-hover', 'color-action-destructive-bg-active'].map((b): [string, string, Kind] => ['button-destructive-text', b, 'text']),
  ['button-secondary-border', 'button-secondary-bg', 'ui'], ['button-secondary-border', 'color-bg-surface', 'ui'],
  ...['input-text', 'input-placeholder'].flatMap((f) => ['input-bg', 'color-bg-surface-sunken'].map((b): [string, string, Kind] => [f, b, 'text'])), // sunken: a read-only field
  ...['input-border', 'input-border-hover', 'input-border-focus', 'input-border-invalid'].flatMap((f) => ['input-bg', 'color-bg-surface', 'color-bg-canvas'].map((b): [string, string, Kind] => [f, b, 'ui'])),
  ['color-text-primary', 'card-bg', 'text'], ['color-text-secondary', 'card-bg', 'text'], ['card-border', 'card-bg', 'deco'], ['card-border', 'color-bg-canvas', 'deco'],
  ['signature-numeral-text', 'color-bg-surface', 'large'], ['signature-numeral-text', 'card-bg', 'large'],
];
type Prims = Record<string, { hex: string }>;
const pairRatio = (fg: string, bg: string, m: Mode, prims: Prims, comp: Record<string, readonly unknown[]>) => { const b = composite(resolve(bg, m, 0, prims, comp), resolve('color-bg-canvas', m, 0, prims, comp)); return wcag(composite(resolve(fg, m, 0, prims, comp), b), b); };
export function componentContrast(prims: Prims = PRIMS, tag = '', comp: Record<string, readonly unknown[]> = COMP): string[] {
  const fails: string[] = [], paired = new Set(COMP_PAIRS.flatMap(([f, b]) => [f, b]));
  for (const k of Object.keys(comp)) if (!paired.has(k)) fails.push(`${tag}component token ${k} is in no contrast pair (add one to COMP_PAIRS in source/checks.ts)`);
  for (const [f, b, kind] of COMP_PAIRS) for (const m of MODES) { const r = pairRatio(f, b, m, prims, comp); if (r < need(kind, m) - 1e-9) fails.push(`${tag}${m}: ${f} on ${b} = ${r.toFixed(2)} (needs ${need(kind, m)})`); }
  return fails;
}
// Every rule of the component CSS that sets a text colour and a background together (1.0.1). An -icon colour needs 3:1; the colours of disabled controls are
// exempt (CONTRAST_EXEMPT). Local variables that stand for a checked pair are listed; any other name that is not a colour token fails.
const LOCAL_PAIR_VARS = /^(status|tone)-(text|bg)$/; // set per tone to color-feedback-* and the other roles of PAIRS
export function cssPairProblems(css: string, prims: Prims = PRIMS, tag = '', comp: Record<string, readonly unknown[]> = COMP): string[] {
  const fails: string[] = [], last = (ds: string[][], p: string[]) => /^var\(\s*--([\w-]+)\s*\)/.exec(ds.filter(([k]) => p.includes(k)).at(-1)?.[1] ?? '')?.[1];
  for (const r of css.replace(/\/\*[\s\S]*?\*\//g, ' ').matchAll(/([^{}]+)\{([^{}]*)\}/g)) { const ds = declsOf(r[2]), f = last(ds, ['color']), b = last(ds, ['background', 'background-color']);
    if (!f || !b || /-disabled(-|$)/.test(f) || (LOCAL_PAIR_VARS.test(f) || LOCAL_PAIR_VARS.test(b))) continue;
    for (const m of MODES) { let ratio = 0; try { ratio = pairRatio(f, b, m, prims, comp); } catch { fails.push(`${tag}${r[1].trim()}: --${f} on --${b} cannot be checked`); break; }
      const n = need(/-icon$/.test(f) ? 'ui' : 'text', m); if (ratio < n - 1e-9) fails.push(`${tag}${m}: ${r[1].replace(/\s+/g, ' ').trim()}: --${f} on --${b} = ${ratio.toFixed(2)} (needs ${n})`); } }
  return fails;
}

// CVD: categorical series must stay ≥ 6 ΔE (OKLab×100) apart for every pair, every mode, normal + 3 simulations.
export const VIZ_MIN = 6;
// Sequential ramp (1.0.1): every step must be lighter or darker than the one before it, always in the same direction, and neighbours must stay ≥ 5 ΔE apart
// in normal vision and the 3 simulations (an AK Default floor, ASSUMPTION; values are also labelled in text). Returns the problems of one ramp.
export const SEQ_MIN = 5;
export function seqRampProblems(ramp: string[], tag: string): string[] {
  const fails: string[] = [], lums = SIMS.map((sim) => ramp.map((h) => simLum(h, sim))), dir = Math.sign(lums[0][ramp.length - 1] - lums[0][0]);
  for (let i = 1; i < ramp.length; i++) {
    for (const [s, sim] of SIMS.entries()) if (!dir || Math.sign(lums[s][i] - lums[s][i - 1]) !== dir) fails.push(`${tag} ${sim ?? 'normal'}: sequential step ${i + 1} breaks the light-to-dark order`); // the order as each simulated viewer sees it
    for (const sim of SIMS) { const d = deltaE(ramp[i - 1], ramp[i], sim); if (d < SEQ_MIN) fails.push(`${tag} ${sim ?? 'normal'}: sequential steps ${i}↔${i + 1} ΔE ${d.toFixed(1)} < ${SEQ_MIN}`); }
  }
  return fails;
}
export function runViz(prims: Prims = PRIMS, tag = '') {
  const out: Record<string, { sim: string; min: number; pair: string }[]> = {}, fails: string[] = [];
  for (const m of MODES) {
    const hx = Array.from({ length: 8 }, (_, i) => resolve(`color-dataviz-cat-${i + 1}`, m, 0, prims));
    out[m] = SIMS.map((sim) => {
      let min = 1e9, pair = '';
      for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) { const d = deltaE(hx[i], hx[j], sim); if (d < min) { min = d; pair = `${i + 1}↔${j + 1}`; } }
      if (min < VIZ_MIN) fails.push(`${tag}${m} ${sim ?? 'normal'}: min ΔE ${min.toFixed(1)} (${pair})`);
      return { sim: sim ?? 'normal', min, pair };
    });
    fails.push(...seqRampProblems(Array.from({ length: 7 }, (_, i) => resolve(`color-dataviz-seq-${i + 1}`, m, 0, prims)), `${tag}${m}`));
    // diverging ends must separate under every simulation
    const e1 = resolve('color-dataviz-div-1', m, 0, prims), e7 = resolve('color-dataviz-div-7', m, 0, prims);
    for (const sim of SIMS) { const d = deltaE(e1, e7, sim); if (d < 15) fails.push(`${tag}${m} ${sim ?? 'normal'}: diverging ends ΔE ${d.toFixed(1)} < 15`); }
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
// [property, value, '!' when important]; declarations in the order in which they win: normal ones first, important ones after them
const declsOf = (body: string) => { const all = body.split(';').map((d) => { const i = d.indexOf(':'); return i < 0 ? ['', '', ''] : [d.slice(0, i).trim().toLowerCase(), d.slice(i + 1).replace(/!\s*important/i, '').replace(/\s+/g, ' ').trim(), /!\s*important/i.test(d) ? '!' : '']; });
  return [...all.filter((d) => !d[2]), ...all.filter((d) => d[2])]; };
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
// The focus rules of one control (1.0.1): at least one rule must draw, and no rule for the same focus state, also one behind an ancestor selector, may state an
// outline or a shadow that draws nothing: whichever wins the cascade, the cue is there.
export function focusRulesDraw(rules: { sels: string[]; body: string }[], one: string, ok: (body: string) => boolean): boolean {
  const re = new RegExp(`(^|[\\s>+~])${one.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}:focus-visible(::[\\w-]+)?$`), exact = new RegExp(`^${re.source.slice('(^|[\\s>+~])'.length)}`);
  const states = (b: string) => declsOf(b).some(([p]) => /^(outline(-style|-width|-color)?|box-shadow)$/.test(p));
  return rules.some((r) => ok(r.body) && r.sels.some((x) => exact.test(x))) && !rules.some((r) => states(r.body) && !drawsOutline(r.body) && !drawsShadow(r.body) && r.sels.some((x) => re.test(x)));
}
// Fixed artboards that may use ak-lint: fixed-canvas, each a hand-written foundation card; the marker anywhere else fails (1.0.1)
export const FIXED_CANVAS_FILES = ['components/Cover/preview.html'];
const RTL_SEL = /\[dir=["']?rtl["']?\]|:dir\(rtl\)/;
const noDir = (sel: string) => sel.replace(/(?:html|:root)?\[dir=["']?(?:rtl|ltr)["']?\]\s+(?=[.:#[a-z*])/g, '').replace(/\[dir=["']?(?:rtl|ltr)["']?\]|:dir\((?:rtl|ltr)\)/g, '').replace(/\s+/g, ' ').trim();
// A twin's offset must be provably the negation (1.0.1): the same product with the opposite sign ("12%" and "-12%", "var(--x)" and "calc(var(--x) * -1)",
// "calc((a + b) * 2)" and "calc((a + b) * -2)"). Sums, min(), max() and clamp() are compared as text. Anything else is not accepted: write the twin as
// calc((<the same expression>) * -1), or give the rule a reasoned ak-lint: physical comment.
function signedProduct(expr: string): { sign: number; key: string } {
  let s = expr.replace(/\s+/g, ' ').trim();
  for (;;) { const open = /^(?:calc)?\(/.exec(s); if (!open) break; let d = 0, i = open[0].length - 1; for (; i < s.length; i++) { if (s[i] === '(') d++; if (s[i] === ')' && --d === 0) break; } if (i !== s.length - 1) break; s = s.slice(open[0].length, -1).trim(); }
  const t = splitTop(s); if (t.includes('+') || t.includes('-')) return { sign: 1, key: `(${s})` };
  let sign = 1; const keys: string[] = [];
  t.forEach((x, i) => { if (x === '*' || x === '/') return; const n = /^(-?)(\d*\.?\d+)([a-z%]*)$/i.exec(x), div = t[i - 1] === '/' ? '/' : '';
    if (n) { if (n[1]) sign = -sign; if (Number(n[2]) !== 1 || n[3]) keys.push(`${div}${Number(n[2])}${n[3].toLowerCase()}`); } else if (/^(?:calc)?\(/.test(x)) { const p = signedProduct(x); sign *= p.sign; keys.push(div + p.key); } else keys.push(div + x); });
  return { sign, key: keys.sort().join(' * ') };
}
const mirrors = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => { if (isZero(x) && isZero(b[i])) return true; const p = signedProduct(x), q = signedProduct(b[i]); return p.key === q.key && p.sign === -q.sign; });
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
  const offsets: Offset[] = [], rtlOffsets: Offset[] = [];
  type Anim = { value: string; sels: string[]; ctx: string[]; noted: boolean }; // a rule that plays an animation; noted = it carries a reasoned ak-lint: rtl-keyframes comment
  const animations: Anim[] = [], rtlAnimations: Anim[] = [];
  const kfOffsets = new Map<string, { line: number; at: Map<string, string[]> }>(); // keyframe stop and property → offsets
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
    const prim = /var\(\s*(--palette-[\w-]+)/.exec(value); if (prim) fails.push(`${L} primitive ${prim[1]} in component or preview CSS (README rule 2: use a semantic color-* token)`); // 1.0.1, fallbacks too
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
    if (/^animation(-name)?$/.test(prop)) (isRtl ? rtlAnimations : animations).push({ value, sels, ctx: rawStack.filter((p) => p.startsWith('@')), noted: /^;?[ \t]*\/\*\s*ak-lint:\s*rtl-keyframes\s+[^*]*[A-Za-z]{3,}/.test(css.slice(end, end + 400)) });
    const kf = stack.find((p) => /^@keyframes\s/.test(p))?.replace(/^@keyframes\s+/, '').trim();
    if (!physicalOk && tx.some((x) => !isZero(x))) {
      const xs = tx.map((x) => x.trim());
      if (kf) { const k = kfOffsets.get(kf) ?? { line, at: new Map<string, string[]>() }, stop = (stack.at(-1) ?? '').replace(/\bfrom\b/, '0%').replace(/\bto\b/, '100%').replace(/\s/g, ''); k.at.set(`${stop} ${prop}`, xs); kfOffsets.set(kf, k); }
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
    // 1.0.1: the same stops and properties with the negated offsets, and every rule that plays x has an RTL rule for the same selector that plays x-rtl
    const t = kfOffsets.get(`${name}-rtl`), plays = (v: string, n: string) => new RegExp(`(?<![\\w-])${n}(?![\\w-])`).test(v);
    if (!t || t.at.size !== k.at.size || ![...k.at].every(([key, xs]) => t.at.has(key) && mirrors(xs, t.at.get(key)!))) { fails.push(`${file}:${k.line} horizontal translate or shadow offset without an RTL twin (@keyframes ${name}-rtl with the negated offsets at the same stops)`); continue; }
    const users = animations.filter((x) => plays(x.value, name)); if (!users.length) fails.push(`${file}:${k.line} @keyframes ${name} is not used by any rule here, so its RTL twin cannot be checked`);
    const bare = (x: string) => x.replace(/:not\([^()]*\)/g, '');
    for (const u of users) for (const sel of u.sels) if (!rtlAnimations.some((v) => plays(v.value, `${name}-rtl`) && v.ctx.every((c) => u.ctx.includes(c)) && v.sels.some((q) => noDir(q) === noDir(sel) || (v.noted && bare(noDir(q)) === noDir(sel)))))
      fails.push(`${file}:${k.line} @keyframes ${name}-rtl is not used by an RTL rule for ${sel} (the same selector with :dir(rtl); a twin with an extra :not() needs an ak-lint: rtl-keyframes comment with the reason)`);
  }
  // 1.0.1 (TA2-2): a [dir] attribute on an ancestor also matches an island of the other direction inside it; the system's own CSS uses :dir() on the element.
  // A rule that needs the ancestor carries a comment ak-lint: dir-ancestor with the reason, inside its braces.
  if (/^(source\/|components\/bundle|tokens)/.test(file)) { const noted = css.replace(/\/\*[\s\S]*?\*\//g, (c) => /ak-lint:\s*dir-ancestor\s+[^*]*[A-Za-z]{3,}/.test(c) ? '\u0001' + blank(c.slice(1)) : blank(c));
    for (const m of noted.matchAll(/([^{};]+)\{(?=([^{}]*))/g)) { const sel = splitComma(m[1]).map((x) => x.trim()).find((x) => /\[dir\b[^\]]*\][^\s>+~]*[\s>+~]+\S/.test(x)); if (sel && !m[2].includes('\u0001')) fails.push(`${file}:${noted.slice(0, m.index! + m[1].length).split('\n').length} [dir] on an ancestor in "${sel}" (use :dir(rtl) on the element, or an ak-lint: dir-ancestor comment with the reason)`); } }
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
const WHEN_OR_WHO = '(?:(?:you|me|us|him|them|tonight|today|tomorrow|now|noon|midnight|(?:this|next|the)\\s+(?:morning|afternoon|evening|night|weekend|week|month)|(?:mon|tues|wednes|thurs|fri|satur|sun)day|\\d{1,2}(?::\\d{2})?\\s*[ap]\\.?m|\\d{1,2}:\\d{2}|\\d{1,2}\\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\s+\\d{1,4}|(?:\\d+|one|two|three|four|five|six)\\s+(?:people|persons|adults|nights?|hours?))(?![\\p{L}\\p{N}_]))'; // whole words and all twelve months (1.0.1)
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
  // 1.0.1: the same terms in the text as it is read: decoded, over line breaks and over inline markup. HTML through copySegments, Markdown by paragraph
  const seen = new Set(out.map((x) => x.replace(/^.*?domain term "/, '').toLowerCase()));
  const texts = /\.(html|tpl)$/.test(file) && !/\.md\.tpl$/.test(file) ? copySegments(t).map((s) => ({ line: s.line, text: s.text }))
    : /\.md(\.tpl)?$/.test(file) ? [...t.matchAll(/(?:^|\n)((?:(?!\s*(?:[-*|#>]|\d+\.|```))[^\n]*\S[^\n]*(?:\n|$)){2,})/g)].map((m) => ({ line: t.slice(0, m.index! + 1).split('\n').length, text: decodeEntities(m[1]).replace(/\s+/g, ' ').trim() })) : [];
  for (const s of texts) for (const [term, re, lang] of DOMAIN_RE) { re.lastIndex = 0; const m = re.exec(`>${lang === 'ar' ? normAr(s.text) : s.text}<`); if (!m) continue;
    const msg = `${m[0].trim()}" (${term}) — sample content must be domain-free (foundations/09-sample-data.md)`; if (!seen.has(msg.toLowerCase())) { seen.add(msg.toLowerCase()); out.push(`${file}:${s.line}: domain term "${msg}`); } }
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
const ENTITIES: Record<string, string> = { tab: ' ', newline: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ensp: ' ', emsp: ' ', thinsp: ' ', shy: '', zwj: '', zwnj: '', lrm: '', rlm: '', ndash: '–', mdash: '—', hellip: '…', rsquo: '’', lsquo: '‘' };
export const decodeEntities = (s: string) => s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z]+));?/gi, (m, hex, dec, name) => { const c = hex ? parseInt(hex, 16) : dec ? +dec : -1;
  return c >= 0 ? (c === 0xad || (c >= 0x200b && c <= 0x200f) ? '' : c <= 0x10ffff ? String.fromCodePoint(c) : m) : ENTITIES[name.toLowerCase()] ?? m; });
// What a reader or a screen reader is given: every text run between tags and every text attribute (COPY_ATTRS; double, single or no quotes), decoded, with its line
// and the classes of the elements around it (classes). label = the complete text of the control, heading or line that the run belongs to. A label that markup
// splits is also given as one text, with the runs it joins (runs): with the spaces of the source only ("O<span>K</span>" reads OK, <br> is a space), and once
// more with a space at every tag, because CSS can set the parts apart (1.0.1).
export type CopySegment = { line: number; text: string; label: string; classes: string[]; runs: string[] };
const CONTROL_TAG = /^(button|a|label|summary|option)$/, CONTROL_ROLE = /^(button|link|option|menuitem|menuitemcheckbox|menuitemradio|tab|checkbox|radio|switch|treeitem)$/, TEXT_TAG = /^(legend|figcaption|h[1-6]|p)$/;
const INLINE_TAG = /^(span|b|strong|em|i|small|bdi|bdo|mark|sup|sub|u|s|abbr|time|code|kbd|br|wbr)$/, VOID_TAG = /^(area|br|col|hr|img|input|link|meta|source|track|wbr)$/;
export function copySegments(html: string): CopySegment[] {
  const t = html.replace(/<!--[\s\S]*?-->/g, blankOut).replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, blankOut); const out: CopySegment[] = [];
  type El = { tag: string; cls: string; role: string; start: number; end: number; inline: boolean };
  // the open elements after each tag; the cards are written by the build, so every element that is not void is closed
  const marks: { at: number; open: string[] }[] = [{ at: -1, open: [] }], els: El[] = []; let open: El[] = [];
  const attr = (a: string, n: string) => new RegExp(`\\s${n}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>\`]+))`, 'i').exec(a)?.slice(1).find((x) => x !== undefined) ?? '';
  for (const m of t.matchAll(/<(\/?)([a-z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/gi)) { const tag = m[2].toLowerCase(), after = m.index! + m[0].length;
    if (m[1]) { const i = open.map((x) => x.tag).lastIndexOf(tag); if (i >= 0) { for (const e of open.slice(i)) e.end = m.index!; open = open.slice(0, i); } }
    else { if (!INLINE_TAG.test(tag)) for (const e of open) e.inline = false;
      if (!/\/$/.test(m[3]) && !VOID_TAG.test(tag)) { const e = { tag, cls: attr(m[3], 'class'), role: attr(m[3], 'role').toLowerCase(), start: after, end: t.length, inline: true }; els.push(e); open = [...open, e]; } }
    marks.push({ at: after, open: open.flatMap((x) => x.cls.split(/\s+/)).filter(Boolean) }); }
  const around = (at: number) => { let lo = 0, hi = marks.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (marks[mid].at <= at) lo = mid; else hi = mid - 1; } return marks[lo].open; };
  const norm = (raw: string) => decodeEntities(raw).replace(/\s+/g, ' ').trim(), lineOf = (at: number) => t.slice(0, at).split('\n').length;
  const control = (e: El) => CONTROL_TAG.test(e.tag) || CONTROL_ROLE.test(e.role), joins = (e: El) => control(e) || TEXT_TAG.test(e.tag) || e.role === 'heading' || (e.inline && !INLINE_TAG.test(e.tag)) || (e.inline && e.tag === 'span');
  const read = (e: El) => norm(t.slice(e.start, e.end).replace(/<(?:\/?(?!(?:span|b|strong|em|i|small|bdi|bdo|mark|sup|sub|u|s|abbr|time|code|wbr)\b)[a-z][\w-]*)\b[^>]*>/gi, ' ').replace(/<[^>]*>/g, ''));
  const spaced = (e: El) => t.slice(e.start, e.end).split(/<[^>]*>/).map(norm).filter(Boolean);
  // the outermost control around a place, or the nearest text element; els is in document order, so an outer element comes before an inner one
  const labelAt = (at: number) => { const inside = els.filter((e) => e.start <= at && at < e.end), e = inside.find(control) ?? inside.filter(joins).at(-1); return e ? read(e) : ''; };
  const push = (raw: string, at: number, label = '', runs: string[] = []) => { const text = norm(raw); if (text) out.push({ line: lineOf(at), text, label: label || text, classes: around(at), runs }); };
  for (const m of t.matchAll(/(?<=^|>)[^<>]+(?=<|$)/g)) if (norm(m[0])) push(m[0], m.index! + m[0].search(/\S|$/), labelAt(m.index!));
  for (const m of t.matchAll(new RegExp(`\\s(?:${COPY_ATTRS})\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>\`]+))`, 'gi'))) push(m[1] ?? m[2] ?? m[3] ?? '', m.index! + 1);
  for (const e of els.filter(joins)) { const runs = spaced(e); if (runs.length < 2) continue; const one = read(e);
    push(runs.join(' '), e.start, one, runs); if (one !== runs.join(' ')) push(one, e.start, one, runs); }
  const seen = new Set<string>(); return out.filter((x) => { if (!x.runs.length) return true; const k = `${x.line}|${x.text}`; return !seen.has(k) && !!seen.add(k); }); // a label inside a label is one text
}
export function copyTermHits(file: string, html: string, terms: CopyTerm[]): { file: string; line: number; term: string; text: string; classes: string[] }[] {
  // a joined label is a hit only for a term that none of its runs shows alone (those are hits already). The hit names the complete label (1.0.1), so an exception
  // for "Create invoice" does not cover "Create a request", although the marked letters are the same run
  return copySegments(html).flatMap((s) => terms.filter(([, re]) => re.test(s.text) && !s.runs.some((r) => re.test(r))).map(([term]) => ({ file, line: s.line, term, text: s.label, classes: s.classes })));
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
  for (const [f, html] of cards) for (const e of new Set([...html.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g, blankOut).matchAll(/&([a-z][a-z0-9]*);/gi)].map((m) => m[1]))) if (!(e.toLowerCase() in ENTITIES)) fails.push(`${f}: HTML entity &${e}; is not known to the copy gate (write the character, or add it to ENTITIES in source/checks.ts)`); // 1.0.1
  for (const h of cards.flatMap(([f, html]) => copyTermHits(f, html, terms))) { const k = h.classes.map((c) => key(h, c)).find((x) => allowed.has(x)); if (k) seen.set(k, (seen.get(k) ?? 0) + 1);
    else fails.push(`${h.file}:${h.line}: banned copy "${h.term}" in "${h.text}" (foundations/10-content-glossary.md); fix the copy or add a reviewed exception to source/copy-exceptions.json`); }
  for (const [k, x] of allowed) { const n = seen.get(k) ?? 0; if (n === 0 || n !== x.count) fails.push(`source/copy-exceptions.json: ${x.file} "${x.term}" in "${x.text}": ${n === 0 ? 'stale exception, nothing matches it' : `expected ${x.count} place(s) inside .${x.in}, found ${n}`}`); }
  return fails;
}
// The approval that a document states for the last approved release: version, date and decision come from one record (LAST_RELEASE in model.ts)
export const approvalText = (r: { version: string; date: string; decision: string }) => `APPROVED by the owner ${r.date} (${r.decision})`;
export const PENDING_TEXT = 'IMPLEMENTED, release candidate, pending owner approval (D-07)';
// Two states, each with its exact text (1.0.1): the approved release, or a candidate that waits for the owner. Nothing else is a status.
export function releaseStatusProblems(version: string, status: string, last: { version: string; date: string; decision: string }): string[] {
  const want = version === last.version ? approvalText(last) : PENDING_TEXT;
  return status === want ? [] : [`source/model.ts: RELEASE_STATUS must be "${want}" for VERSION ${version} (LAST_RELEASE is ${last.version})`];
}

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

// DTCG sets: every alias must resolve in every mode × density combination to a token of the same type, without a cycle, and every value must have the shape of its
// type. sets = base, modes and densities as the files are written (a later set overrides an earlier one, as the resolver does). 1.0.1: exactly the four modes and
// three densities of model.ts, none of them empty, so the check can never run zero times; the parts of a composite value (typography, shadow) are checked too.
type Tree = { [k: string]: any };
const dtcgTokens = (tree: Tree, path: string[] = [], out = new Map<string, Tree>()) => { for (const [k, v] of Object.entries(tree)) if (!k.startsWith('$') && v && typeof v === 'object') { if ('$value' in v) out.set([...path, k].join('.'), v); else dtcgTokens(v, [...path, k], out); } return out; };
const COMPOSITE: Record<string, Record<string, string>> = {
  typography: { fontFamily: 'fontFamily', fontSize: 'dimension', fontWeight: 'fontWeight', lineHeight: 'number', letterSpacing: 'dimension' },
  shadow: { color: 'color', offsetX: 'dimension', offsetY: 'dimension', blur: 'dimension', spread: 'dimension' } };
const isNum = (x: unknown) => typeof x === 'number' && Number.isFinite(x), hasUnit = (v: any, units: string[]) => isNum(v?.value) && units.includes(v?.unit);
const LITERAL: Record<string, (v: any) => boolean> = { number: isNum, fontWeight: isNum, dimension: (v) => hasUnit(v, ['px', 'rem']), duration: (v) => hasUnit(v, ['ms', 's']),
  color: (v) => typeof v?.colorSpace === 'string' && Array.isArray(v.components) && v.components.length === 3 && v.components.every(isNum) && (v.alpha === undefined || isNum(v.alpha)),
  cubicBezier: (v) => Array.isArray(v) && v.length === 4 && v.every(isNum), fontFamily: (v) => (Array.isArray(v) ? v : [v]).length > 0 && (Array.isArray(v) ? v : [v]).every((x) => typeof x === 'string' && !!x && !/^\{/.test(x)) };
const sameKeys = (got: Tree, want: readonly string[]) => [...want.filter((k) => !(k in got)).map((k) => `${k} is missing`), ...Object.keys(got).filter((k) => !want.includes(k)).map((k) => `${k} is unknown`)];
export function dtcgProblems(base: Tree, modes: Record<string, Tree>, densities: Record<string, Tree>): string[] {
  const fails = new Set<string>();
  for (const [what, got, want] of [['mode', modes, MODES], ['density', densities, DENSITIES]] as const) {
    for (const x of sameKeys(got, want)) fails.add(`DTCG ${what} set ${x}`);
    for (const [k, v] of Object.entries(got)) { const names = dtcgTokens(v); if (!names.size) fails.add(`DTCG ${what} set ${k} has no token`);
      for (const [o, ov] of Object.entries(got)) for (const n of dtcgTokens(ov).keys()) if (!names.has(n) && !dtcgTokens(base).has(n)) fails.add(`DTCG ${what} set ${k} has no ${n}, which ${o} has`); } }
  for (const [m, ms] of Object.entries(modes)) for (const [d, ds] of Object.entries(densities)) {
    const all = new Map([...dtcgTokens(base), ...dtcgTokens(ms), ...dtcgTokens(ds)]), at = `DTCG (${m}, ${d})`, done = new Set<string>();
    const visit = (name: string, chain: string[]) => {
      if (chain.includes(name)) { fails.add(`${at}: alias cycle ${[...chain.slice(chain.indexOf(name)), name].join(' → ')}`); return; }
      if (done.has(name)) return;
      const value = (v: unknown, type: string, where: string) => {
        const ref = typeof v === 'string' ? /^\{(.+)\}$/.exec(v)?.[1] : undefined;
        if (ref) { const to = all.get(ref); if (!to) fails.add(`${at}: ${where} → ${ref} does not exist`);
          else { if (to.$type !== type) fails.add(`${at}: ${where} (${type}) → ${ref} (${to.$type}) has another type`); visit(ref, [...chain, name]); } return; }
        const parts = COMPOSITE[type];
        if (!parts) { if (!LITERAL[type]) fails.add(`${at}: ${where} has the type ${type}, which the gate does not know`); else if (!LITERAL[type](v)) fails.add(`${at}: ${where} has no valid ${type} value`); return; }
        if (type === 'shadow' && Array.isArray(v)) { v.forEach((x, i) => value(x, type, `${where}[${i}]`)); return; }
        if (!v || typeof v !== 'object' || Array.isArray(v)) { fails.add(`${at}: ${where} has no valid ${type} value`); return; }
        const inset = (v as Tree).inset; if (type === 'shadow' && inset !== undefined && typeof inset !== 'boolean') fails.add(`${at}: ${where}.inset is not true or false`);
        for (const [k, t] of Object.entries(parts)) value((v as Tree)[k], t, `${where}.${k}`); };
      const t = all.get(name)!; value(t.$value, t.$type, name); done.add(name); };
    for (const name of all.keys()) visit(name, []);
  }
  return [...fails];
}
// The resolver file names exactly the sets that the build writes (1.0.1)
export function resolverProblems(r: Tree): string[] {
  const fails: string[] = [], f = 'exports/dtcg/ak-default.resolver.json', only = (x: any) => Array.isArray(x) && x.length === 1 ? x[0]?.$ref : undefined;
  if (only(r.sets?.base?.sources) !== './base.tokens.json') fails.push(`${f}: the base set must be ./base.tokens.json`);
  for (const [k, want, def] of [['mode', MODES, 'light'], ['density', DENSITIES, 'default']] as const) { const c = r.modifiers?.[k]?.contexts ?? {};
    for (const x of sameKeys(c, want)) fails.push(`${f}: ${k} context ${x}`);
    for (const x of Object.keys(c)) if (only(c[x]) !== `./${k}-${x}.tokens.json`) fails.push(`${f}: ${k} context ${x} must be ./${k}-${x}.tokens.json`);
    if (r.modifiers?.[k]?.default !== def) fails.push(`${f}: the default ${k} must be ${def}`); }
  if (JSON.stringify((r.resolutionOrder ?? []).map((x: any) => x?.$ref)) !== JSON.stringify(['#/sets/base', '#/modifiers/mode', '#/modifiers/density'])) fails.push(`${f}: resolutionOrder must be base, mode, density`);
  return fails;
}
// token-map.csv rows against the written sets: the path must be a token in the base set or in every mode (or density) set, and an extension field must exist there
export function mapRowProblem(path: string, field: string, base: Tree, modes: Record<string, Tree>, densities: Record<string, Tree>): string | null {
  const at = (t: Tree) => path.split('.').reduce<any>((o, k) => o?.[k], t), isTok = (t: any) => t && typeof t === 'object' && '$value' in t;
  const b = at(base), hits = isTok(b) ? [b] : ([[modes, MODES], [densities, DENSITIES]] as const).map(([g, want]) => want.map((k) => at(g[k] ?? {}))).find((g) => g.every(isTok)); // all four modes or all three densities (1.0.1)
  if (!hits) return `dtcg_path ${path} is not a token in the DTCG sets`;
  return field && !hits.every((t: any) => t.$extensions?.['com.ak-core']?.[field] !== undefined) ? `dtcg_extension ${field} does not exist on ${path}` : null;
}
// The value that a row of token-map.csv leads to must be the value of the custom property (1.0.1): path and extension are followed through the sets (base, light,
// default density), written as CSS and compared with tokens.css. A unit or a fluid expression that the row loses therefore fails.
export function mapValueProblem(cssVar: string, path: string, field: string, sets: Tree[], css: Map<string, string>): string | null {
  const all = new Map(sets.flatMap((s) => [...dtcgTokens(s)]));
  const cssOf = (v: string, depth = 0): string => depth > 16 ? v : v.replace(/var\((--[\w-]+)\)/g, (m, n) => css.has(n) ? cssOf(css.get(n)!, depth + 1) : m);
  let t = all.get(path); for (let i = 0; t && !field && typeof t.$value === 'string' && i < 16; i++) t = all.get(t.$value.slice(1, -1));
  if (!t || !css.has(cssVar)) return `${!t ? path : cssVar} has no value to compare`;
  const v = t.$value, rgba = (c: any) => c.alpha === undefined ? c.hex : `rgba(${c.components.map((x: number) => Math.round(x * 255)).join(', ')}, ${c.alpha})`, own = cssOf(css.get(cssVar)!);
  const norm = (x: string) => x.replace(/["\s]+/g, ' ').replace(/ ?, ?/g, ',').trim().toLowerCase();
  const shadow = (a: ShadowLayer[]) => JSON.stringify(a.map((l) => [norm(l.color), l.x, l.y, l.blur, l.spread, l.inset]));
  if (t.$type === 'shadow' && !field) return shadow(shadowLayers(own)) === shadow((Array.isArray(v) ? v : [v]).map((l: any) => ({ color: rgba(l.color), x: l.offsetX.value, y: l.offsetY.value, blur: l.blur.value, spread: l.spread.value, inset: !!l.inset }))) ? null : `${path} is not the shadow of ${cssVar}`;
  const got = field ? String(t.$extensions?.['com.ak-core']?.[field]) : t.$type === 'color' ? rgba(v) : t.$type === 'cubicBezier' ? `cubic-bezier(${v.join(', ')})` : Array.isArray(v) ? v.join(', ') : typeof v === 'object' ? `${v.value}${v.unit}` : String(v);
  return norm(got) === norm(own) ? null : `${path}${field ? ` (${field})` : ''} gives ${got}, but ${cssVar} is ${own}`;
}
// A ts_key is a whole TypeScript member expression ("breakpoints['2xl']", not "breakpoints.2xl") that resolves in the exported objects, in every mode and density
export const tsMember = (seg: string) => /^[A-Za-z_$][\w$]*$/.test(seg) ? `.${seg}` : `['${seg}']`;
const tsPaths = (key: string): string[][] => (key.includes('[mode]') ? MODES : key.includes('[density]') ? DENSITIES : ['']).map((c) => [...key.replace(/\[(mode|density)\]/, `['${c}']`).matchAll(/\['([^']+)'\]|([A-Za-z_$][\w$]*)/g)].map((m) => m[1] ?? m[2]));
export function tsKeyProblem(key: string, root: Tree): string | null {
  if (!/^[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*|\['[^'\\]+'\]|\[(?:mode|density)\])*$/.test(key)) return `ts_key ${key} is not a valid TypeScript expression`;
  const bad = tsPaths(key).find((p) => p.reduce<any>((o, k) => o?.[k], root) === undefined);
  return bad ? `ts_key ${key} does not resolve in exports/expo/theme.ts (${bad.join('.')})` : null;
}
// The other direction (1.0.1): every value of the theme has a ts_key (its own, or that of the whole type style or relative size it belongs to) or a documented source
export function themeCoverage(theme: Tree, keys: string[], derived: [RegExp, string][]): string[] {
  const named = new Set(keys.flatMap(tsPaths).map((p) => p.join('.'))), leaves: string[] = [], fails: string[] = [];
  const walk = (v: unknown, p: string[]) => { if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, [...p, k]); else leaves.push(p.join('.')); }; walk(theme, []);
  for (const l of leaves) if (!named.has(l) && !(/^(type|sizeRelative)\./.test(l) && named.has(l.replace(/\.[^.]+$/, ''))) && !derived.some(([re, why]) => re.test(l) && why.trim().length > 10)) fails.push(`exports/expo/theme.ts: ${l} has no ts_key in token-map.csv and no documented source (TS_DERIVED in source/build.ts)`);
  for (const [re] of derived) if (!leaves.some((l) => re.test(l))) fails.push(`exports/expo/theme.ts: the documented source ${re.source} matches no value`);
  return fails;
}

// CSS of a card (1.0.1): the content of every <style> element, whatever its attributes or case. What the lint cannot read fails: an inline style attribute in any
// form, a linked stylesheet, a colour in an SVG attribute, a <style> that is not closed.
export function cardCss(file: string, html: string): { css: string; fails: string[] } {
  const body = html.replace(/<!--[\s\S]*?-->/g, blankOut).replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, blankOut), blocks = [...body.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi)], fails: string[] = [];
  const line = (i: number) => body.slice(0, i).split('\n').length, rest = body.replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, blankOut);
  for (const m of rest.matchAll(/<style\b/gi)) fails.push(`${file}:${line(m.index!)} <style> element without an end tag`);
  for (const m of rest.matchAll(/<link\b/gi)) fails.push(`${file}:${line(m.index!)} <link> in a card (the lint cannot read a linked stylesheet)`);
  for (const m of rest.matchAll(/<[a-z][^\s/>]*((?:"[^"]*"|'[^']*'|[^>"'])*)>/gi)) { const names = m[1].replace(/"[^"]*"|'[^']*'/g, '""');
    if (/(^|[\s"/])style\s*(=|\s|$)/i.test(names)) fails.push(`${file}:${line(m.index!)} inline style attribute (use a class)`);
    const c = /[\s"'/](fill|stroke|color|bgcolor|stop-color|flood-color)\s*=\s*["']?\s*(?!none\b|currentcolor\b|url\(|transparent\b)([^\s"'>]+)/i.exec(m[1]); if (c) fails.push(`${file}:${line(m.index!)} colour ${c[2]} in the attribute ${c[1]} (use CSS with a token)`); }
  return { css: blocks.map((m) => m[1]).join('\n'), fails };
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
  for (const x of docs) if (!inventory.includes(x)) fails.push(`source/docs.ts: guideline ${x} has no row in source/inventory.ts`);
  return fails;
}
// Version fields of the platform packages (package.json, and package-lock.json at the top and for the root package) equal VERSION
export function versionProblems(files: [file: string, json: Tree][], version: string): string[] {
  // a missing manifest (null) and a lockfile without its root package fail too (1.0.1)
  return files.flatMap(([f, j]) => !j ? [`${f}: the file is missing`] : [j.version, ...(/package-lock\.json$/.test(f) || j.packages ? [j.packages?.['']?.version] : [])].filter((v) => v !== version).map((v) => `${f}: version ${v} is not ${version} (source/model.ts)`));
}
