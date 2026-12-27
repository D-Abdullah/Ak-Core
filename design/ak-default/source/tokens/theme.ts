// AK Default — tokens: the brand layer and the demo themes. A theme holds token values and three switches, nothing else; it never holds component CSS.
// theme-check.ts refuses anything more, and the build writes each theme of THEMES to exports/brands/.
import { clamp, DISPLAY_STACKS, FAMILIES_CSS } from './type.ts';
import type { MotionLevel } from './motion.ts';

// ───────────────────────────────────────────── BRAND LAYER (the only values a product replaces)
export const BRAND = {
  accentHue: 208, accentChroma: 0.085,        // brand.accent — deep ink-teal
  signatureHue: 82, signatureChroma: 0.085,   // brand.signature — champagne / brass (≤ 3% of a screen)
  neutralHue: 70, neutralChroma: 0.010,       // brand.neutral.temperature — warm graphite
};
export type Brand = typeof BRAND;

/** How much air a theme puts between blocks. Controls and touch targets never change. */
export const SPACINGS = ['compact', 'regular', 'generous'] as const;
export type Spacing = (typeof SPACINGS)[number];
// [compact, generous] for each step that a theme may move; regular is AK Default itself. The values are steps of the space scale
const STACK: Record<string, [number, number]> = { xs: [2, 8], sm: [4, 12], md: [12, 20], lg: [16, 32], xl: [24, 48], '2xl': [32, 64], '3xl': [48, 80] };
const SECTION: Record<string, [[number, number], [number, number]]> = { sm: [[32, 48], [48, 80]], md: [[40, 64], [64, 128]], lg: [[56, 112], [96, 160]] };
/** The space tokens that a spacing value changes. */
export const spacingTokens = (spacing: Spacing): Record<string, string> => {
  if (spacing === 'regular') return {};
  const at = spacing === 'compact' ? 0 : 1;
  return Object.fromEntries([...Object.entries(STACK).map(([k, v]) => [`space-stack-${k}`, `${v[at]}px`]),
    ...Object.entries(SECTION).map(([k, v]) => [`space-section-${k}`, clamp(v[at][0], v[at][1])])]);
};

export const RADIUS_SLOTS = ['radius-control', 'radius-card', 'radius-dialog'] as const;
export const TYPE_SLOTS = ['font-display', 'font-text', 'font-mono', 'font-weight-display'] as const;
export type Theme = {
  colors: Brand;
  radius: Partial<Record<(typeof RADIUS_SLOTS)[number], string>>;
  type: Partial<Record<(typeof TYPE_SLOTS)[number], string>>;
  spacing: Spacing;
  /** The highest motion level that the product may use; the type of a page can only lower it. A page sets it with data-ak-motion. */
  motion: MotionLevel;
  /** Hairlines and numbered markers. Off is data-ak-motif="off" on the element of the theme. */
  motif: 'on' | 'off';
};

// Two fictional demo themes (never shipped to a product). They prove that a product looks like itself without a change to any component.
export const THEMES: Record<string, Theme> = {
  // deep aubergine accent, dusty-rose signature, soft corners, the Naskh headline, a lot of air
  'demo-aubergine': {
    colors: { accentHue: 335, accentChroma: 0.1, signatureHue: 38, signatureChroma: 0.075, neutralHue: 285, neutralChroma: 0.009 },
    radius: { 'radius-control': '8px', 'radius-card': '12px', 'radius-dialog': '20px' },
    type: { 'font-display': DISPLAY_STACKS.classical },
    spacing: 'generous', motion: 'expressive', motif: 'on',
  },
  // forest green, sharp corners, the text face as the headline (no new font file), tight and calm like a work tool
  'demo-forest': {
    colors: { accentHue: 155, accentChroma: 0.09, signatureHue: 65, signatureChroma: 0.09, neutralHue: 150, neutralChroma: 0.008 },
    radius: { 'radius-control': '2px', 'radius-card': '4px', 'radius-dialog': '4px' },
    type: { 'font-display': FAMILIES_CSS.text, 'font-weight-display': '600' },
    spacing: 'compact', motion: 'quiet', motif: 'off',
  },
};

/** Every token value of a theme apart from its colours. font-display-ar is written with the headline face: a page that sets Arabic headlines in the text face asks for it first, so the face of a theme wins. */
export const themeTokens = (t: Theme): Record<string, string> => ({ ...t.radius, ...t.type, ...(t.type['font-display'] ? { 'font-display-ar': t.type['font-display'] } : {}), ...spacingTokens(t.spacing) });

export const DEMO_BRAND: Brand = THEMES['demo-aubergine'].colors;
export const DEMO_RADIUS = THEMES['demo-aubergine'].radius as Record<string, string>;
