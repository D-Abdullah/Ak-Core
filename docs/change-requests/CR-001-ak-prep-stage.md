# CR-001 — Add the pre-stage AK-PREP before AK0 (no week shift)

| Field | Value |
|---|---|
| ID | CR-001 |
| Title | Stage AK-PREP before AK0 in the plan, Part 28, MP-ORCH, `AGENTS.md`, `readme.md` and the `ai/PROGRESS.json` schema |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (CR-drafting subagent, AK-PREP PREP-05) |
| Status | PROPOSED |
| Class | process (+ schema: Appendix A.1) |
| Sources | D-01; GAP-004, GAP-009, GAP-010, GAP-034; briefs G03, G08 (§"Inserting AK-PREP before AK0", F2, F11, F20), G09 (F-01, F-02, M5) |
| Impacted IDs | Plan §3 (milestones), §4, §5 (D0.5, D0.7), §6 (new AK-PREP card; AK0 entry; T0.1, T0.4, T3.2, T3.3), §11; AK-CORE 26.1.1, Part 28, Appendix A.1, Appendix C T9; MP-ORCH (source list, "FIRST: DECIDE WHERE WE ARE", first-session steps 4, 5, 7); `AGENTS.md`; `readme.md` §2 |

## 1. Reason

- D-01 (owner, `ai/prep/DECISIONS.md`): "AK-PREP is its own stage before AK0; added to the plan and MP-ORCH via change request (PREP-05)." Today no spec file names AK-PREP (GAP-009): plan §6 starts at AK0 (`AK-Core-Master-Implementation-Plan.md:104–106`), Part 28 lists AK0–AK9 only (`AK-CORE.md:2661–2672`), and decision T9 fixes the stage vocabulary to AK0–AK9 (`AK-CORE.md:3072`).
- GAP-004 (blocker): MP-ORCH decides "first session vs resume" only by the existence of `ai/PROGRESS.json` (`AK-Core-Master-Prompt.md:60–66`). AK-PREP does not write that file until it closes, so a session started with MP-ORCH during AK-PREP would run the first session again (git init, guardrails) and ignore `ai/prep/HANDOFF.md`.
- GAP-010: first-session step 5 ("initialize, commit the nine documents on main", `AK-Core-Master-Prompt.md:81`) and step 7 (install guardrails, `:85–88`) are already done by AK-PREP (repository, branch protection PD-011, bootstrap guardrails PREP-01), and step 5 contradicts `AGENTS.md` rule 9 (never push to `main`; work on branches). Plan T0.4 (`:128`) and T3.2/T3.3 (`:195–196`) repeat the same work.
- GAP-034: Appendix A.1 (`AK-CORE.md:2774–2799`) models only project workflow states; it has no field for AK stages or AK gates, so the GAP-004 fix (a `PROGRESS.json` written at AK-PREP close) cannot be represented.
- Placement: brief G08 option A (pre-stage `PREP-nn`, no renumbering) keeps R1 = week 9, R2 = week 14 and 1.0 = week 24 consistent across the plan (`:13`, `:60`, `:61`, `:66`), `AK-CORE.md:2676` and `AK-CORE-PRD.md:151, 230–232` (G08 F20). Option B (+1 week everywhere) renumbers 105 task IDs that `AGENTS.md`, `CLAUDE.md` and MP-ORCH cite (T3.2, T3.6, T4.2).
- No external facts are used in this CR.

## 2. Changes

Each location below quotes the current text exactly and gives a unified diff (2 lines of context) against branch `agent/claude/ak-prep` at `e231a25`. All 22 hunks together pass `git apply --check` on that base. Where another CR changes a neighbouring line, apply by exact-text replacement of the quoted current text (see §3, overlaps).

### C1. Plan header: duration note

`AK-Core-Master-Implementation-Plan.md`, line 13. Current text:

````text
| Duration | Target **24 weeks** (range 22–26) to AK-Core `1.0.0`; R1 end of week 9, R2 end of week 14 |
````

Proposed change:

````diff
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -11,5 +11,5 @@
 | Driver | `AK-Core-Master-Prompt.md` → prompt `MP-ORCH` |
 | Capacity | Owner full time (40+ h/week) + Claude Code (orchestrator) + Codex (independent review, delegated tasks); optional adapters only after verification |
-| Duration | Target **24 weeks** (range 22–26) to AK-Core `1.0.0`; R1 end of week 9, R2 end of week 14 |
+| Duration | Target **24 weeks** (range 22–26) to AK-Core `1.0.0`; R1 end of week 9, R2 end of week 14. The pre-stage AK-PREP (section 6) runs before week 0 and takes no plan week; it moves the calendar start, not the week numbers |
 
 ---
````

### C2. Plan section 3: milestone row for AK-PREP

`AK-Core-Master-Implementation-Plan.md`, lines 58–59. Current text:

````text
|---|---|---|---|---|
| M0 | Specification approved | 0 | `AK-SPEC` | Nine documents signed off; independent review dispositioned |
````

Proposed change:

````diff
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -57,4 +57,5 @@
 | ID | Milestone | Week | Gate | Output |
 |---|---|---|---|---|
+| M-PREP | Repository prepared (pre-stage AK-PREP) | before 0 | — (owner checkpoints CP-1…CP-4; no AK gate) | Agent setup audited, repository restructured per `AK-CORE.md` 3.1, approved CRs applied, Codex adapters, `ai/PROGRESS.json` with `akBuild.stage = "AK0"` |
 | M0 | Specification approved | 0 | `AK-SPEC` | Nine documents signed off; independent review dispositioned |
 | M1 | Requirements baseline + compatibility proven | 1 | `AK-BASELINE` | POC results; ADR-0003/0004/0005 evidence |
````

### C3. Plan section 4: critical path starts with AK-PREP

`AK-Core-Master-Implementation-Plan.md`, line 74. Current text (start of the line):

````text
W0 approval → W1 compatibility POC
````

Proposed change:

````diff
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -72,5 +72,5 @@
 
 ```text
-W0 approval → W1 compatibility POC → W2 ADRs/schemas → W3–W4 workspace + CLI core + validators + hooks + CI
+AK-PREP (before W0) → W0 approval → W1 compatibility POC → W2 ADRs/schemas → W3–W4 workspace + CLI core + validators + hooks + CI
 → W5 platform base → W6–W7 identity/users/tenancy/permissions/settings → W8–W9 flags/audit/jobs/abuse/console/health/prefs + ak init → R1
 → W10–W14 gated modules → R2 → W15–W17 design pipeline → W18–W21 frontend kernel → W22–W23 staging/restore/verification → W24 1.0
````

### C4. Plan section 5: Day 0 item D0.5

`AK-Core-Master-Implementation-Plan.md`, line 100. Current text:

````text
| D0.5 | Put the nine canonical files into an empty folder `ak-core/` | Files present (`readme.md` lowercase) |
````

Proposed change:

````diff
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -98,5 +98,5 @@
 | D0.4 | Free/sandbox accounts: Sentry, Cloudflare R2 (or local MinIO), Stripe test mode, one regional payment sandbox (OQ-05), Mailpit locally | Credentials in a password manager, never in files |
 | D0.4b | Identity and mobile accounts (needed by week 7 and week 20): Google Cloud OAuth client (test), Expo account, Firebase project (FCM), Apple Developer Program (Sign in with Apple, APNs, iOS builds; optional: without it the iOS items become `Should@1.0` and are verified after 1.0), Meta WhatsApp Business test number (optional; SMS/email channels cover OTP otherwise) | Test credentials stored in the password manager; the iOS route recorded (EAS Build of the sandbox app only, by ADR under SEC-04, or deferred) |
-| D0.5 | Put the nine canonical files into an empty folder `ak-core/` | Files present (`readme.md` lowercase) |
+| D0.5 | Repository `ak-core` holds the nine canonical files (it exists before AK-PREP; AK-PREP restructures it per `AK-CORE.md` 3.1) | Files present (`readme.md` lowercase) |
 | D0.6 | Before 14 Dec 2026: export any standalone Claude Design projects you need as ZIP and migrate design systems | Archives stored locally |
 | D0.7 | Open VS Code in the folder, start Claude Code, paste `MP-ORCH` from `AK-Core-Master-Prompt.md` | AK0 begins |
````

### C5. Plan section 5: Day 0 item D0.7

`AK-Core-Master-Implementation-Plan.md`, line 102. Current text:

````text
| D0.7 | Open VS Code in the folder, start Claude Code, paste `MP-ORCH` from `AK-Core-Master-Prompt.md` | AK0 begins |
````

Proposed change:

````diff
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -100,5 +100,5 @@
 | D0.5 | Put the nine canonical files into an empty folder `ak-core/` | Files present (`readme.md` lowercase) |
 | D0.6 | Before 14 Dec 2026: export any standalone Claude Design projects you need as ZIP and migrate design systems | Archives stored locally |
-| D0.7 | Open VS Code in the folder, start Claude Code, paste `MP-ORCH` from `AK-Core-Master-Prompt.md` | AK0 begins |
+| D0.7 | Open VS Code in the folder, start Claude Code and run the owner's AK-PREP prompt (`docs/handoffs/PROMPT-claude-code-AK-PREP.md`); after AK-PREP closes, paste `MP-ORCH` from `AK-Core-Master-Prompt.md` | AK-PREP closed (`ai/prep/HANDOFF.md`), then AK0 begins |
 
 ## 6. Stages AK0–AK9
````

### C6. Plan section 6: new AK-PREP stage card before AK0

The section heading stays unchanged so that the TOC anchor `#6-stages-ak0ak9` keeps working.

`AK-Core-Master-Implementation-Plan.md`, lines 104–106. Current text:

````text
## 6. Stages AK0–AK9

### AK0 — Governance and Source Audit (week 0)
````

Proposed change:

````diff
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -103,4 +103,37 @@
 
 ## 6. Stages AK0–AK9
+
+### AK-PREP — Repository Preparation (pre-stage, before week 0)
+
+AK-PREP is a pre-stage (owner decision D-01). It takes no plan week, so R1 (week 9), R2 (week 14) and 1.0 (week 24) keep their week numbers. Its tasks use IDs `PREP-nn` (not `T<week>.<n>`). It has no AK gate: the owner decides at checkpoints CP-1…CP-4. Its state lives in `ai/prep/` (`HANDOFF.md`, `DECISIONS.md`, `EVIDENCE.md`, `evidence/`, `reviews/`) until AK-PREP closes.
+
+| Field | Content |
+|---|---|
+| Objective | Make the repository and the agent setup ready for AK0: safe agent configuration, restructure per `AK-CORE.md` 3.1, spec fixes through change requests, Codex adapters, AK Default design system release |
+| Entry criteria | Nine canonical documents committed; owner AK-PREP prompt and decisions D-01…D-13 |
+| Inputs | Owner AK-PREP prompt (`docs/handoffs/PROMPT-claude-code-AK-PREP.md`); nine documents; design-system sources |
+| Deliverables | `ai/prep/` records; approved CRs applied; `tooling/agents/` adapters; guardrails (bootstrap edition); minimal `ai/PROGRESS.json` (`akBuild.stage = "AK0"`, `akBuild.stageStatus = "not_started"`, `akBuild.previousStage = "AK-PREP"`) and `ai/HANDOFF.md` for MP-ORCH |
+| Dependencies | Day 0 items D0.1, D0.2 |
+| Owner / executor / reviewer | Owner / CC / Codex (after PREP-06) and fresh-context Claude reviewers |
+| DoR / DoD | DoR: backups verified. DoD: the AK-PREP prompt's definition of done met with stored evidence; MP-ORCH can start AK0 from `ai/HANDOFF.md` |
+| Tests / gates / evidence | Hook tests, reference checker, Codex self-tests / CP-1…CP-4 (owner checkpoints) / `ai/prep/evidence/` (imported by `ak evidence add` at T4.2) |
+| Risks | Spec edits without approval (mitigation: CRs at CP-2 only) |
+| Effort | Not counted in the 24 weeks |
+| Exit | AK-PREP closed in `ai/prep/HANDOFF.md`; `ai/PROGRESS.json` written |
+| Rollback | `ai/prep/rollback.sh` and the verified backups from PREP-00 |
+
+| ID | Task | Exec | Output | Acceptance |
+|---|---|---|---|---|
+| PREP-00 | Preflight and safety net (backups, branch, rollback script) | CC | `ai/prep/` | Backups verified with `sha256sum -c` |
+| PREP-01 | Claude Code + Codex setup audit and upgrade (global and project), with backup | CC | `ai/prep/SETUP-AUDIT.md` | Hook tests pass; installer idempotent |
+| PREP-02 | Deep read and inventory of the repository | CC + subagents | Briefs, inventory, `GAPS.md`, `CONFLICTS.md` | Every document covered by a brief |
+| PREP-03 | Target structure + migration map → CP-1 | CC | `MIGRATION-MAP.md` | Owner decision at CP-1 |
+| PREP-04 | Execute the restructure | CC | Restructured repository | Zero broken references |
+| PREP-05 | Content improvement via change requests → CP-2 | CC | `docs/change-requests/CR-*.md` | Owner decision at CP-2; approved CRs applied |
+| PREP-06 | Codex automation (adapters, schema, routing, self-tests) | CC | `tooling/agents/` | Self-tests stored in `ai/prep/evidence/` |
+| PREP-07 | AK Default design system release preparation | CC + CX | `design/ak-default/` | Release bar of D-10 met or CP-3 decision |
+| PREP-08 | Final pre-publish review | CC/independent-reviewer | Review record | PASS with evidence |
+| PREP-09 | Publish → CP-4 (owner merges and signs the tag) | OW + CC | PR, release | Owner merge and signed tag |
+| PREP-10 | Post-publish verification and hand-over to MP-ORCH | CC | `ai/PROGRESS.json`, `ai/HANDOFF.md` | Post-publish review PASS |
 
 ### AK0 — Governance and Source Audit (week 0)
````

### C7. Plan AK0 entry criteria

`AK-Core-Master-Implementation-Plan.md`, line 111. Current text:

````text
| Entry criteria | Documents delivered; decision baseline D1–D11, T1–T11 approved (done 2026-12-03) |
````

Proposed change:

````diff
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -109,5 +109,5 @@
 |---|---|
 | Objective | Approve the nine canonical documents as the specification baseline |
-| Entry criteria | Documents delivered; decision baseline D1–D11, T1–T11 approved (done 2026-12-03) |
+| Entry criteria | Documents delivered; decision baseline D1–D11, T1–T11 approved (done 2026-12-03); AK-PREP closed (`ai/PROGRESS.json` has `akBuild.stage = "AK0"`) |
 | Inputs | Nine files; blueprint; validation report; independent review report |
 | Deliverables | Signed BRS/PRD/SRS/TRD; `ai/APPROVALS.md` entry `AK-SPEC`; dispositioned review findings |
````

### C8. Plan T0.1 reuses the AK-PREP checker

`AK-Core-Master-Implementation-Plan.md`, line 125. Current text:

````text
| T0.1 | Re-run document validation (structure, anchors, JSON/YAML, ID references) | CC | Validation report | Zero errors |
````

Proposed change:

````diff
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -123,5 +123,5 @@
 | ID | Task | Exec | Output | Acceptance |
 |---|---|---|---|---|
-| T0.1 | Re-run document validation (structure, anchors, JSON/YAML, ID references) | CC | Validation report | Zero errors |
+| T0.1 | Re-run document validation (structure, anchors, JSON/YAML, ID references) with the AK-PREP checkers (`tooling/validators/check-references.mjs`); reuse the AK-PREP briefs where the documents did not change | CC | Validation report | Zero errors |
 | T0.2 | Codex adversarial review of the full package (P21 document mode), run manually by the owner: `codex exec --sandbox read-only` with the P21 text and the documents as delimited data (the adapter arrives in T3.6) | CX + OW | Findings JSON in `ai/reviews/` | Every finding dispositioned |
 | T0.3 | Owner reads decision notes; approves or requests changes | OW | Approval records | `AK-SPEC` approved |
````

### C9. Plan T0.4 becomes verify-only

`AK-Core-Master-Implementation-Plan.md`, line 128. Current text:

````text
| T0.4 | Initialize git, commit the nine files on `main`, connect remote, protect `main` | CC | Repo | Branch protection on |
````

Proposed change:

````diff
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -126,5 +126,5 @@
 | T0.2 | Codex adversarial review of the full package (P21 document mode), run manually by the owner: `codex exec --sandbox read-only` with the P21 text and the documents as delimited data (the adapter arrives in T3.6) | CX + OW | Findings JSON in `ai/reviews/` | Every finding dispositioned |
 | T0.3 | Owner reads decision notes; approves or requests changes | OW | Approval records | `AK-SPEC` approved |
-| T0.4 | Initialize git, commit the nine files on `main`, connect remote, protect `main` | CC | Repo | Branch protection on |
+| T0.4 | Verify the repository set up before and during AK-PREP: remote connected, `main` protected, `CODEOWNERS` present; never commit on `main`; report gaps to the owner | CC | Verification record | Branch protection on (evidence stored) |
 
 ### AK1 — Product and Requirements Baseline (week 1)
````

### C10. Plan T3.2 and T3.3 replace the bootstrap edition

`AK-Core-Master-Implementation-Plan.md`, lines 195–196. Current text:

````text
| T3.2 | `AGENTS.md` (canonical) + `CLAUDE.md` (imports `@AGENTS.md`) + `.claude/settings.json` + rules | CC | Files | FR-160; NFR-15 limits met |
| T3.3 | Hooks `guard-bash`, `guard-paths`, `session-start`, `stop-progress`, `checkpoint`, `format-and-check` + tests | CC | `.claude/hooks/` | FR-161…165; ACC-07 |
````

Proposed change:

````diff
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -193,6 +193,6 @@
 |---|---|---|---|---|
 | T3.1 | Workspace skeleton per `AK-CORE.md` 3.1 (Nx tags, tsconfig strict, ESLint/Prettier, `.nvmrc`, `packageManager`) | CC | Repo structure | lint/typecheck green (FR-001 baseline) |
-| T3.2 | `AGENTS.md` (canonical) + `CLAUDE.md` (imports `@AGENTS.md`) + `.claude/settings.json` + rules | CC | Files | FR-160; NFR-15 limits met |
-| T3.3 | Hooks `guard-bash`, `guard-paths`, `session-start`, `stop-progress`, `checkpoint`, `format-and-check` + tests | CC | `.claude/hooks/` | FR-161…165; ACC-07 |
+| T3.2 | Replace the AK-PREP bootstrap edition with the governed `AGENTS.md` (canonical) + `CLAUDE.md` (imports `@AGENTS.md`) + `.claude/settings.json` + rules | CC | Files | FR-160; NFR-15 limits met |
+| T3.3 | Verify and harden the hooks installed in AK-PREP (`guard-bash`, `guard-paths`, `session-start`, `stop-progress`, `checkpoint`, `format-and-check`) and their tests; add what is missing | CC | `.claude/hooks/` | FR-161…165; ACC-07 |
 | T3.4 | CI `pr.yml`: install, lint, typecheck, unit, Semgrep, gitleaks, audit, Trivy, catalog/registry checks; Actions pinned by SHA; Renovate | CC | Workflows | FR-027, FR-180, FR-182 |
 | T3.5 | Supply chain on a sample image: Syft SBOM, cosign keyless signature, provenance attestation (deploy-time verification follows in T22.2) | CC | Workflow jobs | FR-181 (build side) |
````

### C11. Plan section 11: where AK-PREP status lives

`AK-Core-Master-Implementation-Plan.md`, line 452. Current text (start of the line):

````text
Implementation truth on 3 December 2026 (allowed values:
````

Proposed change:

````diff
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -450,4 +450,6 @@
 - GitHub Project board (source of truth for tasks), mirrored in `ai/TODO.md` for the current cycle; `ai/PROGRESS.json` milestones and gates; weekly cycle review with flow metrics; forecast range from week 4.
 
+While AK-PREP runs, its status lives in `ai/prep/HANDOFF.md` and `ai/prep/EVIDENCE.md`; PREP-10 re-baselines the table below with evidence.
+
 Implementation truth on 3 December 2026 (allowed values: `PLANNED | IMPLEMENTED | BACKEND-VERIFIED` (kernel modules only) `| VERIFIED | APPROVED | BLOCKED | NOT RUN`):
 
````

### C12. AK-CORE 26.1.1: AK-PREP has no gate

`AK-CORE.md`, line 2585. Current text:

````text
### 26.1.1 AK-Core's own gates (building AK-Core itself)
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2585,4 +2585,6 @@
 ### 26.1.1 AK-Core's own gates (building AK-Core itself)
 
+The pre-stage AK-PREP (Part 28) has no gate. It closes through owner checkpoints CP-1…CP-4 recorded in `ai/prep/`; `AK-SPEC` stays the first AK gate.
+
 | Gate ID | Stage | Approval | Key evidence |
 |---|---|---|---|
````

### C13. AK-CORE Part 28: stage identifiers and AK-PREP row

The Part 28 heading stays unchanged (TOC anchor `#part-28--building-ak-core-itself-stages-ak0ak9`).

`AK-CORE.md`, lines 2661–2665. Current text (line 2661 from "Canonical stage identifiers:"):

````text
Canonical stage identifiers:

| Stage | Name | Exit gate | Output |
|---|---|---|---|
| AK0 | Governance and Source Audit | `AK-SPEC` | Nine canonical documents approved; preservation matrix; decision baseline |
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2659,8 +2659,9 @@
 # Part 28 — Building AK-Core Itself: Stages AK0–AK9
 
-AK-Core is built first as a standalone product (owner decision D1), with all 30 kernel modules in 1.0 (D4), verified in sandbox apps, then validated by the first new client project after 1.0. Canonical stage identifiers:
+AK-Core is built first as a standalone product (owner decision D1), with all 30 kernel modules in 1.0 (D4), verified in sandbox apps, then validated by the first new client project after 1.0. Canonical stage identifiers (AK-PREP is a pre-stage before AK0 with task IDs `PREP-nn`; it takes no plan week, owner decision D-01):
 
 | Stage | Name | Exit gate | Output |
 |---|---|---|---|
+| AK-PREP | Repository Preparation (pre-stage) | — (owner checkpoints CP-1…CP-4) | Agent setup audited; repository restructured per 3.1; approved CRs applied; Codex adapters; `ai/PROGRESS.json` with `akBuild.stage = "AK0"` |
 | AK0 | Governance and Source Audit | `AK-SPEC` | Nine canonical documents approved; preservation matrix; decision baseline |
 | AK1 | Product and Requirements Baseline | `AK-BASELINE` | Traceable BRS/PRD/SRS baseline; compatibility POC (Node 24, NestJS 12, Angular 22, Expo 58, TypeORM 1.x, PostgreSQL 18, Valkey) |
````

### C14. AK-CORE Appendix A.1: `akBuild` field

`AK-CORE.md`, lines 2774–2776. Current text:

````text
## A.1 `ai/PROGRESS.json`

```json
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2774,4 +2774,23 @@
 ## A.1 `ai/PROGRESS.json`
 
+AK-Core's own `ai/PROGRESS.json` (building AK-Core itself, Part 28) adds an `akBuild` object: `stage` (`AK-PREP | AK0 | AK1 | … | AK9`), `stageStatus` (item status enum), `previousStage`, `enteredAt` and `gates` (one entry per `AK-*` gate of 26.1.1, gate status enum). Projects generated from AK-Core omit it. Example written at the close of AK-PREP:
+
+```json
+{
+  "akCore": "2.0.0",
+  "project": "ak-core",
+  "akBuild": {
+    "stage": "AK0",
+    "stageStatus": "not_started",
+    "previousStage": "AK-PREP",
+    "enteredAt": "2026-12-20T10:00:00+02:00",
+    "gates": { "AK-SPEC": "not_run", "AK-BASELINE": "not_run", "AK-ARCH": "not_run" }
+  },
+  "lastSession": { "at": "2026-12-20T10:00:00+02:00", "summary": "AK-PREP closed", "next": "MP-ORCH first session (AK0)" }
+}
+```
+
+Project example:
+
 ```json
 {
````

### C15. AK-CORE Appendix C decision T9

`AK-CORE.md`, line 3072. Current text:

````text
| T9 | Vocabulary | Stage IDs AK0–AK9 and canonical PAGE-CATALOG fields/enums | Consistency |
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -3070,5 +3070,5 @@
 | T7 | Version pinning | Everything pinned; `@latest` fails CI | Reproducibility |
 | T8 | Single sources | `skills/` → `.claude/skills` + `.agents/skills`; `AGENTS.md` canonical, imported by `CLAUDE.md` | No drift between hosts |
-| T9 | Vocabulary | Stage IDs AK0–AK9 and canonical PAGE-CATALOG fields/enums | Consistency |
+| T9 | Vocabulary | Stage IDs AK0–AK9 (plus the pre-stage AK-PREP with task IDs `PREP-nn`, decision D-01) and canonical PAGE-CATALOG fields/enums | Consistency |
 | T10 | Document status | BRS/PRD/SRS/TRD `v2.0.0 — PROPOSED, pending owner sign-off` | Old "Approved for build" no longer applied after material change |
 | T11 | Claude Design | Artifacts in Claude; ZIP export; no `/design-sync` | Standalone closes 14 Dec 2026 |
````

### C16. MP-ORCH source list

`AK-Core-Master-Prompt.md`, line 56. Current text:

````text
- AK-Core-Master-Implementation-Plan.md stages AK0–AK9, weeks 0–24, tasks T<week>.<n>, gates, milestones
````

Proposed change:

````diff
--- a/AK-Core-Master-Prompt.md
+++ b/AK-Core-Master-Prompt.md
@@ -54,5 +54,5 @@
 - AK-CORE-BRS/-PRD/-SRS/-TRD.md ....... AK-Core as a product: goals, scope, requirements, architecture
 - AK-CORE-CATALOG.md .................. skills (36 workflow, 266 specialist), tools, plugins, MCP, agents, hosts
-- AK-Core-Master-Implementation-Plan.md stages AK0–AK9, weeks 0–24, tasks T<week>.<n>, gates, milestones
+- AK-Core-Master-Implementation-Plan.md pre-stage AK-PREP, stages AK0–AK9, weeks 0–24, tasks T<week>.<n>, gates, milestones
 Precedence and ownership: AK-CORE.md Part 0.2. Report any conflict as a CONFLICT record in
 ai/OPEN-QUESTIONS.md (schemas/conflict-report.schema.json); never resolve a conflict silently.
````

### C17. MP-ORCH: decide where we are (AK-PREP branch)

`AK-Core-Master-Prompt.md`, lines 60–61. Current text:

````text
FIRST: DECIDE WHERE WE ARE
- If ai/PROGRESS.json exists: this is a resume. Read only ai/PROGRESS.json, ai/CURRENT-STATE.md,
````

Proposed change:

````diff
--- a/AK-Core-Master-Prompt.md
+++ b/AK-Core-Master-Prompt.md
@@ -59,5 +59,10 @@
 
 FIRST: DECIDE WHERE WE ARE
-- If ai/PROGRESS.json exists: this is a resume. Read only ai/PROGRESS.json, ai/CURRENT-STATE.md,
+- If ai/PROGRESS.json does not exist and ai/prep/HANDOFF.md exists: the pre-stage AK-PREP is running.
+  Do not run MP-ORCH. Resume AK-PREP from ai/prep/HANDOFF.md with the owner's AK-PREP prompt
+  (docs/handoffs/PROMPT-claude-code-AK-PREP.md) and stop at its checkpoints.
+- If ai/PROGRESS.json has akBuild.stage = "AK0" and akBuild.stageStatus = "not_started": AK-PREP has
+  closed and this is the first session. Read ai/HANDOFF.md, then do "FIRST SESSION".
+- If ai/PROGRESS.json exists otherwise: this is a resume. Read only ai/PROGRESS.json, ai/CURRENT-STATE.md,
   ai/HANDOFF.md, ai/OPEN-QUESTIONS.md and ai/APPROVALS.md. Run the recovery inspection (AK-CORE.md 25.5:
   git status/diff, branches, worktrees, partial files, migrations, latest CI and evidence); write a recovery
````

### C18. MP-ORCH first-session steps 4 and 5 (keep the AK-PREP `PROGRESS.json`; git verify-only)

`AK-Core-Master-Prompt.md`, lines 78–81. Current text:

````text
4. State: create ai/ (PROJECT-CONTEXT, CURRENT-STATE, PROGRESS.json per AK-CORE.md Appendix A.1, PLAN,
   TODO, OPEN-QUESTIONS, ASSUMPTIONS, RISKS, APPROVALS, DECISIONS-INDEX, HANDOFF, LESSONS, evidence/,
   reviews/, runs/, recovery/). Set milestones M0…1.0 from the plan.
5. Git: initialize, commit the nine documents on main, connect the template repository, protect main.
````

Proposed change:

````diff
--- a/AK-Core-Master-Prompt.md
+++ b/AK-Core-Master-Prompt.md
@@ -76,8 +76,10 @@
 3. Day 0 check: verify each Day 0 item; for anything missing, tell me exactly what to do and continue
    with everything that does not depend on it.
-4. State: create ai/ (PROJECT-CONTEXT, CURRENT-STATE, PROGRESS.json per AK-CORE.md Appendix A.1, PLAN,
-   TODO, OPEN-QUESTIONS, ASSUMPTIONS, RISKS, APPROVALS, DECISIONS-INDEX, HANDOFF, LESSONS, evidence/,
-   reviews/, runs/, recovery/). Set milestones M0…1.0 from the plan.
-5. Git: initialize, commit the nine documents on main, connect the template repository, protect main.
+4. State: create the missing ai/ files (PROJECT-CONTEXT, CURRENT-STATE, PLAN, TODO, OPEN-QUESTIONS,
+   ASSUMPTIONS, RISKS, APPROVALS, DECISIONS-INDEX, LESSONS, evidence/, reviews/, runs/, recovery/).
+   Extend the PROGRESS.json written by AK-PREP per AK-CORE.md Appendix A.1 (set akBuild.stageStatus to
+   "in_progress"); keep ai/prep/ as the AK-PREP record. Set milestones M0…1.0 from the plan.
+5. Git (verify only): the repository, remote, branch protection on main and CODEOWNERS exist from
+   AK-PREP. Check them, store the evidence, and report gaps to me. Never commit on main.
 6. Present the AK-SPEC phase summary (AK-CORE.md 2.4) and wait for APPROVE / APPROVE WITH CHANGES / REJECT.
    Until `ak approve` exists, record my decision as a pending record and ask me to commit it with my
````

### C19. MP-ORCH first-session step 7 becomes verify-only

`AK-Core-Master-Prompt.md`, lines 85–88. Current text:

````text
7. After approval: governance first — before product code, put in place the minimum guardrails
   (AGENTS.md, CLAUDE.md importing @AGENTS.md, .claude/settings.json with permissions, hooks guard-bash,
   guard-paths, session-start, stop-progress, checkpoint, format-and-check with tests). From then on you are
   governed by them. Then start AK1 (T1.1 …).
````

Proposed change:

````diff
--- a/AK-Core-Master-Prompt.md
+++ b/AK-Core-Master-Prompt.md
@@ -83,8 +83,8 @@
    Until `ak approve` exists, record my decision as a pending record and ask me to commit it with my
    signed commit (`git commit -S`); you never mark a gate approved yourself.
-7. After approval: governance first — before product code, put in place the minimum guardrails
-   (AGENTS.md, CLAUDE.md importing @AGENTS.md, .claude/settings.json with permissions, hooks guard-bash,
-   guard-paths, session-start, stop-progress, checkpoint, format-and-check with tests). From then on you are
-   governed by them. Then start AK1 (T1.1 …).
+7. After approval: governance first — before product code, verify the minimum guardrails installed in
+   AK-PREP (AGENTS.md, CLAUDE.md importing @AGENTS.md, .claude/settings.json with permissions, hooks
+   guard-bash, guard-paths, session-start, stop-progress, checkpoint, format-and-check): run the hook tests,
+   store the evidence, and add only what is missing. You are governed by them. Then start AK1 (T1.1 …).
 
 EXECUTION LOOP (every session, every week)
````

### C20. `AGENTS.md` current state

`AGENTS.md`, line 8. Current text:

````text
Current state: the specification is written. Everything else is `PLANNED`. Work follows stages AK0–AK9 in `AK-Core-Master-Implementation-Plan.md`.
````

Proposed change:

````diff
--- a/AGENTS.md
+++ b/AGENTS.md
@@ -6,5 +6,5 @@
 AK-Core is a governed foundation template. It combines a template repository, an enforced engineering workflow, a reusable kernel of 30 modules for backend, web and mobile, and an AI agent and tool ecosystem. Every future product starts from it. It must stay **project-agnostic and market-neutral**: no client names, client data or client-specific rules, ever.
 
-Current state: the specification is written. Everything else is `PLANNED`. Work follows stages AK0–AK9 in `AK-Core-Master-Implementation-Plan.md`.
+Current state: the specification is written. The pre-stage AK-PREP prepares the repository and the agent setup (state in `ai/prep/`, resume from `ai/prep/HANDOFF.md`). Everything else is `PLANNED`. After AK-PREP, work follows stages AK0–AK9 in `AK-Core-Master-Implementation-Plan.md`.
 
 ## Sources of truth (read the relevant sections, never everything at once)
````

### C21. `AGENTS.md` working rhythm

`AGENTS.md`, line 44. Current text:

````text
- Start or resume any session with `MP-ORCH` (`AK-Core-Master-Prompt.md`, Part B). State lives in `ai/` once AK0 creates it.
````

Proposed change:

````diff
--- a/AGENTS.md
+++ b/AGENTS.md
@@ -42,5 +42,5 @@
 ## Working rhythm
 - One cycle is one week. Each task in the plan is `T<week>.<n>` with an acceptance check and requirement IDs.
-- Start or resume any session with `MP-ORCH` (`AK-Core-Master-Prompt.md`, Part B). State lives in `ai/` once AK0 creates it.
+- Start or resume any session with `MP-ORCH` (`AK-Core-Master-Prompt.md`, Part B). While AK-PREP runs, MP-ORCH hands over to `ai/prep/HANDOFF.md`. State lives in `ai/` once AK-PREP writes `ai/PROGRESS.json`.
 - Gates stop the work. Present the phase summary (`AK-CORE.md` 2.4) and wait for the owner.
 
````

### C22. `readme.md` getting started

`readme.md`, lines 36–40. Current text:

````text
2. Put these nine files into an empty folder named `ak-core/`.
3. Open the folder in VS Code and start Claude Code.
4. Paste the **MP-ORCH** prompt from `AK-Core-Master-Prompt.md`, Part B.
5. Claude Code validates the package, has Codex review it, and asks for your `AK-SPEC` approval. It then builds AK-Core stage by stage and stops at every gate for your decision.
6. To resume in a later session, paste MP-ORCH again (or `/ak` once that skill exists). Work continues from `ai/PROGRESS.json` and `ai/HANDOFF.md`.
````

Proposed change:

````diff
--- a/readme.md
+++ b/readme.md
@@ -34,9 +34,9 @@
 
 1. Do the owner prerequisites in the plan, section 5: Claude and Codex signed in, a private GitHub template repository, sandbox accounts, and Claude Design exports archived before 14 Dec 2026.
-2. Put these nine files into an empty folder named `ak-core/`.
+2. Keep these nine files in the `ak-core` repository.
 3. Open the folder in VS Code and start Claude Code.
-4. Paste the **MP-ORCH** prompt from `AK-Core-Master-Prompt.md`, Part B.
-5. Claude Code validates the package, has Codex review it, and asks for your `AK-SPEC` approval. It then builds AK-Core stage by stage and stops at every gate for your decision.
-6. To resume in a later session, paste MP-ORCH again (or `/ak` once that skill exists). Work continues from `ai/PROGRESS.json` and `ai/HANDOFF.md`.
+4. Run the pre-stage **AK-PREP** with the owner's prompt `docs/handoffs/PROMPT-claude-code-AK-PREP.md`. It audits the agent setup, restructures the repository, applies approved change requests and stops at checkpoints CP-1…CP-4. It ends by writing `ai/PROGRESS.json` and `ai/HANDOFF.md`.
+5. Paste the **MP-ORCH** prompt from `AK-Core-Master-Prompt.md`, Part B. Claude Code validates the package, has Codex review it, and asks for your `AK-SPEC` approval. It then builds AK-Core stage by stage and stops at every gate for your decision.
+6. To resume in a later session, paste MP-ORCH again (or `/ak` once that skill exists). Work continues from `ai/PROGRESS.json` and `ai/HANDOFF.md`; while AK-PREP runs, from `ai/prep/HANDOFF.md`.
 
 ## 3. Baseline decisions (approved 2026-12-03)
````

## 3. Impact

- Requirement IDs: none of the FR/NFR/ACC rows change. Plan task IDs T0.1, T0.4, T3.2, T3.3 change wording, not ID. New IDs: milestone `M-PREP`, tasks `PREP-00`…`PREP-10`, stage `AK-PREP`, schema field `akBuild`.
- Dates: none. R1 week 9, R2 week 14, 1.0 week 24 and the 22–26-week range stay as they are (`AK-CORE-PRD.md:151, 230–232` need no edit).
- Prompts: MP-ORCH (C16–C19). P19 (`/ak` resume) is unchanged; it runs only after AK-PREP has written `ai/PROGRESS.json`.
- Schema: `schemas/progress.schema.json` (planned) must allow the optional `akBuild` object when it is created at AK3.
- Files: `AK-Core-Master-Implementation-Plan.md`, `AK-CORE.md`, `AK-Core-Master-Prompt.md`, `AGENTS.md`, `readme.md`. `AGENTS.md` is a guardrail file (PD-003: its self-protection activates at the end of PREP-05, after this CR is applied).
- Follow-up (not in this CR): `CLAUDE.md:5` already points to `ai/prep/HANDOFF.md` while AK-PREP runs; no edit needed. PREP-10 must write `ai/PROGRESS.json` and `ai/HANDOFF.md` in the form of C14 and C17.
- Overlaps with other CRs (same file, neighbouring lines; apply by exact-text replacement): CR-010 (plan T0.2 at line 126, T3.6 at line 199), CR-016 (MP-ORCH lines 57–58), CR-015 and CR-017 (Appendix A table near line 2772 and Part 28 AK1 row), CR-019 (plan T3.4/T3.5 context). No two CRs replace the same line.
- Effort: about 1 hour to apply and re-run the checkers.

## 4. Risk and rollback

- Risk: a reader may treat AK-PREP as a gated stage. Mitigation: every location states "no AK gate; owner checkpoints CP-1…CP-4".
- Risk: MP-ORCH branch logic depends on `akBuild.stageStatus`. If PREP-10 writes a different shape, the first session is skipped. Mitigation: PREP-10 acceptance includes a JSON parse and a field check of `ai/PROGRESS.json`.
- Rollback: revert the commit that applies this CR (`git revert <sha>`); no data or code depends on it.

## 5. Options

| Option | Consequence |
|---|---|
| **A. Pre-stage `PREP-nn`, no week shift (recommended)** | 5 files change; all week numbers and task IDs that other files cite stay valid; calendar start moves |
| B. Shift every week by +1 (R1 wk 10, R2 wk 15, 1.0 wk 25) | Renumbers all 105 task IDs and their references in `AGENTS.md`, `CLAUDE.md`, MP-ORCH, PRD; high churn, no benefit (G08) |
| C. Fold AK-PREP into AK0 as extra T0.n tasks | AK0 effort (1–3 days) becomes wrong; AK-PREP checkpoints would sit inside the `AK-SPEC` gate; contradicts D-01 ("its own stage") |

Sub-choice inside A: the name of the `PROGRESS.json` field. Recommended `akBuild` (G09 M5); GAP-034 used `akStage` as a working name.

## 6. Verification

After applying:

```bash
node tooling/validators/check-references.mjs --strict-ids      # 0 broken links; no new unresolved IDs
grep -n "AK-PREP" AK-Core-Master-Implementation-Plan.md AK-CORE.md AK-Core-Master-Prompt.md AGENTS.md readme.md
grep -c "^| PREP-" AK-Core-Master-Implementation-Plan.md        # expect 11
grep -n "R1 end of week 9, R2 end of week 14" AK-Core-Master-Implementation-Plan.md   # weeks unchanged
python3 - <<'EOF'   # every JSON example in Appendix A.1 parses
import re, json
t = open("AK-CORE.md", encoding="utf-8").read()
sec = t[t.index("## A.1 `ai/PROGRESS.json`"):t.index("## A.2")]
for block in re.findall(r"```json\n(.*?)```", sec, re.S):
    json.loads(block)
print("A.1 examples parse")
EOF
```

Patch check on the base commit (before applying): `git apply --check` of the combined hunks passed (2026-12-07, run by the drafting agent).
