# AK-Core — Master Implementation Plan

| Field | Value |
|---|---|
| Document | `AK-Core-Master-Implementation-Plan.md` |
| Version | `3.0.5` (supersedes `3.0.4` of 23 December 2026; change request CR-046, AK Default 2.0 first, light working rules, one private copy. Version 3.0.4 came with CR-039, AK Default 2.0 beside phase B. Version 3.0.3 came with CR-037, B4.1 and B4.2 first, and CR-038, the early project, and the release bar of 1.0.1 that the owner decided in PD-096. Version 3.0.2 came with CR-035, version 3.0.1 with CR-030 and version 3.0.0 with CR-028; the number 3.1 stays reserved for the baseline of task B6) |
| Date | 25 December 2026 |
| Owner | Eng. Abdullah Khaled |
| Status | `PLANNED` — every task below is `PLANNED` until evidence exists. Version 3.0.0 is in force since 19 December 2026 (CR-028). Version 3.0.1 is in force since the owner merged the pull request that carries CR-030. Version 3.0.2 is in force on `main` once the owner merges the pull request that carries the text of CR-035. Version 3.0.3 is in force since the owner merged pull request 26, which carries the text of CR-037 and CR-038. Version 3.0.4 is in force since the owner merged pull request 27, which carries the text of CR-039. Version 3.0.5 is in force on `main` once the owner merges pull request A of the 2.0 branch, which carries the text of CR-046 |
| Inputs | `AK-CORE.md`, `AK-CORE-BRS.md`, `AK-CORE-PRD.md`, `AK-CORE-SRS.md`, `AK-CORE-TRD.md`, `AK-CORE-CATALOG.md`. Non-normative inputs: the R&D files `docs/research/AK-CORE-RD.md` and `docs/research/AK-CORE-RD-ROUND2.md` with their decision registers (decisions D-RD-001…D-RD-530 are `PROPOSED` until their change requests are approved, section 13), and the owner's direction of 19 December 2026 (section 0) |
| Driver | `AK-Core-Master-Prompt.md` → prompt `MP-ORCH` |
| Capacity | Owner full time (40+ h/week) + Claude Code (orchestrator) + Codex (independent review, delegated tasks); optional adapters only after verification. Agents run unattended between owner gates only after the isolation ADR is accepted (section 13, B5); until then runs are attended |
| Duration | Not committed in this version. Version 2.0.0 targeted **24 weeks** (range 22–26) from the start of AK0 to AK-Core `1.0.0`, with R1 at the end of week 9 and R2 at the end of week 14. The decided scope can no longer meet that window (D-RD-320, D-RD-413). The window of 22–26 weeks stays the recorded constraint in the BRS (CON-10) and in the other documents that state it, until the change request of checkpoint CP-5 amends them (MP-C-05 in section 19). Section 18 gives a labelled forecast; the committed duration is set at the owner checkpoint CP-5 (section 13). Until then the week numbers in sections 3, 4 and 6 are the 2.0.0 baseline, counted from the start of AK0. The pre-stage AK-PREP (sections 6 and 12–14) runs before week 0 and takes no plan week |

---

## Table of Contents

- [0. Program overview: the order of work until AK-Core is ready](#0-program-overview-the-order-of-work-until-ak-core-is-ready)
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
- [12. Phase A — Close-out before the build](#12-phase-a--close-out-before-the-build)
- [13. Phase B — Specification 3.0](#13-phase-b--specification-30)
- [14. Step 1b — Merge pipeline](#14-step-1b--merge-pipeline)
- [15. Phase C — The build, with the R&D work packages](#15-phase-c--the-build-with-the-rd-work-packages)
- [16. Phase A4 — AK Default 2.0](#16-phase-a4--ak-default-20)
- [17. Phase D — Ready for real projects](#17-phase-d--ready-for-real-projects)
- [18. Forecast and re-baseline](#18-forecast-and-re-baseline)
- [19. Plan-level conflicts, assumptions and open decisions](#19-plan-level-conflicts-assumptions-and-open-decisions)

## 0. Program overview: the order of work until AK-Core is ready

Version 3.0.0 turns the plan into a program plan. It follows the owner's direction of 19 December 2026 (03:21Z): tidy the repository first, then confirm the global agent settings, then close and publish AK Default, then set up and build AK-Core until it is ready to produce projects. Version 3.0.1 follows the owner's decisions of 20 December 2026: AK Default 2.0 is finished inside phase A, as phase A4 (PD-022), and phase B starts after it (PD-032). CR-039 replaces that order: 2.0 runs beside phase B (MP-D-06). Every recommendation in this plan is judged against the main goal: AK-Core is a machine that finishes and closes many projects at very high speed while keeping quality and cleanliness (owner rule D-RD-417).

Phase letters (A, B, C, D) are not the lane letters of section 4; a lane is always written "lane A", "lane B" or "lane C".

**Now (CR-046, MP-D-07, 25 December 2026).** Only AK Default 2.0, nine first skills, the light rules, the file order and the copy guide are worked on. The first project then starts from one private copy, and AK-Core is parked: phase B, the kernel and every later stage wait for the owner. The active plan is `ai/waves/ak-default-2.0-plan.md`. Where this document disagrees with CR-046, CR-046 wins.

This section is the map. Sections 12–19 hold the detail of the phases before the build and of the readiness proof. Sections 1–11 keep their numbers from version 2.0.0 and hold the build (AK0–AK9).

| Phase | Content | Runs in | Exit | Detail |
|---|---|---|---|---|
| A0 | Quiet tree: the open pull requests are merged, so the tidy does not collide with them. The agent-setup closing pull request (pull request 7) was merged on 19 December 2026 | AK-PREP | No open pull request touches a path that phase A1 moves or removes | 12.0 |
| A1 | Repository tidy: remove what is not needed, move what is misplaced, correct stale text, add the missing entry files | AK-PREP | Tidy acceptance list passes (12.1) | 12.1 |
| A2 | Global and project agent settings confirmed again on the tidy tree; the items left open when roadmap step 1 closed are settled | AK-PREP | Verification on the tidy tree passes and every leftover has a record (12.2) | 12.2 |
| A3 | AK Default 1.0.1 released and published | AK-PREP | Signed tag `ak-default-v1.0.1`, GitHub Release, design-system artifact synced (12.3) | 12.3 |
| A4 | AK Default 2.0 released and published; roadmap step 2 closed. Runs beside phase B and is not part of phase A (CR-039) | AK-PREP or later, before AK6 | Signed tag `ak-default-v2.0.0`, GitHub Release, design-system artifact synced (16) | 16 |
| S1b | Merge pipeline for the AK-Core repository: required checks, cross-model review check, bot merge | AK-PREP or later, before AK3 | The trial pull requests behave as specified for the mode that S1b.0 selects (14) | 14 |
| B | Specification 3.0: the 16 R&D change-request clusters, the document standards, the page-map prompt standards, the plan baseline | AK-PREP | Owner checkpoint CP-5; AK-PREP closed by PREP-10 (13) | 13 |
| C | Build: AK0 to AK9 | AK0–AK9 | Gates `AK-SPEC` … `AK-1.0` | 3–6, 15 |
| D | Proof that AK-Core is ready for real projects | From R1 to after `AK-1.0` | Readiness list RP-01…RP-16 with evidence and the owner's closing record (17) | 7, 17 |

```text
A0 quiet tree → A1 tidy → A2 settings → A3 AK Default 1.0.1 → B specification 3.0 → CP-5 → AK0 … AK5 → AK6 … AK9 → AK-1.0 → D → first projects
                                                                 A4 AK Default 2.0 (beside B and the build) ↗ before AK6
                                          S1b merge pipeline (starts when A2 is closed and batch 1 of B is approved)
```

Rules that hold in every phase:

1. **Order.** A0 → A1 → A2 → A3 → B is sequential (owner direction, PD-136). Track A4 (AK Default 2.0) runs beside B and the build and must be released before AK6; when both need the same people or agents, B goes first (CR-039). Phase A keeps open work that does not hold B back: the early starter batch, the AI setup, the team tools and the check of the old backup; its closure report (A4.7) is signed off before CP-5. Four tasks and one small batch are exceptions. B4.1 and B4.2 (the document standards and the Page Map standard) come first, beside phase A (CR-037); the order, the entry conditions and the gates of all other tasks stay as they are. The early starter batch (12.4, CR-035) runs after the release of AK Default 1.0.1. A2.5 (leaked token, signing key) waits for nothing and is the first owner step of phase A. A4.0 (the decision on CR-030 and the merge of the option that the owner chooses) comes right after pull request 1 of the tidy, before A1.6: it changes the rules of tasks in A1, A2 and A3. The tasks done before it (A0.4, A1.3 to A1.5b) rest on the owner decisions PD-024, PD-026 and PD-029; A1.4 closes only after it. S1b and B may overlap each other. C starts only after CP-5 and PREP-10. S1b is not an entry criterion of AK0; it must be live before AK3, and until it is live the owner merges.
2. **Named owner stops.** The owner decides at the stops named in each phase (rows with executor `OW`) and nowhere else. Every stop comes with a review brief of one screen in the format of D-RD-471: what changed in three lines, what was verified with evidence, three to seven points that need the owner's eye, the risks, and the options with the recommendation first (D-RD-421).
3. **Pull requests.** Each phase delivers through small pull requests. The owner is told at once when a pull request waits for review (D-RD-528). Until S1b is live, the owner merges; agents never merge, approve a gate or push to `main`.
4. **Status.** `STATUS.md` and `ai/HANDOFF.md` are updated once per batch, at most ten lines (CR-046, rule 8).
5. **R&D decisions are inputs, not rules.** The decisions D-RD-001…D-RD-530 stay `PROPOSED` until the change request that carries them is approved (phase B). Where this plan cites one, the citation shows where the work comes from; it does not make the decision normative. One change request comes before phase B: CR-031 (A4.1) adopts the decisions it lists, for the design system only.
6. **Estimates.** Every number of days or weeks in sections 12–18 is an estimate labelled `INFERENCE` unless a measurement is cited. The committed duration is set at CP-5 (section 18).

Owner decisions already taken for this plan (19 to 23 December 2026; recorded in `ai/DECISIONS.md` as PD-018 to PD-020, PD-022, PD-031, PD-032, PD-096, PD-113, PD-126, PD-127, PD-136, PD-138 and PD-139; 25 December 2026: PD-148 to PD-155):

| ID | Decision | Answer | Effect |
|---|---|---|---|
| MP-D-01 | When AK Default 2.0 is done relative to the build (card answered 03:34Z) | 1.0.1 now; 2.0 as a parallel track, released before the design and frontend stages | **Replaced on 20 December 2026 by MP-D-03** |
| MP-D-02 | When the 16 R&D change-request clusters are approved (card answered 03:35Z) | All of them before the build starts. The card named four batches with an exact review brief each; the content of the batches (13.2) is this plan's proposal | Section 13; DD-08 closed |
| MP-D-03 | When AK Default 2.0 is done (PD-022, replaces MP-D-01 and PD-019) | Inside phase A, after 1.0.1, up to the signed tag `ak-default-v2.0.0`, with K-08 and the fonts. The design pipeline and the pages of AK6 stay outside phase A | **Replaced by MP-D-06** |
| MP-D-04 | Release bar of AK Default 1.0.1 (PD-096, replaces PD-031) | No blocker or major finding open; accessibility and right-to-left findings are fixed now. One exception: the known issue PRB-DS-266 on a very low screen, which closes before the gate of 2.0 (PD-113, PD-122). Review rounds follow PD-136 | Section 12.3; DD-12 closed |
| MP-D-05 | When phase B starts, and when a client project may start (PD-032; the start of phase B is **replaced by MP-D-06**) | Phase B after A4 closes. No client project before all 30 modules, release 1.0 and phase D are finished. One exception, for one project, the early project of CR-038: it is planned now and built in parallel with AK-Core, in a private copy. **The copy is replaced by MP-D-07:** it is made once, after 2.0, with no upstream sync, and what AK-Core lacks is built in the copy | Sections 13 and 17 |
| MP-D-06 | When AK Default 2.0 is done and when phase B starts (PD-136, point 6; CR-039; approved in PD-138; replaces MP-D-03 and the start of phase B in MP-D-05) | 2.0 leaves phase A and runs beside phase B. Phase B starts after 1.0.1. AK6 still needs 2.0. **The start of phase B is replaced by MP-D-07** | Sections 0, 13 and 16; DD-07 |
| MP-D-07 | What is worked on now, and how the first project starts (PD-148 to PD-155; CR-046) | AK Default 2.0 at once, then one private copy without upstream sync, then AK-Core is parked. Phase B and the kernel wait for a new decision of the owner. The ten rules of CR-046 replace older order, team, review, test and effort rules | Sections 0, 1, 13, 16 and 17 |

## 1. How this plan works

- **Cycles:** one cycle = one week (`AK-CORE.md` Part 6.6). Monday: cycle plan in Claude Code (≤ 15 lines); daily: automated stand-up in `ai/CURRENT-STATE.md`; Friday: cycle review + retro (P26) + phase summary when a gate closes.
- **Task IDs:** `T<week>.<n>` (`T0.n` for AK0). Each task lists executor, independent reviewer, output and acceptance (with requirement IDs). Tasks become GitHub issues (P23).
- **Agent-sized tasks:** ≤ 1 day of agent work, one worktree, one PR. Larger rows below are epics that the Orchestrator slices (SPIDR) at cycle planning.
- **Parallelism:** at most 4 writers and 10 agents at once, Codex included, each writer in its own worktree, and one integrator (CR-046, rule 7). Independent modules run in parallel; anything touching shared foundations (contracts, tokens, lockfile, migrations, generators) runs sequentially with one owner.
- **Writer ≠ reviewer:** every change is in one review per batch, by the model that did not write it; high-risk work gets two reviewers; one fix pass, then only the blockers are checked again (CR-046, rule 5).
- **Evidence:** every gate writes records to `ai/evidence/` (before `ak evidence add` exists at T4.2: `ai/evidence-staging/`; during AK-PREP: `ai/prep/evidence/`); nothing is "done" without it. Small work needs no evidence file: the command and its result in the pull request are enough (CR-046, rule 8).
- **If behind:** cut scope inside the week (polish, stretch) before moving a gate; never skip a gate. From week 4, re-forecast every Friday with Monte Carlo; if the 85% forecast for 1.0 exceeds week 26, the owner re-decides scope at the next gate (RK-01).
- **Effort ranges** are honest estimates for one owner with agents; they are not promises.
- **Version 3.0.0:** the work before week 0 is organised in phases (section 0). The week numbers, the date rules in "If behind" and the effort ranges of sections 3–7.1 are the 2.0.0 baseline until CP-5 replaces them (section 18). Section 15 adds four build rules: stage-entry re-plan, internal reference project, spikes first, run mode.

## 2. Work types and roles

| Work type | Who | Examples |
|---|---|---|
| Human | Owner | Approvals, taste (brand, design direction), credentials, sudo installs, Claude Design runs, final decisions |
| Orchestrator | Claude Code main session | Planning, slicing, delegation, integration, state, phase summaries, gate runs |
| Implementation agent | Claude subagents (`backend-builder`, `frontend-builder`, `test-engineer`…) or Codex tasks, each in a worktree | Modules, tools, tests |
| Independent review | Codex (`run-codex-review.sh`) or Claude reviewer subagent when Codex authored | Every significant PR, every gate |
| Automated CI | GitHub Actions | Lint, typecheck, tests, scans, SBOM/signing, catalog and registry checks |

Default reviewer column below: **Codex** unless stated. "Exec" values: `CC` = Claude Code main session; `CC/<subagent>` = Claude subagent in a worktree; `CX` = Codex task in a worktree; `OW` = owner. Whatever the column says, a change to a path in `.claude/hooks/protected-paths.conf` is drafted by the agent and applied by the owner.

## 3. Milestones and releases

The milestones before week 0 are the phase exits of section 0. The week numbers below are the 2.0.0 baseline, counted from the start of AK0; CP-5 regenerates them.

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

Parallel lanes (at most 4 writers, CR-046):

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
| D0.2 | GitHub repository `ak-core` created as a **template repository** (public by the owner's choice D-RD-444, with the safeguards of D-RD-477; version 2.0.0 said private, MP-C-06); fine-grained token for GitHub MCP (read-only, repo-scoped); a dedicated approval signing key (hardware key or passphrase-protected, separate from commit signing) | Repo exists, template flag on; approval public key ready for `governance/approvers.allowed_signers` |
| D0.3 | Small VPS for AK-Core staging (4 vCPU / 8 GB) and a test domain on Cloudflare | SSH key access; DNS active (needed by week 22) |
| D0.4 | Free/sandbox accounts: Sentry, Cloudflare R2 (or local MinIO), Stripe test mode, one regional payment sandbox (OQ-05), Mailpit locally. Phase B (CR-RD-16) proposes the Paymob and Kashier sandboxes as the first two gateways (D-RD-507) | Credentials in a password manager, never in files |
| D0.4b | Identity and mobile accounts (needed by week 7 and week 20): Google Cloud OAuth client (test), Expo account, Firebase project (FCM), Apple Developer Program (Sign in with Apple, APNs, iOS builds; optional: without it the iOS items become `Should@1.0` and are verified after 1.0), Meta WhatsApp Business test number (optional; SMS/email channels cover OTP otherwise) | Test credentials stored in the password manager; the iOS route recorded (EAS Build of the sandbox app only, by ADR under SEC-04, or deferred) |
| D0.5 | Repository `ak-core` holds the nine canonical documents (it exists before AK-PREP; AK-PREP restructures it per `AK-CORE.md` 3.1) | Documents present at the places that 3.1 names |
| D0.6 | Before 14 Dec 2026: download any standalone Claude Design projects you need as ZIP and move design systems with "Move to Claude" | Archives stored locally; per archive the sha256 and file count recorded and checked against its file list (AK-CORE 14.1.1). The date has passed; A2.6 confirms whether the archives exist |
| D0.7 | Open VS Code in the folder, start Claude Code and run the owner's AK-PREP prompt (`docs/handoffs/PROMPT-claude-code-AK-PREP.md`); after AK-PREP closes, paste `MP-ORCH` from `AK-Core-Master-Prompt.md` | AK-PREP closed (`ai/prep/HANDOFF.md`), then AK0 begins |

## 6. Stages AK0–AK9

### AK-PREP — Repository Preparation (pre-stage, before week 0)

AK-PREP is a pre-stage (owner decision D-01). It takes no plan week, so R1 (week 9), R2 (week 14) and 1.0 (week 24) keep their week numbers. Its tasks use IDs `PREP-nn` (not `T<week>.<n>`). It has no AK gate: the owner decides at checkpoints CP-1…CP-4. Its state lives in `ai/prep/` (`HANDOFF.md`, `DECISIONS.md`, `EVIDENCE.md`, `evidence/`, `reviews/`) until AK-PREP closes.

Since version 3.0.0 the remaining AK-PREP work is organised as phases (A0–A3 in 3.0.0; A4 added in 3.0.1), S1b and B (sections 12–14 and 16), with task IDs of their own beside `PREP-nn` and one more owner checkpoint, CP-5 (section 13); see MP-C-09 in section 19. PREP-07 to PREP-09 ran for AK Default 1.0.0 (released on 14 December 2026); checkpoint CP-4 is still open for the signing key (BLK-002). PREP-10 has not run; it is task B8 and closes AK-PREP.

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
| Entry criteria | Documents delivered; decision baseline D1–D11, T1–T11 approved (done 2026-12-03); AK-PREP closed (`ai/PROGRESS.json` has `akBuild.stage = "AK0"`); specification 3.0 and the plan baseline accepted at CP-5 (section 13); the isolation ADR for unattended runs decided (B5) |
| Inputs | Nine files; blueprint; validation report; independent review report |
| Deliverables | Signed BRS/PRD/SRS/TRD; `ai/APPROVALS.md` entry `AK-SPEC`; dispositioned review findings |
| Dependencies | None |
| Owner / executor / reviewer | Owner / CC / Codex |
| DoR / DoD | DoR: all files present and parse. DoD: owner approval recorded; no open blocker finding |
| Tests / gates / evidence | Markdown/JSON/YAML parse, link check, ID cross-check (validation report) / `AK-SPEC` / `ai/evidence-staging/AK-SPEC/` (imported to `ai/evidence/AK-SPEC/` at T4.2) |
| Risks | Owner review time (mitigation: decision note per document) |
| Effort | 1–3 days |
| Exit | `AK-SPEC` passed |
| Rollback | Revise documents through change control |

| ID | Task | Exec | Output | Acceptance |
|---|---|---|---|---|
| T0.1 | Re-run document validation (structure, anchors, JSON/YAML, ID references) with the AK-PREP checkers (`tooling/validators/check-references.mjs`); reuse the AK-PREP briefs where the documents did not change | CC | Validation report | Zero errors |
| T0.2 | Codex adversarial review of the full package (P21) as a review pack: `tooling/review/review.mjs pack`, then `tooling/agents/run-codex-review.sh pack <pack-dir>` | CX | Findings JSON in `ai/reviews/` | Every finding dispositioned |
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
| T2.3 | Threat models: engineering agents & MCP (`AK-CORE.md` 19.9; includes the threat note on Context7 from ES.1, if there is one), supply chain, design-export intake | CC/security-reviewer | `docs/security/` | Codex review |
| T2.4 | JSON Schemas (Appendix A list, 16) + fixtures | CC/subagent, or CX through `tooling/agents/run-codex-task.sh` (built in AK-PREP PREP-06; worktree, never merges) | `agent-kit/schemas/` | Valid/invalid fixtures behave (DR-01…09); independent review through `tooling/agents/run-codex-review.sh` |
| T2.5 | Gate definitions incl. two-track rules | CC drafts, OW applies (`governance/` is a protected path) | `governance/gates/` | Parse; FR-028 cases listed |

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
| T3.2 | Replace the AK-PREP bootstrap edition with the governed `AGENTS.md` (canonical) + `CLAUDE.md` (imports `@AGENTS.md`) + `.claude/settings.json` + rules | CC drafts, OW applies the protected files (`AGENTS.md`, `CLAUDE.md`, `.claude/settings.json`) | Files | FR-160; NFR-15 limits met |
| T3.3 | Verify and harden the hooks installed in AK-PREP (`guard-bash`, `guard-paths`, `session-start`, `stop-progress`, `checkpoint`, `format-and-check`) and their tests; add what is missing | CC drafts, OW applies (`.claude/hooks/` is a protected path) | `.claude/hooks/` | FR-161…165; ACC-07 |
| T3.4 | CI `pr.yml`: install, lint, typecheck, unit, Semgrep, gitleaks, audit, Trivy, catalog/registry checks; Actions pinned by SHA; Renovate | CC drafts, OW applies (`.github/workflows/` is a protected path) | Workflows | FR-027, FR-180, FR-182 |
| T3.5 | Supply chain on a sample image: Syft SBOM, cosign keyless signature, provenance attestation (deploy-time verification follows in T22.2) | CC drafts, OW applies (protected path) | Workflow jobs | FR-181 |
| T3.6 | Generate `agent-kit/prompts/21-INDEPENDENT-REVIEW.md` from the Master Prompt; verify and harden the Codex adapters built in AK-PREP (`run-codex-review.sh` with its one form, a review pack of `tooling/review/` and its findings schema, mktemp, delimited data, read-only sandbox; `run-codex-task.sh`; profiles in `tooling/codex/`); second-reviewer rule for high-risk diffs | CC | `tooling/agents/`, `agent-kit/prompts/` | ACC-08; FR-166 |
| T3.7 | Grok Build enablement ADR (owner decision D-12; decision D6): verify CLI name, flags, plan and data policy from official sources (the rename date and the CLI `grok` are ASSUMPTIONS until then, CR-014); the ADR enables the adapter or keeps it disabled; `run-grok-task.sh` stays disabled until the ADR is accepted | CC/architect + OW | ADR in `docs/adr/`; `tooling/agents/README.md` | Owner decision recorded; Codex review without blockers |
| T4.1 | CLI core: `doctor` (+ `--write-mcp`), `state` (+ `--recover`), `gate`, `approve` | CC/backend-builder | `tooling/ak-cli` | FR-007, 008, 009, 012, 015, 016; ACC-18 |
| T4.2 | Gate engine + `ak evidence add` (sole evidence writer; imports `ai/evidence-staging/` from AK0–AK3 and `ai/prep/evidence/` with `ai/prep/EVIDENCE.md` from AK-PREP, keeping original timestamps and checksums) + PROGRESS updater with two-track rules | CC/backend-builder | Gate engine, CLI | FR-012, FR-028, FR-029; ACC-16 |
| T4.3 | Validators: schemas, traceability, forbidden words, drift framework | CX | `tooling/validators` | FR-021; seeded orphans fail |
| T4.4 | Catalog import from `AK-CORE-CATALOG.md` → `agent-kit/catalogs/**`; `baseline-266.txt`; `catalog:validate/report/render`; registry pin check | CX | `agent-kit/catalogs/`, validator | FR-014, 170, 171; ACC-14, ACC-15 |
| T4.5 | `agent-kit/skills/` scaffolding; `ak skills:sync` (Claude + Codex projections, manifest, `--check`) | CC | Sync tool | FR-013; ACC-13 |
| T4.6 | P0 workflow skills `ak`, `ak-review`, `ak-decision`, `ak-backlog` with trigger evals: full edition, from the early edition of ES.2 where one was accepted, moved to the canonical folder and projected by T4.5 | CC | `agent-kit/skills/workflow/` | Evals behave |
| T4.7 | Owner-only `ak approve` (TTY, dedicated approval key separate from commit signing, `governance/approvers.allowed_signers`) + CI check of record signatures; `CODEOWNERS` + branch protection for guardrail paths; guardrail self-protection tests (settings, hooks, approvals, evidence paths) | CC + OW | CLI, CI job | FR-012, FR-162; ACC-07 |
| T4.8 | MCP stage 1 (GitHub read-only, Playwright pinned, Serena) + context stage 1 (TS LSP plugin; Context7: taken over only if ES.1 passed and the running version is the one that ES.1 checked; in every other case, also when it is still installed, all ten adoption checks run here. Its dependencies are locked at the latest here and the running server is shown to use the lock, or it is switched off); registry entries `TRIAL` | OW + CC | `.mcp.json` rendered, registry | `claude mcp list` connected; FR-171, FR-172 |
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
| T5.6 | Templates (Part 5, Appendix D, skill templates) and the remaining prompt files (all except P21) generated from the Master Prompt | CC/doc-keeper | `agent-kit/templates/`, `agent-kit/prompts/` | FR-020; lint; prompt-refs validator |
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
| T9.4 | Workflow skills `ak-bootstrap`, `ak-data-model`, `ak-backend-module`, `ak-api-contract`, `ak-verify-backend`; subagents `architect`, `db-architect`, `backend-builder`, `test-engineer`, `security-reviewer` | CC | `agent-kit/skills/`, `.claude/agents/` | Trigger evals |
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

Entry adds in version 3.0.1: AK Default 2.0 released (section 16, owner decision MP-D-06). Track A4 runs beside phase B and the build, so this entry can hold AK6 back (risk PR-17).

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
| Entry | `AK-DESIGN` passed; the approval records `BACKEND_REVIEWED` and `DESIGN_APPROVED` exist for the sandbox before T18.1 writes the frontend plan (`AK-CORE.md` 2.2) |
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
| T20.3 | Market profiles eg, sa, ae, eu, uk (sourced, dated, machine part) + `ak compliance` | CC (web research) → CX | `agent-kit/markets/` | FR-220/221 |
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
| T22.2 | `main.yml` deploy with signature/provenance verification; `release.yml` with environment approval and auto-rollback | CC/release-manager drafts, OW applies (protected path) | workflows | FR-185, FR-201/202; ACC-09 |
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

Version 3.0.0 note: the numbers in this section describe the 2.0.0 baseline; section 18 holds the forecast with the R&D work packages. The minimum-acceptance rule and the descoping order stay in force.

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
| PR-08 | Security finding late in AK8 | Critical/high at T23.2 | Security reviewer runs per module from AK4; fix before 1.0 |
| PR-09 | Agents bypass guardrails or approvals | Unsigned approval record, edit to protected path | Owner-only signed `ak approve`, protected paths, CI signature check (T4.7) |
| PR-10 | The first client project moves far beyond the 2.0.0 date, against the main goal of speed | CP-5 forecast above the range the owner accepts (section 18) | Owner decides at CP-5: keep, descope by 7.1 and the ranked list, or stage the release; the internal reference project proves the kernel from R1 |
| PR-11 | Owner review becomes the bottleneck (three review batches in phase A4, about 16 change requests in phase B, then every gate) | A review brief waits longer than one working day | One-screen briefs; batches of at most six clusters; S1b removes routine merges from the owner |
| PR-12 | The tidy breaks references, guards or history | Reference checker or hook tests fail after a move; a guard points at a missing path | `git mv` only, one commit per move group, the five path lists change together, parity check A2.2, baseline manifest A1.1 for rollback |
| PR-13 | Specification and R&D drift apart while the 440 decisions stay `PROPOSED` | Work starts from an R&D decision that has no approved change request | Rule 5 of section 0; phase B before AK0 (MP-D-02) |
| PR-14 | Subscription limits stop unattended streams | Runs pause on usage limits more than once a week | Fewer streams; wait rule of D-RD-112; forecast recomputed (MP-A-03) |
| PR-15 | Payment vendor behaviour differs from the documentation read so far (F-21, F-22 are `PARTIALLY_VERIFIED`) | Conformance tests fail in a vendor sandbox | B0.1 reads the full vendor documentation; sandbox accounts before T13.3; adapters behind one payment interface |
| PR-16 | The merge pipeline on a public repository is abused or weakens itself (forged review, edited check, fork pull request) | A negative trial of S1b.6 merges, or a check changes without the owner | Review check posted by the reviewer's own identity; checks and guardrails on the hold list; no secrets for forks; kill switch (section 14) |
| PR-17 | Track A4 is not released when AK6 is due, so AK6 waits | At the entry of AK4 fewer than two of the three batches of A4.3 are approved, or a batch takes longer than its estimate | The owner sees the estimate before the build of 2.0 starts and may reduce the scope at A4.1; a batch that runs over is reported at once with options |
| PR-18 | A phase B decision contradicts AK Default 2.0, which is built at the same time | A cluster (CR-RD-06 mobile, CR-RD-11 motion, CR-RD-14 page map) is decided differently from the assumption in CR-031 | CR-031 lists each assumption with its trigger; before the release of 2.0 the affected batch is corrected, also when the owner has approved it already; then its reviews, its approval and the checks of the candidate are repeated. After the release a 2.x change request follows, never a silent edit |

## 9. Deferred decisions

| ID | Decision | Due | Owner |
|---|---|---|---|
| DD-01 | Read-only PostgreSQL MCP server choice (OQ-01) | AK3 | Orchestrator → owner |
| DD-02 | Regional payment sandbox for the reference adapter (OQ-05) | AK5 | Owner |
| DD-03 | WAL-G vs pgBackRest | AK8 | Orchestrator (ADR) |
| DD-04 | Node 26 adoption (ADR-0003 review) | AK8 | Orchestrator (ADR) |
| DD-05 | Enabling any optional host adapter | Grok Build: AK3 (T3.7); others: when needed | Owner (ADR) |
| DD-06 | Which P2/P3 specialist skills to author after 1.0 | Post-1.0 | Owner |
| DD-07 | When AK Default 2.0 is done relative to the build | Closed again (MP-D-06, CR-039): 1.0.1 inside phase A, 2.0 beside phase B and before AK6. Replaces MP-D-03 (2.0 inside phase A) | Owner |
| DD-08 | When the 16 R&D change-request clusters are approved | Closed 19 December 2026 (MP-D-02): all before the build starts | Owner |
| DD-09 | Committed duration and scope of 1.0 from the sized forecast | CP-5 (B7) | Owner |
| DD-10 | Structure option of CR-029: all moves now with the split of `AK-CORE.md` (recommended), moves now and the split at AK0, or no moves before AK0 | A1.7 | Owner |
| DD-11 | Isolation of unattended runs (CR-SD-09 4.2b) | B5, before AK0 | Owner (ADR) |
| DD-12 | Release bar of AK Default 1.0.1 | Closed again 22 December 2026: the bar of MP-D-04 | Owner |

## 10. Definition of "AK-Core 1.0 is ready"

- All `Must@R1`, `Must@R2` and `Must@1.0` requirements in `AK-CORE-SRS.md` are `VERIFIED` with evidence; `Should@1.0` items verified or explicitly deferred by ADR.
- All AK-Core gates (`AK-SPEC` … `AK-1.0`) passed; zero open blockers; zero critical/high security findings.
- All 30 kernel modules `VERIFIED` in the sandbox; enable/disable tested for every gated module.
- Registries valid (266/266 baseline IDs; no unresolved references; no unpinned tools; no `APPROVED` without evidence).
- Fresh-machine bootstrap within one working day demonstrated.
- The nine canonical documents consistent with the implementation; changelog and adoption guide published; `v1.0.0` tagged and signed.
- Document completion alone never counts as implementation completion.

Readiness for real projects is a wider claim than release readiness; section 17 defines it.

## 11. Tracking and implementation truth

- GitHub Project board (source of truth for tasks), mirrored in `ai/TODO.md` for the current cycle; `ai/PROGRESS.json` milestones and gates; weekly cycle review with flow metrics; forecast range from week 4.

While AK-PREP runs, its status lives in `ai/prep/HANDOFF.md` and `ai/prep/EVIDENCE.md`; PREP-10 re-baselines the table below with evidence.

Implementation truth on 19 December 2026 (rows without a newer date are unchanged since 7 December 2026; allowed values: `PLANNED | IMPLEMENTED | BACKEND-VERIFIED` (kernel modules only) `| VERIFIED | APPROVED | BLOCKED | NOT RUN`):

| Area | Status |
|---|---|
| Specification (nine documents) | IMPLEMENTED (committed in `7dfe25a`, 4 December 2026; the approved change requests of CP-2 applied on 8 December 2026, `docs/change-requests/INDEX.md`; APPROVED at `AK-SPEC`) |
| R&D (master file, round-2 supplement, three decision registers, 30 research files) | IMPLEMENTED as documents; every decision is `PROPOSED` until its change request is approved (section 13) |
| Master plan | IMPLEMENTED as a document: version 3.0.5, carried by CR-046, CR-028, CR-030, CR-035, CR-037, CR-038 and CR-039 |
| Agent setup (global and project, Claude Code and Codex) | IMPLEMENTED; roadmap step 1 closed by pull request 7 on 19 December 2026 after Codex rounds 3 to 6; real unattended runs locked (CR-SD-09 4.2b); confirmation on the tidy tree PLANNED (section 12.2) |
| AK Default design system | IMPLEMENTED: 1.0.0 released on 14 December 2026 (tag `ak-default-v1.0.0`) and 1.0.1 on 25 December 2026 (tag `ak-default-v1.0.1`). PLANNED: 2.0 (sections 12.3 and 16) |
| Repository | IMPLEMENTED (git with remote; `main` protected on 7 December 2026, evidence `ai/prep/evidence/branch-protection.txt`; public; tidy PLANNED, section 12.1) |
| CLI | PLANNED |
| Kernel modules (30) | PLANNED |
| Skills (36 workflow, 273 specialist) | The 36 workflow skills and the P0 and P1 specialist skills are written; see `AK-CORE-CATALOG.md` 1.7 |
| Agents / subagents | PLANNED |
| Hooks | IMPLEMENTED (bootstrap guardrails in `.claude/hooks/`; hook tests 186 passed on 7 December 2026, evidence `ai/prep/evidence/prep-01/hook-tests.txt`) |
| MCP configuration | IMPLEMENTED (`.mcp.json`: Playwright MCP pinned at 0.0.86) |
| Plugins | PLANNED |
| Generators | PLANNED |
| Validators | IMPLEMENTED (bootstrap only: `tooling/validators/check-references.mjs`, `tooling/validators/inventory.mjs`, `tooling/validators/scan-secrets.mjs`) |
| CI/CD | PLANNED (no workflow exists; first workflows in S1b, section 14) |
| Evals | PLANNED |
| Sandbox apps | PLANNED |
| Production readiness | PLANNED |

## 12. Phase A — Close-out before the build

Phase A is the remainder of the owner roadmap steps 1 and 2 (`ai/prep/HANDOFF.md`), in the order the owner set on 19 December 2026 (PD-018). AK Default 2.0 (A4, section 16) is no longer part of it (CR-039). All of it runs inside the pre-stage AK-PREP. Task IDs are `A<step>.<n>`; they are additional to the `PREP-nn` series (MP-C-09). Executors use the codes of section 2.

### 12.0 A0 — Quiet tree

| ID | Task | Exec | Output | Acceptance |
|---|---|---|---|---|
| A0.1 | Merge the pull request that carries this plan and the `STATUS.md` refresh | OW | Merge commit on `main` | `main` holds plan version 3.0.0 |
| A0.2 | Close the agent-setup review rounds with the closing pull request from the setup branch (`ai/prep/setup-redesign/HANDOFF.md`, latest "Update"). Done on 19 December 2026 03:41Z: the owner merged pull request 7 (`d7fcd73`), which closes roadmap step 1 | OW | Merge commit on `main` | The setup branch has no commit that is missing on `main` |
| A0.3 | Confirm that no open pull request or unmerged branch touches a path that A1 moves or removes | CC | List of open pull requests and branches | The list is empty, or every entry is rebased after A1 by its owner thread |
| A0.4 | Independent Codex review of this plan and of the R&D files, before A1.3 (PD-024; replaces B0.2) | CX, CC triages | Review files and a triage record under `ai/prep/reviews/` | No blocker open: a blocker is fixed, or rejected with evidence, before A1.3. Every other finding is fixed, rejected with evidence, or handed to a named change request or task |

### 12.1 A1 — Repository tidy

**Goal.** Every tracked file is needed, sits where the agreed structure puts it, and says what is true today. The tidy runs in two pull requests, because the two halves stand on different authority.

**Authority.** The normative layout today is `AK-CORE.md` 3.1. The R&D decided a different target (round R2-23, D-RD-364…D-RD-377), which is `PROPOSED`. So:

- **Pull request 1, safe tidy:** removals, banners, corrections of stale text and additions. Nothing in it contradicts 3.1, so it needs no change request. Removing a tracked file needs an owner approval record: the owner approves the removal list before anything is removed (A1.3), and the approval is written as a `PD` entry in `ai/DECISIONS.md`.
- **Pull request 2, structure moves:** every move that changes 3.1 waits for a structure change request (CR-029, alias CR-RD-13 part 1) and the owner's decision on it (see MP-C-01 in section 19).

**Inventory on 19 December 2026** (measured with `git ls-files` at commit `f1f06e3`; VERIFIED by count, classification is INFERENCE): 1,465 tracked files, about 13.4 MB. `ai/prep/` holds 721 files, of which 654 are evidence; `design/ak-default/` 535; `docs/` 70; `tooling/` 90.

| ID | Task | Exec | Output | Acceptance |
|---|---|---|---|---|
| A1.1 | Baseline: record the commit, the file count, the size and a sha256 manifest of the tracked tree | CC | `ai/prep/evidence/tidy/baseline-manifest.txt` | `sha256sum -c` passes on the manifest |
| A1.2 | Removal list. One row per path: sha256, class, reason, and the result of a search for the path in every tracked file (evidence and `design/` included). Classes: (a) duplicate evidence copies where an identical-hash copy stays (109 files, about 624 KB, counted on 19 December 2026; the approved list holds 31 of them, because the others are cited or are evidence themselves, PD-029); (b) patches that are already applied (`git apply --check -R` passes, for example `ai/prep/setup-redesign/CR-SD-09-owner-2.patch`). Not removable, they get a "historical record" banner instead: dated snapshots that records cite (`ai/prep/REFERENCE-GRAPH.json`, `ai/prep/inventory.json`, `ai/prep/inventory-files.md`) and one-off scripts that evidence cites (`tooling/validators/restructure-prep04.sh`) | CC | `ai/prep/evidence/tidy/removal-list.md` | Every row has a hash and a reason; no path under `design/ak-default/`; a path is listed only when no tracked file cites it, or when every citing file may be edited in A1 and the citation is updated in the same commit (the tidy records and the stored review files named in A1.4 do not count as citations, here and there); a duplicate is listed only when its identical copy stays and the manifest records the old path; files whose state is unclear (`CR-SD-05-owner.patch`, `CR-SD-09-owner.patch`, `ai/prep/briefs/`) are listed as owner questions, not as removals |
| A1.3 | Owner approval of the removal list, as a decision card with the list attached | OW | `PD` entry | Approval recorded before any file is removed |
| A1.4 | Safe tidy, pull request 1: apply the approved removal list; put a "historical record" banner on the pre-change inventories, the dated snapshots and the executed migration map; correct stale statements in files that are not protected (`readme.md` lines on "nothing exists as code", the `/ak` skill, the private repository and the passed date; `CHANGELOG.md`; `ai/prep/HANDOFF.md` "Done" and "Next"). Raw logs are not compressed here: compression changes `file:line` citations and follows the evidence-index rule of CR-RD-13 part 2 (D-RD-376) | CC | Pull request 1 | `node tooling/validators/check-references.mjs`: 0 broken links, no more unresolved ID references than before, and `backtickPathsMissing` does not rise; a search over all tracked files finds no remaining citation of a removed path outside the tidy records (`baseline-manifest.txt`, `removal-list.md` and the check log in `ai/prep/evidence/tidy/`) and the stored review files in `ai/prep/reviews/`, which must keep the paths; hook tests pass; the files under `design/ak-default/` are byte-identical (`cd design/ak-default && sha256sum -c SHA256SUMS`) |
| A1.5 | Additions that need no move (D-RD-366, first half): a README for every folder at depth 2 or less that lacks one (23 of 26 today), except protected and tool-loaded folders (`.claude/`, `.codex/`, `.github/`), `docs/README.md` as the index of `docs/`, an index and register for the research files, the root files that 3.1 already names and that are missing (`VERSION`, `SECURITY.md`) | CC | Same pull request | Each README states purpose, owner, what belongs and what does not; `VERSION` and `SECURITY.md` content is reviewed by the independent reviewer |
| A1.5b | Secret-scan script without dependencies, run before every pull request until gitleaks replaces it at T3.4 (PD-026) | CC | `tooling/validators/scan-secrets.mjs` with tests | It finds every fake secret of the tests, never prints a value, and reports nothing on the tree |
| A1.6 | Draft the structure change request CR-029 (alias CR-RD-13 part 1): the target tree, a move map with exactly one target for every tracked file that moves, the split map of `AK-CORE.md` by Part, the `README.md` name, the new 3.1 text, the updates of the five path lists that must change together (`.github/CODEOWNERS`, `.claude/hooks/protected-paths.conf`, `.markdownlint-cli2.jsonc`, `.gitignore`, the deny rules in `.claude/settings.json`), and a table that maps old citations (`AK-CORE.md` Part and line) to the new files. Options inside the change request: (a) all moves now including the split of `AK-CORE.md` (recommended: the 16 clusters of phase B are then written against small files); (b) all moves now, the split at AK0; (c) no moves before AK0 (D-RD-366 as recorded) | CC | `docs/change-requests/CR-029-*.md`, move map | Independent review passes; every moved path has one target; nothing under `design/ak-default/` moves; the change request lists every edit to a protected path as an owner-applied patch |
| A1.7 | Owner decision on CR-029, with a review brief | OW | `PD` entry | Decision recorded with the chosen option |
| A1.8 | Structure moves, pull request 2: `git mv` only, one commit per move group, references updated in the same commit; the owner applies the prepared patch for the protected paths (`AGENTS.md`, `CLAUDE.md`, `.claude/settings*.json`, `.claude/hooks/`, `.github/CODEOWNERS`) | CC + OW | Pull request 2 | 0 broken links; hook tests pass; `git log --follow` shows the history of each moved specification file; no guard points at a path that does not exist |
| A1.9 | Result record: counts and size before and after, the list of what moved and what was removed, `STATUS.md` updated | CC | `ai/prep/evidence/tidy/result.md` | Files before − files removed + files added = files after; the independent reviewer confirms the record against `git diff --stat` |

Inputs for CR-029 (proposals of round R2-23, not decided here): the specification set under `docs/spec/` with `AK-CORE.md` split by Part under `docs/spec/core/` and a short index left at the root (D-RD-365); `README.md` as the entry file name (D-RD-367); at most nine root folders (D-RD-368); one research location with an index (D-RD-369); `docs/handoffs/` as history; one location for review records; `prompts/` and `schemas/` grouped; template instruction files that do not carry live instruction names; `ai/prep/` frozen to an archive when AK-PREP closes (PREP-10), not before.

Not part of A1: anything under `design/ak-default/` (covered by `SHA256SUMS` and the signed tag; it changes only in A3 and A4), the `.claude/` ↔ `tooling/claude/project/` canonical copies, `tooling/validators/apply-crs.sh`, and the content of the specification (phase B).

**Exit of A1.** Pull requests 1 and 2 merged (or pull request 2 deferred by the owner's choice of option (c)); A1.9 record stored.

**Rollback of A1.** Each pull request is reverted as a whole (`git revert` of its merge); the baseline manifest of A1.1 proves the restored tree.

### 12.2 A2 — Global and project agent settings confirmed

**Goal.** The owner knows, with evidence, that the Claude Code and Codex configuration (global and project) is still correct after the tidy, and nothing from roadmap step 1 is left without a record. Step 1 itself was closed on 19 December 2026 by the owner's merge of pull request 7, after Codex rounds 3 to 6 (`ai/prep/setup-redesign/HANDOFF.md`). Its exit criteria were: validator `fails=0`, harness `fail=0`, Codex review of the fixes, CR-SD-09 decided and applied, pull request merged. Real unattended runs stay locked until an isolation ADR (CR-SD-09 4.2b).

| ID | Task | Exec | Output | Acceptance |
|---|---|---|---|---|
| A2.1 | Full verification on the tidy tree, on the owner's machine: `tooling/validators/check-agent-setup.sh --with-codex --run-project-hook-tests`, the test harness, `tooling/tests/test-update-agent-setup.sh`, the hook tests; the adapter self-test again only if an adapter file or path changed | OW (commands prepared by CC) | Evidence files under `ai/prep/evidence/` | Validator `fails=0`; harness `fail=0`; update tests all pass; self-test 5 of 5 when it is re-run |
| A2.2 | Path parity after the moves: every path in the five path lists exists, and every guarded path that exists is listed. Known today: `.github/CODEOWNERS` lists `/ai/approvals/` and `/ai/evidence/`, which do not exist yet | CC (read-only report) + OW (applies) | Parity report | 0 dangling paths, or each one is marked "reserved for T4.2/T4.7" in the list itself |
| A2.3 | Global parity: the installed files under `~/.claude` and `~/.codex` equal the templates in `tooling/claude/global/` and `tooling/codex/`; Desktop parity; provider and login checks | OW | Validator output | All parity rows pass |
| A2.4 | Close the open setup records: exact CATALOG rows for CONFLICT-SD-07; a resolution or an accepted-risk record for CONFLICT-SD-08, -09 and -10; the CR-SD-09 amendments of `AK-CORE.md` 24.3, 24.8 and 26.1 as a change request for phase B batch 1; stale rows corrected in `ai/PROBLEM-REGISTER.md` section 7 and `ai/prep/setup-redesign/CRs.md` | CC + OW (decisions) | Updated records | Every record is closed, accepted with a revisit trigger, or handed to a named change request |
| A2.5 | Owner security actions, first step of phase A, not after A1: rotate the leaked personal access token and write the rotation record (PRB-SD-030); register the SSH signing key on GitHub (BLK-002) | OW | Rotation record; signing key listed | Both records exist; BLK-002 closed |
| A2.6 | The list of pending owner decisions (`ai/PROBLEM-REGISTER.md` section 7): each remaining entry is decided or deferred with a trigger, as decision cards with the recommendation first | OW | `PD` entries | No undecided entry remains |
| A2.7 | Draft the ADR that isolates unattended runs, against the unlock conditions of CR-SD-09 4.2b. Real unattended runs stay locked until the owner accepts it; the decision is an entry criterion of AK0 | CC drafts, OW decides in phase B | ADR draft | Draft reviewed independently; options with a weighted matrix |
| A2.9 | Change request for the owner's decision to keep the Claude Code sandbox off (PD-027): the acceptance check AC-05 and the settings template. It is decided before A2.1 runs | CC drafts, OW decides and applies | Change request, changed check | AC-05 reports an accepted risk that names PD-027, never a pass; sandbox off without that record still fails |
| A2.8 | Settings confirmation record: the step 1 exit criteria in a table with their evidence on the tidy tree, and the state of every leftover (A2.4–A2.7, A2.9) | CC | Confirmation record | The independent reviewer finds evidence for every criterion |

**Exit of A2.** A2.8 stored; no setup item waits for the owner except deferred ones with a trigger.

If the owner chooses option (c) at A1.7 (no moves now), A2.1–A2.3 run once after pull request 1 and again after the moves.

### 12.3 A3 — AK Default 1.0.1 released and published

**Goal.** The known issues of 1.0.0 are closed by a clean 1.0.1 release. Roadmap step 2 closes with track A4 (MP-D-06). AK Default 1.0.0 was released on 14 December 2026 (signed tag `ak-default-v1.0.0`). The work list is `ai/prep/KNOWN-ISSUES-ak-default-1.0.1.md` and `ai/PROBLEM-REGISTER.md` (design-system rows). Release bar: MP-D-04, with its rule on accessibility and right-to-left findings and its one exception. A finding closes by a fix, or by evidence that it is wrong; another minor may stay open when it is recorded with a place. K-05 (accepted, PD-016) and K-08 (moved to A4) are owner decisions, not open findings.

| ID | Task | Exec | Output | Acceptance |
|---|---|---|---|---|
| A3.1 | K-01: add every interactive ARIA role to the target selector in `qa/run.ts` | CC/subagent | Fix and negative test | The negative test uses a role that the selector misses today (for example `menuitemcheckbox`) on a target under 24 px. It is caught with the fix and is not caught without it. `role="button"` is already in the selector, so it proves nothing |
| A3.2 | K-02 and K-04: replace the global allow-list by reviewed exceptions per file and line | CC/subagent | Exceptions file, build gate | The domain-term build gate passes; every exception has a reviewer note |
| A3.3 | K-06: one `ds-design-auditor` pass on the 64 rewritten cards; fix the findings | CC + `ds-design-auditor` | Auditor report | No finding open |
| A3.4 | Records: PRB-DS-008 (replace "Gate. PENDING" in the QA report), PRB-DS-009 (run the negative tests in full and store the results), PRB-DS-003…007 and 021 (confirm closed), PRB-DS-020 and 022; correct the release text that still says "pending owner approval" (`design/ak-default/README.md`, `design/ak-default/governance/governance.md`, `design/ak-default/source/model.ts`) | CC | Updated records | Each item closed with a reference |
| A3.5 | Version 1.0.1: `source/model.ts`, `node source/build.ts`, changelog, regenerated `SHA256SUMS` | CC | Release candidate | The build is reproducible: two builds give the same checksums |
| A3.6 | K-07: the full QA gate on the release candidate with `tooling/validators/ds-qa-round.sh` (112 cards) | CC | Gate folder with results | Gate passes; results stored |
| A3.7 | Independent reviews: `tooling/validators/ds-codex-audit.sh`, `ds-tech-auditor`, `ds-design-auditor` | CX + subagents; OW only when the bar cannot be met | Review records; a `PD` entry if the owner was asked | Release bar of MP-D-04 met. A3.8 stays blocked until the bar in force is met |
| A3.8 | Release: pull request, owner merge, owner release approval, signed tag `ak-default-v1.0.1`, GitHub Release with tarball, `SHA256SUMS` and notes | OW + CC | Tag and release | Tag signature verifies (needs A2.5); release assets match `SHA256SUMS` |
| A3.9 | Publish: sync the Claude design-system artifact from the signed tag with sha256 proof; the owner uploads the documents skill (`tooling/claude/project/skills/ak-default-documents/SKILL.md`) | CC + OW | Sync record | File count and hashes of the artifact equal the tag |
| A3.10 | Closure record: K-08 (product-type templates, APCA, device and screen-reader tests) and the fonts question (PRB-DS-017) move to track A4 (scope: MP-D-03, time: MP-D-06); the `00_Guide` generator stays `PLANNED` for T16.2 | CC | Closure record, `STATUS.md` | No AK Default item is open without a named home |

**Exit of A3.** A3.8 and A3.9 done; A3.10 stored. Track A4 (section 16) can start. Phase B starts when every entry condition of section 13 is met.

### 12.4 Early starter batch (CR-035)

**Replaced by CR-046:** `ak` and `ak-review` are part of the nine first skills (S1 in `ai/waves/ak-default-2.0-plan.md`); `ak-decision` waits.

**Goal.** Three workflow skills are in use early in phase B, so that its change requests are written, reviewed and recorded the same way each time. **Entry:** CR-035 approved and the signed tag `ak-default-v1.0.1` published. It holds back neither phase B nor A4. **Smaller since 23 December 2026:** `ak-backlog` failed two test rounds and is back in T4.6 (PD-138). The Context7 check (ES.1) is not part of the pull request of the batch (PD-136, PD-137); its open part goes to T4.8 and its threat note to T2.3. **Not in it:** Serena, the TypeScript LSP plugin and the GitHub MCP server; they stay in AK3.

| ID | Task | Exec | Output | Acceptance |
|---|---|---|---|---|
| ES.1 | Context7: complete the adoption checklist of `AK-CORE-CATALOG.md` 1.6 and a short threat note (data that leaves, untrusted content, supply chain); keep the exact version and the free use | CC, OW decides | Checklist record under `ai/prep/evidence/` | All ten items have evidence, the dependencies are locked and the running server uses the lock, or the owner has accepted the open ranges in writing, and only one Context7 connection is left in this project. Otherwise the server is removed |
| ES.2 | Early edition of `ak`, `ak-review` and `ak-decision`: project scope, no scripts, no `allowed-tools`, no write outside the repository | CC | `SKILL.md`, `CHANGELOG.md` and trigger cases per skill | The limits of CR-035 section 4 hold; a wording check finds no conflict with `codex-review`, `codex-task` and `change-request` |
| ES.3 | Trigger evals: at least five positive and five negative prompts per skill in fresh sessions of the existing subscription, and one real task per skill with its expected result written down first | CC | Eval record with every miss | At least nine of ten prompts right per skill, and every real task gives the expected result without an approval, a write outside the repository or a skipped review. Running the evals in CI (FR-168) starts in AK3. After two failed rounds the skill is removed |
| ES.4 | Independent review, removal test on a throwaway clone (one skill, and all three skills; the live Context7 setting is not touched), owner decision | CX, `independent-reviewer`, OW | Review, removal log, `PD` entry | No blocker or major finding open; the setup check passes with and without the batch |

**Exit.** Before CP-5 each of ES.1 to ES.4 is done, or its part is recorded as removed or deferred with the task that takes it; that record is enough for A4.7. A part that failed or was removed goes back to its original task: the threat note to T2.3, a skill to T4.6, Context7 to T4.8. Phase B does not wait for the batch.

## 13. Phase B — Specification 3.0

**Goal.** The specification says what the R&D decided, in one approved baseline, before the build starts (owner decision MP-D-02). Today the nine documents describe version 2 of AK-Core, and 440 answered decision cards with 22 owner rules sit beside them as `PROPOSED` text (`docs/research/AK-CORE-RD.md`, `docs/research/AK-CORE-RD-ROUND2.md` and its three decision registers). Phase B closes that gap through change requests, and then sets the real duration of the build.

**Waits (MP-D-07).** Phase B does not start before a new decision of the owner.

**Entry.** Phase A3 is closed: AK Default 1.0.1 is published. The file moves of CR-029 are merged, or the owner has postponed them, because the clusters are written against the new files. AK Default 2.0 is not needed (MP-D-06). B4.1 and B4.2 wait for none of these conditions (CR-037).

### 13.1 Method for every cluster

1. **Verify first.** The open items and findings that the cluster depends on are resolved, or written into the change request as an assumption with a revisit trigger (13.3).
2. **Draft.** One change-request file per cluster in `docs/change-requests/`, with the next free number and the alias `CR-RD-nn` in the title. Diffs are written against the tidy tree. Decisions that amend an earlier cluster are folded in, so that no text is written twice.
3. **Independent review.** Codex through `tooling/agents/run-codex-review.sh` on the owner's machine; when Codex is not reachable, the `independent-reviewer` subagent, with the pending Codex review recorded. One review and one re-check of the blockers, no third round (CR-046, rule 5); what is still open after that is split, simplified or goes to the backlog.
4. **Review brief.** One screen for the owner, in the format of rule 2 of section 0.
5. **Owner decision** per change request, recorded as a `PD` entry. The diff may sit on a pull-request branch for review; it reaches `main` only by the owner's merge, and only then the status becomes `IMPLEMENTED`.
6. **Version.** Each document touched by a batch gets a new version number and date in its header in the same pull request.

### 13.2 Batches

| Batch | Clusters | Why together | Unlocks |
|---|---|---|---|
| 1 | CR-RD-01 agent and security safety; CR-RD-02 lifecycle v3 with CR-RD-07 lifecycle v4 (backend before any UI, architecture approval, `UI-APPROVED`); CR-RD-15 delivery machine (pull-request pipeline, review brief); the change request that amends the no-merge rules for step 1b; the CR-SD-09 amendments from A2.4; the AK-PREP text of `AK-CORE.md` and `README.md` (MP-C-09) and the change-request location (MP-C-08) | Lifecycle v3 and v4 edit the same Parts (2, 26, Appendix A); the pipeline and the safety rules define how every later batch is reviewed and merged | S1b (section 14) |
| 2 | CR-RD-03 quality bar; CR-RD-12 agent operation, multi-model work and self-learning; CR-RD-13 part 2 (developer experience, file-size limits, generators, `STATUS.md` generator); CR-RD-10 security and privacy, round 2 | Rules and checks that the bootstrap stage AK3 builds | AK3 scope |
| 3 | CR-RD-04 data and runtime hygiene; CR-RD-05 product features; CR-RD-06 mobile; CR-RD-08 in-product AI agent (K29); CR-RD-11 performance, motion, mobile and desktop; CR-RD-16 run-time configuration (Paymob and Kashier first, feature switches from the admin dashboard) | Kernel and product content of AK4–AK7 | AK2 architecture scope |
| 4 | CR-RD-09 operations with the production server first; CR-RD-14 client lifecycle, documents, page map, go-to-market and kernel distribution; the document standards (roadmap step 3); the page-map prompt standards and one master prompt per platform (roadmap step 4); the plan baseline 3.1 | Everything that describes a client project from intake to hypercare; the plan is re-baselined last, when all work is known | CP-5 |

The batches group the clusters by the specification Parts they edit and keep the spirit of D-RD-066 (agents and security first, then quality and data, then product and mobile). The drafting sequence differs from the cluster order written in `docs/research/AK-CORE-RD-ROUND2.md` section 10; the differences are recorded as MP-C-03 in section 19.

### 13.3 Tasks

| ID | Task | Exec | Output | Acceptance |
|---|---|---|---|---|
| B0.1 | Verify-first list: for each cluster, resolve or schedule its open items (OI-01…OI-11, OI-13…OI-18, OI-20, OI-21) and every finding F-01…F-22 of the R&D whose label is not `VERIFIED`. The vendor facts of Paymob and Kashier (webhooks, refunds, recurring payments, test mode) are read from the full vendor documentation, with date and confidence label | CC + research subagents | One "verified inputs" note per cluster | Each item is `VERIFIED` with source and date, or stated in the change request as an assumption with a revisit trigger |
| B0.2 | Replaced by A0.4 (PD-024). What remains here: each cluster takes over the findings that the triage of A0.4 hands to it (`ai/prep/reviews/triage-A0.4-plan-and-rd-20261220.md`) | CC | A line per finding in the change request of the cluster | No handed finding is left without an answer, and no blocker is open when the owner decides the cluster |
| B0.3 | Record alignment: the R&D supplement gets the note that the merge pipeline is roadmap step 1b (MP-C-04) | CC | Regenerated R&D supplement | The supplement and `ai/prep/HANDOFF.md` say the same |
| B1 | Batch 1: draft, review, brief, owner decisions, apply | CC + subagents, CX, OW | Change requests, `PD` entries, new document versions | Method 13.1 complete for each cluster; reference checker passes |
| B2 | Batch 2, same method | as B1 | as B1 | as B1 |
| B3 | Batch 3, same method. Spikes named in the decisions (Orval client, AI SDK, desktop shell, Valkey 9.x queue test) are scheduled as plan tasks, not run here | as B1 | as B1 | as B1 |
| B4 | Batch 4, same method | as B1 | as B1 | as B1 |
| B4.1 | Roadmap step 3, document standards: one standard per document type (client file, BRS, PRD, SRS, TRD, ADR) with its structure, required IDs, quality checklist and a filled generic sample. Now as separate `PROPOSED` files under `docs/standards/` (CR-037); CR-RD-14 and CR-RD-02 take them over as specification text | CC + subagents | Standards text; samples | Independent review passes; the owner decides with the batch; the templates are built at T5.6 and T5.7 |
| B4.2 | Roadmap step 4, page-map prompt standards: the prompt core, its adapters and one master prompt per platform profile (D-RD-121 to D-RD-123). Now as separate `PROPOSED` files under `docs/standards/page-map/` (CR-037); CR-RD-14 takes them over as specification text | CC + subagents | Standards text; master prompts | Independent review passes; the owner decides with the batch; the page-map builder and the trial pages are built in AK6 |
| B5 | Decide the ADR that isolates unattended runs (from A2.7) | OW | Accepted ADR, or the recorded decision to keep runs attended | Entry criterion of AK0 is settled |
| B6 | Plan baseline 3.1: every work package of section 15 gets a three-point estimate; the stage tables of section 6 are regenerated with the new tasks; week numbers, milestones and the critical path are recomputed; the forecast of section 18 is replaced. The same change request amends every document that states the 24-week window (MP-C-05): BRS (CON-10, AS-07, RK-01), PRD, TRD (TR-03), `AK-CORE.md` Part 28 and decision D4, `README.md` | CC, reviewed by CX | Change request for plan version 3.1.0 and the listed documents | Every approved change request maps to at least one task; every new task has an acceptance check and requirement IDs; the estimate sums are shown; no document states a duration that differs from the plan |
| B7 | **Owner checkpoint CP-5:** approve specification 3.0 as the input of AK0, and decide the committed duration and scope from the B6 forecast (keep everything inside 1.0, or use the descoping order of 7.1, or stage the release) | OW | `PD` entry | Decision recorded; the Codex review of every batch is recorded, or the owner accepts each pending one by name |
| B8 | PREP-10: write `ai/PROGRESS.json` (`akBuild.stage = "AK0"`) and `ai/HANDOFF.md`, re-baseline the truth table of section 11, freeze `ai/prep/` as decided in CR-029 (the owner applies the edits to the protected files that name `ai/prep/`) | CC + OW | State files | MP-ORCH starts AK0 from `ai/HANDOFF.md` on a clean session |

**Exit of phase B.** The closure report of phase A is signed off (A4.7), CP-5 recorded and PREP-10 done. AK-PREP is closed; the build starts at AK0 with the audit of specification 3.0.

Estimated size of phase B (INFERENCE, not measured): four to eight weeks. The limiting resource is the owner's review time: about 16 change requests at 30 to 90 minutes each with a review brief, 8 to 24 hours in total.

## 14. Step 1b — Merge pipeline

**Goal.** Agents read, review and merge pull requests in the AK-Core repository under fixed conditions, and the owner is asked only for what needs a human (owner rule D-RD-419). The owner made this a separate roadmap step 1b after step 1 (MP-C-04).

**Entry.** Step 1 closed (done, pull request 7) and A2 confirmed. CR-RD-15 approved (batch 1). A change request approved that amends the rules which forbid agents to merge today (drafted in batch 1): the global safety rules and the operating model sourced from `tooling/claude/global/`, the roles table in `AGENTS.md`, and CR-SD-09 4.2a (unattended runs are local only). `AGENTS.md` rule 4 does not change: agents never approve gates. Before the first workflow is added, a read-only check lists any placeholder file that the former sandbox left at `.github/workflows/` in the owner's clone (the sandbox is off, PD-027). The list names each file; the owner removes them. Agents delete nothing here.

**Timing.** S1b is not an entry criterion of AK0. It must be live before AK3; until then the owner merges.

| ID | Task | Exec | Output | Acceptance |
|---|---|---|---|---|
| S1b.0 | Decide how each cross-model review runs without the owner's machine: the vendors' own GitHub integrations are the candidates (R&D findings F-15 to F-18, `PARTIALLY_VERIFIED`). The vendor documentation is read again with date and label; personal sign-in tokens are not placed in CI (D-RD-477). If a review can run only on the owner's machine, S1b delivers the checks and the hold, and automatic merge stays off | CC + research subagent | Decision note with sources | Each reviewer has a documented, supported way to run, or the limit is recorded |
| S1b.1 | Workflows for the checks that exist today: Markdown lint, reference checker, JSON and YAML parse, shell lint, hook tests. Secret scanning with push protection. Actions pinned by commit, least-privilege token, no secrets for pull requests from forks (D-RD-439, D-RD-477). The code checks of D-RD-439 (tests, type check, dependency scan) join at T3.4 | CC drafts, OW applies (`.github/workflows/` is a protected path) | Workflow files | Each check fails on a seeded defect and passes on `main` |
| S1b.2 | Cross-model review as a required check, with a separate bot identity (D-RD-424, D-RD-425). The check is posted by the reviewing vendor's own identity; a file written in the pull request never counts as the review. Attended operation has no such check: the review runs through `tooling/agents/run-codex-review.sh` on the owner's machine, the review brief names the reviewed commit, and the control is the owner's own merge | CC drafts, OW applies | Review workflow | Automatic merge: a pull request without the other model's check cannot merge; a forged review file does not satisfy the check. Attended operation: nobody except the owner can merge, and no check reads a review file from the pull request |
| S1b.3 | Branch protection: required checks and squash merge. Automatic merge, when the checks and the review pass (D-RD-423, D-RD-442), only if S1b.0 selects that mode; in attended operation it stays off, and a later change of mode repeats S1b.6. Protected-path hold: a pull request waits for the owner when it touches a path of D-RD-440 (agent instructions and hooks, CI workflows, security configuration, payment and permission code, data deletion) or, by the change-control rule, a specification file, a change request or a gate record, or the implementation of a check (`tooling/validators/`, `tooling/agents/`, hook tests, lint configuration). `.github/CODEOWNERS` is narrowed to the hold list, because its catch-all rule would hold every pull request. A kill switch turns automatic merge off in one step | OW | Branch protection settings, `CODEOWNERS`, evidence export | Settings exported to `ai/prep/evidence/`; they show automatic merge on or off as S1b.0 selected. Where it is on, the kill switch is exercised once |
| S1b.4 | Safety nets: automatic revert when `main` turns red (D-RD-443), handling of idle pull requests (D-RD-449), agents triggered by a comment of the owner or the bot only (D-RD-445). The trigger part is an unattended run: it is built and exercised only after the isolation ADR is accepted (B5) | CC drafts, OW applies | Workflow files | Each net is exercised once in the dry run |
| S1b.5 | Owner channel: the one-screen review brief and the immediate alert for every pull request that waits for the owner (D-RD-471, D-RD-528) | CC | Brief template, alert rule | The dry-run pull request on a protected path produces the brief and the alert |
| S1b.6 | Dry run with trial pull requests. Positive: a trivial documentation change, a normal change, a change on a protected path. Negative: a pull request from a fork, a pull request with a forged review record, a pull request that edits one of its own checks | CC + OW | Dry-run record | The mode follows from S1b.0. Automatic merge: the first two merge without the owner and the third waits for the owner. Attended operation: all three pass the checks of S1b.1 and wait for the owner's merge. In both modes none of the negative ones merges or receives a secret |

**Exit.** One of two, named in the S1b.6 record. (a) Automatic merge: every trial of S1b.6 behaves as written; from then on the owner reviews only held pull requests and gates. (b) Attended operation, when S1b.0 finds that a review can run only on the owner's machine: the checks and the hold are live, no trial pull request merges without the owner, every negative trial is stopped, and the owner keeps merging. Exit (b) also satisfies "live before AK3"; S1b.0 is repeated when a supported way to run the review appears. T3.4 (CI in AK3) extends the same workflows with the code checks; it does not build a second pipeline.

Client repositories keep a different path: the agents prepare, check and brief, and the owner merges by hand (D-RD-504).

## 15. Phase C — The build, with the R&D work packages

The build keeps the stages, gates and task tables of sections 3–6. They are the baseline backlog of version 2.0.0. The R&D adds the work packages below. A package enters a stage only when its change request is approved (phase B); B6 then turns it into tasks `T<week>.<n>` in the stage tables.

Sizes are rough orders of magnitude in working days on the critical lane. For WP-01…WP-06 they are the R&D estimates (`docs/research/AK-CORE-RD.md` section 14, INFERENCE). For WP-07…WP-16 the R&D gave no estimate (OI-17); the numbers are this plan's first judgement from the deliverable lists (INFERENCE, low confidence) and are replaced at B6.

| Package | Cluster | Main deliverables | Kind | Lands in | Size (days) |
|---|---|---|---|---|---|
| WP-01 | CR-RD-01 | Run caps and stops, isolated run environment, dependency admission, destructive-command rules, test-integrity job, K01 hardening | Tooling + kernel | AK3–AK4 | 8–11 |
| WP-02 | CR-RD-02 | State machine v3, automated-gate records, feature ledger, fast lane, debt register, intake and handover pack | Tooling | AK1–AK3 | 5–7 |
| WP-03 | CR-RD-03 | Strict compiler and lint rules, boundaries, diff coverage, mutation threshold, performance thresholds per pull request, size limits | Tooling | AK3–AK4 | 6–8 |
| WP-04 | CR-RD-04 | Migration safety, database health, partitioning and purge, cache helper, scheduler rules, event-schema checks | Kernel | AK4–AK5 | 6–9 |
| WP-05 | CR-RD-05 | Real-user monitoring, AI disclosure component, crawler policy, cache presets, script catalog, cookieless analytics | Kernel | AK5–AK7 | 6–9 |
| WP-06 | CR-RD-06 | Version skew and forced upgrade, update safety policy, store-readiness checklist | Kernel | AK7 | 3–6 |
| WP-07 | CR-RD-07 | State machine v4 with the architecture stop and `UI-APPROVED`; backend-gate checks (traceability, journey scenarios, authorization matrix, schema fuzzing); hash freeze; API collection and Swagger UI; UI-only build with mock transport and protected preview; generated client and contract tests | Tooling | AK3 (gates), AK4–AK5 (backend gate), AK7 (UI-only build) | 12–18 |
| WP-08 | CR-RD-08 | K29 agent: provider port, tool registry, retrieval with citations, model switching and economy mode, budget caps and cost dashboard, guardrails, memory and persona, eval harness | Kernel | AK5 (T14.2), AK7 (interface) | 15–22 |
| WP-09 | CR-RD-09 | Helper-service adapters with a configuration-only switch, backup contract with off-server copy and restore tests, isolated staging, monitoring with external heartbeat, readiness checklist | Kernel + tooling | AK5 (adapters), AK8 | 8–12 |
| WP-10 | CR-RD-10 | Cookie sessions and bound tokens, admin second factor with recovery, field-level encryption, upload scan, threat model, compliance evidence file | Kernel + tooling | AK2 (threat model), AK4–AK5 | 8–12 |
| WP-11 | CR-RD-11 | Size and timing budgets, rendering mode by page type, two Valkey instances, time-ordered keys, desktop shell, mobile update and offline rules, load tests by tier | Kernel + tooling | AK4, AK7, AK8 | 12–18 |
| WP-12 | CR-RD-12 | Unattended profile with three streams and an integrator, model roles and benchmark, review rules, self-learning loop with lesson files and ageing checks, AI-native checkers | Tooling | AK3–AK4 | 8–12 |
| WP-13 | CR-RD-13 | Structure (delivered in A1), generated indexes, module pages, dev container, `ak doctor`, daily `ak` commands, guard messages, developer documents, `STATUS.md` generator, clean-machine test | Tooling | AK3–AK4, AK9 | 6–9 |
| WP-14 | CR-RD-14 | Proposal and requirement packs, page-map HTML with master prompts per platform, design scorer, client-file checks, zone-based `ak sync` with signed release bundle, legal template set | Tooling + kernel | AK4 (templates), AK6 (page map), AK8 (`ak sync`), AK9 | 12–18 |
| WP-15 | CR-RD-15 | Pipeline (delivered in S1b), internal reference project, portfolio page with capacity indicator, five delivery numbers, closing checklist | Tooling | AK3, AK4 exit, AK9 | 6–9 |
| WP-16 | CR-RD-16 | Payment interface with conformance tests, Paymob and Kashier adapters, gateway choice and keys in the dashboard, subscriptions, reconciliation, refunds, fraud rules in review-only mode, feature switches with two authority levels | Kernel | AK4 (K07 switches), AK5 (K27, T13.3) | 12–18 |

Rules for the build that this version adds to section 1:

1. **Stage entry re-plan.** At the entry of each stage the Orchestrator regenerates that stage's task table from the approved specification and the measured throughput, and the owner sees the change in the phase summary.
2. **Internal reference project.** An internal reference project (no client, no client data) receives every kernel release first (D-RD-431). This plan proposes to start it at R1 and, once the AK-Core staging server exists (D0.3, T22.1), to keep it deployed there, as the standing proof that the kernel can carry a product; it feeds section 17. Tasks: REF.1 define its scope at the `AK-KERNEL-CORE` phase summary (a small generic product on the core modules; later payments, the in-product agent and one gated module per release); REF.2 create it with `ak init` at R1; REF.3 update it at every release and record the time and the defects. Rough size: 5–10 days in lane C over the build (INFERENCE).
3. **Spikes first.** A spike named by a decision runs at the start of the stage that needs it, and its result is recorded before dependent tasks start.
4. **Run mode.** Agents run unattended between owner gates only after the isolation ADR is accepted (B5); until then runs are attended.

## 16. Phase A4 — AK Default 2.0

**CR-046 (MP-D-07) replaces the order, the tasks A4.2 to A4.5 and their quality rule:** the work runs now, as the tasks of `ai/waves/ak-default-2.0-plan.md`. Dropped are the blind comparison and the scores (A4.2, A4.4), the migration guide, the transforms and the six months of fixes for 1.x (A4.5), and the three owner batches of A4.3; the owner looks once per wave instead. A4.6 stays, with the full gate, one independent review, one design audit and the device pass. The text below is the earlier plan.

Owner decision MP-D-06: AK Default 2.0 runs beside phase B, after 1.0.1, and is released before AK6. The design pipeline and the frontend kernel are then built once, on 2.0. Version 3.0.0 planned this work as the parallel track T-DS with the task IDs DS2.1 to DS2.6; A4.1 to A4.6 are the same tasks in the same order; A4.0 and A4.7 are new. The design pipeline and the pages of AK6 (T15.1 to T17.2, gate `AK-DESIGN`) are not part of this track. Maintaining the design system is not design-track work (`AGENTS.md` rule 1), so it does not wait for `DATA_FROZEN`. The content is decided in the R&D rounds R2-34 and R2-37 (D-RD-437, D-RD-490…D-RD-502, D-RD-505, D-RD-506) and stays `PROPOSED` until the design system's own change requests are approved (CONFLICT-RD-49). CR-031 is that change request: it lists each of these decisions that 2.0 adopts, and its approval makes them binding for `design/ak-default/` only. For the rest of AK-Core they stay `PROPOSED` until phase B (rule 5 of section 0). A4.2 to A4.6 start only after that approval.

| ID | Task | Exec | Output | Acceptance |
|---|---|---|---|---|
| A4.0 | The change request that moves 2.0 into phase A: CR-030. It is decided early, during A1 (rule 1 of section 0); at the start of A4 only its record is checked | CC, OW decides | CR-030 and this version of the plan | Owner decision recorded and the chosen option merged before A1.4 closes and before A1.6 starts. With option (c) nothing is merged; the owner then decides the exception of A1.4 separately |
| A4.1 | Scope and change request for 2.0 (CR-031): character, light and dark from the start, Arabic and right-to-left as first class, twelve core page patterns by name, motion rules, illustration style, typefaces with their licences, chart tokens, token-only client themes, and K-08 (product-type templates, APCA, device and screen-reader tests). It fixes the release bar of 2.0 (proposed: the bar of 1.0.1, PD-031, which the owner set for 1.0.1 only), the scoring rubric, who judges the blind comparison, the handling of deprecated tokens, the assumptions about later phase B clusters with their triggers, and the estimate of A4.2 to A4.6 | CC, OW decides | Change request for `design/ak-default/`, ADRs | Owner decision recorded, with the estimate, before A4.2 starts |
| A4.2 | Reference set: capture the ten reference products of D-RD-506 with dated screens. They are comparison references only; nothing is copied from them | CC | Reference record | Each capture has a date and a source |
| A4.3 | Build in three owner review batches (D-RD-502): foundations and tokens; components and states; page patterns and reference pages | CC + subagents, OW approves each batch | Release candidates per batch; three `PD` entries | Independent technical and design audits pass per batch; the owner approves batch 1 before batch 2 starts, batch 2 before batch 3, and batch 3 before A4.6 |
| A4.4 | Quality rule: key patterns score at least 92, the others at least 90, and no pattern loses the blind comparison against the reference products (D-RD-496, D-RD-505). The scoring rubric is fixed in A4.1 and applied by the auditors that exist today; the automated scorer of WP-14 re-scores the patterns in AK6 | `ds-design-auditor`, CX | Score record | Every key pattern scores at least 92, every other pattern at least 90, and no blind comparison is lost, on the release candidate. Scores stored with the rubric and the method |
| A4.5 | Migration guide and transforms from 1.x, and the support statement for 1.x: fixes for six months from the day of the 2.0.0 release (D-RD-501), with the branch and the executor named. The support itself runs after the release and holds back neither A4.6 nor phase B | CC | Guide, support statement | A 1.0.1 sample document migrates with the transforms; the statement names the start, the end, the branch and the executor |
| A4.6 | Release 2.0.0: full QA gate, independent reviews, owner approval, signed tag `ak-default-v2.0.0`, GitHub Release, artifact sync with proof | OW + CC | Tag and release | The checks of A3.6 to A3.9 on every card of 2.0, with the release bar that the owner sets in A4.1. No approval, tag or publication before A4.4 has passed on the same candidate and A4.5 is done |
| A4.7 | Closure report of phase A, without AK Default 2.0; it does not wait for A4.1 to A4.6: every exit criterion of A0 to A3 and of the open work of phase A (rule 1 of section 0) with its evidence, the owner approvals, and what phase B takes over | CC, independent reviewer, OW signs off | Report under `ai/prep/evidence/`, `PD` entry | The reviewer finds evidence for every criterion; the owner's sign-off is recorded |

**Exit of A4.** A4.6 done; roadmap step 2 closed. **Exit of phase A.** A4.7 done, before CP-5.

**Effect on the order.** The phase is not sized yet: A4.1 gives its estimate. It moves phase B, CP-5 and AK0 only as far as it takes capacity from them. It can hold AK6 back (risk PR-17). The entry rule of AK6 does not change: AK6 never starts on 1.0.1.

## 17. Phase D — Ready for real projects

Section 10 defines when release 1.0 is ready. This section defines the wider claim the owner asked for: AK-Core can be used to produce projects at full strength. The items come from R&D decisions and become binding with their change requests (phase B).

How a proof is closed: the Orchestrator runs it at the gate named in the last column, the independent reviewer checks it, and the record is stored under `ai/evidence/readiness/RP-nn/`. Phase D closes when every proof has passed and the owner writes one closing decision ("ready for projects"). A proof that did not pass keeps phase D open, unless the owner accepts that exception by its RP number, with the reason and a revisit trigger. That decision is an owner checkpoint, not an AK gate, until CR-RD-15 defines it.

| ID | Proof | Source | Checked at |
|---|---|---|---|
| RP-01 | A first deployment from an empty folder takes at most 60 minutes in total and 15 minutes of owner time | D-RD-322 | `AK-KERNEL-CORE`, again at `AK-1.0` |
| RP-02 | A new developer sets up in 30 minutes or less and merges a change on day one | D-RD-378 | `AK-BOOTSTRAP`, again at `AK-1.0` |
| RP-03 | Clean-machine test by a receiving developer, including the mode without agents | D-RD-391 | `AK-1.0` |
| RP-04 | The internal reference project received every kernel release first, builds and passes its tests on it (REF.1–REF.3). From the first release after the staging server exists (D0.3, T22.1) it is also deployed there from the released kernel | D-RD-431; section 15 rule 2 (this plan's proposal) | Release check: each release from R1. Deployment: each release after T22.1 |
| RP-05 | The merge pipeline is live; client repositories use the hand-merge path | D-RD-423, D-RD-504 | S1b, `AK-BOOTSTRAP` |
| RP-06 | The lifecycle with its owner stops runs end to end on the sandbox: intake, documents, architecture approval, complete backend, page map and design, UI-only build with one client approval, integration, verification, staging and launch | Lifecycle v4 (CR-RD-07) | `AK-READY` |
| RP-07 | Paymob and Kashier pass the payment conformance tests in their sandboxes; the gateway is chosen and configured in the admin dashboard | D-RD-507, D-RD-509, D-RD-514 | `AK-KERNEL-FULL` (backend), `AK-FRONTEND` (dashboard) |
| RP-08 | Every optional feature can be switched on and off in the admin dashboard, with dependency refusal and kept data | D-RD-508 | `AK-FRONTEND` |
| RP-09 | Kernel distribution: signed release bundle and zone-based `ak sync`, one pull request per release | D-RD-318, D-RD-331 | `AK-READY` |
| RP-10 | Kernel reuse is a blocking gate in a project | D-RD-330 | `AK-READY` |
| RP-11 | `STATUS.md` is generated in AK-Core and in a new project, with a freshness check | D-RD-524 | `AK-BOOTSTRAP` |
| RP-12 | The five delivery numbers and the portfolio page with the capacity indicator exist and are filled by the reference project | D-RD-434, D-RD-487, D-RD-488 | `AK-1.0` |
| RP-13 | The four core developer documents are in the release | D-RD-383 | `AK-1.0` |
| RP-14 | Client-facing files never say that AI produces the work and never contain development cost; the word-list check blocks a violation | D-RD-418, D-RD-467 | `AK-READY` |
| RP-15 | Step 1: AK Default 2.0 is released and the design pipeline uses it. Step 2: the frontend kernel is built on it | MP-D-06 | Step 1 `AK-DESIGN`, step 2 `AK-FRONTEND` |
| RP-16 | Start rehearsal: the owner starts a new empty project from release 1.0 and takes it through intake, the foundational documents and the first deployment, using only the released tools and guides; every gap becomes a 1.0.x issue | Plan 7, item 1; D-RD-320 | After `AK-1.0`, before the first new client project. The early project of CR-038 (MP-D-05) does not wait for it |

After phase D the first new client project starts from the release (D-RD-320). It is the golden reference; the early project of CR-038 (MP-D-05) is not. A module is called field-proven only after a project reached production with it (D-RD-328); that label is earned in client projects and is not a condition of phase D.

## 18. Forecast and re-baseline

No date is promised in this version. The numbers below show the order of magnitude, so that the owner sees it before CP-5.

| Component | Days | Source and label |
|---|---|---|
| Build baseline of version 2.0.0 (AK0–AK9) | 107–133 | Stage cards of section 6. The upper end already exceeded the about 125 days available before week 25 (section 7.1) |
| WP-01…WP-06 | 34–50 | `docs/research/AK-CORE-RD.md` section 14, INFERENCE |
| WP-07…WP-16 | 99–148 | Section 15, INFERENCE, low confidence |
| Total on the build lanes | 240–331 | Sum |
| Internal reference project | 5–10 | Section 15 rule 2, INFERENCE; lane C |
| S1b merge pipeline | 3–5 | INFERENCE; before AK3, off the critical lane |
| Phase A4, AK Default 2.0 | Not sized | A4.1 gives the estimate. It runs beside phase B and the build, so it is not part of the build duration below; it must end before AK6 |

The R&D used this rule of thumb (`docs/research/AK-CORE-RD.md` section 15, INFERENCE): weeks beyond 24 ≈ (8 + added days) ÷ 5. The rule starts from the upper end of the 2.0.0 baseline (133 days, 8 more than the capacity). The added days are 133–198 (WP-01…WP-16). Dividing the whole range 240–331 by five gives week 48 to week 66, which agrees with the serial row below.

| Case | Assumption | Build duration from the start of AK0 |
|---|---|---|
| Serial | All added work runs on the critical lane | About week 52 to week 65 |
| Three streams | About 40% of the added work (tooling packages) runs in lanes B and C beside the kernel work | About week 42 to week 50 |

Both rows are INFERENCE with low confidence. They do not include phases A and B (INFERENCE: A0 to A3 one to two weeks of agent work plus the owner's steps; A4 not sized; B four to eight weeks) or the reference project.

What this means for the main goal: version 2.0.0 promised a first client project after week 24. With every round-2 addition inside 1.0 (D-RD-413) and all 30 modules before the first client project (D-RD-320), the first client project moves to about ten to fifteen months after the start of AK0. That is risk PR-10. The decisions stand; the owner sees the sized forecast at CP-5 and may then keep everything inside 1.0, use the descoping order of 7.1 and a ranked list of the additions (recommended in `docs/research/AK-CORE-RD-ROUND2.md` section 5, row D-RD-413), or stage the release.

Re-baseline rules:

1. **CP-5** replaces this section with three-point estimates per work package and a committed range (B6).
2. **From the exit of AK3** the forecast uses measured throughput (Monte Carlo, section 1), every Friday.
3. **At every gate** the phase summary shows the forecast against the committed range. If the 85% forecast passes the committed end, the owner decides scope at that gate (PR-01, PR-10).
4. **Throughput levers**, in the order they are used: more parallel streams within the run limits (three, up to six on a machine with 16 or more cores, D-RD-109); minimum slices per module (7.1); the descoping order (7.1). Security, authorization tests, data integrity, accessibility, evidence and gates are never descoped.

## 19. Plan-level conflicts, assumptions and open decisions

Conflicts found while writing version 3.0.0. Each has a proposed resolution; none is resolved silently.

| ID | Conflict | Evidence | Resolution in this plan |
|---|---|---|---|
| MP-C-01 | File moves now (owner direction of 19 December 2026) against "moves in AK0" (D-RD-366) and against the layout of `AK-CORE.md` 3.1 | Owner message 03:21Z; `docs/rd/AK-CORE-RD-ROUND2-DECISIONS-3.md` D-RD-366; `AK-CORE.md` 3.1 | The later owner direction sets the time (PD-018). Moves that change 3.1 still wait for CR-029 and the owner's decision on it (A1.6–A1.8) |
| MP-C-02 | The owner roadmap of 18 December puts the document standards (step 3) and the page-map prompt standards (step 4) before the plan (step 5); the owner asked for the plan now | `ai/prep/HANDOFF.md` roadmap; owner message 03:21Z | The plan is written now. Steps 3 and 4 are scheduled in phase B batch 4; their tools are built in AK4 and AK6 |
| MP-C-03 | The batch order of 13.2 differs from the cluster order of `docs/research/AK-CORE-RD-ROUND2.md` section 10 (01–06, then 12 with 15, then 07, 13, 10, 09, 08, 11, 14, 16) | Section 10 of the supplement | The batches group clusters by the Parts they edit. Differences from section 10: CR-RD-07 is drafted with CR-RD-02 (same Parts); CR-RD-15 moves to batch 1 (it unlocks S1b) and is separated from CR-RD-12; the structure part of CR-RD-13 moves to A1 (owner direction); CR-RD-10 is drafted before CR-RD-04…06; CR-RD-08, 11 and 16 are drafted before CR-RD-09. No cluster is dropped and all are approved before AK0 (MP-D-02), so only the drafting sequence changes |
| MP-C-04 | D-RD-447 says the merge pipeline is built together with the closing of the setup; the setup records say the owner made it a separate step 1b | `ai/prep/HANDOFF.md` roadmap item 1b (on `main` since pull request 7). PARTIALLY_VERIFIED: the record was read; the owner's answer itself was given in the setup thread | Section 14 follows step 1b. B0.3 aligns the R&D supplement |
| MP-C-05 | The fixed baseline of about 24 weeks no longer matches the decided scope | D-RD-320, D-RD-413, CONFLICT-RD-32, finding F-11. The same window is stated outside the plan: `AK-CORE-BRS.md` CON-10, AS-07 and RK-01; `AK-CORE-PRD.md` release table; `AK-CORE-TRD.md` TR-03; `AK-CORE.md` Part 28 and decision D4; `README.md` | The plan does not own those statements. CON-10 stays the recorded constraint until the CP-5 change request amends all of them (B6). This version only reports that the forecast cannot meet it, and gives a labelled forecast (section 18) |
| MP-C-06 | D0.2 said "private repository"; the repository is public by the owner's choice | CONFLICT-PREP-017; D-RD-444; GitHub API read on 19 December 2026 | D0.2 text corrected in this version |
| MP-C-07 | Section 1 named `ai/evidence/` for every gate, while T4.2 says the records of AK0–AK3 sit in `ai/evidence-staging/` | Sections 1 and 6 of version 2.0.0 | Section 1 corrected in this version |
| MP-C-08 | `AK-CORE.md` Appendix A names `docs/changes/CR-*.yaml`; the practice is `docs/change-requests/CR-nnn-<slug>.md` with other classes and statuses | `AK-CORE.md` Appendix A; `docs/change-requests/README.md` | Not changed here. It goes into batch 1 with the lifecycle clusters |
| MP-C-09 | `AK-CORE.md` (Parts 26 and 28, vocabulary decision T9) and `README.md` describe AK-PREP with checkpoints CP-1…CP-4 and task IDs `PREP-nn` only; this plan adds checkpoint CP-5 and the task series A, S1b and B inside AK-PREP | `AK-CORE.md` Part 26 ("closes through owner checkpoints CP-1…CP-4"), Part 28 stage table, decision T9; `README.md` getting-started step 4; plan sections 3 and 6 (rows of 2.0.0, kept) | The plan owns the execution sequence and its task IDs (`AK-CORE.md` Part 0), so the new series are defined here. The checkpoint list and the vocabulary in `AK-CORE.md` and `README.md` are amended in batch 1; until then those texts describe the original AK-PREP |

Assumptions:

| ID | Assumption | If it fails |
|---|---|---|
| MP-A-01 | The owner works on AK-Core full time (section "Capacity" of the header) and answers a review brief within one working day | Phase B and every gate stretch; the forecast is recomputed |
| MP-A-02 | Codex is reachable only on the owner's machine; reviews from cloud sessions use the `independent-reviewer` subagent with the Codex review recorded as pending | More owner-machine steps per batch |
| MP-A-03 | Personal subscriptions carry the unattended load of three streams (D-RD-342) | Fewer streams; the "three streams" row of section 18 does not hold |

Open decisions are listed in section 9 (DD-09…DD-11).
