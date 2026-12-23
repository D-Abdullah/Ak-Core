# RD-R7 — Foundational Documents and Spec-Driven Development with AI Agents

| Field | Value |
|---|---|
| Date | 2026-12-18 |
| Status | `RESEARCH (non-normative)` |
| Round | 2 (builds on RD-R1…R5; does not repeat them) |
| ID prefix | `RD-DOC-001` … `RD-DOC-078` |
| Author | Research subagent (Claude), for the AK-Core Orchestrator |

## 1. Scope, method, limitations

**Scope.** What a best-in-class BRS, PRD, SRS and TRD contain in 2026; how a document is closed; requirement
failure modes; the state of spec-driven development (SDD) tooling in 2025–2026 and its reported problems; how to
write specifications that coding agents implement correctly; ADR practice and the decision questions to ask the
owner up front; and how approved documents become a task graph for unattended agents.

**Out of scope (owned by other rounds).** Agent runtime safety, permission modes, context engineering and
multi-agent failure taxonomies (RD-R4, RD-R5); page map and design prompts; deployment and go-to-market.
RD-R5 items `RD-AIW-039…068` already cover the Böckeler criticisms of SDD tools, optional clarification, vague
words, scope creep and flat task lists. This catalog cross-references them and adds only new material.

**Method.**
1. Spec mapping with `grep`/`sed` on `AK-CORE.md`, `AK-CORE-SRS.md`, `docs/research/AK-CORE-RD.md` and the RD-R3…R5
   catalogs, to learn what AK-Core already says (Parts 5, 6, 7, Appendix A and D) and avoid duplicates.
2. Web research inside the budget: **18 WebSearch calls** and **8 WebFetch calls** (both limits fully used).
3. Synthesis. The "Best remedy" and "AK-Core implication" columns are the author's synthesis. The confidence
   label applies to the factual claim in the "Problem" and "Why it matters" columns.

**Confidence labels.**
- `VERIFIED`: the source was opened in this session and supports the claim.
- `PARTIALLY_VERIFIED`: the source was only located (title and URL in search results), or it supports part of
  the claim; the rest is from the author's knowledge.
- `UNVERIFIED`: from the author's knowledge; no source opened.

**Label counts.** 78 items: 18 `VERIFIED`, 15 `PARTIALLY_VERIFIED`, 45 `UNVERIFIED`.

**Limitations (read before relying on an item).**
- The search tool returned titles and URLs only, with no text snippets. Every "located" source is therefore
  `PARTIALLY_VERIFIED` at best. Only eight pages were read (S1–S8).
- Several fetches were served from stored copies (dates in the source table). Tool behaviour may have changed.
- S5 and S8 were read at abstract level only. Per-model numbers and breakdowns were not read.
- Not opened, so not verified: the text of ISO/IEC/IEEE 29148:2018 and ISO/IEC 25010:2023 (paid standards), the
  INCOSE Guide to Writing Requirements, the primary EARS paper, the Addy Osmani and GitHub Blog articles, every
  BMAD experience report, the INNOQ and Marmelab articles, and the arXiv SDD papers S11–S14. Statements about
  them come from the author's knowledge and carry the matching label.
- No statistics are quoted from unopened sources. Numbers appear only for S1–S8.
- Practices described as "author's proposal" have no external validation; they need a pilot before adoption.

## 2. Source key

| Key | Source | Date | Access |
|---|---|---|---|
| S1 | B. Böckeler, "Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl" — https://www.martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html | 2025-10-15 | Fetched |
| S2 | C. Eberhardt (Scott Logic), "Putting Spec Kit through its paces: radical idea or reinvented waterfall?" — https://blog.scottlogic.com/2025/11/26/putting-spec-kit-through-its-paces-radical-idea-or-reinvented-waterfall.html | 2025-11-26 | Fetched |
| S3 | Kiro docs, "Correctness" (property-based testing from specs) — https://kiro.dev/docs/specs/correctness/ | undated; read 2026-12-18 | Fetched |
| S4 | OpenSpec README — https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/README.md | stored copy 2026-11-05 | Fetched |
| S5 | Gloaguen et al., "Evaluating AGENTS.md: Are Repository-Level Context Files Helpful for Coding Agents?" — https://arxiv.org/abs/2602.11988 | v1 2026-02-12, v3 2026-09-29 | Fetched (abstract) |
| S6 | MADR home page (MADR 4.0.0) — https://adr.github.io/madr | release 2024-09-17 | Fetched |
| S7 | GitHub Spec Kit reference, "Agentic SDD" — https://github.github.com/spec-kit/reference/agentic-sdd.html | stored copy 2026-10-15 | Fetched |
| S8 | Vijayvargiya et al., "Ambig-SWE: Interactive Agents to Overcome Underspecificity in Software Engineering" — https://arxiv.org/abs/2502.13069v3 | 2025-02-18, v3 2026-02-21 | Fetched (abstract) |
| S9 | Marmelab, "Spec-Driven Development: The Waterfall Strikes Back" — https://marmelab.com/blog/2025/11/12/spec-driven-development-waterfall-strikes-back | 2025-11-12 | Located |
| S10 | Thoughtworks Technology Radar, "Spec-driven development" — https://www.thoughtworks.com/en-ca/radar/techniques/spec-driven-development | date not checked | Located |
| S11 | "Spec-Driven Development as Prescribed and as Practiced" — https://arxiv.org/pdf/2608.25202 | 2026 | Located |
| S12 | "The Spec Growth Engine: Spec-Anchored, Code-Coupled, Drift-Enforced Architecture for AI-Assisted Software Development" — https://arxiv.org/pdf/2606.27045 | 2026 | Located |
| S13 | "Implementing the Spec Growth Engine: Preventing Spec-Code Divergence, and Growing the Spec with Agents" — https://arxiv.org/pdf/2610.11725 | 2026 | Located |
| S14 | "Spec-Driven Development: …" (title truncated in results) — https://arxiv.org/html/2602.00180v1 | 2026 | Located |
| S15 | Kiro docs: Specs — https://kiro.dev/docs/specs/ ; Best practices — https://kiro.dev/docs/specs/best-practices/ ; blog "New spec types: fix bugs and build on top of existing apps" — https://kiro.dev/blog/specs-bugfix-and-design-first/ | 2025–2026 | Located |
| S16 | OpenSpec repository — https://github.com/Fission-AI/OpenSpec | date not checked | Located |
| S17 | BMAD experience reports: "Limitations of BMAD Method" — https://asantos2000.github.io/blog/post-3/ ; "BMAD method disappointment" — https://guillim.github.io/ai/development/2026/02/08/bmad-method-disappointment.html ; "I stopped using BMAD. Here's what replaced it" — https://dev.to/ndabene/i-stopped-using-bmad-heres-what-replaced-it-540e ; "My experience using the BMAD framework on a personal project: patience required" — https://dev.to/arch4g/my-experience-using-the-bmad-framework-on-a-personal-project-patience-required-28aa | second post 2026-02-08; others not checked | Located |
| S18 | INNOQ blog post on the hidden costs of spec-driven development (title inferred from the URL slug `versteckte-kosten-spec-driven-development`) — https://www.innoq.com/en/blog/2026/04/versteckte-kosten-spec-driven-development/ | 2026-04 | Located |
| S19 | ISO/IEC/IEEE 29148:2018 (edition 2) — https://standards.iteh.ai/catalog/standards/iso/8cf2bc2b-8b5e-4907-a82a-d1c5676c9e85/iso-iec-ieee-29148-2018 ; https://ieeexplore.ieee.org/document/8559686 | 2018 (older than 2025) | Located |
| S20 | "Easy Approach to Requirements Syntax" — https://en.wikipedia.org/wiki/Easy_Approach_to_Requirements_Syntax | n/a (EARS: 2009, older) | Located |
| S21 | INCOSE Guide to Writing Requirements v4 — https://www.incose.org/docs/default-source/working-groups/requirements-wg/gtwr/incose_rwg_gtwr_v4_040423_final_drafts.pdf | 2023 (older) | Located |
| S22 | Femmer et al., "Rapid quality assurance with Requirements Smells" — https://arxiv.org/pdf/1611.08847 ; "NALABS: Detecting Bad Smells in Natural Language Requirements and Test Specifications" — https://arxiv.org/pdf/2202.05641 | 2016, 2022 (older) | Located |
| S23 | "Leveraging LLMs for the Quality Assurance of Software Requirements" — https://arxiv.org/pdf/2408.10886 ; "ImReq: An LLM-Powered Tool for Assessing and Improving Software Requirements Quality" — https://arxiv.org/pdf/2611.36969 | 2024, 2026 | Located |
| S24 | A. Osmani, "How to write a good spec for AI agents" — https://addyosmani.com/blog/good-spec/ | 2026 (from memory) | Located |
| S25 | GitHub Blog, "How to write a great agents.md: Lessons from over 2,500 repositories" — https://github.blog/ai-and-ml/github-copilot/how-to-write-a-great-agents-md-lessons-from-over-2500-repositories/ | 2025-11 (from memory) | Located |
| S26 | "Agent READMEs: An Empirical Study of Context Files for Agentic Coding" — https://arxiv.org/html/2511.12884v1 | 2025-11 | Located |
| S27 | "Asking What Matters: Reward-Driven Clarification for Software Engineering Tasks" — https://arxiv.org/pdf/2604.14624 | 2026-04 | Located |
| S28 | Automation Panda, "BDD 101: Writing Good Gherkin" — https://automationpanda.com/2017/01/30/bdd-101-writing-good-gherkin/ ; InfoQ, "BDD anti-patterns" — https://www.infoq.com/news/2016/09/bdd-anti-patterns | 2017, 2016 (older) | Located |
| S29 | ISO/IEC 25010:2023 — https://www.iso.org/standard/78176.html | 2023 (older) | Located |
| S30 | M. Cohn, "Definition of Ready: What It Is and Why It's Dangerous" — https://mountaingoatsoftware.com/blog/the-dangers-of-a-definition-of-ready ; PMI Disciplined Agile, "Definition of Ready" — https://www.pmi.org/disciplined-agile/definition-of-ready-and-different-ways-to-use-it | older | Located |
| S31 | O. Zimmermann, "The Markdown ADR (MADR) Template Explained and Distilled" — https://ozimmer.ch/practices/2022/11/22/MADRTemplatePrimer.html | 2022-11-22 (older) | Located |
| S32 | "Keeping specs, tests and code in sync in AI development" — https://dev.to/rosgluk/keeping-specs-tests-and-code-in-sync-in-ai-development-jm4 ; "Rotten specs" — https://dev.to/irr123456/rotten-specs-83a | date not checked | Located |
| S33 | A. Osmani, "The Code Agent Orchestra" — https://addyosmani.com/blog/code-agent-orchestra/ ; D. Wells, "Multi-agent coding without worktree chaos" — https://davidwells.io/blog/multi-agent-coding-without-worktree-chaos | date not checked | Located |
| S34 | "Spec-Driven Development isn't waterfall, but it keeps ending up there" — https://dev.to/pacheco/spec-driven-development-isnt-waterfall-but-it-keeps-ending-up-there-4eei ; "Why spec-driven development fails and what we can learn from it" — https://dev.to/casamia918/why-spec-driven-development-fails-and-what-we-can-learn-from-it-2pec | date not checked | Located |
| OK | Author's own knowledge. Named works without URL (no URL was seen in this session): Mavin et al., "Easy Approach to Requirements Syntax (EARS)", RE 2009; Bass, Clements, Kazman, *Software Architecture in Practice* (quality attribute scenarios); T. Gilb, *Competitive Engineering* (Planguage); S. and J. Robertson, Volere (fit criteria); G. Adzic, *Specification by Example*; M. Wynne, "Example Mapping"; M. Nygard, "Documenting Architecture Decisions" (2011); O. Zimmermann, ADR readiness (START) and done (ecADR) criteria; Anthropic, "Effective harnesses for long-running agents" (listed as S13 in RD-R5) | — | Not opened |

## 3. Catalog

Column meaning: **Problem / practice** · **Why it matters** · **Best remedy in 2026** · **AK-Core implication**
(what to enforce, generate, template or automate) · **Source and confidence**.

### 3.1 What the four documents must contain

| ID | Problem / risk / practice | Why it matters | Best remedy / pattern in 2026 | AK-Core implication | Source · Confidence |
|---|---|---|---|---|---|
| RD-DOC-001 | `AK-CORE.md` 5.2 names six requirement characteristics and attributes them to ISO/IEC/IEEE 29148. The 2018 edition lists nine for a single requirement (necessary, appropriate, unambiguous, complete, singular, feasible, verifiable, correct, conforming) and five for a requirement set (complete, consistent, feasible, comprehensible, able to be validated). | "Aligned with 29148" (D-RD-016) should match the standard's own list. The set-level characteristics (consistency, completeness) are where agent-built systems fail most often and they have no check today. | Adopt the 9 + 5 list. Map each characteristic to one validator or one review question. | Change request to 5.2 after checking the standard text (already open item OI-04). Add a "characteristic → check" table to the docs validator specification. | S19 · UNVERIFIED (standard text not opened) |
| RD-DOC-002 | PRD scope is stated per product (in / out of scope) but not per feature. A feature with no stated exclusions is completed by the agent or the client with their own assumptions. | Böckeler observed agents over-applying rules and regenerating classes that already existed; RD-AIW-050 records scope creep. Exclusions written next to the feature are the cheapest guard. | Each `FEAT-*` carries "Includes" and "Does not include" lines, each exclusion with a reason. | PRD template: mandatory `Does not include` field per FEAT. Validator fails a Must feature without it. Task briefs copy the exclusions as non-goals. | S1 (2025-10-15) · PARTIALLY_VERIFIED |
| RD-DOC-003 | Success metrics (`KPI-*`) are written in the BRS, but no requirement asks the software to record the events that measure them. | The KPI cannot be measured after launch, so "go to market with the best quality" cannot be shown to the client. | Each KPI names its measuring event, owner and report. The SRS holds one FR per measuring event. | Validator: every `KPI-*` traces to at least one FR tagged `analytics`. Kernel analytics module supplies the event contract. | OK · UNVERIFIED |
| RD-DOC-004 | Functional requirements are complete on the happy path and silent on other dimensions: limits and quotas, concurrency, idempotency, time and time zone, validation rules, localisation, empty and bulk cases. | The agent must guess, and Ambig-SWE shows models rarely notice that an instruction is underspecified. | A fixed "dimension checklist" per FR: actor, trigger, preconditions, data, validation, errors, state change, audit, notification, limits, concurrency, idempotency, time, locale. Each is filled or marked "n/a". | Extend the FR row in SRS template 5.6 (it has roles, data, audit, notifications) with limits, concurrency, idempotency and time. Validator rejects blanks; "n/a" is allowed. | S8 (2025-02-18) · VERIFIED for the model behaviour; remedy is the author's |
| RD-DOC-005 | Lifecycle behaviour and multi-condition business rules are written as prose. AK-Core places state machines in data architecture (Part 12), after the SRS is closed. | Prose hides missing transitions and forbidden transitions. Tables convert directly into parameterised tests. | In the SRS: a transition table per lifecycle entity (state × event → next state, guard, side effect, forbidden) and a decision table for any rule with three or more conditions. | SRS template: "Lifecycle tables" and "Decision tables" sections with IDs (`ST-*`, `DT-*`). Validator: every state has an exit or is marked final; every table row traces to a test. | OK · UNVERIFIED |
| RD-DOC-006 | Data requirements (`DR-*`) describe entities but not field-level constraints, so Zod contracts are invented during the build. | The data freeze (`DATA_FROZEN`) then freezes guesses. Contract changes after freeze are the costly kind. | The data dictionary in the SRS/TRD holds type, range, format, uniqueness, classification (PII), retention and source of truth per field. It is the seed for the Zod schemas. | Generator: data dictionary → Zod schema skeleton in `libs/contracts/<module>/`. Drift check between dictionary and schema. | OK · UNVERIFIED |
| RD-DOC-007 | Third-party integrations are named in the PRD without facts: sandbox, authentication, rate limits, webhooks, idempotency, failure behaviour, cost. | An unknown integration is the largest schedule risk in an unattended run; the agent cannot ask the provider. | One "integration sheet" per external system, filled before closure. Any unknown becomes a spike that runs before the freeze. | Template `IR-*` integration sheet. `DOCS-REVIEW` fails when a Must integration has an unknown field without a completed spike. | OK · UNVERIFIED |
| RD-DOC-008 | Error behaviour is left to implementers. AK-Core keeps error codes in contracts (Part 11) but the SRS does not own the catalogue. | Agents invent inconsistent errors. The static UI stage needs the error and empty states before the backend exists. | The SRS owns an error catalogue: code, trigger, HTTP status, user message key, recovery action. | SRS section "Error catalogue" (`ERR-*`), referenced from each unwanted-behaviour requirement. Contracts and i18n keys are generated from it. | OK · UNVERIFIED |
| RD-DOC-009 | Authorization is described per requirement ("role(s)" column) instead of as one matrix. | Gaps between rows are invisible. AK-Core already demands negative tests for "every role × forbidden action", which needs a matrix to exist. | One machine-readable permission matrix: role × resource × action × scope (own, team, tenant, all). | `docs/04-requirements/PERMISSIONS.yaml` as source; SRS renders it. Generator produces the negative test list. Validator: every FR role exists in the matrix. | OK · UNVERIFIED |
| RD-DOC-010 | The PRD does not state which feature exists on which platform (web, admin, mobile, desktop) or how they differ. | The page map (owner step 4) is then built on guesses and pages are missed or invented. | A feature × platform matrix in the PRD: available, reduced, not available, with the parity rule. | PRD template section "Platform matrix". Page catalog validator: every "available" cell has at least one page; every page maps to a cell. | OK · UNVERIFIED |
| RD-DOC-011 | The glossary is produced in domain discovery (Part 12), after the documents. Documents drafted by models use synonyms freely. | Synonyms become duplicate entities, endpoints and screens. Böckeler saw an agent regenerate classes that already existed. | Glossary starts in the BRS. One term per concept; a list of banned synonyms. | Glossary file from stage A2. Lint: banned synonyms and undefined capitalised domain terms fail the docs check. | S1 (2025-10-15) · PARTIALLY_VERIFIED |
| RD-DOC-012 | Products that contain AI features (assistant, search, recommendations) are specified with Given/When/Then only. | Non-deterministic behaviour cannot be accepted by a single example. Without an evaluation set and thresholds there is no "done". | An "AI behaviour" section per AI feature: evaluation set, pass threshold, cost and latency budget per interaction, refusal and hand-over rules, abuse cases, data use. | PRD/SRS template block for AI features; acceptance is an evaluation run, recorded as evidence. Links to kernel module K29. | OK · UNVERIFIED |
| RD-DOC-013 | Every project rewrites requirements for the same kernel behaviour (sign-in, roles, audit, notifications). | Rewriting costs time, adds review load and introduces variation that breaks reuse. | A requirement library: each kernel module ships its FR/NFR/ACC set, already verified. The project SRS inherits by reference and writes only the differences. | Feature flags already carry `linkedRequirements` (Part 9). Give module manifests a requirement pack in the same way; the SRS generator imports it; the owner reviews only project deltas. | OK · UNVERIFIED (author's proposal) |
| RD-DOC-014 | Human review time, not generation time, is the bottleneck of document-heavy workflows. | Measured case: one feature produced 2,577 lines of Markdown for 689 lines of code and needed about 3.5 hours of review; generation took 33.5 minutes. RD-AIW-040 flags that AK-Core has no length budget. | Two layers per document: a decision brief (what was decided, what differs from the defaults, risks, open points) and the full text. Length budgets per document type. | Templates gain a "Decision brief" first page. Validator reports length against the budget. The phase summary (2.4) links the brief, never the full document. | S2 (2025-11-26) · VERIFIED |

### 3.2 Requirement syntax and quality

| ID | Problem / risk / practice | Why it matters | Best remedy / pattern in 2026 | AK-Core implication | Source · Confidence |
|---|---|---|---|---|---|
| RD-DOC-015 | `AK-CORE.md` 5.2 lists the five basic EARS patterns but not the complex pattern or the clause order (While … , when … , the system shall …; If … , then … for unwanted behaviour). | Without the order rule, compound requirements are written in mixed forms that a linter cannot parse and reviewers read differently. | Add the complex pattern and the fixed order: preconditions, trigger, system, response. Limit: one trigger, at most two preconditions. | Change request to 5.2 and SRS conventions. EARS linter with a small grammar; requirements that do not parse fail. | S20, OK · PARTIALLY_VERIFIED |
| RD-DOC-016 | Requirements say "the system shall". In a product with API, web, admin and mobile, the subject is ambiguous. | The agent decides where logic lives. Validation ends up only in the client, or twice with different rules. | EARS expects a named system. Use a closed list of subjects: API, web app, admin app, mobile app, worker, plus named modules. | Subject list in the SRS conventions; linter rejects "the system" in multi-platform projects. The subject drives task routing (backend or frontend agent). | OK · UNVERIFIED |
| RD-DOC-017 | Event-driven requirements are written without their unwanted-behaviour partners. | Missing failure paths are the typical gap found during build, when nobody is there to answer. | Every "When" requirement is paired with "If" requirements for a fixed failure list: invalid input, not authorised, duplicate, conflict, dependency down, timeout. | Template prompts the failure list per FR. Validator reports the ratio of event requirements with zero unwanted-behaviour partners; Must requirements may not have zero. | OK · UNVERIFIED |
| RD-DOC-018 | AK-Core's vague-word list (5.2) covers one smell class. Requirement-smell research describes more: loopholes ("if possible"), open lists ("including but not limited to"), comparatives, superlatives, vague pronouns, negative statements, passive voice without an actor, unbounded "all/any/always", "immediately/real time" without a number. | Each class produces a requirement that passes review and cannot be tested. | A rule-based linter by smell class, then a model pass for what rules miss. | Extend `tooling/validators` forbidden words into smell classes with IDs. Each finding names the class and a rewrite hint. | S21, S22 · PARTIALLY_VERIFIED |
| RD-DOC-019 | Model-based requirement review is unreliable when it is asked only "is this clear?". | Ambig-SWE: models "struggle to distinguish between well-specified and underspecified instructions"; interaction on underspecified inputs improved results by up to 74% over non-interactive settings. | Force question generation: the reviewer must list the questions and assumptions it needs to implement each Must requirement. Zero questions on a complex requirement is a warning. | `doc-reviewer` and the Codex review prompt get a mandatory "questions I would have to ask" output section; findings feed the question rounds. | S8 (2025-02-18), S23, S27 · VERIFIED |
| RD-DOC-020 | A requirement can be read in two ways and both readers are confident. | Writer and reviewer share one model family and often one reading. | "Interpretation diff": two different models each restate a Must requirement as Given/When/Then with concrete data. Different restatements mark an ambiguity. | Add to Document Red-Team (5.8) for Must requirements in money, permissions and data deletion. Output is a list of diverging requirement IDs. | OK · UNVERIFIED (author's proposal) |
| RD-DOC-021 | Conflicts between requirements are found during the build: two responses to the same trigger, a business rule against a legal rule, an NFR against another NFR (for example field encryption against search). | The unattended agent resolves the conflict silently in code (RD-AIW-054). | Conflict classes checked at closure: same trigger with different response; same field with different rule; NFR pairs; BR against compliance. Each found conflict gets a recorded precedence. | Red-team checklist gains the four conflict classes. Validator groups requirements by entity, field and trigger so the reviewer sees candidate pairs. | OK · UNVERIFIED |
| RD-DOC-022 | Documents drafted by a model contain features nobody asked for (gold plating at document level). | The client proposal then commits to scope the owner did not sell, and the build spends time on it. | The `source` field of a requirement must point to client evidence (intake answer, proposal item). Items the agent suggests enter as `proposed` and need an explicit owner choice. | Status value `proposed` in 5.2; validator blocks closure while a `proposed` item is in Must scope. The phase summary lists agent-proposed items separately. | OK · UNVERIFIED |
| RD-DOC-023 | Agents renumber or reuse requirement IDs when they edit tables. | Test names, commits, page catalog and evidence all point to IDs; a renumber breaks the trace without an error. | IDs are immutable. A retired ID stays as a tombstone. A split creates new IDs with `supersedes`. | Validator compares IDs with the last approved baseline: no reuse, no silent removal. Hook warns on bulk ID changes in one edit. | OK · UNVERIFIED |

### 3.3 Acceptance criteria, examples and contracts

| ID | Problem / risk / practice | Why it matters | Best remedy / pattern in 2026 | AK-Core implication | Source · Confidence |
|---|---|---|---|---|---|
| RD-DOC-024 | Rules that compute something (price, tax, dates, quotas, eligibility) are stated in words without worked examples. | Examples remove ambiguity that prose keeps, and they become test data without interpretation. | Specification by Example: a table of inputs and expected outputs per rule, with at least a typical, a boundary and an invalid row. | ACC template gains an "Examples" table. Validator: a computed rule needs at least three rows. Test generators read the rows. | OK, S25 · UNVERIFIED |
| RD-DOC-025 | Given/When/Then scenarios mix several behaviours, list click-level steps or depend on earlier scenarios. | Such scenarios are long, brittle and cannot be mapped to one test. | One behaviour per scenario; one When; declarative wording; no UI selectors at SRS level. | ACC linter: exactly one When, no selector or URL text, no reference to another scenario. UI detail belongs to the page catalog. | S28 (2016–2017, older) · PARTIALLY_VERIFIED |
| RD-DOC-026 | Teams add an executable Gherkin layer (feature files plus step definitions) to make acceptance criteria "run". | The step-definition layer is extra code to maintain and a second place for meaning to drift. For one owner with agents, nobody reads the feature files in a meeting. | Keep Given/When/Then in the SRS. Implement as native tests (Vitest, Playwright) whose titles carry the ACC ID. Use feature files only if a client reads them. | Keep the current rule (test names carry requirement IDs, 25.4). Do not add a Cucumber runtime to the Golden Path. See owner question Q2. | OK · UNVERIFIED |
| RD-DOC-027 | EARS requirements can be turned into universal properties and tested with generated inputs. Kiro does this: it derives properties from EARS text, runs them with hundreds or thousands of random inputs and shrinks a failure to the smallest case. | Kiro's own documentation states the limits: it is "evidence, not proof"; a weak or wrong invariant passes while the behaviour is wrong; not every requirement maps to a property. | Write the invariants by hand in the SRS for critical modules; implement with fast-check; check the properties with mutation testing and an independent review. | D-RD-041 already limits property tests to critical modules. Add invariant IDs (`PROP-*`) to the SRS for money, permissions, inventory and scheduling, traced to tests. | S3 (read 2026-12-18) · VERIFIED |
| RD-DOC-028 | Prose and contract disagree, and the agent follows the prose. | The API contract is what the frontend and the static UI are built against. | Contracts are normative: Zod schemas with generated OpenAPI 3.1. Prose explains intent only. Each contract ships example request and response fixtures. | State the precedence in TRD conventions. Generate fixtures from the contracts and reuse them as mock data for the UI-only frontend (owner step 5), so integration later changes no shapes. | OK · UNVERIFIED |
| RD-DOC-029 | The agent that implements a feature also writes or edits its acceptance tests. | RD-AIP-027 records agents changing tests to pass. Acceptance tests are the only stable oracle in an unattended run. | Acceptance tests are derived from ACC by a different agent before the implementation, then frozen. The implementer may add tests but not change frozen ones. | A manifest of acceptance test files with hashes; `guard-paths` denies edits by implementer roles; a change needs a change request. | OK (Anthropic harness article, RD-R5 S13) · UNVERIFIED |
| RD-DOC-030 | A requirement has no stated way to prove it. | "Done" claims then rest on the implementer's word. | Each requirement names its verification method (test, analysis, inspection, demonstration) and the exact command or evidence type. | The SRS "Verify" column becomes structured: method plus selector (for example a test filter by FR ID) or evidence type. `ak verify <ID>` runs it. | OK · UNVERIFIED |
| RD-DOC-031 | Each agent invents its own test data. | Demos, tests and the static UI then show different, incoherent worlds; failures are hard to reproduce. | Named fixtures referenced from acceptance criteria ("Given customer C1 with two active orders"). | Fixture catalogue (`FX-*`) used by backend tests, UI mocks and demo seed (Part 11 already has seed data). Validator: an ACC may reference only defined fixtures. | OK · UNVERIFIED |

### 3.4 Non-functional requirements

| ID | Problem / risk / practice | Why it matters | Best remedy / pattern in 2026 | AK-Core implication | Source · Confidence |
|---|---|---|---|---|---|
| RD-DOC-032 | NFR lists follow habit and miss whole quality characteristics. ISO/IEC 25010:2023 has nine product characteristics; safety is new, usability became interaction capability and portability became flexibility. | A characteristic with no entry is a silent "don't care" that surfaces in production. | Walk all nine characteristics per project. Each has at least one NFR or an explicit "not applicable" with a reason. | SRS template table with nine fixed rows. Validator fails an empty row. | S29 (2023, older) · PARTIALLY_VERIFIED |
| RD-DOC-033 | The same NFR classes are missed in project after project: capacity, availability, recovery point and time, accessibility level, locales and right-to-left, device and browser matrix, retention, observability, rate limits, data residency, running cost. | Each one is expensive to add after the build. Asking about all of them per project slows step 2 of the owner's workflow. | NFR default profiles: the kernel ships default values per tier (Lite, Standard, Enterprise). A project confirms or overrides. | `nfr-profile.<tier>.yaml` as a kernel asset. The intake shows only the differences for decision. See owner question Q6. | OK · UNVERIFIED (author's proposal) |
| RD-DOC-034 | AK-Core asks for metric, threshold, method and environment per NFR. Three parts of a full quality-attribute scenario are missing: stimulus (load shape), data volume, and a second threshold level. | A single threshold is either too weak to protect or fails constantly. A latency number without row counts cannot be reproduced. | Six-part scenario (source, stimulus, artifact, environment, response, measure). Two levels as in Planguage: "must" (gate) and "goal" (target). State the data volume, for example the three-year projection. | Extend the NFR row with stimulus, dataset size, `must` and `goal`. CI gates on `must` and reports the trend against `goal`. | OK · UNVERIFIED |
| RD-DOC-035 | End-to-end budgets (page load, checkout time) are not divided between layers. | Each agent optimises its own part and the total still fails; nobody owns the gap. | Budget decomposition: journey budget → page budget → API p95 → query p95. | Performance budget file per journey with child budgets per module and page; CI checks the children. | OK · UNVERIFIED |
| RD-DOC-036 | Security requirements are a list of controls, not derived from how the product can be abused. | Controls that match no threat waste effort; threats without a control stay open. | Abuse cases per journey in the PRD ("as an attacker …"), each producing unwanted-behaviour requirements (`SEC-*`) and a verification level from OWASP ASVS. | PRD journey template gains "Abuse cases". Validator: every Must journey has at least one. Links to the threat model (Part 19). | OK · UNVERIFIED |
| RD-DOC-037 | Running cost is promised in the client proposal but is not a requirement. | Nothing checks the promise until the invoice arrives. AI features add a cost per interaction. | Cost as an NFR: ceiling per month at a stated load; ceiling per AI interaction; measured from provider usage data. | `NFR-COST-*` rows generated from the proposal's cost table; a monthly check after launch. | OK · UNVERIFIED |
| RD-DOC-038 | When two quality goals collide in an unattended run, the agent has no rule to choose. | It either stops (lost time) or chooses silently (wrong trade-off). | A ranked list of quality attributes per project, set once, used as the tie-break and recorded with each minor decision. | A default ranking in the kernel, overridable by ADR. See owner question Q7. | OK · UNVERIFIED |

### 3.5 Closing a document: readiness, review, sign-off, change

| ID | Problem / risk / practice | Why it matters | Best remedy / pattern in 2026 | AK-Core implication | Source · Confidence |
|---|---|---|---|---|---|
| RD-DOC-039 | "Closed" is defined across several places in AK-Core (5.8 red-team, 6.4 readiness, gate table) and partly by judgement. | The owner cannot see in one view why a document is or is not closed, and agents cannot test it. | One closure checklist, machine-checked: no open markers, unique IDs, all references resolve, no orphan traces, every NFR complete, every Must FR has happy, failure and authorization criteria, glossary clean, zero red-team blockers, question log empty or deferred with owner and date. | One command (for example `ak docs check --close`) that prints the list with pass or fail and is attached to the `DOCS-REVIEW` gate request. | OK · UNVERIFIED |
| RD-DOC-040 | An approval refers to a document by name. The document can change after approval. | Agents may then build from text the owner never approved. | The approval record stores a SHA-256 of every approved file. Build runs check the hashes before starting. | Add a `documents[].sha256` field to `approval-record.schema.json`. The unattended-run pre-flight refuses to start on a mismatch without an approved change request. | OK · UNVERIFIED (author's proposal; AK-Core already hashes design archives, 14.1.1) |
| RD-DOC-041 | "To be decided" items stay in closed documents. | A TBD in Must scope is a guaranteed stop or a guaranteed guess. | A TBD is allowed only with owner, due date and what it blocks. None in Must scope at closure. | Inline marker (for example `[NEEDS CLARIFICATION: …]`) counted by the validator; allowed only on Should/Could items with a deferral record. | OK · UNVERIFIED |
| RD-DOC-042 | Clarification is run as one long list or skipped. | Spec Kit's clarify step asks up to five targeted questions per run and writes the answers back into the spec; it is an optional gate there (RD-AIW-055). Interaction is what recovers quality on underspecified tasks. | Rounds of multiple-choice questions, ranked by impact × uncertainty, recommendation first. Answers are written back into the document with a decision ID. Low-impact items become recorded defaults. | Question-round generator following 2.4. Each answer updates the requirement and the question log. See owner question Q5. | S7 (stored copy 2026-10-15), S8 · VERIFIED |
| RD-DOC-043 | Ambiguity is discovered only when implementation starts. | In an unattended run the discovery happens when the owner is away. | "Dry-run planning": before closure an independent model plans the implementation from the documents alone and must list every assumption it had to make. Each assumption becomes a question or a recorded default. | New step in Document Red-Team (5.8), run by Codex. The assumption list is an evidence artifact of `DOCS-REVIEW`. | OK · UNVERIFIED (author's proposal) |
| RD-DOC-044 | Requirement quality is checked by free reading. | Spec Kit generates requirement-quality checklists, described as "unit tests for your requirements". A ticked box there means a reviewer approved the requirement quality, not that code exists, and agents must not self-approve them. | Checklists per domain (security, data, API, UX, operations), ticked only by the independent reviewer or the owner. | Generate domain checklists for each SRS; store with the review. Hook denies a writer agent ticking its own checklist. Builds on RD-AIW-056. | S7 · VERIFIED |
| RD-DOC-045 | Documents are reviewed one by one; contradictions between requirements, plan and tasks stay hidden. | Spec Kit's analyze step is a read-only report on conflicts, gaps and ambiguities across spec, plan and tasks, rerun until clean. | A read-only cross-artifact analysis before any build run: SRS ↔ TRD ↔ contracts ↔ task graph. | Pre-flight for unattended runs: the analysis must report zero blockers. The step never edits files, so it can run with read-only permissions. | S7 · VERIFIED |
| RD-DOC-046 | The red-team reads with one perspective. | Each role finds different defects: a tester finds what cannot be tested, an operator finds what cannot be run. | Perspective-based reading: separate passes as tester ("can I write the test?"), implementer ("can I build without asking?"), operator, attacker and client. | Five review prompts for `doc-reviewer` and Codex in place of one generic prompt; findings tagged by perspective. | OK · UNVERIFIED |
| RD-DOC-047 | A Definition of Ready applied to the whole backlog becomes a stage gate that delays everything. | Agile practitioners warn that a rigid readiness gate brings back sequential hand-offs. For unattended agents readiness is still needed, because nobody can answer mid-run. | Apply readiness per task. Independent ready slices start while others are still being clarified. | The task graph marks each task `ready` or `blocked-by-question`. The orchestrator schedules only ready tasks; it does not wait for all. | S30 (older) · PARTIALLY_VERIFIED |
| RD-DOC-048 | The client signs the proposal; the behaviour detail lives in documents the client never sees. | Disputes arise about behaviour that the proposal did not state. `AK-CORE-RD.md` already records that the owner wants client sign-off on HTML designs (CONFLICT-RD-02). | A plain-language "acceptance summary" derived from the SRS: Must behaviours, exclusions and client dependencies, signed with the proposal. A client test script derived from the ACC items. | Generator: SRS Must items → acceptance summary in the client's language and tone (5.3 rules). See owner question Q4. | OK · UNVERIFIED |
| RD-DOC-049 | A change after closure edits the documents in place, so nobody can see what changed or why. | OpenSpec models each change as a folder with `proposal.md`, spec deltas (requirements marked as added, each with SHALL text and WHEN/THEN scenarios), `design.md` and `tasks.md`; an archive command moves a finished change to a dated archive folder, and `openspec/specs/` holds the live specs. Its README positions this as lighter than Spec Kit and built for existing codebases. | Change requests carry requirement deltas (added, modified, removed, by ID), applied to the SRS on approval, then archived with the date. | Extend the change-request schema (A.6) with a `deltas` block. `ak cr apply` patches the SRS and updates the trace. Builds on the RD-R5 "fast lane" gap. | S4 (stored copy 2026-11-05), S16 · VERIFIED for the structure; "modified/removed" markers not shown on the page read |
| RD-DOC-050 | All artifacts are treated as permanent. | Eberhardt found generated specs to be "a point-in-time tool" with little lasting value, while architecture and decision records keep their value. Böckeler separates spec-first (used for the task) from spec-anchored (kept and maintained). | Declare which artifacts are living and which are disposable. | Living: BRS, PRD, SRS, TRD, ADRs, contracts, page catalog. Disposable: plans, task lists, research notes; archived at each gate. See owner question Q13. | S1, S2 · VERIFIED |

### 3.6 Spec-driven development tooling in 2025–2026 and reported problems

| ID | Problem / risk / practice | Why it matters | Best remedy / pattern in 2026 | AK-Core implication | Source · Confidence |
|---|---|---|---|---|---|
| RD-DOC-051 | Heavy per-feature spec pipelines cost more than they return on small and medium features. | Measured on one app: with Spec Kit, first feature 33.5 min agent time, 2,577 lines of Markdown, 689 lines of code, about 3.5 h review, and the app failed on first run (a variable was never filled from the datastore). Iterative prompting for the same scope: 8 min agent time, about 1,000 lines of code, 15 min review, 9 min testing. The author reports being "around ten times faster" without it. One developer, one app: an anecdote, not a study. | Keep heavy specification at the project level, where the client contract needs it. Per feature, use a short task brief, and accept by executed tests and a boot check, never by document conformance. | Do not add per-feature spec/plan/tasks Markdown on top of the five documents. Track review minutes per feature as a flow metric (6.8). See owner question Q1. | S2 (2025-11-26) · VERIFIED |
| RD-DOC-052 | Spec Kit's current pipeline is: constitution → specify → clarify → plan → checklist → tasks → analyze → implement → converge. Only specify is required before plan. Implement asks before proceeding if checklist items are unchecked, so it is not fully unattended. Converge compares code with the artifacts, never edits code, and appends new tasks. | The "converge" step is the same idea as the owner's "gap analysis" after the backend build. | Borrow the patterns (clarify, checklist, analyze, converge), not the tool: AK-Core already has gates, IDs and evidence. | A converge stage after each build phase: an independent agent compares code and tests with the SRS and appends tasks that cite the unmet requirement ID. | S7 (stored copy 2026-10-15) · VERIFIED |
| RD-DOC-053 | Kiro ties specs (requirements, design, tasks) to its own IDE. Its documentation lists property-based testing as available in the IDE only. OpenSpec's README, a competitor, says Kiro "locks you into their IDE". | AK-Core must stay tool-neutral (Claude Code and Codex through adapters). | Take the ideas: EARS acceptance criteria, properties from requirements, separate spec types for bug fixes and for design-first work. | No Kiro dependency. Add a "bugfix" lane with its own short template (current behaviour, expected behaviour, unchanged behaviour). | S3, S4, S15 · VERIFIED for the IDE-only table; the lock-in statement is a competitor's claim |
| RD-DOC-054 | Multi-persona document pipelines (analyst, product manager, architect, scrum master agents) are reported as slow and heavy by solo developers. | Four practitioner posts found by title: "Limitations of BMAD Method", "BMAD method disappointment", "I stopped using BMAD", "patience required". Content not read. | Every agent role must own a verifiable output and a check. Remove roles that only rewrite another role's document. | Review the 11 subagents against this rule at T3.2 (RD-AIW-062 raised the same concern). | S17 · PARTIALLY_VERIFIED (titles only) |
| RD-DOC-055 | The recurring criticism of SDD is that it rebuilds waterfall: large up-front documents, late feedback. | Titles located: "The Waterfall Strikes Back", "SDD isn't waterfall, but it keeps ending up there", "Hidden costs of spec-driven development". The Thoughtworks Radar tracks the technique. Content not read. | AK-Core needs up-front documents for the client contract. Reduce the risk with early proof: spikes before the freeze, then one journey built end to end before the bulk build. | Add a "walking skeleton" checkpoint as the first build milestone: one Must journey through API, data, auth and deploy, verified, before parallel work starts. | S9, S10, S18, S34 · PARTIALLY_VERIFIED (titles only) |
| RD-DOC-056 | Kept specifications drift from code. | Recent papers propose "spec-anchored, code-coupled, drift-enforced" designs (titles located). AK-Core's drift CI (25.4) covers OpenAPI, migrations, catalog and ID traces, not requirement text. | A sync-direction rule: the specification is upstream; code never becomes the specification silently. Detect requirement text that changed after its tests were written. | Store a hash of the requirement text in the requirement index; flag tests whose requirement hash changed since the test was last verified. | S12, S13, S32 · PARTIALLY_VERIFIED (titles only) |
| RD-DOC-057 | Step-by-step planning prompts age quickly. | Eberhardt doubts that Spec Kit's prompts can keep pace with the built-in planning of frontier models. | Encode what must be true (gates, validators, evidence), not how to think. Re-test planning prompts at every model upgrade and delete those without measured benefit. | Rule for `AK-Core-Master-Prompt.md`: each prompt names the check that proves its output. Prompt review is part of the model-upgrade checklist (RD-AIW-122). | S2 · VERIFIED |
| RD-DOC-058 | Evidence for SDD is still thin: experience reports, vendor documentation and early papers. | Decisions made on fashion are reversed later at cost. S5 recommends that attempts to improve agent performance "should be rigorously evaluated before deployment". | Measure the specification process in AK-Core itself. | Metrics per project: questions per document, specification defects found during build, review minutes, rework ratio. Reported in the retrospective (6.8). | S5, S11, S14 · PARTIALLY_VERIFIED |

### 3.7 Agent-readable specifications and context files

| ID | Problem / risk / practice | Why it matters | Best remedy / pattern in 2026 | AK-Core implication | Source · Confidence |
|---|---|---|---|---|---|
| RD-DOC-059 | Large repository context files are assumed to help agents. | A 2026 evaluation found that context files do "not generally improve task success rates", for both model-generated and developer-written files, while raising inference cost "by over 20% on average". Repository overviews were "not helpful". The files were followed, and they were useful for "non-standard coding practices". | Keep AGENTS.md to commands, non-standard rules and red lines. Move everything a tool can enforce into hooks and validators. | Review the governed AGENTS.md at T3.2: drop overview prose that an agent can infer; each remaining rule cites an incident or a measured benefit. See owner question Q14. | S5 (v3 2026-09-29) · VERIFIED (abstract) |
| RD-DOC-060 | Agent instruction files lack the parts that matter: runnable commands, exact versions, examples and boundaries. | GitHub's review of over 2,500 files recommends commands early, a specific stack, examples over explanation, and three boundary tiers: always, ask first, never. Content from memory; title located. | Fixed sections: commands, tests, structure, style, git, boundaries. | In unattended runs nobody answers "ask first". Map that tier to "record the question, skip the task, continue elsewhere" (RD-AIW-049). | S25 (2025-11) · PARTIALLY_VERIFIED |
| RD-DOC-061 | The agent receives the whole specification or none of it. | Too much context dilutes attention (RD-R5 context items); too little forces guessing. Context files in public repositories rarely state security or performance expectations (S26, from memory). | A generated context pack per task: requirement rows with text, contract excerpt, applicable NFR and SEC IDs, files allowed, verification commands, non-goals. | Task brief generator reading the requirement index and the task graph. The brief has a size budget and is the only specification input to implementer agents. | S24, S26 · PARTIALLY_VERIFIED |
| RD-DOC-062 | One large SRS file per project; requirements parsed from Markdown by each tool in its own way. | Agents cannot load the part they need, and each validator re-implements the parsing. | One SRS file per bounded context with stable anchors, plus one generated machine index of all requirements (ID, text hash, status, traces, verification selector). | Markdown stays the single source. `requirements.index.json` is generated, schema-validated and consumed by validators, the task generator and the coverage ledger. See owner question Q3. | OK · UNVERIFIED (author's proposal) |

### 3.8 ADR practice and up-front decisions

| ID | Problem / risk / practice | Why it matters | Best remedy / pattern in 2026 | AK-Core implication | Source · Confidence |
|---|---|---|---|---|---|
| RD-DOC-063 | AK-Core's ADR template (D.1) is richer than MADR but uses its own field names. MADR 4.0.0 requires context and problem statement, considered options and decision outcome; optional are decision drivers, consequences, confirmation, pros and cons, more information; metadata are status, date, decision-makers, consulted, informed. | Tools and readers expect MADR names. MADR's "Confirmation" says how compliance with the decision is verified, for example by review or an automated architecture test. | Keep the AK-Core content; align names with MADR 4.0. Treat AK-Core's "Fitness functions" as the mandatory Confirmation section. | Change request to D.1: MADR-compatible headings and front matter; `Confirmation` required, with at least one automated check for one-way-door decisions. | S6 (4.0.0, 2024-09-17) · VERIFIED |
| RD-DOC-064 | Rejected options are not recorded as decisions. | Agents and new team members propose the same rejected option again. MADR's status values include `rejected`. | Record rejected proposals with the reason. Use file names `NNNN-title-with-dashes.md`; numbers are never reused. | Add `rejected` to the status list in D.1. The decisions index shows rejected items so agents see them. | S6 · VERIFIED |
| RD-DOC-065 | "One-way door" (7.1) is a judgement an agent can get wrong. | An unattended agent that misjudges adds a dependency or changes a contract without a decision record. | A closed trigger list: new runtime dependency, new datastore, new external service, change to authentication or tenancy, breaking API change, deviation from the Golden Path, schema change after freeze, new dependency between modules. | Hook or CI rule: a diff that hits a trigger without a linked ADR fails. See owner question Q10. | OK, S31 · UNVERIFIED |
| RD-DOC-066 | ADRs are accepted without evidence, or written before the decision is ready. | An ADR based on opinion is reversed later. | Readiness and done criteria for decisions (Zimmermann): stakeholders known, the right moment, alternatives, criteria, template; and evidence, criteria met, agreement, documentation, realisation plan. | Validator: status `accepted` needs an evidence link (spike or benchmark) and an owner approval record. | OK · UNVERIFIED |
| RD-DOC-067 | Each project re-decides the baseline stack. | Time is lost in step 2, and projects diverge from the kernel. | A Golden Path ADR pack shipped with the kernel, already accepted. A project records only deviations. | `docs/adr/` in AK-Core is the pack; the project generator copies an index that links to it. Up-front questions cover only decisions with no kernel default. | OK · UNVERIFIED |
| RD-DOC-068 | The owner is asked architecture questions one at a time, as they come up. | Late decisions stop unattended runs. The owner accepts only multiple-choice questions. | A fixed "decision interview" before the documents close. Domains: tenancy; sign-in methods; role model; platforms; languages and right-to-left; payments; notification channels; files and media; search; real-time; offline; AI features; analytics and consent; compliance and data location; hosting target; availability and recovery tier; scale tier; integrations; admin scope; release and rollout; support and observability; cost ceiling; handover and licensing. | A question bank with options, a default and a consequence line per option. Each answer maps to module switches (`ak.modules.yaml`), NFR profile values and ADR drafts. | OK · UNVERIFIED (author's proposal) |
| RD-DOC-069 | Agents either stop for every small decision or decide everything alone. | Both waste the unattended window. | Pre-authorised decision classes: two-way-door decisions inside a module are the agent's; each is logged as a minor decision with the reason; a sample is reviewed at the gate. | `DECISIONS-INDEX.md` already exists (Part 25 state files). Add the class list and a sampling rule to the gate checklist. | OK · UNVERIFIED |
| RD-DOC-070 | ADRs and NFRs are not linked in both directions. | When an NFR changes, nobody knows which decisions to revisit. | Decision drivers are requirement IDs. Each NFR lists the ADRs that realise it. | Validator: every ADR driver resolves to an NFR/FR ID; a change request on an NFR lists the affected ADRs automatically. | OK · UNVERIFIED |
| RD-DOC-071 | Agents break earlier decisions because the ADRs are not in their context, and loading all ADRs is too much. | The decision exists and is still violated. | A generated one-line decisions index (ID, decision, paths it governs) plus path-scoped loading: only decisions that govern the files of the task. | Generate the index from ADR front matter (`scope.paths`). The task brief includes the matching lines. The Confirmation checks catch violations. | OK · UNVERIFIED |

### 3.9 From approved documents to a task graph for unattended agents

| ID | Problem / risk / practice | Why it matters | Best remedy / pattern in 2026 | AK-Core implication | Source · Confidence |
|---|---|---|---|---|---|
| RD-DOC-072 | The task graph is written by hand in Markdown (`ai/TODO.md`). Appendix A has 16 schemas and none for tasks. | A hand-written list misses requirements and hides cycles; the orchestrator cannot validate it. | Derive tasks from the trace chain. Per module: contracts → entities and migrations → domain rules → endpoints → acceptance tests. Edges come from module `dependsOn`, foreign keys and contract consumers. | A `tasks.schema.json` and `ai/TASKS.json`: ID, requirement IDs, inputs, write paths, verification command, size, risk class, reviewer. Validator: no cycles; every Must FR is covered; every task has a verification command; size at most one day. `TODO.md` is rendered from it. | OK · UNVERIFIED (author's proposal) |
| RD-DOC-073 | Progress is reported by the agent that did the work. | Self-reported completion is the classic failure of long runs. Anthropic's long-running harness uses a feature list where every item starts as failing and is switched only after verification. | A requirement ledger: each requirement has a status that only a verifier role may set to passed, with an evidence ID. | Status fields in `requirements.index.json`; `guard-paths` restricts writes to the verifier agent and the `ak` CLI. | OK (RD-R5 S13) · UNVERIFIED |
| RD-DOC-074 | Tasks marked parallel write to the same files. | Merge conflicts and overwritten work in worktrees. RD-AIW-064 asks for parallel markers; markers alone do not prove safety. | Parallel groups must have disjoint write-path sets. Shared files (module registry, routes, migration order, package manifest, lockfile) change only in serial integration tasks owned by the orchestrator. | Validator on `TASKS.json` path globs. Migration numbers are reserved per task in advance. | S33 · PARTIALLY_VERIFIED (titles only) |
| RD-DOC-075 | The graph has no phase structure, so foundations and features interleave. | Spec Kit orders tasks as Setup → Foundational → one phase per user story in priority order → Polish, with tests inside each story phase. | Same shape for the backend-first build: setup; foundation (kernel configuration, data freeze, contracts); one phase per module slice; hardening. | Phase field in the task schema. The orchestrator finishes the foundation phase before it starts parallel phases. | S7 · VERIFIED |
| RD-DOC-076 | A long run continues after an early mistake (RD-AIW-018). | Later tasks build on the mistake; the cost grows with every hour. | Automated checkpoints between phases: full acceptance suite, cross-artifact analysis and drift checks. A regression stops the run. Spec Kit advises scoping implementation per stage for large features and verifying each stage. | Checkpoint tasks inserted by the task generator after the foundation and after each module. They are automated gates, not owner stops. | S7 · VERIFIED |
| RD-DOC-077 | A "repeat until converged" loop has no natural end. | It can run for hours or add work nobody asked for. | Bound the loop: a maximum number of passes; each new task must cite an unmet requirement ID; anything else is logged as a proposal, not built. | Converge stage with a cap (see owner question Q12). Tasks without a requirement ID are rejected by the validator. | S7 · PARTIALLY_VERIFIED (the loop is documented; the cap is the author's) |
| RD-DOC-078 | "Is the backend really done?" is answered from the implementer's summary. | The owner's step 3 asks for an independent check before UI work starts. | A requirement coverage ledger produced by an independent agent from the requirement index: per Must requirement, tests exist, pass, include failure and authorization cases, the contract matches, NFRs were measured. | The ledger is the main evidence for `BACKEND_REVIEWED`. It is generated, never hand-written, and lists every Must requirement with a state. | OK · UNVERIFIED (author's proposal) |

## 4. Top 10 takeaways for AK-Core

1. Keep heavy specification at project level only; inside the build use a one-page generated task brief. One measured case showed a tenfold overhead for per-feature spec pipelines (RD-DOC-051).
2. Owner review time is the scarce resource: add a decision brief and a length budget to every document (RD-DOC-014).
3. Models do not notice underspecified requirements by themselves; force "questions I would have to ask" and a dry-run plan before closure (RD-DOC-019, 043).
4. Generate one machine index of requirements from the Markdown and build every validator, the task graph and the coverage ledger on it (RD-DOC-062, 072, 078).
5. Add a task schema and derive the task graph from the trace chain, with write-path checks for parallel safety (RD-DOC-072, 074).
6. Ship requirement packs, NFR default profiles and a Golden Path ADR pack with the kernel, so a project decides only its differences (RD-DOC-013, 033, 067).
7. Run a fixed multiple-choice decision interview before closure; each answer maps to modules, NFR values and ADR drafts (RD-DOC-068).
8. Bind approvals to file hashes and make "closed" one machine-checked list (RD-DOC-039, 040).
9. Keep AGENTS.md minimal: a 2026 evaluation found no general success gain and over 20% more cost from context files (RD-DOC-059).
10. Correct the standard references: the 29148:2018 characteristic list, the EARS complex pattern and MADR 4.0 field names (RD-DOC-001, 015, 063).

## 5. Owner questions

Each question is answered by choosing one option. The recommended option is always first.

**Q1. What specification artifacts exist per feature during the build?**
- A (recommended): The five closed documents plus one generated task brief of about one page per task.
- B: A separate spec, plan and task file per feature, in the style of Spec Kit.
- C: Task briefs by default; a full per-feature spec only above a size limit (for example more than five tasks).
- Reason: the one measured comparison found per-feature spec files cost about ten times more time without better results.

**Q2. How are acceptance criteria made executable?**
- A (recommended): Given/When/Then stays in the SRS; tests are native (Vitest, Playwright) and carry the ACC ID in their title.
- B: Executable Gherkin feature files with a step-definition layer for all acceptance criteria.
- C: Native tests, plus feature files only for the client's acceptance journeys.
- Reason: a step-definition layer is extra code and a second place for meaning to drift, with no reader who needs it.

**Q3. What is the source of truth for requirements?**
- A (recommended): Markdown tables with a strict grammar, plus a generated JSON index that tools read.
- B: YAML or JSON files as the source; Markdown is rendered from them.
- C: Markdown only, with each tool parsing it.
- Reason: one human-readable source avoids double maintenance, and the generated index gives tools a stable format.

**Q4. What does the client sign?**
- A (recommended): The proposal, a plain-language acceptance summary (Must behaviours and exclusions) and the UI prototype.
- B: The proposal and the UI prototype only.
- C: The proposal, the UI prototype, and the BRS and PRD in full.
- Reason: the summary closes the gap between the proposal and the detailed behaviour without sending technical documents to the client.

**Q5. How are clarification rounds sized?**
- A (recommended): 10 to 12 multiple-choice questions per round, ranked by impact; rounds continue until no high-impact question is left; low-impact items get a recorded default.
- B: No limit per round; continue until every question is answered by the owner.
- C: Five questions per round, as Spec Kit does.
- Reason: ranking protects the owner's time while still closing everything that can stop an unattended run.

**Q6. How are non-functional requirements set per project?**
- A (recommended): The kernel ships default NFR profiles per tier; the owner confirms or overrides the differences.
- B: NFRs are written from the beginning for every project.
- C: Defaults only for security and accessibility; the rest is written per project.
- Reason: defaults remove the most commonly forgotten NFRs and shorten the document phase.

**Q7. How do unattended agents resolve a conflict between quality goals?**
- A (recommended): A fixed kernel ranking (security and data integrity, then correctness, accessibility, performance, running cost, delivery speed), changeable per project by ADR.
- B: The owner ranks the goals for each project in the decision interview.
- C: No ranking; the agent stops and records a question.
- Reason: a default ranking keeps runs moving and makes every trade-off traceable to a rule.

**Q8. Where do property-based test invariants come from?**
- A (recommended): The SRS lists named invariants (`PROP-*`) for critical modules only: money, permissions, inventory, scheduling.
- B: The SRS lists invariants for every module.
- C: The SRS lists none; implementers choose properties.
- Reason: invariants chosen by the implementer can be weak and still pass, and writing them for every module costs more than it finds.

**Q9. How are closed documents changed?**
- A (recommended): Three lanes: correction without behaviour change (reviewer approves), behaviour change inside agreed scope (owner approves), scope or cost change (owner and client approve).
- B: Every change is a full change request approved by the owner.
- C: Agents may edit Should and Could requirements freely; Must requirements need a change request.
- Reason: matching the approval to the impact keeps small fixes fast and keeps scope under the owner's control.

**Q10. When must an agent stop for an ADR?**
- A (recommended): On a closed trigger list (new runtime dependency, datastore, external service, authentication or tenancy change, breaking API change, Golden Path deviation, schema change after freeze); everything else is logged as a minor decision.
- B: On any new dependency, including development tools.
- C: Never during a run; the owner reviews all decisions at the gate.
- Reason: a closed list can be enforced by a hook and stops only for decisions that are costly to reverse.

**Q11. How are requirements for kernel modules handled in a project SRS?**
- A (recommended): Each kernel module ships its requirement pack; the project SRS references it and contains only the differences.
- B: The full text is written into every project SRS.
- C: Packs for NFR and security requirements only; functional requirements are written per project.
- Reason: reuse shortens the document phase and the owner reviews only what is new.

**Q12. How long may the gap-analysis (converge) loop run after a build phase?**
- A (recommended): At most three passes per phase; then stop and report what is still open.
- B: Until nothing is open, with no limit.
- C: One pass only.
- Reason: three passes catch follow-on gaps while a limit prevents endless runs and added scope.

**Q13. Which artifacts are kept current for the life of the product?**
- A (recommended): BRS, PRD, SRS, TRD, ADRs, contracts and the page catalog; plans, task lists and research notes are archived at each gate.
- B: Every artifact is kept current.
- C: Only code, contracts and ADRs; the documents are frozen at approval.
- Reason: living requirements keep change requests and handover possible, and archiving disposable files removes stale context for agents.

**Q14. What goes into the governed AGENTS.md?**
- A (recommended): Commands, non-standard rules and red lines only; a new rule needs an incident or a measured benefit.
- B: A full overview of the repository, architecture and workflow.
- C: A short root file plus one nested file per directory.
- Reason: a 2026 evaluation found context files raise cost by over 20% without a general gain in task success.

## 6. Source list (deduplicated)

Fetched and read:
- https://www.martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html
- https://blog.scottlogic.com/2025/11/26/putting-spec-kit-through-its-paces-radical-idea-or-reinvented-waterfall.html
- https://kiro.dev/docs/specs/correctness/
- https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/README.md
- https://arxiv.org/abs/2602.11988
- https://adr.github.io/madr
- https://github.github.com/spec-kit/reference/agentic-sdd.html
- https://arxiv.org/abs/2502.13069v3

Located in search results only (title and URL; content not read):
- https://marmelab.com/blog/2025/11/12/spec-driven-development-waterfall-strikes-back
- https://www.thoughtworks.com/en-ca/radar/techniques/spec-driven-development
- https://arxiv.org/pdf/2608.25202
- https://arxiv.org/pdf/2606.27045
- https://arxiv.org/pdf/2610.11725
- https://arxiv.org/html/2602.00180v1
- https://kiro.dev/docs/specs/
- https://kiro.dev/docs/specs/best-practices/
- https://kiro.dev/blog/specs-bugfix-and-design-first/
- https://github.com/Fission-AI/OpenSpec
- https://asantos2000.github.io/blog/post-3/
- https://guillim.github.io/ai/development/2026/02/08/bmad-method-disappointment.html
- https://dev.to/ndabene/i-stopped-using-bmad-heres-what-replaced-it-540e
- https://dev.to/arch4g/my-experience-using-the-bmad-framework-on-a-personal-project-patience-required-28aa
- https://www.innoq.com/en/blog/2026/04/versteckte-kosten-spec-driven-development/
- https://standards.iteh.ai/catalog/standards/iso/8cf2bc2b-8b5e-4907-a82a-d1c5676c9e85/iso-iec-ieee-29148-2018
- https://ieeexplore.ieee.org/document/8559686
- https://en.wikipedia.org/wiki/Easy_Approach_to_Requirements_Syntax
- https://www.incose.org/docs/default-source/working-groups/requirements-wg/gtwr/incose_rwg_gtwr_v4_040423_final_drafts.pdf
- https://arxiv.org/pdf/1611.08847
- https://arxiv.org/pdf/2202.05641
- https://arxiv.org/pdf/2408.10886
- https://arxiv.org/pdf/2611.36969
- https://addyosmani.com/blog/good-spec/
- https://github.blog/ai-and-ml/github-copilot/how-to-write-a-great-agents-md-lessons-from-over-2500-repositories/
- https://arxiv.org/html/2511.12884v1
- https://arxiv.org/pdf/2604.14624
- https://automationpanda.com/2017/01/30/bdd-101-writing-good-gherkin/
- https://www.infoq.com/news/2016/09/bdd-anti-patterns
- https://www.iso.org/standard/78176.html
- https://mountaingoatsoftware.com/blog/the-dangers-of-a-definition-of-ready
- https://www.pmi.org/disciplined-agile/definition-of-ready-and-different-ways-to-use-it
- https://ozimmer.ch/practices/2022/11/22/MADRTemplatePrimer.html
- https://dev.to/rosgluk/keeping-specs-tests-and-code-in-sync-in-ai-development-jm4
- https://dev.to/irr123456/rotten-specs-83a
- https://addyosmani.com/blog/code-agent-orchestra/
- https://davidwells.io/blog/multi-agent-coding-without-worktree-chaos
- https://dev.to/pacheco/spec-driven-development-isnt-waterfall-but-it-keeps-ending-up-there-4eei
- https://dev.to/casamia918/why-spec-driven-development-fails-and-what-we-can-learn-from-it-2pec
