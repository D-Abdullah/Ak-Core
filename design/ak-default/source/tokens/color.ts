// AK Default — tokens: colour: primitive ramps, semantic and component colours. The chart colours are added in chart.ts. Import tokens from ../model.ts, not from here.
import { oklchHex, type LCH } from '../color.ts';
import { BRAND, type Brand } from './theme.ts';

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
export const S = (name: string, light: string, dark: string, hc: string, hcd: string, usage: string) => { SEM[name] = { light, dark, hc, 'hc-dark': hcd, usage }; };
const P = (fam: string, s: number, dark = false) => `palette-${fam}-${dark ? 'dark-' : ''}${s}`;
export const n = (s: number) => P('neutral', s), nd = (s: number) => P('neutral', s, true);
export const a = (s: number) => P('accent', s), ad = (s: number) => P('accent', s, true);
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
