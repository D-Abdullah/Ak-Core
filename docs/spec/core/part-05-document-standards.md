# Part 5 — Document Standards: Client Proposal, BRS, PRD, SRS, TRD

## 5.1 Why five documents, and how they never overlap

Each document answers one question for one audience. Overlap is forbidden: a document **references** the IDs of the one above it instead of repeating it.

| Doc | Question it answers | Audience | Language | Owns these IDs | Must not contain |
|---|---|---|---|---|---|
| **Client Proposal** | Why should we build this, what will the client get, when, and for how much to run? | Client decision makers | Client's language, zero jargon | `CP-*` (commitments, scope items) | Technical terms, internal tooling detail, developer fees unless the owner adds them |
| **BRS** — Business Requirements Specification | What business outcomes, rules and constraints must the solution satisfy? | Owner, client sponsor, analyst | Plain business English (or client language) | `BG-*` goals, `BR-*` business rules, `KPI-*`, `STK-*`, `CON-*` | UI details, technology choices |
| **PRD** — Product Requirements Document | What product will satisfy those outcomes: users, journeys, capabilities, experience? | Product, design, engineering | Product English | `PER-*`, `JRN-*`, `CAP-*`, `FEAT-*`, `UX-*` | "Shall" statements at test level, architecture |
| **SRS** — Software Requirements Specification | Exactly what must the software do, verifiably? | Engineering, QA, reviewers | Formal "shall" English | `FR-*`, `NFR-*`, `DR-*` (data), `IR-*` (interface), `SEC-*`, `ACC-*` (acceptance) | How it is built |
| **TRD** — Technical Requirements Document | How will it be built, run and evolved? | Engineering, agents, operations | Technical English | `ARCH-*`, `ADR-*`, `MOD-*`, `ENT-*`, `API-*`, `INF-*`, `OPS-*`, `TST-*` | Business justification (link to BRS instead) |

Traceability chain (enforced by `tooling/validators/traceability`):

```text
CP → BG/BR → CAP/FEAT/JRN → FR/NFR/DR → MOD/ENT/API/PAGE → TEST → EVIDENCE
```

Every `FR`/`NFR` must trace up to at least one `BR` or `BG`, and down to at least one test. Orphans fail the docs gate.

## 5.2 Requirement writing rules (all documents)

- One requirement per statement; atomic, testable, unambiguous, feasible, traceable, necessary (ISO/IEC/IEEE 29148 characteristics).
- SRS uses EARS patterns:
  - Ubiquitous: "The system shall …"
  - Event-driven: "When <trigger>, the system shall …"
  - State-driven: "While <state>, the system shall …"
  - Unwanted behaviour: "If <condition>, then the system shall …"
  - Optional: "Where <feature is enabled>, the system shall …" (maps directly to feature flags)
- Forbidden words without a number: fast, easy, user-friendly, secure, scalable, robust, seamless, etc., soon, as needed, and/or.
- Every NFR has a metric, a threshold, a measurement method and an environment (e.g., "p95 API latency ≤ 300 ms at 500 RPS on staging, measured by k6 scenario `checkout`").
- Priorities use MoSCoW plus release: `Must@R1`, `Should@R1`, `Could@R2`, `Won't@R1`.
- Each requirement has: ID, statement, rationale, source, priority, acceptance criteria, owner, status (`draft | reviewed | approved | changed | retired`).

## 5.3 Client Proposal standard

The client proposal is the most important document. It sells the product, sets expectations and becomes the scope reference that the client signs.

### 5.3.1 Rules

1. Written for business owners: no technical words; when a technical concept is unavoidable, explain it with its benefit ("a waiting room that admits buyers fairly when demand peaks").
2. No emojis. Energetic, premium tone. Short paragraphs. Visual rhythm: tables, numbered flows, illustrations, stat tiles.
3. Every feature is presented as **Feature & why → What the visitor gains → What management gains**.
4. Scope is explicit: what is included, what is out of scope, what depends on the client.
5. No internal versioning language ("phase 2", "v1"); items not in scope are "added later by separate agreement".
6. Costs: only running costs paid to providers (fixed + usage-based + payment fees), with renewal prices, currency conversion rate and date, and savings decisions. Developer fees and maintenance terms are excluded unless the owner explicitly adds them; the warranty is always stated.
7. Every number has a source or is labeled as an estimate with its assumption.
8. Legal-sensitive features (prize draws and games of chance, stored credit, marketing messages, cross-border data transfer) are marked "enabled after legal review".
9. Ends with client dependencies (dated), warranty terms, and a signature page.

### 5.3.2 Section template

```markdown
# <Product name> — <one-line promise>
Cover: name, tagline, key dates (sales/launch), client names, prepared by, contacts, date
1.  Vision and pillars (3 pillars max) + table of contents
2.  Why this product: the opportunity, the challenge in numbers, fears → solutions table
3.  Audiences and offering types
4.  Design experience (brand, modes, languages, accessibility)
5–N. Feature chapters (each: lead paragraph + Feature/Visitor/Management table + one illustration)
    — discovery, account, booking/purchase, payment, after-purchase, operations day, loyalty, growth,
      notifications & support, admin AI assistant, dashboard
N+1. Trust: security, privacy, quality layers, acceptance criteria
N+2. Peak/launch readiness (if relevant): capacity reasoning, launch-day plan, risk table
N+3. "What if?" edge cases (money, operations)
N+4. The foundation (AK-Core benefits in client language; ownership statement)
N+5. How we deliver on time (roles, AI-assisted method, quality rules)
N+6. Timeline and time risks
N+7. Annual running costs (fixed / usage / one-time) + payment fees + savings decisions
N+8. Domain/brand recommendations (if relevant)
N+9. What we need from you (dated dependencies)
N+10. Scope and warranty (included / excluded / warranty terms)
N+11. Approval and signatures + contacts
```

### 5.3.3 AK-Core statements allowed in client documents

- Describe benefits only: modular growth without rebuild, security first, money never duplicated, human approval for sensitive actions, bespoke luxury design, accessibility, failure readiness, evidence over promises, cost control, documented knowledge.
- Ownership: "The client owns its platform, data, brand and design. AK-Core is open source under the MIT License (Copyright (c) 2026 Abdullah Khaled): the client may use and change it, and its licence notice stays with it." Whether the source code of the client's platform is delivered is decided in the contract, not implied.
- Never state AK-Core's internal build status.

### 5.3.4 Build pipeline (single source → PDF + Word)

```text
docs/01-client/content.yaml       # single content model: pages → blocks (typed by a Zod schema)
docs/01-client/art/               # original illustrations rendered from HTML to PNG
tooling/doc-builder/
  build_pdf   → HTML (A4, fixed pages, RTL, embedded fonts) → Playwright → PDF (+ outline, metadata)
  build_docx  → `docx` npm package (RTL paragraphs, bidi tables, real headings, page fields) → DOCX
  checks      → page overflow, forbidden words, emoji scan, number consistency, fonts embedded
```

Block types: `lead, rows (feature/visitor/management), table, cards, stats, flow, timeline, callout, note, art, toc, sign, contact`. Optional: a presentation built from the same content (pptxgenjs, speaker notes in the owner's spoken dialect with English terms).

Forbidden-word scan for client documents (configurable per project): internal version words, "phase 2", "maintenance", developer-fee words, unverified claims ("guaranteed", "100% secure").

## 5.4 BRS standard

Based on BABOK v3 business analysis practice and the business-level information items of ISO/IEC/IEEE 29148:2018.

```markdown
# Business Requirements Specification — <Product>
1. Document control (version, date, authors, approvers, change log)
2. Business context
   2.1 Organization and business model
   2.2 Problem/opportunity statement (evidence, current alternatives, cost of doing nothing)
   2.3 Business objectives BG-* (SMART) and KPIs KPI-* (baseline, target, date, owner)
3. Stakeholders STK-* (role, interest, influence, decision rights, RACI)
4. Business scope
   4.1 In scope / out of scope / later by separate agreement
   4.2 Business capabilities map (level 1–2)
5. Current state (as-is) and future state (to-be) processes — BPMN-lite flows
6. Business rules BR-* (statement, rationale, source, examples, exceptions)
   e.g. pricing rules, refund policy, eligibility, limits, approvals, cut-off times
7. Business data: key business entities, owners, sensitivity, retention needs
8. Constraints CON-* (budget, dates, regulation, providers, brand, language, geography)
9. Assumptions and dependencies (owner, due date, impact if false)
10. Risks (business, legal, operational, market) with mitigation
11. Compliance and legal (consumer protection, data protection, tax/e-receipts, licensing, marketing consent)
12. Success measurement and benefits realization plan
13. Sign-off
```

Quality bar: every `BG` has a KPI; every `BR` has an example and an exception rule; every legal item names the law and who confirms it.

## 5.5 PRD standard

```markdown
# Product Requirements Document — <Product>
1. Document control
2. Product summary (one paragraph) and positioning
3. Links to BRS goals (BG-*) this release serves
4. Users and personas PER-* (goals, pains, context, devices, accessibility needs, language)
5. Jobs-to-be-done and key scenarios
6. User journeys JRN-* (step tables: step, user intent, system response, emotion, failure path)
7. Capability catalog CAP-* → features FEAT-* (description, value to user, value to business,
   priority, release, dependencies, flags, edge cases)
8. Platforms in scope: Web (public), APP (mobile iOS/Android), Admin (dashboard)
9. Information architecture and navigation per platform (sitemap, nav model, deep links)
10. Roles and business permissions (role × capability matrix)
11. Experience principles UX-* (tone, motion, density, empty states, error recovery, accessibility,
    RTL/LTR, light/dark)
12. Content and localization (languages, content owners, translation workflow, SEO intent)
13. Notifications and communication (events × channels × audience × template)
14. Analytics and success metrics (north star, funnel events, dashboards)
15. Integrations from the product view (what the user experiences)
16. Release plan (what is Must@R1; what is flag-gated; launch criteria)
17. Out of scope / later by separate agreement
18. Open questions, assumptions, risks
19. Sign-off
```

Quality bar: every journey has a failure path; every feature lists edge cases and the flag that controls it; every capability maps to a BG.

## 5.6 SRS standard

Structured after ISO/IEC/IEEE 29148:2018 (software requirements specification information items); replaces the withdrawn IEEE 830.

```markdown
# Software Requirements Specification — <Product>
1. Introduction: purpose, scope, definitions, references, document conventions (EARS, IDs)
2. Overall description: product perspective, user classes (→ PER), operating environment,
   design/implementation constraints (→ CON, TRD), assumptions
3. Functional requirements FR-* grouped by capability (→ CAP/FEAT)
   Each: ID · EARS statement · rationale · trace up (BR/FEAT) · priority · acceptance criteria
   (Given/When/Then) · flag · role(s) · data touched (ENT) · audit? · notifications?
4. Data requirements DR-*: entities, attributes, constraints, retention, ownership, classification
5. External interface requirements IR-*: user interfaces (per platform), APIs, providers, hardware
6. Quality (non-functional) requirements NFR-* mapped to ISO/IEC 25010:2023 characteristics:
   performance efficiency, reliability, security, compatibility, interaction capability (usability),
   maintainability, flexibility (portability), safety
7. Security requirements SEC-* mapped to OWASP ASVS 5.0 level (L2 default)
8. Privacy requirements (consent, DSAR, retention, transfer) mapped to applicable law
9. Accessibility requirements (WCAG 2.2 AA default)
10. Localization requirements
11. Operational requirements (backup RPO/RTO, availability, monitoring, support hours)
12. Acceptance criteria ACC-* and verification method per requirement (test, inspection, analysis, demo)
13. Traceability matrix (generated: docs/04-requirements/TRACEABILITY.md)
14. Sign-off
```

Quality bar: zero untestable statements; 100% of FR have acceptance criteria and a verification method; every NFR has metric + threshold + method.

## 5.7 TRD standard

Structured with arc42 for architecture content and C4 for diagrams.

```markdown
# Technical Requirements Document — <Product>
1. Document control and references (BRS, PRD, SRS versions)
2. Technical summary, quality goals (top 5 NFRs), constraints
3. Context and scope (C4 level 1) — users, external systems, providers
4. Solution strategy — key decisions with ADR links
5. Building blocks
   5.1 Container view (C4 level 2): api, worker, web, admin, mobile, db, cache, storage, proxy, CDN
   5.2 Module map: enabled kernel modules + packs (ak.modules.yaml) + domain contexts MOD-*
   5.3 Component views for complex modules (C4 level 3)
6. Runtime views: critical sequences (auth, purchase/payment, webhook, job, realtime, upload)
7. Data architecture: domain model, ERD, data dictionary, ENT-*, ownership, retention,
   indexing strategy, migration strategy (expand/contract), seed data, multi-tenancy readiness
8. API architecture: style, versioning, error model, pagination, idempotency, auth, rate limits,
   API-* catalog, webhook contracts, realtime events
9. Frontend architecture: apps, rendering strategy per route, state, i18n, design tokens pipeline
10. Mobile architecture (if APP in scope): Expo, navigation, offline, push, release channels
11. Integrations: provider adapters, failure modes, retries, reconciliation
12. Security architecture: threat model (STRIDE), authn/authz design, secrets, encryption, audit
13. Performance and scalability: budgets, caching, load model, capacity estimate
14. Reliability: SLOs, backups (RPO/RTO), DR, degradation modes, kill switches
15. Observability: logs, metrics, traces, alerts, dashboards
16. Testing strategy (TST-*): layers, tools, coverage targets, environments, test data
17. Infrastructure and delivery: environments, Docker, CI/CD, deploy strategy, rollback, IaC
18. AI usage: in-product AI (gateway, providers, budgets, safety) and engineering AI (agents, rules)
19. Compatibility matrix (versions pinned at bootstrap, verification date)
20. Risks, technical debt, open decisions
21. Traceability (FR/NFR → MOD/ENT/API/TST) and sign-off
```

## 5.8 Document Red-Team (gate `DOCS-REVIEW`)

Run by Codex (independent model) and a Claude subagent `doc-reviewer`, separately, then merged:

- Consistency: same numbers, dates, names, scope across all five documents.
- Coverage: every BR traced; every FR testable; every page/feature reachable from a journey.
- Gaps: missing edge cases (money, time zones, concurrency, offline, abuse, deletion, legal).
- Risk: unrealistic timeline, unverifiable claims, unapproved legal features.
- Output: `ai/reviews/DOCS-REVIEW-<date>.md` with severity (`blocker | major | minor`) and fixes. Blockers must be zero to pass.

---
