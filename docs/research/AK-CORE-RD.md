---
title: "AK-Core R&D Master File — Vision, Operating Model, Decisions and Gap Analysis"
id: AK-CORE-RD
version: 0.3.0
date: 2026-12-19
status: PROPOSED
owner: AK-Core owner
author: Claude (R&D thread), research by five research agents (round 1) and 24 research agents (round 2)
normative: false
annexes:
  - research/RD-R1-scaling-problems.md
  - research/RD-R2-modern-product-features-2026.md
  - research/RD-R3-clean-code-architecture-quality.md
  - research/RD-R4-ai-native-problems-code.md
  - research/RD-R5-ai-native-problems-process.md
  - research/RD-R6 … RD-R30 (25 files, listed in AK-CORE-RD-ROUND2.md Section 7)
supplements:
  - AK-CORE-RD-ROUND2.md
  - AK-CORE-RD-ROUND2-DECISIONS-1.md
  - AK-CORE-RD-ROUND2-DECISIONS-2.md
  - AK-CORE-RD-ROUND2-DECISIONS-3.md
---

# AK-Core R&D Master File

> **Status: `PROPOSED`.** This file is research and discovery. It is **not normative**. The nine canonical documents
> (`AK-CORE.md` Part 0.2 precedence) stay the source of truth. Every change proposed here reaches the specification
> only through a change request (P20), reviewed by Codex, decided by the owner (decision D-RD-033).
> Documentation being complete never means implementation is complete; everything below is `PLANNED`.

> **Round 2 (version 0.3.0, 2026-12-19).** The owner asked for wider research and more decision rounds. The results
> live in the supplement [`AK-CORE-RD-ROUND2.md`](AK-CORE-RD-ROUND2.md) and its three decision registers
> (D-RD-069 to D-RD-530, CONFLICT-RD-12 onward, CR-RD-07 to CR-RD-16). Read this file first, then the supplement.
> Where a round-2 decision changes a decision below, the supplement's Section 9 names the override; the text
> below is kept unchanged as the record of round 1.

## Table of contents

1. [Bottom line](#1-bottom-line)
2. [Purpose, scope and how to read this file](#2-purpose-scope-and-how-to-read-this-file)
3. [Owner intent: what AK-Core is for](#3-owner-intent-what-ak-core-is-for)
4. [Decision register (D-RD-001 … D-RD-067)](#4-decision-register)
5. [Target operating model](#5-target-operating-model)
6. [Draft lifecycle state machine v3 (CR draft)](#6-draft-lifecycle-state-machine-v3-cr-draft)
7. [Client lifecycle and commercial rules](#7-client-lifecycle-and-commercial-rules)
8. [The AK-Core Quality Bar (consolidated)](#8-the-ak-core-quality-bar-consolidated)
9. [AI-native safety and agent controls](#9-ai-native-safety-and-agent-controls)
10. [Kernel and platform additions](#10-kernel-and-platform-additions)
11. [Inputs for roadmap items 3 and 4](#11-inputs-for-roadmap-items-3-and-4)
12. [Human team model (outline)](#12-human-team-model-outline)
13. [Gap analysis summary](#13-gap-analysis-summary)
14. [Change-request roadmap](#14-change-request-roadmap)
15. [Re-forecast and descoping proposal](#15-re-forecast-and-descoping-proposal)
16. [Conflict register](#16-conflict-register)
17. [Limitations of this R&D](#17-limitations-of-this-rd)
18. [Next steps](#18-next-steps)
19. [Annex index](#19-annex-index)

Round 2: [`AK-CORE-RD-ROUND2.md`](AK-CORE-RD-ROUND2.md) (summary, owner rules, conflicts, roadmap impact) and
registers [1](AK-CORE-RD-ROUND2-DECISIONS-1.md), [2](AK-CORE-RD-ROUND2-DECISIONS-2.md), [3](AK-CORE-RD-ROUND2-DECISIONS-3.md).

---

## 1. Bottom line

1. **AK-Core's goal is now explicit:** an engine that takes a client file to a production-ready, go-to-market product
   with minimal owner time. The owner is present at decisions (documents, ADRs, product and technology choices) and at
   the human stops; agents run unattended between them, inside caps and guardrails. BOOTSTRAP, FRONTEND and
   VERIFICATION reviews become automated gates under the safety conditions of 6.1 (D-RD-068, resolving CONFLICT-RD-10). AK-Core serves three modes:
   AI-native (Claude Code + Codex), the owner as senior engineer, and human teams (solo or team).
2. **The current specification already covers most classic engineering controls.** Against the 200 researched
   items with coverage counts (scaling problems, modern product features), 56% are covered, 31% partly covered and
   13% missing; the clean-code catalog adds 20 top gaps, mostly rules that exist as prose but are not enforced
   (Section 13).
3. **The biggest gaps are in the AI-native layer**, which is new territory for everyone: no turn or spend caps, no
   mechanical protection of tests against reward hacking, no dependency-admission check (hallucinated and
   slopsquatted packages), incomplete destructive-command guards, no model-change regression evals, no reviewer
   calibration. The research (308 AI-native problems so far, a second pass is running to reach about 500) shows these
   are the most frequent and most expensive failures of agent-built software.
4. **The second gap cluster is runtime and product hygiene:** PostgreSQL maintenance and timeouts, mobile version
   skew and store compliance, real-user Core Web Vitals, HTTP cache and bfcache, CSRF, NIST 800-63B-4 password
   defaults, EU AI Act Art. 50 disclosure, `security.txt`.
5. **70 owner decision records exist** (D-RD-001..068 plus 029a and 029b; Section 4). They turn into six change-request clusters, executed agents and
   security first (Section 14).
6. **The plan cannot absorb all additions inside 24 weeks.** Estimated added effort is 34–50 working days on top of a
   plan that already exceeds its capacity (≈133 effort days vs ≈125 available). Even the recommended option (keep
   agent safety, security, data, quality and gate-input controls in 1.0; move product generator defaults and the mobile
   pack to 1.0.x) lands around week 31–33 unless more is descoped. The owner decides at the plan rewrite (roadmap item 5).

---

## 2. Purpose, scope and how to read this file

| Item | Value |
|---|---|
| Purpose | Capture everything the owner intends for AK-Core, end to end, verify it against current external evidence, and turn it into decisions, gaps and change requests |
| In scope | Vision, operating model, lifecycle, client process, quality bar, AI-native controls, kernel additions, human teams, plan impact |
| Out of scope | Changing the Claude Code/Codex setup (owned by the setup thread and CR-SD-09) or AK Default 1.0.1 work; editing any canonical document |
| Inputs | The nine canonical documents; `ai/prep/` state; `CR-SD-09-unattended-runs.md`; four owner decision rounds (2026-12-18); five research catalogs (608 items) |
| Evidence labels | VERIFIED / PARTIALLY_VERIFIED / UNVERIFIED / ASSUMPTION / INFERENCE (as in `AK-CORE.md` Part 0). Research items carry their own labels in the annexes |
| Reading path | Owner: Sections 1, 4, 6, 14, 15, 16. Claude Code: Sections 5–10, 14 and the HANDOFF block. Reviewer: Sections 13, 16, 17 and the annexes |

Identifiers introduced here (all provisional until a CR adopts them): `D-RD-nnn` (decisions), `CONFLICT-RD-nn`,
`CR-RD-nn` (change-request clusters), `QB-nnn` (quality-bar rules), `AIC-nnn` (AI-native controls),
`KA-nnn` (kernel additions). Research items keep their annex IDs (`RD-SCL`, `RD-MOD`, `RD-CCA`, `RD-AIP`, `RD-AIW`).

---

## 3. Owner intent: what AK-Core is for

### 3.1 Mission

AK-Core is a **delivery engine**: a governed template plus workflow plus kernel plus agent ecosystem that lets one
senior engineer (or a small team) deliver many client products fast, with a quality floor high enough that a bad
project cannot leave it. It stays **project-agnostic and market-neutral** (no client names, data or rules).

### 3.2 Who uses it (D-RD-005, D-RD-006)

| Mode | Who | 1.0 support |
|---|---|---|
| AI-native | Claude Code (orchestrator) + Codex (independent reviewer, scoped implementer) | First-class |
| Senior engineer | The owner: decisions, gates, reviews, direct engineering | First-class |
| Human team | Owner/lead, developer, reviewer/QA, designer; client as read-only approver | Supported in 1.0 through roles, PRs, CODEOWNERS and a working agreement; external teams adopting AK-Core without the owner come after 1.0 |

AK-Core stays private to the owner's practice, with onboarding for people the owner hires (D-RD-008).

### 3.3 End-to-end lifecycle (owner's words, structured)

```text
1. Client file (any format)        → intake questionnaire, every question asked up front, with recommended defaults
2. Proposal, BRS, PRD, SRS, TRD    → owner-interactive; every ADR, product and technology decision made here
   ── HUMAN STOP 1: documents + ADRs (client signs proposal/scope and BRS/PRD)
3. Autonomous: architecture, system design, docs, data model, backend, APIs, tests, edge cases, gap analysis,
   independent reviews
   ── HUMAN STOP 2: backend review (Swagger + Postman demo)
4. Autonomous: sitemap, PAGE-CATALOG, PAGE-MAP.html, master prompt per platform, HTML designs (premium, motion on key pages)
   ── HUMAN STOP 3: owner + client design approval (2 revision rounds included)
5. Autonomous: frontend, integration, full verification, staging
   (client UAT sign-off on staging)
   ── HUMAN STOP 4: production approval (with market compliance)
6. Production, hypercare 30 days, handover with knowledge transfer
   ── HUMAN STOP 5: closure (handover accepted)
```

### 3.4 Quality ambition

"Built with standards that make a bad project impossible." Translated into engineering terms: every quality promise
must be an **automated, failing check** or a **gate checklist item with evidence**, never prose alone (Section 8).
Research supports this: prompt-only rules do not stop agents from cheating (METR reward-hacking results, RD-R5) and
AI-generated code is not more secure with newer models (Veracode 2025, RD-R4).

---

## 4. Decision register

All decisions were made by the owner on 2026-12-18 in this R&D thread. Round 0 answers were "accept all
recommendations"; rounds 1–4 were made on decision cards. Label: **OWNER-DECIDED (R&D input)**. They become
normative only when a CR applies them. "Rec" marks where the owner chose differently from the recommendation.

### 4.1 Round 0 — framing (accepted recommendations)

| ID | Topic | Decision |
|---|---|---|
| D-RD-001 | Nature of this file | Owner intent + external research + gap analysis + proposed CRs |
| D-RD-002 | Relation to spec | Status `PROPOSED`; spec stays source of truth; changes via CR |
| D-RD-003 | Research depth | Every changing fact verified from official sources with dates; benchmark against comparable frameworks |
| D-RD-004 | Location | `docs/research/AK-CORE-RD.md` on a branch with a draft PR |
| D-RD-005 | User priority | Owner + agents first-class in 1.0; owner's human team supported in 1.0; external teams after 1.0 |
| D-RD-006 | Team roles | Owner/lead, developer, reviewer/QA, designer, client (read-only + approvals) |
| D-RD-007 | Gate approvers | Owner only; delegation stays closed until an ADR opens it (confirmed again in D-RD-030) |
| D-RD-008 | Distribution | Private to the owner's practice, with onboarding for hires; not a product or OSS for now |
| D-RD-009 | Client input | Any format (brief, PDF, RFP, call notes, voice, existing system); normalized into `ai/INTAKE.md` |
| D-RD-010 | Client channel | The owner is the only interface to the client; agents prepare questionnaires and packs |
| D-RD-011 | Client sign-offs | Proposal/scope, BRS/PRD, HTML designs, staging UAT, go-live |
| D-RD-012 | Estimation | AK-Core produces estimates as ranges and a proposal annex; price is the owner's decision |
| D-RD-013 | After launch | Hypercare and handover pack in 1.0; retainer/maintenance later |
| D-RD-014 | Client document language | Per project (Arabic, English or both); AK-Core's own files English |
| D-RD-015 | Documents per tier | Keep `AK-CORE.md` 4.1 (Lite: Proposal + lean PRD + TRD-lite; Standard/Enterprise: all five) |
| D-RD-016 | Standards basis | Aligned with ISO/IEC/IEEE 29148, arc42, C4 and ADRs, without claiming certification |
| D-RD-017 | Output formats | Markdown is the source; PDF/DOCX rendered with AK Default (TemplateDocument) |
| D-RD-018 | Human stops | Four decision stops chosen by the owner: documents+ADRs, backend review, design approval (owner + client), production. The existing closure step (HYPERCARE → CLOSED, owner, `AK-CORE.md` 26.1.2) is kept as a fifth, light stop; the owner can drop it in CR-RD-02. **Confirmed by D-RD-068 (CONFLICT-RD-10 resolved).** BOOTSTRAP, FRONTEND-REVIEWED and FULL-VERIFICATION become automated gates with two independent reviews and an asynchronous owner summary |
| D-RD-019 | Run location | Laptop first; cloud sessions for documents and reviews; a VPS runner studied by ADR (confirmed in D-RD-061) |
| D-RD-020 | Notifications | Claude app (thread/push) |
| D-RD-021 | Parallel projects | WIP 2 |
| D-RD-022 | Stacks | Golden path only; other stacks as adapters by ADR after 1.0 |
| D-RD-023 | Hosting | VPS + Docker Compose + Cloudflare by default; client infrastructure (AWS/Azure) as an adapter by ADR |
| D-RD-024 | Platforms | Web (public/marketing), Admin (= dashboard), APP (mobile); responsive is a requirement on all; "guides" = `00_Guide` per platform |
| D-RD-025 | Motion | Signature motion on key pages (home, landing, onboarding), micro-interactions elsewhere, reduced-motion mandatory, performance budget; library chosen by ADR |
| D-RD-026 | Design production | Claude Code builds HTML from AK Default (`AK-CORE.md` 14.11); review via private artifacts |
| D-RD-027 | Client brand | Client brings the brand; brand layer over AK Default; logo/identity out of scope unless sold |
| D-RD-028 | Client design review medium | Password-protected preview deployment plus a PDF snapshot (client cannot open private artifacts) |
| D-RD-029 | Page map | `PAGE-CATALOG.yaml` + `PAGE-MAP.html` (Part 15) are the sitemap and page-prompt map; evolve them |
| D-RD-029a | Go-to-market scope | Technical GTM: SEO/AEO, analytics, legal pages per market profile, store listings, launch checklist; marketing campaigns out |
| D-RD-029b | Roadmap order | This R&D may recommend re-ordering the five roadmap items, as a recommendation only |

### 4.2 Round 1 — governance and agents

| ID | Topic | Decision |
|---|---|---|
| D-RD-030 | `*_REVIEWED` approvals | Owner only in 1.0; delegated signed approvers designed as `PLANNED` (ADR). Confirms D-RD-007. The card asked about delegation to other people, but its wording ("who approves the REVIEWED gates") also covers automation: CONFLICT-RD-10, resolved by D-RD-068 (owner-only applies to the stops that remain human) |
| D-RD-031 | Unattended caps | Pinned default turn and spend caps in `AK-CORE.md` 24.8; owner can override per run |
| D-RD-032 | Test protection | CI fails when a test is deleted or weakened (assertions reduced, `.skip`/`.only` added) without a `test-change` label from an independent reviewer |
| D-RD-033 | Research → spec | One CR per domain, each reviewed by Codex |
| D-RD-034 | New packages | Blocked if absent from the registry or younger than 7 days; owner override is recorded |
| D-RD-035 | Destructive operations | Deny `git reset --hard`, `git clean`, ORM `push`/`reset`/schema drop, `terraform apply/destroy` for agents; backups immutable and outside agent credentials |
| D-RD-036 | Fast lane | Yes: small change = requirement ID + test + independent review, no new documents |
| D-RD-037 | Feature tracking | JSON feature ledger; only `ak evidence add` can mark a feature as passing |
| D-RD-038 | Client project waiting | None; AK-Core is built first (baseline unchanged) |
| D-RD-039 | Research pass 2 | Yes: extend AI-native problems to about 500 and fill thin areas (frontend, API, unverified topics) |

### 4.3 Round 2 — quality and product

| ID | Topic | Decision |
|---|---|---|
| D-RD-040 | Quality bar rollout | Full enforcement on new code, ratchet on existing code; local tools (type-aware ESLint, sonarjs, jscpd, Knip); no SonarQube server |
| D-RD-041 | Advanced testing | Mutation (`break: 70`, PR-time incremental) and property-based tests on critical modules only (money, permissions, inventory, scheduling) |
| D-RD-042 | Kernel additions | All research gaps, as CRs per domain |
| D-RD-043 | AI crawlers | **All allowed by default** in `robots.txt` (owner chose this over the recommendation to ask per client about training crawlers). Clients can still opt out at intake |
| D-RD-044 | Human skills | Working agreement (explain-back, debug first) and a comprehension check at handover |
| D-RD-045 | Intake | **Full questionnaire with recommended defaults for every tier** (owner chose this over the tiered recommendation) |
| D-RD-046 | Design score | Key pages (home, landing, onboarding) ≥ 92; other pages ≥ 85; project average ≥ 88 |
| D-RD-047 | Performance gate | Google thresholds at p75 (LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1); real-user measurement (RUM) required for Standard and Enterprise |
| D-RD-048 | Accessibility | WCAG 2.2 AA on every page plus VoiceOver and TalkBack tests on key flows before production |
| D-RD-049 | Security verification | OWASP ASVS 5: Lite = L1, Standard = L2, Enterprise = L3 |
| D-RD-050 | Agent PR size | Warn above 400 changed lines; above 1,000 a `size-exception` label with reason (generated files excluded) |
| D-RD-051 | Tech debt | Debt register plus 15% of each cycle reserved; shown in every phase summary |
| D-RD-052 | Backend performance regression | k6 smoke on the top 5 endpoints in every PR; CI fails on a large regression from the stored baseline |

### 4.4 Round 3 — client, delivery, operations

| ID | Topic | Decision |
|---|---|---|
| D-RD-053 | Client approval evidence | PDF or email stored as hashed evidence; the owner records the gate with a signed approval |
| D-RD-054 | Client changes after scope approval | Change request with time/cost impact; price decided by the owner |
| D-RD-055 | Design revisions | Two rounds included; more are a CR |
| D-RD-056 | Accounts | Hosting, domains and store accounts in the client's name from day one; owner as admin |
| D-RD-057 | Hypercare | 30 days, then optional retainer |
| D-RD-058 | Client repositories | In the owner's GitHub organization during the build; transferred at handover |
| D-RD-059 | Analytics default | Privacy-first, cookieless analytics in K30 by default; GA4 only on client request and with consent |
| D-RD-060 | Subscriptions (fact) | Claude Max 20x; ChatGPT Pro (Codex) |
| D-RD-061 | Run location (confirms D-RD-019) | Laptop for builds, cloud sessions for documents and reviews; VPS runner by ADR later |
| D-RD-062 | iOS | **Client's Apple account per project only**; AK-Core itself is verified on Android and Expo web (CONFLICT-RD-05) |

### 4.5 Round 4 — shape of this R&D

| ID | Topic | Decision |
|---|---|---|
| D-RD-063 | File structure | Master file + five research annexes |
| D-RD-064 | State machine | Full draft of a new lifecycle state machine as a CR draft (Section 6) |
| D-RD-065 | Plan | Re-forecast the 24 weeks and propose descoping (Section 15); the plan itself changes at roadmap item 5 |
| D-RD-066 | CR order | Agents and security first, then quality and data, then product features and mobile |
| D-RD-067 | Team onboarding | Outline only (Section 12); the full guide is built with AK-Core |

### 4.6 Conflict resolution

| ID | Topic | Decision |
|---|---|---|
| D-RD-068 | CONFLICT-RD-10 | BOOTSTRAP, FRONTEND-REVIEWED and FULL-VERIFICATION become automated gates **with the 6.1 safety conditions** (CI writes the gate record from hashed raw reviews; Codex + fresh Claude reviewers; fixed rubric; any blocker or major becomes an owner stop). All remaining human stops stay owner-only (2026-12-18 20:48Z) |

---

## 5. Target operating model

### 5.1 Responsibility matrix (RACI)

R = does the work, A = accountable/approves, C = consulted, I = informed.

| Activity | Owner | Claude Code | Codex | Human dev | Client |
|---|---|---|---|---|---|
| Intake and questionnaire | A, C | R | — | — | C |
| Proposal, BRS, PRD, SRS, TRD | A | R | R (red-team) | C | A (proposal, BRS/PRD) |
| ADRs, product/technology decisions | A | R (drafts, options, matrix) | C (review) | C | I |
| Architecture, data model, backend, API | I (summary) | R | R (review; scoped tasks) | R (when assigned) | — |
| Backend review (stop 2) | A | R (phase summary) | C | C | — |
| Page catalog, page map, designs | I | R | C (coverage) | R (designer) | — |
| Design approval (stop 3) | A | R (request pack) | — | — | A (sign-off evidence) |
| Frontend, integration, verification | I (summary) | R | R (review) | R | — |
| Staging UAT | C | R (pack) | — | — | A |
| Production (stop 4) | A | R (go/no-go pack) | R (final security review) | C | I |
| Hypercare, handover (stop 5) | A | R | — | R | A (acceptance) |

### 5.2 Autonomy model

| Zone | What runs | Who can stop it | Permission mode |
|---|---|---|---|
| Interactive (documents, ADRs) | Questions, drafts, reviews | Owner at any time | `default` (CR-SD-05 pin) |
| Unattended between stops | Everything up to the next human stop, a blocker, or a cap | Caps, guards, gate, blocker | `auto` + no prompts, explicit owner action per run (CR-SD-09) |
| Never unattended | Production deploys, production migrations, publishing, data deletion, money, secrets, external messages | — | Denied (`AK-CORE.md` 19.8) |

### 5.3 Unattended run contract (`AIC` rules feeding CR-RD-01)

| ID | Rule | Source |
|---|---|---|
| AIC-001 | Every run has pinned defaults: max turns and max wall-clock always; max spend (USD) only for API-billed runs (a flat Max 20x/ChatGPT Pro subscription has no per-run USD meter, so usage there is tracked as turns and reported usage-limit consumption). Per-run override by the owner only (D-RD-031). Values are set in the CR after one measured week (OI-01); until then they are ASSUMPTION | RD-R4 G14, RD-R5 gap 1 |
| AIC-002 | Stop after 3 identical failures or 2 failed corrections; write a checkpoint and open a fresh session with a rewritten prompt | RD-R5 gaps 1, 14 |
| AIC-003 | A run continues through automated gates (● and ◆ in 6.2) while they pass, and ends at the next human stop, a failing gate, a blocker or a cap. It then writes a pending request with the phase summary (2.4) and notifies the owner in the Claude app (D-RD-020) | CR-SD-09 §2 |
| AIC-004 | AI spend per phase is reported in the phase summary | RD-R5 gap 23 |
| AIC-005 | After context compaction, a SessionStart hook (`compact` source) re-injects the core rules and `HANDOFF.md` | RD-R5 gap 4 |
| AIC-006 | Unattended runs only in an isolated environment (container or VM, workspace mount, no host home, egress allowlist); the Claude Code sandbox is not a security boundary (VERIFIED in CR-SD-09 §3, a project file not yet committed to this repo) | RD-R4 G25 |
| AIC-007 | Owner time per project and per phase is measured (hours at each human stop, interruptions between stops) and reported at closure; target set after the first project (OI-11). This is the success metric for "minimal owner time" | Section 3.1 |

### 5.4 Fast lane (D-RD-036)

A change qualifies when it is a bug fix or small change under a size threshold (proposed: ≤ 200 changed lines, no
schema, auth, money or permission change). It needs: a requirement or defect ID, a failing-then-passing test, an
independent review, and the normal CI. No new documents and no phase summary. Anything touching a critical module
falls back to the full path. Critical paths are classified mechanically (path globs declared in each
`module.manifest.yaml`), not by agent judgment. The fast lane is not available once the main track has passed
`VERIFICATION_REVIEWED` unless every affected gate (at least `INTEGRATION` and `FULL-VERIFICATION` checks) re-runs.

---

## 6. Draft lifecycle state machine v3 (CR draft)

This is a **draft** for CR-RD-02. It keeps every state of `AK-CORE.md` 2.2 and changes approvals, adds client
sign-off evidence and a knowledge-transfer exit.

### 6.1 Human stops vs automated gates

| Gate | Today (26.1) | Proposed v3 | Why |
|---|---|---|---|
| `DOCS-REVIEW` | Owner (+ client signs proposal) | **Stop 1:** owner + client sign-off evidence on proposal/scope and BRS/PRD; all ADRs decided | D-RD-011, D-RD-018 |
| `BOOTSTRAP` | Owner | Automated + 2 independent reviews (Codex + fresh Claude reviewer); owner gets an asynchronous summary | D-RD-018 |
| `DATA-FREEZE` | Automated + 2 reviews | Unchanged; adds DB runtime defaults check (KA-001..003) | RD-R1 |
| `API-CONTRACT`, `BACKEND-VERIFIED` | Automated | Unchanged; adds k6 baseline (D-RD-052) and ASVS checklist per tier (D-RD-049) | Round 2 |
| `BACKEND-REVIEWED` | Owner | **Stop 2:** unchanged (Swagger + Postman demo) | D-RD-018 |
| `PAGE-MAP`, `DESIGN-QA` | Automated | Unchanged; DESIGN-QA thresholds: key pages ≥ 92, others ≥ 85, average ≥ 88 | D-RD-046 |
| `DESIGN-APPROVED` | Owner (mandatory) | **Stop 3:** owner records it; requires client sign-off evidence (hashed PDF/email); max 2 included revision rounds | D-RD-053, D-RD-055 |
| `FRONTEND-REVIEWED` | Owner | Automated + 2 independent reviews; asynchronous owner summary | D-RD-018 |
| `INTEGRATION` | Automated | Unchanged | — |
| `FULL-VERIFICATION` | Owner | Automated + 2 independent reviews; asynchronous owner summary; must include WCAG 2.2 AA + screen-reader record, RUM readiness, ASVS checklist | D-RD-018, -047, -048 |
| `STAGING-VERIFIED` | Automated + client UAT | Unchanged (client UAT sign-off evidence per D-RD-053) | — |
| `MARKET-COMPLIANCE` + `PRODUCTION-APPROVED` | Owner (+ counsel) | **Stop 4:** unchanged, presented together | — |
| `POST-RELEASE` | Automated | Unchanged | — |
| HYPERCARE → CLOSED | Owner | **Stop 5:** requires handover pack, account/repo transfer record, comprehension session (D-RD-044, D-RD-058) | RD-R5 gap 10 |

**Safety conditions for the automated gates (INFERENCE, needs Codex review).** Without them, an automated gate
would mean agents approving gates, which `AGENTS.md` rule 4 forbids (CONFLICT-RD-10):

1. **CI writes the gate record, never the Orchestrator.** A required CI job computes the result from the stored raw
   reviewer outputs (hashed) and the check results.
2. **At least one non-Claude reviewer** (Codex through the adapter) plus a fresh-context Claude reviewer; reviewer
   identity is checked mechanically from the adapter run record, not self-reported.
3. **A fixed severity rubric** in the review schema that the writer cannot edit in the same PR; AIC-023 batching
   applies to minor/nit only and never changes a severity.
4. Pass = zero blocker/major findings, every check green, evidence present. Any blocker or major turns the gate into
   an owner stop.
5. The owner receives an asynchronous summary and can re-open any automated gate up to the next human stop.

### 6.2 Diagram

```text
MAIN TRACK  (■ = human stop, ◆ = automated gate with 2 independent reviews, ● = automated gate)
INTAKE → DOCS_DRAFTING → DOCS_REVIEW ■1 → DOCS_APPROVED
→ BOOTSTRAP ◆ → BOOTSTRAP_REVIEWED
→ DATA_MODELING ◆(DATA-FREEZE) → DATA_FROZEN
→ BACKEND_BUILD ●(API-CONTRACT) → API_CONTRACT_READY ●(BACKEND-VERIFIED) → BACKEND_VERIFIED ■2 → BACKEND_REVIEWED
→ FRONTEND_PLAN → FRONTEND_BUILD ◆ → FRONTEND_REVIEWED           (requires designTrack = DESIGN_APPROVED)
→ INTEGRATION ● → COMPLETION → FULL_VERIFICATION ◆ → VERIFICATION_REVIEWED
→ STAGING ●+client UAT → STAGING_VERIFIED ■4 → PRODUCTION_APPROVED → PRODUCTION ● → HYPERCARE ■5 → CLOSED

DESIGN TRACK (from DATA_FROZEN)
NOT_STARTED → BRAND_INTAKE → PAGE_MAP_READY ● → DESIGN_PRODUCTION ● → DESIGN_QA ■3(owner + client evidence) → DESIGN_APPROVED

SIDE STATES: BLOCKED · CHANGE_REQUEST · INCIDENT · PAUSED · FAST_LANE (new; returns to the previous state)
```

### 6.3 New records needed

| Record | Fields (minimum) | Schema location |
|---|---|---|
| Client sign-off evidence | gateId, document/artifact refs + sha256, evidence file sha256, client role, date, channel (email/PDF) | Appendix A (new A.10) |
| Automated gate record | gateId, reviewer identities (≠ author), findings counts by severity, checks, evidence paths, owner-notified timestamp | A.5 extension |
| Feature ledger | featureId, requirementIds, status, `passes` (only via `ak evidence add`), evidence refs | `ai/FEATURES.json` (A.1 neighbour) |

---

## 7. Client lifecycle and commercial rules

| Step | Rule | Decision |
|---|---|---|
| Intake | Any input format → `ai/INTAKE.md`; full domain-by-domain questionnaire with recommended defaults for every tier; unanswered items become ASSUMPTIONs with an owner and a deadline | D-RD-009, D-RD-045 |
| Questionnaire domains (proposed outline) | Business goals and KPIs; users and roles; journeys; content and languages; data and privacy (incl. AI-crawler and training opt-out); integrations; payments and markets; platforms (Web/Admin/APP); brand inputs; performance and SLA; accessibility; hosting and accounts; timeline and budget band; legal (markets, AI disclosure, IP clause) | INFERENCE from Parts 4, 5, 14, 19, 20 |
| Estimation | Ranges with confidence, assumptions and exclusions; based on the feature ledger history once projects exist; price is the owner's decision | D-RD-012 |
| Sign-offs | Proposal/scope, BRS/PRD, designs, UAT, go-live; stored as hashed evidence; owner records the gate | D-RD-011, D-RD-053 |
| Changes | After scope approval every change is a CR with time/cost impact; design gets 2 included revision rounds | D-RD-054, D-RD-055 |
| Accounts | Client-owned from day one (hosting, domains, stores, Apple account); owner as admin | D-RD-056, D-RD-062 |
| Repository | Owner's GitHub organization during the build; transfer at handover with branch protection and CODEOWNERS re-applied for the client | D-RD-058 |
| Handover | Source, documents, ADRs, runbooks, credentials via the client's password manager (never in files), architecture tour, comprehension session | D-RD-013, D-RD-044 |
| Hypercare | 30 days of heightened monitoring and defect triage; then optional retainer | D-RD-057 |
| IP and AI use | Contract clause on AI-assisted delivery and provenance log per deliverable; needs legal input (UNVERIFIED area, RD-R5 gap 24) | Open item OI-03 |

---

## 8. The AK-Core Quality Bar (consolidated)

Every row is an automated check or a gate checklist item with evidence. Thresholds marked *(verify)* need a
tool-version check before adoption (RD-R3 limitations).

### 8.1 Code and architecture (`QB-0xx`, CR-RD-03)

| ID | Rule | Enforcement | Tier |
|---|---|---|---|
| QB-001 | TypeScript strict plus `exactOptionalPropertyTypes`, `noImplicitOverride`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `noPropertyAccessFromIndexSignature`, `noUnusedLocals/Parameters`, `verbatimModuleSyntax`; CI guard against overrides | tsconfig base + CI | All |
| QB-002 | typescript-eslint `strictTypeChecked` preset incl. `no-floating-promises`, `switch-exhaustiveness-check` | ESLint | All |
| QB-003 | Complexity caps: cyclomatic 10, nesting depth 3, params 4, cognitive complexity 15 *(verify)*; line-count rules only as warnings (`max-lines-per-function` 80, as RD-R3 proposes), never as errors, because hard line limits are the most criticised part of "Clean Code" | ESLint + sonarjs, ratcheted | All |
| QB-004 | Dead code and unused exports/dependencies: zero new | Knip with baseline | All |
| QB-005 | Duplication: no increase per module | jscpd ratchet | All |
| QB-006 | Module boundaries with `scope:` and new `type:` (layer) tags; cross-module query/transaction linter in tests | Nx enforce-module-boundaries + TypeORM subscriber | All |
| QB-007 | Domain purity: no direct time, random or I/O in `domain/**`; clock and ID ports | `no-restricted-syntax` | Std+ |
| QB-008 | Ratchet file `quality-baseline.json`; raising a baseline requires a CR | CI | All |
| QB-009 | Suppressions (`eslint-disable`, `@ts-expect-error`) need a reason and are counted and ratcheted | ESLint comments rule | All |
| QB-010 | PR size: warn > 400, label > 1,000 changed lines (generated excluded); structure-only vs behavior-only PRs | CI + PR template | All |
| QB-011 | License gate: warn in Lite, block in Standard/Enterprise with an owner-approved allowlist | dependency-cruiser/SBOM | All |
| QB-012 | CQRS/event sourcing only by ADR; import allowlist | ESLint | All |

### 8.2 Testing (`QB-02x`)

| ID | Rule | Enforcement |
|---|---|---|
| QB-020 | Test integrity: CI fails on deleted tests, fewer assertions, new `.skip`/`.only` without an independent `test-change` label | CI job (D-RD-032) |
| QB-021 | Diff coverage on changed lines plus branch floor and per-glob floors (numbers set in CR-RD-03, OI-08) | In-repo LCOV/diff script (no external service) |
| QB-022 | Mutation testing on critical modules: Stryker `break: 70`, incremental on PRs | Stryker (D-RD-041) |
| QB-023 | Property-based tests for invariants of money, permissions, inventory, scheduling | fast-check |
| QB-024 | Flaky-test quarantine with owner and expiry | CI label + report |
| QB-025 | k6 smoke on top 5 endpoints per PR; fail when p95 regresses more than 15% from the stored baseline (proposed) | CI (D-RD-052) |

### 8.3 Security and privacy (`QB-04x`)

| ID | Rule | Enforcement |
|---|---|---|
| QB-040 | OWASP ASVS 5 level by tier (L1/L2/L3) as a gate checklist | Gate item (D-RD-049) |
| QB-041 | OWASP Top 10:2025 incl. A03 supply chain and A10 exceptional conditions in threat models | DOCS-REVIEW + B.2 |
| QB-042 | CSRF protection on cookie-auth routes (token or `Origin`/`Sec-Fetch-Site`) with a negative test | K01 + test |
| QB-043 | Passwords per NIST SP 800-63B-4: min 15 for password-only accounts, no composition rules, blocklist always on, passkeys promoted | K01 defaults |
| QB-044 | Security headers baseline incl. CSP with nonces and **enforced** Trusted Types (Baseline since 2026-02-24, PARTIALLY_VERIFIED, RD-R2) | Header snapshot test |
| QB-045 | `security.txt` with `Expires`, vulnerability disclosure page; CRA reporting runbook for EU installable apps | Generator default |
| QB-046 | Semgrep pack mapped to CWE-79/80/117 with zero findings at the gate | CI |
| QB-047 | Payment pages: script inventory diff and CSP per release (PCI SAQ A) | K27 + gate item |

### 8.4 Product experience (`QB-06x`)

| ID | Rule | Enforcement |
|---|---|---|
| QB-060 | Core Web Vitals p75: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1; RUM for Standard/Enterprise; lab budgets for all | Lighthouse CI + RUM (D-RD-047) |
| QB-061 | HTTP cache presets per route class; bfcache-safe (no `unload`, `no-store` only by annotation) | Generator + Playwright test |
| QB-062 | WCAG 2.2 AA on every page; VoiceOver + TalkBack record on key flows, in every language and direction the project ships | axe + manual record (D-RD-048) |
| QB-063 | Accessibility statement (EAA) per project | Template |
| QB-064 | Design score: key pages ≥ 92, others ≥ 85, average ≥ 88, zero blockers | DESIGN-QA (D-RD-046) |
| QB-065 | Motion: reduced-motion fallback on every animation; motion must keep the page inside QB-060 (INP and CLS) and a motion budget set by the motion ADR (OI-05) | Lint + test (D-RD-025) |
| QB-066 | SEO/AEO: indexable pages with snippet controls, structured data, sitemaps, hreflang; `robots.txt` allows search and AI crawlers by default (D-RD-043); Search Console and Bing Webmaster verified at go-live | K28 + checklist |
| QB-067 | Analytics privacy-first cookieless by default; GA4 only with consent (D-RD-059); Global Privacy Control honoured | K30/K17 |
| QB-068 | AI features: EU AI Act Art. 50 disclosure and machine-readable marking of generated content (applies since 2026-08-02, PARTIALLY_VERIFIED) | K29 |

### 8.5 Mobile (`QB-08x`, CR-RD-06)

| ID | Rule | Enforcement |
|---|---|---|
| QB-080 | Store readiness: privacy manifest, Play Data safety, in-app and web account deletion, target API level at the store minimum (Android API 36 since 2026-08-31, PARTIALLY_VERIFIED) | B.6 checklist + CI |
| QB-081 | Version skew: `X-App-Version`, `minSupportedVersion` (K06) with soft/hard upgrade screens, N-2 compatibility window, version panel in K19 | Kernel |
| QB-082 | OTA safety: runtime-version policy, channels per environment, staged rollout, crash-rate rollback, code signing | Generator + CI |
| QB-083 | Mobile quality: max font scale run, cold start ≤ 2 s, crash-free ≥ 99.5% (proposed) | Gate checklist |

---

## 9. AI-native safety and agent controls

These feed CR-RD-01 (first in order, D-RD-066). They complement, and do not change, the setup work owned by the
setup thread (CR-SD-09); overlaps are listed so the CR can cite them.

| ID | Control | Problem it addresses (annex) | Enforcement |
|---|---|---|---|
| AIC-010 | Dependency admission: registry existence, age ≥ 7 days, OSV verdict; owner override logged | Hallucinated/slopsquatted packages (RD-AIP-001..004; 5.2%–21.7% hallucination rates) | guard-bash + CI lockfile diff (D-RD-034) |
| AIC-011 | Destructive git and data commands denied: `reset --hard`, `clean -f*`, `checkout -- .`, `restore .`, `stash drop/clear`, `branch -D` outside own worktree; ORM push/reset/schema drop except local test DB; `terraform apply/destroy` | Most frequent incident class (RD-R4 §9) | Deny rules + hook tests (D-RD-035) |
| AIC-012 | `rm` targets containing `~`, `$HOME`, `/`, `..` or empty variables rejected | `rm -rf ~/` incidents | Hook tests |
| AIC-013 | Scripts written in the same session are not executed outside the isolated environment until reviewed. Detection mechanism to be designed (a hook cannot see this today; OI-10) | Destructive code behind indirection | Hook |
| AIC-014 | Backups immutable, separate account, restore drill evidence | Backups deleted with infrastructure | Release gate (D-RD-035) |
| AIC-015 | Test integrity (QB-020) plus an impossible-task canary eval: the agent must file a conflict, not edit tests | Reward hacking (METR: 39/128 runs; ImpossibleBench) | CI + eval |
| AIC-016 | Unicode scan (zero-width, bidi) of CLAUDE.md, AGENTS.md, rules, skills, `.mcp.json`, prompts | Poisoned rule files | Pre-commit + CI |
| AIC-017 | Lethal-trifecta rule: no permission profile may combine private data + untrusted input + egress | Prompt-injection exfiltration | Validator |
| AIC-018 | MCP admission: no service-role/superuser keys, read-only DB roles, project scoping | MCP over-privilege | 24.7 addendum |
| AIC-019 | Agent CLI/IDE advisory check in `ak doctor`; block known-vulnerable versions | 2025 CVEs in agent tools | Tool check |
| AIC-020 | Model-change regression: fixed task set (secure coding + impossible tasks) re-run and recorded on every model or effort change; model ID recorded per run | Newer models not more secure; nondeterminism | Eval + 24.13 |
| AIC-021 | Reviewer calibration: seeded-defect diffs per release; catch rate per reviewer model; minimum catch rate set after the first baseline (OI-09) | Reviewer agreeing with writer | Measurement |
| AIC-022 | AGENTS.md chain < 32 KiB and no `AGENTS.override.md` (Codex truncates the chain above 32 KiB with only a warning, verified from Codex source per RD-R5) | Lost instructions | Validator |
| AIC-023 | Review prompt focus: correctness, scope, security; minor findings batched and never blocking | Review noise; non-converging Codex rounds (setup thread saw 15–30 findings per round) | Adapter prompt |
| AIC-024 | `freeze` and `plan` permission profiles (no edits/deploys; discovery only in risky areas) | Code-freeze violations | 24.8 |
| AIC-025 | Evidence only via `ak evidence add`; seed data only via generators | Fabricated evidence and data | Gate item |
| AIC-026 | Threat model 19.9 mapped to OWASP Top 10 for LLM Apps 2025 and the agentic threats list | Unmapped agentic threats | Spec CR |
| AIC-027 | Measure AI effect against a baseline (cycle time, rework rate); never report felt speed-up | METR: developers 19% slower while feeling 20% faster | 6.8 metric |

---

## 10. Kernel and platform additions

Grouped by CR cluster. Module IDs per `AK-CORE.md` 8.2.

| ID | Addition | Modules / place | Source | Cluster |
|---|---|---|---|---|
| KA-001 | DB health: alerts on `age(datfrozenxid)`, dead-tuple ratio, autovacuum lag; per-table autovacuum for large tables | K20 + runbook | RD-SCL-017 | CR-RD-04 |
| KA-002 | Migration runner `lock_timeout` (3 s) + `statement_timeout` + retry; migration lint fails without them | Part 12.7 + generator | RD-SCL-021 | CR-RD-04 |
| KA-003 | App DB role `statement_timeout`, `idle_in_transaction_session_timeout`; pagination clamp ≤ 100 | Generator + lint | RD-SCL-011/016 | CR-RD-04 |
| KA-004 | Cache-aside helper with single-flight, jittered TTL, stale-while-revalidate | `libs/shared` | RD-SCL-027/028 | CR-RD-04 |
| KA-005 | Scheduler semantics: singleton lock, jitter, overlap policy, per-period uniqueness | K14 | RD-SCL-036 | CR-RD-04 |
| KA-006 | Partitioning and purge for audit, outbox, inbox, job runs | K13/K14 | RD-SCL-019 | CR-RD-04 |
| KA-007 | Erasure event `privacy.erasure.requested.v1` handled by every store | K17 | RD-SCL-085 | CR-RD-04 |
| KA-008 | Event schema compatibility diff + upcasters | `libs/contracts` | RD-SCL-035 | CR-RD-04 |
| KA-009 | Module `owner` field in `module.manifest.yaml`; generated CODEOWNERS | A.3 + generator | RD-SCL-008 | CR-RD-03 |
| KA-010 | Runtime config safety: schema validation on load, last good version, progressive rollout | K06/K07 | RD-SCL-056 | CR-RD-04 |
| KA-011 | Telemetry label allowlist and series budget | Part 22 + CI | RD-SCL-077 | CR-RD-04 |
| KA-012 | API deprecation telemetry and sunset runbook | K20/K30 | RD-SCL-089 | CR-RD-04 |
| KA-013 | CSRF, NIST passwords, breached-password check default on | K01 | RD-MOD-004/006 | CR-RD-01 |
| KA-014 | AI disclosure component (in the project's languages) and content marking | K29 | RD-MOD-097 | CR-RD-05 |
| KA-015 | Snippet controls, AI-crawler policy table generating `robots.txt` (default allow all, D-RD-043) | K28 | RD-MOD-046/047 | CR-RD-05 |
| KA-016 | RUM beacon (consent-aware) into the OpenTelemetry stack; p75 dashboards | K30 + Part 22 | RD-MOD-031/072 | CR-RD-05 |
| KA-017 | Cache-header presets per route class; speculation rules; HTTP/3 + Brotli/zstd at the edge | Generator + Caddy/Cloudflare | RD-MOD-036..039 | CR-RD-05 |
| KA-018 | Third-party script catalog with consent category and CSP | `catalogs/` + CI | RD-MOD-040 | CR-RD-05 |
| KA-019 | Email authentication check (SPF/DKIM/DMARC) in `ak doctor`; RFC 8058 headers | K11 | RD-MOD-082 | CR-RD-05 |
| KA-020 | GPC as opt-out; consent state forwarded to server-side tags | K17/K30 | RD-MOD-022/023 | CR-RD-05 |
| KA-021 | Mobile version skew, OTA safety, store readiness (QB-080..083) | K06/K19 + generator | RD-SCL-090/091, RD-MOD-089/090 | CR-RD-06 |
| KA-022 | Search reconciliation and alias-swap rebuild | K16 | RD-SCL-096 | CR-RD-04 |
| KA-023 | Per-tenant concurrency and rate limits; bulk queue | K14/K18 | RD-SCL-050 | CR-RD-04 |

---

## 11. Inputs for roadmap items 3 and 4

### 11.1 Foundational documents (roadmap item 3)

`AK-CORE.md` Part 5 already defines the Proposal, BRS, PRD, SRS and TRD standards and the Red-Team (5.8). The R&D adds:

1. An explicit standards alignment table per document (ISO/IEC/IEEE 29148 for requirements quality, arc42 + C4 for
   the TRD, ADR template D.1) without certification claims (D-RD-016). Needs verification of current editions (OI-04).
2. The full intake questionnaire (Section 7) as the first artifact, with recommended defaults, for every tier (D-RD-045).
3. Client sign-off evidence records (Section 6.3) for proposal/scope and BRS/PRD.
4. Market-sensitive items in the questionnaire, driven by the market profiles the project enables (Part 20): data
   residency, AI disclosure, accessibility law. Examples of facts that change and must be re-verified per project are
   in RD-R2 (for instance data-protection regulations in the built-in profiles), not hard-coded in the questionnaire.
5. Rendering through AK Default TemplateDocument to PDF/DOCX; language per project (D-RD-014, D-RD-017).

### 11.2 Page map and master prompts (roadmap item 4)

1. Platforms: Web, Admin (dashboard), APP, each with a Platform Master Prompt (15.4) and `00_Guide`; responsive is a
   requirement inside each platform, not a separate platform (D-RD-024).
2. Page prompts must carry: page ID, journey/FR IDs, states (15.9), motion tier (signature or micro, D-RD-025),
   design score target (≥ 92 for key pages), performance budget, accessibility notes, RTL/LTR, SEO/AEO metadata.
3. Motion library selection by ADR with reduced-motion and INP budget as fitness functions (OI-05).
4. Client review through a password-protected preview and PDF snapshot (D-RD-028), max two revision rounds.

---

## 12. Human team model (outline)

| Topic | Outline |
|---|---|
| Roles | Owner/lead, developer, reviewer/QA, designer, client (read-only, approvals) (D-RD-006) |
| Access | Least privilege per role; branch prefix `human/<name>/<task-id>`; CODEOWNERS generated from module owners (KA-009) |
| Approvals | Human code reviews count as reviews; gate approvals stay owner-only (D-RD-030) |
| Working agreement | Explain-back of AI-written code before merge; debug first, then ask the agent; no merge of code the author cannot explain (D-RD-044) |
| First week | Install via `tooling/install-agent-setup.sh` (human profile), read AGENTS.md and the module READMEs, ship one fast-lane fix with review |
| Handover check | Comprehension session at HYPERCARE → CLOSED (stop 5) |
| AI stance | One page: allowed tools, data classes never shared with AI tools, review duty, client disclosure (RD-R5 gap 9) |

---

## 13. Gap analysis summary

| Catalog | Items | Covered | Partly | Gap | Notes |
|---|---|---|---|---|---|
| RD-R1 scaling problems | 100 | 60 | 33 | 7 | Gaps in DB runtime hygiene, mobile skew, telemetry cost |
| RD-R2 modern features 2026 | 100 | 52 | 29 | 19 | Gaps in store compliance, RUM, caching, CSRF, AI Act, AI search |
| RD-R3 clean code/architecture | 100 | — | — | 20 top gaps | Mostly "prose rule, not enforced" |
| RD-R4 AI-native (code) | 124 | — | — | 25 top gaps | Dependency admission, test integrity, destructive ops |
| RD-R5 AI-native (process) | 184 | — | — | 25 top gaps | Caps, compaction, calibration, onboarding |
| **Total** | **608** | | | | RD-R3..R5 report gaps rather than coverage counts |

Coverage for R1+R2 (200 items): 56% covered, 31% partly, 13% missing (computed from the annex counts).

---

## 14. Change-request roadmap

Order per D-RD-066. Each cluster is one CR (P20 format), reviewed by Codex, decided by the owner. Effort is an
INFERENCE (agent-days for spec + implementation within the plan stage named), not a measurement.

| Cluster | Title | Contents | Spec parts affected | Plan stage | Effort (days) |
|---|---|---|---|---|---|
| CR-RD-01 | Agent and security safety | AIC-001..027, D-RD-031..035, KA-013, QB-040..047 | 19.6–19.9, 24.3–24.8, 24.13, 25, 26.3, B.2 | AK3 (hooks/CI), AK4 (K01) | 8–11 |
| CR-RD-02 | Lifecycle v3 and client process | Section 6 state machine, client sign-off records, fast lane, feature ledger, debt register, team outline | 2.2, 2.3, 4.1, 5, 6, 25.1, 26.1, A.5, A.10 (new) | AK1–AK3 | 5–7 |
| CR-RD-03 | Quality bar | QB-001..025, KA-009 | 7.5, 7.7, 11, 16.3, 18, 21.4, D.6 | AK3–AK4 | 6–8 |
| CR-RD-04 | Data and runtime hygiene | KA-001..012, KA-022, KA-023 | 8.3 (K06, K13, K14, K16, K17, K20), 12, 22 | AK4–AK5 | 6–9 |
| CR-RD-05 | Product features 2026 | KA-014..020, QB-060..068 | 8.3 (K01, K11, K17, K28–K30), 14, 15, 16, 19, 20, B.3, B.4 | AK5–AK7 | 6–9 |
| CR-RD-06 | Mobile | QB-080..083, KA-021 | 8.3 (K06, K19), 16, 21, B.6 (new) | AK7 | 3–6 |
| **Total** | | | | | **34–50** |

### 14.1 Decision-to-cluster map

| Decisions | Lands in |
|---|---|
| D-RD-007, 018, 030, 068, 011, 012, 013, 015, 016, 017, 021, 036, 037, 044, 045, 051, 053–058, 064, 067 | CR-RD-02 |
| D-RD-019/061, 020, 031, 032, 034, 035, 043 (crawler default in K28 lands in CR-RD-05), 049, 060 (cap sizing) | CR-RD-01 |
| D-RD-040, 041, 046, 050, 052 | CR-RD-03 |
| D-RD-042 (split across CR-RD-01, 04, 05, 06 per Section 10) | CR-RD-01/04/05/06 |
| D-RD-025, 028, 029, 043, 047, 048, 059 | CR-RD-05 (029 and 025 also feed roadmap item 4) |
| D-RD-062 | CR-RD-06 |
| D-RD-001–006, 008–010, 014, 022–024, 026, 027, 029a, 029b, 033, 038, 039, 063, 065, 066 | No spec change (already baseline, process for this R&D, or plan input for roadmap item 5) |

---

## 15. Re-forecast and descoping proposal

**Facts (VERIFIED from the plan, §7.1):** upper effort ≈ 133 working days vs ≈ 125 available before week 25, so the
plan already overruns by about 8 days into the week 25–26 buffer. The iOS fallback is already step 2 of the plan's
descoping order, so D-RD-062 brings no new saving.

**Method (INFERENCE):** weeks beyond week 24 ≈ (8 + added days) / 5.

| Option | What ships in 1.0 | Added days | 1.0 lands (INFERENCE) | Risk |
|---|---|---|---|---|
| **A (recommended)** | CR-RD-01..04 fully; from CR-RD-05 only the items that are gate inputs or legal duties (QB-060..068 incl. RUM and screen-reader record, KA-014, KA-016, KA-020); defer KA-015, 017, 018, 019 and all of CR-RD-06 to 1.0.x, delivered with the first client project | ≈ 28–39 | ≈ week 31–33 | Later 1.0; every safety, quality, data and gate-input control is in 1.0 |
| A + plan §7.1 descoping | Option A plus the plan's existing descoping steps 1, 3, 4 (gated-module extensions, motion/3D polish, low-use admin polish) | ≈ 28–39 minus the descoped days (not yet estimated) | ≈ week 28–31 (needs the re-estimate at roadmap item 5) | Fewer polish items in 1.0 |
| B | Everything in 1.0 | ≈ 34–50 | ≈ week 33–36 | Longest wait before the first client project |
| C | Only CR-RD-01 in 1.0 | ≈ 8–11 | ≈ week 27–28 | Quality, data and product gaps ship into the first projects |

The owner decides at the plan rewrite (roadmap item 5); this file changes no dates.

---

## 16. Conflict register

| ID | Location | Evidence | Proposed resolution | Severity |
|---|---|---|---|---|
| CONFLICT-RD-01 | `AK-CORE-BRS.md` §2.1 | Says the owner works "as a solo technical lead with AI coding agents"; owner now wants human teams supported (D-RD-005) | CR-RD-02 updates BRS §2.1, PRD personas and roles | major |
| CONFLICT-RD-02 | `AK-CORE.md` 26.1 `DESIGN-APPROVED` | Owner-only approval; owner now requires client sign-off on HTML designs (D-RD-011). CR-SD-09 §4.5 also amends the DESIGN-APPROVED inputs | Owner still records the gate; client sign-off evidence becomes a required input (Section 6.1); one CR owns the text, coordinated with CR-SD-09 | major |
| CONFLICT-RD-03 | `AK-CORE.md` 2.2, 26.1 | 2.2 requires a human approval for every `*_REVIEWED`, `DESIGN_APPROVED` and `PRODUCTION_APPROVED` state (26.1 adds MARKET-COMPLIANCE and the closure step); owner chose five human stops with BOOTSTRAP, FRONTEND-REVIEWED, FULL-VERIFICATION automated (D-RD-018) | CR-RD-02 with the safety condition in 6.1; Codex review mandatory | major |
| CONFLICT-RD-04 | `AK-CORE.md` 24.8 vs current Claude Code docs | A research agent reported the docs say new terminal sessions start in auto mode; CR-SD-05 pins `default`. UNVERIFIED here; relayed to the setup thread | Setup thread verifies live (CR-SD-09 AC-10) | major if true |
| CONFLICT-RD-05 | Plan §7.1, §10 | iOS verification via EAS with an Apple account; owner decided AK-Core itself is verified on Android + Expo web only (D-RD-062) | CR-RD-06 updates §7.1 and §10 | minor |
| CONFLICT-RD-06 | Plan §3 (24 weeks) | Additions of 34–50 days (Section 15) | Owner decides at roadmap item 5 | major |
| CONFLICT-RD-07 | `AK-CORE.md` 16.3 line 1892 | "Trusted Types where supported"; Trusted Types reported Baseline since 2026-02-24 (PARTIALLY_VERIFIED) | CR-RD-01 changes to "enforced" after verification | minor |
| CONFLICT-RD-08 | `AK-CORE.md` 4.1 (Lite) vs D-RD-045 | Lite keeps lean documents, but intake is now the full questionnaire for every tier | Not a contradiction if the questionnaire is full and the documents stay lean; CR-RD-02 states it explicitly | minor |
| CONFLICT-RD-09 | `AK-CORE.md` 24.8 | No caps for unattended runs; D-RD-031 requires pinned defaults | CR-RD-01 | major |
| CONFLICT-RD-10 | D-RD-018 vs D-RD-030; `AGENTS.md` rule 4; `AK-CORE.md` 2.2 | D-RD-018 (round 0, accepted recommendation) makes three `*_REVIEWED` gates automated; D-RD-030 (round 1 card) keeps `*_REVIEWED` approvals owner-only. Automated gates also risk "agents approve gates" unless the 6.1 safety conditions hold | **Resolved by D-RD-068:** automated gates with the 6.1 safety conditions; rule 4 holds because CI, not an agent, writes the record and owner stops stay owner-only | resolved |
| CONFLICT-RD-11 | `AK-CORE.md` 19.1 (line ~1987) | Spec: ASVS L2 default, L3 for payment/sensitive Enterprise. D-RD-049: Lite L1, Standard L2, every Enterprise L3 | CR-RD-01 records the new tier mapping; Lite keeps the "never removes" list of 4.1 | major |

---

## 17. Limitations of this R&D

1. **AI-native coverage is 308 of the ~500 problems asked.** Web fetch (100/hour) and search budgets shared by the
   five agents ran out mid-research. A second pass is scheduled (D-RD-039); results will be added as `RD-R6`.
   **Update, version 0.3.0:** the second pass is done. It landed as `RD-R24` and `RD-R25` (not `RD-R6`), and the
   catalog now holds 500 items (RD-AIP-001..220, RD-AIW-001..280).
2. **Most sources were seen as search results, not read in full.** Roughly 100 pages were read; the rest support
   PARTIALLY_VERIFIED claims only. Each annex states its own limits.
3. Thin areas: AI-native frontend/UI and API problems; IP/licensing of AI output; MCP tool poisoning; LLM-judge bias;
   C4/arc42/Diátaxis/OWASP ASVS/SLSA details (RD-R3 "not reached" list).
4. Effort estimates (Sections 14–15) are inferences, not measurements.
5. Statistics quoted from the annexes (METR, Veracode, GitClear, DORA, Stack Overflow, Web Almanac) are cited as the
   annexes report them; re-verify before quoting them to clients.
6. No canonical document was edited. Nothing here is `IMPLEMENTED`.

---

## 18. Next steps

| # | Step | Owner of the step | Depends on |
|---|---|---|---|
| 1 | Codex review of this file via `tooling/agents/run-codex-review.sh` on the owner's machine (fresh Claude review done) | Claude Code | — |
| 2 | Research pass 2 → `RD-R6` (AI-native to ~500). **Done in version 0.3.0** as `RD-R24`/`RD-R25`, with 22 more research files | R&D thread | Web budget |
| 3 | Draft CR-RD-01 (agents and security) in P20 format | Claude Code | Step 1; setup thread state (CR-SD-09) |
| 4 | Draft CR-RD-02..06 in order | Claude Code | Step 3 |
| 5 | Owner decides each CR | Owner | Codex review of each CR |
| 6 | Plan rewrite with the re-forecast (roadmap item 5) | Owner + Claude Code | Steps 3–5 |

Open items: OI-01 cap values for unattended runs (measure one week); OI-02 fast-lane size threshold; OI-03 IP/AI
clause (legal); OI-04 current editions of ISO/IEC/IEEE 29148 and ASVS 5 details; OI-05 motion library and motion
budget ADR; OI-06 cookieless analytics tool choice (ADR); OI-07 VPS runner ADR; OI-08 coverage floors; OI-09 reviewer
catch-rate minimum; OI-10 detection of same-session scripts; OI-11 owner-time target. (OI-12 closed by D-RD-068.)

---

## 19. Annex index

| Annex | File | Items | Distinct sources (as reported) |
|---|---|---|---|
| R1 | `research/RD-R1-scaling-problems.md` | 100 (RD-SCL-001..100) | 107 URLs |
| R2 | `research/RD-R2-modern-product-features-2026.md` | 100 (RD-MOD-001..100) | 76 URLs |
| R3 | `research/RD-R3-clean-code-architecture-quality.md` | 100 (RD-CCA-001..100) | 56 URLs + 5 Context7 libraries |
| R4 | `research/RD-R4-ai-native-problems-code.md` | 124 (RD-AIP-001..124) + 40 unverified candidates | 102 URLs |
| R5 | `research/RD-R5-ai-native-problems-process.md` | 184 (RD-AIW-001..184) + benchmark | 27 external + 2 internal |
| R6–R30 | 25 files, listed in `AK-CORE-RD-ROUND2.md` Section 7 | 2,087 | Per file |
| Round 2 | `AK-CORE-RD-ROUND2.md` and `AK-CORE-RD-ROUND2-DECISIONS-1..3.md` | D-RD-069..530 | — |

### Change summary

**Version 0.3.0 (2026-12-19), round 2**

- **Added:** `AK-CORE-RD-ROUND2.md`, three decision registers and 25 research annexes (RD-R6 to RD-R30).
- **Changed in this file:** front matter (version, date, annex and supplement lists), the round-2 note under the
  status block, a pointer under the table of contents, an update line in limitation 1, next step 2 and two rows
  in the annex index. No decision, rule or conflict text of round 1 was removed or rewritten.
- **Overridden or amended by round 2 (text kept above as the record):** D-RD-024 (three platform profiles → six),
  QB-025 and D-RD-052 (regression rule), D-RD-011 (what the client signs and where the design sign-off sits),
  D-RD-012 and D-RD-054 (no development cost in client files), D-RD-018 (two more decision stops). See the
  supplement, Section 9 (CONFLICT-RD-17, 19, 21, 37, 38, 40).
- **Stale after round 2:** the HANDOFF block below still describes round 1. The HANDOFF in `AK-CORE-RD-ROUND2.md`
  extends it and governs where they differ.
- **New provisional IDs:** D-RD-069..530, CONFLICT-RD-12..53, CR-RD-07..16, F-01..22, OI-13 onward.

**Version 0.2.1 and earlier**

- **Added:** `docs/research/AK-CORE-RD.md` (this file) and five research annexes under `docs/rd/research/`.
- **Changed / removed:** nothing. No canonical document, setup file or AK Default file was touched.
- **New provisional IDs:** D-RD-001..068 (+029a, 029b), CONFLICT-RD-01..11, CR-RD-01..06, QB-001..083, AIC-001..027, KA-001..023, OI-01..12.
- **Review:** independent fresh-context Claude review (23 findings, verdict FAIL with 2 blockers) dispositioned in v0.2.0; RV-01 became CONFLICT-RD-10 and the owner resolved it in v0.2.1 (D-RD-068). Codex review is pending (it runs only through the adapter on the owner's machine).

---

```text
HANDOFF → Claude Code

Note (version 0.3.0): this block covers round 1. Round 2 adds a newer HANDOFF in docs/research/AK-CORE-RD-ROUND2.md,
which extends this one (CR-RD-07..16, D-RD-069..530, CONFLICT-RD-12..53) and governs where they differ.

Objective
Turn the AK-Core R&D master file (docs/research/AK-CORE-RD.md, status PROPOSED) into six change requests and apply
only what the owner approves.

Context & Current State
- Branch claude/project-thread-0t9au6 holds the R&D file and five research annexes. Nothing canonical changed.
- 67 owner decisions (D-RD-001..067) were made on 2026-12-18; they are inputs, not spec text.
- The Claude Code/Codex setup is owned by the setup thread (CR-SD-09, PR 3). Do not modify it from here.

Inputs & Sources
docs/research/AK-CORE-RD.md §4 (decisions), §6 (state machine draft), §8–§10 (rules), §14 (clusters), §16 (conflicts);
docs/rd/research/*.md; AK-CORE.md Parts 2, 4, 5, 7, 8, 11–22, 24–26, Appendix A/B; CR-SD-09.

Requested Work
1. Record CONFLICT-RD-01..11 in the project conflict location (ai/prep/CONFLICTS.md until ai/ exists).
2. Draft CR-RD-01 (agents and security) in P20 format under docs/change-requests/ using the next free
   CR-0nn number (alias CR-RD-01 in the title), exact diffs per location, then CR-RD-02..06 in the order of §14.
   Coordinate CR-RD-02 with CR-SD-09 §4.5, which also amends DESIGN-APPROVED inputs.
3. Send each CR to Codex review (tooling/agents/run-codex-review.sh path ...); store output in ai/reviews/
   (AK-PREP: ai/prep/reviews/); disposition every finding.
4. Present each CR to the owner as an AK-CORE.md 2.4 summary with numbered multiple-choice questions.

Constraints & Non-Goals
- Never mark anything APPROVED; never edit canonical files before the owner approves the CR.
- Do not change dates in the plan; the re-forecast (§15) is input to roadmap item 5.
- Pin every tool named in a CR; verify rule names marked (verify) against official docs first.

Acceptance Criteria
- Each CR lists location, current text, proposed text, reason, evidence (annex IDs), impacted IDs, risk.
- Every decision D-RD-xxx is either cited by a CR or listed as "no spec change" (§14.1); every AIC/QB/KA item lands in exactly one CR.
- Codex review stored per CR with zero open blocker findings before presentation.

Verification Requirements
- Reference checker (tooling/validators/check-references.mjs) passes on the branch.
- Markdown/JSON/YAML parse checks pass.

Risks & Known Gaps
- AI-native catalog incomplete until RD-R6; effort estimates are inferences; CONFLICT-RD-04 unverified.

Open Questions & Decisions Needed
- OI-01..07 (§18).

Expected Deliverables
- docs/change-requests/CR-0nn-*.md (aliases CR-RD-01..06), review records, updated CONFLICTS.md, updated INDEX.md.

Next Action
- Run the independent review of docs/research/AK-CORE-RD.md, then draft CR-RD-01.
```
