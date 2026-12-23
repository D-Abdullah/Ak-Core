# Appendix C — Decisions Taken in This Version

## C.1 Decisions carried from 1.0.0 (2 December 2026)

| # | Decision | Reason |
|---|---|---|
| 1 | This file replaces all earlier AK-Core blueprints | One source of truth, organized around the actual lifecycle |
| 2 | English as the specification language | Agents follow English specs most reliably; client documents stay in the client's language |
| 3 | Claude Code is the Orchestrator; Codex and Grok Build (formerly Cursor) are delegated through CLI adapters; Claude Project for discovery, documents and Claude Design | Only Claude Code can drive local tools; ChatGPT's app cannot be automated, Codex can |
| 4 | Backend and data first; frontend only after `BACKEND_VERIFIED` (now: `BACKEND_REVIEWED` + `DESIGN_APPROVED`, Part 2.2) | Prevents rework and schema churn |
| 5 | Stack: NestJS + PostgreSQL + TypeORM + Redis/BullMQ + Angular + Expo, Nx monorepo | Owner's expertise and stability |
| 6 | Single-tenant by default, tenant-ready schema (`tenant_id` everywhere) | Multi-tenancy becomes configuration, not migration |
| 7 | Default deploy: VPS + Docker Compose + Cloudflare; GitHub + GitHub Actions | Cost-efficient and controllable; best agent integration |
| 8 | Human approval gates: end of every phase, design approval, production release | Owner's choice; data model freeze is automated with two independent reviews |
| 9 | Approvals and notifications happen inside Claude Code | Owner's choice |
| 10 | Kernel default modules K01–K30 (incl. payments, CMS, AI gateway, analytics, privacy center, system console, help center, tickets, onboarding, bulk import/export, command palette) | Owner's selections after research |
| 11 | Impersonation, API keys/outgoing webhooks, maker-checker, A/B experiments are packs | Not needed in every project |
| 12 | In-product AI through a provider-agnostic gateway (Anthropic + OpenAI) | Switch providers without code changes; budget control |
| 13 | Claude Design outputs organized as `Web/`, `APP/` (mobile iOS/Android), `Admin/`, each with `00_Guide` | Owner's requested structure |
| 14 | Client documents: single content source → PDF + Word | One source prevents drift between formats |
| 15 | Restore drill is a release gate even though automated restore testing is not a kernel module | Backups are worthless until a restore is proven |
| 16 | The file is project-agnostic; market obligations moved to market profiles (Egypt, Saudi Arabia, UAE, EU/UK) | One standalone base for every project and market |
| 17 | Agent-ready product and delivery management (backlog, INVEST stories, SPIDR, DoR/DoD, cycles, WIP limits, Monte Carlo forecasting, DORA) | Predictable delivery and honest forecasts |
| 18 | Decision toolkit: one-way/two-way doors, RFC, ADR with weighted matrix, pre-mortem, fitness functions, benchmark protocol | Decisions that are explicit, reviewable and guarded by CI |
| 19 | Shared Zod contracts with branded IDs; NestJS 12 Standard Schema validation; OpenAPI generated from the same schemas | One schema for validation, types and documentation |
| 20 | Result type for expected failures; resilience patterns (timeouts, retry budgets, circuit breakers, bulkheads, backpressure) | Predictable failure behavior |
| 21 | OpenFeature as the flag interface | Swap flag backends without code changes |
| 22 | Supply chain by default: SBOM, keyless signing, provenance verified at deploy; mutation testing on critical modules | Trustworthy artifacts and tests that really catch bugs |
| 23 | New packs: Messaging & Event Streaming (sagas), Advanced Search, GraphQL Gateway, Realtime Collaboration (Yjs), Product MCP Server, Fine-Grained Authorization (OpenFGA), Kubernetes Platform (k3s + Helm + Argo CD) | Capabilities ready when a project needs them |
| 24 | Permission-aware retrieval and OWASP LLM/Agentic checklists for AI features | AI that never leaks data across users or tenants |
| 25 | Distribution as a template repository with `ak init` and `ak sync`; sandbox apps test the kernel; the first new client project is the golden reference | Owner's choice; simplest model that still allows upgrades |
| 26 | Engineering environment on Linux + VS Code; subscriptions (Claude, ChatGPT Pro, Grok Build, formerly Cursor) without API keys | Owner's setup; Codex reviews run locally |
| 27 | Context engineering: principles + Serena, Context7, TypeScript LSP approved; Graphify, RTK, Caveman, AutoJev on measured trial with privacy settings | Smaller contexts without losing evidence |
| 28 | UI: custom components on Angular CDK; motion stack GSAP + Lenis + View Transitions + Three.js (with fallback) + Lottie/Rive | Bespoke luxury without a recognizable component kit |

Decisions 5, 10, 26 and 27 are refined by D2–D4, D6–D7 and T1–T5 below; all others stand.

Citation rule: owner decisions are cited as "decision Dn" (for example decision D6, agent hosts); the design stages D1–D6 of Part 2.1 are cited as "stage Dn" (for example stage D6, Design QA). AK-PREP decisions use the separate prefix D-nn.

### C.2 Decision baseline approved on 3 December 2026 (version 2.0.0)

| # | Decision | Owner answer | Consequence |
|---|---|---|---|
| D1 | Order of work | AK-Core first, fully, as a standalone product | First new client project after 1.0 is the golden reference validation; no client specifics in AK-Core |
| D2 | Identity | Hybrid | Stack-neutral governance + one Golden Path + versioned adapters (Part 1.1.1) |
| D3 | Kernel activation | Core-mandatory + requirement-gated | 13 core modules always on; 17 gated (Part 4.3, 8.2) |
| D4 | Scope of 1.0 | All 30 modules, longer schedule | 22–26 weeks; R1/R2/1.0 (Part 28) |
| D5 | Registry location | Ninth canonical file | `AK-CORE-CATALOG.md` + machine YAML in `agent-kit/catalogs/` from AK3 |
| D6 | Agent hosts | Claude Code + Codex + optional adapters | Grok Build (formerly Cursor)/OpenCode/Kilo disabled until verified (Part 23.1) |
| D7 | Context tools | Staged with measurement | LSP/Context7/Serena first; RTK/Graphify measured; Caveman restricted; AutoJev deferred (Part 24.12) |
| D8 | Design vs backend | Controlled parallelism | Design track from `DATA_FROZEN`; production frontend (`FRONTEND_PLAN` onward) after `BACKEND_REVIEWED` (owner-approved `BACKEND_VERIFIED`) + `DESIGN_APPROVED` (Part 2.2; wording made precise after independent review R-07) |
| D9 | Reverse proxy | Caddy + Nginx adapter | Part 21.7 |
| D10 | Language | English only | All nine files in English |
| D11 | Markets in 1.0 | eg, sa, ae, eu, uk | Part 20 |
| T1 | Runtime | Node 24 LTS; Node 26 in CI matrix | Replaces Node 22 (EOL 30 Apr 2027) |
| T2 | TypeScript | 6.0.x; TS 7 optional for type-check | Angular 22 constraint |
| T3 | Contracts → OpenAPI | Zod + `@nestjs/swagger` 12 `standardSchemaConverter` + `zod-openapi` | Closes OQ-02 / TR-01 (to be proven in AK1 POC) |
| T4 | PostgreSQL | 18 default; 19 after POC | — |
| T5 | Cache/queue store | Valkey default; Redis 8 by ADR | License clarity |
| T6 | DB MCP | Archived Postgres MCP rejected; maintained read-only server selected at AK3 | Security |
| T7 | Version pinning | Everything pinned; `@latest` fails CI | Reproducibility |
| T8 | Single sources | `agent-kit/skills/` → `.claude/skills` + `.agents/skills`; `AGENTS.md` canonical, imported by `CLAUDE.md` | No drift between hosts |
| T9 | Vocabulary | Stage IDs AK0–AK9 (plus the pre-stage AK-PREP with task IDs `PREP-nn`, decision D-01) and canonical PAGE-CATALOG fields/enums | Consistency |
| T10 | Document status | BRS/PRD/SRS/TRD `v2.0.0 — PROPOSED, pending owner sign-off` | Old "Approved for build" no longer applied after material change |
| T11 | Claude Design | Artifacts in Claude; ZIP export; no `/design-sync` | Standalone closes 14 Dec 2026 |

---
