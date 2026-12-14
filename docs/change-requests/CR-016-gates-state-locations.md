# CR-016 — Complete gate IDs for the state machine; complete the `ai/` state list; AK-PREP evidence import; hand-off and conflict locations

| Field | Value |
|---|---|
| ID | CR-016 |
| Title | Transition → gate map (incl. new `BACKEND-REVIEWED`), Lite gates as gate IDs, `DESIGN-APPROVED` owner, `ai/` directories in 25.1, T4.2 imports `ai/prep/evidence/`, conflict and hand-off locations |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (CR-drafting subagent, AK-PREP PREP-05) |
| Status | IMPLEMENTED (owner decision CP-2, 2026-12-08: approved with recommended options; applied by `tooling/validators/apply-crs.sh --in-place`) |
| Class | process (+ spec-text) |
| Sources | GAP-015, GAP-016; CONFLICT-PREP-007; briefs G01 F16, G03 F-03, F-04, G07 F-22, G08 F4 |
| Impacted IDs | AK-CORE 0.2, 2.2, 3.2 (tree), 4.1 (Lite), 25.1, 26.1, new 26.1.2; gate IDs `BACKEND-VERIFIED` (approval), `BACKEND-REVIEWED` (new), `FULL-VERIFICATION` (exit state), `DESIGN-APPROVED`; CATALOG workflow skills 13 (`ak-verify-backend`), 19 (`ak-design-qa`); MP-ORCH source block; plan T4.2; FR-012, FR-028, FR-029, ACC-16 (gate engine and evidence import they test) |

## 1. Reason

- GAP-015 / G03 F-03: 2.2 says agents move forward only when "the exit gate of the current state has a `passed` record" (`AK-CORE.md:257`), but most transitions have no gate ID in 26.1 (`:2563–2583`): DOCS_DRAFTING, BOOTSTRAP_REVIEWED, DATA_FROZEN, BACKEND_VERIFIED → BACKEND_REVIEWED, FRONTEND_PLAN, FULL_VERIFICATION → VERIFICATION_REVIEWED, PRODUCTION → HYPERCARE → CLOSED, design-track NOT_STARTED/BRAND_INTAKE. The state machine cannot be enforced mechanically by the gate engine (T4.2).
- The approval example uses `gateId: "BACKEND-REVIEWED"` (`AK-CORE.md:2877`), which is not a gate in 26.1. 2.2 requires a human approval record for every `*_REVIEWED` state (`:274`), but `BACKEND-VERIFIED` mixes automated and owner approval ("Automated → Owner (phase summary)", `:2571`).
- `FULL-VERIFICATION` is listed as the exit of COMPLETION (`:2577`), while its evidence (Part 18.4, full verification) is produced in FULL_VERIFICATION and the catalog skill `ak-verify-full` runs in FULL_VERIFICATION (`AK-CORE-CATALOG.md:202`). FULL_VERIFICATION → VERIFICATION_REVIEWED then has no gate.
- G01 F16: Lite "mandatory gates: scope, security baseline, build/test, release" (`AK-CORE.md:433`) are not gate IDs and cannot be tested.
- G07 F-22: `DESIGN-APPROVED` has no owning workflow skill, although `AGENTS.md` rule 1 depends on DESIGN_APPROVED.
- GAP-016 / G03 F-04 / G08 F4: 25.1 (`AK-CORE.md:2484–2497`) lists only files; it omits directories the spec itself writes (`ai/evidence/`, `ai/runs/`, `ai/approvals/`, `ai/approvals/pending/`, `ai/recovery/`, `ai/conflicts/`, `ai/handoffs/`, `ai/reviews/`, `ai/evidence-staging/`) and AK-PREP's `ai/prep/`. T4.2 imports only `ai/evidence-staging/` (`AK-Core-Master-Implementation-Plan.md:201`), so AK-PREP evidence (`ai/prep/evidence/`, `ai/prep/EVIDENCE.md`) would never be imported ("evidence or it didn't happen").
- CONFLICT-PREP-007: conflicts are filed in `ai/OPEN-QUESTIONS.md` (`AK-CORE.md:110`, MP-ORCH `:57–58`) and in `ai/conflicts/CONFLICT-*.yaml` (Appendix A row 12, `:2768`); hand-offs are `ai/handoffs/*.yaml` (`:2769`) while the migration map put human hand-off documents in `docs/handoffs/` (MIGRATION-MAP M-11/M-14).
- No external facts are used.

## 2. Changes

Each location quotes the current text exactly and gives a unified diff (2 lines of context), rebased in the CP-2 fix round onto the tree after all earlier CRs in the canonical order (`INDEX.md`); it applies with plain `git apply` through `tooling/validators/apply-crs.sh` (no `--unidiff-zero`). Line numbers in the prose refer to base `c5b76a4`. Neighbouring lines are changed by CR-014 (3.2 `runs/` comment, line 413), CR-001 (MP-ORCH line 56; 26.1.1 intro) and CR-010 (plan T3.6, line 199); no line is replaced by two CRs.

### C1. AK-CORE 0.2: where conflict records live

`AK-CORE.md`, line 110. Current text (part of the line):

````text
raises a `CONFLICT` entry (`schemas/conflict-report.schema.json`) in `ai/OPEN-QUESTIONS.md`.
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -108,5 +108,5 @@
 7. Chat history and agent memory (never authoritative).
 
-When two sources at the same level conflict, the agent stops the affected work and raises a `CONFLICT` entry (`schemas/conflict-report.schema.json`) in `ai/OPEN-QUESTIONS.md`. It never picks one silently (Part 25.7).
+When two sources at the same level conflict, the agent stops the affected work and raises a `CONFLICT` record (`schemas/conflict-report.schema.json`) in `ai/conflicts/CONFLICT-<id>.yaml` and lists it with one line in `ai/OPEN-QUESTIONS.md`. It never picks one silently (Part 25.7).
 
 ## 0.3 Reading rules for agents
````

### C2. AK-CORE 3.2: project `ai/` directories

`AK-CORE.md`, line 412. Current text:

````text
│   ├── reviews/                   # Codex and subagent review reports
````

Proposed change:

````diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -417,4 +417,5 @@ Capability packs (Part 10) are not pre-built in 1.0: the first project that need
 │   ├── evidence/                  # one JSON/MD record per verification
 │   ├── reviews/                   # Codex and subagent review reports
+│   ├── approvals/  conflicts/  handoffs/  recovery/   # see Part 25.1
 │   └── runs/                      # logs of delegated Codex/Grok Build runs
 ├── .claude/  CLAUDE.md  AGENTS.md
````

### C3. AK-CORE 4.1: Lite mandatory gates as gate IDs

`AK-CORE.md`, line 433. Current text (first cells):

````text
| Mandatory gates | Scope, security baseline, build/test, release | All gates in Part 26 |
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -431,5 +431,5 @@
 | Sensitive data | None, no real payments | Normal PII, payments through a provider | Sensitive PII, money held, compliance duties |
 | Mandatory documents | Client Proposal, lean PRD, TRD-lite | All five documents | All five + data classification, DR plan, compliance evidence |
-| Mandatory gates | Scope, security baseline, build/test, release | All gates in Part 26 | All + tenant isolation, resilience, independent security review |
+| Mandatory gates | `DOCS-REVIEW` (scope), `BOOTSTRAP` (build/test baseline), `DESIGN-APPROVED` (when the project has UI), `FULL-VERIFICATION` with the Lite test floor (security baseline, build/test), `PRODUCTION-APPROVED` and `POST-RELEASE` (release); every other transition records `gateId: null` with reason `tier:lite` | All gates in Part 26 | All + tenant isolation, resilience, independent security review |
 | Test floor | Unit on critical logic, smoke E2E | Unit + integration + contract + E2E critical journeys + a11y + migration | Everything by risk + load/soak + DR + isolation |
 
````

### C4. AK-CORE 2.2: forward rule refers to the transition map

`AK-CORE.md`, line 257. Current text (second sentence of the line):

````text
Agents may only move forward when the exit gate of the current state has a `passed` record (Part 26).
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -255,5 +255,5 @@
 ## 2.2 Workflow state machine
 
-The project state lives in `ai/PROGRESS.json` (`workflow.state` for the main track, `workflow.designTrack` for the design track). Agents may only move forward when the exit gate of the current state has a `passed` record (Part 26).
+The project state lives in `ai/PROGRESS.json` (`workflow.state` for the main track, `workflow.designTrack` for the design track). Agents may only move forward when the gate of the transition has a `passed` record; transitions without a gate need the entry evidence named in the transition map (Part 26.1.2).
 
 ```text
````

### C5. AK-CORE 26.1: `BACKEND-VERIFIED` becomes automated; new `BACKEND-REVIEWED` gate

`AK-CORE.md`, line 2571. Current text:

````text
| `BACKEND-VERIFIED` | API_CONTRACT_READY | Automated → Owner (phase summary) | Part 13.4 checklist |
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2569,5 +2569,6 @@
 | `DATA-FREEZE` | DATA_MODELING | Automated + 2 independent reviews | DATA-FREEZE.md, migration tests, EXPLAIN results |
 | `API-CONTRACT` | BACKEND_BUILD | Automated | OpenAPI lint clean, Postman generated, breaking-change diff reviewed |
-| `BACKEND-VERIFIED` | API_CONTRACT_READY | Automated → Owner (phase summary) | Part 13.4 checklist |
+| `BACKEND-VERIFIED` | API_CONTRACT_READY | Automated | Part 13.4 checklist |
+| `BACKEND-REVIEWED` | BACKEND_VERIFIED | Owner (phase summary) | `BACKEND-VERIFIED` record; Swagger, Postman collection and test report reviewed |
 | `PAGE-MAP` | PAGE_MAP_READY | Automated | Catalog coverage 100% of PRD journeys/FR UI requirements; every page has a prompt |
 | `DESIGN-QA` | DESIGN_PRODUCTION | Automated | Coverage, a11y, responsive, RTL, scorecard ≥ 85, zero blockers |
````

### C6. AK-CORE 26.1: `DESIGN-APPROVED` owner and preparing skill

`AK-CORE.md`, line 2574. Current text:

````text
| `DESIGN-APPROVED` | DESIGN_QA | **Owner (mandatory)** | Owner approval record; snapshot in `design/approved/` |
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2572,5 +2572,5 @@
 | `PAGE-MAP` | PAGE_MAP_READY | Automated | Catalog coverage 100% of PRD journeys/FR UI requirements; every page has a prompt |
 | `DESIGN-QA` | DESIGN_PRODUCTION | Automated | Coverage, a11y, responsive, RTL, scorecard ≥ 85, zero blockers |
-| `DESIGN-APPROVED` | DESIGN_QA | **Owner (mandatory)** | Owner approval record; snapshot in `design/approved/` |
+| `DESIGN-APPROVED` | DESIGN_QA | **Owner (mandatory)**; request prepared by `ak-design-qa`, approval owner-only | Owner approval record; snapshot in `design/approved/` |
 | `FRONTEND-REVIEWED` | FRONTEND_BUILD | Owner (phase summary) | Fidelity, a11y, budgets, Codex review |
 | `INTEGRATION` | INTEGRATION | Automated | Wiring checklist, contract + E2E journeys green |
````

### C7. AK-CORE 26.1: `FULL-VERIFICATION` is the exit of FULL_VERIFICATION

`AK-CORE.md`, line 2577. Current text:

````text
| `FULL-VERIFICATION` | COMPLETION | Owner (phase summary) | Part 18.4 |
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2575,5 +2575,5 @@
 | `FRONTEND-REVIEWED` | FRONTEND_BUILD | Owner (phase summary) | Fidelity, a11y, budgets, Codex review |
 | `INTEGRATION` | INTEGRATION | Automated | Wiring checklist, contract + E2E journeys green |
-| `FULL-VERIFICATION` | COMPLETION | Owner (phase summary) | Part 18.4 |
+| `FULL-VERIFICATION` | FULL_VERIFICATION | Owner (phase summary) | Part 18.4 |
 | `STAGING-VERIFIED` | STAGING | Automated + client UAT sign-off (on the AK-Core sandbox the owner signs UAT) | Smoke, journeys, load, ZAP, restore drill, UAT record |
 | `PRODUCTION-APPROVED` | STAGING_VERIFIED | **Owner (mandatory)** + GitHub Environment approval | Go/no-go record |
````

### C8. AK-CORE 26.1.2 (new): transition and gate map

`AK-CORE.md`, line 2600. Current text:

````text
## 26.2 Gate record
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2598,4 +2598,42 @@
 | `AK-1.0` | AK9 | Owner | Release signed; fresh-machine bootstrap ≤ 1 working day; documents consistent with implementation |
 
+### 26.1.2 Transition and gate map
+
+Every transition of Part 2.2 is listed once. `gateId` in the transition record is the gate below, or `null` for a transition without a gate; such a transition needs the entry evidence named here.
+
+| Track | From → To | Gate | Approval | Entry evidence when there is no gate |
+|---|---|---|---|---|
+| main | INTAKE → DOCS_DRAFTING | — | Orchestrator | `ai/INTAKE.md` complete; tier recorded |
+| main | DOCS_DRAFTING → DOCS_REVIEW | — | Orchestrator | Every document mandatory for the tier drafted |
+| main | DOCS_REVIEW → DOCS_APPROVED | `DOCS-REVIEW` | Owner | — |
+| main | DOCS_APPROVED → BOOTSTRAP | — | Orchestrator | `DOCS-REVIEW` passed |
+| main | BOOTSTRAP → BOOTSTRAP_REVIEWED | `BOOTSTRAP` | Owner | — |
+| main | BOOTSTRAP_REVIEWED → DATA_MODELING | — | Orchestrator | `BOOTSTRAP` passed |
+| main | DATA_MODELING → DATA_FROZEN | `DATA-FREEZE` | Automated + 2 independent reviews | — |
+| main | DATA_FROZEN → BACKEND_BUILD | — | Orchestrator | `DATA-FREEZE` passed |
+| main | BACKEND_BUILD → API_CONTRACT_READY | `API-CONTRACT` | Automated | — |
+| main | API_CONTRACT_READY → BACKEND_VERIFIED | `BACKEND-VERIFIED` | Automated | — |
+| main | BACKEND_VERIFIED → BACKEND_REVIEWED | `BACKEND-REVIEWED` | Owner | — |
+| main | BACKEND_REVIEWED → FRONTEND_PLAN | — | Orchestrator | `BACKEND-REVIEWED` and `DESIGN-APPROVED` passed |
+| main | FRONTEND_PLAN → FRONTEND_BUILD | — | Orchestrator | `docs/10-frontend/FRONTEND-PLAN.md` complete |
+| main | FRONTEND_BUILD → FRONTEND_REVIEWED | `FRONTEND-REVIEWED` | Owner | — |
+| main | FRONTEND_REVIEWED → INTEGRATION | — | Orchestrator | `FRONTEND-REVIEWED` passed |
+| main | INTEGRATION → COMPLETION | `INTEGRATION` | Automated | — |
+| main | COMPLETION → FULL_VERIFICATION | — | Orchestrator | Remaining features of the release scope merged |
+| main | FULL_VERIFICATION → VERIFICATION_REVIEWED | `FULL-VERIFICATION` | Owner | — |
+| main | VERIFICATION_REVIEWED → STAGING | — | Orchestrator | `FULL-VERIFICATION` passed |
+| main | STAGING → STAGING_VERIFIED | `STAGING-VERIFIED` | Automated + UAT sign-off | — |
+| main | STAGING_VERIFIED → PRODUCTION_APPROVED | `MARKET-COMPLIANCE` (when a market profile applies), then `PRODUCTION-APPROVED` | Owner | — |
+| main | PRODUCTION_APPROVED → PRODUCTION | — | CI with GitHub Environment approval | `PRODUCTION-APPROVED` passed |
+| main | PRODUCTION → HYPERCARE | `POST-RELEASE` | Automated | — |
+| main | HYPERCARE → CLOSED | — | Owner (phase summary) | Handover pack delivered; hypercare period ended |
+| design | NOT_STARTED → BRAND_INTAKE | — | Orchestrator | Main track at `DATA_FROZEN` or later |
+| design | BRAND_INTAKE → PAGE_MAP_READY | — | Orchestrator | `BRAND-BRIEF.md` and `ART-DIRECTION.md` present |
+| design | PAGE_MAP_READY → DESIGN_PRODUCTION | `PAGE-MAP` | Automated | — |
+| design | DESIGN_PRODUCTION → DESIGN_QA | `DESIGN-QA` | Automated | — |
+| design | DESIGN_QA → DESIGN_APPROVED | `DESIGN-APPROVED` | Owner (mandatory) | — |
+
+`BOOTSTRAP-LOCAL` runs inside BOOTSTRAP and `SYNC` inside the CHANGE_REQUEST side state; neither moves the main track. Side states (BLOCKED, CHANGE_REQUEST, INCIDENT, PAUSED) return to the previous state with `gateId: null` and the record that closed them.
+
 ## 26.2 Gate record
 
````

### C9. AK-CORE 25.1: directories under `ai/`

`AK-CORE.md`, line 2497. Current text:

````text
| `LESSONS.md` | Reusable lessons → candidates for AK-Core updates | Orchestrator |
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2497,4 +2497,21 @@
 | `LESSONS.md` | Reusable lessons → candidates for AK-Core updates | Orchestrator |
 
+Directories under `ai/`:
+
+| Directory | Content | Written by |
+|---|---|---|
+| `evidence/` | Evidence records and gate records (`<gate>/<date>/`) | `ak evidence add` and `ak gate` only |
+| `evidence-staging/` | Evidence recorded before `ak evidence add` exists (AK0–AK3); imported at T4.2 | Orchestrator (bootstrap only) |
+| `approvals/` | Signed approval records, rendered into `APPROVALS.md` | `ak approve` (owner only) |
+| `approvals/pending/` | Pending approval requests `<GATE-ID>.json` | Orchestrator (request only, never approval) |
+| `reviews/` | Review reports and findings JSON (Appendix A.2) | Review adapters, reviewer subagents |
+| `runs/` | Logs of delegated agent runs | `tooling/agents/` adapters |
+| `recovery/` | Recovery notes `<timestamp>.md` (25.5) | Orchestrator |
+| `conflicts/` | Conflict records `CONFLICT-*.yaml` (Appendix A.7); each open one is listed in `OPEN-QUESTIONS.md` | Any agent |
+| `handoffs/` | Machine hand-off records `*.yaml` between agents (`handoff.schema.json`) | Orchestrator and delegating agents |
+| `prep/` | Record of the pre-stage AK-PREP in AK-Core itself (decisions, gaps, conflict register, evidence, reviews, hand-off); read-only after AK-PREP closes; its evidence is imported at T4.2 | AK-PREP sessions only |
+
+Hand-off documents written for people or other surfaces (Claude chat, Claude Cowork) live in `docs/handoffs/`, not in `ai/handoffs/`.
+
 ## 25.2 Resume protocol (`/ak`)
 
````

### C10. MP-ORCH: where conflict records live

`AK-Core-Master-Prompt.md`, lines 57–58. Current text:

````text
Precedence and ownership: AK-CORE.md Part 0.2. Report any conflict as a CONFLICT record in
ai/OPEN-QUESTIONS.md (schemas/conflict-report.schema.json); never resolve a conflict silently.
````

Proposed change:

````diff
diff --git a/AK-Core-Master-Prompt.md b/AK-Core-Master-Prompt.md
--- a/AK-Core-Master-Prompt.md
+++ b/AK-Core-Master-Prompt.md
@@ -56,5 +56,6 @@ SOURCE OF TRUTH (in this folder; read through subagents, never load everything i
 - AK-Core-Master-Implementation-Plan.md pre-stage AK-PREP, stages AK0–AK9, weeks 0–24, tasks T<week>.<n>, gates, milestones
 Precedence and ownership: AK-CORE.md Part 0.2. Report any conflict as a CONFLICT record in
-ai/OPEN-QUESTIONS.md (schemas/conflict-report.schema.json); never resolve a conflict silently.
+ai/conflicts/ (schemas/conflict-report.schema.json), listed in ai/OPEN-QUESTIONS.md; never resolve a
+conflict silently.
 
 FIRST: DECIDE WHERE WE ARE
````

### C11. Plan T4.2: import AK-PREP evidence

`AK-Core-Master-Implementation-Plan.md`, line 201. Current text (part of the line):

````text
`ak evidence add` (sole evidence writer; imports `ai/evidence-staging/` from AK0–AK3)
````

Proposed change:

````diff
diff --git a/AK-Core-Master-Implementation-Plan.md b/AK-Core-Master-Implementation-Plan.md
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -233,5 +233,5 @@ AK-PREP is a pre-stage (owner decision D-01). It takes no plan week, so R1 (week
 | T3.6 | Generate `prompts/21-INDEPENDENT-REVIEW.md` from the Master Prompt; verify and harden the Codex adapters built in AK-PREP (`run-codex-review.sh` diff and path modes, mktemp, delimited data, read-only sandbox; `run-codex-task.sh`; findings schema; profiles in `tooling/codex/`); second-reviewer rule for high-risk diffs | CC | `tooling/agents/`, `prompts/` | ACC-08; FR-166 |
 | T4.1 | CLI core: `doctor` (+ `--write-mcp`), `state` (+ `--recover`), `gate`, `approve` | CC/backend-builder | `tooling/ak-cli` | FR-007, 008, 009, 012, 015, 016; ACC-18 |
-| T4.2 | Gate engine + `ak evidence add` (sole evidence writer; imports `ai/evidence-staging/` from AK0–AK3) + PROGRESS updater with two-track rules | CC/backend-builder | Gate engine, CLI | FR-012, FR-028, FR-029; ACC-16 |
+| T4.2 | Gate engine + `ak evidence add` (sole evidence writer; imports `ai/evidence-staging/` from AK0–AK3 and `ai/prep/evidence/` with `ai/prep/EVIDENCE.md` from AK-PREP, keeping original timestamps and checksums) + PROGRESS updater with two-track rules | CC/backend-builder | Gate engine, CLI | FR-012, FR-028, FR-029; ACC-16 |
 | T4.3 | Validators: schemas, traceability, forbidden words, drift framework | CX | `tooling/validators` | FR-021; seeded orphans fail |
 | T4.4 | Catalog import from `AK-CORE-CATALOG.md` → `catalogs/**`; `baseline-266.txt`; `catalog:validate/report/render`; registry pin check | CX | `catalogs/`, validator | FR-014, 170, 171; ACC-14, ACC-15 |
````

### C12. CATALOG `ak-verify-backend`: prepares `BACKEND-REVIEWED`

`AK-CORE-CATALOG.md`, line 192. Current text (part of the line):

````text
| P10, P37 | BACKEND-VERIFIED |
````

Proposed change:

````diff
--- a/AK-CORE-CATALOG.md
+++ b/AK-CORE-CATALOG.md
@@ -190,5 +190,5 @@
 | 11 | `ak-backend-module` | BACKEND_BUILD | model | P09, P30 | — | module code, tests, OpenAPI | nestjs-module-architecture, nestjs-rest-api-engineering, bullmq-job-engineering | backend-builder | PLANNED |
 | 12 | `ak-api-contract` | API_CONTRACT_READY | model | P10 | API-CONTRACT | openapi.yaml, Postman, API-GUIDE, EVENTS | openapi-contract-engineering, swagger-and-postman-docs, api-versioning-and-deprecation | backend-builder | PLANNED |
-| 13 | `ak-verify-backend` | BACKEND_VERIFIED | model | P10, P37 | BACKEND-VERIFIED | evidence, gate record, phase summary | release-acceptance-testing, integration-test-engineering, authorization-rbac-abac | test-engineer, security-reviewer | PLANNED |
+| 13 | `ak-verify-backend` | BACKEND_VERIFIED | model | P10, P37 | BACKEND-VERIFIED; prepares the `BACKEND-REVIEWED` owner request | evidence, gate record, phase summary | release-acceptance-testing, integration-test-engineering, authorization-rbac-abac | test-engineer, security-reviewer | PLANNED |
 | 14 | `ak-brand-intake` | BRAND_INTAKE | model | P11 | — | BRAND-BRIEF.md | brand-to-interface-translation, creative-art-direction | design-intake | PLANNED |
 | 15 | `ak-art-direction` | BRAND_INTAKE | model | P11, P31 | — | ART-DIRECTION.md, tokens.json | creative-art-direction, design-token-engineering, color-system-design, typography-direction | design-intake | PLANNED |
````

### C13. CATALOG `ak-design-qa`: prepares `DESIGN-APPROVED`

`AK-CORE-CATALOG.md`, line 198. Current text (part of the line):

````text
| P12 | DESIGN-QA |
````

Proposed change:

````diff
--- a/AK-CORE-CATALOG.md
+++ b/AK-CORE-CATALOG.md
@@ -196,5 +196,5 @@
 | 17 | `ak-page-map` | PAGE_MAP_READY | model | P33, P34 | PAGE-MAP | PAGE-MAP.html with master/guide/page prompts | page-design-specification, luxury-visual-quality | design-intake | PLANNED |
 | 18 | `ak-design-ingest` | DESIGN_PRODUCTION | model | P35, P12 | — | validated exports, catalog statuses | design-handoff-analysis | design-intake | PLANNED |
-| 19 | `ak-design-qa` | DESIGN_QA | model | P12 | DESIGN-QA | DESIGN-QA report, corrective prompts | design-critique, accessibility-testing, visual-regression-triage | design-intake | PLANNED |
+| 19 | `ak-design-qa` | DESIGN_QA | model | P12 | DESIGN-QA; prepares the `DESIGN-APPROVED` owner request (approval owner-only) | DESIGN-QA report, corrective prompts | design-critique, accessibility-testing, visual-regression-triage | design-intake | PLANNED |
 | 20 | `ak-frontend-plan` | FRONTEND_PLAN | model | P13 | — | FRONTEND-PLAN.md, task graph | angular-architecture, angular-design-system, design-handoff-analysis | design-intake | PLANNED |
 | 21 | `ak-frontend-page` | FRONTEND_BUILD | model | P14 | FRONTEND-REVIEWED | pages, stories, tests | angular-component-engineering, angular-ssr-hybrid-rendering, accessible-motion | frontend-builder | PLANNED |
````

## 3. Impact

- Gate IDs: new `BACKEND-REVIEWED` (owner); `BACKEND-VERIFIED` becomes automated only; `FULL-VERIFICATION` moves from the exit of COMPLETION to the exit of FULL_VERIFICATION. The A.5 approval example (`gateId: "BACKEND-REVIEWED"`, `AK-CORE.md:2877`) becomes valid without an edit. Decision D8 (`:3060`, "BACKEND_REVIEWED (owner-approved BACKEND_VERIFIED)") stays consistent.
- `governance/gates/*.yaml` (AK3) must contain one file per gate ID in 26.1 including `BACKEND-REVIEWED`; the gate engine (T4.2) reads 26.1.2 as its transition table.
- Requirements: FR-012, FR-028, FR-029, ACC-16 (gate engine, evidence import) are implemented against 26.1.2 and the extended T4.2 scope. No ID changes.
- Skills: `ak-verify-backend` and `ak-design-qa` prepare pending owner requests; approval stays owner-only (`ak approve`).
- Hand-offs and conflicts (CONFLICT-PREP-007): machine records stay in `ai/handoffs/` and `ai/conflicts/`; human hand-off documents live in `docs/handoffs/`; during AK-PREP the register `ai/prep/CONFLICTS.md` is the AK-PREP view and is not migrated.
- Files: `AK-CORE.md`, `AK-CORE-CATALOG.md`, `AK-Core-Master-Prompt.md`, `AK-Core-Master-Implementation-Plan.md`.
- Effort: about 1 hour for the text; the gate engine work is T4.2.

## 4. Risk and rollback

- Risk: an extra owner gate (`BACKEND-REVIEWED`) adds a stop. It replaces the owner part of `BACKEND-VERIFIED`, so the number of owner stops does not change.
- Risk: moving `FULL-VERIFICATION` changes when the owner sees the full-verification summary (after verification instead of before). That is the intended order (evidence first, then approval).
- Risk: Lite projects skip gates. Mitigation: skipped transitions record `gateId: null` with reason `tier:lite`, so the gate engine and audits can see them; Lite never removes the controls listed in 4.1.
- Rollback: revert the commit; no data depends on it before T4.2 is built.

## 5. Options

| Option | Consequence |
|---|---|
| **A. Explicit transition map; new `BACKEND-REVIEWED`; `FULL-VERIFICATION` at FULL_VERIFICATION; gate-less transitions with named entry evidence (recommended)** | Every transition is enforceable; minimal new gate IDs (one) |
| B. Add a gate ID for every transition (about 15 new gates) | Fully uniform, but many trivial gates and gate files with no real checks |
| C. Keep 26.1 and state that `*_REVIEWED` transitions reuse the preceding gate's approval record | No new ID, but `BACKEND-VERIFIED` stays half automated, half owner, and the A.5 example stays invalid |

Location sub-choice for conflicts: (1) `ai/conflicts/` record + one line in `ai/OPEN-QUESTIONS.md` **(recommended; matches Appendix A row 12)**; (2) only `ai/OPEN-QUESTIONS.md` (then Appendix A row 12 and A.7 must change).

## 6. Verification

After applying:

```bash
python3 - <<'EOF'   # every 2.2 transition appears exactly once in 26.1.2; every gate in 26.1.2 is defined in 26.1
import re
t = open("AK-CORE.md", encoding="utf-8").read()
sm = t[t.index("## 2.2 Workflow state machine"):t.index("Side states (enter from any state")]
main = re.findall(r"[A-Z_]{3,}", re.sub(r"\(.*?\)", "", sm[sm.index("MAIN TRACK"):sm.index("DESIGN TRACK")]))
main = [s for s in main if s not in ("MAIN_TRACK", "TRACK", "MAIN")]
design = ["NOT_STARTED","BRAND_INTAKE","PAGE_MAP_READY","DESIGN_PRODUCTION","DESIGN_QA","DESIGN_APPROVED"]
m = t[t.index("### 26.1.2 Transition and gate map"):t.index("## 26.2 Gate record")]
rows = re.findall(r"^\| (main|design) \| ([A-Z_]+) → ([A-Z_]+) \| (.*?) \|", m, re.M)
want = {("main",a,b) for a,b in zip(main, main[1:])} | {("design",a,b) for a,b in zip(design, design[1:])}
got = {(r[0],r[1],r[2]) for r in rows}
assert want == got, (want - got, got - want)
gl = t[t.index("## 26.1 Gate list"):t.index("### 26.1.1")]
defined = set(re.findall(r"^\| `([A-Z0-9-]+)` \|", gl, re.M))
used = set(re.findall(r"`([A-Z][A-Z0-9-]+)`", " ".join(r[3] for r in rows)))
assert used <= defined, used - defined
print("transition map complete:", len(rows), "rows")
EOF
grep -n "BACKEND-REVIEWED" AK-CORE.md            # 26.1 row, 26.1.2 row, A.5 example
node tooling/validators/check-references.mjs --strict-ids
```

Patch check: `tooling/validators/apply-crs.sh` applies all CRs in canonical order with plain `git apply` (fix round, 2026-12-07, exit 0).
