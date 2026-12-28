---
name: ak-default-documents
description: Use when writing any requirements, specification or project document (BRS, BRD, PRD, SRS, TRD, ADR, change request, risk register, proposal annex) or a document artifact/page for one. Applies the AK Default design system (tokens, components, Arabic RTL and English LTR) and the document standards (IDs, statuses, claim labels, traceability, EARS, Given/When/Then, owner-only sign-off). The same requests in Arabic count. Not for marketing pages or code, not for asking what the requirements are (ak-requirements) and not for the first client proposal (ak-product).
---

# AK Default documents

Rules for documents in the AK Default design system (source: `design/ak-default/foundations/11-document-standards.md` and the `TemplateDocument` card). They fit any product. Where a project has `docs/standards/`, those files win: read the one for the document (`docs/standards/README.md` lists them), start it with `node scripts/docs/new.mjs document <type>`, and check it with `node scripts/docs/check.mjs`.

## 1. Pick the document type

| Type | Owns these ID types | Sections (in order) |
| --- | --- | --- |
| BRS (a BRD is written as a BRS) | BG, BR, KPI, STK, CON | document control; business context (problem, objectives BG + KPI); stakeholders; scope; as-is / to-be; business rules BR; business data; constraints; assumptions and dependencies; risks; compliance and legal; success measurement; sign-off |
| PRD | PER, JRN, CAP, FEAT, UX | document control; summary; links to BG; personas; jobs and scenarios; journeys (with failure paths); capabilities → features; platforms; information architecture; roles; experience principles; content and localization; notifications; analytics; integrations; release plan; out of scope; open questions, assumptions, risks; sign-off |
| SRS | FR, NFR, DR, IR, SEC, ACC | introduction; overall description; functional FR; data DR; interfaces IR; quality NFR (ISO/IEC 25010:2023); security SEC; privacy; accessibility (WCAG 2.2 AA); localization; operational; acceptance ACC and verification; traceability matrix; sign-off |
| TRD | ARCH, ADR, MOD, ENT, API, INF, OPS, TST | document control; technical summary; context (C4 L1); solution strategy with ADRs; building blocks (C4 L2/L3); runtime views; data; API; frontend; mobile; integrations; security; performance; reliability; observability; testing; infrastructure and delivery; AI usage; compatibility matrix; risks; traceability and sign-off |

One document owns each ID type; other documents cite the ID and never copy its text.

## 2. IDs and statuses

- IDs: `<TYPE>-NNN`. FR has 3 digits (`FR-001`); NFR, DR, IR, SEC, ACC have 2 (`NFR-01`). Also `ADR-0001` (four digits), and `RFC`, `US`, `RISK`, `SCR` and `CR` with three digits. IDs are stable: a retired requirement keeps its ID with status `retired`. Do not give a retired ID to a new requirement.
- Requirement status: `draft`, `reviewed`, `approved`, `changed`, `retired`.
- Artifact or claim status: `PLANNED` (default), `IMPLEMENTED`, `VERIFIED`, `APPROVED`, `BLOCKED`, `NOT RUN`, `DEPRECATED` (a project may add its own; its `AGENTS.md` says).
- ADR status: `proposed`, `accepted`, `superseded by ADR-XXXX`, `deprecated`.

## 3. Claim labels

Every external fact (version, price, feature, law) carries a verification label. In a client proposal every number also has a source or is labelled as an estimate with its assumption. A threshold or figure set without a source gets an `ASSUMPTION` label, so readers can tell a target from a measured fact.

| Label | Use | Tone |
| --- | --- | --- |
| `VERIFIED <date> <source>` | checked against a named source on that date | success |
| `PARTIALLY_VERIFIED` | only part checked; say which | info |
| `UNVERIFIED` | not checked yet | warning |
| `ASSUMPTION` | stated without proof; give owner and due date | accent |
| `CONTRADICTORY` | sources disagree; record both and a proposed resolution | danger |

Approval never implies verification. Never invent facts, prices, versions, laws or test results; if you do not know, write an open question or an `ASSUMPTION`.

## 4. Writing requirements

- One requirement per statement: atomic, testable, unambiguous, feasible, traceable, necessary (ISO/IEC/IEEE 29148).
- EARS patterns: "The system shall …"; "When <trigger>, the system shall …"; "While <state>, the system shall …"; "If <condition>, then the system shall …"; "Where <feature is enabled>, the system shall …".
- Banned unless a number follows: fast, easy, user-friendly, secure, scalable, robust, seamless, etc., soon, as needed, and/or.
- Fields of every requirement: ID, statement, rationale, source, priority (`Must@R1`, `Should@R1`, `Could@R2`, `Won't@R1`), acceptance criteria (Given / When / Then), owner, status.
- Every NFR: quality characteristic (ISO/IEC 25010:2023), metric, threshold, measurement method, environment (e.g. "performance efficiency: p95 load time ≤ 1.5 s, load test with 200 virtual users, staging").
- Verification method per requirement: Test (T), Inspection (I), Analysis (A), Demonstration (D). Zero untestable statements.
- Traceability chain: business item (BG/BR) → CAP/FEAT/JRN → FR/NFR/DR → MOD/ENT/API/PAGE → TEST → EVIDENCE. An orphan is a defect.

## 5. ADR, change request, risk

- ADR: title `ADR-NNNN: <decision>`, status and date, deciders, related IDs, context, decision drivers, at least two options, weighted decision matrix, decision, consequences (positive, negative, risks, reversal cost), fitness functions, review date.
- Change request: where the skill `change-request` is there, it leads. Without it: `CR-<nnn>`, date and status, what and why with the source, current and proposed text, impact by requirement IDs, effect on size, order and money, risk and how to go back, options with consequences (recommended first). Only the owner decides: nothing is applied without their written yes, a refusal is recorded with its reason, and no answer keeps it open.
- Risk row: `RISK-NNN`, description, category, likelihood 1–5, impact 1–5, score, owner, mitigation, trigger, status, review date.

## 6. Approval

Only the owner approves. The author never approves their own document. Show a sign-off block that names who may approve and stays "awaiting approval" until the owner records approver, date and scope. Never write "done", "tested" or "verified" without evidence.

## 7. Page layout (AK Default)

When the document is a page or artifact, build it from AK Default tokens and components only:

1. Header block as a description list: Document, Product, Owner, Version, Date, Status, Owns, Related, Standards.
2. Change log table: version, date, author, change.
3. Numbered section headings (`1. Scope`, `2. …`).
4. Requirement table: ID | Statement | Rationale | Source | Priority | Acceptance (Given/When/Then) | Owner | Status. IDs are row headers.
5. NFR table: ID | Statement | Quality characteristic | Metric | Threshold | Method | Environment | Verification | Claim. The requirement table names the verification method (T, I, A, D) in the Acceptance cell.
6. Traceability table; claim labels and statuses as status tags with visible text (colour is extra).
7. Callouts: decisions (ADR) as an info alert, risks as a warning alert.
8. Open questions with owner and due date; sign-off block last.
9. States: loading (skeleton in the page shape), empty (no requirements yet), load error (with a support reference) and no access, each with a way out.

Design rules:
- Use CSS custom properties only (`var(--color-text-primary)`, `var(--space-stack-md)`); no raw hex, px or ms values. Neutral surfaces; one primary action per view at most.
- Every table has `th scope` headers and sits in a labelled, focusable scroll region so narrow screens scroll the table, not the page; a table directly under its section heading takes its name from the heading, other tables have a caption.
- Four modes must work: light, dark, high contrast, high-contrast dark. Text contrast WCAG 2.2 AA or better.
- Print: hide the breadcrumbs and page actions; do not split a table row, a callout or the sign-off block across pages (a long table continues on the next page); headings stay with their content.

## 8. Language and direction

- The document language is chosen per project. Both Arabic (RTL) and English (LTR) are supported; keep one language per document unless the project asks for both.
- Set `dir` and `lang` on the root. Use logical properties only (inline/block start/end), never left/right.
- Western digits in both languages. Wrap IDs, codes, versions, emails, URLs and numbers in an LTR isolate (`<bdi>` or `.ak-id`) inside Arabic text.
- Format dates, numbers and money with `Intl` in the document's locale; in Arabic the currency follows the number.

## 9. Never

- In a template or reusable text: client names, client data or client-specific rules; sample content stays domain-free and fictional (`example.com`, fictional names).
- Secrets, credentials or personal data in a document or artifact.
- Emojis, hype or unverified marketing claims in client documents.
- Approving your own work, or marking a gate as passed.
