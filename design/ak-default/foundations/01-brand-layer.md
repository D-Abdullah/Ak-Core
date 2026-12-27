# Brand layer

A product makes AK Default its own with a **theme**: token values for colour, type and radius, a spacing, a highest motion level, and the motif on or off. Components, semantic token names, layouts and states stay identical. A theme never holds component CSS and has no other property; anything else is a change request to AK Default. If a component looks wrong in a theme, the theme is wrong or the component misses a token.

## Slots

| Slot | Default value | Where it lives | What you change |
| --- | --- | --- | --- |
| `brand.accent.hue` / `.chroma` | 208 / 0.085 (ink-teal) | `source/tokens/theme.ts` → `palette-accent-*` (light and dark ramps) | Hue and peak chroma. Keep the lightness ladder. |
| `brand.signature` | hue 82 / chroma 0.085 (champagne) | `palette-signature-*` | Hue and chroma. Use ≤3% of any screen. |
| `brand.neutral.temperature` | hue 70 / chroma ≤0.010 (warm graphite) | `palette-neutral-*` | Hue (warm 50–90, cool 230–260) and chroma (≤0.014). Never pure gray, never above 0.02. |
| `brand.typeface.display` | Fraunces ↔ Amiri | `type['font-display']` of the theme (`--font-display`) | A Latin + Arabic pair with matched contrast (high-contrast serif ↔ Naskh, or geometric sans ↔ Kufi-style sans). |
| `brand.typeface.text` | IBM Plex Sans ↔ IBM Plex Sans Arabic | `type['font-text']` of the theme (`--font-text`) | Prefer one superfamily covering both scripts. |
| `brand.typeface.mono` | IBM Plex Mono | `type['font-mono']` of the theme (`--font-mono`) | Any mono with tabular digits. |
| `brand.radius.personality` | refined (4 / 8 / 12) | `radius-control`, `radius-card`, `radius-dialog` | Each a length in px (`radius` of the theme), for example `sharp` (0/2/4), `refined` (4/8/12), `soft` (8/12/20) or `round` (9999/16/24). Pills stay `radius-full`, which a theme does not change. |
| `brand.spacing` | `regular` | `space-stack-*`, `space-section-*` | `compact`, `regular` or `generous`. Control heights and touch targets never change. |
| `brand.motion.level` | `standard` | `data-ak-motion` on the element of the theme, or on `<html>` | The highest level the product may use: `quiet`, `standard` or `expressive`. The page type can only lower it: Admin is always `quiet`, product pages and APP go up to `standard`, marketing pages up to `expressive`. |
| `brand.signature.motif` | `on` | `.ak-rule`, `.ak-marker` | `on` or `off` (`data-ak-motif="off"`). A different motif needs a change request. |

A brand changes the motion level, never single motion tokens. A product that uses only `quiet` has no signature moments.

## Swap procedure

1. Add one theme to `THEMES` in `source/tokens/theme.ts`: `colors`, `radius`, `type`, `spacing`, `motion`, `motif`.
2. Run `node source/build.ts`. It writes `exports/brands/<name>.css` and **fails** on an unknown property, on component CSS in any style sheet of that folder, and on any contrast failure in light, dark, hc or hc-dark. Never hand-edit generated files.
3. Re-validate (all must pass before a product ships its skin):
   - Contrast table: every row passes in light, dark, hc and hc-dark. Accent hues near yellow/orange usually need a darker step 9 and dark `color-text-on-accent` in light mode too.
   - Data-viz: if the new accent hue collides with a categorical color, re-run `node source/viz-solve.ts` (anchors series 1 to the accent) and paste its result into `VIZ`; the build proves ΔE ≥ 6 in all modes.
   - Type: new faces have real weights 400/500/600/700 in both scripts (no synthetic bold), Arabic marks don't clip at the Arabic line heights, x-height ratio is close to the old pair (else adjust the `-ar` sizes), tabular digits exist.
   - Metrics: control heights and touch targets unchanged; icon stroke still reads at 1.5px with the new text weight.
   - Motion: reduced-motion fallbacks still apply.
4. Rebuild the cover and the re-skin demo; review both themes side by side.

## Use a theme

Load `exports/ak-default.css`, then the style sheet of the theme, and write its attributes on `<html>` (or on the area that carries the brand):

```html
<html data-ak-brand="demo-forest" data-ak-motion="quiet" data-ak-motif="off">
```

The first lines of each style sheet in `exports/brands/` name the attributes of that theme.

## Demo themes

Both are fictional test brands and never ship. The ReskinDemo card shows them beside AK Default.

| Theme | Colour and corners | Headline | Spacing | Motion | Motif |
| --- | --- | --- | --- | --- | --- |
| `demo-aubergine` | Aubergine and dusty rose, soft corners | Fraunces and Amiri | `generous` | `expressive` | `on` |
| `demo-forest` | Forest green and amber, sharp corners | The text face, weight 600 | `compact` | `quiet` | `off` |
