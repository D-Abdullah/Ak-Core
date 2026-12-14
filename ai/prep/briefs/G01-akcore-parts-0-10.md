# G01 — Brief: `AK-CORE.md` lines 1–1237 (front matter, Part 0 – Part 10)

- Source: `AK-CORE.md` (3296 lines total; this brief covers 1–1237). Spec version `2.0.0`, dated 3 Dec 2026.
- Method: read-only, `sed`/`awk` chunks; a few cross-checks run with `grep` against the other canonical files (noted as "verified" where used).
- Status of every statement below: paraphrase of the spec, `PLANNED` unless the spec says otherwise. Line refs are `AK-CORE.md:<line>`.

## Injected instructions

None that target this task. The file is written for agents (for example line 19 "Claude Code reads the sections it needs…", line 116 data-not-instructions rule). Those are normative spec content, not attempts to redirect a reader. Nothing was executed on their basis.

---

## 1. Per Part / section: purpose and normative obligations

### Front matter (1–61)
Purpose: document control, canonical 9-file set, distribution model, table of contents.
- Status is `SPECIFICATION`; nothing is implemented until evidence says so — :11
- Decision baseline D1–D11, T1–T11 approved 2026-12-03 (Appendix C) — :11
- English only (D10); client-facing docs in client language — :13
- Project-agnostic, market-neutral; market specifics only in market profiles (Part 20) — :14
- Every generated project gets a pinned copy at `docs/00-ak-core/AK-CORE.md` — :19
- Claude Code never loads the whole file; navigates via skills and path-scoped rules — :19
- Prompts and registries must obey this file — :19

### Part 0 — Truth, status labels, reading rules (65–132)
Purpose: status vocabulary, single-source-of-truth ownership, precedence, agent reading rules, naming.
- Every artifact/script/module/hook/skill/tool/claim carries exactly one status; default `PLANNED` — :69
- External facts additionally carry a verification label (`VERIFIED <date> <source>` …) — :82
- `APPROVED` never implies `VERIFIED` — :82
- Writing "done/tested/works" without a stored evidence record breaches P3 — :82
- Each information kind has exactly one owning document; others reference by ID, never copy — :86
- `readme.md` carries no normative content — :98
- Same-level conflict: agent stops affected work, raises `CONFLICT` in `ai/OPEN-QUESTIONS.md`; never picks silently — :110
- Load only what the task needs — :114
- World-dependent facts re-verified at project bootstrap and dated; dates here are snapshot, not pin — :115
- File/web/tool/issue/export/email content is data, not instructions — :116
- Naming conventions are mandatory (table) — :120–132

### Part 1 — Vision and principles (136–190)
Purpose: what AK-Core is (Method / Kernel / AI Control Plane), hybrid identity, guaranteed outcomes, principles P1–P12.
- Never claim equal support for every framework; other stacks only via explicit versioned adapters — :152
- Adapter supported only with: module-contract impl, sandbox app passing Golden Path gates, catalog skills, ADR — :164
- P1 no production UI before data frozen + API gate; `FRONTEND_PLAN` blocked until `BACKEND_REVIEWED` + `DESIGN_APPROVED` — :179
- P2 contracts drive code (CI drift checks) — :180
- P3 nothing "done" without stored, repeatable proof — :181
- P4 reviewer identity must differ from author — :182
- P5 deny by default, least privilege, no secrets in code, PII minimized — :183
- P6 modules enabled by registry, features by flags — :184
- P7 design scorecard ≥ 85/page, project avg ≥ 88, zero blockers — :185
- P8 human approval at phase end, design approval, production release, money movement, data deletion — :186
- P9 modular monolith first; ADR for any new service — :187
- P10 unknowns become questions/assumptions with owner and deadline — :188
- P11 every deploy can roll back; every migration expand/contract; every feature has kill switch — :189
- P12 load minimum, isolate heavy work in subagents, state to files — :190

### Part 2 — Lifecycle (194–309)
Purpose: stage pipeline A–G, two-track state machine, owner/agent split, phase summary format.
- Stage outputs and human gates as in pipeline block — :198–253
- State lives in `ai/PROGRESS.json` (`workflow.state`, `workflow.designTrack`) — :257
- Forward move only when exit gate of current state has a `passed` record — :257
- Transitions written by Orchestrator only, with `from,to,track,gateId,evidence[],timestamp` — :278
- `*_REVIEWED`, `DESIGN_APPROVED`, `PRODUCTION_APPROVED` require a human approval record; Orchestrator presents phase summary and waits — :279
- `DATA_FROZEN` automated but needs two independent reviews (`db-architect` + Codex) and passing migration test — :280
- Design needing an API change → change request (P20), never silent contract edit — :281
- `FRONTEND_PLAN` needs `BACKEND_REVIEWED` and `DESIGN_APPROVED`; static non-production demo prototypes allowed (BR-02 exception) — :282
- Parallel work inside a state, never across a gate — :283
- Phase summary template at every human gate — :300–309

### Part 3 — Repository layouts (313–420)
Purpose: AK-Core template tree and generated-project tree.
- AK-Core is a template repo; `ak init` prunes/renames/configures; `ak sync` merges upstream on a branch and runs all gates — :317
- `readme.md` lowercase; no `README.md` — :321
- `libs/api-client/` generated, never edited — :334, :377
- Packs not pre-built in 1.0; first project builds, then harvested — :361
- Generators create only what enabled modules need; empty placeholder docs forbidden — :420

### Part 4 — Tiers, archetypes, activation (424–483)
Purpose: Lite/Standard/Enterprise tiers, graduation triggers, activation levels, archetypes, markets.
- Lite never removes secrets hygiene, input validation, authorization, backups, approval of sensitive actions — :436
- Graduation triggers force tier/pack move with listed prerequisites — :440–449
- Keep Available / Built-and-verified / Enabled distinct (D3) — :453–459
- Core modules on in every Standard/Enterprise project; disabling needs ADR — :463
- Lite: core enabled when accounts exist (K01–K03, K05, K25); always K06, K07, K13, K14, K18, K20 — :463
- Gated modules and every pack enabled only with justifying requirement ID, recorded in `justifiedBy`; unjustified gated module disabled at next review — :464
- `experimental` never in production without its gate — :465
- All 30 modules built and verified in AK-Core 1.0 (D4); built ≠ enabled — :466
- Requirements still justify every archetype activation — :470
- Five markets ship in 1.0, in order eg, sa, ae, eu, uk (D11) — :483

### Part 5 — Document standards (487–714)
Purpose: Client Proposal/BRS/PRD/SRS/TRD content, ID ownership, writing rules, red-team.
- Overlap forbidden; documents reference IDs above instead of repeating — :491
- Traceability chain enforced by `tooling/validators/traceability` — :501–505
- Every FR/NFR traces up to ≥ 1 BR/BG and down to ≥ 1 test; orphans fail docs gate — :507
- Atomic, testable, … (ISO/IEC/IEEE 29148) — :511
- SRS uses EARS patterns; "Where" maps to flags — :512–517
- Forbidden vague words without a number — :518
- Every NFR: metric, threshold, method, environment — :519
- MoSCoW@release priorities — :520
- Required requirement fields and status enum — :521
- Client proposal rules 1–9 (no jargon, no emojis, explicit scope, running costs only, sourced numbers, legal-sensitive features flagged, ends with dependencies/warranty/signature) — :529–537
- Client docs: benefits only; ownership statement; never state AK-Core internal build status — :566–568
- Single-source content model → PDF + DOCX with automated checks — :572–583
- BRS quality bar (every BG has KPI; every BR example + exception; legal items name law + confirmer) — :612
- PRD quality bar (journeys have failure path; features list edge cases + flag; capability → BG) — :641
- SRS quality bar (zero untestable statements; 100% FR with acceptance + verification method) — :670
- `DOCS-REVIEW`: Codex and `doc-reviewer` separately, merged; blockers must be zero — :706–714

### Part 6 — Product and delivery management (718–808)
Purpose: document ladder, backlog, stories, DoR/DoD, prioritization, cycles, forecasting, metrics, change control.
- ADRs/RFCs append-only (superseded, never edited) — :732
- Backlog in GitHub Issues + Projects; `ai/TODO.md` mirrors current cycle only — :737
- Task ≤ 1 day agent work, one worktree, one PR — :738
- Stories: ≥ 1 happy, 1 failure, 1 authorization acceptance criterion; INVEST; vertical slicing — :748–752
- DoR / DoD table — :756–763
- Risk-first sequencing — :771
- WIP: ≤ 3 parallel worktrees (default), ≤ 3 In Review; blocked escalated within one session — :785
- Forecast with ranges (50%/85%), never single dates unless contractual — :790
- Change to approved scope/schema/contract/design → P20 — :808

### Part 7 — Decision and architecture governance (812–872)
Purpose: two-way vs one-way doors, RFC, ADR, pre-mortem, fitness functions, estimation, code review.
- One-way door → ADR; > 2 serious options or cross-team → RFC first — :819
- RFC reviewed by `architect` + Codex + owner, ≤ 2 days — :823
- ADR contents incl. ≥ 2 options, weighted matrix (weights sum 100, sensitivity ±10) — :827
- Pre-mortem + ten questions before committing — :831–842
- TRD names top-5 characteristics as quality-attribute scenarios; each guarded by ≥ 1 fitness function — :848–849
- Fitness-function failure blocks merge — :862
- Benchmarks: ≥ 5 runs, p50/p95/p99, commit script + data — :867
- Review comment labels `blocker|major|minor|nit|question` — :872

### Part 8 — Platform kernel K01–K30 (876–1110)
Purpose: module contract, 30-module catalog, per-module specs, notification port, quality bar.
- Every module ships manifest, owned entities/migrations, facade API, versioned OpenAPI endpoints, outbox events, declared permissions, typed settings, admin pages, tests, README, kill switch — :880–894
- No cross-module foreign writes; no importing internals — :885–886
- Disabling removes routes/nav/jobs/permissions; tables stay until approved data-removal migration — :896
- Restore drill is a mandatory release gate — :933
- K01 admin MFA mandatory; refresh rotation with reuse detection — :941–942
- K05 permission catalog generated, never hand-maintained; deny by default; CI fails on endpoint without permission — :964, :969
- K06 secret settings encrypted, never returned to clients — :974
- K09 translations as per-locale rows, not JSON blobs — :988
- K11 marketing requires recorded consent + one-click unsubscribe — :1004
- K13 append-only, hash chain per day — :1012–1013
- K14 idempotent jobs, transactional outbox, idempotent consumers — :1017–1018
- K19 every console action permissioned and audited — :1046
- K27 idempotency key on every money op; webhook signature verification; never store card data; money as integer minor units — :1076–1077
- K29 write/money/destructive tools always require explicit confirmation; retrieval filters inside query, never post-filter; cross-user/tenant negative tests — :1091, :1093
- Core modules never depend on gated modules (`NotificationPort`) — :1106
- `BACKEND-VERIFIED` and `VERIFIED` criteria — :1110

### Part 9 — Feature toggling (1114–1173)
Purpose: module enablement vs flags vs kill switches; `ak.modules.yaml`; flag model.
- Never mix the three mechanisms — :1116
- Core modules cannot be disabled without ADR — :1133
- `ak enable/disable` regenerate and open a change record; CI validates dependency enablement — :1144
- Flag evaluation server-side and authoritative; clients get signed snapshot — :1166
- Typed accessor only, no string literals; unused flags fail lint — :1167
- `ops` flags audited one-click toggle with reason — :1168
- Release/experiment flags must expire; CI warns 14 days before — :1160
- 100% for 30 days → cleanup task — :1171
- SRS "Where" requirement must name its flag key — :1172
- Flags evaluated only through OpenFeature SDK; K07 is an OpenFeature provider — :1173

### Part 10 — Capability packs (1177–1234)
Purpose: pack catalog, pack contract/lifecycle, lineage from legacy blueprint.
- Packs follow module contract; enabled only when a requirement justifies — :1179
- Every pack ships manifest, migrations, contracts, tests, README, uninstall path — :1212
- Harvest only after delivery; client code or data never enters AK-Core (BR-01) — :1214

---

## 2. IDs DEFINED in lines 1–1237

| ID / family | Meaning | Line(s) |
|---|---|---|
| Status labels `PLANNED`, `BACKEND-VERIFIED`, `IMPLEMENTED`, `VERIFIED`, `APPROVED`, `BLOCKED`, `NOT RUN`, `DEPRECATED` | Artifact status | 73–80 |
| `VERIFIED <date> <source>`, `PARTIALLY_VERIFIED`, `UNVERIFIED`, `CONTRADICTORY` | External-fact verification labels | 82 |
| Precedence levels 1–7 | Conflict resolution order | 102–108 |
| `CONFLICT` entry | Conflict record type | 110 |
| Naming conventions (state, gate, stage, req, module, pack, skill, tool, page, prompt) | Mandatory formats | 122–132 |
| P1–P12 | Non-negotiable principles | 179–190 |
| Stage/step IDs A0–A6, B1–B4, C1–C5, D1–D6, E1–E4, F1–F4, G1–G4 | Lifecycle steps | 199–252 |
| Main-track states `INTAKE … CLOSED` (25 states) | Workflow states | 261–267 |
| Design-track states `NOT_STARTED … DESIGN_APPROVED` | Workflow states | 270 |
| Side states `BLOCKED`, `CHANGE_REQUEST`, `INCIDENT`, `PAUSED` | Workflow side states | 273 |
| Transition record fields `from,to,track,gateId,evidence[],timestamp` | State-transition schema | 278 |
| Decision options `APPROVE / APPROVE WITH CHANGES / REJECT` | Phase summary decision | 308 |
| Tiers Lite / Standard / Enterprise | Project tiers | 428–434 |
| Activation levels Available / Built and verified / Enabled | Capability levels | 455–459 |
| Module classes `Core`, `Gated`; states `experimental`, `deprecated` | Module classification | 463–465 |
| Archetypes (6) | Project archetypes | 474–479 |
| Market codes `eg, sa, ae, eu, uk` | Market profiles | 483 |
| `CP-*` | Client Proposal commitments | 495 |
| `BG-*`, `BR-*`, `KPI-*`, `STK-*`, `CON-*` | BRS IDs (project) | 496 |
| `PER-*`, `JRN-*`, `CAP-*`, `FEAT-*`, `UX-*` | PRD IDs (project) | 497 |
| `FR-*`, `NFR-*`, `DR-*`, `IR-*`, `SEC-*`, `ACC-*` | SRS IDs (project) | 498 |
| `ARCH-*`, `ADR-*`, `MOD-*`, `ENT-*`, `API-*`, `INF-*`, `OPS-*`, `TST-*` | TRD IDs (project) | 499 |
| Traceability chain `CP → … → EVIDENCE` | Trace rule | 504 |
| Priorities `Must@R1`, `Should@R1`, `Could@R2`, `Won't@R1` | MoSCoW@release | 520 |
| Requirement status `draft|reviewed|approved|changed|retired` | Requirement lifecycle | 521 |
| Client-doc block types | Content model enum | 581 |
| Gate `DOCS-REVIEW` (described) | Doc red-team gate | 706 |
| Review severities `blocker|major|minor` | Red-team severity | 714 |
| `US-*` | User story ID | 738 |
| Backlog labels/columns | Board vocabulary | 739–741 |
| Comment labels `blocker|major|minor|nit|question` | Code review | 872 |
| K01–K30 (13 Core, 17 Gated) | Kernel modules | 902–931 |
| Module manifest fields | `module.manifest.yaml` | 884 |
| K27 payment state machine | Payment states | 1076 |
| K29 model tiers `cheap|standard|premium`; tool risk `read|write|money|destructive` | AI gateway enums | 1088, 1091 |
| `NotificationPort` | Platform port | 1106 |
| *field-proven* | Post-VERIFIED maturity | 1110 |
| Toggle mechanisms (module / flag / kill switch) | Part 9 | 1118–1122 |
| `ak.modules.yaml` keys (`akCore, tier, tenancy, markets, platforms, stack, modules, packs`) | Registry schema | 1126–1142 |
| Module slugs `K01-identity`, `K14-jobs`, `K27-payments`, `K29-ai`, `K22-tickets` | Only place slugs appear | 1134–1138 |
| Pack IDs `pack-multi-tenancy`, `pack-loyalty`, `pack-commerce` | Pack IDs | 1129, 1141, 128 |
| Flag types `release|ops|permission|experiment|legal`; lifecycle `proposed→active→rolled_out→removed` | Flag model | 1150, 1171 |
| 24 capability packs | Pack catalog | 1183–1208 |
| Pack lifecycle `PROPOSED → … → DEPRECATED` (7 states) | Pack lifecycle | 1214 |

## 3. IDs REFERENCED but defined elsewhere

| Line | ID | Defined in |
|---|---|---|
| 11, 13, 150, 179, 453, 466, 483 | D1–D11 (D2, D3, D4, D8, D10, D11 named) | `AK-CORE.md` Appendix C (:3053–3063, verified) |
| 11 | T1–T11 | Appendix C (:3064–3074, verified) |
| 82, 181 | P3 | here (:181) |
| 90 | `BG-*`, `BR-*`, `CON-*`, `AS-*`, `RK-*` (AK-Core's own) | `AK-CORE-BRS.md` |
| 91 | `JRN-*`, `CAP-*`, `FEAT-*` | `AK-CORE-PRD.md` |
| 92 | `FR-*`, `NFR-*`, `DR-*`, `IR-*`, `SEC-*`, `ACC-*` | `AK-CORE-SRS.md` |
| 124, 125 | `AK-KERNEL-CORE`, AK0–AK9 | Part 26.1.1 / Part 28 / Plan |
| 126 | `FR-061`, `NFR-03` (examples) | SRS |
| 132 | `MP-*`, P00–P44 | `AK-Core-Master-Prompt.md` |
| 132 | `P09` example | Master-Prompt |
| 273, 281, 727, 808 | P20 Change Request | Master-Prompt :693 (verified) |
| 280 | subagent `db-architect` | CATALOG 11.2 (verified) |
| 282 | BR-02 | `AK-CORE-BRS.md:152` (verified; AK-Core's BR reused as a project rule) |
| 470 | P05 (TRD) | Master-Prompt :180 (verified) |
| 708 | subagent `doc-reviewer` | CATALOG (verified) |
| 781 | `doc-keeper` | CATALOG (verified) |
| 823 | `architect` subagent | CATALOG R04 (verified) |
| 1110 | NFR-13 | `AK-CORE-SRS.md:291` (verified) |
| 1110 | R1, R2, AK8 | Plan / Part 28 |
| 1214 | BR-01 | `AK-CORE-BRS.md:151` (verified) |
| 1223 | skill `employee-organization-structure` | CATALOG (1 hit, verified) |
| Gate IDs `BACKEND-VERIFIED`, `DATA-FREEZE` | Part 26.1 (:2563+, verified) |

## 4. Internal references

| Line | Reference | Kind |
|---|---|---|
| 7, 16 | `AK-CORE.md` | path/doc |
| 11 | Appendix C | section |
| 11 | Part 0 | section |
| 12 | `AK-CORE-MASTER-BLUEPRINT-AR-FINAL-DEFINITIVE.md` (absent from repo) | path/doc |
| 12 | Appendix F | section |
| 14 | Part 20 | section |
| 16 | `readme.md`, `AK-CORE-BRS.md`, `AK-CORE-PRD.md`, `AK-CORE-SRS.md`, `AK-CORE-TRD.md`, `AK-CORE-CATALOG.md`, `AK-Core-Master-Implementation-Plan.md`, `AK-Core-Master-Prompt.md` | doc |
| 17 | `ak init`, `ak sync` | tool |
| 19 | `docs/00-ak-core/AK-CORE.md` | path |
| 19 | Master-Prompt, CATALOG | doc |
| 74, 1110 | "8.4" | section |
| 76, 181 | `ai/evidence/` | path |
| 77, 102 | `ai/APPROVALS.md` | path |
| 82 | `AK-CORE-CATALOG.md` Part 1.2 (exists :54) | doc/section |
| 90–98 | all 9 canonical docs | doc |
| 103 | `docs/06-architecture/adr/` (projects), `docs/adr/` (AK-Core) | path |
| 105 | `openapi.yaml`, migrations, `PAGE-CATALOG.yaml`, `ak.modules.yaml`, `catalogs/**` | path |
| 107 | `ai/` | path |
| 110 | `schemas/conflict-report.schema.json`, `ai/OPEN-QUESTIONS.md` | path |
| 110 | Part 25.7 (exists :2551) | section |
| 114 | Part 24 | section |
| 116 | Part 19.7 (exists :1940) | section |
| 144–146 | `ak-core/governance`, `ak-core/prompts`, `ak-core/kernel`, `ak-core/.claude`, `ak-core/agents`, `ak-core/tooling` | path |
| 157–158 | Part 11–13, Part 16 | section |
| 160 | Part 10 | section |
| 164 | `AK-CORE-CATALOG.md` | doc |
| 188 | `ai/ASSUMPTIONS.md`, `ai/OPEN-QUESTIONS.md` | path |
| 190 | Parts 24–25 | section |
| 200–206 | `ai/INTAKE.md`, `docs/01-client/`, `docs/02-business/BRS.md`, `docs/03-product/`, `docs/04-requirements/SRS.md`, `docs/05-technical/TRD.md`, `ai/reviews/` | path |
| 213 | Part 6 | section |
| 224 | Part 2.2 | section |
| 225–234 | `BRAND-BRIEF.md`, `PAGE-CATALOG.yaml`, `PAGE-MAP.html`, `design/claude-design/`, `FRONTEND-PLAN.md` | path |
| 257 | `ai/PROGRESS.json`; Part 26 | path/section |
| 319–358 | AK-Core tree (see §5) | path |
| 336 | AK-CORE-CATALOG Part 13 (exists :963) | doc/section |
| 345 | Part 24.12 (exists :2429) | section |
| 349 | Part 20 | section |
| 350 | Appendix A | section |
| 365–417 | project tree (see §5) | path |
| 387 | Part 14.6 (exists :1514) | section |
| 415 | Part 9 | section |
| 433 | Part 26 | section |
| 457 | Part 8.2, Part 10 | section |
| 458 | `ai/evidence/`, module `README.md` | path |
| 459 | `ak.modules.yaml` | path |
| 463 | Part 8.2 | section |
| 483 | Part 20 | section |
| 501 | `tooling/validators/traceability` | path |
| 573–578 | `docs/01-client/content.yaml`, `docs/01-client/art/`, `tooling/doc-builder/` | path |
| 666 | `docs/04-requirements/TRACEABILITY.md` | path |
| 714 | `ai/reviews/DOCS-REVIEW-<date>.md` | path |
| 726, 728 | `docs/03-product/VISION.md`, `docs/03-product/STORY-MAP.md` | path |
| 727 | Part 5; Part 27 P20 | section/id |
| 737 | `ai/TODO.md` | path |
| 780, 783 | `ai/CURRENT-STATE.md`, `ai/LESSONS.md` | path |
| 791 | Part 7.6 | section |
| 804 | `docs/12-quality/DELIVERY-METRICS.md` | path |
| 808 | Part 27, P20 | section/id |
| 823, 827 | Appendix D.2, D.1 | section |
| 872 | Appendix D.6 | section |
| 880 | `libs/kernel/<module>/{backend,web,admin,mobile,shared}` | path |
| 888 | Part 8.3 K14 | section |
| 898 | Part 4.3 | section |
| 933 | Part 26 | section |
| 960 | Part 10 | section |
| 970 | `docs/11-security/AUTHZ-MATRIX.md` | path |
| 978 | Part 9 | section |
| 1017 | `apps/worker` | path |
| 1025 | `docs/08-api/EVENTS.md` | path |
| 1037, 1075 | Part 20 | section |
| 1099 | `docs/09-design/EVENTS-CATALOG.md` | path |
| 1106 | `libs/kernel/backend/platform` | path |
| 1110 | NFR-13, AK8 | id |
| 1130 | Part 20 | section |
| 1179 | Part 8.1 | section |
| 1208 | Part 4.2 | section |
| 1214 | BR-01 | id |

## 5. Restructure drivers (exact)

### 5.1 Part 0.2 precedence (`AK-CORE.md:100–110`)
Ordered levels:
1. Approved human decisions in `ai/APPROVALS.md` + signed client documents (:102)
2. Accepted ADRs — projects `docs/06-architecture/adr/`, AK-Core repo `docs/adr/` (:103)
3. Owning document per information type (ownership table :88–98). Within a project: technical detail TRD → SRS → PRD → BRS → Client Proposal; business intent BRS → PRD → SRS → TRD; more specific document wins on its own subject (:104)
4. Contracts: `openapi.yaml`, migrations, `PAGE-CATALOG.yaml`, `ak.modules.yaml`, `catalogs/**` (:105)
5. Code and tests (:106)
6. `ai/` state files (:107)
7. Chat history and agent memory — never authoritative (:108)
Same-level conflict → stop, `CONFLICT` entry per `schemas/conflict-report.schema.json` in `ai/OPEN-QUESTIONS.md`, never resolve silently (Part 25.7) (:110).

Ownership (:88–98): BRS = why (BG/BR/CON/AS/RK, licensing); PRD = what (personas, JRN, CAP, FEAT, releases, non-goals); SRS = testable reqs; TRD = how (architecture, ADR index, versions, compat matrix); AK-CORE.md = normative rules/state machine/gates/contracts/governance/schemas; CATALOG = registry content; Plan = execution sequence/progress baseline; Master-Prompt = prompts (must not restate rules in conflicting form); `readme.md` = navigation only, no normative content.

### 5.2 Part 0.1 status labels (`AK-CORE.md:67–82`)
Order as written: `PLANNED`, `BACKEND-VERIFIED`, `IMPLEMENTED`, `VERIFIED`, `APPROVED`, `BLOCKED`, `NOT RUN`, `DEPRECATED`. Proof: none / 8.4 backend-check evidence / path+commit / command+result+environment+date in `ai/evidence/` / approver+date+scope in `ai/APPROVALS.md` / blocker record with owner and options / reason / replacement+removal date. `BACKEND-VERIFIED` is kernel-module-only at R1/R2. External facts get a second label. `APPROVED` ≠ `VERIFIED`. Registry vocabularies live in CATALOG Part 1.2.

### 5.3 Part 2.4 phase summary (`AK-CORE.md:298–309`)
Headings, in order: title `Phase Summary — <STATE> → <NEXT STATE>`; Outcome in one paragraph; What was built (links); Evidence (each with command and result); Decisions taken (ADR links) and open assumptions; Risks and known gaps (severity + plan); What the next phase will do and needs from you; Decision requested: APPROVE / APPROVE WITH CHANGES / REJECT. Presented inside Claude Code; Orchestrator waits (:279).

### 5.4 Part 3.1 AK-Core repository tree (`AK-CORE.md:319–359`, block 320–358), verbatim

```text
ak-core/
├── readme.md                      # entry point (lowercase by decision; no README.md)
├── AK-CORE.md                     # operating specification (this file)
├── AK-CORE-BRS.md  AK-CORE-PRD.md  AK-CORE-SRS.md  AK-CORE-TRD.md   # AK-Core as a product
├── AK-CORE-CATALOG.md             # skills, tools, plugins, MCP, agents, hosts (human view)
├── AK-Core-Master-Implementation-Plan.md  AK-Core-Master-Prompt.md   # how AK-Core is built + prompt library
├── VERSION  CHANGELOG.md  LICENSE  SECURITY.md
├── apps/                          # sandbox-api, sandbox-worker, sandbox-web, sandbox-admin, sandbox-mobile
├── libs/
│   ├── kernel/backend/<K01..K30>/ # NestJS modules (Part 8)
│   ├── kernel/web/                # CDK/Aria-based UI library, shells, motion, auth, admin pages
│   ├── kernel/mobile/             # Expo UI kit, auth, api, push
│   ├── contracts/<module>/        # shared Zod schemas, branded IDs, error codes, event payloads
│   ├── shared/                    # design-tokens, result, ids, testing utilities
│   └── api-client/                # generated (never edited)
├── skills/                        # canonical skills (workflow/, specialist/, shared/) — Agent Skills format
├── catalogs/                      # machine-readable registries (skills, agents, tooling) — AK-CORE-CATALOG Part 13
├── tooling/
│   ├── ak-cli/                    # ak init | enable | disable | doctor | gate | state | approve | sync | skills:sync | catalog:* | g …
│   ├── nx-ak/                     # Nx generators: module, entity, page, skill, adr, rfc, prune, rename
│   ├── validators/                # schemas, traceability, catalog, page catalog, drift, forbidden words
│   ├── page-map-builder/          # PAGE-CATALOG.yaml → PAGE-MAP.html
│   ├── doc-builder/               # client content model → PDF + DOCX
│   ├── design-qa/                 # export ingest, screenshot matrix, axe, tokens, scorecard
│   ├── agents/                    # Codex adapters (+ optional host adapters, disabled by default)
│   ├── context/                   # context-engineering tools setup + measurement (Part 24.12)
│   └── metrics/                   # flow, DORA, Monte Carlo
├── templates/                     # client, business, product, requirements, technical, architecture, design, quality
├── prompts/                       # one file per prompt, generated from AK-Core-Master-Prompt.md
├── markets/                       # market profiles eg, sa, ae, eu, uk (Part 20)
├── schemas/                       # JSON Schemas (Appendix A)
├── governance/                    # principles, gate definitions (gates/*.yaml), DoD, exceptions register
├── infra/                         # docker, caddy, nginx (adapter), scripts (deploy, backup, restore), cloudflare, observability
├── design/  docs/  ai/  evals/
├── .claude/                       # settings.json, rules/, agents/, hooks/, output-styles/, skills/ (generated)
├── .agents/skills/                # generated projection for Codex and other Agent-Skills hosts
├── .mcp.json  CLAUDE.md  AGENTS.md
├── .github/workflows/             # pr, main, nightly, release, ak-core-release
└── ak.modules.yaml  nx.json  pnpm-workspace.yaml  package.json  .nvmrc  renovate.json
```

Reality vs tree (repo root on 2026-12-06, `ls -a`): present — 9 canonical docs, `readme.md`, `.claude/`, `.mcp.json`, `CLAUDE.md`, `AGENTS.md`, `ai/`, `tooling/`, plus `.remember/` and `PROMPT-claude-code-AK-PREP.md` (not in tree). `ai/` currently holds `prep/`, `handoffs/`, `AK_Default_Design_System/`, `AK Default.zip`, `Claude outputs/` — none of which the tree places (design assets would belong under `design/`). Everything else is `PLANNED`.

The project tree is at :365–418 (not reproduced; key points: `apps/{api,worker,web,admin,mobile}`, `libs/{kernel,domain/<context>,contracts,api-client,ui,ui-native}`, `infra/{docker,caddy,scripts,cloudflare}`, `design/{brand,claude-design/{Web,APP,Admin},reviews,approved}`, `docs/00-ak-core … 14-releases`, `ai/` state files + `evidence/ reviews/ runs/`).

---

## 6. Findings

| # | Sev | Location | Problem | Proposed fix |
|---|---|---|---|---|
| F01 | blocker | :880 vs :329–331, :1106 | Module library layout contradicts itself: 8.1 says `libs/kernel/<module>/{backend,web,…}`; 3.1 tree and 8.3.1 say `libs/kernel/backend/<K..>/`, `libs/kernel/web/`. Generators and restructure cannot satisfy both. | Pick one layout by ADR (AK-ARCH), update 8.1 or 3.1/8.3.1, record a `CONFLICT` now. |
| F02 | major | :144–146 vs :320–358 | Layer table places assets at `ak-core/kernel`, `ak-core/agents`, `ak-core/governance`, `ak-core/prompts`; tree has no top-level `kernel/` or `agents/` (they are `libs/kernel/`, `tooling/agents/`). | Rewrite 1.1 "Where it lives" to the 3.1 paths. |
| F03 | major | :146, :287, :293, :295, :413, :739 | Stale product name "Cursor"; `AGENTS.md:27` says Grok Build (formerly Cursor, CLI `grok`), disabled until AK3 ADR. No "Grok" anywhere in `AK-CORE.md`. | Rename to Grok Build / generic "optional executor adapter"; align labels `agent:{…}` and `ai/runs/` comment. |
| F04 | major | :293 vs `AGENTS.md` Roles | 2.3 says Codex "writes adversarial tests"; AGENTS.md says Codex is read-only, findings not edits. | Change to "proposes adversarial test cases (findings)"; implementation by Claude subagent. |
| F05 | major | :298–309 vs `CLAUDE.md` ("2.4: numbered, multiple choice, recommendation first") | 2.4 template has no numbered questions, multiple-choice options or recommendation-first rule; CLAUDE.md attributes those to 2.4. Also no gate ID / evidence record IDs field. | Add a "Questions" section (numbered, options, recommended first) and `gateId` + evidence refs to 2.4, or fix CLAUDE.md pointer. |
| F06 | major | :102 vs :104 | Signed client documents sit at level 1 (above ADRs), yet level 3 ranks Client Proposal last for technical detail. Unclear whether a signed proposal overrides TRD/ADR on technical matters; Client Proposal is also absent from the business-intent chain. | State that level 1 covers signed scope/commitments (`CP-*`) only; technical detail falls to level 2–3. Add CP to business-intent chain. |
| F07 | major | :95, :105, :324 | Registry content is owned by `AK-CORE-CATALOG.md` (level 3, "human view") while `catalogs/**` is level 4; precedence makes the human view win over machine YAML, contradicting T8/D5 single-source generation direction. | Declare which is source (likely `catalogs/**` with md generated, or vice versa) and place it at one level. |
| F08 | major | :74, :123, :122 | `BACKEND-VERIFIED` is simultaneously a status label (0.1), a gate ID (0.4 example, 26.1) and, as `BACKEND_VERIFIED`, a workflow state, with different meanings (module status vs project gate). | Rename status (e.g., `BACKEND_CHECKED`) or gate; add a disambiguation note. |
| F09 | major | :1110 | `VERIFIED` criteria are not a superset of `BACKEND-VERIFIED`: they drop the authorization-matrix test and security review; criteria text duplicated almost verbatim. | Define `VERIFIED` = all `BACKEND-VERIFIED` checks + admin a11y + full sandbox gate set; remove duplication. |
| F10 | major | :279, :261 | Human-approval rule lists `*_REVIEWED`, `DESIGN_APPROVED`, `PRODUCTION_APPROVED` but not `DOCS_APPROVED`, though 2.1 (:207) and 26.1 `DOCS-REVIEW` need owner/client approval. | Add `DOCS_APPROVED` to the rule. |
| F11 | major | :160 vs :361 | 1.1.1 claims Desktop Golden Path "supported in 1.0" via Electron pack, but packs are not pre-built in 1.0. | Mark Desktop as `PLANNED` (pack built in first project) or exempt Electron. |
| F12 | major | :157–162, :82 | Version facts (NestJS 12, TypeORM 1.x, PostgreSQL 18, Angular 22, Expo SDK 58 / RN 0.88, Nx 23.2+) carry no verification label as 0.1 requires; `Nx 23.2+` and `TypeORM 1.x` are ranges contrary to T7 / AGENTS rule 5 "pin everything". Expo 58/RN 0.88 and NestJS 12 could not be confirmed by me (UNVERIFIED). | Move versions to TRD compatibility matrix with `VERIFIED <date> <source>`; pin exact versions. |
| F13 | major | :474–479 vs :1183–1208 | Archetype pack names do not match catalog: "Subscriptions" vs "Subscriptions & Billing", "API Keys & Webhooks" vs "API Keys & Outgoing Webhooks", "Reviews" vs "Reviews & Ratings", "Messaging" (ambiguous between "Messaging & Chat" and "Messaging & Event Streaming"). No `pack-<slug>` ID is defined per pack. | Add an ID column (`pack-…`) to Part 10 and use IDs in 4.4 and 9.1. |
| F14 | major | :1134–1138 vs :902–931 | Module slugs (`K01-identity`, `K29-ai`…) appear only as YAML examples; 8.2 defines no slug column though 0.4 mandates `K<NN>-<slug>`. | Add slug column to 8.2 (canonical). |
| F15 | major | :464 vs :1136–1140 | Rule says gated modules/packs are justified by BR/FR/NFR; example uses `FEAT-<nnn>` and `CAP-<nn>`. | Either widen the rule to CAP/FEAT or fix the examples. |
| F16 | major | :433 | Lite "mandatory gates: scope, security baseline, build/test, release" — none are gate IDs in 26.1; untestable. | Map to concrete gate IDs. |
| F17 | major | :955 vs :1106 | K03 (Core) admin user management includes "saved views", a K26 (Gated) feature; violates "core never depends on gated". | Make saved views conditional on K26 or move to K03 baseline. |
| F18 | minor | :463 | Lite enable list omits Core K04 and K19 without saying they are off, while every tenant table needs `tenant_id` (:959). | State K04 (single mode) always on; state K19 rule. |
| F19 | minor | :126 | Digit rule self-contradicts ("`<TYPE>-NNN` (3 digits in SRS)" then NFR/DR/IR/SEC/ACC 2 digits); 9.1 uses `BR-<nn>`, `CAP-<nn>`, `FEAT-<nnn>`. | One table: prefix → digit count for every ID family. |
| F20 | minor | :218 | "DATA-FREEZE record record" duplicated word. | Delete duplicate. |
| F21 | minor | :12 | Supersedes `AK-CORE-MASTER-BLUEPRINT-AR-FINAL-DEFINITIVE.md`, not in repo. | Note archive location or "not retained". |
| F22 | minor | :1127 | `akCore: "2.0.0"` mixes spec version with product release numbering (R1 = `0.1.0` per Plan:63). | Clarify field = AK-Core release version; use `0.1.0`-style example. |
| F23 | minor | :90 vs :496 | AK-Core BRS owns `AS-*`, `RK-*`; project BRS standard defines `KPI-*`, `STK-*` but no AS/RK IDs (template §9–10 un-IDed). | Align ID families between 0.2 and 5.1. |
| F24 | minor | :520, :74 | `R1/R2` used both for project release priorities and AK-Core releases. | Prefix or note scope. |
| F25 | minor | :1025 vs :1099 | Two event catalogs: realtime `docs/08-api/EVENTS.md` and analytics `docs/09-design/EVENTS-CATALOG.md` (analytics under design folder). | Rename analytics catalog (`ANALYTICS-EVENTS.md`) and move to `docs/12-quality` or `08-api`. |
| F26 | minor | :1223, :1224, :1227 vs :73 | `PROPOSED` used as a status for future packs; not a 0.1 label (closest `PLANNED`). Pack lifecycle (:1214) also introduces `DEPRECATED` duplicate vocabulary. | Use `PLANNED` or declare pack lifecycle as registry vocabulary in CATALOG 1.2. |
| F27 | minor | :1110 | *field-proven* is a de facto status outside 0.1. | Add to 0.1 or call it a README annotation. |
| F28 | minor | :756–763 vs Part 26.3 | DoD defined here and again in 26.3 (and gate DoD in `governance/`) — duplicate content, violates :86. | Keep one; reference the other. |
| F29 | minor | :787–791 vs :864–868 | Two "Estimation" sections (6.7, 7.6). | Merge or cross-link. |
| F30 | minor | :282 | Project rule cites AK-Core's own `BR-02` as its exception, mixing AK-Core and project ID spaces. | Cite P1/2.2 instead. |
| F31 | minor | :449, :443 | "Standard+" and "Enterprise review" undefined. | Define or use tier names. |
| F32 | minor | :785 | "escalated within one session" not measurable. | Use time or state-based trigger. |
| F33 | minor | :186 vs :280 | P8 says human approval at end of every phase; `DATA_FROZEN` is automated. | Note DATA_FROZEN as explicit P8 exception. |
| F34 | minor | :380–384 vs D9 | Project `infra/` has `caddy/` but no Nginx adapter path although D9 makes Nginx a supported adapter. | Add `infra/nginx/` (adapter, generated when selected). |
| F35 | minor | :1152 | Flag template `owner: abdullah` hard-codes a person in a template. | `owner: <owner-id>`. |

Counts: 35 findings (1 blocker, 16 major, 18 minor).
