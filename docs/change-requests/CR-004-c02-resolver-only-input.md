# CR-004 — C-02: the DTCG resolver is the only token input

| Field | Value |
|---|---|
| ID | CR-004 |
| Title | `exports/dtcg/ak-default.resolver.json` is the only input to `libs/shared/design-tokens`; `tokens.json` is a generated view |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (CR-drafting subagent, AK-PREP PREP-05) |
| Status | IMPLEMENTED (owner decision CP-2, 2026-12-08: approved with recommended options; applied by `tooling/validators/apply-crs.sh --in-place`) |
| Class | spec-text (design) |
| Sources | AK Default C-02 (`design/ak-default/governance/qa-report.md` §5, line 70); CF-DS-05 (path analysis §4); GAP-014; CONFLICT-PREP-005; D-02 |
| Impacted IDs | AK-CORE 14.4, 14.7, 16.2, 16.5; FR-120; FEAT-22; T15.1 (see CR-022) |

## 1. Reason

- `AK-CORE.md:1498` stores tokens in `libs/shared/design-tokens/tokens.json` and makes that file the token source. D-02 makes `design/ak-default/` the single source of truth (CONFLICT-PREP-005).
- AK Default C-02 (`qa-report.md:70`, "Applied"): `exports/dtcg/ak-default.resolver.json` is the only input to `libs/shared/design-tokens`; `tokens.json` is a generated display view, never edited.
- Evidence: brief G11 (`ai/prep/briefs/G11-design-system.md:18`) — `tokens.json` is a generated display view of all tokens (written by `source/build.ts`). The resolver references the sets `base`, `mode-*` (4) and `density-*` (3) in `design/ak-default/exports/dtcg/` (checked 2026-12-07).
- Lines that still name `tokens.json` as an input (G02 must-change list): `AK-CORE.md:1498`, `:1501` (Style Dictionary build), `:1563` (export token block), `:1780` (reconciliation, drift admitted), `:1819` (design-to-code contract); `AK-CORE-SRS.md:179` (FR-120).
- `AK-CORE.md:1531` (a `tokens.json` copy in every `00_Guide`) is removed by CR-007; `AK-CORE.md:333`, `:3291`, TRD and plan T15.1 by CR-022.

## 2. Changes

Each hunk is a unified diff (2 lines of context), rebased in the CP-2 fix round onto the tree after all earlier CRs in the canonical order (`INDEX.md`); it applies with plain `git apply` through `tooling/validators/apply-crs.sh` (no `--unidiff-zero`). Line numbers in the prose refer to base `c5b76a4`. FR-120 also carries the four-mode wording of C-03 so that line has one owner (CR-005 does not touch it).

Current text of each changed line is the `-` line of its hunk (exact copy of the branch file).

| Location | What changes |
|---|---|
| `AK-CORE.md:1498` | Format line: resolver is the only input; `libs/shared/design-tokens/` generated; `tokens.json` display view; brand layer |
| `AK-CORE.md:1501` | Build line: pipeline reads only the resolver; AK Default outputs are the CI reference (replaces "Style Dictionary (or equivalent)") |
| `AK-CORE.md:1563` | Export token block generated from the resolver |
| `AK-CORE.md:1780` | Reconciliation against the generated set |
| `AK-CORE.md:1819` | Design-to-code contract wording |
| `AK-CORE-SRS.md:179` | FR-120 |

````diff
diff --git a/AK-CORE-SRS.md b/AK-CORE-SRS.md
--- a/AK-CORE-SRS.md
+++ b/AK-CORE-SRS.md
@@ -177,5 +177,5 @@ Module-specific requirements (class: C = core, G = gated):
 | ID | Requirement | Trace | Priority | Verify |
 |---|---|---|---|---|
-| FR-120 | The token pipeline shall convert DTCG `tokens.json` (light/dark/high-contrast) into CSS variables, a TypeScript theme for Expo and the standalone token block for Claude Design exports; CI shall validate all declared contrast pairs. | FEAT-22 | Must@1.0 | T |
+| FR-120 | The token pipeline shall read only the AK Default DTCG resolver (`design/ak-default/exports/dtcg/ak-default.resolver.json`; modes light/dark/hc/hc-dark) and generate CSS variables, a TypeScript theme for Expo and the standalone token block for Claude Design exports into `libs/shared/design-tokens/`; CI shall validate all declared contrast pairs in every mode. | FEAT-22 | Must@1.0 | T |
 | FR-121 | The page-map builder shall generate a self-contained `PAGE-MAP.html` from `PAGE-CATALOG.yaml` with platform tabs, master prompt, guide prompts, page prompts with copy buttons, status tracking (localStorage in try/catch, plus JSON export/import), search/filters, coverage metrics and print styles. | FEAT-23 | Must@1.0 | T/D |
 | FR-122 | The catalog validator shall fail when a page lacks id/file/route/roles/states/`requirementRefs`, when IDs or files duplicate, when an unknown key or status value appears, or when a PRD journey step or UI-facing FR maps to no page. | FEAT-23 | Must@1.0 | T |
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -1502,8 +1502,8 @@ Anti-generic policy — reject a design that: looks like a generic SaaS template
 ## 14.4 Design tokens
 
-- Format: W3C Design Tokens Community Group (DTCG) format (`$value`, `$type`, `$description`), stored in `libs/shared/design-tokens/tokens.json`.
+- Format: W3C Design Tokens Community Group (DTCG) format 2025.10 (`$value`, `$type`, `$description`). The only input is the AK Default resolver `design/ak-default/exports/dtcg/ak-default.resolver.json` with the sets it references (`exports/dtcg/*.tokens.json`); `libs/shared/design-tokens/` is generated from it and never edited by hand. `design/ak-default/tokens.json` is a generated display view: never edited and never an input. A product changes only the brand layer (the primitives of the base set; `design/ak-default/foundations/01-brand-layer.md`).
 - Tiers: **primitive** (raw palette, type scale, spacing scale, radii, shadows, durations) → **semantic** (`color.bg.surface`, `color.text.muted`, `color.action.primary.bg`, `space.inset.md`, `motion.duration.enter`) → **component** (`button.primary.bg-hover`, CSS variable `--button-primary-bg-hover`). A node in a token path is either a token or a group, never both (DTCG 2025.10): interaction states are hyphenated leaf names (`bg-hover`, `bg-active`), never child segments of another token.
 - Modes: light, dark, high-contrast; direction-agnostic (logical properties).
-- Build: Style Dictionary (or equivalent) generates CSS custom properties (Web/Admin), a TypeScript theme object (Expo), and the token block embedded in every Claude Design export.
+- Build: the token pipeline (FR-120) reads only the resolver and generates CSS custom properties (Web/Admin), a TypeScript theme object (Expo) and the `:root` token block embedded in every Claude Design export or generated page. AK Default's own build (`design/ak-default/source/build.ts`) writes the reference outputs (`exports/ak-default.css`, `exports/expo/theme.ts`); CI compares the generated files with them.
 - Contrast: every text/background pair validated (WCAG 2.2 AA: 4.5:1 body, 3:1 large text and UI components) in CI.
 
@@ -1567,5 +1567,5 @@ Naming rules:
 - **Standalone:** opens offline by double-click; CSS and JS inline; fonts via embedded or reliable CDN with fallback; images as optimized embedded assets or relative paths inside the export.
 - **Metadata:** `<meta name="ak:page-id" content="WEB-03-01">`, `ak:platform`, `ak:section`, `ak:catalog-version`, `ak:design-system-version`, `ak:states` (comma list).
-- **Tokens:** a single `:root` token block generated from `tokens.json` (identical in every file); no hard-coded colors outside tokens.
+- **Tokens:** a single `:root` token block generated from the resolver (14.4; identical in every file); no hard-coded colors outside tokens.
 - **Preview toolbar** (hidden when printing): theme (light/dark/high-contrast), direction (RTL/LTR), locale (ar/en), viewport presets, state switcher (`default, loading, empty, error, success, partial, permission-denied, offline` as applicable).
 - **Component markers:** `data-ak-component="Button" data-ak-variant="primary"` on design-system components to enable automated mapping to code components.
@@ -1784,5 +1784,5 @@ State: Signals for local and shared UI state; RxJS for async streams (HTTP, real
 The Orchestrator (with subagent `design-intake`) reads every approved export and produces:
 
-1. **Token reconciliation:** tokens found in exports vs `tokens.json`; any drift resolved before coding.
+1. **Token reconciliation:** tokens found in exports vs the resolver-generated set in `libs/shared/design-tokens/`; any drift resolved before coding.
 2. **Component inventory:** every `data-ak-component` (and unmarked recurring element) → library component, variants, props, states, accessibility contract; mapped to `libs/ui` (web) and `libs/ui-native` (mobile). Duplicates merged.
 3. **Layout & pattern inventory:** shells (public layout, auth layout, admin shell, mobile tabs), page templates, patterns (list-detail, wizard, settings form, data table with filters).
@@ -1823,5 +1823,5 @@ The Orchestrator (with subagent `design-intake`) reads every approved export and
 Every approved export follows this sequence; no step is skipped:
 
-`Untrusted HTML prototype → isolated security & asset audit (sandboxed browser, no network, scripts inventoried) → token extraction and reconciliation with tokens.json → component extraction (data-ak-component markers) → interaction/state specification → native Angular standalone components with Signals → Angular CDK / @angular/aria for behavior and accessibility → Storybook stories with interaction tests → accessibility tests (axe + keyboard) → visual regression against the approved export`.
+`Untrusted HTML prototype → isolated security & asset audit (sandboxed browser, no network, scripts inventoried) → token extraction and reconciliation with the resolver-generated tokens in libs/shared/design-tokens → component extraction (data-ak-component markers) → interaction/state specification → native Angular standalone components with Signals → Angular CDK / @angular/aria for behavior and accessibility → Storybook stories with interaction tests → accessibility tests (axe + keyboard) → visual regression against the approved export`.
 
 Prototype scripts are never copied into production. Assets keep provenance and license records (`design/brand/ASSETS.md`).
````

## 3. Impact

- Requirements: FR-120 (text), FEAT-22 (unchanged scope). Tool choice: "Style Dictionary (or equivalent)" is dropped from the spec text; the pipeline implementation is chosen at T15.1 (any tool that reads a DTCG 2025.10 resolver; ADR if a new dependency is added).
- Plan: T15.1 acceptance (CR-022 updates its wording).
- Prompts: P31 output `tokens.json` (`AK-Core-Master-Prompt.md:907`) and `AK-CORE-CATALOG.md:194` (`ak-art-direction` outputs `tokens.json`) still describe a per-project token file. Not changed here: with AK Default the project output is a brand layer. Proposed follow-up (owner decision needed on P31's role): see CR-022 §3.
- Effort: 15 minutes for text; the CI comparison rule adds work at T15.1.

## 4. Risk and rollback

- Risk: the "CI compares the generated files with AK Default's outputs" rule may be too strict if the product pipeline formats output differently. Mitigation at T15.1: compare token names and resolved values, not bytes.
- Rollback: reverse the diff.

## 5. Options

| Option | Consequence |
|---|---|
| **A. Resolver is the only input (this CR) — recommended** | One source (D-02); modes and densities come from the resolver modifiers; `tokens.json` cannot drift into an input |
| B. Keep `tokens.json` as input, generated from the resolver | Two token files to keep in step; the display view becomes load-bearing |
| C. Keep `libs/shared/design-tokens/tokens.json` as the source | Contradicts D-02 and CONFLICT-PREP-005 resolution |

## 6. Verification

```bash
tooling/validators/apply-crs.sh   # all CRs in canonical order, plain git apply, temp copy (before applying)
grep -n 'tokens\.json' AK-CORE.md AK-CORE-SRS.md      # after (with CR-007, CR-022): only 1498 "display view" remains
grep -n 'ak-default.resolver.json' AK-CORE.md AK-CORE-SRS.md
node tooling/validators/check-references.mjs --strict-ids
```
