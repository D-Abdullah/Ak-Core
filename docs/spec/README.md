# `docs/spec/` — the specification

| | |
|---|---|
| Purpose | The canonical documents of AK-Core, and the map that says when to read each |
| Owner | The owner approves every change; it arrives through a change request (`docs/change-requests/`) |

## The nine documents

| # | Document | Read it when you need | Owns |
|---|---|---|---|
| 1 | [`README.md`](../../README.md) of the repository | Orientation | Entry point and getting started |
| 2 | [`AK-CORE.md`](AK-CORE.md): header and contents; one file per Part in [core/](core/) | The rules | Lifecycle, workflow states, gates, approval matrix, kernel modules, architecture rules, design pipeline, security, testing, agent and tool governance, schemas |
| 3 | [`AK-CORE-BRS.md`](AK-CORE-BRS.md) | Why AK-Core exists | Business goals BG, business rules BR, constraints, assumptions, risks |
| 4 | [`AK-CORE-PRD.md`](AK-CORE-PRD.md) | What AK-Core offers | Capabilities CAP, features FEAT, personas, journeys, acceptance |
| 5 | [`AK-CORE-SRS.md`](AK-CORE-SRS.md) | What exactly must work | FR, NFR, DR, IR, SEC, AIS, ACC with priorities and verification |
| 6 | [`AK-CORE-TRD.md`](AK-CORE-TRD.md) | How it is built | Architecture decisions (ADR), runtime views, compatibility matrix, technical risks |
| 7 | [`AK-CORE-CATALOG.md`](AK-CORE-CATALOG.md) | Which skills, tools and agents exist | 36 workflow skills, 273 specialist skills (the 266 of the blueprint and 7 additions), which skills are written, plugins, MCP servers, CLIs, design tools, agents, hosts, evaluation policy |
| 8 | [`AK-Core-Master-Implementation-Plan.md`](AK-Core-Master-Implementation-Plan.md) | The order of work | Stages AK0 to AK9, tasks `T<week>.<n>`, gates, milestones, risks |
| 9 | [`AK-Core-Master-Prompt.md`](AK-Core-Master-Prompt.md) | What to paste into Claude Code | `MP-ORCH` (build AK-Core) and the project prompts P00 to P44 |

Precedence when documents disagree: `AK-CORE.md` Part 0.2. Conflicts are recorded, never resolved silently.

## State of the specification

| Field | Value |
|---|---|
| Specification version | `2.0.0` (3 December 2026) |
| Implementation | `PLANNED`: no kernel code exists. Current state: [STATUS.md](../../STATUS.md) |
| Target | The specification names AK-Core `1.0.0`; R1 at week 9, R2 at week 14. The repository releases that come before the kernel have numbers of their own (the file `VERSION`), and how the two relate is not decided |

Documentation being complete does not mean implementation is complete. Each capability stays `PLANNED` until stored evidence shows it is `IMPLEMENTED` or `VERIFIED` (`AK-CORE.md` Part 0).

AK-Core follows SemVer. `AK-CORE-BRS.md`, `-PRD.md`, `-SRS.md` and `-TRD.md` are `v2.0.0 PROPOSED` until the owner signs them off at `AK-SPEC`. After sign-off, a change to any of them follows the change-impact matrix in `AK-CORE.md` Appendix G. Every decision is recorded as an ADR.

When the owner starts the build, the prerequisites are in section 5 of the plan, and the **MP-ORCH** prompt in Part B of the Master Prompt is pasted into Claude Code. It validates the package, has Codex review it, asks for the `AK-SPEC` approval, then builds stage by stage and stops at every gate.

## Baseline decisions (approved 2026-12-03)

| Area | Decision |
|---|---|
| Order | AK-Core is built first and completely, as a standalone product |
| Identity | Hybrid: template + workflow + kernel + agent ecosystem |
| Modules | 30 kernel modules in 1.0; 13 core modules are always on (K01 to K07, K13, K14, K18, K19, K20, K25); the other 17 are enabled only when a requirement justifies them |
| Hosts | Claude Code and Codex; Grok Build (formerly Cursor), OpenCode and Kilo adapters stay disabled until verified by ADR |
| Stack | Node 24 LTS (Node 26 in the CI matrix), TypeScript 6.0, Nx 23.2 or later, pnpm, NestJS 12 (ESM), Angular 22, Expo SDK 58, TypeORM 1.x, PostgreSQL 18, Valkey and BullMQ, Zod as the contract source |
| Edge | Caddy by default, with an Nginx adapter |
| Design | Two tracks: the design track starts after `DATA_FROZEN`; frontend work starts after `BACKEND_REVIEWED` and `DESIGN_APPROVED`. Claude Design outputs come in as exported ZIPs plus a manifest |
| Context tools | Staged and measured: LSP, Context7 and Serena first; RTK and Graphify after measurement |
| Markets | Profiles for eg, sa, ae, eu, uk (reference information, not legal advice) |
| Supply chain | Everything pinned; no `@latest`; secrets never in `.mcp.json`, documents, prompts or logs |

A later decision of the owner may set a row aside for the work of today; [STATUS.md](../../STATUS.md) says what is in work.

## The `ak` CLI (all `PLANNED`)

Run as `pnpm ak <command>` once the CLI exists (stages AK3 and AK4).

| Command | Purpose | Planned in |
|---|---|---|
| `ak doctor [--write-mcp]` | Check the toolchain and pinned versions; render `.mcp.json` from the registry without secrets | T4.1 |
| `ak state [--recover] [--modules]` | Show workflow state; run recovery inspection; list modules | T4.1 |
| `ak gate <GATE-ID>` | Run a gate's checks and write evidence | T4.2 |
| `ak approve <GATE-ID>` | Record an owner approval (owner only: terminal and a dedicated approval key; agents cannot run it) | T4.7 |
| `ak evidence add` | The only way to record evidence: runs or attaches, captures metadata, checksums | T4.2 |
| `ak skills:sync [--check]` | Project `agent-kit/skills/` into Claude and Codex locations; detect drift | T4.5 |
| `ak catalog:validate / :report / :render` | Validate registries (266 baseline skill IDs, pins, references) and render reports | T4.4 |
| `ak init` | Create a new project from AK-Core | T9.3 |
| `ak enable <id>` / `ak disable <id>` | Enable or disable gated modules and packs (core modules need an ADR) | T9.3 |
| `ak g module / entity / page / skill / adr / rfc` | Generators | T9.2 |
| `ak design:ingest` / `ak design:qa` | Ingest Claude Design exports into a sandbox; run design QA | T16.3 |
| `ak compliance` | Market profile checklists | T20.3 |
| `ak sync --to <version>` | Upgrade a project to a newer AK-Core | T22.5 |

The target layout of the finished repository is in `AK-CORE.md` Part 3.1, the status of each part in section 11 of the plan.

A citation such as "`AK-CORE.md` 24.3" means section 24.3 in the file of Part 24. How to read an older citation with a line
number: `docs/change-requests/CR-029-repository-structure.md`, section 2.5.

**Does not belong here:** research, state, evidence, documents of a client project.
