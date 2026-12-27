// AK Default — tokens: type. Import tokens from ../model.ts, not from here.
import type { Row } from './space.ts';
import type { Fallback } from '../fonts.ts';

export const TEXT: Row[] = [
  ['font-weight-display', '380', 'Display face (Fraunces) at large sizes: optical weight between light and regular.'], ['font-weight-regular', '400', 'Body text, muted meta.'], ['font-weight-medium', '500', 'Labels, table headers, nav items.'],
  ['font-weight-semibold', '600', 'Selected, current and emphasised UI text; headings in components.'], ['font-weight-bold', '700', 'Search-match highlight and rare strong emphasis.'],
  ['line-height-none', '1', 'Icons, single-line numerals, badges.'], ['line-height-tight', '1.2', 'Compact headings inside components.'],
  ['line-height-normal', '1.5', 'Body text in components.'], ['line-height-relaxed', '1.6', 'Code and long help text.'], ['line-height-arabic', '1.75', 'Default for Arabic running text (taller ascenders and dots).'], ['line-height-snug', '1.4', 'Specimen meta and dense captions.'],
];
// ───────────────────────────────────────────── TYPE
// brand.typeface.display: the two stacks that a product may use. The first family draws Latin and digits, the second Arabic. modern is the default: its Arabic headline is a
// sans that reads like a product page; classical has a Naskh that reads like a book, for editorial pages. A product switches by giving --font-display the other stack; nothing else changes.
export const DISPLAY_STACKS = {
  modern: '"Fraunces", "IBM Plex Sans Arabic", "Segoe UI", "Geeza Pro", "Noto Sans Arabic", Georgia, "Times New Roman", serif',
  classical: '"Fraunces", "Amiri", "Noto Naskh Arabic", Georgia, "Times New Roman", serif',
};
export const FAMILIES_CSS: Record<string, string> = {
  display: DISPLAY_STACKS.modern,
  text: '"IBM Plex Sans", "IBM Plex Sans Arabic", "AK Text Fallback", "Segoe UI", "Geeza Pro", "Noto Sans Arabic", Tahoma, system-ui, sans-serif',
  mono: '"IBM Plex Mono", "IBM Plex Sans Arabic", ui-monospace, Menlo, Consolas, monospace',
};
// name, family, min@360, max@1440, weight, lh, tracking(em), ar [min, max, weight, lh], usage
export type TypeRow = [string, string, number, number, number, number, number, [number, number, number, number], string];
export const TYPE: TypeRow[] = [
  ['display-2xl', 'display', 44, 96, 380, 1.02, -0.022, [40, 80, 600, 1.4], 'Web hero headline only. One per page.'],
  ['display-xl', 'display', 40, 76, 380, 1.05, -0.018, [36, 64, 600, 1.4], 'Web section openers on editorial pages.'],
  ['display-lg', 'display', 34, 60, 400, 1.08, -0.015, [32, 52, 600, 1.4], 'Web numbered section titles; pricing headline.'],
  ['heading-xl', 'text', 32, 40, 600, 1.15, -0.012, [32, 40, 600, 1.45], 'Page title (Admin, APP large title, Web content pages).'],
  ['heading-lg', 'text', 26, 32, 600, 1.2, -0.008, [26, 32, 600, 1.5], 'Section heading (h2).'],
  ['heading-md', 'text', 21, 24, 600, 1.3, -0.004, [22, 25, 600, 1.55], 'Sub-section, dialog title, card title (Web).'],
  ['heading-sm', 'text', 18, 18, 600, 1.4, 0, [19, 19, 600, 1.6], 'Card title (Admin), group label.'],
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
// Per-platform font sets (F-16, C-07; ADR-0022). The files are in exports/fonts/; the build fails when a face named here has no file there, or a file is in no set.
export const FONT_SETS: Record<string, string[]> = {
  web: ['IBM Plex Sans (variable wght 100–700)', 'IBM Plex Sans Arabic 400/500/600/700', 'Fraunces (variable opsz 9–144, wght 300–700)', 'Amiri 400/700', 'IBM Plex Mono 400'],
  admin: ['IBM Plex Sans (variable wght 100–700)', 'IBM Plex Sans Arabic 400/500/600', 'IBM Plex Mono 400'],
  app: ['IBM Plex Sans 400/500/600', 'IBM Plex Sans Arabic 400/500/600'],
};
// The letters of Amiri are smaller at the same size (its dal is 0.41 em high, that of IBM Plex Sans Arabic 0.53), so one set of sizes serves both display stacks
export const SIZE_ADJUST: Record<string, string> = { Amiri: '112%' };
// Until the text face has arrived, Arial (or a font with its widths) stands in at the average width of IBM Plex Sans, so lines break at the same words and nothing moves.
// For Arabic, Noto Sans Arabic, where the system has it, stands in the same way for IBM Plex Sans Arabic; a system without it uses the next font of the stack, unadjusted.
// The Arabic sizes are the width of IBM Plex Sans Arabic over that of Noto, measured on the Arabic texts of the cards at weights 400 and 600.
// ascent and descent are those of the IBM face divided by the size.
const LATIN = 'U+0020-007E, U+00A0-00FF, U+0131, U+0152-0153, U+2013-2014, U+2018-201A, U+201C-201E, U+2022, U+2026';
const ARABIC = 'U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF'; // the range of the IBM Plex Sans Arabic files
export const FALLBACKS: readonly Fallback[] = [
  { family: 'AK Text Fallback', local: ['Arial', 'ArialMT', 'Liberation Sans'], weight: '100 500', size: '101%', ascent: '101.5%', descent: '27.2%', range: LATIN },
  { family: 'AK Text Fallback', local: ['Arial Bold', 'Arial-BoldMT', 'Liberation Sans Bold'], weight: '600 700', size: '98%', ascent: '104.6%', descent: '28.1%', range: LATIN },
  { family: 'AK Text Fallback', local: ['Noto Sans Arabic', 'Noto Sans Arabic Regular', 'NotoSansArabic-Regular'], weight: '100 500', size: '93%', ascent: '116.7%', descent: '44.6%', range: ARABIC },
  { family: 'AK Text Fallback', local: ['Noto Sans Arabic Bold', 'NotoSansArabic-Bold'], weight: '600 700', size: '90%', ascent: '120.6%', descent: '46.1%', range: ARABIC },
];
