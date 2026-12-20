// AK Default — the single source of truth for every token (TypeScript, Node ≥ 22.18 runs it directly).
// Generated from here: tokens.json, tokens.css, components/bundle.css, exports/**, foundations/*.md tables.
import { oklchHex, type LCH } from './color.ts';

export const VERSION: string = '1.0.1';
// The last release the owner approved and published (D-07: only the owner approves; agents never move a version into this constant without that record).
export const LAST_RELEASE = { version: '1.0.0', date: '2026-12-14', decision: 'PD-016' } as const; // its components: APPROVED_COMPONENTS in inventory.ts
// Release status of VERSION. When the owner approves it: update LAST_RELEASE (version, date, decision) and write the same approval here; the build compares them.
export const RELEASE_STATUS: string = 'IMPLEMENTED, release candidate, pending owner approval (D-07)';
export const MODES = ['light', 'dark', 'hc', 'hc-dark'] as const;
export type Mode = (typeof MODES)[number];
export const DENSITIES = ['compact', 'default', 'touch'] as const;
export type Density = (typeof DENSITIES)[number];

// ───────────────────────────────────────────── BRAND LAYER (the only values a product replaces)
export const BRAND = {
  accentHue: 208, accentChroma: 0.085,        // brand.accent — deep ink-teal
  signatureHue: 82, signatureChroma: 0.085,   // brand.signature — champagne / brass (≤ 3% of a screen)
  neutralHue: 70, neutralChroma: 0.010,       // brand.neutral.temperature — warm graphite
};

// ───────────────────────────────────────────── PRIMITIVE RAMPS (12 steps, L monotonic; see notes)
// Step roles: 1 app bg · 2 subtle bg · 3 element bg · 4 hover · 5 active · 6 subtle border · 7 border
// 8 strong border · 9 solid · 10 solid hover · 11 low-contrast text · 12 high-contrast text.
// Exception (documented): warning 9–10 are light ambers that carry dark text, so warning L rises at step 9.
const NEUTRAL_L = [0.993, 0.976, 0.955, 0.935, 0.912, 0.885, 0.835, 0.7, 0.555, 0.505, 0.455, 0.235];
const NEUTRAL_C = [0.2, 0.4, 0.6, 0.7, 0.8, 0.9, 1, 1, 1, 1, 1, 0.8];
const NEUTRAL_DL = [0.172, 0.2, 0.228, 0.255, 0.283, 0.318, 0.372, 0.47, 0.6, 0.66, 0.79, 0.935];
const NEUTRAL_DC = [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1, 1, 1, 0.8, 0.6];
const LIGHT_SHAPE = [0.1, 0.2, 0.35, 0.5, 0.65, 0.78, 0.9, 1, 1, 0.95, 0.95, 0.6];
const DARK_SHAPE = [0.15, 0.22, 0.35, 0.45, 0.55, 0.65, 0.78, 0.88, 1, 0.95, 0.85, 0.4];
const ACCENT_L = [0.988, 0.97, 0.94, 0.91, 0.875, 0.825, 0.755, 0.65, 0.46, 0.42, 0.4, 0.3];
const ACCENT_DL = [0.195, 0.222, 0.262, 0.292, 0.325, 0.365, 0.425, 0.505, 0.74, 0.79, 0.815, 0.935];
const STATUS_L = [0.988, 0.968, 0.94, 0.91, 0.875, 0.825, 0.755, 0.65, 0.545, 0.495, 0.47, 0.3];
const STATUS_DL = [0.195, 0.222, 0.262, 0.292, 0.325, 0.365, 0.425, 0.505, 0.7, 0.75, 0.81, 0.935];
const SIG_L = [0.988, 0.972, 0.948, 0.925, 0.9, 0.87, 0.835, 0.81, 0.78, 0.74, 0.5, 0.34];
const SIG_DL = [0.2, 0.226, 0.262, 0.292, 0.325, 0.365, 0.425, 0.505, 0.8, 0.84, 0.86, 0.94];

type Fam = { hue: number; cl: number; cd: number; L: number[]; DL: number[] };
export type Brand = typeof BRAND;
export type Prim = { hex: string; lch: LCH; note: string };
const WARNING_SOLID: Record<number, [number, number]> = { 9: [0.79, 0.15], 10: [0.745, 0.15] };

// Builds every brand-dependent ramp from the brand slots. A re-skin calls this with another Brand.
export function buildRamps(brand: Brand): Record<string, Prim> {
  const out: Record<string, Prim> = {};
  const fams: Record<string, Fam> = {
    accent: { hue: brand.accentHue, cl: brand.accentChroma, cd: brand.accentChroma * 0.85, L: ACCENT_L, DL: ACCENT_DL },
    signature: { hue: brand.signatureHue, cl: brand.signatureChroma, cd: brand.signatureChroma * 0.85, L: SIG_L, DL: SIG_DL },
    success: { hue: 158, cl: 0.13, cd: 0.12, L: STATUS_L, DL: STATUS_DL },
    warning: { hue: 68, cl: 0.14, cd: 0.13, L: STATUS_L, DL: STATUS_DL },
    danger: { hue: 27, cl: 0.17, cd: 0.13, L: STATUS_L, DL: STATUS_DL },
    info: { hue: 250, cl: 0.14, cd: 0.12, L: STATUS_L, DL: STATUS_DL },
  };
  const add = (fam: string, Ls: number[], Cs: number[], H: number, dark: boolean) => Ls.forEach((L, i) => {
    const { hex, lch } = oklchHex(L, Cs[i], H);
    out[`palette-${fam}-${dark ? 'dark-' : ''}${i + 1}`] = { hex, lch, note: `${fam} ${dark ? 'dark-tuned' : 'light'} ramp, step ${i + 1}` };
  });
  add('neutral', NEUTRAL_L, NEUTRAL_C.map((x) => x * brand.neutralChroma), brand.neutralHue, false);
  add('neutral', NEUTRAL_DL, NEUTRAL_DC.map((x) => x * brand.neutralChroma), brand.neutralHue, true);
  for (const [fam, f] of Object.entries(fams)) {
    const L = f.L.slice(), C = LIGHT_SHAPE.map((x) => x * f.cl);
    if (fam === 'warning') for (const [k, [l, c]] of Object.entries(WARNING_SOLID)) { L[+k - 1] = l; C[+k - 1] = c; }
    add(fam, L, C, f.hue, false);
    add(fam, f.DL, DARK_SHAPE.map((x) => x * f.cd), f.hue, true);
  }
  return out;
}
export const PRIMS: Record<string, Prim> = buildRamps(BRAND);
export const ALPHA: Record<string, string> = {};

// Re-skin demo brand (Batch 1 proof that components never change): deep aubergine accent, dusty-rose signature,
// cool neutral, "soft" radius personality. Brand-layer values only.
export const DEMO_BRAND: Brand = { accentHue: 335, accentChroma: 0.1, signatureHue: 38, signatureChroma: 0.075, neutralHue: 285, neutralChroma: 0.009 };
export const DEMO_RADIUS = { 'radius-control': '8px', 'radius-card': '12px', 'radius-dialog': '20px' };

// Data-viz categorical: solved by source/viz-solve.ts (min ΔE all pairs, normal + 3 CVD sims: light 8.0, dark 9.4).
// Each series keeps its hue family across modes (dark hue within ±15° of light).
export const VIZ: { light: LCH; dark: LCH; name: string }[] = [
  { light: [0.5, 0.085, 208], dark: [0.72, 0.09, 208], name: 'ink-teal (accent)' },
  { light: [0.65, 0.1351, 100], dark: [0.82, 0.12, 90], name: 'olive yellow' },
  { light: [0.6, 0.16, 250], dark: [0.82, 0.1, 240], name: 'azure' },
  { light: [0.4, 0.0938, 60], dark: [0.62, 0.14, 50], name: 'umber / copper' },
  { light: [0.4, 0.16, 290], dark: [0.62, 0.14, 280], name: 'indigo' },
  { light: [0.55, 0.16, 30], dark: [0.72, 0.12, 20], name: 'vermilion / coral' },
  { light: [0.6, 0.02, 130], dark: [0.82, 0.04, 140], name: 'sage grey' },
  { light: [0.6, 0.16, 330], dark: [0.62, 0.08, 330], name: 'orchid / mauve' },
];
VIZ.forEach((v, i) => {
  PRIMS[`palette-viz-${i + 1}`] = { ...oklchHex(...v.light), note: `categorical ${i + 1}: ${v.name}` };
  PRIMS[`palette-viz-dark-${i + 1}`] = { ...oklchHex(...v.dark), note: `categorical ${i + 1} (dark-tuned): ${v.name}` };
});
// Diverging (CVD-safe): blue ↔ neutral ↔ orange. Red/green are reserved for status (always with icon + text).
const DIV_L: LCH[] = [[0.45, 0.13, 250], [0.62, 0.1, 248], [0.82, 0.045, 245], [0.93, 0.004, 70], [0.84, 0.05, 62], [0.7, 0.11, 55], [0.55, 0.13, 45]];
const DIV_D: LCH[] = [[0.8, 0.1, 245], [0.64, 0.1, 248], [0.42, 0.07, 250], [0.3, 0.006, 70], [0.44, 0.07, 55], [0.66, 0.12, 55], [0.82, 0.11, 62]];
DIV_L.forEach((v, i) => { PRIMS[`palette-div-${i + 1}`] = { ...oklchHex(...v), note: `diverging ${i + 1} (blue → neutral → orange)` }; });
DIV_D.forEach((v, i) => { PRIMS[`palette-div-dark-${i + 1}`] = { ...oklchHex(...v), note: `diverging ${i + 1}, dark-tuned` }; });

const hexToRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// Shadow tint and the light scrim follow brand.neutral.temperature: they are computed from the active brand's palette-neutral-12,
// so a brand layer that swaps the primitives also re-tints them (round 1, D-10, Codex P1-03; see buildShadows below).
export const inkOf = (prims: Record<string, { hex: string }>) => hexToRgb(prims['palette-neutral-12'].hex).join(', ');
const ink = inkOf(PRIMS);
export const SHADOW_INK_LIGHT = ink;
export const scrimLight = (prims: Record<string, { hex: string }>) => `rgba(${inkOf(prims)}, 0.48)`;
ALPHA['palette-scrim-light'] = scrimLight(PRIMS);
ALPHA['palette-scrim-dark'] = 'rgba(6, 5, 4, 0.64)';
ALPHA['palette-scrim-hc'] = 'rgba(0, 0, 0, 0.8)';
ALPHA['palette-transparent'] = 'rgba(0, 0, 0, 0)';

// ───────────────────────────────────────────── SEMANTIC COLOR (one value per mode; refs are token names)
export type Sem = { light: string; dark: string; hc: string; 'hc-dark': string; usage: string };
export const SEM: Record<string, Sem> = {};
const S = (name: string, light: string, dark: string, hc: string, hcd: string, usage: string) => { SEM[name] = { light, dark, hc, 'hc-dark': hcd, usage }; };
const P = (fam: string, s: number, dark = false) => `palette-${fam}-${dark ? 'dark-' : ''}${s}`;
const n = (s: number) => P('neutral', s), nd = (s: number) => P('neutral', s, true);
const a = (s: number) => P('accent', s), ad = (s: number) => P('accent', s, true);
const g = (s: number) => P('signature', s), gd = (s: number) => P('signature', s, true);

// background
S('color-bg-canvas', n(2), nd(1), n(1), nd(1), 'Page background behind everything.');
S('color-bg-surface', n(1), nd(2), n(1), nd(1), 'Default container: cards, panels, table body, sheets. Text on it: color-text-primary, -secondary, -muted and -link; never color-text-inverse or -on-accent.');
S('color-bg-surface-raised', n(1), nd(3), n(1), nd(1), 'Raised layers. Light: surface tone + elevation-raised; dark: one step lighter (elevation by lightness); HC: border instead.');
S('color-bg-surface-sunken', n(3), nd(1), n(1), nd(1), 'Recessed wells: code, table header band, Admin sidebar. Not for long reading.');
S('color-bg-overlay', n(1), nd(4), n(1), nd(1), 'Floating layers: menus, popovers, dialogs, sheets, toasts. Always with color-border-overlay and/or elevation-overlay.');
S('color-bg-inverse', n(12), nd(12), n(12), nd(12), 'Inverted islands: tooltips, snackbar. Text on it = color-text-inverse.');
S('color-bg-hover', n(4), nd(4), n(1), nd(1), 'Hover fill for rows, list items, ghost buttons. HC modes: no tint — use color-border-selected outline.');
S('color-bg-active', n(5), nd(5), n(1), nd(1), 'Pressed fill for rows, list items, ghost buttons. HC modes: no tint — pressed state shows as border-width-strong.');
S('color-bg-selected', a(3), ad(3), n(1), nd(1), 'Selected rows, active nav item, chosen option. Always add a non-color cue (check, bar, weight); HC relies on it.');
S('color-accent-subtle', a(3), ad(3), a(1), ad(3), 'Quiet accent tint: selected chips, cover relief. Never as a large page background.');
S('color-accent-subtle-border', a(6), ad(7), a(12), ad(12), 'Border paired with color-accent-subtle.');
S('color-signature-fill', g(9), gd(9), g(9), gd(9), 'brand.signature fill: premium badge, key numeral underline, cover block. ≤ 3% of a screen.');
S('color-signature-text', g(11), gd(11), g(12), gd(12), 'brand.signature as text at display sizes only (≥ 24px or ≥ 19px bold).');
S('color-signature-on-fill', n(12), nd(1), n(12), nd(1), 'Text on color-signature-fill.');
S('color-skeleton', n(4), nd(4), n(5), nd(5), 'Skeleton placeholder blocks (shimmer peak uses opacity-skeleton).');
// text
S('color-text-primary', n(12), nd(12), n(12), nd(12), 'Body copy and headings on canvas, surface, overlay, hover, active and selected backgrounds. Never on color-bg-inverse (use color-text-inverse).');
S('color-text-secondary', n(11), nd(11), n(12), nd(12), 'Supporting copy on the same backgrounds as color-text-primary. HC modes: same as primary.');
S('color-text-muted', n(10), nd(10), n(11), nd(11), 'Hints, metadata, timestamps, placeholders. Lightest informative text.');
S('color-text-disabled', n(8), nd(8), n(9), nd(9), 'Disabled labels only (exempt from WCAG 1.4.3). Never information.');
S('color-text-inverse', n(1), nd(1), n(1), nd(1), 'Text on color-bg-inverse.');
S('color-text-on-accent', n(1), nd(1), n(1), nd(1), 'Text and icons on color-action-primary-bg (all states).');
S('color-text-link', a(11), ad(11), a(12), ad(12), 'Inline links; always underlined (offset 0.18em).');
S('color-text-link-hover', a(12), ad(12), n(12), nd(12), 'Link hover/active; underline thickens to 2px.');
S('color-tooltip-bg', 'color-bg-inverse', 'color-bg-inverse', 'color-bg-inverse', 'color-bg-inverse', 'Tooltip fill (alias of color-bg-inverse).');
S('color-tooltip-text', 'color-text-inverse', 'color-text-inverse', 'color-text-inverse', 'color-text-inverse', 'Tooltip text (alias of color-text-inverse).');
// border
S('color-border-subtle', n(5), nd(5), n(12), nd(12), 'Hairline dividers inside surfaces. Decorative.');
S('color-border-default', n(6), nd(6), n(12), nd(12), 'Card and panel outlines; section hairline rules (motif).');
S('color-border-strong', n(9), nd(9), n(12), nd(12), 'Any border that alone identifies a control (≥ 3:1).');
S('color-border-control-hover', n(11), nd(10), n(12), nd(12), 'Control boundary on hover.');
S('color-border-selected', a(9), ad(9), n(12), nd(12), 'Outline or bar marking the selected item (the non-color cue).');
S('color-border-overlay', n(6), nd(6), n(12), nd(12), 'Outline of floating layers (menus, dialogs, popovers).');
S('color-border-focus', a(9), ad(10), n(12), nd(12), 'Focus ring color.');
S('color-border-inverse', n(1), nd(1), n(1), nd(1), 'Borders on color-bg-inverse.');
// action
S('color-action-primary-bg', a(9), ad(9), a(12), ad(12), 'The ONE primary action per view. Text = color-text-on-accent.');
S('color-action-primary-bg-hover', a(10), ad(10), n(12), nd(11), 'Primary hover.');
S('color-action-primary-bg-active', a(12), ad(11), n(12), nd(11), 'Primary pressed.');
S('color-action-primary-text', 'color-text-on-accent', 'color-text-on-accent', 'color-text-on-accent', 'color-text-on-accent', 'Label/icon on primary fills.');
S('color-action-secondary-bg', n(1), nd(3), n(1), nd(1), 'Secondary button fill (with its border).');
S('color-action-secondary-bg-hover', n(4), nd(4), n(3), nd(3), 'Secondary hover.');
S('color-action-secondary-bg-active', n(5), nd(5), n(4), nd(4), 'Secondary pressed.');
S('color-action-secondary-text', n(12), nd(12), n(12), nd(12), 'Secondary label.');
S('color-action-secondary-border', n(9), nd(9), n(12), nd(12), 'Secondary outline (≥ 3:1).');
S('color-action-ghost-bg', 'palette-transparent', 'palette-transparent', 'palette-transparent', 'palette-transparent', 'Ghost resting fill (transparent).');
S('color-action-ghost-bg-hover', n(4), nd(4), n(3), nd(3), 'Ghost hover.');
S('color-action-ghost-bg-active', n(5), nd(5), n(4), nd(4), 'Ghost pressed.');
S('color-action-ghost-text', n(12), nd(12), n(12), nd(12), 'Ghost label.');
S('color-action-destructive-bg', P('danger', 9), P('danger', 9, true), P('danger', 12), P('danger', 12, true), 'Irreversible actions inside a confirm step.');
S('color-action-destructive-bg-hover', P('danger', 10), P('danger', 10, true), n(12), nd(11), 'Destructive hover.');
S('color-action-destructive-bg-active', P('danger', 12), P('danger', 11, true), n(12), nd(11), 'Destructive pressed.');
S('color-action-destructive-text', n(1), nd(1), n(1), nd(1), 'Label on destructive fills.');
S('color-action-disabled-bg', n(3), nd(3), n(1), nd(1), 'Disabled control fill.');
S('color-action-disabled-text', n(8), nd(8), n(9), nd(9), 'Disabled label (exempt).');
S('color-action-disabled-border', n(6), nd(6), n(9), nd(9), 'Disabled control border.');
// feedback
for (const fam of ['success', 'warning', 'danger', 'info']) {
  const f = (s: number, d = false) => P(fam, s, d);
  const T = fam[0].toUpperCase() + fam.slice(1);
  S(`color-feedback-${fam}-bg`, f(2), f(3, true), n(1), nd(1), `${T} banner / inline message / toast background.`);
  S(`color-feedback-${fam}-border`, f(7), f(7, true), f(12), f(11, true), `${T} container border.`);
  S(`color-feedback-${fam}-text`, fam === 'warning' ? f(12) : f(11), f(11, true), f(12), f(12, true), `${T} message text on its bg and on surfaces. Always icon + word.`);
  S(`color-feedback-${fam}-icon`, fam === 'warning' ? f(11) : f(9), f(9, true), f(12), f(11, true), `${T} status icon (≥ 3:1).`);
}
// focus / selection
S('color-focus-ring', 'color-border-focus', 'color-border-focus', 'color-border-focus', 'color-border-focus', 'Outer focus ring (2px).');
S('color-focus-ring-inner', 'color-bg-surface', 'color-bg-surface', 'color-bg-surface', 'color-bg-surface', 'Inner gap of the two-tone focus ring (keeps the ring visible on any fill).');
S('color-selection', a(5), ad(6), a(4), ad(4), 'Text selection background.');
S('color-highlight', g(4), gd(5), g(5), gd(5), 'Search hits and <mark>. Text stays color-text-primary.');
S('color-scrim', 'palette-scrim-light', 'palette-scrim-dark', 'palette-scrim-hc', 'palette-scrim-hc', 'Backdrop behind modal dialogs, drawers, sheets.');
// data viz
VIZ.forEach((v, i) => S(`color-dataviz-cat-${i + 1}`, `palette-viz-${i + 1}`, `palette-viz-dark-${i + 1}`, `palette-viz-${i + 1}`, `palette-viz-dark-${i + 1}`, `Categorical series ${i + 1} (${v.name}). Assign in order; ≤ 8 series; always direct labels or patterns.`));
[[2, 3], [4, 5], [6, 7], [7, 8], [8, 9], [9, 11], [12, 12]].forEach(([l, d], i) => S(`color-dataviz-seq-${i + 1}`, a(l), ad(d), a(l), ad(d), `Sequential step ${i + 1} (low → high), accent family.`));
for (let i = 1; i <= 7; i++) S(`color-dataviz-div-${i}`, `palette-div-${i}`, `palette-div-dark-${i}`, `palette-div-${i}`, `palette-div-dark-${i}`, `Diverging step ${i} (blue = below, orange = above the midpoint). Label both ends and the midpoint.`);
S('color-dataviz-grid', n(5), nd(5), n(8), nd(8), 'Chart gridlines (hairline).');
S('color-dataviz-axis', n(9), nd(9), n(12), nd(12), 'Axis lines and ticks.');
S('color-dataviz-label', n(10), nd(10), n(11), nd(11), 'Axis and data labels (≥ 4.5:1).');

// ───────────────────────────────────────────── COMPONENT (seed; components reference semantic only)
export const COMP: Record<string, [string, string]> = {
  'button-primary-bg': ['color-action-primary-bg', 'Button primary fill.'],
  'button-primary-bg-hover': ['color-action-primary-bg-hover', 'Button primary hover fill.'],
  'button-primary-bg-active': ['color-action-primary-bg-active', 'Button primary pressed fill.'],
  'button-primary-text': ['color-action-primary-text', 'Button primary label.'],
  'button-secondary-bg': ['color-action-secondary-bg', 'Button secondary fill.'],
  'button-secondary-bg-hover': ['color-action-secondary-bg-hover', 'Button secondary hover.'],
  'button-secondary-border': ['color-action-secondary-border', 'Button secondary outline.'],
  'button-secondary-text': ['color-action-secondary-text', 'Button secondary label.'],
  'button-ghost-bg-hover': ['color-action-ghost-bg-hover', 'Button ghost hover.'],
  'button-ghost-text': ['color-action-ghost-text', 'Button ghost label.'],
  'button-destructive-bg': ['color-action-destructive-bg', 'Button destructive fill.'],
  'button-destructive-bg-hover': ['color-action-destructive-bg-hover', 'Button destructive hover.'],
  'button-destructive-text': ['color-action-destructive-text', 'Button destructive label.'],
  'input-bg': ['color-bg-surface', 'Text field / select fill.'],
  'input-border': ['color-border-strong', 'Field boundary (≥ 3:1).'],
  'input-border-hover': ['color-border-control-hover', 'Field boundary on hover.'],
  'input-border-focus': ['color-border-focus', 'Field boundary while focused (plus the focus ring).'],
  'input-border-invalid': ['color-feedback-danger-icon', 'Field boundary when invalid (plus icon + message).'],
  'input-text': ['color-text-primary', 'Field value.'],
  'input-placeholder': ['color-text-muted', 'Placeholder (never the only label).'],
  'card-bg': ['color-bg-surface-raised', 'Card fill.'],
  'card-border': ['color-border-default', 'Card outline.'],
  'signature-numeral-text': ['color-signature-text', 'Key numeral in signature color — display sizes only (enforces F-25).'],
};

// ───────────────────────────────────────────── NON-COLOR
export const SPACE_SCALE = [0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128, 160];
export const SPACE_SEM: Record<string, [number, string]> = {
  'space-inset-xs': [4, 'Padding inside chips, badges, tight tags.'],
  'space-inset-sm': [8, 'Padding in compact (Admin) cells, menu items.'],
  'space-inset-md': [16, 'Default card/panel padding (Web, APP).'],
  'space-inset-lg': [24, 'Dialogs, feature cards, Admin page sections.'],
  'space-inset-xl': [32, 'Editorial cards, hero panels.'],
  'space-stack-xs': [4, 'Label → hint, icon → caption.'],
  'space-stack-sm': [8, 'Label → field; related lines.'],
  'space-stack-md': [16, 'Between form fields; paragraphs.'],
  'space-stack-lg': [24, 'Between groups inside a section.'],
  'space-stack-xl': [32, 'Between sub-sections; heading → content block.'],
  'space-stack-2xl': [48, 'Between major blocks (Admin, APP).'],
  'space-stack-3xl': [64, 'Between page sections in Admin/APP. Web uses space-section-*.'],
  'space-inline-xs': [4, 'Icon ↔ label in compact controls.'],
  'space-inline-sm': [8, 'Icon ↔ label in buttons; chip gaps.'],
  'space-inline-md': [12, 'Between buttons in a group.'],
  'space-inline-lg': [16, 'Between toolbar clusters.'],
  'space-inline-xl': [24, 'Between nav items (Web top nav).'],
};
// [name, value, usage, aliasOf?]
export type Row = [string, string, string, string?];
export const RADIUS: Row[] = [
  ['radius-none', '0px', 'Tables, full-bleed media, hairline rules.'],
  ['radius-xs', '2px', 'Kbd, checkbox (refined), tiny targets.'],
  ['radius-sm', '4px', 'Primitive: controls (refined personality).'],
  ['radius-md', '8px', 'Primitive: cards, popovers.'],
  ['radius-lg', '12px', 'Primitive: dialogs, sheets.'],
  ['radius-xl', '20px', 'Bottom-sheet top corners (APP), hero media.'],
  ['radius-full', '9999px', 'Pills, avatars, switches only.'],
  ['radius-control', '4px', 'Semantic: all form controls and buttons.', 'radius-sm'],
  ['radius-card', '8px', 'Semantic: cards, panels, popovers, menus, toasts.', 'radius-md'],
  ['radius-dialog', '12px', 'Semantic: dialogs, drawers, sheets.', 'radius-lg'],
  ['radius-pill', '9999px', 'Semantic: status pills, avatar, switch track.', 'radius-full'],
];
export type ShadowRow = { light: string; dark: string; hc: string; 'hc-dark': string; usage: string; aliasOf?: string };
// Elevation for a set of primitives: light shadows are tinted from that set's palette-neutral-12 (brand.neutral.temperature).
export function buildShadows(prims: Record<string, { hex: string }>): Record<string, ShadowRow> {
  const k0 = inkOf(prims);
  const sh = (al: number[]) => `0 ${al[0]}px ${al[1]}px rgba(${k0}, ${al[2]}), 0 ${al[3]}px ${al[4]}px rgba(${k0}, ${al[5]})`;
  const shd = (top: number, y: number, b: number, o: number) => `0 1px 0 rgba(255, 255, 255, ${top}) inset, 0 ${y}px ${b}px rgba(0, 0, 0, ${o})`;
  const SH: [string, string, string, string][] = [
    ['elevation-0', 'none', 'none', 'Flat. Default for cards (border instead).'],
    ['elevation-1', sh([1, 2, 0.06, 1, 1, 0.04]), shd(0.03, 1, 2, 0.3), 'Resting controls above content (segmented thumb, switch knob).'],
    ['elevation-2', sh([2, 4, 0.05, 4, 12, 0.06]), shd(0.04, 4, 12, 0.32), 'Raised cards on hover, sticky headers.'],
    ['elevation-3', sh([4, 8, 0.05, 12, 24, 0.08]), shd(0.05, 8, 24, 0.4), 'Menus, popovers, dropdowns, toasts.'],
    ['elevation-4', sh([8, 16, 0.06, 24, 48, 0.1]), shd(0.05, 16, 40, 0.48), 'Dialogs, drawers, bottom sheets.'],
    ['elevation-5', sh([12, 24, 0.08, 40, 80, 0.14]), shd(0.06, 24, 64, 0.56), 'Command palette, full-screen takeovers.'],
  ];
  const out: Record<string, ShadowRow> = {};
  for (const [k, l, d, u] of SH) out[k] = { light: l, dark: d, hc: 'none', 'hc-dark': 'none', usage: u };
  for (const [k, of, u] of [['elevation-raised', 'elevation-2', 'Semantic: raised cards, sticky headers.'], ['elevation-overlay', 'elevation-3', 'Semantic: menus, popovers, toasts.'], ['elevation-dialog', 'elevation-4', 'Semantic: dialogs, drawers, sheets.'], ['elevation-palette', 'elevation-5', 'Semantic: command palette.']])
    out[k] = { ...out[of], usage: u, aliasOf: of };
  return out;
}
export const SHADOW: Record<string, ShadowRow> = buildShadows(PRIMS);

export const SIZE: Row[] = [
  ['size-control-compact', '32px', 'Primitive: Admin control height (pointer contexts).'],
  ['size-control-default', '40px', 'Primitive: Web control height.'],
  ['size-control-touch', '48px', 'Primitive: APP and mobile-web control height.'],
  ['size-icon-sm', '16px', 'Icons in compact controls, inline with caption/body-sm.'],
  ['size-icon-md', '20px', 'Default icon in buttons, fields, nav (Web, Admin).'],
  ['size-icon-lg', '24px', 'APP icons, tab bar.'],
  ['size-icon-xl', '32px', 'Feature icons, permission priming, empty states.'],
  ['size-target-touch', '44px', 'Minimum touch target (mobile Web, touch density, coarse pointer; APP controls use size-control-touch). Grow hit area with padding.'],
  ['size-target-pointer', '24px', 'Minimum pointer target on every platform (WCAG 2.5.8), for small controls with a fine pointer: checkboxes, switches, ratings, tabs, segmented options, slider tracks and thumbs, chip remove buttons, table sort and group buttons, links in tables, link buttons, TopNav links, and standalone, breadcrumb, footer, error-summary and source links.'],
  ['size-stroke-icon', '1.5px', 'Icon stroke on the 24px grid.'],
  ['size-underline-offset', '0.18em', 'Link underline offset (relative to the text size).'],
  ['size-visually-hidden', '1px', 'Box of the screen-reader-only utility (.ak-sr-only). Never visible UI.'],
  ['size-mark', '18px', 'Checkbox and radio box.'],
  ['size-tooltip', '280px', 'Tooltip max inline size.'],
  ['size-popover', '320px', 'Popover, menu and combobox listbox min/max inline size.'],
  ['size-toast', '400px', 'Toast max inline size (full width below 768px).'],
  ['size-field', '480px', 'Max inline size of single text fields in forms.'],
  ['size-dialog-sm', '400px', 'Confirmation dialogs.'],
  ['size-dialog-md', '560px', 'Form dialogs (up to about six fields).'],
  ['size-dialog-lg', '720px', 'Rich dialogs; anything larger becomes a page.'],
  ['size-otp-tracking', '0.6em', 'Letter spacing that turns a single one-time-code input into evenly spaced digits.'],
  ['size-otp-digits', '6ch', 'Inline size of the six digits of a one-time code in the mono face (relative to the font; plus six × size-otp-tracking).'],
  ['size-avatar-xs', '24px', 'Avatar in dense rows and avatar groups.'],
  ['size-avatar-sm', '32px', 'Avatar in lists and tables.'],
  ['size-avatar-md', '40px', 'Avatar in cards and headers.'],
  ['size-avatar-lg', '64px', 'Avatar on profile pages.'],
  ['size-slider-track', '4px', 'Slider track thickness.'],
  ['size-slider-thumb', '20px', 'Slider thumb (hit area grows to the touch target on touch density).'],
  ['size-chart', '240px', 'Default plot height of reference charts.'],
  ['size-dash-length', '4px', 'Dash length of a dashed chart series (target, forecast).'], ['size-dash-gap', '3px', 'Gap between dashes of a dashed chart series.'],
  ['size-side-panel', '480px', 'Side drawer (Admin detail panel); full width below 768px.'],
  ['size-progress', '8px', 'Linear progress bar thickness.'],
  ['size-chat', '720px', 'Max inline size of the assistant chat column.'],
  ['size-logo', '32px', 'Logo strip item height.'],
  ['size-fab', '56px', 'Floating action button (APP).'],
  ['size-tabbar', '64px', 'Bottom tab bar height before the safe-area inset.'],
  ['size-grabber', '36px', 'Bottom sheet grabber width.'],
  ['size-phone', '390px', 'Reference phone width for APP previews and QA (not a layout limit).'],
  ['size-sidebar-expanded', '272px', 'Admin sidebar, expanded (was size-sidebar before 1.0.0).'],
  ['size-sidebar-rail', '64px', 'Admin sidebar, collapsed to an icon rail (labels move to tooltips).'],
  ['size-drawer', '320px', 'Mobile navigation drawer (max; never wider than 100% minus a 48px tap-out edge).'],
  ['size-palette', '640px', 'Command palette inline size.'],
  ['size-nav-panel', '560px', 'Top-nav disclosure panel max inline size.'],
];
export const BORDER: Row[] = [
  ['border-width-hairline', '1px', 'Hairline rules and dividers (1px everywhere; lightness, not sub-pixels, makes it fine).'],
  ['border-width-default', '1px', 'Card, field, button outlines.'],
  ['border-width-control', '1px', 'Form controls and buttons; HC modes override to 2px.'],
  ['border-width-strong', '2px', 'HC control borders; selected-state outlines.'],
  ['border-width-focus', '2px', 'Focus ring width (outer).'],
  ['focus-ring-offset', '2px', 'Gap between control and focus ring, filled by color-focus-ring-inner.'],
];
export const OPACITY: Row[] = [
  ['opacity-disabled-media', '0.48', 'Disabled images/media only. Text and controls use color-*-disabled.'],
  ['opacity-skeleton', '0.64', 'Skeleton shimmer peak.'],
  ['opacity-0', '0', 'Hidden (pre-enter state).'],
  ['opacity-100', '1', 'Visible.'],
];
export const BLUR: Row[] = [
  ['blur-sm', '8px', 'Sticky top bar backdrop (Web only) over a ≥ 92% opaque fill; off under prefers-reduced-transparency and in HC.'],
  ['blur-md', '16px', 'Scrim blur behind APP bottom sheets (optional); same fallbacks.'],
];
export const ZINDEX: Row[] = [
  ['z-base', '0', 'Normal flow.'], ['z-raised', '1', 'Overlapping card, sticky table column.'],
  ['z-sticky', '100', 'Sticky headers, top bar, Admin sidebar.'], ['z-dropdown', '1000', 'Menus, selects, comboboxes.'],
  ['z-overlay', '1100', 'Scrim.'], ['z-modal', '1200', 'Dialogs, drawers, sheets.'],
  ['z-popover', '1300', 'Popovers opened inside modals.'], ['z-toast', '1400', 'Toasts.'], ['z-tooltip', '1500', 'Tooltips (always top).'],
];
export const TEXT: Row[] = [
  ['font-weight-display', '380', 'Display face (Fraunces) at large sizes: optical weight between light and regular.'], ['font-weight-regular', '400', 'Body text, muted meta.'], ['font-weight-medium', '500', 'Labels, table headers, nav items.'],
  ['font-weight-semibold', '600', 'Selected, current and emphasised UI text; headings in components.'], ['font-weight-bold', '700', 'Search-match highlight and rare strong emphasis.'],
  ['line-height-none', '1', 'Icons, single-line numerals, badges.'], ['line-height-tight', '1.2', 'Compact headings inside components.'],
  ['line-height-normal', '1.5', 'Body text in components.'], ['line-height-relaxed', '1.6', 'Code and long help text.'], ['line-height-arabic', '1.75', 'Default for Arabic running text (taller ascenders and dots).'], ['line-height-snug', '1.4', 'Specimen meta and dense captions.'],
];
export const LAYOUT: Row[] = [
  ['bp-xs', '400px', 'Small phones: Web header moves its secondary action into the menu.'], ['bp-sm', '480px', 'Large phones.'],
  ['bp-md', '768px', 'Tablet: 8-column grid starts.'], ['bp-lg', '1024px', 'Desktop: 12 columns; Admin sidebar docks.'],
  ['bp-xl', '1280px', 'Admin primary width.'], ['bp-2xl', '1440px', 'Wide desktop; fluid type reaches max.'],
  ['bp-3xl', '1920px', 'Large screens: content stays capped.'],
  ['container-prose', '68ch', 'Article body (Latin).'],
  ['container-prose-ar', '36rem', 'Article body in Arabic (≈ 50–65 characters; rem because ch measures the Latin zero).'],
  ['container-content', '1200px', 'Default Web content width.'], ['container-wide', '1440px', 'Wide Web sections, Admin max content.'],
  ['container-full', '100%', 'Full-bleed media and bands.'],
  ['grid-columns-mobile', '4', '< 768px.'], ['grid-columns-tablet', '8', '768–1023px.'], ['grid-columns-desktop', '12', '≥ 1024px.'],
  ['grid-gutter-mobile', '16px', 'Column gap < 768px.'], ['grid-gutter-tablet', '24px', 'Column gap 768–1439px.'], ['grid-gutter-desktop', '32px', 'Column gap ≥ 1440px.'],
  ['grid-margin-mobile', '20px', 'Page side margin < 768px (logical inline).'], ['grid-margin-tablet', '32px', '768–1023px.'],
  ['grid-margin-desktop', '48px', '1024–1439px.'], ['grid-margin-wide', '80px', '≥ 1440px (Web editorial).'],
];
export const SECTION_SPACE: [string, number, number, string][] = [
  ['space-section-sm', 40, 64, 'Between related Web sections.'],
  ['space-section-md', 56, 96, 'Default vertical rhythm between Web page sections.'],
  ['space-section-lg', 72, 160, 'Hero → first section; before the footer CTA band.'],
];

// Motion. Springs are critically damped (ζ = 1.0 → zero overshoot), per DS-20; linear() approximations generated in build.
export const DURATION: Row[] = [
  ['duration-instant', '0ms', 'Reduced-motion substitute; state swaps.'], ['duration-fast', '120ms', 'Hover, press, focus, small fades; all exits.'],
  ['duration-base', '200ms', 'Small enters (menus, tooltips), list insert.'], ['duration-slow', '320ms', 'Overlay enters (dialog, drawer, sheet).'],
  ['duration-deliberate', '480ms', 'Large layout changes; Web hero reveal.'], ['duration-page', '600ms', 'Route transitions (View Transitions).'],
  ['motion-duration-enter', '200ms', 'Semantic: default enter.', 'duration-base'],
  ['motion-duration-exit', '120ms', 'Semantic: exits are quicker than enters.', 'duration-fast'],
  ['motion-duration-feedback', '120ms', 'Semantic: hover/press/toggle feedback.', 'duration-fast'],
  ['motion-duration-overlay', '320ms', 'Semantic: overlay enter.', 'duration-slow'],
  ['motion-stagger', '40ms', 'Per-item stagger, max 6 items.'],
  ['duration-loop', '900ms', 'One turn of a loading indicator (spinner, typing dots; skeleton and indeterminate progress take two): the only motion that loops; static under reduced motion.'],
];
export const EASING: Row[] = [
  ['easing-standard', 'cubic-bezier(0.2, 0, 0, 1)', 'On-screen moves and resizes.'],
  ['easing-decelerate', 'cubic-bezier(0.22, 1, 0.36, 1)', 'Enters: long soft landing, no overshoot.'],
  ['easing-accelerate', 'cubic-bezier(0.4, 0, 1, 1)', 'Exits.'],
  ['easing-emphasized', 'cubic-bezier(0.3, 0, 0, 1)', 'Hero reveals and route transitions only.'],
  ['motion-easing-enter', 'cubic-bezier(0.22, 1, 0.36, 1)', 'Semantic: enters.', 'easing-decelerate'],
  ['motion-easing-exit', 'cubic-bezier(0.4, 0, 1, 1)', 'Semantic: exits.', 'easing-accelerate'],
];
// stiffness (N/m), mass (kg); damping = 2·√(k·m) (critical)
export const SPRINGS: [string, number, number, string][] = [
  ['spring-gentle', 170, 1, 'Large surfaces: sheets, drawers, page panels (APP + Web gestures).'],
  ['spring-standard', 380, 1, 'Default for gesture-driven moves: swipe settle, drag release, toggles.'],
  ['spring-snappy', 700, 1, 'Small controls: switch thumb, segmented indicator, chips.'],
];

// Density modifier (DS-11): compact = Admin, default = Web, touch = APP + mobile Web.
export const DENSITY: Record<string, { compact: string; default: string; touch: string; usage: string }> = {
  'density-control-height': { compact: '32px', default: '40px', touch: '48px', usage: 'Height of buttons, fields, selects.' },
  'density-control-padding-inline': { compact: '12px', default: '16px', touch: '20px', usage: 'Inline padding inside controls.' },
  'density-control-gap': { compact: '6px', default: '8px', touch: '8px', usage: 'Icon ↔ label gap inside controls.' },
  'density-icon-size': { compact: '16px', default: '20px', touch: '24px', usage: 'Icon size inside controls and list rows.' },
  'density-row-height': { compact: '36px', default: '48px', touch: '56px', usage: 'Table and list row height.' },
  'density-stack': { compact: '12px', default: '16px', touch: '16px', usage: 'Vertical gap between form fields.' },
  'density-inset': { compact: '12px', default: '16px', touch: '16px', usage: 'Card and cell padding.' },
  'density-text-body': { compact: '14px', default: '16px', touch: '16px', usage: 'Body text size (Admin uses body-sm metrics).' },
};

// ───────────────────────────────────────────── TYPE
export const FAMILIES_CSS: Record<string, string> = {
  display: '"Fraunces", "Amiri", "Noto Naskh Arabic", Georgia, "Times New Roman", serif',
  text: '"IBM Plex Sans", "IBM Plex Sans Arabic", "Segoe UI", "Geeza Pro", "Noto Sans Arabic", Tahoma, system-ui, sans-serif',
  mono: '"IBM Plex Mono", "IBM Plex Sans Arabic", ui-monospace, Menlo, Consolas, monospace',
};
// name, family, min@360, max@1440, weight, lh, tracking(em), ar [min, max, weight, lh], usage
export type TypeRow = [string, string, number, number, number, number, number, [number, number, number, number], string];
export const TYPE: TypeRow[] = [
  ['display-2xl', 'display', 44, 88, 380, 1.02, -0.02, [46, 92, 400, 1.35], 'Web hero headline only. One per page.'],
  ['display-xl', 'display', 38, 72, 380, 1.05, -0.018, [40, 76, 400, 1.35], 'Web section openers on editorial pages.'],
  ['display-lg', 'display', 32, 56, 400, 1.08, -0.015, [34, 58, 400, 1.4], 'Web numbered section titles; pricing headline.'],
  ['heading-xl', 'text', 28, 40, 600, 1.15, -0.012, [28, 40, 600, 1.45], 'Page title (Admin, APP large title, Web content pages).'],
  ['heading-lg', 'text', 24, 32, 600, 1.2, -0.008, [24, 32, 600, 1.5], 'Section heading (h2).'],
  ['heading-md', 'text', 20, 24, 600, 1.3, -0.004, [20, 25, 600, 1.55], 'Sub-section, dialog title, card title (Web).'],
  ['heading-sm', 'text', 17, 18, 600, 1.4, 0, [18, 19, 600, 1.6], 'Card title (Admin), group label.'],
  ['body-lg', 'text', 18, 20, 400, 1.6, 0, [19, 21, 400, 1.8], 'Editorial lead paragraphs, article body (Web).'],
  ['body-md', 'text', 16, 16, 400, 1.55, 0, [17, 17, 400, 1.75], 'Default body and UI text (Web, APP).'],
  ['body-sm', 'text', 14, 14, 400, 1.5, 0, [15, 15, 400, 1.7], 'Admin default body, table cells, secondary text.'],
  ['caption', 'text', 12, 12, 400, 1.4, 0.005, [13, 13, 400, 1.6], 'Captions, timestamps, helper text.'],
  ['label', 'text', 13, 13, 500, 1.3, 0.01, [14, 14, 500, 1.5], 'Form labels, compact button text, tabs, badges.'],
  ['overline', 'text', 11, 12, 600, 1.3, 0.08, [13, 13, 600, 1.5], 'Section eyebrow with numbered marker (01 —). Latin uppercase; Arabic never.'],
  ['mono-md', 'mono', 13, 14, 400, 1.55, 0, [13, 14, 400, 1.7], 'Code, IDs, keys, hashes.'],
];
export function clamp(mn: number, mx: number, lo = 360, hi = 1440) {
  if (mn === mx) return `${+(mn / 16).toFixed(4)}rem`;
  const slope = (mx - mn) / (hi - lo), inter = mn - slope * lo;
  return `clamp(${+(mn / 16).toFixed(4)}rem, ${+(inter / 16).toFixed(4)}rem + ${+(slope * 100).toFixed(4)}vw, ${+(mx / 16).toFixed(4)}rem)`;
}
// Per-platform font sets (F-16, C-07). Products self-host subset WOFF2; DS previews load Google Fonts.
export const FONT_SETS: Record<string, string[]> = {
  web: ['IBM Plex Sans 400/500/600/700', 'IBM Plex Sans Arabic 400/500/600/700', 'Fraunces (variable opsz 9–144, wght 300–700)', 'Amiri 400/700', 'IBM Plex Mono 400'],
  admin: ['IBM Plex Sans 400/500/600', 'IBM Plex Sans Arabic 400/500/600', 'IBM Plex Mono 400'],
  app: ['IBM Plex Sans 400/500/600', 'IBM Plex Sans Arabic 400/500/600'],
};
