# Space, size and layout

## Space

4px base. Primitive steps `space-0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128, 160` (px). Components use the semantic aliases (in DTCG they are true aliases of the primitives):

| Alias | Values | Use |
| --- | --- | --- |
| `space-inset-xs…xl` | 4 · 8 · 16 · 24 · 32 | Padding inside an element. |
| `space-stack-xs…3xl` | 4 · 8 · 16 · 24 · 32 · 48 · 64 | Vertical gap between siblings. |
| `space-inline-xs…xl` | 4 · 8 · 12 · 16 · 24 | Horizontal gap between siblings (logical). |
| `space-section-sm/md/lg` | 40→64 · 56→96 · 72→160 (fluid) | Web vertical rhythm between page sections. |

Common misuse: `space-section-*` inside Admin (too airy — use `space-stack-2xl/3xl`); stacking padding on nested cards (inner card uses one step less inset).

## Density

Three densities (DS-11). APP is always touch (48px controls): `data-ak-density` on or inside an `app` element is ignored. On Web and Admin `data-ak-density` on any element wins; otherwise the platform decides: `admin` → compact, `web` → default, and both touch below 768px (D-10 round-3 review fixes, DT3-02; the QA runner asserts every platform × density). Components read only these variables, never the raw sizes.

| Variable | compact (Admin) | default (Web) | touch (APP, mobile Web) | Use |
| --- | --- | --- | --- | --- |
| `--density-control-height` | 32px | 40px | 48px | Height of buttons, fields, selects. |
| `--density-control-padding-inline` | 12px | 16px | 20px | Inline padding inside controls. |
| `--density-control-gap` | 6px | 8px | 8px | Icon ↔ label gap inside controls. |
| `--density-icon-size` | 16px | 20px | 24px | Icon size inside controls and list rows. |
| `--density-row-height` | 36px | 48px | 56px | Table and list row height. |
| `--density-stack` | 12px | 16px | 16px | Vertical gap between form fields. |
| `--density-inset` | 12px | 16px | 16px | Card and cell padding. |
| `--density-text-body` | 14px | 16px | 16px | Body text size (Admin uses body-sm metrics). |

Admin also steps type down one level: body copy `body-sm`, page title `heading-lg`, section `heading-md`, card `heading-sm`. At < 768px Admin switches to touch targets. `--size-control` (0.1.0 helper) is deprecated → `--density-control-height`; removed in 0.4.0.

## Size

Icons 16 / 20 / 24 / 32 (`size-icon-sm…xl`), 1.5px stroke (`size-stroke-icon`). Touch minimum `size-target-touch` (44px): on a coarse pointer, at touch density and on Web and Admin below 768px (whatever `data-ak-density` says), every standalone control grows its own box to 44px, and in APP to `size-control-touch` (48px) (the touch-target layer in `components.css`, driven by `--ak-hit`); links inside running text are exempt (WCAG 2.5.8 inline exception), a link on its own uses `data-standalone`. Pointer minimum `size-target-pointer` (24px, every platform): with a fine pointer it is the floor of the small controls: checkboxes, switches, ratings, tabs, segmented options, slider tracks and thumbs, chip remove buttons, table sort and group buttons, links in tables, link buttons, TopNav links, and standalone, breadcrumb, footer, error-summary and source links. Both minimums hold for width and height. Exception: in a calendar the day takes the full height; its width is a seventh of the calendar, so with page margins of 16 px it is less than 48 px wide on a screen narrower than about 370 px, for example 40.8 px at 320 px, and 38.2 px in the preview cards, whose panel has its own margin (an exception of the target rule that the owner accepted, PD-039; the typed field beside it is the full-size way to enter the date). Buttons, fields and navigation items follow the control height of the density. Grow hit areas with padding, never by scaling glyphs.

## Radius and borders

`radius-control` 4 · `radius-card` 8 · `radius-dialog` 12 · `radius-pill` full (refined). Nested corners: inner radius = outer radius − padding, minimum `radius-xs`. Borders: hairline and default 1px (fineness comes from lightness, not sub-pixels); `border-width-control` 1px (2px in HC modes); `border-width-strong` 2px; focus = 2px gap (`focus-ring-offset`) + 2px ring (`border-width-focus`).

## Elevation

Use the semantic names: `elevation-raised` (hover cards, sticky headers), `elevation-overlay` (menus, popovers, toasts), `elevation-dialog` (dialogs, drawers, sheets), `elevation-palette` (command palette). Cards are flat (`elevation-0` + `color-border-default`). Dark mode relies on lighter surfaces; HC modes have no shadows.

## Layout

| Breakpoint | Min width | Columns | Gutter | Margin |
| --- | --- | --- | --- | --- |
| base | 0 (360, 390 tested) | 4 | 16 | 20 |
| `bp-md` | 768 | 8 | 24 | 32 |
| `bp-lg` | 1024 | 12 | 24 | 48 |
| `bp-xl` | 1280 | 12 | 24 | 48 |
| `bp-2xl` | 1440 | 12 | 32 | 80 |
| `bp-3xl` | 1920 | 12 | 32 | 80 (content stays capped) |

Custom properties cannot be used inside `@media`; breakpoints are also exported as TS constants (`exports/expo/theme.ts` → `breakpoints`) for code. Prefer container queries for components; media queries only for page shells.

Containers: `container-prose` 68ch, `container-prose-ar` 36rem, `container-content` 1200px, `container-wide` 1440px, `container-full`. No horizontal scroll at 360px; reflow at 320 CSS px.

Z-index layers: `z-base` 0 · `z-raised` 1 · `z-sticky` 100 · `z-dropdown` 1000 · `z-overlay` 1100 · `z-modal` 1200 · `z-popover` 1300 · `z-toast` 1400 · `z-tooltip` 1500. Native top-layer elements (`<dialog>`, `popover`) need no z-index.

Opacity is for media and skeletons only. Blur is Web-only decoration over a ≥ 92% opaque fill; it turns off under `prefers-reduced-transparency` and in HC modes.
