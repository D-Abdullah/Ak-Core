---
title: "AK-Core R&D Round 2 — Decision Register 3: Performance, Platforms, Kernel, AI-Native Work, Self-Learning, Structure"
id: AK-CORE-RD-R2-DEC-3
version: 0.3.0
date: 2026-12-18
status: PROPOSED
owner: AK-Core owner
author: Claude (R&D thread)
normative: false
parent: AK-CORE-RD-ROUND2.md
---

# AK-Core R&D Round 2 — Decision Register 3: Performance, Platforms, Kernel, AI-Native Work, Self-Learning, Structure

> **Status: `PROPOSED`.** Research and discovery input, **not normative**. Rows marked Recommended, Owner's own
> choice or Owner rule are decisions the owner made on decision cards or in their own words on 2026-12-18 and
> 2026-12-19 (UTC; a closed round shows its time in the heading). Rows marked "not answered yet" are **not
> decisions**. Everything reaches the specification only through change requests. Nothing here is `IMPLEMENTED`.

Covers performance, mobile and desktop, multi-model work, kernel updates and delivery speed, AI-native code and
process, self-learning, repository structure, developer experience, the details of the backend-first rule and
the follow-up cards from the independent review (R2-26), and the owner's directions of 2026-12-19 01:24Z
(R2-27: pull requests, payment gateways, client files, owner review, many projects, design) with their
detail rounds (R2-28 onward).
"Choice" shows whether the owner took the recommended option.

## R2-17 — Performance

Answered 23:51Z-23:56Z. Research: RD-R20.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-280 | Web performance in pull requests | Size and request-count budgets block. Timing measurements warn in the PR and block in a nightly run on a fixed machine | Recommended |
| D-RD-281 | Speculation Rules | Light prefetch on public pages; prerender only for pages marked safe in the page map; nothing after sign-in | Recommended |
| D-RD-282 | Default rendering mode | By page type: prerender for static public pages, server rendering for dynamic public pages, client rendering for everything after sign-in and for admin | Recommended |
| D-RD-283 | Service worker | Off by default; an optional pack when offline work or installation is required, with an update notice and a kill switch | Recommended |
| D-RD-284 | Compression with Caddy | Static files are precompressed with Brotli and zstd at build time; dynamic responses use zstd or gzip from stock Caddy. Resolves the KA-017 conflict | Recommended |
| D-RD-285 | PgBouncer | Not in the base. A pack enabled by ADR when connections run short; kernel code is compatible from the start | Recommended |
| D-RD-286 | Primary keys | uuidv7 internally, plus a random public identifier for entities whose creation time or order must not be exposed | Recommended |
| D-RD-287 | Valkey version | Pinned to 8.1 until the AK-Core queue test passes on 9.x on the target machine | Recommended |
| D-RD-288 | Valkey instances | Two from the smallest tier: one for cache (evicts) and one for the queue (never evicts) | Recommended |
| D-RD-289 | k6 in pull requests | A light run of 60 to 90 seconds against absolute thresholds in every PR; the full rate nightly | Recommended |
| D-RD-290 | Load tests before launch | By tier. Lite: smoke and average load. Standard: plus stress and a 2-hour soak. Enterprise: plus spike, breakpoint and an 8-hour soak | Recommended |
| D-RD-291 | Low-end devices | Emulation in CI, plus one real low-end Android and one mid-range iPhone for a recorded run before launch | Recommended |
| D-RD-292 | Budget for signed-in and admin pages | A wider load budget (initial JavaScript up to 350 KB compressed) with the same interaction and navigation budget as public pages | Recommended |
| D-RD-293 | Performance review of agent code | A fixed performance section in every review prompt, plus blocking performance lint rules for backend and web | Recommended |

## R2-18 — Mobile and desktop

Answered 23:55Z-00:31Z. Research: RD-R21.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-294 | Default desktop technology | An installed web app when no native need exists; otherwise Electron around the Angular app. Confirmed by a spike before the ADR | Recommended |
| D-RD-295 | macOS signing | On the client's Apple account only. AK-Core itself verifies Windows and unsigned macOS builds | Recommended |
| D-RD-296 | iOS simulator in AK-Core | Simulator builds with every kernel release candidate and before gates; no Apple account needed | Recommended |
| D-RD-297 | Over-the-air updates | Fixes only (bugs, text, layout) on the same runtime version, staged 10, 50, 100 percent, with owner approval for production | Recommended |
| D-RD-298 | Runtime version | Computed by fingerprint from the native code | Recommended |
| D-RD-299 | Push notifications | Expo push service by default, with a ready direct adapter for FCM and APNs. Messages carry no personal data | Recommended |
| D-RD-300 | Offline level | Cached reads plus queued idempotent writes. Full sync is the Offline-First pack with its own estimate | Recommended |
| D-RD-301 | Support for old versions | The last two releases or 90 days, whichever is longer; a forced-update screen exists from the first version | Recommended |
| D-RD-302 | Windows distribution | Microsoft Store (MSIX) | Recommended |
| D-RD-303 | macOS distribution | Signed and notarised direct download with the application's own updater | Recommended |
| D-RD-304 | Real-device test per mobile release | A signed manual checklist on a low-end Android and an iPhone. A device farm only for wide-audience or hardware-dependent products | Recommended |
| D-RD-305 | In-app purchase library | A specialist provider's library behind the BillingPort interface, with entitlements on our server | Recommended |
| D-RD-306 | Desktop visual and accessibility checks | Linux on every commit; Windows and macOS on release candidates | Recommended |

## R2-19 — Multi-model work

Answered 00:31Z-00:35Z. Research: RD-R22.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-307 | Blocking review finding | Must cite a rule and carry evidence (failing test, repeatable command or specification text). Anything less is advice | Recommended |
| D-RD-308 | Task still open after three review rounds | That task stops and the wave continues; the owner receives a card with the open issues and options | Recommended |
| D-RD-309 | Codex weekly quota | 40 percent reserved for reviews; delegated build work uses the rest | Recommended |
| D-RD-310 | Anthropic outage | Pause. A simple script lets queued Codex reviews and tasks finish; no merges and no gates | Recommended |
| D-RD-311 | AI vendors and client code | Both Claude and Codex are allowed, with training on data switched off (evidence stored). Naming them in the proposal is withdrawn by the owner rule in R2-27 (no mention of AI in client files) | **Owner's own choice** |
| D-RD-312 | Third agent in 1.0 | None unless the benchmark proves a gap that Claude and Codex do not cover. Changes the current plan through a CR | Recommended |
| D-RD-313 | Official Codex plugin inside Claude Code | Interactive sessions only; never in governed runs | Recommended |
| D-RD-314 | Isolation of the second vendor's agents | A separate operating-system user or a container that sees only the worktree | Recommended |
| D-RD-315 | Benchmark repetitions | Three runs per task | Recommended |
| D-RD-316 | Fast mode | Off in unattended runs; allowed in interactive work and, by exception, for the integrator on a critical path | Recommended |
| D-RD-317 | Same-family review when the second vendor is unavailable | Allowed for low and medium risk with the label same-family-fresh. High-risk changes wait or go to the owner | Recommended |

## R2-20 — Kernel updates and delivery speed

Answered 00:35Z-00:43Z. Research: RD-R23.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-318 | How client projects receive kernel updates | Zone-based pull: kernel code lives in the project; kernel paths are replaced whole, the scaffold is merged, one PR per release | Recommended |
| D-RD-319 | Update service after handover | Security fixes for 12 months are part of the handover; feature updates need a separate maintenance agreement | Recommended |
| D-RD-320 | Kernel scope before the first client project | As planned: all 30 modules complete, and the first client project after week 24. No lighter 1.0 | **Owner's own choice** |
| D-RD-321 | Headline speed metric | Time from request approval to production, split into work time and wait time | Recommended |
| D-RD-322 | Time to first deployment | 60 minutes in total and 15 minutes of owner time, measured at the core-kernel gate | Recommended |
| D-RD-323 | Editing kernel code inside a client project | No direct edits. Recorded patches or an explicit, approved `ak eject` are the only two ways | Recommended |
| D-RD-324 | Kernel versioning | One version number for the whole kernel | Recommended |
| D-RD-325 | Supported kernel versions | The current major version, plus security fixes for the previous one for 12 months | Recommended |
| D-RD-326 | Kernel maintenance time after 1.0 | A fixed 20 to 25 percent of time, reviewed every quarter | Recommended |
| D-RD-327 | Who merges kernel updates in a client repository | The owner under a maintenance agreement, otherwise the client's team. A human approves every update | Recommended |
| D-RD-328 | Proof that a kernel module works | Use in at least one real project (a client's or the owner's own product) that reached production | Recommended |
| D-RD-329 | Supported module combinations | The ready archetype combinations. Any other combination must pass every gate in its first project | Recommended |
| D-RD-330 | Kernel reuse by agents | A blocking gate: a reuse check in every task and lint that bans the forbidden APIs in CI | Recommended |
| D-RD-331 | How the client receives kernel code | The kernel code in the project repository plus a signed release bundle; updates work from the bundle without any server | Recommended |

## R2-21 — AI-native code and process

Answered 00:44Z-00:54Z. Research: RD-R24, RD-R25.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-332 | Deprecated APIs | Any new use fails CI; existing uses sit on a list that can only shrink | Recommended |
| D-RD-333 | Weak or default secrets | A CI check against the known weak-secret list, and the application refuses to start outside local development with a weak or short secret | Recommended |
| D-RD-334 | Similarity to open-source code | Licence check of dependencies at every release; code-similarity scan at release for Standard and Enterprise, with the report in the handover file | Recommended |
| D-RD-335 | Silent fallbacks and swallowed errors | Blocking lint in all code: every catch rethrows or returns a typed error; every fallback value needs a comment with the requirement ID | Recommended |
| D-RD-336 | Accessibility checker | Runs while the agent builds each component and page (at most three rounds) and again in CI | Recommended |
| D-RD-337 | Excess explanatory comments | Lint removes known patterns; the comment ratio is reported as a warning; reviewers delete 'what' comments and keep 'why' comments | Recommended |
| D-RD-338 | Webhook and payment code | Agents use the kernel components only. Custom code is banned by lint, and the conformance tests are a gate condition | Recommended |
| D-RD-339 | Infrastructure and deployment files | Agents change values in kernel templates only and propose the change as a PR with a policy check; a human applies it | Recommended |
| D-RD-340 | Provenance of AI-written code | Changed by the owner's later decisions in R2-27: the provenance of every change (agent, model, task ID) is kept in an internal log with the owner, not in the commit messages of a delivered repository. The per-cycle defect report by origin stays internal. No AI-use record is given to the client | **Owner's own choice** |
| D-RD-341 | Twenty catalog items without a confirmed source | Not adopted yet: a second research round looks for sources first; each of the twenty items becomes a rule with a checker only after that pass | **Owner's own choice** |
| D-RD-342 | AI accounts for client work | Personal subscriptions (Max and Pro) for all work, client work included. The statement to the client about the vendor's warranty is withdrawn by the owner rule in R2-27. UNVERIFIED against the vendors' current terms | **Owner's own choice** |
| D-RD-343 | Telling the client about AI use | Only when the client asks or when the contract requires it | **Owner's own choice** |
| D-RD-344 | Source of MCP servers, skills and plugins | The repository allowlist plus marketplace items after a recorded review | **Owner's own choice** |
| D-RD-345 | AI agents in CI for client projects | Allowed on events from collaborators only, with a read-only token and no secrets in the job | Recommended |
| D-RD-346 | Limit on work waiting for owner review | Withdrawn by the owner on 2026-12-19 01:24Z: no 4-hour limit. Replaced by the owner rule in R2-27: the owner is told exactly what to review, and work continues after the owner's OK | **Owner's own choice** |
| D-RD-347 | Retention of run logs, reviews and evidence | Warranty period plus 3 years, and at least 5 years | Recommended |
| D-RD-348 | Upgrading agent tools and models | Pinned per project. Upgrade by CR after the benchmark passes on a trial copy; security fixes use a fast path | Recommended |

## R2-22 — Self-learning

Answered 00:54Z-01:00Z. Research: RD-R26.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-349 | Owner rule: self-learning | AK-Core must learn from itself. A mistake made once must not happen again: lessons become rules and checks, using the best current practice | **Owner rule** |
| D-RD-350 | Who adds or changes a rule or check | Agents propose. Additions and tightening enter after an independent review; loosening or deletion needs the owner | Recommended |
| D-RD-351 | New checks without owner approval | Tests, evaluation cases and warnings enter after a Codex review. Blocking checks and hooks wait for the owner at the end of the stage | Recommended |
| D-RD-352 | When a mistake earns a permanent check | At the first occurrence for security, data, money and privacy; at the second occurrence for everything else | Recommended |
| D-RD-353 | Where lessons live | One file per lesson in the repository (mistake, cause, check, evidence) with the check in code. The register is searched, never loaded automatically | Recommended |
| D-RD-354 | Size of always-loaded instruction files | AGENTS.md and CLAUDE.md together stay within 200 lines, checked in CI | Recommended |
| D-RD-355 | Ageing of text rules | Every text rule has a review date after 90 days: it becomes a check, is renewed with a reason, or is deleted | Recommended |
| D-RD-356 | Repeat-mistake target | Zero repeats for any class of mistake that has a working check; a repeat is an incident with an analysis. Text-only classes are tracked as a rate | Recommended |
| D-RD-357 | Lessons from client projects back to the kernel | At once, after cleaning: a general pattern and a synthetic example with no client data, then a CR, a Codex review and owner approval | Recommended |
| D-RD-358 | Automatic memory of AI tools | Off in project settings. All learning passes through the repository | Recommended |
| D-RD-359 | How a new check starts | A warning for one cycle, then blocking if there were no false alarms. Dangerous classes block at once | Recommended |
| D-RD-360 | Agent regression test | A small set (about 20 tasks, three runs) on any change to instructions, hooks or skills; the full set on a model upgrade | Recommended |
| D-RD-361 | Mistake analysis | The orchestrator writes it from the logs, Codex reviews the cause and the chosen check, and the owner receives one line and decides only the reserved items | Recommended |
| D-RD-362 | What human developers get from the loop | The same checks with explaining messages, a lesson digest every cycle, and onboarding built on the top 20 lessons | Recommended |
| D-RD-363 | A check silent for six months | It must pass a self-test that proves it still works, then moves to the nightly run. Deletion needs the owner | Recommended |

## R2-23 — Repository structure and documentation

Answered 01:00Z-01:06Z. Research: RD-R27.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-364 | Owner rule: structure for agents and people | The repository structure and file contents must be reviewed and improved so that AI agents and human developers of every level, alone or in mixed teams, find everything clear and of the highest quality | **Owner rule** |
| D-RD-365 | Large specification files | AK-CORE.md is split by Part under docs/spec/core and leaves a short index under the same name; the other specification files move to docs/spec | Recommended |
| D-RD-366 | When the restructuring happens | In two steps: additions without moves now (indexes and READMEs), and the moves in AK0 before AK-SPEC is signed | Recommended |
| D-RD-367 | Name of the entry file | README.md everywhere. Needs a CR because the specification decided lower-case readme.md | Recommended |
| D-RD-368 | Root folders | At most nine: agent assets under one folder and governance under `governance` | Recommended |
| D-RD-369 | Research files | docs/research with a generated index and an item register; `ak init` removes them from client projects | Recommended |
| D-RD-370 | Nested instruction files | Two levels: the root, plus a generated pair (AGENTS.md and a one-line CLAUDE.md that imports it) per app and per library group. About ten files | Recommended |
| D-RD-371 | README per library | A generated fixed template with mandatory sections (purpose, API, commands, configuration, events, permissions, status), at most 300 lines, checked automatically | Recommended |
| D-RD-372 | Generated documentation site | After 1.0; a generated docs/INDEX.md from now | Recommended |
| D-RD-373 | File size limits | Blocking limits with a recorded exception list: 500 lines or 40 KB for a document, 400 lines for a code file | Recommended |
| D-RD-374 | Seeing a module as one thing | The current split by platform stays; a page per module gathers its parts, with a type tag and CODEOWNERS by tag | Recommended |
| D-RD-375 | Skill copies in tool folders | Generated copies of the enabled set only, marked as generated and checked for drift | Recommended |
| D-RD-376 | Evidence storage | An index in git; raw logs above 100 KB are compressed in git | Recommended |
| D-RD-377 | Generators | The basic generators (module, adr, readme) arrive in AK3-AK4; the full set at T9.2 | Recommended |

## R2-24 — Developer experience and onboarding

Answered 01:06Z-01:10Z. Research: RD-R28.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-378 | Onboarding target | Setup in 30 minutes or less and a first merged change on day one | Recommended |
| D-RD-379 | Dev container | Shipped and recommended; native setup is also supported and checked by `ak doctor` | Recommended |
| D-RD-380 | Operating systems for developers | Linux native; macOS native or container; Windows through WSL2 or the dev container only | Recommended |
| D-RD-381 | What a beginner may merge | Fast-lane and project-zone changes after one approval from a mid-level or senior developer; never protected areas | Recommended |
| D-RD-382 | Comprehension check before merge | Three written answers in the PR for AI-assisted changes, plus a spoken sample by a senior on a share of changes | Recommended |
| D-RD-383 | Developer documents in 1.0 | Tour, first-day path, recipes and glossary in 1.0; first-week path and deeper guides after 1.0 | Recommended |
| D-RD-384 | Language of developer documents | English only, with a plain-English lint | Recommended |
| D-RD-385 | AI usage rules by level | Graded: everyone may ask; beginners do it by hand the first time and explain back; mid-level and senior delegate scoped tasks; only seniors and the owner start unattended runs or change agent configuration | Recommended |
| D-RD-386 | Reach of the `ak` command | Covers daily work (setup, dev, test, check, g, explain, next) and wraps the underlying tools, which stay usable | Recommended |
| D-RD-387 | Guard messages | A mandatory four-part form (what, why, fix, link) with a stable code, a page per code and a test of the form | Recommended |
| D-RD-388 | Pull-request size | Warn at 400 changed lines and block at 800, not counting generated files, unless a code owner allows it. Amends the earlier 'label above 1000' decision | Recommended |
| D-RD-389 | When team rules switch on | A team mode the owner enables when the second human joins; solo mode is the default | Recommended |
| D-RD-390 | Measuring developer experience | Automatic timers and a friction log always; a short quarterly survey only from three humans up | Recommended |
| D-RD-391 | Proof that the client's developers can run the product | A clean-machine test by a receiving developer plus a guaranteed agent-free mode; the kernel is delivered as a frozen snapshot, with updates as a separate service | Recommended |

## R2-25 — Backend complete before UI: details

Answered 01:10Z-01:15Z. Research: RD-R29.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-392 | Depth of the text screen inventory | Field level for every screen: data elements, actions, filters, sorts, states, permissions, notifications and metrics | Recommended |
| D-RD-393 | Read layer (BFF) after the freeze | Outside the hard freeze: it may change with tests and an independent review; the core contract and tables stay frozen | Recommended |
| D-RD-394 | Meaning of 'additive' | Strict: a new table, a new nullable or defaulted column, a new index, a new view. New or tightened constraints, changed defaults and changed meaning are not additive | Recommended |
| D-RD-395 | Who signs the screen inventory | The client signs the journey list and the plain data sheets; the owner signs the field-level inventory | Recommended |
| D-RD-396 | Process-review threshold | Three post-gate schema changes in one project, or two caused by the same discovery question | Recommended |
| D-RD-397 | Client review of sample data | Yes, as plain-language data sheets with example values for core objects and lists | Recommended |
| D-RD-398 | Granularity of the freeze | Per release: the first release is modelled and frozen completely before any UI; later releases add their own additive freeze | Recommended |
| D-RD-399 | Usability problem that needs data | Solve it in the UI and read layer first; if impossible, a change request in a weekly window | Recommended |
| D-RD-400 | Schema changes between the data freeze and the backend gate | An independent review approves; the owner sees every change in the gate summary. Owner approval starts at the backend gate | Recommended |
| D-RD-401 | Headless consumer tests during backend | Allowed: TypeScript consumer tests with no rendering and no styling, kept in the backend test suite | Recommended |
| D-RD-402 | What the client sees during the backend phase | A weekly evidence report, the data sheets, hosted API documentation with demo accounts, and a live replay of the journeys as API scenarios | Recommended |
| D-RD-403 | Static demo prototypes (AK-CORE.md 2.2 exception) | Removed for delivery. Before a contract is signed only the generic AK Default showcase may be shown, never project-specific screens | Recommended |
| D-RD-404 | Removal of superseded columns and endpoints | One reviewed clean-up window before go-live, then planned windows per release | Recommended |
| D-RD-405 | JSON extension columns | Only on entities named in the TRD, with validated keys and promotion to a real column by change request | Recommended |

## R2-26 — Follow-ups from the independent review and from owner choices

Answered 00:10Z-01:23Z. Research: Review RV2-03..08, RV2-11; owner choices in R2-20 and R2-21.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-406 | Staging deploy path on the production server | A restricted path: the agent only triggers a CI job; the job deploys with a separate operating-system user that sees the staging project only. No server shell, no access to production or backups | Recommended |
| D-RD-407 | Off-server database copy | Continuous: the write-ahead log is shipped encrypted to the free storage in the client's account, with the key kept off the server. Worst-case loss 15 minutes even if the server is lost | Recommended |
| D-RD-408 | Hosted agent runtime: conditions | Present in the kernel but off per project until it passes: isolation per session, no production credentials, registry tools only, the budget caps, and the same evaluations | Recommended |
| D-RD-409 | Real personal data without an agreement | AK-Core ships a ready data-processing agreement template. Before any real personal data the client signs it or signs a recorded written waiver | Recommended |
| D-RD-410 | What daily maintenance agents merge alone | Documentation links, formatting and generated indexes only, and only into the integration branch. Version bumps wait for an independent review and the 7-day quarantine | Recommended |
| D-RD-411 | Assistant memory lifetime | Entries expire 6 months after last use. A notice at the first save; sensitive data is not stored; evaluation cases are cleaned of names | Recommended |
| D-RD-412 | Preview feedback button | Works on the owner's password-protected preview server only and is disabled in the ZIP. Text is validated and length-limited, and the owner reviews it before agents see it | Recommended |
| D-RD-413 | Where round-2 additions land in the plan | Everything enters 1.0: all round-2 additions land inside 1.0 and the duration grows beyond 24 weeks. The new duration is calculated when the master plan is rewritten | **Owner's own choice** |
| D-RD-414 | Wording of AI-use disclosure to the client | Withdrawn by the owner rule in R2-27: client files carry no statement about AI, so the fixed clause is not written | **Owner's own choice** |
| D-RD-415 | Safeguards for personal AI subscriptions on client work | A mandatory checklist: training off with stored evidence, no secrets and no real personal data in sessions, a dated check of the vendor's terms at every plan or terms change, and a commercial account when a client contract requires it | Recommended |
| D-RD-416 | Entry conditions for a marketplace item | After an independent recorded review the item is pinned by version and content hash and added to the repository allowlist by CR; every update is reviewed again. Nothing installs itself in a governed session | Recommended |

## R2-27 — Owner message of 01:24Z: pull requests, payment gateways, client files, owner review, multi-project use, design

Answered 01:33Z-01:58Z. Research: Owner messages 2026-12-19 01:24Z and 01:28Z; GitHub, Claude Code and Codex documentation read 2026-12-19.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-417 | Owner rule: the main goal | AK-Core is a machine that finishes and closes many projects at very high speed while keeping quality and cleanliness. Every recommendation is judged against this goal | **Owner rule** |
| D-RD-418 | Owner rule: no mention of AI in client files | No client-facing file says that AI produces the work. Client files describe the value, the benefits and every detail precisely, without naming AI as the producer | **Owner rule** |
| D-RD-419 | Owner rule: agents handle pull requests | Agents read pull requests, review them and merge them into the owner's main branch. A solution with the best recommendation is required | **Owner rule** |
| D-RD-420 | Owner rule: payment gateways | The three most requested payment gateways are integrated ready in AK-Core. Narrowed by the owner on 2026-12-19 02:30Z (rule and card in R2-38): two gateways, Paymob and Kashier, are built and ready first; Stripe and Tap stay planned adapters that are built when a project needs them | **Owner rule** |
| D-RD-421 | Owner rule: owner review by exact brief | No time limit on work that waits for owner review. After the agents have reviewed and verified everything, they tell the owner exactly what to review; after the owner's OK the work continues normally | **Owner rule** |
| D-RD-422 | Owner rule: multi-project use | The way AK-Core is used with one, two, three and more projects, and the way improvements and updates reach them, must be designed | **Owner rule** |
| D-RD-423 | Who merges pull requests into main | Automatic merge under conditions: all required checks pass and the independent review by the other model passes. Protected paths and gates wait for the owner | Recommended |
| D-RD-424 | Who reviews a pull request before automatic merge | The other model, on GitHub: Codex reviews Claude's pull requests and Claude reviews Codex's. The verdict is a required check | Recommended |
| D-RD-425 | Identity of the agents on GitHub | A separate bot identity opens the pull requests, so the owner's approval is a real GitHub review and nobody approves their own work | Recommended |
| D-RD-426 | First three payment gateways with ready adapters | Changed by the owner's later rule in R2-38: Paymob and Kashier are the gateways built and working first. The earlier own choice was Stripe, Paymob and Tap; Stripe and Tap are decided in the follow-up card of R2-38. Every gateway stays behind one payment interface | **Owner's own choice** |
| D-RD-427 | Depth of each payment adapter | Provider-hosted checkout, signed and idempotent webhooks, refunds and sandbox conformance tests. Subscriptions for one gateway first | Recommended |
| D-RD-428 | Answer when the client asks directly how the work is produced | No mention in any file. If the client asks or their contract requires it, the owner gives a short truthful answer. An intake question asks whether the client's contract restricts development tools | Recommended |
| D-RD-429 | AI traces in the repository the client receives | Clean repository: commit messages without AI names, agent files not delivered. The provenance record stays internal with the owner | Recommended |
| D-RD-430 | Work while the owner's review is pending | Agents continue work that does not depend on the item under review and stop on work that depends on it | Recommended |
| D-RD-431 | Order in which a kernel update reaches the projects | An internal reference project first, then the least risky project, then the rest; each through a pull request with green checks | Recommended |
| D-RD-432 | Number of projects built at the same time | Two active builds at first; the limit rises while the speed and quality numbers stay green. The rest are in maintenance or waiting | Recommended |
| D-RD-433 | Isolation between client projects | Full isolation: separate repository, workspace, secrets and memory per project. Lessons cross only through the kernel after cleaning | Recommended |
| D-RD-434 | Following all projects from one place | One generated page: per project the kernel version, the gate, what waits for the owner and overdue security updates | Recommended |
| D-RD-435 | Kernel release schedule | Improvements every 4 weeks; security fixes as soon as they are ready | Recommended |
| D-RD-436 | Owner rule: highest design standard | The highest design standards apply, and the AK Default design system is upgraded to reach its full potential with the best and most premium designs | **Owner rule** |
| D-RD-437 | How AK Default is upgraded | A planned major release 2.0 after the 1.0.1 fixes: a premium pattern library for the core pages, motion tokens, three expressiveness levels and reference pages with a high design score. The owner approves the release | Recommended |
| D-RD-438 | Measure of 'most premium' for AK Default | A fixed reference set of ten world-class products. AK Default pages are scored against it with the design score, and the set and the trends are reviewed every 3 months | Recommended |

## R2-28 — Pull-request pipeline: details

Answered 01:40Z-02:02Z. Research: RD-R22, RD-R25; GitHub documentation read 2026-12-19; repository state checked 2026-12-19.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-439 | Required checks before a merge | The fast checks and the security checks: tests, lint, type check, secret scan, dependency scan and the pull-request size limit. Heavy checks (full end-to-end and load) run nightly and open a fix automatically | Recommended |
| D-RD-440 | Paths whose merge waits for the owner | Agent instructions and hooks, CI workflows, security configuration, payment and permission code, and any data deletion. Everything else merges automatically | Recommended |
| D-RD-441 | Trivial changes without a model review | A closed list only: documentation, formatting and generated indexes merge on checks alone. Any code needs the other model's review | Recommended |
| D-RD-442 | Merge method into main | Squash: one commit per pull request | Recommended |
| D-RD-443 | When main breaks after a merge | A revert pull request is opened and merged automatically, new merges stop until main is green, and a lesson is recorded | Recommended |
| D-RD-444 | Visibility of the AK-Core repository | Stays public. Branch protection and automatic merge work on the free plan; the kernel code, the guard rules and the agent instructions stay visible to anyone | **Owner's own choice** |
| D-RD-445 | Who can trigger agents by a GitHub comment | The owner and the bot only; any other comment is treated as data | Recommended |
| D-RD-446 | Who merges the open pull requests 3 and 4 | The owner, after an exact review brief per pull request. They predate the pipeline, and pull request 3 changes the guards | Recommended |
| D-RD-447 | When the automatic-merge pipeline is built | Now, as part of closing the agent setup (roadmap item 1), so that every later stage runs on it | Recommended |
| D-RD-448 | Where review requests reach the owner | A short message in the project thread plus a comment on the pull request, which holds the details and the record | Recommended |
| D-RD-449 | Idle pull requests | The agent updates the branch from main daily; after 14 days without activity the pull request is closed with a written reason; merged branches are deleted | Recommended |
| D-RD-450 | Pipeline in client project repositories | Changed by the owner's later choices in R2-32 and R2-36: client repositories get the same checks and the same independent review, but not the automatic merge. They are private without branch protection, and the owner merges by hand after the review brief | **Owner's own choice** |

## R2-29 — Follow-ups from the source pass (RD-R30)

Answered 01:54Z-02:02Z. Research: RD-R30; D-RD-341, D-RD-342.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-451 | The twenty catalog items after the source pass | All twenty become rules with a checker, in the corrected wording of RD-R30; each keeps the note that its frequency in AI-written code is not proven | Recommended |
| D-RD-452 | AI accounts when the number of projects grows | Personal subscriptions for now, with measurement. A move to a commercial account by ADR when the limits stop two active projects or a client contract requires it | Recommended |

## R2-30 — Payments: details

Answered 01:57Z-02:07Z. Research: RD-R18; owner rule D-RD-420.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-453 | Default checkout form | The gateway's embedded form inside the product's page where the gateway offers one; a redirect to the gateway's page otherwise. Card data never touches the product's server | Recommended |
| D-RD-454 | Who manages subscriptions | Plans, status and entitlements live in the kernel; the gateway charges and reports through webhooks, so a gateway can be replaced without rewriting the logic | Recommended |
| D-RD-455 | Local payment methods (wallets, instalments, cash vouchers) | Through the gateway's page by default, plus an optional pack of direct adapters for instalment (buy now, pay later) services, enabled per project by ADR | **Owner's own choice** |
| D-RD-456 | Manual payment (cash on delivery, bank transfer) | Ready in the base as a manual payment method confirmed by an admin; off until the project enables it | Recommended |
| D-RD-457 | Reconciliation with the gateway | A daily automatic job compares the gateway's report with the orders and alerts the admin on any difference | Recommended |
| D-RD-458 | Authority to refund | A dedicated permission with an amount limit; above the limit a second admin approves; every refund is in the audit log | Recommended |
| D-RD-459 | Failed subscription renewal | Gateway retries, notices to the customer and a 7-day grace period; then the service moves to the free plan or stops | Recommended |
| D-RD-460 | Invoices and taxes | A basic PDF invoice with sequential numbers and tax fields in the base; government e-invoicing is an optional pack by ADR | Recommended |
| D-RD-461 | Sandbox accounts for AK-Core | A sandbox account per gateway in the owner's name, with keys stored as CI secrets; a client's live keys exist only in the client's project | Recommended |
| D-RD-462 | Split payments between parties (marketplace) | An optional pack enabled by ADR; not in the base | Recommended |
| D-RD-463 | Gateways enabled per project | One primary gateway; a second as fallback or for another currency. Changed by the later answer in R2-39: the second gateway is switched on in the admin dashboard under the activation conditions, not by ADR | Recommended |
| D-RD-464 | Payment fraud protection | The gateway's risk tools and 3-D Secure, plus attempt limits, plus an additional rules engine for payment fraud in the kernel | **Owner's own choice** |
| D-RD-465 | Currencies | Amounts as integers in the smallest unit; one currency per order; a price list per currency when the project needs it | Recommended |

## R2-31 — Client files and the owner's review brief

Answered 01:59Z-02:12Z. Research: Owner rules D-RD-418 and D-RD-421.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-466 | How the proposal describes the way of working | The method and its guarantees: stages, independent reviews, automated checks and evidence, with no claim about the size or kind of the team | Recommended |
| D-RD-467 | Automatic check of client-file wording | A blocking check with a word list: a client file that names AI, an agent or a model as the producer is rejected before it leaves. The product's own features are exempt | Recommended |
| D-RD-468 | The in-product assistant in client files | Described by name as a product feature the client buys, with its full value. The rule covers who produces the work only | Recommended |
| D-RD-469 | Hidden file data (metadata) | Every PDF and document is cleaned of tool and author metadata; the owner's business name is set as the author | Recommended |
| D-RD-470 | When the client's team asks for the agent files | An optional package delivered on request and by the owner's decision; otherwise the repository stays clean | Recommended |
| D-RD-471 | Format of the review request to the owner | One screen: what changed in three lines, what was verified with evidence, three to seven points that need the owner's eyes, and the decision asked for | Recommended |
| D-RD-472 | Timing of review requests | Immediately for an item that blocks work; everything else in one daily digest at a fixed time | Recommended |
| D-RD-473 | Form of the owner's answer | A card with approve, change or reject; change and reject take a short note; the agent stores the answer as evidence | Recommended |
| D-RD-474 | Reminder when a review is late | A short reminder after one day and after three days; never an automatic approval; independent work continues | Recommended |
| D-RD-475 | Depth of the owner's review | The risk points the agents marked, plus a small random sample that tests the agents' judgement | Recommended |
| D-RD-476 | Periodic progress report for the client | Generated weekly from the project state, without development cost and without naming AI; the owner sends it | Recommended |

## R2-32 — Follow-ups to the public-repository choice

Answered 02:00Z-02:12Z. Research: D-RD-444; F-14, F-20; RD-VT-019.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-477 | Safeguards for the public AK-Core repository | Full set: workflows from forks need approval and get no secrets, secret scanning with push protection is on, agents run only for the owner and the bot, review agents never sign in with a personal account inside CI of the public repository, and a licence file reserves all rights | Recommended |
| D-RD-478 | Protection of private client repositories | Client repositories are private on the free plan, without GitHub branch protection. GitHub does not enforce the merge conditions there, so the automatic merge pipeline as designed for AK-Core does not run in client repositories | **Owner's own choice** |

## R2-33 — Many projects: the delivery machine

Answered 02:02Z-02:19Z. Research: Owner rules D-RD-417 and D-RD-422; RD-R23.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-479 | Order of projects when several clients wait | The owner ranks the projects; a project whose documents are approved starts before one that still waits for its client | Recommended |
| D-RD-480 | Agent quota between active projects | A weekly share per active project by priority, with 20% reserved for incidents and security | Recommended |
| D-RD-481 | When the quota runs out | The lowest-priority project pauses until the quota renews and the owner is told; the model is never downgraded | Recommended |
| D-RD-482 | A production incident while other projects are built | The incident or security hole takes priority at once from the reserve; builds pause if needed | Recommended |
| D-RD-483 | Maintenance work after launch | Periodic kernel updates, immediate security fixes and monitoring; any new feature goes through a change request | Recommended |
| D-RD-484 | Maximum lag behind the latest kernel | Security updates within 7 days; normal updates at most two releases behind, after which the project gets no new features | Recommended |
| D-RD-485 | An urgent kernel change needed by a project | A recorded patch in the project at once, the same change opened in the kernel, and the patch removed with the next release | Recommended |
| D-RD-486 | When a project feature moves into the kernel | When a second project needs it: it is cleaned and moved into the kernel as a pack | Recommended |
| D-RD-487 | Numbers that measure the machine | Five fixed numbers: projects closed per quarter, time from approval to production, owner hours per project, defects after launch and the rework ratio | Recommended |
| D-RD-488 | Accepting a new project | A capacity indicator on the portfolio page, from the owner's forecast hours and the agent quota; the decision stays with the owner | Recommended |
| D-RD-489 | Conditions for closing a project | A closing checklist with evidence: handover, end of hypercare, client acceptance, transfer of rights, lessons returned to the kernel, and access and keys withdrawn | Recommended |

## R2-34 — AK Default 2.0 and the design standard

Answered 02:05Z-02:23Z. Research: Owner rule D-RD-436; RD-R9, RD-R10.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-490 | Who picks the ten reference products | The author proposes fifteen from different fields with a reason each; the owner picks ten | Recommended |
| D-RD-491 | Character of AK Default 2.0 | Quiet premium: generous space, strong typography, few deliberate colours and precise motion; it takes any client theme easily | Recommended |
| D-RD-492 | Default motion level | Purposeful micro-interactions and smooth transitions, with three signature moments per product; cinematic effects on marketing pages only | Recommended |
| D-RD-493 | Dark mode | Light and dark from the start: every component and pattern is designed and checked in both | Recommended |
| D-RD-494 | Arabic and right-to-left support | First class: every component is checked right-to-left, and the Arabic typeface is tuned with the Latin one in size and line height | Recommended |
| D-RD-495 | Ready page patterns in 2.0 | Twelve core patterns: landing, pricing, sign-in, onboarding, dashboard, table, detail, form, settings, empty and error states, checkout and assistant chat | Recommended |
| D-RD-496 | Design score required of the reference pages | At least 90 of 100, and no loss in a blind comparison against the reference products | Recommended |
| D-RD-497 | Source of images and illustrations | One illustration style of AK Default's own, reviewed before publication, with a licence record; no repeated stock images | Recommended |
| D-RD-498 | Typefaces | Open-licence variable families, one Latin and one Arabic, self-hosted with the product | Recommended |
| D-RD-499 | Limits of a client theme on AK Default | Tokens only: colour, type, radius, spacing and motion level. A component's structure changes through a change request to AK Default | Recommended |
| D-RD-500 | Charts | Inside 2.0: chart tokens and one pinned library with checked colours and screen-reader support | Recommended |
| D-RD-501 | Moving projects from 1.x to 2.0 | A migration guide and automated transforms ship with 2.0; 1.x receives fixes for 6 months | Recommended |
| D-RD-502 | The owner's review of AK Default 2.0 | Three batches with exact points: foundations, then components, then patterns | Recommended |

## R2-35 — Follow-ups to the payments round

Answered 02:07Z-02:24Z. Research: D-RD-464.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-503 | Shape of the kernel fraud rules | A small declared rule list (attempt velocity, amount limits, country mismatch, block lists) that first only flags an order for review; automatic rejection is switched on per rule after its effect is measured | Recommended |

## R2-36 — Follow-ups to the unprotected client repositories

Answered 02:13Z-02:24Z. Research: D-RD-478; D-RD-450; F-20.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-504 | How changes reach main in a client repository without branch protection | The owner merges by hand in client repositories: the agents prepare the pull request, run the same checks and the other model's review, and write the review brief; nothing reaches main there without the owner | **Owner's own choice** |

## R2-37 — Follow-ups to the AK Default 2.0 round

Answered 02:23Z-02:38Z. Research: D-RD-496; D-RD-046.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-505 | Design score of AK Default 2.0 reference pages against the project thresholds | The key patterns (landing, pricing, onboarding) reach at least 92, the threshold D-RD-046 sets for key pages in projects; the other patterns reach at least 90; the blind comparison applies to all | Recommended |
| D-RD-506 | The ten reference products for the design standard | The balanced ten from a shortlist of fifteen: Linear, Stripe, Apple, Airbnb, Notion, Mercury, Revolut, Shopify admin, Tabby and Careem (the other five: Vercel, Ramp, Wise, Raycast, Duolingo). They cover marketing pages, product tools, dashboards, mobile, checkout and Arabic right-to-left. They are comparison references only: nothing is copied from them, and each is captured with dated screens when the reference set is built in the AK Default track | Recommended |

## R2-38 — Owner message of 02:30Z: first gateways, dashboard switches, status file, pull-request alerts

Answered 02:35Z-02:44Z. Research: Owner messages 2026-12-19 02:30Z; Kashier and Paymob developer documentation read 2026-12-19.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-507 | Owner rule: the first working gateways | Paymob and Kashier are the payment gateways that work first, because most of the owner's clients and projects use them | **Owner rule** |
| D-RD-508 | Owner rule: every feature switchable from the admin dashboard | Electronic payment and every other AK-Core feature can be switched on and off at any time, simply, from the admin dashboard, by the owner or by anyone given access | **Owner rule** |
| D-RD-509 | Owner rule: the gateway is chosen in the dashboard | The payment gateway a site uses is chosen in the admin dashboard, by the client or by the owner, who enters its settings there. Each gateway is fully ready and covers every detail | **Owner rule** |
| D-RD-510 | Owner rule: one status file per project | Every project, AK-Core included, has one status file that gathers everything: where the project stands against its main goal, what is left, and what waits for a decision or for anything else. An owner who returns after a long absence understands everything from this file alone | **Owner rule** |
| D-RD-511 | Owner rule: tell the owner about waiting pull requests | The owner is told when a pull request is open and waits for the owner's review, so that everything is merged quickly as it comes | **Owner rule** |
| D-RD-512 | Stripe and Tap after the new rule | Paymob and Kashier are built and verified first. Stripe and Tap stay planned adapters behind the same payment interface and are built when a project needs them | Recommended |
| D-RD-513 | Who may change the payment gateway in the dashboard | The owner, and client admins who hold a dedicated payments permission; the change asks for sign-in confirmation again and is written to the audit log | Recommended |
| D-RD-514 | Activation of a gateway | Keys are entered in the dashboard, stored encrypted and masked after saving. A gateway goes live only after a test payment and a received webhook succeed in test mode | Recommended |
| D-RD-515 | Changing the gateway while payments and subscriptions exist | New payments go to the new gateway. Running subscriptions and refunds stay on the old gateway, which remains connected for them until they end or are moved | Recommended |
| D-RD-516 | ADR for a gateway change | No ADR for choosing among the ready adapters: the dashboard change is written to the audit log and shown in the status file. An ADR is needed only to add a new adapter to the kernel | Recommended |
| D-RD-517 | Which features have a switch | Every optional module, pack and sub-feature has a switch. The base the product cannot run without (sign-in, permissions, audit log, settings) has no off switch; its optional sub-features do | Recommended |
| D-RD-518 | Modules a project did not ask for | A project ships the modules its documents ask for, each with a dashboard switch. A module that was not shipped is added by a change request and a release, and then appears in the dashboard | Recommended |
| D-RD-519 | Who may switch features | Two levels: the owner decides which features are available to a project; the client's admin, with a dedicated permission, switches the available ones on and off | Recommended |
| D-RD-520 | Data of a feature that is switched off | The data is kept and hidden; the feature's screens and API answer with a clear disabled state; switching on again restores everything. Deleting the data is a separate, explicit action | Recommended |
| D-RD-521 | Features that depend on each other | The dashboard shows what depends on a feature and refuses to switch it off while a dependent feature is on, with a clear message | Recommended |
| D-RD-522 | Switching off a feature with money or customer impact | The switch asks for confirmation and shows what is affected (open orders, running subscriptions). It applies to new operations only; running ones finish | Recommended |
| D-RD-523 | Name and place of the status file | `STATUS.md` in the repository root: one file, with the same name in every project and in AK-Core | Recommended |
| D-RD-524 | Who keeps the status file current | It is generated from the project's state records (stage, gates, tasks, open decisions, open pull requests) after every merge and every decision. It is never edited by hand, and a check fails when it is out of date. Until the generator exists, the agents update it at the end of every session | Recommended |
| D-RD-525 | Shape of the status file | One screen first: the goal, the current stage with percent done, what waits for the owner, what waits for the client, the next three steps, blockers and the date. Details by stage follow below | Recommended |
| D-RD-526 | Language of the status file | English in plain words inside the repository (the English-only rule stays). An Arabic summary is produced on request, outside the repository | Recommended |
| D-RD-527 | AK-Core's own status file | A first `STATUS.md` for AK-Core is written now from the existing state files and opened as a small pull request; it becomes generated when the `ak` tool exists | Recommended |
| D-RD-528 | Timing of pull-request alerts | Every pull request that waits for the owner is announced at once, in the project thread, with its review brief. Other review items stay in the daily digest | Recommended |

## R2-39 — Last details before the R&D closes: gateways at the same time, readers of the status file

Answered 02:46Z-02:49Z. Research: Follow-up to R2-38 (D-RD-463 against D-RD-516; D-RD-476 against D-RD-523).

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-529 | Payment gateways active at the same time | One primary gateway. A second gateway, as fallback or for another currency, is switched on in the dashboard under the same activation conditions (test payment and webhook first). No ADR | Recommended |
| D-RD-530 | Who reads the status file in client projects | It is an internal file for the owner and the agents. The client receives the weekly report that the owner sends, and the status file is removed from the delivered copy | Recommended |

IDs in this file: D-RD-280 to D-RD-530.
