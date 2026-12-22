---
title: "AK-Core R&D Round 2 — Decision Register 1: Delivery Lifecycle"
id: AK-CORE-RD-R2-DEC-1
version: 0.3.0
date: 2026-12-18
status: PROPOSED
owner: AK-Core owner
author: Claude (R&D thread)
normative: false
parent: AK-CORE-RD-ROUND2.md
---

# AK-Core R&D Round 2 — Decision Register 1: Delivery Lifecycle

> **Status: `PROPOSED`.** Research and discovery input, **not normative**. Rows marked Recommended, Owner's own
> choice or Owner rule are decisions the owner made on decision cards or in their own words on 2026-12-18 and
> 2026-12-19 (UTC; a closed round shows its time in the heading). Rows marked "not answered yet" are **not
> decisions**. Everything reaches the specification only through change requests. Nothing here is `IMPLEMENTED`.

Covers the path from the client's first file to the approved UI: client and commercial rules, documents and
architecture, backend verification, unattended agents, page map, UI quality, the UI-first preview and the
backend-complete-before-UI rule. "Choice" shows whether the owner took the recommended option.

## R2-01 — Client and commercial

Answered 21:17Z-21:36Z. Research: RD-R6.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-069 | Commercial documents | The proposal stays the only commercial document, as today. Price and contract stay outside AK-Core; no Commercial Annex template | **Owner's own choice** |
| D-RD-070 | Development cost in client files | Client-facing files never contain development cost. They show fixed costs and running (operating) costs only. Development cost is agreed privately between the owner and the client, outside AK-Core | **Owner rule** |
| D-RD-071 | Pricing practice (context only) | Pricing and fees are the owner's private practice and stay outside AK-Core. AK-Core asks no pricing or fee question and holds no pricing template | **Owner rule** |
| D-RD-072 | UAT acceptance | Deemed acceptance after 10 business days without a written rejection | Recommended |
| D-RD-073 | Late client | Case by case; no written pause rule in AK-Core | **Owner's own choice** |
| D-RD-074 | Ownership | The client owns the project code. The kernel is licensed to the client perpetually, with source | Recommended |
| D-RD-075 | Scope options | Every proposal shows three scope options | Recommended |
| D-RD-076 | Defect warranty | 30 days, equal to hypercare | Recommended |
| D-RD-077 | What the client signs | The proposal plus a plain-language acceptance summary. The UI prototype is signed later. The client does not sign the full BRS/PRD | Recommended |
| D-RD-078 | Repository and rights transfer | At final handover only: after all project stages are finished, the product is live in the market and the final payment is recorded. Never earlier | Recommended |

## R2-02 — Running costs, documents and architecture

Answered 21:36Z-21:44Z. Research: RD-R6, RD-R7, RD-R8.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-079 | Running-cost timing | A range in the proposal, then exact figures after architecture approval | Recommended |
| D-RD-080 | Running-cost sheet | One line per cost item at three usage levels | Recommended |
| D-RD-081 | Metered-service ceiling | Alerts at 50, 80 and 100 percent of the ceiling, then automatic degradation of expensive features | Recommended |
| D-RD-082 | Per-feature artifacts | The five closed documents plus one generated one-page task brief per feature | Recommended |
| D-RD-083 | Non-functional requirements | Kernel default NFR profiles per tier; the owner confirms only the differences | Recommended |
| D-RD-084 | Kernel requirement packs | Kernel requirement packs are reused; the project SRS holds only the differences | Recommended |
| D-RD-085 | Question rounds per project | All questions are asked, with no limit, and the owner answers every one. No silent defaults | **Owner's own choice** |
| D-RD-086 | Conflicting quality goals | Fixed kernel ranking: security and data integrity, then correctness, accessibility, performance, running cost, speed. An ADR is needed to change it | Recommended |
| D-RD-087 | ADR stop rule | Agents stop for an ADR only on a closed trigger list | Recommended |
| D-RD-088 | Architecture approval | A separate owner approval after the documents close and before backend work, on a decision digest of at most 12 items | Recommended |
| D-RD-089 | Architecture decisions | Reach the owner by exception: kernel defaults apply automatically; deviations and one-way doors are shown | Recommended |
| D-RD-090 | Tenancy plumbing | Always on: tenant_id, a non-owner database role and a transaction-scoped tenant context. Row-level security policies ship with the tenancy pack | Recommended |
| D-RD-091 | Backup default | RPO at most 15 minutes, RTO at most 4 hours, monthly automated restore test | Recommended |
| D-RD-092 | Identity default | Kernel-owned identity (own user table, passkeys, OIDC, SSO pack); external identity through an adapter | Recommended |
| D-RD-093 | Extra infrastructure | At most three non-default infrastructure components per project, each with an ADR, a spike and an exit plan | Recommended |

## R2-03 — Backend verification

Answered 21:45Z-21:51Z. Research: RD-R9.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-094 | Acceptance-test author | A separate test-author agent writes acceptance tests before implementation; the implementer cannot edit them | Recommended |
| D-RD-095 | API fuzzing | Schema-driven API fuzzing in the gate for all tiers: boundary cases per PR, full run nightly and before the gate | Recommended |
| D-RD-096 | Authorization matrix | Every operation is tested against every relation (owner, same tenant, other tenant, anonymous). Blocking | Recommended |
| D-RD-097 | Open items at the backend gate | Zero open Must items. Should and Could items pass only as owner-visible waivers | Recommended |
| D-RD-098 | API collection tool | A Bruno collection generated from OpenAPI, with a Postman export on request. Replaces Postman/Newman in the specification | Recommended |
| D-RD-099 | API documentation | OpenAPI with Swagger UI is mandatory for every API. Bruno replaces only the collection tool | **Owner rule** |
| D-RD-100 | Second-model backend audit | Codex reads the code and calls the locally running API, reports findings with reproduction steps and never edits | Recommended |
| D-RD-101 | Mock policy | Mocks only at external boundaries. Database, cache and queue are always real containers. Enforced by lint | Recommended |
| D-RD-102 | Load test in pull requests | k6 fails a PR on absolute NFR thresholds; a relative regression above 15 percent is a warning. Replaces rule QB-025 | Recommended |
| D-RD-103 | Property and model-based tests | Required for critical modules, every state machine and every money or quantity calculation. Extends D-RD-041 | Recommended |
| D-RD-104 | Holdout tests | Holdout acceptance tests, hidden from the implementer, for critical modules | Recommended |
| D-RD-105 | Provider sandboxes | Payment and identity providers are verified in their sandbox before the backend gate; other providers may be listed stubs | Recommended |
| D-RD-106 | Client proof at backend end | Hosted interactive API documentation on staging with demo accounts, plus a one-page evidence report | Recommended |

## R2-04 — Unattended agents

Answered 21:51Z-21:58Z. Research: RD-R13.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-107 | Where runs execute | Laptop plus cloud sessions, as decided before; a dedicated runner only by a later ADR | **Owner's own choice** |
| D-RD-108 | Permission profile | Auto mode, no prompts, sandbox, AK deny rules and hooks. Never bypass mode | Recommended |
| D-RD-109 | Parallel build streams | Three by default, up to six on machines with 16 or more cores | Recommended |
| D-RD-110 | Review loop exit | One full review, then delta-only reviews, at most three rounds. Only findings that cite a rule can block | Recommended |
| D-RD-111 | Independent evaluation | By risk tier: an evaluator runs the application for high-risk work and at the end of each wave; one independent review otherwise | Recommended |
| D-RD-112 | Usage limit reached | Wait if the reset is within 5 hours and move eligible tasks to the other vendor; otherwise write a handoff and reschedule | Recommended |
| D-RD-113 | Spending beyond the subscription | Allowed up to a fixed cap per run, set once per tier | Recommended |
| D-RD-114 | Who merges | An integrator agent merges into an integration branch on green gates plus an independent SHIP verdict. `main` moves only at owner gates | Recommended |
| D-RD-115 | Steering | A pre-wave summary, then automatic start. Owner changes apply from the next wave | Recommended |
| D-RD-116 | Flaky tests | One automatic rerun, then quarantine with a debt ticket. A wave fails above a quarantine threshold | Recommended |
| D-RD-117 | Maintenance agents | Daily, with automatic merge of trivial changes | **Owner's own choice** |
| D-RD-118 | Harness benchmark | A fixed set of about 12 tasks, rerun on every model or agent-configuration change | Recommended |
| D-RD-119 | Maximum unattended run | 8 hours, then a mandatory handoff and summary | Recommended |
| D-RD-120 | Model assignment | By role: top model for orchestrator, contracts, integrator and high-risk review; mid model for builders; small model for mechanical work; escalate after two failures | Recommended |

## R2-05 — Page map and design prompts

Answered 21:59Z-22:04Z. Research: RD-R10.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-121 | Platform profiles | Six optional profiles per project (Public Site, Web App, Admin, Mobile, Desktop, Messages), each with its own master prompt. Supersedes the three profiles of D-RD-024 | Recommended |
| D-RD-122 | Prompt portability | A tool-neutral prompt core plus dated adapters for Claude Code and Claude artifacts only | Recommended |
| D-RD-123 | Design-system export | AK Default exports DESIGN.md and a guidelines folder at every release, pinned to a specification commit and marked as a downstream copy | Recommended |
| D-RD-124 | Design directions | Three directions for key pages (home, landing, onboarding); one for all other pages | Recommended |
| D-RD-125 | Owner approval load | The owner approves guides, shells, one anchor page per page family and all key pages. The rest pass on automated QA, an independent review and a 20 percent owner sample | Recommended |
| D-RD-126 | Sample data | Client-facing designs use realistic sample data taken from the API contracts and marked as sample. Never invented testimonials, logos or metrics | Recommended |
| D-RD-127 | Mobile stance | One brand-led design with platform-native navigation, sheets, pickers and back behaviour per operating system | Recommended |
| D-RD-128 | Mobile design method | Mobile screens are designed as HTML mock-ups limited to a subset that native code can reproduce; device screenshots are the final evidence | Recommended |
| D-RD-129 | Emails and notifications | A Messages profile designed in the design track with its own master prompt | Recommended |
| D-RD-130 | Design correction cap | Two corrective prompts (one defect each), then regenerate from the page prompt, then escalate to the owner | Recommended |
| D-RD-131 | Client view of designs | A journey-ordered static preview without prompts or internal IDs, password-protected, plus a PDF snapshot | Recommended |
| D-RD-132 | Tree test | Only when navigation is deeper than two levels or serves more than one audience | Recommended |
| D-RD-133 | Desktop stance | Separate macOS and Windows designs | **Owner's own choice** |

## R2-06 — UI and UX quality

Answered 22:05Z-22:14Z. Research: RD-R11.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-134 | Design score method | Anchored yes/no checks per criterion with one scorer (not three scorers with a median) | **Owner's own choice** |
| D-RD-135 | Scorer independence | The single scorer is a different model from the designer: Codex scores Claude's pages and the reverse | Recommended |
| D-RD-136 | Scorer inputs | Real rendered screenshots (mobile, tablet, desktop, light and dark) plus automated measurements of contrast, spacing and token use | Recommended |
| D-RD-137 | Scorer calibration | Calibrated on about ten reference pages with known scores at every model change; disagreement with the owner's 20 percent sample triggers recalibration | Recommended |
| D-RD-138 | Motion stack | Native first (CSS scroll-driven animations and View Transitions). GSAP only on pages that declare a reason. Changes the default in specification 16.3 | Recommended |
| D-RD-139 | Smooth scrolling (Lenis) | Off by default; a recorded per-page decision after touch, keyboard and reduced-motion tests | Recommended |
| D-RD-140 | Expressiveness | A three-level setting at brand intake (calm, balanced, expressive); default balanced | Recommended |
| D-RD-141 | Glass surfaces | Only on navigation and toolbars, with a contrast test and a solid fallback | Recommended |
| D-RD-142 | Usability round | A five-user round is required for Standard and Enterprise tiers and optional for Lite | Recommended |
| D-RD-143 | UX metric targets | A warning at the first release, a hard gate from the second release | Recommended |
| D-RD-144 | Real-user monitoring | A kernel-owned collector for INP, LCP and CLS | Recommended |
| D-RD-145 | Accessibility default | WCAG 2.2 AA plus two stricter rules: 44 px touch targets and zero automated violations | Recommended |
| D-RD-146 | Design versus build | Three layers: strict pixel comparison per component, structural comparison per page, and a tolerant full-page difference reviewed by a person (RD-UXD-084 to 086) | Recommended |
| D-RD-147 | Machine-made look | The check blocks unless a written reason is recorded | Recommended |

## R2-07 — UI-first preview and integration

Answered 22:15Z-22:24Z. Research: RD-R12, RD-R11.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-148 | Client-approval UI build | A real Angular application with mock data, exported as static files. Not plain HTML | Recommended |
| D-RD-149 | Mock transport | An in-process mock transport; no service worker | Recommended |
| D-RD-150 | Routing in the preview | Hash routing in the preview only | Recommended |
| D-RD-151 | Preview hosting | The owner's own preview server, plus a ZIP that can be uploaded anywhere | Recommended |
| D-RD-152 | New gate | A new gate, UI-APPROVED, before integration | Recommended |
| D-RD-153 | Approval record | The AK-Core approval record holds the commit, the ZIP hash, screenshots, a PDF and the client's written confirmation | Recommended |
| D-RD-154 | Mobile preview | Web export first, then real devices | Recommended |
| D-RD-155 | Visual regression after integration | A pixel baseline on key pages and structural snapshots on all pages | Recommended |
| D-RD-156 | API client generation | Orval by default, after a spike | Recommended |
| D-RD-157 | Contract testing | Schema-based contract testing | Recommended |
| D-RD-158 | Runtime validation | Strict before production; report-only sampling in production | Recommended |
| D-RD-159 | Demo data | Recorded from a verified, seeded backend | Recommended |
| D-RD-160 | Mock latency | Realistic latency of 300 to 800 ms in the preview | Recommended |
| D-RD-161 | Client feedback channel | A feedback button built into the preview, not a third-party tool. It needs a small form endpoint, so the preview is static files plus one endpoint | **Owner's own choice** |
| D-RD-162 | Approval granularity | One client approval for the whole product at the end of the UI build, not per platform or journey group | **Owner's own choice** |

## R2-08 — Backend complete before UI

Answered 22:41Z-22:44Z. Research: RD-R9, RD-R12.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-163 | Owner rule: backend first, completely | The whole backend (system design, architecture, the full database and every API) is finished and verified before any frontend work starts and before any UI is made for, or approved by, the client. The database must never change in the middle of frontend work | **Owner rule** |
| D-RD-164 | Parallel work during backend | Text-only preparation: page inventory, content and prompt text. No visual design, no UI code, nothing shown to the client | Recommended |
| D-RD-165 | Screen inventory | A text screen inventory matched to the database and API before the data freeze | Recommended |
| D-RD-166 | What freezes at the backend gate | Schema, API contract, permission matrix and events, each with a hash | Recommended |
| D-RD-167 | Schema change after the freeze | A change request, owner approval and an additive-only migration | Recommended |
| D-RD-168 | Proof of completeness | A 100 percent requirement traceability matrix (requirement to endpoint, table and passing test) blocks the gate | Recommended |
| D-RD-169 | Journey tests before UI | Every PRD user journey runs as an API scenario with seed data before the gate | Recommended |

IDs in this file: D-RD-069 to D-RD-169.
