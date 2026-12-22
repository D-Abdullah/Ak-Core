# RD-R29 — Finishing the Whole Backend Before Any UI Is Designed, Built or Shown

- **Date:** 2026-12-18
- **Status:** `RESEARCH (non-normative)`
- **ID prefix:** `RD-BFU-###` (79 items)
- **Owner's rule (translated):** "The whole backend, with all details of system design and architecture, the whole database and everything we need, must be finished before the frontend starts or any UI is made and approved by the client, so that we are never exposed to changing the database while working, or to many other risks."
- **Scope:** (A) evidence for and against a strictly serial backend-then-UI order; (B) why schemas change once UI work starts, and a checklist that finds those needs from text; (C) requirements techniques that replace visual prototypes; (D) contract-first API design; (E) database completeness and stability; (F) read models, views and BFF layers as shock absorbers; (G) proof of completeness; (H) late change handling; (I) risks of the serial order and mitigations that still obey the rule.
- **Out of scope (already researched, referenced only):** backend verification mechanics such as schema-driven API testing, oasdiff, Squawk and the traceability validator (RD-R9, `RD-BEV-*`); the static UI preview, mock layers and client UI approval (RD-R12, `RD-FEI-*`); page map and design prompts (RD-R10); mobile compatibility windows (RD-R21).

## Decisions already taken by the owner (inputs, not re-asked)

1. During the backend phase only text preparation runs in parallel: page inventory, content, prompt text. No visual design, no UI code, nothing shown to the client.
2. A text screen inventory is matched against database and API before the data freeze.
3. The backend gate freezes schema, API contract, permission matrix and events, each with a hash.
4. After the freeze a schema change needs a change request, owner approval and an additive-only migration.
5. A 100% requirement traceability matrix (requirement → endpoint, table, passing test) blocks the gate.
6. Every PRD user journey runs as an API scenario with seed data before the gate.

## Method

1. Grepped `AK-CORE.md` and `docs/research/AK-CORE-RD.md` for the gate and freeze rules (line numbers below refer to `AK-CORE.md` on 2026-12-18). Grepped RD-R1..R25 for keywords to avoid repeats; none was read in full.
2. Web research inside the shared budget, then synthesis. Tool and guideline text was also read through Context7 (not part of the web budget; disclosed below).
3. Items that rest on engineering judgement and not on an opened source are labelled `UNVERIFIED`.

## Limitations (read before relying on any item)

- **Budget used:** 18 of 18 WebSearch calls and 8 of 8 WebFetch calls. One WebFetch call was consumed by a redirect (`stripe.com/docs/upgrades` → `docs.stripe.com/upgrades`), so seven distinct pages were opened.
- **Context7 (outside the web budget):** 4 library lookups and 4 documentation queries: Zalando RESTful API Guidelines, pgroll, Atlas, Google AIP-180/AIP-203. Content read this way is treated as an opened source.
- **Search results returned titles and URLs only, no snippets.** A source that was located but not opened is cited as "located, not opened" and the item is at most `PARTIALLY_VERIFIED`; its claim text comes from prior knowledge.
- **Not verified:** the Stripe list of backward-compatible changes (the opened page no longer carries it; only the event-versioning text was confirmed); the last 20,000 characters of the arXiv paper in [S05] (threats to validity); DORA's small-batch findings; Postman's 2025 API-first percentages; the content of the OOUX, priority-guide, BFF, NASA SWE-052 and RFC 9745 pages; PostgreSQL 18-specific DDL behaviour; TypeORM 1.x migration behaviour; whether pgroll works with TypeORM; Atlas licensing (its documentation says `atlas login` is needed before linting).
- **Section B is mostly `UNVERIFIED`.** The catalogue of "what a screen reveals" comes from engineering experience. No opened study quantifies how often each category causes a late schema change. AK-Core should measure this itself (RD-BFU-071, RD-BFU-072).
- One fetched page (Stripe) contained setup instructions addressed to AI agents. They were treated as data and ignored.
- Confidence labels: `VERIFIED` = source opened and supports the claim; `PARTIALLY_VERIFIED` = located only, or the opened source supports part of the claim; `UNVERIFIED` = own knowledge or own analysis.

## What AK-Core already covers (baseline for the gaps below)

| Topic | Where | State |
|---|---|---|
| Backend and data first; no production UI before the data freeze and API gate | `AK-CORE.md` P1 (line 182) | Present, but design runs in parallel from `DATA_FROZEN` (decision D8, line 3237) |
| Design track starts at `DATA_FROZEN`, parallel with backend build | 2.2 (lines 272, 284, 2761) | **Conflicts with the owner's rule** (RD-BFU-008) |
| Static non-production prototypes for client demos allowed at any time | 2.2 (line 285, BR-02 exception) | **Conflicts with "nothing shown to the client"** |
| Page inventory (`PAGE-CATALOG.yaml`) built in design stage D3 | Stage D (line 230), Part 15 | Present, but after the freeze; the owner wants it matched before the freeze |
| `DATA-FREEZE` gate: ERD, dictionary, access patterns, migrations up/down, drift check, seed ×100 with `EXPLAIN`, two independent reviews, schema hash | 12.5 (lines 1408–1417) | Present; hashes the schema only |
| Schema Change Request after freeze; expand → migrate → contract | 12.6 (lines 1421–1425) | Present; human approval only when data is destroyed or rewritten |
| API: generated OpenAPI 3.1 committed, additive within a major version, `Deprecation`/`Sunset` headers, oasdiff | 13 (lines 1455, 1470, 1472) | Present; no API freeze hash, no definition of "additive" |
| Traceability matrix, page state matrix, read models between modules, materialized views | lines 684, 1845, 1312, 1149 | Present |
| BFF or experience layer, screen-level data checklist, permission-matrix hash, event hash, hash rotation, change classes | — | **Not found (gap)** |

## The tension in one page

| | Evidence | What it means for AK-Core |
|---|---|---|
| **For the serial order** | Requirement errors cost more the later they are found in large phase-gated systems [S06]. A column that is already in use takes two or three releases to rename or drop [S02]. Shipped mobile builds keep calling the old contract. A client who approved a screen expects exactly that screen. | The rule is sound for the parts that are hard to reverse: stored data, the published contract, shipped clients, approved screens. |
| **Against it** | A study of 171 projects "found no evidence for the delayed issue effect" [S05]. People often recognise needs only when they see a screen (RD-BFU-005). A long backend phase is one large batch with late feedback (RD-BFU-009). | "Late change is always far dearer" is not a safe argument. The risk moves from schema churn to late discovery. |
| **What makes the serial order safe** | Split discoveries into data-shape and presentation (RD-BFU-006). Find data-shape needs from text (sections B and C). Put a read layer between screens and tables (section F). Prove completeness with a consumer's eyes before the gate (section G). Keep a cheap, classed path for the changes that still escape (section H). | With these safeguards the UI phase should produce presentation feedback only. Every data-shape finding after the gate is counted as an escaped defect of the checklist. |

---

## Catalog

### A. The ordering decision: evidence for and against

**RD-BFU-001 — Requirement errors found late cost more in large phase-gated systems**
- Problem: A requirement error that survives into build or test costs a multiple of an early fix.
- Why it matters: A NASA systems-cost study sets the fix cost at 1 unit in the requirements phase, "3 - 8 units" in design, "7 - 16 units" in build, "21 - 78 units" in integration and test, and "29 units to more than 1500 units" in operations. The study models large hardware and software systems such as spacecraft, not web products.
- Remedy: Use the numbers as direction only. Spend pre-freeze discovery effort on needs whose late fix touches stored data and shipped clients.
- AK-Core: Cite this as the rationale for the pre-freeze checklist (RD-BFU-023). Do not present the multipliers as valid for a web product.
- Source: https://ntrs.nasa.gov/citations/20100036670 (2004-06-19, abstract opened; older source) — `VERIFIED`

**RD-BFU-002 — Counter-evidence: no delayed-issue effect in 171 projects**
- Problem: The belief that later fixes always cost more is not confirmed by newer data.
- Why it matters: Menzies, Nichols, Shull and Layman analysed 171 projects (2006–2014, median duration 61 days, median team size 6, all using the Team Software Process) and state: "We found no evidence for the delayed issue effect." They suggest the effect "might be an historical relic that occurs intermittently only in certain kinds of projects."
- Remedy: Justify the serial order by specific asymmetries (stored data, published contract, mobile builds, approved screens), not by a general cost curve. Measure AK-Core's own cost per change by phase (RD-BFU-071).
- AK-Core: The rationale text of P1 should name the asymmetries. The R&D file should record that the general claim is disputed.
- Source: https://ar5iv.arxiv.org/html/1609.04886 (2016; first 100,000 characters read) — `VERIFIED`

**RD-BFU-003 — The classic cost-of-change curve has weak provenance**
- Problem: Proposals and process documents often quote "100 times more expensive after release".
- Why it matters: Several practitioner reviews trace the figure to old or unpublished data. A client or reviewer who knows this will distrust the whole document.
- Remedy: Do not quote a multiplier. State the mechanism (RD-BFU-004) and, once available, AK-Core's own measured figures.
- AK-Core: Document templates (proposal, PRD, phase summary) must not contain the multiplier claim; add it to the document lint word list.
- Source: https://techwell.com/2013/10/what-does-it-really-cost-fix-software-defect (2013) ; https://www.mountaingoatsoftware.com/blog/the-cost-of-change-curve-is-outdated ; https://leanpub.com/leprechauns (all located, not opened) — `PARTIALLY_VERIFIED`

**RD-BFU-004 — Schema and contract changes are a structural special case**
- Problem: Once code, data and clients depend on a column, changing it is a multi-step procedure, not an edit.
- Why it matters: GitLab's engineering guide needs three releases to drop a column (ignore it, drop it in a post-deployment migration, remove the ignore rule) and two to rename one, and says the rename procedure "is only appropriate for small tables". An integer-to-bigint key change spans four releases. Mobile builds add a second lock: old app versions keep calling the old contract until users update.
- Remedy: Treat schema, API contract, events and permissions as the hard-to-reverse set and freeze exactly these. Everything else may keep moving.
- AK-Core: This item is the real justification for the owner's rule; put it in the P1 rationale.
- Source: https://docs.gitlab.com/development/database/avoiding_downtime_in_migrations (opened 2026-12-18); mobile point is own knowledge (see RD-R21) — `VERIFIED`

**RD-BFU-005 — People recognise requirements when they see a screen**
- Problem: Clients often cannot state needs from text. Prototypes are a standard elicitation technique, and practitioner reports argue both "screens first, data model second" and "API first".
- Why it matters: Under a strict serial order, needs that only a screen would trigger arrive after the freeze.
- Remedy: Aim non-visual elicitation at the data shape (section C) and accept that presentation feedback arrives later, where it is cheap. Do not claim that text replaces prototypes for usability.
- AK-Core: The phase summary of the backend gate states this residual risk in one line, so the owner approves it knowingly.
- Source: https://arxiv.org/pdf/1807.07662 ; https://studenttheses.uu.nl/handle/20.500.12932/47972 ; https://dev.to/ebuckley/screens-first-data-model-second-en8 ; https://dev.to/vadym_info_polus/why-i-stopped-building-uis-first-and-started-with-the-api-a2o (all located, not opened) — `PARTIALLY_VERIFIED`

**RD-BFU-006 — Split UI discoveries into data-shape and presentation**
- Problem: "The UI revealed something" mixes two different things. Data-shape discoveries are a new attribute, relationship, state, permission, aggregate or history need. Presentation discoveries are layout, wording, order, grouping, navigation and visual hierarchy.
- Why it matters: Only the first class touches the schema or the contract. Treating both alike either blocks all UI feedback or lets schema changes through.
- Remedy: Pre-freeze work targets data-shape needs exhaustively. Presentation needs are deferred to the design phase on purpose.
- AK-Core: Every finding raised in the design or frontend phase carries a tag `data-shape` or `presentation`. A `data-shape` finding opens a change request and is counted as an escaped defect (RD-BFU-072).
- Source: own analysis — `UNVERIFIED`

**RD-BFU-007 — Backend build changes the schema too, so two freeze levels are needed**
- Problem: The baseline freezes the data model before backend build. Writing services, edge cases and performance tests still reveals schema gaps.
- Why it matters: If every such change needs owner approval, backend build stalls. If none is controlled, "frozen" means nothing.
- Remedy: Two levels. `DATA-FREEZE` is the baseline: changes need a Schema Change Request and an independent review. The backend gate is the hard freeze: four hashes, owner approval, additive only.
- AK-Core: Record both levels in Part 12. The approval rule between the two levels is an open decision (owner question Q9).
- Source: `AK-CORE.md` 12.5–12.6 (lines 1408–1425) for the baseline; the need for two levels is own analysis — `PARTIALLY_VERIFIED`

**RD-BFU-008 — The baseline specification conflicts with the owner's rule in five places**
- Problem: (1) The design track starts at `DATA_FROZEN` (lines 272, 2761). (2) Static prototypes for client demos are allowed at any time (line 285). (3) The page inventory is a design-stage step after the freeze (line 230). (4) A post-freeze schema change needs human approval only when data is destroyed or rewritten (line 1421). (5) The freeze record hashes the schema only (line 1417).
- Why it matters: Agents follow the written specification. Until it changes, they will start design during backend build.
- Remedy: One change request that moves the design-track start to after the backend gate, moves the text inventory before `DATA-FREEZE`, narrows the prototype exception, widens the freeze record and changes the approval rule.
- AK-Core: Record five CONFLICT entries (location, evidence, proposed resolution) and resolve them through the `change-request` skill. The owner decides.
- Source: `AK-CORE.md` lines cited above (grep, 2026-12-18) — `VERIFIED`

**RD-BFU-009 — The serial order makes one large batch**
- Problem: All backend work is finished before any consumer uses it. API-shape problems then surface together at the first integration.
- Why it matters: Large batches delay feedback. Delivery research commonly links small batches to better outcomes (not verified here).
- Remedy: Keep batches small inside the backend phase: run each journey's API scenario as soon as its modules exist; add consumer-side checks that need no UI (RD-BFU-062, RD-BFU-063); freeze per release for large products (owner question Q7).
- AK-Core: The backend plan orders modules by journey, so that one journey becomes fully runnable each cycle.
- Source: own analysis; DORA index located at https://docs.cloud.google.com/architecture/devops (capability page not opened) — `UNVERIFIED`

### B. Why schemas change after UI work starts, and the checklist that finds it first

Each item ends with the questions to ask of every entry in the text screen inventory. RD-BFU-023 turns them into one gate artefact.

**RD-BFU-010 — Display fields that nobody specified**
- Problem: A screen shows names, avatars, short descriptions, labels, badges, counts and "last activity" that no requirement lists.
- Why it matters: Each is a column, a derived value or a join. Found late, each is a schema or contract change.
- Remedy: For every screen list every visible data element and mark its origin: stored, derived (give the rule), or external (give the system).
- AK-Core: `data_elements[]` is a required field of each inventory entry (RD-BFU-024).
- Source: own knowledge — `UNVERIFIED`

**RD-BFU-011 — List screens need filter, sort and search**
- Problem: Requirements say "list of orders". The screen needs filters, a default sort, user-selectable sorts and a search box.
- Why it matters: Each filter is an indexed column or a join. Each sort needs a stable sortable column. Search needs a text index. Late additions change indexes at best and columns at worst.
- Remedy: For every list record: filters (field, operator, value source), default sort, allowed sorts, search fields, expected row count. Use fixed query parameter names; Zalando's guideline fixes `q`, `sort`, `fields`, `embed`, `offset`, `cursor`, `limit`.
- AK-Core: List entries without the five answers fail inventory validation.
- Source: https://opensource.zalando.com/restful-api-guidelines/ (convention read via Context7); index and column consequences are own knowledge — `PARTIALLY_VERIFIED`

**RD-BFU-012 — Pagination and totals must exist from the first version**
- Problem: A list first returns everything. The screen later needs pages, "1–20 of 3,412" or infinite scroll.
- Why it matters: Google's AIP-180 names this exact case: when pagination is added later and the default page is smaller than what was returned before, "older clients will incorrectly assume all results were returned". It is a breaking change.
- Remedy: Every collection endpoint is paginated from the first version. State per list whether a total count is needed, because counting large tables is costly.
- AK-Core: A contract lint rule rejects any collection response without the pagination envelope.
- Source: https://google.aip.dev/180 (read via Context7) — `VERIFIED`

**RD-BFU-013 — Dashboards, reports and exports need aggregates**
- Problem: A dashboard card shows a number, a trend or a comparison. A report needs "as of" dates. An export needs a job.
- Why it matters: Aggregates need a defined grain, period and time zone, and often rollup tables or snapshots. Without them the number is slow or wrong.
- Remedy: For every number on a screen record: formula, grain, period, time zone, freshness and drill-down target. For every export: format, row limit, sync or job, who may run it.
- AK-Core: A `metrics[]` block in the inventory; each metric maps to a read model with a stated staleness (line 1346 already requires the consistency model per read model).
- Source: own knowledge; `AK-CORE.md` lines 1149, 1346 — `UNVERIFIED`

**RD-BFU-014 — States, lifecycle and blocked cases**
- Problem: Every badge or tab ("Pending", "Overdue", "Rejected") implies a status, a transition, a timestamp, an actor and often a reason. Empty, error and "you cannot do this" states need reason codes.
- Why it matters: Statuses added late change enums, add columns and alter transitions that tests already cover.
- Remedy: A state transition table per object (state × event → state, who, side effects). Derived states such as "overdue" get a rule, not a column. Map the 16 page states of Part 15.9 to API responses.
- AK-Core: The inventory validator checks that every state named on a screen exists in the object's transition table.
- Source: own knowledge; `AK-CORE.md` 15.9 (line 1845) — `UNVERIFIED`

**RD-BFU-015 — Notifications**
- Problem: "Notify the user" hides channels, per-user preferences, templates, read and unread state, deep-link targets, digests and quiet hours.
- Why it matters: A notification centre screen needs tables that nobody modelled. Preferences are a classic late addition.
- Remedy: A notification matrix: event → recipient rule → channel → preference key → in-app state → link target.
- AK-Core: The kernel notification module owns these tables once, so a project adds rows and not tables.
- Source: own knowledge — `UNVERIFIED`

**RD-BFU-016 — Field-level permissions and scopes**
- Problem: Roles see different columns of the same record, some values are masked, and lists differ by scope (own, team, all).
- Why it matters: Endpoint-level permissions pass every test, and the first admin screen then shows that a role must not see one field.
- Remedy: For sensitive objects, a role × field table (read, write, masked). For every list, the scope rule per role.
- AK-Core: The frozen permission matrix has three levels: operation, scope and field. Its hash covers all three.
- Source: own knowledge — `UNVERIFIED`

**RD-BFU-017 — Files and media**
- Problem: "Upload a document" becomes many files per record with order, captions, alternative text, thumbnails, processing status, limits and visibility.
- Why it matters: A single `file_url` column cannot carry this. The change touches schema, storage and API.
- Remedy: Per upload field record: how many, order, metadata, variants, size and type limits, scan status, who may view and download.
- AK-Core: The kernel file module provides an attachment table with ordering and variants; projects reference it.
- Source: own knowledge — `UNVERIFIED`

**RD-BFU-018 — Localisation**
- Problem: Content that users in several languages must read needs translatable fields, fallbacks and per-locale slugs. Money, units, time zones and sort order differ by locale.
- Why it matters: Making a column translatable after the fact changes its table structure and every query on it.
- Remedy: Mark each text attribute as user content, translatable content or interface string. Record currency, unit and time-zone source per value.
- AK-Core: The data dictionary has a mandatory `i18n` column per text attribute; empty values fail `DATA-FREEZE`.
- Source: own knowledge — `UNVERIFIED`

**RD-BFU-019 — Audit, history and activity feeds**
- Problem: A screen shows "edited by X two hours ago", a timeline, a version comparison or a restore button.
- Why it matters: A security audit log is not shaped for display. History that was never captured cannot be shown later.
- Remedy: Per object decide: is history visible to users, which fields, how long, can a version be restored.
- AK-Core: The inventory carries `history: none | last-change | timeline | versions`; anything above `none` maps to the kernel audit or versioning module.
- Source: own knowledge — `UNVERIFIED`

**RD-BFU-020 — Soft delete, archive, drafts, autosave and wizards**
- Problem: Screens need trash and restore, archive, "save as draft", autosave and multi-step forms.
- Why it matters: Drafts and partial wizard steps violate `NOT NULL` constraints written for complete records. Soft delete changes uniqueness rules.
- Remedy: Per object decide: delete mode (hard, soft, archive), restore window, draft state, which fields may be empty in a draft.
- AK-Core: Data dictionary columns `delete_mode` and `draft_allowed`; the modelling review checks unique constraints against soft delete.
- Source: own knowledge — `UNVERIFIED`

**RD-BFU-021 — Per-user interface state**
- Problem: Saved views, chosen columns, favourites, recently viewed items, dismissed banners and onboarding progress must survive across devices.
- Why it matters: It is not business data, so no requirement mentions it. It is among the most common late tables.
- Remedy: Model it once, generically: a preferences store with validated keys, saved views, favourites, recents.
- AK-Core: A kernel "user state" module with these generic tables. New interface state then needs a key, not a migration.
- Source: own knowledge — `UNVERIFIED`

**RD-BFU-022 — Cardinality, manual ordering and concurrent edits**
- Problem: A form shows "add another address", a list is reordered by hand, two people edit the same record.
- Why it matters: One-to-one becomes one-to-many (new table, data move). Manual order needs a position column. Conflict handling needs a version column.
- Remedy: For every relationship ask "can there ever be more than one?" and "does order matter?". For every edit form ask "what happens on concurrent edits?".
- AK-Core: The modelling review prompt contains these three questions per relationship and per editable object.
- Source: own knowledge — `UNVERIFIED`

**RD-BFU-023 — The screen-data checklist as a gate artefact**
- Problem: The questions in RD-BFU-010 to 022 help only if they are asked for every screen and the answers are checked.
- Why it matters: A checklist answered in prose cannot block a gate.
- Remedy: One machine-readable checklist per inventory entry, about 20 questions. "Not applicable" needs a reason. Every positive answer points to a schema or contract element.
- AK-Core: `ak inventory check` (planned) fails `DATA-FREEZE` when an answer is missing or points to nothing. Each escaped data-shape finding adds or sharpens a question (RD-BFU-072).
- Source: own analysis — `UNVERIFIED`

### C. Requirements techniques that replace visual prototypes during the backend phase

**RD-BFU-024 — The text screen inventory record**
- Problem: A page list with titles does not reveal data needs. A wireframe would, but is not allowed yet.
- Why it matters: The inventory is the only place where the future UI meets the schema before the freeze.
- Remedy: One record per screen with no layout words: actor, purpose, `data_elements`, `actions`, `filters`, `sorts`, `states`, `permissions`, `notifications`, `metrics`, ordered by priority. This is the "priority guide" idea: content and functions in order of importance, no layout.
- AK-Core: Extend `PAGE-CATALOG.yaml` (Part 15) with these fields and split its creation: text fields before `DATA-FREEZE`, design fields after the backend gate.
- Source: https://alistapart.com/article/priority-guides-a-content-first-alternative-to-wireframes/ (located, not opened); `AK-CORE.md` Part 15 — `PARTIALLY_VERIFIED`

**RD-BFU-025 — Object map and its two matrices (object-oriented UX)**
- Problem: Screen-by-screen thinking misses objects and relationships that several screens share.
- Why it matters: An object map lists objects, their core content, metadata, nested objects and calls to action before any screen exists. It maps almost one to one to tables, relations and endpoints.
- Remedy: Build the object map from the PRD by collecting nouns. Then two matrices: object × object (nesting and cardinality) and role × object × action (calls to action).
- AK-Core: The object map sits between PRD and ERD. The action matrix is the first draft of the permission matrix and of the endpoint list.
- Source: https://think-company.medium.com/object-oriented-ux-part-2-a717768ac6fe ; https://uxplanet.org/object-oriented-user-experience-design-the-power-of-objects-first-design-approach-e65e07488a00 (located, not opened) — `PARTIALLY_VERIFIED`

**RD-BFU-026 — Example mapping finds rules and open questions**
- Problem: Acceptance criteria written alone miss rules and edge cases.
- Why it matters: Example mapping uses four card colours: story (yellow), rules (blue), examples (green), questions (red). "A table covered in red (question) cards tells us that we still have a lot to learn about this story." A well-sized story takes "about 25 minutes".
- Remedy: Run it per story before modelling. Rules become constraints and validations. Examples become API scenario cases. Questions go to a log.
- AK-Core: The question log must be empty, or each question explicitly deferred by the owner, before `DATA-FREEZE`. Agents can prepare the cards; the owner answers the red ones as multiple-choice questions.
- Source: https://cucumber.io/blog/example-mapping-introduction (2015-12-08; older source) — `VERIFIED`

**RD-BFU-027 — Event storming finds events, policies and decision data**
- Problem: Data models built from nouns miss what happens over time and what a person must know to decide.
- Why it matters: Walking a timeline of domain events exposes commands, actors, policies ("whenever X, then Y") and the information needed before each command. That information is a screen's data need.
- Remedy: A text event storm per journey: event list in time order, command and actor per event, policy per reaction, decision data per command.
- AK-Core: The output feeds the frozen events catalogue and the notification matrix (RD-BFU-015).
- Source: own knowledge; related post located at https://cucumber.io/blog/hiptest/how-to-use-example-mapping-event-storming (not opened) — `UNVERIFIED`

**RD-BFU-028 — CRUD and state matrices**
- Problem: Some entities have no screen that creates them, no way to delete them, or a state nobody can leave.
- Why it matters: Such gaps surface when the admin dashboard is designed, typically as "we need a screen and an endpoint for this".
- Remedy: Matrix entity × role × (create, read, list, update, delete, export). Every empty cell is either intended or a gap. Add the state matrix of RD-BFU-014.
- AK-Core: Generated from the inventory and the permission matrix; the gate report lists empty cells with their reason.
- Source: own knowledge — `UNVERIFIED`

**RD-BFU-029 — Journey-to-API scenarios (decided; mechanism)**
- Problem: A journey can pass as prose and still be impossible to run through the API.
- Why it matters: Running the journey as API calls is the closest substitute for a clickable prototype that obeys the owner's rule.
- Remedy: One scenario file per PRD journey. Each step has a seed precondition, a request and the expected response fields that the screen will use. Include the main failure branches.
- AK-Core: Scenarios live beside the contract, run in CI against seed data, and are replayed live as the client demo (RD-BFU-074).
- Source: own analysis — `UNVERIFIED`

**RD-BFU-030 — Sample payload review with the client**
- Problem: The client cannot review a schema, yet is the only one who knows that a field is missing.
- Why it matters: Realistic records are concrete enough to trigger "where is the delivery note?" without any screen.
- Remedy: Render seed records as plain-language data sheets: field, example value, meaning, who can see it. One sheet per core object and per list. No layout, no styling beyond a table.
- AK-Core: A generator from seed data and the data dictionary into the AK Default document template. Whether the client reviews them is owner question Q6.
- Source: own analysis — `UNVERIFIED`

**RD-BFU-031 — Read-model design per screen before the freeze**
- Problem: The schema is reviewed as tables. Screens consume queries.
- Why it matters: A query that cannot be written well against the tables is a schema finding. It is cheap to find before the freeze.
- Remedy: For each inventory entry name the query: inputs, outputs, filters, sort, expected rows, latency target. Run it against scaled seed data.
- AK-Core: `DATA-FREEZE` already requires access patterns checked with `EXPLAIN` on scaled data (line 1415). Add the rule that every inventory entry has at least one access pattern.
- Source: `AK-CORE.md` 12.5; the per-screen link is own analysis — `PARTIALLY_VERIFIED`

**RD-BFU-032 — Persona walkthrough by an independent agent**
- Problem: The author of the inventory cannot see what the author forgot.
- Why it matters: AK-Core has a second model available at low cost, and the writer-is-not-reviewer rule already applies.
- Remedy: A reviewer agent on a different model plays each role through each journey, using only the inventory and the draft contract. It lists every piece of information it needed and could not find.
- AK-Core: A fixed review prompt, run before `DATA-FREEZE` and again before the backend gate; output stored under `ai/reviews/`.
- Source: own analysis — `UNVERIFIED`

### D. Contract-first API design

**RD-BFU-033 — The frozen API artefact, its hashes and the client pin**
- Problem: "The API is frozen" is not checkable without a defined artefact.
- Why it matters: A hash over a raw file changes when a description is reworded. A hash that ignores descriptions lets documentation drift.
- Remedy: Freeze the generated OpenAPI file in canonical form (sorted keys, no timestamps). Keep two hashes: a shape hash (paths, schemas, parameters, status codes) and a documentation hash (descriptions, examples). Only the shape hash needs the owner.
- AK-Core: The generated client package carries the shape hash; a frontend build fails when it differs from the freeze record. The baseline already commits the generated file and fails on unreviewed diff (line 1470).
- Source: own analysis; `AK-CORE.md` 13 — `UNVERIFIED`

**RD-BFU-034 — Conventions are fixed once, for every project**
- Problem: Each project re-decides pagination, filtering, sorting, field selection and error shape.
- Why it matters: Inconsistent conventions are found when the second screen is built, and fixing them is a breaking change.
- Remedy: One kernel convention. Zalando's rule is a usable model: "MUST stick to conventional query parameters" (`q`, `sort` with `+`/`-` prefixes, `fields`, `embed`, `offset`, `cursor`, `limit`), with the cursor "an opaque pointer to a page, never to be inspected or constructed by clients".
- AK-Core: A kernel API convention document plus contract lint rules. Projects cannot override it without an ADR.
- Source: https://opensource.zalando.com/restful-api-guidelines/ (read via Context7) — `VERIFIED`

**RD-BFU-035 — Closed enums turn an additive change into a breaking one**
- Problem: A new status value is "additive" on the server and crashes a client that switches over a closed enum.
- Why it matters: Zalando requires clients to be "prepared that extensible enum return parameters may deliver new values". AIP-180 warns that "user code does not handle new values gracefully".
- Remedy: Declare response enums as extensible in the contract. Generated clients map unknown values to a fallback branch.
- AK-Core: Contract lint: every response enum is marked extensible or carries a written reason. A fixture test injects an unknown value into every enum field.
- Source: https://opensource.zalando.com/restful-api-guidelines/ ; https://google.aip.dev/180 (both read via Context7) — `VERIFIED`

**RD-BFU-036 — Clients must be tolerant readers**
- Problem: A client that validates responses strictly rejects a response that gained one field.
- Why it matters: Then no server change is additive in practice. Zalando: clients must be "tolerant with unknown fields in the payload".
- Remedy: Client-side parsing ignores unknown fields and never fails on them. Strictness belongs on the server's request validation.
- AK-Core: A lint rule bans strict object schemas (those that reject unknown keys) for responses in `libs/api-client`. A fixture test adds an unknown field to every response.
- Source: https://opensource.zalando.com/restful-api-guidelines/ (read via Context7); the Zod-specific rule is own analysis — `PARTIALLY_VERIFIED`

**RD-BFU-037 — "Additive" for an API needs a written definition**
- Problem: The baseline says "additive changes only within a version" (line 1455) and does not define it.
- Why it matters: AIP-180 gives a tested definition. Allowed: new methods, new optional request fields whose default matches earlier behaviour, new response fields. Not allowed: "New required fields must not be added to existing request messages", removal, type change, and renaming, which "is semantically equivalent to 'remove and add'". Fields the server populated "must continue to be populated".
- Remedy: Adopt this list as the kernel definition. Add from AIP-203: making an optional field required is breaking; making a required field optional is not.
- AK-Core: The definition goes into Part 13. The breaking-change tool is configured to match it.
- Source: https://google.aip.dev/180 ; https://google.aip.dev/203 (read via Context7) — `VERIFIED`

**RD-BFU-038 — Semantic changes are invisible to diff tools**
- Problem: The shape stays the same and the meaning changes: a unit, a rounding rule, a default sort, which records a list includes.
- Why it matters: The shape hash does not move, no tool reports a break, and screens show wrong data.
- Remedy: The API scenario suite with exact expected values is the semantic contract. A change to an expected value in a frozen scenario is a contract change of class C2 (RD-BFU-067).
- AK-Core: Hash the scenario expectation files as a fifth frozen artefact, or include them in the contract hash set.
- Source: own analysis (the breaking-change gate is covered in RD-R9, RD-BEV-047) — `UNVERIFIED`

**RD-BFU-039 — Events: freeze thin payloads**
- Problem: Event payloads that carry full objects change whenever the object changes.
- Why it matters: Stripe now recommends thin events for exactly this reason: "Thin event payloads don't change across API versions." The consumer fetches the object through the versioned API.
- Remedy: Default to thin events (type, identifier, reference, time). Use full snapshots only where a point-in-time view is required.
- AK-Core: Outbox event schemas live in the contracts library; the events catalogue hash is part of the freeze record. Thin is the default; a snapshot event needs a stated reason.
- Source: https://docs.stripe.com/upgrades (opened 2026-12-18) — `VERIFIED`

**RD-BFU-040 — Deprecation needs a signal and a measurement**
- Problem: Under an additive-only rule, superseded fields and endpoints stay. Nobody knows when they can go.
- Why it matters: Without usage data the contract step never happens (RD-BFU-046).
- Remedy: Mark deprecated operations with the `Deprecation` response header (RFC 9745) and `Sunset` (RFC 8594). Count calls per deprecated operation and field.
- AK-Core: The baseline already names both headers (line 1455). Add the usage counter and a deprecation register.
- Source: https://www.rfc-editor.org/rfc/rfc9745.html (located, not opened) — `PARTIALLY_VERIFIED`

**RD-BFU-041 — An API review checklist before the freeze**
- Problem: Small inconsistencies become permanent at the freeze.
- Why it matters: They are cheap before the hash and need a change request after.
- Remedy: Review points: opaque string identifiers; UTC timestamps in one format; money as minor units plus currency; null versus absent decided once; one naming style; every list paginated; error codes in one catalogue; no endpoint shaped for a single screen in the core API; every write returns the updated resource.
- AK-Core: The checklist is the fixed rubric of the independent contract review at the `API-CONTRACT` gate.
- Source: own knowledge — `UNVERIFIED`

### E. Database completeness and stability

**RD-BFU-042 — Modelling review with a fixed rubric, including names**
- Problem: A schema review without a rubric finds what the reviewer happens to notice.
- Why it matters: Under an additive-only rule a bad name is permanent, because a rename is "remove and add".
- Remedy: Rubric: key strategy; foreign keys with delete behaviour; uniqueness, including with soft delete; check constraints; nullability with a reason per column; time-zone-aware timestamps; money type; enum strategy; tenant column; names checked against the glossary.
- AK-Core: The two `DATA-FREEZE` reviews (line 1416) use this rubric. A glossary check compares table and column names with PRD terms.
- Source: own knowledge; `AK-CORE.md` 12.5 — `UNVERIFIED`

**RD-BFU-043 — Constraints are cheapest at creation**
- Problem: Constraints are left out "for now" and added when data already exists.
- Why it matters: GitLab places a new `NOT NULL` constraint in a post-deployment migration, after the application change is live, and notes that adding foreign keys "can potentially cause downtime". Under an additive-only rule a tightened constraint is not additive at all.
- Remedy: Constraint completeness is a freeze criterion. Every column states why it is nullable or not.
- AK-Core: The data dictionary has a mandatory `nullable_reason`; the drift check compares dictionary constraints with the database.
- Source: https://docs.gitlab.com/development/database/avoiding_downtime_in_migrations (opened 2026-12-18) — `VERIFIED`

**RD-BFU-044 — Indexes come from the query inventory and stay changeable**
- Problem: Indexes are guessed at modelling time, or frozen with the tables.
- Why it matters: Real filters and sorts are only known from the inventory (RD-BFU-011). GitLab states that adding an index needs no downtime when it is created concurrently.
- Remedy: Derive indexes from the access patterns. Keep index changes outside the hard freeze: they need query-plan evidence, not owner approval.
- AK-Core: Index changes are class C0 (RD-BFU-067). The structure hash excludes indexes (RD-BFU-051).
- Source: https://docs.gitlab.com/development/database/avoiding_downtime_in_migrations (opened 2026-12-18) — `VERIFIED`

**RD-BFU-045 — Seed data is a discovery tool**
- Problem: Seed data is written late and small, as test fixtures.
- Why it matters: Writing a realistic record for every state, role and locale exposes missing columns before any screen does. It also feeds the data sheets (RD-BFU-030) and the later UI preview.
- Remedy: A seed coverage matrix: every state, role, locale, an empty list, a long list, long strings, missing optional values.
- AK-Core: `DATA-FREEZE` already loads seed and demo data (line 1415). Add the coverage matrix as a check.
- Source: own analysis; `AK-CORE.md` 12.5 — `UNVERIFIED`

**RD-BFU-046 — Parallel change, and the debt of an unfinished contract phase**
- Problem: A late breaking change is made in one step, or the old structure is never removed.
- Why it matters: Parallel change has three phases: expand ("augment the interface to support both the old and the new versions"), migrate, contract. The source warns: "If the contract phase is not executed you might end up in a worse state than you started." An additive-only rule keeps AK-Core in the expand state.
- Remedy: Every superseded column or endpoint gets an entry in a contract-debt register with an owner and a planned removal window.
- AK-Core: The baseline already prescribes expand → migrate → contract (line 1423). Add the register; when the contract step runs is owner question Q13.
- Source: https://www.martinfowler.com/bliki/ParallelChange.html (Danilo Sato, 2014-05-13; older source) — `VERIFIED`

**RD-BFU-047 — "Additive" for the database: a list, and the traps inside it**
- Problem: "Additive-only" is decided, yet not defined.
- Why it matters: pgroll's start phase is a working definition: "creating new tables, adding new columns, and creating new indexes". Some additions still break running code: a new `NOT NULL` column without a default, a new unique or check constraint, a new foreign key on existing rows, a changed default, a new trigger.
- Remedy: Strict list. Additive: new table; new nullable column or column with a default; new index; new view. Not additive: any removal, rename, type change, tightened or new constraint on existing columns, changed default, changed meaning.
- AK-Core: The list goes into Part 12.6 and the migration linter profile. The strictness is owner question Q3.
- Source: https://github.com/xataio/pgroll (docs/concepts.md, read via Context7); the trap list is own knowledge — `PARTIALLY_VERIFIED`

**RD-BFU-048 — Backfills are jobs, not migrations**
- Problem: A new column needs values for existing rows, and the update is put inside the schema migration.
- Why it matters: On large tables this holds locks and cannot resume. GitLab uses batched background migrations for large tables and spreads them over several releases.
- Remedy: Separate the schema step from the data step. The data step is batched, idempotent, resumable and throttled, and reports progress.
- AK-Core: A kernel backfill job template on the existing queue, with a progress table. Every change request that adds a column for existing rows names its backfill.
- Source: https://docs.gitlab.com/development/database/avoiding_downtime_in_migrations (opened 2026-12-18) — `VERIFIED`

**RD-BFU-049 — Versioned schema views can serve old and new shapes together**
- Problem: A late change breaks the frontend build that still expects the old shape.
- Why it matters: pgroll keeps "multiple versions of the database schema side-by-side" by creating a schema of views per migration. Old and new clients each use their version until `complete` removes the old one. It warns that the real schema "should never be used directly by the client".
- Remedy: Consider it for the post-launch period, when two application versions run at once during a gradual switch.
- AK-Core: Spike and ADR before adoption: compatibility with TypeORM 1.x was not verified. RD-R9 and RD-R17 mention pgroll for deployment; this item adds the freeze use.
- Source: https://github.com/xataio/pgroll (README, docs/concepts.md, docs/cli/complete.mdx, read via Context7) — `VERIFIED`

**RD-BFU-050 — What "frozen" allows and what it forbids**
- Problem: A freeze that forbids everything blocks performance work. A freeze with unwritten exceptions is no freeze.
- Why it matters: The team needs to know which changes need the owner.
- Remedy: Allowed without the owner (evidence and review only): indexes, views, materialized views, comments, statistics and storage settings. Owner approval and additive-only: new tables and columns. Forbidden unless a breaking-change exception is approved: removal, rename, type change, tightened constraints, changed meaning.
- AK-Core: A table in Part 12.6, mirrored by the change classes (RD-BFU-067) and the linter profile.
- Source: own analysis — `UNVERIFIED`

**RD-BFU-051 — The schema hash: what exactly is hashed, and the post-freeze lint**
- Problem: A hash of a raw schema dump changes with tool versions. A hash of the migration folder changes when an index is added.
- Why it matters: Atlas is prior art for folder integrity: its `atlas.sum` file holds a SHA-256 over file names and contents, and commands refuse a stale sum ("checksum mismatch"). Its linter classes changes as destructive (`DS*`), backward-incompatible (`BC*`) and data-dependent (`MF*`).
- Remedy: Two hashes. A structure hash over a canonical catalogue query (tables, columns, types, constraints; no indexes or views). A migration-folder hash for integrity. After the gate, any destructive or incompatible lint finding fails unless the migration names an approved change request.
- AK-Core: `DATA-FREEZE.md` records both hashes. The existing migration linter (RD-R9: Squawk) gets a post-freeze profile.
- Source: https://github.com/ariga/atlas (sql/migrate/dir.go and lint reference, read via Context7); the two-hash design is own analysis — `PARTIALLY_VERIFIED`

**RD-BFU-052 — Planned extension points, with limits**
- Problem: Some attributes are unknown until the client uses the product.
- Why it matters: A JSON attributes column absorbs them without a migration. Unchecked, it becomes a second, unreviewed schema and a way around the freeze.
- Remedy: Allow an extension column only on entities named in the TRD. Keys are validated by a schema. No filtering or sorting on a key unless it is indexed. A key that gains a rule or a report is promoted to a real column by change request.
- AK-Core: Extension keys live in the contracts library and are reviewed like columns. Whether this is allowed at all is owner question Q14.
- Source: own knowledge — `UNVERIFIED`

**RD-BFU-053 — Before launch and after launch are different freezes**
- Problem: Zero-downtime procedures are applied when there is no production data yet.
- Why it matters: Before the first release, a schema change costs rework in code, tests, contract and clients. It does not risk data or downtime. After launch it risks both.
- Remedy: Keep additive-only as decided. Plan one clean-up window before go-live in which superseded columns are removed in a single reviewed migration, while there is still no production data.
- AK-Core: The freeze record carries a `phase: pre-launch | live` field. The linter profile and the approval path read it.
- Source: own analysis — `UNVERIFIED`

### F. Read models, views and BFF layers as shock absorbers

**RD-BFU-054 — Never expose tables**
- Problem: Endpoints that return entities make every screen depend on table structure.
- Why it matters: PostgREST's guidance says it directly: "It is recommended that you don't expose tables on your API schema." Views and functions hide internals, so internals can change while the API stays compatible.
- Remedy: Every endpoint returns a response type defined in the contract, never an entity.
- AK-Core: A lint rule forbids entity classes in controller signatures. The contract types are the only response types.
- Source: https://docs.postgrest.org/en/v14/explanations/schema_isolation.html (opened 2026-12-18) — `VERIFIED`

**RD-BFU-055 — A read layer per screen, with field selection**
- Problem: A new UI need is solved by adding a column, because there is no other place to put it.
- Why it matters: Most presentation-driven needs are a different combination of existing data.
- Remedy: Query handlers and read types in a read sub-module per module. New UI needs land there first. Offer `fields` for partial responses; restrict `embed` to a declared list, since Zalando notes that "implementing `embed` correctly is difficult".
- AK-Core: Read-layer changes are class C0 or C1 (RD-BFU-067). Whether the read layer is frozen at all is owner question Q2.
- Source: https://opensource.zalando.com/restful-api-guidelines/ (read via Context7) for `fields` and `embed`; the read-layer rule is own analysis — `PARTIALLY_VERIFIED`

**RD-BFU-056 — A BFF per client type, inside the modular monolith**
- Problem: One general API serves web, admin and mobile, whose needs differ. Each client pushes the core API towards its screens.
- Why it matters: The Backends for Frontends pattern gives each client type its own thin backend, so client-specific shaping stays out of core services. Known costs are duplication and business logic leaking into the layer.
- Remedy: Three thin experience libraries (web, admin, mobile) that compose module facades. They own no tables and hold no business rules.
- AK-Core: Nx module boundary rules allow experience libraries to import facades and read ports only. Core modules may not import them.
- Source: https://learn.microsoft.com/en-us/azure/architecture/patterns/backends-for-frontends ; https://samnewman.io/patterns/architectural/bff/ (located, not opened) — `PARTIALLY_VERIFIED`

**RD-BFU-057 — Capability flags and derived fields belong in read models**
- Problem: The UI re-implements "may this user approve?" and "is this overdue?" from raw fields.
- Why it matters: Rules drift between server and clients. New buttons then seem to need new columns.
- Remedy: Read types carry computed values: `can_edit`, `can_approve`, `is_overdue`, display names, counts.
- AK-Core: The inventory's `actions[]` per screen map to capability flags in the read type. The field-coverage check (RD-BFU-061) verifies this.
- Source: own analysis — `UNVERIFIED`

**RD-BFU-058 — Views and materialized views after the freeze**
- Problem: Views are either banned by the freeze or added without rules.
- Why it matters: A view can absorb a UI need without touching tables. A materialized view adds staleness, and a view on a column makes later changes to that column harder.
- Remedy: Views are allowed after the freeze as class C0. Each has an owner module, lives in migrations, and a materialized view states its refresh job and maximum staleness.
- AK-Core: The baseline already uses materialized views for heavy queries (line 1149) and requires a consistency statement per read model (line 1346). Add views to the allowed list in 12.6.
- Source: own knowledge; `AK-CORE.md` lines 1149, 1346 — `UNVERIFIED`

**RD-BFU-059 — Shock absorbers have a limit, so measure it**
- Problem: A read model cannot show data that was never captured.
- Why it matters: If most UI-phase findings still need a column, the pre-freeze discovery failed. A read layer hides that for a while.
- Remedy: Track, per project, how many data-shape findings were absorbed by the read layer and how many needed a schema change.
- AK-Core: Two counters in the project record. The ratio appears in the closure report and feeds the checklist review (RD-BFU-072).
- Source: own analysis — `UNVERIFIED`

### G. Proof of completeness before the gate

**RD-BFU-060 — The traceability matrix needs a screen dimension and both directions**
- Problem: The decided matrix links requirement → endpoint, table, test. It does not show whether a screen can be built.
- Why it matters: A requirement can be fully traced while a screen that serves it lacks a field. Safety-critical practice requires traceability in both directions.
- Remedy: Chain: requirement → journey → inventory entry → operation → read type → tables and columns → passing test. Reverse check: no operation, table or column without a requirement or inventory entry.
- AK-Core: Extend `TRACEABILITY.md` generation with the inventory. RD-R9 covers the weakness of matching tests by name only (RD-BEV-044) and reverse traceability (RD-BEV-049).
- Source: https://swehb.nasa.gov/display/SWEHBVB/SWE-052+-+Bidirectional+Traceability+Between+Higher+Level+Requirements+and+Software+Requirements (located, not opened) — `PARTIALLY_VERIFIED`

**RD-BFU-061 — Field-level coverage check: inventory against the frozen contract**
- Problem: "The inventory was matched against the API" is a statement, not a check.
- Why it matters: This is the main safeguard of the whole rule. If it is manual, it will be partial.
- Remedy: Every `data_element` of every inventory entry resolves to a field path in a response schema. Every `action` resolves to an operation. Every `filter` and `sort` resolves to a declared parameter.
- AK-Core: A validator that fails the gate on any unresolved reference and prints coverage per screen. The mapping file is hashed with the freeze record.
- Source: own analysis — `UNVERIFIED`

**RD-BFU-062 — "Paper integration" audit by an independent reviewer**
- Problem: An API can contain every field and still be the wrong shape: ten calls per screen, lists that need one call per row.
- Why it matters: This is the main technical risk of building the backend with no consumer.
- Remedy: A reviewer on a different model receives the inventory, the contract and a demo account, and writes the call sequence for each screen. It flags screens above a call limit, per-row calls, and missing fields, filters or sorts.
- AK-Core: A mandatory review before the backend gate with a fixed rubric and a call-count limit per screen, set by ADR.
- Source: own analysis — `UNVERIFIED`

**RD-BFU-063 — Headless consumer tests: build each screen's view-model without a UI**
- Problem: Paper analysis can miss what only running code finds.
- Why it matters: A function that uses the generated client to assemble the data one screen needs, against seeded data, is a real consumer. It renders nothing.
- Remedy: One test per inventory entry that calls the API through the generated client and asserts the assembled data and the number of calls.
- AK-Core: These tests would be the first user of the generated client. Whether this counts as "UI code" under the owner's rule is owner question Q10.
- Source: own analysis — `UNVERIFIED`

**RD-BFU-064 — Permission matrix tests generated from the frozen matrix**
- Problem: The permission matrix is frozen as a document while the tests check a hand-picked subset.
- Why it matters: A missing permission case found on the admin screen is a contract change after the freeze.
- Remedy: Generate one test per role × operation × scope from the matrix, including the field level (RD-BFU-016). An operation absent from the matrix fails the suite.
- AK-Core: The matrix is a machine-readable file; its hash is one of the four. RD-R9 covers object-level authorisation testing.
- Source: own analysis — `UNVERIFIED`

**RD-BFU-065 — Performance baseline for every list and aggregate**
- Problem: Lists are fast on small seed data and slow on real volumes.
- Why it matters: The fix for a slow list is often a denormalised column or a rollup table, which is a schema change.
- Remedy: Before the gate, measure every list and aggregate operation on scaled seed data and store the result and the query plan.
- AK-Core: `DATA-FREEZE` already checks access patterns on data scaled ×100 (line 1415). Repeat at the backend gate through the API and store the baseline as evidence. RD-R20 covers performance budgets.
- Source: own analysis; `AK-CORE.md` 12.5 — `UNVERIFIED`

**RD-BFU-066 — One evidence pack for the gate**
- Problem: The owner approves the gate from scattered reports.
- Why it matters: The gate is the point of no cheap return. The owner must see what is proven and what is not.
- Remedy: One pack: the four hashes; traceability at 100%; inventory coverage per screen; journey scenario results; permission test results; performance baseline; audit findings; question log at zero; open change requests at zero; known limitations.
- AK-Core: Generated into the phase summary (2.4). The same pack, without internal detail, is the client's evidence report (RD-BFU-074).
- Source: own analysis; `AK-CORE.md` 2.4 — `UNVERIFIED`

### H. Late change handling

**RD-BFU-067 — Four change classes with a decider for each**
- Problem: One heavy process for every change invites bypasses. One light process defeats the freeze.
- Why it matters: The class decides cost and speed. It must be assigned by rule, not by the requester.
- Remedy: C0, no contract impact (index, view, read-layer internals): evidence and review. C1, additive (new nullable column, table, optional field, endpoint): change request and owner approval for schema. C2, behavioural (same shape, new meaning): owner approval and scenario update. C3, breaking or destructive: owner approval, parallel change plan, client notice. Security and legal emergencies keep their class and get an expedited owner decision; nothing skips the record.
- AK-Core: The class is computed from the diff (contract diff, linter, scenario diff). A reviewer may raise it, never lower it.
- Source: own analysis — `UNVERIFIED`

**RD-BFU-068 — Impact analysis generated from the traceability graph**
- Problem: The requester of a change lists the impact from memory.
- Why it matters: The missed item is the one that breaks.
- Remedy: Given a column or field, walk the graph of RD-BFU-060: operations, read types, inventory entries, tests, events, permissions, clients. Add row count and backfill time for data.
- AK-Core: `ak impact <element>` (planned) fills the impact section of the change request. The owner sees the affected screens and tests before deciding.
- Source: own analysis — `UNVERIFIED`

**RD-BFU-069 — Rotating the frozen hashes**
- Problem: After an approved change the old hash is wrong, and a silent update removes the audit trail.
- Why it matters: The hash is the proof that frontend and backend agree.
- Remedy: A freeze record is append-only. Each rotation stores: previous hash, new hash, change request ID, class, contract and structure diff, approver, date. Clients regenerate from the new hash only.
- AK-Core: Only the gate tooling writes the record, from an approved change request. Agents cannot edit it by hand.
- Source: own analysis — `UNVERIFIED`

**RD-BFU-070 — Batch late changes into windows**
- Problem: Schema changes arrive one by one during UI work.
- Why it matters: Each one regenerates clients, reruns suites and interrupts the frontend.
- Remedy: Collect C1 to C3 requests and apply them in a fixed window, for example weekly, as one rotation.
- AK-Core: The change request has a `window` field. The frontend plan lists rotation points.
- Source: own analysis — `UNVERIFIED`

**RD-BFU-071 — Measure the real cost of change per phase**
- Problem: The literature disagrees (RD-BFU-001, RD-BFU-002), and AK-Core works with agents, which changes the cost of rework.
- Why it matters: The owner's rule trades calendar time for fewer late changes. Only AK-Core's own data can show whether the trade pays.
- Remedy: Record per change request: the phase where it was found, its class, agent turns, elapsed time, files and tests touched.
- AK-Core: Fields in the change request schema; a table in the project closure report.
- Source: own analysis; motivated by https://ar5iv.arxiv.org/html/1609.04886 — `UNVERIFIED`

**RD-BFU-072 — A threshold of escaped findings triggers a process review**
- Problem: Late schema changes are handled one at a time and nobody asks why discovery missed them.
- Why it matters: Each escaped data-shape finding is a gap in the checklist of section B.
- Remedy: Every post-gate schema change names the checklist question that should have caught it, or proposes a new one. Past a set number per project, a process review runs before work continues.
- AK-Core: A counter in the project record. The number is owner question Q5.
- Source: own analysis — `UNVERIFIED`

**RD-BFU-073 — Tag the origin of every late change, and watch for bypasses**
- Problem: A change the client asked for and a change AK-Core missed look the same in the log. Under pressure, changes are hidden: a field reused for a new meaning, data put into a JSON column, a write added to the read layer.
- Why it matters: Client-originated changes are billable scope (D-RD-054). Missed discoveries are a process cost. Hidden changes break the freeze without moving a hash.
- Remedy: Origin tag on every change request: `client-scope`, `discovery-miss`, `defect`, `regulatory`. Review rules against field reuse and undeclared JSON keys.
- AK-Core: Origin is a required field. The reviewer rubric lists the three bypass patterns.
- Source: own analysis; `docs/research/AK-CORE-RD.md` D-RD-054 — `UNVERIFIED`

### I. Risks of the serial order, and mitigations that obey the rule

**RD-BFU-074 — The client sees nothing for weeks**
- Problem: During the backend phase there is no screen to show.
- Why it matters: Silence reduces trust and delays the client's own corrections.
- Remedy: Show proof that is not UI: a weekly evidence report in plain language; the journeys replayed as API scenarios; hosted API documentation with demo accounts; the data sheets of RD-BFU-030.
- AK-Core: A client-facing evidence report generated from the gate pack. What the client may see is owner question Q11.
- Source: own analysis — `UNVERIFIED`

**RD-BFU-075 — Hosted API documentation with demo accounts needs its own safety rules**
- Problem: A demo environment for the client is a public system built before the security phase.
- Why it matters: Real data in a demo, shared passwords or an open sign-up are incidents before launch.
- Remedy: Synthetic seed data only; an isolated environment and database; accounts per person with expiry; rate limits; no indexing by search engines; no production secrets; shut down at the gate.
- AK-Core: A `demo` environment profile with these defaults. RD-R9 lists hosted interactive documentation among generated artefacts; RD-R12 covers preview protection for the later UI.
- Source: own analysis — `UNVERIFIED`

**RD-BFU-076 — A signature on text is weaker than a signature on screens**
- Problem: Clients sign a text inventory without picturing the product.
- Why it matters: The sign-off then gives contractual cover and no real validation. The misunderstanding returns at design approval.
- Remedy: A guided walkthrough per journey: read the inventory steps aloud, the client restates each in their own words, differences are logged. Sign the journey list and the data sheets together.
- AK-Core: Sign-off stored as hashed evidence (D-RD-053). Who signs is owner question Q4.
- Source: own analysis; `docs/research/AK-CORE-RD.md` D-RD-053 — `UNVERIFIED`

**RD-BFU-077 — Usability problems are found late**
- Problem: Too many steps, a confusing flow or an overloaded form are seen only when screens exist.
- Why it matters: Most fixes are presentation changes. Some need data: a default value, a remembered choice, a combined step.
- Remedy: Reduce the risk in text: count steps and required fields per task in the inventory; reuse proven page families from AK Default; keep the generic user-state tables of RD-BFU-021. Define the exception path in advance.
- AK-Core: A usability finding first goes to the UI and read layer; only if that fails does it become a change request. The path is owner question Q8.
- Source: own analysis — `UNVERIFIED`

**RD-BFU-078 — "Finish everything" invites speculative schema**
- Problem: Tables and columns are added "in case the UI needs them".
- Why it matters: Unused structure is permanent under an additive-only rule and widens the attack and maintenance surface.
- Remedy: Reverse traceability (RD-BFU-060): nothing without a requirement or an inventory entry. Freeze per release, so later releases model later.
- AK-Core: The reverse check blocks `DATA-FREEZE`. Freeze granularity is owner question Q7.
- Source: own analysis — `UNVERIFIED`

**RD-BFU-079 — The serial order costs calendar time**
- Problem: Design cannot overlap backend build, so the same work takes longer on the calendar than the baseline's parallel track.
- Why it matters: Proposals priced and scheduled on the old model will be late.
- Remedy: Use the backend phase for all text preparation, so design starts the day the gate passes: inventory, content, platform master prompts and page prompts ready. State the serial schedule in the proposal.
- AK-Core: The proposal template and plan generator use the serial model. The page-map prompt text is a deliverable of the backend phase, with visual production locked until the gate.
- Source: own analysis — `UNVERIFIED`

---

## Top 10 takeaways for AK-Core

1. The owner's rule is justified by structure, not by a cost curve: stored data, a published contract, shipped mobile builds and approved screens are hard to reverse (RD-BFU-004). The general "later is far dearer" claim is disputed (RD-BFU-002, RD-BFU-003).
2. The specification still starts design at `DATA_FROZEN` and allows client demo prototypes at any time. Five conflicts must be resolved by change request before agents run (RD-BFU-008).
3. Separate data-shape discoveries from presentation discoveries. The serial order is safe only if the first kind is found from text (RD-BFU-006).
4. The text screen inventory must be field-level and machine-checked against the frozen contract: every data element, action, filter and sort resolves to a contract element (RD-BFU-024, RD-BFU-061).
5. A fixed screen-data checklist (lists, totals, aggregates, states, notifications, field permissions, files, localisation, history, drafts, per-user state, cardinality) is the discovery engine. Each escaped finding improves it (RD-BFU-010 to 023, RD-BFU-072).
6. Put a read layer and thin experience (BFF) libraries between screens and core tables, and never return entities. UI needs then land in a layer that is cheap to change (RD-BFU-054 to 057).
7. Define "additive" in writing for both API and database, and make clients tolerant readers with extensible enums. Otherwise additive changes still break clients (RD-BFU-035, RD-BFU-036, RD-BFU-037, RD-BFU-047).
8. Use two freeze levels: a baseline at `DATA-FREEZE` that backend build can still correct under review, and the hard freeze with four hashes at the backend gate (RD-BFU-007, RD-BFU-051, RD-BFU-069).
9. Prove the API from the consumer's side before the gate with a paper integration audit and, if allowed, headless view-model tests. This answers the "wrong API shape" risk (RD-BFU-062, RD-BFU-063).
10. Classify late changes (C0 to C3), generate the impact analysis, batch rotations and record cost per change. AK-Core then learns from its own data whether the serial order pays (RD-BFU-067 to 072).

---

## Owner questions

Each question concerns a decision that is not yet taken. The recommended option is first.

**Q1. How deep is the text screen inventory?**
- A (recommended). Field level for every screen: data elements, actions, filters, sorts, states, permissions, notifications, metrics.
- B. Field level for the screens of core journeys; screen level (title, purpose, main actions) for the rest.
- C. Screen level for all screens.
- Reason: Only field-level entries can be checked by machine against the contract, and that check is what makes the serial order safe.

**Q2. May the read-model and BFF layer change after the freeze?**
- A (recommended). Yes. It is outside the hard freeze: changes need tests and an independent review, and the core contract and tables stay frozen.
- B. Additive changes only, without owner approval.
- C. No. It is frozen with the rest and every change needs the owner.
- Reason: The layer exists to absorb UI needs; freezing it removes the shock absorber and sends every need to the schema.

**Q3. What counts as "additive" for the database?**
- A (recommended). Strict: a new table, a new nullable column or one with a default, a new index, a new view. New or tightened constraints on existing columns, changed defaults and changed meaning are not additive.
- B. Broad: anything that removes or renames nothing.
- C. The reviewer decides case by case.
- Reason: Constraints and defaults added later can break running code and existing rows even though nothing was removed.

**Q4. Who signs the text screen inventory?**
- A (recommended). The client signs the journey list and the data sheets; the owner signs the field-level inventory.
- B. The client signs the complete field-level inventory.
- C. The owner alone signs; the client is not asked.
- Reason: A client can validate journeys and example records, while a field-level file is too technical for a meaningful client signature.

**Q5. How many post-gate schema changes in one project trigger a process review?**
- A (recommended). Three, or two caused by the same checklist question.
- B. Five.
- C. No threshold; each change gets a root-cause note only.
- Reason: A low threshold forces the discovery checklist to improve while the project can still benefit.

**Q6. Does the client review sample payloads?**
- A (recommended). Yes, as plain-language data sheets (tables with example values) for core objects and lists.
- B. Yes, as raw JSON in the hosted API documentation.
- C. No; only the owner reviews payloads.
- Reason: Realistic records make a client notice a missing field without any screen, and tables are readable where JSON is not.

**Q7. What is the granularity of the freeze?**
- A (recommended). Per release: the first release is modelled and frozen completely; later releases add their own additive freeze.
- B. The whole product once, before any UI.
- C. Per module, with UI allowed for a module once it is frozen.
- Reason: A per-release freeze keeps the rule for each release and avoids modelling features that may never be built; option C would bring back partial parallel work.

**Q8. What is the exception path when the UI phase finds a usability problem that needs data?**
- A (recommended). Solve it in the UI and read layer first; if that is impossible, file a change request for the weekly window.
- B. Defer every data need to the next release.
- C. The owner decides each case at once, outside any window.
- Reason: Most usability fixes need no new data, and a weekly window limits interruption without blocking a real fix.

**Q9. Who approves schema changes between `DATA-FREEZE` and the backend gate?**
- A (recommended). An independent review approves; the owner sees all changes in the gate summary. Owner approval starts at the backend gate.
- B. The owner approves every schema change from `DATA-FREEZE` on.
- C. No control until the backend gate.
- Reason: Backend build legitimately corrects the model, and an owner stop for each correction would stall unattended runs.

**Q10. Are headless view-model tests allowed during the backend phase?**
- A (recommended). Yes. They are TypeScript consumer tests with no rendering and no styling, kept in the backend test suite.
- B. No. Only the paper integration audit is allowed before the gate.
- C. Yes, but only for the screens of core journeys.
- Reason: They are the strongest check against a wrong API shape and show nothing visual, yet they are frontend-side code, so the owner should rule on it.

**Q11. What may the client see during the backend phase?**
- A (recommended). A weekly evidence report, the data sheets, hosted API documentation with demo accounts, and a live replay of the journeys as API scenarios.
- B. The evidence report and data sheets only.
- C. Nothing until the first UI.
- Reason: None of these is a UI, and visible proof keeps trust and brings the client's corrections forward.

**Q12. What happens to the rule that allows static demo prototypes at any time (`AK-CORE.md` 2.2, BR-02 exception)?**
- A (recommended). Remove it for delivery. Before a contract is signed, only the generic AK Default showcase may be shown, never project-specific screens.
- B. Remove it completely, including before the sale.
- C. Keep it for the proposal stage with project-specific mock screens.
- Reason: A generic showcase supports the sale without creating a project screen that the client could treat as approved.

**Q13. When are superseded columns and endpoints removed (the contract step)?**
- A (recommended). In one reviewed clean-up window before go-live, then in planned windows per release.
- B. Never before version 1.0 of the product is live and stable.
- C. As soon as no code uses them.
- Reason: Before go-live there is no production data, so one clean-up is cheap and prevents permanent clutter.

**Q14. Are JSON extension columns allowed as an escape valve?**
- A (recommended). Only on entities named in the TRD, with validated keys and promotion to a real column by change request.
- B. Forbidden everywhere.
- C. Allowed on any entity.
- Reason: A bounded extension point absorbs unknown attributes without becoming a way around the freeze.

---

## Source list

Opened (WebFetch):

- [S01] Danilo Sato, "ParallelChange", martinfowler.com, 2014-05-13 — https://www.martinfowler.com/bliki/ParallelChange.html
- [S02] GitLab Docs, "Avoiding downtime in migrations" (living document, opened 2026-12-18) — https://docs.gitlab.com/development/database/avoiding_downtime_in_migrations
- [S03] PostgREST v14, "Schema Isolation" — https://docs.postgrest.org/en/v14/explanations/schema_isolation.html
- [S04] Stripe Docs, "Upgrade your integration" (opened 2026-12-18; reached by redirect from https://stripe.com/docs/upgrades) — https://docs.stripe.com/upgrades
- [S05] Menzies, Nichols, Shull, Layman, "Are Delayed Issues Harder to Resolve? Revisiting Cost-to-Fix of Defects throughout the Lifecycle", arXiv 1609.04886, 2016 — https://ar5iv.arxiv.org/html/1609.04886
- [S06] Stecklein et al., "Error Cost Escalation Through the Project Life Cycle", NASA, INCOSE 2004 — https://ntrs.nasa.gov/citations/20100036670
- [S07] Cucumber blog, "Introducing Example Mapping", 2015-12-08 — https://cucumber.io/blog/example-mapping-introduction

Read through Context7 (documentation or repository text):

- [S08] Zalando RESTful API and Event Guidelines — https://opensource.zalando.com/restful-api-guidelines/
- [S09] pgroll (README, docs/concepts.md, docs/cli/complete.mdx) — https://github.com/xataio/pgroll
- [S10] Atlas (sql/migrate/dir.go; lint and versioned-workflow references) — https://github.com/ariga/atlas
- [S11] Google API Improvement Proposals, AIP-180 and AIP-203 — https://google.aip.dev/180 ; https://google.aip.dev/203

Located by search, not opened (claims at most `PARTIALLY_VERIFIED`):

- [S12] https://techwell.com/2013/10/what-does-it-really-cost-fix-software-defect
- [S13] https://www.mountaingoatsoftware.com/blog/the-cost-of-change-curve-is-outdated
- [S14] https://leanpub.com/leprechauns
- [S15] https://think-company.medium.com/object-oriented-ux-part-2-a717768ac6fe
- [S16] https://uxplanet.org/object-oriented-user-experience-design-the-power-of-objects-first-design-approach-e65e07488a00
- [S17] https://dev.to/ebuckley/screens-first-data-model-second-en8
- [S18] https://dev.to/vadym_info_polus/why-i-stopped-building-uis-first-and-started-with-the-api-a2o
- [S19] https://alistapart.com/article/priority-guides-a-content-first-alternative-to-wireframes/
- [S20] https://learn.microsoft.com/en-us/azure/architecture/patterns/backends-for-frontends
- [S21] https://samnewman.io/patterns/architectural/bff/
- [S22] https://swehb.nasa.gov/display/SWEHBVB/SWE-052+-+Bidirectional+Traceability+Between+Higher+Level+Requirements+and+Software+Requirements
- [S23] https://www.rfc-editor.org/rfc/rfc9745.html
- [S24] https://arxiv.org/pdf/1807.07662
- [S25] https://studenttheses.uu.nl/handle/20.500.12932/47972
- [S26] https://cucumber.io/blog/hiptest/how-to-use-example-mapping-event-storming
- [S27] https://docs.cloud.google.com/architecture/devops

Located and not used for any claim (possible follow-up reading): https://blog.thepete.net/blog/2023/12/05/expand/contract-making-a-breaking-change-without-a-big-bang/ ; https://planetscale.com/blog/backward-compatible-databases-changes ; https://devblogs.microsoft.com/azure-sql/schema-change/ ; https://www.postman.com/state-of-api/2025/ ; https://dev.to/dileeparanawake/surface-first-schema-design-ekp ; https://openpracticelibrary.com/practice/expand-and-contract-pattern/

AK-Core internal references: `AK-CORE.md` lines 182, 230, 272, 284, 285, 1149, 1312, 1346, 1408–1425, 1455, 1470, 1472, 1845, 2761, 3237; `docs/research/AK-CORE-RD.md` D-RD-053, D-RD-054.

