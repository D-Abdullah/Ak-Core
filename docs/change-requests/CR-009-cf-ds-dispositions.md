# CR-009 — Dispositions for CF-DS-01…06 (Cowork path analysis), updated for D-01…D-13 and PD-007…PD-011

| Field | Value |
|---|---|
| ID | CR-009 |
| Title | Close the design-system conflicts CF-DS-01…06 with current decisions |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (CR-drafting subagent, AK-PREP PREP-05) |
| Status | IMPLEMENTED (owner decision CP-2, 2026-12-08: approved with recommended options; applied by `tooling/validators/apply-crs.sh --in-place`) |
| Class | process (+ spec-text for CF-DS-01) |
| Sources | `docs/handoffs/2026-12-05-cowork/AK-CORE-PATH-ANALYSIS.md` §4–§6; D-01, D-02, D-07, D-08, D-09, D-10, D-11; PD-007, PD-008, PD-009; GAP-013, GAP-014, GAP-022, GAP-023, GAP-031; CONFLICT-PREP-001, -005, -009 |
| Impacted IDs | AGENTS.md rule 1; AK-CORE 14.x, 16.3, 19.2, 29.1; P31; plan AK6 (T15.1–T17.2) |

## 1. Reason

The Cowork path analysis (2026-12-05, status PROPOSED, author not an independent reviewer of its own work) recorded six conflicts CF-DS-01…06 and proposed an ADR (ADR-DS-0001, "vendor AK Default 1.4.0 as a pinned input under `design/ak-default/1.4.0/`"). Several of its assumptions were superseded by owner decisions made afterwards:

- D-02: AK Default lives inside AK-Core as the single source of truth (not a vendored copy); the claude.ai artifact is a downstream copy.
- D-08: first stable public version is 1.0.0; former 1.0.0…1.4.0 become 0.x. The "1.4.0" folder and `CURRENT` file proposed in path analysis §5 no longer fit; GAP-022 chose `design/ak-default/` without a version folder (versions are tags, D-07).
- D-09/D-10: findings are fixed in the DS source inside 1.0.0 with a zero-open-findings release bar.
- PD-007: CP-1 approved; `api/` and `manifest.json` excluded from the source of truth (path analysis F-02 proposed keeping them).
- PD-008/PD-009: hybrid design workflow; AK Default already moved to Claude by the owner; no other standalone projects need export.

Each disposition below points to the CR that carries the diff; this CR adds a diff only for CF-DS-01.

## 2. Dispositions

| ID | Conflict (path analysis §4) | Original proposal | Disposition now | Carried by |
|---|---|---|---|---|
| CF-DS-01 | AGENTS.md rule 1 / MP-ORCH / plan AK6: "design track starts only after `DATA_FROZEN`" vs a design system that exists at AK0 | Rule governs product design; vendor AK Default as a kernel asset; ADR-DS-0001 option A | **Accept, re-worded for D-02.** AK Default is not vendored but owned in `design/ak-default/` (no version folder; releases are signed tags `ak-default-vX.Y.Z`). Maintaining it is kernel work, not design-track work; product design still waits for `DATA_FROZEN`. ADR-DS-0001 is not needed as a vendoring ADR; the location and release rules are spec text (CR-002, CR-011). Clarify AGENTS.md rule 1 (diff below). MP-ORCH and plan AK6 wording: no change needed (AK6 consumes AK Default at T15.1) | this CR (§3), CR-002, CR-011 |
| CF-DS-02 | 14.4 `button.primary.bg.hover` vs `bg-hover` (C-01) | CR | **Accept** | CR-003 |
| CF-DS-03 | 14.4 and P31: three modes vs four incl. `hc-dark` (C-03) | Update 14.4 and P31 | **Accept**, extended to K08, 14.7, 14.9, 15.4, 15.5, P11, FR-140 (FR-120 in CR-004) | CR-005 (+ CR-004 for FR-120) |
| CF-DS-04 | 14.6 `00_Guide` names vs C-06 names (owner decision 2026-12-04) | Update 14.6 | **Accept, extended by D-11(d) and CONFLICT-PREP-009:** guides are generated into `design/ak-default/guides/<Web\|APP\|Admin>/00_Guide/`, not exported into `design/claude-design/` | CR-007 (+ CR-002 tree line) |
| CF-DS-05 | 14.x / 29.1 / 16.3 / 19.2: C-02 resolver only input; C-04 resolver version `2025.10`; C-07 self-hosted WOFF2 | One CR | **Accept, split** into one CR per rule so the owner can decide each; C-02 also resolves CONFLICT-PREP-005 together with CR-022 | CR-004, CR-006, CR-008, CR-022 |
| CF-DS-06 | AK-Core Node 24 LTS vs DS build/QA verified on Node 22.23.x (engines ≥ 22.18) | Re-run DS evidence on Node 24 at AK3 | **Accept, moved earlier:** the 1.0.0 release evidence (D-09/D-10, PREP-07) is produced on the repository's pinned Node (`.nvmrc` 24.23.0, PD-007/GAP-013), so the release is verified on the baseline; the DS `engines` floor stays as declared unless a Node 24 check fails. A Node 26 evaluation follows the CR on the baseline (CR-017). C-05 (generator is TypeScript, Node 22, no dependencies; "Closed") needs no AK-CORE change | PREP-07 task; CR-017 |

Other path-analysis items, for completeness:

| Item | Disposition | Carried by |
|---|---|---|
| F-01 export dropped 11 files | Rule: every export is hash-verified against a file list; incomplete exports rejected. Current ZIP is a re-zip (GAP-031, CONFLICT-PREP-001) | CR-012 |
| F-02 `api/`, `manifest.json`, `archived/` | `api/` + `manifest.json` excluded from the source of truth, kept in backup (PD-007); `archived/` not migrated | done in PREP-04 (`e231a25`) |
| F-03 Node patch in `foundations/08-locale.md` | Accepted as known rebuild difference; evidence comparison excludes that line | PREP-07 evidence |
| F-04 ZIP not committed | Done (`.gitignore` `*.zip`; ZIP kept in backup only) | PREP-04 |
| §6 ADR-DS-0001 | Superseded by D-02 (no vendoring) | this CR |
| §7 step 1 Codex audit of 1.4.0 | Replaced by the 1.0.0 review loop (D-09, D-10) | PREP-07 |
| §7 step 2 export all Claude Design projects | Resolved for this owner (PD-009); the rule stays | CR-012 |

## 3. Changes

Each hunk is a unified diff (2 lines of context), rebased in the CP-2 fix round onto the tree after all earlier CRs in the canonical order (`INDEX.md`); it applies with plain `git apply` through `tooling/validators/apply-crs.sh` (no `--unidiff-zero`). Line numbers in the prose refer to base `c5b76a4`.

### `AGENTS.md:31` (rule 1)

Current text (exact): `1. **Backend and data first.** The design track starts only after \`DATA_FROZEN\`. \`FRONTEND_PLAN\` needs \`BACKEND_REVIEWED\` and \`DESIGN_APPROVED\`.`

````diff
diff --git a/AGENTS.md b/AGENTS.md
--- a/AGENTS.md
+++ b/AGENTS.md
@@ -30,5 +30,5 @@ Precedence: `AK-CORE.md` Part 0.2. If two sources conflict, or a source conflict
 
 ## Non-negotiable rules
-1. **Backend and data first.** The design track starts only after `DATA_FROZEN`. `FRONTEND_PLAN` needs `BACKEND_REVIEWED` and `DESIGN_APPROVED`.
+1. **Backend and data first.** The design track starts only after `DATA_FROZEN`. `FRONTEND_PLAN` needs `BACKEND_REVIEWED` and `DESIGN_APPROVED`. This governs product design work; maintaining the AK Default design system (`design/ak-default/`, a kernel asset) is not design-track work.
 2. **Writer ≠ reviewer.** Every significant change gets an independent review before merge.
 3. **Evidence or it didn't happen.** Status labels follow `AK-CORE.md` Part 0: `PLANNED` → `IMPLEMENTED` → `BACKEND-VERIFIED` (modules at R1/R2) → `VERIFIED` → `APPROVED`. Never mark unbuilt work as done.
````

## 4. Impact

- `AGENTS.md` is the bootstrap edition (replaced at T3.2); the governed version must keep the clarification. `AGENTS.md` is a guardrail file (PD-003): apply after owner approval, before self-protection activates.
- Records: when approved, the path-analysis conflicts are closed in `ai/prep/CONFLICTS.md` (or `ai/conflicts/`, CONFLICT-PREP-007) with a pointer to this CR.
- Effort: 10 minutes.

## 5. Risk and rollback

- Risk: low. Without the clarification an agent could read rule 1 as forbidding DS maintenance before `DATA_FROZEN` and stall PREP-07.
- Rollback: reverse the diff; dispositions are records only.

## 6. Options

| Option | Consequence |
|---|---|
| **A. Dispositions as above, rule-1 clarification (this CR) — recommended** | Path-analysis conflicts closed with current decisions; no vendoring ADR |
| B. Keep ADR-DS-0001 (vendor `design/ak-default/1.4.0/`) | Contradicts D-02, D-08 and GAP-022; two copies of the system |
| C. No clarification of rule 1 | Ambiguity remains for every agent reading AGENTS.md |

## 7. Verification

```bash
tooling/validators/apply-crs.sh   # all CRs in canonical order, plain git apply, temp copy (before applying)
grep -n 'not design-track work' AGENTS.md         # after
for cr in 002 003 004 005 006 007 008 011 012 022; do ls docs/change-requests/CR-$cr-*.md; done   # referenced CRs exist
```
