# AK-Core — Master Implementation Plan

| Field | Value |
|---|---|
| Document | `AK-Core-Master-Implementation-Plan.md` |
| Version | `2.0.0` |
| Date | 3 December 2026 |
| Owner | Eng. Abdullah Khaled |
| Status | `PLANNED` — every task below is `PLANNED` until evidence exists |
| Inputs | `AK-CORE.md`, `AK-CORE-BRS.md`, `AK-CORE-PRD.md`, `AK-CORE-SRS.md`, `AK-CORE-TRD.md`, `AK-CORE-CATALOG.md` |
| Driver | `AK-Core-Master-Prompt.md` → prompt `MP-ORCH` |
| Capacity | Owner full time (40+ h/week) + Claude Code (orchestrator) + Codex (independent review, delegated tasks); optional adapters only after verification |
| Duration | Target **24 weeks** (range 22–26) to AK-Core `1.0.0`; R1 end of week 9, R2 end of week 14. The pre-stage AK-PREP (section 6) runs before week 0 and takes no plan week; it moves the calendar start, not the week numbers |

---

## Table of Contents

- [1. How this plan works](#1-how-this-plan-works)
- [2. Work types and roles](#2-work-types-and-roles)
- [3. Milestones and releases](#3-milestones-and-releases)
- [4. Critical path, parallel lanes and worktree ownership](#4-critical-path-parallel-lanes-and-worktree-ownership)
- [5. Day 0 — owner prerequisites](#5-day-0--owner-prerequisites)
- [6. Stages AK0–AK9](#6-stages-ak0ak9)
- [7. After 1.0: golden reference, feedback and harvesting](#7-after-10-golden-reference-feedback-and-harvesting)
  - [7.1 Scope protection](#71-scope-protection-minimum-acceptance-and-descoping-order)
- [8. Risk register (plan level)](#8-risk-register-plan-level)
- [9. Deferred decisions](#9-deferred-decisions)
- [10. Definition of "AK-Core 1.0 is ready"](#10-definition-of-ak-core-10-is-ready)
- [11. Tracking and implementation truth](#11-tracking-and-implementation-truth)

## 1. How this plan works

- **Cycles:** one cycle = one week (`AK-CORE.md` Part 6.6). Monday: cycle plan in Claude Code (≤ 15 lines); daily: automated stand-up in `ai/CURRENT-STATE.md`; Friday: cycle review + retro (P26) + phase summary when a gate closes.
- **Task IDs:** `T<week>.<n>` (`T0.n` for AK0). Each task lists executor, independent reviewer, output and acceptance (with requirement IDs). Tasks become GitHub issues (P23).
- **Agent-sized tasks:** ≤ 1 day of agent work, one worktree, one PR. Larger rows below are epics that the Orchestrator slices (SPIDR) at cycle planning.
- **Parallelism:** up to 3 worktrees at once. Independent modules run in parallel; anything touching shared foundations (contracts, tokens, lockfile, migrations, generators) runs sequentially with one owner.
- **Writer ≠ reviewer:** every merged PR has a Codex review (or a Claude reviewer subagent when Codex authored it).
- **Evidence:** every gate writes records to `ai/evidence/`; nothing is "done" without it.
- **If behind:** cut scope inside the week (polish, stretch) before moving a gate; never skip a gate. From week 4, re-forecast every Friday with Monte Carlo; if the 85% forecast for 1.0 exceeds week 26, the owner re-decides scope at the next gate (RK-01).
- **Effort ranges** are honest estimates for one owner with agents; they are not promises.

## 2. Work types and roles

| Work type | Who | Examples |
|---|---|---|
| Human | Owner | Approvals, taste (brand, design direction), credentials, sudo installs, Claude Design runs, final decisions |
| Orchestrator | Claude Code main session | Planning, slicing, delegation, integration, state, phase summaries, gate runs |
| Implementation agent | Claude subagents (`backend-builder`, `frontend-builder`, `test-engineer`…) or Codex tasks, each in a worktree | Modules, tools, tests |
| Independent review | Codex (`run-codex-review.sh`) or Claude reviewer subagent when Codex authored | Every significant PR, every gate |
| Automated CI | GitHub Actions | Lint, typecheck, tests, scans, SBOM/signing, catalog and registry checks |

Default reviewer column below: **Codex** unless stated. "Exec" values: `CC` = Claude Code main session; `CC/<subagent>` = Claude subagent in a worktree; `CX` = Codex task in a worktree; `OW` = owner.

## 3. Milestones and releases

| ID | Milestone | Week | Gate | Output |
|---|---|---|---|---|
| M-PREP | Repository prepared (pre-stage AK-PREP) | before 0 | — (owner checkpoints CP-1…CP-4; no AK gate) | Agent setup audited, repository restructured per `AK-CORE.md` 3.1, approved CRs applied, Codex adapters, `ai/PROGRESS.json` with `akBuild.stage = "AK0"` |
| M0 | Specification approved | 0 | `AK-SPEC` | Nine documents signed off; independent review dispositioned |
| M1 | Requirements baseline + compatibility proven | 1 | `AK-BASELINE` | POC results; ADR-0003/0004/0005 evidence |
| M2 | Architecture decided | 2 | `AK-ARCH` | ADR-0001…0021, C4, threat model, schemas |
| M3 | Bootstrap | 4 | `AK-BOOTSTRAP` | Workspace, CLI core, validators, catalogs, skills sync, hooks, CI, supply chain |
| **R1** | **Usable core `0.1.0`** | 9 | `AK-KERNEL-CORE` | Platform base + 13 core modules + init/enable/disable + generators |
| **R2** | **Complete backend kernel `0.2.0`** | 14 | `AK-KERNEL-FULL` | 30 modules; sandbox `BACKEND-VERIFIED` |
| M6 | Design system and page production | 17 | `AK-DESIGN` | Tokens, PAGE-MAP builder, design QA, sandbox guides approved |
| M7 | Frontend kernel | 21 | `AK-FRONTEND` | UI library, shells, motion, admin pages, mobile kit; tools measured; market profiles |
| M8 | Production readiness | 23 | `AK-READY` | Staging, restore drill, full verification, security review |
| **1.0** | **Stable `1.0.0`** | 24 | `AK-1.0` | Signed release, adoption guide, fresh-machine dry run |
| Buffer | Contingency | 25–26 | — | Only used if the forecast requires it |

## 4. Critical path, parallel lanes and worktree ownership

```text
AK-PREP (before W0) → W0 approval → W1 compatibility POC → W2 ADRs/schemas → W3–W4 workspace + CLI core + validators + hooks + CI
→ W5 platform base → W6–W7 identity/users/tenancy/permissions/settings → W8–W9 flags/audit/jobs/abuse/console/health/prefs + ak init → R1
→ W10–W14 gated modules → R2 → W15–W17 design pipeline → W18–W21 frontend kernel → W22–W23 staging/restore/verification → W24 1.0
```

Parallel lanes (max 3 worktrees):

| Lane | Weeks | Content | Owner of shared files |
|---|---|---|---|
| A (critical) | all | Platform, kernel modules in dependency order | Orchestrator owns `libs/contracts`, migrations sequence, lockfile |
| B | 3–5, 12–14 | Tooling: templates, prompts files, doc builder; later design tooling early start | `tooling/*` package owners per task |
| C | 5–24 | Tests, evals, security scans, docs/state sync | `test-engineer`, `doc-keeper` |

Worktree rules: one writer per file set; branch `agent/<agent>/<task-id>`; the Orchestrator is the single integrator; shared contracts, tokens, `pnpm-lock.yaml`, `nx.json` and migration ordering are changed only in lane A by the Orchestrator; conflicts are resolved in the worktree by rebasing, never by deleting the other side's tests.

## 5. Day 0 — owner prerequisites

Estimated owner time: about 4 hours.

| # | Item | Done when |
|---|---|---|
| D0.1 | Subscriptions active: a Claude plan that includes Claude Code, and a ChatGPT plan that includes Codex | Logged in on the Linux machine (`claude --version`, `codex --version`) |
| D0.2 | GitHub private repository `ak-core` created as a **template repository**; fine-grained token for GitHub MCP (read-only, repo-scoped); a dedicated approval signing key (hardware key or passphrase-protected, separate from commit signing) | Repo exists, template flag on; approval public key ready for `governance/approvers.allowed_signers` |
| D0.3 | Small VPS for AK-Core staging (4 vCPU / 8 GB) and a test domain on Cloudflare | SSH key access; DNS active (needed by week 22) |
| D0.4 | Free/sandbox accounts: Sentry, Cloudflare R2 (or local MinIO), Stripe test mode, one regional payment sandbox (OQ-05), Mailpit locally | Credentials in a password manager, never in files |
| D0.4b | Identity and mobile accounts (needed by week 7 and week 20): Google Cloud OAuth client (test), Expo account, Firebase project (FCM), Apple Developer Program (Sign in with Apple, APNs, iOS builds; optional: without it the iOS items become `Should@1.0` and are verified after 1.0), Meta WhatsApp Business test number (optional; SMS/email channels cover OTP otherwise) | Test credentials stored in the password manager; the iOS route recorded (EAS Build of the sandbox app only, by ADR under SEC-04, or deferred) |
| D0.5 | Repository `ak-core` holds the nine canonical files (it exists before AK-PREP; AK-PREP restructures it per `AK-CORE.md` 3.1) | Files present (`readme.md` lowercase) |
| D0.6 | Before 14 Dec 2026: download any standalone Claude Design projects you need as ZIP and move design systems with "Move to Claude" | Archives stored locally; per archive the sha256 and file count recorded and checked against its file list (AK-CORE 14.1.1) |
| D0.7 | Open VS Code in the folder, start Claude Code and run the owner's AK-PREP prompt (`docs/handoffs/PROMPT-claude-code-AK-PREP.md`); after AK-PREP closes, paste `MP-ORCH` from `AK-Core-Master-Prompt.md` | AK-PREP closed (`ai/prep/HANDOFF.md`), then AK0 begins |

## 6. Stages AK0–AK9

### AK-PREP — Repository Preparation (pre-stage, before week 0)

AK-PREP is a pre-stage (owner decision D-01). It takes no plan week, so R1 (week 9), R2 (week 14) and 1.0 (week 24) keep their week numbers. Its tasks use IDs `PREP-nn` (not `T<week>.<n>`). It has no AK gate: the owner decides at checkpoints CP-1…CP-4. Its state lives in `ai/prep/` (`HANDOFF.md`, `DECISIONS.md`, `EVIDENCE.md`, `evidence/`, `reviews/`) until AK-PREP closes.

| Field | Content |
|---|---|
| Objective | Make the repository and the agent setup ready for AK0: safe agent configuration, restructure per `AK-CORE.md` 3.1, spec fixes through change requests, Codex adapters, AK Default design system release |
| Entry criteria | Nine canonical documents committed; owner AK-PREP prompt and decisions D-01…D-13 |
| Inputs | Owner AK-PREP prompt (`docs/handoffs/PROMPT-claude-code-AK-PREP.md`); nine documents; design-system sources |
| Deliverables | `ai/prep/` records; approved CRs applied; `tooling/agents/` adapters; guardrails (bootstrap edition); minimal `ai/PROGRESS.json` (`akBuild.stage = "AK0"`, `akBuild.stageStatus = "not_started"`, `akBuild.previousStage = "AK-PREP"`) and `ai/HANDOFF.md` for MP-ORCH |
| Dependencies | Day 0 items D0.1, D0.2 |
| Owner / executor / reviewer | Owner / CC / Codex (after PREP-06) and fresh-context Claude reviewers |
| DoR / DoD | DoR: backups verified. DoD: the AK-PREP prompt's definition of done met with stored evidence; MP-ORCH can start AK0 from `ai/HANDOFF.md` |
| Tests / gates / evidence | Hook tests, reference checker, Codex self-tests / CP-1…CP-4 (owner checkpoints) / `ai/prep/evidence/` (imported by `ak evidence add` at T4.2) |
| Risks | Spec edits without approval (mitigation: CRs at CP-2 only) |
| Effort | Not counted in the 24 weeks |
| Exit | AK-PREP closed in `ai/prep/HANDOFF.md`; `ai/PROGRESS.json` written |
| Rollback | `ai/prep/rollback.sh` and the verified backups from PREP-00 |

| ID | Task | Exec | Output | Acceptance |
|---|---|---|---|---|
| PREP-00 | Preflight and safety net (backups, branch, rollback script) | CC | `ai/prep/` | Backups verified with `sha256sum -c` |
| PREP-01 | Claude Code + Codex setup audit and upgrade (global and project), with backup | CC | `ai/prep/SETUP-AUDIT.md` | Hook tests pass; installer idempotent |
| PREP-02 | Deep read and inventory of the repository | CC + subagents | Briefs, inventory, `GAPS.md`, `CONFLICTS.md` | Every document covered by a brief |
| PREP-03 | Target structure + migration map → CP-1 | CC | `MIGRATION-MAP.md` | Owner decision at CP-1 |
| PREP-04 | Execute the restructure | CC | Restructured repository | Zero broken references |
| PREP-05 | Content improvement via change requests → CP-2 | CC | `docs/change-requests/CR-*.md` | Owner decision at CP-2; approved CRs applied |
| PREP-06 | Codex automation (adapters, schema, routing, self-tests) | CC | `tooling/agents/` | Self-tests stored in `ai/prep/evidence/` |
| PREP-07 | AK Default design system release preparation | CC + CX | `design/ak-default/` | Release bar of D-10 met or CP-3 decision |
| PREP-08 | Final pre-publish review | CC/independent-reviewer | Review record | PASS with evidence |
| PREP-09 | Publish → CP-4 (owner merges and signs the tag) | OW + CC | PR, release | Owner merge and signed tag |
| PREP-10 | Post-publish verification and hand-over to MP-ORCH | CC | `ai/PROGRESS.json`, `ai/HANDOFF.md` | Post-publish review PASS |

### AK0 — Governance and Source Audit (week 0)

| Field | Content |
|---|---|
| Objective | Approve the nine canonical documents as the specification baseline |
| Entry criteria | Documents delivered; decision baseline D1–D11, T1–T11 approved (done 2026-12-03); AK-PREP closed (`ai/PROGRESS.json` has `akBuild.stage = "AK0"`) |
| Inputs | Nine files; blueprint; validation report; independent review report |
| Deliverables | Signed BRS/PRD/SRS/TRD; `ai/APPROVALS.md` entry `AK-SPEC`; dispositioned review findings |
| Dependencies | None |
| Owner / executor / reviewer | Owner / CC / Codex |
| DoR / DoD | DoR: all files present and parse. DoD: owner approval recorded; no open blocker finding |
| Tests / gates / evidence | Markdown/JSON/YAML parse, link check, ID cross-check (validation report) / `AK-SPEC` / `ai/evidence/AK-SPEC/` |
| Risks | Owner review time (mitigation: decision note per document) |
| Effort | 1–3 days |
| Exit | `AK-SPEC` passed |
| Rollback | Revise documents through change control |

| ID | Task | Exec | Output | Acceptance |
|---|---|---|---|---|
| T0.1 | Re-run document validation (structure, anchors, JSON/YAML, ID references) with the AK-PREP checkers (`tooling/validators/check-references.mjs`); reuse the AK-PREP briefs where the documents did not change | CC | Validation report | Zero errors |
| T0.2 | Codex adversarial review of the full package (P21 document mode) through `tooling/agents/run-codex-review.sh path` (adapter built in AK-PREP PREP-06) | CX | Findings JSON in `ai/reviews/` | Every finding dispositioned |
| T0.3 | Owner reads decision notes; approves or requests changes | OW | Approval records | `AK-SPEC` approved |
| T0.4 | Verify the repository set up before and during AK-PREP: remote connected, `main` protected, `CODEOWNERS` present; never commit on `main`; report gaps to the owner | CC | Verification record | Branch protection on (evidence stored) |

### AK1 — Product and Requirements Baseline (week 1)

| Field | Content |
|---|---|
| Objective | Prove the technical baseline works on one machine and lock the requirement baseline |
| Entry | `AK-SPEC` passed |
| Inputs | SRS, TRD §4 (ADRs to prove), compatibility matrix |
| Deliverables | `spikes/compat/` results; `docs/COMPATIBILITY.md` with pinned versions, links and dates; verified Codex flags; requirement baseline report |
| Dependencies | Day 0 |
| Owner / executor / reviewer | Owner / CC + subagent / Codex |
| DoR / DoD | DoR: toolchain installable. DoD: all three app types build and run on Node 24; ADR-0003/0004/0005 evidence stored |
| Tests / gates / evidence | POC build/run, Zod → OpenAPI sample, TypeORM 1.x migration on PostgreSQL 18, BullMQ on Valkey / `AK-BASELINE` / spike logs |
| Risks | TR-01, TR-02 |
| Effort | 4–6 days |
| Exit | `AK-BASELINE` passed (owner) |
| Rollback | Fallback paths in TRD TR-01/TR-02; ADR records the fallback |

| ID | Task | Exec | Output | Acceptance |
|---|---|---|---|---|
| T1.1 | Machine setup script `infra/scripts/setup-dev.sh` (idempotent; Node 24 via fnm, pnpm via Corepack, Docker, gh, uv, Claude Code, Codex, typescript-language-server); agent configuration stays with `tooling/install-agent-setup.sh` (from AK-PREP), which the script calls | CC + OW (sudo) | Script, `docs/COMPATIBILITY.md` draft | Re-runs cleanly; prints versions |
| T1.2 | Verify `codex exec` flags today; record in `tooling/agents/README.md`; record optional hosts as `DISABLED` | CC | README with date | Read-only dry run succeeds (FR-166); optional hosts disabled (FR-167) |
| T1.3 | Compatibility POC: Nx 23.2 + pnpm workspace with NestJS 12 (ESM) + TypeORM 1.x + PostgreSQL 18 + Valkey/BullMQ, Angular 22 app, Expo SDK 58 app on Node 24; Node 26 run recorded | CC/architect | `spikes/compat/` | All build and run (AS-03) |
| T1.4 | Zod 4 → Standard Schema validation → `@nestjs/swagger` 12 `standardSchemaConverter` → OpenAPI 3.1 on a sample endpoint; fallback trial | CC | Spike report | Sample validated and documented (OQ-02) |
| T1.5 | Requirement baseline: list FR/NFR/ACC with trace up; flag gaps | CC/doc-keeper | `docs/REQUIREMENTS-BASELINE.md` | Every FR traces to FEAT/BG |

### AK2 — Architecture and Technical Decisions (week 2)

| Field | Content |
|---|---|
| Objective | Record every one-way decision and the schemas everything else depends on |
| Entry | `AK-BASELINE` passed |
| Deliverables | ADR-0001…0021; C4 L1–L2 and key L3; threat models (agents/MCP, supply chain, kernel); 16 JSON Schemas with valid/invalid fixtures; gate definitions `governance/gates/*.yaml` (project + AK-Core gates) |
| Owner / executor / reviewer | Owner / CC/architect / Codex |
| DoD | Reviews without blockers; schemas validate fixtures; gate YAML parses |
| Gates / evidence | `AK-ARCH` / ADR review records, schema test results |
| Risks | Over-specification (mitigation: ADRs limited to one-way doors) |
| Effort | 4–5 days |
| Rollback | ADRs superseded, never edited |

| ID | Task | Exec | Output | Acceptance |
|---|---|---|---|---|
| T2.1 | ADR-0001…0021 from TRD §4 with weighted matrices where > 2 options | CC/architect | `docs/adr/` | Codex review no blockers |
| T2.2 | C4 diagrams (Mermaid) and arc42 skeleton for AK-Core | CC/architect | `docs/architecture/` | Diagrams render |
| T2.3 | Threat models: engineering agents & MCP (`AK-CORE.md` 19.9), supply chain, design-export intake | CC/security-reviewer | `docs/security/` | Codex review |
| T2.4 | JSON Schemas (Appendix A list, 16) + fixtures | CC/subagent, or CX through `tooling/agents/run-codex-task.sh` (built in AK-PREP PREP-06; worktree, never merges) | `schemas/` | Valid/invalid fixtures behave (DR-01…09); independent review through `tooling/agents/run-codex-review.sh` |
| T2.5 | Gate definitions incl. two-track rules | CC | `governance/gates/` | Parse; FR-028 cases listed |

### AK3 — Repository, Tooling, AI and CI Bootstrap (weeks 3–4)

| Field | Content |
|---|---|
| Objective | A governed workspace where agents are constrained from day one and every later task is checkable |
| Entry | `AK-ARCH` passed |
| Deliverables | Workspace skeleton; `AGENTS.md`, `CLAUDE.md`, `.claude/` (settings, rules, hooks with tests); CLI core (`doctor`, `state`, `state --recover`, `gate`, `approve`, `skills:sync`, `catalog:*`, `doctor --write-mcp`); validators (schemas, traceability, catalog, registry pins, forbidden words, drift); catalogs seeded from `AK-CORE-CATALOG.md` incl. `baseline-266.txt`; P0 workflow skills; Codex adapters; MCP stage 1; context toolkit stage 1; CI `pr.yml` with security scans and supply chain sample |
| Owner / executor / reviewer | Owner / CC + subagents + CX / Codex |
| DoR | Schemas and gate definitions exist |
| DoD | `pnpm ak:verify` green locally and in CI; hook tests pass; ACC-07, ACC-08, ACC-13, ACC-14, ACC-15, ACC-18 pass; agents provably cannot approve gates or edit guardrails |
| Gates / evidence | `AK-BOOTSTRAP` / hook test reports, CI runs, validator outputs |
| Risks | Claude Code settings keys change (verify against docs); tool installs fail (fallback per registry) |
| Effort | 8–10 days |
| Rollback | Revert to last green commit; hooks can be disabled only by the owner |

| ID | Task | Exec | Output | Acceptance |
|---|---|---|---|---|
| T3.1 | Workspace skeleton per `AK-CORE.md` 3.1 (Nx tags, tsconfig strict, ESLint/Prettier, `.nvmrc`, `packageManager`) | CC | Repo structure | lint/typecheck green (FR-001 baseline) |
| T3.2 | Replace the AK-PREP bootstrap edition with the governed `AGENTS.md` (canonical) + `CLAUDE.md` (imports `@AGENTS.md`) + `.claude/settings.json` + rules | CC | Files | FR-160; NFR-15 limits met |
| T3.3 | Verify and harden the hooks installed in AK-PREP (`guard-bash`, `guard-paths`, `session-start`, `stop-progress`, `checkpoint`, `format-and-check`) and their tests; add what is missing | CC | `.claude/hooks/` | FR-161…165; ACC-07 |
| T3.4 | CI `pr.yml`: install, lint, typecheck, unit, Semgrep, gitleaks, audit, Trivy, catalog/registry checks; Actions pinned by SHA; Renovate | CC | Workflows | FR-027, FR-180, FR-182 |
| T3.5 | Supply chain on a sample image: Syft SBOM, cosign keyless signature, provenance attestation (deploy-time verification follows in T22.2) | CC | Workflow jobs | FR-181 |
| T3.6 | Generate `prompts/21-INDEPENDENT-REVIEW.md` from the Master Prompt; verify and harden the Codex adapters built in AK-PREP (`run-codex-review.sh` diff and path modes, mktemp, delimited data, read-only sandbox; `run-codex-task.sh`; findings schema; profiles in `tooling/codex/`); second-reviewer rule for high-risk diffs | CC | `tooling/agents/`, `prompts/` | ACC-08; FR-166 |
| T3.7 | Grok Build enablement ADR (owner decision D-12; decision D6): verify CLI name, flags, plan and data policy from official sources (the rename date and the CLI `grok` are ASSUMPTIONS until then, CR-014); the ADR enables the adapter or keeps it disabled; `run-grok-task.sh` stays disabled until the ADR is accepted | CC/architect + OW | ADR in `docs/adr/`; `tooling/agents/README.md` | Owner decision recorded; Codex review without blockers |
| T4.1 | CLI core: `doctor` (+ `--write-mcp`), `state` (+ `--recover`), `gate`, `approve` | CC/backend-builder | `tooling/ak-cli` | FR-007, 008, 009, 012, 015, 016; ACC-18 |
| T4.2 | Gate engine + `ak evidence add` (sole evidence writer; imports `ai/evidence-staging/` from AK0–AK3 and `ai/prep/evidence/` with `ai/prep/EVIDENCE.md` from AK-PREP, keeping original timestamps and checksums) + PROGRESS updater with two-track rules | CC/backend-builder | Gate engine, CLI | FR-012, FR-028, FR-029; ACC-16 |
| T4.3 | Validators: schemas, traceability, forbidden words, drift framework | CX | `tooling/validators` | FR-021; seeded orphans fail |
| T4.4 | Catalog import from `AK-CORE-CATALOG.md` → `catalogs/**`; `baseline-266.txt`; `catalog:validate/report/render`; registry pin check | CX | `catalogs/`, validator | FR-014, 170, 171; ACC-14, ACC-15 |
| T4.5 | `skills/` scaffolding; `ak skills:sync` (Claude + Codex projections, manifest, `--check`) | CC | Sync tool | FR-013; ACC-13 |
| T4.6 | P0 workflow skills `ak`, `ak-review`, `ak-decision`, `ak-backlog` with trigger evals | CC | `skills/workflow/` | Evals behave |
| T4.7 | Owner-only `ak approve` (TTY, dedicated approval key separate from commit signing, `governance/approvers.allowed_signers`) + CI check of record signatures; `CODEOWNERS` + branch protection for guardrail paths; guardrail self-protection tests (settings, hooks, approvals, evidence paths) | CC + OW | CLI, CI job | FR-012, FR-162; ACC-07 |
| T4.8 | MCP stage 1 (GitHub read-only, Playwright pinned, Serena) + context stage 1 (TS LSP plugin, Context7); registry entries `TRIAL` | OW + CC | `.mcp.json` rendered, registry | `claude mcp list` connected; FR-171, FR-172 |
| T4.9 | AK-Core `ai/` state files and GitHub Project board; backlog for weeks 5–9 | CC | Board, `ai/TODO.md` | FR-024; items Ready |

### AK4 — Kernel Foundations (weeks 5–9) → R1

| Field | Content |
|---|---|
| Objective | Platform base and the 13 core modules verified in the sandbox; `ak init/enable/disable` and generators working |
| Entry | `AK-BOOTSTRAP` passed |
| Deliverables | API platform base; migration and OpenAPI tooling; K01–K07, K13, K14, K18, K19, K20, K25; generators; `ak init/enable/disable`; templates and prompt files; doc builder; local Compose; release `v0.1.0` |
| Owner / executor / reviewer | Owner / CC + subagents + CX / Codex + `security-reviewer` for K01/K05 |
| DoR | Data model for each module reviewed before code (P08 per module group) |
| DoD | Module DoD (`AK-CORE.md` 8.1); 13 core modules `BACKEND-VERIFIED` (8.4); FR-040…043, FR-050…065, FR-085, FR-100…107 verified; coverage floors |
| Gates / evidence | Module data freeze records; `AK-KERNEL-CORE`; sandbox backend checks |
| Risks | Identity scope (passkeys, OTP fallbacks) overruns — minimum slice first, extra methods behind flags; build order follows dependencies (K07/K13/K14/K18 before identity) |
| Effort | 23–27 days |
| Exit | `AK-KERNEL-CORE` passed; tag `v0.1.0` signed |
| Rollback | Modules behind flags; revert per module branch |

| ID | Task | Exec | Output | Acceptance |
|---|---|---|---|---|
| T5.1 | API platform base: Zod config, Pino with redaction, Problem Details filter, request IDs, Helmet/CORS, throttler hook, graceful shutdown | CC/backend-builder | `libs/kernel/backend/platform`, `apps/sandbox-api` | FR-106; integration tests |
| T5.2 | Migration tooling: data source, lint, drift, up/down CI job, expand/contract helper, backfill template | CX | `tooling/migrations` | FR-105 |
| T5.3 | OpenAPI pipeline: generation, Spectral ruleset, oasdiff, Swagger UI, Postman + Newman | CC | `docs/08-api/` | FR-102…104; ACC-05 |
| T5.4 | Idempotency + ETag support | CX | platform lib | FR-107 |
| T5.5 | Local Compose: postgres 18, valkey, mailpit, minio | CC | `infra/docker/compose.local.yml` | Healthy |
| T5.6 | Templates (Part 5, Appendix D, skill templates) and the remaining prompt files (all except P21) generated from the Master Prompt | CC/doc-keeper | `templates/`, `prompts/` | FR-020; lint; prompt-refs validator |
| T5.7 | Doc builder (HTML → Playwright PDF; `docx` → DOCX; checks) | CC/backend-builder | `tooling/doc-builder` | FR-022/023 golden files |
| T6.1 | Data model + freeze record for the cross-cutting core K07, K13, K14, K18 (ERD, dictionary, access patterns) | CC/db-architect → CX | READMEs, migrations | Two reviews, zero blockers |
| T6.2 | K13 Audit with hash chain | CX | module | FR-060 |
| T6.3 | K14 Jobs, scheduler, outbox relay, inbox, DLQ + `sandbox-worker` | CC/backend-builder | module + worker | FR-061; ACC-04 |
| T6.4 | K07 Flags (OpenFeature provider, kill switches, maintenance, codegen, expiry check) | CC/backend-builder | module | FR-058/059 |
| T6.5 | K18 Abuse protection; platform `NotificationPort` with built-in email adapter (`AK-CORE.md` 8.3.1) | CX | module, platform lib | FR-062 |
| T7.1 | Data model + freeze record K01–K06 | CC/db-architect → CX | READMEs, migrations | Two reviews, zero blockers |
| T7.2 | K01 Identity — minimum slice first: password, email OTP via the port, MFA, rotation + reuse detection, lockout; then Google, Apple, passkeys behind flags | CC/backend-builder + `security-reviewer` | module | FR-050…052; ACC-03 |
| T7.3 | K02 Sessions & Devices (new-device alert via the port) | CX | module | FR-053 |
| T7.4 | K03 Users & Profiles | CC/backend-builder | module | FR-054 |
| T8.1 | K04 tenancy baseline (single mode, `tenant_id`, RLS helpers verified on a two-tenant fixture) | CC | module | FR-055; fitness check |
| T8.2 | K05 Roles & Permissions (catalog from manifests, ABAC, masking, authz matrix generator) | CC/backend-builder + `security-reviewer` | module | FR-042, FR-056; negative tests per role |
| T8.3 | K06 Settings | CX | module | FR-057 |
| T8.4 | Mutation testing setup on K01/K05 | CC/test-engineer | config | Baseline recorded |
| T9.1 | Data model + freeze record K19, K20, K25; build K19 Console API, K20 Health, K25 Preferences (channel preferences stored without K11; K17 consent link only when enabled) | CC/db-architect → CC/backend-builder | modules | FR-063…065 |
| T9.2 | `nx-ak` generators (module, entity, page, skill, adr, rfc, prune, rename) | CC | `tooling/nx-ak` | FR-011 |
| T9.3 | `ak init`, `ak enable`, `ak disable` (core protection, data decision) | CC | CLI | FR-002…006, 017, 018; ACC-01, ACC-02, ACC-17 |
| T9.4 | Workflow skills `ak-bootstrap`, `ak-data-model`, `ak-backend-module`, `ak-api-contract`, `ak-verify-backend`; subagents `architect`, `db-architect`, `backend-builder`, `test-engineer`, `security-reviewer` | CC | `skills/`, `.claude/agents/` | Trigger evals |
| T9.5 | R1 verification on sandbox core backend (tests, coverage, OpenAPI lint, Newman, scans, authz matrix, k6 smoke) + Codex review of R1 diff + release `v0.1.0` | CC/test-engineer, CX, release-manager | Evidence, release | FR-184; `AK-KERNEL-CORE` |

### AK5 — Backend, Data and API Verification (weeks 10–14) → R2

| Field | Content |
|---|---|
| Objective | All 17 gated modules built and `BACKEND-VERIFIED` (`AK-CORE.md` 8.4); full sandbox backend passes the `BACKEND-VERIFIED` gate |
| Entry | `AK-KERNEL-CORE` passed |
| Deliverables | K08–K12, K15–K17, K21–K24, K26–K30; payment reference adapters (Stripe test + regional sandbox, OQ-05); mutation on K14/K27; release `v0.2.0` |
| Owner / executor / reviewer | Owner / CC + subagents + CX / Codex; `security-reviewer` for K10, K17, K27, K29 |
| DoD | FR-066…084 verified; NFR-13 enable/disable test per gated module; FR-183 |
| Gates / evidence | Per-group data freeze; sandbox `BACKEND-VERIFIED`; `AK-KERNEL-FULL` |
| Risks | Payments and AI gateway complexity (threat models first) |
| Effort | 23–27 days |
| Exit | `AK-KERNEL-FULL` passed; `v0.2.0` |
| Rollback | Module-level revert; flags |

| ID | Task | Exec | Output | Acceptance |
|---|---|---|---|---|
| T10.1 | Data model review K08–K12, K15 + freeze record | CC/db-architect → CX | migrations | Zero blockers |
| T10.2 | K08 Theming & contrast-gated publishing | CX | module | FR-066 |
| T10.3 | K09 i18n | CC/backend-builder | module | FR-067 |
| T10.4 | K10 Files (presign, variants, dedup, EXIF, signed URLs) | CC/backend-builder | module | FR-068 |
| T11.1 | K11 Notifications (types, templates, fallback chain, delivery log, adapters + fakes) | CC/backend-builder | module | FR-069 |
| T11.2 | K12 Inbox & Announcements | CX | module | FR-070 |
| T11.3 | K15 Realtime, web push, PWA hooks | CC | module | FR-071 |
| T12.1 | Data model review K16, K17, K21–K24, K26 | CC/db-architect → CX | migrations | Zero blockers |
| T12.2 | K16 Search with Arabic normalization | CC/backend-builder | module | FR-072 |
| T12.3 | K17 Privacy Center | CC/backend-builder | module | FR-073 |
| T12.4 | K21 Help/Feedback, K22 Tickets | CX | modules | FR-074/075 |
| T13.1 | K23 Invitations, K24 Import/Export, K26 Admin productivity | CX + CC | modules | FR-076…078 |
| T13.2 | Data model K27–K30; payment threat model | CC/db-architect, security-reviewer | records | Zero blockers |
| T13.3 | K27 Payments (adapter, state machine, idempotency, webhooks, reconciliation, invoices, e-invoicing interface) | CC/backend-builder | module | FR-079/080 |
| T14.1 | K28 CMS | CX | module | FR-081 |
| T14.2 | K29 AI Gateway (fakes by default, budgets, tool registry with confirmations, permission-aware RAG, eval harness) | CC/backend-builder | module | FR-082/083; ACC-11 |
| T14.3 | K30 Analytics | CX | module | FR-084 |
| T14.4 | Mutation extended to K14, K27; enable/disable test for every gated module | CC/test-engineer | Evidence | FR-183, NFR-13 |
| T14.5 | Sandbox `BACKEND-VERIFIED` full run + Codex review + release `v0.2.0` | CC/test-engineer, CX, release-manager | Evidence, release | `AK-KERNEL-FULL` |

### AK6 — Design System and Page Production (weeks 15–17)

Lane-B early start allowed from week 14 for T15.1–T15.3, after the last data freeze (T13.2, K27–K30), if the AK5 forecast holds (design track rule: starts after `DATA_FROZEN`).

| Field | Content |
|---|---|
| Objective | The design pipeline works end to end on the sandbox: tokens → catalog → PAGE-MAP → Claude Design exports → ingest → QA → approval |
| Entry | `AK-KERNEL-FULL` passed (or lane-B early start) |
| Deliverables | Token pipeline; PAGE-CATALOG schema/validator; sandbox catalog; page-map builder; sandbox brand; guide exports; `design:ingest` + `design:qa`; approved snapshot |
| Owner / executor / reviewer | Owner (taste, Claude Design runs) / CC/design-intake + CX / Codex |
| DoD | FR-120…126 verified; owner approves the sandbox guides |
| Gates / evidence | `AK-DESIGN` / Design QA report, approved snapshot with checksums |
| Risks | Claude Design export changes (AS-06; TR-07) |
| Effort | 13–16 days |
| Rollback | Re-run prompts; previous approved snapshot remains |

| ID | Task | Exec | Output | Acceptance |
|---|---|---|---|---|
| T15.1 | Token pipeline (AK Default DTCG resolver → CSS vars, Expo theme, export token block; contrast CI) | CC/frontend-builder | `libs/shared/design-tokens` | FR-120 |
| T15.2 | PAGE-CATALOG schema + validator (canonical refs, enums) + sandbox catalog (auth, account, settings, inbox, help, admin module pages, system pages) | CC/design-intake | catalog | FR-122; ACC-06 |
| T15.3 | `page-map-builder` with master/guide/page prompt templates | CC/frontend-builder | tool | FR-121; Playwright test |
| T16.1 | Sandbox brand (neutral premium) + art direction; generated `PAGE-MAP.html` | CC + OW | `design/brand`, PAGE-MAP | Owner likes direction |
| T16.2 | Generate the sandbox `00_Guide` files (Web/APP/Admin) from AK Default into `design/ak-default/guides/` and load them into the Claude projects | CC | guides | 11 files per platform; two generator runs give identical sha256 |
| T16.3 | `design:ingest` + `design:qa` (sandboxed browser, matrix, axe, tokens, targets, scorecard, corrective prompts, script inventory) | CC/frontend-builder + CX | `tooling/design-qa` | FR-123…125, 146; ACC-20 |
| T17.1 | Design QA on sandbox exports; corrective rounds; approval snapshot | CC/design-intake + OW | report, `design/approved/` | FR-126; `AK-DESIGN` |
| T17.2 | Workflow skills `ak-brand-intake`, `ak-art-direction`, `ak-page-catalog`, `ak-page-map`, `ak-design-ingest`, `ak-design-qa`; subagent `design-intake` | CC | skills | Evals |

### AK7 — Frontend and Capability Integration (weeks 18–21)

| Field | Content |
|---|---|
| Objective | Frontend kernel complete and wired to the backend; context toolkit measured; market profiles researched |
| Entry | `AK-DESIGN` passed |
| Deliverables | CDK + Aria UI library; shells; motion library; web auth flows; admin pages for all modules; mobile kit; visual regression; wiring; stage-2 context tools measured; remaining workflow skills + evals; metrics tool; five market profiles |
| Owner / executor / reviewer | Owner (hands-on UI review) / CC/frontend-builder ×2 + CX / Codex |
| DoD | FR-140…145, FR-169, FR-220/221, FR-025/026 verified; sandbox `FRONTEND-REVIEWED` |
| Gates / evidence | `AK-FRONTEND` |
| Risks | UI library breadth (start with primitives used by kernel pages) |
| Effort | 18–22 days |
| Rollback | Component-level revert; visual baselines |

| ID | Task | Exec | Output | Acceptance |
|---|---|---|---|---|
| T18.1 | Design intake → component inventory and kernel FRONTEND-PLAN | CC/design-intake | plan | Codex review |
| T18.2 | CDK/Aria primitives (button, input, select, combobox, checkbox, radio, switch, date picker, tabs, menu, dialog, sheet, toast, tooltip, badge, avatar, card, table, pagination, skeleton, empty state) | CC/frontend-builder ×2 | `libs/kernel/web/ui` | FR-140; Storybook interaction tests; axe |
| T19.1 | Shells (public, auth, admin with command palette and permission-aware nav) | CC/frontend-builder | shells | FR-142 |
| T19.2 | Motion library (GSAP service SSR-safe, Lenis, View Transitions, Three.js host with fallback, Lottie/Rive) | CC/frontend-builder | `libs/kernel/web/motion` | FR-143; ACC-12 |
| T19.3 | Web auth flows wired to K01 via generated client | CX | sandbox web/admin | E2E |
| T20.1 | Admin pages for every kernel module | CC/frontend-builder ×2 + CX | `libs/kernel/web/admin-*` | FR-144 |
| T20.2 | Mobile kit (primitives, tabs shell, auth, push, secure storage, inbox) | CC/frontend-builder | `libs/kernel/mobile/*` | FR-141; Maestro smoke |
| T20.3 | Market profiles eg, sa, ae, eu, uk (sourced, dated, machine part) + `ak compliance` | CC (web research) → CX | `markets/` | FR-220/221 |
| T21.1 | Visual regression, Lighthouse CI, bundle budgets; wiring checklist on sandbox | CC/test-engineer | Evidence | FR-145; NFR-04 |
| T21.2 | Context toolkit stage 2: install RTK, Graphify (after provenance check); measurement runs; registry decisions | OW + CC | `tooling/context/`, registry | FR-169 |
| T21.3 | Remaining workflow skills + `doc-reviewer`/`perf-reviewer` subagents + skill evals in CI | CC | skills, evals | FR-168 |
| T21.4 | Metrics tool (flow, DORA, Monte Carlo) | CX | `tooling/metrics` | FR-025/026 |
| T21.5 | Codex review of frontend kernel; `AK-FRONTEND` | CX → CC | Findings | Zero blockers |

### AK8 — Security, Quality and Production Readiness (weeks 22–23)

| Field | Content |
|---|---|
| Objective | The sandbox runs on staging with signed images, backups, restore drill, observability and a clean security review |
| Entry | `AK-FRONTEND` passed |
| Deliverables | Staging/prod Compose, Caddy + Nginx adapter, Cloudflare config as code, VPS hardening; `main.yml`/`release.yml` with verification and auto-rollback; backups + restore drill; observability; `ak sync`; full verification; security review |
| Owner / executor / reviewer | Owner (VPS, approvals) / CC/release-manager + test-engineer + CX / Codex + `security-reviewer` |
| DoD | FR-185, FR-200…205, FR-010 verified; all 30 modules `VERIFIED` (`AK-CORE.md` 8.4); NFR-03, NFR-05, NFR-07 met; ACC-09, ACC-10, ACC-19 |
| Gates / evidence | Sandbox `FULL-VERIFICATION`, `STAGING-VERIFIED`; `AK-READY` |
| Risks | VPS/networking surprises (start provisioning on Monday of week 22) |
| Effort | 9–11 days |
| Rollback | Previous image digest; restore drill proves data path |

| ID | Task | Exec | Output | Acceptance |
|---|---|---|---|---|
| T22.1 | Compose staging/prod, Caddy + Nginx adapter, Cloudflare as code, VPS hardening script | CC | `infra/` | FR-200, 205; ACC-19 |
| T22.2 | `main.yml` deploy with signature/provenance verification; `release.yml` with environment approval and auto-rollback | CC/release-manager | workflows | FR-185, FR-201/202; ACC-09 |
| T22.3 | Backups (WAL-G or pgBackRest, ADR) + restore drill | CC | scripts | FR-203; ACC-10 |
| T22.4 | Observability baseline (OTel, metrics incl. event-loop lag, Sentry, dashboards as code) | CX | `infra/observability` | FR-204 |
| T22.5 | `ak sync` tested by syncing a project copy from `0.2.0` to the release candidate | CC | CLI | FR-010 |
| T23.1 | Full verification on staging: E2E, k6 baseline, ZAP, a11y, restore drill, game day (provider down, Valkey restart); owner signs UAT for the sandbox | CC/test-engineer + OW | Evidence | `FULL-VERIFICATION`, `STAGING-VERIFIED` |
| T23.2 | Security review vs ASVS 5.0 L2, OWASP LLM/Agentic, agent/MCP threat model; mutation thresholds; flaky sweep | CC/security-reviewer + CX | Report + fixes | Zero critical/high; `AK-READY` |

### AK9 — Release, Golden Reference Validation and Evolution (week 24)

| Field | Content |
|---|---|
| Objective | Ship a signed, documented, reproducible `1.0.0` |
| Entry | `AK-READY` passed |
| Deliverables | Module READMEs, `docs/ADOPTION.md`, troubleshooting, final COMPATIBILITY, generated TRACEABILITY; fresh-machine dry run; consistency pass (statuses PLANNED → IMPLEMENTED/VERIFIED); `v1.0.0`; next-steps backlog |
| Owner / executor / reviewer | Owner / CC/doc-keeper + release-manager / Codex |
| DoD | Section 10 below |
| Gates / evidence | `AK-1.0` |
| Effort | 4–6 days |
| Rollback | Release candidate re-cut |

| ID | Task | Exec | Output | Acceptance |
|---|---|---|---|---|
| T24.1 | Documentation completion; validators pass; README ≤ 300 lines each | CC/doc-keeper | docs | NFR-12 |
| T24.2 | Fresh-machine dry run: new Linux user → setup script → copy template → `ak init` → P07 to `BOOTSTRAP` in ≤ 1 working day | OW + CC | Timed evidence | BG-01, NFR-09; ACC-01 |
| T24.3 | Consistency pass across the nine documents vs implementation; update statuses with evidence | CC + CX review | Updated docs | No drift |
| T24.4 | Release `v1.0.0` (signed), retro, lessons, post-1.0 backlog | CC/release-manager + OW | Release | `AK-1.0` approved |

## 7. After 1.0: golden reference, feedback and harvesting

1. **Golden reference validation:** the first new client project starts from `1.0.0`. Its retrospectives (P26) feed `1.0.x` fixes and `1.1.0` improvements; kernel modules used there become *field-proven* in their READMEs.
2. **First-project feedback loop:** every lesson tagged `ak-core` becomes an AK-Core issue draft (FR-222); the Orchestrator proposes the change; Codex reviews; the owner approves the release.
3. **Packs on demand and harvesting:** a project that needs a pack builds it inside the project with the pack contract (`AK-CORE.md` 10.1); after delivery it is generalized, scanned for client identifiers (FR-223), tested in the sandbox and released.
4. **Quarterly review:** BG-01…BG-09 metrics, registry re-verification (entries older than 90 days), version upgrades (ADR-0003 review of Node 26), market-profile refresh.

## 7.1 Scope protection: minimum acceptance and descoping order

The 24-week target is aggressive: the upper effort ranges (≈ 133 working days) exceed the ≈ 125 days available before week 25. Weeks 25–26 are the buffer. To keep the date honest:

- **Minimum acceptance per module.** Each module README defines a *minimum slice* (the FRs marked Must for its release) and *extensions* (additional methods, adapters, admin polish). A module is `BACKEND-VERIFIED` on its minimum slice; extensions are flagged and may follow in `1.0.x`.
- **Agreed descoping order** (applied at the Friday re-forecast when the 85% forecast passes week 26, owner decides at the next gate):
  1. Extensions of gated modules (extra payment adapters, AI eval breadth, CMS blocks, analytics dashboards).
  2. Mobile iOS-specific verification (falls back to Android + Expo web checks; iOS after 1.0).
  3. Motion/3D polish beyond the fallback-safe baseline.
  4. Admin pages for low-use gated modules (functional list/detail only; polish after 1.0).
  5. Market profiles beyond the first two in active use (others stay `PARTIALLY_VERIFIED` drafts).
  Never descoped: security, authorization tests, data integrity, accessibility of shipped pages, evidence, gates.
- **iOS on a Linux machine.** Android emulator + Maestro locally; iOS through EAS Build of the sandbox app only (no client code or data), approved by ADR under SEC-04 in AK7; without the Apple account or the ADR, iOS items are deferred per step 2.

## 8. Risk register (plan level)

| ID | Risk | Signal | Response |
|---|---|---|---|
| PR-01 | Kernel weeks overrun | > 2 modules slip in a week; 85% forecast > week 26 | Move non-critical module features behind flags; owner re-decides scope at R2 |
| PR-02 | Zod/OpenAPI or ESM spike fails | AK1 unresolved | Fallback in TRD TR-01/TR-02 |
| PR-03 | Codex unavailable or plan changes | Adapter failures | Claude reviewer subagent with recorded reduced independence; owner informed |
| PR-04 | Context tools add friction | Measurement shows no gain | Reject and remove; keep LSP/Context7/Serena |
| PR-05 | Owner fatigue | Retro signals, missed reviews | WIP 2, protect weekends, re-forecast |
| PR-06 | Claude Design behavior changes | Export differs | Update ingest; local archives are authoritative |
| PR-07 | Registry sprawl | Growing unreviewed entries | Only P0/P1 skills authored in 1.0; others stay `PLANNED` with records |
| PR-09 | Agents bypass guardrails or approvals | Unsigned approval record, edit to protected path | Owner-only signed `ak approve`, protected paths, CI signature check (T4.7) |
| PR-08 | Security finding late in AK8 | Critical/high at T23.2 | Security reviewer runs per module from AK4; fix before 1.0 |

## 9. Deferred decisions

| ID | Decision | Due | Owner |
|---|---|---|---|
| DD-01 | Read-only PostgreSQL MCP server choice (OQ-01) | AK3 | Orchestrator → owner |
| DD-02 | Regional payment sandbox for the reference adapter (OQ-05) | AK5 | Owner |
| DD-03 | WAL-G vs pgBackRest | AK8 | Orchestrator (ADR) |
| DD-04 | Node 26 adoption (ADR-0003 review) | AK8 | Orchestrator (ADR) |
| DD-05 | Enabling any optional host adapter | Grok Build: AK3 (T3.7); others: when needed | Owner (ADR) |
| DD-06 | Which P2/P3 specialist skills to author after 1.0 | Post-1.0 | Owner |

## 10. Definition of "AK-Core 1.0 is ready"

- All `Must@R1`, `Must@R2` and `Must@1.0` requirements in `AK-CORE-SRS.md` are `VERIFIED` with evidence; `Should@1.0` items verified or explicitly deferred by ADR.
- All AK-Core gates (`AK-SPEC` … `AK-1.0`) passed; zero open blockers; zero critical/high security findings.
- All 30 kernel modules `VERIFIED` in the sandbox; enable/disable tested for every gated module.
- Registries valid (266/266 baseline IDs; no unresolved references; no unpinned tools; no `APPROVED` without evidence).
- Fresh-machine bootstrap within one working day demonstrated.
- The nine canonical documents consistent with the implementation; changelog and adoption guide published; `v1.0.0` tagged and signed.
- Document completion alone never counts as implementation completion.

## 11. Tracking and implementation truth

- GitHub Project board (source of truth for tasks), mirrored in `ai/TODO.md` for the current cycle; `ai/PROGRESS.json` milestones and gates; weekly cycle review with flow metrics; forecast range from week 4.

While AK-PREP runs, its status lives in `ai/prep/HANDOFF.md` and `ai/prep/EVIDENCE.md`; PREP-10 re-baselines the table below with evidence.

Implementation truth on 7 December 2026 (allowed values: `PLANNED | IMPLEMENTED | BACKEND-VERIFIED` (kernel modules only) `| VERIFIED | APPROVED | BLOCKED | NOT RUN`):

| Area | Status |
|---|---|
| Specification (nine documents) | IMPLEMENTED (committed in `7dfe25a`, 4 December 2026; APPROVED at `AK-SPEC`) |
| Repository | IMPLEMENTED (git with remote; `main` protected on 7 December 2026, evidence `ai/prep/evidence/branch-protection.txt`) |
| CLI | PLANNED |
| Kernel modules (30) | PLANNED |
| Skills (36 workflow, 266 specialist) | PLANNED |
| Agents / subagents | PLANNED |
| Hooks | IMPLEMENTED (bootstrap guardrails in `.claude/hooks/`; hook tests 186 passed on 7 December 2026, evidence `ai/prep/evidence/prep-01/hook-tests.txt`) |
| MCP configuration | IMPLEMENTED (`.mcp.json`: Playwright MCP pinned at 0.0.86) |
| Plugins | PLANNED |
| Generators | PLANNED |
| Validators | IMPLEMENTED (bootstrap only: `tooling/validators/check-references.mjs`, `tooling/validators/inventory.mjs`) |
| CI/CD | PLANNED |
| Evals | PLANNED |
| Sandbox apps | PLANNED |
| Production readiness | PLANNED |
