# Part 3 — Repository Layouts

## 3.1 The AK-Core repository (a template that is copied per project)

AK-Core is distributed as a **template repository**. A project starts as a copy; `ak init` prunes, renames and configures it; `ak sync` later merges newer AK-Core versions from the upstream remote on a branch and runs all gates. The kernel is exercised end to end by internal **sandbox apps** that become the project's apps after `ak init`.

```text
ak-core/
├── README.md                      # entry point
├── STATUS.md  VERSION  CHANGELOG.md  LICENSE  SECURITY.md
├── apps/                          # sandbox-api, sandbox-worker, sandbox-web, sandbox-admin, sandbox-mobile
├── libs/
│   ├── kernel/backend/<slug>/     # NestJS module per kernel module K01–K30, plus platform (Part 8.1)
│   ├── kernel/web/                # CDK/Aria-based UI library, shells, motion, auth, admin pages
│   ├── kernel/mobile/             # Expo UI kit, auth, api, push
│   ├── contracts/<module>/        # shared Zod schemas, branded IDs, error codes, event payloads
│   ├── shared/                    # design-tokens (generated from design/ak-default, 14.4), result, ids, testing utilities
│   └── api-client/                # generated (never edited)
├── agent-kit/                     # assets that agents and tools read
│   ├── skills/                    # canonical skills (workflow/, specialist/, shared/) — Agent Skills format
│   ├── prompts/                   # one file per prompt, generated from AK-Core-Master-Prompt.md
│   ├── catalogs/                  # machine-readable registries (skills, agents, tooling) — AK-CORE-CATALOG Part 13
│   ├── schemas/                   # JSON Schemas (Appendix A)
│   ├── templates/                 # client, business, product, requirements, technical, architecture, design, quality
│   ├── markets/                   # market profiles eg, sa, ae, eu, uk (Part 20)
│   └── evals/                     # evaluation sets
├── tooling/
│   ├── ak-cli/                    # ak init | enable | disable | doctor | gate | state | approve | sync | skills:sync | catalog:* | g …
│   ├── nx-ak/                     # Nx generators: module, entity, page, skill, adr, rfc, prune, rename
│   ├── validators/                # schemas, traceability, catalog, page catalog, drift, forbidden words; check-references.mjs, inventory.mjs, check-agent-setup.sh (AC-01..AC-09 probes)
│   ├── claude/                    # canonical Claude Code setup: global/ (L0, installed to ~/.claude: CLAUDE.md, settings baseline, output style, generic agents/skills/hooks, plugin pins, user MCP) · project/ (L1 canonical copies for .claude/, applied only through an approved CR) · claudeai/ (claude.ai skills)
│   ├── codex/                     # canonical Codex setup: interactive config.toml, profiles ak-review, ak-task, research (<name>.config.toml), global AGENTS.md, rules/ (execpolicy)
│   ├── backup-agent-setup.sh      # verified encrypted backup of the agent setup in a home; prints the move-aside and undo commands, never runs them (CR-SD-06)
│   ├── install-agent-setup.sh     # fresh-only installer of tooling/claude/global and tooling/codex/ (absent destinations or empty directories only; --dry-run, --with-codex)
│   ├── page-map-builder/          # PAGE-CATALOG.yaml → PAGE-MAP.html
│   ├── doc-builder/               # client content model → PDF + DOCX
│   ├── design-qa/                 # export ingest, screenshot matrix, axe, tokens, scorecard
│   ├── agents/                    # Codex adapters (+ optional host adapters, disabled by default)
│   ├── context/                   # context-engineering tools setup + measurement (Part 24.12)
│   └── metrics/                   # flow, DORA, Monte Carlo
├── governance/                    # principles, gate definitions (gates/*.yaml), DoD, exceptions register
├── infra/                         # docker, caddy, nginx (adapter), scripts (deploy, backup, restore), cloudflare, observability
├── design/
│   ├── ak-default/                # AK Default design system: the single source of truth (14.1, 14.10)
│   │   └── guides/<Platform>/     # generated 00_Guide files per platform (14.6.1)
│   ├── brand/  inbox/  reviews/   # brand assets (14.2), export intake (15.7), Design QA reports (14.9)
│   ├── claude-design/             # Claude Design exports per platform (14.6)
│   └── approved/<date>/           # approved design snapshots with manifest and checksums (14.9, 14.11)
├── docs/
│   ├── spec/                      # AK-CORE.md (index), AK-CORE-BRS, -PRD, -SRS, -TRD, -CATALOG, Master Implementation Plan, Master Prompt
│   │   └── core/                  # the text of AK-CORE.md by Part: part-00-… to part-29-…, appendix-a-… to appendix-g-…
│   ├── change-requests/           # one file per change request, with INDEX.md
│   ├── adr/                       # architecture decision records (Part 0.2)
│   ├── research/                  # R&D decisions and reports; not normative; `ak init` removes it
│   └── handoffs/                  # history; `ak init` removes it
├── ai/                            # state, evidence, reviews (25.1); prep/ is the record of AK-PREP
├── .claude/                       # settings.json, rules/, agents/, hooks/, output-styles/, skills/ (generated)
├── .agents/skills/                # generated projection for Codex and other Agent-Skills hosts
├── .mcp.json  CLAUDE.md  AGENTS.md
├── .github/workflows/             # pr, main, nightly, release, ak-core-release
└── ak.modules.yaml  nx.json  pnpm-workspace.yaml  package.json  .nvmrc  renovate.json
```

The root has at most nine visible folders: the ones above. A new asset goes into one of them; a tenth folder needs a change request. `CLAUDE.md` and `AGENTS.md` are names of live instruction files only; a template of one carries another name (`CLAUDE.global.md`, `AGENTS.global.md` under `tooling/`).

Capability packs (Part 10) are not pre-built in 1.0: the first project that needs a pack builds it inside the project following the module contract, then it is harvested into AK-Core.

## 3.2 Every project generated by AK-Core

```text
<project>/
├── apps/
│   ├── api/                       # NestJS backend (modular monolith)
│   ├── worker/                    # NestJS standalone app for BullMQ workers and schedulers
│   ├── web/                       # Angular public website (SSR/SSG hybrid)
│   ├── admin/                     # Angular admin dashboard (CSR)
│   └── mobile/                    # Expo app (only when the APP platform is in scope)
├── libs/
│   ├── kernel/                    # enabled kernel modules (backend, web, mobile, shared)
│   ├── domain/<context>/          # project-specific bounded contexts
│   ├── contracts/                 # shared Zod schemas, branded IDs, error codes, event payloads
│   ├── api-client/                # generated typed API clients (never edited by hand)
│   ├── ui/                        # design system implementation (web)
│   └── ui-native/                 # design system implementation (mobile)
├── infra/
│   ├── docker/                    # Dockerfiles, compose files per environment
│   ├── caddy/                     # reverse proxy config
│   ├── scripts/                   # deploy, backup, restore, rotate
│   └── cloudflare/                # DNS, WAF, cache rules as code
├── design/
│   ├── ak-default/                # the design system: its source, build and checks, changed by the project
│   ├── brand/                     # logo, colors, fonts, references (owner input)
│   ├── claude-design/             # exported HTML from Claude Design (Part 14.6)
│   │   ├── Web/  APP/  Admin/
│   ├── reviews/                   # design QA reports and screenshots
│   └── approved/                  # frozen snapshot of approved exports
├── docs/
│   ├── 00-ak-core/                # pinned AK-Core version and local exceptions; adr/ (inherited decisions), page-example/ (one worked page)
│   ├── 01-client/                 # proposal content, built PDF/DOCX, signed copy
│   ├── 02-business/BRS.md
│   ├── 03-product/PRD.md
│   ├── 04-requirements/SRS.md  TRACEABILITY.md
│   ├── 05-technical/TRD.md
│   ├── 06-architecture/           # arc42 sections, C4 diagrams, adr/
│   ├── 07-data/                   # ERD, data dictionary, migration log, DATA-FREEZE.md
│   ├── 08-api/                    # openapi.yaml, postman/, API guide, changelog
│   ├── 09-design/                 # BRAND-BRIEF, ART-DIRECTION, PAGE-CATALOG.yaml, PAGE-MAP.html
│   ├── 10-frontend/FRONTEND-PLAN.md
│   ├── 11-security/               # threat model, authz matrix, data classification
│   ├── 12-quality/                # test strategy, test reports, release checklists
│   ├── 13-operations/             # runbooks, deploy, backup/restore, incident playbooks
│   ├── 14-releases/               # release notes, go/no-go records
│   ├── 15-plan/                   # the plan of the project and its task graph
│   └── standards/                 # how to write documents, code and page maps
├── ai/
│   ├── INTAKE.md  PROJECT-CONTEXT.md  CURRENT-STATE.md  PROGRESS.json
│   ├── PLAN.md  TODO.md  OPEN-QUESTIONS.md  ASSUMPTIONS.md  RISKS.md
│   ├── APPROVALS.md  DECISIONS-INDEX.md  HANDOFF.md  LESSONS.md
│   ├── evidence/                  # one JSON/MD record per verification
│   ├── reviews/                   # Codex and subagent review reports
│   ├── approvals/  conflicts/  handoffs/  recovery/   # see Part 25.1
│   └── runs/                      # logs of delegated Codex/Grok Build runs
├── tooling/                       # what the agents and checks run: agents/, claude/ (source of the skills), code-rules/,
│                                  # debug-kit/, eslint/, patterns/, review/, session/, validators/, waves/
├── scripts/                       # commands of the project: app/, docs/, plan/, report/
├── agent-kit/                     # prompt and schema of the independent review
├── private/                       # client material; Git ignores its content
├── .claude/  .codex/  .githooks/  CLAUDE.md  AGENTS.md
├── ak.modules.yaml                # enabled kernel modules and packs (Part 9)
├── .github/workflows/
└── README.md  SECURITY.md  CHANGELOG.md
```

Rule: generators create only what enabled modules need. Empty placeholder documents are forbidden ("documentation deadwood").

---
