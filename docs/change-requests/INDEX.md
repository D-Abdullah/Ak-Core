# Change request index (CP-2)

Status of every CR of the CP-2 set (CR-001 to CR-027): `IMPLEMENTED` — the owner approved all 27 with the recommended options at CP-2 (2026-12-08); `APPROVED` is set by the owner only. This index was written in the CP-2 fix round on 2026-12-07,
against base `c5b76a4` on branch `agent/claude/ak-prep`.

Recommendation key: **APPROVE** — one fix, no choice needed. **OWNER-CHOICE** — the CR asks for a choice; the recommended
option is named. **DEFER** — not ready for a decision now.

## 1. Change requests

| CR | Title | Class | Sources | Impacted docs | Recommendation |
|---|---|---|---|---|---|
| [CR-001](CR-001-ak-prep-stage.md) | Pre-stage AK-PREP before AK0 (no week shift) | process (+ schema A.1) | D-01; GAP-004, GAP-009, GAP-010, GAP-034 | Plan, `AK-CORE.md`, Master Prompt, `AGENTS.md`, `readme.md` | APPROVE (option A; field name `akBuild`) |
| [CR-002](CR-002-ak-default-location.md) | AK Default lives in `design/ak-default/`; Claude artifact is a synced copy | spec-text (+ process) | D-02, D-07, D-11; PD-007…PD-009; GAP-022; CONFLICT-PREP-005 | `AK-CORE.md`, `AGENTS.md`, `readme.md` | APPROVE |
| [CR-003](CR-003-c01-bg-hover-naming.md) | C-01: `bg-hover` naming | spec-text (design) | C-01; CF-DS-02; GAP-014 | `AK-CORE.md` | APPROVE |
| [CR-004](CR-004-c02-resolver-only-input.md) | C-02: the resolver is the only token input | spec-text (design) | C-02; CF-DS-05; GAP-014; CONFLICT-PREP-005 | `AK-CORE.md`, `AK-CORE-SRS.md` | APPROVE |
| [CR-005](CR-005-c03-four-modes-hc-dark.md) | C-03: four modes (light/dark/hc/hc-dark) | spec-text (design) | C-03; CF-DS-03; GAP-014 | `AK-CORE.md`, `AK-CORE-SRS.md`, Master Prompt | APPROVE |
| [CR-006](CR-006-c04-resolver-version.md) | C-04: resolver `version` is `"2025.10"` (row carried by CR-017) | spec-text | C-04; CF-DS-05; GAP-014, GAP-020 | none directly (row in `AK-CORE-TRD.md` §20 via CR-017) | APPROVE (no diff of its own) |
| [CR-007](CR-007-c06-00guide-names.md) | C-06: generated `00_Guide` file names | spec-text (design) + process | C-06; CF-DS-04 | `AK-CORE.md`, Plan | APPROVE |
| [CR-008](CR-008-c07-self-hosted-woff2.md) | C-07: self-hosted WOFF2 fonts | spec-text (design + security) | C-07; CF-DS-05; GAP-014; CONFLICT-PREP-010 | `AK-CORE.md` | APPROVE |
| [CR-009](CR-009-cf-ds-dispositions.md) | Dispositions of the path-analysis conflicts CF-DS-01…06 | process (+ spec-text) | Path analysis §4–§6; D-01…D-11; PD-007…PD-009 | `AGENTS.md` | APPROVE (option A) |
| [CR-010](CR-010-codex-adapters-no-mcp.md) | Codex through `tooling/agents/` adapters only; no Codex MCP server | spec-text (+ process, infra) | D-05; PD-004…PD-006; GAP-007, GAP-011, GAP-035, GAP-036; CONFLICT-PREP-003, -006 | `AK-CORE.md`, CATALOG, SRS, Plan, Master Prompt, `AGENTS.md` | APPROVE (option A; model sub-option 1) |
| [CR-011](CR-011-ds-release-artifact-sync.md) | AK Default release and Claude artifact sync (14.10) | process + spec-text | D-02, D-06, D-07, D-09…D-11, D-13; PD-008…PD-011; GAP-027; CONFLICT-PREP-013 | `AK-CORE.md` | APPROVE (option A; proof on the GitHub Release) |
| [CR-012](CR-012-export-verification.md) | Export verification against an independent file list | spec-text + process | GAP-001, GAP-031, GAP-033, GAP-039; CONFLICT-PREP-001, -011, -022; PD-009 | `AK-CORE.md`, SRS, Plan (D0.6) | APPROVE (option A) |
| [CR-013](CR-013-permission-baseline.md) | Permission baseline that matches real paths | spec-text (+ infra) | PD-002, PD-003; GAP-008; CONFLICT-PREP-002 | `AK-CORE.md` | APPROVE (option A) |
| [CR-014](CR-014-grok-build-rename.md) | Cursor → Grok Build (CLI `grok`); D-citation rule | spec-text | D-12; GAP-006 | `AK-CORE.md`, BRS, SRS, TRD, CATALOG, `readme.md` | APPROVE (option A; rename PARTIALLY_VERIFIED, date and CLI ASSUMPTION) |
| [CR-015](CR-015-findings-schema.md) | One findings schema in `schemas/` with `confidence` | schema | GAP-012; CONFLICT-PREP-016 | `AK-CORE.md`, Master Prompt, TRD | APPROVE (option A; location `schemas/`) |
| [CR-016](CR-016-gates-state-locations.md) | Gates per transition; state and conflict locations | process (+ spec-text) | GAP-015, GAP-016; CONFLICT-PREP-007 | `AK-CORE.md`, CATALOG, Plan, Master Prompt | APPROVE (option A; conflicts sub-choice 1) |
| [CR-017](CR-017-version-matrix.md) | One version matrix (TRD §20), one pin registry, Node line | spec-text (+ infra for option b) | GAP-013, GAP-020; CONFLICT-PREP-021; PD-007; T1; ADR-0003 | TRD, `AK-CORE.md`, CATALOG, SRS, PRD (option b adds BRS, Plan, `readme.md`, `.nvmrc`) | OWNER-CHOICE: Node line **a** (keep Node 24, pin 24.23.0, Node 26 CI job) |
| [CR-018](CR-018-traceability-undefined-ids.md) | Traceability: `example` fences, NFR trace, BR trace | spec-text (+ checker) | GAP-017, GAP-030 | `AK-CORE.md`, SRS, PRD, Plan, `tooling/validators/` (checker + test) | APPROVE (option a) |
| [CR-019](CR-019-fr181-signing-split.md) | Split FR-181: sign at R1, verify at 1.0 (FR-185) | scope + spec-text | GAP-018 | SRS, Plan | APPROVE (option a) |
| [CR-020](CR-020-p18-approval.md) | P18 never carries an approval | process (+ spec-text) | GAP-019; `AGENTS.md` rule 4 | Master Prompt, `AK-CORE.md` | APPROVE (option A) |
| [CR-021](CR-021-tooling-layout.md) | 3.1 tree includes the AK-PREP tooling | spec-text (layout) | CONFLICT-PREP-008; PD-007 | `AK-CORE.md`, Plan, `readme.md` | APPROVE (option A) |
| [CR-022](CR-022-token-source-of-truth.md) | Token source of truth: `design/ak-default/`, generated `libs/shared/design-tokens` | spec-text (architecture) | CONFLICT-PREP-005; D-02; C-02 | `AK-CORE.md`, TRD, Plan | APPROVE (option A); its P31 follow-up is deferred (section 5) |
| [CR-023](CR-023-markdown-format-only.md) | Markdown format-only fixes | spec-text (format only) | `ai/prep/evidence/prep04-markdownlint.txt` | `AK-CORE.md`, CATALOG, TRD, SRS, `AGENTS.md`, Master Prompt | APPROVE (option a; applied last, then `--fix`) |
| [CR-024](CR-024-kernel-layout-adr.md) | Kernel library layout (ADR-0021, proposed) | spec-text + ADR | GAP-003 | `AK-CORE.md`, TRD, Plan, `readme.md` | OWNER-CHOICE: **A** platform-first |
| [CR-025](CR-025-spec-consistency-batch.md) | Specification consistency batch S01–S10g | spec-text (S06, S07 process/scope) | GAP-028…GAP-030, GAP-037…GAP-040; CONFLICT-PREP-018, -022 | `AK-CORE.md`, TRD, CATALOG, Plan | OWNER-CHOICE per section: S01 **a**, S05 **a**, S07 **a**; all other sections APPROVE |
| [CR-026](CR-026-plan-sequencing.md) | Plan sequencing: T2.4 via adapters, T3.7 Grok Build ADR, Serena timing | process | GAP-025; G08 F5, F7, F8; D-12 | Plan, Master Prompt | OWNER-CHOICE: Serena **A** (stay at T4.8, `rg` fallback) |
| [CR-027](CR-027-review-approval-policy.md) | Review approvals on `main` for a single owner (21.4) | process | CONFLICT-PREP-012; PD-011 | `AK-CORE.md` | OWNER-CHOICE: **a** (approvals = available human reviewers; agent reviews required) |

## 2. Canonical apply order

```text
001 002 003 004 005 006 007 008 009 010 011 012 013 014 015 016 017 018 019 020 021 022 024 025 026 027 023
```

CR-023 (format only) is always last; after its diff, run
`npx --yes markdownlint-cli2@0.24.2 --fix AGENTS.md AK-CORE.md AK-CORE-CATALOG.md AK-CORE-TRD.md AK-CORE-SRS.md AK-Core-Master-Prompt.md`
(CR-023 §2.3). Each CR's diffs are written against the tree after all earlier CRs in this order and apply with plain
`git apply` (no `-C0`, no `--unidiff-zero`). CR-006 has no diff (its row is in CR-017). Line numbers quoted in CR prose
refer to base `c5b76a4`.

## 3. Apply and check

```bash
tooling/validators/apply-crs.sh                 # all CRs, temp copy; the working tree is not touched
tooling/validators/apply-crs.sh 001 002 005     # a subset, in canonical order; stops at the first failing CR (here CR-005, which needs CR-003/CR-004)
tooling/validators/apply-crs.sh --keep          # keep the temp copy to run validators inside it
tooling/validators/apply-crs.sh --in-place      # after owner approval only: apply to the working tree
```

Fix-round result (2026-12-07): all 26 CRs with diffs (123 blocks) applied with exit 0. In the kept temp copy, after the
CR-023 `--fix` step: `node tooling/validators/check-references.mjs --strict-ids` → `brokenLinks` 0, 89 unresolved ID
references (16 IDs), none in a specification file (all in CR files, `docs/handoffs/`, `ai/prep/` and
`design/ak-default/governance/`, which quote dangling IDs on purpose), `exampleReferencesExempted` 11;
`npx --yes markdownlint-cli2@0.24.2 "**/*.md"` → 0 issues in 67 files (129 in 5 files before the `--fix` step); `node --test 'tooling/validators/tests/*.test.mjs'`
→ 3 pass. Base `c5b76a4` for comparison: 125 unresolved ID references, 133 markdownlint issues.

If the owner rejects a CR, every later CR that touches the same lines must be re-issued against the tree at that time;
`apply-crs.sh` with the approved subset shows which ones fail.

## 4. Mutually exclusive pairs and dependencies

| Pair | Lines | Resolution |
|---|---|---|
| CR-015 C2 ↔ CR-010 C4 | `AK-CORE.md` 23.3 review adapter, `--output-schema` line (base :2165) | CR-010 owns the line; CR-015 C2 is dropped. If CR-010 is rejected, CR-015 C2 is re-issued |
| CR-006 (29.1 row) ↔ CR-017 (29.1 table removed) | `AK-CORE.md` 29.1 | The DTCG row moves into CR-017's TRD §20 matrix; CR-006 has no diff. If CR-017 is rejected, CR-006 is re-issued with a 29.1 hunk |
| CR-017 option a ↔ option b | Node baseline | Pick one; the option-b block (fence info string `diff option-b`) is not applied by `apply-crs.sh` and is re-issued if chosen |
| CR-025 S03 depends on CR-004, CR-005 | `AK-CORE.md` 14.7 `Tokens` and toolbar lines | S03 keeps the resolver and four-mode wording; re-issue if CR-004 or CR-005 is rejected |
| CR-025 S10a depends on CR-014 | `AK-CORE.md` 1.1 AI Control Plane row | S10a keeps "Grok Build"; re-issue if CR-014 is rejected |
| CR-012 ↔ CR-025 S08 | 14.1.1, 15.7 step 2, FR-123 | Aligned (CONFLICT-PREP-022): hashes are compared only with the owner-recorded file list and `PAGE-CATALOG.yaml`; the manifest records the result |
| CR-026 ↔ CR-010 C13 | Plan T3.6 | CR-010 owns T3.6; CR-026 changes only T2.4, adds T3.7 and DD-05 |

## 5. Deferred follow-ups (no diff in this round)

| Item | Source | Why deferred | Proposed path |
|---|---|---|---|
| Tool and MCP IDs without the `tool-`/`mcp-` prefix in CATALOG Part 9 (`axe-core`, `storybook`, `git`) | CONFLICT-PREP-019; CR-025 D4 | Renames catalog IDs that the registry YAML (created in AK3) will use | Follow-up CR before T4.4 (registry) |
| Guide prompts in 15.3 PAGE-MAP, FR-121 and T15.3 assume hand-written `00_Guide` prompts | CONFLICT-PREP-015; CR-007 §3 | Wording depends on the generator output (PREP-07) | Follow-up CR to CR-007 after the generator exists |
| Per-project `tokens.json` in P31 and CATALOG `ak-art-direction` | CONFLICT-PREP-014; CR-022 §3 | Owner decision on the brand-layer model | Follow-up CR after CR-004/CR-022 are decided |
| AK4/AK5/AK7 upper effort estimates exceed their weeks | GAP-025 (rest); G08 | Needs a plan re-baseline by the owner | Owner re-baseline in a separate plan CR |
| CR-025 D1–D5 (pack IDs, version labels, ADR fitness functions, `PROPOSED` status use, plan rows owned by CR-001) | CR-025 "Deferred items" | Naming decisions or later stages | As listed in CR-025 |
| ACC case for FR-123 ("archive missing one listed file → rejected") | CR-012 §3 | Belongs with the ACC/traceability work | Follow-up with T4.3 validators |
| ID-bearing requirement for BR-10; BG → FR/NFR metric mapping | CR-018 §3 | New requirements need owner scope approval | Follow-up CR |
| Repository visibility (plan D0.2 says private; GitHub shows public) | CONFLICT-PREP-017 | Owner decision | Owner, then plan text |
| `ai/prep/CONFLICTS.md` row CONFLICT-PREP-012 still says "CR-011" | this index | CR files only in this round | Orchestrator updates the row to CR-027 |

## 6. Change requests after CP-2

These are not part of the CP-2 set and are not in the canonical apply order of section 2. Each carries its own status.

| CR | Title | Class | Sources | Impacted docs | Status |
|---|---|---|---|---|---|
| [CR-028](CR-028-master-plan-3.0.md) | Master Implementation Plan 3.0.0: program plan until AK-Core is ready for projects; reports that the forecast cannot meet the 22–26-week window and schedules the change request that amends it (CP-5) | process | Owner direction 2026-12-19; D-RD-320, D-RD-413; CONFLICT-RD-32; F-11; the deferred row "AK4/AK5/AK7 upper effort estimates" of section 5 | Plan | `IMPLEMENTED` (owner merged pull request 6 on 2026-12-19, PD-021) |
| [CR-029](CR-029-repository-structure.md) | Repository structure: specification under `docs/spec/`, `AK-CORE.md` split by Part, at most nine root folders | spec-text (layout) + process | Plan A1.6, DD-10, MP-C-01; PD-018; D-RD-364 to D-RD-377; RD-R27 | `AK-CORE.md`, TRD, CATALOG, SRS, PRD, BRS, Plan, Master Prompt, `readme.md`, `AGENTS.md`, `CLAUDE.md` | Approved by the owner on 2026-12-22 with the index in `docs/spec/` (PD-046 to PD-049); the line in Part 20 that was added later is approved too (PD-138). Moves merged on 2026-12-23 (pull request 25); the owner patch is merged with pull request 32 |
| [CR-030](CR-030-plan-3.0.1-ak-default-2-in-phase-a.md) | Plan 3.0.1: AK Default 2.0 becomes phase A4, phase B starts after it; nine corrections from the Codex review of plan 3.0.0 | process | PD-022, PD-024, PD-026, PD-027, PD-029 to PD-032; findings MP-001 to MP-009 | Plan | Option (a) approved by the owner on 2026-12-22 (PD-038); in force with the merge. The place of AK Default 2.0 is replaced by CR-039 |
| [CR-031](CR-031-ak-default-2.0-scope.md) | Scope of AK Default 2.0: adopted R&D decisions, twelve page patterns, motion, illustration, typefaces, charts, client themes, K-08, release bar, scoring and estimate | design (+ scope, process) | Plan task A4.1; PD-022, PD-031; D-RD-437, D-RD-490 to D-RD-502, D-RD-505, D-RD-506; CONFLICT-RD-49; K-08; PRB-DS-017, PRB-DS-019; ADR-0022 to ADR-0024 | `design/ak-default/` (after approval; no specification text) | Approved by the owner on 2026-12-22 (PD-077 to PD-082); starts after 1.0.1 |
| [CR-032](CR-032-catalog-agent-setup-rows.md) | Catalog rows for the five subagents and eight skills of the agent setup; plugin shas stay out until their inspection | spec-text | CONFLICT-SD-07; CR-SD-05 row 9; PRB-SD-196 | CATALOG, `AK-CORE.md` 24.6 | Option (a) approved by the owner on 2026-12-22 (PD-055); applied |
| [CR-033](CR-033-unattended-runs-spec-text.md) | Unattended runs in the specification (24.3, 24.8, 26.1): local only, build phase only, stop at every gate, locked until an isolation ADR; stricter than CR-SD-09 in four rules; the Git control of today against the planned one | process + spec-text | CR-SD-09 revision 4; CONFLICT-SD-10, -12, -15, -17 | `AK-CORE.md` | `PROPOSED` (for phase B, batch 1; recommendation: option a) |
| [CR-034](CR-034-sandbox-off-accepted-risk.md) | Setup check AC-05 reports the switched-off Claude Code sandbox as an accepted risk that names PD-027; sandbox off without the record still fails; installer and template do not change | process | PD-027, BLK-004, plan task A2.9 | None of the nine; validator, new `governance/accepted-risks.json` | Approved by the owner on 2026-12-22 (PD-074, PD-075); the owner applies the patches |
| [CR-035](CR-035-early-starter-batch.md) | Early starter batch: the skills `ak`, `ak-review`, `ak-decision`, `ak-backlog` and the adoption checks of Context7, after AK Default 1.0.1 and before phase B | process + spec-text | PD-044; plan T2.3, T4.5, T4.6, T4.8; CATALOG 1.6 | Plan, `AK-CORE.md`, SRS, TRD | Approved by the owner on 2026-12-22 (PD-098 to PD-100); text applied. Its entry condition, the release of 1.0.1, stays. Before it, only the preparation on a local branch goes on, which the owner allowed (PD-114, point 3; order in PD-122); no pull request, no installed skill (CONFLICT-PREP-028). **Scope since 2026-12-23:** the three skills `ak`, `ak-review` and `ak-decision`. `ak-backlog` returns to T4.6 (PD-138), and the open part of the Context7 check goes to T4.8. Phase B does not wait for the batch (CR-039) |
| [CR-036](CR-036-one-ai-setup.md) | One AI setup, built and tested here first: guards for Claude Code and Codex, short requests, finish check, teams and engines, four new roles; the global install stays closed | process + spec-text | PD-107, PD-108; D-RD-034 to -036; AIC-010 to -012; plan T3.3, T4.6, T4.8 | `AK-CORE.md` 24.4 and 24.6, SRS, CATALOG Parts 11 and 12, plan 12.5 | Approved by the owner on 2026-12-22 (PD-110, PD-111): 1a, 2a, 3a, with local engines from any source; AS.6 not approved. AS.1 is drafted on a local branch and parked in the fixes of its first review; it goes on after CR-035 (PD-122) |
| [CR-037](CR-037-standards-first.md) | Plan tasks B4.1 (document standards) and B4.2 (Page Map standard) come before the rest of phase B; nothing else moves | process | PD-120; plan B4.1, B4.2 | Plan, section 0 rule 1 and section 13 | Approved by the owner on 2026-12-22, option a (PD-126); merged on 2026-12-23, plan 3.0.3 |
| [CR-038](CR-038-first-project-design-first.md) | First client project only: Page Map, a pick from three home page styles and the full UI/UX with mock data come before the backend, and it is built in parallel with AK-Core in a private copy; every other project keeps D-RD-163 and D-RD-320 | process + spec-text | PD-123, PD-127; D-RD-163, D-RD-320 | BRS (BR-02), `AK-CORE.md` 2.2, plan (MP-D-05, section 17); `AGENTS.md` rule 1 as an owner patch | Approved by the owner on 2026-12-22, option a with his addition (PD-127) and limit 9 (PD-139); merged on 2026-12-23, plan 3.0.3; the exception is assigned (PD-140); the patch for `AGENTS.md` is merged with pull request 32 |
| [CR-039](CR-039-ak-default-2-beside-phase-b.md) | AK Default 2.0 leaves phase A and runs beside phase B; phase B starts after AK Default 1.0.1; AK6 still needs 2.0 | process | PD-136, point 6; replaces MP-D-03 (PD-022) and the start of phase B in MP-D-05 (PD-032) | Plan, sections 0, 6, 8, 9, 12, 13, 16 and 18 | Approved by the owner on 2026-12-23, option a (PD-138); diff applied, plan 3.0.4. Its order is replaced by CR-046 |
| [CR-046](CR-046-ak-default-2-and-light-rules.md) | AK Default 2.0 now; ten light working rules; nine first skills; final file order; one private copy for the first project, then AK-Core is parked | process + scope + design | PD-148 to PD-155; replaces parts of CR-031, CR-038, CR-039, PD-084, PD-139, PD-144 | Plan, catalog, `docs/STRUCTURE.md`; `AGENTS.md`, `CLAUDE.md`, settings and hooks as an owner patch | Decided by the owner on 2026-12-25; plan 3.0.5 on `agent/claude/ak-default-2.0` |
| [CR-047](CR-047-review-pack-p21.md) | P21 states what was checked; a review with a pack has its own findings schema | spec-text (+ schema A.2) | Plan task T4.13 | Master Prompt P21, `AK-CORE.md` Appendix A.2 | Approved by the owner on 2026-12-26, option 2 (PD-173); applied by plan task T4.25 |
| [CR-048](CR-048-project-copy-layout.md) | Part 3.2 names the folders that a project copy really gets; the long plan names the present place of two state files | spec-text | Plan task T4.7; PD-172 | `AK-CORE.md` 3.2, Master Implementation Plan | Approved by the owner on 2026-12-26 (PD-173); diff applied |
| [CR-049](CR-049-one-review-form-in-spec.md) | The specification follows the one form of a Codex review, the pack; Part 3.2 drops `agent-kit/` from a project copy | spec-text | CR-047, CR-048 | `AK-CORE.md`, TRD, Master Prompt, Master Implementation Plan | Approved by the owner on 2026-12-26, 1, A, yes (PD-178); diff applied; owner patch for the hook test applied (`a24a2c8e`) |
| [CR-050](CR-050-protect-session-scripts.md) | The scripts that the guard hooks start (`tooling/session/` and the active `plan.mjs`) are protected like the hooks, here and in a project copy | agent-guard | Plan of the 2.0.0 release | `protected-paths.conf` (two files), `test-hooks.sh`, `check-edition.test.mjs` | Approved by the owner on 2026-12-27 (PD-182); owner patch applied (`2efd5734`) |
| [CR-051](CR-051-mit-licence.md) | The MIT License for the whole repository; BR-07 and the texts that called AK-Core proprietary | business rule, spec-text | PD-184 | BRS, PRD, `AK-CORE.md` 5.3.3, Catalog, client file standard and sample | Approved by the owner on 2026-12-27 (PD-184); diff applied |
| [CR-052](CR-052-agents-md-released.md) | `AGENTS.md` says that AK Default 2.0 is released and drops the sentence about the 2.0 branch | process | T8 of the release plan | `AGENTS.md` | Owner patch; applied when `AGENTS.md` says "is released" |
| [CR-053](CR-053-skills-and-setup.md) | One catalog record per skill instead of per ID; seven additions enter the catalog; the work of AK-Core 2.1.0 | scope, spec-text, process | PD-198 to PD-208 | Catalog 1.4, 1.5 and the table of additions; later an owner patch for protected files | PROPOSED; the diff is applied by T38 of the plan of 2.1.0 |

The row "AK4/AK5/AK7 upper effort estimates exceed their weeks" of section 5 is continued by CR-028: the re-baseline itself is plan task B6 (plan baseline 3.1) at owner checkpoint CP-5. The row "Repository visibility" of section 5: the owner chose to keep the repository public (R&D decision card D-RD-444); CR-028 corrects the plan text of D0.2, and `ai/prep/CONFLICTS.md` records the decision.
