# Appendix G — Cross-Reference and Change Impact Matrix

| Change to… | Documents to update | Components affected | Tests | Gates to re-run | Approval | Evidence |
|---|---|---|---|---|---|---|
| BRS business rule (`BR-*`) | BRS → PRD → SRS (traced FR) → TRD if technical | Modules implementing traced FRs | Traced acceptance tests | DOCS-REVIEW (+ BACKEND-VERIFIED if behavior changes) | Owner | Updated traceability report |
| PRD feature (`FEAT-*`) | PRD, SRS, PAGE-CATALOG, backlog | Modules, pages | Journey E2E | DOCS-REVIEW, PAGE-MAP if UI | Owner (scope) | CR record |
| SRS requirement (`FR/NFR-*`) | SRS, TRACEABILITY, TRD if design changes | Code paths | Unit/integration/ACC | Gate owning the requirement | Owner if scope | Test evidence |
| ADR | ADR (new, superseding), TRD | Per ADR | Fitness functions | AK-ARCH / BOOTSTRAP | Owner for one-way doors | ADR review record |
| API contract | `openapi.yaml`, API-GUIDE, Postman, clients | API, web, mobile | Contract, Newman | API-CONTRACT, INTEGRATION | Owner if breaking | oasdiff report |
| Database schema (post-freeze) | SCR, ERD, dictionary | Entities, migrations, read models | Migration up/down/drift, integration | DATA-FREEZE delta review | Owner if data destroyed/rewritten | DATA-FREEZE record delta |
| Kernel module (enable/disable) | `ak.modules.yaml`, TRD module map | Routes, nav, permissions, jobs | Module E2E, authz matrix | BOOTSTRAP delta | Owner (gated modules need BR/FR) | Change record |
| Skill | `agent-kit/skills/`, catalog YAML | Host projections | Trigger/task evals | Catalog validate | Owner for P0 | Eval report |
| MCP / tool permission | Catalog registry, `.mcp.json`, settings | Agent environment | Tool smoke, permission tests | AK-BOOTSTRAP delta | Owner | Registry entry + measurement |
| Page design | PAGE-CATALOG, exports, approved snapshot | Frontend pages | Visual regression, axe | DESIGN-QA, DESIGN-APPROVED, FRONTEND-REVIEWED | Owner | Design QA report |
| Design token | `design/ak-default/` (resolver `exports/dtcg/ak-default.resolver.json` + sets), `libs/shared/design-tokens/` (regenerated), generated guide files | All UI | Contrast checks, visual regression | DESIGN-QA, FRONTEND-REVIEWED | Owner | Token diff |
| Security policy | Part 19, threat model, hooks | Guards, CI scanners | Security tests, hook tests | Security review, FULL-VERIFICATION | Owner | Review findings |
| Market profile | `agent-kit/markets/<code>`, COMPLIANCE-<code> | K17, K27, K11, legal pages | Compliance checklist | MARKET-COMPLIANCE | Owner + client counsel | Dated sources |
| Infrastructure configuration | infra/, TRD ops sections, runbooks | Deploy pipeline | Smoke, restore drill | STAGING-VERIFIED | Owner | Pipeline run |

End of AK-CORE.md
