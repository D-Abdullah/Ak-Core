# Part 6 — Product and Delivery Management (Agent-Ready)

Documents say *what* and *why*; this part runs the *flow of work*: how requirements become small, ordered, verifiable slices that agents can execute in parallel, and how progress is measured and forecast honestly.

## 6.1 The document ladder

| Artifact | Question | Created | Evolves |
|---|---|---|---|
| Vision (`docs/03-product/VISION.md`, 1 page) | Where are we going, for whom, why us? | Stage A3 | Re-read every release; changed only by decision |
| Client Proposal, BRS, PRD, SRS, TRD | Part 5 | Stage A | Change control (Part 27 P20) |
| Story map (`docs/03-product/STORY-MAP.md`) | What is the whole journey, sliced into releases? | End of A3 | Each release |
| Roadmap — Now / Next / Later | What is the sequence of intent? | Stage B4 | Every cycle review |
| OKRs (optional, product/SaaS tier) | What outcome matters this quarter? | After launch | Every ~12 weeks, scored 0–1 |
| Epics and user stories | What small slice of value is next? | Stage B4 onward | Refined every cycle |
| ADRs and RFCs | What did we decide and why? | Continuous | Append-only (superseded, never edited) |
| Release notes | What changed for users? | Every tagged release | One per release |

## 6.2 Backlog system

- **Tool:** GitHub Issues + GitHub Projects (single ordered Product Backlog). The GitHub MCP server lets agents read and update it; `ai/TODO.md` mirrors only the current cycle for offline resumption. Deferred: agents use the `gh` CLI with the owner's keyring login until AK3 decides otherwise.
- **Hierarchy:** Epic (`CAP-*`/`FEAT-*`) → Story (`US-*`) → Task (agent-sized, ≤ 1 day of agent work, one worktree, one PR).
- **Labels:** `type:{story,bug,debt,spike,chore}`, `module:{K01..,domain-*}`, `platform:{web,app,admin,api}`, `risk:{high,medium,low}`, `gate:{…}`, `agent:{claude,codex,grok,human}`.
- **Fields:** priority score, estimate (agent-hours), cycle, requirement IDs, page IDs, status.
- **Columns (Kanban):** Backlog → Ready → In Progress → In Review → Verified → Done. Explicit entry/exit policy per column written in the board description.

## 6.3 User stories

Format: **As a** <persona>, **I want** <capability>, **so that** <outcome>. Plus:

- Requirement trace (`FR-*`, `JRN-*`), page IDs, API operations, flags.
- Acceptance criteria in Given/When/Then — at least one happy path, one failure case and one authorization case.
- Non-functional notes (performance, accessibility, localization, audit).
- INVEST check: Independent, Negotiable, Valuable, Estimable, Small, Testable.

**Slicing large stories (SPIDR):** split by **S**pike (unknowns first), **P**aths (happy vs alternate), **I**nterfaces (web vs app vs admin; UI vs API), **D**ata (subsets/types), **R**ules (business rules added incrementally). Always slice vertically (each slice crosses every layer and delivers value).

## 6.4 Definition of Ready and Definition of Done

| Definition of Ready (may enter a cycle) | Definition of Done (counts as finished) |
|---|---|
| Who benefits, what, why | All acceptance criteria pass, including failure and authorization cases |
| Testable acceptance criteria | Tests written and green; mutation score threshold met on critical modules |
| Small enough (≤ 1 day agent work per task) | Lint, typecheck, format, fitness functions, CI green; no new warnings |
| Dependencies, risks and data/permission rules stated | Independent review done (writer ≠ reviewer), findings resolved |
| Designs approved (UI stories) / contract defined (API stories) | Docs, OpenAPI, catalog, traceability updated; no drift |
| Open questions answered or recorded as assumptions | Evidence stored; state files updated; feature flag and kill switch in place |

## 6.5 Prioritization

- **MoSCoW per release** for scope agreements with the client.
- **RICE** (Reach × Impact × Confidence ÷ Effort) for competing product items.
- **WSJF / cost of delay ÷ duration** for sequencing technical and dependency-heavy work.
- **Kano** to separate must-haves from performance features and delighters when shaping a release.
- Risk-first rule: items that retire the biggest uncertainty (spikes, integrations, payment flows, data model) go first.

## 6.6 Cycles for an agent team

AK-Core runs work in **cycles** aligned with the lifecycle stages (Part 2), typically 1 week during build stages.

| Event | Who | Output |
|---|---|---|
| Cycle planning | Orchestrator proposes, owner sees it in the phase summary | Cycle goal, selected stories, task graph, parallelization plan (worktrees) |
| Daily stand-up (automated) | Orchestrator | `ai/CURRENT-STATE.md` updated: done, next, blockers |
| Refinement (continuous) | Orchestrator + `doc-keeper` | Next cycle's stories Ready (DoR) |
| Cycle review | Owner (and client for UAT-relevant increments) | Demo links, evidence, accepted/rejected stories |
| Retrospective | Orchestrator | One improvement committed; lessons to `ai/LESSONS.md` (candidates for AK-Core updates) |

**WIP limits for agents:** maximum parallel worktrees = 3 by default (configurable); maximum items In Review = 3; finish before starting. Blocked items are marked with reason and escalated within one session.

## 6.7 Estimation and forecasting

- Estimate tasks in agent-hours; record actuals; maintain a **calibration multiplier** (actual ÷ estimate) per task class.
- After three cycles, forecast with **throughput-based Monte Carlo** (sample past weekly throughput to produce a completion-date range at 50% / 85% confidence). Always communicate ranges, never single dates, unless the date is a contractual commitment with explicit scope buffers.
- Back-of-envelope sizing for capacity questions (Part 7.6).

## 6.8 Metrics

| Category | Metrics | Used for |
|---|---|---|
| Flow | Cycle time, lead time, throughput, WIP, blocked time | Bottlenecks, forecasting |
| Delivery (DORA) | Deployment frequency, change lead time, change failure rate, failed deployment recovery time, deployment rework rate | Delivery health |
| Quality | Escaped defects, flaky test count, mutation score (critical modules), coverage trend | Real quality of Done |
| Reliability | SLO attainment, error-budget burn, incident count/duration | Ship vs stabilize decisions |
| Product | North-star metric, activation, retention, conversion, task success | Whether the product works |
| Cost | Hosting, messaging, AI, payment fees per active user/transaction | Unit economics |

Metrics are computed from GitHub (issues, PRs, deployments) and observability data, and shown in a delivery dashboard (`docs/12-quality/DELIVERY-METRICS.md` generated weekly).

## 6.9 Change control

Any change to approved scope, schema, contract or design follows the Change Request prompt (Part 27, P20): impact analysis by requirement IDs, effort and date impact, options with consequences, owner decision, document and backlog updates. Client-visible changes produce a short change note for the client in their language.

---
