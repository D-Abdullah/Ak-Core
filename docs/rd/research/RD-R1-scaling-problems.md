---
title: "RD-R1 — Top 100 problems software teams hit as products grow, mapped to AK-Core"
date: 2026-12-18
status: PROPOSED
author: rd-scaling
scope: research input only; not normative; changes to AK-CORE.md need a change request (P20)
---

# RD-R1 — Scaling problems catalog

## 1. Method

- **Question.** Which problems reliably appear as a product grows (users, data, features, team size, codebase age, integrations, release count), what prevents them, and does AK-Core already control them?
- **Queries run (50 web searches).** Shopify modular monolith and Packwerk; AWS Builders' Library on retries, idempotency, timeouts and jitter; GitHub MySQL partitioning and gh-ost; Figma and Notion Postgres sharding; Stripe online migrations, idempotency, API versioning and rate limiters; Discord message storage and hot partitions; Fowler on MonolithFirst, feature toggles, ParallelChange, ADRs and the technical-debt quadrant; Google SRE on overload, cascading failures, SLO alerting, canarying and postmortems; transactional outbox; Google flaky tests; DORA 2024; Postgres lock queue and lock_timeout; GitLab 2017 database postmortem; OWASP API Top 10 2023; keyset pagination; Facebook memcache leases; Thoughtworks Radar (microservice envy, fitness functions, API expand-contract); Uber DOMA; Segment's return to a monolith; Prime Video monitoring; Postgres RLS multi-tenancy; XID wraparound (Sentry, Mailchimp); Cloudflare 2025 outages; Knight Capital; Shopify CI and test selection; Netflix chaos; Stack Overflow 2024 survey; Big Ball of Mud; web.dev performance budgets; mobile minimum app version; Expo EAS Update runtime versions; Team Topologies; GitGuardian secrets sprawl; Slack Jan 2021 outage; Log4Shell; PgBouncer; Shopify GraphQL N+1; 37signals cloud exit; Airbnb i18n; GDPR erasure in distributed systems; design-system adoption metrics; Elasticsearch reindex with aliases; Hyrum's law; webhook delivery; Postgres bloat and autovacuum; Dependabot and continuous Rails upgrades; metric cardinality; Spotify golden paths; BullMQ idempotent jobs; read replicas and read-your-writes; Angular CLI budgets; Node.js event loop; time zones.
- **Sources.** 15 pages were fetched and read in full (marked **[F]** in §5). 92 more URLs were taken from search results: their titles and snippets match the claim, but the page was not opened. Distinct sources (URLs) cited: **107**.
- **AK-Core mapping.** Every `AK-CORE.md` section number cited below was checked with `grep` or `sed` against the file on 2026-12-18. "GAP" means no rule was found. "WEAK" means a rule exists but has no enforcement or misses the failure mode.
- **Confidence labels.**
  - VERIFIED: the claim is supported by a page fetched in this session.
  - PARTIALLY_VERIFIED: the source was seen only in search results; the claim matches its title or snippet, and details come from general knowledge.
  - UNVERIFIED: practitioner experience with no specific source read.
- **Limits.**
  - The session's WebFetch budget (100 calls per hour, shared across agents) ran out after 15 fetches, so most sources are PARTIALLY_VERIFIED.
  - Only English sources were used.
  - Survey and vendor reports were not read in full.
  - No HN or Reddit threads were opened, so experience claims are labelled UNVERIFIED rather than attributed.
  - The ranking is editorial judgement, not data.
- **Prompt injection.** None was seen in any fetched page or search result.

## 2. Category summary

| Cat | Category | Items | Covered | WEAK | GAP |
|---|---|---|---|---|---|
| A | Architecture and modularity | 001–008 | 6 | 2 | 0 |
| B | Database and queries | 009–020 | 4 | 6 | 2 |
| C | Schema migration and data evolution | 021–026 | 4 | 1 | 1 |
| D | Caching | 027–029 | 1 | 1 | 1 |
| E | Async, queues, events, consistency | 030–038 | 6 | 3 | 0 |
| F | Resilience and overload | 039–045 | 6 | 1 | 0 |
| G | Tenancy, authorization, security | 046–053 | 5 | 3 | 0 |
| H | Configuration, flags, secrets | 054–058 | 3 | 2 | 0 |
| I | Dependencies and supply chain | 059–062 | 3 | 1 | 0 |
| J | Testing and CI | 063–069 | 5 | 2 | 0 |
| K | Release, deploy, rollback | 070–074 | 4 | 1 | 0 |
| L | Observability and incidents | 075–081 | 6 | 0 | 1 |
| M | Data protection and lifecycle | 082–086 | 2 | 3 | 0 |
| N | API and client evolution (incl. mobile) | 087–091 | 1 | 2 | 2 |
| O | Frontend at scale | 092–095 | 3 | 1 | 0 |
| P | Platform features (search, files) | 096–097 | 0 | 2 | 0 |
| Q | Cost | 098–099 | 1 | 1 | 0 |
| R | People and process (ownership, debt, docs, estimation) | 100 | 0 | 1 | 0 |
| | **Total** | **100** | **60** | **33** | **7** |

AK-Core's written rules cover most classic scaling failures. Its weak points are runtime database hygiene, mobile version skew, telemetry cost, and enforcing rules that exist only as prose (ownership, debt, deprecations).

## 3. Item format

Each item has these fields:

- **Sym**: symptom.
- **Cause**: root cause.
- **Prev**: prevention, a design-time rule.
- **Fix**: remedy once it happens.
- **Detect**: signal, metric or fitness function.
- **AK**: AK-Core mapping.
- **Src**: sources.
- **Conf**: confidence.

## 4. Catalog

### A. Architecture and modularity

**RD-SCL-001 — Architecture erosion into a "big ball of mud"**
- **Sym:** Every change touches many folders, nobody can draw the dependency graph, and "common/utils" modules grow without limit.
- **Cause:** Expedient changes under deadline pressure. Boundaries live only in people's heads and are not enforced by tools.
- **Prev:** Declare modules with a public facade. Lint imports. Allow no shared "misc" package without an owner.
- **Fix:** Draw the dependency graph and record existing violations in a "todo" baseline that blocks new ones. Pay it down per domain.
- **Detect:** Boundary-violation count trend, cycle count, and fan-in/fan-out per module.
- **AK:** Covered. §11.2 (modular monolith, facade-only calls), §7.5 (Nx boundary lint, dependency-cruiser, no cycles), §11.1 (Nx tags).
- **Src:** https://www.laputan.org/mud/ ; https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-002 — Boundary tooling that checks names, not runtime reality**
- **Sym:** A package shows zero violations yet still breaks at runtime. The violation "todo" lists grow faster than teams can fix them.
- **Cause:** Static checkers miss dynamic loading, routes, initializers and fixtures. Grouping by domain does not match how the code runs.
- **Prev:** Combine static boundary lint with "boot the module alone" tests that run a module with only its declared dependencies. Cap the size of the todo baseline.
- **Fix:** Isolate a base layer with zero dependencies first, then add a CI check that prevents regression.
- **Detect:** Isolated-module boot test, and the baseline size trend.
- **AK:** WEAK. §7.5 has static lint only. No isolated-boot test is required for kernel modules (§8.1 kernel contract not checked for this).
- **Src:** [F] https://railsatscale.com/2024-01-26-a-packwerk-retrospective/
- **Conf:** VERIFIED

**RD-SCL-003 — Cross-module joins and shared tables**
- **Sym:** One module's schema change breaks another module. You cannot extract or partition a domain, and one hot cluster takes everything down.
- **Cause:** Application queries that join tables across domains, and transactions that span domains.
- **Prev:** Assign every table to one schema domain. Use query and transaction linters that reject cross-domain access unless an exemption is explicit.
- **Fix:** Build virtual partitions first (linters), then move tables physically. GitHub cut load on the former `mysql1` hosts by 50%.
- **Detect:** Count of cross-domain queries and transactions in CI and in sampled production traffic.
- **AK:** Covered in prose but WEAK in enforcement. §11.2 says "no cross-module joins in application code" and §12.2 says cross-module references are IDs without FKs, but no query or transaction linter is listed in §7.5.
- **Src:** [F] https://blog.github.com/engineering/infrastructure/partitioning-githubs-relational-databases-scale/
- **Conf:** VERIFIED

**RD-SCL-004 — Premature microservices or a distributed monolith**
- **Sym:** Lockstep deploys, chatty RPC, a large on-call burden and a slow test suite. Teams then consolidate back into one service.
- **Cause:** Decomposing before the boundaries are understood (Thoughtworks calls this "microservice envy"), and paying the microservice premium without a need for it.
- **Prev:** Start with a modular monolith. Extract a service only with an ADR that shows a measured need for independent scaling, isolation or deploy cadence.
- **Fix:** Merge the services back together (Segment merged 140+ services into one) or regroup them by domain (Uber DOMA).
- **Detect:** Share of deploys that need more than one service changed together, and cross-service call depth.
- **AK:** Covered. §11.2 (microservices only via ADR with measured need), §4.2 graduation trigger for "several independently deployed services".
- **Src:** [F] https://www.twilio.com/en-us/blog/developers/best-practices/goodbye-microservices ; https://www.martinfowler.com/bliki/MonolithFirst.html ; https://martinfowler.com/bliki/MicroservicePremium.html ; https://www.thoughtworks.com/radar/techniques/microservice-envy ; https://www.uber.com/blog/microservice-architecture/ ; https://bytebytego.com/guides/amazon-prime-video-monitoring-service/
- **Conf:** VERIFIED

**RD-SCL-005 — Shared-library version divergence**
- **Sym:** Each service or app pins a different version of an internal library. A fix lands in one place only, and upgrades break several consumers at once.
- **Cause:** A repo per component with independent dependency trees.
- **Prev:** Use a monorepo with one version per dependency (a single-version policy) and run tests for all affected consumers.
- **Fix:** Consolidate dependencies (Segment settled on one version for each of 120 dependencies).
- **Detect:** Number of distinct versions per package across workspaces.
- **AK:** Covered. §11.1 (Nx + pnpm monorepo), §21.4 (affected builds and tests). A single-version policy check is not stated explicitly.
- **Src:** [F] https://www.twilio.com/en-us/blog/developers/best-practices/goodbye-microservices
- **Conf:** VERIFIED

**RD-SCL-006 — Lost architectural rationale**
- **Sym:** New engineers reverse past decisions, or are afraid to change anything, because nobody remembers why it was built that way.
- **Cause:** Decisions are made in chat or meetings and never recorded.
- **Prev:** Write an ADR for every significant decision, with its context, the options considered and its consequences.
- **Fix:** Backfill ADRs for the top 10 decisions that hurt most.
- **Detect:** Count of ADRs per quarter versus architectural PRs, and ADRs older than their review date.
- **AK:** Covered. §7.3 (ADR with weighted decision matrix), Appendix D.1 (template with "Follow-ups and review date").
- **Src:** https://www.martinfowler.com/bliki/ArchitectureDecisionRecord.html
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-007 — Architecture characteristics not guarded over time**
- **Sym:** Performance, modularity or security degrade slowly, with no single PR to blame.
- **Cause:** Quality attributes are only reviewed by people, occasionally.
- **Prev:** Protect each characteristic with an automated fitness function in CI.
- **Fix:** Add a fitness function after every regression incident.
- **Detect:** Fitness-function pass-rate trend.
- **AK:** Covered. §7.5 (fitness function failure "blocks merge exactly like a failing test").
- **Src:** https://www.thoughtworks.com/en-sg/radar/techniques/architectural-fitness-function
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-008 — Org structure and architecture mismatch (Conway, cognitive load)**
- **Sym:** Features need three teams to coordinate, ownership disputes arise, and teams are overloaded by too many systems.
- **Cause:** Team boundaries do not match module boundaries. Cognitive load is ignored.
- **Prev:** Align module ownership with team boundaries (stream-aligned teams plus a platform). Provide a "golden path" to reduce load.
- **Fix:** Reassign ownership so that each module has exactly one owning team.
- **Detect:** Cross-team PR ratio, and the number of modules per team.
- **AK:** WEAK. Roles are agent-centric (§23.1–23.2). The module manifest (§A.3) has no `owner` field, unlike flags (§9.2 `owner`).
- **Src:** https://martinfowler.com/bliki/TeamTopologies.html ; https://www.infoq.com/articles/reduce-cognitive-load-devops-teams/ ; https://engineering.atspotify.com/2020/8/how-we-use-golden-paths-to-solve-fragmentation-in-our-software-ecosystem
- **Conf:** PARTIALLY_VERIFIED

### B. Database and queries

**RD-SCL-009 — N+1 queries**
- **Sym:** List endpoints get slower in proportion to page size, and the database shows thousands of near-identical queries.
- **Cause:** Lazy relation loading inside loops, and resolvers that fetch one record at a time.
- **Prev:** Load relations explicitly, use batch loaders, and assert query counts in integration tests.
- **Fix:** Rewrite as a batch query or join, and add a regression assertion.
- **Detect:** Queries per request (p95), and query-count assertions.
- **AK:** Covered. §11.2 (query-count assertions on list endpoints), §12.3 (no `eager: true`, explicit relations), §7.5 (N+1 query-count assertions), §10 GraphQL pack (DataLoader batching).
- **Src:** https://shopify.engineering/solving-the-n-1-problem-for-graphql-through-batching
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-010 — Missing or wrong indexes as data grows**
- **Sym:** Queries that were fast at launch degrade non-linearly, with sequential scans appearing on large tables.
- **Cause:** Indexes were designed for demo-sized data. Access patterns drift as features are added.
- **Prev:** Map every top query to an index. Run `EXPLAIN ANALYZE` on a scaled dataset before the schema freeze.
- **Fix:** Use `pg_stat_statements` to find the top queries by total time, then add indexes `CONCURRENTLY`.
- **Detect:** Slow-query log, sequential scans on large tables, and the top-N total-time trend.
- **AK:** Covered at design time. §12.1 step 5 (access patterns, each served by an index), §12.5 (`EXPLAIN (ANALYZE, BUFFERS)` on demo data ×100), §11.2 (slow-query log on). Post-launch re-checks are WEAK: there is no periodic access-pattern review.
- **Src:** https://use-the-index-luke.com/no-offset (seek-method context) ; https://www.cs.cmu.edu/~pavlo/blog/2023/06/yes-postgresql-has-problems-but-were-sticking-with-it.html
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-011 — Unbounded queries and responses**
- **Sym:** One request loads 500k rows and runs out of memory, an export locks a table, or an admin "all" filter times out.
- **Cause:** No maximum `limit`, no statement timeout, and reporting queries run on the OLTP path.
- **Prev:**
  - Clamp page size on the server side (for example, a maximum of 100).
  - Set a role-level `statement_timeout` for the app role.
  - Stream large exports through jobs.
- **Fix:** Add the clamp and the timeout, and move heavy reads to rollups or jobs.
- **Detect:** Response size p99, rows returned p99, and statement-timeout errors.
- **AK:** WEAK. §11.2 makes pagination mandatory and §11.5 requires backpressure and streaming for imports and exports, but no maximum page size and no DB `statement_timeout` default were found (grep: `statement_timeout` appears only in the MCP config at line 2530).
- **Src:** UNVERIFIED (practitioner experience)
- **Conf:** UNVERIFIED

**RD-SCL-012 — OFFSET pagination at depth**
- **Sym:** Deep pages are slow, and rows are duplicated or skipped between pages while data changes.
- **Cause:** OFFSET must read and discard all the skipped rows, and positions shift when rows are inserted.
- **Prev:** Use keyset (seek) pagination with a definite sort order.
- **Fix:** Migrate endpoints to cursors.
- **Detect:** Latency against page depth, and duplicate items reported by clients.
- **AK:** Covered. §13.1 ("Cursor-based by default … offset only for small admin tables").
- **Src:** [F] https://use-the-index-luke.com/no-offset
- **Conf:** VERIFIED

**RD-SCL-013 — Hot rows and counter contention**
- **Sym:** Lock waits on a single row (an inventory count, a balance, a "likes" counter), and latency spikes during sales.
- **Cause:** Many concurrent transactions update the same row.
- **Prev:**
  - Use atomic conditional updates, `SKIP LOCKED` queues, sharded counters or append-only ledgers with periodic rollup.
  - Keep transactions short.
- **Fix:** Split the counter, or move to an event or ledger model.
- **Detect:** `pg_locks` wait time, and lock waits per table.
- **AK:** Partly covered. §11.2 concurrency (optimistic locking, `FOR UPDATE SKIP LOCKED`, atomic conditional updates). WEAK: there is no guidance on counters or ledgers outside K27, and no lock-wait metric in Part 22.
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

**RD-SCL-014 — Hot partitions and skewed tenants**
- **Sym:** One very large customer or channel degrades everyone sharing its partition or node.
- **Cause:** Partition keys assume uniform load, while real distributions are heavy-tailed.
- **Prev:**
  - Choose partition keys that include a time bucket.
  - Route hot keys consistently, coalesce duplicate concurrent reads (a single-flight pattern), and set per-tenant quotas.
- **Fix:** Use request coalescing and dedicated capacity for the largest tenants.
- **Detect:** Load per key, top-N tenants by load, and p99 per partition.
- **AK:** WEAK. §12.4 includes a partitioning plan for tables over ~50M rows. Per-tenant load visibility and coalescing are not specified.
- **Src:** [F] https://discord.com/blog/how-discord-stores-trillions-of-messages
- **Conf:** VERIFIED

**RD-SCL-015 — Connection exhaustion**
- **Sym:** "Too many connections" errors, or latency cliffs once API replicas and workers scale out.
- **Cause:** Each replica opens a full pool, and Postgres uses one process per connection.
- **Prev:** Set a pool budget across all replicas and workers, use PgBouncer in transaction mode when replicas are more than 2, and use bulkheads.
- **Fix:** Add a pooler and shrink per-instance pools.
- **Detect:** Pool saturation, waiting clients, and `pg_stat_activity` counts.
- **AK:** Covered. §11.2 (pool sized by measurement), §11.5 (bulkheads, pool saturation metric), §25.6 failure #13. No pooler default is named for multi-replica deployments (§21.2 shows `api ×N replicas`).
- **Src:** https://www.percona.com/blog/scaling-postgresql-with-pgbouncer-you-may-need-a-connection-pooler-sooner-than-you-expect/
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-016 — Long or idle-in-transaction sessions**
- **Sym:** Bloat, blocked DDL, vacuum unable to clean up, and pool starvation.
- **Cause:** External HTTP calls made inside transactions, and forgotten transactions.
- **Prev:**
  - Make no external calls inside a transaction.
  - Set `idle_in_transaction_session_timeout` and statement timeouts for the app role.
- **Fix:** Kill the offenders and move side effects to the outbox.
- **Detect:** Age of the oldest transaction, and the count of idle-in-transaction sessions.
- **AK:** Partly covered. §11.2 ("external calls happen after commit via outbox"). GAP: there are no DB session timeouts and no alert on oldest-transaction age.
- **Src:** https://xata.io/blog/migrations-and-exclusive-locks (search result)
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-017 — Vacuum debt, bloat and transaction-ID wraparound**
- **Sym:** Tables and indexes grow while row counts stay flat. In the worst case Postgres refuses writes to prevent wraparound, which caused a day-long outage at Sentry and a Mandrill outage.
- **Cause:** Write-heavy large tables, an autovacuum that is under-tuned or throttled, and no monitoring.
- **Prev:**
  - Tune autovacuum per large table and keep it aggressive.
  - Enable verbose autovacuum logging.
  - Monitor XID age.
- **Fix:** Run an emergency vacuum, fail over to larger hardware, or as a last resort truncate.
- **Detect:** `age(datfrozenxid)`, dead-tuple ratio, and the last autovacuum per table.
- **AK:** GAP. No mention of vacuum, bloat or XID in AK-CORE.md (grep "vacuum" returns 0 hits).
- **Src:** [F] https://blog.sentry.io/transaction-id-wraparound-in-postgres ; https://mailchimp.com/what-we-learned-from-the-recent-mandrill-outage/ ; https://www.citusdata.com/blog/2016/11/04/autovacuum-not-the-enemy/ ; https://supabase.com/blog/postgres-bloat ; https://runbooks.gitlab.com/patroni/pg_xid_wraparound_alert/
- **Conf:** VERIFIED

**RD-SCL-018 — Single database as the shared blast radius**
- **Sym:** Any database incident takes every feature down, and scaling means repeatedly buying a bigger machine.
- **Cause:** One cluster holds every domain.
- **Prev:** Make domains partition-ready from day one (see 003), and keep a vertical-scaling runway plan in the TRD.
- **Fix:** Split functionally by domain before considering horizontal sharding. Figma and Notion sharded Postgres only after vertical and functional splits were exhausted.
- **Detect:** Database CPU and IO headroom trend, and incidents attributed to shared database load.
- **AK:** Covered at the readiness level. §11.2 (no cross-module repository access), §12.2 (no cross-module FKs when extraction is possible), §4.2 (graduation trigger "sustained load beyond one VPS").
- **Src:** [F] https://blog.github.com/engineering/infrastructure/partitioning-githubs-relational-databases-scale/ ; https://pganalyze.com/blog/5mins-postgres-figma-dbproxy-sharding-postgres ; https://notion.com/blog/sharding-postgres-at-notion
- **Conf:** VERIFIED

**RD-SCL-019 — Unbounded table growth (audit, events, logs, outbox)**
- **Sym:** Append-only tables dominate storage. Backups and restores get slower, and vacuum cannot keep up.
- **Cause:** No retention, archival or partitioning for append-only data.
- **Prev:**
  - Partition append-only tables by time.
  - Make retention jobs part of each module's contract.
  - Purge outbox and inbox rows after delivery plus a safety window.
- **Fix:** Backfill partitions, then detach and archive old ones to object storage.
- **Detect:** Size per table trend, and backup duration trend.
- **AK:** Partly covered. §12.1 step 6 (volume, retention, archival), §12.4 (deletion and retention rule; partitioning when over ~50M rows), K17 retention jobs. WEAK: K13 audit and K14 `outbox_events`/`inbox_events` have no purge or partition default.
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

**RD-SCL-020 — Read-replica lag and stale reads**
- **Sym:** Users do not see their own writes, and race-condition bugs appear after replicas are added.
- **Cause:** Asynchronous replication, with reads routed to replicas without regard to consistency.
- **Prev:**
  - Do not add replicas until they are needed.
  - When added, make read-your-writes routing explicit (for example, pin to the primary for N seconds after a write, or use an LSN token).
- **Fix:** Pin critical paths to the primary.
- **Detect:** Replica lag (seconds), and stale-read bug reports.
- **AK:** GAP for replicas. §11.5 requires the TRD to declare a consistency model and maximum lag per read model, but there is no read-replica policy. This is acceptable until the §4.2 graduation, where it should be added to the trigger's checklist.
- **Src:** https://shopify.engineering/read-consistency-database-replicas ; https://incident.io/blog/dont-add-a-read-replica-until-youve-read-this
- **Conf:** PARTIALLY_VERIFIED

### C. Schema migration and data evolution

**RD-SCL-021 — DDL waiting on the lock queue takes the app down**
- **Sym:** A "simple" `ALTER TABLE` hangs, and every query behind it queues until the site is down.
- **Cause:** An `ACCESS EXCLUSIVE` request waits behind a long query, and all later queries wait behind the DDL.
- **Prev:** Run every migration with a short `lock_timeout` (for example, 2–5 s) and retry with backoff. Check for long-running queries first.
- **Fix:** Cancel the DDL, then retry off-peak with a timeout.
- **Detect:** Lock-wait chains, and migration duration.
- **AK:** GAP. §12.7 migration lint covers drop, rename, type change and non-concurrent indexes. No `lock_timeout` or retry rule exists (grep shows only MCP config usage).
- **Src:** https://xata.io/blog/migrations-and-exclusive-locks ; https://postgres.ai/blog/20210923-zero-downtime-postgres-schema-migrations-lock-timeout-and-retries ; https://joinhandshake.com/blog/our-team/postgresql-and-lock-queue
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-022 — Blocking index builds and table rewrites**
- **Sym:** An index build or a column-type change locks writes for minutes on large tables.
- **Cause:** Non-concurrent index creation, and type changes that rewrite the whole table.
- **Prev:** Use `CREATE INDEX CONCURRENTLY` (outside a transaction). Change types through new columns. Use online schema-change tools when needed.
- **Fix:** Cancel the operation and redo it concurrently.
- **Detect:** Migration lint, and timed rehearsals on prod-sized data.
- **AK:** Covered. §12.6 (forbids long locking operations without `CONCURRENTLY`), §12.7 (lint plus a staging rehearsal on a restored production copy with expected lock time).
- **Src:** https://github.blog/engineering/infrastructure/gh-ost-github-s-online-migration-tool-for-mysql/
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-023 — Backfills that hammer production**
- **Sym:** A one-shot `UPDATE` across millions of rows causes replication lag, bloat and locks.
- **Cause:** Unbatched data migrations.
- **Prev:** Run backfills as batched, throttled, idempotent and resumable jobs, and verify them with counts and checksums.
- **Fix:** Stop the job, then resume in batches.
- **Detect:** Rows per second, replica lag and dead tuples during the backfill.
- **AK:** Covered. §12.6 step 2 ("backfill in batches via a job (idempotent, resumable, throttled); verify counts and checksums").
- **Src:** [F] https://stripe.com/blog/online-migrations
- **Conf:** VERIFIED

**RD-SCL-024 — Big-bang data-model migrations**
- **Sym:** A risky cutover weekend, inconsistencies discovered after the switch, and no way back.
- **Cause:** Reads and writes switched at the same time, without verification.
- **Prev:** Follow four phases: dual-write, switch reads (comparing old and new results), switch writes, then remove the old model. Keep each change small.
- **Fix:** Roll back reads to the old store while dual-writing.
- **Detect:** Mismatch rate between old and new reads.
- **AK:** Covered. §12.6 expand → migrate → switch reads behind a flag → contract.
- **Src:** [F] https://stripe.com/blog/online-migrations ; https://www.martinfowler.com/bliki/ParallelChange.html ; https://www.thoughtworks.com/en-au/radar/techniques/api-expand-contract
- **Conf:** VERIFIED

**RD-SCL-025 — Code and schema version skew during deploys**
- **Sym:** The new code reads a column the old schema lacks, or the old code crashes after a column is dropped. Rollback becomes impossible.
- **Cause:** Breaking schema changes shipped in one release, while instances run mixed versions during a rolling deploy.
- **Prev:** Make every migration compatible with the code at version N-1. Never rename or drop a column that running code still reads.
- **Fix:** Roll forward with a compatibility shim.
- **Detect:** CI that runs the previous release's tests against the new schema.
- **AK:** Covered in prose. §12.6 forbidden list, §25.6 #20 ("Expand/contract guarantees rollback of code"). WEAK: there is no N-1 compatibility test in §12.7 or §21.4.
- **Src:** https://www.martinfowler.com/bliki/ParallelChange.html
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-026 — Auto-generated migrations and schema drift**
- **Sym:** A rename becomes a drop plus an add (data loss), or environments diverge.
- **Cause:** Trusting ORM-generated diffs, or using `synchronize`.
- **Prev:** Review and hand-edit migrations, never use `synchronize`, and run a drift check in CI.
- **Fix:** Restore the data from backup, then write an explicit migration.
- **Detect:** Schema drift check.
- **AK:** Covered. §12.3 ("renames appear as drop + add"; `synchronize: false`), §12.7 (drift check), §25.4 (migrations vs entities drift fails the PR).
- **Src:** UNVERIFIED (well-known ORM behavior; AK-CORE states it)
- **Conf:** UNVERIFIED

### D. Caching

**RD-SCL-027 — Stale data from missed invalidations**
- **Sym:** Users see old prices or permissions, and the problem disappears after a cache flush.
- **Cause:** Invalidations scattered across code paths, with some write paths forgotten.
- **Prev:**
  - Invalidate from domain events (the outbox), not from controllers.
  - Use versioned keys.
  - Give every key a TTL as a backstop.
  - Never cache authorization decisions without the role version in the key.
- **Fix:** Shorten TTLs and add event-driven invalidation.
- **Detect:** Stale-read sampling (compare cache with the database), and cache hit ratio.
- **AK:** Covered. §12.8 (TTL mandatory, key namespace, invalidation by events), §11.1 (TTLs and namespaces mandatory).
- **Src:** https://pdos.csail.mit.edu/6.824/papers/memcache-fb.pdf
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-028 — Cache stampede (thundering herd) on a hot-key expiry**
- **Sym:** A popular key expires, thousands of requests hit the database at once, and the database saturates.
- **Cause:** No request coalescing, and synchronized TTLs.
- **Prev:** Use single-flight locks or leases, early probabilistic refresh, jittered TTLs, and stale-while-revalidate.
- **Fix:** Add coalescing at the cache-aside helper.
- **Detect:** Database QPS spikes aligned with key expiries, and cache misses per key.
- **AK:** GAP. There is no stampede or single-flight rule in §12.8 or §11.5 (grep "stampede|single-flight|coalesc" returns 0).
- **Src:** https://pdos.csail.mit.edu/6.824/papers/memcache-fb.pdf ; [F] https://discord.com/blog/how-discord-stores-trillions-of-messages (request coalescing)
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-029 — Cache memory blowup and the cache as a hidden source of truth**
- **Sym:** Valkey runs out of memory, evictions remove queue or rate-limit state, and data is lost on restart.
- **Cause:** Unbounded keys, no maxmemory policy, and queues sharing an instance with the cache.
- **Prev:**
  - Separate Valkey logical roles: the cache uses an LRU eviction policy, while queues and locks use `noeviction`.
  - Never use the cache as the only copy of business data.
- **Fix:** Split the instances, and set maxmemory and a policy.
- **Detect:** Memory use, evicted keys, and keys per namespace.
- **AK:** WEAK. §12.8 says the cache is "never the only copy of business data" and Part 22 requires Valkey AOF. There is no rule separating cache from BullMQ on eviction policy (an UNVERIFIED practitioner lesson; BullMQ docs require `noeviction`, not fetched).
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

### E. Async, queues, events, consistency

**RD-SCL-030 — Dual-write inconsistency (database plus queue or provider)**
- **Sym:** An order is saved but its event is never published, or the email is sent but the transaction rolled back.
- **Cause:** Writing to two systems without atomicity.
- **Prev:** Use a transactional outbox, and a relay with at-least-once delivery.
- **Fix:** Reconcile by comparing the source of truth with downstream systems.
- **Detect:** Outbox lag, and the age of the oldest undelivered row.
- **AK:** Covered. §11.2 (asynchronous only through outbox events), K14 (transactional outbox, dispatcher).
- **Src:** https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html ; https://developer.confluent.io/courses/microservices/the-transactional-outbox-pattern/
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-031 — Duplicate and out-of-order delivery to consumers**
- **Sym:** Double charges, double emails, and state regressing when an older event arrives late.
- **Cause:** At-least-once delivery with non-idempotent consumers that assume ordering.
- **Prev:** Use an inbox table keyed by event ID, version checks on aggregates, and idempotent jobs with deduplication keys.
- **Fix:** Deduplicate and compensate.
- **Detect:** Duplicate-key hits in the inbox, and version-conflict count.
- **AK:** Covered. K14 ("consumers idempotent (inbox table)", "idempotent jobs with deduplication keys"), §25.6 #11. Ordering and version guards for consumers are not explicit (WEAK).
- **Src:** https://docs.bullmq.io/patterns/idempotent-jobs ; https://docs.gitlab.com/development/sidekiq/idempotent_jobs/
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-032 — Client retries create duplicate side effects**
- **Sym:** Network timeouts lead to retries that create two orders or payments.
- **Cause:** The success response was lost, and the server has no idempotency key.
- **Prev:** Require an `Idempotency-Key` on non-idempotent creates, store the result and replay it.
- **Fix:** Run a deduplication script and add the keys.
- **Detect:** Duplicate-create rate (same payload within N seconds).
- **AK:** Covered. §11.2 (Idempotency-Key, result stored 24–72 h), §13.1.
- **Src:** [F] https://stripe.com/blog/idempotency ; https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-apis/ ; https://brandur.org/idempotency-keys
- **Conf:** VERIFIED

**RD-SCL-033 — Poison messages and no dead-letter queue**
- **Sym:** One malformed job retries forever and blocks the queue or burns CPU.
- **Cause:** No maximum attempts, and no dead-letter queue.
- **Prev:** Cap attempts, send failures to a dead-letter queue with admin replay, and alert on DLQ growth.
- **Fix:** Quarantine and replay after the fix.
- **Detect:** DLQ depth, and retries per job.
- **AK:** Covered. K14 ("dead-letter queue with admin replay"), §25.6 #12 (DLQ review), K19 system console.
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

**RD-SCL-034 — Unbounded queue backlog**
- **Sym:** Queue latency grows from minutes to hours, recovery takes days, and users get stale notifications.
- **Cause:** Producers outpace consumers, there is no backpressure, and old work has no time-to-live.
- **Prev:** Use bounded queues, a TTL or drop policy for stale work, per-queue concurrency limits and priority lanes.
- **Fix:** Shed stale jobs, then scale workers temporarily.
- **Detect:** Queue depth, oldest-job age, and SLO on job latency.
- **AK:** Covered. §11.5 (bounded queues, worker concurrency limits), Part 22 (queue backlog alert), §25.6 #12.
- **Src:** https://sre.google/sre-book/handling-overload/
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-035 — Event schema evolution breaks consumers**
- **Sym:** A producer adds or renames a field, and a consumer, or replay of old outbox rows, crashes.
- **Cause:** No compatibility rules or checks for event payloads.
- **Prev:**
  - Use versioned event names.
  - Make additive-only changes within a version.
  - Run a CI compatibility check of event schemas against the last release.
  - Upcast old payloads on replay.
- **Fix:** Keep both versions until consumers have migrated.
- **Detect:** Schema-diff check on `libs/contracts` events.
- **AK:** WEAK. §13.1 (`entity.event.v1`), §11.4 (event payloads validated by Zod). §7.5 lists an OpenAPI breaking-change diff but no event-schema diff.
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

**RD-SCL-036 — Scheduled jobs overlap or run on every replica**
- **Sym:** A nightly job runs N times after scaling to N replicas, or a slow run overlaps the next run.
- **Cause:** In-process cron in every instance, and no lock for overlap.
- **Prev:**
  - Use a central scheduler (repeatable jobs in one queue) with a job ID per run.
  - Add a single-run lock for overlap.
  - Add jitter to schedules.
- **Fix:** Disable cron in the API process.
- **Detect:** Count of `job_runs` per schedule period.
- **AK:** WEAK. K14 registers repeatable jobs (a central scheduler, which mitigates the problem), but overlap or singleton semantics and schedule jitter are not stated.
- **Src:** [F] https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter (jitter for scheduled work)
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-037 — Outbound webhooks fail silently at scale**
- **Sym:** Customer endpoints are down, retries pile up, payloads go unsigned or are spoofed, and customers report missed events.
- **Cause:** Fire-and-forget delivery with no per-endpoint isolation.
- **Prev:**
  - Sign payloads and include a timestamp.
  - Retry with backoff.
  - Use a circuit breaker and automatic disable per endpoint.
  - Keep a delivery log and a replay UI.
- **Fix:** Backfill through replay.
- **Detect:** Delivery success rate per endpoint.
- **AK:** Covered as a pack. Part 10 "API Keys & Outgoing Webhooks" (signing, retries, delivery log), §13.1 for inbound.
- **Src:** https://hookdeck.com/outpost/guides/common-outbound-webhook-mistakes
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-038 — Undeclared consistency expectations**
- **Sym:** The UI assumes immediate consistency for a read model that lags, and "bugs" turn out to be design gaps.
- **Cause:** Eventual consistency was never written down per read model.
- **Prev:** State the consistency model and maximum lag per aggregate and read model, and design the UI for it.
- **Fix:** Add lag indicators or optimistic UI.
- **Detect:** Projection lag metric.
- **AK:** Covered. §11.5 ("Consistency model … maximum expected lag").
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

### F. Resilience and overload

**RD-SCL-039 — Retry storms and amplification**
- **Sym:** A small blip becomes an outage. Load multiplies, for example 243× with 5 layers each making 3 retries.
- **Cause:** Independent retries at every layer, with no jitter and no budget.
- **Prev:** Retry at a single point in the stack, use exponential backoff with jitter, and cap retries with a token bucket or retry budget.
- **Fix:** Disable retries in the inner layers.
- **Detect:** Ratio of retries to requests.
- **AK:** Covered. §11.5 ("Retries only for idempotent operations, with exponential backoff + jitter and a retry budget"). The single-retry-layer rule is not explicit.
- **Src:** [F] https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter ; https://sre.google/sre-book/addressing-cascading-failures/
- **Conf:** VERIFIED

**RD-SCL-040 — Missing or arbitrary timeouts**
- **Sym:** Threads, sockets or the event loop hang on a slow dependency, and the pool starves.
- **Cause:** Default infinite timeouts, or timeouts not derived from latency data.
- **Prev:** Set a timeout on every outbound call, sized from the downstream latency percentile that matches an acceptable false-timeout rate (for example, p99.9), and propagate deadlines.
- **Fix:** Add timeouts, then tune them from data.
- **Detect:** Fitness check that every HTTP client declares a timeout.
- **AK:** Covered. §11.5 (timeouts on every outbound call, with budgets per class), §7.5 (lint/test that every outbound client has a timeout and retry policy).
- **Src:** [F] https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter
- **Conf:** VERIFIED

**RD-SCL-041 — Cascading failure without load shedding**
- **Sym:** Overload on one tier spreads, slow restarts make it worse, and cold caches finish it off.
- **Cause:** No admission control, unbounded queues, and no prioritization.
- **Prev:** Shed load early (429/503 with `Retry-After`), prioritize critical traffic, and keep a reserved capacity slice for critical endpoints.
- **Fix:** Shed non-critical traffic, then scale.
- **Detect:** Saturation (CPU, pool, event-loop lag), and shed-rate.
- **AK:** Covered. §11.5 (backpressure, 429/503 with `Retry-After`, bulkheads, graceful degradation).
- **Src:** https://sre.google/sre-book/addressing-cascading-failures/ ; [F] https://stripe.com/blog/rate-limiters (fleet-usage load shedder reserving 20% for critical requests)
- **Conf:** VERIFIED

**RD-SCL-042 — No rate limiting, or limiters that cause outages**
- **Sym:** One client or bot floods the API, or a new limiter blocks legitimate traffic.
- **Cause:** No limits, or limits launched without dark-mode measurement.
- **Prev:**
  - Layer the limits: requests per second, concurrency, then load shedders.
  - Dark-launch new limiters and put them behind kill switches.
  - Fail open if the limiter store is down.
  - Return 429 with an actionable message.
- **Fix:** Tune the thresholds from dark-launch data.
- **Detect:** Limiter trigger rate per rule.
- **AK:** Covered. K18 (edge and API token buckets), §13.1 (`RateLimit-*`, 429), Part 9 (kill switches). Dark-launch and fail-open rules are not explicit (minor).
- **Src:** [F] https://stripe.com/blog/rate-limiters ; https://docs.stripe.com/rate-limits
- **Conf:** VERIFIED

**RD-SCL-043 — Node.js event-loop blocking**
- **Sym:** p99 spikes for all requests while one request runs a CPU-heavy operation (JSON on large payloads, regex, crypto, sorting).
- **Cause:** Synchronous CPU work on the single event loop.
- **Prev:** Offload CPU work to worker threads or the job queue, cap payload sizes, and use regexes that are safe from ReDoS.
- **Fix:** Profile the offending code and move it to `apps/worker`.
- **Detect:** Event-loop lag p99, and event-loop utilization.
- **AK:** Covered. §11.5 (event-loop lag and utilization exported with alerts), §19.2 (request size limits).
- **Src:** https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-044 — A provider outage becomes your outage**
- **Sym:** The payment, SMS, AI or search provider is down, and the whole checkout or app fails.
- **Cause:** Synchronous hard dependencies with no degradation mode.
- **Prev:** Use circuit breakers, documented degraded behavior, asynchronous handoff and fake providers in tests.
- **Fix:** Flip the kill switch to the degraded mode.
- **Detect:** Provider error rate, and circuit-open events.
- **AK:** Covered. §11.5 (circuit breakers, graceful degradation), §25.6 #10, §18.1 resilience tests, Part 22 game days.
- **Src:** https://www.infoq.com/articles/chaos-engineering
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-045 — Capacity cliffs in hidden infrastructure**
- **Sym:** A traffic surge (for example, the first workday of the year) hits a limit nobody tracked, such as a network gateway, file descriptors or a provisioning service. Autoscaling makes it worse.
- **Cause:** Unmodelled shared infrastructure limits, and scaling actions that depend on the failing component.
- **Prev:** Keep an inventory of hard limits (FDs, conntrack, provider quotas, DB connections), rehearse peak load, and keep a manual scaling runway.
- **Fix:** Raise the limits and pre-scale before known peaks.
- **Detect:** Utilization of each tracked limit versus its ceiling.
- **AK:** Partly covered. Appendix B.4 ("Provider limits confirmed"), §18.1 load and soak testing, §21.6 launch-day runbook. WEAK: there is no infrastructure-limit inventory artifact.
- **Src:** https://slack.engineering/slacks-outage-on-january-4th-2021/
- **Conf:** PARTIALLY_VERIFIED

### G. Tenancy, authorization, security

**RD-SCL-046 — Cross-tenant data leak**
- **Sym:** One customer sees another's records through a single query that is missing a `tenant_id` filter.
- **Cause:** Tenancy enforced only in application code, by convention.
- **Prev:** Make `tenant_id NOT NULL` from day one, enforce tenancy in the database with RLS, use tenant-aware repositories and run cross-tenant negative tests.
- **Fix:** Enable RLS and audit access logs for exposure.
- **Detect:** Cross-tenant negative test suite, and RLS enabled on 100% of tenant tables (a check against the catalog).
- **AK:** Covered. §12.2 (tenancy), K04 (RLS in multi mode), §4.2 (graduation: "Tenant isolation tests, RLS, cross-tenant negative tests"). Pitfalls around the RLS role, such as table-owner or `BYPASSRLS` silently disabling policies, are not listed.
- **Src:** https://aws.amazon.com/blogs/database/multi-tenant-data-isolation-with-postgresql-row-level-security ; https://dev.to/wenceslaudev/postgres-rls-multi-tenancy-two-traps-that-silently-disable-your-policies-5gn8
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-047 — Broken object-level authorization (BOLA/IDOR)**
- **Sym:** Changing an ID in the URL returns someone else's object, even though the route has a "permission".
- **Cause:** The route-level permission is checked, but ownership of the specific object is not.
- **Prev:** Run an ABAC ownership policy on every object fetch, and write negative tests per endpoint for "other user's ID".
- **Fix:** Add a policy check in the repository or use case.
- **Detect:** Automated BOLA tests generated from the OpenAPI spec.
- **AK:** Covered in design. K05 (ABAC "order.owner == user"; every endpoint declares a permission; CI fails otherwise), UUIDv7 and non-guessable IDs (§12.2). WEAK: the CI lint checks that a permission exists, not that an object-level check happened, and no generated negative tests are required.
- **Src:** https://owasp.org/projects/api-security-project
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-048 — Authorization drift and role explosion**
- **Sym:** Hundreds of ad hoc roles, nobody knows who can do what, and privileged admin actions go unaudited.
- **Cause:** Permissions hand-maintained, and roles copied per customer.
- **Prev:**
  - Generate the permission catalog from module manifests and generate the authorization matrix.
  - Audit role changes.
  - Run periodic access reviews.
- **Fix:** Consolidate roles and diff against the matrix.
- **Detect:** Role count trend, and permissions with no use in 90 days.
- **AK:** Covered. K05 (catalog generated, `AUTHZ-MATRIX.md`, `role.changed` audited), K13. No periodic access-review job (minor).
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

**RD-SCL-049 — Excessive data exposure and mass assignment**
- **Sym:** API responses include internal or PII fields, or clients can set `isAdmin` or `price`.
- **Cause:** Entities serialized directly, and permissive input binding.
- **Prev:** Use explicit response schemas, strict input schemas that reject unknown keys, and field-level visibility rules.
- **Fix:** Add response DTOs and rotate any exposed data.
- **Detect:** Contract tests on the response schema.
- **AK:** Covered. §11.1 (Zod `strict()` rejects unknown keys), §11.4, K05 field-level visibility.
- **Src:** https://owasp.org/projects/api-security-project
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-050 — Noisy-neighbor tenants**
- **Sym:** One tenant's import or report slows everyone's jobs and queries.
- **Cause:** Shared queues and pools with no fairness or quotas.
- **Prev:** Set per-tenant rate limits and job concurrency, use separate queues for bulk work, and define quotas per plan.
- **Fix:** Throttle the tenant and move them to a dedicated lane.
- **Detect:** Resource use per tenant, and top tenants by load.
- **AK:** WEAK. The SaaS archetype (§4.4) mentions "quotas", and K18 limits per user and per IP. There is no per-tenant queue fairness or tenant-labelled metrics in Part 22.
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

**RD-SCL-051 — Secrets sprawl and leaked credentials**
- **Sym:** Keys appear in repos, CI logs, chat or tickets, and leaked keys stay valid for years.
- **Cause:** Manual secret handling, long-lived static credentials, and no scanning.
- **Prev:** Use an encrypted secret store, secret scanning in CI and pre-commit, short-lived credentials (OIDC) and a rotation runbook.
- **Fix:** Revoke and rotate immediately, then purge history.
- **Detect:** gitleaks findings, and secret age.
- **AK:** Covered. §19.2 (SOPS + age or a secret manager, rotation runbook), §18.1 (gitleaks), §21.4. GitGuardian's 2025 report states that 70% of leaked secrets remain active for two years (search-result headline, not opened).
- **Src:** https://blog.gitguardian.com/the-state-of-secrets-sprawl-2025/
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-052 — Rotation is impossible in practice**
- **Sym:** Rotating a database password or API key requires downtime, so it never happens.
- **Cause:** Single-credential designs, with secrets baked into images.
- **Prev:** Support two active credentials during rotation, inject secrets at deploy time, and rehearse rotation.
- **Fix:** Add a dual-key window.
- **Detect:** Days since the last rotation per secret.
- **AK:** WEAK. §19.2 has a rotation runbook. The API-keys pack covers rotation, but there is no rotation drill or secret-age metric.
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

**RD-SCL-053 — Audit gaps on privileged actions**
- **Sym:** After an incident, nobody can tell who changed what, from where.
- **Cause:** Audit logging is optional per feature.
- **Prev:** Audit all privileged actions centrally and make the log tamper-evident.
- **Fix:** Backfill audit through the event history where possible.
- **Detect:** Share of admin routes that emit an audit event.
- **AK:** Covered. K13, §19.2 ("Audit: K13 on all privileged actions").
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

### H. Configuration, flags, secrets

**RD-SCL-054 — Feature-flag debt**
- **Sym:** Hundreds of stale flags, untested combinations, and dead branches.
- **Cause:** Flags are added but never removed, and they carry an ongoing cost.
- **Prev:**
  - Give each flag an owner and an expiry date.
  - Make tests or CI warn or fail after expiry (a "time bomb").
  - Cap the number of active flags.
  - Create a removal task when a flag is created.
- **Fix:** Run a flag cleanup sprint.
- **Detect:** Active-flag count, flags past expiry, and flags at 100% for more than 30 days.
- **AK:** Covered. §9.2 (`owner`, `expiresAt`, CI warns 14 days before expiry, a flag at 100% for 30 days opens a cleanup task). A cap on active flags and failing (not warning) after expiry are not stated.
- **Src:** [F] https://www.martinfowler.com/articles/feature-toggles.html
- **Conf:** VERIFIED

**RD-SCL-055 — Dead code reactivated by flag reuse**
- **Sym:** Repurposing an old flag wakes up dormant code on some servers, with catastrophic results (Knight Capital lost about $440M, per secondary sources).
- **Cause:** Dead code left in place, flag names reused, and deploys inconsistent across servers.
- **Prev:** Delete code when its flag is removed, never reuse flag keys, and verify the deploy reached every instance.
- **Fix:** Use the kill switch, then roll back.
- **Detect:** Dead-code lint, and a registry check for reused flag keys.
- **AK:** Partly covered. §11.2 ("no dead code"), §9.2 lifecycle ends at `removed`. WEAK: there is no rule against reusing flag keys.
- **Src:** https://statsig.com/blog/lose-half-a-billion-dollars-with-bad-feature-flags-knight-capital
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-056 — Global configuration changes without progressive rollout**
- **Sym:** A generated config or feature file propagates network-wide in minutes and crashes every node.
- **Cause:** Configuration pushes and machine-generated files skip the safeguards that code deploys get. Consumers trust internal inputs.
- **Prev:**
  - Validate generated config like user input (size and schema limits).
  - Roll config out in stages with health checks.
  - Keep global kill switches.
  - Fail closed to the last good config.
- **Fix:** Revert to the last good file and freeze propagation.
- **Detect:** Config-validation failures, and the error rate per config version.
- **AK:** WEAK. Part 9 provides kill switches and §9.2 adds rollout percentages for flags. No rule says that runtime configuration, settings (K06) or generated artifacts must be schema-validated on load and rolled out progressively.
- **Src:** [F] https://blog.cloudflare.com/18-november-2025-outage/ ; https://blog.cloudflare.com/fail-small-resilience-plan/
- **Conf:** VERIFIED

**RD-SCL-057 — Config sprawl and environment drift**
- **Sym:** It works on staging and fails in production because a variable is missing, or defaults differ.
- **Cause:** Untyped environment variables, per-environment code paths, and images rebuilt per environment.
- **Prev:**
  - Validate typed config at boot and fail fast.
  - Build once and promote the same image.
  - Diff config per environment.
- **Fix:** Add a schema and a startup check.
- **Detect:** Boot-time validation failures, and a CI config-diff report.
- **AK:** Covered. §11.1 ("Typed config validated by a Zod schema at boot"), §21.1 ("same Docker images promoted … build once, deploy many").
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

**RD-SCL-058 — Settings explosion (configuration as hidden product surface)**
- **Sym:** Thousands of per-tenant settings make behavior unpredictable, and support cannot reproduce bugs.
- **Cause:** "Make it configurable" used as a substitute for a product decision.
- **Prev:** Define a settings schema with versions and defaults, review every new setting, and track setting usage.
- **Fix:** Remove unused settings.
- **Detect:** Settings count, and the share of tenants on non-default values.
- **AK:** Covered in part. K06 (scoped settings, with a schema in the manifest per §A.3). There is no review or usage telemetry for settings (minor).
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

### I. Dependencies and supply chain

**RD-SCL-059 — Dependency rot and major-upgrade cliffs**
- **Sym:** The framework is several major versions behind, the upgrade becomes a months-long project, and security fixes are blocked.
- **Cause:** Upgrades deferred because there is "no business value".
- **Prev:**
  - Upgrade continuously: grouped and scheduled update PRs, and staying close to mainline.
  - Adopt framework majors within a fixed window.
  - Remove abandoned packages.
- **Fix:** Upgrade incrementally behind compatibility shims. GitHub moved to continuous Rails upgrades after a multi-year 3.2→5.2 effort.
- **Detect:** Number of major versions behind per key dependency (libyear), and Renovate PR age.
- **AK:** Covered. §19.2 (Renovate grouped and scheduled; "no unmaintained critical packages"), §12.3 (TypeORM upgrade guides). WEAK: there is no time-boxed policy for adopting majors of Angular, NestJS or Expo SDK.
- **Src:** https://github.blog/engineering/building-github-with-ruby-and-rails/ ; https://brandur.org/fragments/stay-mainline ; https://github.blog/engineering/how-we-use-dependabot-to-secure-github/
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-060 — Transitive vulnerabilities you cannot find quickly**
- **Sym:** A critical CVE is announced (for example Log4Shell), and teams spend days finding where the package is used. Vulnerable versions are still downloaded years later.
- **Cause:** No SBOM, deep transitive trees, and no inventory.
- **Prev:** Generate an SBOM per image and scan it continuously against new vulnerability feeds.
- **Fix:** Query the SBOM inventory, then patch or override the version.
- **Detect:** Time from CVE disclosure to inventory answer, and SBOM coverage.
- **AK:** Covered. §19.2 (SBOM via Syft; "SBOMs scanned on every new vulnerability feed").
- **Src:** https://www.sonatype.com/blog/five-years-later-known-log4shell-downloads-persist ; https://cltc.berkeley.edu/publication/applications-remain-exposed-to-log4shell-vulnerability-despite-available-patch/
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-061 — Unpinned tooling and actions (supply-chain drift)**
- **Sym:** A build breaks or is compromised without any code change because `@latest`, a floating tag or an action moved.
- **Cause:** Floating versions.
- **Prev:** Use lockfiles, pin actions by SHA, pin images by digest, sign images and verify provenance.
- **Fix:** Pin, then audit what changed.
- **Detect:** CI fails on `@latest` or unpinned references.
- **AK:** Covered. AGENTS.md rule 5, §19.2 (Actions pinned by SHA, cosign, provenance), §24.10 (`@latest` fails CI).
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

**RD-SCL-062 — Abandoned or single-maintainer critical packages**
- **Sym:** A key package stops receiving fixes, and a fork or rewrite is forced under time pressure.
- **Cause:** Adoption without a health check.
- **Prev:** Run an adoption review (maintainers, release cadence, license) and keep a registry of critical packages.
- **Fix:** Fork or vendor the package, or replace it behind an adapter.
- **Detect:** Days since last release, and maintainer count.
- **AK:** Covered. §24.13 (tool adoption registry), §19.2 ("no unmaintained critical packages"), §11.2 (adapters).
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

### J. Testing and CI

**RD-SCL-063 — Flaky tests erode trust**
- **Sym:** Re-run culture takes hold and real failures are dismissed. At Google, about 16% of tests had some flakiness and about 84% of pass→fail transitions involved a flaky test.
- **Cause:** Timing, ordering, shared state, live network calls, and asynchrony.
- **Prev:** Use hermetic tests, deterministic seeds and fake clocks. Quarantine flaky tests quickly and track flakiness per test.
- **Fix:** Quarantine, assign an owner, and fix or delete within an SLA.
- **Detect:** Flake rate per test, and quarantine size and age.
- **AK:** Covered. §18.1 ("Flaky tests are quarantined within 24 h and fixed or deleted within one cycle"), §6.8 (flaky test count).
- **Src:** [F] https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html ; https://github.blog/engineering/infrastructure/reducing-flaky-builds-by-18x/ ; https://uber.com/blog/flaky-tests-overhaul/
- **Conf:** VERIFIED

**RD-SCL-064 — Tests depend on live external services**
- **Sym:** The suite fails when a sandbox provider is down. Runs are slow: Segment saw up to 5 minutes per destination and up to an hour in total.
- **Cause:** Real HTTP calls in tests.
- **Prev:** Record and replay fixtures, use fake providers and contract tests.
- **Fix:** Introduce a recorder. Segment's full runs dropped from about an hour to milliseconds.
- **Detect:** Count of tests with network egress (block network in CI).
- **AK:** Covered. §11.3 step 4 ("sandbox credentials and recorded fixtures"), §25.6 #10 (fake provider in tests).
- **Src:** [F] https://www.twilio.com/en-us/blog/developers/best-practices/goodbye-microservices
- **Conf:** VERIFIED

**RD-SCL-065 — CI time grows until it dominates the feedback loop**
- **Sym:** PR feedback slips from 10 minutes to over an hour, developers batch changes, and the merge queue backs up.
- **Cause:** Running every test on every change, and no cache or parallelism.
- **Prev:**
  - Use affected-only runs, remote caching and test sharding.
  - Select tests by dependency graph.
  - Set a time budget for CI.
- **Fix:** Profile the slowest jobs and tests, then shard and cache.
- **Detect:** CI duration p50/p90 trend (as a fitness function).
- **AK:** Partly covered. §21.4 (pnpm cache, "affected lint/typecheck", "build affected apps"). WEAK: there is no CI duration budget or metric (§6.8 omits it), and Nx remote cache and sharding are not mandated.
- **Src:** https://shopify.engineering/spark-joy-by-running-fewer-tests ; https://shopify.engineering/faster-shopify-ci ; https://shopify.engineering/test-budget-time-constrained-ci-feedback
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-066 — Inverted test pyramid**
- **Sym:** E2E suites take hours, are brittle and are run rarely.
- **Cause:** Behavior that could be tested lower is tested through the UI.
- **Prev:** Follow a portfolio: unit, integration, contract, then a thin E2E layer covering journeys.
- **Fix:** Push assertions down to lower layers.
- **Detect:** Test counts and run time per layer.
- **AK:** Covered. §18.1 portfolio (E2E nightly plus before release).
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

**RD-SCL-067 — Unrealistic test data hides scale problems**
- **Sym:** Everything is fast on 100 rows and slow on 10M. Edge content (long names, RTL text, huge numbers) breaks the UI.
- **Cause:** Toy seeds.
- **Prev:** Use scaled demo datasets with edge cases, and rehearse on anonymized production-sized data.
- **Fix:** Add a scaled-data perf job.
- **Detect:** EXPLAIN on ×100 data in CI.
- **AK:** Covered. §11.3 step 5 (edge-case demo data), §12.5 (×100), §12.7 (rehearsal on an anonymized production copy).
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

**RD-SCL-068 — Performance regressions slip in between releases**
- **Sym:** Latency creeps up by 5% per release, and nobody notices until a customer complains.
- **Cause:** Performance tested only at release time or not at all, with no baseline per PR.
- **Prev:** Run per-PR micro-benchmarks or k6 smoke tests on top endpoints with thresholds, compare against baseline, and assert query counts.
- **Fix:** Bisect to the offending change.
- **Detect:** Latency trend per endpoint per release.
- **AK:** WEAK. §18.1 runs Performance (k6, Lighthouse) at "Release" only. Bundle budgets and query-count assertions run per PR (§7.5, §21.4).
- **Src:** https://web.dev/articles/performance-budgets-101
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-069 — Coverage theater**
- **Sym:** Coverage is high but bugs escape, because tests assert little.
- **Cause:** A coverage target used as the goal.
- **Prev:** Use mutation testing on critical modules, and scenario tests tied to requirement IDs.
- **Fix:** Use mutation results to strengthen tests.
- **Detect:** Mutation score, and escaped defects.
- **AK:** Covered. §18.1 (StrykerJS on critical modules, mutation floor ≥70%, "Coverage never replaces scenario tests"), §25.4 (requirement IDs in test names).
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

### K. Release, deploy, rollback

**RD-SCL-070 — Big-batch releases raise change-failure rate**
- **Sym:** Releases get rarer, larger and scarier, and failures are hard to attribute.
- **Cause:** Release friction leads to batching, which raises risk.
- **Prev:** Use trunk-based development with small PRs and frequent deploys, and track the DORA metrics.
- **Fix:** Reduce batch size and automate the pipeline.
- **Detect:** Deploy frequency, change lead time, change-failure rate and rework rate.
- **AK:** Covered. §21.4 (trunk-based), §6.8 and Part 22 (DORA five metrics).
- **Src:** https://services.google.com/fh/files/misc/2024_final_dora_report.pdf ; https://cloud.google.com/blog/products/devops-sre/announcing-the-2024-dora-report
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-071 — No safe rollback**
- **Sym:** A bad deploy cannot be reverted because the data was already migrated or the previous image is gone.
- **Cause:** Irreversible migrations coupled to the code, and no retained artifacts.
- **Prev:** Keep the previous image, roll back automatically when smoke tests fail, use expand/contract, and roll data fixes forward.
- **Fix:** Roll forward with a hotfix.
- **Detect:** Rollback time (a drill), and failed-deploy recovery time.
- **AK:** Covered. §21.4 ("automatic rollback on failed smoke"), §12.7, §25.6 #19–20.
- **Src:** https://cloud.google.com/blog/products/gcp/reliable-releases-and-rollbacks-cre-life-lessons/
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-072 — No canary or progressive exposure for code**
- **Sym:** A bug reaches 100% of users at once.
- **Cause:** All-at-once rollout, and no canary analysis.
- **Prev:** Canary a slice of traffic or users with automated comparison of SLO metrics, and use flags for user-level exposure.
- **Fix:** Halt and roll back automatically on canary failure.
- **Detect:** Canary-versus-baseline error and latency delta.
- **AK:** WEAK. §21.4 offers "rolling or blue/green on the VPS" plus smoke tests, and §9.2 flag rollouts give user-level exposure. There is no automated canary analysis for code deploys on the single-VPS topology (§21.2).
- **Src:** https://sre.google/workbook/canarying-releases/ ; https://sre.google/sre-book/release-engineering/
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-073 — Deploys drop in-flight work**
- **Sym:** Users see 502s during every deploy, and jobs are half-processed and then retried.
- **Cause:** No graceful shutdown, and no readiness gating.
- **Prev:** Drain requests and jobs on SIGTERM, use readiness and liveness probes, and keep jobs idempotent.
- **Fix:** Add drain hooks.
- **Detect:** 5xx rate during the deploy window.
- **AK:** Covered. §11.5 ("graceful shutdown drains requests and jobs"), K20 health.
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

**RD-SCL-074 — Multi-surface release coordination (API, web, admin, mobile)**
- **Sym:** The API change ships before the mobile app that needs it is approved, or the admin breaks.
- **Cause:** Surfaces release on different cadences against one API contract.
- **Prev:** Keep the API backward compatible across all live client versions, use typed generated clients and run contract tests per surface.
- **Fix:** Use flags to hide UI until the API is ready.
- **Detect:** Consumer contract tests per surface.
- **AK:** Covered. §11.4 (shared Zod contracts), §13.1 (additive within a major version), §18.1 contract tests. See 090 for the mobile version-skew gap.
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

### L. Observability and incidents

**RD-SCL-075 — You cannot debug production**
- **Sym:** The incident timeline is guesswork, there are no correlated logs or traces, and errors are missing context.
- **Cause:** Telemetry added only after incidents.
- **Prev:** Use structured logs with trace IDs, OpenTelemetry traces, RED metrics and error tracking with releases, from day one.
- **Fix:** Add tracing at the edges first.
- **Detect:** Share of requests with a trace ID, and mean time to detect.
- **AK:** Covered. Part 22 (Pino plus trace IDs, OTel, Sentry, RED), §11.1.
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

**RD-SCL-076 — Alert fatigue**
- **Sym:** Pages for blips, ignored alerts, and real incidents missed.
- **Cause:** Cause-based threshold alerts.
- **Prev:** Use symptom-based, multi-window multi-burn-rate SLO alerts. For example, page on 2% of the budget burned in 1 h (burn rate 14.4) or 5% in 6 h (burn rate 6), and file a ticket on 10% in 3 days.
- **Fix:** Delete or demote non-actionable alerts, and link each alert to a runbook.
- **Detect:** Pages per week, and share of pages that were actionable.
- **AK:** Covered. Part 22 ("multi-window, multi-burn-rate SLO alerts … each alert links to a runbook").
- **Src:** [F] https://sre.google/workbook/alerting-on-slos/
- **Conf:** VERIFIED

**RD-SCL-077 — Telemetry cardinality and cost explosion**
- **Sym:** The observability bill grows faster than traffic, or Prometheus runs out of memory after someone adds a `userId` label.
- **Cause:** Unbounded label values, such as user, tenant or URL IDs.
- **Prev:**
  - Keep a label allowlist.
  - Put high-cardinality fields in logs or traces, not in metric labels.
  - Set per-service series budgets.
  - Make sampling policy explicit.
- **Fix:** Drop or relabel series, and aggregate.
- **Detect:** Active series per metric, and ingest volume per service.
- **AK:** GAP. Part 22 lists metrics and log retention but has no cardinality or telemetry cost budget (grep "cardinality" returns 0). FinOps does not list observability spend explicitly.
- **Src:** https://grafana.com/blog/2022/02/15/what-are-cardinality-spikes-and-why-do-they-matter/ ; https://www.usenix.org/conference/srecon24americas/presentation/spaleta
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-078 — No SLOs, so there is no ship-versus-stabilize rule**
- **Sym:** Reliability work loses every prioritization fight until a major outage.
- **Cause:** No error budget.
- **Prev:** Define SLOs in the TRD, and freeze features when the budget is exhausted.
- **Fix:** Adopt SLOs on the top 3 user journeys.
- **Detect:** SLO attainment, and budget burn.
- **AK:** Covered. Part 22 ("budget exhausted → freeze features"), §6.8, §4.2 (public SLA → Standard+).
- **Src:** [F] https://sre.google/workbook/alerting-on-slos/
- **Conf:** VERIFIED

**RD-SCL-079 — Ad hoc incident response**
- **Sym:** No clear incident commander, chaotic communication, and status-page updates that come too late.
- **Cause:** No roles, severities or templates.
- **Prev:** Define severity levels, roles, communication templates and a status page, and rehearse with game days.
- **Fix:** Adopt an incident template.
- **Detect:** Time to acknowledge, and time to first status update.
- **AK:** Covered. Part 22 (incidents, game days), K20 status page, §21.6 (war-room roles).
- **Src:** https://sre.google/sre-book/postmortem-culture/
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-080 — Postmortem actions never close**
- **Sym:** The same incident class recurs.
- **Cause:** Action items are not tracked to closure, and blame culture hides causes.
- **Prev:** Run blameless postmortems with owned, dated action items tracked in the backlog, and review them periodically.
- **Fix:** Audit open postmortem actions.
- **Detect:** Postmortem action closure rate, and repeat-incident rate.
- **AK:** Covered. Appendix D.5 (action items with owner and due date; lessons go to `LESSONS.md`), Part 22.
- **Src:** https://sre.google/sre-book/postmortem-culture/ ; https://sre.google/workbook/postmortem-culture/
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-081 — PII leaks through logs and telemetry**
- **Sym:** Emails, tokens or phone numbers end up in logs, traces or error trackers, creating a compliance incident.
- **Cause:** Logging whole objects, and no redaction.
- **Prev:** Use redaction lists, pseudonymous IDs, and tests that assert redaction.
- **Fix:** Purge the logs and rotate exposed tokens.
- **Detect:** PII scanner on log samples.
- **AK:** Covered. §11.1 ("PII redaction"), Part 22 (`userId` pseudonymous), §19.2 (masking in logs).
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

### M. Data protection and lifecycle

**RD-SCL-082 — Backups that never restore**
- **Sym:** In a disaster, every backup mechanism turns out to be broken. At GitLab in 2017, pg_dump had a version mismatch and wrote empty output, failure alerts were silently rejected, and snapshots were not enabled. About 6 hours of data was lost.
- **Cause:** Backups exist but restores are untested, and nobody owns data durability.
- **Prev:** Run automated restore drills, give data durability an owner, monitor backup freshness and size, and route alerts through verified channels.
- **Fix:** Restore from the best available copy, then make drills mandatory.
- **Detect:** Last successful restore drill age, backup size delta, and backup job alerts.
- **AK:** Covered. §18.1 restore drill ("Before go-live, then monthly"), §8.2 (restore drill is a mandatory release gate), §25.6 #21–22 (block releases without a fresh backup), Part 22 (RPO ≤5 min, RTO ≤1 h).
- **Src:** [F] https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/ ; https://www.infoq.com/news/2017/02/gitlab-outage-postmortem
- **Conf:** VERIFIED

**RD-SCL-083 — Destructive operations against the wrong environment**
- **Sym:** `rm -rf` or a `DROP` runs on production while the operator believes it is a replica or staging.
- **Cause:** Similar-looking shells, manual production access, and fatigue.
- **Prev:** Make production access visually distinct, run destructive commands through reviewed runbooks, require two-person approval, and use least privilege.
- **Fix:** Restore, then hold a blameless review.
- **Detect:** Audit of ad hoc production sessions.
- **AK:** Covered. §19.8 (high-impact action approval matrix), CLAUDE.md red lines, `guard-bash` hooks (§24.4). For human operators: WEAK, as no production-access policy for people was found.
- **Src:** [F] https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/
- **Conf:** VERIFIED

**RD-SCL-084 — Retention never implemented, so data grows forever**
- **Sym:** Storage costs, slow backups, and legal exposure from holding data longer than allowed.
- **Cause:** Retention rules written in policy but never coded as jobs.
- **Prev:** Classify data in the data dictionary, and make retention jobs per category a module deliverable.
- **Fix:** Backfill purge jobs in batches.
- **Detect:** Oldest record age per category versus policy.
- **AK:** Covered. §12.4 ("deletion and retention rule … job planned"), K17 ("Retention policies per data category executed by scheduled jobs"), §19.3.
- **Src:** https://arxiv.org/pdf/1911.00498
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-085 — Erasure requests do not reach every copy**
- **Sym:** A "deleted" user still appears in search, analytics, caches, logs, exports or backups.
- **Cause:** Personal data is copied into derived stores without any lineage.
- **Prev:**
  - Keep a register of every store holding personal data.
  - Emit an erasure event that every store consumes.
  - Expire backups by retention (or use crypto-shredding).
  - Record deletion evidence.
- **Fix:** Run a sweep job across the derived stores.
- **Detect:** Erasure verification query across stores.
- **AK:** WEAK. K17 (deletion with soft-delete → scheduled purge) and §19.3 (records of processing) exist, but there is no requirement that K16 search, K30 analytics, logs and backups honor erasure, and no crypto-shredding option.
- **Src:** https://arxiv.org/pdf/1910.13784 ; https://arxiv.org/pdf/1911.00498
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-086 — DR plan never rehearsed at real scale**
- **Sym:** The restore works on 2 GB but takes 14 hours on 2 TB, missing the RTO.
- **Cause:** Drill data is not representative, and restore time grows with data size.
- **Prev:** Track restore time against data size, re-drill at size thresholds, and use PITR with WAL archiving.
- **Fix:** Switch to incremental or physical backups.
- **Detect:** Restore duration trend against RTO.
- **AK:** Partly covered. §18.1 (monthly drills that "measure time"), Part 22 (pgBackRest or WAL-G). WEAK: no trend alert as restore time approaches the RTO.
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

### N. API and client evolution

**RD-SCL-087 — Accidental breaking API changes**
- **Sym:** Clients break after a "harmless" field rename or a validation tweak.
- **Cause:** No diff check against the published contract.
- **Prev:** Run an OpenAPI breaking-change diff in CI, make only additive changes within a major version, and use expand/contract for APIs.
- **Fix:** Restore the old field and deprecate it properly.
- **Detect:** Breaking-change diff.
- **AK:** Covered. §7.5 (OpenAPI breaking-change diff), §13.1, §21.4.
- **Src:** https://www.thoughtworks.com/en-au/radar/techniques/api-expand-contract
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-088 — Hyrum's law: consumers depend on unpromised behavior**
- **Sym:** Changing ordering, error text, timing or default page size breaks someone even though the schema did not change.
- **Cause:** With enough users, every observable behavior becomes depended upon.
- **Prev:**
  - Document only what is guaranteed.
  - Randomize what is not guaranteed in non-production (for example, ordering without an explicit sort).
  - Keep stable machine-readable error codes.
- **Fix:** Use version gates for behavior changes.
- **Detect:** Consumer contract tests.
- **AK:** Partly covered. §13.1 (stable machine `code`, allowlisted sort fields). WEAK: no versioning of behavior changes (Stripe-style date versions with version-change modules).
- **Src:** https://simonwillison.net/2019/Nov/21/hyrums-law/ ; https://nordicapis.com/what-does-hyrums-law-mean-for-api-design/ ; https://stripe.com/ae/blog/api-versioning ; https://docs.stripe.com/api-versions
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-089 — Version sprawl with no sunset discipline**
- **Sym:** `v1`, `v2` and `v3` all live forever, and nobody knows who still calls `v1`.
- **Cause:** Deprecations announced without usage telemetry or an enforced sunset.
- **Prev:**
  - Record per-version and per-client usage metrics.
  - Send `Deprecation` and `Sunset` headers.
  - Notify the remaining callers.
  - Run brownout tests before removal.
- **Fix:** Contact the remaining callers and run brownouts.
- **Detect:** Calls per deprecated version per client.
- **AK:** WEAK. §13.1 has `Deprecation`/`Sunset` headers, but no usage telemetry by version or client and no sunset procedure (grep "deprecated usage" returns 0).
- **Src:** https://stripe.com/blog/introducing-stripes-new-api-release-process
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-090 — Old mobile app versions in the wild**
- **Sym:** The API cannot change because 15% of users run an app that is a year old. Security fixes cannot be enforced.
- **Cause:** Store releases are not instant, and users do not update.
- **Prev:**
  - Send the app version on every request.
  - Provide a server-controlled minimum supported version with soft and hard upgrade prompts.
  - Define an API compatibility window (for example, N-2 releases).
  - Publish a version-distribution dashboard.
- **Fix:** Ship the force-upgrade gate, then retire old paths.
- **Detect:** Share of requests by app version, and the share of users below the minimum.
- **AK:** GAP. No minimum-app-version, force-update or compatibility-window rule exists (grep returns 0). The §16.1 mobile row names only Expo and EAS.
- **Src:** https://firebase.google.com/docs/remote-config/use-cases/minimum-version ; https://developer.apple.com/forums/thread/107576
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-091 — Over-the-air updates incompatible with the native runtime**
- **Sym:** An OTA JS bundle crashes on builds whose native modules differ, or a bad OTA reaches everyone instantly.
- **Cause:** No runtime-version policy, no staged OTA rollout, and no OTA rollback plan.
- **Prev:**
  - Set an explicit `runtimeVersion` policy (for example, a fingerprint).
  - Use channels per environment.
  - Roll out OTA updates by percentage and have a rollback ready.
  - Allow no native-dependent change through OTA.
- **Fix:** Republish the previous update, or roll back.
- **Detect:** Crash-free sessions per update ID.
- **AK:** GAP. §16.1 says "EAS Build/Update" with no runtime-version, channel or OTA rollout rules (grep "runtimeVersion" returns 0).
- **Src:** https://docs.expo.dev/eas-update/runtime-versions/ ; https://expo.dev/blog/5-ota-update-best-practices-every-mobile-team-should-know
- **Conf:** PARTIALLY_VERIFIED

### O. Frontend at scale

**RD-SCL-092 — Bundle bloat**
- **Sym:** Initial JavaScript creeps past 1 MB, and LCP and INP degrade on mid-range phones.
- **Cause:** Every feature adds dependencies, and there is no budget enforced in CI.
- **Prev:** Set per-route budgets enforced by the build (Angular CLI budgets, Lighthouse CI), lazy-load routes, and review heavy dependencies.
- **Fix:** Analyze the bundle and split or replace the heavy parts.
- **Detect:** Bundle size per route, and field Core Web Vitals (RUM).
- **AK:** Covered. §16.3 ("initial JS ≤ 170 KB gzip … LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1"), §7.5 bundle budgets. Field RUM collection is not explicit (minor).
- **Src:** https://web.dev/articles/performance-budgets-101 ; https://web.dev/articles/performance-budgets-with-the-angular-cli
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-093 — State-management chaos and duplicated server state**
- **Sym:** The same entity is cached in five places, the UI shows stale or contradictory data, and fixes are whack-a-mole.
- **Cause:** No single pattern for server state against UI state.
- **Prev:** Use one server-state query layer with invalidation, signals for UI state, and no ad hoc global stores.
- **Fix:** Consolidate onto the query layer.
- **Detect:** Lint for direct HTTP calls outside the query layer.
- **AK:** Covered. §16.1 ("Signals for local and shared UI state … Server state through a thin query layer with caching and invalidation by realtime events"). No lint enforces it (minor).
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

**RD-SCL-094 — Design-system drift**
- **Sym:** Hard-coded colors and one-off components appear, every screen looks slightly different, and rebrands are expensive.
- **Cause:** Product teams bypass the design system under deadline, and adoption is not measured.
- **Prev:** Use only tokens (lint for raw values), version the design system, measure adoption and detachment, and run design QA.
- **Fix:** Run codemods to tokens, and track adoption.
- **Detect:** Raw hex or pixel lint count, and design-system component usage share.
- **AK:** Covered. §16.3 ("styled only with tokens"), §14.10 (AK Default releases), §14.9 (design QA), Stylelint (§18.1). WEAK: no adoption metric.
- **Src:** https://www.figma.com/blog/design-systems-104-making-metrics-matter/ ; https://www.uber.com/us/en/blog/design-system-at-scale/
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-095 — Internationalization retrofits**
- **Sym:** Adding a language late means rewriting string handling, layouts (RTL), plurals, dates, currency and the database schema for translated content.
- **Cause:** Strings hard-coded, concatenated and formatted with locale assumptions.
- **Prev:** Externalize strings from day one with ICU messages, use logical CSS properties for RTL, keep translation tables in the schema and enforce i18n lint.
- **Fix:** Extract strings and translate them incrementally.
- **Detect:** Lint for untranslated literals, and pseudo-locale tests.
- **AK:** Covered. K09 (Arabic and English, RTL/LTR), §12.2 (translations tables), §12.4 checklist, §16.1 (shared i18n catalog).
- **Src:** https://medium.com/airbnb-engineering/building-airbnbs-internationalization-platform-45cf0104b63c
- **Conf:** PARTIALLY_VERIFIED

### P. Platform features

**RD-SCL-096 — Search index drift and painful reindexing**
- **Sym:** Search results miss recent or deleted records, and a mapping change needs downtime.
- **Cause:** Event-driven indexing drops events, and there are no reconciliation or alias swaps.
- **Prev:**
  - Index from the outbox.
  - Run periodic reconciliation (counts and checksums).
  - Rebuild into a new index, then swap an alias.
  - Dual-write during the rebuild.
- **Fix:** Run a full rebuild and swap.
- **Detect:** Index-versus-database count delta, and indexing lag.
- **AK:** WEAK. K16 ("Search index tables maintained by events"; upgrade path to OpenSearch by ADR). There is no reconciliation job or zero-downtime reindex procedure.
- **Src:** https://www.elastic.co/guide/en/elasticsearch/guide/2.x/index-aliases.html ; https://ironcladapp.com/resources/articles/four-ways-a-zero-downtime-reindex-can-betray-you
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-097 — File storage growth, orphans and large uploads**
- **Sym:** Orphaned files pile up after failed or abandoned uploads, large uploads time out through the API, and storage and egress costs grow.
- **Cause:** Uploads proxied through the app server, and no lifecycle rules or reference tracking.
- **Prev:** Use presigned direct uploads, content hashing, lifecycle rules for temporary objects and orphan sweeps based on `file_links`.
- **Fix:** Run an orphan sweep job.
- **Detect:** Count of unreferenced objects, and storage growth per tenant.
- **AK:** Covered in part. K10 (presigned uploads, dedup, signed URLs), §12.8 ("lifecycle rules for temporary uploads"). WEAK: no orphan sweep job and no storage-per-tenant metric.
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

### Q. Cost

**RD-SCL-098 — Cloud and infrastructure cost blowups**
- **Sym:** The bill outgrows revenue, with surprise egress, idle resources and over-provisioning. Some teams leave the cloud entirely (37signals).
- **Cause:** No unit-cost visibility, and cost reviewed only annually.
- **Prev:** Report cost per active user or transaction monthly against budget, set anomaly alerts, and choose a simple topology by default.
- **Fix:** Rightsize, commit or move workloads.
- **Detect:** Unit cost trend, and budget anomalies.
- **AK:** Covered. Part 22 FinOps (monthly report, anomaly alerts), §6.8 (cost per active user or transaction), §21.2 (VPS plus Compose default).
- **Src:** https://world.hey.com/dhh/why-we-re-leaving-the-cloud-654b47e0 ; https://dev.37signals.com/our-cloud-spend-in-2022/
- **Conf:** PARTIALLY_VERIFIED

**RD-SCL-099 — Usage-priced services spike (AI, SMS/OTP, email, observability)**
- **Sym:** An OTP-pumping attack, an AI loop or log verbosity multiplies spend overnight.
- **Cause:** Per-call pricing with no caps or abuse controls.
- **Prev:** Set hard budget caps per service, run OTP abuse guards, and put budgets on AI calls and telemetry ingest.
- **Fix:** Cap the service, block the abuse and claim refunds.
- **Detect:** Spend per hour against baseline.
- **AK:** Covered for AI and messaging. §7.5 (cost fitness: "AI and messaging budget caps configured"), K18 (OTP caps, cost alarms), K29 budgets. WEAK for observability ingest (see 077).
- **Src:** UNVERIFIED
- **Conf:** UNVERIFIED

### R. People and process

**RD-SCL-100 — Invisible ownership, tech debt, docs drift and estimation decay as the team grows**
- **Sym:**
  - Modules nobody owns, and a bus factor of 1.
  - Onboarding that takes months.
  - Docs that contradict the code.
  - Tech debt cited as the top frustration: Stack Overflow 2024 reports technical debt as the top work frustration (search snippet, not opened).
  - Estimates that slip more as the system ages.
- **Cause:**
  - Ownership is not recorded in code.
  - Debt is not inventoried or budgeted.
  - Docs are not generated from or checked against code.
  - Estimates ignore calibration.
- **Prev:**
  - An `owner` field on every module manifest, plus CODEOWNERS in generated products.
  - A tech-debt register with interest and principal, Fowler-quadrant class and a fixed capacity share (for example, 15–20%).
  - Docs-as-code drift checks.
  - A golden path for onboarding.
  - Throughput-based Monte Carlo forecasts with calibration.
- **Fix:**
  - Assign owners.
  - Run a debt audit.
  - Make onboarding a measured journey (time to first PR).
- **Detect:**
  - Modules without an owner.
  - Debt items by age.
  - Drift-check failures.
  - Time to first PR for new members.
  - Forecast error.
- **AK:**
  - Covered: §25.4 (documentation drift fails the PR), §6.7 (calibration multiplier, Monte Carlo), §6.2 (`type:debt` label), §21.6 (handover pack), Catalog "debt" merged into Parts 7, 24 and 26 (§F.1 row 24).
  - WEAK:
    - No owner field in §A.3.
    - No CODEOWNERS default for generated projects (the CODEOWNERS hit at line 2429 is AK-Core repo protection only).
    - No debt register or capacity allocation rule.
    - No onboarding metric.
- **Src:** https://stackoverflow.blog/2024/07/24/developers-want-more-more-more-the-2024-results-from-stack-overflow-s-annual-developer-survey ; https://martinfowler.com/bliki/TechnicalDebtQuadrant.html ; https://engineering.atspotify.com/2020/8/how-we-use-golden-paths-to-solve-fragmentation-in-our-software-ecosystem ; https://www.infoq.com/news/2021/03/spotify-paved-paths
- **Conf:** PARTIALLY_VERIFIED

## 5. Sources actually opened [F]

1. https://railsatscale.com/2024-01-26-a-packwerk-retrospective/
2. https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter
3. https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/
4. https://blog.cloudflare.com/18-november-2025-outage/
5. https://www.martinfowler.com/articles/feature-toggles.html
6. https://blog.sentry.io/transaction-id-wraparound-in-postgres
7. https://stripe.com/blog/idempotency
8. https://stripe.com/blog/online-migrations
9. https://blog.github.com/engineering/infrastructure/partitioning-githubs-relational-databases-scale/
10. https://discord.com/blog/how-discord-stores-trillions-of-messages
11. https://www.twilio.com/en-us/blog/developers/best-practices/goodbye-microservices
12. https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html
13. https://sre.google/workbook/alerting-on-slos/
14. https://use-the-index-luke.com/no-offset
15. https://stripe.com/blog/rate-limiters

Every other URL in §4 came from search results only.

## 6. Top 20 AK-Core gaps and proposed controls

Rank combines likelihood at growth with blast radius. Each proposal must go through a change request (P20) before it touches `AK-CORE.md`.

| # | Gap (items) | Proposed control | Type |
|---|---|---|---|
| 1 | Postgres maintenance: bloat and XID wraparound (017) | Add a §22 "DB health" block: alerts on `age(datfrozenxid)`, dead-tuple ratio, last autovacuum per table and autovacuum logging. Add per-table autovacuum settings to generated migrations for tables over 10M rows. | Kernel K20 metrics + runbook + gate checklist (B.4) |
| 2 | DDL lock queue (021) | Migration runner sets `lock_timeout` (default 3 s) and `statement_timeout`, and retries with backoff. Migration lint fails DDL without them. | Generator default + CI lint (§12.7) |
| 3 | Unbounded queries and sessions (011, 016) | App DB role defaults: `statement_timeout`, `idle_in_transaction_session_timeout`. Shared pagination helper clamps `limit` to at most 100. Alert on oldest-transaction age. | Generator default + lint + K20 metric |
| 4 | Mobile version skew (090) | Kernel feature: `X-App-Version` header, a `minSupportedVersion` setting (K06) with soft and hard upgrade screens, an N-2 compatibility window in the TRD, and a version-distribution panel in K19. | Kernel (K06/K19) + gate item |
| 5 | OTA update safety (091) | Default `runtimeVersion` fingerprint policy, channels per environment, percentage rollouts, and a rollback runbook. CI blocks OTA publishes that touch native dependencies. | Generator default + CI check + ADR |
| 6 | Cache stampede (027–028) | Cache-aside helper in `libs` with single-flight, jittered TTL and stale-while-revalidate. Lint rejects direct `get/set` outside the helper. | Kernel lib + lint |
| 7 | Telemetry cardinality and cost (077) | Metric label allowlist (no IDs), per-service series budget, sampling policy in the TRD, and observability spend line in FinOps. | CI check (metric registry) + §22 rule |
| 8 | Runtime config and generated-artifact rollout (056) | K06 settings and any generated config are schema-validated on load, keep the last good version, roll out progressively per tenant or percentage, and have a kill switch. | Kernel K06/K07 + ADR |
| 9 | API deprecation telemetry and sunset (089) | Usage metrics per version and per client, a sunset runbook (notify, brownout, remove), and a gate item "no removal while usage > 0 without owner approval". | K20/K30 metric + runbook + gate item |
| 10 | Event schema compatibility (035) | Diff event schemas in `libs/contracts` against the last release (as for OpenAPI). Add upcasters for outbox replay. | Fitness function (§7.5) |
| 11 | Module ownership (008, 100) | Add a required `owner` field to `module.manifest.yaml` (§A.3). Generate CODEOWNERS from manifests. CI fails on ownerless modules. | Schema change + generator + CI |
| 12 | Tech-debt governance (100) | `docs/12-quality/DEBT-REGISTER.md` with interest, principal and quadrant; a fixed capacity share per cycle; debt trend in §6.8 metrics. | Template + metric + phase-summary item |
| 13 | Scheduled-job semantics (036) | K14 scheduler default: singleton per schedule (lock with TTL), jitter, overlap policy (skip or queue), and `job_runs` uniqueness per period. | Kernel K14 default |
| 14 | Append-only table growth (019) | Time partitioning and purge defaults for `audit_*`, `outbox_events`, `inbox_events` and `job_runs`, with retention set in K06. | Kernel K13/K14 default |
| 15 | Per-PR performance regression (068) | k6 smoke on the top 5 endpoints per PR with p95 thresholds against a stored baseline (fails at more than 15% regression). | CI fitness function |
| 16 | Erasure propagation (085) | A `privacy.erasure.requested.v1` event that every store (K16, K30, caches, files) must handle. Backup-retention statement. Optional crypto-shredding for sensitive PII. | Kernel K17 contract + module manifest field |
| 17 | Cross-module query and transaction enforcement (003) | Runtime query or transaction linter (TypeORM subscriber) in test and CI that flags tables from more than one module per query or transaction. | Fitness function |
| 18 | Noisy-neighbor fairness (050) | Per-tenant concurrency and rate limits in K14 and K18, a separate bulk queue, and a `tenantId` label in logs only (see #7). | Kernel default (multi-tenant pack) |
| 19 | Search reconciliation (096) | K16 nightly reconciliation (count and checksum) and an alias-swap rebuild procedure. | Kernel job + runbook |
| 20 | CI time budget (065) | CI duration p90 as a §6.8 metric with a budget (for example, ≤15 min for PRs). Nx remote cache and sharding become defaults once the budget is exceeded. | Metric + generator default |

Also noted below the top 20:

- 029: cache and queue eviction separation.
- 045: inventory of infrastructure limits.
- 052: rotation drill.
- 072: automated canary on the VPS.
- 088: behavior versioning.
- 094: design-system adoption metric.
- 097: orphan file sweep.
- 002: isolated module boot tests.
- 020: read-replica policy, to add to the §4.2 graduation trigger.

## 7. Open questions for the owner

1. **How should the Postgres runtime-hygiene controls (gaps 1–3) be introduced?**
   - A) Add them as kernel defaults (K20 metrics, generator timeouts, migration-runner `lock_timeout`) before AK-1.0. **Recommended.**
   - B) Make them optional per project in the TRD.
   - C) Defer to the post-1.0 backlog.
2. **Where should mobile version-skew handling (gap 4) live?**
   - A) In the kernel (K06 setting plus a K19 panel), always on for the mobile archetype. **Recommended.**
   - B) In a new "Mobile Release" capability pack.
   - C) As project-level guidance only.
3. **Should `module.manifest.yaml` require an `owner`, with CODEOWNERS generated in products (gap 11)?**
   - A) Yes, required, and CI fails without it. **Recommended.**
   - B) Optional field.
   - C) No; ownership stays in the TRD.
4. **How should tech debt be governed (gap 12)?**
   - A) A debt register plus a fixed per-cycle capacity share (default 15%), reported in phase summaries. **Recommended.**
   - B) A register only, with no capacity rule.
   - C) Keep the current `type:debt` label.
5. **How should performance regressions be caught (gap 15)?**
   - A) Per-PR k6 smoke on the top 5 endpoints with a baseline delta threshold. **Recommended.**
   - B) Nightly only.
   - C) Keep release-only.
6. **How should telemetry cost be controlled (gap 7)?**
   - A) Metric label allowlist plus a series budget enforced in CI, with spend in FinOps. **Recommended.**
   - B) Documentation guidance only.
   - C) Not needed at VPS scale.
7. **Should the scope of runtime-config safety (gap 8) be extended beyond flags?**
   - A) Extend Part 9 rules (validation, last good version, progressive rollout) to K06 settings and generated config. **Recommended.**
   - B) Flags only, as today.
   - C) Decide per project.
8. **How should these findings enter the spec?**
   - A) One change request per gap cluster (DB, mobile, observability, governance) reviewed by Codex. **Recommended.**
   - B) One combined change request.
   - C) Keep them as research notes only.
