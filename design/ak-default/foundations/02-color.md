# Color

Three layers: **primitive** (`palette-*`, OKLCH ramps) → **semantic** (`color-*`, one value per mode) → **component** (`button-*`, `input-*`, `card-*`, `signature-*`, aliases of semantic only). The build fails if a component points at a primitive. Every value is authored in OKLCH, gamut-mapped to sRGB by chroma reduction, and shipped as hex; the DTCG export keeps the OKLCH components beside the hex.

## Modes

| Mode | `data-theme` | Who gets it | Rules |
| --- | --- | --- | --- |
| Light | `light` | Web default; OS light elsewhere | Warm paper canvas, near-white surfaces, graphite text, shadows tinted from `palette-neutral-12` |
| Dark | `dark` | OS dark (Admin, APP) or user choice | Designed ramp: canvas L 0.17 (no `#000`), text L 0.94 (no `#fff`), surfaces lighten as they rise, accent desaturated 15% and lightened so primary fills carry dark text |
| High contrast | `hc` | OS `prefers-contrast: more` in light, or user choice | Every text role ≥ 7:1; control borders 2px; no shadows and no tint that carries a state; the scrim behind a modal (80% black) is the only translucent layer; hover/pressed/selected/in-range shown by borders and markers |
| High contrast dark | `hc-dark` | OS `prefers-contrast: more` in dark, or user choice | Same rules on the dark ramp |

Web defaults to light even when the OS is dark (art direction, DS-10); the user can still switch. Forced colors (Windows contrast themes) are handled separately: system colors replace tokens, the focus ring becomes `Highlight`, and only data-viz swatches and brand marks opt out (`data-ak-forced-color-keep`).

## Ramps

Twelve steps per family, lightness monotonic (the build enforces it), with a separately designed dark ramp. Step roles: 1 app bg · 2 subtle bg · 3 element bg · 4 hover · 5 active · 6 subtle border · 7 border · 8 strong border · 9 solid · 10 solid hover · 11 low-contrast text · 12 high-contrast text. One documented exception: `warning` 9–10 are light ambers that carry dark text.

| Ramp | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| neutral | `#fefcfb` | `#f9f7f4` | `#f3efec` | `#ede9e5` | `#e5e1dc` | `#ddd8d3` | `#cdc8c2` | `#a39d98` | `#77726d` | `#68645f` | `#5a5651` | `#211d1a` |
| neutral (dark) | `#11100e` | `#181614` | `#1e1c19` | `#25221f` | `#2c2925` | `#35322d` | `#443f3b` | `#5f5a55` | `#847f7a` | `#96918c` | `#bebab5` | `#ece9e5` |
| accent | `#f5fdfe` | `#e9f9fb` | `#d5f1f6` | `#c2eaf0` | `#ace1e9` | `#92d2dc` | `#72bdc9` | `#469eaa` | `#00646f` | `#005862` | `#00525b` | `#01353b` |
| accent (dark) | `#0f1617` | `#121d1f` | `#15282b` | `#173034` | `#183a3f` | `#1c454b` | `#23575f` | `#336f78` | `#72b8c3` | `#85c7d2` | `#93ced7` | `#d4eff4` |
| signature | `#fefbf5` | `#fcf5e9` | `#f8ecd8` | `#f5e4c7` | `#f1dbb5` | `#ead1a3` | `#e2c590` | `#ddbc81` | `#d3b378` | `#c4a66f` | `#7a5e27` | `#453517` |
| signature (dark) | `#181611` | `#201b14` | `#2b2316` | `#342a19` | `#3e321c` | `#4b3c20` | `#5e4b29` | `#776139` | `#d5ba88` | `#e1c798` | `#e5cea4` | `#f5ead6` |
| success | `#f4fef8` | `#e7faee` | `#d3f5e0` | `#beefd1` | `#a7e7c1` | `#8bdaad` | `#69c693` | `#37a770` | `#008652` | `#007548` | `#006d42` | `#003820` |
| success (dark) | `#0e1712` | `#101f16` | `#112b1d` | `#103421` | `#0e3e27` | `#0d4a2e` | `#0e5d3a` | `#1e764d` | `#54b581` | `#69c492` | `#86d5a8` | `#d0f4dd` |
| warning | `#fffaf5` | `#fff2e5` | `#ffe7cd` | `#ffdab3` | `#fecb95` | `#f5b876` | `#e49f4f` | `#c67c0c` | `#f9a63e` | `#ea982b` | `#804e00` | `#432600` |
| warning (dark) | `#1b130b` | `#24180c` | `#332009` | `#3f2505` | `#4c2c00` | `#593500` | `#6f4300` | `#8d5600` | `#d38d38` | `#e19e50` | `#f0b370` | `#ffe4c9` |
| danger | `#fffaf9` | `#fff1ef` | `#ffe4e0` | `#ffd6d1` | `#ffc6be` | `#ffada3` | `#ff887c` | `#e45d53` | `#bf3b35` | `#ab2e2a` | `#a22523` | `#56100e` |
| danger (dark) | `#1d1210` | `#271614` | `#381b18` | `#451f1b` | `#53241f` | `#642a25` | `#7d352f` | `#9b4740` | `#e47c72` | `#f28e83` | `#ffa69b` | `#ffe2de` |
| info | `#f8fbff` | `#edf6ff` | `#ddedff` | `#cbe4ff` | `#b7daff` | `#98cbff` | `#6eb5fc` | `#4393e1` | `#1d73be` | `#0f64aa` | `#005da1` | `#012f56` |
| info (dark) | `#0f161d` | `#111c27` | `#142638` | `#152d46` | `#173654` | `#1a4066` | `#20517f` | `#2f689e` | `#61a3e6` | `#74b3f3` | `#8fc6ff` | `#daecff` |

## Semantic roles

| Group | Tokens | Rule |
| --- | --- | --- |
| Background | `color-bg-canvas`, `-surface`, `-surface-raised`, `-surface-sunken`, `-overlay`, `-inverse`, `-hover`, `-active`, `-selected`, `color-skeleton` | Canvas behind everything; content on surface. HC modes drop hover/pressed tints and rely on borders. |
| Text | `color-text-primary`, `-secondary`, `-muted`, `-disabled`, `-inverse`, `-on-accent`, `-link`, `-link-hover`, `color-tooltip-text` | Muted is the lightest informative text. Links are underlined. |
| Border | `color-border-subtle`, `-default`, `-strong`, `-control-hover`, `-selected`, `-overlay`, `-focus`, `-inverse` | Anything that alone identifies a control uses `-strong` (≥ 3:1). `-selected` is the non-color cue for selection. |
| Action | `color-action-{primary,secondary,ghost,destructive,disabled}-{bg,bg-hover,bg-active,text,border}` | One primary per view. Destructive only inside a confirmation step. |
| Feedback | `color-feedback-{success,warning,danger,info}-{bg,border,text,icon}` | Always icon + word + color. Red and green are reserved for status. |
| Accent & signature | `color-accent-subtle`, `-subtle-border`, `color-signature-fill`, `-text`, `-on-fill` | Signature ≤ 3% of a screen; its text only at display sizes (component token `signature-numeral-text`). |
| Focus & selection | `color-focus-ring`, `color-focus-ring-inner`, `color-selection`, `color-highlight`, `color-scrim` | Two-tone focus ring: 2px inner gap in `-inner`, 2px outer ring — visible on any fill. |
| Data viz | `color-dataviz-cat-1…8`, `-seq-1…7`, `-div-1…7`, `-grid`, `-axis`, `-label` | Categorical in order, ≤ 8, always labelled. Diverging = blue below, orange above the midpoint. |

## Data visualization — color-vision proof

Minimum pairwise ΔE (OKLab × 100) across all 8 categorical colors, for normal vision and simulated protanopia, deuteranopia and tritanopia (Machado 2009, severity 1.0). Gate: ≥ 6 for every pair in every mode; the build fails below it. The palette was solved by `source/viz-solve.ts`, which keeps ≥ 30° between hues so legends name distinct colors and keeps each series in the same hue family across modes. The diverging ends must stay ≥ 15 apart under every simulation. The sequential ramp must keep one light-to-dark direction, with neighbouring steps ≥ 5 apart in normal vision and every simulation (an AK Default floor, ASSUMPTION; charts label values in text as well).

| Mode | Normal | Protan | Deutan | Tritan |
| --- | --- | --- | --- | --- |
| light | 12.8 (2↔7) | 8.0 (1↔8) | 8.5 (6↔7) | 8.3 (2↔7) |
| dark | 10.0 (2↔7) | 9.4 (5↔8) | 9.4 (1↔8) | 9.5 (2↔7) |
| hc | 12.8 (2↔7) | 8.0 (1↔8) | 8.5 (6↔7) | 8.3 (2↔7) |
| hc-dark | 10.0 (2↔7) | 9.4 (5↔8) | 9.4 (1↔8) | 9.5 (2↔7) |

## Contrast table

WCAG 2.x ratio (✓ = meets the requirement for that mode) and APCA Lc (advisory). Requirements: text 4.5:1 (HC modes 7:1); large text 3:1 (HC 4.5:1); UI components, control borders, focus rings and chart marks 3:1; separators (container and feedback borders, dividers, chart grid lines) at least 1.2:1 so they never vanish into their background (an AK Default floor, ASSUMPTION: WCAG 1.4.11 does not require 3:1 for borders that do not identify a control). Generated on every build; any ✗ fails the build.

| Foreground | Background | Requirement | Light | Dark | HC | HC dark |
| --- | --- | --- | --- | --- | --- | --- |
| `color-text-primary` | `color-bg-canvas` | text ≥ 4.5 (HC ≥ 7) | 15.64 ✓ / Lc 99 | 15.71 ✓ / Lc -93.3 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-text-primary` | `color-bg-surface` | text ≥ 4.5 (HC ≥ 7) | 16.36 ✓ / Lc 102.1 | 14.91 ✓ / Lc -92.8 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-text-primary` | `color-bg-surface-raised` | text ≥ 4.5 (HC ≥ 7) | 16.36 ✓ / Lc 102.1 | 14.05 ✓ / Lc -92.2 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-text-primary` | `color-bg-surface-sunken` | text ≥ 4.5 (HC ≥ 7) | 14.63 ✓ / Lc 94.5 | 15.71 ✓ / Lc -93.3 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-text-primary` | `color-bg-overlay` | text ≥ 4.5 (HC ≥ 7) | 16.36 ✓ / Lc 102.1 | 13.07 ✓ / Lc -91.3 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-text-secondary` | `color-bg-canvas` | text ≥ 4.5 (HC ≥ 7) | 6.81 ✓ / Lc 80.7 | 9.85 ✓ / Lc -65 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-text-secondary` | `color-bg-surface` | text ≥ 4.5 (HC ≥ 7) | 7.12 ✓ / Lc 83.7 | 9.35 ✓ / Lc -64.5 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-text-secondary` | `color-bg-surface-raised` | text ≥ 4.5 (HC ≥ 7) | 7.12 ✓ / Lc 83.7 | 8.81 ✓ / Lc -63.9 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-text-secondary` | `color-bg-surface-sunken` | text ≥ 4.5 (HC ≥ 7) | 6.37 ✓ / Lc 76.2 | 9.85 ✓ / Lc -65 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-text-secondary` | `color-bg-overlay` | text ≥ 4.5 (HC ≥ 7) | 7.12 ✓ / Lc 83.7 | 8.20 ✓ / Lc -63 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-text-muted` | `color-bg-canvas` | text ≥ 4.5 (HC ≥ 7) | 5.49 ✓ / Lc 74.7 | 6.09 ✓ / Lc -43 | 7.12 ✓ / Lc 83.7 | 9.85 ✓ / Lc -65 |
| `color-text-muted` | `color-bg-surface` | text ≥ 4.5 (HC ≥ 7) | 5.74 ✓ / Lc 77.8 | 5.78 ✓ / Lc -42.5 | 7.12 ✓ / Lc 83.7 | 9.85 ✓ / Lc -65 |
| `color-text-muted` | `color-bg-surface-raised` | text ≥ 4.5 (HC ≥ 7) | 5.74 ✓ / Lc 77.8 | 5.44 ✓ / Lc -41.9 | 7.12 ✓ / Lc 83.7 | 9.85 ✓ / Lc -65 |
| `color-text-muted` | `color-bg-surface-sunken` | text ≥ 4.5 (HC ≥ 7) | 5.14 ✓ / Lc 70.3 | 6.09 ✓ / Lc -43 | 7.12 ✓ / Lc 83.7 | 9.85 ✓ / Lc -65 |
| `color-text-muted` | `color-bg-overlay` | text ≥ 4.5 (HC ≥ 7) | 5.74 ✓ / Lc 77.8 | 5.07 ✓ / Lc -41 | 7.12 ✓ / Lc 83.7 | 9.85 ✓ / Lc -65 |
| `color-text-link` | `color-bg-canvas` | text ≥ 4.5 (HC ≥ 7) | 8.33 ✓ / Lc 85.3 | 10.91 ✓ / Lc -70.6 | 13.05 ✓ / Lc 97.8 | 15.80 ✓ / Lc -93.8 |
| `color-text-link` | `color-bg-surface` | text ≥ 4.5 (HC ≥ 7) | 8.71 ✓ / Lc 88.3 | 10.36 ✓ / Lc -70.1 | 13.05 ✓ / Lc 97.8 | 15.80 ✓ / Lc -93.8 |
| `color-text-link` | `color-bg-surface-raised` | text ≥ 4.5 (HC ≥ 7) | 8.71 ✓ / Lc 88.3 | 9.75 ✓ / Lc -69.5 | 13.05 ✓ / Lc 97.8 | 15.80 ✓ / Lc -93.8 |
| `color-text-link` | `color-bg-surface-sunken` | text ≥ 4.5 (HC ≥ 7) | 7.79 ✓ / Lc 80.8 | 10.91 ✓ / Lc -70.6 | 13.05 ✓ / Lc 97.8 | 15.80 ✓ / Lc -93.8 |
| `color-text-link` | `color-bg-overlay` | text ≥ 4.5 (HC ≥ 7) | 8.71 ✓ / Lc 88.3 | 9.08 ✓ / Lc -68.6 | 13.05 ✓ / Lc 97.8 | 15.80 ✓ / Lc -93.8 |
| `color-text-link-hover` | `color-bg-canvas` | text ≥ 4.5 (HC ≥ 7) | 12.48 ✓ / Lc 94.8 | 15.80 ✓ / Lc -93.8 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-text-link-hover` | `color-bg-surface` | text ≥ 4.5 (HC ≥ 7) | 13.05 ✓ / Lc 97.8 | 15.00 ✓ / Lc -93.3 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-text-link-hover` | `color-bg-surface-raised` | text ≥ 4.5 (HC ≥ 7) | 13.05 ✓ / Lc 97.8 | 14.13 ✓ / Lc -92.6 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-text-link-hover` | `color-bg-surface-sunken` | text ≥ 4.5 (HC ≥ 7) | 11.67 ✓ / Lc 90.3 | 15.80 ✓ / Lc -93.8 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-text-link-hover` | `color-bg-overlay` | text ≥ 4.5 (HC ≥ 7) | 13.05 ✓ / Lc 97.8 | 13.15 ✓ / Lc -91.7 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-text-primary` | `color-bg-hover` | text ≥ 4.5 (HC ≥ 7) | 13.85 ✓ / Lc 91 | 13.07 ✓ / Lc -91.3 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-text-secondary` | `color-bg-hover` | text ≥ 4.5 (HC ≥ 7) | 6.03 ✓ / Lc 72.6 | 8.20 ✓ / Lc -63 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-text-muted` | `color-bg-hover` | text ≥ 4.5 (HC ≥ 7) | 4.86 ✓ / Lc 66.7 | 5.07 ✓ / Lc -41 | 7.12 ✓ / Lc 83.7 | 9.85 ✓ / Lc -65 |
| `color-text-primary` | `color-bg-selected` | text ≥ 4.5 (HC ≥ 7) | 14.13 ✓ / Lc 92.3 | 12.66 ✓ / Lc -90.8 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-text-secondary` | `color-bg-selected` | text ≥ 4.5 (HC ≥ 7) | 6.15 ✓ / Lc 73.9 | 7.94 ✓ / Lc -62.5 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-text-muted` | `color-bg-selected` | text ≥ 4.5 (HC ≥ 7) | 4.96 ✓ / Lc 68 | 4.91 ✓ / Lc -40.5 | 7.12 ✓ / Lc 83.7 | 9.85 ✓ / Lc -65 |
| `color-text-primary` | `color-accent-subtle` | text ≥ 4.5 (HC ≥ 7) | 14.13 ✓ / Lc 92.3 | 12.66 ✓ / Lc -90.8 | 16.22 ✓ / Lc 101.5 | 12.66 ✓ / Lc -90.8 |
| `color-text-secondary` | `color-accent-subtle` | text ≥ 4.5 (HC ≥ 7) | 6.15 ✓ / Lc 73.9 | 7.94 ✓ / Lc -62.5 | 16.22 ✓ / Lc 101.5 | 12.66 ✓ / Lc -90.8 |
| `color-text-muted` | `color-accent-subtle` | text ≥ 4.5 (HC ≥ 7) | 4.96 ✓ / Lc 68 | 4.91 ✓ / Lc -40.5 | 7.06 ✓ / Lc 83.2 | 7.94 ✓ / Lc -62.5 |
| `color-text-primary` | `color-bg-active` | text ≥ 4.5 (HC ≥ 7) | 12.85 ✓ / Lc 86.3 | 11.96 ✓ / Lc -90.1 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-text-secondary` | `color-bg-active` | text ≥ 4.5 (HC ≥ 7) | 5.59 ✓ / Lc 68 | 7.50 ✓ / Lc -61.7 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-text-muted` | `color-bg-active` | text ≥ 4.5 (HC ≥ 7) | 4.51 ✓ / Lc 62 | 4.64 ✓ / Lc -39.8 | 7.12 ✓ / Lc 83.7 | 9.85 ✓ / Lc -65 |
| `color-text-inverse` | `color-bg-inverse` | text ≥ 4.5 (HC ≥ 7) | 16.36 ✓ / Lc -104.3 | 15.71 ✓ / Lc 92.6 | 16.36 ✓ / Lc -104.3 | 15.71 ✓ / Lc 92.6 |
| `color-tooltip-text` | `color-tooltip-bg` | text ≥ 4.5 (HC ≥ 7) | 16.36 ✓ / Lc -104.3 | 15.71 ✓ / Lc 92.6 | 16.36 ✓ / Lc -104.3 | 15.71 ✓ / Lc 92.6 |
| `color-border-inverse` | `color-bg-inverse` | UI ≥ 3 | 16.36 ✓ / Lc -104.3 | 15.71 ✓ / Lc 92.6 | 16.36 ✓ / Lc -104.3 | 15.71 ✓ / Lc 92.6 |
| `color-text-on-accent` | `color-action-primary-bg` | text ≥ 4.5 (HC ≥ 7) | 6.73 ✓ / Lc -86.5 | 8.48 ✓ / Lc 59.3 | 13.05 ✓ / Lc -100.9 | 15.80 ✓ / Lc 93 |
| `color-action-destructive-text` | `color-action-destructive-bg` | text ≥ 4.5 (HC ≥ 7) | 5.27 ✓ / Lc -79.4 | 6.72 ✓ / Lc 49.5 | 13.91 ✓ / Lc -101.4 | 15.56 ✓ / Lc 92 |
| `color-action-secondary-text` | `color-action-secondary-bg` | text ≥ 4.5 (HC ≥ 7) | 16.36 ✓ / Lc 102.1 | 14.05 ✓ / Lc -92.2 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-text-on-accent` | `color-action-primary-bg-hover` | text ≥ 4.5 (HC ≥ 7) | 7.98 ✓ / Lc -90.7 | 10.05 ✓ / Lc 67.4 | 16.36 ✓ / Lc -104.3 | 9.85 ✓ / Lc 66.3 |
| `color-action-destructive-text` | `color-action-destructive-bg-hover` | text ≥ 4.5 (HC ≥ 7) | 6.51 ✓ / Lc -85 | 8.13 ✓ / Lc 57.5 | 16.36 ✓ / Lc -104.3 | 9.85 ✓ / Lc 66.3 |
| `color-action-secondary-text` | `color-action-secondary-bg-hover` | text ≥ 4.5 (HC ≥ 7) | 13.85 ✓ / Lc 91 | 13.07 ✓ / Lc -91.3 | 14.63 ✓ / Lc 94.5 | 14.05 ✓ / Lc -92.2 |
| `color-text-on-accent` | `color-action-primary-bg-active` | text ≥ 4.5 (HC ≥ 7) | 13.05 ✓ / Lc -100.9 | 10.91 ✓ / Lc 71.6 | 16.36 ✓ / Lc -104.3 | 9.85 ✓ / Lc 66.3 |
| `color-action-destructive-text` | `color-action-destructive-bg-active` | text ≥ 4.5 (HC ≥ 7) | 13.91 ✓ / Lc -101.4 | 10.12 ✓ / Lc 67.9 | 16.36 ✓ / Lc -104.3 | 9.85 ✓ / Lc 66.3 |
| `color-action-secondary-text` | `color-action-secondary-bg-active` | text ≥ 4.5 (HC ≥ 7) | 12.85 ✓ / Lc 86.3 | 11.96 ✓ / Lc -90.1 | 13.85 ✓ / Lc 91 | 13.07 ✓ / Lc -91.3 |
| `color-action-ghost-text` | `color-action-ghost-bg` | text ≥ 4.5 (HC ≥ 7) | 15.64 ✓ / Lc 99 | 15.71 ✓ / Lc -93.3 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-action-ghost-text` | `color-action-ghost-bg-hover` | text ≥ 4.5 (HC ≥ 7) | 13.85 ✓ / Lc 91 | 13.07 ✓ / Lc -91.3 | 14.63 ✓ / Lc 94.5 | 14.05 ✓ / Lc -92.2 |
| `color-action-ghost-text` | `color-action-ghost-bg-active` | text ≥ 4.5 (HC ≥ 7) | 12.85 ✓ / Lc 86.3 | 11.96 ✓ / Lc -90.1 | 13.85 ✓ / Lc 91 | 13.07 ✓ / Lc -91.3 |
| `color-action-secondary-border` | `color-bg-surface` | UI ≥ 3 | 4.65 ✓ / Lc 71.5 | 4.55 ✓ / Lc -33.7 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-feedback-success-text` | `color-feedback-success-bg` | text ≥ 4.5 (HC ≥ 7) | 5.91 ✓ / Lc 75.5 | 8.72 ✓ / Lc -68.2 | 12.94 ✓ / Lc 97.6 | 16.00 ✓ / Lc -94.6 |
| `color-feedback-success-text` | `color-bg-surface` | text ≥ 4.5 (HC ≥ 7) | 6.29 ✓ / Lc 79.8 | 10.40 ✓ / Lc -70.4 | 12.94 ✓ / Lc 97.6 | 16.00 ✓ / Lc -94.6 |
| `color-feedback-success-icon` | `color-feedback-success-bg` | UI ≥ 3 | 4.26 ✓ / Lc 65.8 | 5.99 ✓ / Lc -49.4 | 12.94 ✓ / Lc 97.6 | 10.95 ✓ / Lc -70.9 |
| `color-feedback-success-icon` | `color-bg-surface` | UI ≥ 3 | 4.53 ✓ / Lc 70 | 7.14 ✓ / Lc -51.7 | 12.94 ✓ / Lc 97.6 | 10.95 ✓ / Lc -70.9 |
| `color-feedback-warning-text` | `color-feedback-warning-bg` | text ≥ 4.5 (HC ≥ 7) | 12.59 ✓ / Lc 93.6 | 8.43 ✓ / Lc -65.2 | 13.54 ✓ / Lc 98.6 | 15.57 ✓ / Lc -92.7 |
| `color-feedback-warning-text` | `color-bg-surface` | text ≥ 4.5 (HC ≥ 7) | 13.54 ✓ / Lc 98.6 | 9.79 ✓ / Lc -67.1 | 13.54 ✓ / Lc 98.6 | 15.57 ✓ / Lc -92.7 |
| `color-feedback-warning-icon` | `color-feedback-warning-bg` | UI ≥ 3 | 6.35 ✓ / Lc 77.2 | 5.65 ✓ / Lc -46.1 | 13.54 ✓ / Lc 98.6 | 10.31 ✓ / Lc -67.6 |
| `color-feedback-warning-icon` | `color-bg-surface` | UI ≥ 3 | 6.83 ✓ / Lc 82.2 | 6.56 ✓ / Lc -48 | 13.54 ✓ / Lc 98.6 | 10.31 ✓ / Lc -67.6 |
| `color-feedback-danger-text` | `color-feedback-danger-bg` | text ≥ 4.5 (HC ≥ 7) | 6.75 ✓ / Lc 77.8 | 8.35 ✓ / Lc -64.4 | 13.91 ✓ / Lc 98.4 | 15.56 ✓ / Lc -92.7 |
| `color-feedback-danger-text` | `color-bg-surface` | text ≥ 4.5 (HC ≥ 7) | 7.27 ✓ / Lc 82.9 | 9.61 ✓ / Lc -66.2 | 13.91 ✓ / Lc 98.4 | 15.56 ✓ / Lc -92.7 |
| `color-feedback-danger-icon` | `color-feedback-danger-bg` | UI ≥ 3 | 4.90 ✓ / Lc 69.2 | 5.55 ✓ / Lc -45.2 | 13.91 ✓ / Lc 98.4 | 10.12 ✓ / Lc -66.7 |
| `color-feedback-danger-icon` | `color-bg-surface` | UI ≥ 3 | 5.27 ✓ / Lc 74.2 | 6.38 ✓ / Lc -47 | 13.91 ✓ / Lc 98.4 | 10.12 ✓ / Lc -66.7 |
| `color-feedback-info-text` | `color-feedback-info-bg` | text ≥ 4.5 (HC ≥ 7) | 6.24 ✓ / Lc 76.8 | 8.57 ✓ / Lc -66.5 | 13.31 ✓ / Lc 98.1 | 15.78 ✓ / Lc -93.6 |
| `color-feedback-info-text` | `color-bg-surface` | text ≥ 4.5 (HC ≥ 7) | 6.67 ✓ / Lc 81.3 | 10.05 ✓ / Lc -68.5 | 13.31 ✓ / Lc 98.1 | 15.78 ✓ / Lc -93.6 |
| `color-feedback-info-icon` | `color-feedback-info-bg` | UI ≥ 3 | 4.53 ✓ / Lc 67.7 | 5.78 ✓ / Lc -47.4 | 13.31 ✓ / Lc 98.1 | 10.59 ✓ / Lc -69 |
| `color-feedback-info-icon` | `color-bg-surface` | UI ≥ 3 | 4.83 ✓ / Lc 72.2 | 6.78 ✓ / Lc -49.4 | 13.31 ✓ / Lc 98.1 | 10.59 ✓ / Lc -69 |
| `color-border-strong` | `color-bg-canvas` | UI ≥ 3 | 4.45 ✓ / Lc 68.4 | 4.80 ✓ / Lc -34.2 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-border-control-hover` | `color-bg-canvas` | UI ≥ 3 | 6.81 ✓ / Lc 80.7 | 6.09 ✓ / Lc -43 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-border-focus` | `color-bg-canvas` | UI ≥ 3 | 6.43 ✓ / Lc 78.6 | 10.05 ✓ / Lc -66.2 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-border-selected` | `color-bg-canvas` | UI ≥ 3 | 6.43 ✓ / Lc 78.6 | 8.48 ✓ / Lc -57.6 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-border-strong` | `color-bg-surface` | UI ≥ 3 | 4.65 ✓ / Lc 71.5 | 4.55 ✓ / Lc -33.7 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-border-control-hover` | `color-bg-surface` | UI ≥ 3 | 7.12 ✓ / Lc 83.7 | 5.78 ✓ / Lc -42.5 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-border-focus` | `color-bg-surface` | UI ≥ 3 | 6.73 ✓ / Lc 81.7 | 9.54 ✓ / Lc -65.7 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-border-selected` | `color-bg-surface` | UI ≥ 3 | 6.73 ✓ / Lc 81.7 | 8.04 ✓ / Lc -57.1 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-border-strong` | `color-bg-surface-sunken` | UI ≥ 3 | 4.16 ✓ / Lc 63.9 | 4.80 ✓ / Lc -34.2 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-border-control-hover` | `color-bg-surface-sunken` | UI ≥ 3 | 6.37 ✓ / Lc 76.2 | 6.09 ✓ / Lc -43 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-border-focus` | `color-bg-surface-sunken` | UI ≥ 3 | 6.02 ✓ / Lc 74.1 | 10.05 ✓ / Lc -66.2 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-border-selected` | `color-bg-surface-sunken` | UI ≥ 3 | 6.02 ✓ / Lc 74.1 | 8.48 ✓ / Lc -57.6 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-border-strong` | `color-bg-overlay` | UI ≥ 3 | 4.65 ✓ / Lc 71.5 | 3.99 ✓ / Lc -32.1 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-border-control-hover` | `color-bg-overlay` | UI ≥ 3 | 7.12 ✓ / Lc 83.7 | 5.07 ✓ / Lc -41 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-border-focus` | `color-bg-overlay` | UI ≥ 3 | 6.73 ✓ / Lc 81.7 | 8.36 ✓ / Lc -64.1 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-border-selected` | `color-bg-overlay` | UI ≥ 3 | 6.73 ✓ / Lc 81.7 | 7.05 ✓ / Lc -55.5 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-focus-ring` | `color-focus-ring-inner` | UI ≥ 3 | 6.73 ✓ / Lc 81.7 | 9.54 ✓ / Lc -65.7 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-signature-text` | `color-bg-surface` | large ≥ 3 (HC ≥ 4.5) | 5.94 ✓ / Lc 78.6 | 11.77 ✓ / Lc -77.5 | 11.57 ✓ / Lc 95.5 | 15.96 ✓ / Lc -94.4 |
| `color-signature-text` | `color-bg-canvas` | large ≥ 3 (HC ≥ 4.5) | 5.68 ✓ / Lc 75.6 | 12.40 ✓ / Lc -78 | 11.57 ✓ / Lc 95.5 | 15.96 ✓ / Lc -94.4 |
| `color-signature-on-fill` | `color-signature-fill` | text ≥ 4.5 (HC ≥ 7) | 8.36 ✓ / Lc 62.8 | 10.15 ✓ / Lc 67.9 | 8.36 ✓ / Lc 62.8 | 10.15 ✓ / Lc 67.9 |
| `color-text-primary` | `color-highlight` | text ≥ 4.5 (HC ≥ 7) | 13.39 ✓ / Lc 88.8 | 10.34 ✓ / Lc -87.7 | 12.38 ✓ / Lc 84.1 | 10.34 ✓ / Lc -87.7 |
| `color-text-primary` | `color-selection` | text ≥ 4.5 (HC ≥ 7) | 11.71 ✓ / Lc 80.8 | 8.67 ✓ / Lc -84.1 | 13.00 ✓ / Lc 87 | 11.50 ✓ / Lc -89.4 |
| `color-dataviz-label` | `color-bg-surface` | text ≥ 4.5 (HC ≥ 7) | 5.74 ✓ / Lc 77.8 | 5.78 ✓ / Lc -42.5 | 7.12 ✓ / Lc 83.7 | 9.85 ✓ / Lc -65 |
| `color-dataviz-axis` | `color-bg-surface` | UI ≥ 3 | 4.65 ✓ / Lc 71.5 | 4.55 ✓ / Lc -33.7 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-dataviz-cat-1` | `color-bg-surface` | UI ≥ 3 | 5.68 ✓ / Lc 77 | 7.49 ✓ / Lc -53.8 | 5.68 ✓ / Lc 77 | 7.89 ✓ / Lc -54.3 |
| `color-dataviz-cat-2` | `color-bg-surface` | UI ≥ 3 | 3.14 ✓ / Lc 57.5 | 10.34 ✓ / Lc -70.1 | 3.14 ✓ / Lc 57.5 | 10.90 ✓ / Lc -70.6 |
| `color-dataviz-cat-3` | `color-bg-surface` | UI ≥ 3 | 3.86 ✓ / Lc 64.7 | 10.48 ✓ / Lc -70.8 | 3.86 ✓ / Lc 64.7 | 11.04 ✓ / Lc -71.3 |
| `color-dataviz-cat-4` | `color-bg-surface` | UI ≥ 3 | 9.29 ✓ / Lc 90 | 4.71 ✓ / Lc -35.4 | 9.29 ✓ / Lc 90 | 4.97 ✓ / Lc -35.9 |
| `color-dataviz-cat-5` | `color-bg-surface` | UI ≥ 3 | 9.64 ✓ / Lc 90.7 | 4.78 ✓ / Lc -35.5 | 9.64 ✓ / Lc 90.7 | 5.03 ✓ / Lc -36.1 |
| `color-dataviz-cat-6` | `color-bg-surface` | UI ≥ 3 | 5.11 ✓ / Lc 73.4 | 6.88 ✓ / Lc -50.1 | 5.11 ✓ / Lc 73.4 | 7.25 ✓ / Lc -50.6 |
| `color-dataviz-cat-7` | `color-bg-surface` | UI ≥ 3 | 3.83 ✓ / Lc 65 | 10.49 ✓ / Lc -70.8 | 3.83 ✓ / Lc 65 | 11.05 ✓ / Lc -71.3 |
| `color-dataviz-cat-8` | `color-bg-surface` | UI ≥ 3 | 4.20 ✓ / Lc 67.7 | 4.78 ✓ / Lc -35.5 | 4.20 ✓ / Lc 67.7 | 5.04 ✓ / Lc -36 |
| `color-dataviz-div-1` | `color-bg-surface` | UI ≥ 3 | 7.29 ✓ / Lc 83.7 | 9.78 ✓ / Lc -67 | 7.29 ✓ / Lc 83.7 | 10.31 ✓ / Lc -67.5 |
| `color-dataviz-div-7` | `color-bg-surface` | UI ≥ 3 | 4.97 ✓ / Lc 73 | 10.13 ✓ / Lc -69 | 4.97 ✓ / Lc 73 | 10.68 ✓ / Lc -69.5 |
| `color-text-disabled` | `color-bg-surface` | disabled (exempt) | 2.62 / Lc 50.5 | 2.65 / Lc -17.4 | 4.65 / Lc 71.5 | 4.80 / Lc -34.2 |
| `color-action-disabled-text` | `color-action-disabled-bg` | disabled (exempt) | 2.34 / Lc 43 | 2.49 / Lc -16.8 | 4.65 / Lc 71.5 | 4.80 / Lc -34.2 |
| `color-action-disabled-border` | `color-bg-surface` | disabled (exempt) | 1.38 / Lc 18.5 | 1.41 / Lc 0 | 4.65 / Lc 71.5 | 4.80 / Lc -34.2 |
| `color-action-primary-text` | `color-action-primary-bg` | text ≥ 4.5 (HC ≥ 7) | 6.73 ✓ / Lc -86.5 | 8.48 ✓ / Lc 59.3 | 13.05 ✓ / Lc -100.9 | 15.80 ✓ / Lc 93 |
| `color-action-primary-text` | `color-action-primary-bg-hover` | text ≥ 4.5 (HC ≥ 7) | 7.98 ✓ / Lc -90.7 | 10.05 ✓ / Lc 67.4 | 16.36 ✓ / Lc -104.3 | 9.85 ✓ / Lc 66.3 |
| `color-action-primary-text` | `color-action-primary-bg-active` | text ≥ 4.5 (HC ≥ 7) | 13.05 ✓ / Lc -100.9 | 10.91 ✓ / Lc 71.6 | 16.36 ✓ / Lc -104.3 | 9.85 ✓ / Lc 66.3 |
| `color-feedback-success-border` | `color-feedback-success-bg` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 1.91 ✓ / Lc 34.6 | 1.91 ✓ / Lc -11.8 | 12.94 ✓ / Lc 97.6 | 10.95 ✓ / Lc -70.9 |
| `color-feedback-success-border` | `color-bg-surface` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 2.03 ✓ / Lc 38.9 | 2.27 ✓ / Lc -14 | 12.94 ✓ / Lc 97.6 | 10.95 ✓ / Lc -70.9 |
| `color-feedback-warning-border` | `color-feedback-warning-bg` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 2.04 ✓ / Lc 37.4 | 1.83 ✓ / Lc -10.5 | 13.54 ✓ / Lc 98.6 | 10.31 ✓ / Lc -67.6 |
| `color-feedback-warning-border` | `color-bg-surface` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 2.19 ✓ / Lc 42.4 | 2.13 ✓ / Lc -12.4 | 13.54 ✓ / Lc 98.6 | 10.31 ✓ / Lc -67.6 |
| `color-feedback-danger-border` | `color-feedback-danger-bg` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 2.10 ✓ / Lc 38.7 | 1.81 ✓ / Lc -10.3 | 13.91 ✓ / Lc 98.4 | 10.12 ✓ / Lc -66.7 |
| `color-feedback-danger-border` | `color-bg-surface` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 2.26 ✓ / Lc 43.7 | 2.08 ✓ / Lc -12.1 | 13.91 ✓ / Lc 98.4 | 10.12 ✓ / Lc -66.7 |
| `color-feedback-info-border` | `color-feedback-info-bg` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 1.99 ✓ / Lc 36.4 | 1.87 ✓ / Lc -11 | 13.31 ✓ / Lc 98.1 | 10.59 ✓ / Lc -69 |
| `color-feedback-info-border` | `color-bg-surface` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 2.12 ✓ / Lc 40.9 | 2.19 ✓ / Lc -13 | 13.31 ✓ / Lc 98.1 | 10.59 ✓ / Lc -69 |
| `color-accent-subtle-border` | `color-accent-subtle` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 1.42 ✓ / Lc 18.4 | 1.90 ✓ / Lc -11.4 | 12.94 ✓ / Lc 97.3 | 12.74 ✓ / Lc -91.2 |
| `color-accent-subtle-border` | `color-bg-surface` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 1.65 ✓ / Lc 28.2 | 2.23 ✓ / Lc -13.4 | 13.05 ✓ / Lc 97.8 | 15.80 ✓ / Lc -93.8 |
| `color-border-default` | `color-bg-canvas` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 1.32 ✓ / Lc 15.4 | 1.49 ✓ / Lc 0 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-border-subtle` | `color-bg-canvas` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 1.22 ✓ / Lc 10.3 | 1.31 ✓ / Lc 0 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-border-default` | `color-bg-surface` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 1.38 ✓ / Lc 18.5 | 1.41 ✓ / Lc 0 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-border-subtle` | `color-bg-surface` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 1.27 ✓ / Lc 13.4 | 1.25 ✓ / Lc 0 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-border-overlay` | `color-bg-overlay` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 1.38 ✓ / Lc 18.5 | 1.24 ✓ / Lc 0 | 16.36 ✓ / Lc 102.1 | 15.71 ✓ / Lc -93.3 |
| `color-dataviz-grid` | `color-bg-surface` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 1.27 ✓ / Lc 13.4 | 1.25 ✓ / Lc 0 | 2.62 ✓ / Lc 50.5 | 2.79 ✓ / Lc -17.9 |

**Coverage.** Every `color-*` role is in the table above or exempt with a reason; the build fails on a role that is neither (content round 2, Codex P1-01). A pair of an exempt role may still be shown in the table; its ratio is then information, not a gate. Exempt roles:

| Role | Why it has no contrast pair |
| --- | --- |
| `color-scrim` | dims the page behind a modal; never a foreground and never the only cue (the dialog has its own surface and border) |
| `color-skeleton` | decorative loading placeholder: aria-hidden, the loading state is announced as text (role=status) |
| `color-dataviz-seq-1` | sequential ramp step: charts label values in text (color-dataviz-label); runViz gates the order and the distance of neighbouring steps (normal and 3 CVD simulations) |
| `color-dataviz-seq-2` | sequential ramp step: charts label values in text (color-dataviz-label); runViz gates the order and the distance of neighbouring steps (normal and 3 CVD simulations) |
| `color-dataviz-seq-3` | sequential ramp step: charts label values in text (color-dataviz-label); runViz gates the order and the distance of neighbouring steps (normal and 3 CVD simulations) |
| `color-dataviz-seq-4` | sequential ramp step: charts label values in text (color-dataviz-label); runViz gates the order and the distance of neighbouring steps (normal and 3 CVD simulations) |
| `color-dataviz-seq-5` | sequential ramp step: charts label values in text (color-dataviz-label); runViz gates the order and the distance of neighbouring steps (normal and 3 CVD simulations) |
| `color-dataviz-seq-6` | sequential ramp step: charts label values in text (color-dataviz-label); runViz gates the order and the distance of neighbouring steps (normal and 3 CVD simulations) |
| `color-dataviz-seq-7` | sequential ramp step: charts label values in text (color-dataviz-label); runViz gates the order and the distance of neighbouring steps (normal and 3 CVD simulations) |
| `color-dataviz-div-2` | diverging ramp middle step: values are labelled in text; the ramp ends (div-1, div-7) are checked as UI |
| `color-dataviz-div-3` | diverging ramp middle step: values are labelled in text; the ramp ends (div-1, div-7) are checked as UI |
| `color-dataviz-div-4` | diverging ramp middle step: values are labelled in text; the ramp ends (div-1, div-7) are checked as UI |
| `color-dataviz-div-5` | diverging ramp middle step: values are labelled in text; the ramp ends (div-1, div-7) are checked as UI |
| `color-dataviz-div-6` | diverging ramp middle step: values are labelled in text; the ramp ends (div-1, div-7) are checked as UI |
| `color-text-disabled` | label of a disabled control (WCAG 1.4.3 exempts inactive components); never used for information |
| `color-action-disabled-text` | label of a disabled control (WCAG 1.4.3 exempts inactive components); the reason is given in other text |
| `color-action-disabled-bg` | fill of a disabled control (WCAG 1.4.11 exempts inactive components) |
| `color-action-disabled-border` | edge of a disabled control (WCAG 1.4.11 exempts inactive components) |
