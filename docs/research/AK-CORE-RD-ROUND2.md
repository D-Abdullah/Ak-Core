---
title: "AK-Core R&D Round 2 — Deep Research, Owner Decisions, Conflicts and Roadmap Impact"
id: AK-CORE-RD-ROUND2
version: 0.3.0
date: 2026-12-19
status: PROPOSED
owner: AK-Core owner
author: Claude (R&D thread), research by 24 research agents in three waves and a source pass by two more
normative: false
parent: AK-CORE-RD.md
registers:
  - AK-CORE-RD-ROUND2-DECISIONS-1.md
  - AK-CORE-RD-ROUND2-DECISIONS-2.md
  - AK-CORE-RD-ROUND2-DECISIONS-3.md
---

# AK-Core R&D Round 2

> **Status: `PROPOSED`.** Research and discovery, **not normative**. The nine canonical documents (`AK-CORE.md`
> Part 0.2 precedence) stay the source of truth. Everything here reaches the specification only through change
> requests (P20), reviewed by Codex and decided by the owner. Nothing here is `IMPLEMENTED`; every rule is `PLANNED`.

## 1. Bottom line

1. Round 2 widened the R&D from 608 research items to **2,695**: 25 new research files (RD-R6 to RD-R30, 2,087 items)
   on the whole path from the client's first file to a product that is live and ready for market.
2. The owner answered **440 decision cards** in 40 rounds (R2-01 to R2-39 and R2-10b) on 2026-12-18 and
   2026-12-19 (UTC). All rows are numbered D-RD-069 to D-RD-530 in three registers. Every posted card has an answer.
3. The owner set **22 rules** in their own words (Section 4) and chose their own option over the recommendation
   **34 times** (Section 5). Every such choice is listed with its risk and the safeguard that was agreed or, where marked, is still proposed.
4. The largest change to the baseline is the rule **"the whole backend is finished before any UI"** (D-RD-163).
   It conflicts with the fixed baseline "design track after `DATA_FROZEN`" and needs a change request
   (CONFLICT-RD-12).
5. 42 new conflicts are recorded (CONFLICT-RD-12 to CONFLICT-RD-53). None is resolved silently.
6. The work adds ten proposed change-request clusters (CR-RD-07 to CR-RD-16, Section 10). The owner kept the plan
   as it is: all 30 modules and the first client project after week 24 (D-RD-320). The owner then put every
   round-2 addition inside 1.0 and accepted a duration beyond 24 weeks (D-RD-413). The new duration is calculated
   at roadmap item 5, and the baseline changes only through a CR (CONFLICT-RD-32).
7. On 2026-12-19 01:24Z the owner stated the **main goal** in one sentence: AK-Core is a machine that finishes and
   closes many projects at very high speed while it keeps quality and cleanliness (D-RD-417). Every
   recommendation is judged against it. The same message added six directions, recorded as round R2-27 and
   analysed in Section 6.7: agents review and merge pull requests, three payment gateways are ready, client files
   never name AI as the producer, the owner reviews by an exact brief with no time limit, AK-Core serves many
   projects at once, and AK Default is upgraded to the highest design standard.

## 2. How to read this file

| File | Holds |
|---|---|
| `AK-CORE-RD.md` | Master file: round 1 (D-RD-001 to D-RD-068), quality bar, agent controls, kernel additions, CR-RD-01 to 06 |
| `AK-CORE-RD-ROUND2.md` (this file) | Round-2 summary: goal, flow, owner rules, owner's own choices, conflicts, roadmap impact |
| `AK-CORE-RD-ROUND2-DECISIONS-1.md` | D-RD-069 to D-RD-169: client, documents, architecture, backend verification, unattended agents, page map, UI quality, UI preview, backend-first rule |
| `AK-CORE-RD-ROUND2-DECISIONS-2.md` | D-RD-170 to D-RD-279: in-product AI agent, deployment, go-to-market, security |
| `AK-CORE-RD-ROUND2-DECISIONS-3.md` | D-RD-280 to D-RD-530: performance, mobile and desktop, multi-model work, kernel updates, AI-native work, self-learning, repository structure, developer experience, backend-first details, review follow-ups, owner directions of 2026-12-19 (pull requests, payments, client files, owner review, many projects, design) and their detail rounds |
| `research/RD-R6 … RD-R30` | Evidence. Each item has an ID, a source and a confidence label |

Labels used here: **VERIFIED** (checked in this repository or an official source by the author), **REPORTED**
(stated by a research agent with a source in the annex; not re-checked), **UNVERIFIED** (reported without a
source that was opened, or doubtful), **INFERENCE**, **RECOMMENDATION** (the author's proposal, not an owner decision).
A decision later in time overrides an earlier one on the same topic; the override is named in Section 9.

## 3. Owner goal and end-to-end flow

**Goal (owner, 2026-12-18):** AK-Core executes any project at the highest speed, with the best quality, the best
security, the most premium design, the newest UI and an unmatched user experience. Agents run automatically after
the foundational approvals; the owner is asked only at the stops below.

| # | Stage | What happens | Stop | Key decisions |
|---|---|---|---|---|
| 1 | Intake and proposal | Client file → full questionnaire → proposal with three scope options and a running-cost range. No development cost in any client file | Client signs the proposal and a plain acceptance summary | D-RD-070, D-RD-075, D-RD-077, D-RD-079 |
| 2 | Foundational documents | BRS, PRD, SRS, TRD closed with kernel requirement packs; every open question asked as a choice card; ADRs from the answers | **Owner** closes the documents | D-RD-084, D-RD-085, D-RD-087 |
| 3 | Architecture | System design, solution and software architecture, threat model, full data model | **Owner** approves a decision digest of at most 12 items (new stop) | D-RD-088, D-RD-089, D-RD-221 |
| 4 | Backend, complete | Database, API, permissions, events, jobs. Text-only preparation runs beside it (screen inventory, content, prompt text). No visual design, no UI code, nothing visual shown to the client | **Owner** at the backend gate. Schema, API contract, permission matrix and events freeze with hashes | D-RD-163 to D-RD-169, D-RD-094 to D-RD-106 |
| 5 | Page map and design | HTML page-map file: a prompt for every page of every enabled profile (Public Site, Web App, Admin, Mobile, Desktop, Messages), one master prompt per profile, design-system guide | **Owner** approves guides, shells, anchor pages and key pages; the rest pass automated QA, an independent review and a 20% sample | D-RD-121 to D-RD-133, D-RD-134 to D-RD-147 |
| 6 | UI-only build | The real Angular app with recorded mock data, exported as static files plus one feedback endpoint; hosted behind a password and delivered as a ZIP | **Client** gives one approval for the whole product; the **owner** records the new gate `UI-APPROVED` with that evidence | D-RD-148, D-RD-152, D-RD-153, D-RD-161, D-RD-162 |
| 7 | Integration | Generated API client, schema-based contract tests, strict runtime validation, visual baseline | Automated gate with the Section 6.1 safety conditions of the master file (D-RD-068) | D-RD-155 to D-RD-158 |
| 8 | Full verification | Functional, security, performance, accessibility, load tests by tier, readiness checklist by risk tier | Automated gate; blocker or major findings stop for the owner | D-RD-233, D-RD-238, D-RD-290 |
| 9 | Production | Staging first, production rehearsal, soft launch of 3 to 7 days. Agents deploy to staging alone | **Owner** approves production from a separate identity | D-RD-236, D-RD-247 |
| 10 | Hypercare and handover | 30 days minimum and exit criteria; repository and rights move to the client only after every stage is closed, the product is live and the final payment is recorded | **Owner** closes the project | D-RD-235, D-RD-078 |

Unattended operation between the stops follows D-RD-108 to D-RD-120: sandboxed automatic mode with deny
rules and hooks, three parallel build streams by default, an integrator agent that merges into an integration
branch only, a maximum single run of 8 hours, models assigned by role, and a fixed benchmark rerun on every model
or configuration change.

## 4. Owner rules (in the owner's words, recorded as decisions)

| ID | Rule |
|---|---|
| D-RD-070 | Client-facing files never contain development cost. They show fixed costs and running (operating) costs only. Development cost is agreed privately between the owner and the client, outside AK-Core |
| D-RD-071 | Pricing and fees are the owner's private practice and stay outside AK-Core. AK-Core asks no pricing or fee question and holds no pricing template |
| D-RD-099 | OpenAPI with Swagger UI is mandatory for every API. Bruno replaces only the collection tool |
| D-RD-163 | The whole backend (system design, architecture, the full database and every API) is finished and verified before any frontend work starts and before any UI is made for, or approved by, the client. The database must never change in the middle of frontend work |
| D-RD-196 | The in-product agent can switch between any model and provider (Google, OpenAI, Anthropic and others) with any API key. Every user, admin or regular, has an AI profile to adjust tone, way of speaking, voice, dialect and more |
| D-RD-251 | A client may run the in-product agent on one light model to reduce cost, controlled from the dashboard |
| D-RD-252 | Helper services start on the production server. AK-Core ships a ready adapter and documentation for the best external provider of each service. When the client pays the subscription and the owner connects it and updates the ADR, the service switches to the provider by configuration, with no code change |
| D-RD-253 | The in-product agent must be distinctive: professional, very smart, energetic, enthusiastic, innovative and unique, built on the best available practices |
| D-RD-349 | AK-Core must learn from itself. A mistake made once must not happen again: lessons become rules and checks, using the best current practice |
| D-RD-364 | The repository structure and file contents must be reviewed and improved so that AI agents and human developers of every level, alone or in mixed teams, find everything clear and of the highest quality |
| D-RD-417 | AK-Core is a machine that finishes and closes many projects at very high speed while keeping quality and cleanliness. Every recommendation is judged against this goal |
| D-RD-418 | No client-facing file says that AI produces the work. Client files describe the value, the benefits and every detail precisely, without naming AI as the producer |
| D-RD-419 | Agents read pull requests, review them and merge them into the owner's main branch. A solution with the best recommendation is required |
| D-RD-420 | The three most requested payment gateways are integrated ready in AK-Core. Narrowed by the owner on 2026-12-19 02:30Z (rule and card in R2-38): two gateways, Paymob and Kashier, are built and ready first; Stripe and Tap stay planned adapters that are built when a project needs them |
| D-RD-421 | No time limit on work that waits for owner review. After the agents have reviewed and verified everything, they tell the owner exactly what to review; after the owner's OK the work continues normally |
| D-RD-422 | The way AK-Core is used with one, two, three and more projects, and the way improvements and updates reach them, must be designed |
| D-RD-436 | The highest design standards apply, and the AK Default design system is upgraded to reach its full potential with the best and most premium designs |
| D-RD-507 | Paymob and Kashier are the payment gateways that work first, because most of the owner's clients and projects use them |
| D-RD-508 | Electronic payment and every other AK-Core feature can be switched on and off at any time, simply, from the admin dashboard, by the owner or by anyone given access |
| D-RD-509 | The payment gateway a site uses is chosen in the admin dashboard, by the client or by the owner, who enters its settings there. Each gateway is fully ready and covers every detail |
| D-RD-510 | Every project, AK-Core included, has one status file that gathers everything: where the project stands against its main goal, what is left, and what waits for a decision or for anything else. An owner who returns after a long absence understands everything from this file alone |
| D-RD-511 | The owner is told when a pull request is open and waits for the owner's review, so that everything is merged quickly as it comes |

## 5. The owner's own choices and their safeguards

The owner took the recommended option on 406 cards. The 34 choices below differ from the recommendation.
Five of them (D-RD-311, D-RD-340, D-RD-346, D-RD-414, D-RD-450) are earlier recommended answers that the owner
changed or withdrew on 2026-12-19. All are valid decisions. Each row records the risk honestly and the safeguard that
keeps it bounded.

| ID | Choice | Risk | Safeguard |
|---|---|---|---|
| D-RD-069 | The proposal stays the only commercial document; price and contract stay outside AK-Core | Acceptance, change and stop terms are not templated by AK-Core | AK-Core stores the signed proposal and acceptance summary as evidence (D-RD-053, D-RD-077) and records the project state at any stop (D-RD-217) |
| D-RD-073 | A late client is handled case by case; no written pause rule | Idle projects hold agent capacity with no agreed restart rule | Wait time is measured apart from work time in the headline speed metric (D-RD-321) |
| D-RD-085 | Every question is asked, with no limit | More owner time per project | Questions arrive as choice cards with the recommendation first; architecture decisions reach the owner by exception (D-RD-089) |
| D-RD-107 | Runs execute on the laptop plus cloud sessions | A long run stops when the laptop sleeps or loses the network | Maximum run of 8 hours with a mandatory handoff (D-RD-119); a dedicated runner stays possible by ADR (OI-07) |
| D-RD-117 | Maintenance agents run daily and merge trivial changes automatically | Collides with "main moves only at owner gates" and "writer ≠ reviewer" | Decided (D-RD-410): documentation links, formatting and generated indexes only, into the integration branch only; version bumps wait for an independent review and the 7-day quarantine (CONFLICT-RD-22) |
| D-RD-133 | Separate macOS and Windows designs | More design and review work for desktop projects | Applies only when the Desktop profile is enabled for a project (D-RD-121) |
| D-RD-134 | One scorer with anchored yes/no checks | A single scorer can drift or be biased | The scorer is a different model from the designer, sees real screenshots and measurements, and is recalibrated on reference pages and on disagreement with the owner's 20% sample (D-RD-135 to D-RD-137) |
| D-RD-161 | A feedback button built into the preview | The preview is no longer purely static; it needs one endpoint that accepts input from outside | Decided (D-RD-412): active on the owner's protected preview server only, disabled in the ZIP, text validated and reviewed by the owner before agents see it |
| D-RD-162 | One client approval for the whole product at the end of the UI build | A late rejection can affect many pages at once | The owner approves guides, shells and anchor pages earlier (D-RD-125); design correction cap (D-RD-130); two revision rounds (D-RD-055) |
| D-RD-174 | Long-term memory on by default for signed-in users | Privacy duties and memory poisoning; failed conversations kept as evals can outlive the 30-day transcript retention (D-RD-188, D-RD-258) | Decided: view, edit, delete, switch off, expiry, no writes from tainted sessions, included in export and erasure (D-RD-195). Also decided (D-RD-411): entries expire 6 months after last use, a notice at the first save, no sensitive data stored, evaluation cases cleaned of names |
| D-RD-182 | Hosted agent runtimes are a second supported runtime | A hosted runtime executes tools and calls models outside the kernel's in-process gateway (D-RD-181), so the budget check before every model call (D-RD-178) cannot be assumed | Decided (D-RD-408): present in the kernel but off per project until isolation per session, no production credentials, registry-only tools, the budget caps and the same evaluations are proven |
| D-RD-184 | Anonymous visitors may use the assistant by default | Abuse and cost from automated traffic | Decided: retrieval-only answers and quotas; history kept for the browser session only (D-RD-210). RECOMMENDATION: bot challenge, strict rate limits and a session budget, to be written in CR-RD-08 |
| D-RD-218 | A data-processing agreement only when the client asks | Processing real personal data without one can breach privacy law in several markets | Decided: the client's lawyer signs off the legal set (D-RD-239); AI providers need a complete record including their own agreement (D-RD-191). Decided (D-RD-409): a ready agreement template, signed or waived in writing before any real personal data. RECOMMENDATION: agents never read production data |
| D-RD-228 | Monitoring runs on the production server | Monitoring dies with the server it watches | A free external heartbeat check (D-RD-229) |
| D-RD-230 | Staging runs on the production server | Staging load can hurt production; a server loss takes both; a Compose project is not a security boundary, so an agent with server access to deploy staging can reach production and backups (CONFLICT-RD-44) | Full isolation: separate Compose project, database, secrets, CPU and memory limits, sample data only, password, no load tests there (D-RD-231). Decided (D-RD-406): agents only trigger a CI job that deploys with a separate system user that sees the staging project only |
| D-RD-263 | Every helper service starts on the production server, with no exception | Backups on the same server are lost with it; self-hosted email often fails delivery | A second encrypted backup copy every night to free storage in the client's account (D-RD-264): on its own this bounds the loss to 24 hours, so the owner added continuous encrypted log shipping off the server with the key kept off the server (D-RD-407, CONFLICT-RD-24). Email through a provider's free tier behind the same adapter (D-RD-265), which the owner accepted as the one exception |
| D-RD-320 | The kernel scope stays as planned: all 30 modules, first client project after week 24 (no lighter 1.0) | Modules built before any project uses them are less certain and cost more to maintain; the plan is reported over capacity (F-11) and round 2 adds scope | Where the round-2 additions land is the next row. A module counts as proven only after use in a real project that reached production (D-RD-328) |
| D-RD-413 | Every round-2 addition enters 1.0, and the duration grows beyond 24 weeks | The dates of 1.0 and of the first client project move by an amount not yet calculated; the plan was already reported over capacity (F-11) | The new duration is calculated when the master plan is rewritten (roadmap item 5), and the 24-week baseline changes only through a CR (CONFLICT-RD-32). RECOMMENDATION: keep the additions in a ranked list, so that scope can be cut by priority if the date matters later |
| D-RD-341 | The twenty catalog items without a confirmed source wait for a second research round before they become rules | Twenty cheap checkers arrive later, and the defects they cover stay unguarded until then | The source pass is done (RD-R30, Part A): 2 items VERIFIED and 18 PARTIALLY_VERIFIED, none without a source. For the 18, official documentation confirms the defect and its remedy; no opened source shows that AI writes it more often. Eight wording corrections are listed there. Decided (D-RD-451): all twenty become rules with a checker in the corrected wording, each with the note that its frequency in AI-written code is not proven |
| D-RD-342 | Personal subscriptions (Max and Pro) for all work, client work included. The statement to the client about the vendor's warranty was withdrawn with the rule D-RD-418 | A personal plan carries no vendor indemnity to rely on or pass on (RD-VT-003, RD-VT-014), its data is used for training by default (RD-VT-005, RD-VT-015), and its limits assume ordinary individual use and can be tightened by the vendor (RD-VT-012), so the capacity of a many-project machine on personal plans is not guaranteed. Round 19 also requires training switched off with stored evidence (D-RD-311). Without the statement, the client is not told that no vendor warranty reaches them | Decided (D-RD-415): a mandatory checklist (training off with stored evidence, no secrets and no real personal data in sessions, a dated check of the vendor's terms, a commercial account when a client contract requires it). The terms check is done (RD-R30, Part B, pages opened 2026-12-19): client work on personal plans is not forbidden and not expressly granted; neither vendor gives an intellectual-property indemnity on a personal plan; both train on personal-plan data unless the setting is switched off; both forbid sharing the account. Decided (D-RD-452): personal plans for now with measurement, and a move to a commercial account by ADR when the limits stop two active projects or a client contract requires it. RECOMMENDATION: the owner's own warranty to the client stays in the private contract, outside AK-Core |
| D-RD-343 | The client is told about AI use only when they ask or when the contract requires it | Later discovery costs trust, and some client contracts restrict AI tools | The fixed clause of D-RD-414 is withdrawn (next rows). Decided (D-RD-428): the owner gives a short truthful answer when asked or when the contract requires it, and intake asks whether the client's contract restricts development tools. CONFLICT-RD-45, CONFLICT-RD-46 |
| D-RD-311 | Both Claude and Codex stay allowed on client code with training switched off; naming them in the proposal is withdrawn (D-RD-418) | A client whose contract or sector restricts development tools is not warned by the proposal | The intake question (D-RD-428); a commercial account when a contract requires it (D-RD-415); evidence that training is off stays stored |
| D-RD-414 | The fixed short AI clause in the proposal is withdrawn: client files carry no statement about AI (D-RD-418) | Silence is not a false statement, but a wrong answer to a direct question, or silence where a contract or law requires disclosure, would be. The duty to label the in-product assistant as AI for end users is a different matter and stays | RECOMMENDATION: never deny when asked; disclose where a contract or law requires it; the in-product assistant keeps its AI label (D-RD-190, CONFLICT-RD-46). Decided (D-RD-428): a short truthful answer by the owner |
| D-RD-340 | Provenance of agent-written code moves out of the delivered repository: no agent or model names in its commit messages, no agent files delivered, no AI-use record for the client (D-RD-429) | Without trailers in the history, tracing a defect to the agent, model and task depends on the internal log alone; if that log is lost or drifts from the history, the per-origin defect report and the self-learning loop lose their input | Decided (D-RD-429): the provenance record stays with the owner. RECOMMENDATION: the log is keyed by commit hash, written by the same step that creates the commit, checked in CI of the owner's working repository, and the clean client history is produced by an export step, so the working history keeps its trailers |
| D-RD-346 | The 4-hour limit on work waiting for owner review is withdrawn. New rule (D-RD-421): agents review and verify everything, tell the owner exactly what to review, and continue after the owner's OK | With no limit, finished work can pile up behind the owner and later work can be built on an item the owner then rejects | The exact review brief (D-RD-421); decided (D-RD-430): agents continue work that does not depend on the item under review and stop on work that depends on it; the wait is measured apart from work time (D-RD-321) |
| D-RD-426 | The first working gateways are Paymob and Kashier (owner rule D-RD-507). This replaces the owner's earlier choice of Stripe, Paymob and Tap; the first recommendation was Stripe, PayPal and Paymob | Both first gateways serve Egypt. A project that sells in other countries or currencies has no ready gateway until another adapter is built. Paymob's and Kashier's webhook verification, refund API and subscription behaviour are only partly read from their documentation (F-21, F-22) | Every gateway sits behind the same payment interface and the same conformance tests (D-RD-427), so Stripe, Tap or any other is an addition, not a redesign (D-RD-512). Each adapter is verified against the vendor's current documentation in the CR (OI-21) |
| D-RD-444 | The AK-Core repository stays public (the recommendation was private) | Anyone can read and copy the kernel, which the owner licenses to clients; the guard rules and agent instructions are visible, which helps an attacker plan around them; pull requests and comments from strangers are an injection path to agents that run on GitHub; OpenAI's documentation says the account sign-in path for CI is never for public repositories (RD-VT-019) | Decided: agents are triggered by the owner and the bot only (D-RD-445). Follow-up cards D-RD-477 and D-RD-478: fork workflows without secrets and with approval, secret scanning with push protection, a licence file that reserves all rights, and protection for the private client repositories (F-20) |
| D-RD-455 | Local payment methods come through the gateway's page, plus an optional pack of direct adapters for instalment services (the recommendation was the gateway's page only) | Every direct adapter is one more vendor API to follow, test and keep secure; instalment providers differ by country, so a direct adapter serves few projects; the regional gateways already aggregate most of these methods | The pack is optional and off by default; a project enables one adapter by ADR; each adapter sits behind the same payment interface and passes the same conformance tests as a gateway (D-RD-427); an adapter is built when a real project asks for it, not in advance |
| D-RD-464 | Payment fraud protection adds a rules engine in the kernel on top of the gateway's risk tools and 3-D Secure (the recommendation was no custom engine) | The gateways hold far more fraud data than one product; a custom rule that is wrong rejects real buyers and nobody sees the lost sales; the engine is one more security-sensitive part to test and maintain in every project | Decided in the follow-up card D-RD-503: a small declared rule list that starts in review-only mode, with automatic rejection enabled per rule after measurement. Every rule decision is logged with its reason, and the gateway's tools stay the first line |
| D-RD-478 | Client repositories are private on the free plan, without branch protection (the recommendation was the owner's account with a plan that keeps protection on private repositories) | GitHub enforces nothing on `main` there: a direct push, a merge with red checks or a force-push is possible for anyone with write access, including an agent that goes wrong. The automatic merge pipeline decided for client repositories (D-RD-450) depends on required checks that GitHub enforces only on protected branches, so it cannot run as designed (CONFLICT-RD-50). Client code is the place where a bad merge costs most | Decided in the follow-up card D-RD-504: the owner merges by hand in client repositories after the review brief. The owner can switch a client repository to a protected plan at any time without changing the pipeline |
| D-RD-504 | In client repositories the owner merges by hand (the recommendation was a bot merge command that enforces the conditions itself) | Every merge in every client project waits for the owner, which works against the main goal of closing many projects fast: with several projects in build the owner becomes the queue. A hand merge is not checked by GitHub either, so a merge with red checks is still possible by mistake | The agents keep the pull request ready with green checks, the other model's review and a one-screen review brief (D-RD-471), and requests arrive as one daily digest plus immediate blockers (D-RD-472). The number of merges waiting per project is measured; if the wait grows, the owner can move a repository to a protected plan and switch on the automatic merge without changing the pipeline |
| D-RD-450 | The earlier answer "the same pipeline is ready in client repositories" is narrowed by the owner's later choices D-RD-478 and D-RD-504 | Two merge paths now exist: automatic in AK-Core, by hand in client repositories. Tooling and instructions must not assume the automatic path everywhere | CR-RD-15 states both paths; the same checks and reviews run in both, only the merge step differs (CONFLICT-RD-50) |
| D-RD-344 | MCP servers, skills and plugins come from the repository allowlist plus marketplace items after a recorded review | An item can change after its review; malicious skills and servers changed after installation are reported incidents (REPORTED, RD-R25) | Decided (D-RD-416): independent recorded review, pin by version and content hash, allowlist entry by CR, review again at every update. The rule "pin everything" stays |
| D-RD-267 | Admin sign-in with a passkey or a TOTP code | A TOTP code can be phished; a passkey cannot | Recovery codes or a second admin (D-RD-268); RECOMMENDATION: passkey offered first and TOTP secrets encrypted at rest |

## 6. What round 2 decided, by area

Short summaries. The registers hold the exact wording.

### 6.1 Backend complete before UI (D-RD-163 to D-RD-169)

The detail decisions of round R2-25 (D-RD-392 to D-RD-405) refine this area; all are answered (register 3).

- During the backend only text preparation runs in parallel. A text screen inventory is matched against the
  database and the API before the data freeze.
- The backend gate needs a 100% traceability matrix (requirement → endpoint, table, passing test), every PRD
  journey run as an API scenario with seed data, an authorization matrix for every operation, schema-driven API
  fuzzing, sandbox-verified payment and identity providers, and zero open Must items.
- After the gate a schema change needs a change request, owner approval and an additive-only migration.
- OpenAPI with Swagger UI is mandatory (D-RD-099); the client's proof at the backend end is hosted interactive
  API documentation with demo accounts and a one-page evidence report (D-RD-106).

### 6.2 In-product AI agent (D-RD-170 to D-RD-215, D-RD-251 to D-RD-262)

- **Shape:** one agent, a tool registry and a step cap, behind a kernel port (K29) with an in-process model
  gateway; retrieval with checked citations, read-only tools and human handoff in the first release; write tools
  per project; confirmation always for money and irreversible actions.
- **Flexible:** the admin switches among approved models from settings; adding a model or key runs the evals first;
  keys at platform and tenant level, encrypted and masked; users get two modes (fast, accurate); a static routing
  table by task type; an economy mode on one light model, with features that fail evals on it switched off.
- **Personal:** each user has an AI profile with structured style options and one short filtered note. Three layers
  apply in order: safety rules, tenant brand persona, user preferences.
- **Distinctive:** a written persona per product (honest before enthusiastic), bounded proactive suggestions, three
  signature read-only skills (explain this page or number, find anything, summary since the last visit), a
  self-check on important answers, a first word in about one second, an animated identity with states.
- **Safe:** the Rule of Two as a hard runtime rule, a blocking release gate, budget caps at three levels checked
  before every model call, provider use only with a complete record, no adverse or significant decisions by the
  assistant, automatic failover to a tested secondary, a weekly human review, every failed conversation turned
  into an eval.
- **Usable:** a side panel on desktop and a full-height sheet on mobile; components from the AK Default catalog
  only, with server-validated data; "talk to a person" always visible while support is enabled; AI can be hidden
  per user and disabled per tenant; no confidence percentage.

### 6.3 Production server first (D-RD-252, D-RD-263)

Helper services start on the production server to keep running cost at the minimum. AK-Core ships an adapter and
the setup notes for an external provider of each service. When the client pays for the subscription, the owner
connects it and updates the ADR; the switch is configuration only, with no code change. The provider for each
service is chosen by ADR with verified current facts; none is named here.

| Service | Starts as | Safeguard decided | Switch |
|---|---|---|---|
| Monitoring and alerts | On the production server | Free external heartbeat check (D-RD-229) | Hosted monitoring by ADR |
| Staging | Separate Compose project on the production server | Full isolation, sample data only, no load tests (D-RD-231) | Separate server by ADR. RECOMMENDATION (CONFLICT-RD-25): load and soak tests on a temporary separate server |
| Backups | On the production server, tool-neutral contract (D-RD-227) | Second encrypted copy nightly, off the server (D-RD-264); monthly restore test and quarterly full rebuild (D-RD-237); continuous encrypted log shipping off the server (D-RD-407) | Managed backup storage by ADR |
| Email | Provider free tier through the kernel adapter (D-RD-265) | Same adapter for every provider | Paid tier by ADR |
| Other helper services | On the production server | Resource limits per service (RECOMMENDATION) | Provider by ADR |

### 6.4 Deployment, go-to-market and security (D-RD-225 to D-RD-279)

- Recovery default 15 minutes of data and 4 hours of time, with an optional High tier; two API replicas with
  rolling deploys; agents deploy to staging alone and production is always approved by the owner from a separate
  identity (D-RD-236; on the shared server the agent only triggers a restricted CI job, D-RD-406); hypercare 30 days minimum with
  exit criteria.
- Go-to-market: a readiness checklist with evidence feeding the existing gates, a full legal template set with a
  mandatory client-lawyer sign-off, provider-hosted checkout by default, a store-submission pack as code, a consent
  banner only when a consent-requiring tracker is on, launch as a rehearsal plus a soft launch.
- Security: cookie sessions for web and sender-constrained tokens elsewhere, third-party scripts forbidden on
  sign-in, admin and payment pages, field-level encryption for sensitive fields, malware scanning when another
  person can download an upload, external penetration test by risk, a disclosure policy with `security.txt`, the
  client told of any breach within 24 hours, a compliance evidence file for Standard and Enterprise.

### 6.5 Performance (D-RD-280 to D-RD-293)

Size budgets block and timing warns in pull requests; rendering by page type; precompression at build time
(resolves the earlier Brotli question, CONFLICT-RD-16); two small Valkey instances (cache and queue); a light load
test per pull request against absolute thresholds and the full run nightly; load tests before launch by tier.

### 6.6 Open rounds

None. Every card posted in round 2 has an answer.

### 6.7 Owner directions of 2026-12-19 01:24Z (round R2-27, D-RD-417 to D-RD-438)

The owner rules of this round are decisions, and all fifteen cards of the round are answered: fourteen with the
recommended option and one with the owner's own choice (the gateways). Text marked RECOMMENDATION is the
author's proposal. Facts about GitHub and the review tools are in Section 8 (F-14 to F-20). The details of each
topic are asked in rounds R2-28 onward.

**Main goal (D-RD-417).** Many projects, closed fast, with quality and cleanliness. Consequence for this file:
a proposal that adds owner time per project, or a manual step per project, needs a reason; a proposal that removes
one without lowering a check is preferred.

**Pull requests (D-RD-419; cards D-RD-423 to D-RD-425).** Today the repository has no CI workflow,
automatic merge is switched off and `main` requires a pull request with zero approvals (F-14). Decided pipeline:

| Step | What happens | Who |
|---|---|---|
| 1 | Required checks run on every pull request (validators, tests, secret scan, size limit of D-RD-388) | CI |
| 2 | The other model reviews on GitHub: Codex reviews Claude's pull requests and Claude reviews Codex's. The verdict is a required check (D-RD-424) | Reviewer agent |
| 3 | The writer agent fixes findings in the same pull request, at most three review rounds (D-RD-308) | Writer agent |
| 4 | GitHub automatic merge completes the pull request when every required check is green (D-RD-423) | GitHub |
| 5 | A pull request that touches a protected path, a gate, money, credentials or an irreversible action is not merged automatically. The owner receives the exact review brief of D-RD-421 | Owner |

Limits that stay: agents never approve a gate; writer and reviewer are different models; guards are not weakened;
a separate bot identity opens pull requests, so that the owner's approval is a real review (D-RD-425). The rule
changes "`main` moves only at owner gates" (D-RD-114) and touches `AGENTS.md` rule 9, so it needs a change
request (CONFLICT-RD-47). The merge queue is not available to a personal account (F-15), and Claude's managed
review and approval features need a Team or Enterprise plan (F-16); the pipeline above needs neither.

**Payment gateways (D-RD-420; cards D-RD-426, D-RD-427).** Three ready adapters behind one payment
interface, each with provider-hosted checkout (D-RD-240), signed and idempotent webhooks, refunds and sandbox
conformance tests. No adapter is on by default; a project enables one by ADR, so the kernel stays market-neutral
(CONFLICT-RD-48). The owner chose Stripe, Paymob and Tap (D-RD-426): one global card gateway and two
regional ones. The recommendation had PayPal in place of Tap; the usage data behind it was weak (F-19). Changed at
02:30Z by the owner rules D-RD-507 and D-RD-509: Paymob and Kashier come first, and a ready adapter is
switched on in the admin dashboard, not by ADR (Section 6.8).

**Client files (D-RD-418; cards D-RD-428, D-RD-429).** Client files describe value, benefits and
details, and never name AI as the producer. Reading used in this file (the author's, confirmed to the owner in the
thread, not yet a decision): the rule covers documents addressed to the client; it does not remove the label that
tells end users the in-product assistant is an AI (D-RD-190). Decided: a short truthful answer by the owner when the client asks, with an intake question about
tool restrictions (D-RD-428); and a clean delivered repository with the provenance record kept internal
(D-RD-429), which changes D-RD-340 (CONFLICT-RD-46).

**Owner review (D-RD-421, D-RD-430).** The agents finish their own review and verification first.
The owner then receives one brief that says exactly what to look at. RECOMMENDATION for its content: the item and
its link, what changed in three lines, what the agents already verified with evidence links, the specific points
that need the owner's eyes, the decision asked for, and what is blocked until the answer.

**Many projects (D-RD-422; cards D-RD-431 to D-RD-435).** One kernel with one version number
(D-RD-324); one repository per project, pinned to a kernel version; updates reach a project as one pull request
per release (D-RD-318); lessons return to the kernel after cleaning (D-RD-356) and reach the other projects
with the next release. Decided: an internal reference project receives each update first (D-RD-431); two
active builds at first, raised while speed and quality stay green (D-RD-432); full isolation per project
(D-RD-433); one generated portfolio page (D-RD-434); a kernel release every 4 weeks and security fixes
at once (D-RD-435).

**Design (D-RD-436; cards D-RD-437, D-RD-438).** The highest design standard, with AK Default
upgraded to its full potential. Decided: a planned major release 2.0 after the 1.0.1 fixes (D-RD-437),
measured against a fixed reference set of ten products that is reviewed every 3 months (D-RD-438). The work itself belongs to the AK
Default track, after the 1.0.1 fixes, under its own change requests and the owner's release approval
(CONFLICT-RD-49).

### 6.8 Owner directions of 2026-12-19 02:30Z (rounds R2-38 and R2-39, D-RD-507 to D-RD-530)

The owner merged pull requests 3 and 4 into `main` at 02:28Z and then gave five more rules. The owner also asked
that every unclear detail is asked before the R&D is closed, so each rule got its detail cards. All seventeen
cards of the round are answered, every one with the recommended option, and so are the two last detail cards of
round R2-39. The text below is decided, except where it is marked RECOMMENDATION or "not decided".

**First gateways (D-RD-507; card D-RD-512).** Paymob and Kashier work first, because most of the owner's
clients use them. This replaces the earlier choice of Stripe, Paymob and Tap (D-RD-426). What was read from the
vendors' documentation is in F-21 and F-22; the parts not yet read are in OI-21. Decided: Stripe and Tap
stay planned adapters behind the same interface and are built when a project needs them (D-RD-512). This
narrows the earlier rule D-RD-420 ("three gateways ready"): two are ready first, and the others follow on need.

**The gateway is chosen in the dashboard (D-RD-509; cards D-RD-513 to D-RD-516).** The owner or the
client picks the provider in the admin dashboard and enters its settings there. This replaces the recommendation
"a project enables one by ADR" (Section 6.7, CONFLICT-RD-48) for the ready adapters (CONFLICT-RD-52). Decided: a dedicated
payments permission with sign-in confirmation and an audit entry (D-RD-513); keys stored encrypted and masked,
as for the assistant's provider keys (D-RD-198), and a gateway goes live only after a test payment and a
received webhook succeed in test mode (D-RD-514); after a change, new payments go to the new gateway while
running subscriptions and refunds stay on the old one (D-RD-515); no ADR for a choice among ready adapters,
an ADR only to add a new adapter to the kernel (D-RD-516). One gateway is the primary; a second one, as fallback
or for another currency, is switched on in the dashboard under the same activation conditions (D-RD-529). This
replaces "a second gateway by ADR" in D-RD-463. How the fallback takes over (by hand or automatically, and on
which signal) is not decided; it is specified in CR-RD-16 (RECOMMENDATION: by hand first, with an alert). A second
open point for CR-RD-16: D-RD-516 says a gateway change is shown in the status file, but the status file is
generated from repository records (D-RD-524); how a run-time change in a product's dashboard reaches it is not
decided (RECOMMENDATION: the audit log is the record, and the status file shows only what the repository knows).

**Every feature has a switch (D-RD-508; cards D-RD-517 to D-RD-522).** Payment and every other
feature can be switched on and off from the admin dashboard at any time. The baseline has 13 modules always on and
17 added by requirement, decided in documents and ADRs, not at run time (CONFLICT-RD-52). Decided: every
optional module, pack and sub-feature has a switch, and the base the product cannot run without has none
(D-RD-517); a project ships the modules its documents ask for, and a module that was not shipped arrives by a
change request and a release (D-RD-518); two levels of authority, where the owner decides what is available
and the client's admin switches it (D-RD-519); data is kept and hidden when a feature is off, and deletion is
a separate explicit action (D-RD-520); the dashboard shows dependencies and refuses to switch off a feature
that another enabled feature needs (D-RD-521); a switch with money or customer impact asks for confirmation
and applies to new operations only (D-RD-522). The alternative "all 30 modules ship in every project" was
not chosen; its named risk was more code exposed to attack, larger builds and more to test in every project.
RECOMMENDATION for the change request: the switch state is stored per project in the settings module, read
through one feature-flag interface on the server (never trusted from the client), and every change is written to
the audit log with the actor and the previous value.

**One status file (D-RD-510; cards D-RD-523 to D-RD-527).** Every project and AK-Core itself has one
file that tells an owner who returns after a long absence everything: position against the main goal, what is
left, and what waits for a decision. The repository already keeps state in `ai/PROGRESS.json`, `ai/HANDOFF.md`
and, during AK-PREP, `ai/prep/HANDOFF.md`; a second hand-written source would drift from them (CONFLICT-RD-53).
Decided: `STATUS.md` in the repository root, with the same name in every project (D-RD-523); generated from
the state records after every merge and decision, never edited by hand once the generator exists, with a check
that fails when it is out of date (D-RD-524); one screen on top and details by stage below (D-RD-525);
plain English in the repository, with an Arabic summary on request outside it (D-RD-526); and a first
hand-written version for AK-Core now, which the agents keep current at the end of every session until the `ak`
tool generates it (D-RD-527). In a client project the file is internal to the owner and the agents: the client
receives the weekly report the owner sends (D-RD-476), and the status file is removed from the delivered copy
(D-RD-530), as the agent files are (D-RD-429). A first hand-written `STATUS.md` for AK-Core was added to
the repository root on 2026-12-19; its generator and its freshness check are `PLANNED`.

**Pull-request alerts (D-RD-511; card D-RD-528).** The owner is told as soon as a pull request waits for
the owner's review. Decided (D-RD-528): every waiting pull request is announced at once in the project
thread, with its review brief; other review items stay in the daily digest. This narrows D-RD-472 (blocking
items at once, everything else in a daily digest). It also fits the owner's choice to merge by hand in client
repositories (D-RD-504), where a slow alert would make the owner the queue.

## 7. Research inventory (round 2)

Items counted from the files (VERIFIED by ID count). Sources and confidence are per item in each file.

| Annex | File | Items |
|---|---|---|
| R6 | `research/RD-R6-client-lifecycle-and-proposals.md` | 80 (RD-CLI-001..080) |
| R7 | `research/RD-R7-foundational-docs-and-spec-driven-dev.md` | 78 (RD-DOC-001..078) |
| R8 | `research/RD-R8-architecture-phase.md` | 78 (RD-ARC-001..078) |
| R9 | `research/RD-R9-backend-build-and-verification.md` | 79 (RD-BEV-001..079) |
| R10 | `research/RD-R10-page-map-and-design-prompts.md` | 80 (RD-PMP-001..080) |
| R11 | `research/RD-R11-premium-ui-ux-2026.md` | 90 (RD-UXD-001..090) |
| R12 | `research/RD-R12-ui-first-preview-and-integration.md` | 78 (RD-FEI-001..078) |
| R13 | `research/RD-R13-unattended-agent-operation.md` | 80 (RD-AGO-001..080) |
| R14 | `research/RD-R14-in-product-ai-agent-architecture.md` | 87 (RD-PAA-001..087) |
| R15 | `research/RD-R15-in-product-ai-agent-safety-and-evals.md` | 88 (RD-PAS-001..088) |
| R16 | `research/RD-R16-in-product-ai-agent-ux.md` | 84 (RD-PAU-001..084) |
| R17 | `research/RD-R17-deployment-and-production-readiness.md` | 92 (RD-DEP-001..092) |
| R18 | `research/RD-R18-go-to-market-readiness.md` | 84 (RD-GTM-001..084) |
| R19 | `research/RD-R19-security-and-privacy-2026.md` | 97 (RD-SEC-001..097) |
| R20 | `research/RD-R20-performance-engineering-2026.md` | 90 (RD-PRF-001..090) |
| R21 | `research/RD-R21-mobile-and-desktop-platforms.md` | 87 (RD-PLT-001..087) |
| R22 | `research/RD-R22-multi-model-orchestration.md` | 87 (RD-MMO-001..087) |
| R23 | `research/RD-R23-delivery-speed-and-reusable-foundations.md` | 87 (RD-SPD-001..087) |
| R24 | `research/RD-R24-ai-native-problems-code-pass2.md` | 96 new (RD-AIP-125..220) |
| R25 | `research/RD-R25-ai-native-problems-process-pass2.md` | 96 new (RD-AIW-185..280) |
| R26 | `research/RD-R26-self-improving-agent-systems.md` | 84 (RD-SLF-001..084) |
| R27 | `research/RD-R27-repository-structure-and-docs-architecture.md` | 83 (RD-STR-001..083) |
| R28 | `research/RD-R28-developer-experience-and-onboarding.md` | 84 (RD-DXP-001..084) |
| R29 | `research/RD-R29-backend-complete-before-ui.md` | 79 (RD-BFU-001..079) |
| R30 | `research/RD-R30-source-pass-and-vendor-terms.md` | 39 (RD-SRC-001..020, RD-VT-001..019) |
| | **Total round 2** | **2,087** |

The AI-native problem catalog the owner asked for now holds **500** items (RD-AIP-001..220 and RD-AIW-001..280),
which closes limitation 1 of the master file.

## 8. Findings to verify before they become rules

REPORTED by research agents unless marked. Each must be checked against the primary source in the change request
that uses it.

| # | Finding | Status | Used by |
|---|---|---|---|
| F-01 | `AK-CORE.md` is 278,525 bytes and 3,473 lines; an agent needs several reads to load it | VERIFIED (`wc`, 2026-12-19) | Decided: D-RD-365 |
| F-02 | `readme.md` says nothing exists as code while the tree holds about 1,235 files; 23 of 26 folders have no README | REPORTED (RD-R27) | CR-RD-13 |
| F-03 | With a root `CLAUDE.md`, Claude Code does not read nested `AGENTS.md` files by default | REPORTED (RD-R27) | Decided: D-RD-370 |
| F-04 | `protected-paths.conf` does not cover `.claude/rules/`, skills, lint configuration, CI workflows or eval suites | REPORTED (RD-R26); belongs to the setup thread | CR-RD-12, setup thread |
| F-05 | Long always-loaded instruction files raise cost by about 20% with no clear gain in success | REPORTED (RD-R26, one 2026 study) | Decided: D-RD-354 |
| F-06 | AI assistance raised pull-request size by 154% and review time by 91% (Faros report) | REPORTED (RD-R28) | Decided: D-RD-388 |
| F-07 | pgBackRest was archived on 2026-04-27 | REPORTED (RD-R17), UNVERIFIED | CONFLICT-RD-14 |
| F-08 | Anthropic's terms bar subscription sign-in tokens in third-party tools | REPORTED and narrowed by the source pass (RD-VT-008 to RD-VT-010, pages opened 2026-12-19): third-party developers may not offer plan sign-in or route their users' requests through plan credentials; the owner's own use of the subscription token in Claude Code, in Anthropic's GitHub Action and in the Agent SDK is documented as supported | D-RD-342, D-RD-415 |
| F-09 | Stock Caddy compresses with zstd and gzip only; Brotli needs precompressed files or a plugin | REPORTED (RD-R20) | D-RD-284 |
| F-10 | Interactive Claude Code sessions start in automatic mode; `-p` starts in manual mode; `--bare` skips hooks and `CLAUDE.md` | REPORTED as read from the documentation (RD-R13), UNVERIFIED here; versions in the annex | CR-RD-12, setup thread |
| F-11 | The upper effort of the current plan is about 133 days against about 125 available | REPORTED (RD-R23), INFERENCE | D-RD-320, D-RD-413 |
| F-12 | A full-merge template sync is usually abandoned by projects; a zone-based pull is the common replacement | REPORTED (RD-R23) | D-RD-318 |
| F-13 | `ai/prep/PROBLEM-REGISTER.md` is not on this branch; it lives on the setup branch | VERIFIED (absent in this checkout) | CR-RD-12 |
| F-14 | The AK-Core repository is public on a personal account. `main` requires a pull request with zero approvals, resolved conversations and no force push, also for admins. There is no CI workflow, no ruleset, and automatic merge is switched off | VERIFIED (GitHub REST API, 2026-12-19) | D-RD-423, CR-RD-15 |
| F-15 | GitHub automatic merge is available for public repositories on the Free plan and merges when required reviews and status checks pass. The merge queue exists only for repositories owned by an organization | PARTIALLY_VERIFIED (GitHub documentation, stored copy dated 2026-10-27, read 2026-12-19) | D-RD-423 |
| F-16 | The Claude Code GitHub Action (major version 1; the exact version is pinned in the CR) reviews pull requests with inline comments and accepts an API key or a subscription token. Managed Code Review and Claude Approvals (public beta) need a Team or Enterprise plan | PARTIALLY_VERIFIED (Claude Code documentation, read 2026-12-19). The subscription token in the vendor's own action is documented as supported (RD-VT-008); it is personal and must not be shared across people | D-RD-424, OI-20 |
| F-17 | Codex reviews pull requests on GitHub automatically or on `@codex review`, reports only P0 and P1 findings, and follows a `## Code Review Rules` section in `AGENTS.md`. The documentation read does not state the plan required | PARTIALLY_VERIFIED (OpenAI documentation, stored copy dated 2026-12-18). The source pass adds: available on Plus, Pro, Business and Enterprise with ChatGPT sign-in; no numeric review quota is published (RD-VT-017), so automatic review of every pull request is not a guaranteed capacity | D-RD-424 |
| F-18 | GitHub does not let the author of a pull request approve it, so an owner approval counts only when another identity opened the pull request | PARTIALLY_VERIFIED (GitHub documentation "Approving a pull request with required reviews", stored copy dated 2026-10-30, read 2026-12-19) | D-RD-425 |
| F-19 | Share of sites with a detected payment technology worldwide: PayPal 56.8%, Stripe 14.8% (wmtips, data of 2026-12-18; detection-based, so hosted and in-app payments are under-counted). Paymob reports about 390,000 merchants in five markets | REPORTED; the Paymob figure is the vendor's own and UNVERIFIED | D-RD-426 |
| F-20 | Protected branches are available in public repositories on GitHub Free, and in public and private repositories on GitHub Pro, Team and Enterprise. A private AK-Core or client repository on a personal Free account would lose branch protection, and with it the required checks the pipeline depends on | PARTIALLY_VERIFIED (GitHub documentation "About protected branches", stored copy dated 2026-12-16, read 2026-12-19) | CR-RD-15; round R2-28 |
| F-21 | Kashier's developer documentation offers payment sessions (a checkout page hosted by Kashier or embedded in the merchant's page), a direct API with card tokens, payment links, recurring payments, webhooks and a free test environment with test keys, for payments in Egypt. Refunds are named under its dashboard API. How webhooks are signed, and the refund and recurring endpoints, were not read (developers.kashier.io, read 2026-12-19) | PARTIALLY_VERIFIED | D-RD-507 |
| F-22 | Paymob's Intention API covers redirect checkout, the embedded Pixel experience and SDKs, and lists subscriptions, saved cards and authorise-then-capture among its uses (developers.paymob.com, Intention API overview, last updated 2026-06-28, read 2026-12-19). Webhook verification, refunds and the test mode were not on the page read | PARTIALLY_VERIFIED | D-RD-507 |

## 9. Conflict register (continues the master file, Section 16)

| ID | Location | Evidence | Proposed resolution | Severity |
|---|---|---|---|---|
| CONFLICT-RD-12 | Fixed baseline; `AGENTS.md` rule 1; `AK-CORE.md` lines 182, 227, 272, 283–285, 2761 | Baseline: the design track starts at `DATA_FROZEN` and runs beside the backend build. Owner rule D-RD-163: no visual design, no UI code and no client UI approval before the backend gate | CR-RD-07 moves the start of the design track to the backend gate and keeps text-only preparation in parallel (D-RD-164). Until approved, the baseline stands | blocker for CR-RD-07 |
| CONFLICT-RD-13 | `AK-CORE.md` line 2191 (Part 22) | Spec: RPO ≤ 5 min and RTO ≤ 1 h (Standard). Owner: default 15 minutes and 4 hours (D-RD-091), optional High tier (D-RD-225) | CR-RD-09 sets the tiers | major |
| CONFLICT-RD-14 | `AK-CORE.md` lines 2191, 2881 | Spec names pgBackRest or WAL-G. Owner: a tool-neutral backup contract with an ADR per release (D-RD-227). pgBackRest reported archived (F-07, UNVERIFIED) | CR-RD-09; verify F-07 first | major |
| CONFLICT-RD-15 | `AK-CORE.md` line 2172 (Part 21) | Spec: hypercare default 14 days. Owner: 30 days (D-RD-057) plus exit criteria (D-RD-235) | CR-RD-09 | minor |
| CONFLICT-RD-16 | Master file KA-017 | "Brotli/zstd at the edge" against stock Caddy (F-09) | **Resolved by D-RD-284:** precompress at build time | resolved |
| CONFLICT-RD-17 | Master file QB-025, D-RD-052 | "Fail on 15% regression" against the new rule: absolute thresholds fail, a relative regression above 15% warns (D-RD-102, D-RD-289) | The later decisions override QB-025; CR-RD-03 uses the new rule | minor |
| CONFLICT-RD-18 | `AK-CORE.md` lines 172, 223–225, 1476–1482, 1488, 2149, 2700, 2780, 3462 | Spec: Postman and Newman journeys. Owner: a Bruno collection generated from OpenAPI, a Postman export on request (D-RD-098); Swagger UI mandatory (D-RD-099) | CR-RD-07 or CR-RD-03 replaces the tool and the command names | major |
| CONFLICT-RD-19 | Master file D-RD-024 | Three platform profiles against six optional profiles (D-RD-121) | D-RD-121 supersedes D-RD-024 | resolved |
| CONFLICT-RD-20 | `AK-CORE.md` lines 1886 (GSAP), 1887 (Lenis), 3220 (decision 28) | Spec: GSAP and Lenis in the default motion stack. Owner: native CSS first, GSAP only with a declared reason, Lenis off by default (D-RD-138, D-RD-139) | CR-RD-11 amends 16.3 and decision 28 | major |
| CONFLICT-RD-21 | Master file D-RD-011, CONFLICT-RD-02; `AK-CORE.md` 26.1 | Earlier: the client signs off HTML designs at `DESIGN-APPROVED`. Now: one client approval of the UI-only build at a new gate `UI-APPROVED` (D-RD-152, D-RD-162) | Client evidence moves to `UI-APPROVED`; `DESIGN-APPROVED` stays owner-only. CR-RD-07, coordinated with CR-SD-09 §4.5 | major |
| CONFLICT-RD-22 | `AGENTS.md` rule 2; D-RD-114 | Daily maintenance agents with automatic merge (D-RD-117) against "main moves only at owner gates" and "writer ≠ reviewer" | Decided (D-RD-410): automatic merge into the integration branch only, for documentation links, formatting and generated indexes; version bumps keep the independent verdict of D-RD-114 and the quarantine of D-RD-034; never into `main` | major |
| CONFLICT-RD-23 | Privacy law in the client's market (RD-R19) | A data-processing agreement only on request (D-RD-218) against privacy-law duties when real personal data is processed | Decided (D-RD-409): a ready agreement template, signed or waived in writing before real personal data. Legal review outside AK-Core | major |
| CONFLICT-RD-24 | `AK-CORE.md` line 2191; D-RD-091 | Every helper service on the production server (D-RD-263) against the recovery targets. Spec: continuous WAL archiving to object storage. A nightly off-server copy (D-RD-264) allows up to 24 hours of loss when the server is lost, against the 15-minute target (D-RD-091) | Decided (D-RD-407): continuous encrypted log shipping off the server, with the key kept off the server, so the 15-minute target also holds when the server is lost | major |
| CONFLICT-RD-25 | D-RD-230 | Staging on the production server leaves no safe place for load and soak tests, and the quarterly rebuild is the only disaster-recovery rehearsal | CR-RD-09: load tests on a temporary separate server | major |
| CONFLICT-RD-26 | `AK-CORE.md` lines 161, 1247 | Spec names Electron as the desktop pack. Owner: an installed web app first, Electron when a native need exists (D-RD-294) | CR-RD-11 adds the first step; no contradiction on Electron itself | minor |
| CONFLICT-RD-27 | `tooling/agents/README.md` line 20 | Pins `gpt-6-luna` on the ChatGPT Free plan (PD-004); the owner now has ChatGPT Pro (D-RD-060) | Setup thread re-verifies the model with `codex debug models`; not changed from here | minor |
| CONFLICT-RD-28 | `AK-CORE.md` line 585 (Part 5) | Spec: "Whether source code is delivered is decided in the contract". Owner: the client owns the project code and receives a perpetual kernel licence with source (D-RD-074) | CR-RD-14 | minor |
| CONFLICT-RD-29 | AK Default `AssistantChat` | The component's live-region pattern against the decided screen-reader behaviour (D-RD-207) | AK Default change request after a screen-reader test; not changed from here | minor |
| CONFLICT-RD-30 | `AK-CORE.md` line 285 (2.2) | Spec allows static, clearly marked prototypes for client demos before the backend. Owner rule D-RD-163 forbids project UI before the backend gate | Decided (D-RD-403): only the generic AK Default showcase before the backend gate | major |
| CONFLICT-RD-31 | `AK-CORE.md` lines 17, 325, 2850; decision 25 | Spec: `ak sync` merges upstream versions. Research: full merges are abandoned (F-12) | Decided by D-RD-318: zone-based pull, one PR per release, with recorded patches or an approved eject as the only ways to change kernel code in a project (D-RD-323). CR-RD-14 rewrites the `ak sync` text | major |
| CONFLICT-RD-32 | Fixed baseline (30 modules, 24 weeks); master file CONFLICT-RD-06 | Round 2 adds scope; F-11 reports the plan is already over capacity | The owner kept all 30 modules (D-RD-320) and put every round-2 addition inside 1.0, accepting a duration beyond 24 weeks (D-RD-413). The 24-week baseline therefore needs a CR; the new duration is calculated at roadmap item 5 | major |
| CONFLICT-RD-33 | Fixed baseline; `AGENTS.md` roles | Grok Build is the planned executor after AK3. Research recommends no third agent unless the benchmark proves a gap | Decided by D-RD-312: no third agent in 1.0 unless the benchmark proves a gap that Claude and Codex do not cover. CR-RD-12 changes the plan text | major |
| CONFLICT-RD-34 | `AK-CORE.md` lines 16, 98, 329 | Spec: lower-case `readme.md` "by decision". Research recommends `README.md` everywhere | Decided (D-RD-367): `README.md` everywhere, by CR | minor |
| CONFLICT-RD-35 | Master file D-RD-050 | "Warn above 400 lines, label above 1000" against a block at 800 | Decided (D-RD-388): warn at 400 lines, block at 800 | minor |
| CONFLICT-RD-36 | Master file D-RD-060 | Consumer subscriptions (Claude Max, ChatGPT Pro) used for client work against vendor terms (F-08) | The owner chose personal subscriptions for all work (D-RD-342) with a mandatory checklist (D-RD-415). The terms check (RD-R30, Part B, 2026-12-19) found no clause that forbids paid client work on a personal plan and none that grants it expressly. Limits that follow from the terms: no vendor indemnity, training off by setting, one person per account, no plan credentials inside a delivered product, usage caps at the vendor's discretion. The checklist gains these points in CR-RD-12. Not legal advice; the terms are re-checked at each kernel release | major, bounded |
| CONFLICT-RD-37 | Master file D-RD-011, Section 6.1 stop 1 | Earlier: the client signs BRS and PRD. Now: the client signs the proposal and a plain acceptance summary, not the full documents (D-RD-077) | D-RD-077 supersedes that part of D-RD-011; CR-RD-14 | resolved by the later decision |
| CONFLICT-RD-38 | Master file D-RD-012, D-RD-054 | Earlier: estimates as ranges with a proposal annex; change requests show cost impact. Owner rule: no development cost in any client file and no commercial annex (D-RD-069, D-RD-070) | The later rule governs: effort estimates are produced for the owner only; client files show time impact, fixed cost and running cost; CR-RD-14 | resolved by the later decision |
| CONFLICT-RD-39 | Master file D-RD-053 | Evidence is a client PDF or email. Deemed acceptance after 10 business days (D-RD-072) has no client document | CR-RD-14 defines the evidence: delivery record, dated notice and the absence of a written rejection | minor |
| CONFLICT-RD-40 | Master file D-RD-018, Section 6.1; `AK-CORE.md` 2.2, 26.1 | Earlier: four decision stops plus closure. Round 2 adds an architecture approval (D-RD-088) and `UI-APPROVED` (D-RD-152) | CR-RD-07 lists six decision stops plus closure and updates the state machine draft | major |
| CONFLICT-RD-41 | `AK-CORE.md` line 960 | Spec: "Admin MFA mandatory (TOTP + passkey)". Owner: admin sign-in with a passkey or TOTP (D-RD-267); the card did not say whether a second factor stays mandatory | RECOMMENDATION for CR-RD-10: strong sign-in stays mandatory for admins, as a passkey, or a password plus TOTP. Owner confirms in the CR | major |
| CONFLICT-RD-42 | `AK-CORE.md` lines 961, 1461 | Spec: JWT bearer access token plus rotating refresh token. Owner: cookie sessions for web and sender-constrained (DPoP) tokens elsewhere (D-RD-269) | CR-RD-10 | major |
| CONFLICT-RD-43 | `AK-CORE.md` line 1441 | Spec describes one Valkey for cache, rate limits and queues. Owner: two instances, cache and queue (D-RD-288) | CR-RD-11 | minor |
| CONFLICT-RD-44 | Master file D-RD-035; RD-DEP-087 | Agents deploy to staging alone (D-RD-236) and staging runs on the production server (D-RD-230). A deploy credential on that server reaches production and the on-server backups, against "backups outside agent credentials" | Decided (D-RD-406): agents trigger a CI job; a separate system user deploys staging only | major |
| CONFLICT-RD-45 | D-RD-311; D-RD-342; D-RD-343 | Round 19: both AI vendors are named in the proposal. Round 21: personal subscriptions come with a statement to the client that the vendor's warranty does not pass to them, and the client is told about AI use only when they ask. The three cannot all hold | First decided as one fixed short clause (D-RD-414). The owner rule D-RD-418 then withdrew the clause, the vendor naming and the warranty statement. What stays: the client is told only when they ask or the contract requires it (D-RD-343); the answer is card D-RD-428 | resolved by the later rule |
| CONFLICT-RD-46 | D-RD-340; D-RD-190; `AGENTS.md`, `CLAUDE.md` and `.claude/` in a delivered repository | Owner rule D-RD-418: no client file names AI as the producer. Earlier decision D-RD-340: commit trailers with agent and model, and an AI-use record per release for the client. A delivered repository also carries agent instruction files. Separately, end users must be able to tell that the in-product assistant is an AI | Decided (D-RD-429): the client receives a clean repository (no AI names in commit messages, no agent files) and the provenance record stays internal; D-RD-340 is changed to match. Decided (D-RD-428): no mention in any file, a short truthful answer from the owner when the client asks or the contract requires it, and an intake question about tool restrictions in the client's contract. RECOMMENDATION still to confirm in the CR: the rule does not remove the assistant's AI label for end users (D-RD-190) | major |
| CONFLICT-RD-47 | `AGENTS.md` rule 9; `CLAUDE.md` red lines; D-RD-114; CONFLICT-RD-22 | Owner rule D-RD-419: agents read, review and merge pull requests into `main`. Baseline: agents never push to `main`; `main` moves only at owner gates; daily maintenance merges never reach `main` (D-RD-410) | Decided (D-RD-423 to D-RD-425): automatic merge when the required checks and the other model's review pass, with a separate bot identity; protected paths and gates wait for the owner. CR-RD-15 changes D-RD-114 and the text of rule 9: a merge by GitHub after green required checks is allowed, a direct push stays forbidden, gates and protected paths stay with the owner. The guard and CI changes belong to the setup thread. Until the CR is approved, the baseline stands | blocker for CR-RD-15 |
| CONFLICT-RD-48 | Project rule "market-neutral"; Section 11 item 4; D-RD-240 | Owner rule D-RD-420: three named payment gateways are ready in AK-Core. Baseline: no provider is fixed by AK-Core; providers are chosen per project by ADR | RECOMMENDATION: the three ship as adapters behind one payment interface, all off by default; a project enables one by ADR. The kernel names no default provider. Decided (D-RD-426): Stripe, Paymob and Tap. Changed at 02:30Z: Paymob and Kashier come first (D-RD-507), Stripe and Tap are built on need, which narrows the rule D-RD-420 from three ready gateways to two (D-RD-512), and the gateway is chosen in the dashboard, not by ADR (CONFLICT-RD-52) | minor |
| CONFLICT-RD-49 | Roadmap order of 2026-12-18 (item 2: close AK Default); AK Default governance | Owner rule D-RD-436: AK Default is upgraded to its full potential. Current state: the 1.0.1 fixes are open and AK Default changes only through its own change requests and the owner's release approval; this thread does not change AK Default | Decided (D-RD-437): a planned major release 2.0 after the 1.0.1 fixes, approved by the owner, measured against a fixed reference set (D-RD-438). The work runs in the AK Default track | minor |
| CONFLICT-RD-50 | D-RD-450; D-RD-423; F-20 | Owner choice D-RD-478: client repositories are private on the free plan without branch protection. Decided earlier: the same automatic merge pipeline is ready in client repositories (D-RD-450), and it rests on required checks enforced by GitHub. GitHub documents protected branches on private repositories only for paid plans (F-20) | Decided (D-RD-504, the owner's own choice): in client repositories the owner merges by hand after the review brief; the checks and the independent review still run there. The recommendation was a bot merge command with a nightly audit. D-RD-450 is narrowed accordingly, and CR-RD-15 records two merge paths | major |
| CONFLICT-RD-51 | `AK-CORE-RD.md` D-RD-046 and QB-064; D-RD-496 | D-RD-046 requires a design score of at least 92 for key pages in projects (others 85, average 88). D-RD-496 sets at least 90 for the reference pages of AK Default 2.0, so the reference could score lower than a project's key pages built from it. The gap comes from this thread's card wording | Decided (D-RD-505): key patterns of AK Default 2.0 at least 92, the other patterns at least 90, with the blind comparison for all. D-RD-046 stays unchanged | minor |
| CONFLICT-RD-52 | Fixed baseline (13 core modules always on, 17 by requirement); D-RD-463; CONFLICT-RD-48; Section 6.7 | Owner rules D-RD-508 and D-RD-509: every feature, payment included, is switched on and off from the admin dashboard, and the gateway is chosen there. Baseline and earlier decisions: modules are added by requirement in the documents, and a gateway is enabled by ADR | Decided (D-RD-516 to D-RD-519): documents and ADRs decide what a project ships; the dashboard decides what is on at run time among what was shipped; no ADR for a choice among ready adapters, also for a second gateway (D-RD-529, which changes D-RD-463). CR-RD-16 adds run-time switches to the kernel design and rewords the baseline line | major |
| CONFLICT-RD-53 | `AGENTS.md` (state in `ai/`); `CLAUDE.md` (`ai/PROGRESS.json`, `ai/HANDOFF.md`, `ai/prep/HANDOFF.md`) | Owner rule D-RD-510: one status file per project gathers everything. Current state: status lives in several agent-facing files, and none is written for an owner who returns after a long absence | Decided (D-RD-523 to D-RD-527): `STATUS.md` in the root is generated from the existing state records, so it is a view and not a second source; the hand-over files stay for the agents. Until the generator exists the file is written by hand and can drift; the agents update it at the end of every session | minor |

### 9.1 Intended readings of decisions that look opposed

| Decisions | Reading |
|---|---|
| D-RD-196 ("any model, any key") with D-RD-197 and D-RD-191 | Any model the admin adds becomes usable after it passes the evals and has a complete provider record. Voice comes through the optional voice pack (D-RD-201) |
| D-RD-163 ("the database must never change") with D-RD-167 | The rule is the target. The only exception path is a change request with owner approval and an additive-only migration |
| D-RD-164 ("nothing shown to the client") with D-RD-106 | Nothing visual is shown. Non-visual proof (API documentation with demo accounts, an evidence report) is allowed at the backend end |
| D-RD-263 ("no exception") with D-RD-265 | The owner accepted email through a provider's free tier as the one exception, on the later follow-up card |
| D-RD-131 (client view of designs) with D-RD-162 | D-RD-131 describes the form of what the client sees. The client sees it once, as the UI-only build, and gives one approval |
| D-RD-419 ("agents merge into `main`") with "agents never approve gates" | A merge after green required checks is routine integration, not a gate approval. Gates, protected paths, money, credentials and irreversible actions stay with the owner |
| D-RD-432 (projects in parallel) with D-RD-320 | Parallel client projects start after 1.0; before that, the only project is AK-Core itself |

## 10. Impact on the change-request roadmap

CR-RD-01 to CR-RD-06 (master file, Section 14) stay. Round 2 adds the clusters below. Effort is **not estimated**:
every addition now sits inside 1.0 (D-RD-413), so the estimate and the new duration belong to roadmap item 5.

| Cluster | Title | Round-2 decisions | Spec parts affected |
|---|---|---|---|
| CR-RD-07 | Lifecycle v4: backend complete before UI, architecture approval, `UI-APPROVED` | R2-02 (D-RD-086 to 093), R2-03, R2-07, R2-08, R2-12 (D-RD-220, 223, 224), R2-25 | Parts 2, 7, 13, 17, 26, Appendix A |
| CR-RD-08 | In-product AI agent (K29) | R2-09, R2-10, R2-10b, R2-11, R2-15 (D-RD-251, 253 to 262) | Parts 8 (K29), 19; AK Default `AssistantChat` (by its own CR) |
| CR-RD-09 | Operations and production server first | R2-13, R2-15 (D-RD-252, 263 to 265) | Parts 21, 22 |
| CR-RD-10 | Security and privacy, round 2 | R2-16, R2-12 (D-RD-221, 222) | Parts 8 (K01), 19 |
| CR-RD-11 | Performance, motion, mobile and desktop | R2-06 (D-RD-138, 139), R2-17, R2-18 | Parts 10, 12, 16, 18 |
| CR-RD-12 | Agent operation, multi-model work and self-learning | R2-04, R2-19, R2-21, R2-22 | Parts 23, 24, 25 |
| CR-RD-13 | Repository structure and developer experience | R2-23, R2-24 | Part 3, `readme.md`, plan stage AK0 |
| CR-RD-14 | Client lifecycle, documents, page map, go-to-market and kernel distribution | R2-01, R2-02 (D-RD-079 to 085), R2-05, R2-06 (all but D-RD-138, 139), R2-12 (D-RD-216 to 219), R2-14, R2-20 (CONFLICT-RD-31) | Parts 3, 4, 5, 6, 14, 15, 20, 28 |
| CR-RD-15 | Delivery machine: pull-request pipeline with automatic merge, owner review brief, many projects in parallel | R2-27 (D-RD-419, D-RD-421 to D-RD-425, D-RD-430 to D-RD-435) | Parts 2, 23, 24, 25; `AGENTS.md` rule 9; CI and guards through the setup thread |
| CR-RD-16 | Kernel run-time configuration: payments module with the gateway chosen in the admin dashboard, and a dashboard switch for every optional feature | R2-27 (D-RD-420, D-RD-426, D-RD-427), R2-30, R2-35, R2-38 (D-RD-507 to D-RD-509, D-RD-512 to D-RD-522), R2-39 (D-RD-529) | Part 8 (kernel modules: settings, permissions, audit log, payments); Parts 19 and 20; the fixed-baseline line "17 gated by requirement" (CONFLICT-RD-52); CONFLICT-RD-48 |

The other R2-27 rows land in existing clusters: client files (D-RD-418, D-RD-428, D-RD-429) in CR-RD-14
and CR-RD-12; payment gateways (D-RD-420, D-RD-426, D-RD-427) in CR-RD-16 with the payments module of
the kernel; design (D-RD-436 to D-RD-438) in the AK Default track and CR-RD-11.

The rounds after R2-27 land as follows. R2-28 (pull-request pipeline), R2-32 (safeguards for the public
repository, client repositories), R2-33 (many projects in parallel) and R2-36 (merge path in client repositories)
in CR-RD-15, together with the pull-request alert (D-RD-511, D-RD-528) and the owner review brief of R2-31.
R2-29 (rules from the source pass, AI accounts) in CR-RD-12. The client-file rows of R2-31 in CR-RD-14. R2-30
(payments) and R2-35 (fraud rules) in CR-RD-16. R2-34 and R2-37 (AK Default 2.0, reference products, design
scores) in the AK Default track under its own governance, with the score rule in CR-RD-11. The status file
(D-RD-510, D-RD-523 to D-RD-527, D-RD-530) in CR-RD-13.

The follow-up decisions of R2-26 land with the decision they protect. Order (RECOMMENDATION): CR-RD-01 to CR-RD-06
stay first, in the order of the master file (D-RD-066). Then CR-RD-12 (it protects every later run), CR-RD-07,
CR-RD-13, CR-RD-10, CR-RD-09, CR-RD-08, CR-RD-11, CR-RD-14, CR-RD-16. CR-RD-15 is drafted with CR-RD-12, because both
change how agents work. CR-RD-16 changes a line of the fixed baseline and needs its vendor facts verified first (OI-21). A cluster is drafted only when every round it uses is
fully answered.

## 11. Limitations

1. Research agents read a share of their sources in full and saw the rest as search results. Items carry their own
   confidence labels; Section 8 lists what must be re-checked.
2. Decisions were made on short cards. The registers keep the meaning of each chosen option; the exact normative
   wording is written in the change requests and reviewed there.
3. Every posted card was answered; the registers are complete for round 2.
4. No provider or price is fixed by this file. Tool versions named in decisions (for example the Valkey pin in
   D-RD-287) are the owner's direction; each still needs verification against the official source, an ADR and,
   where the decision says so, a spike.
5. Legal topics (privacy law, consumer law, the EU Cyber Resilience Act, vendor terms) are engineering notes, not
   legal advice. The decided safeguard is a mandatory client-lawyer sign-off.
6. Two independent Claude reviews were done and dispositioned (Section 13): the first covered the file as committed
   at 00:16Z (D-RD-069 to D-RD-412, with 114 cards still open then); the second covered only Sections 6.8 and 10,
   CONFLICT-RD-52 and 53 and `STATUS.md`. Answers and rounds recorded after 00:16Z, including R2-27 to R2-37 and
   Section 6.7, had no independent review. This file was not yet reviewed by Codex. The review runs through `tooling/agents/run-codex-review.sh` on the
   owner's machine.
7. No canonical document, setup file or AK Default file was changed.

## 12. Open items

| ID | Item |
|---|---|
| OI-13 | Safety conditions for the hosted agent runtime (D-RD-182): decided in D-RD-408; the proof procedure for each condition is still to be written |
| OI-14 | Specification of the preview feedback endpoint (D-RD-161): scope decided in D-RD-412; the endpoint specification is still to be written |
| OI-15 | Closed allow-list of "trivial" changes for daily maintenance merges (CONFLICT-RD-22): decided in D-RD-410; the exact file patterns are still to be written |
| OI-16 | Verification of F-07 (pgBackRest), F-08 (vendor terms) and F-10 (Claude Code modes) against primary sources |
| OI-17 | Effort and schedule for CR-RD-07 to CR-RD-16 at roadmap item 5 |
| OI-18 | Provider ADRs for each helper service (monitoring, backups, email, staging server) |
| OI-20 | Source pass and vendor-terms check: research done on 2026-12-19 (RD-R30). The owner decided that all twenty items become rules (D-RD-451). Still open: applying the eight wording corrections in RD-R24 when the rules are written, the OpenAI terms for the EEA and the UK, and a re-check of the terms at each kernel release |
| OI-21 | Paymob and Kashier adapters: webhook signature checks, refund and recurring endpoints, test mode and supported methods are verified from the full vendor documentation, with dates, in the CR (F-21, F-22) |

## 13. Change summary

- **Added:** this file; three decision registers (D-RD-069 to D-RD-530); 25 research annexes (RD-R6 to RD-R30).
- **Changed:** `AK-CORE-RD.md` to version 0.3.0 (pointer section, annex list, change summary). No earlier decision
  text was removed; overrides are recorded in Section 9 (CONFLICT-RD-17, 19, 21, 37, 38, 40).
- **Removed:** nothing.
- **Review:** independent fresh-context Claude review on 2026-12-19 (18 findings, no blocker, 11 major), record
  `ai/prep/reviews/rd-round2-claude-review-2026-12-19.md`; it covers the file as committed at 00:16Z (D-RD-069 to D-RD-412, 114 cards open then). A
  second review on 2026-12-19 (14 findings, no blocker, 5 major) covers Sections 6.8 and 10, CONFLICT-RD-52 and 53
  and `STATUS.md`, record `ai/prep/reviews/rd-round2-claude-review-2-2026-12-19.md`. Answers and rounds recorded
  after 00:16Z, including R2-27 to R2-37 and Section 6.7, were not independently reviewed. Codex review pending.
- **New provisional IDs:** D-RD-069..530, CONFLICT-RD-12..53, CR-RD-07..16, F-01..22, OI-13..18, OI-20, OI-21.

---

```text
HANDOFF → Claude Code

Objective
Turn the round-2 R&D decisions into change requests CR-RD-07..16 and apply only what the owner approves.
This block extends the HANDOFF in docs/research/AK-CORE-RD.md; where the two differ, this one is newer and governs.

Context & Current State
- `main` (pull request 4, merged 2026-12-19) and pull request 5 hold docs/research/AK-CORE-RD.md v0.3.0, this file, three decision
  registers and research annexes RD-R1..R30. Status PROPOSED. Nothing canonical changed.
- Rows D-RD-069..530 are in three registers; most were decided by the owner on decision cards. Every row has
  an owner answer; none is pending.
- The Claude Code/Codex setup (PR 3) and AK Default belong to other threads. Do not modify them from here.

Inputs & Sources
docs/research/AK-CORE-RD-ROUND2.md §3–§6 (flow, rules, choices), §8 (findings to verify), §9 (conflicts), §10 (clusters);
docs/research/AK-CORE-RD-ROUND2-DECISIONS-1..3.md; docs/rd/research/RD-R6..R30; AK-CORE.md Parts 2–8, 10,
12–26, 28; AGENTS.md.

Requested Work
1. Record CONFLICT-RD-12..53 in the project conflict file (ai/prep/CONFLICTS.md during AK-PREP).
2. Verify findings F-07, F-08, F-10 and F-15 to F-22 against primary sources (OI-21 for F-21 and F-22); record the result with date and source.
3. Keep the master order: CR-RD-01..06 first. Then draft CR-RD-12 with CR-RD-15, then 07, 13, 10, 09, 08, 11, 14, 16 in P20 format under
   docs/change-requests/, with exact diffs per location and the D-RD IDs each diff implements. Draft a cluster
   only when every round it uses (§10) is fully answered in the registers.
4. Send each CR to Codex review (tooling/agents/run-codex-review.sh); store output under ai/reviews/
   (AK-PREP: ai/prep/reviews/); disposition every finding.
5. Present each CR to the owner as an AK-CORE.md 2.4 summary with numbered multiple-choice questions.

Constraints & Non-Goals
- Never mark anything APPROVED. Never edit a canonical file before the owner approves the CR.
- The fixed baseline stands until a CR changes it (CONFLICT-RD-12, 21, 22, 31, 32, 33, 40, 47 touch it).
- Agents do not merge into main until CR-RD-15 is approved and the required checks exist (CONFLICT-RD-47, F-14).
- No client-facing template names AI as the producer of the work (D-RD-418).
- The hosted agent runtime stays off per project until its conditions are proven (D-RD-408).
- No client names or data. No development cost in any client-facing template (D-RD-070).
- Pin every tool named in a CR; no provider is chosen without an ADR and verified current facts.

Acceptance Criteria
- Every answered D-RD-069..530 is cited by exactly one CR or listed as "no spec change".
- Every CONFLICT-RD-12..53 has a disposition in a CR or an owner decision.
- Codex review stored per CR with zero open blocker findings before presentation.

Verification Requirements
- tooling/validators/check-references.mjs passes on the branch (links and paths). It does not index D-RD,
  CONFLICT-RD, CR-RD, OI or F IDs: check those with a script, or extend the checker by a CR.
- Markdown, JSON and YAML parse checks pass.

Risks & Known Gaps
- Unverified findings (§8); no effort estimate (§10); legal topics need a lawyer.

Open Questions & Decisions Needed
- OI-13..18, OI-20, OI-21.

Expected Deliverables
- docs/change-requests/CR-0nn-*.md (aliases CR-RD-07..16), review records, updated CONFLICTS.md and INDEX.md.

Next Action
- Run the Codex review of the round-2 files. Then continue with CR-RD-01 as in the master HANDOFF.
```
