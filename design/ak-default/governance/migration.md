# Migration notes: 0.11.0 → 0.15.0 → 1.0.0

> **Renumbered on 2026-12-08 (AK-PREP, D-08):** the internal history 1.0.0-rc.1…1.4.0 is now 0.1.0…0.15.0 (1.0.0 → 0.11.0, 1.0.1 → 0.11.1, 1.1.0 → 0.12.0, 1.1.1 → 0.12.1, 1.2.0 → 0.13.0, 1.2.1 → 0.13.1, 1.3.0 → 0.14.0, 1.4.0 → 0.15.0; full table in `governance/governance.md`). The rows below use the new numbers; "rc only" means a pre-release before 0.11.0 (old 1.0.0-rc.N = 0.N.0).

For teams that adopted 0.11.0 (AK-Core `libs/shared/design-tokens`, Angular wrappers, Expo theme). Every change below is additive unless it says **Action**. Rows marked "rc only" shipped inside 0.11.0 (Batch 8 QA); they matter only if you built from a release candidate (0.1.0–0.10.0).

## Tokens

| Change | Since | Action |
| --- | --- | --- |
| `tokens.css` is inside `@layer ak.tokens` | 0.11.1 | Load order stays the same; local overrides outside a layer still win |
| `--font-weight-{display,regular,medium,semibold,bold}`, `--line-height-{none,tight,snug,normal,relaxed,arabic}` | 0.13.0 | Use them instead of raw numbers; the build fails on raw values |
| `--type-<style>-{size,line-height,weight,tracking}` and `-ar` variants | 0.14.0 | Type classes read these; restyle a type style by overriding its tokens, not the class |
| `card-bg` maps to `color-bg-surface-raised` (no visual change); `.ak-card` reads `--card-bg` / `--card-border` | 0.11.1 | None, unless you overrode `--card-bg` |
| Read-only fields use `--color-border-strong` | 0.11.1 | None |
| z-index scale used by overlays and the FAB dock; exit motion through `data-closing` + `--motion-duration-exit` | 0.12.0 | **Action:** set `data-closing`, wait for `animationend`, then remove overlays |
| `--motion-duration-exit` is 0 ms under reduced motion | 0.12.1 | None |
| `--bp-xs` (400px), `--bp-sm` (480px) | 0.13.0 | In CSS write `{bp-md-down}` placeholders only inside this repo; products read `breakpoints` from `exports/expo/theme.ts` or the DTCG set |
| Semantic motion tokens alias primitives (`--motion-duration-enter: var(--duration-base)`) | 0.13.0 | None |
| Demo brand block follows system dark, `prefers-contrast` and forced colors | 0.12.1 | **Action:** regenerate client brand files from `exports/brands/demo-aubergine.css` |

## Components

| Change | Since | Action |
| --- | --- | --- |
| TabBar (web) is `<nav>` + `aria-current="page"`, not a tablist | 0.11.0 (rc only) | **Action:** drop `role="tablist"`/`role="tab"` in wrappers |
| Calendar day selection lives on the `<td aria-selected>`; day buttons have no role | 0.11.0 (rc only) | **Action:** update the DatePicker wrapper |
| Every table scroll region: `tabindex="0" role="region" aria-label` | 0.11.0 (rc only) | **Action:** add to the Table/DataGrid wrappers |
| MultiSelect: decorative `.ak-check__box`, footer outside the listbox | 0.11.0 (rc only) | **Action:** update the wrapper markup |
| Selected plain table rows use `data-selected`, not `aria-selected` (only grids use `aria-selected`) | 0.11.1 | **Action:** update Table wrappers |
| Sidebar collapse button keeps one label and toggles `aria-expanded` | 0.11.1 | **Action:** update the Sidebar wrapper |
| DatePicker field has `aria-controls` pointing to the popup | 0.11.1 | **Action:** add it in the wrapper |
| Admin switches to touch density below 768 px | 0.11.1 | None (CSS); do not hard-code compact density in Admin pages |
| CommandPalette results are grouped (`role="group"` + label); shortcut hints are `aria-hidden` | 0.14.0 | **Action:** update the palette wrapper |
| Divider and Spinner cards | 0.14.0 | Use `.ak-divider` / `.ak-spinner` + `.ak-loading`; spinner owner carries `aria-busy` and a status message |
| Layout primitives `.ak-stack`, `.ak-cluster`, `.ak-card-grid` | 0.12.1 | Use them in templates instead of page-specific CSS |
| PricingTable phone layout `.ak-plans` | 0.13.0 | **Action:** render the plan cards next to the table (CSS shows one per width) |
| State templates: Admin list, Admin detail, booking, APP | 0.12.0–0.13.0 | Implement every state per DS-48 |

## Content and locale

| Change | Since | Action |
| --- | --- | --- |
| Glossary and fixture sheet (`foundations/09`, `10`) | 0.12.0 | Copy and demo data come only from these (DS-49) |
| Arabic product buttons use the verbal noun | 0.12.1 | **Action:** rename imperative buttons (ادفع → دفع) |
| Glossary renames: Retry now → Try again, Delete booking → Cancel booking, Pending → In review, Reset → Clear filters, Deposit → First payment | 0.12.0–0.12.1 | **Action:** rename in product copy; the build gate rejects the old terms in previews |
| English: en-GB formatting, 12-hour clock, US spelling | 0.13.1 | **Action:** format through `exports/locale/format.ts` |

## QA

`qa/` holds the reproducible checks (`npm run all` = build, strict typecheck, QA runner; Node ≥ 22.18, `npm ci` with the committed lock file). Add `qa/github-actions.example.yml` to AK-Core CI. Treat new findings outside `qa/accepted.json` as release blockers (DS-47).

## 0.15.0

| Change | Before | After | Action |
| --- | --- | --- | --- |
| Expo theme colour keys | `colors.hcDark` | `colors['hc-dark']` (keyed by `Mode`, so `colors[mode]` type-checks) | Replace `colors.hcDark` with `colors['hc-dark']` |
| Table sort button | no minimum height | `min-block-size: var(--size-target-pointer)` | None (CSS only) |
| Expo `textStyle()` | size, line height, weight, tracking | also `fontFamily` (through the provider's `font` resolver) and `writingDirection` | Pass `font` to `AkThemeProvider` if your loader registers per-weight names |
| Expo theme exports | — | `fontFamiliesAr`, `borderWidth` | None (additive) |
| Angular `akButton` | `(click)` | `(pressed)` output that never fires while busy | Bind `(pressed)` where `busy` is used |
| Angular `AkDialogs.confirm()` | role on the component host | role, `aria-modal` and name on the CDK container; buttons destructive first, safe action focused | None for callers |
| Expo `AkButton` | busy announced as disabled; disabled by opacity | busy only; disabled uses the `action.disabled` colour roles | Update tests that expect `disabled` while busy |
| Expo `AkTextField` | error in the hint | error in the accessible name ("label, error") and announced | Update test selectors that match the exact name |
| Angular toast close | "Close notification", text "×" | "Dismiss notification", sprite icon `#ak-icon-close` | Inline `exports/icons/sprite.svg` once in the host document |
| `.ak-scrim` | — | scrim class for non-native dialogs (`--color-scrim`) | None (additive) |
| Expo `fontFamiliesAr.mono` | — | IBM Plex Mono (ids and codes are Latin) | None |

## 0.15.0 → 1.0.0

1.0.0 is the first stable public version (D-08). It is 0.15.0 plus the D-10 fixes of rounds 0–3 (round 0: clean-environment QA; rounds 1–3: fixes of the independent review rounds 1–3; round 4: re-review of the round-3 fixes). *Correction (round 1, DT-01):* an earlier version of this section said only version strings change; that was wrong once round 0 changed component CSS. The table lists every change a consumer can see.

| Change | Before | After | Action |
| --- | --- | --- | --- |
| Version strings (`tokens.json` `meta.semver`, file headers in `exports/`, DTCG `$description`, `platforms/*/package.json`) | `1.4.0` (now called 0.15.0) | `1.0.0` | None, unless your tooling compares the version string; treat 1.0.0 as newer than every 0.x and than the old 1.4.0 label |
| Truncation CSS (`.ak-chip > span`, `.ak-topnav__brand`) | `overflow: hidden` + ellipsis | `overflow-x: clip; overflow-y: visible`, `white-space: nowrap`, `min-inline-size: 0` (the ellipsis now really shows in flex items) | None (CSS only). Give a chip label `title="<full value>"` and keep the full value in the remove button name |
| List text (`.ak-list__text > *`) and file names (`.ak-file__name > *`) | single-line ellipsis | wrap (`overflow-wrap: anywhere`); nothing is cut off | Check fixed-height rows in your product; let them grow |
| Card guidance | "truncate long titles at 2 lines" (no CSS existed) | long titles wrap | Remove any line clamp you added for cards |
| Grid tracks of `.ak-field`, `.ak-combobox`, `.ak-popover`, `.ak-list__text`, `.ak-file__name` | implicit `auto` column | `minmax(0, 1fr)` | None (CSS only); long values no longer widen the field |
| Chip remove button (`.ak-chip > button`) | 20 × 20 px | 24 × 24 px (`--size-target-pointer`), 44 px hit area on touch density | Check chip heights in tight layouts |
| Error-summary links (`.ak-errsum a`) | inline | `inline-flex`, at least 24 px high | None (CSS only) |
| Dialog, toast entrance; TopNav chevron | animate under reduced motion too | animate only with `prefers-reduced-motion: no-preference` | None |
| Indeterminate progress | sweep left to right in both directions | mirrored under `dir="rtl"` | None |
| Toast layout below 480 px | text squeezed beside the actions | a text action moves under the message | None (CSS only) |
| DataGridAdvanced (`.ak-grid[data-frozen="2"]`) | no scroll padding; two frozen columns on phones | `scroll-padding` on the wrapping `.ak-table-wrap` for frozen columns and the sticky header; `--ak-grid-col2`; only the first column frozen below 768 px | Wrap the grid in `.ak-table-wrap` (as in the card) so the padding applies |
| Forced colours | menu-item focus, current page, selected day, current nav item drawn with shadow/background only | Highlight outline or `SelectedItem` / `SelectedItemText` | None |
| New tokens | — | `--size-otp-digits` (6ch), `--size-dash-length` (4px), `--size-dash-gap` (3px) | None (additive) |
| `.ak-popover`, `.ak-filterpanel` max size | `min(100%, 100vw - 32px)` | `100%`; `calc(100% - 32px)` when it is a `[popover]` (top layer) | None (CSS only) |
| Expo `theme.ts` `size` | `underlineOffset: null`, `otpTracking: null` | removed from `size`; new `sizeRelative = { underlineOffset: { value: 0.18, unit: 'em' }, otpTracking: { value: 0.6, unit: 'em' }, otpDigits: { value: 6, unit: 'ch' } }` | Read `sizeRelative.*.value × fontSize` instead of `size.underlineOffset` / `size.otpTracking` |
| DTCG `size.otp.digits` | — | `$type: number` with `com.ak-core` extension `{ css: '6ch', unit: 'ch' }` | Code generators must handle the `ch` unit like `em` |
| Brand layers (`exports/brands/*.css`) | elevation and light scrim tinted from the default neutral | re-emitted from the brand's own `palette-neutral-12` | Regenerate your brand layer with the build |
| Angular `akButton` | busy blocked only `(pressed)`; a plain `(click)` could still run | a capture listener blocks every click handler while busy; `onClick()` method removed | Remove calls to `onClick()`; `(pressed)` and `(click)` both stay blocked while busy |
| Angular ids (`akId`) | module-level counter | root `AkIds` service (per application; SSR and hydration agree); `akId()` must run in an injection context | Call `akId()` in field initializers or constructors only |
| Expo `AkButton`, `AkCheckbox`, `AkSwitch` | `minHeight` 48 only | `minHeight` and `minWidth` 48 | Check layouts that relied on narrower buttons |
| Build lint (`node source/build.ts`) | missed `var()` fallbacks, ch/vw/vh, angles, most named colours, physical left/right | fails on them | Fix your own preview templates if they used them |
| `qa/accepted.json` | `page`, `mode`, `maxNodes` optional | `page` and `mode` required; `maxNodes` for horizontal-scroll, contrast and clipping; `detail` pattern for clipping; unused entries fail a full run | Rewrite local entries in the scoped form |
| Component statuses (`foundations/06-component-inventory.md`, prompt digest) | Batch 8 "IMPLEMENTED (1.0.0)"; "everything else PLANNED" | Batch 8 "APPROVED (0.15.0)" like Batches 1–7; no PLANNED rows | None |
| DTCG `size.sidebar` / CSS `--size-sidebar` / Expo `size.sidebar` (round 2, decision 1) | `size.sidebar` was a token with a child token `size.sidebar.rail` | `size.sidebar.expanded` (`--size-sidebar-expanded`, Expo `size.sidebarExpanded`); `size.sidebar.rail` unchanged; no DTCG token has children | **Action:** rename `--size-sidebar` → `--size-sidebar-expanded` and the DTCG path `size.sidebar` → `size.sidebar.expanded` in generated code and overrides |
| `exports/token-map.csv` `ts_key` | `theme.<path>` keys that mostly did not exist in `theme.ts` | the real key (`colors[mode].bg.canvas`, `space.s4`, `density[density].rowHeight` …); empty for web-only tokens; the build checks every key | **Action:** regenerate any mapping read from the old column |
| Count badge on filter buttons (round 2, decision 2) | accent fill | neutral `.ak-badge` (no tone); README rule 5 unchanged | **Action:** drop `data-tone="accent"` from filter-count badges |
| Chip bar action (decision 3) | "Clear all" / "مسح الكل" | "Clear filters" / "مسح عوامل التصفية" | **Action:** rename in product copy |
| Prompt digest (decision 4) | "Rules (must follow)", imperative | "Rules of the system", descriptive; same content | None; paste it as reference data |
| `.ak-status` without `data-tone` | plain text (no colours defined) | neutral pill (`data-tone="neutral"` is the same) | None (CSS only) |
| Chips at touch density | 24 px button + 44 px `::after` hit area (overlapped wrapped rows) | chip 44 px tall, remove button 44 × 44 px at the chip end | Check chip rows in APP layouts |
| DataGridAdvanced frozen columns | `min-inline-size` 200 + 120 px (grew with content) | exact 160 + 200 px (128 px below 768 px), content wraps; header row exactly `--density-row-height`; scroll padding adds the ring | **Action:** move the active cell with `focus({ preventScroll: true })` + `scrollIntoView({ block: 'nearest', inline: 'nearest' })` |
| Sidebar rail | counts hidden; tooltip not specified | counts as corner badges; name in a Tooltip with `data-placement="inline-end"` (aria-hidden) | **Action:** add the rail tooltip in the Sidebar wrapper |
| Forced colours | `.ak-control` child input and wrapper both outlined; card ring on the link; skeletons invisible | one outline on the wrapper / card; skeletons in GrayText | None (CSS only) |
| Toast, CodeBlock header, sheets | physical 4-value / 3-value padding (Toast and CodeBlock wrong side in RTL) | logical longhands | None (CSS only) |
| Angular `ak-checkbox` hint | `aria-hidden`, referenced by `aria-describedby` | not hidden; input named by `aria-labelledby` (label text) and described by the hint | None for callers; update tests that read the accessible name |
| Build lint, QA runner | per-line lint; one density | declaration lint (colour keywords everywhere, left/right keywords, asymmetric shorthands, translate without RTL twin); QA at three densities with touch and APP checks | Mark intentional physical declarations with `/* ak-lint: physical <reason> */` |
| Touch targets on Web and Admin (round 3, decision 1) | 44 px only in APP and at touch density for a few parts; sm buttons, links, tabs, nav items 24–40 px on mobile Web | `--ak-hit` touch-target layer: every standalone control is at least 44 px on a coarse pointer, at touch density, on Web/Admin below 768 px and in APP; rows and lists grow | Check touch layouts (taller action rows, wider breadcrumb and footer links); **Action:** give links that stand on their own `data-standalone` (inline links in running text stay exempt) |
| Standalone links in Accordion, Password, SectionHeader, CtaBand, Hero, FeatureGrid, VideoShell, ConsentBanner, DescriptionList (round 3) | plain `.ak-link` (underlined) | `.ak-link[data-standalone]` (underline on hover, 44 px on touch) | **Action:** same change in product markup |
| Count badges in the current Sidebar item and the TabBar (round 3, decision 2) | `data-tone="accent"` | neutral `.ak-badge`; the accent Badge is for attention outside navigation and counts under README rule 5 | **Action:** drop `data-tone="accent"` from navigation counts |
| Sidebar rail (round 3) | could shrink below 64 px in a flex row | `flex-shrink: 0`; rail padding shrinks so 44 px items fit | None (CSS only) |
| QA runner touch check (round 3) | 44 px check inside APP only; rule `app-touch-target-size` | every surface, touch density and coarse pointer; rule `touch-target-size` | Rename the rule in your own `qa/accepted.json` entries |
| Density on APP (round 3 review, decision 1, DT3-02) | `data-ak-density` on `<html>` also switched APP surfaces (compact APP possible) | APP is always touch density (48px controls); `data-ak-density` applies to Web and Admin only and wins there, also below 768px | **Action:** remove `data-ak-density` from APP surfaces; nothing to do on Web/Admin |
| Standalone links `.ak-link[data-standalone]` (decision 2, DD3-01) | no underline at rest (round 3) | hairline underline at rest, strong underline on hover | None (CSS only) |
| Slider (decision 3, DD3-02) | 20px thumb was the only target; track taps did nothing; typed alternative only in the guideline | thumb hit box `max(20px, --ak-hit)` with the disc inside it; a single slider takes taps on the whole track; range track taps move the nearer thumb (component script); `.ak-slider__typed` Minimum/Maximum fields | **Action:** render the typed fields under range sliders and port the tap/sync behaviour into the Slider wrapper |
| Prompt digest header (decision 4, Codex P2-05) | "descriptive, no instructions" | "normative design rules" (requirements for the designed product, not orders to the reading agent); rule 6 lists every touch context | None; paste it as before |
| `.ak-control` box sizing (DD3-09) | `content-box`: fields 2px taller than buttons | `border-box`: fields, buttons and chips in a row are equally tall; inputs, selects, buttons, field actions and the phone country span the border (negative block margin) | Check custom children of `.ak-control` that set their own height |
| Field actions `.ak-control__action`, chip remove `.ak-chip > button` (DD3-04) | 44px only at touch density, in APP and on a coarse pointer (not on mobile Web) | sized by `--ak-hit` in every touch context; `.ak-control__action` is `border-box`, 8px larger than the icon | None (CSS only) |
| Calendar `.ak-cal` width (DD3-04) | 7 × control height (40px days on a coarse pointer) | 7 × `max(control height, --ak-hit)` | None (CSS only); below about 340px the days shrink with the popover |
| Neutral `.ak-badge`, TabBar badge (DD3-07) | no outline (invisible pill in HC); TabBar badge drawn over the icon | inset ring in `color-border-subtle` (equal to the fill in light/dark); TabBar badge has a surface-coloured ring; forced colours draw an outline | None (CSS only) |
| DataGridAdvanced second column below 768px (DD3-05) | `nowrap`, grew with content (a focused wide cell ended under the frozen column) | exactly the first column's width (128px), content wraps | None (CSS only) |
| DataGrid (`.ak-grid` without `data-frozen="2"`) first column (DD3-05 class) | sticky, width from content, no scroll padding (a cell scrolled into view could sit under it) | exactly 200px with `scroll-padding-inline-start` on `.ak-table-wrap`; not frozen below 400px | Wrap grids in `.ak-table-wrap`; move cells into view with `focus({ preventScroll: true })` + `scrollIntoView({ inline: 'nearest' })` |
| AssistantChat message box | 40px tall | `max(40px, --ak-hit)` | None (CSS only) |
| SafeAreaScaffold (DT3-01) | `padding-inline: env(left) env(right)` (sides swapped in RTL) | `padding-left/right` from the matching physical inset | None (CSS only) |
| Switch, Accordion chevron motion (Codex P2-04) | transitions declared without a motion guard (spring tokens were 0 under reduce) | transitions only under `prefers-reduced-motion: no-preference` | None |
| Forced colours for reset controls (Codex P2-01/P2-02) | relied on the base outline; clipped outlines inside the number stepper, phone country, swipe and tab-bar items | each reset control has a Highlight outline (inside its box where the parent clips); the build fails on a reset control without one | Give your own `all: unset` controls a `:focus-visible` rule and a forced-colours outline |
| Expo `AkSwitch`, `AkTextField` (Codex P3-01/P3-02) | nested native Switch also took the tap (two `onValueChange` calls); text field had no `minWidth` | native Switch inside `pointerEvents: 'none'`; `minWidth` 48 | None for callers; tests that tapped the inner Switch should tap the row |
| Build lint (DT3-03/DT3-04) | gradient directions, % positions, `clip-path: inset()`, `anchor()`, `position-area`, `@container` px not read; `ak-lint: physical` bound to anything before it, no reason needed | all read; the comment must follow its declaration on the same line, give a reason and exempt something | Move `/* ak-lint: physical <reason> */` directly after the semicolon of the declaration it covers |
| QA runner (round 4) | focus walk stopped silently after 400 stops; touch at 390px only; no motion, density or frozen-column checks | `focus-walk-incomplete`, `reduced-motion`, `density-platform`, `frozen-column-overlap`; touch at 360 and 390px and on mobile Web; slider thumbs hit-tested | Re-run `npm run qa`; add scoped `qa/accepted.json` entries only with a reason |

