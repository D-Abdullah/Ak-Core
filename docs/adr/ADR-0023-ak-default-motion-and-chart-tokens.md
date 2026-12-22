# ADR-0023: Token names for motion and charts in AK Default 2.0

Status: accepted by the owner on 2026-12-22 (PD-077) · Date: 2026-12-20
Deciders: owner (decides), Claude (draft) · Related: CR-031 (Q5), D-RD-437, D-RD-492, D-RD-499, D-RD-500, `AK-CORE.md` 14.4, ADR-0024

## Context and problem

2.0 adds three motion levels and tokens for chart shapes. AK Default 1.x already has names in both areas:

- Motion: `duration-*`, `easing-*`, `spring-*`, and the semantic `motion-duration-*`, `motion-easing-*`, `motion-stagger`.
- Charts: the colours `color-dataviz-cat-*`, `-seq-*`, `-div-*`, `-grid`, `-axis`, `-label`, and the sizes `size-chart`, `size-dash-length`, `size-dash-gap`.

Products and the Expo theme read these names. Two naming rules apply: the three tiers, and the DTCG rule that a path node is a token or a group, never both (`AK-CORE.md` 14.4).

## Decision drivers

Existing users keep working; names say the role, not the value; one name in CSS, DTCG and Expo; no name that only one library understands.

## Considered options

- **A. Extend.** Keep every name and add what is missing.
- **B. Rename to one family each.** `color-dataviz-*` becomes `chart-color-*`, and `duration-*` and `easing-*` become `motion-*`, with aliases.

Only two options are serious, so there is no weighted matrix (`AK-CORE.md` 7.3). B gives tidier names, but it renames 25 chart colours (8 + 7 + 7 + 3) and all motion primitives, and it doubles the names in every export until 3.0.0. Users gain no new ability from that.

## Decision

Proposed: **option A**. Values below are starting points; batch 1 tunes them. Every new token gets a real user in the same batch, because an unused token fails the build.

**Motion level** is a modifier, like density, not a token. The theme names the highest level and the page type limits it (CR-031, 3.8). It is set with `data-ak-motion="quiet|standard|expressive"` and, in DTCG, with a resolver modifier named `motion`. The levels change the values of these semantic tokens:

| Token | `quiet` | `standard` | `expressive` | Use |
|---|---|---|---|---|
| `motion-duration-enter` (exists) | 120 ms | 200 ms | 200 ms | Small enters |
| `motion-duration-overlay` (exists) | 200 ms | 320 ms | 320 ms | Dialog, drawer, sheet |
| `motion-duration-route` (new) | 120 ms | 320 ms | 600 ms | Route change |
| `motion-duration-reveal` (new) | 0 ms | 320 ms | 480 ms | Section reveal |
| `motion-duration-signature` (new) | 0 ms | 480 ms | 600 ms | The signature moments |
| `motion-distance-enter` (new) | 0 px | 8 px | 8 px | Movement of small enters |
| `motion-distance-overlay` (new) | 8 px | 8 px | 8 px | Movement of overlays |
| `motion-distance-reveal` (new) | 0 px | 8 px | 24 px | Movement of reveals |
| `motion-easing-signature` (new) | `easing-standard` | `easing-emphasized` | `easing-emphasized` | Signature moments |

Durations refer to the existing `duration-*` primitives. Reduced motion overrides every level: distances and movement durations become 0.

**Chart shape tokens** form a new component group `chart-*`:

| Token | Start value | Use |
|---|---|---|
| `chart-line-width-default` | 2 px | Data line |
| `chart-line-width-emphasis` | 3 px | The series that matters |
| `chart-point-size` | 8 px | Point on a line |
| `chart-bar-radius` | `radius-xs` | Outer bar corners |
| `chart-bar-gap` | `space-4` | Gap between bars |
| `chart-area-opacity` | 0.16 | Fill under a line |
| `chart-grid-width` | `border-width-hairline` | Grid lines |
| `chart-height` | `size-chart` | Default plot height |

In DTCG each hyphen-separated part is one path level (`chart.line.width.default`, `chart.line.width.emphasis`), so no name in this table may be the beginning of another one.

Chart colours stay `color-dataviz-*`. `size-dash-length` and `size-dash-gap` stay as they are.

**Deprecated names.** None of the tokens above replaces an old one. The brand slot `brand.motion.personality` is replaced by the level (mapping in CR-031, 3.8).

## Consequences

- **Positive:** no product has to change a token name; the migration guide stays short.
- **Negative:** two words stay in use, `dataviz` for colour and `chart` for shape. The foundation page must explain this.
- **Risk:** existing `motion-*` tokens now depend on the level. In `standard` the existing `motion-*` tokens equal the values of 1.x, but Admin defaults to `quiet` and gets shorter motion. The foundation page of 1.x also names `duration-page` (600 ms) for routes and `duration-deliberate` (480 ms) for the hero reveal; no component uses them. At `standard` the new route and reveal tokens are shorter (320 ms). The migration guide says all this, and batch 1 updates the template of `foundations/05-motion.md`.
- **Reversal cost:** two-way door until 2.0.0 is released. After that, a name can only be removed in 3.0.0.

## Fitness functions guarding this decision

- The build fails when a token is nested under another token, when a token is unused, or when an alias has no row in *Deprecations*.
- QA reads the computed value of every `motion-*` token for each level, with and without reduced motion.
- `exports/token-map.csv` holds every new name with a key that resolves.

## Follow-ups and review date

**Revisit when** CR-RD-11 decides a different motion model, when a later DTCG version defines chart or motion names, or when 3.0.0 is planned.
