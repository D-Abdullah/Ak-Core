# CR-025 — Specification consistency batch (minor fixes)

| Field | Value |
|---|---|
| ID | CR-025 |
| Title | Batch of independent consistency fixes in `AK-CORE.md`, `AK-CORE-TRD.md`, `AK-CORE-CATALOG.md` and the plan |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (AK-PREP PREP-05 drafting subagent) |
| Status | IMPLEMENTED (owner decision CP-2, 2026-12-08: approved with recommended options; applied by `tooling/validators/apply-crs.sh --in-place`) |
| Class | spec-text (S06 and S07 touch `process` and module scope) |
| Sources | GAP-028, GAP-029, GAP-030, GAP-037, GAP-038, GAP-039, GAP-040; briefs G01 F02/F05–F09/F11–F14/F17, G02, G06 F3–F5, G07 F-03/F-06, G08 F-05 |
| Impacted IDs | Part 0.1, 0.2, 1.1, 1.1.1, 2.4, 4.4, 8.4, 10.x, 14.1.1, 14.7, 14.9, 15.9, K03, K26, TRD §1 fitness 6, TRD §9, CATALOG Part 7 example, plan §11 |

Each section below can be approved, changed or rejected alone. Every diff is written against the tree after CR-001…CR-022 and CR-024 are applied (canonical order, `INDEX.md`; line numbers in the prose refer to base `c5b76a4`) and is applied with plain `git apply` by `tooling/validators/apply-crs.sh`. S03 depends on CR-004 and CR-005; S10a depends on CR-014.

| Section | Topic | Disposition |
|---|---|---|
| S01 | Scorecard sums to 97, not 100 | Diff (option a recommended) |
| S02 | Reflow checked at 360 px instead of 320 CSS px | Diff |
| S03 | Three page-state vocabularies | Diff |
| S04 | Precedence ambiguities (0.2) | Diff |
| S05 | `BACKEND-VERIFIED` triple meaning; `VERIFIED` not a superset | Diff |
| S06 | 2.4 phase summary: questions format, gate and evidence fields | Diff |
| S07 | Core K03 depends on gated K26 (saved views) | Diff |
| S08 | `manifest.json` producer undefined | Diff (15.7 step 2 left to CR-012, see S08) |
| S09 | Plan §11 stale implementation truth | Diff; T0.4/D0.5/D0.7 deferred to CR-001 |
| S10a–S10g | GAP-040 items with a clear fix | Diffs |
| D1–D5 | GAP-040 items needing an owner choice or a later stage | Deferred with reason |

## Reason

The batch collects small, independent inconsistencies found in the PREP-02 briefs and listed in GAP-028…GAP-030 and GAP-037…GAP-040. Each section S01–S10g has its own **Reason** paragraph with `file:line` evidence; the deferred items D1–D5 give the reason for not diffing them now.

## Changes

One diff per section, in the sections below: S01, S02, S03, S04, S05, S06, S07, S08, S09 and S10a–S10g. Every diff is applied with plain `git apply` in the canonical order (`INDEX.md`). The overview table above lists topic and disposition per section; the sections "Impact", "Risk and rollback" and "Verification (after applying)" at the end of this file cover the whole batch.

## Options

Sections with more than one fix carry an **Options** paragraph and a recommendation: S01 (scorecard weights; a recommended), S05 (verification labels; a recommended) and S07 (K03 and K26; a recommended). All other sections have one fix. The owner can approve, change or reject each section alone; D1–D5 are deferred with reasons ("Deferred items").

## S01 — Design scorecard sums to 97

**Reason.** `AK-CORE.md:1587` announces "Scorecard (100 points)" but the categories add up to 14+14+12+9+8+9+8+5+6+7+5 = 97; "Pass ≥ 85" is therefore ambiguous (85/97 = 87.6%). BG-05 targets "≥ 88/100" (`AK-CORE-BRS.md:82`). No other copy of the weights exists in the repository (`grep -rn "Art direction & originality"`: only `AK-CORE.md:1587`).

**Options.** a. Accessibility 7 → 10 **(recommended**: accessibility is also a blocker class and NFR-10 is release-critical; the other weights stay). b. Spread +3 over Typography & content (9 → 10), Responsive (8 → 9), RTL & localization (5 → 6). c. Keep the weights and state "97 points; pass ≥ 85 of 97".

```diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -1586,3 +1586,3 @@ Automated by Claude Code on the exports:
 - **RTL/LTR:** both directions screenshot; mirrored icons and logical layout verified.
-- **Scorecard (100 points):** Product fit & UX 14 · Art direction & originality 14 · Composition & hierarchy 12 · Typography & content 9 · Color & materials 8 · Component craft 9 · Responsive 8 · RTL & localization 5 · Motion 6 · Accessibility 7 · Performance & stability 5. Pass ≥ 85 per page and zero blockers (any accessibility, functional-flow or mobile-usability blocker fails regardless of score).
+- **Scorecard (100 points):** Product fit & UX 14 · Art direction & originality 14 · Composition & hierarchy 12 · Typography & content 9 · Color & materials 8 · Component craft 9 · Responsive 8 · RTL & localization 5 · Motion 6 · Accessibility 10 · Performance & stability 5. Pass ≥ 85 per page and zero blockers (any accessibility, functional-flow or mobile-usability blocker fails regardless of score).
 
```

## S02 — Reflow at 320 CSS px

**Reason.** `AK-CORE.md:1568` requires "no horizontal scroll at 360px"; WCAG 2.2 success criterion 1.4.10 Reflow uses a width of 320 CSS pixels (<https://www.w3.org/WAI/WCAG22/Understanding/reflow.html>, fetched 2026-12-07, HTTP 200: "a width equivalent to 320 CSS pixels" for vertical scrolling content, Level AA — VERIFIED, `ai/prep/research/source-checks-2026-12-07.md`; the Understanding document is non-normative, the normative criterion is <https://www.w3.org/TR/WCAG22/#reflow>). The 360 px value is the smallest catalog viewport (`AK-CORE.md:1510–1511`), not the accessibility threshold. 14.9 Design QA (`AK-CORE.md:1584`) checks only the catalog viewports.

```diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -1594,5 +1594,5 @@ The guides are regenerated after every AK Default release (14.10) and loaded int
 - **Content:** realistic copy in both languages (no lorem ipsum), real-looking data including edge cases (long names, large numbers, empty lists).
 - **Accessibility:** semantic landmarks, headings order, labels, focus states visible, alt text, `prefers-reduced-motion` respected.
-- **Responsive:** fluid between breakpoints, no horizontal scroll at 360px, touch targets ≥ 44×44 px (APP and mobile web).
+- **Responsive:** fluid between breakpoints, no horizontal scroll at 320 CSS px width (WCAG 2.2 SC 1.4.10 Reflow) or at any catalog viewport, touch targets ≥ 44×44 px (APP and mobile web).
 
 ## 14.8 Production order (stage D5)
@@ -1611,5 +1611,5 @@ Automated by Claude Code on the exports:
 - **Token compliance:** no color/spacing values outside tokens (parse CSS).
 - **Accessibility:** axe-core run per file per state per mode (`light`, `dark`, `hc`, `hc-dark`); zero critical/serious violations.
-- **Responsive:** Playwright screenshots at each viewport, overflow detection, touch target sizes.
+- **Responsive:** Playwright screenshots at each viewport plus a 320 px reflow check, overflow detection, touch target sizes.
 - **RTL/LTR:** both directions screenshot; mirrored icons and logical layout verified.
 - **Scorecard (100 points):** Product fit & UX 14 · Art direction & originality 14 · Composition & hierarchy 12 · Typography & content 9 · Color & materials 8 · Component craft 9 · Responsive 8 · RTL & localization 5 · Motion 6 · Accessibility 10 · Performance & stability 5. Pass ≥ 85 per page and zero blockers (any accessibility, functional-flow or mobile-usability blocker fails regardless of score).
```

## S03 — One page-state vocabulary

**Reason.** Three vocabularies: the preview toolbar (`AK-CORE.md:1564`: `default, loading, empty, error, success, partial, permission-denied, offline`), the export manifest example (`:1471`: `default, loading, error`) and the state matrix (`:1760`, 15.9: `initial, loading, skeleton, success, empty, no-results, error, partial, offline, forbidden, …`), which the PAGE-CATALOG example already uses (`:1628`, "from the state matrix (15.9)"). `default` and `permission-denied` do not exist in 15.9. Fix: 15.9 is the only vocabulary; `default` (populated page) maps to `success`, `permission-denied` to `forbidden`.

**Ordering.** CR-004 (C-02, resolver as the only input) rewrites the `Tokens` line `:1563` and CR-005 (C-03, four modes) rewrites the theme part of the toolbar line `:1564`. This hunk is rebased on their text: it keeps "generated from the resolver (14.4; …)" and "theme (light/dark/hc/hc-dark)" and changes only the state switcher. It never reintroduces `tokens.json` or the three-mode wording. If CR-004 or CR-005 is rejected at CP-2, this hunk is re-issued against the tree at that time.

```diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -1470,3 +1470,3 @@ Forbidden in a single release: renaming or dropping a column still read by runni
   "files": [
-    { "pageId": "WEB-03-01", "path": "03_Catalog/03-01_item-detail.html", "sha256": "<64 hex>", "states": ["default", "loading", "error"] }
+    { "pageId": "WEB-03-01", "path": "03_Catalog/03-01_item-detail.html", "sha256": "<64 hex>", "states": ["success", "loading", "error"] }
   ]
@@ -1563,3 +1563,3 @@ Naming rules:
 - **Tokens:** a single `:root` token block generated from the resolver (14.4; identical in every file); no hard-coded colors outside tokens.
-- **Preview toolbar** (hidden when printing): theme (light/dark/hc/hc-dark), direction (RTL/LTR), locale (ar/en), viewport presets, state switcher (`default, loading, empty, error, success, partial, permission-denied, offline` as applicable).
+- **Preview toolbar** (hidden when printing): theme (light/dark/hc/hc-dark), direction (RTL/LTR), locale (ar/en), viewport presets, state switcher (the page's declared states, using only the state IDs of 15.9, e.g. `success, loading, empty, error, partial, forbidden, offline`).
 - **Component markers:** `data-ak-component="Button" data-ak-variant="primary"` on design-system components to enable automated mapping to code components.
@@ -1759,3 +1759,3 @@ Inventory is not limited to navigation links. Check each family when it applies;
 
-Each page declares the states that apply and records why others do not: `initial`, `loading`, `skeleton`, `success`, `empty`, `no-results`, `error`, `partial`, `offline`, `forbidden`, `unauthenticated`, `disabled`, `submitting`, `success-feedback`, `conflict`, `rate-limited`. States that change a user decision or affect data are never omitted.
+Each page declares the states that apply and records why others do not: `initial`, `loading`, `skeleton`, `success`, `empty`, `no-results`, `error`, `partial`, `offline`, `forbidden`, `unauthenticated`, `disabled`, `submitting`, `success-feedback`, `conflict`, `rate-limited`. States that change a user decision or affect data are never omitted. This list is the only page-state vocabulary: `PAGE-CATALOG.yaml` `states`, export manifests (14.1.1), preview toolbars (14.7) and Design QA use these IDs and no others.
 
```

## S04 — Precedence ambiguities (0.2)

**Reason.** (1) `AK-CORE.md:102` puts "signed client documents" at level 1, above ADRs, while `:104` ranks the Client Proposal last for technical detail (G01 F06). (2) `AK-CORE-CATALOG.md` (owner of registry content, level 3, `:95`) outranks `catalogs/**` (level 4, `:105`), although the CATALOG header says that from AK3 the YAML is the editable source and the Markdown is regenerated from it (`AK-CORE-CATALOG.md:11`) (G01 F07). Fix: level 1 covers contractual commitments only; registry ownership moves from the CATALOG to `catalogs/**` when AK3 passes, as the CATALOG header already states.

```diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -94,3 +94,3 @@ Each kind of information has exactly one owning document. Others reference it by
 | `AK-CORE.md` (this file) | Normative rules: lifecycle, state machine, gates, module/pack contracts, agent and tool governance, schemas, standards that every project inherits |
-| `AK-CORE-CATALOG.md` | Registry content: skill IDs, tools, plugins, MCP servers, agent roles, subagents, host adapters |
+| `AK-CORE-CATALOG.md` | Registry content: skill IDs, tools, plugins, MCP servers, agent roles, subagents, host adapters — until AK3 passes; from then `catalogs/**` owns registry content and this file is regenerated from it (`AK-CORE-CATALOG.md` header) |
 | `AK-Core-Master-Implementation-Plan.md` | Execution sequence, tasks, milestones, progress baseline for building AK-Core |
@@ -101,6 +101,6 @@ Precedence when sources disagree (applies to AK-Core itself and to every project
 
-1. Approved human decisions in `ai/APPROVALS.md` and signed client documents.
+1. Approved human decisions in `ai/APPROVALS.md` and signed client documents (for scope, price, dates and other contractual commitments only; technical detail follows levels 2–3).
 2. Accepted ADRs (`docs/06-architecture/adr/` in projects; `docs/adr/` in the AK-Core repository).
 3. The owning document for the information type (table above). For requirements inside a project: TRD → SRS → PRD → BRS → Client Proposal for *technical detail*; BRS → PRD → SRS → TRD for *business intent* (the more specific document wins on its own subject).
-4. Contracts: `openapi.yaml`, migrations, `PAGE-CATALOG.yaml`, `ak.modules.yaml`, `catalogs/**`.
+4. Contracts: `openapi.yaml`, migrations, `PAGE-CATALOG.yaml`, `ak.modules.yaml`, `catalogs/**` (before AK3 passes; from then `catalogs/**` is the registry owner at level 3, see the table above).
 5. Code and tests.
```

## S05 — `BACKEND-VERIFIED` meanings; `VERIFIED` as a superset

**Reason.** The same token is a module status (`AK-CORE.md:74`, 0.1), a project gate ID (`:123` example, 26.1 `:2571`) and, as `BACKEND_VERIFIED`, a workflow state (`:122`, `:264`) (G01 F08). The `VERIFIED` criteria at `:1110` repeat four backend checks verbatim but drop two (authorization matrix, security review), so `VERIFIED` is not a superset of `BACKEND-VERIFIED` (G01 F09).

**Options.** a. Keep the names, add a disambiguation sentence, and define `VERIFIED` as "all `BACKEND-VERIFIED` checks plus …" **(recommended**: smallest change; the names are used in about 15 places including gates, plan, PRD and `AGENTS.md` rule 3). b. Rename the module status (e.g. `BACKEND-CHECKED`) everywhere (larger diff across six files; changes the status vocabulary).

```diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -73,3 +73,3 @@ Every artifact, script, module, hook, skill, tool or claim carries one status. T
 | `PLANNED` | Specified, not built | None |
-| `BACKEND-VERIFIED` | Kernel modules only, at R1/R2: backend checks of 8.4 passed, frontend/full-gate checks still pending | Evidence of the 8.4 backend checks |
+| `BACKEND-VERIFIED` | Kernel modules only, at R1/R2: backend checks of 8.4 passed, frontend/full-gate checks still pending. Same spelling as the project gate `BACKEND-VERIFIED` (26.1) and close to the workflow state `BACKEND_VERIFIED` (2.2); the subject decides the meaning: a module carries the status, a project passes the gate and is in the state | Evidence of the 8.4 backend checks |
 | `IMPLEMENTED` | Exists in the repository | Path + commit |
@@ -1109,3 +1109,3 @@ Core modules never depend on a gated module. Messages from core modules (OTP, lo
 
-A kernel module is `BACKEND-VERIFIED` (the status used at R1 and R2) when: its tests pass in CI on PostgreSQL and Valkey containers; its migrations apply and roll forward on an empty database and on the sandbox demo dataset; its OpenAPI passes lint; its authorization matrix and enable/disable path are tested (NFR-13); and its security review (where required) has zero blockers. It becomes `VERIFIED` only when: its tests pass in CI on PostgreSQL and Valkey containers; its migrations apply and roll forward on an empty database and on the sandbox demo dataset; its OpenAPI passes lint; its admin pages pass accessibility checks; it passes the full gate set inside the sandbox apps (AK8); and its enable/disable path is tested (NFR-13). Use by the first client project after 1.0 (the golden reference validation) moves it from `VERIFIED` to *field-proven*, recorded in its README.
+A kernel module is `BACKEND-VERIFIED` (the status used at R1 and R2) when: its tests pass in CI on PostgreSQL and Valkey containers; its migrations apply and roll forward on an empty database and on the sandbox demo dataset; its OpenAPI passes lint; its authorization matrix and enable/disable path are tested (NFR-13); and its security review (where required) has zero blockers. It becomes `VERIFIED` only when all `BACKEND-VERIFIED` checks above still pass and, in addition, its admin pages pass accessibility checks and it passes the full gate set inside the sandbox apps (AK8). Use by the first client project after 1.0 (the golden reference validation) moves it from `VERIFIED` to *field-proven*, recorded in its README.
 
```

## S06 — 2.4 phase summary: owner questions and gate/evidence fields

**Reason.** `CLAUDE.md` says phase summaries and questions follow `AK-CORE.md` 2.4 "numbered, multiple choice, recommendation first", but the 2.4 template (`AK-CORE.md:300–309`) has no question section, no gate ID and no evidence record field (GAP-037, G01 F05). The owner's global rule asks for the same format. Fix: add one header line (gate, evidence, reviews), one "Questions" section and one rule sentence after the template.

```diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -301,2 +301,3 @@ Rules:
 # Phase Summary — <STATE> → <NEXT STATE>
+Gate: <GATE-ID> · Evidence records: <paths under ai/evidence/> · Reviews: <review record paths>
 ## Outcome in one paragraph
@@ -307,2 +308,4 @@ Rules:
 ## What the next phase will do and what it needs from you
+## Questions for the owner (only when the answer changes the next action)
+1. <question>? a. <option> **(recommended)** · b. <option> · c. <option>
 ## Decision requested: APPROVE / APPROVE WITH CHANGES / REJECT
@@ -310,2 +313,4 @@ Rules:
 
+Questions are numbered and multiple choice; the recommended option comes first and is marked; each option states its consequence in a few words. A summary without a gate ID and evidence record paths is incomplete.
+
 ---
```

## S07 — K03 (core) must not depend on K26 (gated)

**Reason.** K03 Users & Profiles is core, and its admin user management lists "saved views" (`AK-CORE.md:955`), a K26 Admin Productivity feature (gated; `:927`, `:1071`; FR-078 at `AK-CORE-SRS.md:153`). 8.3.1 states "Core modules never depend on a gated module" (`AK-CORE.md:1106`) (GAP-038, G01 F17).

**Options.** a. Saved views in K03 appear only when K26 is enabled **(recommended**: one line, no scope change). b. Move saved views into the core admin shell (K19 or the shell), making FR-078 partly core (scope change; R1 effort).

```diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -954,3 +954,3 @@ Notation: **E** entities · **API** main endpoints · **A** admin pages · **Ev*
 - Account states: `pending, active, suspended, deleted(pending purge)`.
-- Admin user management with search, filters, saved views, export, suspension with reason.
+- Admin user management with search, filters, export, suspension with reason; saved views appear only when K26 is enabled (core modules never depend on gated ones, 8.3.1).
 - **E** `users, user_profiles, contact_points` · **P** `users.read, users.manage, users.suspend, users.export`.
```

## S08 — Who produces `manifest.json`

**Reason.** 14.1.1 defines `design/claude-design/<Platform>/manifest.json` (`AK-CORE.md:1460–1474`) but no section says who writes it; 15.7 step 2 "compares them with the manifest" (`:1733`) reads as if the manifest came with the export. Claude Design archives can carry their own `manifest.json` (the AK Default export did; GAP-023, excluded from the source of truth by PD-007), so two different files share the name (GAP-039, G02 F-09). Fix: 14.1.1 names the producer (`ak design:ingest`) and declares an archive's own `manifest.json` untrusted vendor data.

**Coordination with CR-012.** CR-012 (export verification) rewrites 15.7 step 2; its first draft said the ingest "compares them with the manifest and the expected file list". With this section applied, the manifest is an output of the ingest, so the comparison must be against the expected list (owner-recorded hashes and `PAGE-CATALOG.yaml`), never against a manifest shipped inside the archive. This CR therefore leaves 15.7 step 2 to CR-012, whose wording was aligned in the fix round (CONFLICT-PREP-022): CR-012 compares only against the owner-recorded file list and `PAGE-CATALOG.yaml`.

````diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -1461,2 +1461,4 @@ Forbidden in a single release: renaming or dropping a column still read by runni
 
+Written by `ak design:ingest` (15.7) from the checksums it computes itself and from `PAGE-CATALOG.yaml`; the owner supplies only `artifactRef`. A `manifest.json` shipped inside a Claude Design archive is vendor data: it is kept as `vendor-manifest.json`, treated as untrusted and never used as a checksum source.
+
 ```json
````

## S09 — Plan §11 implementation truth is stale

**Reason.** `AK-Core-Master-Implementation-Plan.md:452–471` dates the table 3 December 2026 and says the specification is "not yet committed; committed at T0.4" (`:456`). Facts on 7 December 2026: the nine documents are committed in `7dfe25a` (4 December 2026, `git log -1 7dfe25a`); `main` is protected (`ai/prep/evidence/branch-protection.txt`, 2026-12-07T01:19Z); bootstrap hooks exist and 186 hook tests passed (`ai/prep/evidence/prep-01/hook-tests.txt`, 2026-12-07T00:45Z); `.mcp.json` pins Playwright MCP 0.0.86; bootstrap validators exist in `tooling/validators/`. Statuses below are `IMPLEMENTED` (path + commit), not `VERIFIED`, because 0.1 requires evidence under `ai/evidence/`, which AK-PREP evidence is not yet imported into (GAP-016).

**Ordering and deferrals.** CR-001 adds a sentence above this table ("PREP-10 re-baselines the table below with evidence") and rewrites AK0/Day 0 items. T0.4 ("Initialize git, commit the nine files on `main`…", `:128`), D0.5 (`:100`) and D0.7 (`:102`) no longer match the repository but are **deferred to CR-001**, which owns the AK-PREP/AK0 hand-over and the MP-ORCH resume branch (GAP-010); editing them here would produce competing diffs. D0.2 says "GitHub private repository" (`:96`), while the repository is public (PD-011) — deferred to CR-001 as well and listed as a new conflict in the summary. If CR-001 is approved first, apply this section after it (context lines differ, content does not).

```diff
diff --git a/AK-Core-Master-Implementation-Plan.md b/AK-Core-Master-Implementation-Plan.md
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -451,3 +451,3 @@ The 24-week target is aggressive: the upper effort ranges (≈ 133 working days)
 
-Implementation truth on 3 December 2026 (allowed values: `PLANNED | IMPLEMENTED | BACKEND-VERIFIED` (kernel modules only) `| VERIFIED | APPROVED | BLOCKED | NOT RUN`):
+Implementation truth on 7 December 2026 (allowed values: `PLANNED | IMPLEMENTED | BACKEND-VERIFIED` (kernel modules only) `| VERIFIED | APPROVED | BLOCKED | NOT RUN`):
 
@@ -455,4 +455,4 @@ Implementation truth on 3 December 2026 (allowed values: `PLANNED | IMPLEMENTED
 |---|---|
-| Specification (nine documents) | PLANNED (drafts written, not yet committed; committed at T0.4; APPROVED at `AK-SPEC`) |
-| Repository | PLANNED |
+| Specification (nine documents) | IMPLEMENTED (committed in `7dfe25a`, 4 December 2026; APPROVED at `AK-SPEC`) |
+| Repository | IMPLEMENTED (git with remote; `main` protected on 7 December 2026, evidence `ai/prep/evidence/branch-protection.txt`) |
 | CLI | PLANNED |
@@ -461,7 +461,7 @@ Implementation truth on 3 December 2026 (allowed values: `PLANNED | IMPLEMENTED
 | Agents / subagents | PLANNED |
-| Hooks | PLANNED |
-| MCP configuration | PLANNED |
+| Hooks | IMPLEMENTED (bootstrap guardrails in `.claude/hooks/`; hook tests 186 passed on 7 December 2026, evidence `ai/prep/evidence/prep-01/hook-tests.txt`) |
+| MCP configuration | IMPLEMENTED (`.mcp.json`: Playwright MCP pinned at 0.0.86) |
 | Plugins | PLANNED |
 | Generators | PLANNED |
-| Validators | PLANNED |
+| Validators | IMPLEMENTED (bootstrap only: `tooling/validators/check-references.mjs`, `tooling/validators/inventory.mjs`) |
 | CI/CD | PLANNED |
```

## S10 — GAP-040 items with a clear fix

### S10a — Part 1.1 "Where it lives" uses paths that 3.1 does not have

**Reason.** `AK-CORE.md:144–146` place assets at `ak-core/governance`, `ak-core/prompts`, `ak-core/kernel`, `ak-core/agents`, `ak-core/tooling`; the normative tree in 3.1 (`:319–358`, confirmed by the owner at CP-1, PD-007) has `governance/`, `prompts/`, `libs/kernel/`, `tooling/agents/` and no `kernel/` or `agents/` at the top (G01 F02). **Ordering:** CR-014 (Grok Build rename) changes "Cursor" to "Grok Build" on line `:146`. This hunk is rebased on CR-014's text ("adapters for Codex and Grok Build") and changes only the "Where it lives" cells; it never reintroduces "Cursor". If CR-014 is rejected at CP-2, this hunk is re-issued against the tree at that time.

```diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -143,5 +143,5 @@ AK-Core is a **governed engineering and creative operating system** that turns a
 |---|---|---|
-| **Method** | Lifecycle, gates, document standards, prompts, review rules | This file + `ak-core/governance`, `ak-core/prompts` |
-| **Platform Kernel** | Reusable backend, frontend and infrastructure modules every project starts with (auth, roles, settings, flags, notifications, payments, CMS, AI gateway…) | `ak-core/kernel` → copied/generated into each project as Nx libraries |
-| **AI Control Plane** | Claude Code configuration, skills, subagents, hooks, MCP servers, adapters for Codex and Grok Build | `ak-core/.claude`, `ak-core/agents`, `ak-core/tooling` |
+| **Method** | Lifecycle, gates, document standards, prompts, review rules | This file + `governance/`, `prompts/` (3.1) |
+| **Platform Kernel** | Reusable backend, frontend and infrastructure modules every project starts with (auth, roles, settings, flags, notifications, payments, CMS, AI gateway…) | `libs/kernel/`, `libs/contracts/` (3.1) → copied/generated into each project as Nx libraries |
+| **AI Control Plane** | Claude Code configuration, skills, subagents, hooks, MCP servers, adapters for Codex and Grok Build | `.claude/`, `skills/`, `catalogs/`, `tooling/agents/`, `.mcp.json` (3.1) |
 
```

### S10b — Desktop is not pre-built in 1.0

**Reason.** 1.1.1 lists the Electron pack under "Golden Path (supported in 1.0)" (`AK-CORE.md:160`), but 3.1 says capability packs are not pre-built in 1.0 (`:361`) (G01 F11).

```diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -159,3 +159,3 @@ AK-Core is a **hybrid**: its governance, lifecycle, document standards, security
 | Mobile | Rules neutral | Expo SDK 58 / React Native 0.88 | — |
-| Desktop | Rules neutral | Electron pack (Part 10) | — |
+| Desktop | Rules neutral | Electron pack (Part 10) — `PLANNED`: packs are not pre-built in 1.0 (3.1); supported once built in a project and harvested | — |
 | Workspace | — | Nx 23.2+ + pnpm | — |
```

### S10c — Version lines in 1.1.1 carry no verification label

**Reason.** `AK-CORE.md:157–162` state versions (NestJS 12, TypeORM 1.x, Expo SDK 58 / RN 0.88, Nx 23.2+) without the 0.1 verification label (G01 F12). Versions are owned by the TRD (0.2); instead of labelling them here, the table points to the canonical matrix. Depends on CR-017 (TRD §20 becomes the canonical matrix); the sentence is correct even without it, because 0.2 already assigns versions to the TRD.

```diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -163,2 +163,4 @@ AK-Core is a **hybrid**: its governance, lifecycle, document standards, security
 
+Versions in this table are version lines, not pins; their verification status and sources are owned by `AK-CORE-TRD.md` §20, exact pins by `docs/COMPATIBILITY.md`.
+
 An adapter becomes supported only when it has: a module-contract implementation, a sandbox app passing the same gates as the Golden Path, skills in `AK-CORE-CATALOG.md`, and an ADR.
```

### S10d — Archetype pack names do not match Part 10

**Reason.** 4.4 (`AK-CORE.md:474–476`) and 10.x (`:1234`) use short pack names that do not exist in the Part 10 pack table: "Subscriptions" (table: "Subscriptions & Billing", `:1192`), "API Keys & Webhooks" ("API Keys & Outgoing Webhooks", `:1185`), "Reviews" ("Reviews & Ratings", `:1198`), "Messaging" (ambiguous between "Messaging & Chat", `:1194`, and "Messaging & Event Streaming", `:1202`) (G01 F13). For the marketplace archetype the drafter chose "Messaging & Chat" (buyer–seller conversations); ASSUMPTION — owner to confirm.

```diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -473,5 +473,5 @@ Each archetype pre-selects gated modules and packs, the documents to stress and
 |---|---|---|---|---|
-| SaaS / ERP / CRM | K08–K12, K16, K17, K21–K24, K26, K30; packs Multi-Tenancy, Subscriptions, Maker-Checker, API Keys & Webhooks | Bounded contexts, tenant-aware repositories, entitlements | RLS, audit, quotas, export/deletion, tenant isolation tests | Dense admin, saved views, bulk actions |
-| Two-sided / intermediary marketplace | K10, K11, K16, K22, K27; packs Marketplace & Payouts, Reviews, Messaging, Booking & Inventory | Supply/demand/matching/settlement/commission/dispute domains | KYC/KYB per market, trust & safety, ledger and reconciliation, eligible payment provider + fallback | Price transparency, trust signals |
-| E-commerce | K10, K11, K16, K27, K28, K30; packs Commerce, Reviews | Catalog/variants/cart/checkout/orders/inventory/returns | Stock reservation atomicity, payment idempotency, webhook verification, refunds | Discovery, clear variants, frictionless checkout |
+| SaaS / ERP / CRM | K08–K12, K16, K17, K21–K24, K26, K30; packs Multi-Tenancy, Subscriptions & Billing, Maker-Checker, API Keys & Outgoing Webhooks | Bounded contexts, tenant-aware repositories, entitlements | RLS, audit, quotas, export/deletion, tenant isolation tests | Dense admin, saved views, bulk actions |
+| Two-sided / intermediary marketplace | K10, K11, K16, K22, K27; packs Marketplace & Payouts, Reviews & Ratings, Messaging & Chat, Booking & Inventory | Supply/demand/matching/settlement/commission/dispute domains | KYC/KYB per market, trust & safety, ledger and reconciliation, eligible payment provider + fallback | Price transparency, trust signals |
+| E-commerce | K10, K11, K16, K27, K28, K30; packs Commerce, Reviews & Ratings | Catalog/variants/cart/checkout/orders/inventory/returns | Stock reservation atomicity, payment idempotency, webhook verification, refunds | Discovery, clear variants, frictionless checkout |
 | Content / aggregation / media | K10, K16, K28, K30; pack Advanced Search | Ingestion, metadata normalization, provenance, dedup, cache | Copyright/licensing, takedown, safe fetching, moderation | Search, attribution, freshness |
@@ -1233,3 +1233,3 @@ Lifecycle: `PROPOSED → BUILT_IN_PROJECT → HARVEST_CANDIDATE → GENERALIZED
 | Mobile / Desktop packs | Expo kernel (APP) + Desktop pack + Offline-First Mobile pack |
-| Integrations (credential lifecycle) | API Keys & Webhooks pack + K06 encrypted settings |
+| Integrations (credential lifecycle) | API Keys & Outgoing Webhooks pack + K06 encrypted settings |
 
```

### S10e — TRD cites a review "R-04" that does not exist

**Reason.** `AK-CORE-TRD.md:216` says "independent review R-04"; no such record exists in the repository (the only `R-04` IDs are AK-PREP hook-review findings in `ai/prep/reviews/`, unrelated) (G06 F3). The build order itself is already sourced to plan §6 on the same line.

```diff
diff --git a/AK-CORE-TRD.md b/AK-CORE-TRD.md
--- a/AK-CORE-TRD.md
+++ b/AK-CORE-TRD.md
@@ -215,3 +215,3 @@ Kernel data model conventions follow `AK-CORE.md` Part 12; each module's ERD liv
 - Enable/disable implementation: `nx-ak:module` generator owns all module wiring through generated registry files (`apps/*/src/generated/modules.ts`, admin nav, permission catalog); hand-written wiring is forbidden so disable is mechanical (NFR-13).
-- Build order inside AK4/AK5 (dependency order; independent review R-04): platform base + notification port → K13, K14, K07, K18 → K01–K03 → K04–K06 → K19, K20, K25 → K08–K12, K15 → K16, K17, K21–K24, K26 → K27–K30 (plan §6, AK4/AK5).
+- Build order inside AK4/AK5 (dependency order): platform base + notification port → K13, K14, K07, K18 → K01–K03 → K04–K06 → K19, K20, K25 → K08–K12, K15 → K16, K17, K21–K24, K26 → K27–K30 (plan §6, AK4/AK5).
 
```

### S10f — TRD performance fitness function drops the write target

**Reason.** TRD quality goal 6 (`AK-CORE-TRD.md:54`) measures reads only; NFR-03 (`AK-CORE-SRS.md:281`) also requires writes ≤ 400 ms (G06 F4).

```diff
diff --git a/AK-CORE-TRD.md b/AK-CORE-TRD.md
--- a/AK-CORE-TRD.md
+++ b/AK-CORE-TRD.md
@@ -53,3 +53,3 @@ AK-Core is an Nx + pnpm monorepo **template** containing: sandbox applications t
 | 5 | Governed tooling | An unpinned or unregistered tool appears → CI fails | Catalog + registry checks (FR-170/171) |
-| 6 | Performance | Sandbox API baseline p95 reads ≤ 200 ms at 200 RPS on 4 vCPU/8 GB | k6 `kernel-baseline` |
+| 6 | Performance | Sandbox API baseline p95 ≤ 200 ms reads and ≤ 400 ms writes at 200 RPS on 4 vCPU/8 GB (NFR-03) | k6 `kernel-baseline` |
 
```

### S10g — CATALOG example chain uses tool IDs that do not exist

**Reason.** The example at `AK-CORE-CATALOG.md:665` lists `tool-playwright-mcp`, `tool-axe-core`, `tool-storybook`; the registry IDs are `mcp-playwright` (`:746`), `axe-core` (`:796`) and `storybook` (`:787`), and the catalog validator would fail its own example (`:973`) (G07 F-03). Note: `AK-CORE.md` 0.4 (`:130`) requires tool registry IDs to start with `tool-`, `mcp-`, `plg-` or `ext-`, which the CLI rows of CATALOG Part 9 (`axe-core`, `storybook`, `git`, `gh`, …) do not follow; that is a separate conflict (deferred, D4).

```diff
diff --git a/AK-CORE-CATALOG.md b/AK-CORE-CATALOG.md
--- a/AK-CORE-CATALOG.md
+++ b/AK-CORE-CATALOG.md
@@ -664,3 +664,3 @@ specialist_skills: [design-critique, accessibility-testing, visual-regression-tr
 subagents: [design-intake]
-tools: [tool-playwright-mcp, tool-axe-core, tool-storybook]
+tools: [mcp-playwright, axe-core, storybook]
 outputs: [design-qa-report, visual-regression-evidence, accessibility-report]
```

## Deferred items (no diff in this CR)

| ID | Item | Reason for deferral | Proposed path |
|---|---|---|---|
| D1 | Pack IDs (`pack-<slug>`) for Part 10 and module slugs (`K<NN>-<slug>`) as a column of 8.2 (G01 F13–F14) | Naming decision for about 55 rows; 0.4 mandates the formats but no slugs exist yet; CR-024 needs the module slug convention and uses "slug without `K<NN>-`" as folder name | Separate CR at AK2 (with ADR-0021 / CR-024), owner confirms slugs |
| D2 | Version labels on 1.1.1 rows (G01 F12) | Covered by S10c pointer plus CR-017 (TRD §20 is the canonical labelled matrix); re-verification is task T1.3 | CR-017 |
| D3 | ADR fitness functions per ADR and a measurable replacement for "resume without re-reading the repo" (`AK-CORE-TRD.md:52`, `:82–101`; G06 F5) | Needs per-ADR acceptance criteria; ADRs are written at AK2 (T2.1); inventing thresholds now would be unfounded | Add a "Fitness function" column when ADR-0001…0021 are written (T2.1) |
| D4 | `PROPOSED` used as an implementation status for 4 workflow skills and 2 subagents (`AK-CORE-CATALOG.md:213–216`, `:904–905`; G07 F-06) and tool-ID prefix rule vs CATALOG Part 9 IDs | Two valid fixes with different costs: (a) set `PLANNED` and keep `PROPOSED` in the `lifecycle` field (loses the visible "proposed after AK-SPEC" mark in the tables), (b) add `PROPOSED` to the implementation vocabulary (changes Part 0.1 semantics). Prefix rule: rename CLI IDs to `tool-*` or relax 0.4. Owner choice | Owner decision at CP-2, then a CR at AK3 when `catalogs/**` is seeded (T4.4) |
| D5 | Plan T0.4, D0.2 ("private repository"), D0.5, D0.7 | Owned by CR-001 (AK-PREP stage, AK0 hand-over) | CR-001 |

## Impact

- Requirements: no FR/NFR text changes; S07 narrows K03's admin scope (saved views move fully to K26, which already owns them in FR-078); S01 changes one scorecard weight (BG-05 target unchanged).
- Plan: S09 only (§11 table). Prompts: none quote the changed lines (checked: `grep -n "360px\|Scorecard (100\|permission-denied" AK-Core-Master-Prompt.md` returns nothing).
- Design system: `design/ak-default/README.md:15` lists states including `default` and `permission-denied` mixed with component states (hover, focus-visible, …). After S03 the page-state IDs differ from that list; the DS fix belongs to PREP-07 (DS source), not this CR.
- Files: `AK-CORE.md`, `AK-CORE-TRD.md`, `AK-CORE-CATALOG.md`, `AK-Core-Master-Implementation-Plan.md`.
- Effort: about 1 h to apply and verify all sections; owner review about 30 min.

## Risk and rollback

- Risk: low; each section is a local text change. S03 renames two state IDs that no code uses yet (all PLANNED). S08 makes `ak design:ingest` responsible for one more output (already in its scope, FR-123).
- Ordering risks: S03 with CR-005, S08 with CR-012, S09 with CR-001, S10a with CR-014 (same or neighbouring lines; see each section). CR-023 (format-only) is applied after this CR.
- Rollback: each section is a separate hunk set; `git revert` of the applying commit, or reverse-apply one section (`git apply -R`).

## Verification (after applying)

```sh
tooling/validators/apply-crs.sh   # all CRs in canonical order, plain git apply, temp copy (before applying)
grep -c 'permission-denied\|"default"' AK-CORE.md               # expect 2 (prose "permission-denied page" in 16.x and Appendix; no state-ID use)
grep -n 'no horizontal scroll at 360px\|independent review R-04\|tool-playwright-mcp\|ak-core/kernel' AK-CORE*.md   # expect no output
python3 -c "print(14+14+12+9+8+9+8+5+6+10+5)"                   # 100 (S01 option a)
node tooling/validators/check-references.mjs                   # expect "brokenLinks":0
npx --yes markdownlint-cli2@0.24.2 "**/*.md"                    # expect no new issues vs. before
```

Pre-check run on 2026-12-07 in a scratch copy of `HEAD`: every section applied alone and all sections applied together (also combined with CR-017, CR-018, CR-019 and CR-024); `check-references.mjs` reported `"brokenLinks":0`; markdownlint reported no new issue.
