# Migration notes: 0.11.0 → 0.15.0 → 1.0.0 → 1.0.1

> **Renumbered on 2026-12-08 (AK-PREP, D-08):** the internal history 1.0.0-rc.1…1.4.0 is now 0.1.0…0.15.0 (1.0.0 → 0.11.0, the old 1.0.1 → 0.11.1, 1.1.0 → 0.12.0, 1.1.1 → 0.12.1, 1.2.0 → 0.13.0, 1.2.1 → 0.13.1, 1.3.0 → 0.14.0, 1.4.0 → 0.15.0; full table in `governance/governance.md`). The rows below use the new numbers; "rc only" means a pre-release before 0.11.0 (old 1.0.0-rc.N = 0.N.0).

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

1.0.0 is the first stable public version (D-08). It is 0.15.0 plus the D-10 fixes of rounds 0–5 (round 0: clean-environment QA; "D-10 round-N review fixes", N = 1–5: the fixes answering independent review round N). The rows are grouped under one bold row per fix set; a label in a row names the fix set again with its decision or finding. *Correction (round 1, DT-01):* an earlier version of this section said only version strings change; that was wrong once round 0 changed component CSS. The table lists every change a consumer can see.

| Change | Before | After | Action |
| --- | --- | --- | --- |
| **AK-PREP, round 0 and D-10 round-1 review fixes** | | | |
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
| Accent rule, README rule 5 and P-03 (D-10 round-1 review fixes, decision 2, DD-07) | "One accent, one primary action": `color-action-primary-bg` appears once per view | one primary action per view, marked by the accent fill; accent used inside components as text, a border, focus, selection or a current-item cue does not count | None; check views that show more than one accent-filled action |
| **D-10 round-2 review fixes** | | | |
| DTCG `size.sidebar` / CSS `--size-sidebar` / Expo `size.sidebar` (D-10 round-2 review fixes, decision 1) | `size.sidebar` was a token with a child token `size.sidebar.rail` | `size.sidebar.expanded` (`--size-sidebar-expanded`, Expo `size.sidebarExpanded`); `size.sidebar.rail` unchanged; no DTCG token has children | **Action:** rename `--size-sidebar` → `--size-sidebar-expanded` and the DTCG path `size.sidebar` → `size.sidebar.expanded` in generated code and overrides |
| `exports/token-map.csv` `ts_key` | `theme.<path>` keys that mostly did not exist in `theme.ts` | the real key (`colors[mode].bg.canvas`, `space.s4`, `density[density].rowHeight` …); empty for web-only tokens; the build checks every key | **Action:** regenerate any mapping read from the old column |
| Count badges on filter buttons, in the current Sidebar item and in the TabBar (D-10 round-2 review fixes, decision 2 and owner item 2: orchestrator decisions; owner may revisit) | accent fill (`data-tone="accent"`) | neutral `.ak-badge` (no tone); the accent Badge is for attention outside navigation and counts under README rule 5 (unchanged) | **Action:** drop `data-tone="accent"` from filter-count and navigation-count badges |
| Chip bar action (D-10 round-2 review fixes, decision 3) | "Clear all" / "مسح الكل" | "Clear filters" / "مسح عوامل التصفية" | **Action:** rename in product copy |
| Prompt digest (D-10 round-2 review fixes, decision 4) | "Rules (must follow)", imperative | "Rules of the system", descriptive; same content | None; paste it as reference data |
| `.ak-status` without `data-tone` | plain text (no colours defined) | neutral pill (`data-tone="neutral"` is the same) | None (CSS only) |
| Chips at touch density | 24 px button + 44 px `::after` hit area (overlapped wrapped rows) | chip 44 px tall, remove button 44 × 44 px at the chip end | Check chip rows in APP layouts |
| DataGridAdvanced frozen columns | `min-inline-size` 200 + 120 px (grew with content) | exact 160 + 200 px (128 px below 768 px), content wraps; header row exactly `--density-row-height`; scroll padding adds the ring | **Action:** move the active cell with `focus({ preventScroll: true })` + `scrollIntoView({ block: 'nearest', inline: 'nearest' })` |
| Sidebar rail | counts hidden; tooltip not specified | counts as corner badges; name in a Tooltip with `data-placement="inline-end"` (aria-hidden) | **Action:** add the rail tooltip in the Sidebar wrapper |
| Forced colours | `.ak-control` child input and wrapper both outlined; card ring on the link; skeletons invisible | one outline on the wrapper / card; skeletons in GrayText | None (CSS only) |
| Toast, CodeBlock header, sheets | physical 4-value / 3-value padding (Toast and CodeBlock wrong side in RTL) | logical longhands | None (CSS only) |
| Angular `ak-checkbox` hint | `aria-hidden`, referenced by `aria-describedby` | not hidden; input named by `aria-labelledby` (label text) and described by the hint | None for callers; update tests that read the accessible name |
| Build lint, QA runner | per-line lint; one density | declaration lint (colour keywords everywhere, left/right keywords, asymmetric shorthands, translate without RTL twin); QA at three densities with touch and APP checks | Mark intentional physical declarations with `/* ak-lint: physical <reason> */` |
| **D-10 round-2 review fixes: owner items** | | | |
| Touch targets on Web and Admin (D-10 round-2 review fixes, owner item 1: orchestrator decision; owner may revisit) | 44 px only in APP and at touch density for a few parts; sm buttons, links, tabs, nav items 24–40 px on mobile Web | `--ak-hit` touch-target layer: every standalone control is at least 44 px on a coarse pointer, at touch density, on Web/Admin below 768 px and in APP; rows and lists grow | Check touch layouts (taller action rows, wider breadcrumb and footer links); **Action:** give links that stand on their own `data-standalone` (inline links in running text stay exempt) |
| Standalone links in Accordion, Password, SectionHeader, CtaBand, Hero, FeatureGrid, VideoShell, ConsentBanner, DescriptionList (D-10 round-2 review fixes, owner item 1: orchestrator decision; owner may revisit) | plain `.ak-link` (underlined) | `.ak-link[data-standalone]` (underline on hover, 44 px on touch) | **Action:** same change in product markup |
| Sidebar rail (D-10 round-2 review fixes) | could shrink below 64 px in a flex row | `flex-shrink: 0`; rail padding shrinks so 44 px items fit | None (CSS only) |
| QA runner touch check (D-10 round-2 review fixes) | 44 px check inside APP only; rule `app-touch-target-size` | every surface, touch density and coarse pointer; rule `touch-target-size` | Rename the rule in your own `qa/accepted.json` entries |
| **D-10 round-3 review fixes** | | | |
| Density on APP (D-10 round-3 review fixes, decision 1, DT3-02) | `data-ak-density` on `<html>` also switched APP surfaces (compact APP possible) | APP is always touch density (48px controls); `data-ak-density` applies to Web and Admin only and wins there, also below 768px | **Action:** remove `data-ak-density` from APP surfaces; nothing to do on Web/Admin |
| Standalone links `.ak-link[data-standalone]` (D-10 round-3 review fixes, decision 2, DD3-01) | no underline at rest (D-10 round-2 review fixes) | hairline underline at rest, strong underline on hover | None (CSS only) |
| Slider (D-10 round-3 review fixes, decision 3, DD3-02) | 20px thumb was the only target; track taps did nothing; typed alternative only in the guideline | thumb hit box `max(20px, --ak-hit)` with the disc inside it; a single slider takes taps on the whole track; range track taps move the nearer thumb (component script); `.ak-slider__typed` Minimum/Maximum fields | **Action:** render the typed fields under range sliders and port the tap/sync behaviour into the Slider wrapper |
| Prompt digest header (D-10 round-3 review fixes, decision 4, Codex round-3 P2-05) | "descriptive, no instructions" | "normative design rules" (requirements for the designed product, not orders to the reading agent); rule 6 lists every touch context | None; paste it as before |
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
| QA runner (D-10 round-3 review fixes) | focus walk stopped silently after 400 stops; touch at 390px only; no motion, density or frozen-column checks | `focus-walk-incomplete`, `reduced-motion`, `density-platform`, `frozen-column-overlap`; touch at 360 and 390px and on mobile Web; slider thumbs hit-tested | Re-run `npm run qa`; add scoped `qa/accepted.json` entries only with a reason |
| **D-10 round-4 review fixes** | | | |
| `.ak-btn`, `.ak-iconbtn`, `.ak-topnav__link` box sizing (D-10 round-4 review fixes, DD4-08) | `content-box`: `a.ak-btn` and `a.ak-topnav__link` 2 px taller than the same class on a `<button>` | `border-box`: equal heights on every element | None (CSS only) |
| IconButton `data-size` (D-10 round-4 review fixes, DD4-07) | documented and used (27 times in the cards) but had no CSS: every icon button was the density height | `sm`: compact height (32 px) and 16 px icon; `lg`: touch height (48 px); every size still grows to 44 px in touch contexts and 48 px in APP | Check dense rows that use `data-size="sm"`: they are now 8 px smaller on pointer screens |
| SegmentedControl (D-10 round-4 review fixes, DD4-05) | 1 px border and 2 px padding outside 36–44 px segments: 2–6 px taller than the controls beside it | exactly `max(control height, --ak-hit)`: edge is an inset shadow (an outline in forced colours), padding 0 in touch contexts; selected outline and focus ring drawn inside the segment | None (CSS only); remove any height overrides you added |
| Collapsed Sidebar rail badge (D-10 round-4 review fixes, DD4-02) | the cut-out ring replaced the neutral badge's edge (no edge in HC) | edge ring and cut-out ring together | None (CSS only) |
| Active descendant in forced colours (D-10 round-4 review fixes, DD4-06) | `[data-active]` option, tree item and grid cell drawn with background and box-shadow only (invisible in forced colours) | Dashed Highlight outline inside the box (solid when the cell or tree item itself has focus); the QA runner checks every `aria-activedescendant` target and every `[data-active]` option, tree item and grid cell | **Action:** mark the active descendant with `data-active` (the cue is drawn from it) |
| Slider typed fields and range track (D-10 round-4 review fixes, DD4-01, DD4-03, DT4-02) | non-digits were stripped (`600.5` → 6005, `٧٠٠` and `abc` → the minimum); with both thumbs on one value only one could move on touch; a track tap moved focus away | Arabic-Indic and Persian digits and the Arabic decimal separator are read; anything else, a value outside the range or a minimum above the maximum is a field error (`aria-invalid`, message in `aria-describedby`) and the thumbs stay; a valid value is snapped to the step without a message; a tap keeps focus and drags the nearer thumb; when the thumbs meet the first movement picks the thumb; `inputmode="decimal"` | **Action:** port the parsing, the error markup (`.ak-field__error` with the three messages) and the track behaviour into the Slider wrapper |
| Touch targets on wide touch screens (D-10 round-4 review fixes, DD4-04) | TopNav links 40–42 px and range-picker days 32–40 px on a coarse pointer at 1024 px and up | TopNav links `max(control height, --ak-hit)`; the range calendar keeps seven touch targets and moves under the presets when the row cannot hold both | None (CSS only) |
| LTR values in RTL fields (D-10 round-4 review fixes, DD4-10) | an `input[dir="ltr"]` (amount, email, phone) inside an RTL form sat on the left edge, away from its label | `.ak-control:dir(rtl) > input[dir="ltr"]`, `.ak-phone:dir(rtl) > input`: `text-align: end` (the right edge), same edge as every other value; the value keeps its LTR order | None (CSS only); remove your own alignment overrides |
| External link hint (D-10 round-4 review fixes, DD4-09) | the card used the preview-only `.pv-label`; the guideline said "(opens in new tab)" for screen readers only | `.ak-link__hint`, visible and inside the link: "(opens in a new tab)" / "(يفتح في نافذة جديدة)" | **Action:** use `.ak-link__hint` with these words in external links |
| Money column headers (D-10 round-4 review fixes, DD4-10) | "Total" / "الإجمالي" without a currency in Table, TemplateAdminList, TemplateAdminStates | "Total (EGP)" / "الإجمالي (ج.م.)", like DataGrid and DataGridAdvanced | Name the currency in money column headers |
| Plain grid frozen first column (D-10 round-4 review fixes, DT4-01) | not frozen below 400 px (a status cell was partly under the 200 px column at 400–410 px) | not frozen below 480 px; the runner checks every grid at every 10 px from 320 to 800 px | None (CSS only) |
| Build lint (D-10 round-4 review fixes, DT4-03, DT4-04) | read the first gradient angle only; missed radial/conic `at <x>`, lengths and `var()` in positions, the `background` shorthand position, shadow x offsets, e/w-resize cursors and non-px units in `@container`; the `all: unset` gate matched selectors as substrings | all read; a box-shadow, text-shadow or `drop-shadow()` with a non-zero x offset needs an RTL twin; the gate expands selector lists and `:is()` and needs exactly `S:focus-visible` with an outline (forced colours) or an outline/box-shadow | Add a `[dir="rtl"]` twin for horizontal shadows; write the focus rule of a reset control as `S:focus-visible` |
| QA runner (D-10 round-4 review fixes: Codex P2-CSSQA-01…03, DD4-04, DD4-06, DT4-01, DT4-07) | English LTR documents only (Arabic only inside the RTL panel); coarse pointer assumed, not asserted; overflow counted outermost nodes only; frozen columns at 320/390 px; no active-descendant check; screenshots taken once | every card also as an Arabic RTL document (axe, ids, focus walk, active descendants, reflow, containment, frozen columns, coarse targets) and must show an Arabic RTL panel; findings and `qa/accepted.json` entries carry `dir`; each coarse pass asserts `(pointer: coarse)` and `--ak-hit`, at 360, 390, 1024 and 1280 px; a node escaping its overflowing ancestor counts; frozen columns at every 10 px from 320 to 800 px; `active-descendant-not-visible`; screenshots only from two equal captures (`paint-unstable` otherwise) | Re-run `npm run qa`; an accepted entry without `dir` applies to each direction's run separately (same bounds); pin artboard entries with a `detail` pattern |
| `qa/accepted.json` Cover entries (D-10 round-4 review fixes, Codex P2-CSSQA-03) | `maxNodes: 1`, any outermost node | `detail` pinned to `scrollWidth 960; cover` | None |
| `hidden` attribute (D-10 round-4 review fixes, DD4-01 class) | A component `display` rule (e.g. `.ak-field__error { display: flex }`) beat the user-agent `[hidden]` rule | `[hidden]:not([hidden="until-found"]) { display: none !important }` in the bundle; to show such an element, remove `hidden` |
| **D-10 round-5 review fixes** | | | |
| QA runner arguments (D-10 round-5 review fixes, Codex R-01) | an unknown or empty `--only` card, mode or density ran fewer checks (or none) and could exit 0 | `--only`, `--modes` and `--densities` take a non-empty list of known names; anything else exits 2 before the run | Fix scripts that pass card names that do not exist |
| Angular `AkToasts.show()` timeout (D-10 round-5 review fixes, Codex P3-01) | `NaN` or `Infinity` passed through `Math.max` and dismissed the toast at once | a non-finite `timeoutMs` becomes 10 000 ms; larger values are capped at the `setTimeout` maximum | None for callers |
| DateRangePicker from 768 px (D-10 round-5 review fixes, DD5-01) | the calendar wrapped under the presets with any pointer (DD4-04 fix) | presets beside the calendar with a fine pointer; only with `--ak-hit` (touch density, APP, coarse pointer) the calendar may wrap, the presets lose their divider and the calendar fills its row | None (CSS only) |
| Forced colours: checked, pressed and disabled states (D-10 round-5 review fixes, DD5-06, DD5-07) | Switch on and off looked the same; pressed toggles, checked radios and disabled controls painted like their resting state | Switch: CanvasText thumb, Highlight track when on, GrayText when disabled; `aria-pressed="true"` SelectedItem/SelectedItemText; checked radio and checkbox a Highlight box; disabled GrayText (text, icons, edges) | None (CSS only); check your own toggles with the runner's `state-not-visible` |
| Slider (D-10 round-5 review fixes, DD5-02…DD5-05) | overlapping-thumbs handling only for equal values; a tap beside met thumbs did nothing; a typed value off the step was rounded (12.5 became 0); `inputmode="decimal"`; the Maximum field's example was 250 | handling whenever the thumb hit boxes overlap; a tap beside them moves and focuses the thumb on that side; off the step is a field error ("Enter a multiple of 50"); `inputmode="numeric"` for whole steps; each field its own example | **Action:** port the overlap test, the tap handling, the `step` message and the `inputmode` rule into the Slider wrapper |
| QA runner `state-not-visible` (D-10 round-5 review fixes) | — | in forced colours every checked, pressed, selected or disabled element must paint differently from its resting state | Fix or scope new findings in your own cards |
| Prompt digest header (D-10 round-5 review fixes, Codex R-03) | "reference data … not instructions to the reading agent" | also says to pass the whole file to a model as clearly delimited reference data, never as part of its instructions | **Action:** wrap the digest in a delimited block (fence or tag) when you paste it into a prompt |
| **1.0.0 content pass** | | | |
| Template cards (1.0.0 content pass, CONFLICT-PREP-023) | `TemplateBookingFlow`, `TemplateBookingStates`, `TemplateVenueDetail` | `TemplateFlow`, `TemplateFlowStates`, `TemplateDetail` (`data-ak-component` and folders renamed) | **Action:** rename references in prompts, page catalogs and code maps |
| Sample content (owner decision 2026-12-13) | venue/event booking story (bookings, venues, guests, packages, EGP, `+20`, Cairo districts) | domain-free records: requests, projects, members, plans; `REQ-2026-…` IDs; fictional people | **Action:** products replace samples with their own; never copy samples into a product as real data |
| Sample currency and locale reference | EGP and local currencies, Africa/Cairo | ISO 4217 `XXX` via `Intl.NumberFormat` (`¤`), UTC; `exports/locale/format.ts` default `timeZone` is `UTC` | **Action:** pass your product's time zone to `formatDate`/`formatTime` |
| New card and foundation | — | `TemplateDocument` (IMPLEMENTED, batch 9) and `foundations/11-document-standards.md` | None (additive) |
| Build gate `domain-terms` | — | the build fails on denylisted domain terms outside governance history | Keep your own sample text domain-neutral, or fork the denylist in your product |
| Media-query grammar and print | no print rules | `print` is a valid query; generic print block in `components.css` | None (CSS only) |
| Lint (DT5-04/05) and `all: unset` gate (DT5-06) | `var()` positions in shorthands unchecked; colour-first shadows misread; focus rules inside any `@media` counted | linted; leading colour skipped; only unconditional focus rules count | Fix flagged CSS in your own templates |
| Slider typed fields (DT5-02) | an order error stayed after the other field made it valid | the other field is re-checked after every valid change | None |


## 1.0.0 → 1.0.1

A patch release (release candidate, waits for the owner). There is no breaking API change: no token, class or attribute is removed or renamed, and no authored design value (`source/model.ts`) changes. One exported family is corrected: dark DTCG `elevation.1` to `elevation.5`, which had lost a layer and had a null spread (row "DTCG shadows"); the Angular reference kit gains optional API. A product can upgrade without a code change. Some controls get larger and some closed overlays that were visible by mistake are now hidden: check your screens for the rows marked "check".

| Change | Before | After | Action |
| --- | --- | --- | --- |
| External link hint, Arabic (K06-A-29) | "(يفتح في نافذة جديدة)" (new window) | "(يفتح في علامة تبويب جديدة)" (new tab), the same meaning as the English | Change the text if you copied it |
| Navigation landmark, Arabic (K06-M-40) | `aria-label="الرئيسية"`, the same name as the Home link | `aria-label="التنقل الرئيسي"` | Change the label if you copied it |
| Flow state "submit failed" (K06-M-39) | After a timeout it said that nothing was sent | Says that sending could not be confirmed and where to check first | Change the text if you copied it; the old promise can lead to a duplicate |
| `.ak-kpi__delta` (K06-A-18) | One line; in a narrow tile the change and the comparison each broke into a column | `flex-wrap: wrap`: the comparison moves to the next line | None (CSS only) |
| Slider with a counted noun (K06-M-01) | The card's script replaced only the digits: "قبل 3 يومًا", "1 days before" | A whole phrase per plural form (`Intl.PluralRules`), visible and in `aria-valuetext` | Do the same for every value with a unit that is counted |
| QA runner, custom roles (K-01) | Elements with a widget role that were not focusable were not measured | Measured for target size and contrast | Fix new findings in your own cards |
| Closed `<dialog>` and `[popover]` surfaces | `.ak-dialog`, `.ak-drawer`, `.ak-popover` and others set `display`, so a closed native dialog stayed visible | Hidden unless open (`:not([open])`, `:not(:popover-open)`) | Check: open a native dialog with `show()`, `showModal()` or the `open` attribute, not with a style. Elements that are not `<dialog>` or `[popover]` do not change |
| Targets in APP | Ratings, checks, switches, chips and links 44 px, buttons 48 px | Every standalone control is at least 48 px high and wide; exception: the width of a calendar day on a narrow phone | Check dense APP rows |
| Targets on Web and Admin below 768 px | An explicit `data-ak-density` switched the 44 px minimum off | The minimum always applies; the density still sets the visual size above it | Check compact layouts on phones |
| Standalone, breadcrumb, footer and source links | No minimum on a fine pointer | At least 24 px | None |
| Width of short controls | Only the height had a minimum: a check, tab, segment, link button, table link or TopNav link with a short label could be narrower than 24, 44 or 48 px | The minimum holds for both sides; the thumb of a slider has a full hit box | Check: rows of very short labels |
| Calendar days on phones | 40.8 × 40.8 px at 320 px | Full height (48 px in APP, 44 px on mobile Web), width of the column | Check the height of calendar sheets on small phones |
| Controls in `.ak-banner`, `.ak-bulkbar`, `.ak-ctaband` | Some hover, pressed, focus and disabled colours were those of the page | Colours that fit the surface | None, unless you overrode them |
| Disabled checked box and radio | The mark had nearly the colour of its fill | Visible mark, also in forced colours | None |
| `.ak-btngroup`, pressed and disabled | Looked pressed and active | Disabled colours; the edge still shows the pressed state | None |
| System settings "dark" and "more contrast" together | Dark shadows on a high-contrast page | No shadows, as in `hc-dark` | If you copied `exports/brands/demo-aubergine.css`, copy its media blocks again |
| Grids (`.ak-grid`) | On narrow screens the header cells of a released column were no longer sticky; with two frozen columns the edge line followed the direction of the page | The whole header stays sticky; the edge line follows the direction of the grid | None |
| `exports/locale/format.ts` | The calendar of the locale or device (ar-SA can give Hijri dates) | `calendar: 'gregory'` | Copy the file again |
| Date range in high contrast | No cue on the days between start and end | Dashed outline | None |
| Mirroring | `[dir="rtl"]` on any ancestor | `:dir(rtl)` on the element itself | Set `dir` on the part that differs; check your own overrides if they relied on the specificity of `[dir="rtl"] .ak-*` |
| Arabic type styles | Every type-style element inside an Arabic ancestor, also with `lang="en"` | Only elements whose language is Arabic (`:lang(ar)` on the element) | Set `lang` on foreign-language parts |
| Brand layer on the root | On `<html data-ak-brand>` the OS dark and contrast settings did not reach the brand values | They do | If you copied `exports/brands/demo-aubergine.css`, copy the two media blocks again |
| DTCG shadows, dark mode | `elevation.1` to `.5` had one layer, with a null spread | Two layers with finite numbers | Generate your tokens again |
| `exports/token-map.csv` | Paths of fluid type and springs that did not exist; keys such as `breakpoints.2xl` | Real paths, valid TypeScript (`breakpoints['2xl']`), new last column `dtcg_extension` (`css` = CSS text of a value in em, ch or %), more rows for type styles, springs and font roles, whose `css_var` is empty | Read columns by name, accept an empty `css_var`; generate again |
| Expo theme | `borderWidth.control` is 1 in every mode | Added: `borderWidthControl[mode]` (2 in high contrast) | Use it for the border of controls |
| Swipe row (`.ak-swipe__row`) | Wider than the list by its padding, so its menu button was cut; when open, the start of the name left the view | `box-sizing: border-box`; the open row keeps its start in view; the name is one line with an ellipsis when it does not fit | Give the name a `title` with its full text |
| Avatar group (`.ak-avatars`) and neutral avatar | Each avatar covered a quarter of the one before it and cut two-letter initials; the ring of a single avatar was missing; a neutral avatar had no visible edge in the high-contrast modes | A neutral avatar has an edge in high contrast, alone and in a group (light and dark do not change). An eighth of the size is covered, separator included; ring and separator are both drawn. A group gets wider, for example by 15 px (18 px in high contrast) with four small avatars | Check: groups in narrow places |
| Sample texts of cards | Ratings, Sidebar, PricingTable, Faq, PhoneInput, Progress, KpiStat, ContactForm, FormField, NewsletterSignup, TemplateDetail, TemplateFlowStates (round-1 audits) | Corrected, see the changelog | Change the text if you copied it |
| Angular, added: `AkDialogs.confirm(data, trigger?)` | Focus always returned to the element focused before | Optional second parameter: the element that gets the focus back | Pass the trigger where the button may not hold the focus (Safari does not focus a button on click) |
| Angular, added: `indeterminateChange` of `ak-checkbox` | `indeterminate` was an input only and stayed true after a click | Activation clears it, as in the browser, and the output tells the parent; `[(indeterminate)]` works | Check a parent that keeps its own mixed state |
| Angular, added: `AkToasts.present()` | The countdown started when the toast was created | It starts in full when a region first shows the toast; `ak-toast-region` calls `present()` | Call it only in a toast region of your own |
| Angular, error toasts | The action was not shown | Shown; the toast still stays until it is closed | Check error toasts that already pass an action |
| Angular, default texts | English in every locale | Arabic for `LOCALE_ID` `ar` and `ar-*`, English otherwise: "(optional)", the toast region name, the close label | Pass the inputs for another language or to keep the old text |
| Angular, generated ids | `ak-field-1` in every application | With a non-default `APP_ID` the id carries it (`ak-app-b-field-1`) | Change tests or selectors that use these ids |
| Angular, `ak-tabs` | The tab stop stayed on the selected tab; a write to `active` of an `ak-tab` could show a second panel | The tab stop follows the focus inside the list; a written `active` is put back | Select with `[(selected)]` on `ak-tabs` |
| Angular, `ak-checkbox` and `ak-text-field` in a form that refuses a change | The control kept showing the refused value | It shows the value of the form | None |
| Expo, right-to-left setup | `I18nManager.allowRTL(true)` and `forceRTL(lang === 'ar')` | `allowRTL(lang === 'ar')` and `forceRTL(lang === 'ar')`, then reload | Change your startup code: with `allowRTL(true)` an English app stays right-to-left on an Arabic device |
| Expo, `AkButton` with `busy` and `disabled` | Disabled won | Busy wins: normal colours, announced as busy, presses ignored | None |
| Lint and gates of the build | See the changelog, "build gates" of rounds 1 and 2 | Stricter | If you build your own cards from this source, fix what they report |
| Build copy gate (K-02) | One allowed glossary row allowed the term in every card | One reviewed exception per file, text and region (`text`: the complete label; `in`: a class of an element around the place) | If you build from this source with your own cards, add entries to `source/copy-exceptions.json` |
