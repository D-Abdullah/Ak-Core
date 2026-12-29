# AK-CORE-CATALOG — Skills, Tools, Plugins, MCP Servers, Agents and Host Adapters

| Field | Value |
|---|---|
| Document | `AK-CORE-CATALOG.md` — the ninth canonical file (owner decision D5, 3 December 2026) |
| Version | `2.0.0` |
| Date | 3 December 2026 |
| Owner | Eng. Abdullah Khaled |
| Status | `SPECIFICATION`. The Status column of each entry says what exists today (1.7); no entry is `APPROVED` by the owner as an entry. Skill and tool columns are written by `node tooling/skills/catalog.mjs` |
| Authority | Owns the **content** of every registry (skill IDs, tool entries, agent roles, host adapters). `AK-CORE.md` owns the **rules** that govern them (Part 24, Part 26). |
| Machine form | Seeded in AK3 into `agent-kit/catalogs/**/*.yaml` by `tooling/validators/catalog-import`; from then on the YAML is the editable source and this file is regenerated from it (`pnpm ak catalog:render`). Until AK3 passes, this file is authoritative. |
| Source preserved | `AK-CORE-MASTER-BLUEPRINT-AR-FINAL-DEFINITIVE.md` Part 11 (skill taxonomy A–T), Part 10 (agent roles, handoff), Part 11 tool registry, Part 8 design tools, Part 22 tooling library |
| Related | `AK-CORE.md`, `AK-CORE-BRS.md`, `AK-CORE-PRD.md`, `AK-CORE-SRS.md`, `AK-CORE-TRD.md`, `AK-Core-Master-Implementation-Plan.md`, `AK-Core-Master-Prompt.md`, `README.md` |

> **Truth rule.** A name in this catalog is not proof that a skill, tool or agent exists. Status changes only through the lifecycle in Part 1 with stored evidence. Facts about third-party tools were checked on 3 December 2026 against public sources; anything not confirmed is marked `UNVERIFIED` and must be re-checked at AK3 before adoption.

## Table of Contents

- [Part 1 — Catalog Governance](#part-1--catalog-governance)
- [Part 2 — Skill Count Reconciliation (265 vs 266)](#part-2--skill-count-reconciliation-265-vs-266)
- [Part 3 — Layer 1: Workflow Skills](#part-3--layer-1-workflow-skills)
- [Part 4 — Layer 2: Specialist Skill Taxonomy A–T](#part-4--layer-2-specialist-skill-taxonomy-at)
- [Part 5 — Workflow ↔ Specialist Skill Map](#part-5--workflow--specialist-skill-map)
- [Part 6 — External Skill Sources and Individual Skills](#part-6--external-skill-sources-and-individual-skills)
- [Part 7 — Plugin Registry](#part-7--plugin-registry)
- [Part 8 — MCP Server Registry](#part-8--mcp-server-registry)
- [Part 9 — CLI and Engineering Tool Registry](#part-9--cli-and-engineering-tool-registry)
- [Part 10 — Design and Creative Tool Registry](#part-10--design-and-creative-tool-registry)
- [Part 11 — Agent Role Catalog and Subagents](#part-11--agent-role-catalog-and-subagents)
- [Part 12 — Host Compatibility Registry](#part-12--host-compatibility-registry)
- [Part 13 — Machine-Readable Registry Layout and Validation](#part-13--machine-readable-registry-layout-and-validation)

---

# Part 1 — Catalog Governance

## 1.1 Entry kinds (never mix them)

| Kind | What it is | Grants permission by itself? | Registry |
|---|---|---|---|
| Workflow skill | AK-Core lifecycle skill (`ak-*`) that decides *what happens next, under which gate, producing which output* | No | `agent-kit/catalogs/skills/workflow-skills.yaml` |
| Specialist skill | Domain expertise (Angular, PostgreSQL, security…) loaded on demand | No (Claude Code `allowed-tools` frontmatter can pre-approve tools — forbidden in AK-Core skills unless the registry entry says so) | `agent-kit/catalogs/skills/specialist-skills.yaml` |
| External skill | A third-party `SKILL.md` evaluated for adoption | No | `agent-kit/catalogs/skills/external-skill-sources.yaml` |
| Plugin | A Claude Code distribution package that may bundle skills, agents, hooks, MCP servers, LSP servers, commands | Through its parts | `agent-kit/catalogs/tooling/plugins.yaml` |
| MCP server | A process/endpoint exposing tools/resources over Model Context Protocol | Only what its credentials allow | `agent-kit/catalogs/tooling/mcp-servers.yaml` |
| CLI / engineering tool | A program run from a shell | User/OS permissions | `agent-kit/catalogs/tooling/cli-tools.yaml` |
| Design tool | A design/creative product or library | n/a | `agent-kit/catalogs/tooling/design-tools.yaml` |
| Agent role | A responsibility in the operating model | No | `agent-kit/catalogs/agents/role-catalog.yaml` |
| Subagent | A concrete host definition (`.claude/agents/*.md`) implementing one or more roles | Its declared tools | `agent-kit/catalogs/agents/subagents.yaml` |
| Host adapter | How a canonical artifact is projected into one AI host | n/a | `agent-kit/catalogs/skills/host-compatibility.yaml` |

A product with several parts (Graphify, Caveman, AutoJev/Jev, 21st.dev) gets **one record per part** (CLI, skill, plugin, MCP), linked by `family`.

## 1.2 Status vocabularies

| Registry | Allowed values |
|---|---|
| Skills (lifecycle) | `PROPOSED → RESEARCHED → DRAFTED → EVALUATED → SECURITY_REVIEWED → APPROVED → RELEASED → MONITORED → UPDATED \| DEPRECATED` |
| Skills (implementation truth, AK-CORE Part 0) | `PLANNED \| IMPLEMENTED \| VERIFIED \| APPROVED \| BLOCKED \| DEPRECATED` |
| Tools, plugins, MCP, CLIs | `PROPOSED \| TRIAL \| APPROVED \| RESTRICTED \| REJECTED \| DEPRECATED` (+ `DEFERRED` = not evaluated in 1.0, kept for later) |
| External skill decisions | `ADOPT \| ADAPT \| REFERENCE_ONLY \| TRIAL \| RESTRICTED \| REJECT \| DEFER \| DEPRECATED` |
| Fact verification | `VERIFIED (date, source) \| PARTIALLY_VERIFIED \| UNVERIFIED \| CONTRADICTORY \| DEPRECATED \| UNAVAILABLE` |

Priority is **not** status: a P0 skill can be `PLANNED`; a P3 skill can be fully evaluated and still optional.

## 1.3 Priority and progressive disclosure

| Priority | Meaning | Loading |
|---|---|---|
| P0 — Core control plane | Workflow, context, governance, documentation, security, evidence | Always available (descriptions in context; bodies on trigger) |
| P1 — Preferred stack | Golden Path skills (TypeScript, Node, NestJS, Angular, PostgreSQL, Expo, Electron) | Conditional: enabled when the stack is in `ak.modules.yaml` |
| P2 — Capability | 3D, WebRTC, GraphQL, AI/RAG, payments, commerce… | On demand: enabled with the capability or pack |
| P3 — Experimental | Unproven technology | Isolated; never a production dependency without evaluation |

**Load limit (CR-046).** At most 12 skills are visible to a host at the same time. One task loads one to three of them. Every other skill is called by its name. The limit is about loading; it removes no entry from this catalog.

## 1.4 Canonical skill record (schema `agent-kit/schemas/skill-registry.schema.json`)

```yaml
skill:
  id: postgresql-schema-design        # stable; never renamed (aliases keep history)
  name: PostgreSQL Schema Design
  layer: specialist                   # workflow | specialist | external
  domain: H
  priority: P1
  lifecycle: PROPOSED
  status: PLANNED
  origin: { type: internal, source_document: legacy-blueprint, source_section: "11/H" }
  purpose: Relational modeling and constraints.
  triggers: { positive: [designing a relational schema], negative: [frontend component work] }
  inputs: [approved-domain-model, data-requirements]
  outputs: [schema-design, erd, decisions]
  dependsOn: []
  conflictsWith: []
  supersedes: []
  aliases: []
  compatibleHosts: [claude-code, codex]
  requiredTools: []
  permissionProfile: read-only        # read-only | docs-write | task-write | release
  risk: medium
  evaluations: { positive: [], negative: [], taskCases: [] }
  provenance: { source_url: null, upstream_version: null, license: MIT, last_verified_at: null }
  owner: ak-core
  lastReviewed: null
  evidenceRefs: []
```

Rules: `dependsOn` must form a DAG (CI rejects cycles); every `conflictsWith` pair is symmetric; renames keep the old ID in `aliases`; a skill becomes `APPROVED` only after positive/negative trigger evals, task cases, permission-boundary checks and a security review pass (Part 13).

## 1.5 Canonical source and host projection

```text
agent-kit/skills/                                   # canonical, host-independent (Agent Skills format)
├── workflow/<ak-*>/SKILL.md (+ references/ templates/ scripts/ evals/ CHANGELOG.md)
├── specialist/<A-…>/<skill-id>/SKILL.md
└── shared/{references,templates,scripts,evals}/
        │  pnpm ak skills:sync  (generator; checksum manifest agent-kit/skills/.sync-manifest.json)
        ├──► .claude/skills/<id>/        (Claude Code)
        └──► .agents/skills/<id>/        (Codex; Grok Build/OpenCode/Kilo when enabled)
```

Generated copies are never edited by hand (`guard-paths` blocks them); `ak skills:sync --check` fails CI on drift; `ak sync` never overwrites a locally modified generated skill — it reports a conflict.

## 1.6 External adoption checklist (all ten required before `TRIAL`)

1. Read the whole `SKILL.md` and every script/command it can run. 2. License, copyright, attribution. 3. Install scripts and post-install hooks. 4. Whether source code, files or secrets leave the machine. 5. Framework fit with the Golden Path. 6. Overlap with internal skills. 7. Positive/negative triggers. 8. Tests on a throwaway repository. 9. Version or commit SHA and review date recorded. 10. Removal path that leaves AK-Core working. Never run `curl | bash`, unpinned `npx`, or `@latest` from an unreviewed source.

## 1.7 Skills that exist

<!-- generated:skills -->
47 skills exist in `tooling/claude/project/skills/`: 44 `VERIFIED`, 3 `IMPLEMENTED`. Each is at version AK-Core 2.1.0, under the MIT licence (parts adapted from other work: `NOTICE.md`). `sync.mjs` copies them to `.claude/skills/` and `.agents/skills/`.

**What `VERIFIED` rests on:** the stored result of one routing run, `tooling/evals/routing/measured.json` (2026-12-29), and nothing else: for a skill marked so, Opus and Sonnet each opened it in at least one passed request that wanted it, and no request names a skill. The numbers and the misses stand in `tooling/evals/routing/README.md`. A skill that only the owner starts stays `IMPLEMENTED`. The script reads no review result, so the status says nothing about a review. **It is not** proof that each entry below the skill was tried in a real project, that the advice works there, that Codex opens it, or an approval of the owner. An entry has the status of the skill that holds it.

The column Opens is read from the files and settings of this repository; it is not what one session was seen to list.

| Skill | Status | Opens | Entries of Parts 3 and 4 |
|---|---|---|---|
| `ak` | VERIFIED | by its description | 6 |
| `ak-plan` | VERIFIED | by its description | 12 |
| `ak-run-waves` | VERIFIED | by its description | 1 |
| `ak-art-direction` | VERIFIED | by its description | 5 |
| `ak-slice` | VERIFIED | by its description | 3 |
| `ak-luxury-finish` | VERIFIED | by its description | 6 |
| `ak-copy-ar-en` | VERIFIED | by its description | 2 |
| `ak-debug` | VERIFIED | by its description | 5 |
| `ak-review` | VERIFIED | by its description | 5 |
| `ak-default-design-system` | VERIFIED | by its description | 8 |
| `ak-angular` | VERIFIED | by its description, and only after Claude has read a matching file (`paths`) | 14 |
| `ak-backend` | VERIFIED | by its description, and only after Claude has read a matching file (`paths`) | 11 |
| `ak-context` | VERIFIED | listed by its name only | 5 |
| `ak-agent-safety` | VERIFIED | listed by its name only | 7 |
| `ak-research` | VERIFIED | listed by its name only | 5 |
| `ak-product` | VERIFIED | listed by its name only | 11 |
| `ak-requirements` | VERIFIED | listed by its name only | 10 |
| `change-request` | VERIFIED | listed by its name only | 2 |
| `ak-release` | VERIFIED | listed by its name only | 6 |
| `ak-recovery` | VERIFIED | listed by its name only | 4 |
| `ak-architecture` | VERIFIED | listed by its name only | 15 |
| `ak-api` | VERIFIED | listed by its name only | 9 |
| `ak-page-map` | VERIFIED | listed by its name only | 3 |
| `ak-prototype` | VERIFIED | listed by its name only | 2 |
| `independent-ds-qa` | VERIFIED | listed by its name only | 2 |
| `ak-seo` | VERIFIED | listed by its name only | 5 |
| `ak-web-performance` | VERIFIED | listed by its name only | 3 |
| `ak-tests` | VERIFIED | listed by its name only | 10 |
| `ak-accessibility` | VERIFIED | listed by its name only | 1 |
| `ak-database` | VERIFIED | listed by its name only | 8 |
| `ak-apps` | VERIFIED | listed by its name only | 6 |
| `ak-security` | VERIFIED | listed by its name only | 10 |
| `ak-access-tenancy` | VERIFIED | listed by its name only | 3 |
| `ak-operations` | VERIFIED | listed by its name only | 6 |
| `ak-devops` | VERIFIED | listed by its name only | 8 |
| `ak-ai-engineering` | VERIFIED | listed by its name only | 3 |
| `ak-docs` | VERIFIED | listed by its name only | 9 |
| `ak-product-modules` | VERIFIED | listed by its name only | 8 |
| `evidence-capture` | VERIFIED | listed by its name only | 2 |
| `codex-review` | VERIFIED | listed by its name only | 0 |
| `codex-task` | VERIFIED | listed by its name only | 0 |
| `ak-default-documents` | VERIFIED | listed by its name only | 0 |
| `ak-scroll-world` | VERIFIED | listed by its name only | 1 |
| `ak-motion-3d` | VERIFIED | listed by its name only | 4 |
| `ak-release-staging` | IMPLEMENTED | only when the owner types it | 1 |
| `ak-release-production` | IMPLEMENTED | only when the owner types it | 1 |
| `ak-sync` | IMPLEMENTED | only when the owner types it | 1 |
<!-- /generated:skills -->

---

# Part 2 — Skill Count Reconciliation (265 vs 266)

Deterministic extraction (script over the blueprint's Part 11 tables, 3 December 2026):

| Measure | Result |
|---|---|
| Domains | 20 (A–T) |
| Skill rows in canonical taxonomy tables | 266 |
| Unique skill IDs | 266 |
| Duplicate IDs | 0 |
| IDs appearing under more than one domain | 0 |
| IDs referenced in the blueprint outside the tables but missing from them | 0 |
| Priority split | P0 75 · P1 126 · P2 58 · P3 7 |
| Workflow skills (`ak-*`) in the blueprint tables | 0 (the `ak-*` workflow layer was introduced later by `AK-CORE.md` 1.0.0) |

**Resolution:** the blueprint's prose claim of "265 Skill IDs" is a counting error in the source; the tables contain **266 unique IDs**, and the blueprint itself noted the discrepancy. All 266 are preserved unchanged below. No ID was renamed, merged or removed. New IDs proposed by this edition are marked `PROPOSED` and are not counted in the 266.

Since AK-Core 2.1 the seven accepted additions (P0 and P1) stand in their groups of Part 4; the two P2 proposals do not.

<!-- generated:counts -->
The catalog holds **273** specialist entries: P0 76, P1 132, P2 and P3 65 (P2 58, P3 7). They are the 266 of the blueprint and 7 accepted additions. By what exists: 213 stand in a written skill, 60 are `PLANNED`, 0 point at a file that is missing.
<!-- /generated:counts -->

| Domain | Name | Count |
|---|---|---|

| A | Orchestration, Context & Workflow Control | 16 |
| B | Product Management & Discovery | 20 |
| C | Project, Delivery & Product Operations | 11 |
| D | Software Architecture & Engineering Design | 17 |
| E | Creative Direction, UX, UI & Motion | 27 |
| F | Angular Web Engineering | 18 |
| G | TypeScript, Node.js & NestJS Backend | 13 |
| H | Databases, Data & Search | 13 |
| I | API, Realtime & Communications | 9 |
| J | Mobile & Desktop | 8 |
| K | Security, Privacy & Governance | 14 |
| L | QA, Testing & Verification | 14 |
| M | Debugging, Reliability & SRE | 11 |
| N | DevOps, Cloud & Platform Engineering | 10 |
| O | SEO, Discoverability & Content Systems | 9 |
| P | AI Engineering, RAG & Evaluation | 11 |
| Q | Documentation, Knowledge & Governance | 10 |
| R | Product Domain Capability Engineering | 20 |
| S | Stack-Neutral & Alternative Stack Engineering | 11 |
| T | Platform Operations, Growth, Cost & DesignOps | 11 |
| **Total** | | **273** |

---

# Part 3 — Layer 1: Workflow Skills

Workflow skills run the lifecycle (`AK-CORE.md` Part 2). They load specialist skills on demand and never replace them. The 32 retained skills come from `AK-CORE.md` 1.0.0 Part 24.5; 4 were added by this edition. Since AK-Core 2.1 one written skill holds several of these rows: the column Place names it (1.7).

Invocation rule: side-effect skills (deploy, release, sync) carry `disable-model-invocation: true` and run only when the owner types them. No agent starts them, the Orchestrator included, and a yes of the owner in the chat does not change that. An agent never merges, tags, releases or publishes, also not after asking.

| # | Skill | State / stage | Invocation | Prompt(s) | Gate | Outputs | Primary specialist skills | Subagents | Status | Place |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `ak` | any (entry) | owner / model | MP-ORCH, P19 | — | state resume, next task, phase summary | ak-core-orchestrator, ak-core-context-bootstrap, ak-core-workflow-guard | — | VERIFIED | `ak/SKILL.md` |
| 2 | `ak-intake` | INTAKE | model | P00 | — | ai/INTAKE.md, project brief, tier | requirements-elicitation, product-discovery, stakeholder-mapping | — | VERIFIED | `ak-product/SKILL.md` |
| 3 | `ak-client-proposal` | DOCS_DRAFTING | model | P01 | — | docs/01-client content model, PDF + DOCX | product-positioning, microcopy-and-ux-writing, cloud-finops-cost-governance | doc-keeper | VERIFIED | `ak-product/SKILL.md` |
| 4 | `ak-docs-brs` | DOCS_DRAFTING | model | P02 | — | docs/02-business/BRS.md | business-rules-modeling, stakeholder-mapping, compliance-mapping-evidence | doc-keeper | VERIFIED | `ak-requirements/SKILL.md` |
| 5 | `ak-docs-prd` | DOCS_DRAFTING | model | P03 | — | docs/03-product/PRD.md | prd-authoring, jobs-to-be-done, user-story-mapping, acceptance-criteria | doc-keeper | VERIFIED | `ak-requirements/SKILL.md` |
| 6 | `ak-docs-srs` | DOCS_DRAFTING | model | P04 | — | docs/04-requirements/SRS.md, TRACEABILITY.md | requirements-elicitation, acceptance-criteria, owasp-asvs-verification | doc-keeper | VERIFIED | `ak-requirements/SKILL.md` |
| 7 | `ak-docs-trd` | DOCS_DRAFTING | model | P05 | — | docs/05-technical/TRD.md, ADR drafts, ak.modules.yaml draft | trd-authoring, architecture-options-analysis, c4-architecture-modeling | architect | VERIFIED | `ak-architecture/SKILL.md` |
| 8 | `ak-docs-redteam` | DOCS_REVIEW | model | P06 | DOCS-REVIEW | ai/reviews/DOCS-REVIEW-<date>.md | change-control, ak-core-research-guard | doc-reviewer + Codex | VERIFIED | `ak-review/SKILL.md` |
| 9 | `ak-bootstrap` | BOOTSTRAP | model | P07, P28 | BOOTSTRAP | workspace, CI, docs, ADRs, AI setup | monorepo-architecture, developer-experience-golden-paths, ci-cd-pipeline-engineering | architect | VERIFIED | `ak-devops/SKILL.md` |
| 10 | `ak-data-model` | DATA_MODELING | model | P08, P29 | DATA-FREEZE | ERD, dictionary, access patterns, migrations, DATA-FREEZE.md | postgresql-schema-design, typeorm-migration-safety, data-integrity-review | db-architect + Codex | VERIFIED | `ak-database/SKILL.md` |
| 11 | `ak-backend-module` | BACKEND_BUILD | model | P09, P30 | — | module code, tests, OpenAPI | nestjs-module-architecture, nestjs-rest-api-engineering, bullmq-job-engineering | backend-builder | VERIFIED | `ak-backend/SKILL.md` |
| 12 | `ak-api-contract` | API_CONTRACT_READY | model | P10 | API-CONTRACT | openapi.yaml, Postman, API-GUIDE, EVENTS | openapi-contract-engineering, swagger-and-postman-docs, api-versioning-and-deprecation | backend-builder | VERIFIED | `ak-api/SKILL.md` |
| 13 | `ak-verify-backend` | BACKEND_VERIFIED | model | P10, P37 | BACKEND-VERIFIED; prepares the `BACKEND-REVIEWED` owner request | evidence, gate record, phase summary | release-acceptance-testing, integration-test-engineering, authorization-rbac-abac | test-engineer, security-reviewer | VERIFIED | `evidence-capture/SKILL.md` |
| 14 | `ak-brand-intake` | BRAND_INTAKE | model | P11 | — | BRAND-BRIEF.md | brand-to-interface-translation, creative-art-direction | design-intake | VERIFIED | `ak-art-direction/SKILL.md` |
| 15 | `ak-art-direction` | BRAND_INTAKE | model | P11, P31 | — | ART-DIRECTION.md, tokens.json | creative-art-direction, design-token-engineering, color-system-design, typography-direction | design-intake | VERIFIED | `ak-art-direction/SKILL.md` |
| 16 | `ak-page-catalog` | PAGE_MAP_READY | model | P32 | PAGE-MAP | PAGE-CATALOG.yaml | page-design-specification, ux-journey-design, admin-console-information-architecture | design-intake | VERIFIED | `ak-page-map/SKILL.md` |
| 17 | `ak-page-map` | PAGE_MAP_READY | model | P33, P34 | PAGE-MAP | PAGE-MAP.html with master/guide/page prompts | page-design-specification, luxury-visual-quality | design-intake | VERIFIED | `ak-page-map/SKILL.md` |
| 18 | `ak-design-ingest` | DESIGN_PRODUCTION | model | P35, P12 | — | validated exports, catalog statuses | design-handoff-analysis | design-intake | VERIFIED | `ak-default-design-system/SKILL.md` |
| 19 | `ak-design-qa` | DESIGN_QA | model | P12 | DESIGN-QA; prepares the `DESIGN-APPROVED` owner request (approval owner-only) | DESIGN-QA report, corrective prompts | design-critique, accessibility-testing, visual-regression-triage | design-intake | VERIFIED | `independent-ds-qa/SKILL.md` |
| 20 | `ak-frontend-plan` | FRONTEND_PLAN | model | P13 | — | FRONTEND-PLAN.md, task graph | angular-architecture, angular-design-system, design-handoff-analysis | design-intake | VERIFIED | `ak-plan/SKILL.md` |
| 21 | `ak-frontend-page` | FRONTEND_BUILD | model | P14 | FRONTEND-REVIEWED | pages, stories, tests | angular-component-engineering, angular-ssr-hybrid-rendering, accessible-motion | frontend-builder | VERIFIED | `ak-slice/SKILL.md` |
| 22 | `ak-wire` | INTEGRATION | model | P15 | INTEGRATION | typed clients, wired pages, E2E | contract-testing, e2e-playwright-testing, realtime-reconnection-design | frontend-builder, test-engineer | VERIFIED | `ak-slice/SKILL.md` |
| 23 | `ak-verify-full` | FULL_VERIFICATION | model | P16, P37, P38 | FULL-VERIFICATION | full evidence set | release-acceptance-testing, load-and-stress-testing, backup-and-restore-validation | test-engineer | VERIFIED | `evidence-capture/SKILL.md` |
| 24 | `ak-release-staging` | STAGING | **owner only** (`disable-model-invocation: true`) | P17 | STAGING-VERIFIED | staging deploy, UAT record, GO-NO-GO draft | ci-cd-pipeline-engineering, database-deployment-safety | release-manager | IMPLEMENTED | `ak-release-staging/SKILL.md` |
| 25 | `ak-release-production` | PRODUCTION | **owner only** (`disable-model-invocation: true`) | P18 | PRODUCTION-APPROVED, POST-RELEASE | production release record | production-change-approval, rollback-and-recovery | release-manager | IMPLEMENTED | `ak-release-production/SKILL.md` |
| 26 | `ak-change-request` | CHANGE_REQUEST (side) | model | P20, P40 | — | CR/SCR record, updated docs | change-control, scope-control | architect | VERIFIED | `change-request/SKILL.md` |
| 27 | `ak-debug` | any | model | P22 | — | DEBUG-<id>.md evidence | systematic-debugging, root-cause-analysis | test-engineer | VERIFIED | `ak-debug/SKILL.md` |
| 28 | `ak-review` | any | model | P21 | review evidence | findings JSON | ak-core-completion-review, design-critique | Codex adapter, security-reviewer | VERIFIED | `ak-review/SKILL.md` |
| 29 | `ak-backlog` | BOOTSTRAP onward | model | P23 | — | GitHub issues/project items | work-breakdown-structure, requirements-prioritization | doc-keeper | VERIFIED | `ak-plan/SKILL.md` |
| 30 | `ak-cycle` | every cycle | model | P23, P26 | — | cycle plan, review, retro, forecast | progress-tracking, estimation-and-sizing | — | VERIFIED | `ak-plan/SKILL.md` |
| 31 | `ak-decision` | any | model | P24, P27 | — | RFC/ADR, fitness functions | adr-authoring, architecture-options-analysis | architect + Codex | VERIFIED | `ak-architecture/SKILL.md` |
| 32 | `ak-market-profile` | STAGING_VERIFIED | model | P25 | MARKET-COMPLIANCE | COMPLIANCE-<market>.md | compliance-mapping-evidence, privacy-data-minimization | — | VERIFIED | `ak-research/SKILL.md` |
| 33 | `ak-security-review` | any (before merges touching auth/money/uploads; release) | model | P36 | security evidence | threat-model update, findings | threat-modeling-stride, owasp-asvs-verification, agent-prompt-injection-defense | security-reviewer | VERIFIED | `ak-security/SKILL.md` |
| 34 | `ak-tool-adoption` | any | model | P44 | tool registry status | registry entry + measurement | mcp-server-security-review, supply-chain-security, ak-core-tool-router | security-reviewer | VERIFIED | `ak-agent-safety/SKILL.md` |
| 35 | `ak-sync` | project maintenance | **owner only** | P43 | SYNC | ak-sync branch, changelog review | dependency-management, change-control | release-manager | IMPLEMENTED | `ak-sync/SKILL.md` |
| 36 | `ak-incident` | INCIDENT (side) | model | P22, P42 | — | incident record, postmortem | incident-command-and-response, rollback-and-recovery | test-engineer | VERIFIED | `ak-operations/SKILL.md` |

Every workflow skill file contains: invocation, trigger description (when / when not), inputs and source documents, preconditions (current state + passed gates), steps, required tools and subagents, outputs, acceptance criteria, verification and evidence, gate relationship, approvals, failure and recovery behavior, permissions and prohibited actions, positive/negative trigger evals. Template: `agent-kit/skills/shared/templates/WORKFLOW-SKILL.template.md` (AK2).

---

# Part 4 — Layer 2: Specialist Skill Taxonomy A–T

All 266 IDs are preserved from the blueprint, and seven accepted additions stand in their groups. Columns: **ID** (stable), **Responsibility** (English rendering of the original), **Priority** (original), **Load** (from priority), **Status** (1.2; the status of the skill that holds the entry, see 1.7), **Place** (the skill and file that hold it). P2 and P3 stay `PLANNED`, except five that were brought forward. Domain relevance: *Core* = every project; *Golden Path* = NestJS/Angular/PostgreSQL/Expo/Electron stack; *Conditional* = by capability; *Capability* = with a pack; *Alternative stack* = only when an ADR selects another stack (never overrides Golden Path standards).

## A. Orchestration, Context & Workflow Control

Relevance: **Core** · 16 skills

| ID | Responsibility | Priority | Load | Status | Place |
|---|---|---|---|---|---|
| `ak-core-orchestrator` | Coordinates lifecycle stages and selects the correct path | P0 | Always | VERIFIED | `ak/SKILL.md` |
| `ak-core-project-intake` | Absorbs the project, PRD/TRD, repository and constraints | P0 | Always | VERIFIED | `ak/SKILL.md` |
| `ak-core-workflow-guard` | Prevents skipping stage gates or losing their conditions | P0 | Always | VERIFIED | `ak/SKILL.md` |
| `ak-core-context-bootstrap` | Reads the truth files and minimum context at session start | P0 | Always | VERIFIED | `ak-context/SKILL.md` |
| `ak-core-context-recovery` | Rebuilds context after an interruption or agent change | P0 | Always | VERIFIED | `ak-context/SKILL.md` |
| `ak-core-task-router` | Splits a request into tasks, roles and tools | P0 | Always | VERIFIED | `ak/SKILL.md` |
| `ak-core-model-router` | Chooses an available model by task quality, cost and risk | P2 | On-demand | PLANNED | — |
| `ak-core-tool-router` | Selects the right tools and MCPs without over-connecting | P0 | Always | VERIFIED | `ak/SKILL.md` |
| `ak-core-permission-guard` | Checks the impact of commands and changes before execution | P0 | Always | VERIFIED | `ak-agent-safety/SKILL.md` |
| `ak-core-risk-gate` | Classifies task risk and determines required approvals | P0 | Always | VERIFIED | `ak-agent-safety/SKILL.md` |
| `ak-core-research-guard` | Verifies that evidence supports claims | P0 | Always | VERIFIED | `ak-research/SKILL.md` |
| `ak-core-completion-review` | Compares what was requested with what was built, tested and left | P0 | Always | VERIFIED | `ak-review/SKILL.md` |
| `ak-core-handoff` | Produces a handoff another agent can pick up | P0 | Always | VERIFIED | `ak-context/SKILL.md` |
| `ak-core-parallel-work-planner` | Identifies tasks safe to parallelize and file conflicts | P1 | Conditional | VERIFIED | `ak-run-waves/SKILL.md` |
| `ak-core-context-budget` | Reduces unnecessary context without dropping critical evidence | P1 | Conditional | VERIFIED | `ak-context/SKILL.md` |
| `ak-core-token-output-review` | Ensures output compression did not hide a failure or warning | P1 | Conditional | VERIFIED | `ak-context/SKILL.md` |

## B. Product Management & Discovery

Relevance: **Core** · 20 skills

| ID | Responsibility | Priority | Load | Status | Place |
|---|---|---|---|---|---|
| `product-discovery` | Discovers the problem, opportunity, user and value | P0 | Always | VERIFIED | `ak-product/references/product-discovery.md` |
| `stakeholder-mapping` | Identifies stakeholders, their needs and decision authority | P1 | Conditional | VERIFIED | `ak-product/references/stakeholder-mapping.md` |
| `user-research-planning` | Plans user interviews and research tests | P1 | Conditional | VERIFIED | `ak-product/references/user-research-planning.md` |
| `competitive-research` | Researches alternatives, competition and gaps | P1 | Conditional | VERIFIED | `ak-research/SKILL.md` |
| `market-sizing` | Produces a market estimate with declared assumptions | P2 | On-demand | PLANNED | — |
| `jobs-to-be-done` | Defines jobs, context, motivation and outcome | P1 | Conditional | VERIFIED | `ak-product/references/jobs-to-be-done.md` |
| `persona-and-segmentation` | Builds data-backed segments and personas | P1 | Conditional | VERIFIED | `ak-product/references/persona-and-segmentation.md` |
| `product-positioning` | Formulates product value and differentiation | P1 | Conditional | VERIFIED | `ak-product/references/product-positioning.md` |
| `product-strategy` | Connects vision, goals and roadmap | P1 | Conditional | VERIFIED | `ak-product/references/product-strategy.md` |
| `prd-authoring` | Writes a complete, verifiable PRD | P0 | Always | VERIFIED | `ak-requirements/SKILL.md` |
| `requirements-elicitation` | Elicits requirements, constraints and missing questions | P0 | Always | VERIFIED | `ak-requirements/SKILL.md` |
| `requirements-prioritization` | Classifies Must/Should/Could/Deferred | P1 | Conditional | VERIFIED | `ak-requirements/SKILL.md` |
| `acceptance-criteria` | Turns requirements into testable acceptance criteria | P0 | Always | VERIFIED | `ak-requirements/SKILL.md` |
| `user-story-mapping` | Maps users to journeys and capabilities | P1 | Conditional | VERIFIED | `ak-requirements/SKILL.md` |
| `business-rules-modeling` | Documents rules, exceptions and decisions | P0 | Always | VERIFIED | `ak-requirements/SKILL.md` |
| `product-metrics-north-star` | Defines metrics, their sources and calculation | P1 | Conditional | VERIFIED | `ak-product/references/product-metrics-north-star.md` |
| `product-analytics-plan` | Defines events, conversions and analytics | P2 | On-demand | PLANNED | — |
| `scope-control` | Prevents feature creep and records change requests | P0 | Always | VERIFIED | `ak-requirements/SKILL.md` |
| `launch-and-rollout-strategy` | Plans launch, gradual rollout and measurement | P1 | Conditional | VERIFIED | `ak-product/references/launch-and-rollout-strategy.md` |
| `product-risk-register` | Identifies market, product and compliance risks | P1 | Conditional | VERIFIED | `ak-plan/references/product-risk-register.md` |

## C. Project, Delivery & Product Operations

Relevance: **Core** · 11 skills

| ID | Responsibility | Priority | Load | Status | Place |
|---|---|---|---|---|---|
| `project-charter` | Writes the project charter, boundaries and governance | P1 | Conditional | VERIFIED | `ak-plan/references/project-charter.md` |
| `work-breakdown-structure` | Breaks scope into epics, features and tasks | P0 | Always | VERIFIED | `ak-plan/references/work-breakdown-structure.md` |
| `delivery-roadmap` | Defines stages, dependencies and deliverables | P0 | Always | VERIFIED | `ak-plan/references/delivery-roadmap.md` |
| `estimation-and-sizing` | Estimates effort with confidence level and assumptions | P1 | Conditional | VERIFIED | `ak-plan/references/estimation-and-sizing.md` |
| `dependency-management` | Identifies critical paths and blockers | P1 | Conditional | VERIFIED | `ak-plan/references/dependency-management.md` |
| `risk-and-issue-management` | Manages risks, issues and decisions | P0 | Always | VERIFIED | `ak-plan/references/risk-and-issue-management.md` |
| `sprint-planning` | Prepares sprint scope and execution capacity | P2 | On-demand | PLANNED | — |
| `progress-tracking` | Updates status, evidence and deviations | P0 | Always | VERIFIED | `ak-plan/references/progress-tracking.md` |
| `change-control` | Manages PRD/TRD and scope changes | P0 | Always | VERIFIED | `change-request/SKILL.md` |
| `stakeholder-status-report` | Produces an accurate, non-inflated status report | P1 | Conditional | VERIFIED | `ak-plan/references/stakeholder-status-report.md` |
| `release-coordination` | Links the release to risks and approvals | P1 | Conditional | VERIFIED | `ak-release/SKILL.md` |

## D. Software Architecture & Engineering Design

Relevance: **Core** · 17 skills

| ID | Responsibility | Priority | Load | Status | Place |
|---|---|---|---|---|---|
| `repository-deep-audit` | Audits code, dependencies, structure and problems | P0 | Always | VERIFIED | `ak-research/SKILL.md` |
| `trd-authoring` | Writes a complete TRD from the PRD and constraints | P0 | Always | VERIFIED | `ak-architecture/references/trd-authoring.md` |
| `architecture-options-analysis` | Compares alternatives with documented trade-offs | P0 | Always | VERIFIED | `ak-architecture/references/architecture-options-analysis.md` |
| `c4-architecture-modeling` | Builds Context/Container/Component/Code views | P1 | Conditional | VERIFIED | `ak-architecture/references/c4-architecture-modeling.md` |
| `adr-authoring` | Records the decision, alternatives and consequences | P0 | Always | VERIFIED | `ak-architecture/references/adr-authoring.md` |
| `domain-driven-design` | Defines domains and bounded contexts | P1 | Conditional | VERIFIED | `ak-architecture/references/domain-driven-design.md` |
| `modular-monolith-design` | Designs independent modules that can be extracted when needed | P0 | Always | VERIFIED | `ak-architecture/references/modular-monolith-design.md` |
| `monorepo-architecture` | Organizes apps/libs/packages and boundaries | P0 | Always | VERIFIED | `ak-architecture/references/monorepo-architecture.md` |
| `dependency-boundary-enforcement` | Detects and prevents import-boundary violations | P0 | Always | VERIFIED | `ak-architecture/references/dependency-boundary-enforcement.md` |
| `clean-architecture-review` | Reviews dependency direction and logic layers | P1 | Conditional | VERIFIED | `ak-review/SKILL.md` |
| `hexagonal-architecture` | Separates ports and adapters where needed | P1 | Conditional | VERIFIED | `ak-architecture/references/hexagonal-architecture.md` |
| `event-driven-architecture` | Designs events, outbox and consumers | P1 | Conditional | VERIFIED | `ak-architecture/references/event-driven-architecture.md` |
| `distributed-systems-design` | Evaluates consistency, failure and retries | P2 | On-demand | PLANNED | — |
| `scalability-capacity-modeling` | Links load, resources and system limits | P2 | On-demand | PLANNED | — |
| `api-architecture` | Defines API contracts, versioning and error models | P0 | Always | VERIFIED | `ak-api/SKILL.md` |
| `integration-architecture` | Builds replaceable adapters and integrations | P1 | Conditional | VERIFIED | `ak-api/SKILL.md` |
| `architecture-evolution-review` | Reviews fitness, complexity and debt | P0 | Always | VERIFIED | `ak-architecture/references/architecture-evolution-review.md` |

## E. Creative Direction, UX, UI & Motion

Relevance: **Core** · 27 skills

| ID | Responsibility | Priority | Load | Status | Place |
|---|---|---|---|---|---|
| `creative-art-direction` | Chooses a visual direction specific to the product | P0 | Always | VERIFIED | `ak-art-direction/SKILL.md` |
| `brand-to-interface-translation` | Turns brand identity into interface rules | P0 | Always | VERIFIED | `ak-art-direction/SKILL.md` |
| `luxury-visual-quality` | Raises craft and composition without imposing a fixed template | P0 | Always | VERIFIED | `ak-luxury-finish/SKILL.md` |
| `distinctive-layout-composition` | Builds original, coherent layouts | P0 | Always | VERIFIED | `ak-art-direction/SKILL.md` |
| `design-system-architecture` | Defines token, component and pattern layers | P0 | Always | VERIFIED | `ak-default-design-system/SKILL.md` |
| `design-token-engineering` | Manages tokens, formats and source of truth | P0 | Always | VERIFIED | `ak-default-design-system/SKILL.md` |
| `typography-direction` | Chooses typefaces, hierarchy and readability | P1 | Conditional | VERIFIED | `ak-luxury-finish/SKILL.md` |
| `color-system-design` | Designs the color system, semantics and contrast | P1 | Conditional | VERIFIED | `ak-luxury-finish/SKILL.md` |
| `responsive-experience-design` | Adapts interface structure across devices | P0 | Always | VERIFIED | `ak-default-design-system/SKILL.md` |
| `dark-light-theme-design` | Designs both themes as complete experiences | P0 | Always | VERIFIED | `ak-default-design-system/SKILL.md` |
| `rtl-ltr-interface-engineering` | Reviews direction, text and icons | P0 | Always | VERIFIED | `ak-default-design-system/SKILL.md` |
| `ux-journey-design` | Improves user journeys and tasks | P0 | Always | VERIFIED | `ak-prototype/SKILL.md` |
| `interaction-design` | Defines feedback, states and interactions | P0 | Always | VERIFIED | `ak-prototype/SKILL.md` |
| `microcopy-and-ux-writing` | Writes clear, consistent interface copy | P1 | Conditional | VERIFIED | `ak-copy-ar-en/SKILL.md` |
| `design-critique` | Critiques design with evidence and proposals | P0 | Always | VERIFIED | `ak-luxury-finish/SKILL.md` |
| `page-design-specification` | Creates a detailed specification for each page | P0 | Always | VERIFIED | `ak-page-map/SKILL.md` |
| `visual-regression-triage` | Interprets image and snapshot differences | P1 | Conditional | VERIFIED | `independent-ds-qa/SKILL.md` |
| `motion-design-system` | Defines easing, durations and motion rules | P1 | Conditional | VERIFIED | `ak-luxury-finish/SKILL.md` |
| `gsap-motion-engineering` | Implements timelines/ScrollTrigger with restraint | P2 | On-demand | VERIFIED | `ak-motion-3d/references/gsap-motion-engineering.md` |
| `parallax-and-scroll-storytelling` | Builds scroll experiences without scroll hijacking | P2 | On-demand | VERIFIED | `ak-scroll-world/SKILL.md` |
| `threejs-scene-engineering` | Builds 3D scenes, assets and interactions | P2 | On-demand | VERIFIED | `ak-motion-3d/references/threejs-scene-engineering.md` |
| `shader-and-webgl-engineering` | Writes shader effects and GPU effects | P3 | Experimental | VERIFIED | `ak-motion-3d/references/shader-and-webgl-engineering.md` |
| `webgpu-readiness-review` | Evaluates compatibility, benefit and fallback | P3 | Experimental | PLANNED | — |
| `3d-performance-optimization` | Optimizes GPU/CPU/memory for scenes | P2 | On-demand | VERIFIED | `ak-motion-3d/references/3d-performance-optimization.md` |
| `accessible-motion` | Applies reduced motion and safe animation | P0 | Always | VERIFIED | `ak-luxury-finish/SKILL.md` |
| `design-handoff-analysis` | Turns HTML/design exports into implementation specs | P0 | Always | VERIFIED | `ak-slice/SKILL.md` |
| `claude-design-artifact-workflow` | Claude Design artifacts in Claude, export ZIP, manifest and archival | P0 | Always | VERIFIED | `ak-default-design-system/SKILL.md` |

## F. Angular Web Engineering

Relevance: **Golden Path** · 18 skills

| ID | Responsibility | Priority | Load | Status | Place |
|---|---|---|---|---|---|
| `angular-architecture` | Structures Angular apps and features | P1 | Conditional | VERIFIED | `ak-angular/references/angular-architecture.md` |
| `angular-standalone-and-routing` | Standalone/Lazy Routes/Guards | P1 | Conditional | VERIFIED | `ak-angular/references/angular-standalone-and-routing.md` |
| `angular-signals-state` | State design with Signals | P1 | Conditional | VERIFIED | `ak-angular/references/angular-signals-state.md` |
| `angular-rxjs-streams` | Streams, cancellation and backpressure | P1 | Conditional | VERIFIED | `ak-angular/references/angular-rxjs-streams.md` |
| `angular-signals-rxjs-interop` | Correct interop without state duplication | P1 | Conditional | VERIFIED | `ak-angular/references/angular-signals-rxjs-interop.md` |
| `angular-zoneless-performance` | Zoneless and change-detection performance | P2 | On-demand | PLANNED | — |
| `angular-forms-validation` | Forms, validation and error states | P1 | Conditional | VERIFIED | `ak-angular/references/angular-forms-validation.md` |
| `angular-component-engineering` | Reusable components | P1 | Conditional | VERIFIED | `ak-angular/references/angular-component-engineering.md` |
| `angular-cdk-accessibility` | CDK/Angular Aria, focus and overlay | P1 | Conditional | VERIFIED | `ak-angular/references/angular-cdk-accessibility.md` |
| `angular-ssr-hybrid-rendering` | SSR/SSG/CSR per-route | P1 | Conditional | VERIFIED | `ak-angular/references/angular-ssr-hybrid-rendering.md` |
| `angular-hydration-debugging` | Hydration, serialization and SSR problems | P1 | Conditional | VERIFIED | `ak-angular/references/angular-hydration-debugging.md` |
| `angular-seo-metadata` | Metadata/Canonical/Structured Data | P1 | Conditional | VERIFIED | `ak-seo/SKILL.md` |
| `angular-bundle-optimization` | Bundles, lazy loading and budgets | P1 | Conditional | VERIFIED | `ak-web-performance/SKILL.md` |
| `angular-i18n-rtl` | Localization, direction and formatting | P1 | Conditional | VERIFIED | `ak-angular/references/angular-i18n-rtl.md` |
| `angular-design-system` | Builds an original Angular UI kit | P1 | Conditional | VERIFIED | `ak-angular/references/angular-design-system.md` |
| `angular-e2e-testing` | Tests Angular flows | P1 | Conditional | VERIFIED | `ak-tests/references/angular-e2e-testing.md` |
| `angular-security-review` | XSS/Template/Trusted Types/CSP | P1 | Conditional | VERIFIED | `ak-angular/references/angular-security-review.md` |
| `angular-aria-headless-components` | `@angular/aria` headless directives for accessible custom components | P1 | Conditional | VERIFIED | `ak-angular/references/angular-aria-headless-components.md` |

## G. TypeScript, Node.js & NestJS Backend

Relevance: **Golden Path** · 13 skills

| ID | Responsibility | Priority | Load | Status | Place |
|---|---|---|---|---|---|
| `typescript-strict-engineering` | Strict types and safe narrowing | P1 | Conditional | VERIFIED | `ak-backend/references/typescript-strict-engineering.md` |
| `nodejs-runtime-engineering` | Event Loop/Streams/Workers/Memory | P1 | Conditional | VERIFIED | `ak-backend/references/nodejs-runtime-engineering.md` |
| `nestjs-module-architecture` | Modules/Providers/DI/Boundaries | P1 | Conditional | VERIFIED | `ak-backend/references/nestjs-module-architecture.md` |
| `nestjs-fastify-adapter` | Evaluates and uses the Fastify adapter | P2 | On-demand | PLANNED | — |
| `nestjs-rest-api-engineering` | Controllers/DTO/Pipes/Interceptors | P1 | Conditional | VERIFIED | `ak-backend/references/nestjs-rest-api-engineering.md` |
| `nestjs-guards-and-policies` | AuthN/AuthZ/Policy Enforcement | P1 | Conditional | VERIFIED | `ak-backend/references/nestjs-guards-and-policies.md` |
| `nestjs-validation-and-errors` | Validation and exception contract | P1 | Conditional | VERIFIED | `ak-backend/references/nestjs-validation-and-errors.md` |
| `nestjs-background-workers` | Workers, lifecycle and shutdown | P1 | Conditional | VERIFIED | `ak-backend/references/nestjs-background-workers.md` |
| `nestjs-websocket-gateway` | Socket.IO gateways and auth | P2 | On-demand | PLANNED | — |
| `nestjs-graphql-engineering` | Resolvers/DataLoader/Complexity | P2 | On-demand | PLANNED | — |
| `nodejs-performance-profiling` | CPU/Heap/Async bottleneck analysis | P1 | Conditional | VERIFIED | `ak-operations/SKILL.md` |
| `nodejs-security-hardening` | Runtime/Dependency/HTTP security | P1 | Conditional | VERIFIED | `ak-security/references/nodejs-security-hardening.md` |
| `zod-contract-engineering` | Zod schemas, branded IDs, Standard Schema validation and OpenAPI generation | P1 | Conditional | VERIFIED | `ak-api/SKILL.md` |

## H. Databases, Data & Search

Relevance: **Golden Path** · 13 skills

| ID | Responsibility | Priority | Load | Status | Place |
|---|---|---|---|---|---|
| `postgresql-schema-design` | Relational modeling/constraints | P1 | Conditional | VERIFIED | `ak-database/SKILL.md` |
| `postgresql-index-and-query-tuning` | EXPLAIN/ANALYZE/Indexes | P1 | Conditional | VERIFIED | `ak-database/SKILL.md` |
| `typeorm-entity-mapping` | TypeORM Entity/Repository/Relations | P1 | Conditional | VERIFIED | `ak-database/SKILL.md` |
| `typeorm-migration-safety` | Migration review and zero-downtime patterns | P1 | Conditional | VERIFIED | `ak-database/SKILL.md` |
| `mongodb-document-modeling` | Document/Embedded/Referenced modeling | P2 | On-demand | PLANNED | — |
| `redis-cache-design` | Cache keys/TTL/Invalidation | P1 | Conditional | VERIFIED | `ak-backend/references/redis-cache-design.md` |
| `bullmq-job-engineering` | Queues/Retry/Idempotency/Scheduling | P1 | Conditional | VERIFIED | `ak-backend/references/bullmq-job-engineering.md` |
| `data-migration-planning` | Data migration/validation/rollback | P0 | Always | VERIFIED | `ak-database/SKILL.md` |
| `data-retention-and-deletion` | Retention/Erasure/Legal hold | P1 | Conditional | VERIFIED | `ak-database/SKILL.md` |
| `search-architecture` | Full-text/Search index selection | P2 | On-demand | PLANNED | — |
| `data-integrity-review` | Constraints/Transactions/Consistency | P0 | Always | VERIFIED | `ak-database/SKILL.md` |
| `backup-and-restore-validation` | Backup policy and restore drills | P0 | Always | VERIFIED | `ak-recovery/SKILL.md` |
| `valkey-redis-operations` | Valkey/Redis persistence, memory policy, eviction and BullMQ compatibility | P1 | Conditional | VERIFIED | `ak-backend/references/valkey-redis-operations.md` |

## I. API, Realtime & Communications

Relevance: **Golden Path** · 9 skills

| ID | Responsibility | Priority | Load | Status | Place |
|---|---|---|---|---|---|
| `openapi-contract-engineering` | OpenAPI-first contract design | P1 | Conditional | VERIFIED | `ak-api/SKILL.md` |
| `swagger-and-postman-docs` | API docs/Collections/Examples | P1 | Conditional | VERIFIED | `ak-api/SKILL.md` |
| `graphql-schema-governance` | GraphQL schema/version/limits | P2 | On-demand | PLANNED | — |
| `socketio-event-contracts` | Event naming/payload/ordering | P2 | On-demand | PLANNED | — |
| `realtime-reconnection-design` | reconnect/ack/replay/idempotency | P2 | On-demand | PLANNED | — |
| `webrtc-signaling-architecture` | Signaling/ICE/STUN/TURN | P2 | On-demand | PLANNED | — |
| `sfu-capacity-and-media-review` | SFU capacity/media lifecycle | P3 | Experimental | PLANNED | — |
| `webhook-security-and-retries` | HMAC/Idempotency/Replay protection | P1 | Conditional | VERIFIED | `ak-api/SKILL.md` |
| `api-versioning-and-deprecation` | Version lifecycle and compatibility | P1 | Conditional | VERIFIED | `ak-api/SKILL.md` |

## J. Mobile & Desktop

Relevance: **Golden Path** · 8 skills

| ID | Responsibility | Priority | Load | Status | Place |
|---|---|---|---|---|---|
| `react-native-expo-architecture` | Expo app structure and platform APIs | P1 | Conditional | VERIFIED | `ak-apps/SKILL.md` |
| `react-native-new-architecture` | Native modules/Fabric/TurboModules compatibility | P1 | Conditional | VERIFIED | `ak-apps/SKILL.md` |
| `mobile-offline-and-sync` | Offline queue/conflict/reconciliation | P2 | On-demand | PLANNED | — |
| `mobile-navigation-deep-links` | Navigation/Universal Links/Push routes | P1 | Conditional | VERIFIED | `ak-apps/SKILL.md` |
| `mobile-performance-and-accessibility` | Native performance/a11y | P1 | Conditional | VERIFIED | `ak-apps/SKILL.md` |
| `electron-security-architecture` | Main/Renderer/Preload/IPC boundaries | P1 | Conditional | VERIFIED | `ak-apps/SKILL.md` |
| `electron-build-and-release` | Packaging/signing/update/distribution | P1 | Conditional | VERIFIED | `ak-apps/SKILL.md` |
| `desktop-offline-data` | Local data encryption/sync | P2 | On-demand | PLANNED | — |

## K. Security, Privacy & Governance

Relevance: **Core** · 14 skills

| ID | Responsibility | Priority | Load | Status | Place |
|---|---|---|---|---|---|
| `threat-modeling-stride` | Assets/Threats/Trust Boundaries | P0 | Always | VERIFIED | `ak-security/references/threat-modeling-stride.md` |
| `owasp-asvs-verification` | Applies ASVS requirements | P0 | Always | VERIFIED | `ak-security/references/owasp-asvs-verification.md` |
| `api-security-top10-review` | Reviews API security risks | P0 | Always | VERIFIED | `ak-security/references/api-security-top10-review.md` |
| `authentication-oidc-oauth` | OIDC/OAuth/session design | P1 | Conditional | VERIFIED | `ak-access-tenancy/SKILL.md` |
| `authorization-rbac-abac` | Roles/Permissions/Policies | P0 | Always | VERIFIED | `ak-access-tenancy/SKILL.md` |
| `multi-tenant-isolation` | Tenant boundaries and data leaks | P0 | Always | VERIFIED | `ak-access-tenancy/SKILL.md` |
| `secrets-and-key-management` | Secrets lifecycle and rotation | P0 | Always | VERIFIED | `ak-security/references/secrets-and-key-management.md` |
| `secure-file-upload` | Upload validation/scanning/storage | P1 | Conditional | VERIFIED | `ak-security/references/secure-file-upload.md` |
| `privacy-data-minimization` | PII classification/retention/consent | P1 | Conditional | VERIFIED | `ak-security/references/privacy-data-minimization.md` |
| `supply-chain-security` | SBOM/signatures/dependency risk | P1 | Conditional | VERIFIED | `ak-security/references/supply-chain-security.md` |
| `mcp-server-security-review` | MCP auth/tool/schema/transport review | P0 | Always | VERIFIED | `ak-agent-safety/SKILL.md` |
| `agent-prompt-injection-defense` | Untrusted content and tool poisoning | P0 | Always | VERIFIED | `ak-agent-safety/SKILL.md` |
| `production-change-approval` | Approval for irreversible/high-risk actions | P0 | Always | VERIFIED | `ak-release/SKILL.md` |
| `market-profile-research` | Dated, sourced legal/tax/payment research per market with UNVERIFIED markers | P1 | Conditional | VERIFIED | `ak-research/SKILL.md` |

## L. QA, Testing & Verification

Relevance: **Core** · 14 skills

| ID | Responsibility | Priority | Load | Status | Place |
|---|---|---|---|---|---|
| `test-strategy-design` | Defines the test pyramid/portfolio per project | P0 | Always | VERIFIED | `ak-tests/references/test-strategy-design.md` |
| `unit-test-engineering` | Unit tests for domain logic | P1 | Conditional | VERIFIED | `ak-tests/references/unit-test-engineering.md` |
| `integration-test-engineering` | Real DB/cache/queue/service tests | P1 | Conditional | VERIFIED | `ak-tests/references/integration-test-engineering.md` |
| `contract-testing` | API/Event compatibility | P1 | Conditional | VERIFIED | `ak-tests/references/contract-testing.md` |
| `e2e-playwright-testing` | Critical user journey testing | P1 | Conditional | VERIFIED | `ak-tests/references/e2e-playwright-testing.md` |
| `visual-regression-testing` | Screenshot/Component visual regression | P1 | Conditional | VERIFIED | `ak-tests/references/visual-regression-testing.md` |
| `accessibility-testing` | Automated + manual accessibility | P0 | Always | VERIFIED | `ak-accessibility/SKILL.md` |
| `load-and-stress-testing` | Load/Stress/Spike/Soak | P2 | On-demand | PLANNED | — |
| `mutation-testing` | Test suite strength verification | P2 | On-demand | PLANNED | — |
| `test-data-management` | Deterministic/fake/sanitized data | P1 | Conditional | VERIFIED | `ak-tests/references/test-data-management.md` |
| `flaky-test-investigation` | Flake diagnosis and stabilization | P1 | Conditional | VERIFIED | `ak-tests/references/flaky-test-investigation.md` |
| `release-acceptance-testing` | Release test evidence and acceptance | P0 | Always | VERIFIED | `ak-release/SKILL.md` |
| `test-impact-selection` | Which checks a change needs, from the files that it touches | P1 | Conditional | VERIFIED | `ak-tests/references/test-impact-selection.md` |
| `review-findings-triage` | Reproduce a finding, then fix it, send it to the backlog or close it | P1 | Conditional | VERIFIED | `ak-review/SKILL.md` |

## M. Debugging, Reliability & SRE

Relevance: **Core** · 11 skills

| ID | Responsibility | Priority | Load | Status | Place |
|---|---|---|---|---|---|
| `systematic-debugging` | Reproduction → evidence → root cause | P0 | Always | VERIFIED | `ak-debug/SKILL.md` |
| `root-cause-analysis` | 5 Whys/Fishbone/causal analysis | P0 | Always | VERIFIED | `ak-debug/SKILL.md` |
| `log-trace-metric-correlation` | Correlates logs, traces and metrics | P1 | Conditional | VERIFIED | `ak-operations/SKILL.md` |
| `distributed-tracing` | OpenTelemetry spans and propagation | P1 | Conditional | VERIFIED | `ak-operations/SKILL.md` |
| `performance-profiling` | CPU/heap/network/render profiling | P1 | Conditional | VERIFIED | `ak-web-performance/SKILL.md` |
| `memory-leak-investigation` | Leak detection and heap analysis | P1 | Conditional | VERIFIED | `ak-debug/SKILL.md` |
| `database-incident-debugging` | Locks/slow queries/connections | P1 | Conditional | VERIFIED | `ak-debug/SKILL.md` |
| `incident-command-and-response` | Incident roles/comms/actions | P1 | Conditional | VERIFIED | `ak-operations/SKILL.md` |
| `slo-sli-error-budget` | Reliability targets and alerting | P2 | On-demand | PLANNED | — |
| `capacity-and-resource-planning` | CPU/RAM/disk/connection capacity | P1 | Conditional | VERIFIED | `ak-operations/SKILL.md` |
| `rollback-and-recovery` | Rollback/restore/feature disable | P0 | Always | VERIFIED | `ak-recovery/SKILL.md` |

## N. DevOps, Cloud & Platform Engineering

Relevance: **Core** · 10 skills

| ID | Responsibility | Priority | Load | Status | Place |
|---|---|---|---|---|---|
| `dockerfile-hardening` | Multi-stage/non-root/minimal images | P1 | Conditional | VERIFIED | `ak-devops/SKILL.md` |
| `docker-compose-environments` | Local/test/preview dependencies | P1 | Conditional | VERIFIED | `ak-devops/SKILL.md` |
| `ci-cd-pipeline-engineering` | Build/test/scan/release pipelines | P0 | Always | VERIFIED | `ak-devops/SKILL.md` |
| `infrastructure-as-code` | IaC review and reproducibility | P2 | On-demand | PLANNED | — |
| `environment-configuration` | Dev/staging/prod parity and config | P1 | Conditional | VERIFIED | `ak-devops/SKILL.md` |
| `database-deployment-safety` | Safe migration deployment | P1 | Conditional | VERIFIED | `ak-release/SKILL.md` |
| `blue-green-canary-release` | Progressive delivery strategies | P2 | On-demand | PLANNED | — |
| `container-supply-chain` | Image provenance and scanning | P1 | Conditional | VERIFIED | `ak-devops/SKILL.md` |
| `backup-disaster-recovery` | DR plans and recovery objectives | P1 | Conditional | VERIFIED | `ak-recovery/SKILL.md` |
| `platform-cost-optimization` | Cost attribution and waste control | P2 | On-demand | PLANNED | — |

## O. SEO, Discoverability & Content Systems

Relevance: **Conditional** · 9 skills

| ID | Responsibility | Priority | Load | Status | Place |
|---|---|---|---|---|---|
| `technical-seo-audit` | Crawlability/indexing/canonical/sitemaps | P1 | Conditional | VERIFIED | `ak-seo/SKILL.md` |
| `angular-seo-rendering` | SSR/SSG/metadata/route strategy | P1 | Conditional | VERIFIED | `ak-seo/SKILL.md` |
| `structured-data-validation` | Schema.org JSON-LD validation | P1 | Conditional | VERIFIED | `ak-seo/SKILL.md` |
| `international-seo-hreflang` | Locales/hreflang/canonical | P2 | On-demand | PLANNED | — |
| `content-information-architecture` | Topic structure and internal linking | P1 | Conditional | VERIFIED | `ak-seo/SKILL.md` |
| `answer-engine-content` | Clear question-answer content | P2 | On-demand | PLANNED | — |
| `generative-search-readiness` | Entity clarity and source quality | P2 | On-demand | PLANNED | — |
| `llm-content-attribution` | Author/source/date/content provenance | P2 | On-demand | PLANNED | — |
| `search-console-monitoring` | Index and performance monitoring | P2 | On-demand | PLANNED | — |

## P. AI Engineering, RAG & Evaluation

Relevance: **Conditional** · 11 skills

| ID | Responsibility | Priority | Load | Status | Place |
|---|---|---|---|---|---|
| `llm-provider-adapter-design` | Provider abstraction without lowest-common-denominator harm | P2 | On-demand | PLANNED | — |
| `prompt-engineering-and-versioning` | Prompt contracts and revisions | P1 | Conditional | VERIFIED | `ak-ai-engineering/SKILL.md` |
| `agent-workflow-design` | Agent steps, state, handoffs | P1 | Conditional | VERIFIED | `ak-ai-engineering/SKILL.md` |
| `tool-use-policy` | Tool permissions and action safety | P0 | Always | VERIFIED | `ak-agent-safety/SKILL.md` |
| `rag-architecture` | Retrieval/chunking/index/reranking | P2 | On-demand | PLANNED | — |
| `retrieval-evaluation` | Recall/precision/grounded-answer evaluation | P2 | On-demand | PLANNED | — |
| `llm-observability` | Token/cost/latency/quality metrics | P2 | On-demand | PLANNED | — |
| `llm-red-teaming` | Prompt injection/data exfiltration testing | P2 | On-demand | PLANNED | — |
| `agent-evaluation-harness` | Scenario-based agent behavior tests | P1 | Conditional | VERIFIED | `ak-ai-engineering/SKILL.md` |
| `model-routing-policy` | Cost/stakes/model capability routing | P2 | On-demand | PLANNED | — |
| `human-in-the-loop-design` | Human review at risky boundaries | P0 | Always | VERIFIED | `ak-agent-safety/SKILL.md` |

## Q. Documentation, Knowledge & Governance

Relevance: **Core** · 10 skills

| ID | Responsibility | Priority | Load | Status | Place |
|---|---|---|---|---|---|
| `documentation-architecture` | Structures docs and ownership | P0 | Always | VERIFIED | `ak-docs/references/documentation-architecture.md` |
| `technical-writing` | Precise, actionable writing | P1 | Conditional | VERIFIED | `ak-docs/references/technical-writing.md` |
| `api-documentation-maintenance` | Keeps API docs updated from contracts | P1 | Conditional | VERIFIED | `ak-docs/references/api-documentation-maintenance.md` |
| `docs-code-drift-audit` | Detects docs/code drift | P0 | Always | VERIFIED | `ak-docs/references/docs-code-drift-audit.md` |
| `knowledge-base-curation` | Trusted sources and reference indexing | P1 | Conditional | VERIFIED | `ak-docs/references/knowledge-base-curation.md` |
| `adr-maintenance` | Keeps the decision log current | P0 | Always | VERIFIED | `ak-docs/references/adr-maintenance.md` |
| `changelog-release-notes` | Documented change and clear release notes | P1 | Conditional | VERIFIED | `ak-release/SKILL.md` |
| `onboarding-handoff` | Hands over an understandable project | P0 | Always | VERIFIED | `ak-docs/references/onboarding-handoff.md` |
| `license-and-attribution-audit` | Audits licenses and rights | P1 | Conditional | VERIFIED | `ak-docs/references/license-and-attribution-audit.md` |
| `platform-governance-review` | Reviews AK-Core's own standards | P0 | Always | VERIFIED | `ak-docs/references/platform-governance-review.md` |

## R. Product Domain Capability Engineering

Relevance: **Capability** · 20 skills

| ID | Responsibility | Priority | Load | Status | Place |
|---|---|---|---|---|---|
| `subscription-billing-and-usage-metering` | Subscriptions, plans, billing, usage metering and entitlements | P2 | On-demand | PLANNED | — |
| `payment-integration-and-reconciliation` | Payment gateway integration, webhook verification and reconciliation | P2 | On-demand | PLANNED | — |
| `commerce-catalog-pricing-promotions` | Commerce catalog, pricing, discounts and promotion rules | P2 | On-demand | PLANNED | — |
| `checkout-order-lifecycle` | Order lifecycle: payment, cancellation, returns and refunds | P2 | On-demand | PLANNED | — |
| `inventory-fulfillment-logistics` | Inventory, reservation, shipping, fulfillment and delivery | P2 | On-demand | PLANNED | — |
| `cms-content-modeling-publishing` | Content modeling, editing, review, publishing and scheduling | P2 | On-demand | PLANNED | — |
| `employee-organization-structure` | Employees, departments, teams and employee lifecycle | P1 | Conditional | VERIFIED | `ak-product-modules/SKILL.md` |
| `admin-console-information-architecture` | Admin console organization, data density, navigation and tasks | P1 | Conditional | VERIFIED | `ak-product-modules/SKILL.md` |
| `file-media-document-lifecycle` | Files, media, preview, conversion and retention | P1 | Conditional | VERIFIED | `ak-product-modules/SKILL.md` |
| `workflow-approval-automation` | Approval engines, states, tasks and transition rules | P2 | On-demand | PLANNED | — |
| `notification-delivery-preferences` | Notification delivery, preferences, channels and de-duplication | P1 | Conditional | VERIFIED | `ak-product-modules/SKILL.md` |
| `import-export-data-onboarding` | Data import/export, file validation and reports | P1 | Conditional | VERIFIED | `ak-product-modules/SKILL.md` |
| `reporting-document-generation` | Reports, KPI dashboards and PDF/CSV/XLSX generation | P2 | On-demand | PLANNED | — |
| `search-discovery-filtering` | Search, ranking, filters, discovery and indexing | P2 | On-demand | PLANNED | — |
| `integration-catalog-credential-lifecycle` | Integration registry, credential management, rotation and revocation | P1 | Conditional | VERIFIED | `ak-product-modules/SKILL.md` |
| `tenant-branding-white-label` | Branding, custom domains, tenant themes and white-label | P1 | Conditional | VERIFIED | `ak-product-modules/SKILL.md` |
| `customer-support-service-desk` | Tickets, SLA, escalation and customer contact history | P2 | On-demand | PLANNED | — |
| `audit-record-retention-evidence` | Audit records, retention, export and proof of operations | P1 | Conditional | VERIFIED | `ak-product-modules/SKILL.md` |
| `localization-content-operations` | Translation workflow, content review, RTL/LTR and localization | P1 | Conditional | VERIFIED | `ak-copy-ar-en/SKILL.md` |
| `data-platform-analytics-modeling` | Analytics modeling, event quality and reporting layers | P2 | On-demand | PLANNED | — |

## S. Stack-Neutral & Alternative Stack Engineering

Relevance: **Alternative stack** · 11 skills

| ID | Responsibility | Priority | Load | Status | Place |
|---|---|---|---|---|---|
| `stack-agnostic-technology-selection` | Chooses technology from requirements, constraints, cost and risk, not personal preference | P0 | Always | VERIFIED | `ak-architecture/references/stack-agnostic-technology-selection.md` |
| `react-nextjs-frontend-engineering` | React/Next.js engineering when that path is chosen | P2 | On-demand | PLANNED | — |
| `vue-nuxt-frontend-engineering` | Vue/Nuxt engineering when that path is chosen | P2 | On-demand | PLANNED | — |
| `sveltekit-frontend-engineering` | SvelteKit engineering when that path is chosen | P3 | Experimental | PLANNED | — |
| `python-fastapi-backend-engineering` | Python/FastAPI engineering for data or AI services when needed | P2 | On-demand | PLANNED | — |
| `go-backend-engineering` | Go engineering for services with clear operational drivers | P3 | Experimental | PLANNED | — |
| `php-laravel-modernization` | Maintaining or modernizing existing PHP/Laravel systems | P2 | On-demand | PLANNED | — |
| `java-spring-backend-engineering` | Java/Spring engineering for projects whose environment requires it | P3 | Experimental | PLANNED | — |
| `dotnet-aspnet-backend-engineering` | .NET/ASP.NET engineering for projects that choose this path | P3 | Experimental | PLANNED | — |
| `cross-stack-contract-sdk-engineering` | Generates shared contracts and SDKs across multi-language apps and services | P1 | Conditional | VERIFIED | `ak-api/SKILL.md` |
| `legacy-system-modernization` | Assesses existing systems and migrates incrementally without blind rewrites | P0 | Always | VERIFIED | `ak-architecture/references/legacy-system-modernization.md` |

## T. Platform Operations, Growth, Cost & DesignOps

Relevance: **Conditional** · 11 skills

| ID | Responsibility | Priority | Load | Status | Place |
|---|---|---|---|---|---|
| `cloud-finops-cost-governance` | Measures infrastructure, service and AI cost and links it to product usage | P1 | Conditional | VERIFIED | `ak-devops/SKILL.md` |
| `compliance-mapping-evidence` | Maps legal/contractual requirements to controls and verification evidence | P1 | Conditional | VERIFIED | `ak-security/references/compliance-mapping-evidence.md` |
| `feature-flag-experimentation` | Manages feature flags, experiments, rollout and kill switches | P1 | Conditional | VERIFIED | `ak-release/SKILL.md` |
| `app-store-release-compliance` | Prepares store apps: signing, privacy and publishing policies | P2 | On-demand | PLANNED | — |
| `native-platform-integration` | Integrates native iOS/Android/desktop capabilities safely | P2 | On-demand | PLANNED | — |
| `developer-experience-golden-paths` | Builds templates, generators and golden paths; reduces setup time | P1 | Conditional | VERIFIED | `ak-devops/SKILL.md` |
| `product-led-growth-onboarding` | Designs onboarding, activation, retention and conversion measurement | P2 | On-demand | PLANNED | — |
| `content-media-asset-pipeline` | Manages images, video, fonts, assets, licenses and optimization | P1 | Conditional | VERIFIED | `ak-web-performance/SKILL.md` |
| `business-continuity-disaster-recovery` | Continuity, recovery, backup planning and drills | P1 | Conditional | VERIFIED | `ak-recovery/SKILL.md` |
| `design-ops-and-design-governance` | Manages token/component versions, visual approval and brand changes | P1 | Conditional | VERIFIED | `ak-default-design-system/SKILL.md` |
| `data-residency-and-region-architecture` | Data distribution, regions, cross-border transfer risk, residency and regional recovery | P2 | On-demand | PLANNED | — |

### Proposed additions (not part of the 266; `PROPOSED`)

| ID | Domain | Responsibility | Priority | Reason |
|---|---|---|---|---|
| `ak-core-skill-harvest` | A | Turn a method that worked twice into a skill or a rule | P2 | Work in projects should improve the next one (CR-046) |
| `ak-core-speed-audit` | A | Measure where the time of a batch went and remove the largest cost | P2 | The process had become slower than the work (CR-046) |

Workflow skills of CR-046, not part of the 36 of Part 3. All three are written; their status stands in 1.7:

| ID | State | Responsibility | Reason |
|---|---|---|---|
| `ak-run-waves` | any | Runs a task graph in waves: ready tasks in parallel, one owner per file, one integrator | Rule 7 of CR-046 |
| `ak-slice` | BACKEND_BUILD, FRONTEND_BUILD | Builds one thin working slice, then one hardening pass, then stops | Rule 3 of CR-046 |
| `ak-prototype` | design track, demos | Shows a clickable page with mock data from existing components, before production code | The owner and the client decide from what they see |

---

# Part 5 — Workflow ↔ Specialist Skill Map

Primary links are in Part 3. Domain ownership by lifecycle stage:

| Stage (AK-CORE Part 2) | Specialist domains loaded |
|---|---|
| A Discovery & documents | A, B, C, D (trd/adr), K (compliance), Q |
| B Bootstrap | A, D, N, Q, T (developer-experience-golden-paths) |
| C Backend first | G, H, I, K, L, R (when packs are enabled) |
| D Design | E, O (public pages), T (design-ops) |
| E Frontend | F, E, J (APP), L |
| F Integration & completion | I, L, O, P (AI features) |
| G Release & operations | M, N, K, Q |
| Any stage on an alternative stack | S (by ADR only) |

Cross-registry chain example (validated by `catalog-validate`):

```yaml
workflow_skill: ak-design-qa
specialist_skills: [design-critique, accessibility-testing, visual-regression-triage]
subagents: [design-intake]
tools: [mcp-playwright, axe-core, storybook]
outputs: [design-qa-report, visual-regression-evidence, accessibility-report]
gate: DESIGN-QA
```

---

# Part 6 — External Skill Sources and Individual Skills

Ownership rule: AK-Core owns its critical workflow and governance skills. External skills complement them; they never silently replace a canonical skill, never become a hidden dependency, and their content is never redistributed beyond its license. Decisions below are the **initial** decisions for AK3 evaluation.

The columns **Proposed now** (Part 6), **Version**, **Licence** and **Checked** (Parts 6 to 10), and the status column of Parts 7 to 10, come from [the inspection of December 2026](tool-inspection-2026-12.md) and [the tools that were tried](../../tooling/tools/README.md). A status there is a proposal: the owner approved none of them, and no tool has all ten checks of 1.6. `tried` means run on a real task; `read` means read only.

## 6.1 Sources

| Source ID | Source | URL | Type | Verification (3 Dec 2026) | Initial decision | Notes | Proposed now | Version | Licence | Checked |
|---|---|---|---|---|---|---|---|---|---|---|
| ext-ui-ux-pro-max | UI UX Pro Max | <https://github.com/nextlevelbuilder/ui-ux-pro-max-skill> | Skill + data | UNVERIFIED (contents) | TRIAL | Design intelligence (styles, palettes, typography, product patterns, UX rules, stack notes incl. Angular/Three.js/React Native). Advisor, never the design authority. Record commit, license and whether data is embedded or fetched. | TRIAL | 2.15.0 | MIT | read 2026-12-28 |
| ext-ui-skills | UI Skills | <https://www.ui-skills.com/skills> · /skills/frontend | Dynamic catalog | PARTIALLY_VERIFIED | REFERENCE_ONLY (select individual skills) | Catalog changes; never freeze a total. Each selected entry gets its own record. | RESTRICTED | npm `ui-skills` 0.2.4 | MIT for the repo | read 2026-12-28 |
| ext-anthropic-skills | Anthropic Agent Skills | <https://github.com/anthropics/skills> | Skill repo | PARTIALLY_VERIFIED | ADAPT (per skill) | Known: `frontend-design`, `brand-guidelines`, `theme-factory`, `canvas-design`; full inventory at AK3. | RESTRICTED | No release read | No root licence | read 2026-12-28 |
| ext-vercel-agent-skills | Vercel Agent Skills | <https://github.com/vercel-labs/agent-skills> | Skill repo | UNVERIFIED (contents) | REFERENCE_ONLY | Mostly React/Next.js; rules are not transferred to Angular without validation. | REJECTED | head 18e8440 | No licence file found | read 2026-12-28 |
| ext-vercel-skills-cli | Vercel `skills` CLI | <https://github.com/vercel-labs/skills> | CLI | VERIFIED (npm `skills` README lists Claude Code, Codex, Cursor, OpenCode and 50+ agents) | TRIAL (installer only, pinned) | Useful for installing reviewed skills into `.claude/skills` / `.agents/skills`; never installs unreviewed sources. | RESTRICTED | 1.12.2 | MIT | read 2026-12-28 |
| ext-agentskills-spec | Agent Skills specification | <https://agentskills.io/> | Standard | VERIFIED (open standard; donated to the Agentic AI Foundation; `name` + `description` required) | ADOPT (format) | Canonical skill format for `agent-kit/skills/`. | TRIAL | No spec version found | Code Apache-2.0 | read 2026-12-28 |
| ext-juliusbrussee-skills | JuliusBrussee skills | <https://github.com/JuliusBrussee/skills> | Skill repo | UNVERIFIED (individual files) | TRIAL (per skill) | See 6.2. | TRIAL | head eb6acab | MIT | read 2026-12-28 |
| ext-caveman | Caveman | <https://github.com/JuliusBrussee/caveman> | Plugin + skills + optional MCP proxy | PARTIALLY_VERIFIED (install via plugin marketplace; project states zero telemetry) | TRIAL (restricted use) | Internal agent chatter only; never client text, phase summaries, security findings or evidence. The previously documented `caveman telemetry off` / `caveman off routing` commands are UNVERIFIED — remove from setup unless confirmed. | RESTRICTED | v5.1.0 | Apache-2.0 | read 2026-12-28 |
| ext-ponytail | Ponytail | <https://github.com/DietrichGebert/ponytail> | Plugin + skills | VERIFIED (commands `/ponytail`, `/ponytail-review`, `/ponytail-audit`, `/ponytail-debt`, `/ponytail-gain`, `/ponytail-help`; MIT) | TRIAL | Over-engineering review only; never a reason to remove validation, tests, security, accessibility or data-integrity code. Its review covers complexity; correctness/security stay with `ak-review`. | TRIAL | v5.4.0 | MIT | read 2026-12-28 |
| ext-graphify-skill | Graphify skill | PyPI `graphifyy` (official repo per PyPI: `safishamsi/graphify`; blueprint cites `Graphify-Labs/graphify`) | Skill + CLI + hooks | CONTRADICTORY (two repository owners cited) | TRIAL after provenance check | Resolve the canonical repository at AK3 before install. Local graph only. | TRIAL | 0.9.137 | Apache-2.0 | read 2026-12-28 |
| ext-jev-skills | Jev skills (AutoJev ecosystem) | <https://autojev.ai/jev-skills> | Skills | PARTIALLY_VERIFIED (ecosystem is built around TypeSafe's hosted Jev decision model; requires credentials) | DEFER | Conflicts with BR-11 (no API keys for AK-Core) and data-egress policy. | DEFERRED | Not found | Skill files: not found | read 2026-12-28 |

## 6.2 Individual external skills

| Skill | Source | Purpose | Overlaps with | Risk | Initial decision | Proposed now | Version | Licence | Checked |
|---|---|---|---|---|---|---|---|---|---|
| `frontend-design` | ext-anthropic-skills | Distinctive, non-templated UI direction | `creative-art-direction`, `luxury-visual-quality` | Low | ADAPT (principles into AK-Core design skills; Angular translation) | TRIAL | head 719bc4d | Apache-2.0 | read 2026-12-28 |
| `brand-guidelines` | ext-anthropic-skills | Apply a brand consistently | `brand-to-interface-translation` | Low | REFERENCE_ONLY | REJECTED | head 719bc4d | Apache-2.0 | read 2026-12-28 |
| `theme-factory` | ext-anthropic-skills | Generate themes | `design-token-engineering` | Low | REFERENCE_ONLY | REJECTED | head 719bc4d | Apache-2.0 | read 2026-12-28 |
| `canvas-design` | ext-anthropic-skills | Visual/poster art generation | — | Low | DEFER (not in lifecycle) | DEFERRED | head 719bc4d | Apache-2.0 | read 2026-12-28 |
| `caveman` | ext-caveman | Terse agent output | `ak-core-context-budget` | Medium (can hide detail) | TRIAL, restricted | RESTRICTED | v5.1.0 | Apache-2.0 | read 2026-12-28 |
| `caveman-commit`, `caveman-review`, `caveman-help`, `caveman-stats`, `cavecrew` | ext-caveman | Terse commits/reviews, help, token stats | `changelog-release-notes`, `ak-review` | Medium | REFERENCE_ONLY (`caveman-stats` TRIAL for measurement) | RESTRICTED | v5.1.0 | Apache-2.0 | read 2026-12-28 |
| `interface-kit` | ext-juliusbrussee-skills | UI craft: a11y, performance, type, layout, motion | E/F domains | Low | TRIAL (check Angular fit) | DEFERRED | head eb6acab | MIT | read 2026-12-28 |
| `grill-me` | ext-juliusbrussee-skills | Pressure-test a plan with questions | `ak-core-research-guard` | Low | TRIAL (one question at a time; not every task) | TRIAL | head eb6acab | MIT | read 2026-12-28 |
| `loop-factory` | ext-juliusbrussee-skills | Spec → Active → Review → Archive loop | `ak-cycle` | Low | REFERENCE_ONLY (state change is not evidence) | REJECTED | head eb6acab | MIT | read 2026-12-28 |
| `junior-to-senior` | ext-juliusbrussee-skills | Critical review of code/plan | `ak-review` | Low | TRIAL (findings must be reproducible) | TRIAL | head eb6acab | MIT | read 2026-12-28 |
| `deslopify` | ext-juliusbrussee-skills | Remove machine-writing artifacts | `technical-writing` | Medium (meaning drift) | TRIAL (never on legal/requirement text) | TRIAL | head eb6acab | MIT | read 2026-12-28 |
| `context-canary` | ext-juliusbrussee-skills | Warn about context degradation | `ak-core-context-recovery` | Low | TRIAL (does not replace state files) | DEFERRED | head eb6acab | MIT | read 2026-12-28 |
| `last-20-percent` | ext-juliusbrussee-skills | Final-detail review before delivery | `ak-core-completion-review` | Low | TRIAL (never defers security/a11y to the end) | DEFERRED | head eb6acab | MIT | read 2026-12-28 |
| `ponytail`, `ponytail-review`, `ponytail-audit`, `ponytail-debt`, `ponytail-gain`, `ponytail-help` | ext-ponytail | Lean-change mode, complexity review, repo audit, `shortcut:` debt ledger, savings stats, help | `architecture-evolution-review`, `ak-review` | Medium | TRIAL (review/audit/debt only; mode skill not always-on) | TRIAL | v5.4.0 | MIT | read 2026-12-28 |
| `graphify` | ext-graphify-skill | Build/query a code+docs knowledge graph | `dependency-boundary-enforcement` | Medium (indexing scope) | TRIAL (local only) | TRIAL | 0.9.137 | Apache-2.0 | read 2026-12-28 |
| `autojev`, `autojev-task-router`, `autojev-model-router`, `autojev-tool-guard`, `autojev-research-guard`, `autojev-completion-review` | ext-jev-skills | Routing, guards and completion review via Jev | `ak-core-*` routers and guards | High (external decisions, credentials) | DEFER | DEFERRED | Not found | Not found for the skill files | read 2026-12-28 |
| UI UX Pro Max skill | ext-ui-ux-pro-max | Design research and recommendations | E domain | Low | TRIAL | TRIAL | 2.15.0 | MIT | read 2026-12-28 |
| Selected UI Skills entries (accessibility, motion, performance, typography, 3D) | ext-ui-skills | Per-entry guidance | E/F domains | Low | REFERENCE_ONLY until each is recorded | RESTRICTED | Not found | Not found | read 2026-12-28 |
| Vercel `react-*` / `next-*` skills | ext-vercel-agent-skills | React/Next.js practice | S domain | Low | REFERENCE_ONLY (alternative stack only) | REJECTED | head 18e8440 | SKILL.md says MIT for the React ones read | read 2026-12-28 |

---

# Part 7 — Plugin Registry

Sources: `anthropics/claude-plugins-official`, <https://claude.com/marketplace/plugins>, <https://code.claude.com/docs/en/plugins>. Every plugin is inspected as a whole (manifest, skills, agents, hooks, MCP servers, LSP servers, commands, scripts, network calls, telemetry) before `TRIAL`. AK-Core skills and governance win on conflict; namespaced plugin skills never replace AK-Core skills. Note (Claude Code changelog, 2026): plugins placed under `.claude/skills/` load automatically — AK-Core's `guard-paths` therefore blocks unreviewed plugin folders there.

| ID | Plugin | Publisher | Contents (expected) | Purpose in AK-Core | Initial status | Install scope | Removal | Version | Licence | Checked |
|---|---|---|---|---|---|---|---|---|---|---|
| plg-typescript-lsp | `typescript-lsp` | Anthropic official marketplace | LSP server config | Diagnostics after edits, symbol navigation | TRIAL | project | `/plugin uninstall typescript-lsp@claude-plugins-official` (verify) | plugin 1.0.0 | Apache-2.0 | read 2026-12-28 |
| plg-security-guidance | `security-guidance` | Anthropic official | Hook/skill | Secure-coding reminders on edits | RESTRICTED | project | `/plugin uninstall` | 2.0.27 | Apache-2.0 | read 2026-12-28 |
| plg-code-review | `code-review` | Anthropic official | Command/agents | PR review assistance | DEFERRED | project | `/plugin uninstall` | 1.0.1 | Apache-2.0 | read 2026-12-28 |
| plg-frontend-design | `frontend-design` | Anthropic official | Skill | Distinctive UI direction | TRIAL | user | `/plugin uninstall` | 1.1.1 | Apache-2.0 | read 2026-12-28 |
| plg-feature-dev | `feature-dev` and commit/PR helper plugins | Anthropic official | Commands/agents | Feature workflow helpers | PROPOSED | — | — | 1.0.1, 1.0.1 | Apache-2.0 | read 2026-12-28 |
| plg-superpowers | `superpowers` | Community (marketplace listing) | Skills (TDD, debugging, planning, review) | Process discipline | RESTRICTED | user | `/plugin uninstall` | 7.1.0 | MIT | read 2026-12-28 |
| plg-context7 | `context7` | Upstash (marketplace listing) | MCP + skill | Current library docs | DEPRECATED | user | `/plugin uninstall` | marketplace entry at repo c9308d8 | — | read 2026-12-28 |
| plg-caveman | `caveman@caveman` | JuliusBrussee | Skills, hooks, statusline, optional `caveman-shrink` MCP proxy | Terse output | RESTRICTED | user | `claude plugin uninstall caveman@caveman` | 5.1.0 | Apache-2.0 | read 2026-12-28 |
| plg-ponytail | `ponytail@ponytail` | DietrichGebert | 6 skills + mode hook | Complexity review | TRIAL | project | `/plugin uninstall ponytail@ponytail` | 5.4.0 | MIT | read 2026-12-28 |
| plg-21st | 21st.dev Claude Code plugin | 21st.dev | MCP + CLI skills | Component discovery | DEFERRED | user | `/plugin uninstall` | 0.7.1 | — | read 2026-12-28 |
| plg-graphify | Graphify (not a plugin: `graphify install` writes a skill + hooks) | see ext-graphify-skill | Skill, PreToolUse hook on Glob/Grep, CLAUDE.md block | Knowledge graph | TRIAL | project | `graphify claude uninstall` (verify) | 0.9.137 | Apache-2.0 | read 2026-12-28 |
| plg-dash0 | `dash0` (OTel for Claude Code sessions) | Dash0 | Hooks/exporter | Agent session observability | DEFERRED | — | — | 0.1.35 | Apache-2.0 | read 2026-12-28 |

## 7.1 Skills and output style of the agent setup (not plugins)

These files ship with this repository. The skills among them are some of the 47 of 1.7; they are not plugins and not counted in the entries of Parts 3 and 4. "User" means that `tooling/install-agent-setup.sh` copies the file into `~/.claude/`; "project" means that it lies in this repository and in each project copy. Since AK-Core 2.1 four skills that were in the global setup live in the project.

Setup skills that steer a step of the work (not `ak-*` lifecycle skills, so not entries of Part 3):

| Name | Scope | Canonical source | Purpose | Invocation | Status |
|---|---|---|---|---|---|
| `change-request` | project | `tooling/claude/project/skills/change-request/` | Drafts a change request with exact diffs | model | VERIFIED |
| `codex-review` | project | `tooling/claude/project/skills/codex-review/` | Independent Codex review through the adapter | model | VERIFIED |
| `codex-task` | project | `tooling/claude/project/skills/codex-task/` | Isolated Codex implementation task through the adapter | model, when the owner or the plan asks for Codex | VERIFIED |
| `daily-report` | user | `tooling/claude/global/skills/daily-report/` | Work log and daily report; it never sends a message | model; hooks on PostToolUse(Bash) and SessionEnd | IMPLEMENTED |
| `evidence-capture` | project | `tooling/claude/project/skills/evidence-capture/` | Records proof before a claim of done, verified or fixed | model | VERIFIED |

Setup skills that bring knowledge of a field (not entries of Part 4):

| Name | Scope | Canonical source | Purpose | Invocation | Status |
|---|---|---|---|---|---|
| `ak-default-design-system` | project | `tooling/claude/project/skills/ak-default-design-system/` | Applies AK Default to any UI or design work | model | VERIFIED |
| `ak-default-documents` | project | `tooling/claude/project/skills/ak-default-documents/` | Document standards for requirements and project documents | model | VERIFIED |
| `independent-ds-qa` | project | `tooling/claude/project/skills/independent-ds-qa/` | Method for the independent QA of a design system | model | VERIFIED |

The output style `ak-report` (`tooling/claude/global/output-styles/ak-report.md`, same content in `tooling/claude/project/output-styles/`; user and project scope; IMPLEMENTED, `e73400d`) sets the format of replies and reports. It is not an entry kind of Part 1.1, so it has no registry row.

Retire an entry in the repository: delete the source, its line in `tooling/agent-setup.inventory`, and every reference to it (the two hooks of `daily-report` in `tooling/claude/global/settings.baseline.json`; `outputStyle` in that file, in `tooling/claude/project/settings.delta.json` and in `.claude/settings.json`). On the machine, the owner deletes the installed copy and the same references in `~/.claude/settings.json`: `tooling/update-agent-setup.sh` reports such leftovers and never removes them.

---

# Part 8 — MCP Server Registry

Defaults: least privilege, read-only, repository-scoped tokens, known egress, pinned versions (never `@latest`), no secret values in `.mcp.json` (environment references only), local/staging only for data, explicit human approval for any write, deploy or destructive tool. Tool schemas are read from the live server at AK3 and stored in `agent-kit/catalogs/tooling/mcp-servers/<id>.tools.json`; this table records the intended scope.

| ID | Server | Publisher / source | Transport | Intended tools / scope | Auth & secrets | Data egress | Write capability allowed | Initial status | Removal | Version | Licence | Checked |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| mcp-github | GitHub MCP | GitHub (`github/github-mcp-server`; remote `https://api.githubcopilot.com/mcp/`) | Streamable HTTP | Toolsets `repos, issues, pull_requests, actions` in **read-only** mode (`/readonly` URL or `X-MCP-Readonly`); PR creation via `gh` under `ask` permission | Fine-grained PAT or OAuth, repo-scoped, env var | Code/issue metadata to GitHub (already the host) | No (PR create via `gh`; an agent never merges) | DEFERRED | Remove entry; revoke token | v2.4.2 | MIT | read 2026-12-28 |
| mcp-playwright | Playwright MCP | Microsoft (`microsoft/playwright-mcp`) | stdio | Browser automation against `localhost` and staging allowlist | none | Screenshots stay local | No | TRIAL | Remove entry | 0.0.88 | Apache-2.0 | read 2026-12-28 |
| mcp-chrome-devtools | Chrome DevTools MCP | Chrome DevTools team | stdio | Performance traces, console, network | none | local | No | TRIAL | Remove entry | 1.17.0 | BSD-3-Clause | tried 2026-12-28 |
| mcp-context7 | Context7 | Upstash (`upstash/context7`; package `@upstash/context7-mcp`) | stdio (project scope, pinned in `.mcp.json`; the user entry `tooling/claude/global/mcp.user.json` still pins 4.9.14) | Library docs lookup | none (keyless); a key, if ever needed, from the OS keyring at process start | Library names/queries to Context7 | No | TRIAL | Project entry: a person removes it from `.mcp.json` (a protected file). An old user entry: `claude mcp remove --scope user context7` | 4.9.20 | MIT | tried 2026-12-28 |
| mcp-serena | Serena | Oraios (`oraios/serena`; the application is GPL-3.0-or-later, its part SolidLSP is MIT) | stdio | Symbol find/references/replace-body, context `claude-code` (duplicate shell/file tools disabled) | none | local | Code edits within workspace only | TRIAL | Remove entry; `uv tool uninstall serena-agent` | 2.1.0 | GPL-3.0-or-later | read 2026-12-28 |
| mcp-postgres-archived | `@modelcontextprotocol/server-postgres` | MCP reference servers (archived May 2025) | stdio | — | — | — | — | REJECTED | Remove from all configs | 0.6.2 | MIT | read 2026-12-28 |
| mcp-postgres-ro | Maintained read-only PostgreSQL MCP (candidate chosen at AK3) | TBD at AK3 (must be maintained, read-only enforced server-side) | stdio | Schema inspection, `EXPLAIN`, read queries on **local/staging** only | DB role with `default_transaction_read_only = on`, `statement_timeout`, no PII datasets | local | No | TRIAL | Remove entry; drop role | 1.2.0 | PostgreSQL | tried 2026-12-28 |
| mcp-postgres-crystaldba | `postgres-mcp` | Crystal DBA | stdio | Schema and query plans | DB role | local | No | REJECTED: refused, its database layer could not be seen behind its text check | Nothing to remove | 0.4.0 | MIT | tried 2026-12-28 |
| mcp-toolbox | MCP Toolbox | Google | stdio | Database tools | DB credentials | local | No | REJECTED: refused, not read-only by itself | Nothing to remove | 1.21.0 | Apache-2.0 | tried 2026-12-28 |
| mcp-sentry | Sentry MCP | Sentry (`https://mcp.sentry.dev/mcp`) | HTTP (OAuth) | Issues/releases read for one org/project | OAuth | Error data from Sentry to agent | No | PROPOSED | Remove entry | — | — | read 2026-12-28 |
| mcp-cloudflare | Cloudflare MCP servers | Cloudflare | HTTP | DNS/WAF/R2/cache **read**; changes via IaC | Read-only API token | Zone metadata | No | PROPOSED | Remove entry; revoke token | — | — | read 2026-12-28 |
| mcp-graphify | Graphify MCP | see ext-graphify-skill (`graphify-mcp`) | stdio | Query local `graphify-out/graph.json` | none | local (verify) | No | DEFERRED | Remove entry | 0.9.137 | Apache-2.0 | read 2026-12-28 |
| mcp-21st | 21st.dev MCP | 21st.dev (`https://21st.dev/api/mcp`) | HTTP | Component search | API key | Prompts/component queries to 21st.dev | No | DEFERRED | Remove entry | — | — | read 2026-12-28 |
| mcp-jev | Jev MCP | autojev.ai / community servers | stdio/HTTP | Decision tools | TypeSafe/gateway API key | Task text to third party | No | DEFERRED | — | — | — | read 2026-12-28 |
| mcp-filesystem | Filesystem MCP | MCP reference servers | stdio | — | — | — | — | REJECTED | — | 2.6.0 | Apache-2.0 and MIT | read 2026-12-28 |
| mcp-claude-design | Claude Design MCP / `/design-sync` | Anthropic | — | — | — | — | — | DEPRECATED | — | `/design-sync` needs Claude Code >=2.1.329 | — | read 2026-12-28 |
| mcp-caveman-shrink | `caveman-shrink` MCP proxy | JuliusBrussee | stdio | Compress MCP output | none | local | — | REJECTED | — | 2.0.0 in the repository | Apache-2.0 | read 2026-12-28 |

Product MCP server (a capability pack for products built on AK-Core) is a separate concern: `AK-CORE.md` Part 10.

---

# Part 9 — CLI and Engineering Tool Registry

Every tool: exact version pinned in its `agent-kit/catalogs/tooling/*.yaml` entry (`version` field) at AK1; `ak doctor` runs the verification command; removal is the inverse of install. Telemetry is disabled where the tool allows it.

| ID | Role | Install | Verify | Vendor dependency | Data exposure | Credentials / permissions | Initial status | Version | Licence | Checked |
|---|---|---|---|---|---|---|---|---|---|---|
| `git` | Version control. On the machine before this catalog (a baseline), which is no approval of the owner | distro package | `git --version` | all | none | — | TRIAL | 2.98.0 | GPL-2.0 | read 2026-12-28 |
| `gh` | GitHub CLI: issues, PRs, projects, releases, attestations | official apt repo | `gh --version` | GitHub | GitHub | repo-scoped auth | TRIAL | 2.108.0 | MIT | read 2026-12-28 |
| `node` | Runtime — Node.js 24 LTS (decision T1); 26 tested in CI | `fnm` + `.nvmrc` | `node -v` | — | — | — | TRIAL | 24.24.0 LTS | MIT, with bundled third-party terms | read 2026-12-28 |
| `pnpm` | Package manager via Corepack (`packageManager` pinned) | `corepack enable` | `pnpm -v` | npm registry | — | — | TRIAL | 12.31.0 | MIT | read 2026-12-28 |
| `nx` | Monorepo graph, generators, affected tasks (Nx 23.2+ for Angular 22.1) | devDependency | `pnpm nx --version` | — | Nx Cloud only if enabled (off by default) | — | TRIAL | 24.2.1 | MIT | read 2026-12-28 |
| `docker` | Containers, Testcontainers | official Docker apt repo | `docker version` | — | registries | docker group | TRIAL | 29.10.2 | Apache-2.0 | read 2026-12-28 |
| `docker-compose` | Local/staging/prod environments (Compose v2) | Docker plugin | `docker compose version` | — | — | — | TRIAL | 5.8.1 | Apache-2.0 | read 2026-12-28 |
| `python-uv` | Python 3.12+ and `uv` for Serena/Graphify | distro + uv installer | `uv --version` | — | PyPI | — | PROPOSED | uv 0.14.0 | uv: MIT or Apache-2.0 | read 2026-12-28 |
| `claude-code` | Orchestrator CLI (VS Code extension too) | official installer | `claude --version`; `claude doctor` | Anthropic | prompts/code to Anthropic under plan terms | subscription login | TRIAL | 2.1.358 | proprietary | read 2026-12-28 |
| `codex-cli` | Independent reviewer (review mode) / second implementer (task mode), only through `tooling/agents/` adapters (`codex exec`, read-only by default; `--sandbox workspace-write`; `-p ak-review` / `-p ak-task`; `-c approval_policy="never"`; `--output-schema`; `-o`; `--json`; `--full-auto` removed; no MCP server mode since 0.154.0) | official installer | `codex --version` | OpenAI | prompts/code to OpenAI under plan terms | ChatGPT login | TRIAL | 0.180.0 | Apache-2.0 | read 2026-12-28 |
| `grok-cli` (alias: `cursor-cli`) | Optional third implementer: Grok Build, formerly Cursor, CLI `grok` (rename PARTIALLY_VERIFIED 2026-12-07 from an undated cursor.com banner; the date 2026-11-30 and the CLI name are ASSUMPTIONS until a source is recorded; SpaceX agreed to acquire Cursor's parent Anysphere, 16 Jun 2026) | verify at AK3 | verify (`grok --version`) | Grok Build vendor (verify at AK3) | to the Grok Build vendor | plan login | DEFERRED | — | — | read 2026-12-28 |
| `typescript-language-server` | LSP backing `typescript-lsp` plugin | npm global | `typescript-language-server --version` | — | — | — | TRIAL | 6.1.0 with `typescript` 6.0.3 | Apache-2.0 | tried 2026-12-28 |
| `typescript` | TS 6.0.x (Angular 22 constraint); TS 7 `tsc` optional for fast typecheck | devDependency | `pnpm tsc -v` | — | — | — | TRIAL | 6.0.3 | Apache-2.0 | read 2026-12-28 |
| `vitest` | Unit/integration test runner (NestJS 12 default for ESM) | devDependency | `pnpm vitest --version` | — | — | — | TRIAL | 5.1.2 | MIT | read 2026-12-28 |
| `testcontainers` | PostgreSQL/Valkey containers in tests | devDependency | test run | — | image pulls | docker | REJECTED: refused, `compose.yaml` already gives the tests both | 12.2.3 | MIT | tried 2026-12-28 |
| `playwright` | E2E, design QA screenshots, PDF rendering | devDependency + browsers | `pnpm exec playwright --version` | — | — | — | TRIAL | 1.66.1 | Apache-2.0 | read 2026-12-28 |
| `storybook` | Component workshop + interaction tests (Angular) | devDependency | `pnpm storybook --version` | — | telemetry: disable | — | TRIAL | 11.1.0 | MIT | read 2026-12-28 |
| `spectral` | OpenAPI lint with AK-Core ruleset | devDependency | `spectral --version` | — | — | — | DEFERRED: refused for now, found none of three real faults | 6.17.1 | Apache-2.0 | tried 2026-12-28 |
| `oasdiff` | OpenAPI breaking-change detection | release binary / container | `oasdiff --version` | — | — | — | TRIAL | 1.46.0 | Apache-2.0 | tried 2026-12-28 |
| `openapi-to-postman` | Generate Postman collection from OpenAPI | devDependency | script | — | — | — | PROPOSED | 6.5.0 | Apache-2.0 | read 2026-12-28 |
| `newman` | Run Postman journeys in CI | devDependency | `newman --version` | — | — | — | PROPOSED | 6.2.3 | Apache-2.0 | read 2026-12-28 |
| `orval` | Typed API clients + MSW mocks from OpenAPI | devDependency | `orval --version` | — | — | — | REJECTED: refused, a second source of truth for types | 8.56.0 | MIT | tried 2026-12-28 |
| `msw` | Mock Service Worker for contract-driven frontend work | devDependency | test run | — | — | — | REJECTED: refused, `mock.ts` of `ak-slice` is enough | 3.0.13 | MIT | tried 2026-12-28 |
| `k6` | Load/stress/soak | official package | `k6 version` | — | — | — | PROPOSED | 2.4.0 | AGPL-3.0 | read 2026-12-28 |
| `lighthouse-ci` | Web performance budgets | devDependency | `lhci --version` | — | — | — | TRIAL | 0.18.0 | Apache-2.0 | tried 2026-12-28 |
| `axe-core` | Accessibility checks (Playwright/Storybook) | devDependency | test run | — | — | — | TRIAL | 4.14.1 | MPL-2.0 | read 2026-12-28 |
| `stryker` | Mutation testing (StrykerJS) | devDependency | `stryker --version` | — | — | — | PROPOSED | 10.3.0 | Apache-2.0 | read 2026-12-28 |
| `dependency-cruiser` | Dependency rules / cycles fitness functions | devDependency | `depcruise --version` | — | — | — | TRIAL | 18.9.1 | MIT | read 2026-12-28 |
| `semgrep` | SAST | pipx/container | `semgrep --version` | — | metrics: disable (`--metrics=off`) | — | TRIAL | 1.190.0 | engine LGPL-2.1 | read 2026-12-28 |
| `gitleaks` | Secret scanning (pre-commit + CI) | release binary | `gitleaks version` | — | — | — | TRIAL | 8.30.1 | MIT | tried 2026-12-28 |
| `trivy` | Image/dependency vulnerability scanning | official repo | `trivy --version` | — | vuln DB download | — | REJECTED: refused, a second tool for the same work | 0.77.0 | Apache-2.0 | tried 2026-12-28 |
| `grype` | SBOM vulnerability re-scan | release binary | `grype version` | — | vuln DB | — | TRIAL | 0.124.0 | Apache-2.0 | tried 2026-12-28 |
| `syft` | SBOM generation (CycloneDX/SPDX) | release binary | `syft version` | — | — | — | TRIAL | 1.58.0 | Apache-2.0 | tried 2026-12-28 |
| `cosign` | Keyless image signing via GitHub OIDC | release binary | `cosign version` | Sigstore | transparency log | OIDC | PROPOSED | 3.1.7 | Apache-2.0 | read 2026-12-28 |
| `sops-age` | Encrypted configuration | release binaries | `sops --version`; `age --version` | — | — | age keys outside repo | TRIAL | sops 3.13.3 | sops MPL-2.0 | read 2026-12-28 |
| `renovate` | Grouped dependency update PRs | GitHub app/config | config validator | GitHub | — | app install | PROPOSED | 45.56.4 | AGPL-3.0 | read 2026-12-28 |
| `dependabot` | Grouped, weekly pull requests with dependency updates, in a project copy | GitHub configuration file | the first run on GitHub (never seen) | GitHub | GitHub | none | PROPOSED | — | — | — |
| `markdownlint` | Docs lint | devDependency | `markdownlint --version` | — | — | — | TRIAL | markdownlint-cli 0.50.1 | MIT | read 2026-12-28 |
| `ajv-cli` | JSON Schema validation of registries/state files | devDependency | `ajv help` | — | — | — | REJECTED | 5.0.0 | MIT | read 2026-12-28 |
| `pgbackrest-or-walg` | PostgreSQL base backups + WAL archiving (ADR at R2) | package/container | `pgbackrest version` / `wal-g --version` | — | object storage | storage keys | PROPOSED | pgBackRest 2.60.2 | pgBackRest MIT | read 2026-12-28 |
| `valkey` | Cache, rate limits, BullMQ, Socket.IO adapter (decision T5) | container | `valkey-server --version` | — | — | — | TRIAL | 9.2.2 | BSD-3-Clause | read 2026-12-28 |
| `caddy` | Default reverse proxy (TLS, headers) | container | `caddy version` | — | — | — | TRIAL | 2.11.9 | Apache-2.0 | read 2026-12-28 |
| `nginx` | Adapter for Nginx/CloudPanel servers (decision D9) | existing server | `nginx -v` | — | — | — | PROPOSED | 1.31.11 | BSD-2-Clause | read 2026-12-28 |
| `otel-collector` | Telemetry pipeline | container | health endpoint | — | to chosen backend | — | PROPOSED | 0.167.0 | Apache-2.0 | read 2026-12-28 |
| `sentry-cli` | Release/source-map upload | devDependency | `sentry-cli --version` | — | to Sentry | auth token in CI | PROPOSED | npm @sentry/cli 4.9.0 | FSL-1.1 | read 2026-12-28 |
| `eas-cli` | Expo builds/updates | devDependency | `eas --version` | — | to Expo | Expo login | PROPOSED | 28.5.0 | MIT | read 2026-12-28 |
| `maestro` | Mobile E2E | installer | `maestro --version` | — | — | — | PROPOSED | cli-2.14.0 | Apache-2.0 | read 2026-12-28 |
| `serena` | Semantic code tools (see MCP) | `uv tool install` (pinned) | `serena --version` | — | — | — | TRIAL | 2.1.0 | application GPL-3.0-or-later | read 2026-12-28 |
| `graphify` | Knowledge graph CLI (`graphifyy` on PyPI) | `uv tool install graphifyy==<pin>` | `graphify --version` | — | local (verify; vision features may call a model) | — | TRIAL | 0.9.137 | Apache-2.0 | read 2026-12-28 |
| `rtk` | Bash output compression via PreToolUse rewrite (Rust Token Killer; name clash with Rust Type Kit — verify `rtk gain`) | `cargo install --git https://github.com/rtk-ai/rtk` (pinned tag) | `rtk gain` | — | none expected (verify) | rewrites Bash commands | RESTRICTED | 1.4.0 | Apache-2.0 | read 2026-12-28 |
| `autojev` | Local model gateway | desktop app | — | — | provider keys stored locally | — | DEFERRED | — | — | read 2026-12-28 |

---

# Part 10 — Design and Creative Tool Registry

Generated code from any tool passes the Angular design-to-code contract (`AK-CORE.md` Part 16.2): untrusted HTML → isolated security/asset audit → token extraction → component extraction → interaction/state spec → native Angular standalone components with Signals → Angular CDK / `@angular/aria` → Storybook → accessibility tests → visual regression. Prototype scripts are never copied into production.

| Tool | Role | Angular fit | Initial decision | Version | Licence | Checked |
|---|---|---|---|---|---|---|
| Claude Design (inside Claude, as artifacts) | Design production; exports HTML/ZIP | Source of design, not Angular runtime | PROPOSED | — | — | read 2026-12-28 |
| UI UX Pro Max | Design intelligence | Has Angular/Three.js/React Native notes | TRIAL | 2.15.0 | MIT | read 2026-12-28 |
| UI Skills | Skill discovery catalog | Per entry | RESTRICTED | 0.2.4 | MIT | read 2026-12-28 |
| Anthropic frontend-design / brand-guidelines / theme-factory / canvas-design | Design principles | General; translate to Angular | RESTRICTED | commit 719bc4d7 | Apache-2.0 per skill | read 2026-12-28 |
| Vercel Agent Skills | React/Next.js practice | Not Angular | REJECTED | commit 18e8440f | — | read 2026-12-28 |
| 21st.dev (MCP, CLI, plugin) | Component discovery | Mostly React-centric | DEFERRED | magic MCP 0.2.3 | ISC | read 2026-12-28 |
| Storybook | Component workshop, docs, interaction and visual tests | Native Angular support | TRIAL | see Part 9 | see Part 9 | read 2026-12-28 |
| Angular CDK | Overlay, a11y, listbox, menu, dialog, drag-drop, scrolling, layout | Native | TRIAL | 22.3.5 | MIT | read 2026-12-28 |
| Angular Aria (`@angular/aria`) | Headless accessible directives (stable in Angular 22) | Native | REJECTED: refused for listbox and menu, the CDK does the same | 22.3.4 | MIT | tried 2026-12-28 |
| GSAP + ScrollTrigger | Orchestrated/scroll motion | Framework-agnostic; SSR-guarded service | PROPOSED | 3.15.1 | own "no charge" licence, not open source | read 2026-12-28 |
| Lenis | Smooth scrolling (public pages only) | Framework-agnostic | PROPOSED | 1.3.32 | MIT | read 2026-12-28 |
| Three.js | 3D scenes, lazy with static fallback | Framework-agnostic | PROPOSED | r188 | MIT | read 2026-12-28 |
| Three.js WebGPU renderer | WebGPU when verified and justified | Experimental per browser support | DEFERRED | see Three.js | see Three.js | read 2026-12-28 |
| Lottie / Rive | Vector animation | Players for web and Expo | PROPOSED | lottie-web 5.13.0 | MIT | read 2026-12-28 |
| View Transitions API | Route/state transitions | Angular router feature | TRIAL | Angular router 22.3.4 | MIT | read 2026-12-28 |
| Lucide | Icon set (license ISC) | Angular package | TRIAL | @lucide/angular 1.96.0 | ISC | read 2026-12-28 |
| Style Dictionary | DTCG tokens → CSS vars / TS theme | Build tool | TRIAL | 5.8.1 | Apache-2.0 | read 2026-12-28 |
| Tokens Studio | Token editing UI (Figma-oriented) | Not required (no Figma) | RESTRICTED | 2.14.0 | MIT | read 2026-12-28 |
| Google Stitch | Fast design exploration | Not Angular source of truth | RESTRICTED | — | — | read 2026-12-28 |
| Builder.io Generate Code | Code generation incl. Angular | Requires PoC and full review | DEFERRED | — | — | read 2026-12-28 |
| Anima | Design-to-code | Framework/export to verify | DEFERRED | — | — | read 2026-12-28 |
| screenshot-to-code | Screenshot to prototype | Needs conversion | RESTRICTED | commit f2e5bbdd | MIT | read 2026-12-28 |
| v0 | UI generation | React/shadcn-oriented | RESTRICTED | — | — | read 2026-12-28 |
| Onlook | Visual code editing | React-focused | REJECTED | 2.0.2 | Apache-2.0 | read 2026-12-28 |
| Bolt | App prototyping | Output review required | RESTRICTED | — | — | read 2026-12-28 |
| Lovable | Full-stack generation | Output review required | RESTRICTED | — | — | read 2026-12-28 |
| Framer | Website design/publishing | Not an Angular handoff path | REJECTED | — | — | read 2026-12-28 |
| Locofy | Design-to-code | Design-file workflow (Figma) | REJECTED | — | — | read 2026-12-28 |
| Figma | Design tool | — | REJECTED | — | — | read 2026-12-28 |

---

# Part 11 — Agent Role Catalog and Subagents

## 11.1 Roles (operating model) → implementation

Not every role becomes a subagent: several are skills run by the Orchestrator; one is the owner; one is an external agent.

| ID | Role | Responsibility | Implemented as | Write scope | Hard limits |
|---|---|---|---|---|---|
| R01 | Orchestrator / Delivery Lead | State, routing, delegation, phase summaries | Claude Code main session (`ak` skill) | Read all; write ai/, docs; issue tasks | Never approves human gates; never deploys outside CI |
| R02 | Product Analyst | Requirements, questions, traceability | Skills `ak-intake`, `ak-docs-*` in main session | Docs write | No code edits |
| R03 | Project Manager | Plan, dependencies, progress, forecast | Skills `ak-backlog`, `ak-cycle` | Docs/ai write; GitHub issues | No code edits |
| R04 | Solution Architect | Boundaries, ADRs, C4, trade-offs | Subagent `architect` | Read; docs/adr write | No production access |
| R05 | Database Architect | Schema, migrations, access patterns | Subagent `db-architect` | Read; migrations in branch | No non-local DB writes |
| R06 | Design Strategist / Director | Art direction, design system | Skills `ak-brand-intake`, `ak-art-direction` + owner taste | design/, docs/09-design write | No code edits |
| R07 | Page Designer | Page designs in Claude Design | Owner in Claude (Claude Design) using PAGE-MAP prompts | Claude artifacts | External to repo; exports are untrusted data |
| R08 | Design Intake | Export audit, inventories | Subagent `design-intake` | Read; docs write | Never executes prototype scripts outside sandbox |
| R09 | Frontend Implementer | Angular/Expo implementation | Subagent `frontend-builder` (worktree); Codex tasks | Task-scoped code write | No push to main |
| R10 | Backend Implementer | Modules, APIs, jobs | Subagent `backend-builder` (worktree); Codex tasks | Task-scoped code write | No push to main |
| R11 | Mobile/Desktop Engineer | Expo/Electron | `frontend-builder` with J-domain skills | Task-scoped code write | Store submission needs owner |
| R12 | QA / Test Engineer | Tests, adversarial cases, gates | Subagent `test-engineer` | Test write; run tests | Cannot weaken assertions to pass |
| R13 | Debugger / SRE | Root cause, observability, incidents | Skill `ak-debug`/`ak-incident` + `test-engineer` | Read; scoped fix | No production shell |
| R14 | Security Reviewer | Threats, controls, findings | Subagent `security-reviewer` + Codex | Read; scanners | Read-only |
| R15 | Performance Reviewer | Profiles, budgets | Subagent `perf-reviewer` (PROPOSED) | Read; profilers | Read-only |
| R16 | Documentation Keeper | Docs, traceability, state sync | Subagent `doc-keeper` | Docs/ai write | No code edits |
| R17 | Document Reviewer | Cross-document red-team | Subagent `doc-reviewer` (was referenced in AK-CORE 1.0.0 5.8 but undefined — now defined) | Read-only | Read-only |
| R18 | Independent Final Reviewer | Independent verdict on significant work | Codex via `run-codex-review.sh` (Claude reviewer subagent when Codex authored) | Read-only | Never reviews own work |
| R19 | Release Manager | Release records, go/no-go, rollback plan | Subagent `release-manager` | Release metadata; CI trigger | No deploy without owner approval |
| R20 | Owner (human) | Decisions, approvals, taste, credentials | Eng. Abdullah Khaled | All via approval records | Sole approver of human gates |

## 11.2 Subagents (`.claude/agents/*.md`, generated from `agent-kit/catalogs/agents/subagents.yaml`)

| Subagent | Roles | Tools allowed | Tools forbidden | Model guidance | Isolation | Trigger | Output / handoff | Status |
|---|---|---|---|---|---|---|---|---|
| `architect` | R04 | Read, Grep, Glob, WebFetch, WebSearch | Edit outside docs/, Bash write | strongest available | none | "use proactively" for boundaries, ADRs, trade-offs | ADR/RFC draft + handoff record | PLANNED |
| `db-architect` | R05 | Read, Grep, Glob, Bash (read-only DB, migration test) | Writes to non-local DB | strongest | worktree | schema/migration work | ERD, dictionary, review findings | PLANNED |
| `backend-builder` | R10 | Read, Edit, Write, Bash (allowlist) | push, deploy, secrets | default | `isolation: worktree` | one module per task | branch + PR + evidence | PLANNED |
| `frontend-builder` | R09, R11 | Read, Edit, Write, Bash (allowlist), Playwright MCP | push, deploy, secrets | default | `isolation: worktree` | page batch per task | branch + PR + fidelity evidence | PLANNED |
| `test-engineer` | R12, R13 | Read, Edit (tests), Bash (tests) | weakening assertions, editing src outside tests unless assigned | default | worktree | missing/adversarial tests, gates | test report + evidence | PLANNED |
| `security-reviewer` | R14 | Read, Grep, Glob, Bash (scanners) | Edit, Write | strongest | none | "use proactively" before merges touching auth, money, permissions, uploads, AI tools | findings JSON | PLANNED |
| `design-intake` | R08 | Read, Grep, Glob, Bash (Playwright in sandbox) | running export scripts outside sandbox | default | none | exports present | inventories, FRONTEND-PLAN draft | PLANNED |
| `doc-keeper` | R16 | Read, Edit (docs/, ai/) | code edits | fast | none | after merges | doc/state updates | PLANNED |
| `release-manager` | R19 | Read, Bash (`gh`, CI) | ssh, direct server access, deploy without approval | default | none | release stages | release record, GO-NO-GO | PLANNED |
| `doc-reviewer` | R17 | Read, Grep, Glob | Edit, Write | strongest | none | DOCS-REVIEW gate | findings | PROPOSED |
| `perf-reviewer` | R15 | Read, Grep, Bash (profilers, k6, Lighthouse) | Edit | default | none | budgets breached, release | profile + prioritized fixes | PROPOSED |
| `spec-reader` | none (supports R01) | Read, Grep, Glob, Bash | Edit, Write, NotebookEdit | `sonnet` | none | "use proactively" when facts are needed from large specifications, plans, prompts or design-system documents | brief with `file:line` citations | IMPLEMENTED (user scope; source `tooling/claude/global/agents/spec-reader.md`, `e73400d`) |
| `independent-reviewer` | R18 (when Codex wrote the work or cannot run) | Read, Grep, Glob, Bash | Edit, Write, NotebookEdit | `opus` | none | "use proactively" before any merge, gate, release or "done" claim on significant work | findings table, or JSON by the project's findings schema, and a PASS/FAIL line per check | IMPLEMENTED (user scope; source `tooling/claude/global/agents/independent-reviewer.md`, `e73400d`) |
| `codex-dispatcher` | none (routes work to Codex, which fills R18, R09 or R10) | Read, Grep, Glob, Bash | Edit, Write, NotebookEdit; direct `codex exec` | inherit | none; a Codex task gets its own worktree from the adapter | "use proactively" before significant merges, gates and releases, and for isolated implementation tasks | adapter command, exit code, output paths, finding counts by severity | IMPLEMENTED (project scope; source `tooling/claude/project/agents/codex-dispatcher.md`, `d16871a`) |
| `ds-tech-auditor` | none (technical audit of a design system) | Read, Grep, Glob, Bash | Edit, Write, NotebookEdit | inherit | none; builds and QA run in a scratch copy | "use proactively" when a design system, its tokens, cards, platform kits or QA runner change, or before its release | findings in the `independent-reviewer` format and the commands that ran | IMPLEMENTED (project scope; source `tooling/claude/project/agents/ds-tech-auditor.md`, `e73400d`) |
| `ds-design-auditor` | none (visual and UX audit of a design system) | Read, Grep, Glob, Bash | Edit, Write, NotebookEdit | inherit | none; screenshots in a scratch copy | "use proactively" with `ds-tech-auditor` before a design-system release or after component changes | findings in the `independent-reviewer` format | IMPLEMENTED (project scope; source `tooling/claude/project/agents/ds-design-auditor.md`, `e73400d`) |

The last five rows come from the agent setup of AK-PREP and are in use. Their source is the file named in each row until plan task T4.4 creates `agent-kit/catalogs/agents/subagents.yaml`; from then on that file is the only source (`AK-CORE.md` 24.6); "user scope" means `~/.claude/agents/`, not `.claude/agents/`.

Combined subagent descriptions stay under 3,000 tokens (NFR context budget).

## 11.3 Permission matrix (actor × action)

| Actor | Read source | Write source | Run tests | Change DB | Deploy | Secrets |
|---|---|---|---|---|---|---|
| Orchestrator | yes | yes (main session, branches) | yes | local/test only | via CI only, after owner approval | never reads |
| Architect / reviewers | yes | no (docs only for architect) | scanners only | read-only | no | no |
| Implementers (subagents, Codex task) | yes | task-scoped paths in own worktree | yes | migrations in branch; test DB | no | no |
| QA / test-engineer | yes | tests and fixtures | yes | test DB only | no | no |
| Release manager | yes | release metadata | yes | migration pipeline only | triggers CI after approval | CI-scoped tokens only, never visible |
| Owner | yes | yes | yes | per runbook | approves (Claude Code + GitHub Environment) | via secret manager |

## 11.4 Handoff contract (schema `agent-kit/schemas/handoff.schema.json`)

```yaml
task_id: T6.3
parent_task_id: M3
objective: "Implement K14 outbox relay with crash-safe delivery"
owner_role: backend-implementer
reviewer_role: independent-final-reviewer
status: ready          # ready | active | blocked | review | done
source_of_truth: { srs: [FR-061], trd: ["§6"], adr: [ADR-0006] }
scope:
  allowed_paths: ["libs/kernel/backend/jobs/**", "apps/sandbox-worker/**"]
  forbidden_paths: [".env*", "infra/secrets/**", "libs/api-client/**"]
assumptions: []
acceptance_criteria: [ACC-04]
required_tests: [integration, crash-restart]
required_evidence: ["ai/evidence/T6.3/"]
risks: []
open_questions: []
```

Rules: one writer per file set at a time; shared contracts, tokens, lockfile and migrations have a single owner; an integrator (the Orchestrator) merges and runs full validation; delegation counts as done only when the result and its evidence were received and checked.

---

# Part 12 — Host Compatibility Registry

Do not assume identical support across hosts. Each adapter is verified at AK3 and recorded with date and evidence.

| Host | Instructions | Skills path | Rules | Agents | Hooks | MCP | Plugins | AK-Core status |
|---|---|---|---|---|---|---|---|---|
| Claude Code | `CLAUDE.md` (imports `@AGENTS.md`) | `.claude/skills/` | `.claude/rules/*.md` (path-scoped) | `.claude/agents/*.md` | `.claude/settings.json` | `.mcp.json` (project), `~/.claude.json` (user) | marketplaces / `.claude/skills` auto-load | PRIMARY (orchestrator) |
| Codex CLI | `AGENTS.md` | `.agents/skills/` | via AGENTS.md | n/a (Codex runs as a delegated agent) | n/a | `~/.codex/config.toml` (project MCP only for trusted projects) | Codex plugins (verify) | SUPPORTED (reviewer + implementer) |
| Grok Build (formerly Cursor; CLI `grok`) | `AGENTS.md`; Cursor used `.cursor/rules` (verify at AK3) | Cursor used `.cursor/skills/`, `.agents/skills/`, `.claude/skills/` (compat) (verify at AK3) | Cursor used `.cursor/rules/*.mdc` (verify at AK3) | verify | verify | verify | verify | DISABLED until verified (decision D6) |
| OpenCode | `AGENTS.md` | verify (skills support claimed) | via AGENTS.md | verify | plugins | `opencode.json` | npm plugins | OPTIONAL adapter (disabled) |
| Kilo Code | `AGENTS.md` (verify) | verify | verify | verify | verify | verify | verify | OPTIONAL adapter (disabled) |
| Claude (claude.ai) | Project instructions | n/a (Claude skills) | n/a | n/a | n/a | connectors | n/a | Discovery, documents, Claude Design |
| ChatGPT app | n/a | n/a | n/a | n/a | n/a | n/a | n/a | Owner's ad-hoc second opinion only; not programmatic |

Sync rule: canonical `agent-kit/skills/` and `AGENTS.md` are the only hand-edited sources; `ak skills:sync` projects them; CI checks checksums; `ak sync` reports conflicts instead of overwriting local edits.

---

# Part 13 — Machine-Readable Registry Layout and Validation

```text
agent-kit/catalogs/
├── skills/{workflow-skills.yaml, specialist-skills.yaml, external-skill-sources.yaml, host-compatibility.yaml}
├── agents/{role-catalog.yaml, subagents.yaml, handoff-contracts.yaml}
└── tooling/{plugins.yaml, mcp-servers.yaml, mcp-servers/<id>.tools.json, cli-tools.yaml, design-tools.yaml, integration-dependencies.yaml}
agent-kit/schemas/{skill-registry, tool-registry, agent-registry, handoff}.schema.json
```

`tooling/validators/catalog-validate` (CI, every PR) fails when: an ID is duplicated across any registry; a status value is outside its vocabulary; a reference (skill → tool, workflow → specialist, subagent → role) does not resolve; `dependsOn` has a cycle; a tool lacks version/provenance/removal; an entry is `APPROVED` without `verification_evidence`; a specialist ID from the 266-ID baseline (`agent-kit/catalogs/skills/baseline-266.txt`, checksum-locked) is missing without an alias or `REMOVED_WITH_APPROVAL` record; an MCP entry contains a literal secret or `@latest`.

Completeness report produced by `pnpm ak catalog:report`: counts per registry, per status, per priority, per domain; orphaned references; entries due for re-verification (`last_verified_at` older than 90 days).

End of AK-CORE-CATALOG.md
