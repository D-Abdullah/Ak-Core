# Token contract for AK Default 2.0

Status: `PLANNED`. Nothing in this table exists yet. The names are fixed now, so that the tasks of wave 1 can work at the same time. A task adds a name together with its first use, because the build fails on a token that nothing uses.

Sources: [ADR-0022](../../../../docs/adr/ADR-0022-ak-default-typefaces.md), [ADR-0023](../../../../docs/adr/ADR-0023-ak-default-motion-and-chart-tokens.md) (also the start values), [CR-031](../../../../docs/change-requests/CR-031-ak-default-2.0-scope.md) 3.4 to 3.8, [plan](../../../../ai/waves/ak-default-2.0-plan.md) T1.1 to T1.7. **chosen here** = the sources leave the name open.

| Name | Kind | Meaning | Task | File | Source |
| --- | --- | --- | --- | --- | --- |
| `motion-duration-route` | token | Duration of a route change | T1.2 | `tokens/motion.ts` | ADR-0023 |
| `motion-duration-reveal` | token | Duration of a section reveal | T1.2 | `tokens/motion.ts` | ADR-0023 |
| `motion-duration-signature` | token | Duration of a signature moment | T1.2 | `tokens/motion.ts` | ADR-0023 |
| `motion-distance-enter` | token | Movement of small enters | T1.2 | `tokens/motion.ts` | ADR-0023 |
| `motion-distance-overlay` | token | Movement of overlays | T1.2 | `tokens/motion.ts` | ADR-0023 |
| `motion-distance-reveal` | token | Movement of section reveals | T1.2 | `tokens/motion.ts` | ADR-0023 |
| `motion-easing-signature` | token | Easing of a signature moment | T1.2 | `tokens/motion.ts` | ADR-0023 |
| `data-ak-motion="quiet\|standard\|expressive"` | attribute | Motion level of a page or an area. The level changes the values of the `motion-*` tokens; it adds no names per level | T1.2 | `tokens/motion.ts` | ADR-0023 |
| `motion` | DTCG modifier | The same three levels in the resolver | T1.2 | `tokens/motion.ts` | ADR-0023 |
| `.ak-reveal`, `.ak-stagger` | class | A section, or the items of a list, come in with the scroll | T1.2 | `css/motion*.css` | chosen in T1.2 |
| `data-ak-play="load"` | attribute | A reveal or stagger plays once, by time | T1.2 | `css/motion*.css` | chosen in T1.2 |
| `data-ak-signature="<id>"` | attribute | Marks one of the three signature moments | T1.2 | `tokens/motion.ts` | chosen in T1.2 |
| `chart-line-width-default` | token | Data line | T1.3 | `tokens/chart.ts` | ADR-0023 |
| `chart-line-width-emphasis` | token | Line of the series that matters | T1.3 | `tokens/chart.ts` | ADR-0023 |
| `chart-point-size` | token | Point on a line | T1.3 | `tokens/chart.ts` | ADR-0023 |
| `chart-bar-radius` | token | Outer corners of a bar | T1.3 | `tokens/chart.ts` | ADR-0023 |
| `chart-bar-gap` | token | Gap between bars | T1.3 | `tokens/chart.ts` | ADR-0023 |
| `chart-area-opacity` | token | Fill under a line | T1.3 | `tokens/chart.ts` | ADR-0023 |
| `chart-grid-width` | token | Grid lines | T1.3 | `tokens/chart.ts` | ADR-0023 |
| `chart-height` | token | Default plot height | T1.3 | `tokens/chart.ts` | ADR-0023 |
| `brand.spacing` = `compact`, `regular`, `generous` | brand slot | Scales `space-stack-*` and `space-section-*` only; default `regular` | T1.4 | `tokens/theme.ts` | Values: CR-031 3.8; name chosen here |
| `brand.motion.level` = `quiet`, `standard`, `expressive` | brand slot | Highest motion level that the product may use. Replaces `brand.motion.personality` | T1.4 | `tokens/theme.ts` | Values: CR-031 3.8; name chosen here |
| `brand.signature.motif` = `on`, `off` | brand slot | Hairlines and markers; default `on`. The slot exists, its values are new | T1.4 | `tokens/theme.ts` | CR-031 3.8 |
| `data-ak-motif="off"` | attribute | Switches the motif off on the brand element | T1.4 | `tokens/theme.ts` | chosen here |
| `text-scale` | token | Factor on every type size, set by the visitor's text size; 1 by default | T1.6 | `tokens/preferences.ts` | chosen here |
| `data-ak-pref-text="large\|larger"` | attribute | The visitor's text size, on `<html>`. Absent = the default size | T1.6 | `tokens/preferences.ts` | chosen here |
| `data-ak-pref-motion="reduce"` | attribute | The visitor asks for less motion, on `<html>`. Same effect as `prefers-reduced-motion`; wins over `data-ak-motion`. Absent = the system setting | T1.6 | `tokens/preferences.ts` | chosen here |
| `data-ak-pref-contrast="more"` | attribute | The visitor asks for more contrast, on `<html>`. Same effect as `prefers-contrast: more`. Absent = the system setting | T1.6 | `tokens/preferences.ts` | chosen here |
| `ak-preferences` | storage key | Where the browser keeps the three choices | T1.6 | `tokens/preferences.ts` | chosen here |

## No new names

- **Type (T1.1, `tokens/type.ts`):** the families and the `--font-*`, `--type-*` and `--font-size-*` names stay; only values change (ADR-0022).
- **Existing motion and chart names** stay: `motion-duration-enter`, `motion-duration-overlay`, `color-dataviz-*`, `size-dash-length`, `size-dash-gap`. Nothing is deprecated (ADR-0023).
- **Theme spacing:** a theme changes the values of existing `space-*` tokens.
- **Container queries (T1.6)** use the `bp-*` values.
- **Illustrations (T1.7)** use the existing colour tokens and `size-stroke-icon`.
- **T1.5** adds checks, no tokens.

## Rules

- No name may be the beginning of another one (`chart-line-width` cannot exist beside `chart-line-width-default`), because a DTCG path is a token or a group, never both.
- The name `text-scale` is not `font-size-scale`, because the build reads `font-size-<style>` as a type style.
- The attributes `data-ak-pref-*` can only ask for more than the system setting, never for less; so there is no value that switches a system setting off.
- A new kind of token (distances, `chart-*`, the `motion` modifier, `text-scale`) also needs its place in `tokens.json`, DTCG, the Expo theme and `token-map.csv`. That code is in `source/build.ts`: send the request to the owner of the engine files.
- A change to a name in this table is agreed with the integrator first.
