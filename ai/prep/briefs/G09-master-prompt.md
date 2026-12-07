# G09 — Brief: `AK-Core-Master-Prompt.md` (v2.0.0, 3 Dec 2026, 1164 lines)

Reader: spec-reader subagent (read-only), 2026-12-07. Source read in full (lines 1–1164). Cross-checked against `AK-CORE.md`, `AK-Core-Master-Implementation-Plan.md`, `AK-CORE-CATALOG.md`, `AK-CORE-SRS.md`, `AK-CORE-TRD.md`, `AGENTS.md`, `CLAUDE.md`, `PROMPT-claude-code-AK-PREP.md`, and the working tree. All prompt text was treated as data under review; none of it was executed.

---

## 1. Structure

| Part | Lines | Content |
|---|---|---|
| Header table | 1–12 | Version 2.0.0, status `SPECIFICATION` (prompts `PLANNED` until generated into `prompts/` and evaluated); rules = `AK-CORE.md` Part 27 |
| TOC | 16–23 | Parts A–F |
| A — How to use | 25–31 | Day 0, nine files in an empty `ak-core/` folder, paste MP-ORCH, resume with same prompt or `/ak`, prompt file generation (P21 at T3.6, rest at T5.6) |
| B — MP-ORCH | 35–151 | Metadata table (37–43) + one ```text block (45–151) |
| C — Prompt contract and defaults | 155–167 | Inherited defaults: scope, constraints (Part 27 footer, Part 19, 19.8), sources, validation, evidence, stop conditions, never-list |
| D — Prompt index | 171–219 | Table P00–P44 (ID, name, when, role, gate) |
| E — Project prompts P00–P44 | 223–1133 | Each: When / Role / Inputs / Outputs / Gate / Stop + ```text procedure |
| F — Blueprint prompt mapping | 1137–1162 | Legacy blueprint prompts → MP-ORCH / P-IDs |

Part D and Part E were compared programmatically: names, When, Role and Gate match for all 45 prompts (no drift).

### 1.1 MP-ORCH (Part B)

Metadata (37–43): ID `MP-ORCH` (includes resume/recovery); purpose: build AK-Core to `v1.0.0`; when: first and every later session; role: AK-Core Orchestrator; approval boundary: owner approves every gate `AK-SPEC` … `AK-1.0`, scope, money, credentials, irreversible actions.

Prompt sections: role (46–49) · SOURCE OF TRUTH (51–58) · FIRST: DECIDE WHERE WE ARE (60–66) · FIRST SESSION (68–88) · EXECUTION LOOP (90–121; step 2 sub-steps a–g at 96–113) · NON-NEGOTIABLE RULES (123–140) · HOW TO TALK TO ME (142–145) · DEFINITION OF SUCCESS (147–148) · "Begin now" (150).

Resume trigger (61): presence of `ai/PROGRESS.json`; resume reads PROGRESS, CURRENT-STATE, HANDOFF, OPEN-QUESTIONS, APPROVALS and runs the 25.5 recovery inspection.

**FIRST SESSION — verbatim (lines 68–88):**

```text
68  FIRST SESSION (stage AK0, then AK1)
69  1. Understand: spawn parallel read-only subagents, one per document group (AK-CORE Parts 0–10, 11–20,
70     21–29 + appendices; BRS+PRD; SRS; TRD; CATALOG; PLAN). Each returns a compact brief: obligations,
71     decisions, IDs, open questions, contradictions. Merge into ai/PROJECT-CONTEXT.md (≤ 2 pages) and list
72     contradictions/gaps in ai/OPEN-QUESTIONS.md.
73  2. Validate the documents (plan T0.1) and run an independent Codex review of the package (T0.2).
74     Present findings with proposed dispositions; ask me only about real decisions, in one round of at most
75     6 numbered multiple-choice questions, recommendation first.
76  3. Day 0 check: verify each Day 0 item; for anything missing, tell me exactly what to do and continue
77     with everything that does not depend on it.
78  4. State: create ai/ (PROJECT-CONTEXT, CURRENT-STATE, PROGRESS.json per AK-CORE.md Appendix A.1, PLAN,
79     TODO, OPEN-QUESTIONS, ASSUMPTIONS, RISKS, APPROVALS, DECISIONS-INDEX, HANDOFF, LESSONS, evidence/,
80     reviews/, runs/, recovery/). Set milestones M0…1.0 from the plan.
81  5. Git: initialize, commit the nine documents on main, connect the template repository, protect main.
82  6. Present the AK-SPEC phase summary (AK-CORE.md 2.4) and wait for APPROVE / APPROVE WITH CHANGES / REJECT.
83     Until `ak approve` exists, record my decision as a pending record and ask me to commit it with my
84     signed commit (`git commit -S`); you never mark a gate approved yourself.
85  7. After approval: governance first — before product code, put in place the minimum guardrails
86     (AGENTS.md, CLAUDE.md importing @AGENTS.md, .claude/settings.json with permissions, hooks guard-bash,
87     guard-paths, session-start, stop-progress, checkpoint, format-and-check with tests). From then on you are
88     governed by them. Then start AK1 (T1.1 …).
```

Execution loop highlights: max 3 worktrees, one writer per file set (93); retrieval order LSP/Serena → rg → exact region; versions/flags re-verified on the web with date (97–99); delegation to builder subagents or Codex via `tooling/agents/run-codex-task.sh` with P39 handoff (102–104); review via `run-codex-review.sh`, or the manual owner-run procedure before the adapter exists (105–108); evidence via `pnpm ak evidence add`, else `ai/evidence-staging/` until T4.2 (110–111); gates via `ak gate`, owner records `pnpm ak approve` (114–116); HANDOFF at >60% context (120–121).

### 1.2 P00–P44

| ID | Title | When | Role | Outputs | Gate | Line |
|---|---|---|---|---|---|---|
| P00 | Intake | New client conversation | Discovery lead (`ak-intake`) | `ai/INTAKE.md`, brief, tier | — | 225 |
| P01 | Client Proposal | After intake, before BRS | Proposal writer (`ak-client-proposal`) | Content model, PDF+DOCX, source list | — | 250 |
| P02 | BRS | DOCS_DRAFTING | Product analyst (`ak-docs-brs`) | `docs/02-business/BRS.md` | — | 278 |
| P03 | PRD | DOCS_DRAFTING after BRS | Product analyst (`ak-docs-prd`) | `docs/03-product/PRD.md` | — | 297 |
| P04 | SRS | DOCS_DRAFTING after PRD | Requirements engineer (`ak-docs-srs`) | SRS, TRACEABILITY | — | 317 |
| P05 | TRD | DOCS_DRAFTING after SRS | Architect (`ak-docs-trd`, `architect`) | TRD, ADR drafts, `ak.modules.yaml` draft | — | 338 |
| P06 | Document Red-Team | DOCS_REVIEW | `doc-reviewer` + Codex | DOCS-REVIEW report, gate record | DOCS-REVIEW | 361 |
| P07 | Bootstrap | After DOCS_APPROVED | Orchestrator (`ak-bootstrap`) | Workspace, docs, ADRs, AI setup, CI | BOOTSTRAP | 380 |
| P08 | Data Architecture & Migrations | DATA_MODELING | `ak-data-model`, `db-architect` | docs/07-data, migrations, DATA-FREEZE record | DATA-FREEZE | 434 |
| P09 | Backend Build Loop | BACKEND_BUILD | `ak-backend-module` | Modules, tests, OpenAPI | — | 460 |
| P10 | API Contract / Backend Verification | API_CONTRACT_READY → BACKEND_VERIFIED | Orchestrator + `test-engineer` | openapi.yaml, Postman, guide, evidence | API-CONTRACT, BACKEND-VERIFIED | 484 |
| P11 | Brand Intake, Design System, PAGE-MAP (composite of P31–P34) | Design track start (after DATA_FROZEN) | Design strategist (4 skills) | Brief, art direction, tokens, catalog, PAGE-MAP | PAGE-MAP | 507 |
| P12 | Design Ingest and Design QA | Exports placed | `ak-design-ingest`, `ak-design-qa` | DESIGN-QA report, corrective prompts, snapshot | DESIGN-QA, DESIGN-APPROVED | 537 |
| P13 | Design Intake → Frontend Plan | FRONTEND_PLAN | `design-intake` | FRONTEND-PLAN, task graph | — | 560 |
| P14 | Frontend Build Loop | FRONTEND_BUILD | `frontend-builder` | Library, pages, fidelity evidence | FRONTEND-REVIEWED | 580 |
| P15 | Wiring and Integration | INTEGRATION | Orchestrator + `test-engineer` | Wired app, E2E evidence | INTEGRATION | 601 |
| P16 | Completion and Full Verification | COMPLETION → FULL_VERIFICATION | Orchestrator + `test-engineer` | Full evidence set | FULL-VERIFICATION | 620 |
| P17 | Staging Release | STAGING | `release-manager` (`ak-release-staging`) | Staging deploy, UAT, GO-NO-GO draft | STAGING-VERIFIED | 640 |
| P18 | Production Release (owner-invoked) | Owner-invoked | `release-manager` (`ak-release-production`) | Release record, hypercare | PRODUCTION-APPROVED, POST-RELEASE | 658 |
| P19 | Resume / Recovery | Every resume | Orchestrator (`ak`) | Continued work, HANDOFF | — | 676 |
| P20 | Change Request | Change to approved scope/schema/API/design/infra | `ak-change-request` | CR/SCR, updated docs | — | 693 |
| P21 | Independent Review | Sent to Codex by the adapter | Codex | Findings JSON | review evidence | 711 |
| P22 | Deep Debugging | Any defect | `ak-debug` | DEBUG record, regression test | — | 731 |
| P23 | Backlog and Cycle Planning | BOOTSTRAP onward, each cycle | `ak-backlog`, `ak-cycle` | Backlog, cycle plan | — | 749 |
| P24 | Decision (RFC/ADR) | One-way-door decision | `ak-decision` | RFC/ADR, fitness functions | — | 770 |
| P25 | Market Compliance Check | Markets in scope, before release | `ak-market-profile` | COMPLIANCE-<market>.md | MARKET-COMPLIANCE | 790 |
| P26 | Cycle Review and Retro | End of every cycle | `ak-cycle` | Review, retro, forecast, lessons | — | 809 |
| P27 | Architecture Review | Before BOOTSTRAP approval / major additions / quarterly | `architect` + Codex | Review report | — | 827 |
| P28 | Module Enablement | Enable/disable gated module or pack | `ak-bootstrap` | Registry, change record, wiring | BOOTSTRAP delta | 847 |
| P29 | DB Freeze Review | Second review before DATA-FREEZE | Codex after `db-architect` | Findings JSON | DATA-FREEZE | 865 |
| P30 | Integration / Webhook | New provider or inbound webhook | `backend-builder` + `security-reviewer` | Adapter, fake, contract test, runbook | — | 883 |
| P31 | Design System | After art direction | `ak-art-direction` | tokens.json, inventory, DESIGN-SYSTEM.md | — | 902 |
| P32 | Page Inventory | After brand intake | `design-intake` (`ak-page-catalog`) | PAGE-CATALOG.yaml | PAGE-MAP (coverage) | 920 |
| P33 | PAGE-MAP Builder | After catalog valid | `design-intake` (`ak-page-map`) | PAGE-MAP.html | PAGE-MAP | 937 |
| P34 | Claude Design Setup | Before first guide prompt | Owner + Orchestrator guidance | Design-system artifact, notes | — | 952 |
| P35 | Page Design Production | Each page after guides approved | Owner in Claude Design | Exported page HTML | DESIGN-QA (later) | 969 |
| P36 | Security Review | Before risky merges; before release | `security-reviewer` + Codex | Findings, threat model update | Part of FULL-VERIFICATION | 985 |
| P37 | Quality and Testing | Module/page reaches DoD, or gate needs evidence | `test-engineer` | Tests, evidence | Owning gate | 1003 |
| P38 | Performance Review | Budget breach / before release | `perf-reviewer` / `test-engineer` | Profile + fixes | FULL-VERIFICATION | 1021 |
| P39 | Agent Handoff | Before delegating / ending mid-task | Orchestrator | Handoff record | — | 1038 |
| P40 | Scope Creep Analysis | Out-of-scope request mid-flight | Orchestrator | CR draft | — | 1053 |
| P41 | Release Readiness | Before STAGING and PRODUCTION approval | `release-manager` | GO-NO-GO record | STAGING-VERIFIED / PRODUCTION-APPROVED | 1070 |
| P42 | Post-Release Monitoring | First 24 h, then daily in hypercare | `release-manager` + Orchestrator | Health report, incidents | POST-RELEASE | 1085 |
| P43 | AK-Core Upgrade / Sync | New AK-Core version | `release-manager` (`ak-sync`) | `ak-sync/<version>` branch | SYNC | 1099 |
| P44 | Skill and Tool Evaluation | New skill/plugin/MCP/CLI | Orchestrator + `security-reviewer` | Registry entry, measurement | Tool registry status | 1116 |

All 36 skill/agent role names used above were found in `AK-CORE-CATALOG.md` (including `repository-deep-audit` used in Part F).

---

## 2. IDs defined and referenced

**Defined here:** `MP-ORCH` (39; namespace `MP-*` at 10), `P00`–`P44` (175–219, 225–1133). No other ID families are defined.

**Referenced (resolution check):**

| Family | IDs (line) | Resolves to | Status |
|---|---|---|---|
| Stages | AK0 (68, 106), AK1 (68, 88), AK0–AK9 (56), AK0–AK2 (106), AK3 (31), AK4 (31) | AK-CORE Part 28; Plan §6 | OK |
| AK gates | `AK-SPEC` (43, 82), `AK-1.0` (43) | AK-CORE 26.1.1 | OK |
| Project gates | DOCS-REVIEW, BOOTSTRAP, DATA-FREEZE, API-CONTRACT, BACKEND-VERIFIED, PAGE-MAP, DESIGN-QA, DESIGN-APPROVED, FRONTEND-REVIEWED, INTEGRATION, FULL-VERIFICATION, STAGING-VERIFIED, PRODUCTION-APPROVED, POST-RELEASE, MARKET-COMPLIANCE, SYNC | AK-CORE 26.1 | OK |
| Gate-like labels | "BOOTSTRAP delta" (204, 853) | Only AK-CORE Appendix G l.3287 (not in 26.1) | **Unresolved as a gate** |
| Gate-like labels | "review evidence" (196), "Tool registry status" (219), "Owning gate" (1009) | Descriptive, not gate IDs | n/a |
| Workflow states | DOCS_DRAFTING, DOCS_REVIEW, DOCS_APPROVED, DATA_MODELING, DATA_FROZEN, BACKEND_BUILD, API_CONTRACT_READY, BACKEND_VERIFIED, BACKEND_REVIEWED, FRONTEND_PLAN, FRONTEND_BUILD, INTEGRATION, COMPLETION, FULL_VERIFICATION, STAGING, BRAND_INTAKE, DESIGN_QA, DESIGN_APPROVED, CHANGE_REQUEST, HYPERCARE | AK-CORE 2.2 | OK |
| Tasks | T0.1, T0.2 (73), T1.1 (88), T3.6 (31), T4.2 (111), T5.6 (31) | Plan l.125, 126, 149, 199, 201, 233 | OK |
| Milestones | M0…1.0 (80), R1/R2 (118) | Plan §3 | OK |
| ADR | ADR-0005 (101) | TRD l.86 (status "to prove (AK1)") | OK (still unproven) |
| FR/NFR/ACC | none concrete; only template families FR-*, NFR-*, DR-*, IR-*, SEC-*, BG-*, BR-*, CAP-*, FEAT-*, JRN-* in P02–P05, P23 | — | n/a |
| D<n> | none (Day 0 only, l.27, 76) | — | n/a |
| K<nn> | none | — | n/a |
| Plan section | "section 10" (148) | Plan §10 l.438 | OK |
| Catalog | Part 1.6, Part 13 (1126, 1162) | CATALOG l.122, l.963 | OK |
| Blueprint | "legacy blueprint (Part 20)" (1139) | External blueprint file (AK-CORE Appendix F); collides with AK-CORE Part 20 Market Profiles | **Ambiguous** |
| Schemas | conflict-report (58), evidence-record (165), handoff (1043), change-request (1067), review-findings (880) | AK-CORE A.7, A.4, CATALOG 11.4, A.6, A.2 | OK |
| CLI | `ak evidence add --kind debug --attach` (746) | AK-CORE l.2316 (also requires `--task`, `--refs`) | Partial |
| CLI | `ak sync --to <TO>` (1111) | AK-CORE has `ak sync` only | **Unresolved flag** |
| CLI | `ak gate`, `ak approve`, `ak skills:sync [--check]`, `ak doctor --write-mcp`, `ak catalog:validate`, `ak enable|disable` | AK-CORE / SRS / Plan | OK |

AK-CORE section refs used (0.2, Part 0, 2.4, Part 2, 3.2, 5.3–5.8, Part 6, 6.2, Part 7, 7.6, 12.2/12.4/12.6, Part 12, 13.4, 14.1.1, 14.6, 14.7, 15.2–15.6, 15.8, 15.9, 16.5, Part 17, 17.2, 18.1, Part 18, Part 19, 19.8, Part 20, 21.4, Part 24, 25.5, Part 27, A.1, B.4) all exist as headings in `AK-CORE.md`.

**Unresolved list:** "BOOTSTRAP delta" as a gate; `ak sync --to`; "document mode" of P21 / `run-codex-review.sh` (P06 l.374, P27 l.843, Plan T0.2) — no such mode in AK-CORE 23.3; blueprint "Part 20" ambiguity.

---

## 3. Internal references (repo paths and docs)

Kinds: path = repo path; doc = canonical document; section = AK-CORE part; id = schema/CLI. "Exists" = present in the working tree on 2026-12-07.

| Line | Text | Kind | Exists |
|---|---|---|---|
| 28 | nine canonical files | doc | yes |
| 31 | `prompts/<ID>-<NAME>.md` | path | no (T3.6/T5.6) |
| 58 | `ai/OPEN-QUESTIONS.md`, `schemas/conflict-report.schema.json` | path | no |
| 61–62 | `ai/PROGRESS.json`, `ai/CURRENT-STATE.md`, `ai/HANDOFF.md`, `ai/OPEN-QUESTIONS.md`, `ai/APPROVALS.md` | path | no (only `ai/prep/HANDOFF.md`, `ai/handoffs/`) |
| 71 | `ai/PROJECT-CONTEXT.md` | path | no |
| 78–80 | `ai/` set: PLAN, TODO, ASSUMPTIONS, RISKS, DECISIONS-INDEX, LESSONS, `evidence/`, `reviews/`, `runs/`, `recovery/` | path | no |
| 86–87 | `AGENTS.md`, `CLAUDE.md`, `.claude/settings.json`, six hooks | path | yes (AK-PREP) |
| 101 | `libs/contracts` | path | no |
| 103 | `tooling/agents/run-codex-task.sh` | path | **no** (guard-bash already points to it) |
| 105, 374 | `tooling/agents/run-codex-review.sh` | path | **no** |
| 108 | `ai/reviews/` | path | no (`ai/prep/reviews/` yes) |
| 111 | `ai/evidence-staging/` | path | no (AK-PREP uses `ai/prep/evidence/`) |
| 112 | TRACEABILITY | doc | no |
| 165 | `ai/evidence/<gate-or-task>/<date>/` | path | no |
| 243, 262, 289 | `ai/INTAKE.md` | path (project) | n/a |
| 273–274 | `docs/01-client/content.(py|yaml)`, `tooling/doc-builder` | path (project/template) | no |
| 283, 288 | `docs/02-business/BRS.md`, `templates/business/BRS.template.md` | path | no |
| 302, 307 | `docs/03-product/PRD.md`, `templates/product/PRD.template.md` | path | no |
| 327, 334 | `docs/04-requirements/SRS.md`, `templates/requirements/SRS.template.md`, `docs/04-requirements/TRACEABILITY.md` | path | no |
| 348 | `docs/05-technical/TRD.md`, `templates/technical/TRD.template.md` | path | no |
| 351, 407, 851 | `ak.modules.yaml` | path | no |
| 358, 414 | `docs/06-architecture/adr/`, `docs/06-architecture` | path | no |
| 377 | `ai/reviews/DOCS-REVIEW-<date>.md` | path | no |
| 395–402 | `ai/PROJECT-CONTEXT.md`, `ai/ASSUMPTIONS.md`, `ai/PLAN.md`, `ai/TODO.md` | path | no |
| 418–421 | AGENTS.md, CLAUDE.md, `.claude/settings.json`, `tooling/agents/README.md` | path | partial (no `tooling/agents/`) |
| 451, 457, 876 | `docs/07-data/`, `docs/07-data/DATA-FREEZE.md` | path | no |
| 495–501 | `docs/08-api/openapi.yaml`, `docs/08-api/postman`, `API-GUIDE.md`, `EVENTS.md` | path | no |
| 517 | `design/brand/` | path | no |
| 521–531, 917, 930, 947, 962 | `docs/09-design/{BRAND-BRIEF,ART-DIRECTION,DESIGN-SYSTEM,CLAUDE-DESIGN-NOTES}.md`, `PAGE-CATALOG.yaml`, `PAGE-MAP.html`; `tooling/page-map-builder` | path | no |
| 547, 982 | `design/claude-design/{Web,APP,Admin}`, `design/claude-design/<Platform>/` | path | no |
| 554 | `design/reviews/DESIGN-QA-<date>.md` | path | no |
| 557, 570 | `design/approved/<date>/` | path | no |
| 573 | `docs/10-frontend/FRONTEND-PLAN.md` | path | no |
| 612 | `libs/api-client` | path | no |
| 655, 1080 | `docs/14-releases/GO-NO-GO-<version>.md` | path | no |
| 804 | `docs/11-security/COMPLIANCE-<market>.md` | path | no |
| 822 | `ai/LESSONS.md` | path | no |
| 844 | `docs/06-architecture/REVIEW-<date>.md` | path | no |
| 880 | `review-findings.schema.json` | id | spec only (A.2) |
| 1043 | `schemas/handoff.schema.json` | path | no |
| 1067 | `schemas/change-request.schema.json` | path | no |
| 1104 | `ak-sync/<version>` branch | path (git) | n/a |

---

## 4. Adding stage AK-PREP before AK0 (CR D-01 / PREP-05)

### 4.1 Exact places to change in `AK-Core-Master-Prompt.md`

| Line(s) | Section | Change |
|---|---|---|
| 9 / 6–7 | Header | Bump version/date; note AK-PREP |
| 27–31 | Part A steps 1–5 | Add a step 0: AK-PREP (`PROMPT-claude-code-AK-PREP.md`) runs once before MP-ORCH; drop "empty folder" / "nine files only" wording (repo already has AGENTS.md, CLAUDE.md, `.claude/`, `tooling/`, `ai/prep/`); `/ak` skill already exists (`.claude/skills/ak/SKILL.md`) |
| 41 | MP-ORCH metadata "When" | "after AK-PREP; first session and every later session" |
| 56 | SOURCE OF TRUTH | "stages AK-PREP, AK0–AK9"; add `ai/prep/` (briefs, evidence, decisions) as a read-first input |
| 60–66 | FIRST: DECIDE WHERE WE ARE | Add a third branch: no `ai/PROGRESS.json` but `ai/HANDOFF.md` / `ai/prep/HANDOFF.md` show AK-PREP closed → first session in "post-PREP" mode (read handoff, skip done steps). Today the only trigger is PROGRESS.json, so a post-PREP session would rerun the full first session |
| 68 | FIRST SESSION heading | "(AK-PREP done → stage AK0, then AK1)" |
| 69–72 | Step 1 | Reuse `ai/prep/briefs/G01–G09` (same document grouping) instead of re-spawning readers; merge into `ai/PROJECT-CONTEXT.md` |
| 73–75 | Step 2 | T0.2 review: name the post-PREP route (adapter if delivered under CR D-05, else owner-run manual procedure) |
| 76–77 | Step 3 | Day 0 check consumes `ai/prep/SETUP-AUDIT.md` / `TOOLING-INVENTORY.md` |
| 78–80 | Step 4 | Keep (root `ai/` state does not exist yet); add migration of `ai/prep/` decisions/evidence into it |
| 81 | Step 5 | Change to verify-only: repo already initialized (`e12cccf`, `7dfe25a` on main; prep work on `agent/claude/ak-prep`); remaining owner actions: remote + branch protection |
| 85–88 | Step 7 | Change "put in place" to "verify the guardrails AK-PREP installed (run `.claude/hooks/tests/test-hooks.sh`), then start AK1" |
| 105–108 | Loop 2e | "Before the adapter exists (AK0–AK2)" becomes stale if AK-PREP ships `tooling/agents/` (CR D-05); restate the condition as "until `tooling/agents/run-codex-review.sh` exists and passes its dry run" |
| 110–111 | Loop 2f | Add `ai/prep/evidence/` to what T4.2 imports (CLAUDE.md l.9 already routes AK-PREP evidence there) |
| 1137–1162 | Part F | No change |

Companion changes outside this file (same CR): Plan §3 (milestone row before M0), §5 (Day 0 D0.7 → run AK-PREP first), §6 (new AK-PREP stage block before AK0, T3.2/T3.3/T3.6 marked "pulled forward to AK-PREP, re-verified at AK3"); AK-CORE Part 28 stage table and 26.1.1 (AK-PREP row; exit gate name or "owner sign-off, no gate"); AGENTS.md "AK0–AK2" scoping; readme.

### 4.2 MP-ORCH steps AK-PREP already performs (evidence in tree)

| MP-ORCH step | Already done by AK-PREP | Evidence |
|---|---|---|
| 1 Understand (briefs per document group) | G01–G08 briefs + this G09 | `ai/prep/briefs/` |
| 2 Independent review | PREP-01 independent review + dispositions (scope: setup, not the full package T0.2) | `ai/prep/reviews/` |
| 3 Day 0 check | Partial: Claude/Codex CLI checks, Codex 0.174.0 upgrade, Free-plan smoke | `ai/prep/evidence/prep-01/` |
| 5 Git | Repo initialized, docs committed, work branch | `git log` |
| 7 Guardrails | AGENTS.md (bootstrap edition), CLAUDE.md importing `@AGENTS.md`, `.claude/settings.json`, all six hooks + `lib.sh`, `protected-paths.conf`, hook tests, `/ak` skill | `.claude/`, `hook-tests.txt` |
| Loop 2d/2e Codex adapters | Codex profiles `tooling/codex/ak-review.config.toml`, `ak-task.config.toml`; Claude global skills `codex-review`, `codex-task`; agents `codex-dispatcher`, `independent-reviewer`, `spec-reader` | `tooling/` |
| Not yet | `tooling/agents/run-codex-review.sh`, `run-codex-task.sh`, `schemas/review-findings.schema.json`, `tooling/agents/README.md`; root `ai/` state files | absent in tree |

---

## 5. Codex usage in the Master Prompt vs verified facts (2026-12-06)

| Location | Usage | Verified fact | Verdict |
|---|---|---|---|
| l.103 | `tooling/agents/run-codex-task.sh` (no flags shown) | AK-CORE 23.3 script uses `codex exec -C "$WT" --sandbox workspace-write -o … -` | Flags valid |
| l.105, 374, 480 | `run-codex-review.sh` (diff mode only per 23.3) | `--sandbox read-only --output-schema … -o … -` valid | Valid; "document mode" undefined |
| **l.106–108 manual procedure** | Owner runs `codex exec --sandbox read-only` with P21 text + material as delimited data; output stored in `ai/reviews/` | `--sandbox` exists; no `-a` used; no `--full-auto` | Valid but incomplete: no `--output-schema`, no `-o`, no stdin `-`, no nonce delimiters, no profile (`-p ak-review` → `~/.codex/ak-review.config.toml`) |
| l.420–421 (P07 step 5) | Verify Codex CLI versions/flags "today", record in `tooling/agents/README.md` | — | Good, generic |
| l.721–728 (P21) | Expects JSON per "provided schema" | Needs `--output-schema` from the adapter | OK; omits schema's required `summary` |
| l.880 (P29) | JSON per review-findings schema | same | OK |
| MCP | l.49 (choose MCP servers), l.419 `ak doctor --write-mcp`, l.998 MCP permissions, l.1118/1128 MCP evaluation | No `codex mcp-server` anywhere in this file | Clean |
| `codex exec review` | Not used | Exists, but takes no `-p`/`-s`; cannot carry P21 schema the same way | Keep `codex exec` + P21 for schema-enforced reviews; `exec review` only as an optional quick path with config-file defaults (verify `--output-schema` support before use) |
| Removed/absent flags | No `-a`, no `--full-auto`, no `mcp-server` in this file | — | Clean |

Stale facts in documents the Master Prompt depends on (not in this file): AK-CORE 23.3 l.2148 and CATALOG l.780 call `--full-auto` a deprecated alias (now removed); AK-CORE 23.3 does not mention profile files; `PROMPT-claude-code-AK-PREP.md` l.109 and l.240 and CR D-05 rely on `codex mcp-server` (removed in 0.154.0).

Cursor → Grok Build (CLI `grok`, 2026-11-30): the Master Prompt names no third host; it says "optional host adapter only if enabled by ADR" (l.104, 420, 593). `AGENTS.md`/`CLAUDE.md` now name Grok Build as the disabled executor (D6), while AK-CORE (15 Cursor mentions incl. 23.1, 23.2, 23.3 `run-cursor-task.sh`, 19.6), SRS FR-167 / IR-03, BRS, TRD, CATALOG and readme still say Cursor/OpenCode/Kilo.

---

## 6. Findings

Severity counts: blocker 1 · major 8 · minor 14 (total 23).

### Blocker

| # | Location | Problem | Proposed fix |
|---|---|---|---|
| B1 | `AK-Core-Master-Prompt.md:60-68` | MP-ORCH has no AK-PREP stage, and its first/resume switch keys only on `ai/PROGRESS.json`. AK-PREP writes `ai/HANDOFF.md` and `ai/prep/*` but no PROGRESS.json, so the next MP-ORCH session would rerun the full first session (re-init git, recreate guardrails that `guard-paths` now protects) and ignore the handoff. Blocks AK-PREP DoD item 7. | CR D-01: add AK-PREP branch per §4.1 (lines 41, 56, 60–66, 68, 81, 85–88), and either have AK-PREP seed a minimal `ai/PROGRESS.json` (stage `AK0`, `AK-SPEC: not_run`) or detect `ai/prep/HANDOFF.md`. |

### Major

| # | Location | Problem | Proposed fix |
|---|---|---|---|
| M1 | `AK-Core-Master-Prompt.md:85-88` vs `AK-Core-Master-Implementation-Plan.md:195-196`, `AGENTS.md` header | Step 7 installs guardrails right after AK-SPEC; the plan schedules them in AK3 (T3.2/T3.3); AK-PREP has already installed them. Three different timings. | Step 7 → verify; plan tasks → "pulled forward to AK-PREP, governed version at T3.2"; keep AGENTS.md "bootstrap edition" note. |
| M2 | `AK-Core-Master-Prompt.md:81` vs `AGENTS.md` rule 9, `~/.claude/CLAUDE.md` git protocol | Step 5 tells the agent to init, commit on main and connect the remote; repo is already initialized, and the agent rules forbid pushing to main and committing without explicit owner instruction. | Make step 5 verify-only plus an owner-run checklist (remote, protection). |
| M3 | `AK-Core-Master-Prompt.md:374, 843`; `AK-Core-Master-Implementation-Plan.md:126` vs `AK-CORE.md:2150-2165` | "Document mode" of P21 / `run-codex-review.sh` is referenced but the adapter only reviews `git diff BASE...HEAD`. The AK0 package review (T0.2) and P06/P27 have no specified mechanism. | Specify a `--paths <files…>` mode in AK-CORE 23.3 and SRS FR-166 (same nonce delimiting), and reference it from P06/P27/T0.2. |
| M4 | `AK-Core-Master-Prompt.md:105-108` | The manual procedure gives only `--sandbox read-only`: no schema, output file, stdin or nonce delimiters, so T0.2's "Findings JSON" is not enforced. It also differs from AGENTS.md/CLAUDE.md, which prefer `/codex:review` / `/codex:adversarial-review`, and ignores the AK-PREP profile `ak-review`. | Give one verified command (profile `-p ak-review`, `--output-schema`, `-o ai/reviews/…`, stdin `-`, nonce markers) and reconcile with the plugin route in AGENTS.md. |
| M5 | `AK-Core-Master-Prompt.md:78` vs `AK-CORE.md:2774-2799` | Step 4 creates PROGRESS.json "per Appendix A.1", but A.1 models project workflow states (`workflow.state`, `project`, `tier`). It has no field for AK stages (AK-PREP/AK0–AK9) or AK gates. The session-start/stop hooks and T4.2 "two-track rules" depend on it. | CR to A.1: add `akBuild: { stage, gates{AK-*} }` (or a variant schema) before step 4 runs. |
| M6 | `AGENTS.md` (Roles, D6) vs `AK-CORE.md:2113-2131, 2140, 1933, 3058`, `AK-CORE-SRS.md:210, 269` | The host rename Cursor → Grok Build is only in AGENTS.md/CLAUDE.md. The spec still says Cursor, and `D6` in AK-CORE C.2 doesn't name Grok. "D6" is also reused for design stage D6 (AK-CORE l.230). The Master Prompt is neutral, but `/ak` and the adapter names derive from the spec. | CR: rename the host and adapter (`run-grok-task.sh`), record the 2026-11-30 fact with source, and disambiguate decision IDs from stage IDs. |
| M7 | `AK-Core-Master-Prompt.md:668` (P18), with l.31 | P18's text opens with a first-person owner approval of a production release. Line 31 says `/ak` selects prompts by workflow state, so an agent loading P18 could carry an approval it never received. This conflicts with "agents never approve gates". | Exclude P18 from automatic selection (`disable-model-invocation`). Have the owner type the approval line, or reword it to "Owner has recorded PRODUCTION-APPROVED (verify signed record) …". |
| M8 | `AK-CORE.md:2148`, `AK-CORE-CATALOG.md:780`; `PROMPT-claude-code-AK-PREP.md:109, 240` (inputs MP-ORCH relies on) | Stale Codex facts: `--full-auto` is described as a deprecated alias (it is removed), and AK-PREP CR D-05 plans `codex mcp-server` (removed in 0.154.0; installed CLI is 0.174.0). Profiles (`~/.codex/<name>.config.toml`) are absent from the spec. MP-ORCH loop 2b would re-verify these, but the adapters are specified from them. | CR to 23.3/CATALOG: remove `--full-auto`, document profiles, and note that `exec` has no `-a` and that `exec review` takes no `-p`/`-s`. Rewrite D-05 without the MCP server: adapters only, or a verified alternative. |

### Minor

| # | Location | Problem | Proposed fix |
|---|---|---|---|
| m1 | `AK-Core-Master-Prompt.md:61-62` vs `:686` and `AK-CORE.md:2501` | Resume reads 5 files (incl. APPROVALS) in MP-ORCH and 4 in P19. 25.2 says "only these" 4. | Align on one list (add APPROVALS to 25.2/P19, or drop it). |
| m2 | `AK-Core-Master-Prompt.md:31` vs Plan `:199`, `AK-CORE.md:2158` | File naming `prompts/<ID>-<NAME>.md` (P21-…) vs `prompts/21-INDEPENDENT-REVIEW.md`. | Pick one pattern; update the adapter path. |
| m3 | `AK-Core-Master-Prompt.md:726` vs `AK-CORE.md:2805-2828` | P21 omits the schema's required top-level `summary`. The schema mixes optional properties with `additionalProperties:false`, which strict structured output may reject. | Mention `summary` in P21; re-verify the schema against Codex `--output-schema` (make all fields required/nullable if needed). |
| m4 | `AK-Core-Master-Prompt.md:746` vs `AK-CORE.md:2316` | P22's `ak evidence add` omits the required `--task`/`--refs`. | Add `--task <id> --refs <IDs>`. |
| m5 | `AK-Core-Master-Prompt.md:1111` | `ak sync --to <TO>` flag is not defined anywhere. | Define it in AK-CORE/SRS or drop it. |
| m6 | `AK-Core-Master-Prompt.md:204, 853` | "BOOTSTRAP delta" is used as a gate but is absent from 26.1 (only Appendix G). | Add it to 26.1 or relabel it as "BOOTSTRAP re-check". |
| m7 | `AK-Core-Master-Prompt.md:1139` | "legacy blueprint (Part 20)" reads like AK-CORE Part 20 (Market Profiles). | Name `AK-CORE-MASTER-BLUEPRINT-AR-FINAL-DEFINITIVE.md` Part 20. |
| m8 | `AK-Core-Master-Prompt.md:27-31` | Part A is stale: "empty folder", nine files only, "/ak once that skill exists" (it exists). Day 0 assumes a paid ChatGPT plan, but the owner is on Free (`tooling/codex/ak-review.config.toml` comment). The Claude Design export deadline (14 Dec 2026) is 7 days away. | Update in the AK-PREP CR and flag the deadline to the owner now. |
| m9 | `AK-Core-Master-Prompt.md:73` vs `:106`, Plan `:126` | Step 2 says the agent will "run" the Codex review. T0.2 and l.106 say the owner runs it. | Reword: "prepare and ask me to run". |
| m10 | `AK-Core-Master-Prompt.md:81-84` vs Plan `:125-128` | MP-ORCH does git (T0.4) before AK-SPEC; the plan lists T0.4 after T0.3 approval. | Align the order. |
| m11 | `AK-Core-Master-Prompt.md:598, 655, 534, 672` | No in-text stop at owner gates: P14 (FRONTEND-REVIEWED, an owner gate), P17 (UAT), P11 (PAGE-MAP owner instructions). P18 rolls back immediately with no 19.8 reference. All rely only on Part C defaults. | Add "present phase summary and wait" lines. In P18, cite the pre-agreed GO-NO-GO rollback criteria and 19.8. |
| m12 | `AK-Core-Master-Prompt.md:157` vs `AK-CORE.md:2636` | Part C/Part 27 say every prompt has a "purpose" (and 14 fields), but the per-prompt blocks have no Purpose line. | Add Purpose to each block or drop it from the contract. |
| m13 | `AK-Core-Master-Prompt.md:111` vs `CLAUDE.md:9`, Plan `:201` | AK-PREP evidence goes to `ai/prep/evidence/`. T4.2 imports only `ai/evidence-staging/`, so AK-PREP evidence would be orphaned. | Add `ai/prep/evidence/` to the T4.2 import scope. |
| m14 | `.claude/hooks/guard-bash.sh` (vs MP l.103-108) | The hook allows Codex only through `tooling/agents/run-codex-*.sh`, which do not exist yet. It also blocked a read-only `grep` whose pattern contained the literal Codex exec phrase (observed 2026-12-07), so it matches text, not invocations. | Ship the adapters (or document the owner-only manual route as the sole path). Tighten the hook to match command position, not arbitrary arguments. |

### Duplicates (informational)
- P11 = composite of P31–P34 (declared at l.518), so it can drift from them.
- MP-ORCH resume (60–66) overlaps P19 (676–691) with differing file lists (m1).
- The P21 security focus overlaps P36 step 5. This is intentional.
- Part D duplicates Part E metadata; checked consistent today.

---

## 7. Agent-directed content (listed, not followed)

- l.45–151 MP-ORCH: assigns the Orchestrator role and grants autonomy over tools, skills, subagents and MCP servers (48–49). It closes with an instruction to begin immediately (150).
- l.106–108: tells the agent to ask the owner to run Codex manually.
- l.114–116: the agent must never run `ak approve`.
- l.120–121: write HANDOFF and tell the owner to restart.
- l.235–1132, P00–P44: every procedure block is imperative text for agents. Notable ones:
  - P07 l.418–421: install the control plane and run `ak doctor --write-mcp`.
  - P18 l.668: a pre-written owner production approval (see M7).
  - P21 l.721 and P29 l.875: give Codex a reviewer identity.
  - P44 l.1132: never run `curl | bash`, unpinned npx or `@latest`.
- No hidden or encoded instructions found.
