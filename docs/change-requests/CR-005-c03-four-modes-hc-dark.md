# CR-005 — C-03: four color modes including `hc-dark`

| Field | Value |
|---|---|
| ID | CR-005 |
| Title | Modes are `light`, `dark`, `hc`, `hc-dark`; `prefers-contrast: more` + dark resolves to `hc-dark` |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (CR-drafting subagent, AK-PREP PREP-05) |
| Status | IMPLEMENTED (owner decision CP-2, 2026-12-08: approved with recommended options; applied by `tooling/validators/apply-crs.sh --in-place`) |
| Class | spec-text (design) |
| Sources | AK Default C-03 (`design/ak-default/governance/qa-report.md` §5, line 71); CF-DS-03 (path analysis §4); GAP-014 |
| Impacted IDs | AK-CORE K08, 14.4, 14.7, 14.9, 15.4, 15.5; FR-140 (FR-120 mode wording is in CR-004); prompts P11, P31 |

## 1. Reason

- The specification names three modes (light, dark, high-contrast) in 14.4 and in every place that lists modes. AK Default ships four: `light`, `dark`, `hc`, `hc-dark` (C-03, "Applied").
- Evidence: resolver modifier `mode` accepts `light|dark|hc|hc-dark` (`design/ak-default/exports/dtcg/ak-default.resolver.json`, description field); sets `mode-light`, `mode-dark`, `mode-hc`, `mode-hc-dark` exist; `exports/ak-default.css:909` has the `@media (prefers-contrast: more)` rule for pages without an explicit `data-theme`; `design/ak-default/README.md` rule 3 sets `data-theme="light|dark|hc|hc-dark"` and omits it to follow the OS (checked 2026-12-07).
- Lines with a three-mode list (G02 must-change list plus a repository grep for `high-contrast`, 2026-12-07): `AK-CORE.md:983`, `:1500`, `:1564`, `:1584`, `:1670`, `:1702`; `AK-Core-Master-Prompt.md:523` (P11), `:907` and `:913` (P31); `AK-CORE-SRS.md:191` (FR-140). `AK-CORE-SRS.md:179` (FR-120) is changed by CR-004.

## 2. Changes

Each hunk is a unified diff (2 lines of context), rebased in the CP-2 fix round onto the tree after all earlier CRs in the canonical order (`INDEX.md`); it applies with plain `git apply` through `tooling/validators/apply-crs.sh` (no `--unidiff-zero`). Line numbers in the prose refer to base `c5b76a4`. Current text of each changed line is the `-` line of its hunk (exact copy).

````diff
diff --git a/AK-CORE-SRS.md b/AK-CORE-SRS.md
--- a/AK-CORE-SRS.md
+++ b/AK-CORE-SRS.md
@@ -189,5 +189,5 @@ Module-specific requirements (class: C = core, G = gated):
 | ID | Requirement | Trace | Priority | Verify |
 |---|---|---|---|---|
-| FR-140 | The web/admin UI library shall be custom components built on Angular CDK and `@angular/aria` (no third-party visual component kit), each with all states, light/dark/high-contrast, RTL/LTR, keyboard support and Storybook stories with interaction tests. | FEAT-25 | Must@1.0 | T |
+| FR-140 | The web/admin UI library shall be custom components built on Angular CDK and `@angular/aria` (no third-party visual component kit), each with all states, all four modes (light, dark, hc, hc-dark), RTL/LTR, keyboard support and Storybook stories with interaction tests. | FEAT-25 | Must@1.0 | T |
 | FR-141 | The mobile UI kit shall provide equivalent primitives for Expo with the same token names and a component gallery screen. | FEAT-25 | Must@1.0 | T |
 | FR-142 | Shells shall exist for public web, auth, admin (sidebar, top bar, command palette, permission-aware nav from module registry) and mobile tabs. | FEAT-26 | Must@1.0 | T |
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -987,5 +987,5 @@ Notation: **E** entities · **API** main endpoints · **A** admin pages · **Ev*
 - Design tokens (DTCG format) stored per brand/tenant; served as CSS variables to Web/Admin and as a JSON theme to the Expo app.
 - Brand editor: logo variants, colors with automatic contrast check (WCAG), typography choices from an approved list, radius/density presets, preview in light/dark and RTL/LTR.
-- Theme modes: `light | dark | system`; high-contrast variant.
+- Theme modes: `light | dark | hc | hc-dark`, plus `system` (follow the OS: `prefers-color-scheme`; `prefers-contrast: more` selects `hc`, or `hc-dark` together with a dark preference).
 - **E** `brands, theme_versions` · **P** `branding.manage` · publish requires preview + approval.
 
@@ -1504,5 +1504,5 @@ Anti-generic policy — reject a design that: looks like a generic SaaS template
 - Format: W3C Design Tokens Community Group (DTCG) format 2025.10 (`$value`, `$type`, `$description`). The only input is the AK Default resolver `design/ak-default/exports/dtcg/ak-default.resolver.json` with the sets it references (`exports/dtcg/*.tokens.json`); `libs/shared/design-tokens/` is generated from it and never edited by hand. `design/ak-default/tokens.json` is a generated display view: never edited and never an input. A product changes only the brand layer (the primitives of the base set; `design/ak-default/foundations/01-brand-layer.md`).
 - Tiers: **primitive** (raw palette, type scale, spacing scale, radii, shadows, durations) → **semantic** (`color.bg.surface`, `color.text.muted`, `color.action.primary.bg`, `space.inset.md`, `motion.duration.enter`) → **component** (`button.primary.bg-hover`, CSS variable `--button-primary-bg-hover`). A node in a token path is either a token or a group, never both (DTCG 2025.10): interaction states are hyphenated leaf names (`bg-hover`, `bg-active`), never child segments of another token.
-- Modes: light, dark, high-contrast; direction-agnostic (logical properties).
+- Modes: four — `light`, `dark`, `hc` (high contrast) and `hc-dark` (high contrast on dark). With no explicit mode the OS decides; `prefers-contrast: more` combined with a dark preference resolves to `hc-dark`. Tokens are direction-agnostic (logical properties).
 - Build: the token pipeline (FR-120) reads only the resolver and generates CSS custom properties (Web/Admin), a TypeScript theme object (Expo) and the `:root` token block embedded in every Claude Design export or generated page. AK Default's own build (`design/ak-default/source/build.ts`) writes the reference outputs (`exports/ak-default.css`, `exports/expo/theme.ts`); CI compares the generated files with them.
 - Contrast: every text/background pair validated (WCAG 2.2 AA: 4.5:1 body, 3:1 large text and UI components) in CI.
@@ -1568,5 +1568,5 @@ Naming rules:
 - **Metadata:** `<meta name="ak:page-id" content="WEB-03-01">`, `ak:platform`, `ak:section`, `ak:catalog-version`, `ak:design-system-version`, `ak:states` (comma list).
 - **Tokens:** a single `:root` token block generated from the resolver (14.4; identical in every file); no hard-coded colors outside tokens.
-- **Preview toolbar** (hidden when printing): theme (light/dark/high-contrast), direction (RTL/LTR), locale (ar/en), viewport presets, state switcher (`default, loading, empty, error, success, partial, permission-denied, offline` as applicable).
+- **Preview toolbar** (hidden when printing): theme (light/dark/hc/hc-dark), direction (RTL/LTR), locale (ar/en), viewport presets, state switcher (`default, loading, empty, error, success, partial, permission-denied, offline` as applicable).
 - **Component markers:** `data-ak-component="Button" data-ak-variant="primary"` on design-system components to enable automated mapping to code components.
 - **Content:** realistic copy in both languages (no lorem ipsum), real-looking data including edge cases (long names, large numbers, empty lists).
@@ -1588,5 +1588,5 @@ Automated by Claude Code on the exports:
 - **Coverage:** every `PAGE-CATALOG` page has an export with matching page ID; every declared state is present in the state switcher.
 - **Token compliance:** no color/spacing values outside tokens (parse CSS).
-- **Accessibility:** axe-core run per file per state per mode; zero critical/serious violations.
+- **Accessibility:** axe-core run per file per state per mode (`light`, `dark`, `hc`, `hc-dark`); zero critical/serious violations.
 - **Responsive:** Playwright screenshots at each viewport, overflow detection, touch target sizes.
 - **RTL/LTR:** both directions screenshot; mirrored icons and logical layout verified.
@@ -1674,5 +1674,5 @@ PRODUCT CONTEXT
 
 DESIGN SYSTEM (non-negotiable)
-- Use only these tokens (paste of semantic tokens with values for light/dark/high-contrast).
+- Use only these tokens (paste of semantic tokens with values for light/dark/hc/hc-dark).
 - Typography: <Arabic font> + <Latin font>, scale <…>; Arabic is the primary direction (RTL), English LTR.
 - Components must match the <PLATFORM> Guide files once created; reuse them in every page.
@@ -1706,5 +1706,5 @@ Must include: <explicit checklist, e.g., for 00-07 components: Button (primary,
 destructive; sizes; icon-only; loading; disabled), Input, Select, Checkbox, Radio, Switch, Date
 picker, Search, Tabs, Badge, Chip, Avatar, Card, Table, Pagination, Dialog, Sheet, Toast, Tooltip,
-Empty state, Skeleton…> with every state, in light/dark/high-contrast and RTL/LTR.
+Empty state, Skeleton…> with every state, in light/dark/hc/hc-dark and RTL/LTR.
 Show token names next to each value. Add usage do/don't examples.
 Follow all output rules from the Master Prompt.
diff --git a/AK-Core-Master-Prompt.md b/AK-Core-Master-Prompt.md
--- a/AK-Core-Master-Prompt.md
+++ b/AK-Core-Master-Prompt.md
@@ -528,5 +528,5 @@ This is the end-to-end composite of P31–P34; use those prompts when running th
 2. Write docs/09-design/BRAND-BRIEF.md and ART-DIRECTION.md (concept, signature element, typography
    pairing for Arabic + Latin, imagery, motion personality, density per platform, do/don't).
-3. Build design tokens (DTCG) with light/dark/high-contrast modes; validate all contrast pairs.
+3. Build design tokens (DTCG) with light/dark/hc/hc-dark modes; validate all contrast pairs.
 4. Build docs/09-design/PAGE-CATALOG.yaml from PRD journeys/IA, SRS UI requirements, API catalog,
    roles matrix, system states and enabled modules' admin pages. Cover Web, APP (if in scope), Admin.
@@ -912,5 +912,5 @@ Integrate <PROVIDER> for <CAPABILITY>.
 - **Role:** Design strategist (`ak-art-direction`)
 - **Inputs / sources:** ART-DIRECTION, brand inputs
-- **Outputs:** tokens.json (DTCG, 3 modes), component inventory, DESIGN-SYSTEM.md
+- **Outputs:** tokens.json (DTCG, 4 modes: light, dark, hc, hc-dark), component inventory, DESIGN-SYSTEM.md
 - **Gate:** —
 - **Stop / approval boundary:** Contrast failures block
@@ -918,5 +918,5 @@ Integrate <PROVIDER> for <CAPABILITY>.
 ```text
 Build the design system for <PROJECT>.
-1. Primitive → semantic → component tokens in DTCG (light, dark, high-contrast); direction-agnostic.
+1. Primitive → semantic → component tokens in DTCG (light, dark, hc, hc-dark); direction-agnostic.
 2. Typography pairing for Arabic + Latin with scale and line heights; spacing, radius, elevation, motion tokens.
 3. Validate every declared text/background pair (WCAG 2.2 AA) in CI.
````

## 3. Impact

- Requirements: FR-140 (text), FR-124 (Design QA "per theme" now means four modes; text unchanged), FR-120 (CR-004).
- Prompts: P11, P31; generated `prompts/` files must be regenerated after the change.
- Kernel K08 (theming): theme versions and brand previews must cover four modes; runtime cost of a fourth palette per brand.
- QA cost: the axe matrix in 14.9 grows from 3 to 4 modes per file × state (+33 %).
- P31 still names `tokens.json` as its output; that is a C-02/brand-layer question left to CR-022 §3, not changed here.
- Effort: 15 minutes.

## 4. Risk and rollback

- Risk: low. Products that cannot meet contrast in `hc-dark` now fail Design QA where they previously were not tested; this is intended.
- Rollback: reverse the diff.

## 5. Options

| Option | Consequence |
|---|---|
| **A. Four modes everywhere (this CR) — recommended** | Spec matches the shipped system and its QA; dark-preferring high-contrast users get a tested palette |
| B. Three modes in the spec, `hc-dark` optional | Spec and DS disagree; `hc-dark` stays untested in products |

## 6. Verification

```bash
tooling/validators/apply-crs.sh   # all CRs in canonical order, plain git apply, temp copy (before applying)
# after applying CR-004 and CR-005: expect no output
grep -n 'high-contrast\b\|3 modes' AK-CORE.md AK-CORE-SRS.md AK-Core-Master-Prompt.md | grep -v '`hc` (high contrast)'
node tooling/validators/check-references.mjs --strict-ids
```
