AK Default is the brand-neutral base design system of AK-Core. Every AK-Core product — public website (Web), mobile app (APP), admin dashboard (Admin) — starts here and re-skins it by replacing **one brand layer** (see *Brand layer*). Components are never edited to re-brand.

Release `1.0.1` — IMPLEMENTED, release candidate, pending owner approval (D-07). It closes the known issues of 1.0.0 and changes no token, class or API (changelog in `governance/governance.md`). The last approved release is 1.0.0, the first stable public version (D-08), approved by the owner on 2026-12-14 (PD-016) and released that day. 1.0.0 is 0.15.0 (APPROVED by the owner 2026-12-05) plus the 1.0.0 fixes listed in `governance/governance.md` (changelog) and `governance/migration.md` (0.15.0 → 1.0.0): component CSS, QA runner, build gates, platform kits and some preview cards changed. Earlier internal numbers 1.0.0-rc.1…1.4.0 were renumbered 0.1.0…0.15.0 on 2026-12-08 (mapping: `governance/governance.md`). Reproducible QA: `qa/` (`npm run all`) on 112 cards: the 108 component previews the build makes from `source/previews/` and 4 hand-written foundation cards (ColorRoles, Cover, DataViz, TypeSpecimen); reference Angular and Expo components: `platforms/`; upgrade notes: `governance/migration.md`.

Shipped, each with an Arabic RTL and English LTR card and a guideline: foundations; Batch 1 core components (Button, IconButton, Link, Icons, FormField, TextField, Textarea, Select, Combobox, Checkbox, Radio, Switch, Dialog, Toast, Tooltip, Tabs, Badge, StatusTag, Table, re-skin demo); Batch 2 inputs and navigation (ButtonGroup, SplitButton, Password, NumberStepper, PhoneInput, OtpInput, SearchField, Kbd, SegmentedControl, Breadcrumbs, Pagination, Stepper, TopNav, MobileDrawer, Sidebar, CommandPalette, Footer); Batch 3 data display, pickers and overlays (MultiSelect, Slider, DatePicker, DateRangePicker, TimePicker, Card, List, DataGrid, BulkActionsBar, Filters, DescriptionList, Avatar, Popover, Timeline, Accordion, TreeView, KpiStat, ChartKit, CodeBlock); Batch 4 feedback and states (Alert, InlineMessage, OfflineBanner, Progress, Skeleton, EmptyState, ErrorState, PermissionDenied, FileUpload, Drawer, ConsentBanner, AssistantChat); Batch 5 Web marketing blocks (SectionHeader, Hero, FeatureGrid, LogoStrip, Testimonial, Rating, PriceDisplay, PricingTable, Faq, CtaBand, NewsletterSignup, ContactForm, Gallery, VideoShell, MapCard); Batch 6 APP patterns (SafeAreaScaffold, LargeTitleHeader, TabBar, FAB, BottomSheet, ActionSheet, PullToRefresh, SwipeActions, PermissionPriming, InAppNotification); Batch 7 page templates (Web home, detail page, step flow, Admin list and detail, APP home), DataGridAdvanced and the generated LocaleReference; Batch 8 state templates (TemplateAdminStates, TemplateAdminDetailStates, TemplateFlowStates, TemplateAppStates), Divider and Spinner; 1.0.0 adds TemplateDocument (requirements document page). QA: `governance/qa-report.md`. `foundations/06-component-inventory.md` lists every component and has no PLANNED rows: anything not listed there is not part of the system — do not invent its look; build it from the tokens and rules below and flag it as unreviewed.

## How to design with AK Default

Follow these rules for every page, screen or component you produce from this system.

1. **Load the system, not values.** Use `project/exports/ak-default.css` (or `tokens.css` + `components/bundle.css`; `project/` is the root of the Claude design-system artifact, `design/ak-default/` in the AK-Core repository). Reference CSS custom properties only (`var(--color-text-primary)`). A raw hex, named colour, px, em, ch, vw/vh or ms value (also as a `var()` fallback) inside a component is a defect; the build's lint fails on it (it reads every declaration, custom properties, gradients and values split over lines included). Exceptions: `0`, percentages, unitless ratios inside `calc()`, and orientation angles in steps of 45deg.
2. **Use semantic tokens.** Components read `color-*`, `space-inset|stack|inline-*`, `density-*`, `radius-control|card|dialog|pill`, `elevation-raised|overlay|dialog|palette`, `motion-*` and component tokens (`button-*`, `input-*`, `card-*`). Never `palette-*` directly.
3. **Set the switches on `<html>`:** `data-theme="light|dark|hc|hc-dark"` (omit to follow the OS; Web defaults to light), `dir="rtl|ltr"`, `lang="ar|en"`, `data-ak-platform="web|app|admin"` (sets the density: compact Admin, default Web, touch APP and mobile Web). APP is always touch density (48px controls): `data-ak-density` on or inside an APP element is ignored. On Web and Admin `data-ak-density="compact|default|touch"` overrides the platform default, also below 768px (D-10 round-3 review fixes, DT3-02; the QA runner asserts the computed density for every platform × density). Arabic + RTL is the primary rendering; check LTR second, never only.
4. **Logical properties only:** `margin-inline-start`, `padding-block`, `inset-inline-end`, `border-start-start-radius`, `text-align: start`. `left/right` in a component is a defect; the build's lint fails on it (D-10 round-1 review fixes): physical properties, `left`/`right` values and keywords (`text-align`, `background-position`, `transform-origin` …), 4-value shorthands and `border-radius` with different left and right sides, and a horizontal translate without an RTL twin. A declaration that is physical on purpose (a check mark, safe-area insets) carries `/* ak-lint: physical <reason> */` right after its semicolon on the same line; the reason is required, and a comment that exempts nothing fails (D-10 round-3 review fixes). The lint also reads gradient directions (`to left/right`, `at left/right`) in every property, horizontal percentage positions, `clip-path: inset()` with different sides, `anchor(left|right)`, `position-area` left/right keywords and raw lengths in `@container` queries; since the D-10 round-4 review fixes also every gradient layer, radial/conic `at <x>`, horizontal positions given as lengths, `var()` or `calc()`, e/w-resize cursors and any length unit in `@media`/`@container`, and a box-shadow, text-shadow or `drop-shadow()` with a horizontal offset needs an RTL twin like a translate.
5. **One primary action per view.** The accent fill (`color-action-primary-bg`) marks that one action. Accent used inside components as text, a border, focus, selection or a current-item cue (links, selected rows, the current tab) does not count against this rule; a second accent-filled area does. Most of every screen is neutral. `color-signature-fill` / `color-signature-text` cover at most 3% of a screen.
6. **Hierarchy from type and space first.** Reach for a larger type style or more `space-stack-*` before reaching for color, borders or shadows.
7. **Design every state:** default, hover, focus-visible, active, selected, disabled, loading, empty, error, success, offline, permission-denied. A missing state is a defect, not a TODO.
8. **Never remove focus.** `:focus-visible` draws the two-tone ring: `focus-ring-offset` gap in `color-focus-ring-inner`, then `border-width-focus` in `color-focus-ring`; forced-colors mode switches it to `Highlight`. Sticky UI must not cover a focused element: the scroll container sets `scroll-padding` for its sticky parts (DataGridAdvanced: frozen columns and the sticky header).
9. **Mark components** with `data-ak-component="<Name>"` and `data-ak-variant="<variant>"` so AK-Core can map them to code.
10. **Real bilingual content.** No lorem ipsum. Include edge cases: very long Arabic names, large numbers (`¤1,248,500.00`, sample currency `XXX`; sample content is domain-free, `foundations/09-sample-data.md`), empty lists, phone numbers and emails inside Arabic sentences.
11. **Per-page deliverable (AK-CORE 14.7):** one standalone HTML file; one `:root` token block (from `exports/ak-default.css`); a preview toolbar with theme (4 modes) / direction / locale / viewport / state switchers; meta tags exactly `ak:page-id`, `ak:platform`, `ak:section`, `ak:catalog-version`, `ak:design-system-version` (the release named in this README's "Release" line, under the intro), `ak:states`; `data-ak-component` markers. Prompts paste `exports/prompt-digest.txt`.

## Principles

Each principle is a test a reviewer can run.

| ID | Principle | Test |
| --- | --- | --- |
| P-01 | Content first | Remove every decorative element: the page still does its job and its hierarchy survives. |
| P-02 | Typography is the identity | In grayscale, the hierarchy is still obvious from type style and space alone. |
| P-03 | Restraint | One accent hue on screen; ≤1 accent-filled primary action per view (accent text, borders and selection cues in components are allowed); signature ≤3% of area. |
| P-04 | Precision | Every spacing value is a `space-*` token; edges align to the grid; no off-grid nudges except `space-2` optical fixes noted in code. |
| P-05 | Calm motion | Every animation explains enter, exit, relationship or feedback; none loops; all reduce under `prefers-reduced-motion`. |
| P-06 | Every state designed | The component card shows all states listed in rule 7 that apply. |
| P-07 | Accessible by construction | WCAG 2.2 AA passes in all four modes (light, dark, hc, hc-dark) and both directions; keyboard path documented. |
| P-08 | Fast by default | Only the needed font subsets load; no blur/WebGL/parallax on a core path; LCP element is text or an optimized image. |
| P-09 | Bespoke, not generic | Passes the anti-generic policy below. |
| P-10 | Tokens only | A scan of component CSS finds no raw color, size or duration literal. |

## Brand layer

The only layer a product replaces. Defaults for AK Default:

| Slot | Default | Drives |
| --- | --- | --- |
| `brand.accent` | Deep ink-teal, OKLCH hue 208, chroma 0.085 | `palette-accent-*` → actions, links, focus, selection |
| `brand.signature` | Champagne / brass, hue 82, chroma 0.085 | `palette-signature-*` → `color-signature-*`, `color-highlight` |
| `brand.neutral.temperature` | Warm graphite, hue 70, chroma ≤0.010 | `palette-neutral-*` → every surface, text and border |
| `brand.typeface.display` | Fraunces ↔ Amiri | `--font-display` |
| `brand.typeface.text` | IBM Plex Sans ↔ IBM Plex Sans Arabic | `--font-text` |
| `brand.typeface.mono` | IBM Plex Mono | `--font-mono` |
| `brand.radius.personality` | Refined: controls 4, cards 8, dialogs 12, pills full | `radius-control`, `radius-card`, `radius-dialog` |
| `brand.motion.personality` | Calm-precise: decelerating enters, quicker exits, no bounce | `easing-*`, `motion-*` |
| `brand.signature.motif` | Hairline rules + numbered section markers (`01 —`) | `.ak-rule`, `.ak-marker`, `overline` |

Swap procedure and the re-validation checklist: *Brand layer* section.

## Visual foundations

**Color.** Neutral-first. Four modes: `light`, `dark`, `hc`, `hc-dark` (OS `prefers-contrast: more` picks the HC mode matching light/dark). Page = `color-bg-canvas`; containers = `color-bg-surface`; floating layers = `color-bg-overlay` + `elevation-3`/`-4`. Text: `color-text-primary` for body and headings, `color-text-secondary` for support, `color-text-muted` for metadata — never lighter than muted for anything informative. Links are `color-text-link` **and underlined**. Status always pairs `color-feedback-*` with an icon and a word. Dark mode is designed: surfaces get lighter as they rise; fills like the primary button get lighter and carry dark text (`color-text-on-accent`). High contrast (both): ≥7:1 text, 2px control borders, no shadows, tints or translucency. Windows forced colors: system colors take over; only data-viz swatches and brand marks keep theirs (`data-ak-forced-color-keep`). Full roles and the contrast table: *Color* section.

**Type.** `--font-text` (Plex Sans ↔ Plex Sans Arabic) for all UI and reading; `--font-display` (Fraunces ↔ Amiri) only for Web heroes and editorial section titles; `--font-mono` for codes, IDs and hashes. Apply style classes (`display-2xl` … `mono-md`); under `:lang(ar)` the Arabic metrics apply automatically (larger size, taller line height, no tracking, no uppercase). On Web set `data-ak-platform="web"` to get fluid sizes. Admin uses `body-sm` as its default body; APP uses `body-md`. Never letter-space Arabic, never fake bold/italic Arabic.

**Space and layout.** 4px grid. Padding = `space-inset-*`, vertical rhythm = `space-stack-*`, horizontal gaps = `space-inline-*`, Web section rhythm = `space-section-*` (fluid). Grid 4 / 8 / 12 columns at <768 / 768 / ≥1024. Containers: `container-prose` (68ch Latin) or `container-prose-ar` (36rem Arabic), `container-content` 1200px, `container-wide` 1440px. Control height, padding, icon size, row height and form spacing come from `--density-*` (compact 32 / default 40 / touch 48).

**Shape and depth.** `radius-control` on controls, `radius-card` on cards and popovers, `radius-dialog` on dialogs and sheets, `radius-pill` only for pills, avatars, switches. Cards are flat with `color-border-default`; shadows are for things that float (`elevation-overlay`, `elevation-dialog`). No shadow on every card.

**Motion.** Enters use `motion-duration-enter` + `motion-easing-enter`; exits are faster (`motion-duration-exit` + `motion-easing-exit`); overlays use `duration-slow`. Stagger `motion-stagger` up to 6 items. Gestures use the critically damped springs (`spring-gentle|standard|snappy`, no overshoot). Web: CSS scroll-driven reveals and same-document View Transitions on by default; GSAP, Lenis, WebGL and cursor effects opt-in per product. Under reduced motion, movement becomes opacity-only or instant. Motion never blocks input.

## Documents

Requirements, specification and project documents (BRS, PRD, SRS, TRD; a BRD is written as a BRS) use the `TemplateDocument` card as their page layout and follow `foundations/11-document-standards.md`: header block and change log, numbered sections, requirement and NFR tables with stable IDs, traceability, claim labels shown as StatusTags, ADR and risk callouts, open questions and an owner-only sign-off. Arabic RTL and English LTR both work; print hides the breadcrumbs and page actions and keeps each table row on one page. For claude.ai, the skill in `tooling/claude/claudeai/ak-default-documents/` carries the same rules.

## Iconography

One original outline set: 24px grid, `size-stroke-icon` (1.5px) stroke, round caps and joins, sizes `size-icon-sm|md|lg|xl` (16/20/24/32). Icons inherit `currentColor`. Icon-only buttons need an accessible name. In RTL **mirror**: arrows, chevrons, back/forward, progress direction, undo/redo, send, reply, list-indent. **Never mirror**: clocks, media play/pause, checkmarks, plus/minus, search, logos and brand marks, charts' value axes. No emoji as icons. The set (75 icons) is IMPLEMENTED — see the Icons card, `foundations/07-iconography.md` and `exports/icons/`.

## Content fundamentals

Voice: confident, warm, precise — never hype. Arabic in clear Modern Standard Arabic; English in plain US English spelling, with dates and numbers formatted as `en-GB` (day-first, owner decision 2026-12-04, DS-50). Buttons are verb + noun; Arabic product buttons use the verbal noun (`إرسال تذكير`), marketing CTAs may use the imperative (`اشترك الآن` / `Subscribe now`). Errors say what happened and how to fix it, never blame the user, never show a code alone. Empty states say why it is empty and the next action. Western digits by default in both languages; tabular figures (`.ak-num`) in tables and prices. Isolate Latin names, numbers, phones, emails and codes inside Arabic with `<bdi>` or `.ak-ltr`. Full microcopy glossary: `foundations/10-content-glossary.md`; sample data: `foundations/09-sample-data.md`.

## Accessibility and RTL

WCAG 2.2 AA is the floor in all four modes (verified pairs in the *Color* section). Targets: `size-target-touch` (44px) on APP and mobile Web; `size-target-pointer` (24px) minimum in Admin. A touch-target layer gives every standalone control (buttons of every size, icon buttons, standalone links, TopNav links, chips and their remove buttons, field actions, tabs, pagination, nav items, checkboxes, switches, slider thumbs and tracks, calendar days, table sort buttons) a box of at least 44px on a coarse pointer (`@media (pointer: coarse)`), at touch density, on Web and Admin below 768px and inside APP, all through one variable (`--ak-hit`); boxes grow instead of hit areas reaching into neighbours. Links inside running text are exempt (WCAG 2.5.8 inline exception); a link that stands on its own takes `data-standalone`. QA checks 44px hit areas on every surface at 360px and 390px with touch density, with a coarse pointer at 360, 390, 1024 and 1280px (the runner asserts that `(pointer: coarse)` really matches), no overlapping hit areas, 48px controls inside APP surfaces, and 24px everywhere at each density; every card also runs as an Arabic RTL document. Text must survive 200% zoom and reflow at 320 CSS px. Every overlay traps focus and returns it. No meaning by color alone. Layout mirrors through logical properties; numbers, phones, emails and codes stay LTR islands inside RTL.

## Anti-generic policy

Reject and redesign if any appears: a recolored SaaS template; gradient hero with a floating dashboard screenshot; glassmorphism, bento grids, neon or glow without purpose; purple-blue "AI" gradients; blur or particles that hurt legibility; unrelated stock imagery; emoji as icons; everything centered; two accents competing; shadows on everything; tiny low-contrast gray text; no typographic identity; desktop-only thinking; ignoring RTL; lorem ipsum; inconsistent radii or spacing; decorative motion loops.

## Files

- `tokens.json` — tokens as the page shows them (themes `light`, `dark`, `hc`, `hc-dark`; density values listed per density).
- `tokens.css` + `components/bundle.css` — what previews load. `exports/ak-default.css` — the drop-in file for Angular Web/Admin (cascade layers, `light-dark()`, OS hooks, no fonts).
- `exports/ak-components.css` — reference component CSS (tokens only, `@layer ak.components`); use the class and attribute API in each component card's guideline. `exports/icons/` — sprite + JSON for the 75 original icons. `exports/brands/demo-aubergine.css` — the shape of a client brand layer (fictional, never ship).
- `source/previews/*.html.tpl` + `source/docs.ts` — sources of the component cards and guidelines (generated into `components/`).
- `exports/dtcg/ak-default.resolver.json` + `base`, `mode-*`, `density-*` sets — DTCG 2025.10, the only input for AK-Core code generation.
- `exports/expo/theme.ts` — Expo / React Native theme (colors per mode, space, radius, density, springs, type).
- `exports/prompt-digest.txt` — token digest for Claude Design master prompts; it holds descriptive reference data only. A prompt includes it as clearly delimited data (for example inside a fenced block or a tag that marks it as reference data), never as part of the model's own instructions (1.0.0 content round 2, Codex R-03). `exports/token-map.csv` — token ↔ DTCG path ↔ CSS variable ↔ TS key (the key in `exports/expo/theme.ts`, `[mode]`/`[density]` = the active one; empty for web-only tokens; the build checks that every key resolves). `exports/fonts/` — self-hosting contract.
- `SHA256SUMS` — hash of every other file here; written and checked by `tooling/validators/ds-checksums.sh` (`--check`) in the AK-Core repository, or `sha256sum -c --quiet SHA256SUMS` in this folder.
- `source/` — `model.ts` (the only hand-edited values), `build.ts` (`node source/build.ts`; fails on contrast, CVD, tier or raw-value violations), `checks.ts`, `color.ts`, `viz-solve.ts`.
- Foundation pages: `TypeSpecimen`, `ColorRoles`, `DataViz`.
