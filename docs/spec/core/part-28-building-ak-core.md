# Part 28 — Building AK-Core Itself: Stages AK0–AK9

AK-Core is built first as a standalone product (owner decision D1), with all 30 kernel modules in 1.0 (D4), verified in sandbox apps, then validated by the first new client project after 1.0. Canonical stage identifiers (AK-PREP is a pre-stage before AK0 with task IDs `PREP-nn`; it takes no plan week, owner decision D-01):

| Stage | Name | Exit gate | Output |
|---|---|---|---|
| AK-PREP | Repository Preparation (pre-stage) | — (owner checkpoints CP-1…CP-4) | Agent setup audited; repository restructured per 3.1; approved CRs applied; Codex adapters; `ai/PROGRESS.json` with `akBuild.stage = "AK0"` |
| AK0 | Governance and Source Audit | `AK-SPEC` | Nine canonical documents approved; preservation matrix; decision baseline |
| AK1 | Product and Requirements Baseline | `AK-BASELINE` | Traceable BRS/PRD/SRS baseline; compatibility POC (Node 24, NestJS 12, Angular 22, Expo 58, TypeORM 1.x, PostgreSQL 18, Valkey) |
| AK2 | Architecture and Technical Decisions | `AK-ARCH` | ADRs, C4, threat model, schemas |
| AK3 | Repository, Tooling, AI and CI Bootstrap | `AK-BOOTSTRAP` | Workspace, CLI core, validators, catalogs, skills sync, hooks, CI, supply chain |
| AK4 | Kernel Foundations | `AK-KERNEL-CORE` | Platform base + 13 core modules + `ak init/enable/disable` + generators |
| AK5 | Backend, Data and API Verification | `AK-KERNEL-FULL` | 17 gated modules; sandbox `BACKEND-VERIFIED` |
| AK6 | Design System and Page Production | `AK-DESIGN` | Tokens, PAGE-CATALOG/PAGE-MAP, design QA, sandbox guides |
| AK7 | Frontend and Capability Integration | `AK-FRONTEND` | UI library, shells, motion, admin pages, mobile kit, wiring; context tools measured |
| AK8 | Security, Quality and Production Readiness | `AK-READY` | Full verification + staging + restore drill + security review |
| AK9 | Release, Golden Reference Validation and Evolution | `AK-1.0` | `v1.0.0`, adoption guide, first-project feedback loop |

Duration estimate: 22–26 weeks for one full-time owner with AI agents (range, not a promise); R1 at end of AK4, R2 at end of AK5, 1.0 at end of AK9. The executable plan with tasks is `AK-Core-Master-Implementation-Plan.md`.

Harvesting rule after 1.0: a project that needs a pack builds it inside the project following Part 10.1, then it is generalized, tested and released in AK-Core. Client deadlines are never blocked on AK-Core changes.

AK-Core versioning: semantic versioning; every project pins its AK-Core version in `docs/00-ak-core/VERSION`; upgrades through `ak sync` (upstream merge on a branch + gates) with migration notes; breaking kernel changes ship with codemods or migration guides.

---
