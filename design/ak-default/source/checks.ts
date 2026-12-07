// AK Default — verification: contrast (WCAG 2.x gate + APCA advisory), CVD separation, tier discipline.
import { wcag, apca, deltaE, SIMS } from './color.ts';
import { PRIMS, ALPHA, SEM, COMP, MODES, SHADOW, RADIUS, DURATION, EASING, type Mode } from './model.ts';

export function resolve(name: string, mode: Mode, depth = 0, prims: Record<string, { hex: string }> = PRIMS): string {
  if (depth > 16) throw new Error(`alias chain too deep: ${name}`);
  if (SEM[name]) return resolve(SEM[name][mode], mode, depth + 1, prims);
  if (COMP[name]) return resolve(COMP[name][0], mode, depth + 1, prims);
  if (prims[name]) return prims[name].hex;
  if (ALPHA[name]) return ALPHA[name];
  throw new Error(`unknown token: ${name}`);
}

type Kind = 'text' | 'large' | 'ui' | 'exempt';
const BG = ['color-bg-canvas', 'color-bg-surface', 'color-bg-surface-raised', 'color-bg-surface-sunken', 'color-bg-overlay'];
export const PAIRS: [string, string, Kind][] = [];
for (const t of ['color-text-primary', 'color-text-secondary', 'color-text-muted', 'color-text-link', 'color-text-link-hover']) for (const b of BG) PAIRS.push([t, b, 'text']);
for (const b of ['color-bg-hover', 'color-bg-selected', 'color-accent-subtle', 'color-bg-active']) for (const t of ['color-text-primary', 'color-text-secondary', 'color-text-muted']) PAIRS.push([t, b, 'text']);
PAIRS.push(['color-text-inverse', 'color-bg-inverse', 'text'], ['color-tooltip-text', 'color-tooltip-bg', 'text'], ['color-border-inverse', 'color-bg-inverse', 'ui']);
for (const s of ['', '-hover', '-active']) {
  PAIRS.push(['color-text-on-accent', `color-action-primary-bg${s}`, 'text'], ['color-action-destructive-text', `color-action-destructive-bg${s}`, 'text']);
  PAIRS.push(['color-action-secondary-text', `color-action-secondary-bg${s}`, 'text']);
}
PAIRS.push(['color-action-ghost-text', 'color-action-ghost-bg-hover', 'text'], ['color-action-ghost-text', 'color-action-ghost-bg-active', 'text']);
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
PAIRS.push(['color-text-disabled', 'color-bg-surface', 'exempt'], ['color-action-disabled-text', 'color-action-disabled-bg', 'exempt']);

const isHC = (m: Mode) => m === 'hc' || m === 'hc-dark';
function need(k: Kind, m: Mode) { return k === 'text' ? (isHC(m) ? 7 : 4.5) : k === 'large' ? (isHC(m) ? 4.5 : 3) : k === 'ui' ? 3 : 0; }

export type PairResult = { fg: string; bg: string; kind: Kind; res: Partial<Record<Mode, { ratio: number; lc: number; ok: boolean }>> };
export function runContrast(prims: Record<string, { hex: string }> = PRIMS, tag = '') {
  const rows: PairResult[] = [], fails: string[] = [];
  for (const [fg, bg, kind] of PAIRS) {
    const r: PairResult = { fg, bg, kind, res: {} };
    for (const m of MODES) {
      const f = resolve(fg, m, 0, prims), b = resolve(bg, m, 0, prims);
      if (b.startsWith('rgba') || f.startsWith('rgba')) continue;
      const ratio = wcag(f, b), ok = ratio >= need(kind, m) - 1e-9;
      r.res[m] = { ratio, lc: apca(f, b), ok };
      if (!ok && kind !== 'exempt') fails.push(`${tag}${m}: ${fg} on ${bg} = ${ratio.toFixed(2)} (needs ${need(kind, m)})`);
    }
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

// Raw-value lint for hand-written CSS (previews, base layer). Allowed: var(), 0, %, unitless numbers, keywords.
// A file may opt out, with a reason, via: /* ak-lint: fixed-canvas <reason> */ — this exempts px/em lengths, font-weight and line-height (fixed artboards such as Cover and specimens), never colours
export function lintCss(file: string, css: string) {
  const fails: string[] = [];
  const fixedCanvas = /ak-lint:\s*fixed-canvas/.test(css);
  const body = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@import[^;]+;/g, '').replace(/url\([^)]*\)/g, '');
  body.split('\n').forEach((line, i) => {
    const decl = line.replace(/@media[^{]*\{/, '').replace(/var\([^)]*\)/g, '');
    if (/#[0-9a-fA-F]{3,8}\b/.test(decl)) fails.push(`${file}:${i + 1} raw hex color`);
    if (/\b(rgba?|hsla?|oklch|oklab|lab|lch)\(/.test(decl)) fails.push(`${file}:${i + 1} raw color function`);
    if (/:\s*[^;]*\b(red|blue|green|white|black|gray|grey)\b/.test(decl.replace(/white-space/g, '')) && !/font|data-|content/.test(decl)) fails.push(`${file}:${i + 1} named color`);
    const units = decl.match(/(?<![\w-])-?\d*\.?\d+(px|rem|em|ms|s)\b/g) || [];
    for (const u of units) if (parseFloat(u) !== 0 && !(fixedCanvas && /(px|em)$/.test(u))) fails.push(`${file}:${i + 1} raw length/duration ${u}`);
    if (/@media[^{]*\d+(px|em|rem)\b/.test(line)) fails.push(`${file}:${i + 1} raw breakpoint in @media (use {bp-*} placeholders)`);
    // audit 2, T-07: unitless raw values in properties that have tokens
    const raw = decl.match(/(font-weight|line-height|z-index)\s*:\s*(-?\d*\.?\d+)\s*(?:[;}!]|$)/);
    if (raw && !fixedCanvas && !(raw[1] === 'z-index' && raw[2] === '0')) fails.push(`${file}:${i + 1} raw ${raw[1]} ${raw[2]}`);
    if (!fixedCanvas && /(^|[;{\s])font\s*:[^;]*\d/.test(decl)) fails.push(`${file}:${i + 1} font shorthand with raw numbers`);
    if (!fixedCanvas && (/font-weight\s*:\s*(bold|bolder|lighter|normal)\b/.test(decl) || /(^|[;{\s])font\s*:[^;]*\b(bold|bolder|lighter)\b/.test(decl))) fails.push(`${file}:${i + 1} font-weight keyword`);
  });
  return fails;
}
