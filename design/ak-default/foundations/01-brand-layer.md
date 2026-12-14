# Brand layer

A product re-skins AK Default by replacing the slots below — and nothing else. Components, semantic token names, layouts and states stay identical. If a product needs to change a component to look right, the brand layer is wrong, or the component is missing a token: fix that instead.

## Slots

| Slot | Default value | Where it lives | What you change |
| --- | --- | --- | --- |
| `brand.accent.hue` / `.chroma` | 208 / 0.085 (ink-teal) | `source/model.ts` → `palette-accent-*` (light and dark ramps) | Hue and peak chroma. Keep the lightness ladder. |
| `brand.signature` | hue 82 / chroma 0.085 (champagne) | `palette-signature-*` | Hue and chroma. Use ≤3% of any screen. |
| `brand.neutral.temperature` | hue 70 / chroma ≤0.010 (warm graphite) | `palette-neutral-*` | Hue (warm 50–90, cool 230–260) and chroma (≤0.014). Never pure gray, never above 0.02. |
| `brand.typeface.display` | Fraunces ↔ Amiri | `type.families.display` | A Latin + Arabic pair with matched contrast (high-contrast serif ↔ Naskh, or geometric sans ↔ Kufi-style sans). |
| `brand.typeface.text` | IBM Plex Sans ↔ IBM Plex Sans Arabic | `type.families.text` | Prefer one superfamily covering both scripts. |
| `brand.typeface.mono` | IBM Plex Mono | `type.families.mono` | Any mono with tabular digits. |
| `brand.radius.personality` | refined (4 / 8 / 12 / full) | `radius-control`, `radius-card`, `radius-dialog` | One of: `sharp` (0/2/4), `refined` (4/8/12), `soft` (8/12/20), `round` (full / 16 / 24). |
| `brand.motion.personality` | calm-precise | `easing-*`, `duration-*`, `motion-*` | One of: `calm-precise`, `brisk` (−25% durations), `expressive` (+25%, `easing-emphasized` on enters; still no bounce in Admin). |
| `brand.signature.motif` | hairline rules + numbered markers | `.ak-rule`, `.ak-marker`, `overline` | A motif derived from the product's logo (a curve, a notch, a dot). Used only to structure long pages and covers. |

## Swap procedure

1. Change only the slot values in `BRAND` in `source/model.ts` (the only hand-edited source).
2. Regenerate with `node source/build.ts` (Node ≥ 22.18, no dependencies). It rewrites `tokens.json`, `tokens.css`, `components/bundle.css`, `exports/**` and the generated tables, and **fails** on any contrast, CVD, tier or raw-value violation. Never hand-edit generated files.
3. Re-validate (all must pass before a product ships its skin):
   - Contrast table: every row passes in light, dark, hc and hc-dark. Accent hues near yellow/orange usually need a darker step 9 and dark `color-text-on-accent` in light mode too.
   - Data-viz: if the new accent hue collides with a categorical color, re-run `node source/viz-solve.ts` (anchors series 1 to the accent) and paste its result into `VIZ`; the build proves ΔE ≥ 6 in all modes.
   - Type: new faces have real weights 400/500/600/700 in both scripts (no synthetic bold), Arabic marks don't clip at the Arabic line heights, x-height ratio is close to the old pair (else adjust the `-ar` sizes), tabular digits exist.
   - Metrics: control heights and touch targets unchanged; icon stroke still reads at 1.5px with the new text weight.
   - Motion: reduced-motion fallbacks still apply.
4. Rebuild the cover and the re-skin demo; review both themes side by side.

## Re-skin demo

APPROVED (ReskinDemo card, Batch 1): the same component sheet rendered in AK Default and in an alternative brand (deep aubergine accent + dusty-rose signature, cool neutral, `soft` radius) to prove components do not change. The demo brand's primitives pass the same contrast gate in all four modes (`exports/brands/demo-aubergine.css`).
