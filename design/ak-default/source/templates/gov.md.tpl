# Governance and versioning

> **Renumbered on 2026-12-08 (AK-PREP, D-08):** the internal history 1.0.0-rc.1…1.4.0 is now 0.1.0…0.15.0; mapping table below. The first stable public version is {{VERSION}}. Nothing was deleted: every earlier entry keeps its content and its status at the time, under its new number. `governance/qa-report.md` keeps the old numbers in its text (see its note).

## Version mapping (D-08)

| Old number | New number | Date | Status at the time |
| --- | --- | --- | --- |
| 1.0.0-rc.1 | 0.1.0 | 2026-12-04 | Foundations APPROVED by owner |
| 1.0.0-rc.2 | 0.2.0 | 2026-12-04 | Batch 0 fixes APPROVED by owner |
| 1.0.0-rc.3 | 0.3.0 | 2026-12-04 | Batch 1 APPROVED by owner |
| 1.0.0-rc.4 | 0.4.0 | 2026-12-04 | Batch 2 APPROVED by owner |
| 1.0.0-rc.5 | 0.5.0 | 2026-12-04 | Batch 3 APPROVED by owner |
| 1.0.0-rc.6 | 0.6.0 | 2026-12-04 | Batch 4 APPROVED by owner |
| 1.0.0-rc.7 | 0.7.0 | 2026-12-04 | Batch 5 APPROVED by owner |
| 1.0.0-rc.8 | 0.8.0 | 2026-12-04 | Batch 6 APPROVED by owner |
| 1.0.0-rc.9 | 0.9.0 | 2026-12-04 | Batch 7 APPROVED by owner |
| 1.0.0-rc.10 | 0.10.0 | 2026-12-04 | Batch 8 QA APPROVED by owner |
| 1.0.0 | 0.11.0 | 2026-12-04 | APPROVED by owner (self-assessment, no independent audit) |
| 1.0.1 | 0.11.1 | 2026-12-04 | IMPLEMENTED; superseded by 0.15.0 |
| 1.1.0 | 0.12.0 | 2026-12-04 | IMPLEMENTED; superseded by 0.15.0 |
| 1.1.1 | 0.12.1 | 2026-12-04 | IMPLEMENTED; superseded by 0.13.0 |
| 1.2.0 | 0.13.0 | 2026-12-04 | IMPLEMENTED; superseded by 0.13.1 |
| 1.2.1 | 0.13.1 | 2026-12-04 | IMPLEMENTED; superseded by 0.15.0 |
| 1.3.0 | 0.14.0 | 2026-12-05 | IMPLEMENTED; superseded by 0.15.0 |
| 1.4.0 | 0.15.0 | 2026-12-05 | APPROVED by the owner 2026-12-05 |
| — | {{VERSION}} | 2026-12-08 | IMPLEMENTED, pending owner approval (D-07) |

Dates are those recorded in this file and in `governance/qa-report.md`; 0.11.1–0.13.1 carry the date of the audit rounds that produced them (2026-12-04).

## Status

| Item | Status |
| --- | --- |
| Foundations (principles, brand layer, tokens, typography, layout, motion) | APPROVED by owner (0.1.0, 2026-12-04) |
| Batch 0 fixes (0.2.0): 4 modes, density, TS generator, DTCG 2025.10 resolver, Expo theme, forced-colors, CVD-safe data viz, lint gate | IMPLEMENTED; checks VERIFIED by `node source/build.ts` (see `source/build-report.json`); APPROVED by owner (2026-12-04) |
| DTCG files parse with Terrazzo parser 2.4.0 | VERIFIED in the build environment on 2026-12-04 (not part of the system's own build) |
| Batch 1 core components (20 cards: actions, forms, overlays, feedback, tabs, table, icons, re-skin demo) | IMPLEMENTED as reference CSS (`exports/ak-components.css`) + previews + guidelines; build lint and demo-brand contrast VERIFIED by `node source/build.ts`; rendered checks (RTL/LTR at 1280 and 390 px, four-mode strips) done by the author; APPROVED by owner (2026-12-04) |
| Batch 2 inputs and navigation (17 cards: ButtonGroup, SplitButton + Menu, Password, NumberStepper, PhoneInput, OtpInput, SearchField, Kbd, SegmentedControl, Breadcrumbs, Pagination, Stepper, TopNav, MobileDrawer, Sidebar, CommandPalette, Footer) | IMPLEMENTED; build gates VERIFIED (incl. new undefined-token gate); rendered checks at 1280 and 390 px (light) plus dark/HC spot checks by the author; APPROVED by owner (2026-12-04) |
| Batch 3 data display, pickers and overlays (19 cards: MultiSelect, Slider, DatePicker, DateRangePicker, TimePicker, Card, List, DataGrid, BulkActionsBar, Filters, DescriptionList, Avatar, Popover, Timeline, Accordion, TreeView, KpiStat, ChartKit, CodeBlock) | IMPLEMENTED; build gates VERIFIED; rendered checks at 1280 and 390 px (light) by the author; calendar week start and names generated from ICU locale data at build time; APPROVED by owner (2026-12-04) |
| Batch 4 feedback, states, upload, consent and assistant (12 cards: Alert, InlineMessage, OfflineBanner, Progress, Skeleton, EmptyState, ErrorState, PermissionDenied, FileUpload, Drawer, ConsentBanner, AssistantChat) | IMPLEMENTED; build gates VERIFIED; rendered checks at 1280 and 390 px by the author; consent copy is a template, not legal advice; APPROVED by owner (2026-12-04) |
| Batch 5 Web marketing blocks (15 cards: SectionHeader, Hero, FeatureGrid, LogoStrip, Testimonial, Rating, PriceDisplay, PricingTable, Faq, CtaBand, NewsletterSignup, ContactForm, Gallery, VideoShell, MapCard) | IMPLEMENTED; build gates VERIFIED (incl. new undefined-class gate); rendered checks at 1280 and 390 px by the author; APPROVED by owner (2026-12-04) |
| Batch 6 APP patterns (10 cards: SafeAreaScaffold, LargeTitleHeader, TabBar, FAB, BottomSheet, ActionSheet, PullToRefresh, SwipeActions, PermissionPriming, InAppNotification) | IMPLEMENTED as web reference + RN mapping; build gates VERIFIED; rendered checks at 1280 and 390 px by the author; not yet built in Expo; APPROVED by owner (2026-12-04) |
| Batch 7 templates, advanced grid, locale reference (8 cards: TemplateWebHome, TemplateVenueDetail, TemplateBookingFlow, TemplateAdminList, TemplateAdminDetail, TemplateAppHome, DataGridAdvanced, LocaleReference) | IMPLEMENTED; build gates VERIFIED; locale table generated from ICU at build time; rendered checks at 1280 and 390 px by the author; APPROVED by owner (2026-12-04) |
| QA (Batch 8, 0.11.0): axe-core 4.10.3 on 105 previews × 4 modes at 1280 px + light at 390 px, keyboard focus walk, 13 defect groups fixed, self-assessed 88/100 — two of its claims were later found wrong (see `governance/qa-report.md`, correction note and §7) | IMPLEMENTED; automated checks VERIFIED; screen-reader and device checks not done; APPROVED by owner (2026-12-04) |
| Release 0.11.0 | APPROVED by owner (2026-12-04) without an independent audit; release bar met on the self-assessment (scorecard 88 ≥ 85, 0 serious/critical axe findings outside the accepted list, 0 gate failures) |
| Independent audit 1 (2026-12-04): two Claude subagents with fresh context — technical/accessibility (T-01…T-16) and design/docs (D-01…D-25) — see `governance/qa-report.md` §7 | Fixes IMPLEMENTED in 0.11.1; re-verified by the same two agents (round 2), which found 4 more issues (FAB ring in HC, WebHome at 320 px, page-size select, Admin density); those were fixed and re-checked by the author's harness (§7, round 3) |
| Release 0.11.1 | IMPLEMENTED; scorecard 81/100, below the DS-47 bar of 85; superseded by 0.15.0, approved 2026-12-05 |
| 0.12.0: state templates (TemplateAdminStates, TemplateBookingStates, TemplateAppStates), fixture sheet (`foundations/09-sample-data.md`), content glossary (`foundations/10-content-glossary.md`), token wiring (z-index scale, per-density tokens, exit motion) | IMPLEMENTED in 0.12.0; author checks in §8 of `governance/qa-report.md`, five of which audit 2 could not reproduce (see §9); superseded by 0.15.0, approved 2026-12-05 |
| Independent audit 2 (2026-12-04): two new Claude subagents with fresh context — technical/accessibility (T-01…T-07) and design/docs (D-01…D-25) on 0.12.0 — see `governance/qa-report.md` §9 | Fixes IMPLEMENTED in 0.12.1; re-verified by the same agents in two rounds (§9): no high or serious finding open |
| Release 0.12.1 | IMPLEMENTED; scorecard 82/100 after audit 2, below the DS-47 bar of 85; superseded by 0.13.0 |
| Release 0.13.0: the items deferred from audit 2 | IMPLEMENTED; independent round 3 found T-06/T-07 only partly closed and 7 design/docs issues (§10) |
| Release 0.13.1: fixes from rounds 3 and 4 | IMPLEMENTED; scorecard 85/100 with the agents' ratings (§10), exactly the DS-47 bar; last fixes (T-11, D-28 helper) author-verified; superseded by 0.15.0, approved 2026-12-05 |
| Type-style classes read `--type-<style>-*` tokens that alias the weight scale (T-08) | IMPLEMENTED in 0.14.0 |
| Reproducible QA in the repo (`qa/`): build, strict typecheck, axe in 4 modes, id references, keyboard walk incl. forced colors, reflow at 320/640 px, text spacing (WCAG 1.4.12), target size, ARIA snapshot baselines | IMPLEMENTED in 0.14.0; author run on 111 pages (reflow at 320/390/640 px, focus by pixel diff with a 3:1 floor, ARIA snapshots compared): 0 findings outside `qa/accepted.json`; independent rounds 5–7: `governance/qa-report.md` §11 |
| Round 5 (2026-12-05): same two agents on 0.14.0, plus fixes: runner focus check by pixel diff, contrast checks, scoped accepted list, grouped command palette, Divider and Spinner cards, ID wrapping, migration notes | IMPLEMENTED in 0.14.0; see `governance/qa-report.md` §11 |
| Release 0.14.0 | IMPLEMENTED; scorecard 87/100 with the agents' round-7 ratings (§11), above the DS-47 bar; superseded by 0.15.0 |
| Deferred from audit 2: unused-token gate and lint for font-weight/line-height/breakpoints (T-06, T-07), PricingTable phone layout (D-11), AdminDetail/Booking/App missing states (D-06), Cover (D-24), SegmentedControl forced-colors ring, copy-gate coverage, Admin list at 320 px, English locale (D-10) | IMPLEMENTED in 0.13.0, completed in 0.13.1; T-08 closed in 0.14.0 |
| Reference implementations for core controls (`platforms/`: Angular 22.3.2 strictTemplates, Expo SDK 58.1.1 strict TS), hover/pressed contrast in the runner, sort-target fix, Expo theme keyed by mode, Arabic font families and border widths in the Expo theme, `.ak-scrim` | IMPLEMENTED in 0.15.0; independent rounds 8 and 9 with fixes (§12); scorecard 88/100 with the agents' round-9 ratings (lower rating where they differed), 3 above the DS-47 bar; round-9 fixes author-verified; **APPROVED by the owner 2026-12-05** (supersedes the pending 0.11.1–0.14.0 approvals) |
| Release {{VERSION}}: first stable public version; content equals 0.15.0 plus the AK-PREP repository changes (PREP-07) | IMPLEMENTED, pending owner approval (D-07) |
| Screen-reader passes (VoiceOver, TalkBack, NVDA), real devices, native-speaker Arabic review, production Angular/Expo libraries in AK-Core, Codex audit | PLANNED (need people, devices or AK-Core) |

## How AK-Core consumes this system

1. `libs/shared/design-tokens` takes `exports/dtcg/` (resolver + sets) as its **only** input and generates code with its own pipeline (Terrazzo or Style Dictionary). `tokens.json` is the artifact's display view, generated, never edited by hand (C-02).
2. Web/Admin may also drop in `exports/ak-default.css` + `exports/ak-components.css` directly (cascade layers `ak.tokens, ak.base, ak.components, ak.utilities`). Angular components wrap these classes; they never restyle them.
3. APP imports `exports/expo/theme.ts`.
4. Claude Design prompts paste `exports/prompt-digest.txt` (AK-CORE 15.4).
5. Fonts are self-hosted per `exports/fonts/`.
6. Icons: `exports/icons/sprite.svg` (symbols `ak-icon-<name>`) and `exports/icons/icons.json` (name, group, label, mirror).
7. A client brand is a scoped primitive swap: see `exports/brands/demo-aubergine.css` for the shape (DS-12).

## Contribution rules

- Change values only in `source/model.ts`; run `node source/build.ts`; commit generated files with the source change in one change.
- New semantic or component token: name it by role, add a usage note (when / when not), add its contrast pairs to `source/checks.ts`.
- A rename or removal needs a deprecation entry below and keeps the old name for one minor version.
- Never lower a contrast requirement or the CVD gate to make a build pass.

## Versioning

Semantic versioning on the whole system. `MAJOR` = a semantic or component token renamed or removed, or a component API break. `MINOR` = new tokens, components or variants. `PATCH` = value tuning that keeps every check passing. A deprecated token stays for one minor version with `$deprecated` (DTCG) and its replacement in its usage note.

## Deprecations

| Old | New | Reason | Removed in |
| --- | --- | --- | --- |
| `--size-control` (bundle.css helper) | `--density-control-height` | Density model (DS-11) | removed in 0.4.0 |
| `exports/dtcg/{light,dark,hc}.tokens.json` | `exports/dtcg/mode-{light,dark,hc,hc-dark}.tokens.json` | Mode sets renamed beside density sets | removed in 0.2.0 (no consumers yet) |
| `source/*.py` generator | `source/*.ts` | Golden Path is Node/TS (C-05) | moved to `archived/` in 0.2.0; `archived/` is not in the repository since {{VERSION}} (CP-1; kept in the owner's backup) |

## Changelog

- **{{VERSION}}** (IMPLEMENTED, pending owner approval (D-07)) — First stable public version (D-08). Content equals 0.15.0 plus the AK-PREP changes (PREP-07): the internal history 1.0.0-rc.1…1.4.0 is renumbered 0.1.0…0.15.0 (mapping table above; nothing deleted); 12 files that the system needs but that were missing from the tree are restored from the owner's backup (`design-system.json`; `platforms/angular/` `.gitignore`, `package.json`, `package-lock.json`, `tsconfig.json`; `platforms/expo/` `.gitignore`, `package.json`, `package-lock.json`, `tsconfig.json`; `qa/` `package.json`, `package-lock.json`, `tsconfig.json`); `api/`, `archived/` and `manifest.json` (`api/` 112 files and `manifest.json`: Claude Design artifacts; `archived/` 4 files: the retired generator, see Deprecations; none has a producer in the repository) are removed from the tree per CP-1 and kept in the owner's backup. Round 0 itself changed no token or API. Clean-environment QA (AK-PREP) found 150 findings that were already present in 0.15.0 and are now fixed in CSS: single-line truncation (`.ak-chip > span`, `.ak-list__text > *`, `.ak-file__name > *`, `.ak-topnav__brand`) used `overflow: hidden`, which also clipped the block axis, so glyphs taller than the line box (fallback fonts, Arabic marks, WCAG 1.4.12 text spacing) were cut off. These now use `overflow-x: clip; overflow-y: visible` (correction, round 1: the ellipsis did not show for grid and flex items, see below). Error-summary links (`.ak-errsum a`) are at least 24 px high (`--size-target-pointer`, WCAG 2.5.8). No markup change.
  **D-10 round 1 fixes (2026-12-12)** — independent review of 1.0.0 (Codex P1-01…P3-02, ds-design-auditor DD-01…DD-16, ds-tech-auditor DT-01…DT-16) found 1.0.0 is *not* content-equal to 0.15.0; all findings fixed:
  - **Tokens and exports.** New size tokens `--size-otp-digits` (6ch), `--size-dash-length` (4px), `--size-dash-gap` (3px). Expo `theme.ts`: `size` keeps only px values; the font-relative `underlineOffset` (0.18em) and `otpDigits`/`otpTracking` move to a new `sizeRelative` export as `{ value, unit }` (they were exported as `null`); the build now fails instead of exporting a non-number. DTCG: `ch` sizes are numbers with a `com.ak-core` unit extension, like `em`. Light shadows and the light scrim are computed from the active brand's `palette-neutral-12`: the demo brand layer re-emits them (it kept the default warm tint before), and the resolver description says brands regenerate elevation.
  - **Build gates.** Contrast composites translucent colours (fg over bg, a translucent bg over `color-bg-canvas`) and fails a pair that has no result in every mode; it skipped `rgba` pairs before. New pair: ghost text on the transparent ghost background. Raw-value lint now checks `var()` fallbacks, every length unit (ch, vw, vh, vi, dvh, cq*, pt …), angles (only 45deg orientation steps), named colours in every colour property, unitless SVG stroke lengths, and physical `left`/`right` properties and values (README rule 4 is now enforced). DTCG: a token nested under another token now fails the build; the one that exists since 0.x (`size.sidebar.rail` under `size.sidebar`) is listed in `source/build-report.json` (`dtcgNested`) and left for an owner decision, because renaming it changes a DTCG path.
  - **Component CSS.** Truncating grid/flex items get `min-inline-size: 0` (and grid tracks `minmax(0, 1fr)` on `.ak-field`, `.ak-combobox`, `.ak-popover`, `.ak-list__text`, `.ak-file__name`), so long strings no longer push past their neighbours. Chips: single-line ellipsis that really shows, remove button stays on screen, dismiss button 24 × 24 px (44 px hit area on touch density). Dialog and toast entrance animations and the TopNav chevron turn only without reduced motion. Indeterminate progress sweeps in the reading direction (RTL mirrored). DataGridAdvanced: `scroll-padding` for the frozen columns and the sticky header, header cells stack above frozen body cells, only the first column stays frozen below 768 px. Forced colours: menu-item focus outline, current page (Pagination), selected and in-range days (date pickers) and the current nav item (Sidebar, MobileDrawer) use `SelectedItem` or outlines. Toast text actions move under the message on phones; popover actions wrap; the calendar popover is border-box. OtpInput, chart dashes, code blocks and popovers no longer use raw `ch`, unitless dash lengths, `text-align: left` or `vw`.
  - **Decisions taken in round 1 (accessible and RTL-first; owner may revisit):** (1) *List, Card titles and file names wrap* instead of ending in an ellipsis or a 2-line clamp, so no text is hidden (DD-11, DD-08); only chips keep a single-line ellipsis and then carry the full value in `title` and in the remove button's name. (2) *Accent rule (DD-07)*: "one primary action per view, marked by the accent fill"; accent used as text, border, focus, selection or current-item cue inside components does not count. (3) *Angular ids (DT-16)*: `akId()` draws from a root-provided `AkIds` service (one counter per application instance, so server render and hydration agree) instead of a module counter. (4) Batch 8 rows (state templates, Divider, Spinner) are labelled APPROVED (0.15.0) like Batches 1–7, because they were part of the approved 0.15.0 content.
  - **Cards.** Long-string fixtures in List, FileUpload, Filters and MultiSelect; Card shows focus, not selected, unavailable, loading and long-title states and uses the fixture price (Gold EGP 450 per guest); booking summary says "Balance before the event" (glossary); Web home hero has the lead and proof line; emails inside Arabic sentences are isolated with `<bdi>`; APP states sit inside the APP shell; ColorRoles and DataViz mark Arabic with `lang`/`dir` and add an Arabic RTL card; every guideline states its forced-colours behaviour.
  - **QA runner.** Containment check (text cut without an ellipsis, ellipsis without the full text in a `title`, flex/grid children escaping their container, text overflowing a visible box) at 320/390/640 px and with text spacing; checkbox/radio labels are measured as targets; `qa/accepted.json` entries must name page and mode, reflow and contrast entries must bound the node count (horizontal scroll counts the elements that stick out), clipping entries need a detail pattern, and an entry that matches nothing in a full run fails.
  - **Platforms.** Angular `akButton`: a capture listener blocks every click handler while busy (a plain `(click)` could run before). Expo `AkButton`, `AkCheckbox`, `AkSwitch`: `minWidth` 48 as well as `minHeight`.
  - **Docs.** README, `design-system.json`, `governance/migration.md` (0.15.0 → 1.0.0 now lists the consumer-visible changes), `qa/package.json`, the CI example (paths, Node 24.16.0, actions pinned by commit SHA) and `governance/qa-report.md` §14.

- **0.15.0** (APPROVED by the owner 2026-12-05) — Platform readiness: `platforms/angular` (akButton, akIconButton, ak-text-field, ak-checkbox, ak-switch, ak-tabs, confirm dialog on CDK, toasts) and `platforms/expo` (theme provider, AkButton, AkTextField, AkSwitch, AkCheckbox), both typechecked in strict mode with pinned versions (DS-52); `npm run platforms` in `qa/`. The Expo typecheck found a real defect: `colors` was keyed `hcDark` while `Mode` is `hc-dark`, so `colors[mode]` failed; now keyed by mode (migration note). QA runner checks hover and pressed text contrast (first 40 interactive elements per page, 4 modes; break test catches 1.05:1). Table sort buttons are at least 24 px tall. After independent round 8: one named alertdialog on the CDK container, destructive-first button order as in the Dialog card, `.ak-scrim`, `(pressed)` output that never fires while busy, toasts pause while hovered or focused, Tabs read direction without CDK bidi, switch/checkbox hints as descriptions; Expo text uses the system families (Arabic faces for `ar`) through a font resolver, RTL guidance and `dir`, errors in the field name plus an announcement, busy not announced as disabled, sizes and borders from the theme (new `fontFamiliesAr`, `borderWidth` exports); the runner checks every text node with opacity composited, icon-only controls, one element per further variant, and reports background images for review. After round 9: Tabs read the tab list's computed direction; the icon check reads the drawn shape; the BulkActionsBar ghost icon button keeps contrast on hover and press (a defect the new icon check found); Arabic mono stays IBM Plex Mono.

- **0.14.0** — Type styles read `--type-<style>-{size,line-height,weight,tracking}` tokens (Latin and Arabic) that alias the `--font-weight-*` scale (adds `--font-weight-display` 380), and the lint now covers the type classes and the Arabic type rules (T-08). New `qa/` package: one command runs the build, a strict TypeScript check of the generator and exports, and a Playwright + axe-core runner (4 modes, forced colors, id references, keyboard walk, reflow at 320 and 640 px, WCAG 1.4.12 text spacing, target size) with an accepted-findings file and per-card ARIA snapshots (`qa/aria/`). Long ids and file names wrap on phones instead of overflowing (ids move to their own line first). Rounds 5–7: the runner checks focus by pixel diff with a 3:1 floor, verifies demo states, composites translucent colours, compares ARIA snapshots (missing or changed fails) (catches forced-colors and transparent-ring regressions), adds SVG-text and control-border contrast, reflow at 390 px, a visual baseline mode and scoped accepted entries; CommandPalette results are grouped and shortcut hints hidden from assistive technology; Divider and Spinner cards; TabBar strips match the main bar; filter button says how many filters are active; Node ≥ 22.18 and a committed lock file for `qa/`. `governance/migration.md` (0.11.0 → 0.14.0) and a CI example (`qa/github-actions.example.yml`, tags marked unverified). DS-51 definition of done.

- **0.13.1** — Fixes from independent round 3: unused-token gate allowlists exact names (a new unused token in any family fails); lint also fails `font:` shorthand with numbers or weight keywords, font-weight keywords, em/rem breakpoints, declarations split over lines and inline `style` attributes, reads template sources instead of the previous build, and documents what `fixed-canvas` exempts; SegmentedControl forced-colors ring drawn inside the segment; KPI values no longer break inside numbers; not-found state uses a non-existent booking number and correct wording; sign-in state says the date is no longer held; DS-50 adds the 12-hour clock and `exports/locale/format.ts` (formatTime, formatDate, formatDateTime) so code matches the cards; KpiStat date and fixture note on illustrative aggregates.

- **0.13.0** — Closes the items deferred from audit 2 (round 3 found T-06/T-07 only partly closed; completed in 0.13.1, T-08 planned). Tokens: font-weight and line-height tokens (`--font-weight-*`, `--line-height-*`), breakpoints `bp-xs` (400) and `bp-sm` (480); component and preview CSS write breakpoints as `{bp-*}` placeholders resolved from the tokens at build time; lint now fails raw font-weight, line-height, z-index and px breakpoints; semantic motion tokens alias their primitives; a new gate fails any unused token that is not a documented product scale (140 listed in `source/build-report.json`). Cards: TemplateAdminDetailStates (loading, load failed, not found, no access); booking offline and sign-in required; APP load failed and sign-in required; PricingTable shows stacked plan cards on phones with the recommended plan first; bilingual Cover with version; Admin list tighter below 400 px. Copy gate also enforces Arabic terms and lowercase phrases from the glossary. English formatting decided: en-GB with US spelling (DS-50).

- **0.12.1** — Fixes from independent audit 2: focus visible in forced colors (Windows High Contrast) on 950 of 966 stops before round 2, then on Rating and the grid/pricing segmented controls (SegmentedControl card borderline, re-check PLANNED); demo brand follows system dark, `prefers-contrast` and forced colors; Dialog title wraps at 320 px; DataGridAdvanced active cell gets a 4 px ring on focus in all four modes (plus selected fill in light and dark); exit motion 0 ms under reduced motion; sample story aligned (second payment 28,350 due 7 March; cancellation free up to 7 days; one status per booking; Admin counts and totals from the fixture sheet; Grand Nile Hall from EGP 280); banned terms and real brand names removed, with a build gate; Arabic product buttons use the verbal noun; layout primitives `.ak-stack`, `.ak-cluster`, `.ak-card-grid` replace preview classes in templates; Admin KPIs and booking summary adapted for phones; docs synced.

- **0.12.0** — Three state-template cards (Admin list: loading, first use, no results, load failed, no access; Web booking: loading, form error, payment failed, date taken; APP home: loading, first use, offline). One fixture sheet; every card now tells the same sample story (BK-2026-004812 = Mona El-Sayed, 81,000, 24,300 paid). Content glossary with one term per concept and Arabic plural rule. Overlays use the z-index scale; density blocks read the per-density tokens; `data-closing` exit animation uses the exit duration and easing. Web home shows three venue cards. Status IMPLEMENTED for the three new cards.

- **0.11.1** — Fixes from the first independent audit: focus ring on FAB and current page link; text fields, popovers and calendars reflow at 320 px; tokens.css moved into the `ak.tokens` layer so reduced motion, forced colors and Arabic type metrics apply in previews; chart direct labels, bulk-bar icon and read-only borders meet contrast; Slider group name, AdminDetail tabs, DatePicker `aria-controls`, plain-table selection, Sidebar toggle label, palette shortcut text; pricing table keeps its rows on mobile (scrollable, sticky first column); templates get mobile navigation, one primary action, honest subtitles; Admin switches to touch density below 768 px; RTL progress no longer double-flipped; upcoming steps dashed with a neutral icon; Arabic calendar headers use narrow names; card component tokens wired; inventory, prompt digest, locale and README cross-references corrected; US English spelling pass.

- **0.11.0** (released then as 1.0.0, "first stable release") — Signed off by the owner on 2026-12-04. Same content as 0.10.0; component statuses move to APPROVED; `00_Guide` mapping added (C-06).

- **0.10.0** (Batch 8, QA) — 13 accessibility defect groups fixed (contrast in bulk bar, busy button and chart legend; listbox, grid, list and tab-bar ARIA; focusable labelled table scroll regions; focus ring restored on controls reset with `all: unset`); `governance/qa-report.md` with method, scorecard and AK-Core text changes.

- **0.9.0** (Batch 7) — 6 page templates composed only from system components (Web home, venue detail, booking flow; Admin list and detail; APP home), DataGridAdvanced (frozen columns, groups, role=grid keyboard model) and LocaleReference + `foundations/08-locale.md`, both generated from Intl/ICU on every build.

- **0.8.0** (Batch 6) — 10 APP pattern cards shown in a phone frame: SafeAreaScaffold, LargeTitleHeader, TabBar, FAB, BottomSheet, ActionSheet, PullToRefresh, SwipeActions, PermissionPriming, InAppNotification. New tokens: `size-fab`, `size-tabbar`, `size-grabber`, `size-phone`.

- **0.7.0** (Batch 5) — 15 Web marketing cards: SectionHeader, Hero, FeatureGrid, LogoStrip, Testimonial, Rating, PriceDisplay, PricingTable, Faq, CtaBand, NewsletterSignup, ContactForm, Gallery, VideoShell, MapCard. New token `size-logo`; new icon `play` (75 total). New build gate: every class used in a preview must be defined. Fix found by that gate: 14 earlier cards used non-existent `title-sm` / `title-md` classes — now `heading-sm` / `heading-md`, so card headings render at the intended size.

- **0.6.0** (Batch 4) — 12 feedback and state cards: Alert, InlineMessage, OfflineBanner, Progress, Skeleton, EmptyState, ErrorState, PermissionDenied, FileUpload, Drawer (side panel), ConsentBanner, AssistantChat. New tokens: `size-side-panel`, `size-progress`, `size-chat`. New icons: `thumb-up`, `thumb-down`, `stop` (74 total).

- **0.5.0** (Batch 3) — 19 data, picker and overlay cards: MultiSelect, Slider, DatePicker, DateRangePicker, TimePicker, Card, List, DataGrid, BulkActionsBar, Filters, DescriptionList, Avatar, Popover, Timeline, Accordion, TreeView, KpiStat, ChartKit, CodeBlock. Calendar previews generated from Intl/ICU (week start, month and weekday names, Hijri echo). New tokens: `size-avatar-xs|sm|md|lg`, `size-slider-track`, `size-slider-thumb`, `size-chart`. Fixes: fieldsets no longer grow to min-content on phones; disabled listbox options styled.

- **0.4.0** (Batch 2) — 17 input and navigation cards: ButtonGroup, SplitButton (with Menu surface), Password, NumberStepper, PhoneInput, OtpInput, SearchField, Kbd, SegmentedControl, Breadcrumbs, Pagination, Stepper, TopNav, MobileDrawer, Sidebar, CommandPalette, Footer. New tokens: `size-sidebar`, `size-sidebar-rail`, `size-drawer`, `size-palette`, `size-nav-panel`, `size-otp-tracking`. New icons: `sidebar`, `corner-down-left`, `key`. Build now fails on any `var(--x)` that no token defines. Deprecated `--size-control` removed. Fixes: combobox check icon shows only on the selected option; field hints can carry a warning icon.

- **0.3.0** (Batch 1) — 20 component cards with Arabic RTL and English LTR panels and a four-mode strip: Button, IconButton, Link, Icons, FormField, TextField, Textarea, Select, Combobox, Checkbox, Radio, Switch, Dialog, Toast, Tooltip, Tabs, Badge, StatusTag, Table, ReskinDemo. Reference CSS `exports/ak-components.css` (tokens only, lint-gated). 68 original icons + sprite. Demo brand `demo-aubergine` passes the full contrast gate on every build. New tokens: `size-visually-hidden`, `size-mark`, `size-tooltip`, `size-popover`, `size-toast`, `size-field`, `size-dialog-sm|md|lg`, `duration-loop`. Inventory `Status` renamed `StatusTag`. Component inventory and iconography sections.

- **0.2.0** (Batch 0) — Personal data removed from samples (F-01, F-02). Resolver `version` → `2025.10`; DTCG semantic tokens are now aliases (F-03, F-08). Generator ported to TypeScript (F-05); build fails on contrast, CVD, tier or raw-value violations (F-06). New `hc-dark` mode (F-10). Density modifier compact/default/touch (F-17). Expo theme and prompt digest exports (F-04, F-24). Forced-colors and reduced-transparency support; two-tone focus ring (F-11, F-12). Categorical palette re-solved — min ΔE 8.0 light / 9.4 dark across all CVD simulations; diverging scale now blue ↔ orange (F-13, F-14). Ramps monotonic; accent 10–12 and signature 7–8 values shifted (F-15). Shadows tinted from the neutral ramp (F-29). Danger dark ramp calmer (F-26). Hairlines 1px (F-27). Arabic measure in rem (F-28). New roles: skeleton, tooltip, control-hover, selected, overlay borders, focus-ring-inner, elevation aliases, `signature-numeral-text` (F-19, F-25). CSS export v2 with layers and `light-dark()` (F-18). Self-hosted font contract (F-07, F-16). `text-wrap` rules (F-30). Meta names aligned to AK-CORE 14.7 (F-31).
- **0.1.0** — Foundations.

## Decisions

| ID | Decision |
| --- | --- |
| DS-01…07 | 0.1.0 decisions (phased delivery, two token files, framework-neutral previews, Google Fonts in previews, rc versioning, one HC mode → superseded by DS-09, hex shipped with OKLCH kept) |
| DS-08 | Plex Sans + Plex Sans Arabic, Fraunces + Amiri |
| DS-09 | Modes light, dark, hc, hc-dark |
| DS-10 | Web defaults to light; Admin and APP follow the OS |
| DS-11 | Densities compact (Admin), default (Web), touch (APP + mobile Web) |
| DS-12 | Resolver modifiers `mode × density`; brand = swappable base set |
| DS-13 | Western digits everywhere; Arabic-Indic per product |
| DS-14 | Gregorian primary; optional Umm al-Qura Hijri line (sa on, ae opt-in) |
| DS-15 | CSS scroll-driven reveals + same-document View Transitions on by default on Web; heavy effects opt-in |
| DS-16…21 | Keep accent, signature, neutral, radius, motion (+ critically damped springs), motif |
| DS-22 | Original AK icon set; Lucide only as a coverage checklist |
| DS-23 | TypeScript generator; Terrazzo parser validates DTCG |
| DS-24 | Native platform features first, with fallbacks |
| DS-25 | Batch order per the upgrade plan |
| DS-26 | Component state attributes: native ARIA first (`aria-pressed`, `aria-selected`, `aria-busy`, `aria-disabled`, `aria-invalid`); `data-ak-state` only to force hover/active/focus in previews and tests |
| DS-27 | Disabled controls stay focusable (`aria-disabled`) and show a visible reason; native `disabled` only where the reason is shown next to it |
| DS-28 | Icons ship as a sprite + JSON in `exports/icons/`, not as artifact assets (one source, no duplicates) |
| DS-29 | PhoneInput: default country from the product locale, searchable list of all countries with Egypt + GCC pinned, value stored as E.164 |
| DS-30 | Web TopNav uses APG disclosure navigation (buttons + panels), never ARIA menu roles |
| DS-31 | Paging by platform: Admin numbered + range + page size; Web "load more" with count; APP infinite scroll with an end marker; position kept in the URL |
| DS-32 | One-time codes use one input (`autocomplete="one-time-code"`), not one box per digit |
| DS-33 | ChartKit is library-neutral: tokens, rules and SVG references; the chart library is chosen at AK1 and themed from the same tokens. The plot area stays LTR in RTL pages; text follows the page |
| DS-34 | Calendar week start, month and day names come from the locale (Intl/ICU), not from a fixed setting |
| DS-35 | DataGrid in Batch 3 = core grid (toolbar, sticky first column, sort, selection + bulk bar, columns, density, one-cell inline edit, column priorities); frozen columns, grouping and arrow-key grid navigation in Batch 7 |
| DS-36 | Arabic avatar initials use one letter (Arabic letters join) |
| DS-37 | Consent baseline: Egypt PDPL (Law 151/2020; Executive Regulations by Decree 816/2025) and Saudi PDPL (enforced since 14 Sep 2024); GDPR wording added when EU visitors are targeted. Reject is as prominent as Accept; nothing pre-ticked; consent recorded with banner version. Copy needs legal review per product |
| DS-38 | AssistantChat is labelled as AI, shows sources on factual answers, offers copy and helpful/not-helpful feedback, a stop control, and never books or pays without an explicit confirmation |
| DS-39 | Testimonials and logos: real, verified reviews and logos with written permission only; system cards use labelled fictional placeholders |
| DS-40 | Marketing media: product-supplied photos only; system shows media slots, never stock imagery; third-party video and maps load only on user request |
| DS-41 | One AK identity on iOS and Android (same tokens, components and motion) while keeping platform conventions: back behaviour, safe areas, swipe-to-dismiss, sheet button placement, system pickers |
| DS-42 | Every gesture has a non-gesture path (Close buttons on sheets, row menus for swipe actions, Refresh action for pull-to-refresh) — WCAG 2.5.7 |
| DS-43 | Locale formatting only through Intl with the tags in `foundations/08-locale.md`; money stored as minor units + ISO 4217; Arabic shows the currency after the number (`12,450.00 ج.م.`) |
| DS-44 | Templates are compositions of system components only; a template that needs a new component adds it to the inventory first |
| DS-45 | Web tab bar is navigation: `<nav aria-label>` + `aria-current="page"`; `role=tablist` only for in-page tabs (Tabs component) |
| DS-46 | Every scrollable region (table wraps, code) is keyboard reachable: `tabindex="0"`, `role="region"` and a name |
| DS-47 | Disabled text and controls are exempt from contrast (WCAG 1.4.3) and never carry information; release bar for 0.11.0 = scorecard ≥ 85, zero serious/critical axe findings outside the accepted list, zero gate failures, owner sign-off |
| DS-48 | Every data-driven page template ships with a state card for the states its data can reach (loading, empty/first use, no results, error, no access, offline), each with a way out. Web home is static marketing content and is exempt. Narrowed in 0.12.1 (audit 2, D-06); the missing sets shipped in 0.13.0: TemplateAdminDetailStates, BookingStates offline and sign-in required, AppStates load failed and sign-in required |
| DS-49 | Sample data comes only from `foundations/09-sample-data.md`; UI words come only from `foundations/10-content-glossary.md` |
| DS-50 | English screens use US spelling with `en-GB` formatting: day-first dates (14 Mar 2027, 14/03/2027) and Monday-first calendars, with a 12-hour clock and an upper-case day period (`exports/locale/format.ts`: `formatTime` → 8:00 PM, `formatDate` → Sun 14 Mar 2027 without the comma Intl puts after the weekday), as Egypt and the Gulf read times; Arabic uses `ar-EG` with Western digits (8:00 م). Owner decision given in the Cowork session on 2026-12-04 (question on audit 2, D-10); hour cycle added in 0.13.1 (round 3, D-28) |
| DS-51 | Definition of done for a component or template: tokens only (build gates pass); RTL and LTR card; all states its data can reach; guideline README (use/avoid, states, ARIA, keyboard, screen-reader output, reduced-motion and forced-colors behaviour, Expo/React Native mapping); copy from the glossary and data from the fixture sheet, Arabic copy reviewed by a native speaker; `qa/run.ts` with 0 findings outside `qa/accepted.json`, a reviewed `qa/aria/<Card>.yml` and a reviewed visual diff (`--visual --compare`); migration row for any markup or API change; inventory row and changelog entry; status IMPLEMENTED until the owner approves. The runner does not cover hover/pressed contrast, screen-reader speech, real devices or browser zoom: those need people and devices (PLANNED for AK-Core) |
| DS-52 | `platforms/` holds typechecked reference implementations (Angular 22.3.2 + CDK; Expo SDK 58.1.1 / React Native 0.88.1) for the core controls. They apply only system classes or theme values and encode each component's role, keyboard and state contract; AK-Core builds production components to the same contract and keeps them passing `qa/` |

## Claude Design `00_Guide` files (C-06, decided 2026-12-04)

Each platform folder (Web, APP, Admin) gets the same eleven guide files. Each file is **generated from this system** (never hand-copied) and shows only the cards whose inventory platform matches the folder. Generator status: PLANNED (to be built in AK-Core tooling from `exports/` and `components/`).

| File | Content | Source in AK Default |
| --- | --- | --- |
| `00-00-index.html` | What the system is, how to use the guide, version | `README.md`, Cover |
| `00-01-brand-layer.html` | Brand swap rules, re-skin demo | `foundations/01-brand-layer.md`, ReskinDemo |
| `00-02-color.html` | Roles, modes, contrast, data-viz colours | `foundations/02-color.md`, ColorRoles, DataViz |
| `00-03-typography.html` | Faces, scale, Arabic/Latin pairing, loading | `foundations/03-typography.md`, TypeSpecimen |
| `00-04-space-layout.html` | Space, grid, density, breakpoints, safe areas | `foundations/04-space-layout.md` |
| `00-05-motion.html` | Durations, easing, reduced motion | `foundations/05-motion.md` |
| `00-06-iconography.html` | Icon set, sizes, mirroring | `foundations/07-iconography.md`, Icons |
| `00-07-components.html` | Every component card for the platform + guideline | `foundations/06-component-inventory.md`, `components/*` |
| `00-08-patterns-templates.html` | Patterns, page templates and their state cards for the platform | Batch 6, 7 and 8 cards |
| `00-09-locale-content.html` | Locale formatting, numbers, dates, money, bidi | `foundations/08-locale.md`, `09-sample-data.md`, `10-content-glossary.md`, LocaleReference |
| `00-10-accessibility-qa.html` | WCAG 2.2 AA rules, release bar, QA method | `governance/qa-report.md`, this file |

## Open questions

1. AK-CORE text changes C-01…C-07 — listed in `governance/qa-report.md` §5 (all decided; C-06 below).
2. ~~Currency display in Arabic locales~~ — closed by DS-43 (Intl output, currency after the number).
