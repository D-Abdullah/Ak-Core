# RD-R19 — Application security and privacy engineering in 2026

- **Date:** 2026-12-18
- **Status:** `RESEARCH (non-normative)`
- **ID prefix:** `RD-SEC-001` … `RD-SEC-097`
- **Purpose:** defensive research. Every item is a control for building secure products.
- **Items:** 97. Confidence: 10 `VERIFIED`, 25 `PARTIALLY_VERIFIED`, 62 `UNVERIFIED`. The high unverified share is a direct result of the web budget and of search results without snippets; see Limitations.

## Scope

What changed in application security and privacy engineering in 2025–2026 and what AK-Core should enforce, generate, template or automate because of it. This file goes beyond round 1. It does not re-argue decisions the owner has already made:

- OWASP ASVS 5 levels L1/L2/L3 by tier;
- an authorization matrix for every operation;
- schema-driven API fuzzing;
- the new-package admission rule (block packages missing from the registry or younger than 7 days);
- kernel-owned identity with passkeys and OIDC;
- tenancy plumbing always on, with PostgreSQL row-level security (RLS).

Items already present in round 1 are referenced, not repeated: strict CSP with Trusted Types and the header list (RD-MOD-007, RD-MOD-008), the SSRF-safe egress client (RD-MOD-013, RD-BEV-020), inbound webhook verification (RD-MOD-015, RD-BEV-069), SBOM and signing (RD-MOD-016), `security.txt` and Cyber Resilience Act reporting readiness (RD-MOD-019), retention and purge (RD-MOD-026), secret-leak statistics and slopsquatting (RD-AIP-043 to RD-AIP-047), the s1ngularity attack (RD-AIP-060, RD-AIP-061), per-entity cross-tenant tests (RD-BEV-059 area), and the in-product AI threat lists (RD-R15).

## Method

1. Keyword search (not full reads) of `RD-R2`, `RD-R4`, `RD-R9`, `RD-R13`, `RD-R15` and of `AK-CORE.md` Parts 8 and 19 and checklist B.2, to find what is covered.
2. Web research on 2026-12-18, inside the budget below.
3. Synthesis from prior knowledge where the budget ran out. Those items are labelled `UNVERIFIED`.

## Limitations (read before using any item)

- **Budget used:** 18 of 18 WebSearch calls and 8 of 8 WebFetch calls. One fetch was lost to a redirect (the GitHub changelog entry of 2026-07-07 on npm install-time security), so 7 pages were read.
- **WebSearch returned titles and URLs only, no snippets.** A source that was not fetched supports only what its title says. Those items are `PARTIALLY_VERIFIED`, and every detail beyond the title is my own knowledge.
- **Pages read (basis for `VERIFIED`):** pnpm supply-chain documentation [S1]; Wiz on Shai-Hulud 2.0 [S2]; InfoQ on the TanStack compromise [S3]; European Commission page on Cyber Resilience Act reporting [S4]; Report URI on PCI DSS SAQ A [S5]; White & Case on the Digital Omnibus [S6]; The Hacker News on `actions/checkout` [S7]. All were read through a summarising fetch tool, not as raw text.
- **Not verified at all:** the npm CLI install-time changes of July 2026; the content of the axios incident reports; Device Bound Session Credentials details; the OWASP MASVS and MASTG current versions; NIST, IETF and CA/Browser Forum texts; GDPR article wording; NIS2, SOC 2 and ISO 27001 details; all Expo, Angular, NestJS and TypeORM behaviours named below. Check each against Context7 or the primary source before it becomes a requirement.
- The pnpm page I read is the **12.x** documentation. AK-Core's baseline says "pnpm" without a major version. Setting names and defaults must be checked against the version AK-Core pins.
- Nothing here is legal advice. Regulatory items state engineering consequences only and need the client's lawyer.
- "AK-Core coverage" statements come from keyword counts in the specification, not from a full read. `GAP` means the keyword had zero hits.

## Kernel modules referenced

K01 Identity, K02 Sessions, K04 Tenancy, K05 Roles and Permissions, K10 Files, K11 Notifications, K13 Audit Log, K14 Jobs and Outbox, K15 Realtime and PWA, K16 Search, K17 Privacy Center, K18 Abuse Protection, K19 System Console, K24 Bulk Import/Export, K27 Payments, K28 CMS, K29 AI Gateway, K30 Analytics. "B.2" is the release security checklist in `AK-CORE.md` Appendix B. "19.x" is Part 19.

---

## A. Threat picture and standards (001–005)

#### RD-SEC-001 — Map every OWASP Top 10:2025 category to one owning gate
- **Risk / practice:** The 2025 list moved Security Misconfiguration to A02, added A03 Software Supply Chain Failures and A10 Mishandling of Exceptional Conditions, and folded SSRF into A01 Broken Access Control. "Awareness in reviews" (19.1) does not say who checks what.
- **Why:** A category without an owner is checked by nobody. Two of the ten are now about the pipeline and failure paths, which code review rarely sees.
- **Remedy:** One table: category → kernel module → CI gate → evidence file. A01 → authorization matrix tests; A02 → configuration conformance tests (RD-SEC-005); A03 → section C below; A10 → fail-closed tests (RD-SEC-002).
- **AK-Core:** Add the mapping table to 19.1 and generate it into each project's `docs/11-security/`. B.2 gets one line per category.
- **Source:** RD-R2 source F1 (`top10.owasp.org/2025`, opened in round 1, not re-opened); [T18]. `PARTIALLY_VERIFIED`

#### RD-SEC-002 — Fail-closed is a test class, not a principle
- **Risk / practice:** A10:2025 covers code that keeps going when a check throws: a permission lookup times out and the request passes; the tenant setting is missing and the query runs unscoped; the rate limiter cannot reach Valkey and allows everything.
- **Why:** Generated code handles the happy path. The error path decides whether a failure is an outage or a breach.
- **Remedy:** For each security dependency (permission store, tenant context, rate limiter, signature verifier, feature-flag service) one fault-injection test that proves the outcome is "deny". Decide per route class where fail-open is acceptable (public reads) and record it.
- **AK-Core:** New test category in 13.4 "security dependency failure"; a kernel helper that wraps guards so an exception equals deny. K18: per-class fail mode setting (RD-SEC-050).
- **Source:** RD-R2 F1 for the category; remedy from knowledge. `UNVERIFIED`

#### RD-SEC-003 — Vulnerability exploitation is reported as the top breach entry point in 2026
- **Risk / practice:** The 2026 Verizon DBIR headlines say exploitation of vulnerabilities overtook credential theft as the top initial access vector.
- **Why:** Patch latency on internet-facing parts (framework, proxy, runtime, base image) is now a first-order risk, not hygiene.
- **Remedy:** A patch service level by exposure: internet-facing critical or known-exploited within 48 hours; high within 7 days; the rest in the weekly Renovate window. The 7-day package age rule needs a documented fast path for security fixes (RD-SEC-021).
- **AK-Core:** Add the service level to 19.2 "Dependencies"; a scheduled job opens a blocking issue when an SBOM rescan finds a critical or known-exploited match.
- **Source:** [T22] titles only; numbers not read. `PARTIALLY_VERIFIED`

#### RD-SEC-004 — The API Security Top 10 reference is still the 2023 edition
- **Risk / practice:** No 2026 edition was confirmed in this research. One vendor article title mentions "proposed new changes".
- **Why:** Pinning the edition avoids test suites that silently drift when the list changes.
- **Remedy:** Pin "OWASP API Security Top 10 2023" by name in 19.1 and re-check once a year.
- **AK-Core:** 19.1 wording; a yearly task in the standards-watch list.
- **Source:** [T18]. `PARTIALLY_VERIFIED`

#### RD-SEC-005 — Configuration conformance tests for production settings
- **Risk / practice:** A02:2025. Agents and templates leave open CORS, debug endpoints, verbose errors, public buckets, default admin accounts and "skip verification in development" switches that reach production.
- **Why:** Scanners see code, not the deployed configuration.
- **Remedy:** A test suite that runs against the built production configuration and the running staging stack: CORS returns no wildcard with credentials; no route answers without the global guard; debug and Swagger UIs are off or behind admin; error bodies carry no stack; every bucket is private unless listed; no environment switch can disable signature or authorization checks when `NODE_ENV=production`.
- **AK-Core:** Kernel test pack `security-config.e2e`; a boot-time assertion that refuses to start in production with an unsafe switch. B.2 line "configuration conformance pack green".
- **Source:** Knowledge. `UNVERIFIED`

---

## B. API security in practice: detection techniques (006–014)

#### RD-SEC-006 — Identifier inventory: every ID in a request has a declared ownership resolver
- **Risk / practice:** Broken object-level authorization (BOLA) hides in identifiers that are not the main path parameter: IDs in the body, in query filters, in nested routes, in file, export-job, notification and invitation IDs.
- **Why:** The authorization matrix lists operations. It does not prove that each identifier inside an operation is checked.
- **Remedy:** A lint over the Zod contracts: every field whose name ends in `Id` (or is typed as an entity reference) must carry an `ownedBy` annotation naming the resolver, or an explicit `public` marker. The two-user replay test is generated from these annotations: user B replays user A's request for every annotated field and must get "not found".
- **AK-Core:** Contract lint in the API generator; generated BOLA suite per module; kernel `OwnershipResolver` interface in K05.
- **Source:** RD-R9 source T12 (BOLA detection articles, titles only); design from knowledge. `UNVERIFIED`

#### RD-SEC-007 — Route inventory: no route exists without a permission, and new routes are visible in review
- **Risk / practice:** Broken function-level authorization (BFLA) comes from a route that was added without a guard, or a second HTTP method on a guarded path.
- **Why:** In NestJS a controller method without a decorator is simply public unless a global guard denies by default.
- **Remedy:** Global deny-by-default guard; the application refuses to boot if any route lacks permission metadata or an explicit `@Public()` with a reason. CI prints a "route diff" (added, removed, permission changed) into the pull request for the reviewer.
- **AK-Core:** K05 boot assertion; CI step `route-inventory-diff`; reviewer checklist item.
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-008 — Output schemas stop excessive data exposure when an entity grows
- **Risk / practice:** Broken object property-level authorization has two halves. Round 1 covered the input half (mass assignment). The output half: a new column on an entity leaks because the handler returns the entity.
- **Why:** "Add a column" is a frequent change; nobody re-reads every response.
- **Remedy:** Responses are parsed through the output Zod schema (strip unknown keys) in a global interceptor. Lint bans returning a TypeORM entity from a controller. Sensitive columns use `select: false`.
- **AK-Core:** Kernel response interceptor; ESLint rule in the Nx workspace; a test that adds a canary column and asserts it never appears in any response.
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-009 — Forbidden-field canary on every write
- **Risk / practice:** Mass assignment of `role`, `tenantId`, `ownerId`, `isVerified`, `price`, `status`, `createdAt`.
- **Why:** Strict input schemas fail open when someone widens a schema for convenience.
- **Remedy:** A generated test sends a fixed list of forbidden fields with every create and update and asserts the stored values did not change. Input schemas are `.strict()` so unknown keys are a 400, which also catches client typos.
- **AK-Core:** Generated per operation from the contract list; forbidden-field list lives in K05 and each module can extend it.
- **Source:** Knowledge; RD-R9 already names mass-assignment tests. `UNVERIFIED`

#### RD-SEC-010 — SSRF needs a bypass corpus and a network layer, not only a safe client
- **Risk / practice:** The egress client from round 1 can be bypassed by redirects, DNS rebinding, IPv4-mapped IPv6, decimal and octal IP forms, and cloud metadata addresses.
- **Why:** A blocklist check on the hostname before the request is not the address the socket connects to.
- **Remedy:** Resolve once, validate the resolved address, connect to that address; re-validate on every redirect; a fixed test corpus of known bypass forms; and a second layer: the application's network policy denies private ranges and the metadata address, so a code bug is not enough.
- **AK-Core:** Corpus shipped with the kernel egress client; deployment template with an egress policy; lint ban on `fetch`/`http` outside the client (already proposed in RD-BEV-020).
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-011 — Cost-weighted limits for endpoints that spend money
- **Risk / practice:** Unrestricted resource consumption is a billing attack when the endpoint sends SMS or WhatsApp messages, calls an AI model, renders a PDF or starts an export. SMS pumping fraud sends one-time codes to premium numbers the attacker profits from.
- **Why:** A per-IP request limit does not cap spend. The bill arrives after the attack.
- **Remedy:** Each expensive operation declares a cost unit. Limits are per user, per tenant and global per day in cost units, with a hard stop and an alert. For phone OTP: country allowlist per project, per-number and per-prefix caps, and a conversion check (codes sent versus codes verified) that trips a circuit breaker.
- **AK-Core:** K18 "cost class" on operations; K01 OTP country allowlist setting; K11 conversion-rate breaker. K18 already has per-number caps and cost alarms; the country allowlist and conversion breaker are additions.
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-012 — Abuse cases for sensitive business flows
- **Risk / practice:** API6:2023. Flows that are valid one at a time and harmful at scale: trial and referral farming, coupon guessing, booking or stock hoarding, card testing at checkout, invitation spam.
- **Why:** No scanner finds these. They are found in the threat model or in production.
- **Remedy:** Each flow in the PRD that grants value gets one abuse case with a limit, a signal and a response. Checkout: per-card-fingerprint, per-device and per-IP attempt limits with a challenge after N failures.
- **AK-Core:** PRD template section "abuse cases"; threat-model template row per flow; K18 velocity rules bound to the flows.
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-013 — API inventory: the published contract and the running routes must be the same set
- **Risk / practice:** API9:2023. Old versions, forgotten staging hosts, internal routes reachable from outside, health and metrics endpoints that reveal data.
- **Why:** Attackers use the version nobody maintains.
- **Remedy:** CI compares the generated OpenAPI file with the router's real route table; any difference fails. Each API version has a sunset date. Staging and preview hosts require authentication at the edge. External attack-surface check lists every hostname of the project and what answers on it.
- **AK-Core:** CI step `contract-vs-routes`; deployment checklist "hostnames and what they expose"; preview environments behind edge access by default.
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-014 — Unpredictable identifiers are not authorization
- **Risk / practice:** Teams treat UUIDs as protection. UUID version 7 also encodes creation time.
- **Why:** IDs leak through logs, referrers, shared links, exports and support tickets.
- **Remedy:** Keep UUIDv7 for index locality, never skip the ownership check, and use a separate random token (128 bits or more, stored hashed) wherever a link is meant to grant access by itself (share links, invitations, unsubscribe).
- **AK-Core:** Kernel `CapabilityToken` helper (hashing, expiry, single use, constant-time compare); review rule "no access by ID alone".
- **Source:** Knowledge. `UNVERIFIED`

---

## C. Software supply chain after the 2025–2026 npm attacks (015–033)

#### RD-SEC-015 — Shai-Hulud 2.0: the victims were mostly CI containers, and stolen tokens stayed valid
- **Risk / practice:** The November 2025 worm ran in the `preinstall` lifecycle event in 99% of infections. Only 23% of infected hosts were developer machines; most were Linux containers, with GitHub Actions the leading CI platform. Over 60% of leaked npm tokens were still valid when Wiz checked. The stolen-secret files held up to 400,000 unique raw secrets (about 2.5% verified). Data was exfiltrated to public GitHub repositories, in some cases under another victim's account.
- **Why:** "Be careful on laptops" misses the point. The CI runner that holds deploy and publish credentials is the main target, and slow rotation turns a leak into a breach.
- **Remedy:** Three controls together: install scripts blocked (RD-SEC-018); CI jobs that install dependencies hold no long-lived secrets (RD-SEC-026); a rotation drill that can replace every credential a runner could reach within hours (RD-SEC-031).
- **AK-Core:** CI template splits "install and test" (no secrets) from "deploy" (short-lived identity). Incident runbook "compromised dependency" in `docs/11-security/`.
- **Source:** [S2] Wiz, 2025-12-01; [T10]. `VERIFIED`

#### RD-SEC-016 — TanStack, May 2026: trusted publishing was used to publish the malware
- **Risk / practice:** On 2026-05-11 attackers published 84 malicious versions of 42 npm packages in six minutes. No npm token was stolen. A fork pull request ran through a `pull_request_target` workflow, poisoned the shared GitHub Actions cache, and the later release workflow on `main` restored that cache; the attackers then minted OIDC tokens that could publish through trusted publishing. Researchers detected it within about 20 minutes. The payload ran in install lifecycle scripts, harvested cloud, Kubernetes, Vault, GitHub, SSH and npm credentials, and tried to republish the victim's other packages.
- **Why:** Provenance and trusted publishing prove where a package was built. They do not prove the build was clean. A consumer who trusts "has provenance" alone would have installed it.
- **Remedy:** Layer the controls: release-age delay (a 20-minute detection is far inside a 7-day window), install scripts blocked, and for anything AK-Core itself publishes, a release workflow with no cache restore and no shared trust with pull-request workflows (RD-SEC-024, RD-SEC-025).
- **AK-Core:** Confirms the owner's 7-day rule. Add "provenance is necessary, not sufficient" to the admission rule text.
- **Source:** [S3] InfoQ, May 2026; [T17]. `VERIFIED`

#### RD-SEC-017 — A top-ten package can be hijacked through one maintainer account
- **Risk / practice:** In March 2026 the `axios` package was reported compromised through a maintainer account takeover, delivering a cross-platform remote access trojan.
- **Why:** Popularity and age are not a safety signal. A package AK-Core already depends on can turn malicious in a patch release.
- **Remedy:** The age rule must apply to **new versions of existing packages**, not only to new package names. Exact versions in the lockfile, frozen installs in CI, and update pull requests that wait out the delay.
- **AK-Core:** State in the admission rule that it covers every version. Renovate configuration with the same delay (RD-SEC-021).
- **Source:** [T9] titles (Trend Micro, SANS, Malwarebytes, Security Boulevard); details not read. `PARTIALLY_VERIFIED`

#### RD-SEC-018 — pnpm now ships the key defences; AK-Core should set them explicitly
- **Risk / practice:** Relying on tool defaults that differ by major version.
- **Why:** The pnpm 12.x documentation states: `minimumReleaseAge` defaults to 1440 minutes (1 day) and 10080 waits one week; `strictDepBuilds` is on by default (install fails if a dependency has a build script that is not allowed); `allowBuilds` lists the dependencies whose build scripts may run; `dangerouslyAllowAllBuilds` re-enables all scripts and is advised against; `blockExoticSubdeps` is on by default (transitive dependencies may not come from git repositories or tarball URLs).
- **Remedy:** In `pnpm-workspace.yaml`, written out even where it equals the default: `minimumReleaseAge: 10080`, `strictDepBuilds: true`, `blockExoticSubdeps: true`, an explicit `allowBuilds` list, `trustPolicy: no-downgrade`. Never `dangerouslyAllowAllBuilds`.
- **AK-Core:** Workspace template; a CI check that fails if any of these values is weaker than the template; pin the pnpm major and re-read the page on upgrade.
- **Source:** [S1] pnpm documentation (12.x); [T1], [T2]. `VERIFIED`

#### RD-SEC-019 — Trust downgrade detection
- **Risk / practice:** A package that used to be published with stronger trust evidence appears with weaker evidence.
- **Why:** pnpm's `trustPolicy: no-downgrade` blocks a package whose trust level dropped compared with earlier releases; `trustPolicyExclude` and `trustPolicyIgnoreAfter` are the escape hatches. This catches token-based hijacks. It does not catch the TanStack pattern, where the trust evidence was genuine.
- **Remedy:** Turn it on; keep the exclude list empty by default; every exclusion is a recorded exception with an expiry.
- **AK-Core:** Workspace template; exceptions file reviewed at each gate.
- **Source:** [S1]. `VERIFIED`

#### RD-SEC-020 — The build-script allowlist is a reviewed artifact
- **Risk / practice:** With scripts blocked, a few packages with native builds stop working until allowed. The easy fix is to allow everything.
- **Why:** Both Shai-Hulud 2.0 and TanStack executed through install lifecycle scripts.
- **Remedy:** `allowBuilds` holds only packages the stack needs, each with a one-line reason. Adding an entry is a high-risk change that needs the owner.
- **AK-Core:** Template list for the baseline stack (to be established at AK3 by a clean install, not guessed here); guard hook treats `pnpm-workspace.yaml` as a protected path (RD-SEC-097).
- **Source:** [S1], [S2], [S3] for the mechanism; the concrete list is not researched. `PARTIALLY_VERIFIED`

#### RD-SEC-021 — One delay, three places: package manager, update bot, emergency path
- **Risk / practice:** The 7-day rule blocks a security fix published today. An update bot without the same delay opens pull requests that cannot install.
- **Why:** A rule with no fast path gets switched off during the first urgent patch.
- **Remedy:** (1) pnpm delay of 7 days. (2) The same minimum age in Renovate so update pull requests appear only when installable. (3) A per-package, per-version exception that needs the owner, records the advisory ID and expires automatically. The pnpm 10 line had a `minimumReleaseAgeExclude` setting; the 12.x page I read does not mention it, so the exception mechanism must be confirmed for the pinned version.
- **AK-Core:** Renovate preset; `security-exceptions.yaml` with schema and expiry check in CI; owner question 1.
- **Source:** [S1] for the setting; Renovate and the exclude setting from knowledge. `PARTIALLY_VERIFIED`

#### RD-SEC-022 — Lockfile policy, including a scanner trap
- **Risk / practice:** Lockfile drift, edits nobody reads, and scanners that misread the file.
- **Why:** The pnpm documentation warns that a scanner or SBOM tool that reads only the first document of the two-document lockfile will wrongly report no dependencies. An SBOM that says "zero dependencies" passes every gate.
- **Remedy:** `--frozen-lockfile` in CI; a lockfile change without a manifest change fails; the registry host of every entry is checked against an allowlist; the SBOM step asserts a minimum component count and compares it with the lockfile's package count.
- **AK-Core:** CI steps `lockfile-policy` and `sbom-sanity` (count check). Verify Syft, Grype and Trivy against the pinned pnpm lockfile format at AK3.
- **Source:** [S1]. `VERIFIED` (the scanner warning); tool behaviour not tested.

#### RD-SEC-023 — Registry pinning against dependency confusion
- **Risk / practice:** A private scope name resolved from the public registry.
- **Why:** If AK-Core ships kernel packages under a private scope, a public package with the same name and a higher version can win.
- **Remedy:** Scope-to-registry mapping in the workspace file; pnpm `namedRegistries` aliases pin specific packages to a registry and the lockfile records the registry in the key. Reserve the scope name on the public registry.
- **AK-Core:** Workspace template; how the kernel is delivered to projects decides whether this applies.
- **Source:** [S1] for `namedRegistries`; the rest from knowledge. `PARTIALLY_VERIFIED`

#### RD-SEC-024 — Ban `pull_request_target`; the platform default changed in June 2026 but is only a guardrail
- **Risk / practice:** "Pwn request": a workflow triggered by `pull_request_target` or `workflow_run` checks out fork code and runs it with the base repository's permissions and secrets.
- **Why:** This was the entry point named for the Nx s1ngularity campaign, PostHog and TanStack. From 2026-06-18, `actions/checkout` v7 refuses to fetch fork pull-request code in these workflows by default (backport to supported majors planned for 2026-07-16); the opt-out is `allow-unsafe-pr-checkout: true`. It does not cover other triggers such as `issue_comment`, or checkouts done with git or the GitHub CLI.
- **Remedy:** Workflow lint in CI (for example zizmor) that fails on `pull_request_target`, on `workflow_run` consuming pull-request artifacts, on the opt-out flag, and on untrusted `${{ github.event.* }}` values inside `run:` blocks.
- **AK-Core:** CI gate `workflow-lint`; `.github/workflows/` is a protected path; the workflow templates use `pull_request` only.
- **Source:** [S7] The Hacker News, 2026-06-23; [T21]. `VERIFIED` (the checkout change); the lint tool is from knowledge.

#### RD-SEC-025 — Release and deploy jobs restore no cache
- **Risk / practice:** GitHub Actions caches are shared across workflows of a repository. A low-trust job can write an entry that a high-trust job restores.
- **Why:** In the TanStack case the poisoned cache was restored by the release workflow on `main`.
- **Remedy:** Jobs that publish, sign or deploy do a clean install with no cache restore, run in a protected environment with a required reviewer, and share no cache keys with pull-request jobs.
- **AK-Core:** Release and deploy workflow templates; lint rule "no `actions/cache` or cache-enabled setup step in jobs that use an environment".
- **Source:** [S3]. `VERIFIED` (mechanism); remedy from knowledge.

#### RD-SEC-026 — Short-lived identity instead of stored CI secrets
- **Risk / practice:** Long-lived cloud keys, registry tokens and deploy keys stored as CI secrets.
- **Why:** The worm harvested exactly these. A job that holds nothing durable has nothing to leak.
- **Remedy:** OIDC federation from the CI job to the cloud, the registry and the deployment target; workflow `permissions: {}` at the top with per-job grants; `id-token: write` only in the deploy job; secrets scoped to environments, never to the repository.
- **AK-Core:** CI templates; B.2 line "no long-lived cloud or registry credential in CI". 19.2 already uses GitHub OIDC for image signing; extend it to all credentials.
- **Source:** Knowledge; consistent with [S2], [S3]. `UNVERIFIED`

#### RD-SEC-027 — Registry-side rules changed: tokens are being phased out for publishing
- **Risk / practice:** Publishing with a classic or long-lived automation token.
- **Why:** GitHub changelog titles record: npm classic tokens revoked (2025-12-09 entry), granular token changes, restrictions on bypass-2FA granular tokens (2026-07-31), install-time security in the npm CLI (2026-07-07), and a plan for staged publishing. One article title says the OpenJS Foundation warned maintainers about gaps in the OIDC route.
- **Remedy:** If AK-Core or a client project publishes packages: trusted publishing only, no publish token anywhere, 2FA with a hardware key on the registry account, and the RD-SEC-025 release workflow.
- **AK-Core:** Release template for kernel packages; account-hardening checklist (RD-SEC-089).
- **Source:** [T3]–[T8] titles only; [S8] not read (redirect). `PARTIALLY_VERIFIED`

#### RD-SEC-028 — Egress control for build jobs
- **Risk / practice:** A build job with open internet access can post stolen data anywhere, including to the code host itself.
- **Why:** Shai-Hulud 2.0 exfiltrated to public GitHub repositories, so a simple "block unknown hosts" rule is not enough on its own; it still removes most command-and-control paths. A GitHub Actions security roadmap was published on 2026-03-26; one article title says it includes dependency locking and native egress control.
- **Remedy:** Egress allowlist (registry, code host, artifact store) on install and test jobs, in audit mode first; alert on any new destination. Use the platform's native control when available.
- **AK-Core:** CI template with an egress step; the specification already mentions egress for agents (19.6) — extend the same allowlist to CI.
- **Source:** [S2]; [T21] titles. `PARTIALLY_VERIFIED`

#### RD-SEC-029 — New-dependency report on every pull request that adds one
- **Risk / practice:** The admission rule blocks two cases (missing, too young). Typosquats that are old, abandoned packages and sudden maintainer changes pass it.
- **Why:** A reviewer needs facts in front of them to refuse a package.
- **Remedy:** A CI job writes a short report for each added package: age of the package and of the version, publisher changes, weekly downloads, install scripts present, provenance present, licence, direct and transitive count added, closest popular name (edit distance). Adding a dependency is a labelled, reviewed event.
- **AK-Core:** CI step `new-dependency-report`; pull-request template field "why this dependency, what was considered instead".
- **Source:** Knowledge; builds on RD-AIP-047. `UNVERIFIED`

#### RD-SEC-030 — A fleet-wide "am I affected" query
- **Risk / practice:** After an advisory, a studio with many client repositories must answer for all of them, fast.
- **Why:** In the TanStack case the window between publication and detection was about 20 minutes; the question "did any of our builds resolve those versions" must take minutes, not a day of grepping.
- **Remedy:** Store the SBOM of every build of every project in one place, indexed by `package@version`. A single command lists projects, builds and environments that contain a given version.
- **AK-Core:** `ak` CLI command (planned) `ak sbom find <package>@<version>` across registered projects; SBOM archive as release evidence.
- **Source:** [S3] for the timing; design from knowledge. `PARTIALLY_VERIFIED`

#### RD-SEC-031 — Rotation is the control that failed; make it a drill
- **Risk / practice:** Credentials that nobody knows how to rotate, or whose rotation causes an outage.
- **Why:** More than 60% of leaked npm tokens were still valid days after the attack.
- **Remedy:** A secret inventory per project (name, where used, owner, how to rotate, last rotated). Every secret type supports two valid values at once so rotation has no downtime. A rotation drill before the first production release and once a year.
- **AK-Core:** `docs/11-security/SECRETS-INVENTORY.md` template; kernel support for dual keys (JWT `kid`, webhook secrets, API keys, encryption key versions); B.2 line "rotation drill done".
- **Source:** [S2]. `VERIFIED` (the statistic); remedy from knowledge.

#### RD-SEC-032 — Developer machines: no publish or production credential at rest
- **Risk / practice:** `.npmrc` tokens, cloud CLI profiles, production database URLs and SSH keys on the laptop that also runs `pnpm install` and coding agents.
- **Why:** 23% of Shai-Hulud 2.0 infections were developer machines, and round 1 recorded malware that drove local AI command-line tools.
- **Remedy:** Development in a container with no host credentials mounted; production access only through a short-lived, audited path; hardware-backed SSH and signing keys; fine-grained, expiring tokens for the code host.
- **AK-Core:** Devcontainer template; onboarding checklist for human teams; rule in AGENTS.md that agents never receive production credentials.
- **Source:** [S2]; RD-AIP-060. `PARTIALLY_VERIFIED`

#### RD-SEC-033 — Third-party actions: pin transitively and delay updates
- **Risk / practice:** AK-Core pins actions by commit SHA. A pinned composite action can still call an unpinned one, and an update bot can move the pin to a malicious commit minutes after it is pushed.
- **Why:** The March 2025 compromise of a widely used "changed files" action (tags rewritten to a malicious commit that printed secrets into logs) is the reference case.
- **Remedy:** Keep the list of allowed actions short; prefer first-party actions; apply the same minimum age to action updates; lint that every `uses:` is a full SHA.
- **AK-Core:** Allowed-actions list in the template; Renovate rule for actions; covered by `workflow-lint`.
- **Source:** Knowledge of the 2025 incident; not re-checked. `UNVERIFIED`

---

## D. Secrets: where they leak in 2026 (034–038)

#### RD-SEC-034 — Scan what ships, not only what is committed
- **Risk / practice:** Secret scanning that covers git only. Secrets also sit in container image layers, build artifacts, source maps, CI logs, issue and chat text, and agent configuration files.
- **Why:** The 2026 GitGuardian report titles repeat the round-1 numbers (29 million secrets on public GitHub in 2025, AI-service key leaks up 81%) and a companion article title says secrets leak "through code, tools, and infrastructure". Deleting a leaked secret from history does not make it safe again.
- **Remedy:** Pre-commit scan and server-side push protection; a scan of the final image and of every published artifact; log scrubbing in CI; the rule "rotate first, clean up second" in the runbook.
- **AK-Core:** CI steps `scan-image-secrets` and `scan-artifacts-secrets` next to gitleaks; runbook entry; B.2 wording changes from "no secrets in repo" to "no secrets in repo, image or artifact".
- **Source:** [T16] titles; RD-AIP-043/044. `PARTIALLY_VERIFIED`

#### RD-SEC-035 — Everything in a client bundle is public
- **Risk / practice:** Keys placed in Angular environment files or in `EXPO_PUBLIC_*` variables, and source maps served to the public.
- **Why:** Web and mobile bundles can be unpacked by anyone. Agents routinely move a server key to the client to "make it work".
- **Remedy:** A build-output scan of `dist/` and of the mobile bundle for known key formats and high-entropy strings; an allowlist of the public values a client may hold (publishable keys only), each restricted by origin or app identifier at the provider; source maps uploaded to the error tracker and not served.
- **AK-Core:** CI step `scan-client-bundle` for web and mobile; `PUBLIC-CONFIG.md` allowlist per project; lint that server-only environment names cannot be imported in client projects (Nx module boundaries).
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-036 — Allowlist logging, and no secrets in URLs
- **Risk / practice:** Denylist redaction ("mask fields named password") misses new fields, error objects that embed request headers or connection strings, and tokens carried in query strings (magic links, password resets, signed file URLs) that land in access logs, analytics and the `Referer` header.
- **Why:** Logs are copied to more systems, with weaker access control, than the database.
- **Remedy:** Log schemas declare which fields may be written; everything else is dropped. HTTP client and ORM errors are serialised through a safe mapper. One-time tokens travel in the URL fragment or a POST body where possible, are single use and short lived, and the landing page sets `Referrer-Policy: no-referrer`. Access logs strip the query string on token routes.
- **AK-Core:** Kernel logger with typed, allowlisted event schemas; the seeded-canary log test from RD-R9 stays as the check; K01 link design rule.
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-037 — Secrets in AI prompts and agent transcripts
- **Risk / practice:** An engineering agent reads an environment variable, a config file or a stack trace and the value enters a prompt, a transcript stored by the provider, a review file in `ai/reviews/` or a commit message.
- **Why:** Transcripts and evidence folders are long-lived and widely readable. Round 1 covered leaks in generated code, not in the agent's own inputs and outputs.
- **Remedy:** Agents run with an environment that contains no production secret; a hook scans tool output and files written under `ai/` for secret patterns and blocks on a hit; evidence capture redacts by default.
- **AK-Core:** Extend the `format-and-check` or a new `guard-output` hook; secret scan covers `ai/**`; rule in AGENTS.md. Do not weaken the existing `.env*` guard.
- **Source:** Knowledge; builds on RD-AIP-043 and RD-PAS-007. `UNVERIFIED`

#### RD-SEC-038 — Keys the product issues to its users
- **Risk / practice:** API keys and personal access tokens stored in plain text, shown again after creation, without scope, expiry or last-used data.
- **Why:** When a customer leaks a key, they need to find and revoke it, and scanners need to recognise it.
- **Remedy:** A fixed, recognisable prefix per environment; a checksum; store only a hash; show once; scopes, expiry, last-used time and IP; revoke and rotate in the UI; an alert when a key is used from a new network.
- **AK-Core:** Kernel `ApiKey` capability in K01/K05 (generator, hashing, guard, admin UI); the prefix format documented so secret scanners can be configured.
- **Source:** Knowledge; RD-AIP-093. `UNVERIFIED`

---

## E. Sessions, tokens and authentication (039–048)

#### RD-SEC-039 — Cookie and logout design, stated exactly
- **Risk / practice:** "httpOnly, Secure, SameSite" (K01) leaves open: which SameSite value, which path, which name prefix, what protects cross-site POSTs, and what logout clears.
- **Why:** Small differences decide whether a subdomain can overwrite the cookie or a stale service-worker cache shows the last user's data.
- **Remedy:** `__Host-` prefix (forces Secure, no Domain, Path=/) for the session; the refresh cookie on a narrow path; `SameSite=Lax` minimum and `Strict` for the refresh cookie; a server check of `Origin` or `Sec-Fetch-Site` on every state-changing request; no token in `localStorage`. Logout revokes the server session, sends `Clear-Site-Data: "cache", "cookies", "storage"` and unregisters or clears service-worker caches.
- **AK-Core:** K01/K02 cookie specification table; an end-to-end test that asserts the exact `Set-Cookie` attributes and the logout header; K15 rule that authenticated responses are never put in the service-worker cache without a per-user key.
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-040 — Refresh-token reuse detection produces false alarms without a grace rule
- **Risk / practice:** Two tabs, a retry after a dropped response, or a mobile app resuming from background send the same refresh token twice. Strict reuse detection then revokes the whole session family and logs the user out.
- **Why:** Teams respond by disabling reuse detection, which removes the protection.
- **Remedy:** A short grace window (for example 10 to 30 seconds) in which the previous token returns the same new pair; a client-side single-flight lock for refresh (Web Locks on web, a mutex on mobile); family revocation plus a `auth.suspicious_login` event outside the window.
- **AK-Core:** K01 refresh algorithm in the specification with the window as a setting; concurrency tests (two parallel refreshes; replay after the window).
- **Source:** Knowledge (common practitioner report; no source opened). `UNVERIFIED`

#### RD-SEC-041 — The 10–15 minute access-token window is a revocation gap
- **Risk / practice:** A revoked session, a removed role or a disabled user still holds a valid JWT until it expires.
- **Why:** "Admin removed, still acted for 14 minutes" is an audit finding.
- **Remedy:** Sensitive route classes (admin, money, permission changes, exports) check live session state on every request; the rest accept the gap. JWT validation pins the algorithm, checks issuer and audience, accepts only known key IDs and never reads the algorithm from the token (RFC 8725).
- **AK-Core:** K05 route-class flag "live session check"; K01 validation tests with forged `alg`, wrong audience and unknown `kid`.
- **Source:** RFC 8725 by name; not opened. `UNVERIFIED`

#### RD-SEC-042 — Sender-constrained tokens: cookies on web, DPoP on mobile and for API clients
- **Risk / practice:** A bearer token works for whoever holds it. DPoP (RFC 9449) binds a token to a key the client proves on each request. RFC 9700 (OAuth security best current practice, 2025) recommends sender-constraining.
- **Why:** In a browser, script that runs in the page can still use a non-extractable key while the page is open, so DPoP in a single-page app adds less than keeping tokens out of JavaScript. On mobile, a key in the Secure Enclave or Android Keystore makes a stolen refresh token useless.
- **Remedy:** Web: backend-for-frontend pattern, session in an HttpOnly cookie, no token readable by script. Mobile and third-party API clients: DPoP-bound refresh and access tokens at ASVS L3, optional at L2.
- **AK-Core:** K01 option `tokenBinding: none | dpop`; Expo client helper that keeps the key in hardware-backed storage; owner question 4.
- **Source:** RFC 9449 and RFC 9700 by name; not opened. `UNVERIFIED`

#### RD-SEC-043 — Stolen session cookies bypass passkeys and MFA; device-bound sessions now exist in Chrome
- **Risk / practice:** Infostealer malware copies session cookies after login. Strong sign-in does not help.
- **Why:** Google announced Device Bound Session Credentials (DBSC) in Chrome in April 2026, and a Google Workspace update in May 2026 is titled "DBSC now generally available in the Chrome browser for Windows". The browser proves possession of a device key when it refreshes a short-lived cookie.
- **Remedy:** Now: short idle timeout for admin sessions, step-up authentication for sensitive actions, re-check on network or user-agent change, session list with revoke (K02 has it), alert on a session used from two networks at once. Later: DBSC as a progressive enhancement where the browser supports it.
- **AK-Core:** K02 risk signals and step-up triggers; DBSC as a tracked optional feature; owner question 5.
- **Source:** [T14] titles only; protocol details not read. `PARTIALLY_VERIFIED`

#### RD-SEC-044 — Passkey pitfalls: downgrade, single device, domain lock-in
- **Risk / practice:** (a) A phishing proxy hides the passkey option so the user falls back to password or OTP. (b) A user registers one passkey and loses the device. (c) Passkeys are bound to the relying-party ID, so a later domain change or a second brand domain strands them. (d) Deleted credentials still appear in the user's password manager.
- **Why:** One article is titled "How attackers bypass synced passkeys" (October 2025) and a Microsoft identity post is titled "Passkeys aren't the finish line: eliminating fallbacks and fixing recovery". The weakest remaining method defines the account's strength.
- **Remedy:** Once an account has a passkey, weaker methods need step-up or are removed for privileged roles; prompt for a second passkey or recovery codes at enrolment; choose the relying-party ID at project start as a recorded decision (registrable domain, not a subdomain that may change); use the WebAuthn Signal API where supported to keep credential lists in sync; require user verification.
- **AK-Core:** K01 policy "strongest enrolled method wins" per role; ADR template "relying-party ID"; virtual-authenticator tests for downgrade attempts; owner question 2.
- **Source:** [T15] titles; mechanics from knowledge. `PARTIALLY_VERIFIED`

#### RD-SEC-045 — Account recovery is the real authentication strength
- **Risk / practice:** Email-link reset on an account protected by a passkey; support staff who reset MFA on a convincing story; recovery that does not notify the owner.
- **Why:** Help-desk social engineering was the reported entry point in several large 2025 breaches. A recovery path weaker than sign-in is the path attackers take.
- **Remedy:** Recovery strength matches the role. Standard users: recovery codes or verified second channel, notification to all channels, sessions revoked. Privileged users: recovery codes or a second administrator's approval, a waiting period (for example 24 hours) with a cancel link, no staff override without two people and an audit record. Recovery codes are hashed and single use.
- **AK-Core:** K01 recovery policy per role in the specification; K19 two-person rule for staff-initiated resets; K13 events; a threat-model row "recovery" in every project; owner question 3.
- **Source:** Knowledge; [T15]. `UNVERIFIED`

#### RD-SEC-046 — Phishable factors and prompt flooding
- **Risk / practice:** TOTP and SMS codes can be relayed by a real-time phishing proxy. Push-approval flooding ("MFA fatigue") has an equivalent in OTP flooding by SMS or WhatsApp.
- **Why:** K01 makes admin MFA "TOTP + passkey". If either is accepted alone, the admin plane is only as strong as TOTP.
- **Remedy:** Admins sign in with a passkey; TOTP is for enrolment bootstrap and recovery only. OTP messages state what is being approved and never ask the user to share the code; sends are rate limited per account and per destination; repeated unanswered prompts lock the method and notify.
- **AK-Core:** K01 admin policy; K11 OTP message templates; K18 send limits; owner question 2.
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-047 — Social sign-in and linking: three takeover paths
- **Risk / practice:** (1) Linking accounts by an email the provider did not verify. (2) Pre-hijacking: the attacker registers with the victim's email first, the victim later signs in with Google and lands in the attacker-prepared account. (3) Loose redirect URI matching and missing `state`, PKCE or `nonce`.
- **Why:** Each one gives full account takeover without any password.
- **Remedy:** Key external identities by issuer plus subject, never by email; link only when `email_verified` is true and the local email is verified, and require a fresh sign-in to the existing account before linking; an unverified local account is discarded when a verified identity claims the email; exact redirect URI match, PKCE and `nonce` always. Sign-up, sign-in and reset return the same response and timing whether the account exists or not.
- **AK-Core:** K01 linking rules and tests for the three paths; enumeration test in the generated auth suite.
- **Source:** RFC 9700 by name; attack classes from knowledge. `UNVERIFIED`

#### RD-SEC-048 — Password rules and hashing: bring K01 in line with current guidance
- **Risk / practice:** K01 keeps the breached-password check "behind a flag". Current NIST guidance (SP 800-63B revision 4, 2025) expects a blocklist check, no composition rules and no forced periodic change, and a longer minimum when the password is the only factor.
- **Why:** Credential stuffing works because reused, known passwords are accepted.
- **Remedy:** Breached-password check on by default at set time and at sign-in (flag the account for a change, do not block silently); length-based policy; Argon2id with parameters at or above the OWASP cheat-sheet minimum, re-hash on sign-in when parameters rise; rate limit before hashing so sign-in cannot be used to exhaust CPU.
- **AK-Core:** K01 defaults; a parameter table in the specification with a yearly review; load test "sign-in flood" in K18.
- **Source:** NIST SP 800-63B-4 and OWASP Password Storage Cheat Sheet by name; exact numbers deliberately not quoted because not opened. `UNVERIFIED`

---

## F. Abuse, bots and rate limiting (049–051)

#### RD-SEC-049 — Credential stuffing needs layered limits, not account lockout
- **Risk / practice:** Per-account lockout lets an attacker lock out real users and does nothing against one-password-many-accounts attacks from many addresses.
- **Why:** Vendor reports in 2026 describe credential stuffing accelerating with AI tooling and very large infostealer credential dumps (titles only).
- **Remedy:** Limits on four keys at once: account, source address, network (ASN) and global failure ratio; a known-device cookie so the real owner's device is not locked out; a challenge after failures (K18 has Turnstile); an alert on "success after many failures" and on a sudden rise in the global failure ratio; breached-password check at sign-in (RD-SEC-048).
- **AK-Core:** K18 auth limiter with the four keys; detection rules in RD-SEC-086; tests per limit (RD-BEV-062 already asks for a test per limit class).
- **Source:** [T23] titles. `PARTIALLY_VERIFIED`

#### RD-SEC-050 — Decide what the rate limiter does when its store is down
- **Risk / practice:** Valkey is unreachable. The limiter either blocks all traffic or allows all traffic, and nobody chose which.
- **Why:** Fail-open on sign-in, OTP and payment routes removes the control exactly when the system is under stress. Fail-closed on public reads turns a cache outage into a full outage.
- **Remedy:** A fail mode per route class: closed for authentication, OTP, payment and export; open with a local in-memory fallback limit for reads. The choice is in the route-class table and is tested by fault injection.
- **AK-Core:** K18 setting `failMode` per class; test in the RD-SEC-002 category.
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-051 — The origin must refuse traffic that did not come through the edge
- **Risk / practice:** Rate limits, bot checks and the web application firewall sit at Cloudflare. The origin's address is reachable directly, or the application trusts a forwarded-address header from anyone.
- **Why:** An attacker who finds the origin skips every edge control and can spoof the client address used as the limiter key.
- **Remedy:** Origin accepts connections only from the edge (tunnel or authenticated origin pulls, plus firewall); the application reads the client address only from the edge's header and only when the peer is the edge; a release test calls the origin directly and expects refusal.
- **AK-Core:** Caddy and deployment template; B.2 line "direct-to-origin request refused"; kernel `ClientAddress` resolver.
- **Source:** Knowledge. `UNVERIFIED`

---

## G. Browser-side defences (052–057)

#### RD-SEC-052 — CSP for the static "UI-only" preview, and one reporting endpoint
- **Risk / practice:** Round 1 specified nonce-based CSP with enforced Trusted Types. A nonce needs HTML generated per request. The owner's workflow step 5 produces a plain static folder that can be uploaded anywhere, where no nonce can be injected.
- **Why:** Without a second recipe the static preview ships with no CSP, or the real product inherits `unsafe-inline` from it.
- **Remedy:** Two recipes. Static builds: hash-based CSP generated at build time (Angular's build can emit hashes; verify the option name for Angular 22) delivered by a `<meta>` tag or the host's header file. Dynamic delivery: nonce plus `strict-dynamic`. Both: `require-trusted-types-for 'script'` and a `report-to` endpoint. Violation reports go to one kernel collector, rate limited and sampled, with a weekly review of new violation sources.
- **AK-Core:** Two CSP presets in the frontend templates; a kernel reporting collector (CSP, network-error and deprecation reports can share it); test "zero violations in the end-to-end run" already proposed in RD-MOD-007.
- **Source:** Knowledge; Angular option not verified. `UNVERIFIED`

#### RD-SEC-053 — Self-host by default; Subresource Integrity for the exceptions
- **Risk / practice:** Scripts and styles loaded from third-party hosts. The specification already bans third-party fonts but has no rule for scripts, and "SRI" has zero hits.
- **Why:** A third-party host that changes owner or is compromised runs code in every user's session.
- **Remedy:** Scripts are bundled or self-hosted. A third-party script is allowed only with a fixed version, an `integrity` hash and `crossorigin`. Scripts that cannot be pinned (payment SDKs, some analytics) go into the script inventory (RD-SEC-054) and never load on authentication or admin pages.
- **AK-Core:** Lint on `<script src>` and dynamic script insertion in templates; CSP `script-src` without host allowlists except inventory entries.
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-054 — Payment pages: the script inventory is now a condition for the lightest PCI questionnaire
- **Risk / practice:** PCI DSS requirement 6.4.3 asks that every script on a payment page is authorised, integrity-assured and inventoried with a written justification. Requirement 11.6.1 asks for a mechanism that detects and alerts on unauthorised changes to security-relevant HTTP headers and script content of payment pages.
- **Why:** A revision published 2025-01-31 removed 6.4.3, 11.6.1 and 12.3.1 from SAQ A but added an eligibility condition: the merchant confirms "their site is not susceptible to attacks from scripts that could affect the merchant's e-commerce system(s)". FAQ 1588 (2025-02-28) gives two ways: use techniques such as those in 6.4.3 and 11.6.1, or obtain confirmation from the PCI-compliant provider that its solution protects the page. The article's view is that the first is the realistic path because the merchant controls the parent page that hosts the provider's iframe.
- **Remedy:** For every page that embeds a hosted payment field or starts a redirect: zero third-party scripts except the provider's (no tag manager, chat or analytics); a `SCRIPT-INVENTORY.md` with purpose and owner per script; strict CSP and SRI; a scheduled monitor that fetches the page, compares headers and script hashes with the approved set and alerts on change.
- **AK-Core:** K27 checkout page template with the inventory file and the monitor job (K14 scheduler); evidence export for the client's questionnaire; 19.4 text updated; owner question 7.
- **Source:** [S5] Report URI; [T11]. `VERIFIED`

#### RD-SEC-055 — Reject cross-site requests at the server with Fetch Metadata
- **Risk / practice:** CSRF and cross-site leak attacks against an API that relies only on `SameSite`.
- **Why:** Browsers send `Sec-Fetch-Site` on every request. A server-side rule is a second layer that does not depend on cookie attributes or tokens.
- **Remedy:** A global rule: state-changing requests with `Sec-Fetch-Site: cross-site` are refused unless the route is on a short allowlist (webhooks, OAuth callbacks). API responses carry `Cross-Origin-Resource-Policy: same-site`. `Cross-Origin-Embedder-Policy` only where a feature needs cross-origin isolation, because it breaks third-party embeds.
- **AK-Core:** Kernel middleware `resource-isolation`; header conformance test extends the RD-MOD-008 list.
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-056 — Untrusted HTML: sanitise, and render in a sandbox on another origin
- **Risk / practice:** Rich text from K28 CMS, email previews, AI output, imported documents and user profiles rendered into the application origin. In Angular, `bypassSecurityTrust*` calls switch the built-in sanitiser off.
- **Why:** One stored cross-site-scripting bug in an admin view is an admin takeover.
- **Remedy:** Sanitise on write and on render with one maintained sanitiser behind a Trusted Types policy; lint ban on `bypassSecurityTrust*` and on `innerHTML` outside one reviewed component; content that must keep arbitrary HTML is shown in an `<iframe sandbox>` served from the user-content origin; `postMessage` handlers check `origin`.
- **AK-Core:** Kernel `SafeHtml` component for web and admin; ESLint rules; K28 and K29 use it for all rendered content.
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-057 — Preview and user-content hosts never share the product's cookie domain
- **Risk / practice:** Static previews "uploaded anywhere" and per-branch preview URLs under a subdomain of the product; DNS records left behind when a preview host is deleted.
- **Why:** A dangling record lets someone else serve content on that subdomain. If cookies are scoped to the parent domain, or CORS and CSP trust `*.product.example`, that is session theft.
- **Remedy:** Previews and user uploads live on a separate registrable domain. Session cookies use the `__Host-` prefix. No wildcard subdomain in CORS, CSP or OAuth redirect lists. A scheduled DNS inventory flags records that point to hosts that no longer answer. Redirect parameters accept only relative paths or an allowlist.
- **AK-Core:** Deployment checklist "domains" in the project template; K14 scheduled `dns-inventory` check; rule in the UI-first preview stage (RD-R12) that previews carry no real credentials or data.
- **Source:** Knowledge. `UNVERIFIED`

---

## H. File upload and content handling (058–060)

#### RD-SEC-058 — Decide the file type from the bytes, re-encode images, treat SVG as code
- **Risk / practice:** K10 has "content-type and size allowlists". The declared type and the extension are attacker-chosen. An SVG is a document that can carry script. A file can be valid as two formats at once.
- **Why:** A file served back from the application origin with a type the browser will execute is stored cross-site scripting.
- **Remedy:** Detect the type from magic bytes and refuse a mismatch with the allowlist; re-encode every image (the K10 variant worker already does this for display; make it the only served form); SVG is rasterised or sanitised and never served inline; every download carries `X-Content-Type-Options: nosniff`, an explicit type and `Content-Disposition: attachment` unless the type is on a short inline list; user files are served from the separate user-content domain (RD-SEC-057).
- **AK-Core:** K10 pipeline specification and a test corpus (polyglot files, script-bearing SVG, wrong-extension files); lint that no route streams a stored file from the application origin.
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-059 — Presigned uploads need a quarantine step
- **Risk / practice:** A presigned PUT lets the client write straight to storage. Size and type limits are not enforced unless they are part of the signature, and the object is usable the moment it lands.
- **Why:** "Optional malware scan hook" (K10) runs after the file is already reachable. Long-lived signed download links leak through chat, email and referrers.
- **Remedy:** Upload to a quarantine prefix or bucket with a server-chosen key; a worker verifies size, type and scan result and then promotes the object; nothing is served from quarantine. Check at AK3 which signed conditions the chosen storage (Cloudflare R2 by default) enforces. Signed download links live minutes, are issued after a permission check each time, and are never embedded in emails; emails link to an authenticated route that issues the link.
- **AK-Core:** K10 state machine `uploaded → verified → available | rejected`; malware scan default per owner question 8; test that a quarantined object cannot be fetched.
- **Source:** Knowledge; storage behaviour not verified. `UNVERIFIED`

#### RD-SEC-060 — Parsers run in a box: archives, office files, images, CSV
- **Risk / practice:** K24 bulk import and K10 processing parse untrusted files: zip bombs and path traversal in archive entries, XML external entities in office formats and SVG, decompression bombs in images, and formula injection when exported CSV is opened in a spreadsheet.
- **Why:** These take down a worker or read server files, and they are invisible to request-level validation.
- **Remedy:** Parse in a worker with CPU, memory, time and output-size limits and no network; cap pixels, pages, rows and nesting depth; never write archive entries using their own paths; disable external entities; on export, neutralise cells that start with `=`, `+`, `-` or `@`.
- **AK-Core:** K14 "sandboxed job" profile used by K10 and K24; limits in the module settings; bomb and traversal samples in the test corpus; export helper in K24 and K30.
- **Source:** Knowledge. `UNVERIFIED`

---

## I. Webhooks (061–062)

#### RD-SEC-061 — When the product sends webhooks, the receiver URL is an SSRF input
- **Risk / practice:** Round 1 covered receiving. Sending has its own risks: customer-supplied destination URLs, one shared signing secret, full records in payloads, endless retries to a dead endpoint.
- **Why:** The delivery worker has network access the customer does not. A payload that carries personal data is a transfer to a system the product does not control.
- **Remedy:** Deliver only through the kernel egress client (RD-SEC-010); a secret per endpoint with two valid at once for rotation; a signed envelope with message ID and timestamp so receivers can reject replays (the Standard Webhooks convention is a ready format); "thin" events that carry an ID and type, with data fetched through the authenticated API; bounded retries with backoff, then automatic disable and a notice to the endpoint owner; a delivery log the customer can read.
- **AK-Core:** Outbound webhook capability in K14 (outbox) with the endpoint registry in K19; contract tests for signature, rotation and disable.
- **Source:** Knowledge; the Standard Webhooks specification was not opened. `UNVERIFIED`

#### RD-SEC-062 — Inbound verification details that generated code gets wrong
- **Risk / practice:** The signature is checked against re-serialised JSON instead of the raw bytes; the comparison is not constant-time; a "skip verification" switch exists for local testing; the handler does the work before answering.
- **Why:** The first fails with valid messages and tempts the developer to disable the check. The switch reaches production (RD-SEC-005).
- **Remedy:** Keep the raw body for webhook routes (NestJS needs it enabled explicitly); constant-time compare; no bypass switch, local tests sign with a test secret; verify, store in the K14 inbox, answer 2xx, process asynchronously; treat event order as unreliable and fetch current state from the provider; a separate rate-limit and body-size class for these unauthenticated routes; the same error for every failure reason.
- **AK-Core:** Kernel `WebhookReceiver` base with these behaviours; K27 providers built on it; tests with a re-ordered, a replayed and a tampered event.
- **Source:** Knowledge; builds on RD-MOD-015, RD-BEV-069. `UNVERIFIED`

---

## J. Multi-tenant isolation: how RLS fails in practice (063–067)

#### RD-SEC-063 — A catalog check proves RLS is really on for every tenant table
- **Risk / practice:** Policies that exist but do not apply: the table owner is exempt unless `FORCE ROW LEVEL SECURITY` is set; a role with `BYPASSRLS` or superuser ignores policies; a view runs with its owner's rights unless `security_invoker` is set; a `SECURITY DEFINER` function runs as its owner; an extra permissive policy widens access because permissive policies are combined with OR.
- **Why:** Practitioner posts in 2026 carry titles such as "two traps that silently disable your policies" and "the bug that slipped past it anyway". Tests written with the migration role pass while production is open, or the reverse.
- **Remedy:** A CI query against the system catalogs that fails when any table with a tenant column lacks row security enabled and forced, lacks a policy for any of select, insert, update, delete, or has a tenant policy that is not `RESTRICTIVE`; no view without `security_invoker`; no `SECURITY DEFINER` function outside an allowlist; the application role is not the owner and has no bypass attribute. Tests connect as the application role.
- **AK-Core:** K04 `rls-conformance` check run in CI and at boot in non-production; migration template that creates table, forced RLS and policies together.
- **Source:** [T20] titles; PostgreSQL behaviour from knowledge, to be confirmed against PostgreSQL 18 documentation. `PARTIALLY_VERIFIED`

#### RD-SEC-064 — Tenant context must be transaction-local and must fail closed
- **Risk / practice:** The tenant is set with a session-level `SET` on a pooled connection and is still there for the next request; or some queries in a request run on a different connection that has no context; or a missing tenant silently maps to "all" or to a default tenant.
- **Why:** This is the classic cross-tenant leak under load, and it does not reproduce on a developer machine with one connection.
- **Remedy:** One transaction per request with a transaction-local setting; every repository call goes through the request's entity manager; lint ban on the global data source in request code; policies read the setting so that an absent value yields no rows or an error, never a wildcard; a load test with interleaved tenants and a small pool asserts zero cross reads.
- **AK-Core:** K04 request-scoped unit of work as the only database entry point; ESLint rule; `tenant-interleave` test in the kernel suite.
- **Source:** Knowledge; [T20] titles mention pool and context traps. `PARTIALLY_VERIFIED`

#### RD-SEC-065 — Put the tenant in keys and constraints
- **Risk / practice:** A child row in tenant A references a parent in tenant B because the foreign key is on the ID alone. A global unique index reveals that a value exists in another tenant through the error message.
- **Why:** RLS filters reads. It does not stop a write that creates a cross-tenant link, and later joins expose the other tenant's row through it.
- **Remedy:** Composite foreign keys `(tenant_id, parent_id)`; unique constraints that include `tenant_id`; the tenant column is immutable (trigger or check); the forbidden-field canary (RD-SEC-009) includes `tenantId`.
- **AK-Core:** Entity generator emits composite keys in tenancy mode `multi`; schema lint in the migration review skill.
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-066 — Every store other than PostgreSQL needs its own tenant rule
- **Risk / practice:** RLS protects one store. Valkey cache keys, the search index (K16), object storage paths (K10), queue jobs (K14), realtime channels (K15), exports (K24, K30), vector stores (K29) and the CDN cache have no RLS.
- **Why:** Titles from 2026 report a misconfigured vector database that exposed every customer's data and an AI-related leak that "crossed customer boundaries". A CDN that caches an authenticated response serves one user's page to the next.
- **Remedy:** One tenant-context contract with a rule per store: cache keys are built by a helper that requires a tenant; search queries get a mandatory tenant filter added server-side; storage keys start with the tenant; jobs carry the tenant and the worker re-establishes context before any work; channel subscription is authorised per tenant; API responses default to `Cache-Control: private, no-store`. One cross-tenant test per store.
- **AK-Core:** K04 `TenantContext` contract and a conformance test each module must pass; header test for the cache rule; the per-entity generator from RD-R9 extended to per-store.
- **Source:** [T20] titles; design from knowledge. `PARTIALLY_VERIFIED`

#### RD-SEC-067 — Paths that bypass isolation are few, named and logged
- **Risk / practice:** Migrations, backfills, analytics jobs, support tools and staff impersonation need to cross tenants. They accumulate as ad-hoc bypasses.
- **Why:** A leak through a support screen or a backfill is still a breach, and after an incident the first question is "who could read this tenant's data".
- **Remedy:** An inventory of bypass roles and code paths; cross-tenant jobs iterate tenant by tenant with context set; staff access to tenant data is break-glass: reason, time limit, masked by default with reveal-and-log, visible to the customer where the product allows it.
- **AK-Core:** K19 impersonation with reason and expiry; K13 events for every reveal; `BYPASS-INVENTORY.md` checked against database roles in CI.
- **Source:** Knowledge. `UNVERIFIED`

---

## K. Cryptography, keys and post-quantum status (068–071)

#### RD-SEC-068 — A short, closed list of algorithms
- **Risk / practice:** Agents pick whatever a tutorial used: CBC without authentication, static nonces, MD5 or SHA-1 for tokens, home-made token formats.
- **Why:** A04:2025 Cryptographic Failures. AES-GCM with random nonces has a per-key message limit, which matters for field encryption at scale.
- **Remedy:** One kernel crypto module with no algorithm parameters exposed: authenticated encryption for data, HMAC-SHA-256 for integrity, Ed25519 or ES256 for signatures, Argon2id for passwords, the runtime's secure random source for tokens (128 bits or more), constant-time comparison. Per-record data keys keep nonce counts per key low. Lint ban on direct use of low-level crypto APIs outside the module. TLS 1.3 at the edge; certificates issued and renewed automatically (public certificate lifetimes are being cut in steps towards 47 days by 2029, so any manual certificate step will fail).
- **AK-Core:** Kernel `crypto` library; ESLint restricted-imports rule; certificate automation check in the deployment template.
- **Source:** Knowledge (NIST SP 800-38D limit; CA/Browser Forum schedule) — not opened. `UNVERIFIED`

#### RD-SEC-069 — Envelope encryption with per-tenant keys, blind indexes and erasure by key deletion
- **Risk / practice:** 19.2 requires "column encryption for sensitive PII" without a key hierarchy. One static key in an environment variable cannot be rotated and makes every backup equally sensitive forever.
- **Why:** Field encryption without a design blocks search, breaks on rotation, or is quietly dropped.
- **Remedy:** A root key in a key service or secret manager wraps per-tenant data keys; ciphertext carries a version and key ID; rotation re-wraps data keys without rewriting rows; a keyed hash column ("blind index") allows equality lookup on encrypted fields such as email; deleting a tenant's data key makes its ciphertext in old backups unreadable, which answers the "erase from backups" problem.
- **AK-Core:** Kernel field-encryption decorator for TypeORM columns with key ID and blind-index support; K17 uses key deletion in the tenant off-boarding flow; owner question 13 on scope.
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-070 — Post-quantum: transport first, inventory now, no application rewrite
- **Risk / practice:** Data recorded today can be decrypted later if the key exchange is broken by a quantum computer. NIST published the first post-quantum standards in 2024 (ML-KEM, ML-DSA, SLH-DSA) and a transition report (IR 8547) with 2030 and 2035 milestones for retiring current public-key algorithms; search titles indicate that the report is final, that hybrid ML-KEM key exchange for TLS is being standardised at the IETF, and that OpenSSL 3.5 enables post-quantum key exchange by default.
- **Why:** For a web product the exposure is the TLS key exchange and long-lived encrypted data. Signatures on short-lived tokens are not urgent.
- **Remedy:** Confirm that the edge and the origin proxy negotiate a hybrid post-quantum key exchange, and record the result per project. Keep an inventory of where each algorithm is used and store an algorithm identifier with every ciphertext and signature so algorithms can be changed without a data migration. Do not add post-quantum signatures to tokens yet.
- **AK-Core:** Release check "TLS key exchange group" in the deployment checklist; `CRYPTO-INVENTORY.md` generated from the kernel crypto module; versioned ciphertext format (RD-SEC-069).
- **Source:** [T13] titles; dates and details from knowledge. `PARTIALLY_VERIFIED`

#### RD-SEC-071 — Key custody for a one-person operation
- **Risk / practice:** The owner's hardware key, the backup-encryption key and the root accounts exist once, with one person.
- **Why:** Loss or unavailability of that person or device means unrecoverable backups and locked client systems. An encrypted backup nobody can decrypt is not a backup.
- **Remedy:** Two hardware keys per critical account, one stored off-site; backup keys held in two places under the client's control; a sealed recovery procedure the client can execute; the restore drill (B.2) is done with the recovery copy, not the daily key.
- **AK-Core:** `KEY-CUSTODY.md` template in the hand-over pack; B.2 restore-drill wording; item in the proposal template about who holds root access.
- **Source:** Knowledge. `UNVERIFIED`

---

## L. Privacy by design (072–079)

#### RD-SEC-072 — The data map is generated from code, and collection needs a reason
- **Risk / practice:** Records of processing, the sub-processor list and the transfer register (19.3) are written once by hand and go stale with the first schema change.
- **Why:** Every privacy duty (access requests, erasure, breach assessment, DPIA) starts from "what do we hold, why, where, for how long".
- **Remedy:** Each column carries classification, purpose, lawful basis, retention and "leaves to" (which provider) as metadata. CI fails on a personal-data column without them. A generator produces the data map, the records of processing draft, the sub-processor list and the transfer register. New personal fields are optional by default and need a stated purpose in the PRD; precision is reduced where the purpose allows (age band instead of birth date, coarse location).
- **AK-Core:** Entity decorator `@PersonalData({...})`; `ak privacy map` generator; PRD template column "purpose" for every personal field; K17 serves the generated lists.
- **Source:** Knowledge; builds on RD-MOD-026 and K17. `UNVERIFIED`

#### RD-SEC-073 — Erasure completeness is a test across every store
- **Risk / practice:** Deletion removes the database row. Copies remain in the search index, cache, file variants, analytics, logs, queues, exports, error tracker and backups.
- **Why:** A regulator or customer asks for proof. "We deleted the row" is not proof.
- **Remedy:** A test seeds a user with canary values, runs the erasure flow, then sweeps every store for the canaries. Backups: state the maximum backup age as the erasure upper bound, keep a deletion log that is replayed after any restore, and use key deletion (RD-SEC-069) where a whole tenant leaves.
- **AK-Core:** K17 `erasure-sweep` test generated from the data map; restore runbook step "replay deletion log".
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-074 — Personal data in error trackers, traces, session replay and support tools
- **Risk / practice:** RD-SEC-036 covers logs. The same data reaches error-tracking payloads (request bodies, local variables), trace attributes, session-replay recordings and screenshots attached to support tickets.
- **Why:** These are third-party systems with their own retention and staff access. Each is a transfer.
- **Remedy:** Error tracker with request-body capture off and a scrub function tested with canaries; trace attributes limited to IDs; session replay off by default and, when a project enables it, all inputs and text masked unless allowlisted; support attachments stored in K10 with retention, not in the ticket tool's own storage.
- **AK-Core:** Kernel observability preset with scrubbers; a setting `sessionReplay` default off; the canary test extended to the error-tracker transport (mocked).
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-075 — Analytics: an event catalog that rejects unknown properties, and keyed pseudonyms
- **Risk / practice:** Free-form event properties carry emails, names and search text into analytics. Raw user IDs join analytics data back to people.
- **Why:** Pseudonymised data is still personal data under the GDPR as in force. The November 2025 Digital Omnibus proposal would change when pseudonymised data counts as personal data for a recipient who cannot identify the person, with details left to implementing acts; it was a proposal with adoption estimated around mid-2027, so nothing should be designed on it.
- **Remedy:** Events are declared in a typed catalog; the collector drops undeclared properties; identifiers are keyed hashes with the key held outside the analytics store; addresses are truncated; reports and exports apply a minimum group size.
- **AK-Core:** K30 event catalog with schema validation at the collector; pseudonym helper in the kernel crypto module; K30 report setting `minGroupSize`.
- **Source:** [S6] White & Case, 2025-12-02 (proposal status, read); design from knowledge. `PARTIALLY_VERIFIED`

#### RD-SEC-076 — DPIA screening at the PRD, as yes/no questions
- **Risk / practice:** The need for a data protection impact assessment is discovered after the build.
- **Why:** A DPIA can change the design (what is collected, where it is processed, whether a feature may be automated). The Digital Omnibus proposal would have the EDPB publish EU-wide lists of processing that does or does not need a DPIA, with a common template; until adopted, national lists apply.
- **Remedy:** Ten screening questions answered when the PRD closes: large-scale special-category data, systematic monitoring, profiling with significant effect, children, biometrics, precise location, automated decisions, combining datasets, new technology, vulnerable people. Any "yes" opens a DPIA task for the client's privacy adviser and blocks `DATA_FROZEN` until an outcome is recorded.
- **AK-Core:** PRD template section; gate check; outcome stored as an ADR in `docs/11-security/`.
- **Source:** [S6] for the proposal; the trigger list is from knowledge of GDPR Article 35 guidance. `PARTIALLY_VERIFIED`

#### RD-SEC-077 — One table of breach clocks, and the evidence needed to stop them
- **Risk / practice:** Different duties run on different clocks. GDPR as in force: notify the authority within 72 hours. The Digital Omnibus proposal would move this to 96 hours and raise the threshold to "likely to result in a high risk", but it is not law. The Cyber Resilience Act: early warning within 24 hours, notification within 72 hours, final report within 14 days of a fix for an actively exploited vulnerability or one month for a severe incident. A processor must tell its controller without undue delay; contracts often say 24 or 48 hours.
- **Why:** The shortest clock governs. Without access records, the affected-subject question (K17) can only be answered "assume everyone".
- **Remedy:** K17 holds a clock table per enabled market profile and per contract; the incident record starts all clocks at "aware" and shows the next deadline. Read access to sensitive records is logged (who, which record, when) so scope can be bounded.
- **AK-Core:** K17 breach module clock table; K13 read-access events for classified entities at L2 and above; owner question 11.
- **Source:** [S4] (CRA clocks, read), [S6] (proposal, read); GDPR 72 hours and the processor duty from knowledge. `PARTIALLY_VERIFIED`

#### RD-SEC-078 — Transfers: a region per provider, chosen at project start
- **Risk / practice:** Personal data leaves the client's jurisdiction through storage, email and SMS providers, the error tracker, analytics, AI models and support tools. The register (19.3) records it afterwards.
- **Why:** Transfer rules change through court cases and adequacy decisions. A product that cannot move a provider or region is exposed each time.
- **Remedy:** Every integration in the registry declares region options and the data classes it receives; the project chooses regions in an ADR; the transfer register is generated (RD-SEC-072); providers sit behind kernel ports so a region or vendor change is configuration plus a migration, not a rewrite.
- **AK-Core:** Integration registry schema with `regions` and `dataClasses`; ADR template "data residency"; market profiles (Part 20) set allowed regions.
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-079 — No production personal data in development, staging or agent context
- **Risk / practice:** A production snapshot is restored to staging "to reproduce a bug", or pasted into an agent session.
- **Why:** Non-production systems have weaker access control, and agent transcripts leave the perimeter. This is an unrecorded transfer and a breach if exposed.
- **Remedy:** A synthetic seed generator driven by the data map; when a production shape is needed, a masking pipeline that replaces classified columns before data leaves production; agents receive synthetic data only; debugging production uses audited, read-only, masked views.
- **AK-Core:** Kernel `seed` generator from entity metadata; rule in AGENTS.md; guard-hook pattern for database dump files in the workspace.
- **Source:** Knowledge. `UNVERIFIED`

---

## M. Mobile application security (080–085)

#### RD-SEC-080 — Adopt OWASP MASVS for the Expo app the way ASVS is adopted for the API
- **Risk / practice:** The specification has no mobile verification standard ("MASVS" has zero hits). ASVS does not cover local storage, platform interaction, resilience or mobile privacy.
- **Why:** The mobile client is the part of the system the attacker holds in their hand.
- **Remedy:** Use the MASVS control groups (storage, cryptography, authentication, network, platform, code, resilience, privacy) with testing profiles mapped to the project tier, the same way ASVS levels are. Resilience controls (root or jailbreak detection, obfuscation) only at the top tier; they slow attackers and are not a security boundary.
- **AK-Core:** 19.1 adds MASVS; a mobile checklist B.x generated per tier; mobile static scan step in CI.
- **Source:** [T19] titles (the MASVS-PRIVACY checklist page exists); version numbers not verified. `PARTIALLY_VERIFIED`

#### RD-SEC-081 — Token storage on the device
- **Risk / practice:** Refresh tokens in unencrypted key-value storage; a "biometric lock" that is only a screen in front of data that is already readable; iOS keychain entries that survive an uninstall and sign a new user of the device into the old account.
- **Why:** K01 says "secure storage on mobile" without rules.
- **Remedy:** Tokens only in the platform keystore-backed store (Expo SecureStore or equivalent); biometric protection implemented as a keystore access condition, not a UI check; a first-run marker in ordinary storage that clears keychain entries after reinstall; nothing sensitive in logs of release builds.
- **AK-Core:** Kernel mobile `SecureSession` module; lint ban on storing token-named values in general storage; first-run wipe test.
- **Source:** Knowledge; Expo SDK 58 behaviour to be checked with Context7. `UNVERIFIED`

#### RD-SEC-082 — Certificate pinning: off by default, and never pin a leaf
- **Risk / practice:** Pinning blocks interception by a rogue or user-installed certificate authority. It also breaks the app for every user when the pinned certificate changes before an app update reaches them.
- **Why:** Public certificate lifetimes are being shortened in steps (towards 47 days by 2029, from knowledge), and an edge provider rotates certificates on its own schedule. A pinned leaf certificate becomes a scheduled outage.
- **Remedy:** Default: platform trust store, cleartext disabled, user-installed authorities not trusted in release builds. Top tier only: pin public keys of an authority or of keys the project controls, always with a backup pin, an expiry after which pinning is skipped, a remote kill switch and a failure metric.
- **AK-Core:** Mobile network preset; optional `pinning` module gated by tier; owner question 6.
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-083 — Deep links are untrusted input, and custom schemes can be claimed by any app
- **Risk / practice:** An authorization code or magic-link token delivered through a custom URL scheme is received by a malicious app that registered the same scheme. A deep link triggers a state-changing action without confirmation. Link parameters flow into navigation or a web view.
- **Why:** This is account takeover or a forced action without any server flaw.
- **Remedy:** Verified links only for anything carrying a credential (iOS universal links, Android app links with the association files served by the product domain); OAuth through the system browser with PKCE; link parameters validated by the same Zod schemas as API input; no link performs a write without an in-app confirmation; web views load only allowlisted origins and expose no native bridge to remote content.
- **AK-Core:** Expo template with the association files generated from project config; a deep-link route table with schemas; tests that malformed and hostile links are refused.
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-084 — Over-the-air updates and embedded keys are part of the supply chain
- **Risk / practice:** Whoever holds the update-service token can ship JavaScript to every installed app. Keys embedded in the app (maps, analytics, backend "API secret") are public.
- **Why:** An over-the-air push skips store review and reaches users in minutes.
- **Remedy:** Signed updates verified by the app (Expo supports code signing for updates; confirm for SDK 58); update publishing only from the protected release workflow with short-lived identity (RD-SEC-025, RD-SEC-026); staged rollout with automatic halt on crash rate. Embedded keys restricted by app identifier at the provider; for abuse-prone endpoints, app attestation (Apple App Attest, Google Play Integrity) instead of any embedded secret.
- **AK-Core:** Mobile release template; K18 optional attestation check on route classes; `scan-client-bundle` (RD-SEC-035) covers the app bundle.
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-085 — Store privacy duties are engineering work
- **Risk / practice:** App stores require declared data use that matches what the app and its SDKs really do, privacy manifests for listed SDKs on iOS, a data-safety form on Android, and account deletion that can be started inside the app (and by web link on Android).
- **Why:** Rejection at review delays a launch; a declaration that does not match behaviour is a compliance risk.
- **Remedy:** Generate the store declarations from the data map (RD-SEC-072) plus an SDK inventory; K17 deletion reachable in-app and at a public URL; sensitive screens excluded from the app-switcher snapshot and from screenshots where the tier requires; secure text entry and no autofill caching for secrets.
- **AK-Core:** `ak privacy store-declarations` generator; K17 mobile screens in the kernel; release checklist items for both stores.
- **Source:** Knowledge of store policies; not re-checked for 2026. `UNVERIFIED`

---

## N. Security logging and detection for a small team (086–089)

#### RD-SEC-086 — Ten detection rules shipped as code
- **Risk / practice:** A09:2025 Security Logging and Alerting Failures. K13 records events; nothing in the specification turns them into alerts.
- **Why:** A solo owner will not read logs. Without a small set of high-signal rules, an attack is found by the customer.
- **Remedy:** Rules with thresholds, a runbook link and a synthetic test event each: (1) sign-in success after many failures; (2) 403 or not-found burst per principal (object-level probing); (3) admin created or role raised; (4) MFA removed or recovery used on a privileged account; (5) export or download volume far above the user's norm; (6) API key used from a new network; (7) webhook signature failures burst; (8) row-security or tenant-context errors above zero; (9) rate-limiter store unavailable; (10) a honeytoken used. Honeytokens: a fake credential in the repository and a fake record in the database that nothing legitimate touches.
- **AK-Core:** K13 rule engine with these defaults; K19 alert view; monthly "fire drill" job that emits the synthetic events and checks delivery.
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-087 — Audit records must survive a database compromise
- **Risk / practice:** K13 has a per-day hash chain in the same database an attacker would control.
- **Why:** A chain proves tampering only if a trusted copy of the chain head exists elsewhere.
- **Remedy:** Ship audit records and the daily chain head to write-once object storage in a separate account; keep security events at least 12 months (a common contractual and card-industry expectation) with the recent months searchable; verify the chain on a schedule and alert on a break.
- **AK-Core:** K13 export job to object-locked storage; chain verification job in K14; retention default in settings.
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-088 — Incident response sized for one person
- **Risk / practice:** Plans written for a security team: roles nobody fills, long alert lists that train the owner to ignore them.
- **Why:** In the first hour of an incident a solo owner must contain, preserve evidence, start the clocks (RD-SEC-077) and tell the client, alone.
- **Remedy:** At most ten paging rules; everything else in a weekly digest. A one-page runbook per scenario (compromised dependency, leaked secret, account takeover, cross-tenant leak, lost device) with the first five actions. Pre-agreed outside contacts (client security contact, lawyer, forensic help). Snapshot before rebuild. A tabletop exercise before first go-live.
- **AK-Core:** `docs/11-security/INCIDENT-RUNBOOKS/` templates; K17 incident record links to the runbook; go-live checklist item "tabletop done".
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-089 — The accounts that control everything: inventory, owner and hardening
- **Risk / practice:** Registrar, DNS, edge, code host, package registry, cloud, app stores, update service, email and SMS providers, payment provider. They are opened under personal emails, recovered by SMS, and nobody lists them.
- **Why:** Control of DNS or the code host defeats every application control. In studio work it is often unclear whether the client or the studio owns an account, which becomes a crisis at hand-over or during an incident.
- **Remedy:** An account inventory per project: owner (client by default), admins, MFA type, recovery method, audit-log export. Hardware keys, no SMS recovery, no shared logins. Alerts on new access tokens, deploy keys, OAuth apps and DNS changes.
- **AK-Core:** `ACCOUNTS.md` in the hand-over pack; proposal template clause "the client owns production accounts"; go-live check that every account has two hardware-key admins.
- **Source:** Knowledge. `UNVERIFIED`

---

## O. Disclosure, penetration tests and bug bounties (090–092)

#### RD-SEC-090 — A disclosure policy behind `security.txt`, and a file that cannot silently expire
- **Risk / practice:** Round 1 proposed `security.txt`. The file alone, without a policy, an inbox that is read and an answer time, produces ignored reports and public disclosure.
- **Why:** The Cyber Resilience Act makes a coordinated vulnerability disclosure policy a manufacturer duty (from knowledge). An expired `Expires` field makes the file invalid under RFC 9116.
- **Remedy:** A policy page: scope, safe-harbour wording, what not to test, acknowledgement within 3 working days, status updates, credit. The inbox creates a ticket. CI fails when `Expires` is less than 30 days away. A reply template for low-value "bounty request" mails.
- **AK-Core:** Kernel static route for `security.txt` generated from settings; `SECURITY.md` and policy page templates; intake wired to K22 with a restricted queue.
- **Source:** RFC 9116 by name; builds on RD-MOD-019. `UNVERIFIED`

#### RD-SEC-091 — Penetration tests: grey-box, scoped by ASVS level, and every finding becomes a kernel test
- **Risk / practice:** A black-box test of a small product spends its days discovering what the team could have handed over, and its findings are fixed once in one project.
- **Why:** The specification has no penetration-test rule (zero hits). AK-Core's value is that a fix in the kernel protects every later project.
- **Remedy:** Hand the tester the OpenAPI file, the authorization matrix, test accounts per role and tenant, and the threat model. Scope and report mapped to ASVS (and MASVS) requirement IDs. Re-test included. Timing: before the first release with real personal or payment data, and after major changes to identity, permissions, tenancy or payments. Each confirmed finding gets a failing test first; if the cause is in the kernel or a template, the test joins the kernel suite. Automated and AI-driven testing tools are a pre-check that lowers the cost of the human test, not a replacement at L2 and above.
- **AK-Core:** `PENTEST-BRIEF.md` template; gate evidence type "pentest report + re-test"; rule "finding → regression test → kernel backlog"; owner question 9.
- **Source:** Knowledge. `UNVERIFIED`

#### RD-SEC-092 — Bug bounty comes last
- **Risk / practice:** Opening a paid public programme on a new product.
- **Why:** It brings a flood of low-quality and duplicate reports that a small team cannot triage, and it pays for findings a scanner or a test would have found.
- **Remedy:** Order: disclosure policy (RD-SEC-090) → clean penetration test → private, invitation-only programme with a narrow scope if the client wants one → public only with triage capacity. State out-of-scope items up front (missing headers on static pages, rate-limit opinions, email-authentication "reports").
- **AK-Core:** Disclosure policy template includes the out-of-scope list; bounty is a client option in the go-to-market checklist, never a default; owner question 10.
- **Source:** Knowledge. `UNVERIFIED`

---

## P. Regulation that changes engineering duties (093–096)

#### RD-SEC-093 — Cyber Resilience Act reporting is live: who reports, to whom, how fast
- **Risk / practice:** Since 2026-09-11 manufacturers of products with digital elements must report actively exploited vulnerabilities and severe incidents through the Single Reporting Platform run by ENISA. Early warning within 24 hours of becoming aware; notification within 72 hours; final report within 14 days after a corrective measure is available (vulnerability) or within one month of the notification (severe incident). The report goes to the national CSIRT of the manufacturer's main establishment and is made available to ENISA. Open-source software stewards have reporting duties from 2027-12-11.
- **Why:** A 24-hour clock cannot be met without a decision, made in advance, on who the "manufacturer" is. For client work that is normally the client whose name is on the app; the studio is then a supplier with a contractual duty to tell the client fast.
- **Remedy:** For every project with an installable product offered in the EU: record the manufacturer in the proposal; register on the platform before launch; a reporting runbook with the three deadlines; the studio-to-client notice period in the contract (RD-SEC-077).
- **AK-Core:** Proposal and contract templates (clause on manufacturer role and notice time); `eu` market profile switches on the runbook and the K17 clock rows; owner question 12.
- **Source:** [S4] European Commission, CRA reporting page; [T12]. `VERIFIED` (dates, deadlines, platform). The manufacturer-versus-supplier reading is my interpretation and needs a lawyer.

#### RD-SEC-094 — Cyber Resilience Act product duties arrive in December 2027 and include a support period
- **Risk / practice:** From 2027-12-11 the main duties apply: secure-by-default configuration, no known exploitable vulnerabilities at release, an SBOM, security updates for a declared support period (at least five years unless the expected use is shorter), a vulnerability-handling process, technical documentation and a conformity declaration. Hosted software-as-a-service on its own is generally outside the Act; mobile and desktop apps are inside.
- **Why:** A multi-year update duty is a cost that must be in the proposal, not discovered after delivery. Projects started in 2026 will still be on the market in 2028.
- **Remedy:** Proposals for installable products state the support period and price a security-maintenance plan. The release evidence pack already contains most of the technical file: SBOM, test and scan evidence, threat model, update mechanism, disclosure policy.
- **AK-Core:** Proposal template section "support period and security updates"; an evidence-pack profile "CRA technical file"; AK-Core's own delivery to clients should be reviewed against the Act once (is the template a component placed on the market?).
- **Source:** Knowledge of Regulation (EU) 2024/2847; not opened this round. `UNVERIFIED`

#### RD-SEC-095 — Enterprise and regulated buyers push their duties down to suppliers
- **Risk / practice:** NIS2 obliges in-scope entities to manage supply-chain security, so their suppliers receive questionnaires and contract clauses: MFA, vulnerability handling, incident notice (NIS2's own clock is 24 hours, 72 hours, one month), secure development evidence. Enterprise buyers outside the EU ask for a SOC 2 Type II report or an ISO/IEC 27001:2022 certificate.
- **Why:** A small product cannot produce a certificate on demand, and an audit needs months of operating evidence. Evidence that was not collected cannot be recreated.
- **Remedy:** Collect audit-grade evidence from day one as a by-product of the workflow: change control (pull requests with independent review), access reviews, CI security results, backup and restore drills, incident log, supplier list, training of the agents' rules. Map AK gates and checklists to SOC 2 common criteria and ISO 27001 Annex A control numbers. Keep a pre-answered questionnaire that draws on kernel facts.
- **AK-Core:** `ak evidence pack` output with a control-mapping file; `SECURITY-QUESTIONNAIRE.md` template; owner question 14.
- **Source:** Knowledge of NIS2, SOC 2 and ISO 27001; not opened. `UNVERIFIED`

#### RD-SEC-096 — Keep every project inside the lightest card-payment scope, and treat leaving it as a change request
- **Risk / practice:** 19.4 sets hosted pages or fields (SAQ A). A client later asks for a custom card form, stored cards "for convenience", or card numbers typed to support staff.
- **Why:** Any of these moves the merchant to a much larger questionnaire and brings the application servers into scope. The future-dated PCI DSS 4.0 requirements became mandatory after 2025-03-31 (date from a PCI Council title), so there is no softer legacy regime to fall back to.
- **Remedy:** A kernel rule that no card number field exists in any contract; a log and database canary test with test card numbers; provider tokens only; the RD-SEC-054 page controls; scope changes go through the change-request skill with the compliance cost stated.
- **AK-Core:** Contract lint for card-number-shaped fields; K27 tests; change-request template row "payment scope".
- **Source:** [T11] titles; [S5] for the SAQ A context. `PARTIALLY_VERIFIED`

---

## Q. Engineering agents: only what round 1 and RD-R13 do not cover (097)

#### RD-SEC-097 — The supply-chain settings are the new high-value edit, and agents install packages too
- **Risk / practice:** The controls in section C live in a few files: `pnpm-workspace.yaml`, the lockfile, Renovate config, `.github/workflows/`, the exceptions file, CODEOWNERS. An agent that hits a blocked install can "fix" it by lowering the release age, adding a package to `allowBuilds` or enabling all build scripts. Unattended agents (workflow step 3) also run `pnpm install`, which executes whatever scripts are allowed.
- **Why:** Shai-Hulud 2.0 ran mostly in automated environments, and the round-1 s1ngularity case showed malware using local agent tools. An agent session with credentials and open network access is equivalent to a CI runner with secrets.
- **Remedy:** These files join the high-risk path list (auth, money, permissions, migrations, agent configuration): edits need the owner, not only a second model. Agent sandboxes install with no credentials in the environment and network access limited to the registry and the code host. Any lockfile change made by an agent triggers the new-dependency report (RD-SEC-029) before review. The guard hook refuses commands that pass flags overriding the workspace policy.
- **AK-Core:** `guard-paths` protected list and CODEOWNERS entries; `guard-bash` patterns for policy-override flags; unattended-run profile in RD-R13 gains "no secrets, registry-only egress"; propose through the change-request process, never by weakening a guard.
- **Source:** [S1], [S2], [S3] for the mechanisms; RD-AIP-060. `PARTIALLY_VERIFIED`

---

## Top 10 takeaways for AK-Core

1. **The 7-day package age rule is confirmed by 2026 evidence and must cover new versions of existing packages.** TanStack's malicious versions were detected in about 20 minutes and were published through trusted publishing; provenance alone would not have stopped them (RD-SEC-016, RD-SEC-017).
2. **Write the pnpm settings out explicitly and protect the file.** `minimumReleaseAge: 10080`, strict build-script allowlist, no exotic sub-dependencies, `trustPolicy: no-downgrade`; treat the workspace file, lockfile, workflows and exceptions file as owner-only paths (RD-SEC-018 to RD-SEC-021, RD-SEC-097).
3. **CI is the main target, so CI holds no durable secret.** No `pull_request_target`, no cache restore in release jobs, short-lived identity for every credential, and a rotation drill (RD-SEC-015, RD-SEC-024 to RD-SEC-026, RD-SEC-031).
4. **Turn the authorization matrix into generated detection:** identifier inventory with ownership resolvers, route inventory with boot-time refusal, output schemas and forbidden-field canaries (RD-SEC-006 to RD-SEC-009).
5. **RLS needs a catalog conformance check and a transaction-local, fail-closed tenant context,** plus a tenant rule for every other store and for the CDN cache (RD-SEC-063 to RD-SEC-066).
6. **Account recovery and fallback methods define real authentication strength.** Passkey for admins, recovery policy by role, linking rules for social sign-in (RD-SEC-044 to RD-SEC-047).
7. **Payment and sign-in pages carry zero third-party scripts and have a script inventory with change monitoring.** This is now the condition for the lightest PCI questionnaire (RD-SEC-054).
8. **Generate privacy artifacts from code:** data map, records of processing, transfer register, store declarations, erasure sweep test, and one table of breach clocks where the shortest clock (24 hours) governs (RD-SEC-072, RD-SEC-073, RD-SEC-077, RD-SEC-085).
9. **Add the missing standards and practices to Part 19:** MASVS for mobile, a disclosure policy, a penetration-test rule with "finding → kernel test", ten detection rules as code (RD-SEC-080, RD-SEC-086, RD-SEC-090, RD-SEC-091).
10. **Regulation is now a proposal-stage topic.** Cyber Resilience Act reporting has been live since 2026-09-11 and the 2027 duties include a multi-year support period; who the manufacturer is and who pays for updates must be in the proposal (RD-SEC-093, RD-SEC-094).

---

## Owner questions

Each question is answered by picking one option. The recommended option is first.

**Q1. A security fix is published today, but the 7-day age rule blocks it. What is the fast path?** (RD-SEC-021)
- A. *(Recommended)* Keep 7 days; allow a per-package, per-version exception that the owner approves, that records the advisory ID and that expires automatically.
- B. Keep 7 days with no exceptions; mitigate another way until the delay passes.
- C. Shorten the general delay to 3 days and allow no exceptions.
- Reason: a rule without a controlled fast path gets switched off during the first urgent patch.

**Q2. How do administrators sign in?** (RD-SEC-044, RD-SEC-046)
- A. *(Recommended)* Passkey required; TOTP only to enrol the first passkey and for recovery.
- B. Passkey or TOTP, either one accepted (close to the current K01 text).
- C. Passkey only, no TOTP at all; recovery only through a second administrator.
- Reason: TOTP can be relayed by a phishing proxy, so accepting it alone caps the admin plane at TOTP strength.

**Q3. How is a privileged account recovered when its owner loses every device?** (RD-SEC-045)
- A. *(Recommended)* Recovery codes, or approval by a second administrator, plus a 24-hour waiting period with a cancel link and notification on all channels.
- B. Recovery codes only; without them the account is rebuilt by a database-level procedure with an approval record.
- C. Email link, same as ordinary users.
- Reason: recovery weaker than sign-in is the path attackers use.

**Q4. Which token model does the kernel implement?** (RD-SEC-042)
- A. *(Recommended)* Web: session in an HttpOnly cookie, no token readable by JavaScript. Mobile and third-party API clients: DPoP-bound tokens at L3, optional at L2.
- B. DPoP everywhere, including the browser.
- C. Bearer tokens everywhere, as in the current K01 text.
- Reason: in a browser, keeping tokens out of script protects more than proving possession; on mobile, a hardware-held key makes stolen tokens useless.

**Q5. Device Bound Session Credentials (Chrome, 2026): when?** (RD-SEC-043)
- A. *(Recommended)* Track it and add it as an optional enhancement after AK-Core 1.0; ship the risk signals and step-up triggers now.
- B. Build it into K02 for AK-Core 1.0.
- C. Do not plan for it.
- Reason: it addresses cookie theft, which passkeys do not, but browser coverage is partial and the server protocol was not verified in this research.

**Q6. Certificate pinning in the mobile app?** (RD-SEC-082)
- A. *(Recommended)* Off by default; available only for the top tier, with backup pins, an expiry and a remote kill switch.
- B. On for every project.
- C. Never offered.
- Reason: with certificate lifetimes shrinking, pinning is a frequent cause of self-inflicted outages and helps only against a narrow attacker.

**Q7. May sign-in, admin and payment pages load third-party scripts (analytics, chat, tag manager)?** (RD-SEC-054)
- A. *(Recommended)* No. Only the payment provider's own script on payment pages; funnel analytics for those pages is collected server-side.
- B. Yes, if each script is in the inventory with a reason and is covered by change monitoring.
- C. Decide per project with no default.
- Reason: these pages are where one injected script takes credentials or card data, and option A is the simplest position to defend in a card-industry questionnaire.

**Q8. Malware scanning of uploads?** (RD-SEC-059)
- A. *(Recommended)* On by default whenever a file can be downloaded by someone other than the uploader; off when files are only ever seen by their uploader.
- B. On for every project.
- C. Keep it as an optional hook (current K10 text).
- Reason: the risk is spreading a file to other users or staff; scanning costs an extra service and a processing delay.

**Q9. When is an external penetration test required?** (RD-SEC-091)
- A. *(Recommended)* Before go-live for every L3 project and for L2 projects that handle payments or sensitive personal data; L1 and other L2 projects use automated testing plus the independent review.
- B. Before go-live for every project.
- C. Only when the client asks and pays for it.
- Reason: this ties the cost to the damage a flaw could do, and every finding improves the kernel for later projects.

**Q10. Vulnerability disclosure and bug bounty default?** (RD-SEC-090, RD-SEC-092)
- A. *(Recommended)* Disclosure policy and `security.txt` on every project; no paid bounty by default.
- B. A as above, plus a private invitation-only bounty for L3 projects.
- C. No public policy; reports handled ad hoc.
- Reason: a policy costs almost nothing and is becoming a legal duty for EU products; a paid programme needs triage capacity a small team lacks.

**Q11. Which breach clock does the workflow run on?** (RD-SEC-077)
- A. *(Recommended)* One internal rule everywhere: the client is told within 24 hours of awareness; statutory clocks per market are tracked on top.
- B. Only the statutory deadlines of the enabled market profiles.
- C. 48 hours to the client; statutory clocks on top.
- Reason: the shortest duty found (24-hour early warning) should set the habit, and the client usually owns the legal notification.

**Q12. For installable products sold in the EU, who is the Cyber Resilience Act "manufacturer" and who funds security updates?** (RD-SEC-093, RD-SEC-094)
- A. *(Recommended)* The client is the manufacturer; every such proposal offers a priced security-maintenance plan for the declared support period.
- B. The studio acts as manufacturer and prices the multi-year duty into the project.
- C. Do not take projects with installable products for the EU market until the rules are clearer.
- Reason: the name on the product carries the duty, and a multi-year update obligation must be priced before signing; confirm with a lawyer.

**Q13. Which fields get field-level encryption?** (RD-SEC-069)
- A. *(Recommended)* Always: special-category data, government identifiers, financial account identifiers and stored third-party credentials. Other personal data: by tier.
- B. All personal data in every project.
- C. Only in L3 projects.
- Reason: encryption of everything blocks search and reporting and slows delivery; encrypting nothing leaves the worst data readable in every backup.

**Q14. Compliance evidence pack (SOC 2 and ISO 27001 mapping, pre-answered questionnaire)?** (RD-SEC-095)
- A. *(Recommended)* Generate it for every Standard and Enterprise project as part of release evidence.
- B. Generate it only when a client asks.
- C. Out of scope for AK-Core.
- Reason: audit evidence cannot be recreated afterwards, and collecting it from the existing gates is nearly free.

---

## Source list

### Opened and read (through a summarising fetch tool)

- [S1] pnpm, "Mitigating supply chain attacks" (12.x documentation) — https://pnpm.io/supply-chain-security — retrieved copy dated 2026-12-18
- [S2] Wiz, "Shai-Hulud 2.0 Aftermath: Trends, Victimology and Impact", 2025-12-01 — https://wiz.io/blog/shai-hulud-2-0-aftermath-ongoing-supply-chain-attack
- [S3] InfoQ, TanStack supply-chain attack, May 2026 — https://infoq.com/news/2026/05/tanstack-supply-chain-attack
- [S4] European Commission, Cyber Resilience Act reporting — https://digital-strategy.ec.europa.eu/en/policies/cra-reporting — retrieved copy dated 2026-12-13
- [S5] Report URI, "PCI DSS 4.0.1 SAQ A and Client-Side Security: A Plain-English FAQ" — https://blog.report-uri.com/pci-dss-4-0-1-saq-a-and-client-side-security-a-plain-english-faq/
- [S6] White & Case, "GDPR under revision: Key takeaways from the Digital Omnibus Regulation proposal", 2025-12-02 — https://www.whitecase.com/insight-alert/gdpr-under-revision-key-takeaways-from-digital-omnibus-regulation-proposal
- [S7] The Hacker News, GitHub updates `actions/checkout`, 2026-06-23 — https://thehackernews.com/2026/06/github-updates-actionscheckout-to-block.html

### Fetch attempted, not read (redirect)

- [S8] GitHub changelog, "npm install-time security and GAT bypass2fa deprecation", 2026-07-07 — https://github.blog/changelog/2026-07-07-npm-install-time-security-and-gat-bypass2fa-deprecation

### Seen as search results only (title and URL; basis for `PARTIALLY_VERIFIED`)

- [T1] Socket, "pnpm 11 Adds Supply Chain Protection Defaults for Minimum Release Age and Exotic Subdependencies" — https://socket.dev/blog/pnpm-11-adds-new-supply-chain-protection-defaults
- [T2] pnpm 11.0 release notes — https://pnpm.io/blog/releases/11.0
- [T3] GitHub changelog, "Strengthening npm security: Important changes to authentication and token management", 2025-09-29 — https://github.blog/changelog/2025-09-29-strengthening-npm-security-important-changes-to-authentication-and-token-management/
- [T4] GitHub changelog, "npm classic tokens revoked, session-based auth and CLI token management now available", 2025-12-09 — https://github.blog/changelog/2025-12-09-npm-classic-tokens-revoked-session-based-auth-and-cli-token-management-now-available/
- [T5] GitHub, "Our plan for a more secure npm supply chain" — https://github.blog/news-insights/company-news/our-plan-for-a-more-secure-npm-supply-chain/
- [T6] Socket, "npm Revokes Classic Tokens, as OpenJS Warns Maintainers About OIDC Gaps" — https://socket.dev/blog/npm-revokes-classic-tokens
- [T7] GitHub changelog, "Restricting npm bypass-2FA granular access tokens", 2026-07-31 — https://github.blog/changelog/2026-07-31-restricting-npm-bypass-2fa-granular-access-tokens
- [T8] Socket, npm to implement staged publishing — https://socket.dev/blog/npm-to-implement-staged-publishing
- [T9] axios compromise, March 2026 — https://www.trendmicro.com/en/research/26/c/axios-npm-package-compromised.html ; https://sans.org/blog/axios-npm-supply-chain-compromise-malicious-packages-remote-access-trojan ; https://www.malwarebytes.com/blog/news/2026/03/axios-supply-chain-attack-chops-away-at-npm-trust ; https://securityboulevard.com/2026/03/axios-hijacked-npm-account-takeover-deploys-cross-platform-rat-to-millions/
- [T10] Shai-Hulud 2.0, other reports — https://securitylabs.datadoghq.com/articles/shai-hulud-2.0-npm-worm/ ; https://www.theregister.com/2025/11/28/posthog_shaihulud/ ; https://unit42.paloaltonetworks.com/npm-supply-chain-attack/
- [T11] PCI Security Standards Council — https://blog.pcisecuritystandards.org/faq-clarifies-new-saq-a-eligibility-criteria-for-e-commerce-merchants ; https://www.pcisecuritystandards.org/faqs/1588/ ; https://blog.pcisecuritystandards.org/coffee-with-the-council-podcast-guidance-for-pci-dss-e-commerce-requirements-effective-after-31-march-2025
- [T12] Cyber Resilience Act reporting, other — https://www.enisa.europa.eu/sites/default/files/2026-07/ENISA_CRA_SRP_Factsheet_v1.0_0.pdf ; https://cms.law/en/esp/legal-updates/ready-respond-report-the-cyber-resilience-act-s-reporting-regime-is-here ; https://www.addleshawgoddard.com/en/insights/insights-briefings/2026/technology/cra-reporting-obligations-is-your-organisation-ready-for-11-september/
- [T13] Post-quantum status — https://postquantum.com/security-pqc/nist-ir-8547-final/ ; https://postquantum.com/security-pqc/openssl-3-5-pqc-default/ ; https://postquantum.com/security-pqc/rfc-10024-hybrid-mlkem-tls/ ; https://datatracker.ietf.org/doc/html/draft-ietf-uta-pqc-app-02
- [T14] Device Bound Session Credentials — https://security.googleblog.com/2026/04/protecting-cookies-with-device-bound.html ; https://helpnetsecurity.com/2026/04/10/google-chrome-device-bound-session-credentials ; https://workspaceupdates.googleblog.com/2026/05/prevent-account-takeovers-with-DBSC-now-generally-available-in-the-Chrome-browser-for-Windows.html
- [T15] Passkeys and recovery — https://thehackernews.com/2025/10/how-attackers-bypass-synced-passkeys.html ; https://www.corbado.com/blog/passkey-account-recovery-authenticate-2026 ; https://netcraft.com/blog/phishing-after-passkeys-what-attacks-to-expect ; Microsoft Entra blog, "Passkeys aren't the finish line: eliminating fallbacks and fixing recovery" (techcommunity.microsoft.com; seen as a reply link only)
- [T16] GitGuardian, "The State of Secrets Sprawl 2026" — https://blog.gitguardian.com/the-state-of-secrets-sprawl-2026/ ; Help Net Security, 2026-03-27 — https://www.helpnetsecurity.com/2026/03/27/gitguardian-exposed-credentials-risk-report/
- [T17] TanStack, other — https://snyk.io/blog/tanstack-npm-packages-compromised ; https://www.rapid7.com/db/vulnerabilities/cve-2026-45321/ ; https://dev.to/trknhr/tanstack-was-not-the-whole-story-mini-shai-hulud-was-an-npmpypi-supply-chain-worm-pok
- [T18] OWASP lists — https://blog.qualys.com/qualys-insights/2026/06/15/what-changed-in-owasp-top-10-2025-and-recommendations-for-each-category ; https://www.akamai.com/blog/security/proposed-new-changes-in-owasp-api-security ; https://www.securityweek.com/two-new-web-application-risk-categories-added-to-owasp-top-10/amp/
- [T19] OWASP Mobile Application Security — https://mas.owasp.org/checklists/MASVS-PRIVACY ; https://github.com/OWASP/owasp-masvs/releases ; https://github.com/OWASP/mastg/releases
- [T20] Multi-tenant isolation reports — https://dev.to/wenceslaudev/postgres-rls-multi-tenancy-two-traps-that-silently-disable-your-policies-5gn8 ; https://www.indiehackers.com/post/postgres-row-level-security-for-a-multi-tenant-saas-what-i-set-up-and-the-bug-that-slipped-past-it-anyway-be5ce43b78 ; https://instatunnel.blogspot.com/2026/01/multi-tenant-leakage-when-row-level.html ; https://dev.to/arnav_sharma_25c1c7572a20/one-misconfigured-vector-database-every-customers-data-exposed-2jh7 ; https://www.eweek.com/news/cloudflare-ai-data-leak/
- [T21] GitHub Actions security — https://github.blog/changelog/2026-06-18-safer-pull_request_target-defaults-for-github-actions-checkout ; https://github.blog/security/supply-chain-security/whats-coming-to-our-github-actions-2026-security-roadmap/ ; https://www.wiz.io/blog/github-actions-security-pwn-request-reckoning ; https://cheatsheetseries.owasp.org/cheatsheets/GitHub_Actions_Security_Cheat_Sheet.html ; https://dev.to/x4nent/complete-guide-to-github-actions-2026-security-roadmap-dependency-locking-native-egress-5aap
- [T22] Verizon DBIR 2026 — https://www.securityweek.com/verizon-dbir-2026-vulnerability-exploitation-overtakes-credential-theft-as-top-breach-vector/ ; https://www.verizon.com/about/news/breach-industry-wide-dbir-finds ; https://helpnetsecurity.com/2026/05/20/verizon-2026-dbir-findings
- [T23] Credential stuffing — https://www.okta.com/blog/threat-intelligence/credential-stuffing-attacks-poised-to-accelerate-with-ai/ ; https://www.f5.com/ko_kr/company/blog/16-billion-credentials-exposed-why-this-infostealer-leak-demands-a-rethink-of-bot-defense ; https://www.verizon.com/business/resources/articles/credential-stuffing-attacks-2025-dbir-research/

### Standards cited by name from knowledge (not opened in this research)

OWASP Top 10:2025 (opened in round 1 as RD-R2 source F1); OWASP API Security Top 10 2023; OWASP ASVS 5.0; OWASP MASVS and MASTG; OWASP Password Storage Cheat Sheet; RFC 8725 (JSON Web Token best current practices); RFC 9116 (`security.txt`); RFC 9449 (DPoP); RFC 9700 (OAuth 2.0 security best current practice); NIST SP 800-63B revision 4; NIST SP 800-38D; NIST FIPS 203, 204, 205 and IR 8547; CA/Browser Forum certificate-lifetime ballot; PCI DSS 4.0.1; Regulation (EU) 2016/679 (GDPR) Articles 28, 30, 33, 35; Regulation (EU) 2024/2847 (Cyber Resilience Act); Directive (EU) 2022/2555 (NIS2); ISO/IEC 27001:2022; SOC 2 trust services criteria; the Standard Webhooks convention; PostgreSQL row-security documentation.

### Round-1 items this file builds on

RD-MOD-007, 008, 013, 015, 016, 019, 026 (`RD-R2`); RD-AIP-043 to 047, 060, 061, 074, 093 (`RD-R4`); RD-BEV-020, 059, 062, 069 (`RD-R9`); RD-PAS-007 (`RD-R15`).
