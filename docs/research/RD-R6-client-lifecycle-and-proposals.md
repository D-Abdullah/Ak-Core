# RD-R6 — Client lifecycle, proposals and change control

- **Date:** 2026-12-18
- **Status:** `RESEARCH (non-normative)`
- **ID prefix:** `RD-CLI-###` (80 items)
- **Scope:** the client side of a software delivery practice, from first contact to signed approval and through change control: intake and qualification, the client file, discovery, proposal and statement of work (SOW), estimation and pricing, scope control, payments, communication cadence, design and UAT approvals, change requests after freeze, handover, warranty, hypercare, maintenance, and legal basics (IP, liability, data processing) at a market-neutral level.
- **Out of scope:** engineering quality, AI-agent process problems and the items already listed in `RD-R5` section 4.10 (`RD-AIW-169` to `RD-AIW-184`). This file builds on them and on owner decisions `D-RD-009` to `D-RD-014` and `D-RD-053` to `D-RD-058`; it does not repeat them.

## Method

1. Planned 18 search queries by lifecycle stage, with weight on first-person failure reports from freelancers and small agencies.
2. Opened the eight sources that carried the most concrete detail (two failure write-ups, one agency retrospective, one law-firm contract checklist, one regulator guidance page, one clause write-up, one warranty write-up, one 2026 article on AI-written code in contracts).
3. Grepped `AK-CORE.md` and `docs/research/AK-CORE-RD.md` for each topic to state what AK-Core already covers.

## Limitations (read before using)

- **Budget used:** 18 of 18 WebSearch calls, 8 of 8 WebFetch calls.
- **Search results returned titles and URLs only, no snippets.** `PARTIALLY_VERIFIED` therefore means: a source with a matching title exists at the URL, and the detail in the row comes from the author's own knowledge. Treat those rows as informed practice, not as quotations.
- **WebFetch returns a summary written by a small model**, sometimes from a stored copy. `VERIFIED` means that summary supported the claim. No wording in this file is a verified verbatim quote unless it appears in quotation marks, and those quotes are as the fetch reported them.
- Forum threads (Reddit, Hacker News) were not reached; the practitioner reports opened are from DEV Community and one agency blog. Three of the eight opened sources are from 2017–2021 and are marked "older".
- One opened failure write-up (S02) promotes the author's own SOW tool. Its story is used; its tool is not recommended.
- **This is not legal advice.** The contract checklist (S01) is written for United States practice from the developer's side; the data-processing source (S05) is United Kingdom guidance on Article 28. Every legal item needs review by a lawyer in the market where the contract is signed.
- Numbers marked "proposal" (for example a 10-business-day UAT window) are this file's suggestions for an owner decision, not sourced facts.

## Confidence labels

`VERIFIED` = source opened and supports the claim. `PARTIALLY_VERIFIED` = title-only search hit, or the opened source supports part of the row. `UNVERIFIED` = from the author's knowledge or analysis; no source opened.

---

## Catalog

### A. Intake and qualification

| ID | Problem / risk / practice | Why it matters | Best remedy (2026) | AK-Core implication | Source · Confidence |
|---|---|---|---|---|---|
| RD-CLI-001 | No qualification step: every lead receives full discovery effort, demos and estimates. | Unpaid pre-sales work is the first loss in a small practice; practitioners report stopping unpaid demos until fit signals are checked. | A 10-minute qualification scorecard before any work: budget bracket named, deadline and its driver, decision maker identified, previous vendor history, readiness to pay a deposit, fit with the kernel. Outcome: go, go with conditions, decline. If the client will not name a budget, offer three brackets to pick from. | `ai/INTAKE.md` opens with a qualification block; the intake prompt returns a recommendation and its reasons for the owner. No document drafting starts before the owner records the outcome. | S33, S31 · PARTIALLY_VERIFIED |
| RD-CLI-002 | Red flags are noticed but not acted on: "nothing fancy", "two weeks, tops", urgency without a reason, no written brief, work requested before a contract. | In one report a five-page site described as "nothing fancy… two weeks, tops" ran about six extra weeks unpaid because nothing was written down. | A weighted red-flag checklist. Two or more hard flags mean paid discovery only, or decline. | Red-flag list in the intake template; each flag found is copied into the risk register and raises the contingency in the estimate annex. | S02 (VERIFIED for the case), S32 · PARTIALLY_VERIFIED |
| RD-CLI-003 | The decision maker is unknown, or there are several ("design by committee"). | An agency retrospective names committee decisions as one of its 12 costliest mistakes; its fix was a single client delegate. A developer-side contract checklist requires a coordinator "with authority to make binding decisions". | Name one Client Approver and one deputy in the SOW. Only they can approve, reject or request changes. | `client.approver` and `client.deputy` are mandatory intake fields. Sign-off evidence from anyone else is not accepted at a gate. | S07, S01 · VERIFIED |
| RD-CLI-004 | The client's success measure is never captured; work is defined as features, not outcomes. | Without a baseline and a target, "done" is negotiated at UAT and value-based options cannot be priced. | Intake captures: business goal, measurable outcome, current baseline, deadline driver, cost of doing nothing. | These fields seed the BRS goals (`BG-*`) and the "why this product" numbers of the proposal (`AK-CORE.md` 5.3.2). A proposal number without an intake source is flagged as an estimate. | — · UNVERIFIED |
| RD-CLI-005 | The client file arrives in many formats (calls, voice notes, PDFs, chats) and contains contradictions. | Facts get lost or silently resolved by the agent; later the client says "I never said that". | Normalise into one client file where every fact carries its origin (document, date, who said it), with separate lists for assumptions, contradictions and open questions. | `D-RD-009` already normalises input into `ai/INTAKE.md`. Add `assumptions[]`, `contradictions[]`, `open_questions[]` and a hash for every input file. Agents may not resolve a contradiction; it becomes an owner or client question. | — · UNVERIFIED |
| RD-CLI-006 | The existing estate is not audited at intake: domains, DNS, hosting, repositories, store accounts, payment accounts, data to migrate, third-party contracts. | Migration and access surprises are a common reason a fixed price fails. | An "existing estate" inventory with the access status of every item and the volume and quality of data to migrate. | Intake section plus automatic risk items. Data migration is always a separately priced line with its own acceptance check. | — · UNVERIFIED |
| RD-CLI-007 | Lead times of things only the client can do are not captured: payment-provider onboarding, store developer enrolment, messaging sender registration, legal texts. | Launch waits on the client while the build is finished and unpaid. | A dated client-dependency list with lead time and owner, started on the day of signing. | `AK-CORE.md` 5.3.2 already has "What we need from you (dated dependencies)". Add a lead-time catalogue per kernel module so the list is generated, not remembered. | spec 5.3.2 · UNVERIFIED |
| RD-CLI-008 | The data and regulatory context is not asked at intake: personal data categories, minors, payments, health, cross-border transfer. | It decides the tier, hosting region, whether a data processing agreement is needed, and which features wait for legal review. | A short data-classification questionnaire (multiple choice) at intake. | Intake produces a compliance profile that proposes the tier and sets the "enabled after legal review" markers of `AK-CORE.md` 5.3.1 rule 8. | S05 · PARTIALLY_VERIFIED |

### B. Discovery and the client file

| ID | Problem / risk / practice | Why it matters | Best remedy (2026) | AK-Core implication | Source · Confidence |
|---|---|---|---|---|---|
| RD-CLI-009 | Discovery is given away: free calls, free estimates, free solution design. | Several agency write-ups argue for charging for discovery and against answering open requests for proposals without it. | Sell discovery as a small fixed-fee product with tangible outputs (client file, scope map, estimate ranges, risk list, page outline), usable with any vendor and credited against the build. | Stage A0–A1 becomes a "Discovery Pack" with its own one-page SOW and its own sign-off, so it can be sold on its own. | S14, S15, S16, S44 · PARTIALLY_VERIFIED |
| RD-CLI-010 | A fixed price is agreed before scope and design are understood. | A freelancer fixed the price before the scope was clear; the work took 3–4 times the predicted time, ran about 9 months and ended without delivery. | Two-step commitment: a fixed fee for discovery and documents; the build price is confirmed only when the requirements documents are approved. Before that, only a range. | The proposal carries a range and the rule "price confirmed at `DOCS_APPROVED`". A fixed build price before PRD approval needs a recorded owner risk acceptance. | S03 (older, 2019) · VERIFIED |
| RD-CLI-011 | Client questionnaires ask for free text; clients stall or answer vaguely. | Every unanswered question becomes an assumption made by the builder. | Multiple-choice questions with a recommended default, an "accept all recommendations" choice, a reply-by date, and the rule that the default applies after that date. | Extend the owner question format (`AK-CORE.md` 2.4) to a client-facing questionnaire in the client's language. Defaults applied by deadline are logged as assumptions. | — · UNVERIFIED |
| RD-CLI-012 | Assumptions live in the builder's head. | "We assumed" is the start of most scope disputes; the opened failure report had nothing written to point to. | An Assumptions and Exclusions register in the signed scope. Each assumption states what happens if it is false (a change request). | `CP-ASSUME-*` IDs in the proposal; each links to a change-request trigger. | S02 · PARTIALLY_VERIFIED |
| RD-CLI-013 | Non-functional expectations are not agreed: devices, browsers, languages, accessibility level, speed, availability. | UAT turns into "it is slow" and "it does not work on my phone" with no reference. A developer-side checklist insists on objective standards, not "reasonable satisfaction". | A supported-platform matrix (versions as of the signing date) and measurable thresholds in the signed scope. | The proposal "Trust" section pulls measurable NFRs from the SRS; a support-matrix template is frozen at signing and repeated in the acceptance certificate. | S01 · PARTIALLY_VERIFIED |
| RD-CLI-014 | Nobody owns content: copy, images, translations, legal pages, product data. | The opened failure report grew through copywriting, a logo tweak and SEO setup that the client assumed were included. Content is a frequent cause of late launches. | A content responsibility matrix: item, who supplies it, format, due date; a placeholder policy; a content freeze date. | The page catalogue generates a content inventory per page with owner and due date. Late client content counts toward the pause rule (RD-CLI-047). | S02 · VERIFIED |
| RD-CLI-015 | Hidden stakeholders appear at UAT (finance, legal, IT, a partner). | The 2019 failure report recommends that every stakeholder approves the designs and that each feature has one named stakeholder. | A stakeholder map at intake; the approver confirms on each sign-off that the listed people were consulted. | Sign-off form includes "I have consulted: [names from the stakeholder map]". | S03 (older) · VERIFIED |

### C. Proposal and statement of work

| ID | Problem / risk / practice | Why it matters | Best remedy (2026) | AK-Core implication | Source · Confidence |
|---|---|---|---|---|---|
| RD-CLI-016 | One document tries to sell, define scope and carry legal terms, or there is no contract at all. | "No client contracts" is mistake number 1 in the agency retrospective; the 2-week-price report had only an email thread and a video-call handshake. | Three documents: (1) Proposal (value and scope in client language), (2) SOW or Commercial Annex (deliverables, price, schedule, acceptance), (3) Master terms (IP, liability, warranty, termination, data). | **Gap:** `AK-CORE.md` 5.3.1 rule 6 keeps developer fees out of the proposal by default, so price, payment schedule and acceptance have no home. Add a Commercial Annex template and clause skeletons. | S07, S02 · VERIFIED |
| RD-CLI-017 | Deliverables are vague ("a website", "an admin panel"). | Vague items cannot be accepted or rejected objectively; the checklist asks for measurable, verifiable deliverables tied to milestones. | Deliverables as countable items: named pages, roles, integrations, reports, languages, each with an acceptance reference. | The SOW deliverables table is generated from PRD features and the page catalogue and cites `CP-*` and requirement IDs. A lint rejects unquantified deliverables. | S01, S02 · VERIFIED |
| RD-CLI-018 | No written exclusions. | The failure report now lists "What's Not Included": copywriting, logo design, revisions beyond two rounds, SEO beyond basic meta tags, photography and video, maintenance after 30 days. | A standard exclusion library; the relevant ones are stated in every SOW. | Exclusion library in the proposal templates. Brand identity is already out of scope unless sold (`D-RD-027`). | S02 · VERIFIED |
| RD-CLI-019 | Client obligations are missing from the SOW. | The checklist lists them: access to staff, systems and data, third-party authorisations, data backups before work begins. Without them every delay looks like the builder's. | A client obligations section with dated items; lateness moves the timeline day for day. | Make obligations machine-readable (`client-dependencies.yaml`) so the schedule and the weekly status show "days blocked by client". | S01, S02 · VERIFIED |
| RD-CLI-020 | The proposal has one option, so the client's only choice is yes or no on the price. | The agency retrospective counts "not offering extras" as a mistake and added an optional services menu. | Three options that differ in scope, never in quality or security; recommended option first. | Generate the option table from MoSCoW priorities (`Must@R1` = essential; plus `Should` = recommended; plus `Could` = extended). Quality and security bars are identical in all options. | S07 (for the menu), S17 · PARTIALLY_VERIFIED |
| RD-CLI-021 | No validity date, no start rule, currency and tax unspecified. | A proposal signed months later binds old prices and dates. The checklist asks for currency, payment instructions, due dates and who bears taxes. | Validity (for example 30 days), start "within N working days of deposit", schedule in relative weeks until the deposit arrives; currency, tax treatment and transfer fees stated. | Template fields `valid_until`, `currency`, `tax_treatment`; dates materialise from relative weeks when the owner records the deposit. | S01 · PARTIALLY_VERIFIED |
| RD-CLI-022 | Running costs and who pays them surprise the client after launch (hosting, messaging, payment fees, store fees, AI usage). | The client blames the builder for bills it did not expect. | A running-cost table with three usage scenarios (low, expected, peak), the payer and the account owner for each line. | `AK-CORE.md` 5.3.1 rule 6 already requires running costs with renewal prices. Add the three scenarios, the payer column and an AI-usage band, generated from the enabled kernel modules. | spec 5.3 · UNVERIFIED |
| RD-CLI-023 | The proposal promises absolutes: "secure", "fast", "bug-free", "always available". | The checklist tells developers to warrant only conformance to objective specifications and to disclaim uninterrupted or defect-free operation. An absolute promise is an open liability. | Promise the checks, not the absolute: "passes the agreed acceptance tests; security checks X and Y performed on date Z". | Extend the forbidden-words lint (`AK-CORE.md` 5.2) to the proposal and SOW. Every promise is a `CP-*` with a measurable acceptance, or is labelled as a non-contractual aim. | S01 · VERIFIED |
| RD-CLI-024 | Client documents exist in two languages and drift apart. | `D-RD-014` allows Arabic, English or both; two signed versions that differ create a dispute about which one binds. | One Markdown source, a reviewed translation, a "prevailing language" clause, and one hash covering the signed bundle. | Field `prevailing_language`; translation review step before sending; both PDFs hashed together as one evidence record. | — · UNVERIFIED |
| RD-CLI-025 | No termination terms: the client cancels midway. | The failure report adopted a 25% kill fee; the checklist allows termination for convenience only with an exit fee and payment for completed and in-progress work. | Termination clause: pay for work done to date, a stated fee, and deliverables only for paid milestones. | Clause skeleton plus a generated table "what the client holds if the project stops after milestone N". | S02, S01 · VERIFIED |

### D. Estimation and pricing

| ID | Problem / risk / practice | Why it matters | Best remedy (2026) | AK-Core implication | Source · Confidence |
|---|---|---|---|---|---|
| RD-CLI-026 | Single-number estimates with no contingency. | Supplier-side guidance treats contingency as a deliberate line; a 2020s agency guide puts it as "estimate the range, then decide how much of it to promise". | Three-point estimate per feature, summed to a likely and a safe figure; contingency sized from the risk register and shown as its own line. | `D-RD-012` already produces ranges. Compute the annex from kernel reuse (existing modules) plus new work, and store actuals per project to calibrate the next estimate. | S27, S28 · PARTIALLY_VERIFIED |
| RD-CLI-027 | The pricing model does not match scope certainty. | The 2019 failure concluded "fixed pricing fails when unknowns exist" and moved to billing feature by feature. The checklist notes time-and-materials is often better for the developer and that a cap should be paired with an early-completion bonus. | A decision table: fixed price only for scope frozen to requirement IDs; fixed price per milestone as the standard; capped time-and-materials for discovery and uncertain integrations; retainer for maintenance. | The estimate annex includes a scope-certainty score and a recommended model. The price itself stays the owner's decision (`D-RD-012`). | S03, S01, S13 · VERIFIED |
| RD-CLI-028 | Pricing by hours penalises speed: the faster the kernel and agents deliver, the less the practice earns. | AK-Core's purpose is speed; an hourly price hands that advantage to the client and invites "AI did it, so it should be cheap". | Price deliverables and outcomes, not hours. Keep the internal effort model private; show hours only in time-and-materials work. | The estimate annex has two views: an internal effort sheet (never sent) and a client price sheet by deliverable. | S17 · PARTIALLY_VERIFIED |
| RD-CLI-029 | Profitability is never measured; the same work is rebuilt each time. | The agency retrospective lists underpricing and not measuring project returns among its 12 mistakes; its fix was reusable components and measuring effort against reward. | A closing report per project: planned and actual effort, effective rate, change-request revenue, days blocked by client, reuse ratio. | Generate the closing report at `CLOSED` from state files; feed it into estimate calibration. Keep it outside the client hand-over pack. | S07 (older) · VERIFIED |
| RD-CLI-030 | Integrations with unknown third parties are quoted as fixed lines. | Third-party documentation, sandboxes and approval processes are outside the builder's control; the checklist says a deliverable should not be rejected for third-party failures the developer did not choose. | Quote a fixed-price spike first, or capped time-and-materials; state a third-party dependency clause. | Integration items carry a certainty flag; `uncertain` items cannot enter a fixed price without an owner override, and the SOW inserts the dependency clause. | S01 · PARTIALLY_VERIFIED |
| RD-CLI-031 | Estimates cover features only. Project management, client communication, UAT support, content loading, store submission, deployment and hypercare are forgotten. | These lines are real work even when agents write the code; they are where a solo practice loses margin. | Fixed overhead lines in every estimate, derived from the lifecycle stages. | The estimate annex has mandatory non-feature lines; a zero needs an owner override with a reason. | — · UNVERIFIED |
| RD-CLI-032 | Backend-first delivery creates a long phase with nothing visible to the client, and a cash-flow gap if payments are tied to visible screens. | AK-Core rule 1 puts backend and data first. A client who sees nothing for weeks loses confidence and delays payment. | Align payment milestones with gates that produce evidence: signing, documents approved, backend demo, design approved, UAT accepted, end of hypercare. | Each billable gate produces a milestone evidence pack (RD-CLI-045) and a plain-language client report (RD-CLI-052). | own analysis; spec rule 1 · UNVERIFIED |

### E. Scope definition and scope-creep control

| ID | Problem / risk / practice | Why it matters | Best remedy (2026) | AK-Core implication | Source · Confidence |
|---|---|---|---|---|---|
| RD-CLI-033 | Scope grows through small favours that are never recorded. | Reports: a 3-page site became 11 pages for free; a 2-week job ran about 6 extra weeks; the agency retrospective fixed it by tracking every request, charging for out-of-scope work and billing rush work at double rate. | Log every client request, classify it (defect, clarification, in scope, change), and record even free extras as zero-price changes so the client sees their value. | A client request log under `docs/01-client/`. The agent classifies each request against requirement IDs; the scope-creep guard (`AK-CORE.md` 25.8) blocks implementation until classified. | S19 (title), S02, S07 · VERIFIED |
| RD-CLI-034 | "It is just a clarification" versus "it is a change" has no rule. | Without a rule, the stronger negotiator wins each time and the relationship erodes. | Rule: a request that cannot be traced to a signed requirement ID or acceptance criterion is a change. | The classifier must cite the ID or state "no ID: change request". This only works with a signed baseline (RD-CLI-036). | — · UNVERIFIED |
| RD-CLI-035 | Every tiny change becomes a negotiation, which damages goodwill; or every tiny change is free, which damages margin. | Both extremes appear in practitioner reports; the opened sources fix only the second. | A small, visible tweak allowance per milestone (for example a fixed number of minor adjustments). When it is used up, the change process applies. | An allowance counter in the request log, shown in the weekly status. | — · UNVERIFIED |
| RD-CLI-036 | The signed scope keeps changing because documents are edited after signature. | A dispute needs one indisputable baseline. | The signed bundle is hashed; later versions exist only through a change request with a client change note. | `D-RD-053` stores hashed approval evidence. Add a check that the files under `docs/01-client/signed/` still match the recorded hash. | spec; D-RD-053 · UNVERIFIED |
| RD-CLI-037 | Agents add unrequested features because they are cheap to build. | Each extra is unpaid warranty surface and a client expectation for the future (builds on `RD-AIW-184`). | Scope guard in both directions: nothing outside the signed scope ships, even as a gift, unless recorded as a zero-price change. | The independent "backend really done" check fails any endpoint, entity or page that has no requirement ID. | own analysis · UNVERIFIED |
| RD-CLI-038 | Scope is counted in "pages" without states, roles and languages. | One page with five states, three roles and two languages is many pieces of work; page-count pricing hides it. | Define the unit of scope as page × role × language, with a complexity class per page. | Page-map entries carry the class and the state list; a new page or a class upgrade after approval is a change request. | — · UNVERIFIED |
| RD-CLI-039 | "Two revision rounds" is agreed but a round is not defined. | The failure report includes two rounds and bills further ones hourly; `D-RD-055` also sets two rounds. Clients then send feedback in ten separate messages and call it one round. | Define a round: one consolidated written list from the approver, within a stated number of business days. A new direction is a change, not a revision. | Feedback form template, a round counter per design package, and the class "change of approved direction". | S02, S29, S30; D-RD-055 · VERIFIED |

### F. Deposits and milestone payments

| ID | Problem / risk / practice | Why it matters | Best remedy (2026) | AK-Core implication | Source · Confidence |
|---|---|---|---|---|---|
| RD-CLI-040 | Work starts without a deposit; the invoice is sent at the end. | The agency lost a €20,000 payment when a project was dropped; it moved to 50% up front for small jobs and 33/33/34 for larger ones. The checklist suggests 25–50% up front. | Deposit before any work; no exceptions for "urgent" starts. | A project-start gate needs deposit evidence recorded by the owner (agents never record payments or approvals). | S07, S01 · VERIFIED |
| RD-CLI-041 | The final payment is tied to "launch", which the client can delay without limit. | A finished system waits for content, a campaign date or an internal decision; the builder is unpaid for finished work. | The final milestone is triggered by the earliest of: written acceptance, production use, or expiry of the UAT window. The checklist treats release to end users as a possible acceptance event. | SOW wording options for the trigger; the UAT clock of RD-CLI-054 feeds it. | S01 · VERIFIED |
| RD-CLI-042 | Code and rights are handed over before the last payment. | The checklist: the developer "is not required to transfer ownership … until the customer has paid in full". A practitioner article credits one contract clause with saving USD 15,000 (title only; clause not verified). | Assignment takes effect on full payment; before that the client holds an evaluation licence. | The hand-over gate needs final-payment evidence before repository transfer (`D-RD-058`). Accounts are in the client's name from day one (`D-RD-056`), so nothing the client owns is ever withheld. | S01 (VERIFIED), S43 · PARTIALLY_VERIFIED |
| RD-CLI-043 | Late payment has no consequence. | The failure report added 1.5% monthly interest; the checklist adds collection costs. Without a right to suspend, the builder keeps working unpaid. | Payment term, interest as local law allows, the right to suspend after a stated number of days, and a matching shift of the schedule. | Clause skeleton; an overdue invoice counts as a late client deliverable under the pause rule (S04 lists payment among client deliverables). | S02, S01, S04 · VERIFIED |
| RD-CLI-044 | Taking a site offline, or hiding a "kill switch" in code, as leverage for payment. | The agency gave its accounts person authority to take sites offline. In systems the client owns and operates this can be unlawful and destroys trust. | Use contract remedies only: suspend services, withhold the transfer of unpaid work, end the evaluation licence. Never ship disabling code. | Red line for agents and reviewers: no time bombs, remote disable switches or hidden access in delivered code; the security review checks for them. | S07 (practice VERIFIED); legal risk UNVERIFIED · PARTIALLY_VERIFIED |
| RD-CLI-045 | "Milestone reached" is a matter of opinion, and invoices go out late. | The checklist: progress payments should depend on objective specifications, not the customer's opinion. The agency fixed haphazard invoicing by giving it an owner. | A milestone completion certificate: what was delivered, the evidence, the requirement IDs covered, the amount now due. | Generated from the evidence system at each billable gate; the owner sends it with the invoice. | S01, S07 · VERIFIED |
| RD-CLI-046 | The status of the deposit on cancellation is not stated. | The client expects a refund; the builder has reserved capacity and done discovery. | State what the deposit pays for (reserved capacity and named first deliverables) and when it is not refundable. | A field in the Commercial Annex; the termination table (RD-CLI-025) shows the deposit outcome at each point. | S49 (clause samples, title only) · UNVERIFIED |

### G. Communication cadence and client-side delays

| ID | Problem / risk / practice | Why it matters | Best remedy (2026) | AK-Core implication | Source · Confidence |
|---|---|---|---|---|---|
| RD-CLI-047 | The client goes silent; the project stalls and blocks the calendar. | A studio's "pause clause": a client deliverable (input, approval or payment) more than 10 business days late puts the project on hold; restart is scheduled by the studio's availability. The author reports no client ever asked to remove it and that it is rarely invoked. | A pause rule in the SOW, a reminder before the limit, optional restart fee. | The dependency tracker counts late days, drafts the reminder and the pause notice for the owner, and frees the work-in-progress slot (`D-RD-021`: two parallel projects). | S04 (older, 2017), S11, S12 · VERIFIED |
| RD-CLI-048 | No fixed cadence; the client hears nothing during long autonomous phases, and bad news arrives late. | The 2019 failure report built features that clients never saw or tested; its fixes were a review every two weeks and honest reporting of trouble. | A weekly written status: done, next, blocked by client, decisions needed, risks, changes to price and date. A demo at every gate. Stated response times. | Generate the weekly client status from the state files, in the client's language and without jargon; the owner edits and sends it (`D-RD-010`). The status cannot be "on track" when the forecast is later than the committed date. | S03 (older) · PARTIALLY_VERIFIED |
| RD-CLI-049 | Decisions are scattered across chat, calls and email. | A decision that cannot be found did not happen; agents may act on a remark that was never agreed. | One channel of record. A written recap after every call ("reply to correct; otherwise we proceed on this basis"). A numbered decision log. | `docs/01-client/decision-log.md`; agents treat only logged decisions as input. Recaps are drafted from the owner's notes and stored with a hash. | — · UNVERIFIED |
| RD-CLI-050 | Feedback arrives from several people, in pieces, and contradicts itself. | Committee feedback was one of the agency's 12 mistakes. Each fragment restarts work. | One consolidated list from the approver, in a fixed structure: page, element, issue, severity, requested change. | A feedback form per preview; the agent turns it into an issue list and returns contradictions to the approver before any work starts. | S07, S29 · PARTIALLY_VERIFIED |
| RD-CLI-051 | The client's picture of AI is wrong in one of two directions: "AI makes it instant and cheap" or "is AI-written code safe and mine?". | A December 2026 legal article advises that development agreements state whether AI coding tools are used, disclose that use and require human review and testing. | One plain statement in the proposal: what AI does, what humans decide and check, how client data is kept out of AI tools. | Add it to the allowed client statements (`AK-CORE.md` 5.3.3) and to the "How we deliver" chapter (5.3.2, N+5). | S06 · VERIFIED |
| RD-CLI-052 | The backend review means nothing to a non-technical client. | The second human stop is a backend review with an API demo. A client cannot judge it, yet a payment may depend on it. | The owner approves the backend. The client receives a "capabilities ready" report in plain language and a short recorded demo of the main journeys running against the real API. | A client-facing backend milestone report generated from journeys and test evidence, with no technical terms. | own analysis · UNVERIFIED |

### H. Approvals: sign-off mechanics, designs, UAT

| ID | Problem / risk / practice | Why it matters | Best remedy (2026) | AK-Core implication | Source · Confidence |
|---|---|---|---|---|---|
| RD-CLI-053 | Approval evidence is weak: a chat message, a verbal yes, an unsigned PDF. | Electronic signatures are widely recognised, but their evidential weight differs by method and jurisdiction (law-firm guides; not opened). | Evidence record per approval: document hash, exact version, approver identity, time, channel. Use a signing tool with an audit trail for the proposal, SOW and acceptance; an email reply is enough for interim approvals. | Extend `D-RD-053` with an approval tier per artefact (contractual or interim) and a fixed evidence schema. | S34, S35 · PARTIALLY_VERIFIED |
| RD-CLI-054 | UAT never ends because nothing happens when the client does not respond. | The checklist: set a written response period and decide whether silence counts as approval. | A UAT window that starts with the delivery notice (proposal: 10 business days). No written rejection with reproducible defects inside the window means accepted. | A UAT clock in the state files, reminders at the midpoint and near the end, and an acceptance certificate drafted for the owner when the window closes. | S01, S09 · VERIFIED |
| RD-CLI-055 | Rejections are not specific: "it feels wrong", "it is buggy". | The checklist requires a rejection to explain the problem in enough detail to recreate it, measured against the specification. | A UAT script generated from the signed journeys and acceptance criteria. The client marks pass or fail per step; details are required only for a fail. | UAT pack generator: script, defect form (steps, expected result with requirement ID, actual result, device, screenshot). | S01 · VERIFIED |
| RD-CLI-056 | Fix and re-test cycles have no limit, and one cosmetic issue blocks acceptance. | The checklist caps correction attempts (usually three). Without severity rules, minor issues hold the final payment. | Three outcomes only: approved; approved with a listed set of minor items and fix dates; rejected with defects. Acceptance needs zero open critical or major defects. | The sign-off form allows only these outcomes. Minor items move to the warranty list inside the acceptance certificate. | S01 · PARTIALLY_VERIFIED |
| RD-CLI-057 | The client starts using the system in production without signing acceptance. | The work is in use, unpaid and unaccepted. The checklist lists release to end users as an acceptance event. | Clause: production use equals acceptance. | The production gate already needs UAT sign-off (`STAGING-VERIFIED`). Accept a deemed-acceptance record as the alternative evidence. | S01 · VERIFIED |
| RD-CLI-058 | It is unclear what approval of the static UI preview freezes, and later "small" visual requests reopen it. | The client approves on a laptop only, then objects to the phone layout; or treats the preview as the finished product (`RD-AIW-174`). | State what the approval freezes (layout, flows, content structure, visual style) and what it does not (real data, speed). Approve per page, on phone and desktop, and in every language direction in scope. After approval, visual requests are changes unless the build differs from the approved snapshot. | The preview carries a "design preview, sample data" banner and per-page approval state. The sign-off lists page IDs and a version hash. The approved snapshot is the baseline for visual regression and for disputes (`D-RD-028`). | own analysis · UNVERIFIED |
| RD-CLI-059 | UAT runs on a moving build, with no test accounts and no data. | Results cannot be reproduced; defects and changes are confused. | UAT entry criteria: frozen build tag, seeded demo data, one account per role, known-issues list, short guide. | Generated UAT pack at the staging stage; UAT cannot open without it. | — · UNVERIFIED |
| RD-CLI-060 | The approver changes during the project and reopens earlier decisions. | Staff turnover at the client is common over a multi-month project. | Contract: approvals bind the client organisation; a change of approver is made in writing; earlier approvals stand. | A one-page "state of approvals" summary, regenerated on demand from the decision log and evidence records, to hand to a new approver. | — · UNVERIFIED |

### I. Change requests after scope freeze

| ID | Problem / risk / practice | Why it matters | Best remedy (2026) | AK-Core implication | Source · Confidence |
|---|---|---|---|---|---|
| RD-CLI-061 | Changes are agreed verbally, and their combined effect on price and date is never shown. | The checklist: changes in writing, approved only by an authorised representative, accepted or rejected within a set period. | A client change note: description, reason, effect on price, date and other features, options (now, later, swap), expiry date, signature. No work before signature. A running table: original price and date, approved changes, current price and date. | `AK-CORE.md` 6.9 and `D-RD-054` cover the internal side. Add the expiry date, the swap type and the running baseline table in the weekly status. | S01 · VERIFIED |
| RD-CLI-062 | Analysing a large change is itself unpaid work. | A client can consume days of analysis with requests it never approves. | Small changes are assessed free; larger assessments are a paid task, stated in the SOW. | Change triage by size; a medium or large assessment needs the owner's go-ahead before agents spend effort. | — · UNVERIFIED |
| RD-CLI-063 | The client does not understand why the same change costs more later. | With backend and data first, a change after data freeze touches schema, API, tests and screens. To the client it looks like one field. | Explain freeze points in client language in the proposal, and price changes by the freeze point they cross. | A freeze calendar in the proposal; each change note names the freeze point crossed (links to the schema change request of `AK-CORE.md` Part 12). | own analysis; spec · UNVERIFIED |
| RD-CLI-064 | New ideas arrive during UAT and hypercare and are slipped in as "fixes". | The release becomes unstable and the acceptance date moves. | Classify every UAT item as defect, change or parked. Parked items form a follow-up agreement after launch. | UAT feedback classifier; the fast lane (`D-RD-036`) is for defects only; parked items feed an "added later by separate agreement" list (`AK-CORE.md` 5.3.1 rule 5). | — · UNVERIFIED |

### J. Handover, warranty, hypercare and maintenance

| ID | Problem / risk / practice | Why it matters | Best remedy (2026) | AK-Core implication | Source · Confidence |
|---|---|---|---|---|---|
| RD-CLI-065 | The warranty is undefined, so support is free forever. | A studio explains its default: 30 days, with 45 or 60 days available at extra cost. The checklist excludes unauthorised modifications, unplanned third-party combinations and misuse. | Warranty = defects against the signed acceptance criteria, in the tagged release, reported inside the period. Changes by others void it for the affected parts. | Clause skeleton and defect definition. **Observation:** `AK-CORE.md` Part 21 still says hypercare 14 days while `D-RD-057` says 30; the pending change request should align them and state whether warranty and hypercare are the same period. | S08 (older, 2021), S01 · VERIFIED |
| RD-CLI-066 | "Bug" and "enhancement" are argued case by case. | A consultancy publishes a rule titled "Do you have a clear definition of a bug?" (not opened); the dispute is universal. | Bug = behaviour that differs from a signed acceptance criterion. Everything else is a change. A severity table with response and fix targets. | Hypercare tickets are triaged by requirement ID; a ticket without one is labelled as a change and goes to RD-CLI-061. | S23 · PARTIALLY_VERIFIED |
| RD-CLI-067 | After launch the platform moves: browsers, operating systems, store rules, third-party interfaces. The client sees the result as the builder's bug. | The studio counted 8 browser releases in 8 months and 16 components in one application stack as the reason a long free warranty is impossible. | The warranty excludes platform drift; a maintenance plan covers it. | The acceptance certificate records the supported versions at acceptance. The maintenance template lists drift sources for the stack. | S08 (older) · VERIFIED |
| RD-CLI-068 | No maintenance offer exists at hand-over. | The client is left alone and recurring income is lost; `D-RD-013` postpones the retainer. | A tiered care plan: security updates, backup checks, monitoring, response targets, a number of change hours, a stated rule for unused hours and a minimum term. | A care-plan template and a monthly report generated from monitoring, ready to attach to the proposal as an option even before the full retainer feature exists. | S46, S47, S48, S24 · PARTIALLY_VERIFIED |
| RD-CLI-069 | A solo practice promises response times it cannot keep (around the clock). | A missed service level is a breach; one person cannot be on call always. | Targets in business hours, stated honestly; out-of-hours on best effort unless a paid on-call roster exists; automation (monitoring, rollback) carries the first response. | Service-level template tiers limited by team size; the proposal lint rejects 24/7 response promises without a named roster. | — · UNVERIFIED |
| RD-CLI-070 | Hand-over misses accounts, credentials and access removal. | "Held hostage by a web developer" is common enough that a development bank and domain press publish warnings about it. | A hand-over checklist: ownership of every account confirmed, credentials rotated, builder access removed or reduced, secrets transferred, repository transferred, licences listed, restore test shown, training recorded. | Hand-over pack generator with access-removal evidence; `D-RD-056` already keeps accounts in the client's name. | S20, S21, S51, S22 · PARTIALLY_VERIFIED |
| RD-CLI-071 | The client fears dependence on one engineer. | It is a real objection in the sale. The checklist's answer for larger deals is source-code escrow. | For a small practice: client-owned repository and infrastructure, runbooks, architecture summary and standard technology are the continuity guarantee; escrow only for any retained component. | A "continuity statement" in the proposal's foundation chapter (5.3.2, N+4): any competent team can continue the work. | S01 · PARTIALLY_VERIFIED |
| RD-CLI-072 | After hand-over nobody knows who pays, renews, backs up or responds. | The checklist puts backups on the customer. Expired domains, certificates and store memberships take products offline. | An operations responsibility table and a renewal calendar, signed with the hand-over. | Generated "who does what after hand-over" page and renewal calendar in the hand-over pack. | S01 · PARTIALLY_VERIFIED |

### K. Legal basics (market-neutral; lawyer review required)

| ID | Problem / risk / practice | Why it matters | Best remedy (2026) | AK-Core implication | Source · Confidence |
|---|---|---|---|---|---|
| RD-CLI-073 | "The client owns everything" collides with reuse of the kernel in the next project. | The checklist: the developer keeps its pre-existing work and methods and may reuse them; the customer receives a licence when they are built in. | An IP schedule with three parts: project-specific work (assigned on full payment), background IP (licensed to the client, perpetual, with source and the right to modify), third-party and open-source parts (their own licences). | Generate the IP schedule: kernel modules used, project code, and the software bill of materials with licences. Keep the ownership statement in `AK-CORE.md` 5.3.3 consistent with it. | S01, S18, S59 · VERIFIED |
| RD-CLI-074 | The builder handles personal data for the client without a data processing agreement. | Under Article 28(3) the contract must state the subject matter, duration, nature and purpose of processing, data types and categories of people, and eight terms: documented instructions, confidentiality, security, sub-processors, help with rights requests, help with breaches and assessments, deletion or return at the end, audits. | Avoid the processor role during the build (demo data only). When production access is needed (migration, support), sign the agreement first. | A data-processing skeleton and a sub-processor list generated from the tool registry and deployed services. Default "no production personal data" follows `RD-AIW-171`. | S05, S36, S37, S38 · VERIFIED |
| RD-CLI-075 | AI tools are used without the client knowing, and client material may reach them. | The 2026 article advises disclosure of AI coding tools, required human review and testing, and keeping secrets, keys and proprietary code out of tools that do not protect them. | An AI-use clause: tools are used, humans review and test, no client personal data or secrets in prompts; mutual confidentiality in the master terms. | Clause skeleton; the tool registry's data policy (`AK-CORE.md` 24.13) is the factual annex. Nothing from a client project returns to the kernel without a scrub check. | S06 · VERIFIED |
| RD-CLI-076 | The contract warrants that every line is original and protected by copyright. | The article warns against promising that "every line is original and copyrightable" when AI tools wrote part of it; code with little human authorship may not be protected. | Realistic wording: non-infringement and licence compliance to the builder's knowledge, with records of human design, review and modification. | The existing evidence trail (decisions, reviews, commits) is kept as the authorship record. Closes the gap noted in `RD-AIW-175`. | S06, S39, S40 · VERIFIED |
| RD-CLI-077 | Liability is unlimited by default. | The checklist: exclude indirect damages; cap liability at a fixed amount, the fees paid in a period (for example 12 months) or the fees under the SOW; set a time limit for claims. | A cap and exclusions with the carve-outs local law requires; consider professional indemnity and cyber insurance. | Clause skeleton with market placeholders and a `legal-reviewed` flag (RD-CLI-079). Agents never fill legal amounts. | S01, S25, S26, S56 · VERIFIED |
| RD-CLI-078 | Licences for open-source code, fonts, icons, images and generated media are not recorded. | The article asks for a list of open-source components and their licences and warns that copyleft terms can require releasing source. The US checklist does not cover open source at all. | A licence policy enforced in CI and an asset licence register with proof of purchase; paid assets bought in the client's name. | Licence check gate; the hand-over pack includes the bill of materials and the asset register. | S06 · PARTIALLY_VERIFIED |
| RD-CLI-079 | Contract text produced by an agent is sent as if final. | Enforceability of caps, interest, deemed acceptance and kill fees differs by jurisdiction; the opened sources are US and UK only. | AK-Core ships skeletons and checklists. Each is reviewed once per market by a lawyer, then reused under version control. | Metadata `legal-reviewed: <market>@<date>` is required before a contract template can be exported for a client; otherwise the export is watermarked as a draft. | — · UNVERIFIED |
| RD-CLI-080 | The client's own legal duties are assumed to be the builder's: privacy notice, terms, consent, sector rules; and the place and path for disputes is not stated. | The builder becomes the implied guarantor of the client's compliance and has no agreed route when a dispute starts. | State that the builder implements the technical means and the client owns legal content and compliance decisions. Add governing law and an escalation ladder (project contacts, principals, mediation, then courts or arbitration). | Legal page templates from the market profile (`D-RD-029a`) are marked "client legal review required" and need a client sign-off item. Master terms carry governing-law and escalation fields. | — · UNVERIFIED |

---

## Top 10 takeaways for AK-Core

1. **Add a Commercial Annex (SOW) and clause skeletons.** The proposal standard excludes fees by default, so price, payment schedule, acceptance and termination have no governed home (RD-CLI-016).
2. **Never fix the build price before the requirements are approved.** Range in the proposal, fixed at `DOCS_APPROVED`; the worst opened failure came from pricing before scope (RD-CLI-010).
3. **Deposit before work, payments tied to evidence-producing gates.** Backend-first needs a billable, client-readable backend milestone (RD-CLI-032, 040, 045, 052).
4. **Deemed acceptance with a UAT clock.** Silence after a stated window, or production use, equals acceptance (RD-CLI-054, 057).
5. **Pause rule for client lateness.** Ten business days late on input, approval or payment puts the project on hold and frees the slot (RD-CLI-047).
6. **One named approver, consolidated feedback, defined revision rounds.** Reject sign-offs and feedback from anyone else (RD-CLI-003, 039, 050).
7. **Classify every client request against requirement IDs and log even free extras.** No ID means change request; agents may not gift features (RD-CLI-033, 034, 037).
8. **Define warranty by signed acceptance criteria and tagged release; exclude platform drift; offer a care plan.** Align the 14-day and 30-day hypercare texts (RD-CLI-065 to 068).
9. **Transfer rights on full payment; keep kernel as licensed background IP; never ship disabling code.** (RD-CLI-042, 044, 073.)
10. **Disclose AI use, avoid absolute promises, and require lawyer review per market before any contract template is sent.** (RD-CLI-023, 075, 076, 079.)

---

## Owner questions

Recommended option is listed first in every question.

1. **Which commercial documents should AK-Core generate?**
   - A. (Recommended) Proposal + Commercial Annex (SOW) + clause skeletons marked "lawyer review per market".
   - B. Proposal only, as today; the owner writes price and contract outside AK-Core.
   - C. Full contract generation with no review flag.
   - *Reason:* price, payment and acceptance terms currently have no governed home, and unreviewed generated legal text is a liability.

2. **How is discovery sold?**
   - A. (Recommended) A fixed-fee Discovery Pack, credited against the build if the client continues.
   - B. Free up to the proposal; paid from the requirements documents onward.
   - C. Always free.
   - *Reason:* it stops unpaid consulting and gives the client something usable with any vendor.

3. **When does the build price become fixed?**
   - A. (Recommended) Range in the proposal; fixed when PRD and SRS are approved.
   - B. Fixed in the proposal.
   - C. Fixed only after the data model is frozen.
   - *Reason:* pricing before scope was the root cause of the largest failure studied; waiting for data freeze delays the sale too long.

4. **What is the default pricing model?**
   - A. (Recommended) Fixed price per milestone, each milestone tied to a gate.
   - B. One fixed price with deposit and final payment.
   - C. Time and materials with a cap.
   - *Reason:* it keeps budget certainty for the client and limits the owner's exposure to one milestone at a time.

5. **What is the default payment schedule?** (percentages are a proposal)
   - A. (Recommended) Five gate payments: 30% signing, 20% backend demo, 20% design approval, 20% UAT acceptance, 10% end of hypercare.
   - B. Three payments: 33 / 33 / 34.
   - C. Two payments: 50 / 50.
   - *Reason:* backend-first creates a long phase with nothing visible; gate payments keep cash flow and client attention aligned with evidence.

6. **How long is the UAT window before deemed acceptance?**
   - A. (Recommended) 10 business days.
   - B. 5 business days.
   - C. No deemed acceptance; explicit sign-off only.
   - *Reason:* long enough for a busy client, short enough that the final payment cannot be held open indefinitely.

7. **What happens when the client is late with input, approval or payment?**
   - A. (Recommended) After 10 business days the project is paused and restarts when capacity allows; no fee.
   - B. Same, plus a restart fee.
   - C. No pause rule; handled case by case.
   - *Reason:* the studio that published the clause reports it is accepted without objection and rarely has to be used; a fee adds friction for little gain.

8. **How are very small change requests treated?**
   - A. (Recommended) A small visible tweak allowance per milestone; after that, a change request.
   - B. Strict: every request outside scope is a change request.
   - C. Owner decides case by case, nothing recorded.
   - *Reason:* it protects goodwill without making free work invisible.

9. **How long is the defect warranty?**
   - A. (Recommended) 30 days, the same period as hypercare, then the optional care plan.
   - B. 90 days, defects only.
   - C. 30 days for the Lite tier, 90 days for Standard and Enterprise.
   - *Reason:* 30 days is the documented default for small studios, and platform drift makes longer free cover costly for one engineer.

10. **When are the repository and rights transferred?**
    - A. (Recommended) Only after the final payment is recorded; accounts the client owns are never withheld.
    - B. At go-live, whatever the payment status.
    - *Reason:* it is the one piece of leverage that is both effective and fair.

11. **Who owns the AK-Core kernel inside a client project?**
    - A. (Recommended) The client owns project-specific code; the kernel stays the owner's and is licensed to the client forever, with source and the right to modify.
    - B. The client owns everything, and grants the owner a licence back to reuse the kernel.
    - C. The owner keeps all rights; the client receives a licence to use.
    - *Reason:* it keeps AK-Core reusable for every future project while the client can continue with any team.

12. **What happens if the client cancels midway?**
    - A. (Recommended) The client pays for completed work; the deposit is not refundable; deliverables of paid milestones are handed over.
    - B. As A, plus a kill fee of 25% of the remaining price.
    - C. No cancellation terms.
    - *Reason:* it is simple to explain and enforce; a kill fee is stronger but harder to sell.

13. **How many options does a proposal show?**
    - A. (Recommended) Three scope options (essential, recommended, extended) with identical quality and security.
    - B. One scope with an optional add-ons menu.
    - C. One scope, one price.
    - *Reason:* the client chooses between scopes instead of negotiating one price down.

14. **When is a data processing agreement signed?**
    - A. (Recommended) Only when production personal data must be accessed; the default is demo data only, with the template ready.
    - B. With every project, from the start.
    - *Reason:* staying out of the processor role during the build removes obligations; the template covers migration and support cases.

---

## Source list

Opened (basis for `VERIFIED` rows):

- S01 — Kilpatrick Townsend & Stockton (S. Baldia), "Software Development Agreement Checklist (Pro-Developer)", LexisNexis Practical Guidance, © 2023, US practice. https://ktslaw.com/-/media/feature/software-development-agreement-checklist-prodeveloper.pdf
- S02 — DEV Community (kenzicode), "I did 2 months of work for a 2-week price. Here's what I learned", posted 18 April (year not shown; page updated 2026-11-24); promotes the author's own tool. https://dev.to/kenzicode/i-did-2-months-of-work-for-a-2-week-price-heres-what-i-learned-45gf
- S03 — DEV Community (kethmars), "Freelancing big projects – 9 key takeaways from my failure that you can learn from", 2019-09-05 (older). https://dev.to/kethmars/freelancing-big-projects-9-key-takeaways-from-my-failure-that-you-can-learn-from-4m20
- S04 — Bureau of Digital blog, "The pause clause", 2017-05-30 by URL (older). https://bureauof-digital.squarespace.com/blog/2017/5/30/the-pause-clause
- S05 — UK Information Commissioner's Office, "What needs to be included in the contract?" (controller–processor contracts; undated guidance). https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/accountability-and-governance/contracts-and-liabilities-between-controllers-and-processors-multi/what-needs-to-be-included-in-the-contract/
- S06 — Mike Young Law, "Should your software development agreement disclose AI-written code?", 2026-12-10. https://mikeyounglaw.com/should-your-software-development-agreement-disclose-ai-written-code/
- S07 — Teamwork blog (P. Coppinger), "The 12 biggest mistakes our web agency made — and how we fixed them", 2017-05-25, updated 2019 and 2022 (older). https://www.teamwork.com/blog/12-web-design-agency-mistakes/
- S08 — Paper Leaf (J. Archibald), "Why is my software warranty only 30 days?", 2021-08-19 (older). https://paper-leaf.com/insights/software-warranty-guarantee/

Found by search, not opened (basis for `PARTIALLY_VERIFIED` rows; titles as returned by search):

- S09 — Sprintlaw UK, "What is a deemed acceptance clause?" https://sprintlaw.co.uk/articles/deemed-acceptance-clause-uk/
- S10 — Sprintlaw UK, "Software acceptance testing clauses in UK contracts". https://sprintlaw.co.uk/articles/software-acceptance-testing-clauses/
- S11 — Sprintlaw UK, "Client delay clauses in UK service contracts". https://sprintlaw.co.uk/articles/client-delay-clause-contracts/
- S12 — Smart Pricing Table, "Put a reactivation clause in every project proposal". https://www.smartpricingtable.com/blog/put-a-reactivation-clause-in-every-project-proposal
- S13 — thoughtbot, "Why fixed bids are bad for clients, too". https://thoughtbot.com/blog/why-fixed-bids-are-bad-for-clients-too
- S14 — The Admin Bar, "Do your clients a favor and require paid discovery". https://theadminbar.com/do-your-clients-a-favor-and-require-paid-discovery/
- S15 — Atarim, "Charging for discovery – the problem with free discovery calls". https://atarim.io/blog/paid-discovery
- S16 — Lullabot, "Beyond discovery: designing a more valuable phase one". https://lullabot.com/articles/beyond-discovery-designing-a-more-valuable-phase-one
- S17 — Smashing Magazine, "Pricing projects as a freelancer or agency owner", 2024-08 by URL. https://smashingmagazine.com/2024/08/pricing-projects-freelancer-agency-owner/
- S18 — WIPO, "How to secure IP ownership with a software development agreement". https://www.wipo.int/en/web/ip-commercialization/w/blog/how-to-secure-ip-ownership-with-a-software-development-agreement
- S19 — DEV Community (landolio), "I built a scope creep tracker after a client turned a 3-page website into an 11-page one for free". https://dev.to/landolio/i-built-a-scope-creep-tracker-after-a-client-turned-a-3-page-website-into-an-11-page-one-for-free-40pj
- S20 — BDC, "Security series: avoid being held hostage by a web developer". https://www.bdc.ca/en/articles-tools/blog/avoid-being-held-hostage-web-developer
- S21 — Domain Name Wire, "Don't give your web developer access to your domain registrar account", 2019-05-16 by URL. https://domainnamewire.com/2019/05/16/dont-give-your-web-developer-access-to-your-domain-registrar-account/
- S22 — Rocket.net, "Agency offboarding checklist" (PDF, 2026-04 by URL). https://rocket.net/wp-content/uploads/2026/04/agency-offboarding-checklist.pdf
- S23 — SSW Rules, "Do you have a clear definition of a bug?" https://www.ssw.com.au/rules-beta/definition-of-a-bug
- S24 — SSW Rules, "Do you provide ongoing support?" https://www.ssw.com.au/rules-beta/provide-ongoing-support
- S25 — Harper James, "Limiting liability in software agreements". https://harperjames.co.uk/liability-guide.html
- S26 — Common Paper, "Understanding the limitation of liability clause". https://commonpaper.com/blog/understanding-the-limitation-of-liability-clause/
- S27 — PMI, "Contingency when proposing IT service projects — the supplier's viewpoint". https://www.pmi.org/learning/library/contingency-proposing-service-projects-8508
- S28 — Teamwork, "Project cost estimation: estimate the range, then decide how much of it to promise". https://www.teamwork.com/blog/air-ops/project-cost-estimation/
- S29 — Creative Bloq, "11 ways to stop clients asking for endless revisions". https://www.creativebloq.com/career/stop-endless-revisions-81412587
- S30 — DEV Community (lisasakura), "The revision policy you set at onboarding that eliminates 'one more tweak' forever". https://dev.to/lisasakura/the-revision-policy-you-set-at-onboarding-that-eliminates-one-more-tweak-forever-3mbf
- S31 — Shopify Partners, "6 questions to help you gauge client fit". https://www.shopify.com/partners/blog/111898758-6-questions-to-help-you-gauge-client-fit
- S32 — DEV Community (lisasakura), "The 5 client red flags you'll only spot in the discovery call". https://dev.to/lisasakura/the-5-client-red-flags-youll-only-spot-in-the-discovery-call-b89
- S33 — DEV Community (cloudycotton), "I stopped building unpaid client demos before checking these 6 signals". https://dev.to/cloudycotton/i-stopped-building-unpaid-client-demos-before-checking-these-6-signals-p8m
- S34 — CMS, "Expert guide to e-signatures in commercial contracts". https://cms.law/en/int/expert-guides/cms-expert-guide-to-e-signatures-in-commercial-contracts
- S35 — Mayer Brown, "Is your electronic signature valid? Validity and other key considerations", 2021-08-10. https://www.mayerbrown.com/en/insights/publications/2021/08/is-your-electronic-signature-valid-validity-and-other-key-considerations
- S36 — EUR-Lex, Commission Implementing Decision (EU) 2021/915 (URL returned by search; title not shown; content not opened). https://eur-lex.europa.eu/eli/dec_impl/2021/915/oj
- S37 — CNIL, GDPR guide for processors (PDF). https://WWW.cnil.fr/sites/cnil/files/atoms/files/gdpr_guide-for-processors_en.pdf
- S38 — Irish Data Protection Commission, "A practical guide to controller-processor contracts". https://www.dataprotection.ie/en/dpc-guidance/data-processing-agreements
- S39 — O'Reilly Radar, "Who owns the code Claude wrote?" https://oreilly.com/radar/who-owns-the-code-claude-wrote
- S40 — SRD Rechtsanwälte, "AI in software development: who owns the code and who is liable for errors?" https://www.srd-rechtsanwaelte.de/en/blog/ai-generated-code-ownership-liability
- S43 — DEV Community (belal_zahran), "The freelance contract clause that saved me $15,000" (title from URL). https://dev.to/belal_zahran/the-freelance-contract-clause-that-saved-me-15000-4ja2
- S44 — Shopify Partners, "Why you should stop responding to RFPs and do this instead". https://www.shopify.com/partners/blog/why-you-should-stop-responding-to-rfps-and-do-this-instead
- S46 — Rocking Tech, "What a Laravel support retainer actually covers", 2026-03-30. https://rockingtech.co.uk/blog/what-a-laravel-support-retainer-actually-covers
- S47 — "Software engineering with AI" guide, "Retainer structure & SLAs". https://ferdinebi.github.io/software-engineering-with-ai/maintenance-retainer/retainer-structure-slas/
- S48 — Solspace, "A guide to Solspace retainer agreements". https://solspace.com/guides/a-guide-to-solspace-retainer-agreements
- S49 — Law Insider, "Pause clause" clause samples. https://www.lawinsider.com/clause/pause-clause
- S51 — GoDaddy, "Why your clients should own their domain, email and hosting plans". https://godaddy.com/resources/asia/skills/why-your-clients-should-own-their-domain-email-and-hosting-plans
- S56 — Sprintlaw UK, "Limitation of liability clauses for UK app development agencies". https://sprintlaw.co.uk/articles/limitation-of-liability-clauses-for-uk-app-development-agencies/
- S59 — MinterEllison, "Back to basics: negotiating IP rights in technology development agreements". https://www.minterellison.com/articles/back-to-basics-negotiating-ip-rights-in-technology-development-agreements

Internal references: `AK-CORE.md` 2.4, 5.2, 5.3, 6.7, 6.9, Part 21, 24.13, 25.8; `docs/research/AK-CORE-RD.md` decisions `D-RD-009` to `D-RD-014`, `D-RD-021`, `D-RD-027` to `D-RD-029a`, `D-RD-036`, `D-RD-053` to `D-RD-058`; `docs/research/RD-R5-ai-native-problems-process.md` items `RD-AIW-169` to `RD-AIW-184`.
