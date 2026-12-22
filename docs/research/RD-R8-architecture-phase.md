# RD-R8 — The Architecture Phase: From Approved Requirements to a Buildable, Guarded Design

- **Date:** 2026-12-18
- **Status:** `RESEARCH (non-normative)`
- **ID prefix:** `RD-ARC-###` (78 items)
- **Round:** 2 (builds on RD-R1 … RD-R5; does not repeat them)

## Scope

The phase between closed requirement documents (BRS, PRD, SRS, TRD) and the backend build: system design, solution architecture and software architecture that AI agents draft and one owner decides. Covered: which decisions are made up front and which are deferred, a complete up-front decision set, documentation formats (C4, arc42, ADRs), fitness functions and architecture tests, modular monolith versus microservices evidence in 2025–2026, expensive data-model and API mistakes, architecture failures typical of AI-generated systems, design-time threat modeling and architecture review checklists.

Out of scope (covered elsewhere): code-level clean-code rules, API lint and migration lint details (RD-R3 `RD-CCA-045…061`), scaling problems (RD-R1), AI agents inside products, frontend and design.

## Method

1. Keyword greps (not full reads) of `AK-CORE.md`, `AK-CORE-SRS.md`, `AK-CORE-TRD.md`, `docs/research/AK-CORE-RD.md` and RD-R3 to mark each item `PRESENT`, `PARTIAL` or `GAP` in AK-Core and to avoid duplicates.
2. Web research inside the shared budget: **18 of 18 WebSearch calls and 8 of 8 WebFetch calls used.**
3. Sources opened and read (basis for `VERIFIED`): arXiv 2605.02741 (AI-generated smells), arXiv 2602.07609 (LLMs detecting ADR violations), arXiv 2609.30334 (focus group: what remains human in architecture), O'Reilly Radar "Coding agents love decision records", Bytebase "Postgres Row-Level Security footguns", martinfowler.com "Threat Modeling Guide for Software Teams", Nx Conformance documentation, and one secondary article on the CNCF survey and microservices consolidation.

## Limitations (read before using any item)

- WebSearch returned **titles and URLs only, no snippets**. A source located this way but not opened is labelled `PARTIALLY_VERIFIED` at most; the claim text then comes from the author's own knowledge and the title only shows that the topic is reported there.
- `UNVERIFIED` items are established engineering practice recalled from knowledge (for example arc42, C4, ATAM, LINDDUN, 12-factor, PostgreSQL behaviour). No source was opened for them in this session.
- The microservices statistics come from a **secondary** article. Its "42% consolidating" figure is cited there from another blog, not from the CNCF report itself, and the article's own survey link points to a 2024 report. Treat that number as weak.
- The AI-smells study (arXiv 2605.02741) used Python, one agent framework (MetaGPT) and one model for the repository experiment. Its direction is useful; its numbers do not transfer to TypeScript or to Claude Code.
- Not verified this session: PostgreSQL 18 feature details, BullMQ/Valkey eviction requirements, exact pillar lists of the three cloud frameworks, existence and maturity of ArchUnitTS / ts-arch / LikeC4, the USENIX Security 2025 package-hallucination numbers, and the GitLab 2017 postmortem details. Each is flagged where used.
- Coverage labels (`PRESENT` / `PARTIAL` / `GAP`) rest on keyword greps, not on a full reading of the specification.
- Opened pages were read through the fetch tool's summarising model. Short phrases in quotation marks are as that tool reported them and may be paraphrases; check the original before quoting them in client material.

## Confidence labels

| Label | Meaning here |
|---|---|
| `VERIFIED` | The source was opened in this session and supports the stated claim |
| `PARTIALLY_VERIFIED` | Source found by search (title + URL only), or an opened source supports only part of the claim |
| `UNVERIFIED` | From the author's knowledge; no source opened |

## Catalog map

| Group | IDs | Theme |
|---|---|---|
| A | 001–012 | Phase process and decision governance with AI agents |
| B | 013–038 | The up-front decision set (one-way doors) |
| C | 039–043 | Architecture documentation: C4, arc42, ADRs as code |
| D | 044–050 | Fitness functions and architecture tests |
| E | 051–054 | Modular monolith versus microservices: 2025–2026 evidence |
| F | 055–059 | Data-model mistakes that are expensive later |
| G | 060–064 | API design mistakes that are expensive later |
| H | 065–070 | Architecture failures typical of AI-generated systems |
| I | 071–075 | Threat modeling at design time |
| J | 076–078 | Architecture review checklists |

---

## A. Phase process and decision governance

### RD-ARC-001 — Classify by reversal cost, and re-check it: reversibility decays
- **Problem / practice:** Decisions are sorted into one-way and two-way doors once, at design time. A decision that is cheap to reverse on day 1 (ID format, tenant key, public URL shape) becomes one-way after real data, external clients or app-store builds exist.
- **Why it matters:** Teams treat an early "two-way door" as still reversible months later and discover the reversal needs a data migration or a client release.
- **Remedy (2026):** Record for every significant decision the reversal cost **now** and **after first production data / first external consumer**. Add a "door closes at" event (for example `DATA-FREEZE`, first public API consumer, first store release).
- **AK-Core implication:** Part 7.1 has the two door types (`PRESENT`). Add two fields to the ADR template: `reversal_cost_after_launch` and `door_closes_at: <gate>`; the gate check lists all doors that close at that gate.
- **Source / confidence:** https://thoughtbot.com/blog/one-way-vs-two-way-door-decisions ; https://dev.to/saeedhbi/reversibility-decays-what-bezoss-framework-misses-about-technical-decisions-4kna (titles only). `PARTIALLY_VERIFIED`

### RD-ARC-002 — A deferred decision needs a trigger and a default, or it is a forgotten decision
- **Problem / practice:** "Decide at the last responsible moment" is used to postpone, with no record of when that moment is.
- **Why it matters:** Unattended agents reach the point where the decision is needed, cannot ask, and silently pick something. That is the worst way to make a one-way decision.
- **Remedy (2026):** A decision backlog where each open item has: owner, trigger (gate or event), the default the agent applies if no answer exists, and whether applying the default is allowed without the owner (two-way only).
- **AK-Core implication:** `ai/OPEN-QUESTIONS.md` and `ai/ASSUMPTIONS.md` exist (`PRESENT`). Add fields `decide_by_gate`, `default_if_unanswered`, `door_type`; a validator blocks a gate when a one-way item with that `decide_by_gate` is still open.
- **Source / confidence:** https://hackernoon.com/the-last-responsible-moment-in-strategic-decision-making (title only); concept from Lean Software Development (Poppendieck, 2003). `PARTIALLY_VERIFIED`

### RD-ARC-003 — A fixed architecture intake: about 26 decisions, each multiple choice with a kernel default
- **Problem / practice:** Agents derive architecture from requirement documents and fill gaps with assumptions. Context that only the owner has (team skills, budget, client constraints, strategy) is missing.
- **Why it matters:** A 2026 focus group of 22 architecture experts concluded that AI does not know team skills, strategic goals or company constraints, so humans must set these baselines (paraphrased).
- **Remedy (2026):** One generated intake per project that walks the decision set of Group B. Each question is pre-answered by an agent with the kernel default, the evidence (`FR-*`/`NFR-*` IDs) and the consequence of each option. The owner only picks options.
- **AK-Core implication:** New artifact `docs/06-architecture/ARCH-INTAKE.md` (+ machine-readable `arch-intake.yaml`) generated from PRD/SRS; ADRs are generated from the answers. Fits the owner rule "no free-text questions".
- **Source / confidence:** https://arxiv.org/pdf/2609.30334 (van Heesch, Zimmermann, Kohls; EuroPLoP 2026 focus group, experience report). `VERIFIED`

### RD-ARC-004 — Decide by exception, or approval becomes "fly-by"
- **Problem / practice:** The owner is shown every ADR and every diagram and approves them in bulk.
- **Why it matters:** The same focus group names "cognitive debt": understanding erodes through accepting plausible decisions, shallow engagement and routine "fly-by" approval (paraphrased).
- **Remedy (2026):** The phase summary shows only (a) deviations from kernel defaults and (b) one-way doors. Cap it (for example at 12 decisions per gate). Each line carries the consequence, the reversal cost and the rejected option.
- **AK-Core implication:** `AK-CORE.md` 2.4 phase summaries exist (`PRESENT`). Add an architecture "decision digest" section with a hard cap and a rule: kernel-default two-way decisions are listed in an appendix, not in the approval list.
- **Source / confidence:** https://arxiv.org/pdf/2609.30334. `VERIFIED`

### RD-ARC-005 — Accountability stays with a named human: "It should never be 'the AI did it'"
- **Problem / practice:** AI drafts ADRs, C4 documentation and threat analysis; nobody is recorded as accountable for the decision itself.
- **Why it matters:** Focus-group participants agreed that AI can generate and evaluate options but the architect makes the final decision and stays accountable. They also doubted that one person will be accepted as accountable for a large AI-managed system.
- **Remedy (2026):** Signed owner approval for one-way doors; an "owner can explain it" check: a one-page plain-language summary of what is being accepted and the top three risks.
- **AK-Core implication:** Rule 4 "agents never approve gates" (`PRESENT`). Add the one-page "what you are accepting" brief to the architecture gate package; for higher risk tiers add a human second reader.
- **Source / confidence:** https://arxiv.org/pdf/2609.30334. `VERIFIED`

### RD-ARC-006 — Solution-space blindness: the first working design anchors everyone
- **Problem / practice:** The agent proposes one plausible architecture; alternatives are written afterwards to justify it.
- **Why it matters:** Named as a risk by the focus group: an AI's working solution may keep architects from exploring the full solution space.
- **Remedy (2026):** For each one-way door, two options are produced **independently** (second model, no access to the first proposal) before the ADR is written. The ADR steelmans the rejected option.
- **AK-Core implication:** Part 7.3 requires ≥ 2 options and a weighted matrix (`PRESENT`). Add: for one-way doors the second option comes from Codex in review mode, blind to Claude's proposal (`GAP`).
- **Source / confidence:** https://arxiv.org/pdf/2609.30334. `VERIFIED`

### RD-ARC-007 — ADRs are the agents' long-term memory; state their legal force in `AGENTS.md`
- **Problem / practice:** Agents have little memory across sessions and a narrow view of the code. Without recorded decisions they infer intent from code and mistake an implementation detail for a rule.
- **Why it matters:** Practitioner report (October 2026): decisions kept in the repository stop agents from digging through issues and chat history, and make misreading intent less likely.
- **Remedy (2026):** ADRs as Markdown in the repository. `AGENTS.md` states: accepted = binding, proposed = context only, superseded = history only.
- **AK-Core implication:** ADRs live in `docs/06-architecture/adr/` (`PRESENT`). Add the three status semantics to the governed `AGENTS.md` and an index file agents read first (`GAP`).
- **Source / confidence:** https://oreilly.com/radar/coding-agents-love-decision-records/ (Duncan Davidson, 2026-10-02). `VERIFIED`

### RD-ARC-008 — Agents obey stale ADRs more rigidly than humans do
- **Problem / practice:** An accepted ADR that no longer fits is followed anyway.
- **Why it matters:** Reported case: an agent kept an outdated storage abstraction for a new feature because an ADR still called it mandatory, and added a compatibility layer instead of flagging the mismatch.
- **Remedy (2026):** A stop-and-flag rule: when a task conflicts with an accepted ADR the agent stops and proposes changing the task or the ADR. Every ADR carries revisit triggers.
- **AK-Core implication:** The CONFLICT rule exists in `AGENTS.md` (`PRESENT`). Add `revisit_when:` to the ADR template and a lint that flags new adapter/compatibility layers created without an ADR reference (`GAP`).
- **Source / confidence:** https://oreilly.com/radar/coding-agents-love-decision-records/. `VERIFIED`

### RD-ARC-009 — ADR bloat: agents turn clarifications into amendments and details into rules
- **Problem / practice:** When agents may update decision records, the records grow: deliberation is kept, cross-references are restated, implementation details become rules.
- **Why it matters:** Long ADRs cost context on every session and are hard for the owner to read, which feeds RD-ARC-004.
- **Remedy (2026):** Current text only (git is the changelog); one rule lives in one ADR and is cross-referenced elsewhere; a length limit; agents propose ADR changes, they do not apply them.
- **AK-Core implication:** Add ADR lint: decision body ≤ about 400 words, no "amendment" sections, every rule ID unique across ADRs (`GAP`). ADR edits go through the `change-request` skill.
- **Source / confidence:** https://oreilly.com/radar/coding-agents-love-decision-records/. `VERIFIED`

### RD-ARC-010 — An LLM reviewer cannot be the only guard for ADR compliance
- **Problem / practice:** "The reviewer agent checks that code follows the ADRs."
- **Why it matters:** Study on 980 ADRs from 109 repositories: the best model reached 0.911 accuracy on 305 validated samples; of the misjudged cases, 42.39% concerned infrastructure and deployment decisions (Terraform, Docker, Kubernetes, CI/CD) and 26.09% principle- or intent-level decisions. The weakest class was "code is insufficient to answer". The authors recommend LLMs as early warning only, combined with static analysis.
- **Remedy (2026):** Each ADR names its guard. Order of preference: deterministic check (lint, test, policy) → LLM review as a warning → scheduled human review for decisions that cannot be checked from code.
- **AK-Core implication:** The ADR template already has "fitness functions guarding this decision" (`PRESENT`). Make the field mandatory with an explicit value `review-only` that requires an owner-accepted risk note (`GAP`).
- **Source / confidence:** https://arxiv.org/html/2602.07609v1 (Su et al., 2026-02-07). `VERIFIED`

### RD-ARC-011 — Prove non-default decisions with a time-boxed spike before the door closes
- **Problem / practice:** A decision outside the kernel's proven path (new datastore, provider, protocol) is accepted on paper.
- **Why it matters:** Integration surprises appear in the backend build, when the schema and contracts already depend on the decision.
- **Remedy (2026):** A walking skeleton for every non-default choice: one thin flow through all affected layers, running in CI, with a measured result. Time-box it (for example ≤ 1 day of agent work).
- **AK-Core implication:** The kernel is the skeleton for defaults. Rule to add: an ADR that deviates from the kernel stack is `proposed` until a spike evidence record exists (`PARTIAL`: AK1 does this for AK-Core itself, not per project).
- **Source / confidence:** Established practice (walking skeleton; risk-driven architecture). `UNVERIFIED`

### RD-ARC-012 — The phase needs a machine-checkable exit, an order of work and a budget
- **Problem / practice:** "Architecture is done" is a feeling. AK-Core's project gates run `DOCS-REVIEW` → `BOOTSTRAP` → `DATA-FREEZE`; no project-level gate is dedicated to architecture.
- **Why it matters:** The owner's workflow puts a distinct architecture step between approved documents and the unattended backend run. Without an exit check, agents either start building on open one-way doors or keep designing.
- **Remedy (2026):** Order: context (C4 L1) → quality scenarios → decision set → containers (L2) → module map → data-model draft → API style → threat model v0 → capacity and cost estimate → independent review. Exit check: every FR maps to a module; every top NFR has a scenario and a guard; all one-way doors have accepted ADRs; no open one-way question; threat model v0 and cost estimate exist. Budget the phase in time and tokens, proportional to the risk tier.
- **AK-Core implication:** Decide whether to add a project gate (owner question 1). Either way, add an automated `arch-ready` validator and per-feature detailed design stays out of this phase (`GAP`).
- **Source / confidence:** Local grep of `AK-CORE.md` gate table (lines 2695–2712) for the gap; practice from own knowledge. `PARTIALLY_VERIFIED`

---

## B. The up-front decision set (one-way doors)

Each item is one decision the intake must settle before the backend build. "Default" means the AK-Core kernel default where one exists.

### RD-ARC-013 — Tenancy model
- **Problem / practice:** Single tenant, pooled (shared tables + `tenant_id`), schema per tenant or database per tenant. Changing it later means rewriting every query path and migrating all data.
- **Why it matters:** It fixes isolation strength, noisy-neighbour behaviour, per-tenant backup/restore, residency options and cost per tenant.
- **Remedy (2026):** Pooled with `tenant_id` + Row-Level Security as the default; database per tenant only for contractual isolation or residency, by ADR. Record the answer to "can one tenant be restored or exported alone?".
- **AK-Core implication:** `tenant_id` on all tenant-scoped tables in single mode and RLS in the multi pack (`PRESENT`, `AK-CORE.md` line 981). Add the per-tenant restore/export question to the intake.
- **Source / confidence:** https://docs.aws.amazon.com/prescriptive-guidance/latest/saas-multitenant-managed-postgresql/rls.html (title only); local spec grep. `PARTIALLY_VERIFIED`

### RD-ARC-014 — RLS that is silently off: owner bypass, missing `WITH CHECK`, privileged roles
- **Problem / practice:** `ENABLE ROW LEVEL SECURITY` does not apply to the table owner; superusers and `BYPASSRLS` roles skip it; a `USING` clause without `WITH CHECK` lets a user insert or update rows they cannot read back.
- **Why it matters:** Tests run as an exempt role make broken policies look correct. The application then ships with no isolation.
- **Remedy (2026):** `ALTER TABLE … FORCE ROW LEVEL SECURITY`; the application connects as a non-owner role without `BYPASSRLS`; every policy has `USING` and `WITH CHECK`; isolation tests run as the application role; prefer `RESTRICTIVE` policies, because permissive ones combine with OR and widen access.
- **AK-Core implication:** None of `FORCE ROW LEVEL SECURITY`, `WITH CHECK` or the role split appear in the spec (`GAP` by grep). Add them to the Multi-Tenancy pack contract and to a schema fitness function (RD-ARC-049).
- **Source / confidence:** https://www.bytebase.com/blog/postgres-row-level-security-footguns/ (2025-09-05). `VERIFIED`

### RD-ARC-015 — Tenant context must be scoped per transaction when connections are pooled
- **Problem / practice:** Pooled connections share one database role, so `current_user` does not identify the tenant. A tenant ID set at session level can leak to the next request that reuses the connection.
- **Why it matters:** This is a cross-tenant data leak that no unit test sees and that appears only under load.
- **Remedy (2026):** Set identity in a transaction-local setting (`SET LOCAL` / `set_config(name, value, true)`) inside the same transaction as the queries; clients cannot set it themselves; a request without tenant context fails closed (policy returns no rows).
- **AK-Core implication:** Kernel database module: one transaction wrapper that sets tenant context; a lint that forbids queries outside it; a concurrency test that interleaves two tenants on one pooled connection (`GAP`).
- **Source / confidence:** https://www.bytebase.com/blog/postgres-row-level-security-footguns/ (pooling and session variables: `VERIFIED`); https://dev.to/m_zinger_2fc60eb3f3897908/why-tenant-context-must-be-scoped-per-transaction-3aop (title only). `VERIFIED`

### RD-ARC-016 — RLS side doors and cost: unique indexes, views, exports, slow policies
- **Problem / practice:** Global unique constraints reveal other tenants' values through duplicate-key errors; views owned by a privileged role read past RLS; materialized views and exports copy all tenants' rows; policies with subqueries or non-`LEAKPROOF` functions force sequential scans.
- **Why it matters:** Isolation is lost outside the main table path, or every read becomes slow.
- **Remedy (2026):** Tenant-scoped unique indexes (`(tenant_id, lower(email))`); `security_invoker` views on PostgreSQL 15+; filter inside every materialized view, report and export; index every policy column; keep policies to simple indexed comparisons.
- **AK-Core implication:** Data conventions (Part 12.2): unique indexes on tenant-scoped tables start with `tenant_id`; export and reporting modules must take tenant context explicitly; checks in RD-ARC-049 (`GAP`).
- **Source / confidence:** https://www.bytebase.com/blog/postgres-row-level-security-footguns/. `VERIFIED`

### RD-ARC-017 — Identity model: who owns the user record and the credentials
- **Problem / practice:** Build identity in the kernel or delegate to an external identity provider; one identity per user or several linked ones; organisations and memberships; enterprise SSO (SAML/OIDC), provisioning, passkeys.
- **Why it matters:** Using the e-mail address as the user key, or letting a vendor own user IDs and password hashes, makes account linking, SSO retrofits and a provider change very costly. Vendor articles put the cost on either side; they are not neutral.
- **Remedy (2026):** Internal stable user ID; identities (password, passkey, OIDC, SAML) as child records; e-mail is an attribute, never a key; organisation/membership modelled even when there is one organisation; any external provider sits behind an adapter with a documented export path for users and credentials.
- **AK-Core implication:** Kernel identity modules should be the default and external IdPs an adapter (owner question 10). Add "enterprise SSO expected within 12 months?" to the intake.
- **Source / confidence:** https://securityboulevard.com/2025/09/a-cross-team-risk-map-of-in-house-ciam-for-b2b-b2c-apps/ ; https://clerk.com/articles/build-vs-buy-authentication-the-real-cost-of-rolling-your-own-auth (titles only; vendor sources). `PARTIALLY_VERIFIED`

### RD-ARC-018 — Authorization model decided before the first endpoint
- **Problem / practice:** Roles only, roles + resource ownership, attribute rules or relationship-based access. Where it is enforced (route, service, query) and how permissions are named.
- **Why it matters:** Object-level authorization failures lead the OWASP API Security Top 10 (2023). Retrofitting ownership checks into finished endpoints is the classic source of IDOR bugs, and AI-generated endpoints routinely check "is logged in" but not "owns this object".
- **Remedy (2026):** A permission catalogue (`resource:action`) and an authorization matrix (role × resource × action × ownership rule) as an architecture artifact; enforcement in one policy layer; a negative test per endpoint (other user, other tenant).
- **AK-Core implication:** "Every route has a permission" lint and `docs/11-security` authz matrix exist (`PRESENT`). Add generated cross-user and cross-tenant negative tests from the matrix (`PARTIAL`).
- **Source / confidence:** OWASP API Security Top 10 2023 (not opened). `UNVERIFIED`

### RD-ARC-019 — Primitive types frozen on day one: IDs, time, money, locale
- **Problem / practice:** ID type and exposure, timestamp type, money representation, currency exponent, text collation and case rules.
- **Why it matters:** These appear in every table, contract and client. A change touches everything. The PostgreSQL wiki's "Don't Do This" list exists because the same mistakes repeat (timestamp without time zone, the `money` type, `serial`, `char(n)`).
- **Remedy (2026):** UUIDv7 keys; never expose sequential IDs; note that UUIDv7 reveals creation time, so use a separate opaque public ID where that matters. `timestamptz` in UTC plus business time zone per tenant; integer minor units plus ISO 4217 currency, with the exponent taken from a table (0, 2 or 3 decimals), never assumed to be 2. PostgreSQL 18 is reported to ship a native `uuidv7()` (not verified this session).
- **AK-Core implication:** Part 12.2 covers keys, money and time (`PRESENT`). Add: currency-exponent table, the UUIDv7 time-leak note, and a check whether database-side `uuidv7()` should replace application-side generation (`PARTIAL`).
- **Source / confidence:** https://wiki.postgresql.org/wiki/Don't_Do_This (title only); local spec grep. `PARTIALLY_VERIFIED`

### RD-ARC-020 — Data lifecycle: deletion, retention, erasure, audit and history
- **Problem / practice:** Per entity: hard delete, soft delete or archive; retention period; right-to-erasure handling; which changes need "who changed what, when"; whether history is an audit log, effective-dated rows or events.
- **Why it matters:** History that was not recorded cannot be recreated. Soft delete breaks unique constraints and leaks into every query. Erasure duties conflict with immutable audit logs unless personal data is separated from the audit trail.
- **Remedy (2026):** A lifecycle table in the data dictionary (entity → delete mode, retention, erasure method, audit level). Audit log append-only and referencing subjects by ID, with personal data kept outside so it can be erased or anonymised. Partial unique indexes when soft delete is used.
- **AK-Core implication:** 12.4 asks for deletion and retention rules and K-audit exists (`PRESENT`). Add the lifecycle table as a `DATA-FREEZE` criterion and the audit/erasure separation rule (`PARTIAL`).
- **Source / confidence:** Own knowledge. `UNVERIFIED`

### RD-ARC-021 — API style per consumer type
- **Problem / practice:** REST + OpenAPI, GraphQL, RPC (tRPC/gRPC) or a mix, chosen by fashion.
- **Why it matters:** Each style fixes tooling, caching, error handling, authorization granularity and client generation. Mixed styles double the security surface.
- **Remedy (2026):** One default (REST + OpenAPI 3.1 generated from the contract source). Anything else by ADR that names the consumer who needs it. List consumer types up front: first-party web, admin, mobile, third parties, webhooks, internal jobs.
- **AK-Core implication:** REST/OpenAPI default in Part 13 (`PRESENT`). Intake question: "Will third parties call this API within 12 months?" It changes versioning, rate limits, API keys and documentation effort.
- **Source / confidence:** Own knowledge; RD-R3 `RD-CCA-045`. `UNVERIFIED`

### RD-ARC-022 — Compatibility policy, with mobile clients that cannot be force-updated
- **Problem / practice:** Versioning scheme, deprecation period, and how old mobile builds are handled.
- **Why it matters:** A web client updates with the server. A store-distributed app keeps calling old contracts for months. Without a minimum-version mechanism shipped in the **first** release, a breaking change has no safe path. Over-the-air updates cannot replace native code.
- **Remedy (2026):** Additive-only inside a major version; breaking-change diff in CI; a "minimum supported client version" endpoint and a force-update screen in mobile release 1; deprecation headers; contract tests against the oldest supported client.
- **AK-Core implication:** `/api/v1`, additive rule, `Deprecation`/`Sunset` headers (`PRESENT`). Verify the Expo kernel ships min-version + force-update from release 1 and that CI keeps an "oldest supported client" contract test (`PARTIAL`).
- **Source / confidence:** Own knowledge; RD-R3 `RD-CCA-047/048`. `UNVERIFIED`

### RD-ARC-023 — Synchronous versus asynchronous boundary
- **Problem / practice:** Which operations answer inside the request and which become jobs or events; delivery guarantee, ordering needs, retry and dead-letter policy.
- **Why it matters:** A third-party call inside a request ties availability and latency to that provider. A database write followed by "then enqueue" loses messages on a crash between the two.
- **Remedy (2026):** Rule of thumb for the ADR: third-party calls, fan-out and anything above a set latency budget go asynchronous. At-least-once delivery + idempotent consumers + transactional outbox. Ordering only where a named requirement needs it. Every queue has a retry limit, backoff, dead-letter handling and an owner.
- **AK-Core implication:** Outbox and events exist (`PRESENT`; RD-R3 `RD-CCA-020`). Add to the TRD runtime views a table "operation → sync/async → reason → failure behaviour" (`PARTIAL`).
- **Source / confidence:** Own knowledge. `UNVERIFIED`

### RD-ARC-024 — Queue store configuration is a design decision, not an ops detail
- **Problem / practice:** One Valkey/Redis instance serves cache and queues. Cache needs eviction; queues must never lose keys.
- **Why it matters:** With an evicting memory policy, queued jobs can vanish under memory pressure. BullMQ's production guidance is recalled as requiring `maxmemory-policy noeviction` (not verified this session).
- **Remedy (2026):** Separate logical roles: a queue instance (no eviction, persistence on) and a cache instance (eviction on, no persistence needed). Because of the outbox, losing the queue must lose no business fact; test that by wiping the queue store in a drill.
- **AK-Core implication:** Part 12.8 says Valkey is "never the only copy of business data" (`PRESENT`). Add two instance roles to the Compose template and a "wipe queue store, then recover from outbox" test (`GAP`).
- **Source / confidence:** Own knowledge of BullMQ and Valkey. `UNVERIFIED`

### RD-ARC-025 — Caching policy: none until measured, and always tenant-keyed
- **Problem / practice:** Caches added during design "for performance".
- **Why it matters:** Each cache adds invalidation bugs, and a cache key without tenant or permission scope serves one user's data to another.
- **Remedy (2026):** Default "no application cache"; a cache needs a measured slow path, a named owner, TTL, invalidation event and stampede protection. Keys include tenant and, where relevant, the permission scope. HTTP/CDN caching only for explicitly public responses.
- **AK-Core implication:** Key namespace and mandatory TTL exist (`PRESENT`). Add tenant segment to the key convention and a lint on cache keys in tenant-scoped modules (`PARTIAL`).
- **Source / confidence:** Own knowledge. `UNVERIFIED`

### RD-ARC-026 — File storage design
- **Problem / practice:** Where files live, how they are uploaded and served, and who may read them.
- **Why it matters:** Files proxied through the API exhaust memory and workers; public buckets leak private documents; missing tenant prefixes make per-tenant export and deletion impossible; egress pricing dominates cost for media-heavy products.
- **Remedy (2026):** Object storage; direct uploads with short-lived signed URLs and server-side validation of type and size; malware scan before a file becomes visible; private by default with signed, expiring read URLs; object keys prefixed by tenant; lifecycle rules for temporary uploads; an image/derivative pipeline as a job.
- **AK-Core implication:** Signed URLs, ownership checks and lifecycle rules exist (`PRESENT`). Add tenant-prefixed keys and an egress estimate to the cost model (`PARTIAL`).
- **Source / confidence:** Own knowledge; local spec grep. `UNVERIFIED`

### RD-ARC-027 — Search: PostgreSQL first, external engine by ADR
- **Problem / practice:** A search engine is added on day one "because search".
- **Why it matters:** A second datastore needs indexing pipelines, consistency handling, backup and its own security model, including tenant filtering in every query.
- **Remedy (2026):** Start with PostgreSQL full-text search and trigram indexes. Decide up front the languages to support, since stemming and tokenisation differ per language and the default configuration is weak for many. Define the trigger for an external engine (measured relevance or latency failure).
- **AK-Core implication:** `pg_trgm`/`unaccent` listed (`PRESENT`). Add "search languages" and "typo tolerance needed?" to the intake.
- **Source / confidence:** Own knowledge. `UNVERIFIED`

### RD-ARC-028 — Payments: ledger and reconciliation are architecture, not integration
- **Problem / practice:** Payments are scoped as "integrate a gateway and add a button". Balances are stored as a mutable column.
- **Why it matters:** Practitioner reports describe months lost after treating a ledger as an ordinary table. Without append-only double-entry records, refunds, partial captures, disputes and payouts cannot be explained or audited.
- **Remedy (2026):** Provider behind an adapter; append-only double-entry ledger (balances derived); provider webhooks treated as untrusted, verified, deduplicated and replayable; a daily reconciliation job comparing provider reports with the ledger; idempotency keys on every money-moving call; a payment state machine.
- **AK-Core implication:** Risk tier "real payments" demands a payment threat model, idempotency, reconciliation and audit (`PRESENT`). Add "ledger: append-only double entry" as an explicit default and a ledger-invariant fitness test (debits = credits) (`PARTIAL`).
- **Source / confidence:** https://hackernoon.com/we-treated-our-ledger-like-a-database-table-it-cost-us-six-months ; https://medium.com/slope-stories/solving-the-five-most-common-pitfalls-from-building-a-payments-ledger-0afe1a6eceae (titles only). `PARTIALLY_VERIFIED`

### RD-ARC-029 — Notifications: channels, consent and provider failover
- **Problem / practice:** E-mail, SMS, push and in-app messages sent directly from feature code.
- **Why it matters:** No central place for preferences, consent, rate limits, retries, localisation or provider change. Mixing marketing and transactional mail harms deliverability and can break consent law.
- **Remedy (2026):** One notification module: event → template (localised) → channel selection by user preference and consent → provider adapter with fallback; transactional and marketing streams separated; every send logged with outcome; per-tenant and per-user limits.
- **AK-Core implication:** Kernel notification and consent records exist (`PRESENT`). Intake questions: channels in scope, marketing messages yes/no, second provider needed yes/no.
- **Source / confidence:** Own knowledge. `UNVERIFIED`

### RD-ARC-030 — Internationalisation decided before the schema freezes
- **Problem / practice:** Languages, right-to-left, translated **content** (not only interface strings), locale negotiation, number/date/calendar formats.
- **Why it matters:** Adding translated content later changes table shapes, unique constraints (slugs per locale), search and caching.
- **Remedy (2026):** Decide at intake: interface languages, content languages, RTL yes/no, per-tenant default locale. Translated content in translation tables keyed by locale; formatting only at the edge.
- **AK-Core implication:** 12.4 asks "could this need translations?" (`PRESENT`). Keep it as an explicit intake decision with the answer recorded per aggregate.
- **Source / confidence:** Own knowledge; local spec grep. `UNVERIFIED`

### RD-ARC-031 — Observability baseline and SLOs set at design time
- **Problem / practice:** Logging and metrics are added after the first incident.
- **Why it matters:** Without one correlation ID from request through queue to worker, asynchronous failures cannot be traced. Without SLOs there is no objective basis for alerts or for the topology choice.
- **Remedy (2026):** OpenTelemetry traces, metrics and logs; W3C trace context propagated into job payloads; tenant and user identifiers as attributes without personal data; two or three SLOs per product (availability and latency of the critical journeys); an explicit telemetry cost and cardinality budget.
- **AK-Core implication:** TRD sections 14–15 exist (`PRESENT`). Add a fitness test: a request that enqueues a job yields one trace spanning both (`GAP`).
- **Source / confidence:** Own knowledge. `UNVERIFIED`

### RD-ARC-032 — Deployment topology chosen by SLO, team size and budget
- **Problem / practice:** Kubernetes, service mesh or serverless chosen before the load model exists.
- **Why it matters:** A secondary report on the CNCF survey states service-mesh adoption fell from 18% (Q3 2023) to 8% (Q3 2025), a sign that teams are retreating from operational complexity. For one owner, every platform component is on-call load.
- **Remedy (2026):** Start with the smallest topology that meets the SLO: one host or a small managed container platform, managed or well-backed-up PostgreSQL, scale up before out. Write the back-of-envelope load model first. Keep the application twelve-factor so the topology stays a two-way door.
- **AK-Core implication:** Docker + Caddy default (`PRESENT`). Record the measurable triggers for the next topology step (for example sustained CPU, an availability SLO the single host cannot meet).
- **Source / confidence:** https://www.softwareseni.com/the-great-microservices-consolidation-what-the-cncf-2025-survey-reveals-about-industry-trends (2026-01-23; secondary). The statistic is as stated by that page; the practice is own knowledge. `PARTIALLY_VERIFIED`

### RD-ARC-033 — Environments and parity
- **Problem / practice:** Which environments exist, how close staging is to production, what data it holds, who may deploy.
- **Why it matters:** "Works in staging" fails when staging differs in database version, proxy, queue configuration or data volume. Production data copied to staging is a privacy incident.
- **Remedy (2026):** Local, ephemeral CI, staging and production from the same images and the same infrastructure definition; staging data anonymised and scaled; configuration only through environment; preview environments for client review.
- **AK-Core implication:** Part 21 covers environments and anonymised staging data (`PRESENT`). Intake: is a client-visible preview environment needed, and from which gate?
- **Source / confidence:** Own knowledge (twelve-factor); local spec grep. `UNVERIFIED`

### RD-ARC-034 — Backup and disaster recovery as owner-chosen numbers
- **Problem / practice:** "We have backups" with no recovery point objective (RPO), no recovery time objective (RTO) and no restore ever performed.
- **Why it matters:** The best-known case is the 2017 GitLab database incident, where several backup mechanisms turned out not to work and hours of production data were lost (recalled; postmortem not re-opened). Search results show the same pattern still being reported in 2025–2026.
- **Remedy (2026):** RPO and RTO per project as numbers picked from tiers; continuous WAL archiving for point-in-time recovery when RPO is below a day; off-site, immutable copies; an automated restore test on a schedule that measures actual RTO; backups of object storage and secrets, not only the database.
- **AK-Core implication:** Restore drill is a release gate (`PRESENT`). Add RPO/RTO tiers to the intake (owner question 8) and a scheduled automated restore job after launch, not only at release.
- **Source / confidence:** https://grokdatum.github.io/grokdevops-wiki/library/patterns/silent-corruption/untested-backup ; https://builder.aws.com/content/3LUoT5wYDZjs4l1uDfYDN0ekCUc/my-backup-existed-could-i-actually-restore-it (titles only). `PARTIALLY_VERIFIED`

### RD-ARC-035 — Cost ceilings and denial-of-wallet
- **Problem / practice:** Usage-priced services (serverless, bandwidth, AI tokens, SMS, maps) have no upper bound by default. Budget alerts arrive after the money is spent.
- **Why it matters:** Reports found: a USD 104K bill for a static site, a USD 30K invoice after an AI agent loop on a cloud model service (May 2026), a rogue serverless function costing USD 10K, and "denial of wallet" described as an attack class (August 2025). A July 2026 incident showed that provider cost **estimates** themselves can be wrong.
- **Remedy (2026):** Per environment a monthly ceiling; hard caps where the provider offers them; alerts at 50/80/100%; autoscaling maximums; per-tenant and per-user quotas on every metered feature; kill switches that degrade expensive features first; rate limits at the edge.
- **AK-Core implication:** Budget caps for AI and messaging exist as a config test (`PARTIAL`). Extend to every metered provider in the adapter contract (`max_monthly_spend`, `on_ceiling: degrade|stop|alert`) and decide the behaviour (owner question 9).
- **Source / confidence:** https://dev.to/beyondit/i-watched-a-developer-get-a-104k-bill-for-a-static-site-heres-what-i-learned-13ba ; https://www.theregister.com/saas/2026/05/14/bedrock-and-a-hard-place-claude-adventure-leaves-aws-user-staring-down-30k-invoice/5238153?rand=290 ; https://dev.to/chrlie/the-bug-that-cost-us-10000-a-postmortem-on-a-rogue-aws-lambda-function-2m28 ; https://www.infoq.com/news/2025/08/denial-of-wallet-attack-cloud ; https://www.infoq.com/news/2026/07/aws-billing-estimates-incident/ (titles only). `PARTIALLY_VERIFIED`

### RD-ARC-036 — Data residency recorded at intake
- **Problem / practice:** Region is picked by latency or price. Later a client or regulator requires that personal data stays in a country or region.
- **Why it matters:** Retrofitting residency touches the database, object storage, backups, logs, analytics, e-mail and every third-party processor. Engineering articles describe it as an infrastructure design problem and as "architecture debt" of regional expansion.
- **Remedy (2026):** Record a home region and a yes/no decision "may personal data leave the region" per project. Keep region as configuration. List every processor that receives personal data with its region. Reserve a tenant → region mapping in the tenancy model even if unused.
- **AK-Core implication:** "Residency" appears twice in the spec (`PARTIAL`). Add the two intake fields and a processor register in `docs/11-security`; multi-region stays a pack.
- **Source / confidence:** https://www.infoq.com/articles/understanding-architectures-multiregion-data-residency/ ; https://www.simform.com/blog/regional-expansion-architecture-debt/ ; https://hackernoon.com/data-residency-is-not-a-legal-problem-it-is-an-infrastructure-design-problem (titles only). `PARTIALLY_VERIFIED`

### RD-ARC-037 — Realtime and offline are one-way doors for clients
- **Problem / practice:** "Live updates" and "works offline" added as features late in the project.
- **Why it matters:** Offline-first needs client-generated IDs, a local store, a sync protocol and a conflict policy; it changes the API and the data model. Realtime needs connection authentication, fan-out and back-pressure design.
- **Remedy (2026):** Decide at intake per platform: none / read-only cache / offline queue for writes / full offline-first; and for realtime: none / polling / server-sent events / WebSocket. Pick the weakest option that meets the requirement.
- **AK-Core implication:** Offline-First Mobile and Realtime packs exist (`PRESENT`). Make both an explicit intake choice with the "weakest sufficient" default, and note that UUIDv7 keys keep client-side ID generation possible.
- **Source / confidence:** Own knowledge; local spec grep. `UNVERIFIED`

### RD-ARC-038 — Every external provider has an adapter and an exit plan
- **Problem / practice:** Provider SDKs are called from feature code; nobody records what leaving the provider costs.
- **Why it matters:** Price changes, outages and account suspensions are normal events over a product's life. AI agents also wire SDKs in wherever the task happens to be.
- **Remedy (2026):** A provider register: purpose, data sent, region, adapter interface, fallback, export path, estimated switch effort. A lint that allows provider SDK imports only inside adapter libraries.
- **AK-Core implication:** Provider adapters are a kernel rule (`PRESENT`). Add the register as a TRD section 11 table and the import-restriction rule to dependency-cruiser (`PARTIAL`). Cap non-default infrastructure components per project (owner question 14).
- **Source / confidence:** Own knowledge. `UNVERIFIED`

---

## C. Architecture documentation: C4, arc42, ADRs as code

### RD-ARC-039 — C4: two levels mandatory, the third selective, the fourth never by hand
- **Problem / practice:** Agents happily produce all four C4 levels for every module.
- **Why it matters:** Component and code diagrams go stale within days when agents change code daily; nobody reads them, yet they cost context and review time.
- **Remedy (2026):** Mandatory: system context (L1) and containers (L2), plus one deployment diagram. Component level (L3) only for modules flagged complex or high-risk. Code level (L4) only generated on demand from the code. Add dynamic diagrams for the critical flows (RD-ARC-043).
- **AK-Core implication:** TRD outline already says L1, L2 and "L3 for complex modules" (`PRESENT`). Add an explicit rule "no hand-written L4" and a criterion for "complex" (for example risk tier, number of external integrations).
- **Source / confidence:** C4 model guidance recalled from knowledge; local spec grep. `UNVERIFIED`

### RD-ARC-040 — One model, many views; AI coding makes separate diagrams lie faster
- **Problem / practice:** Each diagram is a separate Mermaid block written by an agent. Names, boundaries and arrows differ between diagrams and from the code.
- **Why it matters:** 2026 practitioner articles describe C4 diagrams drifting from reality and AI coding making it worse. A wrong container diagram misleads the next agent and the threat model built on it.
- **Remedy (2026):** Either a model-as-code tool where all views render from one model (Structurizr DSL; LikeC4 is a newer alternative, not verified), or generate the L2/L3 views from machine sources that already exist (module manifest, workspace project graph) and hand-write only L1 and runtime views. In both cases a CI check compares the model with the project graph and fails on unknown containers or dependencies.
- **AK-Core implication:** Mermaid is the only diagram format named (`PARTIAL`); no drift check (`GAP`). Decide the approach (owner question 4). The Nx project graph export and `ak.modules.yaml` are natural sources.
- **Source / confidence:** https://docs.structurizr.com/as-code ; https://docs.structurizr.com/ai ; https://dev.to/uxxu/your-c4-diagrams-are-lying-to-you-and-ai-coding-is-making-it-worse-2198 ; https://itnext.io/c4-models-are-brilliant-ai-coding-is-breaking-them-heres-what-we-re-doing-about-it-a92490fff5f6 ; https://arxiv.org/html/2510.22787v1 (titles only). `PARTIALLY_VERIFIED`

### RD-ARC-041 — arc42 is a checklist, not a page quota; agents need a two-page brief
- **Problem / practice:** A complete arc42/TRD document runs to dozens of pages. Agents either load all of it (context cost) or none of it (rules ignored).
- **Why it matters:** Architecture that is not in the agent's working context is not applied. RD-ARC-068 shows that more prose does not help either.
- **Remedy (2026):** Keep arc42 as the structure for the full document, with empty sections allowed. Generate from it a short `ARCHITECTURE.md` (about two pages): containers, module map, the ten invariants that must never be broken, links to ADRs and to the guard that enforces each invariant.
- **AK-Core implication:** The TRD outline has 20 sections (`PRESENT`). Add a generated agent brief with a size limit and a validator that every invariant in it names an ADR and a guard (`GAP`).
- **Source / confidence:** arc42 structure recalled from knowledge; local spec grep. `UNVERIFIED`

### RD-ARC-042 — Cross-cutting concepts written once, each with one canonical example
- **Problem / practice:** Error handling, validation, transactions, authorization, logging, pagination and configuration are described in prose, or not at all.
- **Why it matters:** These are the patterns that different agent sessions re-invent differently (RD-ARC-067). In the AI-smells study, agent-generated repositories showed "scattered functionality" and copy-paste invocation logic as prevalent smells.
- **Remedy (2026):** arc42 section 8 as a table: concept → rule → the one reference implementation (file path in a "golden" module) → the lint or generator that enforces it.
- **AK-Core implication:** Kernel modules are the reference implementations. Add the concept table to the TRD template and mark one kernel module as the golden example agents must copy from (`PARTIAL`).
- **Source / confidence:** https://arxiv.org/html/2605.02741v1 for the smells (`VERIFIED`); the remedy is own practice. `PARTIALLY_VERIFIED`

### RD-ARC-043 — Runtime views must show the failure paths
- **Problem / practice:** Sequence diagrams show the happy path only.
- **Why it matters:** The design decisions that hurt later live in the failure paths: timeout, retry, duplicate delivery, partial success, provider down, user double-click.
- **Remedy (2026):** For the five to seven critical flows (sign-in, payment, webhook, background job, upload, realtime, export) draw the happy path and at least: timeout, duplicate and crash-in-the-middle. Each failure path names the mechanism that handles it (idempotency key, outbox, compensation, dead letter).
- **AK-Core implication:** TRD section 6 lists the critical sequences (`PRESENT`). Add a validator: each runtime view has a "failure paths" subsection with at least three entries (`GAP`).
- **Source / confidence:** Own knowledge. `UNVERIFIED`

---

## D. Fitness functions and architecture tests

### RD-ARC-044 — Nx Conformance needs an Enterprise plan; build on the free rules
- **Problem / practice:** Planning the architecture guard on `@nx/conformance`.
- **Why it matters:** The Nx documentation states the plugin "requires an Nx Enterprise plan to function"; without a licence the commands fail without checking any rule. The same page notes the free ESLint rule `@nx/enforce-module-boundaries` only sees dependencies from TypeScript imports and `package.json`, while Conformance covers every project dependency.
- **Remedy (2026):** Free stack: `@nx/enforce-module-boundaries` (tags) + dependency-cruiser (paths, layers, cycles) + small custom scripts over the Nx project graph for non-TypeScript edges (implicit dependencies, Docker, infrastructure).
- **AK-Core implication:** Part 7.5 names Nx module-boundary lint and dependency-cruiser (`PRESENT`); "conformance" is not mentioned (correct). Record the licence fact in an ADR so no agent proposes Conformance later (owner question 5).
- **Source / confidence:** https://nx.dev/docs/enterprise/conformance.md. `VERIFIED`

### RD-ARC-045 — ArchUnit-style tests inside a module
- **Problem / practice:** Workspace-level tags protect module-to-module edges, not the layers inside a module.
- **Why it matters:** The usual erosion is inside: domain code importing the ORM or the web framework, controllers calling repositories directly, one module reading another module's tables.
- **Remedy (2026):** Path-based rules as tests: domain imports nothing from infrastructure or framework packages; `interface/` depends on `application/` only; no import of another module's `infrastructure/`; no cycles. dependency-cruiser covers this; ArchUnit-style TypeScript libraries (ts-arch, ArchUnitTS) exist as alternatives (existence and maturity not verified).
- **AK-Core implication:** Rules are listed in 7.5 (`PRESENT`). Ship them as one shared rule set per module shape (`hexagonal` / `thin-crud`) so a new module is guarded at generation time.
- **Source / confidence:** Own knowledge; RD-R3 Group B. `UNVERIFIED`

### RD-ARC-046 — Generate the lint rules from the architecture model
- **Problem / practice:** The module map in the document and the tag constraints in the lint configuration are maintained separately.
- **Why it matters:** They diverge silently; then either the document or the guard is wrong, and agents follow whichever they read.
- **Remedy (2026):** One machine-readable module map (modules, allowed dependencies, layer shape, owner). Generate from it: Nx tags and `depConstraints`, dependency-cruiser rules, the C4 L2/L3 views (RD-ARC-040) and the traceability table.
- **AK-Core implication:** `ak.modules.yaml` and `module.manifest.yaml` exist (`PRESENT`). Add `allowed_dependencies` to the manifest and a generator + drift check for lint configuration (`GAP`).
- **Source / confidence:** Own knowledge; local spec grep. `UNVERIFIED`

### RD-ARC-047 — Size budgets: architectural smells grow with generated volume
- **Problem / practice:** Agents add code quickly; module size is not watched.
- **Why it matters:** In agent-generated repositories, total lines of code correlated with architectural smells at ρ = 0.94 (p < 0.001). The most prevalent smells included "too many branches" and "high response for a class", described as the agent centralising logic in "manager" classes.
- **Remedy (2026):** Budgets per module and per class: lines, files, public exports, constructor dependencies, cyclomatic complexity. Track the trend per cycle; exceeding a budget requires a refactoring task or an ADR, not a raised limit.
- **AK-Core implication:** Complexity limits exist at code level (RD-R3). Add module-level budgets to `module.manifest.yaml` and a trend report in the phase summary (`GAP`).
- **Source / confidence:** https://arxiv.org/html/2605.02741v1 (Zhu, Tsantalis, Rigby; 2026-05-04; Python, MetaGPT, one model). `VERIFIED`

### RD-ARC-048 — The "modular mirage": files are split, behaviour is not
- **Problem / practice:** Generated code looks modular (many files and folders) while related behaviour stays scattered and dependencies point at unstable parts.
- **Why it matters:** The study names this pattern from two prevalent smells, scattered functionality and unstable dependency. Folder structure passes review; change cost does not improve.
- **Remedy (2026):** Measure behaviour, not folders: change coupling from git history (files that always change together across modules), instability per module with the rule "depend in the direction of stability", and a check that each requirement ID maps to one owning module.
- **AK-Core implication:** Traceability FR → module exists (`PRESENT`). Add a change-coupling report per cycle and a rule that a feature touching more than a set number of modules triggers an architecture review (`GAP`).
- **Source / confidence:** https://arxiv.org/html/2605.02741v1. `VERIFIED`

### RD-ARC-049 — Schema fitness functions read the database catalogue
- **Problem / practice:** Data rules (tenant column, RLS, indexes) are checked by reading entity code or by review.
- **Why it matters:** The real state is in the database. RLS can be enabled but not forced, a policy can lack `WITH CHECK`, a unique index can omit `tenant_id` (RD-ARC-014, 016).
- **Remedy (2026):** After migrations run in CI, SQL checks against the catalogue: every tenant-scoped table has `tenant_id NOT NULL`, RLS enabled **and forced**, at least one policy with a check clause; unique indexes start with `tenant_id`; every foreign key has a supporting index; every table has a primary key; the application role is not owner and has no `BYPASSRLS`.
- **AK-Core implication:** Migration lint and drift check exist (`PRESENT`); catalogue-level checks are not named (`GAP`). Add `ak fitness schema` to the `DATA-FREEZE` gate.
- **Source / confidence:** https://www.bytebase.com/blog/postgres-row-level-security-footguns/ for the failure modes (`VERIFIED`); the check design is own practice. `PARTIALLY_VERIFIED`

### RD-ARC-050 — Infrastructure decisions need policy checks, because reviewers miss them
- **Problem / practice:** Deployment decisions (no public database port, resource limits, pinned images, health checks, TLS, backups configured) live in ADR prose.
- **Why it matters:** Infrastructure and deployment decisions were the largest error class (42.39%) when LLMs judged ADR compliance. This is exactly where an AI reviewer is weakest.
- **Remedy (2026):** Policy-as-code over Compose files, Dockerfiles and infrastructure definitions: schema validation, linting and rule checks (for example Dockerfile linters, configuration scanners, policy engines; tool choice not verified this session). Rules derive from the ADRs.
- **AK-Core implication:** Image scan and pinning are in place (`PRESENT`). Add a small rule set for Compose/Caddy files tied to ADR IDs (`GAP`).
- **Source / confidence:** https://arxiv.org/html/2602.07609v1 for the error share; tooling is own knowledge. `PARTIALLY_VERIFIED`

---

## E. Modular monolith versus microservices: 2025–2026 evidence

### RD-ARC-051 — The trend is consolidation, and the quoted savings are large
- **Problem / practice:** Microservices as the default "serious" architecture.
- **Why it matters:** A January 2026 summary reports: Amazon Prime Video cut cost by 90% for one monitoring service after merging distributed components into a single process; one consultancy case went from 25 services to 5 with 82% lower infrastructure cost; an unnamed case moved from 1.2 s to 89 ms response time and from USD 18,000 to USD 2,400 per month. It also cites "42% of organisations consolidating", but that figure comes from a blog chain, not from the survey itself.
- **Remedy (2026):** Modular monolith as the default; services only with a measured need.
- **AK-Core implication:** Principle P9 and Part 11.2 (`PRESENT`). No change; cite the weak provenance of the 42% figure if the number is ever used in client material.
- **Source / confidence:** https://www.softwareseni.com/the-great-microservices-consolidation-what-the-cncf-2025-survey-reveals-about-industry-trends (2026-01-23, secondary). The page states these figures; primary sources not opened. `VERIFIED`

### RD-ARC-052 — Team size is the honest criterion; write the extraction triggers down
- **Problem / practice:** Splitting by technical taste instead of organisational need.
- **Why it matters:** The same summary gives a heuristic: 1–10 developers monolith, 10–50 modular monolith, 50+ microservices only with clear organisational boundaries and independent deployment needs. A solo owner with agents is at the first step.
- **Remedy (2026):** Keep the door two-way: module facade, events through the outbox, own tables, no cross-module joins. Record measurable extraction triggers per module (independent scaling need shown by metrics, hard isolation requirement, different release cadence).
- **AK-Core implication:** ADR required for a new deployable (`PRESENT`; RD-R3 `RD-CCA-013`). Add the trigger list to the ADR template for service extraction.
- **Source / confidence:** Same secondary source (https://www.softwareseni.com/the-great-microservices-consolidation-what-the-cncf-2025-survey-reveals-about-industry-trends); heuristic as stated there. `VERIFIED`

### RD-ARC-053 — A modular monolith is easier for agents to read, run and test
- **Problem / practice:** Agent productivity is not considered when choosing the deployment shape.
- **Why it matters:** An agent can follow an in-process call through one repository, run the whole system locally and reproduce a failure. Across network boundaries it needs several repositories, contract versions and distributed traces. A 2026 practitioner article makes this argument explicitly.
- **Remedy (2026):** One workspace, one backend deployable plus a worker; any split must show how an agent will run and test the whole flow locally.
- **AK-Core implication:** Matches the template design (`PRESENT`). Add to the service-extraction ADR: "local end-to-end run for agents: how?".
- **Source / confidence:** https://levelup.gitconnected.com/modular-monolith-instead-of-microservices-what-changed-when-the-ai-agent-started-reading-code-c586d9f63fd7 (title only). `PARTIALLY_VERIFIED`

### RD-ARC-054 — API and worker are already a small distributed system
- **Problem / practice:** The monolith has two processes from one code base (API and worker). During a rolling deploy, old and new versions run together.
- **Why it matters:** A new API enqueues a job payload the old worker cannot parse, or a migration removes a column the old process still reads.
- **Remedy (2026):** Versioned job and event payloads with schema validation on consume; tolerant readers; expand/contract for payloads as for columns; a CI test that runs the previous release's worker against the new API's jobs.
- **AK-Core implication:** Versioned event names exist (`PRESENT`). Add job payload schemas in `libs/contracts` and an N−1 compatibility test (`GAP`).
- **Source / confidence:** Own knowledge. `UNVERIFIED`

---

## F. Data-model mistakes that are expensive later

Items already in RD-R3 (`RD-CCA-054…061`: constraints, migrations, money/time types, indexes) are not repeated.

### RD-ARC-055 — Natural or mutable values used as keys
- **Problem / practice:** E-mail, phone number, national ID, SKU or slug as primary or foreign key.
- **Why it matters:** These values change, get reused and are personal data. Once they are foreign keys they are copied into every table, log and URL; changing one becomes a multi-table update and an erasure problem.
- **Remedy (2026):** Surrogate key always; natural identifiers as unique, tenant-scoped attributes; no personal data in URLs.
- **AK-Core implication:** UUIDv7 keys (`PRESENT`). Add a schema check: no foreign key references a column other than a primary key (`GAP`).
- **Source / confidence:** Own knowledge. `UNVERIFIED`

### RD-ARC-056 — Boolean flags instead of a state machine
- **Problem / practice:** `is_active`, `is_verified`, `is_deleted`, `is_paid` columns added one feature at a time.
- **Why it matters:** n booleans allow 2ⁿ combinations, most of them invalid; nobody knows when or why a state changed; every new state changes every query.
- **Remedy (2026):** One `status` column with a CHECK constraint, an explicit transition table in the domain layer, and a timestamp (and actor) per transition. Model the state machine in the architecture phase for the core aggregates.
- **AK-Core implication:** CHECK-constrained text states are in 12.4 (`PRESENT`). Add state diagrams for core aggregates as a `DATA-FREEZE` artifact and a lint warning on more than two `is_*` columns per table (`PARTIAL`).
- **Source / confidence:** Own knowledge. `UNVERIFIED`

### RD-ARC-057 — Transactions that point at mutable reference data
- **Problem / practice:** An order line references the product row; an invoice references the customer's current address and the current tax rate.
- **Why it matters:** When the reference data changes, history changes with it. Invoices, reports and audits no longer match what the client saw. This cannot be repaired afterwards.
- **Remedy (2026):** Snapshot the commercially relevant values (name, price, tax, currency, address) into the transaction record at commit time; effective-dated rows for prices and rules.
- **AK-Core implication:** Effective dating is in 12.4 (`PRESENT`). Add an explicit checklist question: "Which values must be frozen at transaction time?" (`PARTIAL`).
- **Source / confidence:** Own knowledge. `UNVERIFIED`

### RD-ARC-058 — Polymorphic links and schemaless columns without an integrity plan
- **Problem / practice:** `entity_type` + `entity_id` link tables, entity-attribute-value tables and large `jsonb` blobs used to stay "flexible".
- **Why it matters:** No foreign keys, so orphans accumulate; deletes and tenant isolation must be re-implemented by hand; reporting and indexing become hard.
- **Remedy (2026):** Allow them only for a fixed list of generic features (comments, tags, attachments, audit). Require: an allow-list of entity types as a CHECK, a cleanup job or trigger, `tenant_id` on the link row, and a validated schema for every `jsonb` column.
- **AK-Core implication:** 12.4 recommends polymorphic link tables via kernel modules and `attributes jsonb` with schema (`PRESENT`). Add the integrity requirements above to the kernel contract (`PARTIAL`).
- **Source / confidence:** Own knowledge; local spec grep. `UNVERIFIED`

### RD-ARC-059 — Agents create the same concept twice
- **Problem / practice:** Feature by feature, agents add `customer`, `client`, `account` and `user_profile`, or two address tables, with different names for the same fields.
- **Why it matters:** Duplicate concepts are the data-level form of the scattered-functionality smell. Merging them later is a migration plus a contract change.
- **Remedy (2026):** A glossary (ubiquitous language) and the data dictionary are approved **before** the first migration. A registry check: a new table or column name must exist in the dictionary and map to a data requirement ID. Synonyms are listed in the glossary as forbidden names.
- **AK-Core implication:** Data dictionary and `DATA-FREEZE` exist (`PRESENT`). Add the forbidden-synonym list and the "name exists in dictionary" migration check (`GAP`).
- **Source / confidence:** https://arxiv.org/html/2605.02741v1 for the smell class (`VERIFIED`); application to schemas is inference. `PARTIALLY_VERIFIED`

---

## G. API design mistakes that are expensive later

Items already in RD-R3 (`RD-CCA-045…053`: contract source, lint, breaking-change diff, pagination, idempotency keys, concurrency, filtering) are not repeated.

### RD-ARC-060 — The database entity is the API
- **Problem / practice:** Controllers return ORM entities and accept them as input.
- **Why it matters:** Every schema change becomes a contract change; internal columns leak; clients can set fields they should not (mass assignment, in the OWASP API Security Top 10). Generated CRUD code does this by default.
- **Remedy (2026):** Separate contract schemas for input and output; explicit mapping; a lint that forbids ORM types in controller signatures and in `libs/contracts`.
- **AK-Core implication:** Zod contracts in `libs/contracts` (`PRESENT`). Add the import rule (contracts may not import entity types; controllers may not return them) (`PARTIAL`).
- **Source / confidence:** Own knowledge. `UNVERIFIED`

### RD-ARC-061 — Each session invents its own conventions
- **Problem / practice:** Error shapes, error codes, date formats, ID formats, envelope and naming differ between endpoints built in different sessions.
- **Why it matters:** Clients need special cases per endpoint; a later clean-up is a breaking change.
- **Remedy (2026):** One error catalogue with stable machine-readable codes (Problem Details, RFC 9457), one list-response shape, one naming rule, all enforced by the API lint and produced by generators rather than written free-hand.
- **AK-Core implication:** Problem Details and API standards in Part 13.1 (`PRESENT`). Add an error-code registry file with uniqueness check and a rule that new codes are added there first (`PARTIAL`).
- **Source / confidence:** Own knowledge; RD-R3 `RD-CCA-046`. `UNVERIFIED`

### RD-ARC-062 — Outgoing webhooks designed as an afterthought
- **Problem / practice:** "POST the event to the customer's URL."
- **Why it matters:** Receivers need signatures, timestamps against replay, retries with backoff, an event ID for deduplication, ordering rules, versioned payloads and a way to replay. Adding these later breaks every integration already built.
- **Remedy (2026):** Decide at intake whether outgoing webhooks are in scope. If yes: signed payloads with timestamp, unique event ID, documented retry schedule, delivery log with manual replay, versioned event types, endpoint verification, protection against calls to internal addresses.
- **AK-Core implication:** "API Keys & Outgoing Webhooks" pack exists (`PRESENT`). Check that the pack contract lists all the points above (`PARTIAL`, not verified).
- **Source / confidence:** Own knowledge. `UNVERIFIED`

### RD-ARC-063 — Long-running and bulk operations forced into request/response
- **Problem / practice:** Exports, imports, report generation and batch updates run inside one HTTP request.
- **Why it matters:** Timeouts at the proxy, retries that start the work twice, no progress, no cancellation.
- **Remedy (2026):** Operation resource pattern: `202 Accepted` + operation ID, status endpoint, result link, cancellation, idempotency key. Bulk endpoints return per-item results. Decide the list of such operations in the architecture phase from the requirement documents.
- **AK-Core implication:** Jobs and exports exist in the kernel (`PRESENT`). Add a standard "operation" contract to `libs/contracts` and an API-lint rule for endpoints tagged long-running (`GAP`).
- **Source / confidence:** Own knowledge. `UNVERIFIED`

### RD-ARC-064 — Limits and quotas belong in the first contract
- **Problem / practice:** No rate limits, page-size caps, payload limits or quotas in version 1.
- **Why it matters:** Clients build against unlimited behaviour; introducing limits later breaks them. Unrestricted resource consumption is in the OWASP API Security Top 10 and is the technical root of denial-of-wallet (RD-ARC-035).
- **Remedy (2026):** Publish limits from day one: `429` with retry information, maximum page size, maximum body size, per-tenant quotas, documented in OpenAPI.
- **AK-Core implication:** Rate limits are in API standards (`PRESENT`). Add a lint: every list endpoint declares a maximum page size and every route has a rate-limit class.
- **Source / confidence:** Own knowledge. `UNVERIFIED`

---

## H. Architecture failures typical of AI-generated systems

### RD-ARC-065 — Over-engineering by default
- **Problem / practice:** Agents propose CQRS, event sourcing, message brokers, service splits, orchestration platforms and extra datastores because these dominate "best practice" text.
- **Why it matters:** Every extra component adds failure modes, cost and operating work for one owner. It is also where LLM review is least reliable (RD-ARC-050).
- **Remedy (2026):** A complexity budget: an allow-list of infrastructure (the kernel stack) and a small fixed number of deviations per project, each with an ADR, a spike and an exit plan. The architect prompt carries explicit negative constraints.
- **AK-Core implication:** P9 "smallest sufficient architecture" and ADR for new services (`PRESENT`). Add the numeric deviation cap (owner question 14) and an allow-list check on Compose services and top-level dependencies (`GAP`).
- **Source / confidence:** Own knowledge; the study in RD-ARC-047 recommends explicit negative constraints (`VERIFIED` for that recommendation). `PARTIALLY_VERIFIED`

### RD-ARC-066 — Hallucinated packages, versions, configuration keys and cloud resources
- **Problem / practice:** The design names a library, version, flag or managed service that does not exist or behaves differently.
- **Why it matters:** "Slopsquatting": attackers register package names that models invent. Security vendors and the Cloud Security Alliance published on it in 2025–2026; a 2025 academic study is recalled as finding roughly one in five suggested packages non-existent for open-source models (number not re-opened). In an architecture document the same error becomes a design built on a feature that is not there.
- **Remedy (2026):** Every named dependency and service in an ADR carries a verification record (registry lookup or official documentation, date). Installs only from the lockfile; new packages need existence, age and maintainer checks. Configuration is validated by the tool's own validator in CI.
- **AK-Core implication:** Pinning, compatibility matrix with verification dates and Context7 (`PRESENT`). Add: ADRs that introduce a dependency must link a verification evidence record (`PARTIAL`).
- **Source / confidence:** https://www.trendmicro.com/vinfo/ru/security/news/cybercrime-and-digital-threats/slopsquatting-when-ai-agents-hallucinate-malicious-packages ; https://labs.cloudsecurityalliance.org/research/csa-research-note-slopsquatting-ai-supply-chain-20260419-csa/ ; https://www.securityweek.com/ai-hallucinations-create-a-new-software-supply-chain-threat/amp/ (titles only). `PARTIALLY_VERIFIED`

### RD-ARC-067 — Inconsistent patterns across sessions
- **Problem / practice:** The same problem is solved three ways in three modules because three sessions solved it.
- **Why it matters:** Inconsistency is a maintenance cost for humans and a source of wrong imitation for agents, who copy whatever example they happen to read.
- **Remedy (2026):** Generators over free-hand code for anything repeated (module, endpoint, job, entity, test). One golden reference module. A duplication and pattern check in review that compares new code with the golden module.
- **AK-Core implication:** Nx local plugin generators (ADR-0012) and kernel modules (`PRESENT`). Add a rule: a second hand-written instance of a pattern triggers a generator task.
- **Source / confidence:** https://arxiv.org/html/2512.04273v1 ; https://www.infoq.com/news/2025/11/ai-code-technical-debt (titles only). `PARTIALLY_VERIFIED`

### RD-ARC-068 — Longer prompts do not buy better structure
- **Problem / practice:** Architecture rules are put into ever longer prompts and instruction files.
- **Why it matters:** In the AI-smells study the level of prompt detail had no significant effect on any smell category (p > 0.8), and few-shot examples did not reduce long methods (they rose for two models).
- **Remedy (2026):** Move rules from prose to executable guards and generators. Keep instruction files short and point to the guard. Measure smell counts per cycle instead of trusting the prompt.
- **AK-Core implication:** Hooks and CI enforcement are the AK-Core approach (`PRESENT`). Use this finding to resist growth of `AGENTS.md`; add a size limit and a "rule without guard" report.
- **Source / confidence:** https://arxiv.org/html/2605.02741v1 (small study; Python; treat as directional). `VERIFIED`

### RD-ARC-069 — The owner's understanding erodes, and harness quality is only visible in outputs
- **Problem / practice:** The system grows faster than the owner's mental model of it.
- **Why it matters:** The focus group lists cognitive debt and skill loss as risks, and notes there is no established way to assess the quality of an agent harness directly; it can only be judged through its output.
- **Remedy (2026):** A standing two-page architecture brief (RD-ARC-041), a decision digest per gate (RD-ARC-004), and a short periodic "explain-back" review in which the owner checks the brief against reality. Judge the harness by measured outputs: defects that escaped a gate, guard violations per cycle, rework rate.
- **AK-Core implication:** Evidence records and phase summaries (`PRESENT`). Add three harness metrics to the cycle report (`GAP`).
- **Source / confidence:** https://arxiv.org/pdf/2609.30334. `VERIFIED`

### RD-ARC-070 — Invented numbers in capacity, cost and performance sections
- **Problem / practice:** Architecture documents contain confident figures (requests per second, monthly cost, latency) with no derivation.
- **Why it matters:** Topology, cost ceilings and client promises are built on them.
- **Remedy (2026):** Every number is either sourced (requirement ID, provider price page with date, measurement) or labelled as an estimate with its formula and assumptions. Use a small calculator script instead of model arithmetic.
- **AK-Core implication:** Rule "every number has a source or is labeled as an estimate" and back-of-envelope formulas in 7.6 (`PRESENT`). Add a validator that flags unlabelled numbers in TRD sections 13, 14 and 17 (`GAP`).
- **Source / confidence:** Local spec grep; own knowledge. `UNVERIFIED`

---

## I. Threat modeling at design time

### RD-ARC-071 — Little and often beats one large workshop
- **Problem / practice:** One big threat model at the start, never updated.
- **Why it matters:** The 2025 rewrite of the Thoughtworks guide warns against big-bang sessions that try to model everything at once and against treating threat modeling as a separate upfront activity. It recommends small sessions: 15–30 minutes for a feature, 90 minutes for a platform topic.
- **Remedy (2026):** A baseline model at the architecture gate (system level, trust boundaries), then a short session for every feature that touches authentication, money, personal data, files or external input. Three questions: what are we building, what can go wrong, what are we going to do.
- **AK-Core implication:** STRIDE model per project, updated on architecture change (`PRESENT`). Add risk tags on backlog items that trigger a mini threat model in the task's definition of ready (owner question 11).
- **Source / confidence:** https://www.martinfowler.com/articles/agile-threat-modelling.html (Mohan, Gumbley; 2025-05-20). `VERIFIED`

### RD-ARC-072 — STRIDE per data flow, on a diagram generated from the architecture model
- **Problem / practice:** Threats are brainstormed against a text description.
- **Why it matters:** The guide's method is to follow each data flow and check it against the six STRIDE categories. Without a diagram of flows and trust boundaries, whole paths are missed (admin, webhooks, background jobs, backups).
- **Remedy (2026):** Derive the data-flow diagram from the C4 container view: add trust boundaries, data classification on each flow and each store. One table row per flow × STRIDE category, even if the answer is "not applicable, because …".
- **AK-Core implication:** `THREAT-MODEL.md` exists (`PRESENT`); data-flow diagrams are not named (`GAP` by grep). Generate the flow list from the same model as RD-ARC-040 so a new container without threat rows fails the check.
- **Source / confidence:** https://www.martinfowler.com/articles/agile-threat-modelling.html for the method; generation is own design. `VERIFIED`

### RD-ARC-073 — AI drafts threats; a second reader validates; every accepted threat becomes a test
- **Problem / practice:** An agent writes a long, plausible threat list that nobody validates or tracks.
- **Why it matters:** The guide says generative AI can help brainstorm; research on LLM-supported threat validation exists but its results were not opened here. Unvalidated lists mix real threats with noise and create false assurance.
- **Remedy (2026):** Agent drafts; an independent reviewer (second model) removes duplicates and non-applicable items and adds missing ones; each accepted threat gets an ID, an owner, a mitigation and a verifying test or control. Items go to the normal backlog tagged as security.
- **AK-Core implication:** Codex review of the threat model (`PRESENT`). Add threat IDs to the traceability chain (threat → mitigation → test) (`GAP`).
- **Source / confidence:** https://www.martinfowler.com/articles/agile-threat-modelling.html (`VERIFIED` for brainstorming and backlog handling); https://arxiv.org/html/2408.07537v2 ; https://arxiv.org/html/2503.09586v1 (titles only). `PARTIALLY_VERIFIED`

### RD-ARC-074 — Privacy threats need their own pass
- **Problem / practice:** STRIDE covers security; it does not ask whether data can be linked, whether a person can be identified, or whether processing matches consent.
- **Why it matters:** Privacy failures are design failures (what is collected, where it flows, how long it is kept) and are costly to retrofit, like residency (RD-ARC-036).
- **Remedy (2026):** A data map at design time: personal data categories, purpose, legal basis placeholder, flows to processors, retention. For products with sensitive categories, a LINDDUN-style pass on the same data-flow diagram.
- **AK-Core implication:** Data classification and PII class in the data dictionary (`PRESENT`); no privacy threat method named (`GAP`). Add the data map as an architecture artifact and the privacy pass for flagged projects.
- **Source / confidence:** Own knowledge (LINDDUN framework). `UNVERIFIED`

### RD-ARC-075 — Abuse cases: the threats no category list finds
- **Problem / practice:** Business-logic abuse is not modelled: coupon and referral fraud, account enumeration, scraping, inventory hoarding, resource exhaustion that costs money.
- **Why it matters:** These pass every scanner. "Denial of wallet" was reported as a cloud attack class in 2025; access to sensitive business flows is in the OWASP API Security Top 10.
- **Remedy (2026):** For each critical journey write two or three abuse stories ("as an attacker I …") and the control (limit, verification step, anomaly alert). Include cost abuse for every metered feature.
- **AK-Core implication:** Document red-team asks for abuse edge cases (`PRESENT`). Add abuse stories to the PRD journey template and link them to rate-limit classes and quotas (`PARTIAL`).
- **Source / confidence:** https://www.infoq.com/news/2025/08/denial-of-wallet-attack-cloud (title only). `PARTIALLY_VERIFIED`

---

## J. Architecture review checklists

### RD-ARC-076 — Use the cloud frameworks as a question bank, provider-neutral and scaled by risk
- **Problem / practice:** A Well-Architected review is run as a checkbox exercise against one provider's services, or not at all.
- **Why it matters:** The frameworks agree on the same concerns: operations, security, reliability, performance, cost (and sustainability at two of them; exact pillar lists not verified this session). Their value is the questions; their weakness is provider-specific answers and length. One training source found in search puts it as "a decision conversation, not a checklist".
- **Remedy (2026):** A provider-neutral list of about 40 questions grouped by pillar, each mapped to an AK-Core artifact that answers it. Risk tier decides how many apply. Unanswered questions become open decisions (RD-ARC-002).
- **AK-Core implication:** "Well-Architected" does not appear in the spec (`GAP` by grep), though most content exists in Parts 7, 19 and 21. Add the mapped checklist to the architecture gate (owner question 12).
- **Source / confidence:** https://docs.aws.amazon.com/wellarchitected/latest/framework/framework.html ; https://docs.cloud.google.com/architecture/framework ; https://www.educative.io/courses/solutions-architect-interview-prep/use-well-architected-as-a-decision-conversation-not-a-checklist (titles only). `PARTIALLY_VERIFIED`

### RD-ARC-077 — A lightweight trade-off review in the ATAM style
- **Problem / practice:** Quality scenarios are written, but the design is never walked against them.
- **Why it matters:** Trade-offs (for example isolation versus cost, consistency versus latency) stay implicit; the owner approves a design without seeing what was given up.
- **Remedy (2026):** One short session per project, run by agents: take the top five scenarios, walk each through the design, record sensitivity points (decisions that strongly affect a quality), trade-off points (decisions that help one quality and hurt another) and risks. Output: one table the owner can read in five minutes.
- **AK-Core implication:** Quality-attribute scenarios exist in 7.5 (`PRESENT`); the walk-through is not described (`GAP`). Add the trade-off table to the decision digest.
- **Source / confidence:** Own knowledge (Architecture Tradeoff Analysis Method). `UNVERIFIED`

### RD-ARC-078 — Independent review: blind, checklist-based, with a pre-mortem
- **Problem / practice:** The reviewer reads the author's reasoning first and agrees with it.
- **Why it matters:** Writer ≠ reviewer only works if the reviewer forms its own view. RD-ARC-010 shows a model reviewer has blind spots (infrastructure, intent); a fixed checklist narrows them.
- **Remedy (2026):** The second model gets requirements and the design, not the author's justification. It answers the checklist (RD-ARC-076), runs a pre-mortem ("this failed in six months; why?"), and returns findings with severity and evidence. The owner sees blockers and trade-offs only.
- **AK-Core implication:** Codex review and pre-mortem (7.4) exist (`PRESENT`). Add the "blind first pass" rule to the Codex architecture-review prompt and store both passes in `ai/reviews/` (`PARTIAL`).
- **Source / confidence:** https://arxiv.org/html/2602.07609v1 for reviewer limits (`VERIFIED`); protocol is own practice. `PARTIALLY_VERIFIED`

---

## Top 10 takeaways for AK-Core

1. Add a generated **architecture intake** of about 26 multiple-choice decisions with kernel defaults, and derive the ADRs from the answers (RD-ARC-003, Group B).
2. Show the owner **deviations and one-way doors only**, capped per gate, each with reversal cost; bulk approval creates cognitive debt (RD-ARC-004, 005, 069).
3. Every ADR must name a **deterministic guard**; LLM review of ADR compliance is weakest on infrastructure and intent decisions (RD-ARC-010, 050).
4. Close the **RLS gaps** before the Multi-Tenancy pack is built: `FORCE`, `WITH CHECK`, non-owner role, transaction-scoped tenant context, tenant-scoped unique indexes (RD-ARC-014…016, 049).
5. Put rules in **guards and generators, not longer prompts**; prompt detail did not reduce smells in the one study that measured it (RD-ARC-068, 067).
6. Add **module size budgets and cohesion checks**; architectural smells rise with generated volume and "modular" folder layouts can hide scattered behaviour (RD-ARC-047, 048).
7. Do not plan on **Nx Conformance** (Enterprise plan); use the free boundary rule plus dependency-cruiser and graph scripts (RD-ARC-044).
8. Generate diagrams, lint rules and threat-model flow lists from **one module map** so they cannot drift apart (RD-ARC-040, 046, 072).
9. Make **RPO/RTO, cost ceilings and data residency** explicit owner choices per project, with numbers (RD-ARC-034…036).
10. Keep ADRs **short, current and binding by status**, with a stop-and-flag rule for stale ones (RD-ARC-007…009).

---

## Owner questions

Recommended option first in every question.

**Q1. Should client projects get a dedicated architecture gate between `DOCS-REVIEW` and the data model?**
- A (recommended): Yes, one owner gate with a decision digest capped at 12 items; after it the backend runs unattended.
- B: No new gate; keep architecture inside the `BOOTSTRAP` phase summary.
- C: Automated gate only; the owner is asked only when a project deviates from kernel defaults.
- Reason: one-way doors are cheapest to change before the schema exists, and one clear approval is what allows the unattended run.

**Q2. How should architecture decisions reach you?**
- A (recommended): By exception: kernel defaults apply automatically; you see deviations and all one-way doors.
- B: You confirm every intake decision (about 26) on every project.
- C: Agents decide everything; you read an ADR digest afterwards.
- Reason: A keeps your attention on the decisions that are costly to undo without turning approval into a formality.

**Q3. How much multi-tenancy plumbing is always on in single-tenant projects?**
- A (recommended): Always: `tenant_id`, non-owner application role, transaction-scoped tenant context, tenant-scoped unique indexes; RLS policies switch on with the pack.
- B: Full RLS policies enabled and forced in every project, even with one tenant.
- C: As specified today: `tenant_id` only; everything else arrives with the pack.
- Reason: the plumbing is the hard part to retrofit; policies alone are a configuration step.

**Q4. How are architecture diagrams produced?**
- A (recommended): Generated from existing machine sources (module manifest + workspace project graph) into Mermaid; only context and runtime views are written by agents.
- B: Adopt a model-as-code tool (Structurizr DSL or similar) as the single architecture model.
- C: Keep agent-written Mermaid diagrams with review only.
- Reason: A cannot drift from the code and adds no new tool to pin and maintain.

**Q5. Nx Conformance requires a paid Enterprise plan. Which guard stack?**
- A (recommended): Free stack: Nx boundary lint + dependency-cruiser + custom `ak fitness` scripts.
- B: Buy Nx Enterprise and use Conformance.
- C: Nx boundary lint only.
- Reason: A covers the same rules without a licence dependency in a template that every project copies.

**Q6. May an accepted ADR be edited?**
- A (recommended): No. Accepted ADRs are immutable; a change is a new ADR that supersedes the old one; agents stop and flag conflicts.
- B: Yes, in place, with an `Updated:` date line; git holds the history.
- C: Agents may edit ADRs freely when a task requires it.
- Reason: your approval is attached to a specific text; superseding keeps that record intact.

**Q7. What is the minimum guard for an accepted ADR?**
- A (recommended): A deterministic check (lint, test or policy); "review-only" is allowed only with a recorded risk acceptance from you.
- B: An LLM reviewer checks ADR compliance on every pull request.
- C: Compliance is checked at gates only.
- Reason: measured LLM compliance checking is good on visible code rules and poor on infrastructure and intent decisions.

**Q8. Default backup and recovery tier for a standard project?**
- A (recommended): RPO ≤ 15 minutes (continuous WAL archiving), RTO ≤ 4 hours, automated restore test every month.
- B: RPO 24 hours (nightly dump), RTO ≤ 8 hours, restore drill at release only.
- C: RPO ≤ 1 minute with a streaming replica and automatic failover, RTO ≤ 15 minutes.
- Reason: A removes the "lost a day of data" case at low cost; C doubles infrastructure and is justified only by a contractual SLA.

**Q9. What happens when a metered service reaches its monthly cost ceiling?**
- A (recommended): Alert at 50/80/100% and automatically degrade expensive features (AI, messaging, media processing) through kill switches; core flows stay up.
- B: Alerts only; nothing is switched off automatically.
- C: Hard stop of the metered service at the ceiling.
- Reason: A bounds the loss from loops and abuse without taking the product offline.

**Q10. Default identity approach for new projects?**
- A (recommended): Kernel-owned identity (own user table, passkeys, OIDC sign-in, SSO as a pack); external providers only through an adapter.
- B: An external auth service as the default, kernel identity as the exception.
- C: No default; decide per project.
- Reason: a project-agnostic template should own user IDs and credentials so no project is locked to one vendor.

**Q11. How deep is threat modeling?**
- A (recommended): A system-level STRIDE model at the architecture gate plus a short session for every feature tagged auth, money, personal data, files or external input; a privacy pass when sensitive data is in scope.
- B: One full threat model per project, updated only on architecture change.
- C: Feature-level sessions only, no system model.
- Reason: A follows the "little and often" guidance and keeps the model current while agents change the system daily.

**Q12. Which architecture review checklist?**
- A (recommended): A provider-neutral AK checklist of about 40 questions mapped to the Well-Architected pillars, scaled by risk tier.
- B: The AWS Well-Architected question set as it is.
- C: No checklist; the independent reviewer reviews freely.
- Reason: A keeps the template market- and provider-neutral and gives the reviewer model a fixed frame.

**Q13. How is data residency handled by default?**
- A (recommended): Every project records a home region and a yes/no for "personal data may leave the region" at intake; multi-region stays an opt-in pack.
- B: Not recorded until a client asks.
- C: Multi-region capability built into the kernel for all projects.
- Reason: recording the decision costs minutes; retrofitting it touches every store and processor.

**Q14. How many non-default infrastructure components may one project add?**
- A (recommended): At most 3, each with an ADR, a spike result and an exit plan.
- B: Unlimited, each with an ADR.
- C: None; kernel stack only.
- Reason: a numeric budget is the simplest brake on AI over-engineering while leaving room for real needs.

---

## Source list

Opened in this session:

- https://arxiv.org/html/2605.02741v1 — AI-Generated Smells: An Analysis of Code and Architecture in LLM- and Agent-Driven Development (2026-05-04)
- https://arxiv.org/html/2602.07609v1 — Evaluating Large Language Models for Detecting Architectural Decision Violations (2026-02-07)
- https://arxiv.org/pdf/2609.30334 — What Will Remain Human in Software Architecture? A Focus Group Report (EuroPLoP 2026)
- https://oreilly.com/radar/coding-agents-love-decision-records/ — Coding agents love decision records (2026-10-02)
- https://www.bytebase.com/blog/postgres-row-level-security-footguns/ — Postgres Row-Level Security footguns (2025-09-05; read via the `.md` variant)
- https://www.martinfowler.com/articles/agile-threat-modelling.html — Threat Modeling Guide for Software Teams (2025-05-20)
- https://nx.dev/docs/enterprise/conformance.md — Nx Conformance documentation
- https://www.softwareseni.com/the-great-microservices-consolidation-what-the-cncf-2025-survey-reveals-about-industry-trends — secondary summary (2026-01-23)

Located by search, not opened (titles only):

- https://thoughtbot.com/blog/one-way-vs-two-way-door-decisions
- https://dev.to/saeedhbi/reversibility-decays-what-bezoss-framework-misses-about-technical-decisions-4kna
- https://hackernoon.com/the-last-responsible-moment-in-strategic-decision-making
- https://docs.aws.amazon.com/prescriptive-guidance/latest/saas-multitenant-managed-postgresql/rls.html
- https://dev.to/m_zinger_2fc60eb3f3897908/why-tenant-context-must-be-scoped-per-transaction-3aop
- https://securityboulevard.com/2025/09/a-cross-team-risk-map-of-in-house-ciam-for-b2b-b2c-apps/
- https://clerk.com/articles/build-vs-buy-authentication-the-real-cost-of-rolling-your-own-auth
- https://wiki.postgresql.org/wiki/Don't_Do_This
- https://hackernoon.com/we-treated-our-ledger-like-a-database-table-it-cost-us-six-months
- https://medium.com/slope-stories/solving-the-five-most-common-pitfalls-from-building-a-payments-ledger-0afe1a6eceae
- https://grokdatum.github.io/grokdevops-wiki/library/patterns/silent-corruption/untested-backup
- https://builder.aws.com/content/3LUoT5wYDZjs4l1uDfYDN0ekCUc/my-backup-existed-could-i-actually-restore-it
- https://dev.to/beyondit/i-watched-a-developer-get-a-104k-bill-for-a-static-site-heres-what-i-learned-13ba
- https://www.theregister.com/saas/2026/05/14/bedrock-and-a-hard-place-claude-adventure-leaves-aws-user-staring-down-30k-invoice/5238153?rand=290
- https://dev.to/chrlie/the-bug-that-cost-us-10000-a-postmortem-on-a-rogue-aws-lambda-function-2m28
- https://www.infoq.com/news/2025/08/denial-of-wallet-attack-cloud
- https://www.infoq.com/news/2026/07/aws-billing-estimates-incident/
- https://www.infoq.com/articles/understanding-architectures-multiregion-data-residency/
- https://www.simform.com/blog/regional-expansion-architecture-debt/
- https://hackernoon.com/data-residency-is-not-a-legal-problem-it-is-an-infrastructure-design-problem
- https://docs.structurizr.com/as-code
- https://docs.structurizr.com/ai
- https://dev.to/uxxu/your-c4-diagrams-are-lying-to-you-and-ai-coding-is-making-it-worse-2198
- https://itnext.io/c4-models-are-brilliant-ai-coding-is-breaking-them-heres-what-we-re-doing-about-it-a92490fff5f6
- https://arxiv.org/html/2510.22787v1
- https://levelup.gitconnected.com/modular-monolith-instead-of-microservices-what-changed-when-the-ai-agent-started-reading-code-c586d9f63fd7
- https://www.trendmicro.com/vinfo/ru/security/news/cybercrime-and-digital-threats/slopsquatting-when-ai-agents-hallucinate-malicious-packages
- https://labs.cloudsecurityalliance.org/research/csa-research-note-slopsquatting-ai-supply-chain-20260419-csa/
- https://www.securityweek.com/ai-hallucinations-create-a-new-software-supply-chain-threat/amp/
- https://arxiv.org/html/2512.04273v1
- https://www.infoq.com/news/2025/11/ai-code-technical-debt
- https://arxiv.org/html/2408.07537v2
- https://arxiv.org/html/2503.09586v1
- https://docs.aws.amazon.com/wellarchitected/latest/framework/framework.html
- https://docs.cloud.google.com/architecture/framework
- https://www.educative.io/courses/solutions-architect-interview-prep/use-well-architected-as-a-decision-conversation-not-a-checklist
