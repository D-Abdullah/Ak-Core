// AK Default — tokens: the visitor's preferences (text size, less motion, more contrast). Holds the names, the text scale and the CSS that needs token values.
// It does not store or apply a choice: exports/web/ak-preferences.js does, and it repeats the storage key and the values (qa/behaviour.test.ts checks them).
import type { Row, ShadowRow } from './space.ts';
import type { Sem } from './color.ts';
import type { TypeRow } from './type.ts';

/** The factor per choice. The default size has no attribute and the factor 1. */
export const TEXT_SCALES = { large: 1.125, larger: 1.25 } as const;
export const TEXT_SCALE: Row[] = [['text-scale', '1', 'Factor on every type size. The visitor\'s text size raises it (data-ak-pref-text on <html>).']];

/**
 * The text size. Each type size is written again as its own value times the factor: a custom property cannot be multiplied by itself.
 * The root font size stays, so spacing and the rem parts of the layout do not grow with the text.
 */
export function textSizeCss(types: readonly TypeRow[], clamp: (min: number, max: number) => string, body: Record<'compact' | 'default' | 'touch', string>): string {
  const times = (value: string) => `calc(${value} * var(--text-scale))`;
  const sizes = types.flatMap(([name, , min, max, , , , ar]) => [
    `--type-${name}-size: ${times(`${max}px`)};`, `--type-${name}-size-ar: ${times(`${ar[1]}px`)};`,
    `--font-size-${name}: ${times(clamp(min, max))};`, `--font-size-${name}-ar: ${times(clamp(ar[0], ar[1]))};`]);
  const density = Object.entries(body).filter(([k]) => k !== 'usage').map(([k, v]) => `--density-text-body-${k}: ${times(v)};`);
  return [...Object.entries(TEXT_SCALES).map(([k, v]) => `:root[data-ak-pref-text="${k}"] { --text-scale: ${v}; }`),
    `:root[data-ak-pref-text] { ${[...sizes, ...density].join(' ')} }`,
    '/* text that has no type class follows too */',
    ':root[data-ak-pref-text] body { font-size: var(--type-body-md-size); }',
    ':root[data-ak-pref-text] body:lang(ar) { font-size: var(--type-body-md-size-ar); }'].join('\n');
}

const MORE = ':root[data-ak-pref-contrast="more"]';
type Contrast = 'hc' | 'hc-dark';
// lightDark: one value holds both high-contrast colours, so a part of the page with the other colour scheme resolves its own side and not that of the root
const colours = (sem: Record<string, Sem>, mode: Contrast, lightDark: boolean) => Object.entries(sem)
  .map(([k, s]) => `--${k}: ${lightDark && s.hc !== s['hc-dark'] ? `light-dark(var(--${s.hc}), var(--${s['hc-dark']}))` : `var(--${s[mode]})`};`).join(' ');
const shadowsOf = (shadows: Record<string, ShadowRow>, mode: Contrast) => Object.entries(shadows).map(([k, s]) => `--${k}: ${s[mode]};`).join(' ');

/**
 * More contrast: the values of the high-contrast modes. Light becomes hc and dark becomes hc-dark, also when the product set data-theme itself,
 * because the visitor asked for it. An area inside the page with its own data-theme keeps that theme.
 * lightDark is for exports/ak-default.css, where an area inherits the colours of the page; the build also states them again on such an area.
 * The sheets for browsers without light-dark() pass false: there every area declares all its colours itself.
 */
export function contrastCss(sem: Record<string, Sem>, shadows: Record<string, ShadowRow>, lightDark: boolean): string {
  const block = (mode: Contrast) => `{ color-scheme: ${mode === 'hc' ? 'light' : 'dark'}; --border-width-control: var(--border-width-strong); ${colours(sem, mode, lightDark)} ${shadowsOf(shadows, mode)} }`;
  return [`${MORE}:not([data-theme]), ${MORE}[data-theme="light"] ${block('hc')}`,
    `${MORE}[data-theme="dark"] ${block('hc-dark')}`,
    `@media (prefers-color-scheme: dark) { ${MORE}:not([data-theme]):not([data-ak-platform="web"]) ${block('hc-dark')} }`].join('\n');
}

/**
 * The same for a brand layer. Brand files have no cascade layer, so the rules above cannot override them.
 * A brand element with a theme of its own, or inside an area with one, is left out: it keeps the colours of that area.
 * A brand file needs light-dark() in any case, so these values use it.
 */
export function brandContrastCss(brand: string, sem: Record<string, Sem>, shadows: Record<string, ShadowRow>): string {
  const at = (root: string) => `${MORE}${root}[data-ak-brand="${brand}"], ${MORE}${root} [data-ak-brand="${brand}"]:not([data-theme], :root [data-theme] *)`;
  const block = (mode: Contrast) => `{ ${colours(sem, mode, true)} ${shadowsOf(shadows, mode)} }`;
  return ['/* the visitor\'s choice of more contrast */',
    `${at(':not([data-theme])')}, ${at('[data-theme="light"]')} ${block('hc')}`,
    `${at('[data-theme="dark"]')} ${block('hc-dark')}`,
    `@media (prefers-color-scheme: dark) { ${at(':not([data-theme]):not([data-ak-platform="web"])')} ${block('hc-dark')} }`].join('\n') + '\n';
}
