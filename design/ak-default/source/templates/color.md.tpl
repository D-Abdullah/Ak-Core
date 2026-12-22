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

{{RAMPS}}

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

{{VIZ}}

## Contrast table

WCAG 2.x ratio (✓ = meets the requirement for that mode) and APCA Lc (advisory). Requirements: text 4.5:1 (HC modes 7:1); large text 3:1 (HC 4.5:1); UI components, control borders, focus rings and chart marks 3:1; separators (container and feedback borders, dividers, chart grid lines) at least 1.2:1 so they never vanish into their background (an AK Default floor, ASSUMPTION: WCAG 1.4.11 does not require 3:1 for borders that do not identify a control). Generated on every build; any ✗ fails the build.

{{CONTRAST}}

**Coverage.** Every `color-*` role is in the table above or exempt with a reason; the build fails on a role that is neither (content round 2, Codex P1-01). A pair of an exempt role may still be shown in the table; its ratio is then information, not a gate. Exempt roles:

{{CONTRAST_EXEMPT}}
