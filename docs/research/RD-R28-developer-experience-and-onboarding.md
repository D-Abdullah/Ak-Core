# RD-R28 — Developer experience and onboarding for mixed-skill teams working with AI agents

- **Date:** 2026-12-18
- **Status:** `RESEARCH (non-normative)`
- **ID prefix:** `RD-DXP-001` to `RD-DXP-084`
- **Owner's requirement (translated):** "It must be easy for the AI, and also for programmers to understand and work with, whether beginners, mid-level or experienced, alone or as a team with beginners, mid-levels and seniors together. Everything clear at the highest quality."

## Scope

Developer experience (DX) for the humans who work inside AK-Core and inside products built from it: a beginner, a mid-level developer and a senior, each working alone or together, with AI agents in the loop. The catalog covers time to first contribution, golden paths, documentation levels, guard feedback, working with AI by skill level, review culture, permissions by level, cognitive load, DX measurement and handover to a client's own developers.

Out of scope, because earlier catalogs cover them: agent-side problems (RD-R4, R5, R24, R25), clean-code rules (RD-R3), delivery speed and reuse (RD-R23), unattended operation (RD-R13). This catalog builds on RD-AIW-133 to 136, 146, 152, 181 and 247 to 253 and does not repeat them.

## Method

1. Grep of the AK-Core specification for existing coverage (`AK-CORE.md`, `AK-CORE-SRS.md`, `docs/research/AK-CORE-RD.md`, `AGENTS.md`) and of RD-R1 to R25 for duplicates. No file was read in full.
2. Web research inside the budget: **18 of 18 WebSearch calls** and **8 of 8 WebFetch calls** used.
3. Each item was written from the opened sources first, then from search hits, then from the author's own knowledge, with a label.

Coverage tags in the "AK-Core" field: **Covered** (the spec already says it), **Partial** (an outline or a related rule exists), **Gap** (no match found by grep).

## Limitations (honest)

- The search tool returned titles and URLs only, with no text snippets. So every source that was not one of the 8 opened pages is labelled `PARTIALLY_VERIFIED` at best: the page exists and its title matches, but the text was not read. Numbers attached to such sources are **recalled from memory** and are marked "recalled"; confirm them before quoting.
- Opened and read (8): S1 to S8. These carry the `VERIFIED` label.
- The DORA 2025 page names its seven AI capabilities only in an image, so they are not listed here; the full report (S39) was not opened.
- The DX onboarding figures (S4) come from a vendor with a commercial interest, cover six enterprises, and show correlation, not cause.
- The Anthropic study (S1) and the "explanation gate" paper (S7) are small (n=52, n=78) and short-term. S7 was read at abstract level only.
- No source was found, within budget, that measures onboarding in a governed template with agents. The thresholds proposed here (minutes, line counts, quotas) are engineering judgment, labelled `UNVERIFIED`, and should be tuned on the first projects.
- AK-Core coverage was judged by keyword grep, so a "Gap" tag means "no match found", not proof of absence.

## Label counts

| Label | Items |
|---|---|
| VERIFIED | 22 |
| PARTIALLY_VERIFIED | 20 |
| UNVERIFIED | 42 |
| **Total** | **84** |

---

## A. Time to first contribution (RD-DXP-001 to 010)

#### RD-DXP-001 — Setup takes hours or days, not minutes
- **Problem:** A newcomer installs Node, pnpm, Docker, the database, the cache, mobile tools and agent tools by hand from a long list. Each step can fail in its own way.
- **Why it matters:** The first day is the most expensive day. A slow or broken setup tells the newcomer that the project is fragile, and it costs a senior's time to help.
- **Remedy (2026):** One command from a fresh clone to a running stack with green tests. It pins the toolchain, starts services in containers, runs migrations, loads seed data and ends with a health summary. Target: 30 minutes or less on a normal connection.
- **AK-Core:** **Partial.** `ak doctor` verifies and "prints the fix" (`AK-CORE.md` line 2478), but no single setup command is specified. Add `ak setup` (idempotent, safe to re-run) that calls `ak doctor` first and last.
- **Source:** S22, S23 (title only). **PARTIALLY_VERIFIED**

#### RD-DXP-002 — No dev container, so "works on my machine" returns
- **Problem:** Without a container definition, every human machine differs in OS packages, Node build tools and service versions.
- **Why it matters:** Environment drift is the classic cause of setup failures and of bugs that only one person can reproduce.
- **Remedy (2026):** A committed `devcontainer.json` with pinned image digest, pinned features and a post-create step that runs the setup command. The same image runs in CI, so local and CI agree.
- **AK-Core:** **Gap.** No mention of dev containers in `AK-CORE.md`, the SRS or the RD document. Generate `.devcontainer/` in the template; `ak doctor` reports whether it runs inside or outside the container. See owner question Q2.
- **Source:** S22 (Microsoft ISE blog, 2024-04-26, title only), S42. **PARTIALLY_VERIFIED**

#### RD-DXP-003 — The reference machine is Linux only
- **Problem:** `AK-CORE.md` defines one reference machine: Linux x86_64, 8+ cores, 32 GB RAM. Human team members often use macOS (Apple silicon) or Windows.
- **Why it matters:** Shell hooks, file watching, path case and line endings behave differently per OS. A hire on Windows may lose days, or quietly work without the guards.
- **Remedy (2026):** State the supported matrix. Practical choice: Linux native, macOS native or container, Windows only through WSL2 or the dev container. Add `.gitattributes` for line endings and a case-collision check.
- **AK-Core:** **Gap.** Add a human-machine support matrix to `docs/COMPATIBILITY.md` and an `ak doctor` check that names an unsupported setup with the fix. See owner question Q3.
- **Source:** `AK-CORE.md` line 2478 (grep); practice from own knowledge. **UNVERIFIED**

#### RD-DXP-004 — `ak doctor` is written for the owner, not for a newcomer
- **Problem:** Doctor checks agent settings, MCP pins and hook protection. A beginner needs a shorter answer: "Can I start coding? If not, what one thing do I do next?"
- **Why it matters:** A long list of failures with internal terms is read as noise. The newcomer asks a senior instead, and the tool loses its value.
- **Remedy (2026):** Profiles (`ak doctor --profile human`), results grouped as "blocks you now / fix soon / information", one fix command per failure, a stable code per check and an `--fix` mode for safe fixes.
- **AK-Core:** **Partial.** Doctor exists; the RD outline names a "human profile" installer. Add profiles and the three-level grouping. Include the join steps from RD-AIW-146 and 152 (trust dialog, hooks active) as checks.
- **Source:** `AK-CORE.md` lines 2423, 2478; `AK-CORE-RD.md` section 12 (grep). **UNVERIFIED**

#### RD-DXP-005 — Empty database on first run
- **Problem:** The app starts, but there are no users, roles or records. The newcomer cannot see a single screen in a realistic state.
- **Why it matters:** People learn a system by using it. An empty system hides flows, permissions and edge cases.
- **Remedy (2026):** Seed data loads in setup: one account per role with documented local credentials, plus the demo dataset. One command resets to a known state.
- **AK-Core:** **Covered** for data (`AK-CORE.md` lines 1328, 1970: reference data, demo generator, deterministic seeds). **Gap** for the newcomer view: add `ak db reset` and a "local accounts" table in the tour (local only, never real secrets).
- **Source:** `AK-CORE.md` (grep). **UNVERIFIED**

#### RD-DXP-006 — The same setup failures repeat for every new person
- **Problem:** Wrong Node or pnpm version, Docker not running, port already used, missing environment file, migrations not applied, file-watch limit, low disk, proxy or certificate trouble, stale `node_modules` after a branch switch.
- **Why it matters:** Each one costs 15 to 90 minutes and one interruption of a senior. They are known in advance and cheap to detect.
- **Remedy (2026):** Remove them by design: pinned runtime (`packageManager` field, engine-strict), services on configurable ports with a clash check, auto-run of pending migrations in local, and a doctor check for each known failure.
- **AK-Core:** **Partial.** Pinning is a core rule. Add a "top setup failures" table to `ak doctor`, each with a code, and keep it fed from friction logs (RD-DXP-078).
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-DXP-007 — Environment variables fail late and silently
- **Problem:** A missing or malformed variable shows up as an unrelated runtime error deep in a module.
- **Why it matters:** Beginners cannot connect "connection refused" to "you did not set the cache URL". It is also a common production incident cause.
- **Remedy (2026):** One typed environment schema, validated at start. The error names the variable, the expected form and where to set it. Local needs no secrets: safe defaults ship in a committed example file.
- **AK-Core:** **Partial.** Zod contracts and the "never read `.env*`" rule exist. Add: local start works with zero secret input; the validation message follows the guard message standard (RD-DXP-032).
- **Source:** S5 (cause, invalid value, requirement). **VERIFIED** for the message rule; the schema practice is own knowledge.

#### RD-DXP-008 — Everyone installs everything
- **Problem:** A backend beginner is asked to install the mobile toolchain, browsers for end-to-end tests and all agent tools before writing one line.
- **Why it matters:** Mobile tooling is the heaviest and most fragile part of a full-stack setup. It delays people who do not need it.
- **Remedy (2026):** Setup profiles by role: `backend`, `web`, `mobile`, `full`. Each profile installs and checks only what it needs. The default is the smallest useful one.
- **AK-Core:** **Gap.** Add `ak setup --profile <role>`; doctor checks follow the profile.
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-DXP-009 — Nobody notices when onboarding breaks
- **Problem:** The setup path is used only when someone joins. Between joins it rots: a pin changes, a script moves, a document goes stale.
- **Why it matters:** The failure is found by the next newcomer, on day one, at the worst moment.
- **Remedy (2026):** A scheduled "cold start" CI job: fresh container, fresh clone, run the setup command, run the first-day recipe, record the time. A failure or a time above the budget opens an issue.
- **AK-Core:** **Gap.** Add the job to the CI template and record the time as a DX metric (RD-DXP-076).
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-DXP-010 — No planned first task
- **Problem:** After setup the newcomer waits for work, or gets a task that is too large.
- **Why it matters:** DX reports time to the 10th pull request as a ramp-up metric: 91 days for new hires who did not use AI and 49 days for daily AI users, across six enterprises (vendor data, correlation only). Early small merges are the lever.
- **Remedy (2026):** A small pool of starter tasks kept ready (real, low risk, each touching one module), and a first merged change on day one through the fast lane.
- **AK-Core:** **Partial.** RD section 12 says "ship one fast-lane fix with review" in the first week. Tighten to day one and keep a `starter` label with at least three open tasks while a team is active.
- **Source:** S4 (updated 2025-09-10). **VERIFIED**

## B. Golden paths and paved roads (RD-DXP-011 to 018)

#### RD-DXP-011 — Common changes have no generator
- **Problem:** "Add an endpoint" touches contract, controller, use case, permission, test and API client. Done by hand, a beginner misses two of them.
- **Why it matters:** Hand-made structure drifts, and review time goes to structure instead of logic.
- **Remedy (2026):** Generators for the ten most frequent changes, each with `--dry-run` that lists the files first, and output that already passes lint and has a failing test to fill in.
- **AK-Core:** **Partial.** `nx-ak` has `module, entity, page, skill, adr, rfc, prune, rename` (`AK-CORE.md` line 347). Add `endpoint`, `job`, `migration`, `permission`, `event`, `test`. Confirm current Nx generator options through Context7 when building.
- **Source:** `AK-CORE.md` (grep); S11 (golden paths, title only). **PARTIALLY_VERIFIED**

#### RD-DXP-012 — No task recipes
- **Problem:** A generator creates files but does not say what to do next, what to check or what "done" means.
- **Why it matters:** The space between "files exist" and "merged" is where beginners get stuck and agents invent steps.
- **Remedy (2026):** One recipe per common task, on one page: when to use it, the command, the steps, the checks, the usual mistakes, the expected diff size and a link to a finished example.
- **AK-Core:** **Gap.** Ship `docs/recipes/` with at least: add an endpoint, add a page, add a module, add a migration, add a background job, add a permission, add a test, fix a failing guard. See owner question Q6.
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-DXP-013 — No single reference module to copy
- **Problem:** Newcomers and agents copy whatever module they opened first, including its old patterns.
- **Why it matters:** Copying is the main way conventions spread. One bad exemplar becomes ten.
- **Remedy (2026):** Name one small "reference module" that shows every convention, keep it at the highest quality bar, and link every recipe to it. Mark legacy patterns with a lint rule so they are not copied.
- **AK-Core:** **Gap.** Choose the reference module at the kernel-core gate; add a `do-not-copy` marker that generators and reviewers respect.
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-DXP-014 — A golden path that is forced gets bypassed; one that is optional gets ignored
- **Problem:** Teams either mandate the paved road with no exit, or publish it as advice.
- **Why it matters:** Spotify reports that its golden paths and developer portal reached very high voluntary adoption and cut onboarding time measured as time to the tenth pull request (recalled: from over 60 days to about 20).
- **Remedy (2026):** The paved road is the default and the cheapest way. Leaving it is allowed, but costs an ADR and a review. Nobody needs permission to stay on it.
- **AK-Core:** **Partial.** RD-R7 already proposes a Golden Path ADR pack and deviation by change request. Add the developer-facing sentence to the tour: "Use the recipe. If it does not fit, write an ADR."
- **Source:** S11, S12 (titles only; figures recalled). **PARTIALLY_VERIFIED**

#### RD-DXP-015 — Generators drift from the conventions they should teach
- **Problem:** Rules change, the generator templates do not. New code starts out wrong.
- **Why it matters:** The newcomer's first lint failure is caused by the project's own tool. Trust in the paved road drops at once.
- **Remedy (2026):** CI runs every generator into a scratch workspace, then lint, type check and tests. A rule change that breaks generated output fails the same pull request.
- **AK-Core:** **Gap.** Add a "generator conformance" job to the workspace gate.
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-DXP-016 — Two sets of instructions: one for agents, one for humans
- **Problem:** Skills and `AGENTS.md` tell agents how to add an endpoint. A separate human guide says something slightly different.
- **Why it matters:** Two truths diverge. Humans then cannot predict or review what the agent does, and the reverse.
- **Remedy (2026):** One recipe file per task is the single source. The agent skill points to it, and the human guide is the same file. A recipe that an agent can follow from a cold start is also a good beginner recipe.
- **AK-Core:** **Gap.** Rule: a workflow skill that implements a task links to `docs/recipes/<task>.md` and holds no duplicate steps; a validator checks the link.
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-DXP-017 — One guide for three skill levels serves none of them
- **Problem:** Beginners need exact commands. Seniors need the constraints and the reasons, and skip step lists.
- **Why it matters:** A text aimed at the average reader is too thin for a beginner and too slow for a senior.
- **Remedy (2026):** Same page, three depths: a short "what and why" at the top (senior), a checklist (mid-level), then the full step-by-step with commands and expected output (beginner), with links to the ADRs.
- **AK-Core:** **Gap.** Make this the fixed recipe template. The Google guidance on long messages also recommends progressive disclosure or links to expanded documentation.
- **Source:** S5 (progressive disclosure). **VERIFIED** for the principle; the three-depth layout is own design.

#### RD-DXP-018 — "Where does this code go?"
- **Problem:** The layer and module rules are spread over several spec parts. A newcomer guesses, and the boundary lint fails with a rule name.
- **Why it matters:** Placement mistakes are the most common beginner architecture error and the most common agent one.
- **Remedy (2026):** A one-page placement table: "If you are writing X, it goes in Y, and it may import Z." The boundary lint message links to that table.
- **AK-Core:** **Partial.** Boundaries are enforced with the free Nx module-boundary rule plus review by ADR (owner decision recorded in the coordinator session). Add the table and the link in the lint message.
- **Source:** Own knowledge. **UNVERIFIED**

## C. Documentation levels (RD-DXP-019 to 030)

#### RD-DXP-019 — No 10-minute tour
- **Problem:** The entry points are a map (`readme.md`) and a 3,473-line normative file (`AK-CORE.md`).
- **Why it matters:** A newcomer who cannot form a mental picture in ten minutes will not read the rest.
- **Remedy (2026):** `docs/tour.md`, readable in ten minutes: what this is, one diagram, the five folders that matter, how to run it, how one change travels from task to merge, where to ask.
- **AK-Core:** **Gap.** D-RD-067 keeps team onboarding at "outline only". The tour is small and should ship in 1.0. See owner question Q6.
- **Source:** `AK-CORE-RD.md` D-RD-067 (grep). **UNVERIFIED**

#### RD-DXP-020 — No first-day path
- **Problem:** Day one has no script, so its quality depends on who is free to help.
- **Why it matters:** A solo owner cannot spend a day per hire. A written path makes day one repeatable.
- **Remedy (2026):** A checklist with an end state: setup done, tour read, app used with each seeded role, one recipe followed, one small change merged, friction log started.
- **AK-Core:** **Partial** (RD section 12, "First week" row). Split it into first day and first week, each with a checkable end state.
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-DXP-021 — No first-week path
- **Problem:** After the first merge, learning becomes random.
- **Why it matters:** By the end of week one a developer should be able to work on a normal task without help, and should have seen one review from each side.
- **Remedy (2026):** Week-one goals: read one module end to end, add one endpoint with tests, give one review, watch one gate being prepared, pass one explain-back, attend one architecture walk.
- **AK-Core:** **Gap.** Ship as a checklist; may come after 1.0 if the tour, first day and recipes are in.
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-DXP-022 — The deep reference has no reading order by role
- **Problem:** Nine source-of-truth files, with the rule "never load all at once" written for agents but nothing similar for humans.
- **Why it matters:** A developer does not need the lifecycle approval matrix on day one, but does need the testing and boundary rules.
- **Remedy (2026):** A role-based reading map: for each role, the sections to read in week one, the sections to consult when needed, and the sections to ignore.
- **AK-Core:** **Gap.** Add the map to `readme.md` (which already owns "operator onboarding").
- **Source:** `AK-CORE.md` line 98 (grep). **UNVERIFIED**

#### RD-DXP-023 — Project terms and ID prefixes are not explained in one place
- **Problem:** AK-Core uses many prefixes and labels: BG, BR, CAP, FEAT, FR, NFR, ACC, ADR, `T<week>.<n>`, K01 to K30, gate names, status labels, D-RD, CR, OI and the RD catalog prefixes.
- **Why it matters:** A message such as "blocked: FR-112 lacks ACC, see D-RD-036" is unreadable to a newcomer and wastes agent context too.
- **Remedy (2026):** A generated glossary of terms and prefixes, and `ak explain <ID or term>` that prints the meaning, the source `file:line` and the related items. Humans then never need to memorise identifiers.
- **AK-Core:** **Gap.** The only glossary in the spec is the domain glossary of a product (`AK-CORE.md` line 1356). Add `docs/GLOSSARY.md`, generated, and the `explain` verb.
- **Source:** `AK-CORE.md` (grep). **UNVERIFIED**

#### RD-DXP-024 — Diagrams are missing or drawn by hand
- **Problem:** Text-only architecture is slow to absorb. Hand-drawn diagrams go stale.
- **Why it matters:** A dependency picture answers "what depends on what" in seconds.
- **Remedy (2026):** Three generated or text-based diagrams in the repository: system context and containers (Mermaid, C4 style), the module dependency graph (from the Nx project graph), and the lifecycle state machine.
- **AK-Core:** **Partial.** RD-R3 and RD-R8 discuss C4 and arc42. Add: diagrams live as text, are rendered in CI, and the module graph is regenerated, never edited.
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-DXP-025 — Documentation is not tested
- **Problem:** Commands, paths and links in documents break without notice.
- **Why it matters:** A newcomer follows documents literally. One wrong command on day one costs trust in all documents.
- **Remedy (2026):** Documents run in CI like code: link and anchor check, prose lint, every fenced shell block either executed in the cold-start job or marked as illustration, and CLI names checked against the real `ak --help` output.
- **AK-Core:** **Partial.** Validators check anchors, references and forbidden words. Add executed command blocks and the CLI-name check.
- **Source:** S19 (GitLab documentation testing), S37, S38, S45 (titles only). **PARTIALLY_VERIFIED**

#### RD-DXP-026 — Documents have no owner and no review date
- **Problem:** Nobody is responsible for a page, so nobody updates it.
- **Why it matters:** Stale guidance is worse than none, because both humans and agents follow it.
- **Remedy (2026):** Front matter with owner and last-reviewed date; a stale flag after a set period; a CI hint when code under a module changes but its README does not.
- **AK-Core:** **Gap.** Add to the document front-matter schema and to the drift validator.
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-DXP-027 — Module READMEs differ in shape
- **Problem:** Each module documents itself in its own way, or not at all.
- **Why it matters:** RD section 12 tells a new hire to "read the module READMEs". That only works if they have the same headings.
- **Remedy (2026):** A fixed template: purpose in two sentences, public API, data owned, how to run its tests, common tasks with recipe links, owners, known pitfalls. Generated by the module generator; a validator checks the headings.
- **AK-Core:** **Partial.** The "no empty placeholder documents" rule exists (line 438); keep it by generating only filled sections.
- **Source:** `AK-CORE.md` line 438 (grep). **UNVERIFIED**

#### RD-DXP-028 — English-only documents for readers who are not native speakers
- **Problem:** The repository rule is "all content is English". Team members and client developers may read English as a second language.
- **Why it matters:** Long sentences and idioms slow these readers and increase mistakes. Machine translation of jargon is unreliable.
- **Remedy (2026):** Plain-English rules checked by a prose linter (short sentences, one term per concept, no idioms). Optionally a translated onboarding layer (tour and first day) per team language, marked as non-normative.
- **AK-Core:** **Partial.** The language rule exists. Add the prose lint profile. See owner question Q7.
- **Source:** S5 ("use terminology consistently", "aim at the target audience"). **VERIFIED** for the writing rules; translation layer is a proposal.

#### RD-DXP-029 — No troubleshooting page
- **Problem:** Known problems and their fixes live in chat history and in people's heads.
- **Why it matters:** The same question is asked by every newcomer and answered from memory, differently each time.
- **Remedy (2026):** One troubleshooting page indexed by error code and symptom, built from doctor codes, guard codes and friction-log entries.
- **AK-Core:** **Gap.** Generate it from the code registry (RD-DXP-033).
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-DXP-030 — AI is not used as an onboarding guide
- **Problem:** New people ask a senior, or read alone. The repository-grounded agent that could answer "where is X handled" is not part of onboarding.
- **Why it matters:** DX reports faster ramp-up for daily AI users (49 against 91 days to the 10th pull request; vendor data, correlation). The same study line reports that new hires who used AI daily outpaced more experienced, less frequent users by as much as 55%.
- **Remedy (2026):** An "ask the repository" skill for newcomers: answers must cite `file:line`, prefer the recipes and ADRs, and say "not found" instead of guessing. It explains; it does not write the newcomer's first tasks (see RD-DXP-049).
- **AK-Core:** **Partial.** `spec-reader` does this for the specification. Add a human-facing variant for code and recipes.
- **Source:** S4. **VERIFIED**

## D. Error messages and guard feedback (RD-DXP-031 to 041)

#### RD-DXP-031 — Guards say "blocked" but not why or what to do
- **Problem:** A hook or gate prints a rule name or a regular expression match.
- **Why it matters:** A beginner cannot act on it, and an agent starts guessing. Both look for a way around.
- **Remedy (2026):** Every guard message answers three questions in this order: what is wrong (with the exact value), why the rule exists, how to fix it (with an example). The Dart diagnostics guide and the Google course teach the same three parts.
- **AK-Core:** **Gap.** `AK-CORE.md` has no message standard for guards (one unrelated grep hit). Add it as a rule for `guard-bash`, `guard-paths`, validators, lint rules and `ak gate`.
- **Source:** S5 (updated 2025-03-31), S25 (title line "A great message conveys the following three things"). **VERIFIED**

#### RD-DXP-032 — Message quality is left to each author
- **Problem:** Each guard is written by a different agent or person at a different time.
- **Why it matters:** Inconsistent messages make the whole system feel arbitrary.
- **Remedy (2026):** A fixed four-part template (what, why, fix, link), written in a positive tone, concise but not cryptic, with consistent terms and no blame. A test per guard asserts that all four parts are present.
- **AK-Core:** **Gap.** Extend `.claude/hooks/tests/test-hooks.sh` and the validator tests to assert the template. See owner question Q10.
- **Source:** S5 ("Set a positive tone", "Be concise… don't be so concise that the message becomes cryptic"). **VERIFIED**

#### RD-DXP-033 — No stable error codes
- **Problem:** Messages change wording, so people cannot search for them and documents cannot link to them.
- **Why it matters:** A code is the shortest path from a failure to its explanation. The Rust compiler pairs each error code with an extended explanation command.
- **Remedy (2026):** A registry of codes (for example `AK-G-012`), one page per code with cause, fix, example and waiver path, and `ak explain <code>`.
- **AK-Core:** **Gap.** Add the registry under `catalogs/` and generate the pages.
- **Source:** S24 (rustc UX guidelines, title only; behaviour recalled). **PARTIALLY_VERIFIED**

#### RD-DXP-034 — Messages serve humans or agents, not both
- **Problem:** Human-friendly text is hard for an agent to act on reliably. Raw structured output is hard for a human.
- **Why it matters:** In AK-Core most guard failures are first seen by an agent, then by the human who reviews the run.
- **Remedy (2026):** One event, two renderings: structured fields (code, path, value, fix command, document link) and the human text built from them. The agent receives the same fix hint the human sees.
- **AK-Core:** **Gap.** Add a `--json` output for guards and gates and feed it to hooks.
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-DXP-035 — False positives teach people to ignore or suppress guards
- **Problem:** A guard that fires on correct code is suppressed once, then by habit.
- **Why it matters:** Research treats non-actionable static-analysis reports and suppressed warnings as a large, measurable problem (two 2025 papers found by title; contents not read). The practical result is suppression comments and lost trust.
- **Remedy (2026):** Measure each guard: fire count, waiver count, suppression count. A guard above an agreed false-positive share is fixed or demoted to a warning. Suppressions need a reason and an expiry.
- **AK-Core:** **Partial.** RD-R3 mentions a suppression budget. Add per-guard counts to the cycle report.
- **Source:** S15, S16 (titles only). **PARTIALLY_VERIFIED**

#### RD-DXP-036 — Bypass culture
- **Problem:** Developers skip local hooks (`git commit --no-verify`), push through a different path, or ask for "just this once".
- **Why it matters:** A bypass that works once becomes the team's normal way. A practitioner article found in search frames bypass as a response to friction, not to bad intent.
- **Remedy (2026):** Local hooks are fast helpers; the server-side checks are the authority and cannot be skipped. Bypass attempts are counted as a DX signal, not punished. The way to disagree with a guard is a change request.
- **AK-Core:** **Covered** in principle ("Never weaken a guard … propose a change request"; agents may never bypass a failed gate). Add the human-facing statement and the counting.
- **Source:** S44 (title only); `CLAUDE.md` (grep). **PARTIALLY_VERIFIED**

#### RD-DXP-037 — Slow guards
- **Problem:** A pre-commit step that takes a minute is skipped or batched into huge commits.
- **Why it matters:** The DevEx framework names feedback loops as one of three core dimensions of developer experience. Slow loops break flow.
- **Remedy (2026):** Budgets: pre-commit 10 seconds or less on staged files only; pre-push 60 seconds or less on affected projects; full checks in CI with a 10-minute target. Measure and publish them.
- **AK-Core:** **Gap** for budgets. Add them to the workspace gate; use Nx affected and caching.
- **Source:** S17 (DevEx, ACM Queue 2023, title only; three dimensions recalled). **PARTIALLY_VERIFIED**; the numbers are own judgment.

#### RD-DXP-038 — Failures arrive one at a time
- **Problem:** The run stops at the first failure. The developer fixes it, pushes, and meets the next one.
- **Why it matters:** Five round trips for five small problems is the most common complaint about strict pipelines.
- **Remedy (2026):** Report all failures of a stage in one run, grouped by cause, most likely root cause first, with the local command that reproduces each (`ak check <name>` runs the same thing as CI).
- **AK-Core:** **Gap.** Add `ak check` as the single local mirror of CI, and a summary block at the end of each CI job.
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-DXP-039 — No legitimate exception path
- **Problem:** A rule is right in general and wrong in one case. Without a waiver path, people fake compliance.
- **Why it matters:** Fake compliance is invisible; a recorded waiver is not.
- **Remedy (2026):** A waiver record with reason, scope, approver and expiry date; CI lists active waivers; expired waivers fail.
- **AK-Core:** **Partial.** Change requests and the debt register exist. Add short-lived waivers for guards, approved by the owner or the area's code owner.
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-DXP-040 — Guards only ever grow
- **Problem:** Each incident adds a guard. None is removed.
- **Why it matters:** The total load on a newcomer rises until the guards are the main obstacle. The owner has decided "an automated check for every ADR" (coordinator session), which raises the count further.
- **Remedy (2026):** An admission rule for guards: a named owner, the defect it prevents, a message in the standard form, a test, a measured run time and a review date. Guards that never fire in two cycles are reviewed for removal or merge.
- **AK-Core:** **Gap.** Add a guard registry with these fields; report guard count and total run time per cycle.
- **Source:** Coordinator decision card (context); own knowledge. **UNVERIFIED**

#### RD-DXP-041 — Gate failure output is written for the owner
- **Problem:** `ak gate` reports evidence and traceability gaps in governance terms.
- **Why it matters:** A developer who caused one of the gaps needs "the three things you must do", not the whole gate state.
- **Remedy (2026):** `ak gate --mine` (or a similar view) that filters to the caller's tasks and prints next actions with recipe links.
- **AK-Core:** **Gap.** Add when the CLI is built (AK3 to AK4).
- **Source:** Own knowledge. **UNVERIFIED**

## E. Working with AI as a beginner, mid-level or senior developer (RD-DXP-042 to 055)

#### RD-DXP-042 — How a developer uses AI decides what they learn
- **Problem:** RD-AIW-133 recorded the headline (quiz 50% with AI against 67% by hand, n=52, mostly junior). The useful detail is the six interaction patterns.
- **Why it matters:** Low-scoring patterns (average under 40%): full delegation, growing reliance, and iterative AI debugging (24%). High-scoring patterns (65% or more): generate then study the code, ask for code with explanation, and conceptual questions only. The speed gain was not statistically significant.
- **Remedy (2026):** Name the patterns in the working agreement. For learning work, allow the three high-scoring ones and name the three low-scoring ones as "not for code you must own".
- **AK-Core:** **Partial.** D-RD-044 sets explain-back and debug-first. Add the six patterns to `docs/team/AI-WORKING-AGREEMENT.md` (template proposed in RD-R25).
- **Source:** S1 (2026-01-29). **VERIFIED** (the authors call the pattern finding preliminary and non-causal).

#### RD-DXP-043 — Debugging skill is lost first
- **Problem:** In the same study the largest score gap was on debugging questions, and "iterative AI debugging" was the lowest-scoring pattern.
- **Why it matters:** Debugging is exactly the skill needed to supervise agent output and to handle incidents.
- **Remedy (2026):** "Debug first" with a time box: write the hypothesis and try for a set time (for example 20 minutes) before asking the agent; then ask for an explanation of the cause, not only a fix.
- **AK-Core:** **Partial** (D-RD-044 says "debug first"). Add the time box and the written hypothesis in the pull request.
- **Source:** S1. **VERIFIED** (time box value is own judgment).

#### RD-DXP-044 — An explanation gate keeps people able to maintain code without AI
- **Problem:** People who integrate generated code without explaining it cannot maintain it when the AI is unavailable.
- **Why it matters:** In a 78-person experiment, unrestricted AI users failed a 30-minute AI-blackout maintenance task 77% of the time, against 39% for users who had to explain generated code before integrating it. Both AI groups produced equally functional code.
- **Remedy (2026):** Teach-back before merge for AI-assisted changes by developers who are still learning the area: explain what the change does, what can break and how to debug it.
- **AK-Core:** **Partial.** "No merge of code the author cannot explain" is in RD section 12. Choose the form (written, spoken or automated). See owner question Q5.
- **Source:** S7 (arXiv 2602.20206, 2026-02-22; abstract only). **VERIFIED** at abstract level.

#### RD-DXP-045 — Comprehension debt is invisible until it blocks change
- **Problem:** "The growing gap between how much code exists in your system and how much of it any human being genuinely understands." It gives false confidence because tests pass.
- **Why it matters:** The article cites a student team that by week seven could no longer make simple changes without breaking something.
- **Remedy (2026):** Make understanding visible: for each module, record which humans have passed an explain-back and when. A module that nobody understands is a risk item.
- **AK-Core:** **Gap.** Add an `understood-by` field next to `owner` in `module.manifest.yaml`, reported per cycle. For a solo owner it shows which kernel modules the owner has actually read.
- **Source:** S2 (2026-03-14). **VERIFIED**

#### RD-DXP-046 — A junior can generate faster than a senior can audit
- **Problem:** "AI flips this: a junior engineer can now generate code faster than a senior engineer can critically audit it." Review changes from a quality gate into a throughput problem.
- **Why it matters:** Either the senior becomes the bottleneck or review becomes a rubber stamp.
- **Remedy (2026):** Limit work in progress per author by level (for example at most two open pull requests for a beginner), cap size (RD-DXP-056) and require the author's own verification evidence before review.
- **AK-Core:** **Gap.** Add work-in-progress limits to team mode (RD-DXP-070).
- **Source:** S2. **VERIFIED** (limits are own judgment).

#### RD-DXP-047 — Over-trust and "almost right" code
- **Problem:** Developers use AI widely while trusting it little; yet beginners lack the experience to see what is wrong in output that looks right.
- **Why it matters:** DORA 2025: 90% use AI at work and 30% report little or no trust in AI-generated code. The Stack Overflow 2025 survey reports "almost right" answers as the top frustration (recalled: about two thirds of respondents). Earlier research on novices describes an illusion of competence among those who struggle.
- **Remedy (2026):** A verification habit written into the definition of done: run it, read every changed line, write or read the test first, and check one edge case by hand.
- **AK-Core:** **Partial.** "Evidence or it didn't happen" covers agents. Apply the same evidence rule to human-submitted AI-assisted changes.
- **Source:** S3 (2025-09-23) opened; S9, S10, S28 (titles only; survey share recalled). **VERIFIED** for the DORA figures only.

#### RD-DXP-048 — No practice without AI
- **Problem:** If every task is done with an agent, there is no moment in which skill is built or measured.
- **Why it matters:** The AI-blackout task in S7 is what revealed the gap. Tools also fail, hit limits or are forbidden by a client.
- **Remedy (2026):** A short, regular no-AI exercise (30 to 60 minutes): a small maintenance task or bug in a module the person owns. It is practice, not an exam, and the result is not used for ranking.
- **AK-Core:** **Gap.** Add as an optional team-mode ritual. See owner question Q8.
- **Source:** S7 (design of the blackout task). **VERIFIED** for the task design; the ritual is a proposal.

#### RD-DXP-049 — Beginners skip the first-time experience
- **Problem:** A beginner who has never written an endpoint, a migration or a test by hand cannot judge a generated one.
- **Why it matters:** Review needs a mental model. The model comes from doing the thing at least once.
- **Remedy (2026):** "First time by hand": for each core concept, the first instance is written without code generation by AI (generators and conceptual questions allowed). After that, AI assistance opens for that concept.
- **AK-Core:** **Gap.** Add a short skills checklist per person in team mode (endpoint, entity and migration, permission, job, page, test).
- **Source:** Derived from S1 patterns; own design. **UNVERIFIED**

#### RD-DXP-050 — Mid-level developers drift into passive approval
- **Problem:** A mid-level developer can read agent output well enough to accept it, but stops designing.
- **Why it matters:** This is the level where future seniors are formed. Passive review builds no design skill.
- **Remedy (2026):** The mid-level developer writes the acceptance test and the short design note first; the agent implements; the developer owns one module end to end, including its incidents.
- **AK-Core:** **Partial.** Test-first is a repository practice. Add "human writes the acceptance check" as the default for mid-level delegation.
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-DXP-051 — Seniors become the review bottleneck and stop building
- **Problem:** All risky reviews, all agent output and all beginner mentoring land on one or two seniors.
- **Why it matters:** Faros reports 91% longer review time on high-AI-adoption teams. The senior's deep context is the scarce resource.
- **Remedy (2026):** Seniors review by risk, not by volume: full review for protected areas, sampling for low-risk changes, and their main output is constraints (ADRs, guards, recipes) that prevent whole classes of comments.
- **AK-Core:** **Partial.** High-risk review routing exists (auth, money, permissions, migrations, agent configuration). Add sampling rates for low-risk human changes.
- **Source:** S6 (2025-07-23), S2. **VERIFIED**

#### RD-DXP-052 — One AI rule for all levels
- **Problem:** A single policy is either too loose for a beginner or too tight for a senior.
- **Why it matters:** The same tool is a tutor, a pair or an unattended worker, with very different risk.
- **Remedy (2026):** A small table of modes by level. Ask and explain: everyone. Pair (suggestions the developer edits): everyone, with explain-back for beginners. Delegate a scoped task: mid-level and senior. Start unattended runs or change agent configuration: senior and owner only.
- **AK-Core:** **Gap.** Add the table to the AI stance page (RD section 12, "AI stance"). See owner question Q8.
- **Source:** S33 (AI usage policy template, title only); own design. **PARTIALLY_VERIFIED**

#### RD-DXP-053 — Reviewers do not know how a change was produced
- **Problem:** A hand-written change and an agent-written one look the same in a diff.
- **Why it matters:** The right review depth and the right questions differ. Hiding AI use makes explain-back impossible to target.
- **Remedy (2026):** A required field in the pull request: `none`, `assisted`, or `agent-authored`, plus who dispatched the agent. It routes review; it is never used to judge the person.
- **AK-Core:** **Partial.** Agent branches use `agent/<agent>/<task-id>` and human branches `human/<name>/<task-id>`. The middle case (human branch, AI-assisted) needs the field.
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-DXP-054 — The comprehension check has no defined form
- **Problem:** "Explain-back" can mean a sentence in a pull request, a call with a senior or an automated judge.
- **Why it matters:** A vague rule is applied on the first day and forgotten by the third week. A heavy one is resented.
- **Remedy (2026):** Three fixed written questions in the pull request template for AI-assisted changes (what it does and why this way; what could break; how you would debug it), plus a spoken sample by a senior on a share of changes. An automated judge is possible (S7) but unproven at team scale.
- **AK-Core:** **Gap** in form. See owner question Q5.
- **Source:** S7 (teach-back protocol with an LLM judge). **VERIFIED** for the mechanism; the three questions are own design.

#### RD-DXP-055 — Juniors ask the AI and stop asking people
- **Problem:** Questions that once went to a senior now go to a chat window.
- **Why it matters:** The junior loses project context that no model has; the senior loses the signal about what is unclear in the system. A 2026 practitioner article found in search argues that seniors need juniors' questions.
- **Remedy (2026):** A visible question channel, a weekly architecture walk, and the rule "ask the AI how, ask a person why". Repeated questions become documentation.
- **AK-Core:** **Gap.** Add to the working agreement; feed repeated questions into the troubleshooting page.
- **Source:** S43 (title only). **PARTIALLY_VERIFIED**

## F. Review culture for mixed teams and agents (RD-DXP-056 to 064)

#### RD-DXP-056 — Pull requests grow with AI, and review time grows with them
- **Problem:** On high-AI-adoption teams, pull request size rose 154% and review time 91%, with 98% more pull requests merged and 9% more bugs per developer (over 10,000 developers, 1,255 teams).
- **Why it matters:** The same report found no significant improvement at company level: the gain is absorbed by review and rework.
- **Remedy (2026):** A size limit on changed lines, counted without generated files, lock files and snapshots: warn at about 400, block at about 800 unless a code owner allows it. Split with stacked pull requests. Google's guidance (recalled) treats about 100 lines as a reasonable change and 1,000 as usually too large.
- **AK-Core:** **Partial.** RD-R5 mentions small batches of one day or less; OI-02 (fast-lane size threshold) is open. Add a CI size check with the exclusions. See owner question Q11.
- **Source:** S6 (2025-07-23) opened; S13 (title only). **VERIFIED** for the Faros figures; thresholds are own judgment.

#### RD-DXP-057 — Reviews wait
- **Problem:** A pull request sits for days. The author starts something else and loses context.
- **Why it matters:** Waiting is the largest part of lead time in small teams, and it hurts beginners most because their feedback arrives late.
- **Remedy (2026):** A response target of one working day (Google's stated maximum, recalled), a visible queue ordered by age, and an automatic reminder then escalation when the target is missed.
- **AK-Core:** **Gap** for human review targets. Add to team mode; for the solo owner, the agent reviewer answers at once and the owner reviews at human stops.
- **Source:** S14 (title only; figure recalled). **PARTIALLY_VERIFIED**

#### RD-DXP-058 — Review roles are not defined for a mixed team
- **Problem:** With an author, an agent reviewer, a human reviewer and a code owner, nobody knows who checks what.
- **Why it matters:** Each assumes another has checked the hard part. Style gets four opinions and the design gets none.
- **Remedy (2026):** One table. Machines: format, lint, boundaries, tests, secrets. Agent reviewer: correctness, edge cases, rule compliance, with findings stored. Human reviewer: intent, design fit, naming, whether the author understands it. Code owner: effect on the owned area. An agent review never replaces a required human approval where a human is required.
- **AK-Core:** **Partial.** Writer ≠ reviewer, Codex review before gates, human reviews count as reviews (D-RD-030 context). Add the table to the working agreement.
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-DXP-059 — The person who dispatched the agent approves the agent's work
- **Problem:** A developer asks an agent for a change and then approves the result alone.
- **Why it matters:** That is self-review with extra steps. GitHub's own agent enforces the opposite: the approval of the person reviewing their Copilot pull request "won't count toward the required number", and "another reviewer must approve".
- **Remedy (2026):** The dispatcher counts as the author. Agent-authored changes need an approval from someone who did not dispatch them (a human, or for the solo owner the second-model review plus the owner at the gate).
- **AK-Core:** **Covered** for agents (Claude writes, Codex reviews, owner approves gates). **Gap** for human team members who dispatch agents: add the "dispatcher = author" rule to rulesets.
- **Source:** S8 (GitHub Docs, read 2026-12). **VERIFIED**

#### RD-DXP-060 — Review does not teach
- **Problem:** Comments say "change this" without the reason. Beginners never review anyone.
- **Why it matters:** Review is the cheapest mentoring channel a small team has. RD-AIW-253 already flags "agent writes, junior reviews" as the weakest pairing when the junior is the only reviewer.
- **Remedy (2026):** Two-step review for learning: the beginner reviews first with a checklist, a senior reviews second and comments on what the first review missed. Label comments (blocking, question, suggestion, small point) and give the reason or a link to the rule.
- **AK-Core:** **Gap.** Add comment labels and the two-step option to team mode.
- **Source:** Own knowledge (Google's reviewer guide also lists teaching as a purpose of review; recalled). **UNVERIFIED**

#### RD-DXP-061 — Ownership on paper, one person in practice
- **Problem:** CODEOWNERS lists one name per area, usually the owner.
- **Why it matters:** One owner means every change waits for one person, and the project has a "bus factor" of one. It also blocks handover.
- **Remedy (2026):** Generate CODEOWNERS from module manifests. For each protected area name an owner and a deputy once a second qualified person exists. Report areas with a single owner as a risk.
- **AK-Core:** **Partial.** KA-009 generates CODEOWNERS from the `owner` field. Add `deputy` and the single-owner report.
- **Source:** `AK-CORE-RD.md` KA-009 (grep). **UNVERIFIED**

#### RD-DXP-062 — No escalation path for disagreement
- **Problem:** Author and reviewer disagree, or a human disagrees with the agent reviewer. The thread grows and nothing merges.
- **Why it matters:** Beginners usually give in, even when they are right. Seniors usually win, even when they are wrong.
- **Remedy (2026):** Three steps with a time limit: talk directly, then ask the area's code owner, then the owner decides and the decision is recorded (an ADR when it sets a rule).
- **AK-Core:** **Partial.** CONFLICT records exist for source conflicts. Add the review-disagreement path.
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-DXP-063 — Review load is uneven
- **Problem:** One person reviews everything; others never review.
- **Why it matters:** The overloaded reviewer skims. The others never read code they did not write.
- **Remedy (2026):** A light quota: everyone, beginners included, reviews a set number of changes each week, with rotation and a cap per reviewer. Beginners reviewing senior code is a reading exercise, not a gate.
- **AK-Core:** **Gap.** Add to team mode as a default that the lead can change.
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-DXP-064 — Pull request descriptions do not carry what the reviewer needs
- **Problem:** "Fixes stuff" or a long agent-written summary that restates the diff.
- **Why it matters:** The reviewer rebuilds intent from code, which is the slowest way.
- **Remedy (2026):** A short template: what, why, how verified (with evidence), requirement ID, how it was produced (RD-DXP-053), explain-back answers when required (RD-DXP-054), and risks.
- **AK-Core:** **Partial.** `AGENTS.md` rule 9 asks for what, why and how verified. Add the last three fields and generate the template.
- **Source:** `AGENTS.md` (grep). **UNVERIFIED**

## G. Team topology, roles and permissions (RD-DXP-065 to 070)

#### RD-DXP-065 — Roles exist, levels do not
- **Problem:** D-RD-006 defines roles (owner or lead, developer, reviewer or QA, designer, client). It does not separate a beginner developer from a senior one.
- **Why it matters:** The owner's requirement names three levels. Without levels, either everyone gets senior rights or everyone is treated as a beginner.
- **Remedy (2026):** Three developer levels with a rights matrix: paths that may be changed, what may be merged and with whose approval, which agent modes are allowed (RD-DXP-052), and which environments may be reached. Beginners work locally only; when staging shares a host with production, only seniors and the owner reach it.
- **AK-Core:** **Gap.** Add `level` to the team file and derive rulesets, CODEOWNERS and agent permissions from it.
- **Source:** `AK-CORE-RD.md` D-RD-006 (grep). **UNVERIFIED**

#### RD-DXP-066 — Protected areas are not listed for humans
- **Problem:** Agents have deny rules. Humans have no list of "do not change without the owner".
- **Why it matters:** GitHub's guidance on agent pull requests warns reviewers to be "especially alert" to changes under `.github/workflows/`, because workflows can reach secrets. The same applies to a beginner's change.
- **Remedy (2026):** A named list with required approvers: kernel zone, migrations, authentication, money, permissions, CI workflows, agent configuration and hooks, guards and validators, design tokens, dependency pins.
- **AK-Core:** **Partial.** High-risk review routing covers auth, money, permissions, migrations and agent configuration. Add CI workflows, guards and pins, and enforce by path rules.
- **Source:** S8. **VERIFIED**

#### RD-DXP-067 — What a beginner may merge is undefined
- **Problem:** Either the beginner cannot merge anything alone and waits, or can merge everything.
- **Why it matters:** Waiting kills momentum in week one. Free merge puts risk in the wrong hands.
- **Remedy (2026):** Beginners merge fast-lane and project-zone changes after one approval from a mid-level or senior developer; never protected areas; never their own agent-authored change without a second person.
- **AK-Core:** **Gap.** See owner question Q4.
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-DXP-068 — Permissions live in documents, not in the platform
- **Problem:** The working agreement says who may do what, but the repository allows anything.
- **Why it matters:** Rules that depend on memory fail under pressure. GitHub publishes governance guidance for agents in enterprise settings that relies on rulesets (title seen, not read).
- **Remedy (2026):** Repository rulesets generated from the team file: required reviews by path, required checks, no direct push to the main branch, no bypass for administrators except a recorded emergency.
- **AK-Core:** **Partial.** "Never push to main or force-push" is a rule and a hook. Add generated rulesets and re-apply them at repository transfer (already noted for handover in the RD document, line 373).
- **Source:** S26 (title only). **PARTIALLY_VERIFIED**

#### RD-DXP-069 — No path from beginner to mid-level
- **Problem:** Levels are set once by opinion.
- **Why it matters:** Industry writing in 2026 argues that the engineering growth ladder must be rebuilt when AI does the entry-level tasks (title seen, not read). RD-AIW-136 already records the exposure of juniors.
- **Remedy (2026):** Evidence-based promotion: skills checklist complete (RD-DXP-049), a number of merged changes without major rework, reviews given, explain-backs passed, one incident or bug handled end to end.
- **AK-Core:** **Gap.** Optional in team mode; the owner decides promotions.
- **Source:** S36 (title only). **PARTIALLY_VERIFIED**

#### RD-DXP-070 — Solo mode and team mode are the same configuration
- **Problem:** A solo owner does not need quotas, levels or a second code owner. A team of five does.
- **Why it matters:** Team rules slow a solo owner. Solo rules are unsafe for a team.
- **Remedy (2026):** One switch. Solo mode: the second-model review is the independent review and the owner approves gates. Team mode (from the second human): levels, generated CODEOWNERS and rulesets, review targets, quotas, work-in-progress limits and the working agreement become active.
- **AK-Core:** **Gap.** Add `ak team enable` and a team file. See owner question Q12.
- **Source:** Own knowledge. **UNVERIFIED**

## H. Cognitive load (RD-DXP-071 to 075)

#### RD-DXP-071 — Too many concepts on day one
- **Problem:** AK-Core has a lifecycle with gates, five status labels, 30 kernel modules, 36 workflow and 266 specialist skills, several agents and many ID types.
- **Why it matters:** Cognitive load is one of the three DevEx dimensions. A newcomer who must learn all of it first learns none of it.
- **Remedy (2026):** A "day-one concepts" list of at most twelve items (task, recipe, module, contract, test, guard, review, fast lane, gate, evidence, ADR, owner). Everything else is marked "later" and reachable through `ak explain`.
- **AK-Core:** **Gap.** Put the list in the tour.
- **Source:** S17 (title only; dimension recalled). **UNVERIFIED** for the list.

#### RD-DXP-072 — Many tools, no single door
- **Problem:** `ak`, `nx`, `pnpm`, `docker`, `gh`, agent command lines, adapter scripts and validators.
- **Why it matters:** Every extra tool is another set of flags to remember and another place where humans and agents diverge.
- **Remedy (2026):** `ak` is the single door for daily work with about seven verbs (`setup`, `dev`, `test`, `check`, `g`, `explain`, `next`). The underlying tools stay usable for experts. `ak help` shows the daily verbs; `ak help --all` shows the rest.
- **AK-Core:** **Partial.** `ak` exists with governance verbs (`init`, `enable`, `disable`, `doctor`, `gate`, `state`, `approve`, `sync`, `g`). Daily developer verbs are missing. See owner question Q9.
- **Source:** `AK-CORE.md` line 346 (grep). **UNVERIFIED**

#### RD-DXP-073 — "What do I do now?"
- **Problem:** State lives in `ai/PROGRESS.json`, handoff files, the plan and open pull requests.
- **Why it matters:** Agents are told how to resume. A human who returns after two days has no equal command.
- **Remedy (2026):** `ak next` (or `ak status`): my open tasks, what blocks each, failing checks on my branches, reviews waiting for me, in that order, each with one suggested command.
- **AK-Core:** **Gap.** The `ak` skill gives this to the owner through the orchestrator. Add the CLI view for humans.
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-DXP-074 — Several names for one thing
- **Problem:** "Gate", "stop" and "checkpoint"; "module" and "kernel module" and "pack"; "fast lane" and "small change".
- **Why it matters:** The Google guidance is explicit: "Use terminology consistently". Mixed terms make people think there are more concepts than there are, and they mislead agents the same way.
- **Remedy (2026):** One term per concept in the glossary, with forbidden synonyms checked by the existing forbidden-words validator across documents, CLI output and guard messages.
- **AK-Core:** **Partial.** A forbidden-words validator exists. Add the synonym list.
- **Source:** S5. **VERIFIED**

#### RD-DXP-075 — The editor is left to each person
- **Problem:** Each developer configures formatters, lint integration, test runners and debug settings alone.
- **Why it matters:** Feedback in the editor is the fastest feedback loop. A missing extension turns a one-second hint into a failed commit.
- **Remedy (2026):** Commit recommended extensions, workspace settings, tasks and debug launch configurations; the dev container installs them. Keep the list short.
- **AK-Core:** **Gap.** Generate the workspace settings in the template.
- **Source:** S17 (feedback loops, title only). **PARTIALLY_VERIFIED**

## I. Measuring developer experience (RD-DXP-076 to 079)

#### RD-DXP-076 — Onboarding time is not measured
- **Problem:** Nobody knows whether onboarding takes a day or three weeks, or whether it is getting worse.
- **Why it matters:** DX uses time to the 10th pull request as "an established metric for tracking ramp-up time". After three months about half of non-AI new hires in its data had not reached it.
- **Remedy (2026):** Record automatically per person: time from clone to first green local run, time to first merged change, time to the 10th merged change. Report per team, never as a ranking of individuals.
- **AK-Core:** **Partial.** RD-R5 names "time to first PR" as a signal; AIC-007 measures owner time. Add the three timers and the cold-start time (RD-DXP-009).
- **Source:** S4. **VERIFIED**

#### RD-DXP-077 — Friction is felt but not recorded
- **Problem:** A newcomer hits ten small obstacles, solves them, and forgets them. The next person hits the same ten.
- **Why it matters:** A newcomer sees friction that the owner no longer notices. Stripe and others describe the friction log as a standard practice (titles seen).
- **Remedy (2026):** Every newcomer keeps a friction log during week one: time, what I tried, what I expected, what happened, how it felt. Each entry becomes a fix, a doctor check, a troubleshooting entry or a recorded "won't fix".
- **AK-Core:** **Gap.** Add a template `docs/team/FRICTION-LOG.md` and make review of it the last step of the first-week path. Agents can keep the same log for agent friction.
- **Source:** S20, S21 (titles only). **PARTIALLY_VERIFIED**

#### RD-DXP-078 — Surveys are either missing or too heavy
- **Problem:** Large frameworks are designed for organizations. A team of three does not need a 40-question survey.
- **Why it matters:** The DevEx framework combines perception (surveys) with workflow measures across three dimensions; SPACE and DORA add outcome measures. Used on individuals, any of them damages trust (RD-R3 already says "never for individuals").
- **Remedy (2026):** Under three humans: friction log and timers only. From three: a quarterly survey of ten questions or fewer on feedback loops, cognitive load and flow, plus the automatic measures.
- **AK-Core:** **Gap.** See owner question Q13.
- **Source:** S17, S18 (titles only). **PARTIALLY_VERIFIED**

#### RD-DXP-079 — Team metrics miss what AI changes
- **Problem:** Counting merged pull requests looks good while review time, size and defects rise.
- **Why it matters:** Faros: more output per developer, no significant gain at company level. DORA 2025: "AI doesn't fix a team; it amplifies what's already there", AI adoption still has a negative relationship with delivery stability, and a high-quality internal platform correlates with getting value from AI.
- **Remedy (2026):** Track per cycle: review wait, change size, rework rate, guard fire and bypass counts, waivers, and documentation lookups that found nothing. Treat the template itself as the internal platform and measure its quality.
- **AK-Core:** **Partial.** DORA measures are in section 6.8 by RD-R5's account. Add the review and guard measures to the cycle report.
- **Source:** S6, S3. **VERIFIED**

## J. Handover to a client's own developers (RD-DXP-080 to 084)

#### RD-DXP-080 — Handover is checked by reading, not by doing
- **Problem:** The handover pack is delivered and signed, but nobody on the receiving side has run it.
- **Why it matters:** RD-AIW-181 records the risk of handing over code nobody understands. Checklists found in search list documents; few require a proof run.
- **Remedy (2026):** A timed handover test: a receiving developer, on a clean machine and without the original author, sets up the project, makes a small change, passes the checks and deploys it to the test environment. Problems go into a friction log and are fixed before closure.
- **AK-Core:** **Partial.** Stop 5 requires the pack, transfer record and comprehension session. Add the clean-machine test as a closure condition. See owner question Q14.
- **Source:** S30, S31 (titles only). **PARTIALLY_VERIFIED**

#### RD-DXP-081 — The product depends on the author's agent setup
- **Problem:** Build, checks or documents assume Claude Code, Codex, hooks installed outside the repository, or MCP servers.
- **Why it matters:** The client's team may have no such subscriptions, or a policy against them. If the checks need an agent, the client cannot maintain quality.
- **Remedy (2026):** "Agent-free mode" is a tested property: every check, generator and recipe runs with the plain toolchain and `ak`. CI proves it with a job that has no agent tools installed.
- **AK-Core:** **Gap.** Add the job and state the guarantee in the handover pack. Agent tooling stays an optional accelerator for the client.
- **Source:** Own knowledge. **UNVERIFIED**

#### RD-DXP-082 — The client receives a product whose kernel lives elsewhere
- **Problem:** AK-Core is private to the owner's practice (D-RD-008). After transfer, the client's copy contains kernel code but has no upstream to pull fixes from.
- **Why it matters:** Security fixes to the kernel will not reach the client unless a path is agreed. The client's developers also need to know which folders they should not edit if updates are ever expected.
- **Remedy (2026):** Decide per contract and record it in the handover pack: a frozen kernel snapshot with full source and no updates, or updates as a paid service, with the kernel zone and patch rules explained in a client edition of the README.
- **AK-Core:** **Partial.** RD-R23 covers kernel integrity and patches during the build. The post-handover state is not defined (D-RD-013 defers retainers). See owner question Q14.
- **Source:** `AK-CORE-RD.md` D-RD-008, D-RD-013 (grep). **UNVERIFIED**

#### RD-DXP-083 — Runbooks are written but never performed by the receiver
- **Problem:** Deploy, rollback, backup restore, secret rotation and log reading are documented by the author and tested by the author.
- **Why it matters:** A runbook that works only for its writer fails at the first incident after the author leaves.
- **Remedy (2026):** During hypercare the receiving team performs each of the top operations once, with the author watching silently. The comprehension session has a fixed form: receiving developers explain three main flows and one failure path back to the author; gaps become documentation fixes.
- **AK-Core:** **Partial.** Runbooks, the architecture tour and the comprehension session are in the handover row (line 374). Add "performed by the receiver" and the session format.
- **Source:** S30, S31, S32 (titles only). **PARTIALLY_VERIFIED**

#### RD-DXP-084 — Governance does not survive the handover
- **Problem:** Gates need the owner's signed approval. After handover there is no owner, so the client's team either cannot pass a gate or switches everything off.
- **Why it matters:** The quality level the client paid for depends on the guards continuing to run under new hands.
- **Remedy (2026):** A handover profile: automated guards, CI checks and rulesets stay on; owner-approval stops are re-assigned to the client's lead or reduced to the fast lane; internal terms are replaced by the glossary. A short shadow period in which client developers merge a few changes reviewed by the original team makes the switch safe.
- **AK-Core:** **Gap.** Add `ak handover` (or a documented procedure) that re-assigns approvers, regenerates CODEOWNERS and rulesets, and produces the client edition of the documents.
- **Source:** S32 (offboarding guidance, title only). **PARTIALLY_VERIFIED**

---

## Top 10 takeaways for AK-Core

1. **Ship the entry path in 1.0:** `ak setup`, a human profile for `ak doctor`, a 10-minute tour, a first-day checklist and eight recipes. Today the spec has an outline only (D-RD-067) and no dev container.
2. **One recipe file per task, used by humans and agents alike.** It removes the second set of instructions and makes agent behaviour predictable for reviewers.
3. **Give every guard a four-part message, a stable code and a test for the message.** Add `ak explain <code|ID|term>` and a generated glossary. This is the cheapest clarity gain in the whole system.
4. **Measure guards like features:** fire, waiver and bypass counts, run time, false-positive share. A guard admission rule matters more now that every ADR gets an automated check.
5. **Write the AI working agreement from evidence:** allow the three high-scoring interaction patterns, add "debug first" with a time box, "first time by hand" for beginners, and an explain-back before merge (S1, S7).
6. **Treat the dispatcher of an agent as the author.** Someone else approves. GitHub applies the same rule to its own agent.
7. **Limit change size and work in progress.** AI raises both (Faros: size +154%, review time +91%), and the senior reviewer is the scarce resource.
8. **Add developer levels to roles,** with rights derived from one team file into rulesets, CODEOWNERS and agent permissions. Solo mode and team mode are one switch.
9. **Measure onboarding automatically** (first green run, first merge, tenth merge, cold-start CI time) and collect a friction log from every newcomer.
10. **Prove handover by doing:** a clean-machine test by the receiving developer, an agent-free CI job, runbooks performed by the receiver, and a handover profile that keeps guards on while re-assigning approvals.

---

## Owner questions

Each question has the recommended option first.

**Q1. What is the onboarding target for a new developer?**
- A. (Recommended) Setup in 30 minutes or less and a first merged change on day one. *Reason: a day-one merge is the strongest proof that the path works, and it is measurable.*
- B. First merged change within the first week.
- C. No target in 1.0; only measure.

**Q2. Dev container: mandatory or optional?**
- A. (Recommended) Shipped and recommended; native setup also supported and checked by `ak doctor`. *Reason: it removes most setup failures without blocking people whose machines run containers badly.*
- B. Mandatory for every human developer.
- C. Not shipped in 1.0.

**Q3. Which operating systems are supported for human developers?**
- A. (Recommended) Linux native; macOS native or container; Windows only through WSL2 or the dev container. *Reason: it covers real hires while keeping one tested shell environment.*
- B. Linux only, as the reference machine says today.
- C. All three natively tested in CI.

**Q4. What may a beginner merge?**
- A. (Recommended) Fast-lane and project-zone changes after one approval from a mid-level or senior developer; never protected areas. *Reason: it keeps beginners moving while risk stays with experienced people.*
- B. Nothing without two approvals, one of them senior.
- C. The same as any developer; trust review and guards.

**Q5. What form does the comprehension check take before merge?**
- A. (Recommended) Three written answers in the pull request for AI-assisted changes, plus a spoken sample by a senior on a share of changes. *Reason: it is cheap, leaves a record and matches the teach-back evidence.*
- B. Spoken explain-back only, at the reviewer's choice.
- C. An automated explanation gate judged by a model.
- D. No check before merge; only the comprehension session at handover (current D-RD-044 minimum).

**Q6. Which documentation levels ship in 1.0?**
- A. (Recommended) Tour, first-day path, recipes and glossary in 1.0; first-week path and deeper guides after 1.0. *Reason: these four make day one work; the rest can be built from real friction logs.*
- B. All four levels in 1.0.
- C. Outline only, as D-RD-067 says today.

**Q7. What language are the developer documents in?**
- A. (Recommended) English only, with plain-English lint. *Reason: one source of truth, and agents and tools work in English.*
- B. English, plus a translated, non-normative onboarding layer (tour and first day) per team language.
- C. Fully bilingual documentation.

**Q8. How do AI usage rules differ by level?**
- A. (Recommended) Graded: everyone may ask and pair; beginners follow "first time by hand" and explain-back; mid-level and senior may delegate scoped tasks; only seniors and the owner start unattended runs or change agent configuration. *Reason: it matches risk to experience and protects learning.*
- B. One rule for everyone, with explain-back for all AI-assisted changes.
- C. Beginners use AI for questions only during their first month.

**Q9. How far does the single `ak` entry command go?**
- A. (Recommended) `ak` covers daily work (`setup`, `dev`, `test`, `check`, `g`, `explain`, `next`) and wraps the underlying tools, which stay usable. *Reason: one door for beginners and agents, no loss for experts.*
- B. `ak` covers governance only; developers use `nx` and `pnpm` directly.
- C. `ak` is the only allowed interface; direct `nx` and `pnpm` use is blocked.

**Q10. How are guard messages written?**
- A. (Recommended) A mandatory four-part form (what, why, fix, link) with a stable code, a page per code and a test that checks the form. *Reason: it makes every block actionable for beginners and for agents.*
- B. Free text plus a link to the rule.
- C. Keep current messages; improve only those that cause repeated questions.

**Q11. Is there a size limit for pull requests?**
- A. (Recommended) Warn at 400 changed lines and block at 800, not counting generated files, unless a code owner allows it. *Reason: it protects review quality while leaving room for justified large changes.*
- B. Hard block at 400.
- C. No limit; reviewers decide.

**Q12. When do team rules switch on?**
- A. (Recommended) A team mode that the owner enables when the second human joins; solo mode stays the default. *Reason: the solo owner is not slowed by rules made for teams.*
- B. Team rules always on, even solo.
- C. No modes; the owner configures each rule by hand per project.

**Q13. How is developer experience measured?**
- A. (Recommended) Automatic timers and a friction log always; a short quarterly survey only from three humans. *Reason: surveys are noise in very small teams, while timers and friction logs cost almost nothing.*
- B. A quarterly survey for every team size.
- C. No DX measurement in 1.0.

**Q14. What proves that a client's developers can run the product without the original author?**
- A. (Recommended) A clean-machine test performed by a receiving developer plus a guaranteed agent-free mode, both required to close the project; the kernel is delivered as a frozen snapshot with updates as a separate service. *Reason: doing proves more than documents, and the client is not tied to the author's AI tools.*
- B. The handover pack and comprehension session only, as planned today.
- C. The clean-machine test, with ongoing kernel updates included in every handover.

---

## Source list

Opened and read (VERIFIED):

- S1 — Anthropic, "How AI assistance impacts the formation of coding skills", 2026-01-29 — https://www.anthropic.com/research/AI-assistance-coding-skills
- S2 — Addy Osmani, "Comprehension debt", 2026-03-14 — https://addyosmani.com/blog/comprehension-debt/
- S3 — Google Cloud, "Announcing the 2025 DORA report", 2025-09-23 — https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report
- S4 — DX, "AI cuts developer onboarding time in half", last updated 2025-09-10 — https://getdx.com/blog/ai-cuts-developer-onboarding-time-in-half/
- S5 — Google, Technical Writing, "Writing helpful error messages: course summary", last updated 2025-03-31 — https://developers.google.com/tech-writing/error-messages/summary
- S6 — Faros AI, "The AI Productivity Paradox Report 2025", 2025-07-23 — https://www.faros.ai/blog/ai-productivity-paradox-report-2025
- S7 — S. Sankaranarayanan, "Mitigating 'Epistemic Debt' in Generative AI-Scaffolded Novice Programming using Metacognitive Scripts", arXiv 2602.20206, 2026-02-22 (abstract read) — https://arxiv.org/abs/2602.20206
- S8 — GitHub Docs, "Reviewing a pull request created by Copilot" — https://docs.github.com/en/copilot/how-tos/use-copilot-agents/coding-agent/review-copilot-prs

Found by search, not opened (title and URL only). S27, S29, S34, S35 and S40 are listed for follow-up reading; no item relies on them.

- S9 — Stack Overflow blog, 2025 Developer Survey results — https://stackoverflow.blog/2025/07/29/developers-remain-willing-but-reluctant-to-use-ai-the-2025-developer-survey-results-are-here/?cb=1
- S10 — VentureBeat, "Stack Overflow data reveals the hidden productivity tax of 'almost right' AI code" — https://venturebeat.com/ai/stack-overflow-data-reveals-the-hidden-productivity-tax-of-almost-right-ai-code
- S11 — Spotify, "How Backstage made our developers more effective" — https://backstage.spotify.com/blog/how-backstage-made-our-developers-more-effective
- S12 — Spotify, "How we measure Backstage success at Spotify" — https://backstage.spotify.com/blog/measuring-backstage-success-at-spotify
- S13 — Google Engineering Practices, "Small CLs" — https://google.github.io/eng-practices/review/developer/small-cls.html
- S14 — Google Engineering Practices, "Speed of Code Reviews" — https://google.github.io/eng-practices/review/reviewer/speed.html
- S15 — "A Large-Scale Collection Of (Non-)Actionable Static Code Analysis Reports", arXiv 2511.10323 — https://arxiv.org/pdf/2511.10323
- S16 — "Suppressed Static Analysis Warnings", FSE 2025 — https://people.ece.ubc.ca/mjulia/publications/Suppressed_Static_Analysis_Warnings_FSE2025.pdf
- S17 — "DevEx: What Actually Drives Productivity", ACM Queue, 2023 (older) — https://queue.acm.org/detail.cfm?id=3595878
- S18 — "DevEx in Action", Communications of the ACM — https://cacm.acm.org/practice/devex-in-action
- S19 — GitLab Docs, "Documentation testing" — https://docs.gitlab.com/ee/development/documentation/testing/
- S20 — Stripe, "How we use friction logs to improve products at Stripe" — https://dev.to/stripe/how-we-use-friction-logs-to-improve-products-at-stripe-i6p
- S21 — DeveloperRelations.com, "An introduction to friction logging" — https://developerrelations.com/guides/an-introduction-to-friction-logging
- S22 — Microsoft ISE blog, "Development Containers Simplified", 2024-04-26 (older) — https://devblogs.microsoft.com/ise/?p=15406
- S23 — Research-Driven Engineering Leadership #131, "How does development environment setup affect developer experience and productivity?" — https://rdel.substack.com/p/rdel-131-how-does-development-environment
- S24 — Rustc UX guidelines (mirror) — https://fuchsia.googlesource.com/third_party/rust/+/thinner-fuchsia-sysroot/src/doc/rustc-ux-guidelines.md
- S25 — Dart SDK, "Guide for Writing Diagnostics" — https://dart.googlesource.com/sdk/+/stable/pkg/front_end/lib/src/base/diagnostics.md
- S26 — GitHub Well-Architected, "Governing agents in GitHub Enterprise" — https://wellarchitected.github.com/library/governance/recommendations/governing-agents/
- S27 — Addy Osmani, "Treat AI-generated code as a draft" — https://addyosmani.com/blog/treat-ai-generated-code-as-a-draft/
- S28 — "The Widening Gap: The Benefits and Harms of Generative AI for Novice Programmers", arXiv 2405.17739, 2024 (older) — https://arxiv.org/pdf/2405.17739
- S29 — arXiv 2604.13277 (returned for "comprehension debt"; not opened and not used for any claim) — https://arxiv.org/html/2604.13277
- S30 — Simple Thread, "Checklist for Handing Off a Software Project" — https://simplethread.com/?p=2744
- S31 — Miquido, "Software Project Handover Checklist" — https://miquido.com/blog/software-project-handover-checklist
- S32 — Clutch, offboarding development teams — https://clutch.co/resources/offboarding-development-teams
- S33 — JetBrains, "How to Create an AI Usage Policy for Engineering Teams (with Template)" — https://www.jetbrains.com/pages/ai-for-engineering-teams/ai-governance/how-to-create-an-ai-usage-policy-with-template/
- S34 — The New Stack, "AI generation who can't debug" — https://thenewstack.io/ai-generation-who-cant-debug/?p=22822983
- S35 — DX, "Does tenure change how developers benefit from AI tools" — https://getdx.com/blog/does-tenure-change-how-developers-benefit-from-ai-tools/
- S36 — BCG, "Rebuilding the Engineering Growth Ladder for an AI-First World" — https://www.bcg.com/x/the-multiplier/rebuilding-the-engineering-growth-ladder-with-ai
- S37 — Mintlify, "Documentation Linting" — https://www.mintlify.com/library/documentation-linting
- S38 — Fern, "Docs Linting Guide", January 2026 — https://buildwithfern.com/post/docs-linting-guide
- S39 — DORA, "2025 State of AI-assisted Software Development" (full report PDF) — https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf
- S40 — Google Cloud, "From adoption to impact: putting the DORA AI Capabilities Model to work" — https://cloud.google.com/blog/products/ai-machine-learning/from-adoption-to-impact-putting-the-dora-ai-capabilities-model-to-work?hl=en
- S42 — InfoQ, article on dev containers — https://www.infoq.com/articles/devcontainers
- S43 — CIO, "Your senior engineers need junior questions more than juniors need answers" — https://www.cio.com/article/4239726/your-senior-engineers-need-junior-questions-more-than-juniors-need-answers.html
- S44 — DEV Community, "The anatomy of sabotage: why developers bypass security controls and how to fix it" — https://dev.to/eldor_zufarov_1966/the-anatomy-of-sabotage-why-developers-bypass-security-controls-and-how-to-fix-it-3i9e
- S45 — Hugging Face blog, "From doctest to runnable Markdown" — https://api-inference.huggingface.co/blog/huggingface/runnable-examples

Internal references (grep only): `AK-CORE.md` (lines 98, 346, 347, 438, 1328, 1356, 1970, 2423, 2478), `docs/research/AK-CORE-RD.md` (D-RD-006, 008, 013, 030, 036, 044, 058, 067; KA-009; section 12; OI-02), `AGENTS.md`, `CLAUDE.md`, RD-R5 (RD-AIW-133, 136, 146, 152, 181) and RD-R25 (RD-AIW-247 to 253).
