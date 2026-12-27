# Business Requirements Specification — AK-Core

| Field | Value |
|---|---|
| Document | `AK-CORE-BRS.md` |
| Product | AK-Core — the governed engineering and creative foundation for every product built by its owner |
| Owner / sponsor | Eng. Abdullah Khaled |
| Version | `2.0.0` |
| Date | 3 December 2026 |
| Status | `PROPOSED` — pending owner sign-off (decision T10). Version 1.0 (2 Dec 2026) was approved for build; this version changes business scope materially (D1–D11), so approval is re-requested in §15. |
| Owns | Business goals `BG-*`, business rules `BR-*`, constraints `CON-*`, assumptions `AS-*`, risks `RK-*`, stakeholders `STK-*`, licensing and cost principles |
| Related | `AK-CORE.md` (operating specification), `AK-CORE-PRD.md`, `AK-CORE-SRS.md`, `AK-CORE-TRD.md`, `AK-CORE-CATALOG.md`, `AK-Core-Master-Implementation-Plan.md`, `AK-Core-Master-Prompt.md`, `README.md` |
| Standards | BABOK v3 practice; business-level information items of ISO/IEC/IEEE 29148:2018 |

---

## Table of Contents

- [1. Document control](#1-document-control)
- [2. Business context](#2-business-context)
- [3. Business goals and KPIs](#3-business-goals-and-kpis)
- [4. Stakeholders and RACI](#4-stakeholders-and-raci)
- [5. Business scope](#5-business-scope)
- [6. Current state and future state](#6-current-state-and-future-state)
- [7. Business rules](#7-business-rules)
- [8. Business data](#8-business-data)
- [9. Constraints](#9-constraints)
- [10. Assumptions and dependencies](#10-assumptions-and-dependencies)
- [11. Risks](#11-risks)
- [12. Market, legal and licensing responsibilities](#12-market-legal-and-licensing-responsibilities)
- [13. Cost-control requirements](#13-cost-control-requirements)
- [14. Benefits realization](#14-benefits-realization)
- [15. Acceptance and sign-off](#15-acceptance-and-sign-off)

## 1. Document control

| Version | Date | Change | Approver |
|---|---|---|---|
| 1.0 | 2026-12-02 | First baseline (approved for build) | Owner |
| 2.0.0 | 2026-12-03 | Definitive Edition: AK-Core built first as a standalone product (D1); hybrid identity (D2); core-mandatory + requirement-gated kernel (D3); all 30 modules in 1.0 with a 22–26-week schedule (D4); ninth canonical file for registries (D5); agent hosts (D6); staged context tools (D7); controlled design parallelism (D8); Nginx adapter (D9); English-only documents (D10); five market profiles in 1.0 (D11); technical baseline T1–T11 | Pending (§15) |

Changes after approval follow change control (`AK-CORE.md` Part 6.9) and are recorded here.

## 2. Business context

### 2.1 Organization and operating model

The owner is a senior backend engineer who delivers bespoke digital products (public websites, mobile apps, admin dashboards and their backends) for clients, working as a solo technical lead with AI coding agents: Claude Code as the only orchestrator, Codex as independent reviewer and second implementer, other agents only through verified adapters. Revenue comes from fixed-scope client projects; margin depends on delivery speed, rework and post-launch defects.

### 2.2 Problem statement (5W2H)

| Question | Answer |
|---|---|
| Who | The owner, every client, and every agent working on a project |
| What | Each project restarts infrastructure, authentication, roles, settings, notifications, payments, CMS, admin screens, CI/CD, AI configuration and documentation from scratch or from inconsistent copies |
| Where | Every new client engagement |
| When | From intake to production and during warranty |
| Why it matters | Rebuilding the same foundations consumes most of a tight schedule, produces uneven quality, and makes AI agents inconsistent because context, rules and gates differ per project |
| How it shows | Compressed timelines, late data-model changes, rework after design, missing tests, ad-hoc deployments, undocumented decisions, tool sprawl without measurement |
| How much | Foundations typically consume a large share of each project's build time (owner estimate, to be measured from the first two AK-Core projects); defects found after launch cost several times more than those caught at design or build time (industry consensus, not measured here) |

### 2.3 Opportunity

A single, versioned foundation — method, kernel code, design pipeline, AI control plane and governed registries — lets the owner start every project at a high baseline, spend effort on what is unique to the client, and deliver premium quality repeatably.

### 2.4 Cost of doing nothing

Continued per-project rebuilds, schedule risk on every engagement, inconsistent quality, no compounding of lessons, and no reusable asset that increases the owner's market value.

### 2.5 Strategic decision (D1)

AK-Core is built **first, completely, as a standalone product**. Client engagements during the build are delivered outside AK-Core or scheduled after 1.0; AK-Core is never blocked on a client deadline and a client deadline is never blocked on AK-Core. The first new client project after 1.0 is the golden reference validation.

## 3. Business goals and KPIs

| ID | Goal | KPI | Baseline | Target | By |
|---|---|---|---|---|---|
| BG-01 | Start every project from a production-grade foundation | Time from approved documents to a running workspace with CI green, core kernel enabled and AI setup complete (`BOOTSTRAP` gate) | Days to weeks | ≤ 1 working day | AK-Core 1.0 |
| BG-02 | Deliver projects faster without lowering quality | Calendar time from documents approved to production on a Standard-tier project | Project-dependent (record the owner's last comparable project before 1.0) | −40% vs that baseline | First two projects on AK-Core |
| BG-03 | Prevent schema and contract churn | Breaking schema changes after `DATA-FREEZE` per project | Frequent | 0 unplanned; all changes via expand/contract | First project on AK-Core |
| BG-04 | Ship fewer defects | Escaped defects (major+) in the first 30 days after launch | Not measured | ≤ 3 per project, 0 blockers | First two projects |
| BG-05 | Make premium design repeatable | Design scorecard average across pages | Not measured | ≥ 88/100 average, every page ≥ 85, zero blockers | First project on AK-Core |
| BG-06 | Make AI agents consistent and safe | Share of merged significant changes with independent review and stored evidence | Not measured | 100% | AK-Core 1.0 |
| BG-07 | Compound knowledge | Lessons promoted to AK-Core after each project | 0 | ≥ 5 per project | Each project close |
| BG-08 | Control running costs for clients | Projects with a documented, verified annual running-cost model before signature | Ad hoc | 100% | AK-Core 1.0 |
| BG-09 | Keep tooling lean and governed | Tools/skills/MCP servers in use with a registry entry, pinned version and measured value | 0% | 100% of active entries; 0 `APPROVED` without evidence | AK-Core 1.0 |

## 4. Stakeholders and RACI

| ID | Stakeholder | Interest | Influence | Decision rights | RACI on AK-Core |
|---|---|---|---|---|---|
| STK-01 | Owner (Eng. Abdullah Khaled) | Speed, quality, reputation, margin | High | All decisions; sole approver of human gates | A / R |
| STK-02 | Clients | Premium product on time, clear costs, warranty | High per project | Scope, approvals, sign-off on their project | I (benefits only) |
| STK-03 | Claude Code (Orchestrator) | Clear rules, small context, deterministic gates | Medium (executes) | Delegated autonomy inside gates | R (execution) |
| STK-04 | Codex (independent reviewer, second implementer) | Scoped tasks, clear contracts | Low | None | R (assigned tasks), C (reviews) |
| STK-05 | Optional agents (Grok Build, formerly Cursor; OpenCode; Kilo) | — | Low | None | I (disabled until verified) |
| STK-06 | Future collaborators | Fast onboarding, readable standards | Medium (future) | Per delegation | C / I |
| STK-07 | Providers (hosting, payments, messaging, AI, tool vendors) | Correct integration | Low | None | I |
| STK-08 | Client counsel and accountants | Correct legal/tax guidance | Medium per project | Confirm market-profile obligations | C |

## 5. Business scope

### 5.1 In scope for AK-Core 1.0

- The AK-Core method: lifecycle with a parallel design track, gates, document standards, prompt library, review and evidence rules.
- The AK-Core repository as a **template** copied to start each project.
- All 30 platform kernel modules K01–K30 (backend, web, admin, mobile parts) built and verified in sandbox apps; 13 core-mandatory, 17 requirement-gated per project.
- Design pipeline: brand intake, art direction, tokens, PAGE-CATALOG, PAGE-MAP.html, Claude Design export intake, design QA.
- AI control plane: `AGENTS.md` + `CLAUDE.md`, rules, skills (canonical source projected to hosts), subagents, hooks, MCP configuration, Codex adapters, staged context-engineering tools.
- Governed registries: 266 specialist skills, workflow skills, external skills, plugins, MCP servers, CLI and design tools, agent roles, host adapters (`AK-CORE-CATALOG.md`).
- Tooling: `ak` CLI, generators, validators, page-map builder, client-document builder, design QA, metrics.
- Delivery infrastructure: Docker Compose environments, Caddy default with Nginx adapter, GitHub Actions pipelines, supply-chain controls, backup/restore scripts, observability baseline.
- Market profiles for Egypt, Saudi Arabia, UAE, EU and UK.

### 5.2 Out of scope for AK-Core 1.0 (built when a project needs them, then harvested back)

Capability packs (`AK-CORE.md` Part 10): multi-tenancy activation, booking, ticketing, loyalty, commerce, subscriptions, marketplace, messaging & event streaming, advanced search, GraphQL gateway, realtime collaboration, product MCP server, fine-grained authorization, Kubernetes platform, desktop, offline-first mobile, video, learning, maps, reviews, impersonation, API keys/webhooks, maker-checker, experiments, admin bot. Also out of scope: alternative-stack adapters (React, Vue, FastAPI…), hosted or SaaS distribution of AK-Core, plugin marketplace, private package registry.

### 5.3 Business capability map

| Level 1 | Level 2 |
|---|---|
| Win & define | Intake, client proposal, BRS/PRD/SRS/TRD, red-team |
| Set up | Template copy, archetype preset, module enablement, docs/ADRs, AI setup, CI |
| Build backend | Data modeling, migrations, modules, contracts, verification |
| Design (parallel track) | Brand intake, tokens, page catalog, prompt map, Claude Design, design QA |
| Build frontend | Design intake, UI library, pages, fidelity QA |
| Integrate & verify | Wiring, E2E, security, performance, restore |
| Release & operate | Staging, compliance, production, hypercare, warranty |
| Govern tools & agents | Registries, adoption measurement, host adapters, permissions |
| Improve | Lessons, harvesting, AK-Core releases, metrics |

## 6. Current state and future state

| Aspect | As-is | To-be |
|---|---|---|
| Project start | Manual setup, copied snippets | Copy template, `ak init` with archetype preset, core kernel and AI setup ready |
| Requirements | Varying documents | Five standard documents with IDs and generated traceability |
| Data | Schema evolves during build | Designed, reviewed and frozen before backend build |
| Design | Ad-hoc screens after code | Design track starts at data freeze; design system + PAGE-MAP prompts + Claude Design exports + QA |
| AI agents | Prompted case by case | Claude Code orchestrates with skills, hooks, gates; Codex reviews independently |
| Tools | Installed because they are popular | Registry entry, pinned version, measured value, removal path |
| Quality | Tests when time allows | Test portfolio and gates with stored evidence |
| Release | Manual deploy | CI/CD with signed images, staging, approvals, rollback |
| Learning | Lost between projects | Lessons and packs harvested into AK-Core |

## 7. Business rules

| ID | Rule | Example | Exception |
|---|---|---|---|
| BR-01 | AK-Core stays project-agnostic and market-neutral; nothing specific to a client project is stored in AK-Core | A payment adapter is generic; a client's price list is not | None |
| BR-02 | Backend and data first: no production UI work (`FRONTEND_PLAN` onward) before `BACKEND_REVIEWED` (owner-approved `BACKEND_VERIFIED`) and `DESIGN_APPROVED`; design work starts once the data model is frozen | Design track runs in parallel with backend build after `DATA_FROZEN` | Static, clearly-marked non-production prototypes for client demos, with the content that `AK-CORE.md` 2.2 allows |
| BR-03 | Every significant change is reviewed by a different agent or human than its author | Codex reviews a Claude Code backend diff | Trivial formatting changes |
| BR-04 | Nothing is "done" without stored evidence | Test report saved under `ai/evidence/` | None |
| BR-05 | The owner approves at the end of every phase, at design approval and before production | Phase summary presented inside Claude Code | Data-model freeze is automated with two independent reviews |
| BR-06 | Client documents never show internal tooling detail, developer fees or maintenance terms unless the owner adds them | — | Owner decision per client |
| BR-07 | AK-Core is open source under the MIT License, the whole repository, for good; the code, data and brand of a client stay with the client | Every client proposal states both | None for AK-Core; the contract decides the delivery of the client's own code |
| BR-08 | A gated module, a pack or a tool is adopted only with a justifying requirement ID and, for tools, the adoption scorecard; core-mandatory modules need an ADR to be disabled | Graphify stays `TRIAL` until measured | None |
| BR-09 | Legal and tax statements are guidance and must be confirmed by the client's counsel | Market profile checklist | None |
| BR-10 | Real client data never enters development tools or AI prompts during build | Demo data generator used instead | Production support with explicit owner approval and masking |
| BR-11 | AK-Core's own operation uses the owner's existing subscriptions (Claude, ChatGPT/Codex, optionally Grok Build, formerly Cursor) and requires no paid model API keys; scoped service tokens are allowed (GitHub fine-grained read-only PAT, Context7 key, CI token for headless skill evals) when stored in the OS keychain or CI secrets, never in files, prompts or logs, and exposed only to the process that needs them; other tools that require third-party API keys or send task content to a third party are deferred unless approved | Codex reviews run locally through `codex exec` | A client project may add API keys for in-product AI |
| BR-12 | Each type of information has one owning document; others reference it by ID | A requirement is written once in the SRS | None |
| BR-13 | Externally changing facts (versions, prices, provider features, laws) carry a verification date and source; nothing uses `latest` | Compatibility matrix with links and dates | None |
| BR-14 | Governance is stack-neutral; only the Golden Path is promised as supported; alternative stacks require an adapter and an ADR | React adapter remains `PLANNED` | None |
| BR-15 | High-impact actions (production deploy, destructive migration, data deletion, money movement, permission changes) require explicit human approval; agents never hold production credentials | Release via GitHub Environment approval | None |

## 8. Business data

| Entity | Owner | Sensitivity | Retention |
|---|---|---|---|
| AK-Core specification, templates, prompts, registries | Owner | Public (MIT License) | Permanent, versioned |
| Kernel source code | Owner | Public (MIT License) | Permanent, versioned |
| Lessons and metrics across projects | Owner | Internal; no client personal data | Permanent |
| Evidence and approval records inside projects | Owner and client | Internal | Life of project + warranty |
| Tool measurements and registry history | Owner | Internal | Permanent |

## 9. Constraints

| ID | Constraint |
|---|---|
| CON-01 | One owner working full time (40+ hours/week) with AI agents; no other engineers during the build |
| CON-02 | Development machine: Linux x86_64; editor: VS Code with Claude Code |
| CON-03 | Golden Path stack: NestJS 12 + PostgreSQL 18 + TypeORM 1.x + Valkey/BullMQ; Angular 22 (custom components on Angular CDK and `@angular/aria`); Expo SDK 58; Nx + pnpm; Node 24 LTS |
| CON-04 | Hosting default: VPS + Docker Compose + Cloudflare; Caddy default with Nginx adapter; code and CI on GitHub + GitHub Actions |
| CON-05 | Distribution: a template repository copied per project (no private package registry, no plugin marketplace) |
| CON-06 | All canonical documents in English; client documents in the client's language |
| CON-07 | AK-Core is built as a standalone product first; the first new client project after 1.0 is the golden reference validation |
| CON-08 | Design production uses Claude Design inside Claude (artifacts); no Figma dependency |
| CON-09 | Nine canonical files: `README.md`, `AK-CORE.md`, `AK-CORE-BRS.md`, `AK-CORE-PRD.md`, `AK-CORE-SRS.md`, `AK-CORE-TRD.md`, `AK-CORE-CATALOG.md`, `AK-Core-Master-Implementation-Plan.md`, `AK-Core-Master-Prompt.md` |
| CON-10 | Build window for 1.0: 22–26 weeks (target 24) |

## 10. Assumptions and dependencies

| ID | Assumption | Owner | Validate by | Impact if false |
|---|---|---|---|---|
| AS-01 | Claude Code, Codex CLI and Claude Design remain available on the owner's plans with similar capabilities | Owner | Each bootstrap | Adjust adapters and prompts; Codex review falls back to a Claude reviewer subagent (recorded as reduced independence) |
| AS-02 | Optional adapters (Grok Build, formerly Cursor, after the acquisition and rename; OpenCode; Kilo) may be unavailable or change terms | Orchestrator | AK3 | Codex takes their tasks (already the default) |
| AS-03 | NestJS 12, Angular 22, Expo SDK 58 and TypeORM 1.x run on one Node 24 LTS line | Orchestrator | AK1 compatibility POC | Split runtimes per app via ADR |
| AS-04 | A first new client project starts after AK-Core 1.0 | Owner | AK9 | Validate on an internal sandbox product only |
| AS-05 | Context-engineering tools on trial (Serena, Context7, RTK, Graphify, Caveman) deliver measurable value | Orchestrator | AK3 and AK7 measurements | Removed from the setup |
| AS-06 | Claude Design keeps an export path (HTML/ZIP) after the standalone site closes on 14 Dec 2026 | Owner | AK6 | Archive approved designs locally (already required); adapt ingest |
| AS-07 | The owner sustains 40+ hours/week for 24 weeks | Owner | Weekly retro | Re-forecast honestly; cut polish before gates |

## 11. Risks

| ID | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| RK-01 | 30 modules plus frontend and tooling exceed the 22–26-week window | High | High | R1/R2/1.0 checkpoints; Monte Carlo forecast from week 4; cut polish, never gates; owner re-decides scope at R2 if forecast exceeds 26 weeks |
| RK-02 | Over-engineering the platform before real use | Medium | High | Every module passes sandbox gates and serves a requirement; first client project validates; Ponytail-style complexity review |
| RK-03 | Tool churn (AI tools, Claude Design, Grok Build) | High | Medium | Adapters, adoption scorecard, re-verification at bootstrap, local design archives |
| RK-04 | Template copies drift from AK-Core after projects start | Medium | Medium | `ak sync` with gates; changelog with migration notes |
| RK-05 | Owner burnout | Medium | High | WIP limits, retrospectives, realistic forecasts, scope cuts before overtime |
| RK-06 | Security weakness replicated into every project | Low | Critical | ASVS 5.0 L2 baseline, supply-chain controls, independent reviews, security tests in the kernel |
| RK-07 | Legal guidance in market profiles outdated | Medium | High | Dated entries, counsel confirmation gate per project |
| RK-08 | Skill/tool registries become unmaintained bulk (266+ skills) | Medium | Medium | Priority loading, lifecycle statuses, 90-day re-verification report, only P0/P1 skills authored in 1.0 |
| RK-09 | A third-party tool exfiltrates code or data | Low | High | Registry egress fields, read-only defaults, rejected/deferred tools, no secrets in context |

## 12. Market, legal and licensing responsibilities

- AK-Core licensing: open source under the MIT License (BR-07, PD-184). The code, data and brand of a client stay with the client, and a lawyer of the client's market checks a client contract before first use. Generic modules remain reusable by the owner; client-specific adaptations belong to the client project and are never harvested with client data or rules.
- Third-party licenses: every dependency's license recorded in SBOMs; copyleft licenses require an ADR before use in the kernel; external skills are used within their licenses and never redistributed beyond them.
- Data protection: AK-Core itself stores no client personal data; projects follow market profiles (eg, sa, ae, eu, uk).
- AI tooling: telemetry and cloud routing of third-party tools disabled where configurable; tools that send code or task text to third parties are deferred or restricted (BR-11).
- Market profiles are guidance, not legal advice (BR-09).

## 13. Cost-control requirements

- AK-Core's own running cost is limited to the owner's existing AI subscriptions, a small staging VPS, a test domain and free/sandbox provider tiers; any new paid tool requires an ADR with cost and measured value.
- Every client project includes a verified annual running-cost model (fixed, usage-based, payment fees) before signature (BG-08).
- AI and messaging spend caps are configured in K29/K11 for products (fitness function).

## 14. Benefits realization

KPIs BG-01…BG-09 are measured at the close of each project with the delivery metrics of `AK-CORE.md` Part 6.8 and recorded in `docs/METRICS.md` of the AK-Core repository. A quarterly review decides which lessons, packs and tools to promote, deprecate or rebuild.

## 15. Acceptance and sign-off

This BRS is accepted when: every goal has a KPI with baseline and target; every rule has an example and exception; constraints reflect decisions D1–D11 and T1–T11; and the owner records approval.

| Role | Name | Decision | Date |
|---|---|---|---|
| Owner / sponsor | Eng. Abdullah Khaled | Pending (APPROVE / APPROVE WITH CHANGES / REJECT) | — |
