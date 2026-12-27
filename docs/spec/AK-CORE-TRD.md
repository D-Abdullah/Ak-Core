# Technical Requirements Document — AK-Core

| Field | Value |
|---|---|
| Document | `AK-CORE-TRD.md` |
| Version | `2.0.0` |
| Date | 3 December 2026 |
| Owner | Eng. Abdullah Khaled |
| Status | `PROPOSED` — pending owner sign-off (decision T10) |
| Owns | Architecture of AK-Core itself, ADR index, technology versions and compatibility matrix, runtime views, technical risks `TR-*` |
| References | `AK-CORE-BRS.md`, `AK-CORE-PRD.md`, `AK-CORE-SRS.md`, `AK-CORE.md` (normative rules every project inherits), `AK-CORE-CATALOG.md` |
| Structure | arc42 sections; C4 diagrams (Mermaid) |

> This TRD describes **how AK-Core is built**. Engineering rules that every generated project must follow (backend, data, API, frontend, security, CI/CD) are normative in `AK-CORE.md` Parts 11–24 and are referenced here, not repeated.

---

## Table of Contents

- [1. Technical summary and quality goals](#1-technical-summary-and-quality-goals)
- [2. Constraints](#2-constraints)
- [3. Context (C4 level 1)](#3-context-c4-level-1)
- [4. Solution strategy and ADR index](#4-solution-strategy-and-adr-index)
- [5. Building blocks (C4 level 2)](#5-building-blocks-c4-level-2)
- [6. Repository layout](#6-repository-layout)
- [7. Runtime views](#7-runtime-views)
- [8. Data architecture](#8-data-architecture)
- [9. Kernel and capability-pack architecture](#9-kernel-and-capability-pack-architecture)
- [10. API architecture](#10-api-architecture)
- [11. Frontend and mobile architecture](#11-frontend-and-mobile-architecture)
- [12. Integrations](#12-integrations)
- [13. Security architecture](#13-security-architecture)
- [14. Performance and capacity](#14-performance-and-capacity)
- [15. Reliability, backup and recovery](#15-reliability-backup-and-recovery)
- [16. Observability](#16-observability)
- [17. Testing strategy](#17-testing-strategy)
- [18. Infrastructure and delivery](#18-infrastructure-and-delivery)
- [19. AI usage and agent architecture](#19-ai-usage-and-agent-architecture)
- [20. Compatibility matrix](#20-compatibility-matrix)
- [21. Risks and technical debt](#21-risks-and-technical-debt)
- [22. Traceability and approval](#22-traceability-and-approval)

## 1. Technical summary and quality goals

AK-Core is an Nx + pnpm monorepo **template** containing: sandbox applications that exercise the kernel end to end (API, worker, web, admin, mobile), kernel libraries (backend, web, mobile, shared), tooling packages (`ak` CLI, validators, builders, adapters), canonical skills and machine-readable registries, the Claude Code / Codex control plane, prompts, templates and governance documents. Projects are created by copying the template and running `ak init`, which prunes, renames and configures it. Updates flow from AK-Core to projects with `ak sync` (git upstream merge).

| Rank | Characteristic | Scenario (stimulus → response measure) | Fitness function |
|---|---|---|---|
| 1 | Evolvability / modularity | A new kernel module is added → no change to other modules' code except registry; boundary checks pass | Nx boundaries, dependency-cruiser |
| 2 | Security | A route is added without a permission → CI fails before merge | Route-permission lint |
| 3 | Reliability of delivery | A release smoke test fails → previous image restored automatically in ≤ 5 min | Release workflow test |
| 4 | Agent operability | A new session starts → state of both tracks, next task and approvals visible in ≤ 40 lines; resume without re-reading the repo | Hook test, NFR-15 |
| 5 | Governed tooling | An unpinned or unregistered tool appears → CI fails | Catalog + registry checks (FR-170/171) |
| 6 | Performance | Sandbox API baseline p95 ≤ 200 ms reads and ≤ 400 ms writes at 200 RPS on 4 vCPU/8 GB (NFR-03) | k6 `kernel-baseline` |

## 2. Constraints

Linux development; VS Code + Claude Code; Golden Path stack (CON-03); template-copy distribution; no API keys for AK-Core pipelines; GitHub + Actions; VPS + Compose + Cloudflare reference deployment; Caddy default with Nginx adapter; English documents; nine canonical files.

## 3. Context (C4 level 1)

```mermaid
flowchart LR
  Owner([Owner]) -->|prompts, approvals| CC[Claude Code<br/>Orchestrator]
  CC -->|reads/writes| Repo[(AK-Core template /<br/>Project repository)]
  CC -->|codex exec| Codex[Codex CLI<br/>reviewer + implementer]
  CC -.->|disabled until verified| Opt[Optional hosts<br/>Grok Build · OpenCode · Kilo]
  CC -->|MCP, pinned, read-only| MCPs[GitHub · Playwright · Context7 · Serena ·<br/>Sentry/Cloudflare when used]
  Owner -->|Master/Guide/Page prompts| CD[Claude Design<br/>artifacts in Claude]
  CD -->|HTML/ZIP export + manifest| Repo
  Repo -->|push / PR| GH[GitHub + Actions]
  GH -->|signed images| GHCR[(GHCR)]
  GH -->|deploy after approval| VPS[VPS: Docker Compose<br/>Caddy or Nginx] --- CF[Cloudflare]
```

## 4. Solution strategy and ADR index

ADRs are created in AK2 (stage gate `AK-ARCH`); entries marked *decided* record decisions already taken by the owner; *to prove* require the AK1 POC.

| ADR | Decision | Choice | State |
|---|---|---|---|
| ADR-0001 | Repository model | Single Nx workspace template; projects are copies | decided |
| ADR-0002 | Distribution & updates | Template copy + `ak sync` (upstream remote, merge branch, gate) | decided |
| ADR-0003 | Runtime line | Node 24 LTS for the whole workspace (EOL 30 Apr 2028); Node 26 matrix job; review before AK8 | to prove (AK1) |
| ADR-0004 | Module format | ESM across libraries (NestJS 12 ESM projects); CJS only by exception | to prove (AK1) |
| ADR-0005 | Contracts | Zod in `libs/contracts`; NestJS 12 Standard Schema validation; OpenAPI via `@nestjs/swagger` 12 `standardSchemaConverter` + `zod-openapi`; fallback `nestjs-zod` | to prove (AK1) |
| ADR-0006 | Errors | `Result<T, DomainError>` for expected failures; exceptions for unexpected; Problem Details at edge | decided |
| ADR-0007 | ORM | TypeORM 1.x, migrations only | decided |
| ADR-0008 | Flags | OpenFeature with K07 provider | decided |
| ADR-0009 | UI | Custom components on Angular CDK + `@angular/aria`; Expo native kit; shared tokens | decided |
| ADR-0010 | Motion | GSAP + ScrollTrigger, Lenis, View Transitions, Three.js (lazy, fallback), Lottie/Rive | decided |
| ADR-0011 | CLI tech | TypeScript CLI (`commander` + `@clack/prompts`) in `tooling/ak-cli`, run via `pnpm ak` | decided |
| ADR-0012 | Generators | Nx local plugin `tooling/nx-ak` invoked by the CLI | decided |
| ADR-0013 | Doc builder | Node-only: HTML templates + Playwright PDF; `docx` npm package for Word | decided |
| ADR-0014 | Agents | Claude Code sole orchestrator; Codex via `codex exec`; optional host adapters disabled until verified | decided |
| ADR-0015 | Context toolkit | Staged adoption with measurement (LSP, Context7, Serena → RTK, Graphify; Caveman restricted; AutoJev deferred) | decided |
| ADR-0016 | Supply chain | Syft SBOM, cosign keyless, GitHub artifact attestations, verification at deploy | decided |
| ADR-0017 | Test stack | Vitest, Testcontainers, Supertest, Playwright, Storybook, StrykerJS, k6, axe, Lighthouse CI, Maestro | decided |
| ADR-0018 | Cache/queue store | Valkey (BSD-3) default, Redis 8 by ADR; BullMQ | decided |
| ADR-0019 | Canonical sources for agents | `agent-kit/skills/` canonical → `.claude/skills` + `.agents/skills`; `AGENTS.md` canonical, imported by `CLAUDE.md`; registries in `agent-kit/catalogs/` | decided |
| ADR-0020 | Reverse proxy | Caddy default; Nginx/CloudPanel adapter generated from the same definition | decided |
| ADR-0021 | Kernel library layout | Platform-first: `libs/kernel/{backend,web,mobile}/…` with module slug folders; Nx tags `kernel:<slug>` + `platform:<…>`; layout fitness function in CI | proposed (CR-024; the ADR is written and decided at T2.1, gate `AK-ARCH`) |

## 5. Building blocks (C4 level 2)

```mermaid
flowchart TB
  subgraph apps[sandbox apps — test the kernel end to end]
    API[sandbox-api<br/>NestJS 12] --- W[sandbox-worker<br/>NestJS + BullMQ]
    WEB[sandbox-web<br/>Angular SSR] --- ADM[sandbox-admin<br/>Angular CSR]
    MOB[sandbox-mobile<br/>Expo SDK 58]
  end
  subgraph libs[kernel libraries]
    KB[kernel/backend/*] --- KW[kernel/web/*] --- KM[kernel/mobile/*] --- KS[contracts/* · shared/*]
  end
  subgraph tooling[tooling]
    CLI[ak-cli] --- NX[nx-ak] --- VAL[validators<br/>schemas · traceability · catalog · page catalog · drift] --- PMB[page-map-builder] --- DB[doc-builder] --- DQA[design-qa] --- AGT[agents adapters] --- CTX[context tools] --- MET[metrics]
  end
  subgraph control[AI control plane]
    SK[agent-kit/skills/ canonical] --> PROJ[.claude/skills · .agents/skills]
    CAT[agent-kit/catalogs/] --- AGM[AGENTS.md · CLAUDE.md · .claude/settings.json · hooks]
  end
  apps --> libs
  CLI --> NX & VAL & PMB & DB & DQA & AGT & MET
  CLI --> SK & CAT
  API --> PG[(PostgreSQL 18)] & VK[(Valkey)] & S3[(S3-compatible storage)]
```

Module map:

- Backend kernel: `libs/kernel/backend/<slug>` for K01–K30 (ADR-0021), each with `domain/ application/ infrastructure/ interface/` (or thin layering for simple CRUD, documented) and `module.manifest.yaml` (`class: core | gated`).
- Web/admin kernel: `libs/kernel/web/{ui, shell-public, shell-admin, auth, i18n, motion, flags, realtime, admin-<module>}`.
- Mobile kernel: `libs/kernel/mobile/{ui-native, auth, api, push, i18n}`.
- Shared: `libs/contracts/<module>`, `libs/shared/{design-tokens, result, ids, testing}`. Generated (never edited): `libs/api-client`; `libs/shared/design-tokens` (from the AK Default resolver in `design/ak-default/exports/dtcg/`, AK-CORE 14.4).

## 6. Repository layout

Normative layout: `AK-CORE.md` Part 3.1 (AK-Core repository) and Part 3.2 (generated projects). `ak init` removes the AK-Core product documents (BRS/PRD/SRS/TRD, catalog human view, plan, master prompt) from a project copy, joins the index `docs/spec/AK-CORE.md` (header and table of contents, its links changed back to links to the headings) and the files of `docs/spec/core/` in the order of the index into one whole document `docs/00-ak-core/AK-CORE.md`, removes `docs/research/` and `docs/handoffs/`, keeps `agent-kit/skills/`, `agent-kit/catalogs/` and generated host projections, renames `sandbox-*` apps to `api, worker, web, admin, mobile`, and clears sandbox domain code.

## 7. Runtime views

### 7.1 `ak init`

```text
owner → ak init → prompts (name, tier, archetype, platforms, markets, gated modules + justifying IDs, packs)
  → validate against schemas → write ak.modules.yaml
  → nx-ak:prune (remove disabled gated modules: routes, nav, permissions, jobs, config)
  → nx-ak:rename (workspace, apps, package scopes) → reset ai/ state → pin AK-Core version
  → ak skills:sync → ak doctor --write-mcp → pnpm install
  → ak gate BOOTSTRAP-LOCAL (build, lint, typecheck, unit, catalog validate) → print P07
```

### 7.2 Gate run (two tracks)

```text
ak gate X → load governance/gates/X.yaml (checks: commands, validators, thresholds, track rules)
  → verify preconditions (state + track, e.g. FRONTEND_PLAN needs BACKEND_REVIEWED + DESIGN_APPROVED)
  → run checks (parallel where independent) → collect artifacts → write ai/evidence/X/<date>/
  → write gate record (schema-validated) → update PROGRESS.json gates[X] → exit code
```

### 7.3 Codex review

```text
Orchestrator → review.mjs pack --base <ref> --request <file> → pack folder under .scratch/
  → run-codex-review.sh pack <pack-dir> → AGENTS.md of the base + codex-input.md via stdin
  → codex exec --output-schema <copy of the pack's findings.schema.json> -o ai/runs/codex-review-<ts>.json -
  → review.mjs verify → copy to ai/reviews/ → blockers or majors? fix + re-check : record review in gate
```

### 7.4 Skills sync

```text
ak skills:sync → read agent-kit/skills/** + agent-kit/catalogs/skills/host-compatibility.yaml
  → for each enabled host: render (frontmatter subset the host supports) → write target dir
  → write agent-kit/skills/.sync-manifest.json (sha256 per file) → --check compares and exits non-zero on drift
```

### 7.5 Design ingest and QA

```text
owner exports Claude Design archives (ZIP) → places them unextracted in design/inbox/{Web,APP,Admin} → ak design:ingest extracts safely in the sandbox (path/symlink/size checks, own checksums)
  → ak design:ingest (names, ak:* metadata, checksums, catalog status)
  → ak design:qa in a network-isolated Playwright sandbox (file × state × theme × dir × viewport)
  → axe, overflow, tokens, targets, script inventory → scorecard → DESIGN-QA report + corrective prompts
  → owner approval → design/approved/<date>/ snapshot (read-only)
```

### 7.6 Recovery

```text
SessionStart / ak state --recover → git status/diff/worktrees → parse-check changed JSON/YAML
  → migration status → queue status (sandbox) → latest evidence vs PROGRESS.json
  → write ai/recovery/<ts>.md (no other writes) → Orchestrator decides: resume | ask owner
```

### 7.7 Release

```text
tag → release.yml → promote staging images (by digest) → verify cosign signature + provenance
  → GitHub Environment approval (owner) → backup snapshot → migrations job → deploy
  → smoke → failure? redeploy previous digest + alert : mark deployment success (DORA data)
```

## 8. Data architecture

AK-Core persists no runtime data of its own; its data are files with schemas (`AK-CORE.md` Appendix A):

| File | Schema | Writer |
|---|---|---|
| `ak.modules.yaml` | `ak-modules.schema.json` | ak CLI |
| `ai/PROGRESS.json` | `progress.schema.json` | Orchestrator, hooks |
| Gate / evidence / approval / change / conflict / release records | respective schemas | ak CLI, Orchestrator |
| `PAGE-CATALOG.yaml` | `page-catalog.schema.json` | P32 / `ak design:ingest` |
| Review findings, with a review pack | `tooling/review/findings.schema.json` | Codex adapter |
| Review findings, without a pack | `review-findings.schema.json` | Reviewer subagents |
| `agent-kit/catalogs/**` | skill-, tool-, agent-registry schemas | owner / Orchestrator via P44 |

Kernel data model conventions follow `AK-CORE.md` Part 12; each module's ERD lives in its README and is aggregated into `docs/ERD.md` of the sandbox.

## 9. Kernel and capability-pack architecture

- Module contract: `AK-CORE.md` Part 8.1; classes and activation: Part 4.3 and 8.2 (13 core, 17 gated).
- Pack contract and harvest lifecycle: Part 10.1.
- Enable/disable implementation: `nx-ak:module` generator owns all module wiring through generated registry files (`apps/*/src/generated/modules.ts`, admin nav, permission catalog); hand-written wiring is forbidden so disable is mechanical (NFR-13).
- Build order inside AK4/AK5 (dependency order): platform base + notification port → K13, K14, K07, K18 → K01–K03 → K04–K06 → K19, K20, K25 → K08–K12, K15 → K16, K17, K21–K24, K26 → K27–K30 (plan §6, AK4/AK5).

## 10. API architecture

Kernel APIs follow `AK-CORE.md` Part 13 (REST, `/api/v1`, Problem Details, cursor pagination, idempotency, ETags, RateLimit headers). The sandbox exposes Swagger UI at `/api/docs` and publishes `docs/08-api/openapi.yaml` and the Postman collection as release artifacts of AK-Core.

## 11. Frontend and mobile architecture

- Angular 22: standalone components, Signals, OnPush default, zoneless where supported, Signal Forms where they fit; SSR/SSG hybrid for sandbox-web; CSR for sandbox-admin.
- UI library: CDK primitives + `@angular/aria` headless directives styled only with tokens; Storybook for docs and interaction tests.
- Motion library `libs/kernel/web/motion`: GSAP/ScrollTrigger service with SSR guards, Lenis (disabled for reduced motion and on admin), View Transitions router feature, Three.js host (lazy, IntersectionObserver start/stop, WebGL check, static fallback), Lottie/Rive.
- Design-to-code contract: `AK-CORE.md` Part 16.5.
- Mobile: Expo SDK 58 (React Native 0.88, React 19.3), Expo Router, Reanimated, secure store, Expo Notifications; EAS Build/Update.

## 12. Integrations

Every external provider is behind an adapter with a fake implementation for tests and a contract test against the real sandbox API where available: email (SES, SMTP), SMS (generic HTTP), WhatsApp Cloud API, push (Expo, VAPID), storage (S3-compatible: R2/MinIO), payments (adapter interface; reference adapters Stripe test mode and one regional gateway sandbox chosen in AK5, OQ-05), AI (Anthropic, OpenAI), Turnstile, Sentry.

## 13. Security architecture

- STRIDE threat models for: kernel auth/session, admin surface, file uploads, payments/webhooks, AI gateway/tools, engineering agents and MCP servers (`AK-CORE.md` 19.9), CI/CD supply chain, design-export intake.
- Controls per `AK-CORE.md` Part 19; agent controls per Part 24 (permissions, hooks, MCP admission, approval matrix 19.8).
- Secrets: SOPS + age; CI secrets in GitHub Environments; no secrets in agent sessions; `.env*` denied to agents.
- Registries are part of the security boundary: tools without a registry entry cannot be configured (FR-171).

## 14. Performance and capacity

Baseline k6 scenario `kernel-baseline`: auth (login/refresh), settings read, list with filters and pagination, create with idempotency, file presign, notification enqueue. Targets NFR-03. Capacity note in `docs/CAPACITY.md` with back-of-envelope math and measured results. Frontend budgets NFR-04.

## 15. Reliability, backup and recovery

- Health endpoints, graceful shutdown, resilience patterns (`AK-CORE.md` Part 11.5).
- Backups: WAL-G or pgBackRest to S3-compatible storage (ADR in AK8), RPO ≤ 5 min, RTO ≤ 60 min, restore drill script.
- Degradation modes documented per module README.
- Engineering recovery (sessions, tools, migrations): `AK-CORE.md` 25.5–25.8, runtime view 7.6.

## 16. Observability

Pino → stdout (JSON) → log store; OpenTelemetry SDK (traces + metrics, `@nestjs/observe` evaluated in AK4) → OTel Collector → chosen backend; Sentry for errors; dashboards as code in `infra/observability/`.

## 17. Testing strategy

| Layer | Tool | Scope in AK-Core | Gate |
|---|---|---|---|
| Unit | Vitest | Domain/application of every kernel module, CLI, validators, builders | PR |
| Integration | Vitest + Testcontainers + Supertest | Repositories, HTTP, jobs, outbox (PostgreSQL 18, Valkey) | PR |
| Contract | OpenAPI validation, consumer tests from `libs/api-client` | API ↔ clients | PR |
| Component | Storybook interaction tests | UI library | PR |
| E2E | Playwright (web/admin), Maestro (mobile) | Kernel journeys | Nightly + release |
| Mutation | StrykerJS | K01, K05, K14, K27 | Nightly |
| Performance | k6, Lighthouse CI | Baseline | Release |
| Security | Semgrep, gitleaks, audit, Trivy, ZAP baseline | All | PR + release |
| Tooling | Snapshot/golden-file tests | CLI, generators, page-map and doc builders, validators | PR |
| Registries | Catalog validator, registry pin check | `agent-kit/catalogs/**`, `.mcp.json` | PR |
| Agent setup | Hook unit tests, skill trigger/task evals, skills sync check | `.claude/*`, `agent-kit/skills/` | PR (hooks, sync), on change (evals) |
| Recovery | Killed-session demonstration | `ak state --recover` | AK4 + release |

## 18. Infrastructure and delivery

- Local: `infra/docker/compose.local.yml` (postgres, valkey, mailpit, minio, otel-collector optional).
- AK-Core CI: `pr.yml`, `main.yml` (deploy sandbox to the AK-Core staging VPS), `nightly.yml` (E2E, mutation, evals, Node 26 matrix), `release.yml` (tag, attach OpenAPI/Postman/SBOM, changelog).
- Supply chain: Syft SBOM, cosign keyless via GitHub OIDC, `actions/attest-build-provenance`, verification with `cosign verify` and `gh attestation verify` at deploy.
- Renovate grouping (nx/*, angular/*, nestjs/*, expo/*), weekly schedule, automerge only for patch-level dev dependencies with green CI.
- Reverse proxy: Caddy default, Nginx adapter (ADR-0020).

## 19. AI usage and agent architecture

- Engineering AI: Claude Code (owner's Claude plan) as sole orchestrator; Codex via the owner's ChatGPT plan; optional hosts disabled until verified. No API keys required.
- Instructions: `AGENTS.md` canonical; `CLAUDE.md` imports it and adds Claude-only items; path-scoped rules in `.claude/rules/`.
- Skills: canonical `agent-kit/skills/` projected per host (runtime view 7.4); registry in `agent-kit/catalogs/skills/`.
- Subagents and roles: `AK-CORE-CATALOG.md` Part 11.
- Context toolkit (ADR-0015): stage 1 at AK3 (TS LSP, Context7, Serena; Context7 earlier if ES.1 of CR-035 passes), stage 2 at AK7 (RTK, Graphify, measured), Caveman restricted, AutoJev deferred. Install commands re-verified at setup and recorded in `tooling/context/README.md`.
- In-product AI (kernel K29): provider-agnostic gateway; sandbox uses fakes unless keys are provided by a project.

## 20. Compatibility matrix

This section is the single canonical version matrix of AK-Core (the TRD owns technology versions, `AK-CORE.md` Part 0.2); other documents reference it and never copy it. Rows state version *policies*. Exact pins live in exactly two places: `docs/COMPATIBILITY.md` for runtimes, frameworks and libraries (with POC results, source links and dates), and the `version` field of `agent-kit/catalogs/tooling/*.yaml` for tools, CLIs, MCP servers and plugins (`AK-CORE.md` 24.13). Remote MCP servers are pinned by URL plus the SHA-256 of their tool snapshot `agent-kit/catalogs/tooling/mcp-servers/<id>.tools.json`. Research of 3 December 2026, updated 7 December 2026 (AK-PREP); rows without a dated `VERIFIED` source stay `PARTIALLY_VERIFIED` until confirmed with links at T1.3.

| Component | Version policy | Evidence / status |
|---|---|---|
| Node.js | 24 LTS line (decision T1, ADR-0003); exact pin `24.23.0` in `.nvmrc`; Node 26 tested in a CI matrix job | VERIFIED 2026-12-07 (<https://nodejs.org/dist/index.json> and nodejs/Release `schedule.json`; `ai/prep/evidence/node-lts-check.txt`): v24 (Krypton) Maintenance LTS since 2026-10-20, end of life 2028-04-30, latest v24.23.0 (2026-11-30), latest security release v24.22.3 (2026-11-10); v26 (Lithium) Active LTS since 2026-10-28, Maintenance from 2027-10-20, end of life 2029-04-30, latest v26.14.0 (2026-11-30). PARTIALLY_VERIFIED: Node 22 end of life 30 Apr 2027; from Node 27 one major per year |
| pnpm | Pinned via `packageManager` | Record at AK1 |
| Nx | ≥ 23.2; all `@nx/*` identical | PARTIALLY_VERIFIED: Angular 22.1 requires Nx ≥ 23.2; Nx 23 requires Node 22+ |
| Angular | 22.x | VERIFIED: v22 released June 2026; from v22 majors are yearly, v23 targeted June 2027 — <https://infoq.com/news/2026/08/angular-v22-released> , <https://angular.love/angular-new-release-cycle-release-schedule-change-explained> . PARTIALLY_VERIFIED: requires TypeScript 6; drops Node 20; supports Node ^22.22.3 / ^24.15 / ^26; Signal Forms and Angular Aria stable; OnPush default |
| TypeScript | 6.0.x (Angular 22 requirement); TS 7 (`tsc` native, released Jul 2026) optional for fast type-checking only | PARTIALLY_VERIFIED: Angular 22 pins TS 6 |
| NestJS | 12.x | PARTIALLY_VERIFIED: ESM packages, Standard Schema validation in route decorators, `@nestjs/observe`; runtime Node 20.19+/22.12+; Jest on Nest 12 needs Node 24.9+ (AK-Core uses Vitest) |
| `@nestjs/swagger` | 12.x with `standardSchemaConverter` + `zod-openapi` (T3) | PARTIALLY_VERIFIED: Swagger 12 reflects Standard Schema route schemas via a converter |
| Zod | 4.x (Standard Schema) | At AK1 |
| TypeORM | 1.x | PARTIALLY_VERIFIED: 1.0 released 19 May 2026; Node 20+; codemod `@typeorm/codemod v1` |
| PostgreSQL | 18 default (T4); 19 after POC | PARTIALLY_VERIFIED: 19 released 19 Nov 2026 |
| Valkey | 8.x/9.x default (T5); Redis 8 by ADR | PARTIALLY_VERIFIED: Valkey BSD-3; Redis 8 RSALv2/SSPL/AGPLv3; BullMQ supports Redis-compatible 6.2+ |
| BullMQ | 5.x (Redis-protocol ≥ 6.2) | At AK1 |
| Expo SDK | 58 (React Native 0.88, React 19.3) | PARTIALLY_VERIFIED: Released 15 Oct 2026; min Node 22.13 (22.x) / 24.3 (24.x) |
| Playwright, Storybook, Vitest, StrykerJS, k6 | Pinned at AK1 | At AK1 |
| Claude Code | 2.1.x line; exact version recorded in `agent-kit/catalogs/tooling/cli-tools.yaml` at AK1 | VERIFIED 2026-12-06 on the owner machine (`claude --version`, `claude doctor`; `ai/prep/evidence/prep-00/preflight.txt`, `ai/prep/evidence/prep-01/claude-doctor.txt`): 2.1.319 installed. PARTIALLY_VERIFIED: Skills, plugins (auto-load from `.claude/skills`), hooks, agent teams (experimental) |
| Codex CLI | Exact version recorded in `agent-kit/catalogs/tooling/cli-tools.yaml`; used only through the `tooling/agents/` adapters | VERIFIED 2026-12-06 on the owner machine (`codex --version` after `codex update`; `ai/prep/evidence/prep-01/codex-upgrade-0.174.0.txt`): 0.174.0 installed; `codex exec` flags per Part 23.3 VERIFIED 2026-12-06 against the official Codex docs and `codex exec --help` (`ai/prep/research/codex-docs-2026-12-06.md`) |
| Playwright MCP (`@playwright/mcp`) | Exact version in `.mcp.json`, rendered from `agent-kit/catalogs/tooling/mcp-servers.yaml` | VERIFIED 2026-12-06 (`claude mcp list` shows `npx -y @playwright/mcp@0.0.86` connected; `ai/prep/evidence/prep-01/claude-mcp-list.txt`): pinned 0.0.86 |
| Design tokens (DTCG) | Format 2025.10. The resolver field `version` is the string `"2025.10"`: the DTCG format version, not a date and not the design-system version; release builds never renumber it | PARTIALLY_VERIFIED: `$schema` `https://www.designtokens.org/schemas/2025.10/resolver.json` in `design/ak-default/exports/dtcg/ak-default.resolver.json`; confirm with a source link in `docs/COMPATIBILITY.md` at T1.3 (row content from CR-006) |

## 21. Risks and technical debt

| ID | Risk | Mitigation |
|---|---|---|
| TR-01 | Zod → OpenAPI converter gaps on Nest 12 | AK1 spike; fallback `nestjs-zod` or DTO classes generated from Zod |
| TR-02 | ESM edge cases with TypeORM/Nx/Jest-era libraries | AK1 spike; Vitest only; ADR-0004 allows CJS per library |
| TR-03 | Kernel scope (30 modules) vs 22–26 weeks | R1/R2 checkpoints; Monte Carlo from week 4; owner re-decision at R2 |
| TR-04 | Context tools change or break | TRIAL status, measurement, easy removal (registry) |
| TR-05 | Template drift in projects | `ak sync` with gates; changelog with migration notes |
| TR-06 | Host skill formats diverge | Host registry, generator renders host-specific subsets, sync check |
| TR-07 | Claude Design export path changes after 14 Dec 2026 | Local archival with manifest/checksums; ingest adapts; AS-06 |
| TR-08 | Node 26 stream/legacy-module changes break dependencies | Node 24 baseline; 26 matrix job non-blocking until review |

## 22. Traceability and approval

FR/NFR → modules/tooling → tests mapped in `docs/TRACEABILITY.md` (generated). ADR-0001…0021 are created in AK2.

| Role | Name | Decision | Date |
|---|---|---|---|
| Owner | Eng. Abdullah Khaled | Pending | — |
