# AK-Core

**AK-Core** is the governed foundation that every future product by Eng. Abdullah Khaled starts from: a hybrid of a template repository, an enforced engineering workflow, a reusable backend/frontend/mobile kernel, and an AI agent and tool ecosystem. It runs on Claude Code (orchestrator) and Codex (independent reviewer).

| Field | Value |
|---|---|
| Specification version | `2.0.0` (3 December 2026) |
| Implementation status | **`PLANNED`** for the product: no kernel code exists. What exists today: the nine documents, the agent setup, development tools and the AK Default design system 1.0.0. Current state: `STATUS.md` |
| Target | AK-Core `1.0.0` in about 24 weeks (range 22–26); R1 at week 9, R2 at week 14 |
| Language | English (all documents, code, prompts) |
| Owner | Eng. Abdullah Khaled |

> Documentation being complete does not mean implementation is complete. Each capability stays `PLANNED` until stored evidence shows it is `IMPLEMENTED` or `VERIFIED` (`AK-CORE.md` Part 0).

---

## 1. Document map (the nine canonical documents)

| # | File | Read it when you need… | Owns |
|---|---|---|---|
| 1 | `README.md` | Orientation (this file) | Entry point, map, getting started |
| 2 | [`docs/spec/AK-CORE.md`](docs/spec/AK-CORE.md): index; one file per Part in `docs/spec/core/` | The rules | Lifecycle, workflow states, gates, approval matrix, kernel modules, architecture rules, design pipeline, security, testing, agent and tool governance, schemas |
| 3 | [`docs/spec/AK-CORE-BRS.md`](docs/spec/AK-CORE-BRS.md) | Why AK-Core exists | Business goals BG, business rules BR, constraints, assumptions, risks |
| 4 | [`docs/spec/AK-CORE-PRD.md`](docs/spec/AK-CORE-PRD.md) | What AK-Core offers | Capabilities CAP, features FEAT, personas, journeys, acceptance |
| 5 | [`docs/spec/AK-CORE-SRS.md`](docs/spec/AK-CORE-SRS.md) | What exactly must work | FR, NFR, DR, IR, SEC, AIS, ACC with priorities and verification |
| 6 | [`docs/spec/AK-CORE-TRD.md`](docs/spec/AK-CORE-TRD.md) | How it is built | ADR-0001…0021, runtime views, compatibility matrix, technical risks |
| 7 | [`docs/spec/AK-CORE-CATALOG.md`](docs/spec/AK-CORE-CATALOG.md) | Which skills, tools and agents exist | 36 workflow skills, 266 specialist skills (domains A–T), plugins, MCP servers, CLIs, design tools, agents, hosts, evaluation policy |
| 8 | [`docs/spec/AK-Core-Master-Implementation-Plan.md`](docs/spec/AK-Core-Master-Implementation-Plan.md) | What to do, week by week | Stages AK0–AK9, tasks `T<week>.<n>`, gates, milestones, risks |
| 9 | [`docs/spec/AK-Core-Master-Prompt.md`](docs/spec/AK-Core-Master-Prompt.md) | What to paste into Claude Code | `MP-ORCH` (build AK-Core) and project prompts P00–P44 |

Precedence when documents disagree: `AK-CORE.md` Part 0.2. Conflicts are recorded, never resolved silently.

## 2. Getting started (Day 0)

1. Do the owner prerequisites in the plan, section 5: Claude and Codex signed in, the GitHub repository (public by the owner's decision) and sandbox accounts. The archive of Claude Design exports was due before 14 December 2026; plan task A2.6 confirms it.
2. Clone the repository.
3. Open the folder in VS Code and start Claude Code.
4. The pre-stage **AK-PREP** is running. Read `STATUS.md`, then the block "Current state" at the top of `ai/prep/HANDOFF.md`, and continue there. The order of the remaining work is in the plan, sections 0 and 12 to 14. AK-PREP ends by writing `ai/PROGRESS.json` and `ai/HANDOFF.md`.
5. After AK-PREP, paste the **MP-ORCH** prompt from `AK-Core-Master-Prompt.md`, Part B. Claude Code validates the package, has Codex review it, and asks for your `AK-SPEC` approval. It then builds AK-Core stage by stage and stops at every gate for your decision.
6. To resume in a later session, type `/ak` or paste MP-ORCH again. Work continues from `ai/PROGRESS.json` and `ai/HANDOFF.md`; while AK-PREP runs, from `ai/prep/HANDOFF.md`.

## 3. Baseline decisions (approved 2026-12-03)

| Area | Decision |
|---|---|
| Order | AK-Core is built first and completely, as a standalone product |
| Identity | Hybrid: template + workflow + kernel + agent ecosystem |
| Modules | 30 kernel modules in 1.0; 13 core modules are always on (K01–K07, K13, K14, K18, K19, K20, K25); the other 17 are enabled only when a requirement justifies them |
| Hosts | Claude Code + Codex; Grok Build (formerly Cursor), OpenCode and Kilo adapters stay disabled until verified by ADR |
| Stack | Node 24 LTS (Node 26 in the CI matrix), TypeScript 6.0, Nx ≥ 23.2, pnpm, NestJS 12 (ESM), Angular 22, Expo SDK 58, TypeORM 1.x, PostgreSQL 18, Valkey + BullMQ, Zod as the contract source |
| Edge | Caddy by default, with an Nginx adapter |
| Design | Two tracks: the design track starts after `DATA_FROZEN`; frontend work starts after `BACKEND_REVIEWED` and `DESIGN_APPROVED`. Claude Design outputs come in as exported ZIPs plus a manifest |
| Context tools | Staged and measured: LSP, Context7 and Serena first; RTK and Graphify after measurement |
| Markets | Profiles for eg, sa, ae, eu, uk (reference information, not legal advice) |
| Supply chain | Everything pinned; no `@latest`; secrets never in `.mcp.json`, documents, prompts or logs |

## 4. The `ak` CLI (all `PLANNED`)

Run as `pnpm ak <command>` once the CLI exists (stage AK3, weeks 3–4, and stage AK4).

| Command | Purpose | Planned in |
|---|---|---|
| `ak doctor [--write-mcp]` | Check the toolchain and pinned versions; render `.mcp.json` from the registry without secrets | T4.1 |
| `ak state [--recover] [--modules]` | Show workflow state; run recovery inspection; list modules | T4.1 |
| `ak gate <GATE-ID>` | Run a gate's checks and write evidence | T4.2 |
| `ak approve <GATE-ID>` | Record an owner approval (owner-only: terminal + dedicated approval key; agents cannot run it) | T4.7 |
| `ak evidence add` | The only way to record evidence: runs or attaches, captures metadata, checksums | T4.2 |
| `ak skills:sync [--check]` | Project `agent-kit/skills/` into Claude and Codex locations; detect drift | T4.5 |
| `ak catalog:validate / :report / :render` | Validate registries (266 baseline skill IDs, pins, references) and render reports | T4.4 |
| `ak init` | Create a new project from AK-Core | T9.3 |
| `ak enable <id>` / `ak disable <id>` | Enable or disable gated modules and packs (core modules need an ADR) | T9.3 |
| `ak g module / entity / page / skill / adr / rfc` | Generators | T9.2 |
| `ak design:ingest` / `ak design:qa` | Ingest Claude Design exports into a sandbox; run design QA | T16.3 |
| `ak compliance` | Market profile checklists | T20.3 |
| `ak sync --to <version>` | Upgrade a project to a newer AK-Core | T22.5 |

## 5. Repository layout (target)

The target layout is defined in `AK-CORE.md` Part 3.1:

- `apps/`: sandbox API, worker, web, admin and mobile apps
- `libs/`: kernel, contracts, shared
- `tooling/`: ak-cli, nx-ak, validators, agents, claude, codex, `install-agent-setup.sh`, doc-builder, design-qa, page-map-builder, metrics, context
- `design/`: `ak-default/` (AK Default design system, the single source of truth; its Claude artifact is a copy synced from the signed release tag), `claude-design/` (exports), `approved/` (approved snapshots)
- `agent-kit/`: skills, prompts, catalogs, schemas, templates, markets, evals
- `docs/`: `spec/` (the specification), `change-requests/`, `research/`, `handoffs/` (history)
- `governance/`, `infra/`, `ai/`
- `AGENTS.md` and `CLAUDE.md` (imports `@AGENTS.md`)

## 6. Implementation truth (20 December 2026)

| Area | Status |
|---|---|
| Nine specification documents | IMPLEMENTED as documents; `APPROVED` only at `AK-SPEC` |
| Repository, hooks, MCP configuration, first validators, agent setup | IMPLEMENTED |
| AK Default design system | IMPLEMENTED: 1.0.0 released on 14 December 2026 |
| CLI, kernel modules, skill catalog, plugins, generators, CI/CD, evals, sandbox apps, production readiness | PLANNED |

The detailed table is in the plan, section 11.

## 7. Versioning and change control

AK-Core follows SemVer. These four documents are `v2.0.0 PROPOSED` until the owner signs them off at `AK-SPEC`:

- `AK-CORE-BRS.md`
- `AK-CORE-PRD.md`
- `AK-CORE-SRS.md`
- `AK-CORE-TRD.md`

After sign-off, a change to any of them follows the change-impact matrix in `AK-CORE.md` Appendix G. Every decision is recorded as an ADR.
