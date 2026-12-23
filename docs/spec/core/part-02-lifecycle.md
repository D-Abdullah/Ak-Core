# Part 2 — The AK-Core Lifecycle: From Client Idea to Production

## 2.1 The full pipeline

```text
STAGE A — DISCOVERY & DOCUMENTS
  A0  Intake                 conversation, questions, constraints            → ai/INTAKE.md
  A1  Client Proposal        non-technical proposal for the client (PDF+Word) → docs/01-client/
  A2  BRS                    business requirements                           → docs/02-business/BRS.md
  A3  PRD                    vision, product requirements, story map         → docs/03-product/
  A4  SRS                    software requirements (testable "shall")         → docs/04-requirements/SRS.md
  A5  TRD                    technical requirements & architecture decisions → docs/05-technical/TRD.md
  A6  Document Red-Team      cross-document consistency review               → ai/reviews/
      ── HUMAN GATE: documents approved (client sign-off on A1; owner on A2–A5)

STAGE B — PROJECT BOOTSTRAP
  B1  Repository & tooling   Nx workspace, kernel modules, CI skeleton, .claude setup
  B2  Docs & ADRs            architecture docs (arc42 + C4), ADRs, threat model, test strategy
  B3  System design          context/container/component diagrams, module map, integration map
  B4  Master plan            roadmap, backlog (epics → stories), first cycle, risk register (Part 6)
      ── HUMAN GATE: end-of-phase review

STAGE C — BACKEND FIRST
  C1  Data architecture      domain model → ERD → data dictionary → migration plan
  C2  Data model freeze      automated + independent review → DATA-FREEZE record record
  C3  Backend build          modules, use cases, endpoints, jobs, integrations (TDD on critical paths)
  C4  API contract           OpenAPI 3.1 + Swagger UI + Postman collection & environments
  C5  Backend verification   unit/integration/contract/security/load smoke → BACKEND_VERIFIED
      ── HUMAN GATE: end-of-phase review (owner sees Swagger + Postman + test report)

STAGE D — DESIGN (parallel track from DATA_FROZEN; Part 2.2)
  D1  Brand intake           logo, colors, references, tone → BRAND-BRIEF.md
  D2  Art direction          concept, signature elements, motion and imagery direction
  D3  Page inventory         PAGE-CATALOG.yaml from PRD/SRS/API (Web, APP, Admin)
  D4  PAGE-MAP.html          prompt map: master prompt per platform, guide prompts, page prompts
  D5  Design production      Claude Code builds pages from AK Default; owner reviews artifacts in Claude; exports land in design/claude-design/ (14.11)
  D6  Design QA              scorecard, coverage, states, responsive, RTL/LTR, accessibility
      ── HUMAN GATE: design and design-system approval (mandatory)

STAGE E — FRONTEND
  E1  Design intake          read every exported HTML → components, tokens, routes → FRONTEND-PLAN.md
  E2  Design system code     tokens pipeline, UI library, primitives, patterns
  E3  Pages                  Web (Angular SSR hybrid), Admin (Angular CSR), APP (Expo)
  E4  Fidelity QA            visual regression against exports, responsive, RTL, a11y
      ── HUMAN GATE: end-of-phase review

STAGE F — INTEGRATION & COMPLETION
  F1  Wiring                 generated API clients, auth flows, real data, realtime, uploads
  F2  Integration testing    contract, E2E journeys, admin ↔ backend, mobile ↔ backend
  F3  Completion             remaining features, content, SEO, analytics, notifications templates
  F4  Full verification      complete test portfolio, security, performance, load, a11y, restore drill
      ── HUMAN GATE: end-of-phase review

STAGE G — RELEASE
  G1  Staging                infrastructure as code, deploy, smoke, UAT with client
  G2  Pre-release verification  release readiness checklist, go/no-go record
      ── HUMAN GATE: production release approval (mandatory)
  G3  Production             deploy, verify, monitor, announce
  G4  Hypercare & warranty   heightened monitoring, defect triage, handover pack
```

## 2.2 Workflow state machine

The project state lives in `ai/PROGRESS.json` (`workflow.state` for the main track, `workflow.designTrack` for the design track). Agents may only move forward when the gate of the transition has a `passed` record; transitions without a gate need the entry evidence named in the transition map (Part 26.1.2).

```text
MAIN TRACK
INTAKE → DOCS_DRAFTING → DOCS_REVIEW → DOCS_APPROVED
→ BOOTSTRAP → BOOTSTRAP_REVIEWED
→ DATA_MODELING → DATA_FROZEN
→ BACKEND_BUILD → API_CONTRACT_READY → BACKEND_VERIFIED → BACKEND_REVIEWED
→ FRONTEND_PLAN → FRONTEND_BUILD → FRONTEND_REVIEWED          (requires designTrack = DESIGN_APPROVED)
→ INTEGRATION → COMPLETION → FULL_VERIFICATION → VERIFICATION_REVIEWED
→ STAGING → STAGING_VERIFIED → PRODUCTION_APPROVED → PRODUCTION → HYPERCARE → CLOSED

DESIGN TRACK (starts when main track reaches DATA_FROZEN; runs in parallel with backend build)
NOT_STARTED → BRAND_INTAKE → PAGE_MAP_READY → DESIGN_PRODUCTION → DESIGN_QA → DESIGN_APPROVED

Side states (enter from any state, return to the previous one):
  BLOCKED (with blocker record) · CHANGE_REQUEST (P20) · INCIDENT · PAUSED
```

Rules:

- A transition is written by the Orchestrator only, with `from`, `to`, `track`, `gateId`, `evidence[]`, `timestamp`.
- `*_REVIEWED`, `DESIGN_APPROVED` and `PRODUCTION_APPROVED` require a human approval record. The Orchestrator presents a phase summary inside Claude Code and waits.
- `DATA_FROZEN` is an automated gate (no human approval required) but needs two independent reviews (Claude subagent `db-architect` + Codex review) and a passing migration test. The owner sees it in the end-of-phase summary.
- Design may begin before `BACKEND_VERIFIED` because it depends on the frozen data model, the PRD journeys and the draft API catalog — not on finished code. If a design needs an API change, it becomes a change request (P20), never a silent contract edit.
- **Exception for one project, the first client project (CR-038): a client preview before the backend.** It is valid only while two records exist: an open entry in the owner's decision log of AK-Core, and the same assignment in the project's own approval record; without both, a project counts as having no entry. The order is then fixed: (1) the client approves the features; (2) Page Map and three home page styles; (3) the client picks one style; (4) the full UI/UX as static, clearly marked HTML prototypes with mock data, each page with a field list; (5) the client reviews all of it, and the changes go into the PRD and SRS; (6) only then the backend starts, with data modeling. Steps 1 to 5 end before `DOCS-REVIEW` is requested, so the gates of the main track keep this order. Steps 2 to 5 follow the Page Map standard; prompts P11 and P31 to P34 run only inside the design track. The steps are prototypes for a client demo (BR-02) and not the design track: that track stays `NOT_STARTED` until `DATA_FROZEN`, then takes these pages as its input and passes each of its gates. They are not the approval of the product, and no production UI code is written in them. After `BACKEND_REVIEWED` every page is compared with the finished API; `DESIGN_APPROVED` needs that comparison with no difference open: the design is corrected, or a change request (P20) is decided. The first entry uses the exception up. Every project without an open entry, also this one before its entry or after a rollback, shows its client no page of the product before `BACKEND_REVIEWED` (D-RD-163). Until then a client demo shows the generic AK Default showcase only (D-RD-403).
- `FRONTEND_PLAN` requires both `BACKEND_REVIEWED` (main track) and `DESIGN_APPROVED` (design track). Static, clearly-marked non-production prototypes for client demos are allowed at any time (BR-02 exception), with the content that the rule above allows.
- Parallel work is allowed inside a state (e.g., backend modules in parallel worktrees), never across a gate.

## 2.3 What the owner does vs what the agents do

| Step | Owner | Claude Code (Orchestrator) | Codex | Grok Build (optional, formerly Cursor) |
|---|---|---|---|---|
| Intake | Talks to the client, answers questions | Drafts question rounds, records answers | — | — |
| Documents | Reviews, edits tone, sends client proposal | Drafts all documents, builds PDF/Word | Red-team review of BRS/PRD/SRS/TRD | — |
| Bootstrap | Approves phase summary | Generates workspace, docs, ADRs, CI | Reviews ADRs and threat model | — |
| Data model | Reads summary | Designs model, migrations, tests | Independent schema review | — |
| Backend | Reads summary, tries Swagger | Plans, builds, tests | Reviews diffs (review mode, read-only); writes adversarial tests when assigned (task mode, own worktree) | Optional adapter (disabled until verified) |
| Design | Provides logo and colors, runs prompts in Claude Design, approves designs | Builds PAGE-CATALOG and PAGE-MAP.html, audits exports | Reviews coverage | — |
| Frontend | Reviews pages on staging previews | Plans, builds, verifies fidelity | Reviews diffs | Optional adapter (disabled until verified) |
| Release | Approves production | Runs pipelines, verification, rollback plan | Final security review | — |

## 2.4 Phase exit summary (what the owner sees at every human gate)

```markdown
# Phase Summary — <STATE> → <NEXT STATE>
Gate: <GATE-ID> · Evidence records: <paths under ai/evidence/> · Reviews: <review record paths>
## Outcome in one paragraph
## What was built (links to code, docs, Swagger, previews)
## Evidence (tests, coverage, scans, load, screenshots) — each with command and result
## Decisions taken (ADR links) and assumptions still open
## Risks and known gaps (with severity and plan)
## What the next phase will do and what it needs from you
## Questions for the owner (only when the answer changes the next action)
1. <question>? a. <option> **(recommended)** · b. <option> · c. <option>
## Decision requested: APPROVE / APPROVE WITH CHANGES / REJECT
```

Questions are numbered and multiple choice; the recommended option comes first and is marked; each option states its consequence in a few words. A summary without a gate ID and evidence record paths is incomplete.

---
