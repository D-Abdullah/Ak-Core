# Part 1 — Vision and Non-Negotiable Principles

## 1.1 What AK-Core is

AK-Core is a **governed engineering and creative operating system** that turns an approved client idea into a launched, verified product. It has three layers:

| Layer | What it contains | Where it lives |
|---|---|---|
| **Method** | Lifecycle, gates, document standards, prompts, review rules | This file + `governance/`, `agent-kit/prompts/` (3.1) |
| **Platform Kernel** | Reusable backend, frontend and infrastructure modules every project starts with (auth, roles, settings, flags, notifications, payments, CMS, AI gateway…) | `libs/kernel/`, `libs/contracts/` (3.1) → copied/generated into each project as Nx libraries |
| **AI Control Plane** | Claude Code configuration, skills, subagents, hooks, MCP servers, adapters for Codex and Grok Build | `.claude/`, `agent-kit/skills/`, `agent-kit/catalogs/`, `tooling/agents/`, `.mcp.json` (3.1) |

AK-Core is **not** a giant boilerplate. It starts every project with a complete, tested kernel and switches capabilities on or off by configuration, so nothing unused ships and nothing needed is rebuilt.

### 1.1.1 Identity: hybrid (owner decision D2)

AK-Core is a **hybrid**: its governance, lifecycle, document standards, security policy, agent controls and gates are stack-neutral; its engineering kernel ships **one fully supported Golden Path**. Other stacks are reachable only through explicit, versioned adapters — AK-Core never claims equal support for every framework.

| Layer | Stack-neutral? | Golden Path (supported in 1.0) | Alternative adapters |
|---|---|---|---|
| Method, documents, gates, governance, AI control plane | Yes | — | — |
| Backend | Contract-neutral rules (Part 11–13) | NestJS 12 + TypeORM 1.x + PostgreSQL 18 + Valkey/BullMQ | `PLANNED` by ADR only (e.g., FastAPI, Go) — skills in domain S |
| Web/Admin | Rules neutral (Part 16) | Angular 22 + Angular CDK + `@angular/aria` | React/Next.js, Vue/Nuxt — `PLANNED` adapters, not in 1.0 |
| Mobile | Rules neutral | Expo SDK 58 / React Native 0.88 | — |
| Desktop | Rules neutral | Electron pack (Part 10) — `PLANNED`: packs are not pre-built in 1.0 (3.1); supported once built in a project and harvested | — |
| Workspace | — | Nx 23.2+ + pnpm | — |
| Delivery | Rules neutral | VPS + Docker Compose + Cloudflare + GitHub Actions; Caddy default, Nginx/CloudPanel adapter | Kubernetes Platform pack |

Versions in this table are version lines, not pins; their verification status and sources are owned by `AK-CORE-TRD.md` §20, exact pins by `docs/COMPATIBILITY.md`.

An adapter becomes supported only when it has: a module-contract implementation, a sandbox app passing the same gates as the Golden Path, skills in `AK-CORE-CATALOG.md`, and an ADR.

## 1.2 The outcome AK-Core guarantees (when its gates pass)

- A backend whose data model is designed once, reviewed, frozen and evolved only through safe migrations.
- A documented, tested API (OpenAPI + Swagger UI + Postman collection) before any production UI is built.
- A distinctive design system and every page designed in Claude Design, organized by platform (`Web`, `APP`, `Admin`).
- A frontend that matches the approved designs, wired to the real API, verified end to end.
- A staging release that passed every gate, then a production release approved by the owner.
- A project that any qualified engineer or agent can resume from its files alone.

## 1.3 Non-negotiable principles

| ID | Principle | Enforcement |
|---|---|---|
| P1 | **Backend and data first.** No production UI code before the data model is frozen and the API contract passes its gate. Design work runs in parallel once the data model is frozen (owner decision D8). | State machine refuses `FRONTEND_PLAN` (and every later frontend state) until the main track is at `BACKEND_REVIEWED` (owner-approved `BACKEND_VERIFIED`) and the design track is at `DESIGN_APPROVED`; design track may start at `DATA_FROZEN` |
| P2 | **Contracts are the source of truth.** Migrations, OpenAPI, PAGE-CATALOG and the module registry drive code, not the other way round. | CI drift checks |
| P3 | **Evidence over claims.** Nothing is "done" without a stored, repeatable proof. | `ai/evidence/` records + Stop hook |
| P4 | **Writer ≠ reviewer.** Every significant change is reviewed by a different agent (or human) than the one that wrote it. | Review gate requires a reviewer identity different from the author |
| P5 | **Security and privacy by default.** Deny by default, least privilege, no secrets in code, PII minimized. | Hooks + CI scanners + threat model gate |
| P6 | **Everything is a module and everything is switchable.** Kernel modules and capability packs are enabled by registry; features by flags. | `ak.modules.yaml` + flag service |
| P7 | **Luxury is mandatory.** No generic template look. Every project has art direction, a real design system and complete states. | Design scorecard ≥ 85 per page, project average ≥ 88, zero blockers |
| P8 | **Human approval at the decisive moments.** End of every phase, design approval, production release, money movement, data deletion. | Approval gates in the state machine |
| P9 | **Smallest sufficient architecture.** Modular monolith first; split only with measured need and an ADR. | ADR required for new services |
| P10 | **No silent assumptions.** Unknowns become questions or recorded assumptions with an owner and a deadline. | `ai/ASSUMPTIONS.md`, `ai/OPEN-QUESTIONS.md` |
| P11 | **Reversible by design.** Every deploy can roll back; every migration has an expand/contract plan; every feature has a kill switch. | Release gate |
| P12 | **Context is a budget.** Agents load the minimum, isolate heavy work in subagents, and write state to files instead of relying on memory. | Parts 24–25 |

---
