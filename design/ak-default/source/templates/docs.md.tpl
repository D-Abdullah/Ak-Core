# Document standards

Version {{VERSION}}. Rules for requirements, specification and project documents built with AK Default (pages, PDF exports, Claude artifacts). The page layout is the `TemplateDocument` card; this file is the content standard. The conventions come from `AK-CORE.md` (cited by section) and are summarised here for design-system users; where this file and `AK-CORE.md` differ, `AK-CORE.md` wins (Part 0.2). Known inconsistencies inside the specification are recorded in `ai/prep/CONFLICTS.md` CONFLICT-PREP-024; this file documents their union until a change request aligns the specification.

Everything here is domain-free: it applies to any product, and examples use fictional IDs.

## 1. Document types and what each owns

One document owns each ID type; other documents cite the ID and never copy its text (AK-CORE 0.2, 5.1).

| Document | Owns (ID types) | Skeleton |
| --- | --- | --- |
| BRS — business requirements specification | `BG`, `BR`, `KPI`, `STK`, `CON` (AK-Core's own BRS also uses `AS`, `RK`) | AK-CORE 5.4 (13 sections) |
| BRD | Written as a BRS (alias; there is no separate BRD type) | as BRS |
| PRD — product requirements document | `PER`, `JRN`, `CAP`, `FEAT`, `UX` | AK-CORE 5.5 (19 sections) |
| SRS — software requirements specification | `FR`, `NFR`, `DR`, `IR`, `SEC`, `ACC` | AK-CORE 5.6 (14 sections) |
| TRD — technical requirements document | `ARCH`, `ADR`, `MOD`, `ENT`, `API`, `INF`, `OPS`, `TST` | AK-CORE 5.7 (21 sections, arc42 + C4) |

## 2. IDs

- Format `<TYPE>-NNN`. `FR` uses 3 digits (`FR-001`); `NFR`, `DR`, `IR`, `SEC`, `ACC` use 2 (`NFR-01`) (AK-CORE 0.4).
- Other schemes: `ADR-NNNN`, `RFC-NNN`, `US-NNN`, `RISK-NNN`, `SCR-###` (schema change), `CR-NNN` (change request; general format per CONFLICT-PREP-024) (AK-CORE Part D, 12.6).
- IDs are stable: a retired requirement keeps its ID with status `retired` (AK-CORE 5.2). Not giving a retired ID to a new requirement is an AK Default convention (ASSUMPTION: AK-CORE does not state it; content round 2, DDC-11).
- Example IDs in fenced `example` blocks and in samples are fictional (AK-CORE 0.4).

## 3. Statuses

| Applies to | Values | Source |
| --- | --- | --- |
| Artifact or claim | `PLANNED` (default), `BACKEND-VERIFIED` (kernel modules only, at R1/R2: backend checks passed, full gate pending), `IMPLEMENTED` (path + commit), `VERIFIED` (command + result + environment + date), `APPROVED` (approver + date + scope), `BLOCKED`, `NOT RUN`, `DEPRECATED` | AK-CORE 0.1; AGENTS.md rule 3 (`PLANNED` → `IMPLEMENTED` → `BACKEND-VERIFIED` → `VERIFIED` → `APPROVED`) |
| Requirement | `draft`, `reviewed`, `approved`, `changed`, `retired` | AK-CORE 5.2 |
| ADR | `proposed`, `accepted`, `superseded by ADR-XXXX`, `deprecated` | AK-CORE D.1 |
| Review finding | `blocker`, `major`, `minor` (+ `nit`, `question`) | AK-CORE 5.8 |

Show a status as a `StatusTag`: the text is always there, the tone is extra.

## 4. Claim labels

Every external fact (version, price, provider feature, law) carries a verification label (AK-CORE 0.1). In a client proposal every number also has a source or is labelled as an estimate with its assumption (AK-CORE 5.3.1, rule 7); that rule is specific to the proposal. Requirement thresholds follow AK-CORE 5.2 (a metric, a threshold, a method and an environment). AK Default convention (ASSUMPTION, not an AK-CORE rule): a threshold or sample figure set without a source is shown with an `ASSUMPTION` label, so the reader can tell a target from a measured fact.

| Label | Meaning | StatusTag tone |
| --- | --- | --- |
| `VERIFIED <date> <source>` | Checked against the named source on that date | success |
| `PARTIALLY_VERIFIED` | Part of the claim is checked; say which part | info |
| `UNVERIFIED` | Not checked yet | warning |
| `ASSUMPTION` | Stated on purpose without proof; owner and due date to confirm (union per CONFLICT-PREP-024) | accent |
| `CONTRADICTORY` | Sources disagree; record both and the proposed resolution | danger |

`APPROVED` never implies `VERIFIED`.

## 5. Traceability

Chain: `CP → BG/BR → CAP/FEAT/JRN → FR/NFR/DR → MOD/ENT/API/PAGE → TEST → EVIDENCE` (AK-CORE 5.1). Every requirement traces up to a business item and down to a test; an orphan fails the review. The SRS ends with a generated traceability matrix; the TRD ends with `FR/NFR → MOD/ENT/API/TST` (AK-CORE 5.6, 5.7).

## 6. Writing rules

- One requirement per statement, with the ISO/IEC/IEEE 29148 qualities: atomic, testable, unambiguous, feasible, traceable, necessary (AK-CORE 5.2).
- EARS patterns: ubiquitous "The system shall …"; triggered "When `<trigger>`, the system shall …"; state "While `<state>`, the system shall …"; unwanted "If `<condition>`, then the system shall …"; optional "Where `<feature is enabled>`, the system shall …".
- Banned without a number: fast, easy, user-friendly, secure, scalable, robust, seamless, etc., soon, as needed, and/or.
- Every NFR has a metric, a threshold, a measurement method and an environment, mapped to an ISO/IEC 25010:2023 characteristic (AK-CORE 5.2, 5.6).
- Every requirement has: ID, statement, rationale, source, priority, acceptance criteria, owner, status. Priority is MoSCoW plus release (`Must@R1`, `Should@R1`, `Could@R2`, `Won't@R1`; the AK-Core SRS also writes `Must@1.0`, CONFLICT-PREP-024).
- Acceptance criteria use Given / When / Then. Each requirement names its verification method: Test (T), Inspection (I), Analysis (A) or Demonstration (D). Zero untestable statements.
- Unknowns become open questions or assumptions with an owner and a due date (AK-CORE 1.3).

## 7. Page layout (TemplateDocument)

1. Header block (DescriptionList): Document, Product, Owner, Version, Date, Status, Owns, Related, Standards.
2. Change log table: version, date, author, change.
3. Numbered sections (`1. Scope`, `2. …`) following the skeleton of the document type.
4. Requirement table: ID | Statement | Rationale | Source | Priority | Acceptance (Given/When/Then) | Owner | Status. IDs are row headers.
5. NFR table: ID | Statement | Quality characteristic (ISO/IEC 25010:2023) | Metric | Threshold | Method | Environment | Verification | Claim. The requirement table also names the verification method (T, I, A or D) in its Acceptance cell.
6. Traceability table, claim labels as StatusTags, ADR and risk callouts (Alert: info for decisions, warning for risks), open questions with owner and due date.
7. Sign-off block: owner-only approval, pending until the owner records it.

Every table sits in a labelled, focusable scroll region; a table directly under its section heading takes its name from that heading (no repeated caption), other tables have a caption. The page has loading, empty, error and no-access states, each with a way out (the "Document states" part of the TemplateDocument card). Print: the breadcrumbs and page actions are hidden; a table row, a callout, the header block and the sign-off block do not split across pages (a long table continues on the next page).

## 8. Section skeletons

- **BRS** (AK-CORE 5.4): document control; business context (organization, problem, objectives BG + KPI); stakeholders STK; business scope; as-is / to-be processes; business rules BR (rationale, source, example, exception); business data; constraints CON; assumptions and dependencies; risks; compliance and legal; success measurement; sign-off.
- **PRD** (AK-CORE 5.5): document control; product summary; links to BG; personas PER; jobs and key scenarios; journeys JRN (with failure paths); capabilities CAP → features FEAT; platforms; information architecture; roles and permissions; experience principles UX; content and localization; notifications; analytics; integrations; release plan; out of scope; open questions, assumptions, risks; sign-off.
- **SRS** (AK-CORE 5.6): introduction; overall description; functional FR (EARS, trace up, priority, Given/When/Then); data DR; interfaces IR; quality NFR (ISO/IEC 25010:2023); security SEC; privacy; accessibility (WCAG 2.2 AA); localization; operational; acceptance ACC and verification method; traceability matrix; sign-off.
- **TRD** (AK-CORE 5.7): document control; technical summary and quality goals; context (C4 L1); solution strategy with ADR links; building blocks (C4 L2/L3, MOD); runtime views; data architecture ENT; API architecture API; frontend; mobile; integrations; security; performance; reliability; observability; testing TST; infrastructure and delivery; AI usage; compatibility matrix; risks and open decisions; traceability and sign-off.

## 9. ADR and change request

- **ADR** (AK-CORE D.1, 7.3): title `ADR-NNNN: <decision>`; status and date; deciders; related IDs; context and problem; decision drivers; at least two options; weighted decision matrix; decision; consequences (positive, negative, risks, reversal cost); fitness functions; follow-ups and review date.
- **Change request** (AK-CORE 6.9, 25.8; `CR-NNN`): what changes and why; impact by requirement IDs; effort and date impact; options with consequences; owner decision; document and backlog updates. A schema change (`SCR-###`) adds migration, rollback and test (AK-CORE 12.6).
- **Risk row** (AK-CORE D.8): `RISK-NNN`, description, category, likelihood 1–5, impact 1–5, score, owner, mitigation, trigger, status, review date.

## 10. Approval

Approval is owner-only. The author never approves their own document; agents may prepare a pending request but never record an approval (AK-CORE 23.2, 25.1). The sign-off block shows who may approve and stays pending until the owner records approver, date and scope.

## 11. Language and direction

The document language is chosen per project; AK-Core's own documents are English and client-facing documents use the client's language (AK-CORE intro, 5.1). AK Default renders both: Arabic RTL and English LTR, with IDs, codes, numbers and emails isolated LTR (`.ak-id`).

## 12. Forbidden

- Fabricated facts, prices, versions or laws; every external fact carries a claim label (AK-CORE 23.5).
- "Done", "tested" or "verified" claims without evidence (AK-CORE 0.1).
- Client names, client data or client-specific rules inside AK-Core (AK-CORE intro).
- Unverified marketing claims, internal version words and emojis in client documents (AK-CORE 5.3.1, 5.3.4).
- Approving one's own work.
