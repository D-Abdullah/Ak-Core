# Phase Summary — AK-PREP PREP-03 → PREP-04 (Checkpoint CP-1)

## Outcome in one paragraph

The safety net, the agent setup and the full read of the repository are done. Backups exist and are verified; Claude Code
and Codex are configured with guarded hooks (186 tests), canonical configs live in the repo with an idempotent installer;
twelve read-only briefs cover every spec document, the design system and `ai/`; an inventory proves duplicates by hash and
finds byte-identical sources for all 12 missing design-system files. An independent review of this package (map, gaps, inventory) passed coverage, restorations and counts; its citation and conflict-record findings are fixed (`ai/prep/reviews/CP-1-package-review.md`). Conflicts: `ai/prep/CONFLICTS.md` (9). The proposed target structure follows AK-CORE 3.1
(spec files stay at the root, the design system moves to `design/ak-default/`), which needs the fewest reference changes.
Nothing has been moved yet: PREP-04 waits for this decision.

## What was built

- `ai/prep/SETUP-AUDIT.md` (PREP-01), reviews in `ai/prep/reviews/` (review → dispositions → re-review → round-2 fixes).
- `ai/prep/INVENTORY.md` + `inventory-files.md` + `inventory.json`; `ai/prep/REFERENCE-GRAPH.json`; `ai/prep/GAPS.md` (40 items), `ai/prep/CONFLICTS.md`.
- `ai/prep/MIGRATION-MAP.md` (target tree, M-01…M-15, counts, execution checks).
- `tooling/checks/check-references.mjs`, `tooling/checks/inventory.mjs` (no dependencies).
- Commits on `agent/claude/ak-prep`: 2bddeb7, d9dd973, 6234e94, 1c71dea, c1e5388 (+ this checkpoint commit).

## Evidence

| Claim | Command | Result |
|---|---|---|
| Backups valid | `sha256sum -c SHA256SUMS-20261206T200907Z.txt` | all OK (`evidence/prep-00/preflight.txt`) |
| Hooks work | `.claude/hooks/tests/test-hooks.sh` | 186 passed, 0 failed (`evidence/prep-01/hook-tests.txt`) |
| Installer idempotent | `tooling/install-agent-setup.sh --with-codex` twice | N changes, then 0 (`evidence/prep-01/install-apply-*.txt`) |
| Codex works on the Free plan | smoke `codex exec` with `gpt-6-luna` | exit 0 (`evidence/prep-01/codex-free-plan-smoke.txt`) |
| References | `node tooling/checks/check-references.mjs --strict-ids` | 137 links, 0 broken; 5 real undefined IDs (`evidence/check-references-run1.txt`) |
| Restoration sources | hash match vs 1.4.0 list | 12/12 found (`evidence/ds-restore-sources.txt`) |
| Node LTS facts | nodejs.org dist index + Release schedule | Node 24 Maintenance since 2026-10-20; 26 Active LTS; latest 24.23.0 (`evidence/node-lts-check.txt`) |

## Decisions taken and assumptions still open

- PD-001…PD-006 in `ai/prep/DECISIONS.md` (backup scope; PREP-01 options; staged guardrail self-protection;
  Codex `gpt-6-luna` temporary; no Codex MCP; Codex 0.174.0).
- Assumption: `ai/AK Default/` (renamed outside this session, BLK-003) is the current design-system source.
- AK-PREP placement in the plan: pre-stage `PREP-nn`, no week shift (CR in PREP-05).

## Risks and known gaps (top 15 of 40 — full list `ai/prep/GAPS.md`)

| ID | Sev | Gap | Plan |
|---|---|---|---|
| GAP-001 | blocker | Claude Design standalone closes 2026-12-14; exports not recorded | Owner exports now; CR export-verification rule |
| GAP-002 | blocker | DS not reproducible (12 files missing) | PREP-04 restore + `sha256sum -c` |
| GAP-003 | blocker | Kernel lib layout contradicts itself (8.1 vs 3.1/8.3.1) | ADR + CR before AK3 |
| GAP-004 | blocker | MP-ORCH would redo first session after AK-PREP | CR + minimal `ai/PROGRESS.json` at PREP-10 |
| GAP-006 | major | "Cursor" stale in ~15 places; rename source not cited | CR (with dated source) |
| GAP-007 | major | Codex facts stale (MCP server removed, flags, model) | CR + PREP-06 |
| GAP-008 | major | `Write()` deny rules never match (24.3) | CR |
| GAP-009 | major | AK-PREP missing from plan / Part 28 / MP-ORCH | CR (D-01) |
| GAP-010 | major | MP-ORCH steps 5/7 duplicate AK-PREP; step 5 commits on main | CR |
| GAP-012 | major | Three incompatible findings schemas | CR + PREP-06 |
| GAP-013 | major | Node 24 in Maintenance; local 24.16.0 lacks a security release | `.nvmrc` 24.23.0; CR to evaluate Node 26 |
| GAP-014 | major | Part 14 token/mode/font rules behind the DS (C-01…C-07) | CRs C-01…C-07 |
| GAP-015 | major | Gates do not cover the state machine | CR |
| GAP-016 | major | `ai/` state list incomplete; AK-PREP evidence never imported | CR |
| GAP-027 | major | No signing; `main` unprotected; no CODEOWNERS | Owner action before CP-4 |

## Change requests planned for PREP-05 (drafts at CP-2)

| CR | Title | Source |
|---|---|---|
| CR-001 | Add stage AK-PREP before AK0 (plan, Part 28, MP-ORCH incl. resume branch, AGENTS.md, readme) | D-01, GAP-004/009/010 |
| CR-002 | AK Default lives in `design/ak-default/`; claude.ai artifact is a synced copy | D-02, GAP-022 |
| CR-003…008 | C-01 bg-hover naming; C-02 resolver only input to `libs/shared/design-tokens`; C-03 four modes incl. hc-dark; C-04 resolver version "2025.10"; C-06 00_Guide names; C-07 self-hosted WOFF2 (16.3 + new 19.2 rule) | DS qa-report §5, GAP-014 |
| CR-009 | CF-DS-01…06 dispositions (updated for D-01…D-13) | AK-CORE-PATH-ANALYSIS §4 |
| CR-010 | Codex: adapters only, no MCP server; current flags; profiles; model policy | D-05, GAP-007/011, PD-004/005 |
| CR-011 | Design-system release and artifact-sync procedure | D-07, D-11 |
| CR-012 | Export verification rule (hash-verified file list per Claude Design export) | GAP-001/031 |
| CR-013 | Permission baseline: drop `Write()` rules; staged guardrail self-protection | GAP-008, CONFLICT-PREP-002 |
| CR-014 | Cursor → Grok Build rename across all documents (after verifying the source) | GAP-006 |
| CR-015 | One canonical findings schema with `confidence` | GAP-012 |
| CR-016 | Complete gates for the state machine; `ai/` state list; evidence import from `ai/prep/evidence/` | GAP-015/016 |
| CR-017 | Version matrix single source; Node 24 patch pin and Node 26 evaluation | GAP-013/020 |
| CR-018 | Traceability fixes and undefined IDs (FR-031, FR-032, FR-088, ACC-21, CR-007) | GAP-017 |
| CR-019 | Signing/provenance release split (FR-181) | GAP-018 |
| CR-020 | Remove embedded approval from P18 | GAP-019 |
| CR-021 | Tooling layout: `tooling/claude/`, `tooling/codex/`, installer; checks under `tooling/validators/` | CONFLICT-PREP-008 |
| CR-022 | Token source of truth: `design/ak-default/` canonical, `libs/shared/design-tokens` generated | CONFLICT-PREP-005 |

## What the next phase will do and what it needs from you

PREP-04 executes the approved map: commit inputs, restore the 12 files and prove `sha256sum -c`, move the design system,
fix generated paths through templates and rebuild, re-run the checkers to zero broken references. Then PREP-05 drafts the
CRs above for CP-2.

## Decision requested: APPROVE / APPROVE WITH CHANGES / REJECT

1. Repository layout? a. Follow AK-CORE 3.1: spec stays at the root, `readme.md` lowercase, `prompts/` and `schemas/` at the root, `.nvmrc` **(recommended)** · b. The prompt's shape (`README.md`, `docs/spec/`, `docs/plan/`, `docs/prompts/`) with a CR against 3.1 · c. Hybrid: keep spec at root, add `docs/` only for CRs/decisions/handoffs (same as a, stated explicitly)
2. Design-system folder rename to `ai/AK Default/` at 02:40 — was it you? a. Yes, intentional; use it as the source **(assumed)** · b. No — investigate before PREP-04
3. `api/` (112 files) and `manifest.json` (Claude Design artifacts, unsigned, no producer in the repo)? a. Exclude from the source of truth; keep in backup **(recommended)** · b. Keep under `design/ak-default/claude-design-artifacts/` outside the checksum set
4. Node pin? a. `.nvmrc` = 24.23.0 now (baseline unchanged) + CR to evaluate Node 26 Active LTS **(recommended)** · b. Move the baseline to Node 26 now (needs your change request) · c. Keep 24.16.0
5. LICENSE? a. No license file yet (all rights reserved; private repo) **(recommended until you choose)** · b. MIT · c. Apache-2.0 · d. Proprietary license text
6. Owner actions (not blocking PREP-04): a. I will export Claude Design projects before 2026-12-14, set up SSH signing, and enable branch protection + CODEOWNERS **(recommended)** · b. Later, before CP-4
