# Appendix F — Source Preservation and Reconciliation Matrix

Source: `AK-CORE-MASTER-BLUEPRINT-AR-FINAL-DEFINITIVE.md` (8,249 lines, 30 Nov 2026, inspected in full by section on 3 Dec 2026) and `AK-CORE.md` 1.0.0. Dispositions: `RETAINED | MERGED | RELOCATED | REFINED | REPLACED | DEFERRED | REMOVED_WITH_APPROVAL`. No item is `REMOVED_WITH_APPROVAL` in this edition.

## F.1 Blueprint parts

| Blueprint part | Disposition | Destination |
|---|---|---|
| 0 Document use, epistemic honesty, canonical context files | MERGED | Part 0, Part 25 |
| 1 Vision and outcome; "luxury is mandatory" | RETAINED | Part 1 |
| 2 Non-negotiable principles | MERGED | Part 1.3 |
| 3 Repository structure (AK-Core and projects) | REFINED | Part 3 (adds `agent-kit/skills/`, `agent-kit/catalogs/`, `.agents/`) |
| 4 Tiers, graduation triggers, archetype matrix, profiles A–E, capability packs, kernel vs optional, Universal Admin & Employee system | MERGED | Part 4.1–4.5, Part 8, Part 10 (lineage 10.2) |
| 5 PRD standard and deep content requirements, requirement IDs and traceability | MERGED | Part 5.5, Part 5.1 |
| 6 TRD standard, recommended technical decisions | MERGED | Part 5.7, Part 11, `AK-CORE-TRD.md` |
| 7 Architecture & backend contracts (modular monolith, DDD/hexagonal, boundaries, monorepo, data isolation, flags vs tenant config, version policy, TypeORM/PostgreSQL/MongoDB, REST/GraphQL/Socket.IO/WebRTC, queues, integrations, files/search/export) | MERGED | Parts 9, 11, 12, 13 |
| 8 Claude Design without Figma; continuity after 14 Dec 2026; design source pack; export rules; design tool stack and comparison; 21st.dev; Angular-native design stack; manifest; HTML review gate | REFINED | Part 14 (14.1 updated), Catalog Part 10, Part 16.5 |
| 9 Page inventory, PAGE-CATALOG schema, PAGE-MAP, page families, state matrix, prompt file contract, naming | MERGED | Part 15 (15.2 canonical fields, 15.8 families, 15.9 states) |
| 10 AI control plane, agent architecture, handoff contract, parallel work safety, trust hierarchy, permission profiles, MCP admission, supply-chain policy, roles | RELOCATED | Parts 23–24, Catalog Part 11 |
| 11 Skill engineering standard; 266 skill IDs A–T; external sources; Graphify/RTK/Caveman/AutoJev; tool categories; MCP by trust; tool registry schema; permissions matrix; plugins | RELOCATED | Catalog Parts 1–9 (all 266 IDs preserved), Part 24 rules |
| 12 Design system & signature visual craft; DTCG; art direction; visual quality gate; motion & immersive policy; performance budget; scorecard; anti-generic policy; review process | MERGED | Parts 14, 16 |
| 13 Context, memory & documentation; compaction; source-of-truth hierarchy; control files; PROGRESS schema; TODO rules; memory strategy; stop-the-line; docs structure; drift gate; resume protocol | MERGED | Parts 0.2, 24.12, 25, Appendix A |
| 14 Security, privacy, AI/MCP threat model; multi-tenant rules; high-impact action matrix | MERGED | Part 19 (19.8, 19.9) |
| 15 Edge cases and failure modes; spec-vs-reality; scope creep; offline/resource-constrained | REFINED | Part 25.5–25.8 |
| 16 Quality engineering, test portfolio, risk-based testing, journeys, severity, SLOs, release readiness | MERGED | Part 18, Part 22 |
| 17 Debugging, observability, production operations, backup/DR, FinOps, compliance readiness | MERGED | Part 22, Part 18 |
| 18 Frontend: Angular architecture, rendering per route, SEO/AEO/GEO, RTL, budgets, accessibility, UX DoD | MERGED | Part 16 |
| 19 Docker, environments, CI/CD, release, IaC | MERGED | Part 21 |
| 20 Page prompt engineering and master prompts (30 prompts) | RELOCATED | `AK-Core-Master-Prompt.md` (P00–P44 cover every blueprint prompt; mapping table there) |
| 21 Build roadmap AK0–AK9 and stable-release definition | REPLACED | Part 28 + `AK-Core-Master-Implementation-Plan.md` (canonical stage names per decision T9) |
| 22 Tooling and official reference library; adoption scorecard; "future-ready" note | RELOCATED | Catalog Parts 6–10, Part 29.2 |
| 23 Starter kit and canonical templates (PRD/TRD starter templates) | RELOCATED | `agent-kit/templates/` (AK2 tasks), Part 5 standards |
| 24 Governance, hard enforcement, versioning, dependency governance, ADR lifecycle, debt, drift audit, completion report, enforcement layers, design scorecard, state machine, gate behavior, skill evals | MERGED | Parts 7, 24, 26, Catalog Part 13 |
| 25 Final audit and evidence ledger | MERGED | Part 26, plan AK9 |

## F.2 Mandatory preservation checklist (rebuild prompt §6)

| # | Item | Disposition | Where |
|---|---|---|---|
| 1 | Historical skill IDs and domains | RETAINED (266/266) | Catalog Part 4 |
| 2 | Workflow skills | RETAINED (32) + 4 PROPOSED | Catalog Part 3 |
| 3 | External skills / design intelligence | REFINED (individual records) | Catalog Part 6 |
| 4 | Tool, MCP, plugin, CLI registries | REFINED | Catalog Parts 7–9 |
| 5 | Agent architecture and handoff contracts | RETAINED | Catalog Part 11 |
| 6 | Parallel work safety | MERGED | Catalog 11.4, Part 6.6 |
| 7 | Project archetype matrix | RETAINED | Part 4.4 |
| 8 | Capability catalog | MERGED | PRD CAP-*, Part 8, Part 10 |
| 9 | Kernel modules and packs | REFINED (activation classes) | Parts 8, 10 |
| 10 | Page family catalog | RETAINED | Part 15.8 |
| 11 | Page state matrix | RETAINED | Part 15.9 |
| 12 | PAGE-CATALOG fields and enums | REFINED (canonical refs) | Part 15.2 |
| 13 | PAGE-MAP and HTML deliverable standards | RETAINED | Parts 14.6–14.7, 15.3–15.7 |
| 14 | Master prompt library | RELOCATED + extended | `AK-Core-Master-Prompt.md` |
| 15 | PRD and TRD authoring standards | RETAINED | Part 5 |
| 16 | Security and AI/MCP threat model | REFINED | Part 19.9 |
| 17 | Context, memory, TODO, resume | RETAINED | Parts 24.12, 25 |
| 18 | Failure modes and safe recovery | REFINED (25 scenarios) | Part 25.6 |
| 19 | Performance, accessibility, design quality | RETAINED | Parts 14.9, 16.3 |
| 20 | Claude Design continuity | REFINED | Part 14.1 |
| 21 | Angular design-to-code | REFINED | Part 16.5 |
| 22 | Backend, database, API, integration detail | RETAINED | Parts 11–13 |
| 23 | Testing, debugging, reliability | RETAINED | Parts 18, 22 |
| 24 | Docker, environments, CI/CD | RETAINED | Part 21 |
| 25 | Hard enforcement and evidence gates | RETAINED | Parts 24, 26 |
| 26 | Reference library | REFINED | Part 29.2, Catalog |
| 27 | Evaluation harness | RETAINED | Catalog 1.4, Part 24.5, K29 |
| 28 | Repository readiness | MERGED | Plan AK3 exit criteria |
| 29 | Build roadmap | REPLACED (canonical AK0–AK9) | Part 28, Plan |
| 30 | Versioning and governance | RETAINED | Parts 28, 29 |

Explicit exclusion preserved from the blueprint: Hostinger MCP and CloudPanel MCP are not part of AK-Core's tool registry (the Nginx/CloudPanel *proxy adapter* in Part 21.7 is a configuration adapter, not an MCP).

---
