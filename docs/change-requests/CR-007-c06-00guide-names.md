# CR-007 — C-06: generated `00_Guide` files and their names

| Field | Value |
|---|---|
| ID | CR-007 |
| Title | Replace the 14.6 `00_Guide` list with the eleven C-06 files, generated into `design/ak-default/guides/<Web\|APP\|Admin>/00_Guide/` |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (CR-drafting subagent, AK-PREP PREP-05) |
| Status | IMPLEMENTED (owner decision CP-2, 2026-12-08: approved with recommended options; applied by `tooling/validators/apply-crs.sh --in-place`) |
| Class | spec-text (design) + process |
| Sources | AK Default C-06 (`design/ak-default/governance/qa-report.md` §5, line 74; `governance/governance.md:146–162`); CF-DS-04 (path analysis §4); D-11(d); GAP-014; CONFLICT-PREP-009 |
| Impacted IDs | AK-CORE 14.6 (+ new 14.6.1), 14.8, 15.5; plan T16.2; FR-121 (guide prompts in PAGE-MAP, follow-up) |

## 1. Reason

- `AK-CORE.md:1519–1531` lists guide files `00-00_guide-index.html` … `00-10_accessibility-rtl.html` plus a `tokens.json` copy per guide folder. The owner chose different names on 2026-12-04 (C-06, "Decided"; `governance.md:146–162`): `00-00-index.html` … `00-10-accessibility-qa.html`, each generated from the design system per platform, never hand-copied.
- D-11(d): AK Default provides generated `00_Guide` files for Web, APP and Admin.
- CONFLICT-PREP-009: 14.x puts `00_Guide` inside `design/claude-design/<Platform>/`, which holds owner exports. Proposed resolution (recorded in `ai/prep/CONFLICTS.md`): generated guides go to `design/ak-default/guides/<Web|APP|Admin>/00_Guide/`; exports stay in `design/claude-design/`.
- The per-folder `tokens.json` copy (`AK-CORE.md:1531`) is the drift source admitted at `:1780` (G02 notes); with C-02 (CR-004) token values come only from the resolver.
- 14.8 step 1 (`:1572`), 15.5 (`:1694–1705`) and plan T16.2 (`Plan:313`) assume the owner runs guide prompts in Claude Design; with generated guides no prompt is needed.
- Generator status: PLANNED (`governance.md:148`). `design/ak-default/guides/` does not exist yet (checked 2026-12-07).

## 2. Changes

Each hunk is a unified diff (2 lines of context), rebased in the CP-2 fix round onto the tree after all earlier CRs in the canonical order (`INDEX.md`); it applies with plain `git apply` through `tooling/validators/apply-crs.sh` (no `--unidiff-zero`). Line numbers in the prose refer to base `c5b76a4`. Current text of each changed line is the `-` line of its hunk (exact). The new 14.6.1 is inserted after line 1557. The `guides/` line of the 3.1 tree is in CR-002.

| Location | What changes |
|---|---|
| `AK-CORE.md:1519–1531` | Web `00_Guide` block (13 lines) → one pointer line |
| `AK-CORE.md:1541`, `:1545` | APP and Admin `00_Guide` lines → pointer lines |
| `AK-CORE.md:1554` | Section numbering: `00` reserved for the generated guide |
| after `AK-CORE.md:1557` | New 14.6.1 with the eleven file names (from `governance.md`, "colours" → "colors" for US spelling) |
| `AK-CORE.md:1572` | Production order step 1 |
| `AK-CORE.md:1694`, `:1697` | 15.5 scope note and guide file-name pattern |
| `AK-Core-Master-Implementation-Plan.md:313` | T16.2 |

````diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -1523,17 +1523,5 @@ Each platform gets its own guide because density, navigation and components diff
 design/claude-design/
 ├── Web/
-│   ├── 00_Guide/
-│   │   ├── 00-00_guide-index.html
-│   │   ├── 00-01_brand-foundations.html      # logo usage, voice, signature element
-│   │   ├── 00-02_color.html                  # palettes, semantic roles, modes, contrast table
-│   │   ├── 00-03_typography.html             # scale, Arabic/Latin pairing, line heights
-│   │   ├── 00-04_layout-grid-spacing.html    # breakpoints, grid, spacing scale
-│   │   ├── 00-05_iconography-imagery.html
-│   │   ├── 00-06_motion.html                 # durations, easing, reduced motion
-│   │   ├── 00-07_components.html             # every component with all states
-│   │   ├── 00-08_patterns.html               # forms, lists, empty/loading/error, dialogs, toasts
-│   │   ├── 00-09_responsive-rules.html
-│   │   ├── 00-10_accessibility-rtl.html
-│   │   └── tokens.json                       # copy of the token set used
+│   ├── (00_Guide: generated into design/ak-default/guides/Web/00_Guide/, not exported here; 14.6.1)
 │   ├── 01_Home/
 │   │   └── 01-01_home.html
@@ -1545,9 +1533,9 @@ design/claude-design/
 │   └── NN_<Section-Name>/NN-MM_<page-slug>.html
 ├── APP/
-│   ├── 00_Guide/ … (same structure, mobile-specific components: tab bar, sheets, native pickers)
+│   ├── (00_Guide: generated into design/ak-default/guides/APP/00_Guide/; mobile-specific cards: tab bar, sheets, native pickers)
 │   ├── 01_Onboarding/01-01_splash.html, 01-02_welcome.html, 01-03_sign-in.html
 │   └── NN_<Section-Name>/NN-MM_<screen-slug>.html
 └── Admin/
-    ├── 00_Guide/ … (data tables, filters, charts, form layouts, permissions UI)
+    ├── (00_Guide: generated into design/ak-default/guides/Admin/00_Guide/; data tables, filters, charts, form layouts, permissions UI)
     ├── 01_Auth/01-01_sign-in.html, 01-02_mfa.html
     ├── 02_Dashboard/02-01_overview.html
@@ -1558,9 +1546,29 @@ Naming rules:
 
 - Platform folders: `Web`, `APP`, `Admin` (exact case).
-- Section folders: `NN_<Title-Case-With-Hyphens>`, `00_Guide` always first; numbering follows the information architecture order in `PAGE-CATALOG.yaml`.
+- Section folders: `NN_<Title-Case-With-Hyphens>`, starting at `01`; `00` is reserved for the generated `00_Guide` (14.6.1), which is never exported into this tree; numbering follows the information architecture order in `PAGE-CATALOG.yaml`.
 - Files: `NN-MM_<kebab-slug>.html` where `NN` = section number, `MM` = page number within the section.
 - Page ID = `<PLATFORM>-<NN>-<MM>` (e.g., `WEB-03-01`, `APP-01-03`, `ADM-02-01`), identical in `PAGE-CATALOG.yaml`, file metadata and frontend route definitions.
 - Variants of the same page are states inside one file (state switcher), not separate files. A genuinely different layout (e.g., iOS vs Android) uses suffix `__ios` / `__android`.
 
+### 14.6.1 Generated `00_Guide` files
+
+Each platform (`Web`, `APP`, `Admin`) has the same eleven guide files. They are generated from `design/ak-default/` into `design/ak-default/guides/<Web|APP|Admin>/00_Guide/`, never hand-copied and never edited, and each shows only the cards whose inventory platform matches the folder. Content and sources per file are defined in `design/ak-default/governance/governance.md` (section "Claude Design `00_Guide` files"). Guide file names follow `00-NN-<kebab-slug>.html`. Generator status: PLANNED.
+
+| File | Content |
+|---|---|
+| `00-00-index.html` | What the system is, how to use the guide, version |
+| `00-01-brand-layer.html` | Brand swap rules, re-skin demo |
+| `00-02-color.html` | Roles, modes, contrast, data-viz colors |
+| `00-03-typography.html` | Faces, scale, Arabic/Latin pairing, loading |
+| `00-04-space-layout.html` | Space, grid, density, breakpoints, safe areas |
+| `00-05-motion.html` | Durations, easing, reduced motion |
+| `00-06-iconography.html` | Icon set, sizes, mirroring |
+| `00-07-components.html` | Every component card for the platform + guideline |
+| `00-08-patterns-templates.html` | Patterns, page templates and their state cards for the platform |
+| `00-09-locale-content.html` | Locale formatting, numbers, dates, money, bidi |
+| `00-10-accessibility-qa.html` | WCAG 2.2 AA rules, release bar, QA method |
+
+The guides are regenerated after every AK Default release (14.10) and loaded into each platform's Claude project or artifact as context. No guide folder carries its own copy of the tokens: token values come only from the resolver (14.4).
+
 ## 14.7 Requirements for every exported HTML file
 
@@ -1576,5 +1584,5 @@ Naming rules:
 ## 14.8 Production order (stage D5)
 
-1. `00_Guide` for each platform (Web first, then APP, then Admin), in file order.
+1. Generate the `00_Guide` files for each platform (14.6.1) and load them into the platform's Claude project (Web first, then APP, then Admin); no prompts are run for the eleven generated files.
 2. Critical journey pages (from `PRD` journeys marked `critical`), across platforms.
 3. Remaining pages by section order.
@@ -1698,8 +1706,10 @@ Confirm you understand, then wait for the first Guide prompt.
 ```
 
-## 15.5 Guide prompt (template, one per guide file)
+## 15.5 Guide prompt (template; only for projects that do not use AK Default)
+
+With AK Default the eleven `00_Guide` files are generated (14.6.1) and this template is not used. It applies only when an ADR replaces AK Default with another design system.
 
 ```text
-Create <PLATFORM>/00_Guide/<NN-MM>_<slug>.html — "<Guide title>".
+Create <PLATFORM>/00_Guide/00-<NN>-<slug>.html — "<Guide title>".
 Goal: <what this guide page defines and why>.
 Must include: <explicit checklist, e.g., for 00-07 components: Button (primary, secondary, ghost,
diff --git a/AK-Core-Master-Implementation-Plan.md b/AK-Core-Master-Implementation-Plan.md
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -345,5 +345,5 @@ Lane-B early start allowed from week 14 for T15.1–T15.3, after the last data f
 | T15.3 | `page-map-builder` with master/guide/page prompt templates | CC/frontend-builder | tool | FR-121; Playwright test |
 | T16.1 | Sandbox brand (neutral premium) + art direction; generated `PAGE-MAP.html` | CC + OW | `design/brand`, PAGE-MAP | Owner likes direction |
-| T16.2 | Owner runs sandbox `00_Guide` prompts in Claude Design (Web/APP/Admin); exports ZIP + manifest | OW | exports | Manifest valid |
+| T16.2 | Generate the sandbox `00_Guide` files (Web/APP/Admin) from AK Default into `design/ak-default/guides/` and load them into the Claude projects | CC | guides | 11 files per platform; two generator runs give identical sha256 |
 | T16.3 | `design:ingest` + `design:qa` (sandboxed browser, matrix, axe, tokens, targets, scorecard, corrective prompts, script inventory) | CC/frontend-builder + CX | `tooling/design-qa` | FR-123…125, 146; ACC-20 |
 | T17.1 | Design QA on sandbox exports; corrective rounds; approval snapshot | CC/design-intake + OW | report, `design/approved/` | FR-126; `AK-DESIGN` |
````

## 3. Impact

- Sections: 14.6, new 14.6.1, 14.8, 15.5. Cross-references to 14.4 (CR-004) and 14.10 (CR-011).
- Plan: T16.2 owner changes from OW to CC; the guide generator becomes a task (PLANNED; natural home T15.3 with `page-map-builder`, or a new T15.x — the plan owner decides).
- Follow-ups not diffed here (need their own wording once the generator exists): 15.3 PAGE-MAP "steps 1–3" and FR-121 still list guide prompts per platform; `AK-Core-Master-Prompt.md:949` "order (00_Guide per platform first)" is still true and unchanged; `AK-CORE.md:3029` (decision row 13, "each with `00_Guide`") stays true.
- D-11(d) is satisfied once the generator exists; until then 14.6.1 states PLANNED.
- Effort: 20 minutes for text; generator work is separate.

## 4. Risk and rollback

- Risk: medium-low. If the generator slips, sandbox design (T16.x) has no guide; fallback is the 15.5 template, which this CR keeps (scoped to non-AK-Default projects) and the owner could re-enable by decision.
- Risk: a product needing a guide page beyond the eleven has no slot; handled later by CR if it occurs (not invented here).
- Rollback: reverse the diff.

## 5. Options

| Option | Consequence |
|---|---|
| **A. Generated guides under `design/ak-default/guides/` (this CR) — recommended** | Exports and generated files never mix (CONFLICT-PREP-009); guides follow each release; no hand copies |
| B. Generated guides inside `design/claude-design/<Platform>/00_Guide/` | Keeps 14.6 tree shape, but mixes generated files with owner exports and confuses `design:ingest` |
| C. Keep owner-run guide prompts with the new names only | Fails D-11(d) "generated"; guides drift from the system |

## 6. Verification

```bash
tooling/validators/apply-crs.sh   # all CRs in canonical order, plain git apply, temp copy (before applying)
grep -c '00-00_guide-index\|00-10_accessibility-rtl' AK-CORE.md   # after: expect 0
grep -c '^| `00-[01][0-9]-' AK-CORE.md                            # after: expect 11
# names in 14.6.1 equal the governance list
diff <(grep -o '`00-[0-9-]*[a-z-]*\.html`' AK-CORE.md | sort -u) \
     <(grep -o '`00-[0-9-]*[a-z-]*\.html`' design/ak-default/governance/governance.md | sort -u)
```
