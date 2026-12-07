# CR-005 — C-03: four color modes including `hc-dark`

| Field | Value |
|---|---|
| ID | CR-005 |
| Title | Modes are `light`, `dark`, `hc`, `hc-dark`; `prefers-contrast: more` + dark resolves to `hc-dark` |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (CR-drafting subagent, AK-PREP PREP-05) |
| Status | PROPOSED |
| Class | spec-text (design) |
| Sources | AK Default C-03 (`design/ak-default/governance/qa-report.md` §5, line 71); CF-DS-03 (path analysis §4); GAP-014 |
| Impacted IDs | AK-CORE K08, 14.4, 14.7, 14.9, 15.4, 15.5; FR-140 (FR-120 mode wording is in CR-004); prompts P11, P31 |

## 1. Reason

- The specification names three modes (light, dark, high-contrast) in 14.4 and in every place that lists modes. AK Default ships four: `light`, `dark`, `hc`, `hc-dark` (C-03, "Applied").
- Evidence: resolver modifier `mode` accepts `light|dark|hc|hc-dark` (`design/ak-default/exports/dtcg/ak-default.resolver.json`, description field); sets `mode-light`, `mode-dark`, `mode-hc`, `mode-hc-dark` exist; `exports/ak-default.css:909` has the `@media (prefers-contrast: more)` rule for pages without an explicit `data-theme`; `design/ak-default/README.md` rule 3 sets `data-theme="light|dark|hc|hc-dark"` and omits it to follow the OS (checked 2026-12-07).
- Lines with a three-mode list (G02 must-change list plus a repository grep for `high-contrast`, 2026-12-07): `AK-CORE.md:983`, `:1500`, `:1564`, `:1584`, `:1670`, `:1702`; `AK-Core-Master-Prompt.md:523` (P11), `:907` and `:913` (P31); `AK-CORE-SRS.md:191` (FR-140). `AK-CORE-SRS.md:179` (FR-120) is changed by CR-004.

## 2. Changes

Zero-context hunks against branch `agent/claude/ak-prep`; apply with `git apply --unidiff-zero`. Current text of each changed line is the `-` line of its hunk (exact copy).

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -983,1 +983,1 @@
-- Theme modes: `light | dark | system`; high-contrast variant.
+- Theme modes: `light | dark | hc | hc-dark`, plus `system` (follow the OS: `prefers-color-scheme`; `prefers-contrast: more` selects `hc`, or `hc-dark` together with a dark preference).
@@ -1500,1 +1500,1 @@
-- Modes: light, dark, high-contrast; direction-agnostic (logical properties).
+- Modes: four — `light`, `dark`, `hc` (high contrast) and `hc-dark` (high contrast on dark). With no explicit mode the OS decides; `prefers-contrast: more` combined with a dark preference resolves to `hc-dark`. Tokens are direction-agnostic (logical properties).
@@ -1564,1 +1564,1 @@
-- **Preview toolbar** (hidden when printing): theme (light/dark/high-contrast), direction (RTL/LTR), locale (ar/en), viewport presets, state switcher (`default, loading, empty, error, success, partial, permission-denied, offline` as applicable).
+- **Preview toolbar** (hidden when printing): theme (light/dark/hc/hc-dark), direction (RTL/LTR), locale (ar/en), viewport presets, state switcher (`default, loading, empty, error, success, partial, permission-denied, offline` as applicable).
@@ -1584,1 +1584,1 @@
-- **Accessibility:** axe-core run per file per state per mode; zero critical/serious violations.
+- **Accessibility:** axe-core run per file per state per mode (`light`, `dark`, `hc`, `hc-dark`); zero critical/serious violations.
@@ -1670,1 +1670,1 @@
-- Use only these tokens (paste of semantic tokens with values for light/dark/high-contrast).
+- Use only these tokens (paste of semantic tokens with values for light/dark/hc/hc-dark).
@@ -1702,1 +1702,1 @@
-Empty state, Skeleton…> with every state, in light/dark/high-contrast and RTL/LTR.
+Empty state, Skeleton…> with every state, in light/dark/hc/hc-dark and RTL/LTR.
--- a/AK-CORE-SRS.md
+++ b/AK-CORE-SRS.md
@@ -191,1 +191,1 @@
-| FR-140 | The web/admin UI library shall be custom components built on Angular CDK and `@angular/aria` (no third-party visual component kit), each with all states, light/dark/high-contrast, RTL/LTR, keyboard support and Storybook stories with interaction tests. | FEAT-25 | Must@1.0 | T |
+| FR-140 | The web/admin UI library shall be custom components built on Angular CDK and `@angular/aria` (no third-party visual component kit), each with all states, all four modes (light, dark, hc, hc-dark), RTL/LTR, keyboard support and Storybook stories with interaction tests. | FEAT-25 | Must@1.0 | T |
--- a/AK-Core-Master-Prompt.md
+++ b/AK-Core-Master-Prompt.md
@@ -523,1 +523,1 @@
-3. Build design tokens (DTCG) with light/dark/high-contrast modes; validate all contrast pairs.
+3. Build design tokens (DTCG) with light/dark/hc/hc-dark modes; validate all contrast pairs.
@@ -907,1 +907,1 @@
-- **Outputs:** tokens.json (DTCG, 3 modes), component inventory, DESIGN-SYSTEM.md
+- **Outputs:** tokens.json (DTCG, 4 modes: light, dark, hc, hc-dark), component inventory, DESIGN-SYSTEM.md
@@ -913,1 +913,1 @@
-1. Primitive → semantic → component tokens in DTCG (light, dark, high-contrast); direction-agnostic.
+1. Primitive → semantic → component tokens in DTCG (light, dark, hc, hc-dark); direction-agnostic.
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
f=$(mktemp); awk '/^````diff$/{f=1;next}/^````$/{f=0}f' docs/change-requests/CR-005-c03-four-modes-hc-dark.md > "$f"
git apply --unidiff-zero --check "$f"     # before applying
# after applying CR-004 and CR-005: expect no output
grep -n 'high-contrast\b\|3 modes' AK-CORE.md AK-CORE-SRS.md AK-Core-Master-Prompt.md | grep -v '`hc` (high contrast)'
node tooling/validators/check-references.mjs --strict-ids
```
