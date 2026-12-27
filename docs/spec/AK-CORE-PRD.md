# Product Requirements Document — AK-Core

| Field | Value |
|---|---|
| Document | `AK-CORE-PRD.md` |
| Version | `2.0.0` |
| Date | 3 December 2026 |
| Owner | Eng. Abdullah Khaled |
| Status | `PROPOSED` — pending owner sign-off (decision T10) |
| Owns | Personas `PER-*`, journeys `JRN-*`, capabilities `CAP-*`, features `FEAT-*`, experience principles `UX-*`, release scope, non-goals |
| Traces up to | `AK-CORE-BRS.md` (BG-01…BG-09, BR-01…BR-15) |
| Traces down to | `AK-CORE-SRS.md` (FR/NFR/ACC), `AK-CORE-TRD.md` |

---

## Table of Contents

- [1. Product vision and positioning](#1-product-vision-and-positioning)
- [2. Goals served](#2-goals-served)
- [3. Users, personas and actors](#3-users-personas-and-actors)
- [4. Jobs to be done](#4-jobs-to-be-done)
- [5. User journeys](#5-user-journeys)
- [6. Product surfaces](#6-product-surfaces)
- [7. Capability and feature catalog](#7-capability-and-feature-catalog)
- [8. Feature details and edge cases](#8-feature-details-and-edge-cases)
- [9. Module discovery and activation experience](#9-module-discovery-and-activation-experience)
- [10. Roles and permissions](#10-roles-and-permissions)
- [11. Experience principles](#11-experience-principles)
- [12. Content and localization](#12-content-and-localization)
- [13. Analytics and success metrics](#13-analytics-and-success-metrics)
- [14. Release plan](#14-release-plan)
- [15. Non-goals](#15-non-goals)
- [16. Functional acceptance criteria (product level)](#16-functional-acceptance-criteria-product-level)
- [17. Product risks, assumptions and open questions](#17-product-risks-assumptions-and-open-questions)
- [18. Sign-off](#18-sign-off)

## 1. Product vision and positioning

AK-Core is a **template repository plus operating method** that turns approved client requirements into a verified, launched product. Copying it gives a project: a production-grade Nx monorepo (NestJS API and workers, Angular web and admin, Expo mobile), thirty kernel modules (13 always on, 17 switched on by requirement), a design pipeline that drives Claude Design, an AI control plane in which Claude Code orchestrates and Codex reviews independently, governed registries of skills and tools, and the gates, templates and prompts that keep quality and evidence consistent.

**Positioning:** not a boilerplate. A governed foundation: everything switchable, everything tested, every decision recorded, every claim proven, every tool measured.

**One-line promise:** *Start every product at the finish line of the foundations.*

**Identity (D2):** stack-neutral governance + one fully supported Golden Path + versioned adapters for other stacks later.

## 2. Goals served

| BRS goal | How the product serves it |
|---|---|
| BG-01 bootstrap ≤ 1 day | `ak init` with archetype presets + core kernel + generated docs + AI setup + CI green |
| BG-02 −40% delivery time | Kernel reuse, prompt library, design track in parallel, parallel agents, gates that prevent rework |
| BG-03 no schema churn | Data modeling standard, freeze gate, expand/contract tooling |
| BG-04 fewer defects | Test portfolio, mutation testing, independent review, evidence |
| BG-05 premium design | Design tokens, PAGE-MAP prompts, Design QA scorecard, motion stack |
| BG-06 consistent agents | Skills, hooks, permissions, adapters, state files, recovery protocol |
| BG-07 compounding | Lessons pipeline, pack harvesting, `ak sync` |
| BG-08 cost clarity | Client proposal standard with cost model |
| BG-09 lean governed tooling | Registries, adoption scorecard, measurement, pinning checks |

## 3. Users, personas and actors

AK-Core has **internal users** (who operate AK-Core) and **end users of client products** (who never see AK-Core; they experience the kernel's features inside client products).

| ID | Persona | Context | Goals | Pains today |
|---|---|---|---|---|
| PER-01 | **Owner-architect** | Leads every project; Linux + VS Code + Claude Code; 40+ h/week | Deliver luxury products fast with confidence; approve at decisive moments only | Rebuilding foundations; supervising agents step by step |
| PER-02 | **Orchestrator agent** (Claude Code) | Runs in the repo; limited context window | Know state, next task, rules and required evidence | Ambiguous instructions, large contexts, missing state |
| PER-03 | **Delegated agents** (Codex; optional adapters) | CLI in isolated worktrees | Clear, bounded tasks and review checklists | Unclear scope, shared working trees |
| PER-04 | **Client stakeholder** | Non-technical decision maker | Understand value, costs, timeline; approve | Jargon, surprises, delays |
| PER-05 | **Future collaborator** | Contractor or hire | Onboard in a day; follow standards | Tribal knowledge |
| PER-06 | **End user of a client product** | Customer, staff or admin of a product built on AK-Core | Secure, fast, accessible, bilingual product | (not an AK-Core user; served through kernel FRs) |

## 4. Jobs to be done

1. When I win a new client, I want a convincing proposal and complete requirement documents quickly, so that I can sign and start without ambiguity.
2. When documents are approved, I want a running, tested foundation in a day, so that the schedule goes to client-specific value.
3. When I build, I want agents to work in parallel under rules and gates, so that I review outcomes, not keystrokes.
4. When the data model is frozen, I want design to start in parallel with backend work, so that nobody waits.
5. When I design, I want ready prompts per page and automated design QA, so that every page is premium and complete.
6. When I release, I want a repeatable, reversible pipeline, so that launches are calm.
7. When a new tool or skill appears, I want a measured, reversible way to try it, so that my setup stays lean and safe.
8. When a session breaks or a tool fails, I want the system to recover from its files without losing work, so that I never redo or lose progress.
9. When a project ends, I want lessons and reusable modules fed back, so that the next project starts higher.

## 5. User journeys

### JRN-01 New project from intake to production (PER-01, PER-02)

| Step | User intent | Product response | Failure path |
|---|---|---|---|
| 1 | Capture the client conversation | P00 intake rounds; `ai/INTAKE.md` | Unknowns recorded as assumptions with owners |
| 2 | Win the client | P01 proposal; PDF + Word built and checked | Overflow or forbidden words → build fails with list |
| 3 | Specify | P02–P05 documents with IDs; P06 red-team | Blockers → gate fails with fixes |
| 4 | Start | Copy template; `ak init` with archetype; P07 bootstrap | Toolchain mismatch → `ak doctor` reports exact fix |
| 5 | Model data | P08; freeze gate | Review blocker → model revised before freeze |
| 6a | Build backend | P09–P10; Swagger + Postman | Contract lint or tests fail → no gate |
| 6b | Design (parallel from step 5) | P11/P31–P35; owner runs prompts in Claude Design; P12 QA | Missing pages/states → corrective prompts; API need → change request |
| 7 | Build frontend (needs 6a + 6b approved) | P13–P14 | Fidelity diff → fix or accepted with reason |
| 8 | Integrate & verify | P15–P16 | E2E failure → failing test first |
| 9 | Release | P17, P25, P18 | Smoke failure → automatic rollback |
| 10 | Close | P26 retro; lessons and packs → AK-Core | — |

### JRN-02 Resume after a break (PER-01, PER-02)

`/ak` reads state files only, verifies git/CI, shows pending approvals or continues the next task. Failure: inconsistent state → recovery protocol (`AK-CORE.md` 25.5) writes a recovery note and asks only if two interpretations remain.

### JRN-03 Change request mid-project

P20: impact by requirement IDs, options, owner decision; schema changes through SCR with expand/contract; scope creep blocked until approved (P40).

### JRN-04 Pull AK-Core improvements into an existing project

`ak sync` fetches upstream, shows the changelog since the pinned version, merges on a branch, runs all gates. Failure: conflicts (including locally modified generated skills) → listed with recommended resolution; nothing merged until green.

### JRN-05 Improve AK-Core itself

Lessons from `ai/LESSONS.md` → AK-Core issue → RFC/ADR if significant → change with tests and evals → release notes and version bump; packs follow the harvest lifecycle.

### JRN-06 Evaluate a new tool or skill (PER-01, PER-02)

P44: registry entry `PROPOSED` → adoption checklist → trial in a throwaway repo → measurement (tokens, time, success, evidence completeness) → status decision with evidence → owner approval for `APPROVED`. Failure: data egress or permission concern → `REJECTED` or `RESTRICTED` with reason.

### JRN-07 Recover from interruption or tool failure (PER-02)

Session or tool fails mid-task → on resume the Orchestrator inspects git, worktrees, partial files, migrations, jobs and evidence; writes a recovery report; resumes or asks. Failure: destructive recovery needed → stops for owner approval.

## 6. Product surfaces

| Surface | For | Description |
|---|---|---|
| Claude Code session (`/ak`, plain language) | PER-01, PER-02 | Main interface: phase summaries, approvals, questions |
| `ak` CLI | PER-01, PER-02, CI | `init, enable, disable, doctor, gate, state, approve, sync, skills:sync, catalog:*, design:*, compliance, g` |
| Documents and registries | PER-01, PER-05 | Nine canonical files; generated docs; `agent-kit/catalogs/` |
| PAGE-MAP.html | PER-01 | Self-contained prompt map for Claude Design |
| Client documents | PER-04 | Proposal PDF + DOCX |
| Sandbox apps | PER-02 (testing) | API, worker, web, admin, mobile exercising every kernel module |
| Kernel features in products | PER-06 | Auth, settings, notifications, payments, CMS, AI assistant, etc. |

Platforms for products built on AK-Core:

| Platform | Purpose | Technology |
|---|---|---|
| Web | Public website, SEO, marketing and logged-in web flows | Angular 22 SSR/SSG hybrid |
| APP | Native mobile app (iOS/Android) | Expo SDK 58 / React Native |
| Admin | Operations dashboard | Angular 22 CSR |
| API & workers | Backend | NestJS 12 modular monolith + BullMQ workers on Valkey |

## 7. Capability and feature catalog

Releases: **R1** = end of AK4 (usable core, ~week 9); **R2** = end of AK5 (complete backend kernel, ~week 14); **1.0** = end of AK9 (~week 24).

| ID | Capability | Features (FEAT) | Value to owner | Value to client | Release |
|---|---|---|---|---|---|
| CAP-01 | Method & documents | FEAT-01 lifecycle with design track & gates; FEAT-02 five document templates + authoring prompts; FEAT-03 client proposal builder (PDF + Word); FEAT-04 traceability validator | Consistent, fast specification | Clear scope and costs | R1 |
| CAP-02 | Delivery management | FEAT-05 backlog generation (INVEST/SPIDR); FEAT-06 cycles, WIP, forecasting; FEAT-07 DORA/flow metrics | Predictable delivery | Honest dates | R1 (05), 1.0 (06–07) |
| CAP-03 | Decision governance | FEAT-08 RFC/ADR templates with weighted matrix; FEAT-09 fitness functions in CI | Defensible architecture | Fewer surprises | R1 |
| CAP-04 | Template & CLI | FEAT-10 template repository; FEAT-11 `ak init` (with archetype presets); FEAT-12 `ak enable/disable` (core-mandatory protection); FEAT-13 `ak doctor`; FEAT-14 `ak gate/state/approve`; FEAT-15 `ak sync`; FEAT-16 generators | Minutes instead of days | Faster start | R1 (10–14, 16), 1.0 (15) |
| CAP-05 | Backend kernel | FEAT-17 core modules K01–K07, K13, K14, K18, K19, K20, K25; FEAT-18 gated modules K08–K12, K15–K17, K21–K24, K26–K30 | Reuse | Mature features from day one | R1 (17), R2 (18) |
| CAP-06 | Data & contracts | FEAT-19 shared Zod contracts + branded IDs; FEAT-20 migration safety tooling; FEAT-21 OpenAPI + Swagger + Postman generation | No churn, documented APIs | Reliable integrations | R1 |
| CAP-07 | Design pipeline | FEAT-22 brand intake + token pipeline; FEAT-23 PAGE-CATALOG + PAGE-MAP.html builder; FEAT-24 design ingest + QA | Repeatable luxury | Premium experience | 1.0 (AK6) |
| CAP-08 | Frontend kernel | FEAT-25 custom UI library on Angular CDK + `@angular/aria` (web/admin) + native UI kit (Expo); FEAT-26 shells; FEAT-27 motion stack; FEAT-28 admin pages for kernel modules | Fast premium UI | Beautiful, accessible product | 1.0 (AK7) |
| CAP-09 | AI control plane | FEAT-29 `AGENTS.md`/`CLAUDE.md`, rules, skills, subagents, hooks; FEAT-30 MCP configuration (pinned, read-only); FEAT-31 Codex adapters + optional host adapters; FEAT-32 staged context-engineering toolkit; FEAT-33 skill evals | Agents that work alone safely | Speed with quality | R1 (29–31), 1.0 (32–33) |
| CAP-10 | Quality & security | FEAT-34 test portfolio scaffolding; FEAT-35 mutation testing; FEAT-36 security scanners; FEAT-37 supply chain (SBOM, signing, provenance) | Confidence | Safe product | R1 (34, 36, 37), R2 (35) |
| CAP-11 | Delivery infrastructure | FEAT-38 Compose environments; FEAT-39 GitHub Actions pipelines; FEAT-40 backup/restore scripts; FEAT-41 observability baseline; FEAT-49 Nginx/CloudPanel proxy adapter | Calm releases | Reliability | 1.0 (38–41, 49) |
| CAP-12 | Market profiles | FEAT-42 eg, sa, ae, eu, uk profiles + compliance checklist generator | Fewer legal surprises | Compliance clarity | 1.0 |
| CAP-13 | Knowledge loop | FEAT-43 lessons pipeline; FEAT-44 metrics across projects; FEAT-50 pack harvest workflow | Compounding quality | Better each time | 1.0 |
| CAP-14 | Governed registries | FEAT-45 machine-readable catalogs (skills, tools, MCP, plugins, agents, hosts) with validator and report; FEAT-46 tool adoption & measurement workflow | Lean, safe tooling | Lower risk | R1 (45), 1.0 (46) |
| CAP-15 | Portability & resilience | FEAT-47 canonical `agent-kit/skills/` + `AGENTS.md` projected to hosts (`ak skills:sync`); FEAT-48 recovery & conflict protocols (`ak state --recover`, conflict reports) | No host lock-in; no lost work | Continuity | R1 |

### 7.1 Business rule trace (BR → CAP/FEAT → SRS)

Every business rule in `AK-CORE-BRS.md` §7 is enforced by at least one capability. Rows marked *gap* have no ID-bearing SRS requirement yet; they are inspected at `AK-BASELINE` and closed by change request.

| BR | Capability | Features | SRS requirements | Note |
|---|---|---|---|---|
| BR-01 | CAP-13 | FEAT-50 | FR-223 | — |
| BR-02 | CAP-01 | FEAT-01 | FR-028 | — |
| BR-03 | CAP-09 | FEAT-31 | AIS-01, FR-166 | — |
| BR-04 | CAP-01, CAP-04 | FEAT-14 | AIS-02, FR-009 | — |
| BR-05 | CAP-04 | FEAT-14 | FR-009, FR-012 | — |
| BR-06 | CAP-01 | FEAT-03 | FR-023 | — |
| BR-07 | CAP-01 | FEAT-02, FEAT-03 | FR-020 | *gap*: the statement of the MIT License and of the client's own rights is an inspection item of the Client Proposal template; no dedicated FR |
| BR-08 | CAP-04, CAP-14 | FEAT-12, FEAT-46 | FR-018, FR-085, FR-172 | — |
| BR-09 | CAP-12 | FEAT-42 | FR-221 | — |
| BR-10 | — | — | SRS §9 (unnumbered) | *gap*: needs an ID-bearing requirement |
| BR-11 | CAP-09 | FEAT-31 | SEC-02, SEC-04 (SRS §2.4 constraint) | — |
| BR-12 | CAP-01 | FEAT-04 | FR-021 | — |
| BR-13 | CAP-14 | FEAT-45 | FR-171, NFR-18 | — |
| BR-14 | — | — | — | *gap* by design: governance rule; verified by inspection of adapter ADRs (`AK-CORE.md` 1.1.1) |
| BR-15 | CAP-05, CAP-11 | FEAT-17, FEAT-39 | FR-042, FR-201, SEC-03, SEC-07, AIS-05 | — |

## 8. Feature details and edge cases

| Feature | Key behavior | Edge cases | Controlled by |
|---|---|---|---|
| FEAT-11 `ak init` | Asks name, slug, tier, archetype, platforms, markets, gated modules, packs; writes `ak.modules.yaml`; renames workspace; prunes disabled modules; installs hooks; prints the next prompt | Re-run on an initialized repo (idempotent; `--dry-run` default; `--force` to overwrite); missing toolchain → points to `ak doctor` | — |
| FEAT-12 `ak enable/disable` | Toggles a gated module or pack; regenerates routes, nav, permissions, migrations stubs; opens a change record | Disabling a core module → refused without an ADR ID; disabling a module with data → refused until a data decision is recorded; dependency missing → explains chain | `ak.modules.yaml` |
| FEAT-13 `ak doctor` | Verifies binaries and versions against `docs/COMPATIBILITY.md` and `agent-kit/catalogs/tooling/*.yaml`; checks MCP pins; `--write-mcp` renders pinned `.mcp.json` | Offline machine; partial installs; `rtk` name clash; `@latest` found | Compatibility matrix, tool registry |
| FEAT-14 `ak gate <id>` | Runs a gate's checks, writes gate record and evidence; enforces track rules (no `FRONTEND_PLAN` without `BACKEND_REVIEWED` and `DESIGN_APPROVED`) | Flaky tests → quarantine policy; partial pass → `failed` with list | Gate definitions |
| FEAT-15 `ak sync` | Merges upstream changes into `ak-sync/<version>` with changelog; runs `SYNC` gate | Conflicts; breaking kernel changes requiring codemods; locally modified generated skills | AK-Core version |
| FEAT-23 PAGE-MAP builder | Generates the prompt map from the catalog | 0 pages for a platform; very long prompts; localStorage unavailable | `PAGE-CATALOG.yaml` |
| FEAT-31 adapters | Codex review/task in worktrees with logs; optional host adapters disabled until verified | CLI missing or flags changed; timeouts; agent edits outside scope → rejected | `tooling/agents/README.md`, host registry |
| FEAT-32 context toolkit | Stage 1 LSP/Context7/Serena; stage 2 RTK/Graphify measured; Caveman restricted; AutoJev deferred | Compressed output hides failure → full output enforced; tool sends data externally → rejected | Tool registry |
| FEAT-45 catalogs | YAML registries seeded from `AK-CORE-CATALOG.md`; validator; report; render back to Markdown | Missing baseline skill ID; duplicate ID; unresolved reference; `APPROVED` without evidence | `agent-kit/catalogs/**`, schemas |
| FEAT-47 skills sync | Projects `agent-kit/skills/` into `.claude/skills` and `.agents/skills` with checksums | Local edit to a generated copy; host lacking a feature | Host compatibility registry |
| FEAT-48 recovery | Recovery report after interruption; conflict report on spec-vs-reality | Dirty tree with unknown changes; failed migration | `AK-CORE.md` Part 25 |
| FEAT-49 proxy adapter | Caddy or Nginx config from one definition | WebSocket upgrade; CloudPanel-managed vhosts | `ak.modules.yaml` `infra.proxy` |

## 9. Module discovery and activation experience

1. `ak init` shows archetypes (`AK-CORE.md` Part 4.4) with their suggested gated modules and packs.
2. For each suggestion the CLI asks for the justifying requirement ID (from the SRS/TRD draft); without one, the module stays disabled.
3. Core-mandatory modules are listed as "always on" with a short reason.
4. `ak state --modules` prints available / verified-in-AK-Core / enabled for the project.
5. Packs not yet released in AK-Core are shown as "build in project, harvest later" with the pack contract link.

## 10. Roles and permissions

| Role | Can |
|---|---|
| Owner | Everything; approves gates; releases AK-Core versions |
| Orchestrator (Claude Code) | Edit within the repo per permission profile; run tools; propose gate transitions; cannot approve human gates or deploy outside CI |
| Delegated agents (Codex, enabled adapters) | Edit only inside their assigned worktree; no push to main; no secrets |
| Collaborator (future) | Branch + PR; reviews required |

Detailed role catalog and permission matrix: `AK-CORE-CATALOG.md` Part 11.

## 11. Experience principles

- **UX-01 One door:** the owner interacts through Claude Code (`/ak` or plain language) and phase summaries; everything else is automatic.
- **UX-02 Explain decisions:** every gate result says what passed, what failed, evidence links and the next action.
- **UX-03 Fail loudly, early, specifically:** CLI and gates print the exact fix, not generic errors.
- **UX-04 Calm defaults:** safe settings on by default; dangerous actions require explicit approval.
- **UX-05 Premium output:** generated client documents and design prompts meet the luxury bar from the first run.
- **UX-06 Honest status:** `PLANNED`, `IMPLEMENTED`, `VERIFIED`, `APPROVED` are always visible and never inflated.

## 12. Content and localization

Specification, code, prompts and engineering documents in English. Client-facing outputs (proposal, presentation, UI copy) in the client's language with RTL/LTR support; Arabic and English built into the kernel.

## 13. Analytics and success metrics

- North star: **days from documents approved to production** per Standard-tier project.
- Supporting: bootstrap time, gate first-pass rate, escaped defects, design score, DORA metrics, lessons promoted, tools with measured value, recovery incidents without lost work.
- AK-Core's own build: throughput per week, forecast range (50%/85%) from week 4, gate first-pass rate.

## 14. Release plan

| Release | Contents | Exit criteria |
|---|---|---|
| **R1 — Usable core** (end of AK4, ~week 9) | CAP-01, CAP-03, CAP-04 (minus sync), CAP-05 core modules, CAP-06, CAP-09 (29–31), CAP-10 (34, 36, 37), CAP-14 (45), CAP-15 | `AK-KERNEL-CORE` passed; sandbox core backend verified; CI green with signing |
| **R2 — Complete backend kernel** (end of AK5, ~week 14) | CAP-05 gated modules, mutation testing | Sandbox `BACKEND-VERIFIED` with all 30 modules; `AK-KERNEL-FULL` passed |
| **1.0 — Stable** (end of AK9, ~week 24; range 22–26) | CAP-07, CAP-08, CAP-02 (06–07), CAP-09 (32–33), CAP-11 (38–41, 49), CAP-12, CAP-13, CAP-14 (46), `ak sync`, hardening, adoption guide | All AK-Core gates passed; fresh-machine bootstrap ≤ 1 working day; documents consistent with implementation |

## 15. Non-goals

- Capability packs pre-built in 1.0 (built inside the first project that needs them, then harvested).
- Alternative-stack adapters in 1.0.
- Hosted service, SaaS distribution of AK-Core, plugin marketplace, private package registry.
- Supporting every AI host equally.
- Legal advice.

## 16. Functional acceptance criteria (product level)

| ID | Criterion | Verified by |
|---|---|---|
| PAC-01 | A fresh Linux machine reaches a bootstrapped project in ≤ 1 working day following only `README.md`, the Master Prompt and P07 | SRS ACC-01, NFR-09 |
| PAC-02 | Every kernel module can be enabled/disabled per its class without manual code edits | ACC-02, ACC-17, NFR-13 |
| PAC-03 | Frontend build cannot start before backend and design approvals | ACC-16 |
| PAC-04 | Every skill/tool in use has a valid registry entry; no 266-baseline ID is missing | ACC-14, NFR-17 |
| PAC-05 | Interrupted work is recoverable from files with a recovery report | ACC-18 |

## 17. Product risks, assumptions and open questions

Risks and assumptions: BRS RK-01…RK-09, AS-01…AS-07.

| ID | Open question | Owner | Due |
|---|---|---|---|
| OQ-01 | Which maintained read-only PostgreSQL MCP server to adopt (if any) | Orchestrator (P44) | AK3 |
| OQ-02 | Final Zod → OpenAPI path proven on NestJS 12 (`standardSchemaConverter` + `zod-openapi` vs `nestjs-zod`) | Orchestrator (ADR-0005) | AK1 POC |
| OQ-03 | Node 26 readiness for the full workspace (keep 24 or move) | Orchestrator (ADR-0003 review) | AK8 |
| OQ-04 | Canonical Graphify repository (two owners cited) | Orchestrator | AK7 |
| OQ-05 | Regional payment sandbox adapter for the reference implementation (eg first) | Owner | AK5 |

## 18. Sign-off

| Role | Name | Decision | Date |
|---|---|---|---|
| Owner | Eng. Abdullah Khaled | Pending | — |
