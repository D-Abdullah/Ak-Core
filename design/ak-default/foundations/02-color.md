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

WCAG 2.x ratio (✓ = meets the requirement for that mode). Requirements: text 4.5:1 (HC modes 7:1); large text 3:1 (HC modes 7:1); UI components, control borders, focus rings and chart marks 3:1; separators (container and feedback borders, dividers, chart grid lines) at least 1.2:1 so they never vanish into their background (an AK Default floor, ASSUMPTION: WCAG 1.4.11 does not require 3:1 for borders that do not identify a control). Generated on every build; any ✗ fails the build.

| Foreground | Background | Requirement | Light | Dark | HC | HC dark |
| --- | --- | --- | --- | --- | --- | --- |
| `color-text-primary` | `color-bg-canvas` | text ≥ 4.5 (HC ≥ 7) | 15.64 ✓ | 15.71 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-text-primary` | `color-bg-surface` | text ≥ 4.5 (HC ≥ 7) | 16.36 ✓ | 14.91 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-text-primary` | `color-bg-surface-raised` | text ≥ 4.5 (HC ≥ 7) | 16.36 ✓ | 14.05 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-text-primary` | `color-bg-surface-sunken` | text ≥ 4.5 (HC ≥ 7) | 14.63 ✓ | 15.71 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-text-primary` | `color-bg-overlay` | text ≥ 4.5 (HC ≥ 7) | 16.36 ✓ | 13.07 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-text-secondary` | `color-bg-canvas` | text ≥ 4.5 (HC ≥ 7) | 6.81 ✓ | 9.85 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-text-secondary` | `color-bg-surface` | text ≥ 4.5 (HC ≥ 7) | 7.12 ✓ | 9.35 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-text-secondary` | `color-bg-surface-raised` | text ≥ 4.5 (HC ≥ 7) | 7.12 ✓ | 8.81 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-text-secondary` | `color-bg-surface-sunken` | text ≥ 4.5 (HC ≥ 7) | 6.37 ✓ | 9.85 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-text-secondary` | `color-bg-overlay` | text ≥ 4.5 (HC ≥ 7) | 7.12 ✓ | 8.20 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-text-muted` | `color-bg-canvas` | text ≥ 4.5 (HC ≥ 7) | 5.49 ✓ | 6.09 ✓ | 7.12 ✓ | 9.85 ✓ |
| `color-text-muted` | `color-bg-surface` | text ≥ 4.5 (HC ≥ 7) | 5.74 ✓ | 5.78 ✓ | 7.12 ✓ | 9.85 ✓ |
| `color-text-muted` | `color-bg-surface-raised` | text ≥ 4.5 (HC ≥ 7) | 5.74 ✓ | 5.44 ✓ | 7.12 ✓ | 9.85 ✓ |
| `color-text-muted` | `color-bg-surface-sunken` | text ≥ 4.5 (HC ≥ 7) | 5.14 ✓ | 6.09 ✓ | 7.12 ✓ | 9.85 ✓ |
| `color-text-muted` | `color-bg-overlay` | text ≥ 4.5 (HC ≥ 7) | 5.74 ✓ | 5.07 ✓ | 7.12 ✓ | 9.85 ✓ |
| `color-text-link` | `color-bg-canvas` | text ≥ 4.5 (HC ≥ 7) | 8.33 ✓ | 10.91 ✓ | 13.05 ✓ | 15.80 ✓ |
| `color-text-link` | `color-bg-surface` | text ≥ 4.5 (HC ≥ 7) | 8.71 ✓ | 10.36 ✓ | 13.05 ✓ | 15.80 ✓ |
| `color-text-link` | `color-bg-surface-raised` | text ≥ 4.5 (HC ≥ 7) | 8.71 ✓ | 9.75 ✓ | 13.05 ✓ | 15.80 ✓ |
| `color-text-link` | `color-bg-surface-sunken` | text ≥ 4.5 (HC ≥ 7) | 7.79 ✓ | 10.91 ✓ | 13.05 ✓ | 15.80 ✓ |
| `color-text-link` | `color-bg-overlay` | text ≥ 4.5 (HC ≥ 7) | 8.71 ✓ | 9.08 ✓ | 13.05 ✓ | 15.80 ✓ |
| `color-text-link-hover` | `color-bg-canvas` | text ≥ 4.5 (HC ≥ 7) | 12.48 ✓ | 15.80 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-text-link-hover` | `color-bg-surface` | text ≥ 4.5 (HC ≥ 7) | 13.05 ✓ | 15.00 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-text-link-hover` | `color-bg-surface-raised` | text ≥ 4.5 (HC ≥ 7) | 13.05 ✓ | 14.13 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-text-link-hover` | `color-bg-surface-sunken` | text ≥ 4.5 (HC ≥ 7) | 11.67 ✓ | 15.80 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-text-link-hover` | `color-bg-overlay` | text ≥ 4.5 (HC ≥ 7) | 13.05 ✓ | 13.15 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-text-primary` | `color-bg-hover` | text ≥ 4.5 (HC ≥ 7) | 13.85 ✓ | 13.07 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-text-secondary` | `color-bg-hover` | text ≥ 4.5 (HC ≥ 7) | 6.03 ✓ | 8.20 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-text-muted` | `color-bg-hover` | text ≥ 4.5 (HC ≥ 7) | 4.86 ✓ | 5.07 ✓ | 7.12 ✓ | 9.85 ✓ |
| `color-text-primary` | `color-bg-selected` | text ≥ 4.5 (HC ≥ 7) | 14.13 ✓ | 12.66 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-text-secondary` | `color-bg-selected` | text ≥ 4.5 (HC ≥ 7) | 6.15 ✓ | 7.94 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-text-muted` | `color-bg-selected` | text ≥ 4.5 (HC ≥ 7) | 4.96 ✓ | 4.91 ✓ | 7.12 ✓ | 9.85 ✓ |
| `color-text-primary` | `color-accent-subtle` | text ≥ 4.5 (HC ≥ 7) | 14.13 ✓ | 12.66 ✓ | 16.22 ✓ | 12.66 ✓ |
| `color-text-secondary` | `color-accent-subtle` | text ≥ 4.5 (HC ≥ 7) | 6.15 ✓ | 7.94 ✓ | 16.22 ✓ | 12.66 ✓ |
| `color-text-muted` | `color-accent-subtle` | text ≥ 4.5 (HC ≥ 7) | 4.96 ✓ | 4.91 ✓ | 7.06 ✓ | 7.94 ✓ |
| `color-text-primary` | `color-bg-active` | text ≥ 4.5 (HC ≥ 7) | 12.85 ✓ | 11.96 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-text-secondary` | `color-bg-active` | text ≥ 4.5 (HC ≥ 7) | 5.59 ✓ | 7.50 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-text-muted` | `color-bg-active` | text ≥ 4.5 (HC ≥ 7) | 4.51 ✓ | 4.64 ✓ | 7.12 ✓ | 9.85 ✓ |
| `color-text-inverse` | `color-bg-inverse` | text ≥ 4.5 (HC ≥ 7) | 16.36 ✓ | 15.71 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-tooltip-text` | `color-tooltip-bg` | text ≥ 4.5 (HC ≥ 7) | 16.36 ✓ | 15.71 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-border-inverse` | `color-bg-inverse` | UI ≥ 3 | 16.36 ✓ | 15.71 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-text-on-accent` | `color-action-primary-bg` | text ≥ 4.5 (HC ≥ 7) | 6.73 ✓ | 8.48 ✓ | 13.05 ✓ | 15.80 ✓ |
| `color-action-destructive-text` | `color-action-destructive-bg` | text ≥ 4.5 (HC ≥ 7) | 5.27 ✓ | 6.72 ✓ | 13.91 ✓ | 15.56 ✓ |
| `color-action-secondary-text` | `color-action-secondary-bg` | text ≥ 4.5 (HC ≥ 7) | 16.36 ✓ | 14.05 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-text-on-accent` | `color-action-primary-bg-hover` | text ≥ 4.5 (HC ≥ 7) | 7.98 ✓ | 10.05 ✓ | 16.36 ✓ | 9.85 ✓ |
| `color-action-destructive-text` | `color-action-destructive-bg-hover` | text ≥ 4.5 (HC ≥ 7) | 6.51 ✓ | 8.13 ✓ | 16.36 ✓ | 9.85 ✓ |
| `color-action-secondary-text` | `color-action-secondary-bg-hover` | text ≥ 4.5 (HC ≥ 7) | 13.85 ✓ | 13.07 ✓ | 14.63 ✓ | 14.05 ✓ |
| `color-text-on-accent` | `color-action-primary-bg-active` | text ≥ 4.5 (HC ≥ 7) | 13.05 ✓ | 10.91 ✓ | 16.36 ✓ | 9.85 ✓ |
| `color-action-destructive-text` | `color-action-destructive-bg-active` | text ≥ 4.5 (HC ≥ 7) | 13.91 ✓ | 10.12 ✓ | 16.36 ✓ | 9.85 ✓ |
| `color-action-secondary-text` | `color-action-secondary-bg-active` | text ≥ 4.5 (HC ≥ 7) | 12.85 ✓ | 11.96 ✓ | 13.85 ✓ | 13.07 ✓ |
| `color-action-ghost-text` | `color-action-ghost-bg` | text ≥ 4.5 (HC ≥ 7) | 15.64 ✓ | 15.71 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-action-ghost-text` | `color-action-ghost-bg-hover` | text ≥ 4.5 (HC ≥ 7) | 13.85 ✓ | 13.07 ✓ | 14.63 ✓ | 14.05 ✓ |
| `color-action-ghost-text` | `color-action-ghost-bg-active` | text ≥ 4.5 (HC ≥ 7) | 12.85 ✓ | 11.96 ✓ | 13.85 ✓ | 13.07 ✓ |
| `color-action-secondary-border` | `color-bg-surface` | UI ≥ 3 | 4.65 ✓ | 4.55 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-feedback-success-text` | `color-feedback-success-bg` | text ≥ 4.5 (HC ≥ 7) | 5.91 ✓ | 8.72 ✓ | 12.94 ✓ | 16.00 ✓ |
| `color-feedback-success-text` | `color-bg-surface` | text ≥ 4.5 (HC ≥ 7) | 6.29 ✓ | 10.40 ✓ | 12.94 ✓ | 16.00 ✓ |
| `color-feedback-success-icon` | `color-feedback-success-bg` | UI ≥ 3 | 4.26 ✓ | 5.99 ✓ | 12.94 ✓ | 10.95 ✓ |
| `color-feedback-success-icon` | `color-bg-surface` | UI ≥ 3 | 4.53 ✓ | 7.14 ✓ | 12.94 ✓ | 10.95 ✓ |
| `color-feedback-warning-text` | `color-feedback-warning-bg` | text ≥ 4.5 (HC ≥ 7) | 12.59 ✓ | 8.43 ✓ | 13.54 ✓ | 15.57 ✓ |
| `color-feedback-warning-text` | `color-bg-surface` | text ≥ 4.5 (HC ≥ 7) | 13.54 ✓ | 9.79 ✓ | 13.54 ✓ | 15.57 ✓ |
| `color-feedback-warning-icon` | `color-feedback-warning-bg` | UI ≥ 3 | 6.35 ✓ | 5.65 ✓ | 13.54 ✓ | 10.31 ✓ |
| `color-feedback-warning-icon` | `color-bg-surface` | UI ≥ 3 | 6.83 ✓ | 6.56 ✓ | 13.54 ✓ | 10.31 ✓ |
| `color-feedback-danger-text` | `color-feedback-danger-bg` | text ≥ 4.5 (HC ≥ 7) | 6.75 ✓ | 8.35 ✓ | 13.91 ✓ | 15.56 ✓ |
| `color-feedback-danger-text` | `color-bg-surface` | text ≥ 4.5 (HC ≥ 7) | 7.27 ✓ | 9.61 ✓ | 13.91 ✓ | 15.56 ✓ |
| `color-feedback-danger-icon` | `color-feedback-danger-bg` | UI ≥ 3 | 4.90 ✓ | 5.55 ✓ | 13.91 ✓ | 10.12 ✓ |
| `color-feedback-danger-icon` | `color-bg-surface` | UI ≥ 3 | 5.27 ✓ | 6.38 ✓ | 13.91 ✓ | 10.12 ✓ |
| `color-feedback-info-text` | `color-feedback-info-bg` | text ≥ 4.5 (HC ≥ 7) | 6.24 ✓ | 8.57 ✓ | 13.31 ✓ | 15.78 ✓ |
| `color-feedback-info-text` | `color-bg-surface` | text ≥ 4.5 (HC ≥ 7) | 6.67 ✓ | 10.05 ✓ | 13.31 ✓ | 15.78 ✓ |
| `color-feedback-info-icon` | `color-feedback-info-bg` | UI ≥ 3 | 4.53 ✓ | 5.78 ✓ | 13.31 ✓ | 10.59 ✓ |
| `color-feedback-info-icon` | `color-bg-surface` | UI ≥ 3 | 4.83 ✓ | 6.78 ✓ | 13.31 ✓ | 10.59 ✓ |
| `color-border-strong` | `color-bg-canvas` | UI ≥ 3 | 4.45 ✓ | 4.80 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-border-control-hover` | `color-bg-canvas` | UI ≥ 3 | 6.81 ✓ | 6.09 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-border-focus` | `color-bg-canvas` | UI ≥ 3 | 6.43 ✓ | 10.05 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-border-selected` | `color-bg-canvas` | UI ≥ 3 | 6.43 ✓ | 8.48 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-border-strong` | `color-bg-surface` | UI ≥ 3 | 4.65 ✓ | 4.55 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-border-control-hover` | `color-bg-surface` | UI ≥ 3 | 7.12 ✓ | 5.78 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-border-focus` | `color-bg-surface` | UI ≥ 3 | 6.73 ✓ | 9.54 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-border-selected` | `color-bg-surface` | UI ≥ 3 | 6.73 ✓ | 8.04 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-border-strong` | `color-bg-surface-sunken` | UI ≥ 3 | 4.16 ✓ | 4.80 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-border-control-hover` | `color-bg-surface-sunken` | UI ≥ 3 | 6.37 ✓ | 6.09 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-border-focus` | `color-bg-surface-sunken` | UI ≥ 3 | 6.02 ✓ | 10.05 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-border-selected` | `color-bg-surface-sunken` | UI ≥ 3 | 6.02 ✓ | 8.48 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-border-strong` | `color-bg-overlay` | UI ≥ 3 | 4.65 ✓ | 3.99 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-border-control-hover` | `color-bg-overlay` | UI ≥ 3 | 7.12 ✓ | 5.07 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-border-focus` | `color-bg-overlay` | UI ≥ 3 | 6.73 ✓ | 8.36 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-border-selected` | `color-bg-overlay` | UI ≥ 3 | 6.73 ✓ | 7.05 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-focus-ring` | `color-focus-ring-inner` | UI ≥ 3 | 6.73 ✓ | 9.54 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-signature-text` | `color-bg-surface` | large ≥ 3 (HC ≥ 7) | 5.94 ✓ | 11.77 ✓ | 11.57 ✓ | 15.96 ✓ |
| `color-signature-text` | `color-bg-canvas` | large ≥ 3 (HC ≥ 7) | 5.68 ✓ | 12.40 ✓ | 11.57 ✓ | 15.96 ✓ |
| `color-signature-on-fill` | `color-signature-fill` | text ≥ 4.5 (HC ≥ 7) | 8.36 ✓ | 10.15 ✓ | 8.36 ✓ | 10.15 ✓ |
| `color-text-primary` | `color-highlight` | text ≥ 4.5 (HC ≥ 7) | 13.39 ✓ | 10.34 ✓ | 12.38 ✓ | 10.34 ✓ |
| `color-text-primary` | `color-selection` | text ≥ 4.5 (HC ≥ 7) | 11.71 ✓ | 8.67 ✓ | 13.00 ✓ | 11.50 ✓ |
| `color-dataviz-label` | `color-bg-surface` | text ≥ 4.5 (HC ≥ 7) | 5.74 ✓ | 5.78 ✓ | 7.12 ✓ | 9.85 ✓ |
| `color-dataviz-axis` | `color-bg-surface` | UI ≥ 3 | 4.65 ✓ | 4.55 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-dataviz-cat-1` | `color-bg-surface` | UI ≥ 3 | 5.68 ✓ | 7.49 ✓ | 5.68 ✓ | 7.89 ✓ |
| `color-dataviz-cat-2` | `color-bg-surface` | UI ≥ 3 | 3.14 ✓ | 10.34 ✓ | 3.14 ✓ | 10.90 ✓ |
| `color-dataviz-cat-3` | `color-bg-surface` | UI ≥ 3 | 3.86 ✓ | 10.48 ✓ | 3.86 ✓ | 11.04 ✓ |
| `color-dataviz-cat-4` | `color-bg-surface` | UI ≥ 3 | 9.29 ✓ | 4.71 ✓ | 9.29 ✓ | 4.97 ✓ |
| `color-dataviz-cat-5` | `color-bg-surface` | UI ≥ 3 | 9.64 ✓ | 4.78 ✓ | 9.64 ✓ | 5.03 ✓ |
| `color-dataviz-cat-6` | `color-bg-surface` | UI ≥ 3 | 5.11 ✓ | 6.88 ✓ | 5.11 ✓ | 7.25 ✓ |
| `color-dataviz-cat-7` | `color-bg-surface` | UI ≥ 3 | 3.83 ✓ | 10.49 ✓ | 3.83 ✓ | 11.05 ✓ |
| `color-dataviz-cat-8` | `color-bg-surface` | UI ≥ 3 | 4.20 ✓ | 4.78 ✓ | 4.20 ✓ | 5.04 ✓ |
| `color-dataviz-div-1` | `color-bg-surface` | UI ≥ 3 | 7.29 ✓ | 9.78 ✓ | 7.29 ✓ | 10.31 ✓ |
| `color-dataviz-div-7` | `color-bg-surface` | UI ≥ 3 | 4.97 ✓ | 10.13 ✓ | 4.97 ✓ | 10.68 ✓ |
| `color-text-disabled` | `color-bg-surface` | disabled (exempt) | 2.62 | 2.65 | 4.65 | 4.80 |
| `color-action-disabled-text` | `color-action-disabled-bg` | disabled (exempt) | 2.34 | 2.49 | 4.65 | 4.80 |
| `color-action-disabled-border` | `color-bg-surface` | disabled (exempt) | 1.38 | 1.41 | 4.65 | 4.80 |
| `color-action-primary-text` | `color-action-primary-bg` | text ≥ 4.5 (HC ≥ 7) | 6.73 ✓ | 8.48 ✓ | 13.05 ✓ | 15.80 ✓ |
| `color-action-primary-text` | `color-action-primary-bg-hover` | text ≥ 4.5 (HC ≥ 7) | 7.98 ✓ | 10.05 ✓ | 16.36 ✓ | 9.85 ✓ |
| `color-action-primary-text` | `color-action-primary-bg-active` | text ≥ 4.5 (HC ≥ 7) | 13.05 ✓ | 10.91 ✓ | 16.36 ✓ | 9.85 ✓ |
| `color-feedback-success-border` | `color-feedback-success-bg` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 1.91 ✓ | 1.91 ✓ | 12.94 ✓ | 10.95 ✓ |
| `color-feedback-success-border` | `color-bg-surface` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 2.03 ✓ | 2.27 ✓ | 12.94 ✓ | 10.95 ✓ |
| `color-feedback-warning-border` | `color-feedback-warning-bg` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 2.04 ✓ | 1.83 ✓ | 13.54 ✓ | 10.31 ✓ |
| `color-feedback-warning-border` | `color-bg-surface` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 2.19 ✓ | 2.13 ✓ | 13.54 ✓ | 10.31 ✓ |
| `color-feedback-danger-border` | `color-feedback-danger-bg` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 2.10 ✓ | 1.81 ✓ | 13.91 ✓ | 10.12 ✓ |
| `color-feedback-danger-border` | `color-bg-surface` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 2.26 ✓ | 2.08 ✓ | 13.91 ✓ | 10.12 ✓ |
| `color-feedback-info-border` | `color-feedback-info-bg` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 1.99 ✓ | 1.87 ✓ | 13.31 ✓ | 10.59 ✓ |
| `color-feedback-info-border` | `color-bg-surface` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 2.12 ✓ | 2.19 ✓ | 13.31 ✓ | 10.59 ✓ |
| `color-accent-subtle-border` | `color-accent-subtle` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 1.42 ✓ | 1.90 ✓ | 12.94 ✓ | 12.74 ✓ |
| `color-accent-subtle-border` | `color-bg-surface` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 1.65 ✓ | 2.23 ✓ | 13.05 ✓ | 15.80 ✓ |
| `color-border-default` | `color-bg-canvas` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 1.32 ✓ | 1.49 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-border-subtle` | `color-bg-canvas` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 1.22 ✓ | 1.31 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-border-default` | `color-bg-surface` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 1.38 ✓ | 1.41 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-border-subtle` | `color-bg-surface` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 1.27 ✓ | 1.25 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-border-overlay` | `color-bg-overlay` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 1.38 ✓ | 1.24 ✓ | 16.36 ✓ | 15.71 ✓ |
| `color-dataviz-grid` | `color-bg-surface` | separator ≥ 1.2 (AK Default floor, ASSUMPTION) | 1.27 ✓ | 1.25 ✓ | 2.62 ✓ | 2.79 ✓ |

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
