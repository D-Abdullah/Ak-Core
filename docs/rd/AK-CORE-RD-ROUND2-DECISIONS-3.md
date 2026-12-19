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
the follow-up cards from the independent review (R2-26).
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

Research: RD-R21.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-294 | Default desktop technology | An installed web app when no native need exists; otherwise Electron around the Angular app. Confirmed by a spike before the ADR | Recommended |
| D-RD-295 | macOS signing | On the client's Apple account only. AK-Core itself verifies Windows and unsigned macOS builds | Recommended |
| D-RD-296 | iOS simulator in AK-Core | Simulator builds with every kernel release candidate and before gates; no Apple account needed | Recommended |
| D-RD-297 | Over-the-air updates | Fixes only (bugs, text, layout) on the same runtime version, staged 10, 50, 100 percent, with owner approval for production | Card posted, not answered yet (recommended option shown) |
| D-RD-298 | Runtime version | Computed by fingerprint from the native code | Card posted, not answered yet (recommended option shown) |
| D-RD-299 | Push notifications | Expo push service by default, with a ready direct adapter for FCM and APNs. Messages carry no personal data | Card posted, not answered yet (recommended option shown) |
| D-RD-300 | Offline level | Cached reads plus queued idempotent writes. Full sync is the Offline-First pack with its own estimate | Card posted, not answered yet (recommended option shown) |
| D-RD-301 | Support for old versions | The last two releases or 90 days, whichever is longer; a forced-update screen exists from the first version | Card posted, not answered yet (recommended option shown) |
| D-RD-302 | Windows distribution | Microsoft Store (MSIX) | Card posted, not answered yet (recommended option shown) |
| D-RD-303 | macOS distribution | Signed and notarised direct download with the application's own updater | Card posted, not answered yet (recommended option shown) |
| D-RD-304 | Real-device test per mobile release | A signed manual checklist on a low-end Android and an iPhone. A device farm only for wide-audience or hardware-dependent products | Card posted, not answered yet (recommended option shown) |
| D-RD-305 | In-app purchase library | A specialist provider's library behind the BillingPort interface, with entitlements on our server | Card posted, not answered yet (recommended option shown) |
| D-RD-306 | Desktop visual and accessibility checks | Linux on every commit; Windows and macOS on release candidates | Card posted, not answered yet (recommended option shown) |

## R2-19 — Multi-model work

Research: RD-R22.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-307 | Blocking review finding | Must cite a rule and carry evidence (failing test, repeatable command or specification text). Anything less is advice | Card posted, not answered yet (recommended option shown) |
| D-RD-308 | Task still open after three review rounds | That task stops and the wave continues; the owner receives a card with the open issues and options | Card posted, not answered yet (recommended option shown) |
| D-RD-309 | Codex weekly quota | 40 percent reserved for reviews; delegated build work uses the rest | Card posted, not answered yet (recommended option shown) |
| D-RD-310 | Anthropic outage | Pause. A simple script lets queued Codex reviews and tasks finish; no merges and no gates | Card posted, not answered yet (recommended option shown) |
| D-RD-311 | AI vendors and client code | Both Claude and Codex are allowed, with training on data switched off (evidence stored) and both named in the proposal | Card posted, not answered yet (recommended option shown) |
| D-RD-312 | Third agent in 1.0 | None unless the benchmark proves a gap that Claude and Codex do not cover. Changes the current plan through a CR | Card posted, not answered yet (recommended option shown) |
| D-RD-313 | Official Codex plugin inside Claude Code | Interactive sessions only; never in governed runs | Card posted, not answered yet (recommended option shown) |
| D-RD-314 | Isolation of the second vendor's agents | A separate operating-system user or a container that sees only the worktree | Card posted, not answered yet (recommended option shown) |
| D-RD-315 | Benchmark repetitions | Three runs per task | Card posted, not answered yet (recommended option shown) |
| D-RD-316 | Fast mode | Off in unattended runs; allowed in interactive work and, by exception, for the integrator on a critical path | Card posted, not answered yet (recommended option shown) |
| D-RD-317 | Same-family review when the second vendor is unavailable | Allowed for low and medium risk with the label same-family-fresh. High-risk changes wait or go to the owner | Card posted, not answered yet (recommended option shown) |

## R2-20 — Kernel updates and delivery speed

Research: RD-R23.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-318 | How client projects receive kernel updates | Zone-based pull: kernel code lives in the project; kernel paths are replaced whole, the scaffold is merged, one PR per release | Card posted, not answered yet (recommended option shown) |
| D-RD-319 | Update service after handover | Security fixes for 12 months are part of the handover; feature updates need a separate maintenance agreement | Card posted, not answered yet (recommended option shown) |
| D-RD-320 | Kernel scope before the first client project | A light 1.0: base, the 13 core modules, the interfaces and deployment. The rest is built when a project needs it. A plan change through a CR | Card posted, not answered yet (recommended option shown) |
| D-RD-321 | Headline speed metric | Time from request approval to production, split into work time and wait time | Card posted, not answered yet (recommended option shown) |
| D-RD-322 | Time to first deployment | 60 minutes in total and 15 minutes of owner time, measured at the core-kernel gate | Card posted, not answered yet (recommended option shown) |
| D-RD-323 | Editing kernel code inside a client project | No direct edits. Recorded patches or an explicit, approved `ak eject` are the only two ways | Card posted, not answered yet (recommended option shown) |
| D-RD-324 | Kernel versioning | One version number for the whole kernel | Card posted, not answered yet (recommended option shown) |
| D-RD-325 | Supported kernel versions | The current major version, plus security fixes for the previous one for 12 months | Card posted, not answered yet (recommended option shown) |
| D-RD-326 | Kernel maintenance time after 1.0 | A fixed 20 to 25 percent of time, reviewed every quarter | Card posted, not answered yet (recommended option shown) |
| D-RD-327 | Who merges kernel updates in a client repository | The owner under a maintenance agreement, otherwise the client's team. A human approves every update | Card posted, not answered yet (recommended option shown) |
| D-RD-328 | Proof that a kernel module works | Use in at least one real project (a client's or the owner's own product) that reached production | Card posted, not answered yet (recommended option shown) |
| D-RD-329 | Supported module combinations | The ready archetype combinations. Any other combination must pass every gate in its first project | Card posted, not answered yet (recommended option shown) |
| D-RD-330 | Kernel reuse by agents | A blocking gate: a reuse check in every task and lint that bans the forbidden APIs in CI | Card posted, not answered yet (recommended option shown) |
| D-RD-331 | How the client receives kernel code | The kernel code in the project repository plus a signed release bundle; updates work from the bundle without any server | Card posted, not answered yet (recommended option shown) |

## R2-21 — AI-native code and process

Research: RD-R24, RD-R25.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-332 | Deprecated APIs | Any new use fails CI; existing uses sit on a list that can only shrink | Card posted, not answered yet (recommended option shown) |
| D-RD-333 | Weak or default secrets | A CI check against the known weak-secret list, and the application refuses to start outside local development with a weak or short secret | Card posted, not answered yet (recommended option shown) |
| D-RD-334 | Similarity to open-source code | Licence check of dependencies at every release; code-similarity scan at release for Standard and Enterprise, with the report in the handover file | Card posted, not answered yet (recommended option shown) |
| D-RD-335 | Silent fallbacks and swallowed errors | Blocking lint in all code: every catch rethrows or returns a typed error; every fallback value needs a comment with the requirement ID | Card posted, not answered yet (recommended option shown) |
| D-RD-336 | Accessibility checker | Runs while the agent builds each component and page (at most three rounds) and again in CI | Card posted, not answered yet (recommended option shown) |
| D-RD-337 | Excess explanatory comments | Lint removes known patterns; the comment ratio is reported as a warning; reviewers delete 'what' comments and keep 'why' comments | Card posted, not answered yet (recommended option shown) |
| D-RD-338 | Webhook and payment code | Agents use the kernel components only. Custom code is banned by lint, and the conformance tests are a gate condition | Card posted, not answered yet (recommended option shown) |
| D-RD-339 | Infrastructure and deployment files | Agents change values in kernel templates only and propose the change as a PR with a policy check; a human applies it | Card posted, not answered yet (recommended option shown) |
| D-RD-340 | Provenance of AI-written code | Commit trailers (agent, model, task ID), a per-cycle defect report by origin, and an AI-use record per release for the client | Card posted, not answered yet (recommended option shown) |
| D-RD-341 | Twenty catalog items without a confirmed source | Adopted now as engineering rules with one checker each (time zones, money rounding, RTL and others); no extra research | Card posted, not answered yet (recommended option shown) |
| D-RD-342 | AI accounts for client work | Commercial accounts (team, enterprise or API) for client work; personal subscriptions for internal experiments. Needs confirmation against the vendors' terms | Card posted, not answered yet (recommended option shown) |
| D-RD-343 | Telling the client about AI use | Always: a short 'how we use AI' paragraph in every proposal | Card posted, not answered yet (recommended option shown) |
| D-RD-344 | Source of MCP servers, skills and plugins | The repository allowlist only, pinned by version and content hash. No marketplace in governed sessions; updates by CR | Card posted, not answered yet (recommended option shown) |
| D-RD-345 | AI agents in CI for client projects | Allowed on events from collaborators only, with a read-only token and no secrets in the job | Card posted, not answered yet (recommended option shown) |
| D-RD-346 | Limit on work waiting for owner review | No new wave starts while the waiting work exceeds 4 hours of owner time | Card posted, not answered yet (recommended option shown) |
| D-RD-347 | Retention of run logs, reviews and evidence | Warranty period plus 3 years, and at least 5 years | Card posted, not answered yet (recommended option shown) |
| D-RD-348 | Upgrading agent tools and models | Pinned per project. Upgrade by CR after the benchmark passes on a trial copy; security fixes use a fast path | Card posted, not answered yet (recommended option shown) |

## R2-22 — Self-learning

Research: RD-R26.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-349 | Owner rule: self-learning | AK-Core must learn from itself. A mistake made once must not happen again: lessons become rules and checks, using the best current practice | **Owner rule** |
| D-RD-350 | Who adds or changes a rule or check | Agents propose. Additions and tightening enter after an independent review; loosening or deletion needs the owner | Card posted, not answered yet (recommended option shown) |
| D-RD-351 | New checks without owner approval | Tests, evaluation cases and warnings enter after a Codex review. Blocking checks and hooks wait for the owner at the end of the stage | Card posted, not answered yet (recommended option shown) |
| D-RD-352 | When a mistake earns a permanent check | At the first occurrence for security, data, money and privacy; at the second occurrence for everything else | Card posted, not answered yet (recommended option shown) |
| D-RD-353 | Where lessons live | One file per lesson in the repository (mistake, cause, check, evidence) with the check in code. The register is searched, never loaded automatically | Card posted, not answered yet (recommended option shown) |
| D-RD-354 | Size of always-loaded instruction files | AGENTS.md and CLAUDE.md together stay within 200 lines, checked in CI | Card posted, not answered yet (recommended option shown) |
| D-RD-355 | Ageing of text rules | Every text rule has a review date after 90 days: it becomes a check, is renewed with a reason, or is deleted | Card posted, not answered yet (recommended option shown) |
| D-RD-356 | Repeat-mistake target | Zero repeats for any class of mistake that has a working check; a repeat is an incident with an analysis. Text-only classes are tracked as a rate | Card posted, not answered yet (recommended option shown) |
| D-RD-357 | Lessons from client projects back to the kernel | At once, after cleaning: a general pattern and a synthetic example with no client data, then a CR, a Codex review and owner approval | Card posted, not answered yet (recommended option shown) |
| D-RD-358 | Automatic memory of AI tools | Off in project settings. All learning passes through the repository | Card posted, not answered yet (recommended option shown) |
| D-RD-359 | How a new check starts | A warning for one cycle, then blocking if there were no false alarms. Dangerous classes block at once | Card posted, not answered yet (recommended option shown) |
| D-RD-360 | Agent regression test | A small set (about 20 tasks, three runs) on any change to instructions, hooks or skills; the full set on a model upgrade | Card posted, not answered yet (recommended option shown) |
| D-RD-361 | Mistake analysis | The orchestrator writes it from the logs, Codex reviews the cause and the chosen check, and the owner receives one line and decides only the reserved items | Card posted, not answered yet (recommended option shown) |
| D-RD-362 | What human developers get from the loop | The same checks with explaining messages, a lesson digest every cycle, and onboarding built on the top 20 lessons | Card posted, not answered yet (recommended option shown) |
| D-RD-363 | A check silent for six months | It must pass a self-test that proves it still works, then moves to the nightly run. Deletion needs the owner | Card posted, not answered yet (recommended option shown) |

## R2-23 — Repository structure and documentation

Research: RD-R27.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-364 | Owner rule: structure for agents and people | The repository structure and file contents must be reviewed and improved so that AI agents and human developers of every level, alone or in mixed teams, find everything clear and of the highest quality | **Owner rule** |
| D-RD-365 | Large specification files | AK-CORE.md is split by Part under docs/spec/core and leaves a short index under the same name; the other specification files move to docs/spec | Card posted, not answered yet (recommended option shown) |
| D-RD-366 | When the restructuring happens | In two steps: additions without moves now (indexes and READMEs), and the moves in AK0 before AK-SPEC is signed | Card posted, not answered yet (recommended option shown) |
| D-RD-367 | Name of the entry file | README.md everywhere. Needs a CR because the specification decided lower-case readme.md | Card posted, not answered yet (recommended option shown) |
| D-RD-368 | Root folders | At most nine: agent assets under one folder and governance under `governance` | Card posted, not answered yet (recommended option shown) |
| D-RD-369 | Research files | docs/research with a generated index and an item register; `ak init` removes them from client projects | Card posted, not answered yet (recommended option shown) |
| D-RD-370 | Nested instruction files | Two levels: the root, plus a generated pair (AGENTS.md and a one-line CLAUDE.md that imports it) per app and per library group. About ten files | Card posted, not answered yet (recommended option shown) |
| D-RD-371 | README per library | A generated fixed template with mandatory sections (purpose, API, commands, configuration, events, permissions, status), at most 300 lines, checked automatically | Card posted, not answered yet (recommended option shown) |
| D-RD-372 | Generated documentation site | After 1.0; a generated docs/INDEX.md from now | Card posted, not answered yet (recommended option shown) |
| D-RD-373 | File size limits | Blocking limits with a recorded exception list: 500 lines or 40 KB for a document, 400 lines for a code file | Card posted, not answered yet (recommended option shown) |
| D-RD-374 | Seeing a module as one thing | The current split by platform stays; a page per module gathers its parts, with a type tag and CODEOWNERS by tag | Card posted, not answered yet (recommended option shown) |
| D-RD-375 | Skill copies in tool folders | Generated copies of the enabled set only, marked as generated and checked for drift | Card posted, not answered yet (recommended option shown) |
| D-RD-376 | Evidence storage | An index in git; raw logs above 100 KB are compressed in git | Card posted, not answered yet (recommended option shown) |
| D-RD-377 | Generators | The basic generators (module, adr, readme) arrive in AK3-AK4; the full set at T9.2 | Card posted, not answered yet (recommended option shown) |

## R2-24 — Developer experience and onboarding

Research: RD-R28.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-378 | Onboarding target | Setup in 30 minutes or less and a first merged change on day one | Card posted, not answered yet (recommended option shown) |
| D-RD-379 | Dev container | Shipped and recommended; native setup is also supported and checked by `ak doctor` | Card posted, not answered yet (recommended option shown) |
| D-RD-380 | Operating systems for developers | Linux native; macOS native or container; Windows through WSL2 or the dev container only | Card posted, not answered yet (recommended option shown) |
| D-RD-381 | What a beginner may merge | Fast-lane and project-zone changes after one approval from a mid-level or senior developer; never protected areas | Card posted, not answered yet (recommended option shown) |
| D-RD-382 | Comprehension check before merge | Three written answers in the PR for AI-assisted changes, plus a spoken sample by a senior on a share of changes | Card posted, not answered yet (recommended option shown) |
| D-RD-383 | Developer documents in 1.0 | Tour, first-day path, recipes and glossary in 1.0; first-week path and deeper guides after 1.0 | Card posted, not answered yet (recommended option shown) |
| D-RD-384 | Language of developer documents | English only, with a plain-English lint | Card posted, not answered yet (recommended option shown) |
| D-RD-385 | AI usage rules by level | Graded: everyone may ask; beginners do it by hand the first time and explain back; mid-level and senior delegate scoped tasks; only seniors and the owner start unattended runs or change agent configuration | Card posted, not answered yet (recommended option shown) |
| D-RD-386 | Reach of the `ak` command | Covers daily work (setup, dev, test, check, g, explain, next) and wraps the underlying tools, which stay usable | Card posted, not answered yet (recommended option shown) |
| D-RD-387 | Guard messages | A mandatory four-part form (what, why, fix, link) with a stable code, a page per code and a test of the form | Card posted, not answered yet (recommended option shown) |
| D-RD-388 | Pull-request size | Warn at 400 changed lines and block at 800, not counting generated files, unless a code owner allows it. Amends the earlier 'label above 1000' decision | Card posted, not answered yet (recommended option shown) |
| D-RD-389 | When team rules switch on | A team mode the owner enables when the second human joins; solo mode is the default | Card posted, not answered yet (recommended option shown) |
| D-RD-390 | Measuring developer experience | Automatic timers and a friction log always; a short quarterly survey only from three humans up | Card posted, not answered yet (recommended option shown) |
| D-RD-391 | Proof that the client's developers can run the product | A clean-machine test by a receiving developer plus a guaranteed agent-free mode; the kernel is delivered as a frozen snapshot, with updates as a separate service | Card posted, not answered yet (recommended option shown) |

## R2-25 — Backend complete before UI: details

Research: RD-R29.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-392 | Depth of the text screen inventory | Field level for every screen: data elements, actions, filters, sorts, states, permissions, notifications and metrics | Card posted, not answered yet (recommended option shown) |
| D-RD-393 | Read layer (BFF) after the freeze | Outside the hard freeze: it may change with tests and an independent review; the core contract and tables stay frozen | Card posted, not answered yet (recommended option shown) |
| D-RD-394 | Meaning of 'additive' | Strict: a new table, a new nullable or defaulted column, a new index, a new view. New or tightened constraints, changed defaults and changed meaning are not additive | Card posted, not answered yet (recommended option shown) |
| D-RD-395 | Who signs the screen inventory | The client signs the journey list and the plain data sheets; the owner signs the field-level inventory | Card posted, not answered yet (recommended option shown) |
| D-RD-396 | Process-review threshold | Three post-gate schema changes in one project, or two caused by the same discovery question | Card posted, not answered yet (recommended option shown) |
| D-RD-397 | Client review of sample data | Yes, as plain-language data sheets with example values for core objects and lists | Card posted, not answered yet (recommended option shown) |
| D-RD-398 | Granularity of the freeze | Per release: the first release is modelled and frozen completely before any UI; later releases add their own additive freeze | Card posted, not answered yet (recommended option shown) |
| D-RD-399 | Usability problem that needs data | Solve it in the UI and read layer first; if impossible, a change request in a weekly window | Card posted, not answered yet (recommended option shown) |
| D-RD-400 | Schema changes between the data freeze and the backend gate | An independent review approves; the owner sees every change in the gate summary. Owner approval starts at the backend gate | Card posted, not answered yet (recommended option shown) |
| D-RD-401 | Headless consumer tests during backend | Allowed: TypeScript consumer tests with no rendering and no styling, kept in the backend test suite | Card posted, not answered yet (recommended option shown) |
| D-RD-402 | What the client sees during the backend phase | A weekly evidence report, the data sheets, hosted API documentation with demo accounts, and a live replay of the journeys as API scenarios | Card posted, not answered yet (recommended option shown) |
| D-RD-403 | Static demo prototypes (AK-CORE.md 2.2 exception) | Removed for delivery. Before a contract is signed only the generic AK Default showcase may be shown, never project-specific screens | Card posted, not answered yet (recommended option shown) |
| D-RD-404 | Removal of superseded columns and endpoints | One reviewed clean-up window before go-live, then planned windows per release | Card posted, not answered yet (recommended option shown) |
| D-RD-405 | JSON extension columns | Only on entities named in the TRD, with validated keys and promotion to a real column by change request | Card posted, not answered yet (recommended option shown) |

## R2-26 — Follow-ups from the independent review

Research: Review RV2-03..08, RV2-11.

| ID | Topic | Decision | Choice |
|---|---|---|---|
| D-RD-406 | Staging deploy path on the production server | A restricted path: the agent only triggers a CI job; the job deploys with a separate operating-system user that sees the staging project only. No server shell, no access to production or backups | Card posted, not answered yet (recommended option shown) |
| D-RD-407 | Off-server database copy | Continuous: the write-ahead log is shipped encrypted to the free storage in the client's account, with the key kept off the server. Worst-case loss 15 minutes even if the server is lost | Card posted, not answered yet (recommended option shown) |
| D-RD-408 | Hosted agent runtime: conditions | Present in the kernel but off per project until it passes: isolation per session, no production credentials, registry tools only, the budget caps, and the same evaluations | Card posted, not answered yet (recommended option shown) |
| D-RD-409 | Real personal data without an agreement | AK-Core ships a ready data-processing agreement template. Before any real personal data the client signs it or signs a recorded written waiver | Card posted, not answered yet (recommended option shown) |
| D-RD-410 | What daily maintenance agents merge alone | Documentation links, formatting and generated indexes only, and only into the integration branch. Version bumps wait for an independent review and the 7-day quarantine | Card posted, not answered yet (recommended option shown) |
| D-RD-411 | Assistant memory lifetime | Entries expire 6 months after last use. A notice at the first save; sensitive data is not stored; evaluation cases are cleaned of names | Card posted, not answered yet (recommended option shown) |
| D-RD-412 | Preview feedback button | Works on the owner's password-protected preview server only and is disabled in the ZIP. Text is validated and length-limited, and the owner reviews it before agents see it | Card posted, not answered yet (recommended option shown) |

IDs in this file: D-RD-280 to D-RD-412.
