// AK Default — verification: contrast (WCAG 2.x gate + APCA advisory), CVD separation, tier discipline.
import { readFileSync } from 'node:fs';
import { wcag, apca, deltaE, simLum, SIMS, hexRgb, oklchHex } from './color.ts';
// "rgba(r, g, b, a)" as numbers; null = another form (2.0: a percentage alpha was read as 40 and exported so, PRB-DS-255)
const rgbaParts = (c: string): number[] | null => { const p = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/.exec(c)?.slice(1).filter((x) => x !== undefined).map(Number); return p && p.every((x, i) => x <= (i < 3 ? 255 : 1)) ? p : null; };
export const readRgba = (c: string): number[] => { const p = rgbaParts(c); if (!p) throw new Error(`colour cannot be read: ${c} (write rgba(r, g, b, a) with numbers, alpha from 0 to 1)`); return p; };
const toHex = (r: number, g: number, b: number) => '#' + [r, g, b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
// round 1 (D-10, Codex P1-02): translucent colours are composited, never skipped. fg over bg; a translucent bg over color-bg-canvas of the same mode.
export function composite(c: string, under: string): string {
  const own = rgbaParts(c); if (!own) return c; // a hex colour, or a form that the gates report
  const [r, g, b, a = 1] = own; const u = under.startsWith('#') ? [1, 3, 5].map((i) => parseInt(under.slice(i, i + 2), 16)) : readRgba(under);
  return toHex(r * a + u[0] * (1 - a), g * a + u[1] * (1 - a), b * a + u[2] * (1 - a));
}
import { specificity } from './check-css.ts';
import { PRIMS, ALPHA, SEM, COMP, MODES, DENSITIES, SHADOW, RADIUS, DURATION, EASING, SPACE_SCALE, SPACE_SEM, SIZE, BORDER, BLUR, DENSITY, BRAND, MOTION_LEVELS, buildRamps, type Mode } from './model.ts';

export function resolve(name: string, mode: Mode, depth = 0, prims: Record<string, { hex: string }> = PRIMS, comp: Record<string, readonly unknown[]> = COMP): string {
  if (depth > 16) throw new Error(`alias chain too deep: ${name}`);
  if (SEM[name]) return resolve(SEM[name][mode], mode, depth + 1, prims);
  if (comp[name]) return resolve(comp[name][0] as string, mode, depth + 1, prims, comp);
  if (prims[name]) return prims[name].hex;
  if (ALPHA[name]) return ALPHA[name];
  throw new Error(`unknown token: ${name}`);
}

// Lists that follow the tokens (2.0, T0.9; F7), so a new mode, ramp, feedback colour or chart colour is checked without an edit here
export const isHC = (m: string) => /^hc\b/.test(m), isDark = (m: string) => /\bdark$/.test(m);
export const RAMPS = [...new Set(Object.keys(buildRamps(BRAND)).map((k) => k.replace(/^palette-|-(dark-)?\d+$/g, '')))];
export const FEEDBACK = Object.keys(SEM).flatMap((k) => /^color-feedback-(.+)-text$/.exec(k)?.[1] ?? []);
const numbered = (prefix: string) => Object.keys(SEM).filter((k) => k.startsWith(prefix) && /^\d+$/.test(k.slice(prefix.length))).sort((a, b) => +a.slice(prefix.length) - +b.slice(prefix.length));
export const CATS = numbered('color-dataviz-cat-'), SEQS = numbered('color-dataviz-seq-'), DIVS = numbered('color-dataviz-div-');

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
for (const f of FEEDBACK) {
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
for (const c of [...CATS, DIVS[0], DIVS.at(-1)!]) PAIRS.push([c, 'color-bg-surface', 'ui']);
PAIRS.push(['color-text-disabled', 'color-bg-surface', 'exempt'], ['color-action-disabled-text', 'color-action-disabled-bg', 'exempt'], ['color-action-disabled-border', 'color-bg-surface', 'exempt']);
// content round 2 (Codex P1-01): every contrast-bearing colour role is checked or exempt with a reason (contrastCoverage below).
for (const s of ['', '-hover', '-active']) PAIRS.push(['color-action-primary-text', `color-action-primary-bg${s}`, 'text']);
// 'deco': borders and lines that separate areas but do not identify a control or carry meaning on their own (WCAG 1.4.11 does not
// require 3:1 for them; text, icons or a control border carry the meaning). Floor 1.2:1 so a role can never vanish into its background:
// an AK Default convention (ASSUMPTION, not a WCAG threshold).
for (const f of FEEDBACK) PAIRS.push([`color-feedback-${f}-border`, `color-feedback-${f}-bg`, 'deco'], [`color-feedback-${f}-border`, 'color-bg-surface', 'deco']);
PAIRS.push(['color-accent-subtle-border', 'color-accent-subtle', 'deco'], ['color-accent-subtle-border', 'color-bg-surface', 'deco']);
for (const b of ['color-bg-canvas', 'color-bg-surface']) PAIRS.push(['color-border-default', b, 'deco'], ['color-border-subtle', b, 'deco']);
PAIRS.push(['color-border-overlay', 'color-bg-overlay', 'deco'], ['color-dataviz-grid', 'color-bg-surface', 'deco']);
export const DECO_MIN = 1.2;
// Colour roles with no contrast pair, each with the reason. A new colour role must get a pair or an entry here, or the build fails.
export const CONTRAST_EXEMPT: Record<string, string> = {
  'color-scrim': 'dims the page behind a modal; never a foreground and never the only cue (the dialog has its own surface and border)',
  'color-skeleton': 'decorative loading placeholder: aria-hidden, the loading state is announced as text (role=status)',
  ...Object.fromEntries(SEQS.map((c) => [c, 'sequential ramp step: charts label values in text (color-dataviz-label); runViz gates the order and the distance of neighbouring steps (normal and 3 CVD simulations)'])),
  ...Object.fromEntries(DIVS.slice(1, -1).map((c) => [c, 'diverging ramp middle step: values are labelled in text; the ramp ends (div-1, div-7) are checked as UI'])),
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

function need(k: Kind, m: Mode) { return k === 'text' ? (isHC(m) ? 7 : 4.5) : k === 'large' ? (isHC(m) ? 7 : 3) : k === 'ui' ? 3 : k === 'deco' ? DECO_MIN : 0; }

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
// Every rule of the component CSS that sets a text colour and a background together (1.0.1). An -icon colour needs 3:1. Since 2.0 (T0.9; PRB-DS-216, 238) each fallback of a
// var() is checked like the first name, a local variable (--tone-bg) stands for every value that the CSS gives it, and the text colours of disabled controls are
// exempt only where the whole selector is limited to disabled controls; anywhere else they fail, with or without a background.
const isToken = (n: string, comp: Record<string, readonly unknown[]>) => !!(SEM[n] || comp[n] || PRIMS[n] || ALPHA[n]), isDisabledText = (n: string) => /-disabled(-|$)/.test(n) && n in CONTRAST_EXEMPT;
// 'var(--a, var(--b))' → ['a', 'b']; null = no var(); a last fallback that is no var() comes back as written
const varNames = (v: string): string[] | null => { const m = /^var\(\s*--([\w-]+)\s*(?:,([\s\S]*))?\)$/.exec(v.trim()); return m ? [m[1], ...(m[2] === undefined ? [] : varNames(m[2]) ?? [`"${m[2].trim()}"`])] : null; };
// a selector that can only match a disabled control or something inside of one: true for every entry of the list and of every :is() and :where()
// (a :has() says something about another element, so what is inside of it does not count; the label or frame around a native control is the exception, by name)
const AROUND_CONTROL = /(?:^|\s)(?:\.ak-control|\.ak-check|\.ak-segmented > label)$/, SEAM = '\u0001'; // SEAM: where an entry of :is() was put in; a space there would read as a descendant
// The frame is quiet only for the field that it frames: the argument names input, select or textarea, not any child (a stepper has buttons beside its
// field, and one is disabled at the maximum). .ak-control can hold several fields, so it also needs the guard that none of them is enabled
const NAMES = String.raw`\(\s*(?:input|select|textarea)(?:\s*,\s*(?:input|select|textarea))*\s*\)`;
const FIELD_CHILD = new RegExp(String.raw`^\s*>\s*(?:(?:input|select|textarea)(?![\w-])[^\s>+~]*|:disabled[^\s>+~]*:(?:where|is)${NAMES}[^\s>+~]*)\s*$`);
const NO_ENABLED_FIELD = new RegExp(String.raw`:not\(\s*:has\(\s*:enabled(?:\s*\)|:(?:where|is)${NAMES}\s*\))`);
export function onlyDisabled(selector: string): boolean {
  let guarded = false; // whether the list entry that is being opened has the guard
  const framed = (start: string, arg: string) => AROUND_CONTROL.test(start) && FIELD_CHILD.test(arg) && (guarded || !/\.ak-control$/.test(start));
  const end = (s: string, i: number) => { let d = 0; for (; i < s.length; i++) { if (s[i] === '(') d++; if (s[i] === ')' && --d === 0) break; } return i; };
  const open = (s: string): string[] => { const m = /:(not|is|where|has)\(/.exec(s); if (!m) return [s]; const from = m.index + m[0].length, to = end(s, from - 1), rest = s.slice(to + 1), start = s.slice(0, m.index);
    const subject = (r: string): boolean => /\([^()]*\)/.test(r) ? subject(r.replace(/\([^()]*\)/g, '')) : !/[\s>+~]/.test(r); // nothing follows: the rule paints the element that has the :has()
    if (m[1] === 'has' && !(framed(start.replaceAll(SEAM, ''), s.slice(from, to)) && subject(rest))) return open(start + rest);
    return m[1] === 'not' ? open(start + rest) : splitComma(s.slice(from, to)).flatMap((x) => open(`${start}${SEAM}${x.trim()}${SEAM}${rest}`)); };
  return splitComma(selector).flatMap((entry) => { guarded = NO_ENABLED_FIELD.test(entry); return open(entry); }).every((x) => /:disabled(?![\w-])|\[disabled\]|\[data-disabled\]|\[aria-disabled=["']?true["']?\]/.test(x.split(/\s*[+~](?!=)\s*/).at(-1)!));
}
export function cssPairProblems(css: string, prims: Prims = PRIMS, tag = '', comp: Record<string, readonly unknown[]> = COMP): string[] {
  type Alt = { name: string; rule: number }; // rule = the rule that gives a local variable this value, -1 = named in the declaration itself
  const fails = new Set<string>(), rules = [...css.replace(/\/\*[\s\S]*?\*\//g, ' ').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((r) => ({ sel: r[1].replace(/\s+/g, ' ').trim(), ds: declsOf(r[2]) }));
  const last = (ds: string[][], p: string[]) => varNames(splitTop(ds.filter(([k]) => p.includes(k)).at(-1)?.[1] ?? '')[0] ?? '');
  const given = new Map<string, Alt[]>(); rules.forEach((r, rule) => { for (const [k, v] of r.ds) if (k.startsWith('--') && !isToken(k.slice(2), comp)) given.set(k.slice(2), [...(given.get(k.slice(2)) ?? []), ...(varNames(v) ?? []).map((name) => ({ name, rule }))]); });
  const sets = (rule: number, n: string) => rules[rule].ds.some(([k]) => k === `--${n}`);
  for (const { sel, ds } of rules) {
    const alts = (names: string[] | null) => (names ?? []).flatMap((n): (Alt & { via: string })[] => isToken(n, comp) || !given.get(n)?.length ? [{ name: n, rule: -1, via: '' }] : given.get(n)!.map((a) => ({ ...a, via: n })));
    const fs = alts(last(ds, ['color'])), bs = alts(last(ds, ['background', 'background-color'])), quiet = fs.some((f) => isDisabledText(f.name)) && onlyDisabled(sel);
    for (const f of fs) if (isDisabledText(f.name) && !quiet) fails.add(`${tag}${sel}: --${f.name} is the text of a disabled control, but the selector also matches an active one (limit it to :disabled or [aria-disabled="true"], or use another colour)`);
    for (const f of fs) for (const b of bs) {
      if (isDisabledText(f.name) || (f.via && b.via && f.rule !== b.rule && sets(f.rule, b.via) && sets(b.rule, f.via))) continue; // two tones that are never on one element
      const bad = [f, b].find((x) => !isToken(x.name, comp)); if (bad) { fails.add(`${tag}${sel}: --${f.name} on --${b.name} cannot be checked (${bad.name} is no colour token)`); continue; }
      for (const m of MODES) { const ratio = pairRatio(f.name, b.name, m, prims, comp), n = need(/-icon$/.test(f.name) ? 'ui' : 'text', m); if (!(ratio >= n - 1e-9)) fails.add(`${tag}${m}: ${sel}: --${f.name} on --${b.name} = ${ratio.toFixed(2)} (needs ${n})`); } } }
  return [...fails];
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
    for (const sim of SIMS) { const d = deltaE(ramp[i - 1], ramp[i], sim); if (!(d >= SEQ_MIN)) fails.push(`${tag} ${sim ?? 'normal'}: sequential steps ${i}↔${i + 1} ΔE ${d.toFixed(1)} < ${SEQ_MIN}`); }
  }
  return fails;
}
export function runViz(prims: Prims = PRIMS, tag = '') {
  const out: Record<string, { sim: string; min: number; pair: string }[]> = {}, fails: string[] = [];
  for (const m of MODES) {
    // as they are seen: a translucent colour lies on the surface of the chart. A distance that is no number fails (2.0, T0.9; PRB-DS-215)
    const surface = composite(resolve('color-bg-surface', m, 0, prims), resolve('color-bg-canvas', m, 0, prims)), seen = (names: string[]) => names.map((n) => composite(resolve(n, m, 0, prims), surface));
    for (const n of [...CATS, ...SEQS, ...DIVS]) if (!/^#[0-9a-f]{6}$/i.test(seen([n])[0])) fails.push(`${tag}${m}: ${n} is ${seen([n])[0]}, which the colour-vision check cannot read`);
    const hx = seen(CATS), ends = seen([DIVS[0], DIVS.at(-1)!]);
    out[m] = SIMS.map((sim) => {
      let min = 1e9, pair = '';
      for (let i = 0; i < hx.length; i++) for (let j = i + 1; j < hx.length; j++) { const d = deltaE(hx[i], hx[j], sim); if (!(d >= min)) { min = d; pair = `${i + 1}↔${j + 1}`; } }
      if (!(min >= VIZ_MIN)) fails.push(`${tag}${m} ${sim ?? 'normal'}: min ΔE ${min.toFixed(1)} (${pair})`);
      return { sim: sim ?? 'normal', min, pair };
    });
    fails.push(...seqRampProblems(seen(SEQS), `${tag}${m}`));
    // diverging ends must separate under every simulation
    for (const sim of SIMS) { const d = deltaE(ends[0], ends[1], sim); if (!(d >= 15)) fails.push(`${tag}${m} ${sim ?? 'normal'}: diverging ends ΔE ${d.toFixed(1)} < 15`); }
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
  for (const fam of RAMPS) for (const dk of ['', 'dark-']) {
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
// The size of a length as a number (2.0, T0.9; PRB-DS-220): tokens by their value, calc() with + - * /; the unit is dropped, because only "more than zero" is asked.
// undefined = it cannot be shown to be a size (an unknown variable, max(), clamp()).
const LENGTHS = new Map<string, string>([...SPACE_SCALE.map((v): [string, string] => [`space-${v}`, String(v)]), ...Object.entries(SPACE_SEM).map(([k, [v]]): [string, string] => [k, String(v)]),
  ...[...RADIUS, ...SIZE, ...BORDER, ...BLUR].map(([k, v]): [string, string] => [k, v]), ...Object.entries(DENSITY).map(([k, v]): [string, string] => [k, v.compact])]);
function lengthOf(expr: string): number | undefined {
  let s = expr.replace(/var\(\s*--([\w-]+)\s*\)/g, (m, n) => LENGTHS.get(n) ?? m).replace(/(\d)(%|[a-z]+)/gi, '$1').replace(/calc\(/gi, '(');
  const flat = (x: string) => { const t = x.replace(/([*/])/g, ' $1 ').trim().split(/\s+/); if (t.length % 2 === 0 || t.some((y, i) => (i % 2 ? !/^[-+*/]$/.test(y) : !Number.isFinite(Number(y))))) return NaN;
    const sum = [Number(t[0])]; for (let i = 1; i < t.length; i += 2) { const n = Number(t[i + 1]); if (t[i] === '*') sum.push(sum.pop()! * n); else if (t[i] === '/') sum.push(sum.pop()! / n); else sum.push(t[i] === '-' ? -n : n); } return sum.reduce((a, b) => a + b, 0); };
  while (/\([^()]*\)/.test(s)) s = s.replace(/\(([^()]*)\)/g, (_, x) => String(flat(x)));
  const n = flat(s); return Number.isFinite(n) ? n : undefined;
}
const isZero = (a: string) => /^-?0(\.0+)?([a-z%]*)$/i.test(a.trim());
// A focus rule must draw something (1.0.1): the last outline wins, with its longhands; !important, zero widths, a missing or "none" style and a
// transparent colour are read. A box-shadow draws when one layer has a non-zero length.
// [property, value, '!' when important]; declarations in the order in which they win: normal ones first, important ones after them
const declsOf = (body: string) => { const all = body.split(';').map((d) => { const i = d.indexOf(':'); return i < 0 ? ['', '', ''] : [d.slice(0, i).trim().toLowerCase(), d.slice(i + 1).replace(/!\s*important/i, '').replace(/\s+/g, ' ').trim(), /!\s*important/i.test(d) ? '!' : '']; });
  return [...all.filter((d) => !d[2]), ...all.filter((d) => d[2])]; };
export function drawsOutline(body: string): boolean {
  let style = 'none', width = 'medium', color = 'auto';
  const STYLE = /^(none|hidden|auto|dotted|dashed|solid|double|groove|ridge|inset|outset)$/i, WORD = /^(thin|medium|thick)$/i, isWidth = (t: string) => LENGTHISH(t) || WORD.test(t) || (/^var\(/.test(t) && !COLOR_TOKEN.test(t));
  for (const [p, v] of declsOf(body)) {
    if (p === 'outline') { const t = splitTop(v); style = t.find((x) => STYLE.test(x)) ?? 'none'; width = t.find(isWidth) ?? 'medium'; color = t.find((x) => !STYLE.test(x) && !isWidth(x)) ?? 'auto'; }
    else if (p === 'outline-style') style = v; else if (p === 'outline-width') width = v; else if (p === 'outline-color') color = v;
  }
  return !/^(none|hidden)$/i.test(style) && (WORD.test(width) || (lengthOf(width) ?? 0) > 0) && !/^transparent$/i.test(color);
}
export function drawsShadow(body: string): boolean {
  const v = declsOf(body).filter(([p]) => p === 'box-shadow').at(-1)?.[1];
  return !!v && !/^none$/i.test(v) && splitComma(v).some((layer) => splitTop(layer).some((t) => LENGTHISH(t) && !!lengthOf(t)) && !/(^|\s)transparent(\s|$)/i.test(layer));
}
// The focus rules of one control (1.0.1): at least one rule must draw, and no rule for the same focus state, also one behind an ancestor selector, may state an
// outline or a shadow that draws nothing: whichever wins the cascade, the cue is there. Since 2.0 (T0.9; PRB-DS-237) the rules must also draw together: two rules can each
// draw one cue and remove the other's. around = every rule that applies in the same state (in forced colours the plain rules too), in the order of the CSS.
type FocusRule = { sels: string[]; body: string };
export function focusRulesDraw(rules: FocusRule[], one: string, ok: (body: string) => boolean, around: FocusRule[] = rules): boolean {
  const re = new RegExp(`(^|[\\s>+~])${one.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}:focus-visible(::[\\w-]+)?$`), exact = new RegExp(`^${re.source.slice('(^|[\\s>+~])'.length)}`);
  const states = (b: string) => declsOf(b).some(([p]) => /^(outline(-style|-width|-color)?|box-shadow)$/.test(p));
  if (!rules.some((r) => ok(r.body) && r.sels.some((x) => exact.test(x))) || rules.some((r) => states(r.body) && !drawsOutline(r.body) && !drawsShadow(r.body) && r.sels.some((x) => re.test(x)))) return false;
  // the winning declarations of the rules without an ancestor, of these with each rule behind an ancestor, and of all of them; a pseudo-element is an element of its own
  const near = around.filter((r) => r.sels.some((x) => re.test(x))), at = (r: FocusRule, test: RegExp, part: string) => r.sels.filter((x) => test.test(x) && (test.exec(x)!.at(-1) ?? '') === part);
  const parts = [...new Set(rules.flatMap((r) => r.sels.flatMap((x) => (re.test(x) ? [re.exec(x)![2] ?? ''] : []))))];
  const drawn = (part: string, extra: (r: FocusRule) => boolean) => { const won = near.map((r) => ({ r, sels: at(r, extra(r) ? re : exact, part) })).filter((x) => x.sels.length).map((x) => ({ body: x.r.body, sp: Math.max(...x.sels.map(specificity)) })).sort((a, b) => a.sp - b.sp);
    return ok(won.map((x) => x.body).join(';')); };
  return [() => false, () => true, ...near.map((r) => (x: FocusRule) => x === r)].every((extra) => parts.some((p) => drawn(p, extra)));
}
// Fixed artboards that may use ak-lint: fixed-canvas, each a hand-written foundation card; the marker anywhere else fails (1.0.1)
export const FIXED_CANVAS_FILES = ['components/Cover/preview.html'];
// :dir() with no element of its own, followed by a space (":dir(rtl) .x"), matches every ancestor, so also the page around an island of the other
// direction. On a component (".ak-grid:dir(rtl) td") or on the parent alone (":dir(rtl) > .x") it asks what it means
const BARE_DIR = /(?:^|[\s(,>+~])(?:\*|html|:root)?(?::(?:is|where)\()?:dir\((?:rtl|ltr)\)\)*\s+(?![\s>+~])\S/;
const RTL_SEL = /\[dir=["']?rtl["']?\]|:dir\(rtl\)/;
const noDir = (sel: string) => sel.replace(/(?:html|:root)?\[dir=["']?(?:rtl|ltr)["']?\]\s+(?=[.:#[a-z*])/g, '').replace(/\[dir=["']?(?:rtl|ltr)["']?\]|:dir\((?:rtl|ltr)\)/g, '').replace(/\s+/g, ' ').trim();
// A twin's offset must be provably the negation (1.0.1): the same product with the opposite sign ("12%" and "-12%", "var(--x)" and "calc(var(--x) * -1)",
// "calc((a + b) * 2)" and "calc((a + b) * -2)"). Sums, min(), max() and clamp() are compared as text. Anything else is not accepted: write the twin as
// calc((<the same expression>) * -1), or give the rule a reasoned ak-lint: physical comment.
function signedProduct(expr: string): { sign: number; key: string } {
  let s = expr.replace(/\s+/g, ' ').trim();
  for (;;) { const open = /^(?:calc)?\(/.exec(s); if (!open) break; let d = 0, i = open[0].length - 1; for (; i < s.length; i++) { if (s[i] === '(') d++; if (s[i] === ')' && --d === 0) break; } if (i !== s.length - 1) break; s = s.slice(open[0].length, -1).trim(); }
  const t = splitTop(s); if (t.includes('+') || t.includes('-')) return { sign: 1, key: `(${s})` };
  // a divisor that is a product keeps its parentheses, so that a / (2 * b) and a / 2 * b get different keys
  let sign = 1; const keys: string[] = [];
  t.forEach((x, i) => { if (x === '*' || x === '/') return; const n = /^(-?)(\d*\.?\d+)([a-z%]*)$/i.exec(x), div = t[i - 1] === '/' ? '/' : '';
    if (n) { if (n[1]) sign = -sign; if (Number(n[2]) !== 1 || n[3]) keys.push(`${div}${Number(n[2])}${n[3].toLowerCase()}`); } else if (/^(?:calc)?\(/.test(x)) { const p = signedProduct(x); sign *= p.sign; keys.push(div && p.key.includes(' * ') ? `${div}(${p.key})` : div + p.key); } else keys.push(div + x); });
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
  // A direction on an ancestor, as [dir] or as :dir(), also matches an island of the other direction inside it; the system's own CSS asks the element itself.
  // A rule that needs the ancestor carries a comment ak-lint: dir-ancestor with the reason, inside its braces.
  if (/^(source\/|components\/bundle|tokens)/.test(file)) { const noted = css.replace(/\/\*[\s\S]*?\*\//g, (c) => /ak-lint:\s*dir-ancestor\s+[^*]*[A-Za-z]{3,}/.test(c) ? '\u0001' + blank(c.slice(1)) : blank(c));
    for (const m of noted.matchAll(/([^{};]+)\{(?=([^{}]*))/g)) { const sel = splitComma(m[1]).map((x) => x.trim()).find((x) => /\[dir\b[^\]]*\][^\s>+~]*[\s>+~]+\S/.test(x) || BARE_DIR.test(x)); if (sel && !m[2].includes('\u0001')) fails.push(`${file}:${noted.slice(0, m.index! + m[1].length).split('\n').length} a direction asked of an ancestor in "${sel}" (use :dir(rtl) on the element, or an ak-lint: dir-ancestor comment with the reason)`); } }
  for (const m of css.matchAll(PHYS_COMMENT)) if (!boundPhys.has(m.index!)) fails.push(`${file}:${css.slice(0, m.index).split('\n').length} ak-lint: physical comment does not directly follow a declaration on the same line`);
  return fails;
}

// ───────────────────────── domain-terms lint (1.0.0 content pass, CONFLICT-PREP-023; owner 2026-12-13; widened in content round 2: DTC-01/02/03, DDC-01)
// Sample content is domain-free: no term of the former venue/event booking domain, no booking-shaped story (capacity, availability, reservation,
// cancellation terms, per-unit pricing) and no market-specific data may appear in shipped content. build.ts runs it with the words of the project settings.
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
// The words themselves come from source/project-settings.json. The lists here are the ones AK-Core may never shorten: see readSettings.
const AK_ENGLISH = ['book', 'books', 'booked', 'booking', 'bookings', 'rebook', 'venue', 'venues', 'hall', 'halls', 'guest', 'guests', 'wedding', 'weddings',
  'event', 'events', 'catering', 'buffet', 'buffets', 'banquet', 'banquets', 'ceremony', 'ceremonies', 'rsvp', 'rsvps', 'attendee', 'attendees', 'hospitality',
  'reservation', 'reservations', 'capacity', 'capacities', 'availability', 'availabilities', 'cancellation', 'cancellations', 'per unit',
  'gold', 'platinum', 'cairo', 'zamalek', 'maadi', 'heliopolis', 'giza', 'alexandria', 'nile', 'egp', 'egypt', 'egyptian'];
const AK_ARABIC_NOUNS = ['حجز', 'حجوزات', 'محجوز', 'قاعة', 'قاعات', 'قاعتين', 'قاعتان', 'ضيف', 'ضيوف', 'ضيافة', 'زفاف', 'مناسبة', 'مناسبات', 'فعالية', 'فعاليات', 'بوفيه',
  'سعة', 'القاهرة', 'الزمالك', 'المعادي', 'النيل', 'الاسكندرية', 'اسكندرية', 'الجيزة', 'هليوبوليس', 'جنيه', 'ذهبي', 'بلاتيني'];
const AK_ARABIC_WITH_ARTICLE = ['توفر', 'توافر']; // only with the article: "التوفر" (availability); the bare form is the common verb "provides"
const AK_ARABIC_VERBS = ['حجز']; // also with a future or person prefix, as in "he books" and "we will book"
// A settings file names the patterns below (domainWords.patterns); the expressions stay here, where they can be read and tested.
const ARABIC_PHRASES: [name: string, label: string, re: RegExp][] = [
  ['for-the-unit', 'للوحدة', /(?<!\p{L})[وف]?للوحدة(?!\p{L})/gu], ['per-unit', 'لكل وحدة', /(?<!\p{L})[وف]?(?:ب|ل)?كل\s+وحدة(?!\p{L})/gu], ['holds-so-many', 'تتسع لـ', /(?<!\p{L})[وف]?[يت]تسع(?!\p{L})/gu],
  ['keep-me-a-place', 'خصّص لي مكانًا', /(?<!\p{L})[وف]?خصص\s+لي\s+مكان/gu], ['cancellation-policy', 'سياسة الإلغاء', /سياسة\s+الالغاء/gu], ['free-cancellation', 'إلغاء مجاني', /(?<!\p{L})[وف]?(?:ب|ل|ال)?الغاء\s+مجاني/gu],
  ['pick-a-time-arabic', 'اختر موعدًا', /(?<!\p{L})[وف]?(?:اختر|اختاري|حدد|حددي)\s+(?:موعد|وقت)(?:ا|ك)(?!\p{L})/gu],
  ['egypt-arabic', 'مصر', /(?<!\p{L})[وفبلك]?(?:ال)?مصر(?:ي|ية|يين|يون)?(?!\p{L})/gu], ['egyptian-pound-arabic', 'ج.م', /(?<!\p{L})(?:ج\s?\.\s?م(?:\s?\.)?|ج\s+م\s?\.)(?!\p{L})/gu],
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
  `(?<![\\p{L}\\p{N}_-])reserv(?:e|es|ed|ing)\\s+(?:tables?|rooms?|seats?|spots?|places?|slots?|desks?|tickets?|appointments?)(?![\\p{L}\\p{N}_-])`, // reserve tables; since 2.0 (T0.9; PRB-DS-224) also "Reserve table"
  `(?<![\\p{L}\\p{N}_-])${BOOKABLE}\\s+${IS_RESERVED}(?:(?!\\s+for\\b)|(?=\\s+for\\s+${WHEN_OR_WHO}))(?![\\p{L}\\p{N}_-])`, // the table is reserved; table reserved for 8 PM, for tonight, for you
  `(?<![\\p{L}\\p{N}_-])(?:your|my|our|their|his|her)\\s+(?:[\\p{L}\\p{N}-]+\\s+){0,2}?${BOOKABLE}\\s+${IS_RESERVED}(?![\\p{L}\\p{N}_-])`, // your room is reserved for (anything)
  '(?<![\\p{L}\\p{N}_-])reserve\\s+(?:now|online|today)(?![\\p{L}\\p{N}_-])', // reserve now
  '(?<=>\\s*)reserved?(?=\\s*<)', // a label or status that is only "Reserve" or "Reserved"
  `(?<=\\s(?:${COPY_ATTRS})\\s*=\\s*(?:"\\s*|'\\s*|))reserved?(?=\\s*(?:["'>]|\\s))(?!\\s+[\\p{L}])`, // the same as an accessible name or a button value
].join('|'), 'giu');
// "Choose a time", "Pick your slot", "Select an available time slot" (2.0, T0.9; PRB-DS-224); not a time zone, range, format or limit, and not a date, which any form may ask for
const PICK_TIME_RE = /(?<![\p{L}\p{N}_-])(?:choose|pick|select)\s+(?:an?|your|another)\s+(?:(?:available|free|new|different|suitable|preferred)\s+)?(?:time\s*slots?|slots?|seats?|tables?|rooms?|appointments?|times?(?!\s+(?:zones?|ranges?|formats?|limits?|periods?|units?|frames?|spans?|stamps?)))(?![\p{L}\p{N}_-])/giu;
type DomainRule = [term: string, re: RegExp, lang: 'en' | 'ar'];
const ENGLISH_PATTERNS: [name: string, rule: DomainRule][] = [['choose-a-time', ['choose a time', PICK_TIME_RE, 'en']], ['reserve-booking-sense', ['reserve (booking sense)', RESERVE_RE, 'en']]];
const MARKET_PATTERNS: [name: string, rule: DomainRule][] = [
  ['egyptian-pound', ['LE / £E currency', /(?<![\p{L}])L\.?E\.?(?=\s?\d)|(?<=\d\s?)L\.?E\.?(?![\p{L}])|£\s?E(?![\p{L}])/gu, 'en']], ['egypt-phone', ['+20 phone', /(?<![\w+])\+20[\s\d]/g, 'en']],
];
const PATTERN_NAMES = [...ENGLISH_PATTERNS, ...MARKET_PATTERNS].map(([n]) => n).concat(ARABIC_PHRASES.map(([n]) => n));
function domainRules(w: DomainWords): DomainRule[] {
  const named = (list: [string, DomainRule][]) => list.filter(([n]) => w.patterns.includes(n)).map(([, r]) => r);
  const ar = (term: string, pre: string, stem: string): DomainRule => [term, new RegExp(`(?<!\\p{L})${pre}${esc(stem)}\\p{L}*`, 'gu'), 'ar'];
  return [...named(ENGLISH_PATTERNS),
    ...w.english.map((t): DomainRule => [t, new RegExp(`(?<![\\p{L}\\p{N}_$])${esc(t)}(?![\\p{L}\\p{N}_])`, 'giu'), 'en']),
    // a term written with its article (القاهرة) is matched as article + stem, so للقاهرة and بالقاهرة are hits too
    ...w.arabicNouns.map((t) => (t.startsWith('ال') ? ar(t, AR_PRE_DEF, normAr(t.slice(2))) : ar(t, AR_PRE_NOUN, normAr(t)))),
    ...w.arabicNounsWithArticle.map((t) => ar(`ال${t}`, AR_PRE_DEF, normAr(t))),
    ...w.arabicVerbs.map((t) => ar(t, AR_PRE_VERB, normAr(t))),
    ...ARABIC_PHRASES.filter(([n]) => w.patterns.includes(n)).map(([, label, re]): DomainRule => [label, re, 'ar']),
    ...named(MARKET_PATTERNS)];
}
const blankOut = (s: string) => s.replace(/[^\n]/g, ' ');
/** The domain-terms check for one set of words: gives the hits of one file. */
export const domainMatcher = (words: DomainWords) => { const rules = domainRules(words); return (file: string, text: string) => hitsOf(rules, file, text); };
function hitsOf(rules: DomainRule[], file: string, text: string): string[] {
  let t = text.replace(/pointer[-\s]events?/gi, blankOut).replace(/\$event\b/g, blankOut);
  if (/\.(ts|tsx|js|mjs)$/.test(file)) t = t.replace(/\bevent(?=\s*[.:),])/g, blankOut).replace(/(?<=[<:|]\s*)Event\b/g, blankOut);
  const out: string[] = [];
  t.split('\n').forEach((ln, i) => { const ar = normAr(ln);
    for (const [term, re, lang] of rules) { re.lastIndex = 0; const m = re.exec(lang === 'ar' ? ar : ln); if (m) out.push(`${file}:${i + 1}: domain term "${m[0].trim()}" (${term}) — sample content must be domain-free (foundations/09-sample-data.md)`); } });
  // 1.0.1: the same terms in the text as it is read: decoded, over line breaks and over inline markup. HTML through copySegments, Markdown by paragraph
  const seen = new Set(out.map((x) => x.replace(/^.*?domain term "/, '').toLowerCase()));
  const texts = /\.(html|tpl)$/.test(file) && !/\.md\.tpl$/.test(file) ? copySegments(t).map((s) => ({ line: s.line, text: s.text }))
    : /\.md(\.tpl)?$/.test(file) ? [...t.matchAll(/(?:^|\n)((?:(?!\s*(?:[-*|#>]|\d+\.|```))[^\n]*\S[^\n]*(?:\n|$)){2,})/g)].map((m) => ({ line: t.slice(0, m.index! + 1).split('\n').length, text: decodeEntities(m[1]).replace(/\s+/g, ' ').trim() })) : [];
  for (const s of texts) for (const [term, re, lang] of rules) { re.lastIndex = 0; const m = re.exec(`>${lang === 'ar' ? normAr(s.text) : s.text}<`); if (!m) continue;
    const msg = `${m[0].trim()}" (${term}) — sample content must be domain-free (foundations/09-sample-data.md)`; if (!seen.has(msg.toLowerCase())) { seen.add(msg.toLowerCase()); out.push(`${file}:${s.line}: domain term "${msg}`); } }
  return out;
}

// ───────────────────────── copy gate (audit 2, D-09/D-22; 1.0.1, K-02)
// Banned copy = the "Do not use" terms of the glossary (foundations/10-content-glossary.md) plus the brand, payment and phrasing words of the project settings. A term that another
// glossary row allows ("Refresh", "New request") is still a hit: it passes only where
// source/copy-exceptions.json lists that card, term and exact text with a reason. There is no term-wide allow-list.
// alone (2.0, T0.9; F6): the term is wrong only as the whole label, so "Create account" and "Reset password" pass; a glyph or a shortcut beside it ("+ Create", "Create C") changes nothing.
// The glossary marks it "Create (alone …)". Its wrong use inside a longer label ("Create a request", "Reset filters") is a fixed pattern below.
export type CopyTerm = [term: string, re: RegExp, alone?: true];
// in = a class of an element around the place ("ak-pagehead__actions"), so the same words in another region of the card are still a hit
export type CopyException = { file: string; term: string; text: string; in: string; count: number; reason: string };
const NO_OBJECT = 'an|the|this|it|your|my|new|another|one|first|all|everything|now'; // words that name nothing: "Reset all" and "Create new" are still alone
function glossaryTerms(glossary: string): CopyTerm[] {
  const rows = glossary.split('\n').filter((l) => /^\| /.test(l) && !/Concept|---/.test(l));
  // capitalised terms, Arabic terms and lowercase phrases; single lowercase words (order, user, job) are review-only because they occur inside allowed names
  const bare = (t: string) => t.replace(/\(.*?\)/g, '').trim(), cells = rows.flatMap((l) => (l.split('|')[4] ?? '').split(/[,/]/)), alone = new Set(cells.filter((t) => /\(alone\b/.test(t)).map(bare)), terms = cells.map(bare).filter((t) => /^[A-Z][A-Za-z ]+$/.test(t) || /[\u0600-\u06FF]/.test(t) || /^[a-z]+ [a-z ]+$/.test(t));
  return [...new Set(terms)].map((t): CopyTerm => alone.has(t) ? [t, new RegExp(`^\\P{L}*${t}(?:\\P{L}+(?:\\p{L}|${NO_OBJECT}))*\\P{L}*$`, 'u'), true] : [t, new RegExp(`(?<![A-Za-z])${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z])`)]);
}
/** Every term that the copy gate refuses: those of the glossary and those of the project settings. */
export const bannedCopy = (glossary: string, words: BannedWord[]): CopyTerm[] => [...glossaryTerms(glossary), ...words.map((w): CopyTerm => [w.term, new RegExp(w.pattern, w.flags)])];
// The glossary terms that AK-Core may never drop. The flag says that the term is wrong only alone; adding "(alone" to another term would let longer labels pass.
const AK_GLOSSARY: [term: string, alone: boolean][] = [['Most popular', false], ['الأكثر طلبًا', false], ['down payment', false], ['remaining due', false], ['Retry now', false], ['Retry', false], ['Refresh', false], ['Reload', false], ['Reset', true], ['Remove all', false], ['Add request', false], ['Create', true], ['New request', false], ['Delete request', false], ['Log in', false], ['Login', false], ['Approved', false], ['Pending', false], ['Unpaid', false], ['Cancelled', false]];
/** What is missing from a glossary. No term at all fails for every project: the check would pass everything. */
export function glossaryProblems(project: string, glossary: string): string[] {
  const at = 'source/templates/content.md.tpl', terms = glossaryTerms(glossary);
  if (!terms.length) return [`${at}: expected at least one term in the "Do not use" column of the glossary`];
  if (project !== AK_CORE) return [];
  return AK_GLOSSARY.filter(([term, alone]) => !terms.some(([t, , a]) => t === term && (alone || !a))).map(([term]) => `${at}: AK-Core keeps its glossary; "${term}" is no longer refused`);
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
  const place = new Map<CopySegment, [from: number, to: number]>(); // of the joined labels
  const push = (raw: string, at: number, label = '', runs: string[] = []) => { const text = norm(raw); if (text) out.push({ line: lineOf(at), text, label: label || text, classes: around(at), runs }); };
  for (const m of t.matchAll(/(?<=^|>)[^<>]+(?=<|$)/g)) if (norm(m[0])) push(m[0], m.index! + m[0].search(/\S|$/), labelAt(m.index!));
  for (const m of t.matchAll(new RegExp(`\\s(?:${COPY_ATTRS})\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>\`]+))`, 'gi'))) push(m[1] ?? m[2] ?? m[3] ?? '', m.index! + 1);
  for (const e of els.filter(joins)) { const runs = spaced(e); if (runs.length < 2) continue; const one = read(e);
    for (const text of new Set([runs.join(' '), one])) { const n = out.length; push(text, e.start, one, runs); if (out.length > n) place.set(out[n], [e.start, e.end]); } }
  // a label inside a label is one text; the same words in two controls are two, also on one line (2.0, T0.9; PRB-DS-222, 236)
  const kept: CopySegment[] = []; return out.filter((x) => { const [from, to] = place.get(x) ?? []; if (from === undefined) return true; if (kept.some((k) => k.text === x.text && place.get(k)![0] <= from && to! <= place.get(k)![1])) return false; kept.push(x); return true; });
}
export function copyTermHits(file: string, html: string, terms: CopyTerm[]): { file: string; line: number; term: string; text: string; classes: string[] }[] {
  // a joined label is a hit only for a term that none of its runs shows alone (those are hits already). The hit names the complete label (1.0.1), so an exception
  // for "Create invoice" does not cover "Create a request", although the marked letters are the same run
  return copySegments(html).flatMap((s) => terms.filter(([, re, alone]) => re.test(s.text) && (!alone || re.test(s.label)) && !s.runs.some((r) => re.test(r))).map(([term]) => ({ file, line: s.line, term, text: s.label, classes: s.classes })));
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
// Two states, each with its exact text (1.0.1): the approved release, or a candidate that waits for the owner. Nothing else is a status.
export function releaseStatusProblems(version: string, status: string, last: { version: string; date: string; decision: string }, pending: string): string[] {
  const want = version === last.version ? approvalText(last) : pending;
  return status === want ? [] : [`source/tokens/release.ts: RELEASE_STATUS must be "${want}" for VERSION ${version} (LAST_RELEASE is ${last.version})`];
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
const sameHex = (rgb: number[], hex: string) => hexRgb(hex).every((x, i) => Math.abs(x * 255 - rgb[i]) <= 1.01); // one step: the components are rounded to 4 digits
const LITERAL: Record<string, (v: any) => boolean> = { number: isNum, fontWeight: (v) => isNum(v) && v >= 1 && v <= 1000, dimension: (v) => hasUnit(v, ['px', 'rem']), duration: (v) => hasUnit(v, ['ms', 's']),
  // the two colour spaces that the build writes, alpha from 0 to 1, no other member, and a hex value that is the same colour (2.0, T0.9; PRB-DS-218, 235, 255)
  color: (v) => !!v && Object.keys(v).every((k) => ['colorSpace', 'components', 'alpha', 'hex'].includes(k)) && Array.isArray(v.components) && v.components.length === 3 && v.components.every(isNum) && (v.alpha === undefined || (isNum(v.alpha) && v.alpha >= 0 && v.alpha <= 1))
    && /^#[0-9a-f]{6}$/.test(v.hex) && (v.colorSpace === 'srgb' ? sameHex(v.components.map((x: number) => x * 255), v.hex) : v.colorSpace === 'oklch' && sameHex(hexRgb(oklchHex(...(v.components as [number, number, number])).hex).map((x) => x * 255), v.hex)),
  cubicBezier: (v) => Array.isArray(v) && v.length === 4 && v.every(isNum) && [v[0], v[2]].every((x) => x >= 0 && x <= 1), fontFamily: (v) => (Array.isArray(v) ? v : [v]).length > 0 && (Array.isArray(v) ? v : [v]).every((x) => typeof x === 'string' && !!x && !/^\{/.test(x)) };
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
  if (r.version !== '2025.10' || r.$schema !== 'https://www.designtokens.org/schemas/2025.10/resolver.json') fails.push(`${f}: version and $schema must be those of DTCG 2025.10`); // 2.0, T0.9; PRB-DS-219
  if (only(r.sets?.base?.sources) !== './base.tokens.json') fails.push(`${f}: the base set must be ./base.tokens.json`);
  for (const [k, want, def] of [['mode', MODES, 'light'], ['density', DENSITIES, 'default'], ['motion', MOTION_LEVELS, 'standard']] as const) { const c = r.modifiers?.[k]?.contexts ?? {};
    for (const x of sameKeys(c, want)) fails.push(`${f}: ${k} context ${x}`);
    for (const x of Object.keys(c)) if (only(c[x]) !== `./${k}-${x}.tokens.json`) fails.push(`${f}: ${k} context ${x} must be ./${k}-${x}.tokens.json`);
    if (r.modifiers?.[k]?.default !== def) fails.push(`${f}: the default ${k} must be ${def}`); }
  if (JSON.stringify((r.resolutionOrder ?? []).map((x: any) => x?.$ref)) !== JSON.stringify(['#/sets/base', '#/modifiers/mode', '#/modifiers/density', '#/modifiers/motion'])) fails.push(`${f}: resolutionOrder must be base, mode, density, motion`);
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
const joinedSets = new WeakMap<Tree[], Map<string, Tree>>(); // one map per list of sets, because the check runs for each row in each mode and density (2.0)
export function mapValueProblem(cssVar: string, path: string, field: string, sets: Tree[], css: Map<string, string>): string | null {
  const all = joinedSets.get(sets) ?? new Map(sets.flatMap((s) => [...dtcgTokens(s)])); joinedSets.set(sets, all);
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
  // One pass, so that whatever opens first wins, as in a browser: inside a style element "<!--" opens no comment, the CSS around it applies
  const body = html.replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script\s*>|<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, (m) => (/^<style/i.test(m) ? m : blankOut(m))), blocks = [...body.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi)], fails: string[] = [];
  const line = (i: number) => body.slice(0, i).split('\n').length, rest = body.replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, blankOut);
  for (const m of rest.matchAll(/<style\b/gi)) fails.push(`${file}:${line(m.index!)} <style> element without an end tag`);
  for (const m of rest.matchAll(/<link\b/gi)) fails.push(`${file}:${line(m.index!)} <link> in a card (the lint cannot read a linked stylesheet)`);
  for (const m of rest.matchAll(/<[a-z][^\s/>]*((?:"[^"]*"|'[^']*'|[^>"'])*)>/gi)) { const names = m[1].replace(/"[^"]*"|'[^']*'/g, '""');
    if (/(^|[\s"/])style\s*(=|\s|$)/i.test(names)) fails.push(`${file}:${line(m.index!)} inline style attribute (use a class)`);
    const c = /[\s"'/](fill|stroke|color|bgcolor|stop-color|flood-color)\s*=\s*["']?\s*(?!none\b|currentcolor\b|url\(|transparent\b)([^\s"'>]+)/i.exec(m[1]); if (c) fails.push(`${file}:${line(m.index!)} colour ${c[2]} in the attribute ${c[1]} (use CSS with a token)`); }
  return { css: blocks.map((m) => m[1].replace(/<!--|-->/g, (x) => ' '.repeat(x.length))).join('\n'), fails }; // CSS skips these two marks, the lint must not read them as part of a selector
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
  return files.flatMap(([f, j]) => !j ? [`${f}: the file is missing`] : [j.version, ...(/package-lock\.json$/.test(f) || j.packages ? [j.packages?.['']?.version] : [])].filter((v) => v !== version).map((v) => `${f}: version ${v} is not ${version} (source/tokens/release.ts)`));
}

// ───────────────────────── the sample requests of the page cards
// The one list of them: a number and the title in both languages. The page sources are read against it, so one request cannot carry two numbers.
// It does not check the state, date or price of a request.
export const SAMPLE_REQUESTS: Record<number, [ar: string, en: string]> = {
  1031: ['أرشفة ملفات 2025', 'Archive the 2025 files'],
  1036: ['لوحات أسماء المكاتب', 'Name plates for the offices'],
  1038: ['أرقام التقرير السنوي 2026', 'Figures for the annual report 2026'],
  1039: ['قائمة فحص الجودة', 'Quality checklist'],
  1042: ['تأكيد مخطط غرفة القراءة', 'Confirm the reading room floor plan'],
  1045: ['تحديث سياسة السجلات', 'Update the records policy'],
  1046: ['إضافة مقبسَي كهرباء قرب طاولات القراءة', 'Add two power sockets by the reading tables'],
  1051: ['مراجعة التقرير السنوي', 'Annual report review'],
};
// The "no such request" state of the record page names a number that must not be in the list.
const MISSING = 1099;

/** What a page source says wrongly about the sample requests; an empty list when it agrees with the list above. */
export function sampleProblems(file: string, source: string): string[] {
  const out: string[] = [];
  const text = source.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, '');
  for (const [i, lang] of (['ar', 'en'] as const).entries()) {
    const page = text.replace(/\{\{t:([^|}]*)\|([^}]*)\}\}/g, (_, a, e) => (i === 0 ? a : e));
    const numbersIn = (s: string) => [...s.matchAll(/(?:(?:[Rr]equest|الطلب|للطلب|REQ-) ?(?:<span[^>]*>)?|class="ak-id">)(\d{4})(?![\d-])/g)].map((m) => Number(m[1]));
    const all = numbersIn(page);
    out.push(...all.filter((n) => !SAMPLE_REQUESTS[n] && n !== MISSING).map((n) => `${file}: request ${n} is not in the sample list (${lang})`));
    if (!all.length) continue;
    // In a row or block that names both, the number must be the one of the title. Over the whole page only a title that stands alone counts, so that
    // "the quality checklist was updated" is read as news about a document and not as a request.
    const blocks = page.split(/(?=<(?:li|tr|article|header|section)\b|role="row")/);
    for (const [part, alone] of [[page, true], ...blocks.map((b) => [b, false])] as [string, boolean][]) {
      const numbers = numbersIn(part);
      if (!numbers.length) continue;
      for (const [n, titles] of Object.entries(SAMPLE_REQUESTS)) if (part.includes(alone ? `>${titles[i]}<` : titles[i]) && !numbers.includes(Number(n))) out.push(`${file}: shows "${titles[i]}" without its number ${n}`);
    }
  }
  return [...new Set(out)];
}

// ───────────────────────── project settings
// source/project-settings.json holds every fact of the engine that belongs to one project; a copy changes that file and its glossary, never the engine.
// JSON has no comments, so the meaning of each key stands in the types below. The build reads the file once and stops on anything it does not expect,
// because a misspelled key or an empty list would otherwise switch a check off without a word.
//
// AK-Core is recognised by "project": "AK-Core" in the file, not by the folder name, which a copy or a checkout can change. For AK-Core the lists above are a
// floor: more words are welcome, a missing or changed one fails, and the check cannot be turned off. Any other project chooses its own words and has to write
// why (domainWords.reason or domainWords.off), so renaming the project alone does not unlock anything.
export const AK_CORE = 'AK-Core';
/** One brand, payment or phrasing word that no interface text may show. */
export type BannedWord = { term: string; /** a JavaScript regular expression, as text */ pattern: string; /** "i", "u" or both */ flags?: string };
/** What sample content must not speak of. */
export type DomainWords = {
  /** English words and phrases, whole words, any case */ english: string[];
  /** Arabic nouns; prefixes, the article and suffixes are matched too */ arabicNouns: string[];
  /** Arabic nouns that count only with the article */ arabicNounsWithArticle: string[];
  /** Arabic verb stems, after the future and person prefixes */ arabicVerbs: string[];
  /** names of the patterns of this file that are switched on */ patterns: string[];
  /** why a project other than AK-Core has these words */ reason?: string;
};
export type ProjectSettings = {
  /** whose settings these are; "AK-Core" keeps the full lists */ project: string;
  /** name of the design system in the headers and titles of the generated files */ productName: string;
  /** ISO 4217 code of the money in the samples */ currency: string;
  /** the two locales of the interface, and the rows of the locale reference */ locales: { arabic: string; english: string; table: string[] };
  /** status of a version that waits for approval, as tokens/release.ts has to state it */ pendingReleaseStatus: string;
  /** brand, payment and phrasing words, beside the glossary */ bannedWords: BannedWord[];
  /** the words, or "off" with the reason */ domainWords: DomainWords | { off: string };
};

const AK_BANNED: BannedWord[] = [
  { term: 'Deposit', pattern: String.raw`\bDeposit\b` },
  { term: 'العربون', pattern: 'العربون' },
  { term: 'Are you sure', pattern: 'Are you sure', flags: 'i' },
  { term: 'OK', pattern: '^OK$' },
  { term: 'Visa', pattern: String.raw`\bVisa\b` },
  { term: 'Mastercard', pattern: 'Mastercard' },
  { term: 'WhatsApp', pattern: 'WhatsApp' },
  { term: 'واتساب', pattern: 'واتساب' },
  { term: 'ادفع', pattern: String.raw`ادفع(?!\p{L})`, flags: 'u' },
  { term: 'Create request', pattern: String.raw`Create (?:[\p{L}\p{N}'’-]+ ){0,3}[Rr]equest(?!\p{L})`, flags: 'u' },
  { term: 'Reset filters', pattern: String.raw`Reset (?:[\p{L}\p{N}'’-]+ ){0,3}[Ff]ilters?(?!\p{L})`, flags: 'u' },
];
const AK_WORDS = { english: AK_ENGLISH, arabicNouns: AK_ARABIC_NOUNS, arabicNounsWithArticle: AK_ARABIC_WITH_ARTICLE, arabicVerbs: AK_ARABIC_VERBS, patterns: PATTERN_NAMES };

// JSON.parse keeps the last of two equal keys and says nothing, so a second "domainWords" further down would replace the first
function repeatedKey(json: string): string | undefined {
  const open: Set<string>[] = [];
  for (const m of json.matchAll(/("(?:[^"\\]|\\.)*")(\s*:)?|[{}]/g)) {
    if (m[0] === '{') open.push(new Set()); else if (m[0] === '}') open.pop();
    else if (m[2]) { const key = JSON.parse(m[1]) as string, seen = open.at(-1)!; if (seen.has(key)) return key; seen.add(key); }
  }
  return undefined;
}

/** Reads and checks the settings. Throws one plain sentence that names the file, the key and what is expected. */
export function readSettings(file: string): ProjectSettings {
  const fail = (key: string, expected: string): never => { throw new Error(`source/project-settings.json: ${key ? `${key}: ` : ''}expected ${expected}`); };
  let text = '', raw: unknown;
  try { text = readFileSync(file, 'utf8'); } catch { fail('', 'the file to be there; it could not be read'); }
  try { raw = JSON.parse(text); } catch (e) { fail('', `valid JSON (${(e as Error).message})`); }
  const twice = repeatedKey(text); if (twice !== undefined) fail(twice, 'the key only once');

  const object = (v: unknown, key: string, required: string[], optional: string[] = []): Record<string, unknown> => {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return fail(key, 'an object');
    const at = (k: string) => (key ? `${key}.${k}` : k);
    for (const k of required) if (!Object.hasOwn(v, k)) fail(at(k), 'this key; it is missing');
    for (const k of Object.keys(v)) if (![...required, ...optional].includes(k)) fail(at(k), `no such key; the keys here are ${[...required, ...optional].join(', ')}`);
    return v as Record<string, unknown>;
  };
  const string = (v: unknown, key: string, shape = /^\S(?:.*\S)?$/u, what = 'a text without space at either end'): string => (typeof v === 'string' && shape.test(v) ? v : fail(key, what));
  const list = (v: unknown, key: string, mayBeEmpty = false): unknown[] => (Array.isArray(v) && (mayBeEmpty || v.length) ? v : fail(key, mayBeEmpty ? 'a list' : 'a list that is not empty'));
  const words = (v: unknown, key: string, mayBeEmpty: boolean, shape: RegExp, what: string) => list(v, key, mayBeEmpty).map((x, i) => string(x, `${key}[${i}]`, shape, what));
  const why = (v: unknown, key: string) => string(v, key, /^\S.{13,}\S$/u, 'a written reason of 15 characters or more');

  const top = object(raw, '', ['project', 'productName', 'currency', 'locales', 'pendingReleaseStatus', 'bannedWords', 'domainWords']);
  // the two names are written into CSS and TypeScript comments, HTML and JSON
  const plain = /^[\p{L}\p{N}](?:[\p{L}\p{M}\p{N} .-]{0,58}[\p{L}\p{M}\p{N}.])?$/u, plainWhat = 'a name of letters, digits, spaces, dots and hyphens, 60 at most';
  const project = string(top.project, 'project', plain, plainWhat), own = project === AK_CORE;
  const locale = (v: unknown, key: string, lang: string, example: string) => { const tag = string(v, key, new RegExp(`^${lang}-[A-Z]{2}$`), `a locale such as ${example}`);
    return Intl.DateTimeFormat.supportedLocalesOf([tag]).length ? tag : fail(key, 'a locale that Intl knows'); };
  const loc = object(top.locales, 'locales', ['arabic', 'english', 'table']);

  const bannedWords = list(top.bannedWords, 'bannedWords').map((x, i): BannedWord => {
    const key = `bannedWords[${i}]`, o = object(x, key, ['term', 'pattern'], ['flags']);
    const word: BannedWord = { term: string(o.term, `${key}.term`), pattern: string(o.pattern, `${key}.pattern`, /^.+$/u, 'a regular expression') };
    // "g" and "y" make a test remember where it stopped, so it would skip hits
    if (o.flags !== undefined) word.flags = string(o.flags, `${key}.flags`, /^(i|u|iu|ui)$/, '"i", "u" or "iu"');
    try { new RegExp(word.pattern, word.flags); } catch { fail(`${key}.pattern`, 'a regular expression that compiles'); }
    return word;
  });
  if (own) { const gone = AK_BANNED.filter((w) => !bannedWords.some((x) => x.term === w.term && x.pattern === w.pattern && (x.flags ?? '') === (w.flags ?? '')));
    if (gone.length) fail('bannedWords', `the full list of AK-Core; missing or changed: ${gone.map((w) => w.term).join(', ')}`); }

  let domainWords: ProjectSettings['domainWords'];
  const dw = top.domainWords;
  if (dw && typeof dw === 'object' && Object.hasOwn(dw, 'off')) {
    if (own) fail('domainWords.off', 'the word lists; AK-Core never switches this check off');
    domainWords = { off: why(object(dw, 'domainWords', ['off']).off, 'domainWords.off') };
  } else {
    const o = object(dw, 'domainWords', [...Object.keys(AK_WORDS), ...(own ? [] : ['reason'])]);
    const arabic = /^[\p{Script=Arabic}\p{M}]+(?: [\p{Script=Arabic}\p{M}]+)*$/u, one = 'an Arabic word';
    const lists: DomainWords = {
      english: words(o.english, 'domainWords.english', false, /^(?!.*\p{Script=Arabic})\S(?:.*\S)?$/u, 'an English word or phrase'),
      arabicNouns: words(o.arabicNouns, 'domainWords.arabicNouns', false, arabic, one),
      arabicNounsWithArticle: words(o.arabicNounsWithArticle, 'domainWords.arabicNounsWithArticle', true, arabic, one),
      arabicVerbs: words(o.arabicVerbs, 'domainWords.arabicVerbs', true, arabic, one),
      patterns: words(o.patterns, 'domainWords.patterns', true, new RegExp(`^(${PATTERN_NAMES.join('|')})$`), `one of ${PATTERN_NAMES.join(', ')}`),
      ...(own ? {} : { reason: why(o.reason, 'domainWords.reason') }),
    };
    if (own) for (const [k, floor] of Object.entries(AK_WORDS)) {
      const have = lists[k as keyof typeof AK_WORDS], gone = floor.filter((t) => !have.includes(t));
      if (gone.length) fail(`domainWords.${k}`, `the full list of AK-Core; missing: ${gone.join(', ')}`);
    }
    domainWords = lists;
  }

  return {
    project, productName: string(top.productName, 'productName', plain, plainWhat),
    currency: string(top.currency, 'currency', /^[A-Z]{3}$/, 'an ISO 4217 code of three capital letters'),
    locales: { arabic: locale(loc.arabic, 'locales.arabic', 'ar', 'ar-EG'), english: locale(loc.english, 'locales.english', 'en', 'en-GB'),
      table: list(loc.table, 'locales.table').map((x, i) => locale(x, `locales.table[${i}]`, '[a-z]{2,3}', 'ar-SA')) },
    // a version that waits must never read as approved
    pendingReleaseStatus: string(top.pendingReleaseStatus, 'pendingReleaseStatus', /^(?!.*\bapproved\b)(?!.*\*\/)(?=.*\bpending\b)\S.*\S$/i, 'one line that says "pending" and does not say "approved"'),
    bannedWords, domainWords,
  };
}
