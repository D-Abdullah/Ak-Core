// AK Default — tokens: type. Import tokens from ../model.ts, not from here.
import type { Row } from './space.ts';

export const TEXT: Row[] = [
  ['font-weight-display', '380', 'Display face (Fraunces) at large sizes: optical weight between light and regular.'], ['font-weight-regular', '400', 'Body text, muted meta.'], ['font-weight-medium', '500', 'Labels, table headers, nav items.'],
  ['font-weight-semibold', '600', 'Selected, current and emphasised UI text; headings in components.'], ['font-weight-bold', '700', 'Search-match highlight and rare strong emphasis.'],
  ['line-height-none', '1', 'Icons, single-line numerals, badges.'], ['line-height-tight', '1.2', 'Compact headings inside components.'],
  ['line-height-normal', '1.5', 'Body text in components.'], ['line-height-relaxed', '1.6', 'Code and long help text.'], ['line-height-arabic', '1.75', 'Default for Arabic running text (taller ascenders and dots).'], ['line-height-snug', '1.4', 'Specimen meta and dense captions.'],
];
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
