# QA report — AK Default: history from Batch 8 (§1–§12, old numbers 1.0.0–1.4.0 = 0.11.0–0.15.0), release 1.0.0 (§13–§19) and release 1.0.1 (§20)

> **Renumbered on 2026-12-08 (AK-PREP, D-08) — old numbers in this report.** This report is a historical record and keeps the version numbers it was written with. Read them through this mapping: 1.0.0-rc.N (or rc.N) → 0.N.0; 1.0.0 → 0.11.0; 1.0.1 → 0.11.1; 1.1.0 → 0.12.0; 1.1.1 → 0.12.1; 1.2.0 → 0.13.0; 1.2.1 → 0.13.1; 1.3.0 → 0.14.0; 1.4.0 → 0.15.0 (full table in `governance/governance.md`). The owner approval of 2026-12-05 recorded in §12 applies to 0.15.0. Release 1.0.0 is 0.15.0 plus the D-10 fixes of rounds 0–5 (D-10 round-N review fixes, N = 1–5, answer review round N), so its content is *not* equal to 0.15.0 (changelog in `governance/governance.md`, consumer changes in `governance/migration.md`; corrected in round 4, Codex P1-01). The owner approved it on 2026-12-14 (PD-016) and it was released that day (tag `ak-default-v1.0.0`); the claims of §1–§12 do not cover it, §13–§19 do. In §1–§12 "1.0.1" is the old number of 0.11.1; the release 1.0.1 of December 2026 is §20 only. WCAG success-criterion numbers (1.4.3, 1.4.10, 1.4.11, 1.4.12, 1.4.13) are not versions.

> **Correction (1.1.1).** Five author claims in §8 (1.1.0) were not reproduced by independent audit 2: every focus stop visible (false in forced colors, 136 stops), no overflow except FileUpload (Dialog Arabic title clipped at 320 px), DataGridAdvanced active cell stronger on focus (0 px change), exit motion 0 ms under reduced motion (was 120 ms), unused tokens wired (only partly). See §9; the provisional 86 in §8 is replaced by §9.

> **Correction (1.0.1).** Two claims in §1 below were wrong when 1.0.0 shipped: (1) "912 of 912 focus stops show a visible indicator" — the author's detector counted a switch to a *transparent* outline as a visible change, so it missed FAB and the current-page link; (2) "no horizontal scroll in component and template cards" — text fields overflowed at 320 px and ContactForm/PhoneInput at 390 px. The scorecard in §4 is replaced by §7. Sections 1–6 are kept unchanged as the record of what was claimed.

Date: 2026-12-04. Author: Claude (Cowork) for the owner. Status: APPROVED by owner (2026-12-04), who released 1.0.0 on this report without waiting for an independent audit. This is an author self-assessment, not an independent audit.

## 1. What was checked and how

| Check | Tool and settings | Scope | Result |
| --- | --- | --- | --- |
| Build gates | `node source/build.ts` | 104 contrast pairs × 4 modes + demo brand, CVD ΔE, tier discipline, raw-value lint, undefined-token and undefined-class gates | VERIFIED: 0 fails |
| Automated accessibility | axe-core 4.10.3 in Chromium (Playwright), tags `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa, best-practice`, reduced motion on | 105 preview pages × light, dark, hc, hc-dark at 1280 px, and light at 390 px (525 page runs) | VERIFIED after fixes: 0 violations except the accepted items in §3 |
| Keyboard walk | Playwright, Tab through every preview until focus cycles; a stop passes when the element or one of its 3 ancestors changes outline, box-shadow, border or background on focus | 105 pages, 912 focus stops, light 1280 px | VERIFIED after fixes: 912 of 912 stops show a visible indicator |
| Horizontal scroll | `scrollWidth > viewport` | 105 pages at 1280 and 390 px | VERIFIED: none in component or template cards (3 foundation specimens, see §3) |
| Visual review | Screenshots read by the author | Changed cards (light) + dark, hc and hc-dark samples of Batches 3–7 (Admin list, chart kit, assistant chat, pricing table, venue detail, booking flow, advanced grid) | Done by the author; no defects found in the samples |

Not done (cannot be done honestly from this environment): screen-reader passes (VoiceOver, TalkBack, NVDA), real-device APP checks, 200 % browser zoom on every card, Angular and Expo implementations. These stay PLANNED for AK-Core.

## 2. Defects found and fixed

| ID | Card(s) | Finding (rule) | Fix |
| --- | --- | --- | --- |
| QA-01 | BulkActionsBar | "Select all 248" link 1.87:1 on the inverse bar (color-contrast) | Link-variant buttons in the bar use `--color-text-inverse` |
| QA-02 | Button | Busy label dimmed to 3.73:1 (color-contrast) | Busy state keeps full-contrast label; spinner + `aria-busy` carry the state |
| QA-03 | ChartKit | Legend text in the series colour, 3.13:1 (color-contrast) | Legend text uses secondary text; only the swatch takes the series colour |
| QA-04 | Combobox | `role=status` inside `role=listbox` (aria-required-children) | Loading and no-result popups are not listboxes; they hold the status text |
| QA-05 | DataGrid | `aria-label` on an `<a>` with no `href` or role (aria-prohibited-attr) | Disabled page link gets `role="link"` + `aria-disabled` |
| QA-06 | DatePicker, DateRangePicker | Day buttons had `role=gridcell` with no row parent (aria-required-parent) | The `<td>` is the grid cell and carries `aria-selected`; the button stays a plain button |
| QA-07 | LogoStrip | `<li role=img>` (aria-allowed-role, list) | `<li><span role="img" aria-label>` |
| QA-08 | MultiSelect | Focusable checkbox inside each option and a button inside the listbox (nested-interactive, aria-required-children) | Decorative `.ak-check__box` driven by `aria-selected`; footer moved outside the listbox |
| QA-09 | Skeleton | `aria-label` on a plain `div` (aria-prohibited-attr) | Visually hidden `role="status"` text (then "Loading venues"; superseded by the 1.0.0 content pass: now "Loading projects") |
| QA-10 | TabBar, FAB, SafeAreaScaffold, TemplateAppHome | `aria-selected` on buttons; tablist and navigation mixed (aria-allowed-attr) | One pattern: `<nav aria-label>` + `aria-current="page"` on the current item (DS-45) |
| QA-11 | Cover, ColorRoles, DataViz, TypeSpecimen | No `<title>` (document-title) | Titles added |
| QA-12 | Table, DataGrid, DataGridAdvanced, TemplateAdminList, LocaleReference | Scrollable table region not reachable by keyboard (scrollable-region-focusable, at 390 px) | `tabindex="0"` + `role="region"` + a name on every `.ak-table-wrap` (DS-46) |
| QA-13 | Table, DataGrid, DateRangePicker presets, SwipeActions, DataGridAdvanced, CommandPalette | No focus indicator: `all: unset` removed the shared ring (WCAG 2.4.7) | Shared two-tone ring re-stated for those controls; palette search row shows a focus underline |

## 3. Accepted items (not defects)

| Item | Why it is accepted |
| --- | --- |
| `color-text-disabled` samples on ColorRoles (2.3–2.6:1) | WCAG 1.4.3 exempts inactive components; the token note already says "not for information" (DS-47) |
| Cover, ColorRoles and TypeSpecimen overflow at 390 px | Documentation specimens with fixed artboards, not product UI; the gallery shows them at card width |
| `landmark-one-main`, `page-has-heading-one`, `region`, duplicate-landmark rules | Harness noise: each preview is a fragment shown twice (Arabic and English panels); products have one `main` and one `h1` per page |

## 4. Scorecard (100 points, author self-assessment)

| # | Area | Points | Evidence | Gap that cost points |
| --- | --- | --- | --- | --- |
| 1 | Token architecture (DTCG 2025.10, tiers, single source, resolver) | 9 / 10 | Build gates; Terrazzo parse check 2026-12-04 | Component-tier tokens exist for button, input, card and grid only; other components read semantic tokens directly |
| 2 | Colour and contrast (4 modes, CVD, demo brand) | 10 / 10 | 104 pairs × 4 modes + demo brand, axe colour-contrast clean in all modes | — |
| 3 | Typography and bilingual RTL/LTR | 9 / 10 | Every card rendered RTL + LTR; ICU-generated calendars and locale table | Arabic font rendering not checked on iOS/Android devices |
| 4 | Layout and responsive | 9 / 10 | No horizontal scroll at 390/1280 in component and template cards | 200 % zoom not checked card by card |
| 5 | Automated accessibility | 9 / 10 | axe 525 runs, 13 defect groups fixed | Automated tools catch only part of WCAG |
| 6 | Keyboard and focus | 9 / 10 | 912 focus stops with visible focus | Composite widgets' arrow-key behaviour is specified in docs, not executed (static previews) |
| 7 | Component coverage and states | 9 / 10 | 101 cards incl. loading/empty/error/denied/offline states and 6 templates | Composite-widget states shown as static snapshots, not live behaviour |
| 8 | Documentation (READMEs, do/don't, inventory, foundations) | 9 / 10 | README per card, inventory, 8 foundation files, governance, prompt digest | No migration guide yet (none needed before 1.0.0) |
| 9 | Platform readiness (Angular, Expo) | 6 / 10 | CSS exports, Expo theme, RN mapping notes | Not yet implemented or tested in Angular or Expo |
| 10 | Governance and honesty (status labels, versioning, decisions) | 9 / 10 | Status table, DS-01…DS-47, changelog | Screen-reader and device evidence still missing |
| | **Total** | **88 / 100** | | |

Proposed release bar for 1.0.0: total ≥ 85, no open serious or critical axe finding, no gate failure, owner sign-off. rc.10 met all four; released as 1.0.0 on 2026-12-04.

## 5. AK-Core text changes (from conflicts C-01…C-07)

| ID | AK-CORE section | Change | Status in AK Default |
| --- | --- | --- | --- |
| C-01 | 14.4 (token naming example) | Replace `button.primary.bg.hover` with `button.primary.bg-hover`: in DTCG 2025.10 a node is a token or a group, never both; states are hyphenated leaves. CSS variable stays `--button-primary-bg-hover` | Applied |
| C-02 | 14.x (token files) | `exports/dtcg/ak-default.resolver.json` is the only input to `libs/shared/design-tokens`; `tokens.json` is a generated display view, never edited | Applied |
| C-03 | 14.4 (modes) | Modes are light, dark, hc, hc-dark; `prefers-contrast: more` + dark resolves to hc-dark | Applied |
| C-04 | 29.1 (resolver note) | Resolver `version` is the string `2025.10` (not a date) | Applied since Batch 0 |
| C-05 | ADR-0011/0013 (tooling) | No AK-CORE change needed: the generator is now TypeScript (`source/build.ts`, Node 22, no dependencies) | Closed |
| C-06 | 14.6 (00_Guide files) | Replace the 14.6 file list with the eleven files `00-00-index` … `00-10-accessibility-qa` defined in `governance/governance.md`; each is generated from this system per platform, never hand-copied | Decided (owner chose the proposed names); generator PLANNED |
| C-07 | 16.3 (performance budgets) and 19.2 (CSP) | Products self-host subset WOFF2 from `exports/fonts/`; only design-system previews may load Google Fonts | Applied |

## 6. Hand-off

> Historical record of 2026-12-04 (internal version 0.11.0, then called 1.0.0). It was answered by the audits in sections 7 and later. It is not an active task for a reader, a reviewer or an agent.

The author asked for an independent audit of that version: build, axe in four modes, keyboard walk, and each line of the scorecard in section 4. The text of the request is in the release tag `ak-default-v1.0.0` (this file, section 6); it is not repeated here, so that no tool takes it for a request.

## 7. Independent audit 1 and 1.0.1 (2026-12-04)

**Who:** two Claude subagents started with fresh context and read-only access, not the author. Agent A: technical and accessibility (axe, id references, state contrast, non-text contrast, target size, reflow at 320 px, token hygiene, RTL). Agent B: product design and documentation (36 cards rendered at 1280/390 and in dark, hc, hc-dark; copy, data, docs and governance consistency). They are independent of this report but are the same model family as the author, so they are not a substitute for a human or Codex audit.

**What they found:** 16 technical findings (3 serious) and 25 design/docs findings (4 high). Both confirmed the build, the id references (298, 0 missing), state-text contrast (992 nodes, 0 failures), target size and RTL logic are clean.

### Fixed in 1.0.1

| Finding | Fix |
| --- | --- |
| T-01 FAB, T-02 current page link, T-13 menu items: no or weak focus indicator | Two-tone ring re-stated on top of their own shadows; menu items use `--border-width-focus` |
| T-03, T-04 reflow at 320/390 px (text fields, listbox, popover, filter panel, toast, button groups, calendars) | Inputs size from `flex` instead of intrinsic width; popovers border-box and capped to the viewport; toast text wraps; groups scroll; calendars fill narrow screens |
| T-05 tokens.css outside a cascade layer, so reduced motion, forced colors and Arabic type metrics never applied in previews | tokens.css written inside `@layer ak.tokens`, declared first; verified: overlay duration 0 ms with reduced motion |
| T-06 Slider range group unnamed; T-07 AdminDetail tabs without ids/controls; T-09 language links without `lang`; T-10 `aria-selected` on plain table rows; T-11 DatePicker without `aria-controls`; T-12 Sidebar label changed with state; T-14 icon-only shortcut | Named group via `aria-labelledby`; tab ids, `aria-controls`, labelled panel; `lang` + `hreflang`; `data-selected`; `aria-controls` + popup id; constant label + `aria-expanded`; visually hidden "Enter" |
| T-08 card component tokens unused | `.ak-card` reads `--card-bg` / `--card-border`; `card-bg` now maps to `color-bg-surface-raised` (no visual change) |
| T-15 read-only field border 1.4:1 | `--color-border-strong` |
| D-01 pricing table hid every feature row below 768 px | Table kept, scrollable labelled region, sticky row headers |
| D-02 templates had no navigation below 1024 px | Menu button in TemplateWebHome TopNav and TemplateAdminList page head |
| D-03 chart direct labels 3.1:1 | Direct labels use text colour; the series colour stays on lines and legend swatches |
| D-04 bulk-bar "Clear selection" icon 2.3:1 | Inverse text colour |
| D-05 RTL progress flipped twice | Extra flip removed (engines mirror `<progress>` natively) |
| D-06 upcoming step looked complete; steps identical in hc-dark | Upcoming steps dashed with a neutral icon; current step thicker |
| D-07 Arabic weekday headers collided | Narrow ICU names in Arabic headers; full names stay in `abbr` |
| D-08 template subtitles claimed parts that were not there | Subtitles now list only what each template contains |
| D-11 three primary buttons on Web home | Nav action is secondary; one primary per viewport |
| D-12 Admin stayed compact on phones | Admin switches to touch density below 768 px; the template no longer hard-codes compact density (fixed in round 3) |
| D-13 grid cell error clipped | Invalid cell grows; error text wraps |
| D-14 inventory dishonest (Divider, Spinner APPROVED without cards; missing rows) | Divider and Spinner PLANNED (1.1.0); ReskinDemo row added; `Icon` row renamed `Icons`; Cover README added |
| D-15 TabBar/TopNav inventory contradicted DS-45/DS-30 | Rows corrected |
| D-17 prompt digest had colours only | Digest now carries 9 rules, core space/radius/type/motion values and the component list with status |
| D-18, D-19, D-20 doc contradictions and broken references | README widths and mode count, brand layer status, locale references, typography currency rule, governance numbering corrected |
| D-21 every APP status bar showed the offline icon | Removed |
| D-22 Admin brand in a display face | Text face in Admin |
| D-10 (part) second payment due after the event; D-23 (part) copy | Due date 7 March; "Pay EGP 24,300 now"; "حجزان"; one Arabic term for "Most booked"; US English spelling pass |

### Re-check after the fixes (author, corrected harness)

| Check | Result |
| --- | --- |
| Build gates | 0 fails |
| axe-core 4.10.3, 105 pages × 4 modes at 1280 px + light at 320 px, 1.5 s settle so entrance animations finish | 0 violations outside §3 (ColorRoles disabled samples; TypeSpecimen at 320 px is a fixed artboard) |
| Keyboard walk (round 3) with a detector that ignores transparent outlines, reduced motion on, run separately in light and hc-dark | Light: 916 stops; hc-dark: 914 stops (the agent's walk counts about 950 with a different stop definition). Every stop shows a visible change except DataGridAdvanced's active cell, whose ring is always shown while it holds the roving tab stop; it now also gets a stronger ring on focus |
| Reflow (round 3) at 320, 360, 390 and 1280 px, checking overflow against the page, the panel and clipping app shells | 0 overflow except designed cases: SwipeActions row offset (the revealed actions), Tabs list, ButtonGroup and SegmentedControl (scroll inside their box), table and pricing regions (scroll, labelled, focusable; pricing has a visible "swipe" hint on phones), FileUpload's visually hidden input. Below 400 px the Web nav's "Book a visit" moves into the menu |

### Round 2 — independent re-verification of the fixes (same two agents)

Agent A confirmed T-02, T-03, T-05 (reduced motion 0 ms, forced-colors Highlight ring, Arabic metrics 17/29.75 px), T-06…T-08, T-10…T-15 fixed, and found: T-01 still broken in hc/hc-dark (`--elevation-overlay` is `none` there and voided the box-shadow list); a new clip of TemplateWebHome below 360 px; the Pagination page-size select collapsed to 24 px; LocaleReference samples without `lang`. Agent B confirmed D-01…D-07, D-11, D-13…D-15, D-17…D-22 fixed, and found: D-12 not fixed (the template hard-coded compact density); the Admin menu button floating on its own row; no scroll cue on the pricing table; Arabic and English pay buttons out of sync; stale rows in governance (912 stops, 88/100, "re-verification below", README version).

### Round 3 — fixes for round 2 (author, re-checked with the harness above)

FAB ring no longer includes the elevation token; app shell track `minmax(0, 1fr)`, brand truncates, "Book a visit" moves into the menu below 400 px; selects size to content; `lang` on every LocaleReference sample; compact density removed from the Admin template and the menu button sits inline with the title; pricing hint on phones; Arabic pay button "ادفع 24,300 ج.م. الآن"; governance and README rows corrected. axe after round 3: 0 violations outside §3 in all four modes at 1280 px and in light at 320 px.

### Still open (PLANNED, 1.1.0 or later)

| Finding | Why not now |
| --- | --- |
| D-09 template loading/empty/error/payment-failed variants | New cards; needs your review |
| D-10 one fixture sheet for all sample data | Needs a data decision; contradictions in shipped cards were fixed individually |
| D-16 four-mode strips on more cards | Coverage is via automated 4-mode axe runs, not strips |
| D-23 copy glossary ("Retry now" / "Try again" / "Reload"), D-24 visual polish items, D-25 phone field direction | Content and layout decisions for you |
| T-16 unused tokens (z-index scale, per-density tokens, exit motion) | Wiring them changes stacking and motion behaviour; needs its own check |
| Screen readers, real devices, 200 % zoom, Angular/Expo builds, Codex audit | Not possible from this environment |

### Scorecard (re-scored after audit 1)

| # | Area | 1.0.0 claim | 1.0.1 | Note |
| --- | --- | --- | --- | --- |
| 1 | Token architecture | 9 | 8 | Unused z-index/density/exit tokens (T-16) |
| 2 | Colour and contrast | 10 | 9 | SVG labels and bulk-bar icon had slipped past axe |
| 3 | Typography and bilingual | 9 | 9 | Arabic metrics now really apply in previews |
| 4 | Layout and responsive | 9 | 8 | Fixed; 200 % zoom still unchecked |
| 5 | Automated accessibility | 9 | 9 | |
| 6 | Keyboard and focus | 9 | 9 | Detector corrected |
| 7 | Components and states | 9 | 7 | Templates show the ready state only (D-09) |
| 8 | Documentation | 9 | 8 | Corrected; glossary and fixture sheet pending |
| 9 | Platform readiness | 6 | 6 | |
| 10 | Governance and honesty | 9 | 8 | 1.0.0 shipped two wrong claims; corrected here |
| | **Total** | 88 | **81** | Below the 85 release bar set in DS-47 |

**Consequence:** 1.0.1 is a valid patch of what shipped, but by DS-47's own bar the system is at 81/100 and needs your approval as a patch below the bar. Closing D-09 (template states) and T-16 (token wiring) is the shortest path back above 85.

## 8. 1.1.0 — closing the deferred items (author checks; independent audit 2 in §9)

| Deferred item | What shipped in 1.1.0 |
| --- | --- |
| D-09 template states | TemplateAdminStates, TemplateBookingStates (renamed `TemplateFlowStates` in 1.0.0), TemplateAppStates (DS-48) |
| D-10 fixture sheet | `foundations/09-sample-data.md`; Table, DataGridAdvanced, Drawer, Dialog, CommandPalette, DescriptionList and TemplateAdminList aligned to it |
| D-23 glossary | `foundations/10-content-glossary.md`; "Retry now" → "Try again", "Delete booking" → "Cancel booking" |
| T-16 unused tokens | z-index scale on overlays and FAB dock; density blocks read `--density-*-{compact,default,touch}`; exit animation via `data-closing` uses `--motion-duration-exit` / `--motion-easing-exit` |
| D-24 (part) | Web home shows three venue cards |

Author re-check after 1.1.0 (corrected harness): build 0 fails; axe 108 pages × 4 modes at 1280 px + light at 320 px: 0 violations outside §3; keyboard walk 948 stops (light) and 950 (hc-dark), every stop visible on focus; reflow at 320/390/1280 px: no overflow except FileUpload's visually hidden input.

Provisional scorecard (author, before audit 2): tokens 9, colour 9, typography 9, layout 8 (200 % zoom unchecked), automated a11y 9, keyboard 9, components and states 9, documentation 9, platform readiness 6, governance 9 = **86/100**. It becomes final only after independent audit 2.

## 9. Independent audit 2 and 1.1.1 (2026-12-04)

**Who:** two new Claude subagents with fresh context and read-only copies of 1.1.0. Agent A: technical and accessibility (axe 108 pages × 4 modes, id references, state and non-text contrast incl. SVG text, target size at 320/390/1280, reflow at 320, keyboard walk in all four modes and in forced colors, token hygiene, cascade layers, RTL). Agent B: product design and documentation (216 light renders at 1280/390, 60 mode renders, ~30 cards viewed closely, copy, sample data, docs). Same model family as the author: not a substitute for a human, Codex or screen-reader audit.

**Found on 1.1.0:** 7 technical findings (T-01 high: focus invisible in forced colors on 136 of 948 stops) and 25 design/docs findings (D-01…D-04 high: payment date after the event, refund that contradicted the cancellation policy, three different version numbers, APPROVED labels on changed cards).

### Fixed in 1.1.1 (two rounds)

| Finding | Fix | Re-check by the agents |
| --- | --- | --- |
| T-01 focus invisible in forced colors | Forced-colors `outline … Highlight !important` on `:focus-visible` and demo states; `.ak-control:focus-within`; segmented and rating labels (round 2) | Round 1: 136 → 16 invisible stops. Round 2: Rating, DataGrid and PricingTable segmented FIXED (240–358 px change); SegmentedControl card borderline (28 px) — outline moved further out afterwards, not re-verified by the agents |
| T-02 demo brand ignored system dark, contrast-more and forced colors | Brand block uses `light-dark()`; `prefers-contrast: more` and forced-colors blocks | FIXED (measured in all three) |
| T-03 Dialog Arabic title clipped at 320 px | Title `min-inline-size: 0; overflow-wrap: anywhere` | FIXED |
| T-04 grid active cell unchanged on focus | Resting: control-width selected border; focused: 4 px ring + selected fill (round 2 for hc/hc-dark) | FIXED in all four modes (round 2: 3,481–3,682 px change in light/dark; 576 px in hc/hc-dark, where only the ring thickens because the selected fill equals the surface) |
| T-05 exit motion under reduced motion | `--motion-duration-exit: 0ms`; colour/opacity feedback keeps `duration-fast` as documented | FIXED |
| D-01, D-02, D-07, D-08, D-12, D-23 sample story | Second payment 28,350 due 7 March; cancellation free up to 7 days; 004812 Confirmed everywhere; Admin counts and totals from the fixture; packages per venue (Grand Nile from 280); invoice due 10 March | FIXED (D-07, D-12 completed in round 2) |
| D-03, D-04, D-20, D-21 docs | One version (1.1.1) in README, exports and digest; digest allows IMPLEMENTED flagged as pending review; inventory and digest say "APPROVED (1.0.0); release 1.1.1 pending owner re-approval"; README, inventory header, locale typo, 00_Guide map, state READMEs synced; this section | FIXED / completed in round 2 |
| D-05 Admin states without page frame | Page head and filters in every state, 5 columns (phone: same 2 columns as the list), no New booking in no-access, page-head button secondary where the state has its own primary, filters kept in load-failed (round 2: R-1, R-2, R-3) | FIXED; the 3 round-1 regressions (two primaries, filters missing in load-failed, skeleton columns on phones) FIXED in round 2 |
| D-09, D-16, D-22, D-25 copy | Glossary terms fixed in all cards; Arabic product buttons use the verbal noun (rule 6); no real brands; Arabic rewrites. Build gate reads the glossary "Do not use" column but enforces only capitalised English terms (11 of 25) plus fixed patterns; lowercase and Arabic terms are left to review | Cards FIXED; gate PARTIAL |
| D-13 preview classes in templates | `.ak-stack`, `.ak-cluster`, `.ak-card-grid` in components.css | FIXED |
| D-14, D-15 phone layouts | Admin list hides Client/Date/Total below 768 px; KPI strip auto-fits (2-up at 320 after round 2); booking summary with total and VAT before the form | FIXED; low leftover: at 320 px the status pills start cut inside the (scrollable, labelled) table region |
| D-17, D-18, D-19 | 4 stars + 4.6; shortcut keys LTR; same 4 tabs in TabBar and APP home | FIXED |
| D-10 English locale | en-GB formatting with US spelling documented as a proposal | PARTIAL: needs owner decision |

### Deferred (PLANNED 1.2.0)

T-06 unused tokens (143 of 542) and T-07 lint for font-weight, line-height and px breakpoints; D-06 missing state cards (AdminDetail; Booking offline/no-access; APP error/no-access) — DS-48 narrowed; D-11 PricingTable phone layout; D-24 Cover redesign.

### Scorecard (re-scored after audit 2)

| # | Area | 1.1.0 provisional | 1.1.1 | Note |
| --- | --- | --- | --- | --- |
| 1 | Token architecture | 9 | 8 | 143 unused tokens; raw font-weight/line-height pass lint (T-06/T-07 deferred) |
| 2 | Colour and contrast | 9 | 9 | Brand now follows OS modes |
| 3 | Typography and bilingual | 9 | 9 | |
| 4 | Layout and responsive | 8 | 8 | 200 % zoom unchecked; PricingTable phone deferred |
| 5 | Automated accessibility | 9 | 9 | |
| 6 | Keyboard and focus | 9 | 8 | Forced colors were broken in 1.1.0; fixed, final re-check below |
| 7 | Components and states | 9 | 8 | DS-48 narrowed; three state sets deferred |
| 8 | Documentation | 9 | 9 | Synced; copy gate partly tied to the glossary |
| 9 | Platform readiness | 6 | 6 | |
| 10 | Governance and honesty | 9 | 8 | 1.1.0 shipped five unreproducible claims; corrected here |
| | **Total** | 86 | **82** | Below the DS-47 bar of 85 |

### Round 2 re-verification (same two agents, targeted)

Agent A: T-04 FIXED in all modes; KPI reflow regression FIXED (0 clipped elements in the three Admin templates at 320/390 px, 76 targets, 0 failures); axe light + hc-dark on 8 changed cards: 0 violations outside §3; keyboard 126 stops per mode, 0 invisible; T-01 FIXED except the SegmentedControl card (borderline, 28 px). Agent B: D-04, D-07, D-10 (as declared), D-12, D-14, D-20, R-1…R-3 FIXED; D-09 gate PARTIAL (above); found the 320 px pill clipping (low). Both flagged that this section had referred to a re-check that was not written yet, and that D-07/D-12 were marked FIXED before their check; both corrected here.

Still open after audit 2 (PLANNED 1.2.0, besides the deferred list above): SegmentedControl forced-colors ring re-check; gate coverage of lowercase and Arabic glossary terms; Admin list status pills at 320 px; D-10 locale decision (owner).

## 10. 1.2.0 and 1.2.1 — closing the audit-2 deferrals, independent round 3

| Deferred item | What shipped in 1.2.0 |
| --- | --- |
| T-06 unused tokens | Semantic motion tokens alias their primitives; build gate fails any unused token outside documented product scales (palette primitives, breakpoints, page grid, chart palettes, motion primitives, scale steps); 140 such tokens listed with a reason in `source/build-report.json` |
| T-07 lint blind spots | `--font-weight-*` and `--line-height-*` tokens; `bp-xs`, `bp-sm`; `{bp-*}` placeholders in component and preview CSS; lint fails raw font-weight, line-height, z-index and px in `@media` |
| D-06 missing states | TemplateAdminDetailStates; booking offline and sign-in required; APP load failed and sign-in required |
| D-11 PricingTable on phones | Stacked plan cards below 768 px, recommended plan first; the table stays for wider screens |
| D-24 Cover | Bilingual tagline and version |
| Audit-2 leftovers | SegmentedControl forced-colors outline added (1.2.0 offset was partly clipped by the scroll container; 1.2.1 draws it inside the segment); Admin list tighter below 400 px; copy gate enforces Arabic terms and lowercase phrases (16 of 27 "Do not use" entries; single lowercase words such as "hall" stay review-only because they occur inside allowed names) |
| D-10 English locale | Owner decision: en-GB formatting, US spelling (DS-50) |

### Round 3 (same two agents, on 1.2.0)

Agent A ran the full suite on 109 pages: axe in 4 modes, 348 id references per mode (0 missing), keyboard walk with 998 stops in each of light, dark, hc, hc-dark and forced colors (0 invisible), target size (3,506 targets, 0 failures), reflow at 320/390 (only the Cover and TypeSpecimen artboards scroll). All earlier fixes still hold. Agent A could not reproduce "T-06/T-07 IMPLEMENTED": the lint missed the `font:` shorthand, em/rem breakpoints, keywords and the full scope of `fixed-canvas` (T-07, T-09), the type-style classes do not read the new tokens (T-08), and the gate allowlist matched whole families (T-10). Agent B confirmed D-11 and the copy-gate description, found no regressions from the token refactor, and found D-26…D-32: the not-found state showed an existing booking number, the sign-in state ignored the 15-minute date hold, 12-hour times vs DS-50, this section pointed to a round-3 record that did not exist yet, no record of the DS-50 decision, KPI figures breaking inside the number at 390 px, and KPI dates outside the fixture.

### Fixed in 1.2.1

| Finding | Fix |
| --- | --- |
| T-07, T-09 lint | Fails `font:` shorthand with numbers, font-weight keywords, em/rem in `@media`; `fixed-canvas` documented as exempting px/em, font-weight and line-height for artboards only |
| T-10 gate allowlist | Exact token names (66) plus palette primitives; a new unused token in any family fails |
| T-01 residual | SegmentedControl forced-colors outline drawn inside the segment (negative offset), so the scroll container cannot clip it |
| D-26, D-27 | Not found uses `BK-2026-009999` and says canceled bookings keep their number; sign-in says the date is no longer held and is re-checked before payment |
| D-28, D-30 | DS-50: en-GB with a 12-hour clock (`hourCycle: 'h12'`); decision recorded as the owner's answer in the Cowork session on 2026-12-04; `08-locale.md` states the default tags |
| D-29 | This section |
| D-31, D-32 | KPI values never break inside a number; KpiStat date 4 Mar 2027; fixture notes that KPI figures are illustrative aggregates |

Still open: T-08 type-style classes use their own weights and line heights (PLANNED 1.3.0); D-24 Cover keeps an English title (product name) and blocks that bleed off the artboard on purpose; screen readers, real devices, 200 % zoom, Angular/Expo builds and a Codex audit.

### Scorecard (author re-score after round 3)

| # | Area | 1.1.1 | 1.2.1 | Note |
| --- | --- | --- | --- | --- |
| 1 | Token architecture | 8 | 9 | Exact-name unused-token gate, weight/line-height/breakpoint tokens; T-08 open |
| 2 | Colour and contrast | 9 | 9 | |
| 3 | Typography and bilingual | 9 | 9 | |
| 4 | Layout and responsive | 8 | 8 | Phones fixed; 200 % zoom unchecked |
| 5 | Automated accessibility | 9 | 9 | 0 violations outside the accepted list on 109 pages × 4 modes |
| 6 | Keyboard and focus | 8 | 9 | 998 stops visible in 4 modes and forced colors |
| 7 | Components and states | 8 | 9 | Every data-driven template has its state card |
| 8 | Documentation | 9 | 9 | |
| 9 | Platform readiness | 6 | 6 | No Angular/Expo build yet |
| 10 | Governance and honesty | 8 | 9 | Every round recorded with corrections |
| | **Total** | 82 | 86 → **85** after round 4 | See round 4 below |

### Round 4 (same two agents, targeted, on 1.2.1)

Agent A confirmed every round-3 technical fix with probes: `font:` shorthand with numbers, em/rem breakpoints, font-weight keywords and values, raw calc lengths and durations all fail the build, and a new unused token in any family fails. SegmentedControl in forced colors now changes 336–720 px on focus; KpiStat has no overflow at 320/390. Axe and the keyboard walk in light and forced colors were clean on the changed cards. Agent A found four smaller lint gaps (T-11a declaration split over lines, T-11b keyword inside the `font:` shorthand, T-11c inline `style` attributes, T-11d previews linted one build late) and rated scorecard row 1 at 8 while T-08 is open. Agent B confirmed D-26, D-27, D-29, D-31, D-32, the version sync and the 320 px Admin list. Agent B disputed D-28: the `Intl` call written in DS-50 gives "8:00 pm" and "Sun, 14 Mar 2027", not the "8:00 PM" and "Sun 14 Mar 2027" in the cards. Agent B rated rows 3 and 8 at 8 until that was fixed.

Fixed after round 4 (author-verified, not re-checked by the agents): T-11a–d (lint reads template sources and inline `style` attributes, accepts a declaration ending at the line end, catches keywords in the shorthand; probes on a scratch copy fail the build as expected); D-28 (`exports/locale/format.ts`, generated by the build: `formatTime`, `formatDate` and `formatDateTime` produce "8:00 PM", "Sun 14 Mar 2027" and "الأحد 14 مارس 2027، 8:00 م", matching the cards; DS-50 points to it).

### Final scorecard (1.2.1, agents' ratings applied)

Tokens 8 (T-08 open) · colour 9 · typography 9 (DS-50 helper fixed) · layout 8 · automated a11y 9 · keyboard 9 · components and states 9 · documentation 9 (DS-50 helper fixed) · platform readiness 6 · governance 9 = **85/100**, exactly the DS-47 bar. Rows 3 and 8 at 9 rely on the D-28 fix, which only the author has verified. Still open: T-08 (type-style classes read the tokens, PLANNED 1.3.0); screen readers, real devices, 200 % zoom, Angular/Expo builds, a Codex audit.

## 11. 1.3.0 — T-08, reproducible QA in the repo, independent rounds 5 and 6

| Item | What shipped |
| --- | --- |
| T-08 type styles | `--type-<style>-size/line-height/weight/tracking` (+ `-ar`) tokens; weights alias `--font-weight-*` (new `--font-weight-display` 380); type classes and Arabic type rules read them; the lint now covers both blocks. Computed styles unchanged (checked: display-2xl 88px/380, heading-sm 18px/600, Arabic heading-sm 19px/600) |
| `qa/` package | `npm run all` = build + strict TypeScript check (generator, runner, Expo theme, locale helper: 0 errors with TypeScript 5.9.3) + `run.ts` (Playwright 1.63.0, axe-core 4.10.3) |
| New checks | Reflow at 640 px (200 % zoom of 1280, WCAG 1.4.4) and WCAG 1.4.12 text spacing; per-card ARIA snapshots in `qa/aria/` (109 files; 0 unnamed controls) as a screen-reader proxy |
| Fixes found by the runner | Booking id in the Dialog body overflowed at 320 px with fallback fonts; FileUpload names were truncated with an ellipsis on phones. Both now wrap below 480 px |
| Docs | `governance/migration.md`, `qa/github-actions.example.yml` (action tags not verifiable from this environment: marked ASSUMPTION), DS-51 |

(First author run of `qa/run.ts`, before round 5: 109 pages, 0 findings. Round 5 showed that run could not be trusted for focus visibility; see below.)

An ARIA snapshot is not a screen-reader test: it shows names, roles and states, not how VoiceOver, TalkBack or NVDA announce them.

### Round 5 (same two agents, on 1.3.0)

Agent A confirmed T-08 (256 computed-style comparisons against 1.2.1, 0 differences; the lint covers type classes and Arabic rules), the strict typecheck (an injected type error fails it) and the runner's reproduction of the author's numbers. Agent A then broke the runner: removing the forced-colors focus rule (the 1.1.0 regression) still gave "QA OK" because the runner compared computed styles, not pixels (T-12, high); transparent rings passed (T-13); there was no SVG-text, state or control-border contrast check (T-14); accepted entries hid every future failure of a rule on a page (T-15); any clip-path was skipped (T-16); target-size candidates and the inline-link exception were too broad (T-17); demo-state ancestors auto-passed (T-18); fonts, 390 px and some id attributes were not covered (T-19). Governance had two "Release 1.3.0" rows and a stale row, and §11 had no scorecard. Agent B found no typography change from T-08 in a pixel diff, confirmed D-28, and found: ids breaking right after "BK-" (D-33), a CI example that could not run (no lock file, Node 22.12 cannot run .ts without a flag; D-34), incomplete migration notes (D-35), §11 without a record (D-36), command-palette names that included the key hints and ungrouped results (D-37), TabBar strips with 3 tabs and an ungrammatical Arabic badge (D-38), "Filter 1" (D-39), and gaps in DS-51.

### Fixed after round 5

| Finding | Fix |
| --- | --- |
| T-12, T-13 | Focus check compares pixels of the focused element and up to three nearby ancestors (+8 px), focused vs blurred, with the caret hidden. A break test on a scratch copy (forced-colors rule removed, transparent-ring probe) now fails with 35 findings, where the old runner passed |
| T-14 | SVG text contrast and WCAG 1.4.11 control-border contrast in every mode (break test: 1.57:1 SVG text and 1.07:1 border caught). Hover and pressed states are still not checked (documented) |
| T-15 | Accepted entries can be scoped by mode and `maxNodes`; ColorRoles is limited to its 4 disabled samples |
| T-16…T-19 | Only `clip-path: inset(50%)` is skipped; target candidates include switch, checkbox, radio, link, menuitem roles and `summary`; the inline-link exception applies only to links inside a sentence; only the element's own demo focus state is noted; waits for `document.fonts.ready`; reflow also at 390 px; id references also check `aria-details`, `headers`, `list`, `form` and that `label[for]` points to a labelable element |
| New defects the stronger runner found | The FileUpload input (visually hidden) had no visible focus anywhere: the drop zone now shows the ring. ActionSheet items lost the forced-colors ring to their group's overflow: drawn inside. Links and group toggles in tables were under 24 px at 320 px: now 24 px |
| D-33 | Ids in headings and text become inline blocks below 480 px: they move to their own line and break only when still too wide |
| D-34 | `qa/package-lock.json` committed; Node ≥ 22.18 in `engines` and the CI example (still marked ASSUMPTION for tags) |
| D-35 | Migration notes complete (table row selection, Sidebar, DatePicker, Admin density, card tokens, read-only border, z-index and exit motion, glossary renames, palette, Divider/Spinner); the four 1.0.0 rows marked "rc only" |
| D-37, D-38, D-39 | Palette results grouped (`role="group"` + label), key hints `aria-hidden`; TabBar strips have the same 4 tabs, Arabic badge "حجوزاتي، حجزان جديدان"; filter button says "Filter, 1 active" |
| D-40 | Slider already had `aria-valuetext` (checked); no change |
| DS-51 | Adds native Arabic review, reduced-motion and forced-colors behaviour, Expo mapping, visual diff (`--visual --compare`), migration rows, and states what the runner cannot cover |
| Divider, Spinner | Cards, CSS, guidelines; inventory now IMPLEMENTED (no PLANNED core primitives left) |

Author run of the stronger runner on 1.3.0 (111 pages): 444 axe runs; 1,320 id references; 1,008 focus stops in each of light, dark, hc, hc-dark and forced colors, all with a pixel change except 10–18 demo cards per mode that show a fixed focus state; reflow at 320, 390 and 640 px; text spacing; target size; 111 ARIA snapshots with 0 unnamed controls. 0 findings outside `qa/accepted.json`.

### Round 6 (same two agents, on the round-5 fixes)

Agent A confirmed the stronger runner catches the forced-colors regression, transparent rings, a fifth low-contrast node, `clip-path: inset(0)` clipping and small `role=switch` targets; confirmed the FileUpload, ActionSheet and table-target fixes; and found no stop that lost its ring after the forced-colors `outline-offset` stopped being `!important` (1,008 stops × 5). It still found: no contrast floor on focus indicators (T-20), translucent SVG fills, SVG opacity and rgba borders skipped (T-21), and demo exemption still read from any ancestor (T-22). Agent B confirmed D-34–D-36, found D-33 still breaking at 320 px, stale committed ARIA snapshots (D-41: the copy step overwrote fresh files with old ones), the Filters card still "Filter 2", a weak current-tab cue in HC (shape missing), a busy button in the Spinner card styled as disabled (D-42) and a Divider README mismatch (D-43).

### Fixed after round 6

| Finding | Fix |
| --- | --- |
| T-20 | Focus check requires at least 20 pixels that differ from the unfocused frame by ≥ 3:1 (break test: a 1.09:1 ring now fails) |
| T-21 | SVG fill, fill-opacity and the opacity chain, and translucent borders are composited before the ratio (break tests: 1.41:1, 1.60:1 and 1.20:1 now fail) |
| T-22 | Demo exemption only for the element's own demo state or its field wrapper (`.ak-control`, chat composer) within two levels; a demo state on a generic ancestor fails (break test) |
| Runner accuracy | Transitions disabled during the run, so focused and blurred frames are end states (mid-fade frames had produced false low-contrast results) |
| D-41 | All 111 ARIA snapshots regenerated per card (each from the run that rendered it) and committed; `--aria` now fails on any difference and `npm run aria:update` rewrites after review; `npm run qa` includes it |
| D-33 | Dialog title steps down to the heading-sm size below 400 px and keeps the id with its question mark (`.ak-nowrap`) |
| D-38, D-39 | Current tab has a top bar (shape cue; Highlight in forced colors); Filters card says "Filter, 2 active" |
| D-42, D-43 | Spinner card busy button keeps the primary style (no `aria-disabled`), matching Button; Divider README lists all classes; both READMEs describe forced colors and reduced motion |
| Migration | Duplicate `--type-*` row removed |

Author run after round 6 (111 pages): 444 axe runs, 1,320 id references, 1,008 focus stops in each of 4 modes and forced colors (pixel change with a 3:1 floor; 10–18 demo states per mode noted), reflow at 320/390/640, text spacing, target size, 111 ARIA snapshots matching the committed files: 0 findings outside `qa/accepted.json`.

### Scorecard (1.3.0, round-6 ratings by the agents; rows changed by later fixes are marked)

| # | Area | Score | Basis |
| --- | --- | --- | --- |
| 1 | Token architecture | 9 | Agent A |
| 2 | Colour and contrast | 9 | Agent A |
| 3 | Typography and bilingual | 9 | Agent B |
| 4 | Layout and responsive | 8 | Agent B (D-33 at 320 px fixed afterwards, not re-checked) |
| 5 | Automated accessibility | 9 | Agent A |
| 6 | Keyboard and focus | 9 | Agent A (T-20 floor added afterwards) |
| 7 | Components and states | 9 | Agent B |
| 8 | Documentation | 8 → 9 | Agent B said 9 once snapshots and D-43 were fixed; both fixed afterwards, not re-checked |
| 9 | Platform readiness | 6 | Both: no Angular or Expo build yet |
| 10 | Governance and honesty | 9 | Agent B |
| | **Total** | **86** (85 if row 8 stays 8) | DS-47 bar 85 |

Still open, by priority: **high** — Angular and Expo implementations of the component layer (platform readiness), screen-reader passes (VoiceOver, TalkBack, NVDA) and real-device checks; **medium** — hover and pressed state contrast in the runner, a stored visual baseline in CI, native-speaker Arabic copy review (DS-51 requires it per component); **low** — `--type-*-line-height` values are their own numeric scale, Table sort buttons rely on the target-size spacing exception.

### Round 7 (same two agents, targeted) and final fixes

Agent A: every round-6 probe is now caught (1.09:1 ring, SVG opacity 1.41:1, rgba fill 1.60:1, rgba border 1.20:1, demo state on a generic ancestor, an edited ARIA snapshot); TabBar and Dialog spot checks clean; its own snapshot of all 111 cards is identical to the committed files. Two low items: a self-declared demo state with no ring passed (T-23) and a missing snapshot passed silently (T-24). Agent B: D-33, D-38, D-39, D-41, D-42, D-43 FIXED; rows 4 and 8 re-checked at 9.

Fixed after round 7 (author-verified with break tests): T-23 — a demo state counts only if it paints at least 20 pixels at ≥ 3:1 compared with the same element without the attribute (break test: a ringless self-declared demo now fails); T-24 — a missing snapshot fails unless `--update` is passed. Documented limit: rings that appear only after a `transition-delay` are not caught (transitions are disabled to compare end states).

Final author run (111 pages): 444 axe runs, 1,320 id references, 1,008 focus stops × 4 modes + forced colors, 9–18 verified demo states per mode, reflow at 320/390/640 px, text spacing, target size, 111 ARIA snapshots identical to the committed files: 0 findings outside `qa/accepted.json`.

### Final scorecard (1.3.0, agents' round-7 ratings)

Token architecture 9 · colour and contrast 9 · typography and bilingual 9 · layout and responsive 9 · automated accessibility 9 · keyboard and focus 9 · components and states 9 · documentation 9 · platform readiness 6 · governance and honesty 9 = **87/100**, above the DS-47 bar of 85 by 2. The T-23/T-24 fixes came after the last agent check.

Still open, by priority: **high** — Angular and Expo implementations of the component layer; screen-reader passes (VoiceOver, TalkBack, NVDA) and real devices. **Medium** — hover and pressed contrast in the runner; a stored visual baseline in CI; native-speaker Arabic review per component (DS-51). **Low** — `--type-*-line-height` is its own numeric scale; Table sort buttons rely on the target-size spacing exception; cosmetic space before the comma in hidden filter counts.

## 12. 1.4.0 — platform readiness, hover/pressed contrast, independent round 8

> **Owner decision 2026-12-05: 1.4.0 APPROVED.** Open items below stay open (Codex audit, screen readers and devices, production libraries in AK-Core); they are tracked as PLANNED, not as release blockers.

| Item | What shipped | Evidence (author) |
| --- | --- | --- |
| Reference implementations | `platforms/angular` (Angular 22.3.2 + CDK: akButton, akIconButton, ak-text-field, ak-checkbox, ak-switch, ak-tabs, confirm dialog, toasts) and `platforms/expo` (Expo SDK 58.1.1 / React Native 0.88.1: theme provider, AkButton, AkTextField, AkSwitch, AkCheckbox); versions checked on npm 2026-12-05 and pinned | `ngc` with `strictTemplates` and `tsc --strict`: 0 errors; break tests (unknown template property, unknown theme key) fail as expected. Not rendered in an app, not run on devices |
| Defect found by the Expo typecheck | `exports/expo/theme.ts` keyed colours `hcDark` while `Mode` is `hc-dark`, so `colors[mode]` failed to type-check for every app | Fixed: keyed by mode; migration note |
| Hover and pressed contrast | Runner hovers and presses the first 40 interactive elements per page in 4 modes and checks text against its composited background (presses leave before release, so no click fires) | Break test on a scratch copy: 1.05:1 pressed and 1.13:1 hover caught. Full run: 754 hover + 754 pressed checks per mode, 0 findings |
| Sort buttons | `min-block-size: var(--size-target-pointer)` | Target-size check clean |

Full author run on 1.4.0 (111 pages): 444 axe runs, 1,320 id references, 1,008 focus stops in each of 4 modes and forced colors, 3,016 hover and 3,016 pressed checks, reflow at 320/390/640 px, text spacing, target size, 111 ARIA snapshots identical to the committed files: 0 findings outside `qa/accepted.json`.

Not changed, recorded honestly: the filter button's accessible name still reads "Filter , 1 active" in Chromium (a space is inserted around the positioned visually-hidden span); moving the span inside the label did not change it.

### Round 8 (same two agents, on 1.4.0)

Agent A reproduced the §12 numbers on 111 pages (1,008 stops × 5, 0 findings outside the accepted list), confirmed both typechecks and the `hcDark` fix, and broke the new hover/pressed check: hover opacity, a second text span, background images, icon-only controls, `::after` text and elements after the first 40 were missed (T-28…T-30); mousedown handlers do run (T-31). In the Angular kit: two nested `alertdialog`s with the outer one unnamed (T-25), a toast timer that restarted while focus was inside (T-26), Tabs direction only through CDK bidi (T-27), busy click blocking uncertain. Agent B found the same dialog defect (D-46), a missing `.ak-scrim` (D-45), Expo text without the system fonts (D-44), `aria-invalid` that React Native ignores (D-47), no RTL guidance (D-48), hard-coded sizes against the kit's own rule (D-49), busy announced as disabled (D-50), copy and order differences from the cards (D-51), stale versions (D-52), governance rows that pre-claimed a score or named the wrong release (D-53, D-54) and ~500 MB of `node_modules` in the folder (D-55). Ratings: platform readiness 7 (from 6); documentation 8 and governance 8 until D-52…D-54 were fixed.

### Fixed after round 8 (author-verified)

| Finding | Fix | Check |
| --- | --- | --- |
| T-28…T-31 | Every text node with the opacity chain; icon-only controls against 3:1; first 40 plus one per further variant; background images reported as `state-on-gradient` for review; limits (pseudo-element text, mousedown handlers) written in the runner | Break tests: hover `opacity: .25` → 1.67:1 caught; icon hover → 1.13:1 caught |
| T-25 / D-46, D-45, D-51 | One alertdialog (CDK config carries role, `aria-modal`, `ariaLabelledBy`, `ariaDescribedBy`); `.ak-scrim` from `--color-scrim`; destructive first, safe action focused; sprite close icon, "Dismiss notification" | `ngc` strictTemplates 0 errors |
| T-26, T-27, busy | Toast pauses while hover or focus is inside; Tabs read the computed direction without CDK bidi; `(pressed)` output never fires while busy | `ngc` 0 errors |
| D-44, D-47…D-50 | Font families (Arabic faces for `ar`) via a resolver; `dir` + I18nManager guidance; error in the accessible name + `announceForAccessibility`; busy only; sizes, borders and disabled colours from the theme | `tsc --strict` 0 errors |
| D-52…D-55 | README, Cover and migration title say 1.4.0; 1.3.0 rows say 1.3.0; the 1.4.0 row no longer claims a score; `node_modules` removed after the checks (reinstall with `npm ci`) | — |

### Round 9 (same two agents, targeted, on the round-8 fixes)

Agent A: H1 (opacity), H2 (second span), H4 (icon on the `<svg>`) and H6 (41st+ element) now caught; H3 reported as `state-on-gradient`; H5 (`::after`) and H7 (mousedown) documented limits. T-25, T-26, busy `(pressed)` and the checkbox/switch descriptions confirmed by code; both typechecks pass. Disputed: Tabs still ignored a plain `dir="rtl"` section (T-27: `Directionality` is always provided in Angular 22, so the fallback never ran), `node_modules` was still in the folder, and icon strokes set on a child `<path>` were not read (T-32). Agent B: D-44…D-54 fixed; D-55 not (same `node_modules` point); four migration rows and the sprite requirement missing; Arabic mono face should stay Plex Mono.

### Fixed after round 9 (author-verified)

| Finding | Fix | Check |
| --- | --- | --- |
| T-27 | Tabs read the tab list's own computed `direction` at keydown (no CDK `Directionality`) | `ngc` strictTemplates 0 errors; not executed in a browser |
| T-32 | Icon check reads the first drawn shape (`path`, `circle`, `use`…) inside the `<svg>` | Break test: hover stroke on `path` → caught (12 findings on IconButton) |
| New defect found by the icon check | BulkActionsBar "Clear selection" icon on the inverse bar fell to 1.12–1.31:1 on hover/press in all four modes: ghost icon buttons in the bar now take the same hover/press colours as ghost buttons | Re-run of the affected cards: 0 findings |
| D-55 | `platforms/*/node_modules` deleted; README says to run `npm ci` | `platforms/` is now source only |
| Migration, docs | Rows for Expo busy/disabled, field name with error, toast close label + sprite, `.ak-scrim`, Arabic mono; sprite requirement in `platforms/README.md`; `fontFamiliesAr.mono` = IBM Plex Mono | — |

Full author run on 1.4.0 before the round-9 fixes (111 pages): 444 axe runs, 1,320 id references, 1,008 focus stops × 4 modes + forced colors, 902 hover + 902 pressed checks per mode, reflow at 320/390/640 px, text spacing, target size, 111 ARIA snapshots. 17 findings: the BulkActionsBar icon defect (16, fixed above) and the Cover snapshot (version text v1.3.0 → v1.4.0, reviewed and updated). Re-run of BulkActionsBar, IconButton, Toast, Tabs, Cover and Button with the final runner: 0 findings.

### Final scorecard (1.4.0, agents' round-9 ratings; where they differ, the lower one)

Token architecture 9 · colour and contrast 9 · typography and bilingual 9 · layout and responsive 9 · automated accessibility 9 · keyboard and focus 9 · components and states 9 · documentation 9 · platform readiness **7** (Agent A 7, Agent B 8) · governance and honesty 9 = **88/100**, 3 above the DS-47 bar. The round-9 fixes came after the agents' last check.

Still open, by priority: **high** — production Angular and Expo libraries in AK-Core (the kits are typechecked references, not rendered or run), screen readers (VoiceOver, TalkBack, NVDA) and real devices, an independent audit by a different model (Codex); **medium** — native-speaker Arabic review per component (DS-51), Expo Tabs/Dialog/Toast references, a rendered test of the Angular kit; **low** — `::before/::after` text and mousedown side effects in the state check, a `size.checkMark` token.

## 13. 1.0.0 — clean-environment QA (AK-PREP)

Date: 2026-12-08. Author: Claude (AK-PREP writer). Status: IMPLEMENTED, independent review pending. This section uses the new version numbers (D-08).

**What was found.** `tooling/validators/ds-qa-round.sh` rebuilds the system and runs QA from a clean scratch copy (Node v24.16.0, Playwright 1.63.0, axe-core 4.10.3, Chromium from the pinned Playwright). Round 0 on 1.0.0 (`ai/prep/evidence/ds-1.0.0/round-0/`) reported **150 findings**: `reflow/clipped-content` 108, `text-spacing/text-spacing-clipped` 38, `axe/target-size` 4. The 0.15.0 baseline (`ai/prep/evidence/ds-1.0.0/baseline-0.15.0/`) has the same 150, so they were there before the renumbering. §12 reported 0 findings for 0.15.0 (then 1.4.0), but that run used a different machine with different system fonts. The 150 are real defects that this environment exposed, not noise from the runner.

**Root cause.**

| Findings | Cards | Cause |
| --- | --- | --- |
| clipped-content 108, text-spacing-clipped 38 | FAB, FileUpload, Filters, List, MultiSelect, PullToRefresh, Sidebar, TemplateAdminList, TemplateAdminStates | Single-line truncation (`.ak-chip > span`, `.ak-list__text > *`, `.ak-file__name > *`, `.ak-topnav__brand`) used `overflow: hidden`. That clips both axes, but only the inline axis needed clipping. Every flagged element was clipped by 2–5 px in the **block** direction and never horizontally: scroll width equalled client width at 320/390/640 px. The glyphs were taller than the line box. The QA page loads no `@font-face` (`FONT_CSS` is optional, and `exports/fonts/` ships no WOFF2, see CONFLICT-PREP-010), so IBM Plex falls back to system fonts. On this machine those are Noto Sans and Noto Sans Arabic, whose ascent and descent are taller. Arabic marks (for example the shadda in "مؤكَّد") and WCAG 1.4.12 text spacing make the overflow worse. Users would see cut-off diacritics and descenders in any product whose web font fails to load, or on a platform with different fallback fonts. |
| target-size 4 (light, dark, hc, hc-dark) | ContactForm (English) | The error-summary links (`.ak-errsum a`) were inline. Each link fills its whole list item, so the inline-sentence exception does not apply. With only 2 px between them, the links were less than 24 px tall. |

**Fixes.** All fixes are in the source. There is no markup change and no change to the runner or `qa/accepted.json`.
- `source/components.css`: the four truncation rules now use `overflow-x: clip; overflow-y: visible` instead of `overflow: hidden`. The ellipsis still renders, because Chromium applies `text-overflow: ellipsis` with `overflow-x: clip`. Clipping is now limited to the inline axis, so the rules hold with any font metrics.
- `source/components.css`: `.ak-errsum a` is now `display: inline-flex; align-items: center; min-block-size: var(--size-target-pointer)` (24 px, WCAG 2.5.8).
- Regenerated by `node source/build.ts`: `components/bundle.css`, `exports/ak-components.css`, the token lists in `components/ContactForm/README.md` and `components/TemplateBookingStates/README.md` (renamed `TemplateFlowStates` in 1.0.0) (which now include `--size-target-pointer`), and `governance/governance.md` (changelog).

**Re-check.** A scratch copy with the fixes ran `node run.ts --aria` on 111 pages, with 444 axe runs and 111 ARIA snapshots: `QA OK: 0 findings outside qa/accepted.json`. The ARIA snapshots did not change. The full gate is in `ai/prep/evidence/ds-1.0.0/round-1/`.

**Still open.** Fonts are not shipped (CONFLICT-PREP-010), so QA runs on fallback fonts unless `FONT_CSS` is set. A QA run with the real IBM Plex faces needs a pinned source whose licence has been checked (SIL OFL 1.1, see `exports/fonts/README.md`).

## 14. 1.0.0 — D-10 round 1 fixes

Date: 2026-12-12. Author: Claude (D-10 writer). Status: IMPLEMENTED; re-review (round 2) pending. Input: round-1 reviews of commit c18b031 in `ai/prep/evidence/ds-1.0.0/round-1/` — Codex (P1-01…P3-02), ds-design-auditor (DD-01…DD-16) and ds-tech-auditor (DT-01…DT-16; DT-02 SHA256SUMS and DT-11 gate script are handled by the orchestrator, not here).

**Corrections to §13.** (1) "The ellipsis still renders" was true only for blocks: chips, list text and file names are flex or grid items, which keep `min-inline-size: auto` unless they are scroll containers. `overflow: hidden` had made them scroll containers (minimum 0); `overflow-x: clip` does not, so long text pushed past its neighbours with no ellipsis (DD-01, a regression of d91eb1f). (2) The runner could not see it: with `overflow-x: clip` the scroll width equals the client width, and no card had long strings (DD-02). (3) README and `migration.md` said 1.0.0 content equals 0.15.0; it does not (DT-01).

**What changed** (full list in the 1.0.0 changelog in `governance/governance.md` and in `governance/migration.md`):

| Area | Findings | Change |
| --- | --- | --- |
| Truncation and containment | DD-01, DD-02, DD-03, DD-11 | `min-inline-size: 0` and `minmax(0, 1fr)` tracks where text must shrink; chips keep a real single-line ellipsis with the full value in `title`; List text, Card titles and file names wrap (decision: nothing is hidden). Long-string fixtures in List, FileUpload, Filters, MultiSelect, Card. |
| QA runner | DD-02, P2-01, P2-02 | New containment check (text cut without ellipsis, ellipsis without full text in `title`, flex/grid children escaping their container, text overflowing a visible box) at 320/390/640 px and with text spacing; checkbox/radio labels measured as targets; scoped and bounded `qa/accepted.json` (page + mode required, `maxNodes` for reflow/contrast/clipping, `detail` for clipping, unused entries fail a full run); horizontal scroll counts the elements that stick out. |
| Forced colours | P2-03, DD-05, DT-07 | Menu-item focus outline; current page, selected/in-range day, current nav item in `SelectedItem` or outlines; every guideline states its forced-colours behaviour. |
| Motion | P2-04, DD-06, DT-05 | Dialog/toast entrance and TopNav chevron only without reduced motion; indeterminate progress mirrors in RTL. |
| Targets | P2-05, P3-01 | Chip remove 24 px (44 px hit area on touch); Expo controls `minWidth` 48. |
| Grid | DD-04 | `scroll-padding` for frozen columns and the sticky header, header z-order above frozen cells, one frozen column below 768 px (checked: `scrollIntoView` of every cell at 390 px leaves it clear of the frozen column in both directions). |
| Tokens, exports, build | P1-01, P1-02, P1-03, DT-03, DT-04 | Expo `sizeRelative` instead of `null`; contrast composites alpha and fails a pair without a result; shadows and light scrim follow the brand neutral; lint covers `var()` fallbacks, all length units, angles, named colours, SVG stroke lengths and physical left/right; three raw values replaced by tokens or logical CSS. |
| Platforms | P3-02, DT-16 | Angular busy guard as a capture listener; `akId()` from a root `AkIds` service. |
| Cards and copy | DD-07…DD-10, DD-12…DD-16, DT-06, DT-08 | See the changelog; decisions (accent wording, wrap vs ellipsis, Batch 8 status, id generator) are listed there. |
| Docs | DT-01, DT-09, DT-10, DT-12…DT-15 | README, migration, CI example (paths, Node 24.16.0, actions pinned by SHA, verified with `gh api` 2026-12-12), `qa/package.json`, `design-system.json`, this report's title; `qa/results/latest.json` is now a full run. |

**Containment fixes the new check found beyond the reported cards** (all fixed in CSS, none accepted): popover head and actions, combobox listbox at 320 px, date-picker popover box sizing, toast text squeezed by its actions on phones, date-range calendar with text spacing, Stepper current label on phones, KpiStat figures, alert body, full-width buttons in the drawer footer, button labels with text spacing (buttons now wrap instead of overflowing), the phone frame in APP state cards.

**ARIA snapshots changed on purpose (reviewed one by one):** Card, ColorRoles, DataViz, FileUpload, Filters, List, MultiSelect, TemplateAppStates, TemplateBookingFlow (renamed `TemplateFlow` in 1.0.0), TemplateWebHome — each diff only adds the new fixtures/states, the RTL card, the APP shell landmarks, the hero lead and proof line, or the corrected copy ("Balance before the event", fixture price). No other card's tree changed.

**Re-check.** Same method as §13: a scratch copy ran the build, `npm run typecheck`, `npm run platforms` and `node run.ts --aria` on all 111 cards, then `tooling/validators/ds-qa-round.sh ai/prep/evidence/ds-1.0.0/round-2-gate` rebuilt and re-ran everything from a clean copy. Results, logs and counts are in that directory (`SUMMARY.txt`, `11-qa.log`, `qa-results/latest.json`); `qa/results/latest.json` in this folder is the gate's full run. Not covered, as before: real web fonts (CONFLICT-PREP-010), screen readers and devices.

**Still open (owner decisions).** `size.sidebar.rail` sits under the token `size.sidebar` in the DTCG export (since 0.x); fixing it renames a DTCG path. *(Resolved in D-10 round 2: `size.sidebar` is now `size.sidebar.expanded`.)* The four round-1 decisions in the changelog (wrap instead of ellipsis, accent wording, Batch 8 status, id service) can be revisited.

## 15. 1.0.0 — D-10 rounds 2 and 3: method, fixes and gate

Date: 2026-12-13. Author: Claude (D-10 writer). Status: IMPLEMENTED; re-reviewed in round 4 (findings answered in §16). This section closes DT3-05: §14 described the round-1 method only, and `qa/results/latest.json` predated the round-2/3 checks.

**Inputs.** Round 2: reviews of commit 0f97ad4 in `ai/prep/evidence/ds-1.0.0/round-2/` (Codex P1-01, P2-CSS-01/02, P2-QA-01/02, P2-DOC-01, P3-01; ds-tech-auditor DT2-01…DT2-06; ds-design-auditor DD2-01…DD2-12). Round 3: reviews of commit 248c9aa in `ai/prep/evidence/ds-1.0.0/round-3/` (Codex P1-01, P2-01…P2-05, P3-01, P3-02; ds-tech-auditor DT3-01…DT3-10; ds-design-auditor DD3-01…DD3-09). Fixes and decisions: the 1.0.0 changelog in `governance/governance.md`; consumer changes: `governance/migration.md`.

**Method added in round 2.** QA runs at three densities (`--densities default,compact,touch`; findings carry their density); touch hit areas (box plus an absolutely positioned `::before/::after`) at least 44 px and never overlapping a neighbour; APP controls at least 48 px; every media query parsed and evaluated in the browser.

**Method added by the D-10 round-3 review fixes (re-reviewed in round 4).**

| Check | Rule | What it does |
| --- | --- | --- |
| Touch targets | `touch-target-size`, `touch-target-overlap`, `app-control-size` | Every surface at 360 and 390 px, once with touch density and once with a coarse pointer (`hasTouch`) at the authored density, plus a mobile-Web pass (390 px, authored density, fine pointer, targets whose `--ak-hit` is set). Range-slider thumbs are hit-tested with `elementFromPoint` along the track. |
| Focus walk | `focus-walk-incomplete` | The Tab walk ends only when focus wraps; reaching the cap (2000) is a finding (it stopped silently at 400 before). |
| Reduced motion | `reduced-motion` | With `prefers-reduced-motion: reduce` and the test overrides off, no element or pseudo-element has a running transition of anything but colour, opacity or shadow, and no animation runs. |
| Density | `density-platform` | 56 cases (platform none/web/admin/app × density none/compact/default/touch, on the element and nested) at 1280 and 390 px: APP is touch; on Web/Admin `data-ak-density` wins, else the platform default, touch below 768 px. |
| Frozen grid columns | `frozen-column-overlap` | At 320 and 390 px per density, each cell of a data row is moved into view from both ends of the scroll range (focus without scrolling, `scrollIntoView` nearest) and must not lie under a sticky cell. |
| Media queries | `invalid-media-query` | One grammar for build and runner (`source/media-grammar.ts`); counted once per page. |
| Build | lint and focus gates | Physical-direction lint (gradients, % positions, `clip-path`, `anchor()`, `position-area`, `@container`, whole-name RTL twins, bound and reasoned `ak-lint: physical`); every `all: unset` control needs a `:focus-visible` rule and a forced-colours outline. |

**Negative tests (scratch copies; not stored at the time, DT4-09 — re-run and stored with the round-4 review fixes, §16).** Each new check was shown to fire on a deliberately broken copy: a compact density on APP (4 `density-platform` findings), a 300 ms thumb transition (`reduced-motion` on Switch), a walk cap of 3 (`focus-walk-incomplete` in light and forced colours), a 20 px slider thumb box (`touch-target-size … thumb 20x20` in all four touch passes), the round-3 DataGridAdvanced second column (`frozen-column-overlap` at 320 and 390 px), a reset control without a forced-colours outline or without a `:focus-visible` rule (build fails), and 18 lint cases (gradient direction and angle, % position, `clip-path`, `anchor()`, `position-area`, `@container`, prefix twin, unreasoned, misplaced and empty `ak-lint: physical`).

**Defects the new checks found beyond the reported ones** (fixed in CSS, none accepted): calendar days 39 px at 360 px; the AssistantChat message box 42 px on a coarse pointer after `.ak-control` became `border-box`; DataGrid cells moved into view under its frozen first column (the plain grid had no scroll padding and a content-sized first column).

**ARIA snapshots changed on purpose:** Sidebar (the rail's Invoices link now reads "Invoices 4 due") and Slider (the typed Minimum/Maximum fields). No other card's tree changed.

**Gate.** `AK_DS_ALLOW_DIRTY=1 tooling/validators/ds-qa-round.sh ai/prep/evidence/ds-1.0.0/round-4-gate-draft` (draft: uncommitted tree). `qa/results/latest.json` in this folder was then that draft gate's full run (1.0.0 shipped with it; see §20). Result (2026-12-13T08:30Z, head edb2b95, dirty tree): steps 01–11 PASS, overall=DRAFT-PASS, QA 0 findings outside `qa/accepted.json` (444 axe runs, 1067 light-mode focus stops, 1250 touch targets at 360 px coarse, 111 reduced-motion pages, 56 density cases). The round-4 review then found DT4-06: this run was a draft, not a release gate.


## 16. 1.0.0 — D-10 round-4 review fixes: method, negative tests and gate

Date: 2026-12-13. Author: Claude (D-10 writer). Status: IMPLEMENTED; re-reviewed in round 5 (answered by the D-10 round-5 review fixes below). Inputs: round-4 reviews of commit 1e9c6d2 in `ai/prep/evidence/ds-1.0.0/round-4/` (Codex P2-CSSQA-01…03; ds-design-auditor DD4-01…DD4-10; ds-tech-auditor DT4-01…DT4-09, DT4-08 fixed in `tooling/validators/ds-qa-round.sh`). Fixes and decisions: the 1.0.0 changelog in `governance/governance.md` ("D-10 round-4 review fixes"); consumer changes: `governance/migration.md`.

**Method added by the D-10 round-4 review fixes.**

| Check | Rule | What it does |
| --- | --- | --- |
| Arabic RTL document | any rule, `dir: "rtl"`; `rtl-panel-missing` | Each card also runs as `<html lang="ar" dir="rtl">` (light, authored density): axe, id references, focus walk, active descendants, reflow and containment at 320/390/640 px, frozen columns, coarse targets at 390 px. Every card must show a visible Arabic RTL element. Findings and accepted entries carry `dir`; an entry without `dir` applies to each direction's run with the same bounds. |
| Coarse pointer | `coarse-pointer-not-emulated` | Each coarse pass asserts `matchMedia('(pointer: coarse)').matches` and `--ak-hit` = 44 px before measuring; passes at 360, 390, 1024 and 1280 px. |
| Horizontal scroll | `horizontal-scroll` | Also counts a node that sticks out of the viewport and escapes the paintable box of its overflowing ancestor, so a pinned artboard entry cannot hide a second overflow. |
| Frozen grid columns | `frozen-column-overlap` | Every 10 px from 320 to 800 px, per density and in RTL. |
| Active descendant | `active-descendant-cue`, `active-descendant-not-visible` | Every `aria-activedescendant` target has `data-active`, and every `[data-active]` option, tree item and grid cell paints at least 20 px at 3:1 or more against its inactive state, in light, forced colours and RTL. |
| Stable paint | `paint-unstable` | Focus and active-descendant screenshots come from two equal captures. |
| Build | lint and focus gates | Lint: every gradient layer, radial/conic `at <x>`, length/`var()`/`calc()` positions (shorthands included), shadow x offsets need RTL twins, e/w-resize cursors, any unit in `@media`/`@container` preludes, nested parentheses in `clip-path: inset()`. The `all: unset` gate matches whole selectors. |

**Negative tests (stored).** `ai/prep/evidence/ds-1.0.0/negative-tests/`: one diff per mutation (`mutations/*.diff`), the re-run script `run-negative-tests.sh <design/ak-default> <out> [old-ref]`, the lint harness (`lint-cases.ts`, 39 cases), the Slider typed-field probe and each run's output. Mutations: M1–M3 (all:unset gate: list substring, forced rule without outline, own focus rule substring; the 1e9c6d2 gate passed all three), N1–N8 (coarse emulation off, Arabic panel removed, an overflow only in the RTL document, a Cover descendant escaping the artboard (the 1e9c6d2 runner passed it), active-descendant outline removed, the 400 px frozen threshold, a clip that never settles, the wide-coarse TopNav rule removed), R1–R5 (the round-3 claims: APP compact density, an unguarded switch transition, walk cap 3, a 20 px thumb box, grid scroll padding removed). Results: `results/SUMMARY.txt` there. The first run (not kept) failed three items, all in the tests, not the checks: N7 flipped opacity between two values, so two captures could match (now a continuous change); R2 used a spring duration token, which is already 0 under reduce (now `--duration-fast`); the old-ref step looked for git in the scratch copy (now the script's own repository).

**Defects the new checks found beyond the reported ones:** the hidden attribute did not hide `.ak-field__error` (its `display: flex` won; now `[hidden]` always hides); `a.ak-topnav__link` was 2 px taller than the button link (same class as DD4-08); in forced colours the focused active grid cell looked the same as the unfocused one once the active cell had an outline (now dashed for active, solid for focus); the first range-picker fix wrapped into columns on phones (side by side only from 768 px now); `clip-path: inset()` with a `var()` inside was not read by the round-3 lint.

**ARIA snapshots changed on purpose:** IconButton (the size row: three "Copy booking number" buttons per direction), Table, TemplateAdminList, TemplateAdminStates (money headers name the currency). No other card's tree changed.

**D-10 round-5 review fixes.** Inputs: `ai/prep/evidence/ds-1.0.0/round-5/` (Codex R-01…R-03, P1-01, P3-01; ds-design-auditor DD5-01…DD5-07; release-readiness review RR-01…RR-15). Runner: unknown or empty `--only`, `--modes`, `--densities` exit 2 (R-01); segmented options are measured by their label (R-02: already the case; a probe with 6 px segment labels gave 10 `target-size` and 7 `touch-target-size` findings on SegmentedControl). Angular toast: non-finite `timeoutMs` → 10 000 ms (P3-01). Prompt digest header: pass as delimited reference data (R-03). DateRangePicker presets beside the calendar with a fine pointer (DD5-01; probe at 1024/1280 px: side by side with a fine pointer, wrapped without divider at touch density and with a coarse pointer; HEAD cb2d637 was wrapped in all four). Slider overlap, tap and step handling (DD5-02…DD5-05; behaviour probe). New runner check `state-not-visible` (forced colours: checked, pressed, selected, disabled states must paint differently from resting); on cb2d637 CSS it reported 56 states, after the DD5-06/DD5-07 fixes and the sweep 0. Docs: changelog in `governance/governance.md`.

**Gate.** Clean-tree final gate, 2026-12-14T06:25:03Z, head 93a3926, dirty=0 (`ai/prep/evidence/ds-1.0.0/final-gate/SUMMARY.txt`): steps 01–10 PASS, 11-qa FAIL (7 target-size findings on one control, the tabs of TemplateAdminDetail), overall=FAIL. The cause was fixed after the gate and only the two affected cards were checked again; §19 has the details. (This line said PENDING until 1.0.1; PRB-DS-008.)

## 17. 1.0.0 — content pass: domain-free samples, TemplateDocument, document standards

**Inputs.** Owner decisions of 2026-12-13 (CONFLICT-PREP-023, CONFLICT-PREP-024) and the round-5 tech-auditor items DT5-02…DT5-06 (`ai/prep/evidence/ds-1.0.0/round-5/claude/ds-tech-auditor.md`; DT5-01 is the orchestrator's).

**Checks added.** Build gate `domain-terms` (English and Arabic denylist over card sources and previews, component READMEs, foundations, exports, template sources except `gov.md.tpl`, README); negative test `D1-domain-term-in-card` (`ai/prep/evidence/ds-1.0.0/negative-tests/domain-terms/`). Lint cases for DT5-04/DT5-05 in `negative-tests/lint-cases.ts`; mutation `M4-own-focus-rule-in-media` for DT5-06. Slider probe `negative-tests/slider-dt5-probe.mjs`: DT5-02 passes on this tree and fails 4 of 12 cases at 2add7e2 (`results/slider-dt5-probe.at-2add7e2.log`); DT5-03 (tap beside met thumbs, LTR and RTL, low and high side) passes on both.

**ARIA snapshots changed on purpose (reviewed one by one):** 98 changed cards plus the three renamed templates (TemplateDetail, TemplateFlow, TemplateFlowStates) and the new TemplateDocument. Every change is text only (domain-free copy, `¤` amounts), except LocaleReference (one money column "Money (sample currency XXX)" replaces "Local currency" and "EGP"; caption at UTC) and Combobox (document search; the third option's match sits mid-text, one more text node).

**Gate.** Draft run (uncommitted tree): `ai/prep/evidence/ds-1.0.0/content-gate-draft/SUMMARY.txt`. That draft QA did not complete: `11-qa.log` ends in "page.setContent: Target page, context or browser has been closed" (the device went offline), so it is not evidence of a passing QA run (content round 2, DTC-08). `qa/results/latest.json` is left for the final gate.

## 18. 1.0.0 — content round 2 (fixes to the content-pass reviews)

**Inputs.** Reviews of the content pass stored in `ai/prep/evidence/ds-1.0.0/content-review/`: design audit DDC-01…17, tech audit DTC-01…14, Codex (four reports `codex-review-20261214T05*.json`, stored in `content-review/codex/`; byte for byte the same as the local runs in `ai/runs/`. Earlier text here said that the copies were empty; corrected in 1.0.1, PRB-DS-021). Owner rule: sample content is domain-free (no booking, venue, event, capacity, availability, cancellation or per-unit story, no market data such as a tax rate, no SaaS, LMS or e-commerce story); flows are a neutral request flow (details, documents, review, confirmation).

**Disposition.** Fixed = changed in source and regenerated by `node source/build.ts`; lines are at the time of writing.

| Finding | Disposition | Where |
| --- | --- | --- |
| DDC-01, DTC-11 | Fixed: booking/venue story removed from every card; flow is details, documents, review, confirmation | `source/previews/*.html.tpl` (64 cards), `source/templates/data.md.tpl:28` |
| DDC-02 | Fixed: list clusters show no bullets | `source/components.css:1268` |
| DDC-03 | Fixed: TemplateDocument shows loading, empty, load failed and no-access states | `source/previews/TemplateDocument.html.tpl:117`, `source/docs.ts` (TemplateDocument states) |
| DDC-04 | Fixed: Hero and Web home use neutral calls to action (Start a request, Help) | `source/previews/Hero.html.tpl`, `TemplateWebHome.html.tpl` |
| DDC-05 | Fixed: no tax rate anywhere ("Price includes tax") | `Tooltip.html.tpl`, `PriceDisplay.html.tpl`, `TemplateDetail.html.tpl`, `data.md.tpl` |
| DDC-06 | Fixed: TemplateFlowStates has a submitted state (success tone) and a new subtitle | `TemplateFlowStates.html.tpl:36`, `source/components.css:823` |
| DDC-07 | Fixed: "قاعدة العمل" | `TemplateDocument.html.tpl:74` |
| DDC-08 | Fixed: "حدود معدّل الاستدعاء" | `TemplateDocument.html.tpl:98` |
| DDC-09 | Fixed: IDs, claim tokens, EARS and ISO 4217 wrapped in `.ak-id` | `TemplateDocument.html.tpl` |
| DDC-10 | Fixed: captions that repeat the h2 removed (tables labelled by their h2), one h2 size, change-log heading | `TemplateDocument.html.tpl:26` |
| DDC-11 | Fixed: foundation 11 and the claude.ai SKILL narrowed to what AK-CORE says; conventions labelled | `source/templates/docs.md.tpl`, `tooling/claude/claudeai/ak-default-documents/SKILL.md` |
| DDC-12 | Fixed: FR acceptance names the verification method (T/I/A/D); NFR has the ISO/IEC 25010 characteristic; sample thresholds carry ASSUMPTION | `TemplateDocument.html.tpl:61` |
| DDC-13 | Fixed: one status wording ("Draft · awaiting owner approval") | `TemplateDocument.html.tpl` |
| DDC-14 | Fixed: dates produced by `{{date:YYYY-MM-DD}}` (Intl, one format per locale) | `source/build.ts:299`, `TemplateDocument.html.tpl:8` |
| DDC-15 | Fixed: AR/EN pairs aligned ("محادثة المساعد"; no wallet option) | `AssistantChat.html.tpl`, `TemplateFlow.html.tpl` |
| DDC-16 | Fixed: old notes marked superseded | `source/templates/gov.md.tpl:109`, this file §6 QA-09 |
| DDC-17 | Confirmed: Slider behaviour (DT5-02) unchanged in this round; the stored probe covers it | `negative-tests/slider-dt5-probe.mjs` |
| DTC-01, DTC-02 | Fixed: Arabic normalisation, proclitics, verb prefixes, ه/ة, new EN/AR terms, hyphen boundary, LE/£E, ج.م; explicit masks for pointer-events, $event and code identifiers; "reserve" (verb) dropped as generic | `source/checks.ts:299-330`; cases in `negative-tests/lint-cases.ts` |
| DTC-03 | Fixed: scope adds design-system.json, qa/aria, platforms (no lock files) and tooling/claude/claudeai | `source/build.ts:742` |
| DTC-04 | Fixed: url() kept as an image slot; repeat/attachment keywords skipped; a trailing var() after an image is the colour | `source/checks.ts:183`, `:225-236` |
| DTC-05 | Fixed: a leading non-length var() before two lengths is the shadow colour | `source/checks.ts:175` |
| DTC-06 | Fixed: inventory rows for the renamed templates updated | `ai/prep/inventory-files.md`, `ai/prep/inventory.json` |
| DTC-07 | Fixed: "(renamed … in 1.0.0)" after old card names | this file §6, §13, §14 |
| DTC-08 | Fixed: §17 says the draft QA crashed; `qa/results/latest.json` is left for the final gate | this file §17 |
| DTC-09 | Orchestrator: committed draft files restored; this round writes no stored evidence | — |
| DTC-10 | Partly: lint harness rerun (117 cases) and D2 mutation stored as new files; the full `run-negative-tests.sh` run is left for the final gate | `negative-tests/domain-terms/D2-domain-term-in-card-round2.log` |
| DTC-12 | Fixed: change note covers the content pass | `design-system.json` lastChange |
| DTC-13 | Fixed: BACKEND-VERIFIED in the status set (AK-CORE 0.1, AGENTS.md rule 3) | `source/templates/docs.md.tpl:30`, SKILL.md |
| DTC-14 | Fixed: print heading rule scoped to `.ak-shell` | `source/components.css:1463` |
| Codex P1-01 | Fixed: contrast coverage gate; every colour role is paired or exempt with a reason; new "separator" floor 1.2:1 (ASSUMPTION) for borders that do not identify a control | `source/checks.ts:60-80`, `source/build.ts:21`, `source/templates/color.md.tpl:47` |
| Codex P1-02 | Fixed: resolver description states the deterministic brand rule for light elevation and the light scrim | `source/build.ts:589` |
| Codex R-01 | Fixed: pressed state on a gradient reported as `state-on-gradient` | `qa/run.ts:258` |
| Codex R-02 | Fixed: horizontal-scroll detail lists every overflowing node; ColorRoles acceptances matched by detail | `qa/run.ts:401`, `qa/accepted.json` |
| Codex R-03 | Fixed: prompt digest intro is descriptive; handling guidance in README "Files" | `source/build.ts:701`, `README.md:21` |
| Codex P3-01 | Fixed: toast close clears the hold; held ids pruned when a toast leaves | `platforms/angular/src/lib/ak-toast.ts:67` |
| Codex P4-01 | Fixed: numeric targets in requirements carry an ASSUMPTION label | `TemplateDocument.html.tpl` (FR and NFR tables) |
| Codex P4-02 | Fixed: the VERIFIED cell carries its full evidence (date, evidence ID, command, result, environment) | `TemplateDocument.html.tpl:76` |
| Codex P4-03 | Fixed: see DDC-01 (TemplateFlow is a neutral request flow) | `TemplateFlow.html.tpl` |
| Codex P4-04 | False positive (orchestrator decision): the domain-term lint exists (`source/checks.ts` domainTermHits, run by `source/build.ts`); the reviewer was not given that file. No code change | `source/checks.ts:325` |

**Found and fixed while verifying (QA at light/default on the changed cards):** TemplateDocument at 320 px: the sign-off row ("Awaiting owner approval") was wider than the page and pushed every section out; `.ak-summary__row` now wraps (`source/components.css:1174`). TemplateAppHome at 320 px: the quick-action label escaped its button; now "Files" / "الملفات".

**ARIA snapshots changed on purpose:** the 64 cards with rewritten copy, reviewed one by one in a scratch copy (`node run.ts --aria --update`): 61 text only; structure changed on purpose in TemplateDetail (one more fact row), TemplateFlowStates (submitted state) and TemplateDocument (section headings name the tables, change-log section, document states).


## 19. 1.0.0 — final gate and release-bar change (fastest path, owner 2026-12-14)

**Final gate** (`ai/prep/evidence/ds-1.0.0/final-gate/`, head 93a3926): steps 01–10 PASS (build ×2, determinism, rebuild equals repo, npm ci ×3, Chromium, typecheck, platforms); 11-qa FAIL with 7 findings, all `target-size/touch-target-size` on one control: TemplateAdminDetail, `button.ak-tab "النشاط"` 43×44 px under touch and coarse densities.

**Fix:** `source/components.css` — `.ak-tab` gets `min-inline-size: var(--ak-hit, auto); flex-shrink: 0` (same rule as `.ak-btn`; the tab list already scrolls, so tabs keep their content width). A first attempt without `flex-shrink: 0` clipped tab text at 320/390 px; that is why both declarations are needed.

**Check after the fix:** `node source/build.ts` OK; `node run.ts --only Tabs,TemplateAdminDetail` (all modes, densities, directions) → `QA OK: 0 findings outside qa/accepted.json`. Only these two cards use `.ak-tab`. The full 112-card QA was not re-run after this CSS-only change (owner chose the fastest path).

**Release bar (owner-approved 2026-12-14, PD-016):** the D-10 bar "zero findings of any severity" (2026-12-06) is replaced for 1.0.0 by "no critical/high finding open; lower findings tracked as known issues for 1.0.1". The owner also approved known issues K-04 and K-05 and releasing 1.0.0. The release itself (merge, signed tag `ak-default-v1.0.0`, GitHub Release with SHA256SUMS, Claude sync) is done by the owner. Known issues and recommendations: `ai/prep/KNOWN-ISSUES-ak-default-1.0.1.md`.

**K-03 fixed in 1.0.0:** `platforms/angular/src/lib/ak-tabs.ts` clamps the selected index to the tabs that exist (`current`), so one tab is always selected and focusable. Checks: Angular `ngc` typecheck rc 0; `npm run platforms` rc 0.


## 20. 1.0.1: open points of 1.0.0 closed

Date: 2026-12-20. Author: Claude (plan task A3). Status: APPROVED by the owner 2026-12-22 (PD-131). Release bar (PD-096): no blocker or major finding open, and accessibility and right-to-left findings are fixed now. It replaces "zero open findings" (PD-031). 41 findings on checks and tools stay open until the gate of 2.0 (PD-037, extended by PD-104). One exception: the known limit PRB-DS-266, a major finding, stays open and must be closed before the gate of 2.0. For menus and small popovers the owner decided it (PD-113); for the other surfaces of that row it was a choice of the agent (PD-115), which the owner confirmed (PD-122). All decisions are in `ai/DECISIONS.md`. Evidence: `ai/prep/evidence/ds-1.0.1/`.

| Item | Result | Where |
| --- | --- | --- |
| K-01, target size of custom roles | The WAI-ARIA 1.2 widget roles are in one shared selector for target size, touch targets, hover and pressed contrast and active descendants. Not measured: `progressbar` and `tabpanel`, which are not operated. Grid cells, rows and separators count only when they are interactive; a tree item that owns a group is measured by its own row | `qa/run.ts` (`WIDGET_ROLES`, `ROLE_SEL`); mutations K1–K3 |
| K-02, copy gate | The global allow-list is replaced by reviewed exceptions (file, term, text, region, count, reason). An unused or stale exception fails the build | `source/copy-exceptions.json`, `source/checks.ts`; mutations C1, C2 |
| K-04, "reserve" | Back on the denylist for the booking sense only ("reserve a table"); "reserve space" and "All rights reserved" stay allowed | `source/checks.ts` (`RESERVE_RE`); mutation C3 and lint cases |
| K-06, review of the rewritten cards | Two audits read the cards A–L and M–Z: 78 findings (44 minor, 34 nit; counted from the tables, the headline of the M–Z report is off by one), all answered | `ai/prep/evidence/ds-1.0.1/k06-audit/` (reports and `triage.md`) |
| Review round 1, source, CSS and documents | Codex, a technical and a design audit and a diff review: 85 findings, 77 fixed, 6 rejected with a reason, 2 decided by the owner on 2026-12-22 (Node 24.23.0 is installed, PD-036; target of K-07, PD-041). Round 2 reviewed the fixes. The QA runner and the platform kits have their own triage | `ai/prep/reviews/triage-ak-default-1.0.1-r1-source.md`, `ai/prep/evidence/ds-1.0.1/r1-source/` |
| Review round 1, QA runner | 27 findings on the runner and on the negative-test harness, all fixed. The stricter runner found three defects in the cards and the CSS, also fixed. Round 2 reviewed the fixes | `ai/prep/reviews/triage-ak-default-1.0.1-r1-qa.md`, `qa/negative.test.ts` |
| Review round 1, platform kits | 22 findings, 18 fixed, 4 rejected with a reason. Round 2 reviewed the fixes; no device was used | `ai/prep/reviews/triage-ak-default-1.0.1-r1-platforms.md` |
| Review round 2, gate | Draft run on commit `2439862`: the build, the typechecks and the platform steps pass. The QA step fails only because four accepted entries of SwipeActions are no longer used; no card has a finding | `ai/prep/evidence/ds-1.0.1/round-2/` |
| Review round 2, source, CSS and documents | 59 findings, 58 fixed, 1 accepted by the owner (width of calendar days on a narrow phone, PD-039). Round 3 reviewed the fixes | `ai/prep/reviews/triage-ak-default-1.0.1-r2-source.md` |
| Review round 2, platform kits | 13 findings, 12 fixed, 1 decided by the owner (a toast with an action closes after 10 s, PD-039). Round 3 reviewed the fixes; no device was used | `ai/prep/reviews/triage-ak-default-1.0.1-r2-platforms.md` |
| Review round 2, QA runner | 24 findings, all fixed. The stricter runner then reported 28 findings on 5 cards; their causes are fixed and 8 of the 15 accepted entries are removed. The rule `touch-target-overlap` of section 15 is now `target-overlap` and covers all pairs of targets. Round 3 reviewed the fixes | `ai/prep/reviews/triage-ak-default-1.0.1-r2-qa.md`, `qa/negative.test.ts` |
| Review round 3, source, CSS, cards, exports and documents | 22 findings and one more from the platform work, all fixed; the owner allowed one renaming without an alias (PD-040). The four accepted entries of ColorRoles are removed. A second model reviewed the fixes: 7 findings, all closed | `ai/prep/reviews/triage-ak-default-1.0.1-r3-product.md` |
| Review round 3, platform kits | 10 findings, 7 different defects, all fixed, and one more found on the way. The final review read all kit sources; no device was used | `ai/prep/reviews/triage-ak-default-1.0.1-r3-platforms.md` |
| Review round 3, build gates, QA runner and tools | 39 findings (34 major, 5 minor) say that a check could miss a fault. None names a fault of the product. **Open**, by decision of the owner (PD-037): PRB-DS-214 to PRB-DS-252, to close before the gate of 2.0 | `ai/prep/reviews/triage-ak-default-1.0.1-r3-checks.md`, `ai/PROBLEM-REGISTER.md` |
| Final review of the whole change, 2026-12-22 | A fresh reviewer and a second model: 37 findings. 26 are fixed, one of them by the final gate (F3, the refresh of `qa/results/latest.json`), 4 are documented limits (a scrolling dialog body, the narrowest NumberStepper, two points of Angular before hydration), 3 are in the register (PRB-DS-226, and new PRB-DS-254 and 255, which the owner deferred with the 39 of round 3, PD-104), 4 are rejected with a reason. Each fix of a behaviour has a browser proof that failed before | `ai/prep/reviews/triage-ak-default-1.0.1-final.md`, `ai/prep/evidence/ds-1.0.1/final-review/` |
| Review of those fixes, 2026-12-22 | The second model: 6 findings (3 major, 3 minor), all answered with a test or check that failed before: nested themes around a brand element at any depth, hidden actions of a swipe row, links before hydration, the tab stop of a scrolling dialog body, two errors in the records. PRB-DS-253 (checksum list) is fixed too. `npm run qa` now also runs `qa/behaviour.test.ts` | `ai/prep/reviews/triage-ak-default-1.0.1-final.md`, `ai/prep/evidence/ds-1.0.1/final-review/rc101/` |
| Second review of those fixes, 2026-12-22 | A fresh reviewer and the second model on commit `9c32680`: 10 different findings (4 major, 5 minor, 1 nit), all answered; each has a test or check that failed before, except the texts, which the records check compares. The brand finding was wider than reported: with the fallback file a light area inside a brand lost the colours too. One result is a limit of Angular 22.3.2 and is shown as a limit, not as a pass. The review of these fixes and the final gate are still to come | `ai/prep/reviews/triage-ak-default-1.0.1-final.md`, `ai/prep/evidence/ds-1.0.1/final-review/rc101-r2/` |
| Confirm dialog on very low screens, 2026-12-22 | Found while the ten were fixed, and fixed under PD-096 (PRB-DS-265, major): the Angular confirm dialog had no height limit. Tested at 320 × 256 px, Arabic and English, usual and long text, 100% and 200% text size, with keys and wheel. Expo has no overlay in the kit; how its controls grow with the text size of a device is not tested | `ai/prep/evidence/ds-1.0.1/final-review/rc101-r2/`, logs `item11-*`; `ai/prep/evidence/ds-1.0.1/final-review/rc101-r3/` |
| Third review of those fixes, 2026-12-22 | A fresh reviewer and the second model on commit `0f5f0b1`: five majors, all from the wide part of the low-screen fix, which also changed menus, popovers and product dialogs. By decision of the owner that part is taken back, and these surfaces have the CSS of commit `66339d7` again; the comparison is in the evidence folder. What it had fixed there is a known limit, open: PRB-DS-266 (PD-113, PD-115). The minor findings are fixed: two texts, three proofs that were too loose, one more test direction, two sentences of the records. | `ai/prep/evidence/ds-1.0.1/final-review/rc101-r3/` |
| Fourth review, of that change only, 2026-12-22 | A fresh reviewer and the second model on commit `b34341d`: no blocker and no major; 11 findings (8 minor, 3 nits), all answered without a change of CSS or kit code. The texts now give the known limits in full, also at 200% text size, and say which Angular links are concerned; five tests and checks that could miss a fault are tighter | `ai/prep/evidence/ds-1.0.1/final-review/rc101-r4/` |
| Final gate, Node 24.23.0 (K-07), 2026-12-22 | Passed on commit `703b9ff` with a clean tree: 12 of 12 steps, 112 cards. It replaces the run on the tag of 1.0.0 (PD-041). 1.0.0 was never run in full after its last CSS change. After the approval of the owner (PD-131) one commit writes the release status; the full gate must pass again on that commit before the tag | `ai/prep/evidence/ds-1.0.1/final-gate/SUMMARY.txt`; on the release commit: `ai/prep/evidence/ds-1.0.1/release-gate/SUMMARY.txt` |

**How many cards.** `node source/build.ts` builds **108 component previews** from `source/previews/*.html.tpl`. The QA runner checks every `components/*/preview.html`: these 108 and the 4 foundation cards written by hand (ColorRoles, Cover, DataViz, TypeSpecimen), so **112 QA cards**. Older lines in this report that say 111 pages are from before TemplateDocument was added.

**What `qa/results/latest.json` is.** A copy of one runner result, kept for a quick look. It is not the proof of a release: the proof is the `SUMMARY.txt` of the gate in `ai/prep/evidence/`, which names the commit and says if the tree was clean. The copy that 1.0.0 shipped is the round-4 *draft* run (111 pages, uncommitted tree; the same bytes as `ai/prep/evidence/ds-1.0.0/round-4-gate-draft/qa-results/latest.json`), although the changelog said it was the final gate's run (PRB-DS-006, PRB-DS-007). In 1.0.1 it is the result of the final gate (commit `703b9ff`; finding F3 of the final review). After that gate this copy, the text of this report and, with the approval, the release status in the sources, the records and the generated files changed, with their lines in `SHA256SUMS`; no CSS rule, token value, card or kit code did.

**Counts of the auditor reports.** In three stored 1.0.0 reports the headline count does not match the table below it. The tables are the source: round 1 design has 7 minor and 4 nit (headline 6 and 5); round 3 tech has 5 minor and 5 nit (headline 4 and 6); round 4 design has 2 major and 6 minor (headline 3 and 5). The stored reports are not changed (PRB-DS-020).

## 21. 2.0.0: final review and gate

Date: 2026-12-26. Author: Claude (plan tasks T5.2 to T5.4). Status: APPROVED by the owner 2026-12-27 (PD-186). Release bar (PD-156, PD-080): no blocker, major or high finding open, and every open minor finding has a task and a target release. Exception: four findings that count as major are open; the owner accepted each by name as a known limit, planned for 2.0.1: BL-005 (PD-187), BL-099 (PD-190), BL-102 and BL-103 (PD-191). Evidence: `ai/evidence-staging/ds-2.0.0/`.

| Item | Result | Where |
| --- | --- | --- |
| Open points of 1.0.1 | PRB-DS-266 and the findings that 1.0.1 left open are closed or rejected with proof | `ai/PROBLEM-REGISTER.md` |
| Gate 1 | Failed: the stored accessibility trees of five cards (Avatar, Card, Illustrations, MapCard, OfflineBanner) were older than their new samples. Each difference was read, then the trees were renewed | `gate-1/` |
| Gate 2, commit `76ff0c04` | Passed, 14 steps, 151 cards, 145883 checks, 1179 behaviour checks, 0 findings. It ran before the final review and hardly judged the contrast of text, see below | `gate-2/SUMMARY.txt` |
| Final review, 2026-12-26 | Verdict "fix first". Codex in three parts: 21 findings (2 blockers, 10 majors, 9 minors). Design audit: 12 minors. Technical audit: 1 major (this section was missing), 1 minor, 1 nit | `review/` |
| Repairs | All 36 are answered: 34 are repaired, PLAT-02 is answered with a documented reason, AKD-04 is an exception approved by the owner (PD-177) | plan task T5.4 |
| Text contrast in the browser | Found while repairing: axe takes joined Arabic letters for an icon font and skipped most texts, also English ones. Every visible text is judged now: by axe, by a colour sum, or on the drawn pixels | `qa/gate-text.ts`, cases in `qa/gate-cases.ts` |
| Re-check of the repairs | The findings are closed. New: one major (the measure did not see a ground that is no ancestor of the text, so the Arabic line of the Cover card passed although nobody could read it), smaller points, and one more major in the review of their repairs (a table rule reached a second table). The last re-check, 2026-12-26: pass. In 1186 test cases with known contrast, no unreadable text was missed at 1.5% or more from the minimum. One minor point stays open, a false alarm: text with its own opacity under a veil can be reported although it is readable (target 2.0.1, `ai/waves/ak-default-2.0-log.md`). | `ai/waves/ak-default-2.0-log.md` |
| Gate 3, commit `56ba032d` | Passed, 14 steps, 151 cards, 198386 checks, 1228 behaviour checks, 0 findings, 0 known findings. It saw that commit and no later one | `gate-3/SUMMARY.txt` |
| Open accessibility and Arabic findings (PD-187), after gate 3 | BL-001, BL-003, BL-004, BL-006 to BL-010 and BL-037 are fixed. BL-011 did not reproduce; a test was added. BL-005, the stand-in font for Arabic, is accepted by the owner for 2.0.1 | `ai/BACKLOG.md`, `qa/behaviour.test.ts` |
| Last four points, after gate 3 | Typed text follows the root font size (BL-096); Arabic emphasis (`em`, `i`, `cite`, `dfn`, also inside `strong`) stands out from the words around it (BL-097); names and values of crowded charts (BL-098); the limit of centred popups under CSS `zoom` is documented, not repaired (BL-099) | `ai/BACKLOG.md`, `qa/behaviour.test.ts`, `qa/charts-cases.ts` |
| Gate of the release commit | Runs on that commit after the approval of the owner. Its result is not written in this file: that would change what was tested | `ai/evidence-staging/ds-2.0.0/release/`, once it has run |

**What gates 1 and 2 did not see.** Their "0 findings" say little about the contrast of text on the cards. The colour pairs of the tokens were always checked by the build and are not affected. The first full look with the repaired measure, at all 151 cards in four modes and both directions, found three texts below the minimum: the Arabic line of Cover, the sample clock behind the two bottom sheets, and the hint of TimePicker in dark mode (4.13:1). All three are repaired. The Cover line is also in the published 1.0.1.

**Limits of the contrast measure.** Not judged: text inside SVG, and text made by `::before` or `::after`. Text under a filter or a blend mode is reported, not passed. Underlines are hidden while pixels are read. A text is measured where the page stands when it opens, or in the middle of the window: a last line under a pinned bar, and the ground that a pinned text meets further down, are not seen. Under an opaque layer, or a veil that lets less than about 3% through, only the uncovered part of a text is judged. The colour of a highlight drawn as a thick underline is not judged. A result within about 2.5% of the minimum can go either way. The initials of an avatar are skipped while a photo covers them. The run prints every skipped text with its reason.

**Limits that a user can meet.** Labels, hints and error messages of fields do not grow when only the root font size is larger, except under `data-ak-platform="web"`; they do with the large-text preference (BL-103). Arabic `strong` inside text of weight 700 does not stand out by weight, as 700 is the heaviest font file (BL-102). Under CSS `zoom` above 1 (measured from 1.1 to 2) a tall calendar or filter panel that the browser centres runs above and below the screen (BL-099). In the sample cart, while a number outside the range is being typed, the total stays at the last valid number (BL-002). Charts of the adapter leave out values above bars and names on an axis that do not fit; the table of the chart has all.

**Phone test of the owner.** Done by the owner on 2026-12-27 on an iPhone and an Android phone, acceptable on both; there are small points that the owner did not describe, they do not hold the release; models, system versions and a result per page were not noted. The phone test was before all of the last look changes, and these were tried in Chromium only, not in Safari or Firefox and not on a phone. The owner looked at before and after pictures of the ten look fixes and approved them on 2026-12-27. The look changes of the last four points were made after that; the owner looked at before and after pictures of them and approved them on 2026-12-28.

**Not checked.** No screen reader was used, neither in the gate nor in the phone test. The VoiceOver and TalkBack pass is no release condition any more (PD-183). The gate did not run in Firefox or Safari. The Expo and Angular kits were checked by their own tests, not on a device. No reader read the whole candidate: the parts of each reader are in `review/SUMMARY.txt` and in PD-175.

## 22. 2.0.1: patch

Date: 2026-12-29. Author: Claude (plan task T30). Status: APPROVED by the owner 2026-12-29 (PD-218). What changed for a product is in `governance/migration.md` (2.0.0 → 2.0.1). Each of the changes to the sources was reviewed in its own task of the plan (T27 to T29). A review of the version and its texts by a second model (Codex, 2026-12-29) gave four findings: the new cart attribute was not named and an old cart read "undefined" for an empty field; the notification list lost a row added between two loads of one step; the sample contact form limit was missing in the migration notes; the change list overstated the cart repair. All four were repaired. The re-check found that the repair of the list broke a case: rows in a day group added in the same step (a live row could stay unannounced or a loaded one be announced, and an older row drawn again be announced). That is repaired, the same rule now stands in the copy of the script on the notifications page, which did not look at `aria-busy` before, and the sample cart counts again on a page that names no language. Nine new behaviour checks fail on the files before this correction and pass now. This last correction was read by the final reviewer of 2.1.0 (2026-12-29), who found no fault.

The checks ran on one Linux computer with Node 24.23.0, in Chromium. A row marked "before the repair" ran on the files as they were before the findings of the review were repaired, and was not run again.

| Check | Result |
| --- | --- |
| Build (`npm run build`) | OK 2.0.1: 324 colour tokens, 125 pairs × 4 modes and two demo themes, 147 component previews, 75 icons. A second build changes nothing |
| Typecheck of the QA tools | Passed on the final files |
| Behaviour tests (`qa/behaviour.test.ts`) | After the last pass (T39): 2203 checks, 0 failed |
| Card checks after the last pass (`node run.ts --only`) | DateRangePicker, ContactForm, PhoneInput, MoneyField, ActionSheet, Filters, DatePicker, TemplateAssistant, AssistantChat, ChatThread: 0 findings outside `qa/accepted.json` |
| Negative tests (`qa/negative.test.ts`) | 379 cases passed, 0 failed |
| Browser run (`node run.ts`) | Before the repair, which changed NotificationCentre and TemplateCart: the six cards whose own files changed (NotificationCentre, TemplateAssistant, TemplateCart, FormField, Textarea, TemplateFlowStates), all four modes and three densities: 6 cards, 8422 checks, 0 findings outside `qa/accepted.json`. A run of all cards was started and stopped without a result. On the final files: NotificationCentre, TemplateCart and TemplateNotifications, 0 findings |
| Expo reference | Before the repair: install from the lock file, typecheck and 9 accessibility checks passed |
| Angular reference | Before the repair: install from the lock file and typecheck passed |
| Pictures against 2.0.0 (tag `ak-default-v2.0.0`) | Before the repair: all 151 cards, Arabic and English, light and dark, 390 and 1280 px: 1208 pairs of pictures, 0 differ. At a root font size of 200% the field label of the FormField card is 28 px, where 2.0.0 keeps 14 px. On the final files: NotificationCentre, TemplateCart and TemplateNotifications against the files before the last correction, Arabic and English, light and dark, 390 and 1280 px: 24 pairs, 0 differ |
| Domain words | The build stops when a word of a client's field stands in the skill `ak-default-documents`, tried on a throwaway copy |

**Large text and low screens (plan task T39, 2026-12-29).** Text was cut inside a field at 200% text: both dates of DateRangePicker at 320 and 390 px, the phone number of ContactForm at 320 and 1280 px and of PhoneInput at 320 and 390 px, and the amount beside the currency choice of MoneyField at 320 px. All are repaired; pictures of these four cards at the usual size, Arabic and English, light and dark, 390 and 1280 px, are the same as before (32 pairs, 0 differ), and pictures at 200% text were looked at. A new behaviour check measures every input of every card at 320, 390 and 1280 px with 100% and 200% text. `qa/fit-kept.json` holds how many inputs each card has and what stays cut, by card, field, language, width, text size and px; a new cut, one that grows by more than 2 px, an input without room for its text and another number of inputs fail. What stays cut: values and placeholders that are longer than their field can be at that width (names, addresses of mail and web, the text of search fields, request numbers, some amounts and phone numbers in plain fields), and the two dates of DateRangePicker at 320 px with usual text, cut by 3 px on the card page, where the padding of the card leaves 89 px for them. In Firefox at 320 × 256 px with 200% text a button of the action sheet and of the date range calendar that got the focus by Tab stayed partly outside its box; these boxes and the filter panel now keep a scroll padding on screens lower than 480 px. In WebKit at 200% text the frame of the message box of the assistant page did not grow with the box, and its text ran off the screen; the box is no longer stretched in its frame, which moves the Arabic placeholder of that card 2 px down at 390 px (2 of 24 pairs of pictures of the three chat cards differ, the other 22 are the same). The field repairs were measured in Chromium and Firefox, not in WebKit; the message box in Chromium and WebKit. A review of this pass by a second model (Codex, 2026-12-29) found nothing in the styles; it found that the new check accepted a cut without a limit, dropped an input narrower than 2 px and measured an empty password field by bullets, and that the line on the phone test said more than the owner did. All four were repaired: with a date cut to half, an input of 1 px and a long password placeholder planted, the check fails, and it passes without them. That repair has not been reviewed.

**Arabic marks in WebKit on Linux.** In WebKit 26.6 of Playwright 1.63.0 the shadda and the tanween of IBM Plex Sans Arabic stand wrongly ("أهلًا", "تأكّد", "مؤكَّد"). The font files of AK Default are, byte for byte, those of the maker's package (`@ibm/plex-sans-arabic` 1.1.0, integrity as in `fonts.json`). A page with nothing but that file, as woff2 and as woff, with no unicode range and no other style, shows the same fault in this WebKit; Amiri and the FreeSerif of the test image show their marks rightly there, and Chromium 153 shows them rightly with the maker's file. So the cause is that browser with this font, not our files or styles, and nothing was changed. It is not known for Safari on an iPhone.

**Firefox and WebKit (2026-12-29, Linux, the builds of Playwright 1.63.0).** Firefox 155.0 and WebKit 26.6 ran, before the pass above: pictures and measures of 13 cards, a pointer and keyboard walk of six popups, and the behaviour checks of the assistant, the cart and the field texts (648 checks in each). In Firefox one of them failed: in Arabic the page moved by 1 px when an answer ended, with the focused link in sight. In WebKit two failed, both the message box of the assistant page in English at 200% text; it is repaired below and was measured again in WebKit: in sight in all four cases. In Firefox the focus of the popups at 320 × 256 px was measured again after the repair: all in sight. Not run in either: the full behaviour test (it needs Chromium), the card checks of `run.ts` (axe, contrast, target size), and a screen reader. These are not Firefox or Safari on a phone.

**Not checked by this report.** The full gate (`tooling/validators/ds-qa-round.sh`) passed on 2026-12-29 on the content that the owner approved (`ac8daad3`); it runs again on the release commit, and that result is kept in `ai/evidence-staging/ds-2.0.1/release/`. No Safari, no screen reader. The kits were not run on a device.

**Open.** From the limits that 2.0.0 planned for 2.0.1: BL-005 (the Arabic stand-in font) and BL-099 (centred popups under CSS `zoom`) are not repaired; BL-102 is documented in the type guide and behaves as before. BL-103, BL-106 and BL-107 are fixed. BL-129, left over from BL-103: with only the root font size raised, labels of checkboxes and radio buttons and the text of buttons keep their size on pages not marked as web. Its second point, the phone number of ContactForm, is repaired.

**A repair of BL-099 was tried after these checks and taken out.** Cause: a popup that the browser centres has `margin: auto`; when it is too tall its margins turn negative, so it "fits" and never takes the fallback to the middle of the screen. A height limit of 100% plus a sliver put all 240 measured cases on the screen (92 were off), but it also cut a calendar that a product places beside its control with flip rules of its own, down to 18 px at zoom 1. The limit and the two ways out in the guides stand. After this, one comment in the CSS lost its backlog number: no rule changed.

**Phone test of the owner.** Passed, in the words of the owner: nothing to fix (2026-12-29, PD-216). The phone and the browser were not named, so this is no test on an iPhone or in Safari. Changed after that look, by the pass above, and not seen by the owner: DateRangePicker, ContactForm, PhoneInput and MoneyField at large text; on screens lower than 480 px the action sheet, the calendar of DatePicker and DateRangePicker and the filter panel; and the message box of the assistant page (TemplateAssistant, AssistantChat, ChatThread).
