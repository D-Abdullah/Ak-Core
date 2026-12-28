# RD-R27 — Repository structure and documentation architecture for AI agents and human developers

| Field | Value |
|---|---|
| Date | 2026-12-18 |
| Status | `RESEARCH (non-normative)` |
| ID prefix | `RD-STR-001` … `RD-STR-083` |
| Items | 83 (Part A: 55 best-practice items; Part B: 28 audit findings on the AK-Core tree) |
| Confidence | Part A: 29 `VERIFIED`, 14 `PARTIALLY_VERIFIED`, 12 `UNVERIFIED`. Part B: 28 `VERIFIED` (local measurement; the proposals are recommendations) |
| Owner requirement | Review the file structure and the file contents; recommend updates. It must be easy for AI to understand and work with, and easy for beginner, mid-level and senior programmers, alone or in teams. |

## Scope

- **Part A** — best practice for an Nx + pnpm monorepo with NestJS, Angular and Expo: layout, library types, tags, boundaries, instruction files, docs placement, naming, generators, discoverability, generated files, agent state and evidence, and what 2025–2026 studies and practitioner reports say helps or hurts agents.
- **Part B** — a read-only audit of `/home/user/Ak-Core` as it is on 2026-12-18, with a proposed target tree and a migration order. Nothing was moved, renamed or edited.

## Method

- Local audit with `ls`, `find`, `wc`, `grep`, `awk` and `sha256sum` (duplicates). Spec files were searched by keyword and read by section only (`AK-CORE.md` Parts 3, 24.1, 25.1).
- Web: 18 of 18 searches and 8 of 8 fetches used. In addition, 5 Context7 calls (2 library lookups, for Nx and Expo; 3 documentation queries, all Nx; the Expo lookup was not followed by a query).
- The existing catalogs `RD-R1` … `RD-R25` were searched by keyword to avoid repeats. Items already covered there are referenced, not repeated: `AGENTS.md` as a 100-line map (`RD-AGO-040`), the context-file study by Gloaguen et al. (`RD-AIW-235`, `RD-DOC-059`), the Codex 32 KiB chain limit (`RD-AIW-009`) and nested-file concatenation (`RD-AIW-159`).

## Limitations

- Six of the eight fetched pages were returned as summaries written by a small model. Quotes from those pages (S1, S13, S14, S15, S16, S17) are as the summary reported them. Two pages (S11, S12) were returned as full text.
- Search results gave titles and URLs only. An item that rests on a located but unopened page is `PARTIALLY_VERIFIED`.
- Not verified: Angular 22 support for pnpm workspaces with TypeScript project references in Nx 23.2; Expo SDK 58 monorepo behaviour with pnpm; whether Codex strips HTML comments from `AGENTS.md`; the licence status of Nx Conformance in Nx 23.2; GitHub's exact README and `CODEOWNERS` lookup rules.
- Size and depth thresholds proposed here are working limits, not research results. No study was found that gives a tested maximum file size or folder depth for coding agents.
- Token counts are estimates (bytes ÷ 4).
- This file is about 87 KB and 940 lines. It exceeds the document size limit it proposes in RD-STR-054. The index and item register of RD-STR-059 are the proposed remedy for all research catalogs, including this one.
- S14 is a single-author preprint on one repository. S15 is a vendor blog. S16 tested 3 contradictions with about 140 runs.

## Confidence labels

- `VERIFIED` — the source was opened and supports the claim. For Part B: measured locally on 2026-12-18.
- `PARTIALLY_VERIFIED` — search title only, or the source supports part of the item.
- `UNVERIFIED` — from the author's own knowledge; no source opened.

---

# Part A — Best practice (RD-STR-001 … 055)

Field keys: **P** problem, risk or practice · **Why** it matters · **Remedy** in 2026 · **AK** implication for AK-Core · **Src** source and confidence.

## A1. Monorepo layout: Nx + pnpm, NestJS, Angular, Expo

### RD-STR-001 — Group libraries by domain, not by technical type

- **P:** Nx recommends grouping projects "by the application or business domain they serve, not by their technical type".
- **Why:** A change to one business capability then touches one folder. Grouping by type spreads one capability across distant folders.
- **Remedy:** `libs/<scope>/<type>-<name>`; type is expressed by a tag and a name prefix, not by a parent folder.
- **AK:** The kernel layout is platform-first (`libs/kernel/{backend,web,mobile}/…`). The owner approved it on 2026-12-08 (CR-024); ADR-0021 is written at T2.1. It departs from this guidance, so the ADR should record the reason and the compensating controls (see RD-STR-079).
- **Src:** S1 (no date). `VERIFIED`.

### RD-STR-002 — `shared` grows into a dumping ground

- **P:** Code is placed in `libs/shared` "just in case". Nx advises: "Promote a library into `shared` when a second domain needs it, rather than starting everything as shared."
- **Why:** Every project may depend on `shared`, so each addition widens the rebuild and retest surface of all projects.
- **Remedy:** A new shared library needs two named consumers. Report the dependent count per shared library in CI.
- **AK:** The `ak g` library generator asks for the second consumer when scope is `shared`. A validator lists shared libraries with fewer than two dependents.
- **Src:** S1. `VERIFIED`.

### RD-STR-003 — Structure can change later if imports do not encode paths

- **P:** Nx says "Don't be too anxious about choosing the exact right structure from the beginning"; moving a project is an ordinary move. This holds only when imports use package names. Relative cross-project imports tie every import to the folder structure.
- **Why:** With relative imports, one folder move produces changes "across the entire repository".
- **Remedy:** Import other projects by package name only (`@scope/name`). Lint against `../` imports that cross a project root.
- **AK:** Add the ban to the boundary lint set (FR-027). Ship a `move` generator so a restructure is one command plus one PR.
- **Src:** S1, S4. `VERIFIED`.

### RD-STR-004 — Project linking: workspaces with project references, not `tsconfig` paths

- **P:** Nx documents two linking methods. Path aliases in `tsconfig.base.json` "works but is not recommended for new workspaces". With workspaces, "Every project needs a `package.json`", and libraries need an `exports` field.
- **Why:** The choice fixes what every library folder contains and how tools resolve imports. Changing it later touches every project.
- **Remedy:** pnpm workspaces + TypeScript project references; one `package.json` per project; `exports` as the public API.
- **AK:** Decide in an ADR before T3 creates the workspace. Angular 22 support for this setup in Nx 23.2 was not verified and must be checked first. `pnpm-workspace.yaml` lists `apps/*` and the library globs.
- **Src:** S4, S5, S6 (via Context7, 2026-12-18). `VERIFIED` for the Nx statements; Angular support `UNVERIFIED`.

### RD-STR-005 — Flat or grouped layout, and a depth limit

- **P:** Nx supports a flat `packages/` layout and a grouped `apps/` + `libs/` layout; "Grouping folders can nest as domains grow." Nesting has no built-in limit.
- **Why:** Each level is one more decision for a person and one more listing call for an agent. Deep paths also hit path-length limits on Windows.
- **Remedy:** Grouped layout for a 30-module kernel. Working limit: a project root is at most 4 segments deep, and source inside a project at most 4 more.
- **AK:** `libs/kernel/backend/<slug>` is exactly 4. Add the limit to the planned layout fitness function. The limit itself is a proposal, not a research result.
- **Src:** S1 for the layouts. `VERIFIED`; the limit is `UNVERIFIED`.

### RD-STR-006 — Applications are thin shells

- **P:** Business logic written inside `apps/*` cannot be reused, tested in isolation or bounded by tags.
- **Why:** After `ak init` the sandbox apps become the project's apps. Logic left in them is copied into every project and escapes kernel upgrades.
- **Remedy:** An app holds bootstrap, routing, configuration and composition only.
- **AK:** Lint rule: `apps/**` contains no `domain/`, `application/` or entity files. Report lines of code per app in CI.
- **Src:** Author's knowledge. `UNVERIFIED`.

### RD-STR-007 — Expo inside a pnpm monorepo

- **P:** Metro resolves modules differently from Node and from bundlers used by Angular and NestJS. Expo documents a monorepo setup; pnpm's isolated `node_modules` has been a known source of resolution failures.
- **Why:** A layout that builds the API and web apps can still fail only on the mobile app, late, on a device.
- **Remedy:** Follow the Expo monorepo guide for the pinned SDK. Keep React Native dependencies in the mobile app and its libraries, never in the root.
- **AK:** Add a T3 acceptance check: `apps/sandbox-mobile` imports one `libs/kernel/mobile` library and one `libs/contracts` library and builds. Record the verified settings in the mobile library README.
- **Src:** S25 (located, not opened). `PARTIALLY_VERIFIED`.

### RD-STR-008 — One inner skeleton per framework, the same in all modules

- **P:** Thirty modules with thirty slightly different inner layouts force a reader to relearn each one. Angular's current style guide organises by feature area; NestJS modules follow the hexagonal folders already in the spec (`domain/ application/ infrastructure/ interface/`).
- **Why:** Agents and people predict a path from the last module they saw. A wrong prediction costs a search.
- **Remedy:** A fixed, closed list of top-level folders per library type. File naming frozen per framework in one ADR (Angular's suffix conventions changed in 2025).
- **AK:** The layout fitness function fails on an unknown top-level folder inside a kernel library. The thin layering allowed for simple CRUD modules is a named second skeleton, not free form.
- **Src:** S24 (located, not opened). `PARTIALLY_VERIFIED`.

## A2. Library types, tags and module boundaries

### RD-STR-009 — Tag every project on two dimensions

- **P:** Nx says to "tag each project with its type and scope"; boundary rules then fail a `ui` library that imports `data-access` at lint time. The documented example uses `scope:*` and `type:{app,feature,ui,util}`.
- **Why:** One dimension cannot express both "which module may see which" and "which layer may see which".
- **Remedy:** At least `scope` and `type`. Add `platform` where code targets different runtimes.
- **AK:** The spec defines `kernel:<slug>` and `platform:<…>` only. Add a `type:` dimension (for example `app, feature, ui, data-access, domain, contracts, util, testing`).
- **Src:** S1, S3. `VERIFIED`.

### RD-STR-010 — Constraints combine with AND; untagged projects and typos escape

- **P:** "The constraints are applied with AND"; `allSourceTags` targets a combination. A project with no tag, or with a mistyped tag, matches no constraint.
- **Why:** A typo such as `scope:share` silently removes a library from enforcement. The lint run stays green.
- **Remedy:** A closed tag vocabulary in one file. A check that every project has exactly one tag per dimension, all from the vocabulary.
- **AK:** `catalogs/tags.yaml` plus a validator. Generators select tags from the list; free-text tags are rejected.
- **Src:** S2 for AND and `allSourceTags`. `VERIFIED`; the escape risk is the author's knowledge.

### RD-STR-011 — Keep frameworks out of the domain with import bans

- **P:** `bannedExternalImports` and `allowedExternalImports` limit which npm packages a tagged project may import.
- **Why:** "Domain imports no framework" stated only in prose is broken by the first convenient import.
- **Remedy:** Ban `@nestjs/*`, `typeorm` and `@angular/*` in `type:domain` and `type:contracts`.
- **AK:** This implements the FR-027 check "domain-layer framework imports" with the free Nx lint rule.
- **Src:** S2. `VERIFIED`.

### RD-STR-012 — One public entry per library; no deep imports

- **P:** Consumers import internal files of another library.
- **Why:** Internal files become a public API by accident. Refactoring inside a module then breaks other modules.
- **Remedy:** `exports` in each `package.json` exposes `.` and, when needed, `./testing`. Everything else is private.
- **AK:** The generator writes `exports`. A validator fails on any other export key without an ADR.
- **Src:** Author's knowledge. `UNVERIFIED`.

### RD-STR-013 — Derive workspace files instead of hand-editing them

- **P:** Reference lists, indexes and ownership files that people edit by hand drift from the project graph. Nx has sync generators for derived files and a Conformance feature for workspace rules.
- **Why:** A stale derived file is a silent error source. Agents trust it.
- **Remedy:** Sync generators for derived files, with a check step in CI. Conformance appears under an enterprise path in the Nx docs; a free alternative is a custom validator.
- **AK:** Use sync generators for `tsconfig` references, folder indexes and `CODEOWNERS`. Keep rule checks in `tooling/validators/` unless an ADR accepts a paid feature.
- **Src:** S9, S10 (located, not opened). `PARTIALLY_VERIFIED`.

## A3. Instruction files: placement, size and progressive disclosure

### RD-STR-014 — The 200-line target counts imports

- **P:** Claude Code docs: "target under 200 lines per CLAUDE.md file. Longer files consume more context and reduce adherence." Imports "don't reduce its context cost". Imports nest to at most four hops.
- **Why:** A short `CLAUDE.md` that imports a long file is a long file.
- **Remedy:** Measure the expanded size.
- **AK:** NFR-15 sets `CLAUDE.md` < 200 and `AGENTS.md` < 250 lines separately. Add a combined limit on the expanded chain (today 33 + 59 lines, well inside).
- **Src:** S11. `VERIFIED`.

### RD-STR-015 — Any file named `CLAUDE.md` is live

- **P:** Files above the working directory load at launch. A subdirectory's `CLAUDE.md` loads "once Claude reads, writes, or edits another file in that subdirectory". All discovered files are concatenated, not overridden.
- **Why:** A template or example stored under the name `CLAUDE.md` becomes an instruction as soon as an agent opens a file beside it.
- **Remedy:** Reserve the names `CLAUDE.md`, `CLAUDE.local.md` and `AGENTS.md` for real instruction files. Store templates under other names.
- **AK:** See finding RD-STR-070. Add a validator: instruction-named files are allowed only at registered paths.
- **Src:** S11. `VERIFIED`.

### RD-STR-016 — Nested `AGENTS.md` files are invisible to Claude Code by default when a `CLAUDE.md` exists

- **P:** By default Claude Code reads `AGENTS.md` only when no `CLAUDE.md` exists in the working directory or above. With a root `CLAUDE.md`, it reads "Your `CLAUDE.md` files only". The option `claude-md-and-agents-md` loads both. Direct reading needs Claude Code v2.1.277 or later.
- **Why:** A per-library `AGENTS.md` written for Codex is not loaded by Claude Code in a repository whose root has `CLAUDE.md`. Two agents then work from different rules in the same folder.
- **Remedy:** Either generate a one-line `CLAUDE.md` (`@AGENTS.md`) beside every nested `AGENTS.md`, or set the option in project settings and pin a minimum Claude Code version.
- **AK:** Decide one mechanism in the T3.2 governed setup and test it: an agent of each kind opened in a library must report the same local rules.
- **Src:** S11. `VERIFIED`.

### RD-STR-017 — Per-directory files or central path-scoped rules

- **P:** Claude Code offers two ways to scope instructions. Per-directory files live with the code and suit owner-maintained conventions. Rules in `.claude/rules/` with `paths:` load when a matching file is touched and suit rules that span scattered paths.
- **Why:** Central rules are Claude-only. Per-directory files can serve several agents but multiply files.
- **Remedy:** Central path-scoped rules for cross-cutting topics (database, API contract). A short per-library file only where a library has its own commands or traps.
- **AK:** The planned eight files in `.claude/rules/` cover Claude. The same content must reach Codex another way (nested `AGENTS.md` or the adapter prompt); record the mapping.
- **Src:** S12. `VERIFIED`; the Codex part is the author's knowledge.

### RD-STR-018 — Two levels are enough

- **P:** "A single CLAUDE.md at the repository root tends to either grow to cover every subsystem's conventions … or stay too generic to be useful." The documented split is two levels: root rules and one file per package or subsystem.
- **Why:** A third level adds files to govern without adding precision. The same docs warn that with layering "Conventions drift, files go stale, and no one owns the root."
- **Remedy:** Root for rules that apply everywhere. Second level at `apps/<app>` and at each library group. No third level.
- **AK:** Add the two-level limit to the instruction-file validator.
- **Src:** S12. `VERIFIED`.

### RD-STR-019 — Contradicting instructions are resolved arbitrarily

- **P:** "If two instructions contradict each other, Claude may pick one arbitrarily." User rules and project rules do not override each other either. `/doctor prompt-audit` reports outdated, missing-target and contradicting instructions.
- **Why:** AK-Core has global files (`tooling/claude/global/`), project files, rules, skills and agents. Each new layer raises the chance of a contradiction.
- **Remedy:** A prompt audit as a gate step. Nested files may only narrow root rules (`RD-AIW-159`).
- **AK:** Add "prompt audit clean" to the gate checks from AK3 and store the report as evidence.
- **Src:** S11. `VERIFIED`.

### RD-STR-020 — Notes for maintainers cost no context

- **P:** "Block-level HTML comments … in CLAUDE.md files are stripped before the content is injected into Claude's context."
- **Why:** The reason for a rule helps the person who maintains it and costs tokens when the agent reads it.
- **Remedy:** Put provenance and rationale in HTML comments.
- **AK:** Use the pattern in `CLAUDE.md` and rules. Whether Codex strips comments in `AGENTS.md` was not verified; keep `AGENTS.md` comments short.
- **Src:** S11. `VERIFIED`.

### RD-STR-021 — What a useful agent file contains

- **P:** GitHub's review of over 2,500 files found six areas in the best ones: commands, testing, project structure, code style, git workflow and boundaries. Commands come early. "One real code snippet showing your style beats three paragraphs describing it." Boundaries use three tiers: always, ask first, never.
- **Why:** Vague files do not change agent behaviour.
- **Remedy:** A fixed section order. Exact commands with flags.
- **AK:** The bootstrap `AGENTS.md` has no commands yet ("None yet"). The governed version at T3.2 puts commands first. A nested file carries only that library's commands and traps.
- **Src:** S13 (2025-11-19). `VERIFIED`.

### RD-STR-022 — Block reads of generated and vendored files that are checked in

- **P:** Search respects `.gitignore`, so ignored paths stay out of results. Checked-in generated files do not. The docs recommend `Read` deny rules such as `Read(./**/*.generated.*)`. The rules are best effort for the built-in search tools and do not cover `grep -r` in Bash.
- **Why:** One read of a large generated file can use a large share of a context window.
- **Remedy:** A path convention for generated files plus deny rules that match it.
- **AK:** The current deny list covers secrets only. Add generated bundles, lock files and raw evidence logs (see RD-STR-058, 074).
- **Src:** S12. `VERIFIED`.

### RD-STR-023 — Many skills make skills harder to find

- **P:** Claude chooses a skill from names and descriptions. With many skills, "some skills lose their descriptions entirely". Starting at the repository root, skills from touched subdirectories "can accumulate into the hundreds".
- **Why:** A skill without its description is rarely chosen.
- **Remedy:** Short descriptions that start with words a request would contain. Scope skills by directory or by `paths`. Package shared skills as a plugin.
- **AK:** The catalog plans 36 workflow and 266 specialist skills. Projecting all of them into `.claude/skills/` works against discovery (see RD-STR-071).
- **Src:** S12. `VERIFIED`.

### RD-STR-024 — The start directory decides what loads

- **P:** Started at the root, Claude loads the root instruction file and loads others on demand. "Project settings in `.claude/settings.json` aren't inherited from parent directories the way CLAUDE.md files are."
- **Why:** AK-Core's guards are hooks declared in the root `.claude/settings.json`. Which settings file applies to a session started inside a subfolder must be known, not assumed.
- **Remedy:** One rule for where sessions start, checked by a hook.
- **AK:** State "sessions start at the repository root" in `AGENTS.md`. The `session-start` hook warns when the working directory is not the root. Test once whether the guards run from a subfolder and store the result as evidence.
- **Src:** S12. `VERIFIED` for the quoted behaviour; the guard question is open.

### RD-STR-025 — `nx configure-ai-agents` writes instruction files

- **P:** The command sets up `AGENTS.md`, `CLAUDE.md`, MCP configuration and Nx skills for Claude, Codex and others. It has a `--check=all` mode. The docs' setup prompt mentions `npx nx@latest init`.
- **Why:** In AK-Core these files are protected paths. An unreviewed run would change governed files, and `@latest` breaks the pin rule.
- **Remedy:** Run it on a branch, read the diff, and take over the useful parts through a change request.
- **AK:** T3.2 task note: use the Nx output as input, never as the final file. Consider `--check` in CI only after the content is adopted.
- **Src:** S7, S8 (via Context7). `VERIFIED`.

## A4. Documentation architecture

### RD-STR-026 — Diátaxis is four needs, not four folders

- **P:** Diátaxis separates tutorials, how-to guides, reference and explanation. Its author states it "is not a scheme into which documentation must be placed - four boxes". A hierarchy may be by audience first or by type first; user needs decide.
- **Why:** One file that mixes rules, rationale, procedures and templates serves no reader well. Each reader must skip most of it.
- **Remedy:** One document type per file, declared in front matter (`doc-type: reference | how-to | tutorial | explanation`).
- **AK:** When large spec files are split, split along type lines: rules and schemas (reference), lifecycle rationale (explanation), procedures (how-to), templates (assets).
- **Src:** S17. `VERIFIED`.

### RD-STR-027 — Landing pages introduce; lists stay short

- **P:** A landing page "should not simply present lists of other content, it should introduce them". "Seven items seems to be a comfortable general limit" for a list, unless it has a natural order.
- **Why:** A reader who meets 15 or 25 unexplained entries cannot choose.
- **Remedy:** Group long lists. Give each entry one line that says when to open it.
- **AK:** Apply to the root listing, to `docs/README.md` and to every folder index.
- **Src:** S17. `VERIFIED`.

### RD-STR-028 — One decision per file in one folder

- **P:** Architecture decisions kept as table rows or spread over several registers cannot be linked, superseded or reviewed one by one. MADR is a common Markdown template with numbered files in one folder.
- **Why:** Accepted ADRs rank second in AK-Core's precedence order. A reader must be able to open one.
- **Remedy:** `docs/adr/NNNN-<slug>.md`, immutable after acceptance, with `supersedes` links and a generated index.
- **AK:** T2.1 already targets `docs/adr/`. Generate the TRD decision table from ADR front matter (see RD-STR-077).
- **Src:** S19 (located, not opened). `PARTIALLY_VERIFIED`.

### RD-STR-029 — Docs live beside what they describe and change in the same PR

- **P:** Documentation kept apart from the code it describes is updated late or never. "Docs like code" places Markdown in the repository, reviewed and built with the code.
- **Why:** Distance between a document and its subject is the main cause of drift.
- **Remedy:** Module facts in the module README. Cross-cutting material in `docs/`. A PR that changes behaviour changes the document in the same PR.
- **AK:** Matches the planned module README and the drift checks in `AK-CORE.md` 25.4. Add the PR rule to the review checklist.
- **Src:** S20 (located, not opened). `PARTIALLY_VERIFIED`.

### RD-STR-030 — Runbooks: one file per procedure with a fixed header

- **P:** Operations knowledge written as long narrative pages is hard to follow during an incident.
- **Why:** The spec requires each alert to link to a runbook. A link to a section of a long page is fragile.
- **Remedy:** One file per runbook: trigger, preconditions, steps, verification, rollback, last drill date.
- **AK:** Add a runbook generator and a validator that every alert rule names an existing runbook file.
- **Src:** Author's knowledge. `UNVERIFIED`.

### RD-STR-031 — A docs site is optional; a machine index is cheap

- **P:** The Claude Code and Nx documentation pages fetched for this report are served as Markdown, and the Claude docs point agents to an `llms.txt` index. A generated site helps people browse and search. Agents read the Markdown source.
- **Why:** A site adds a build, dependencies to pin and one more place where content can differ from source.
- **Remedy:** First a generated `docs/INDEX.md` (path, title, type, one line). A site later, generated from the same files with no content of its own.
- **AK:** Generate the index with a sync generator. Decide the site as an owner question.
- **Src:** S11, S12 (index header observed), S1 (`.md` URL). `PARTIALLY_VERIFIED`.

### RD-STR-032 — Contradicting docs measurably mislead agents; a second source protects them

- **P:** A Microsoft test used real contradictions from product docs (79 disagreements among 3,827 extracted facts; 3 tested). One model wrote outdated endpoints in 10 of 15 runs with the old page and 0 of 15 with the fixed page; its median tokens rose 38%. "Agents often noticed that two pages disagreed, and still followed the wrong page first." Agents that checked a second source were not misled.
- **Why:** Every duplicated statement is a future contradiction. This adds measured data to `RD-AIW-235`.
- **Remedy:** State a fact once and generate the copies. Make the tool the second source: CLI output, default configuration and machine-readable state.
- **AK:** Docs name the command that returns a value (`ak state`, `ak doctor`, `nx show project`) instead of restating the value. Run a consistency review of docs against sources at each gate.
- **Src:** S16 (2026-11-25). `VERIFIED`.

### RD-STR-033 — Line-number references rot

- **P:** References of the form `file:line` break when the file changes.
- **Why:** Measured here: the brief `ai/prep/briefs/G01-akcore-parts-0-10.md` states that `AK-CORE.md` has 3,296 lines; the file now has 3,473. Its line references can be wrong by up to 177 lines.
- **Remedy:** Durable documents refer to stable IDs and section numbers. `file:line` is allowed only in short-lived review output, together with a commit hash.
- **AK:** Extend `check-references.mjs` to flag `file:line` in durable folders.
- **Src:** Local measurement (L2). `VERIFIED`.

## A5. Naming conventions

### RD-STR-034 — Lower-case kebab-case for files and folders

- **P:** Mixed case causes collisions on case-insensitive file systems and inconsistent typing in commands.
- **Why:** macOS and Windows treat `Readme.md` and `README.md` as one file; Linux CI treats them as two.
- **Remedy:** Kebab-case everywhere. The only upper-case names are the conventional root files (`README`, `LICENSE`, `CHANGELOG`, `AGENTS`, `CLAUDE`, `SECURITY`, `CONTRIBUTING`) and `SKILL.md`.
- **AK:** A name validator. Framework conventions (for example component folder names) are listed as explicit exceptions.
- **Src:** Author's knowledge. `UNVERIFIED`.

### RD-STR-035 — `README.md` is the name tools and people expect

- **P:** Hosting platforms, package registries and generators look for `README.md`. A lower-case `readme.md` at the root next to upper-case `README.md` files elsewhere is two conventions.
- **Why:** New contributors and scaffolding tools create `README.md` by default. Two files that differ only by case then appear.
- **Remedy:** One spelling in the whole tree.
- **AK:** The spec states "lowercase by decision; no README.md" for the root. This needs an owner decision and a change request (see RD-STR-063).
- **Src:** S21 (located, not opened). `PARTIALLY_VERIFIED`.

### RD-STR-036 — IDs are stable, prefixed, zero-padded and registered

- **P:** IDs that encode order or location change when things move. Unpadded numbers sort wrongly (`R10` before `R2`). Unregistered prefixes get reused.
- **Why:** AK-Core depends on IDs for traceability (FR, NFR, ADR, CR, K, P, T, RD).
- **Remedy:** A prefix registry. Fixed width. Never reuse or renumber. File names carry the padded ID. Time-ordered records use an ISO date prefix.
- **AK:** `catalogs/id-prefixes.yaml` with owner file, width and next number. A validator for duplicates and unknown prefixes.
- **Src:** Author's knowledge. `UNVERIFIED`.

### RD-STR-037 — One name per concept across folder, package, project and tag

- **P:** A module called by different names in its folder, package name, Nx project name and tag cannot be found with one search.
- **Why:** Each extra name is a mapping that a reader must learn.
- **Remedy:** Derive all names from one slug: `jobs` → `libs/kernel/backend/jobs` → `@ak/kernel-backend-jobs` → tag `kernel:jobs`.
- **AK:** The generator takes the slug only. A validator checks that the four names agree.
- **Src:** Author's knowledge. `UNVERIFIED`.

### RD-STR-038 — Generic names defeat search

- **P:** One of five failure patterns found in large codebases is "wrong file, wrong symbol": text search returns many matches with no ranking. Names such as `utils`, `common`, `helpers` and many `index.ts` files produce exactly that.
- **Why:** The agent edits the wrong match or spends calls telling matches apart.
- **Remedy:** A forbidden-name list for libraries and folders. Distinct base names for key files (`jobs.module.ts`, not a bare `index.ts` with logic).
- **AK:** The generator and the name validator share the list.
- **Src:** S15 (2026-05-08) for the failure pattern; the naming remedy is the author's. `PARTIALLY_VERIFIED`.

## A6. Generators and scaffolds

### RD-STR-039 — Structure is created by generators only

- **P:** Structure created by hand, by a person or an agent, varies each time. Nx ships agent skills for code generation so agents call generators.
- **Why:** Review then checks content, not shape. A golden test can re-run the generator and compare.
- **Remedy:** Generators for library, module, entity, page, ADR, runbook and README, each with `--dry-run`, idempotent output and a snapshot test.
- **AK:** `ak g` is planned at T9.2, after kernel modules start at T6.1 (see RD-STR-080).
- **Src:** S8 for the Nx skills. `PARTIALLY_VERIFIED`.

## A7. Discoverability

### RD-STR-040 — Navigation is a separate problem from retrieval

- **P:** A 2026 preprint reports that agents miss architecturally critical files even with large context. With a dependency-graph tool, completion on hidden-dependency tasks was 99.4% against 76.2% without. In 58% of trials with graph access the agent made no call to the tool.
- **Why:** A graph that exists but is not requested by instruction is not used.
- **Remedy:** Expose the project graph and tell the agent when to use it.
- **AK:** `AGENTS.md` names the command for "what depends on this" (Nx graph or `nx show projects` by tag). Check tool usage in agent run logs.
- **Src:** S14 (2026-02-23; one author, one repository). `VERIFIED`.

### RD-STR-041 — Heavy code-intelligence tooling pays off only above a size

- **P:** A vendor benchmark (1,281 runs, 40+ repositories) reports a reward change of −0.080 below 400K lines of code and +0.259 between 400K and 2M. Claude Code docs recommend a language-server plugin so the agent jumps to definitions instead of scanning files.
- **Why:** A template and a typical client project are far below 400K lines. Indexing servers add setup and pins without benefit at that size.
- **Remedy:** Language server yes. Retrieval or graph servers only after measurement.
- **AK:** Consistent with the staged plan (LSP, Context7, Serena first). Keep index and RAG servers out of the default template.
- **Src:** S15, S12. `VERIFIED` (S15 is a vendor source).

### RD-STR-042 — Every non-trivial folder states its purpose

- **P:** A folder without a README forces the reader to infer its purpose from file names.
- **Why:** Beginners guess. Agents list and open files to find out.
- **Remedy:** A README of at most 40 lines for every directory down to depth 2 and for every project: purpose, what belongs, what does not, owner, generated or hand-written, how to regenerate.
- **AK:** A README generator and a presence validator (see RD-STR-066).
- **Src:** Author's knowledge. `UNVERIFIED`.

### RD-STR-043 — `CODEOWNERS` as the ownership map

- **P:** Ownership kept in people's heads does not scale beyond one person. `CODEOWNERS` assigns paths to reviewers.
- **Why:** In team mode, review routing and protected paths depend on it. A hand-edited file drifts from the folder structure.
- **Remedy:** Generate `CODEOWNERS` from scope tags and the module registry.
- **AK:** Solo mode: one owner for all paths. Team mode: `ak init` writes owners per scope. The current file lists paths that do not exist yet.
- **Src:** S22 (located, not opened). `PARTIALLY_VERIFIED`.

### RD-STR-044 — A map for people, not for the agent's always-loaded context

- **P:** The 2026 context-file study found that repository overviews did not help agents (`RD-AIW-235`). People who join a project still need a map.
- **Why:** The two findings are compatible when the map is a document that people open and agents read only on demand.
- **Remedy:** One human-facing layout section in the README or `docs/architecture/overview.md`. Not imported into `CLAUDE.md` or `AGENTS.md`.
- **AK:** Keep `AGENTS.md` to rules and commands. Keep the layout tree in the README.
- **Src:** Builds on `RD-AIW-235`; the split is the author's reasoning. `UNVERIFIED`.

## A8. Cognitive load and "where does this go"

### RD-STR-045 — A decision tree for placement

- **P:** Without placement rules each contributor decides alone, and decisions differ.
- **Why:** Misplaced code is found late, in review or by a boundary failure.
- **Remedy:** An ordered list of questions with one answer each: which platform, kernel or project domain, contract or implementation, used by more than one module, generated or written.
- **AK:** Put the tree in `CONTRIBUTING.md` and build the same questions into the generators.
- **Src:** Author's knowledge. `UNVERIFIED`.

### RD-STR-046 — One entry point per reader level

- **P:** Beginners need a tutorial and a golden path. Mid-level developers need how-to guides and conventions. Seniors need reference and decision records. Teams need ownership and review rules.
- **Why:** One entry document cannot serve all four without becoming long.
- **Remedy:** `docs/README.md` with four short "start here" lists that link to existing files.
- **AK:** Add at T24.1 with `docs/ADOPTION.md`. Test it: a person at each level reaches a first change by following the list only (extends NFR-09).
- **Src:** Author's reasoning from S17. `UNVERIFIED`.

### RD-STR-047 — The root directory is the first screen

- **P:** A root listing with dozens of entries hides the few that matter.
- **Why:** The root is what a person sees first on the hosting platform and what an agent lists first.
- **Remedy:** At the root: conventional files, workspace configuration and a small number of directories. Everything else one level down. The seven-item comfort limit is a useful guide for visible directories.
- **AK:** The root has 28 entries today. The planned layout would have about 45 (see RD-STR-061).
- **Src:** S17 for the list limit; the application is the author's. `PARTIALLY_VERIFIED`.

## A9. Generated and hand-written files

### RD-STR-048 — Mark generated files in three ways

- **P:** A generated file that looks hand-written gets edited. The edit is lost at the next build.
- **Why:** Claude Code docs use the rule "Never edit files under packages/*/generated/. Run `npm run codegen`" as a root example.
- **Remedy:** A first-line header (source and command), a path convention (`generated/` or `*.generated.*`) and `linguist-generated` in `.gitattributes`. Commit generated files only when a consumer needs them without a build, and then add a CI step that regenerates and compares.
- **AK:** One rule in `AGENTS.md`. A validator that every committed generated path has the header and the attribute.
- **Src:** S12 for the example; S23 (located) for the attribute. `PARTIALLY_VERIFIED`.

### RD-STR-049 — Projections and large generated files flood search and context

- **P:** In this session the file-reading tool returns at most 25,000 tokens per call. A copy of one source in three places returns three search hits.
- **Why:** The agent reads a copy, or edits a copy instead of the source.
- **Remedy:** Projections are ignored by git or blocked by deny rules. Large generated data is not committed, or is excluded from search.
- **AK:** Applies to the planned `.claude/skills/` and `.agents/skills/` projections, to `prompts/`, and to the files in RD-STR-058.
- **Src:** Tool description in this session (L1); S12. `VERIFIED`.

## A10. State and evidence folders for agents

### RD-STR-050 — Separate instructions, state, evidence and scratch

- **P:** The four kinds have different sizes, lifetimes and readers. Instructions are small and stable. State is tiny and changes often. Evidence is large and append-only. Scratch is temporary.
- **Why:** In one folder, a search for state returns evidence logs, and retention rules cannot be applied per kind.
- **Remedy:** Separate top-level folders under `ai/` with a read rule for each. Closed stages are frozen and moved to an archive that default search skips.
- **AK:** `AK-CORE.md` 25.1 already defines `evidence/`, `reviews/`, `runs/` and `approvals/`. Add `archive/` and the read rules.
- **Src:** Author's knowledge. `UNVERIFIED`.

### RD-STR-051 — Evidence needs a machine index and a size policy

- **P:** Raw logs in git grow without limit and slow cloning and search.
- **Why:** The pre-stage alone produced 524 evidence files.
- **Remedy:** A manifest (JSON Lines: id, gate, date, path, hash, size). Agents read the manifest, not the folder. Raw logs above a size limit are compressed or stored outside git with their hash in the manifest.
- **AK:** Add to the `ak evidence add` design (T4.2). Decide the size limit as an owner question.
- **Src:** Author's knowledge; count from L2. `UNVERIFIED`.

### RD-STR-052 — Files read at session start follow the same budget as memory

- **P:** Claude Code loads auto memory "up to the first 200 lines or 25KB" of its index file.
- **Why:** The same economics apply to any file an agent reads at the start of every session.
- **Remedy:** State and hand-off files have a hard size limit and link to detail.
- **AK:** The spec limits `CURRENT-STATE.md` to one page and the session-start output to 40 lines. Add a limit for `HANDOFF.md` (today 94 lines, 8 KB).
- **Src:** S11. `VERIFIED`.

## A11. What studies and reports say helps or hurts

### RD-STR-053 — Five failure patterns, and partial completion

- **P:** The patterns: lost in the codebase, wrong file or symbol, partial completion, tool thrashing and context overflow. "The solution is not a bigger context window." Examples: a refactor that changed 2 of 7 required files; 96 tool calls in 84 minutes scoring 0.32 against 5 calls in 4.4 minutes scoring 0.68.
- **Why:** Partial completion follows from scatter. Each additional place that must change together is one more place to miss.
- **Remedy:** State each fact once. List in the module README what must change together.
- **AK:** Add a "changes together" section to the module README template. Generated copies are regenerated, never edited.
- **Src:** S15. `VERIFIED`; the link to scatter is the author's reasoning.

### RD-STR-054 — File size and line length limits

- **P:** A file larger than one tool read is seen in pieces. A table row of over 1,000 characters fills search output and cannot be reviewed in a diff.
- **Why:** At about 4 bytes per token, a 100 KB file is about one full read. People scroll and lose their place.
- **Remedy (proposed working limits):** source file 400 lines; document 500 lines or 40 KB; instruction file 200 lines; README 300 lines (NFR-12); table row 200 characters; larger registries move to YAML with a generated table.
- **AK:** A size validator with a registered exception list. Decide the limits as an owner question.
- **Src:** L1 for the read limit; limits are the author's proposal. `PARTIALLY_VERIFIED`.

### RD-STR-055 — Stale agent context fails CI; superseded documents are labelled

- **P:** Practitioners report making stale agent context fail in CI instead of failing silently. Old hand-offs and superseded files that stay in the tree unlabelled are read as current.
- **Why:** Agents follow what they find (`RD-AIW-235`, RD-STR-032).
- **Remedy:** A check that every path and command named in instruction files, rules and skills exists. Superseded documents get a first-line banner and move to an archive folder.
- **AK:** Extend `check-references.mjs` to instruction files and skills. Add the banner rule to the docs rules.
- **Src:** S26 (title only). `PARTIALLY_VERIFIED`.

---

# Part B — Audit of the AK-Core tree as it is (RD-STR-056 … 083)

Read-only audit of `/home/user/Ak-Core` on 2026-12-18. Nothing was changed. All evidence is a local measurement (`VERIFIED`, source L2). Proposals are recommendations and need a change request (P20) and the owner's decision before any move.

Field keys: **Evidence** · **Impact** on agents (A), beginners (B), mid-level (M) and senior developers (S) · **Proposal**.

## B0. Measured facts

| Measure | Value |
|---|---|
| Files outside `.git` | 1,235 |
| Per top folder (files / bytes) | `ai` 568 / 3,361,265 · `design` 535 / 3,958,992 · `docs` 61 / 2,753,992 · `tooling` 37 / 100,619 · `.claude` 11 / 27,974 · `prompts` 2 / 4,391 · `schemas` 1 / 987 · `.github` 1 / 493 |
| Root entries | 28 (9 dot entries including `.git`, 13 files, 6 visible directories) |
| Markdown files | 285, of which 158 have all-upper-case base names |
| `README.md` / `readme.md` | 118 / 1 |

Three largest files (measured before 2026-12-27, when file 3 was cut to about 3 KB: the OpenAI text in it was removed):

| # | File | Bytes | Lines |
|---|---|---|---|
| 1 | `ai/prep/REFERENCE-GRAPH.json` | 563,680 | 26,968 |
| 2 | `AK-CORE.md` | 278,525 | 3,473 |
| 3 | `ai/prep/evidence/prep-01/codex-cli-checks.txt` | 265,177 | 45 |

The nine canonical files:

| File | Bytes | Lines | Longest line |
|---|---|---|---|
| `AK-CORE.md` | 278,525 | 3,473 | 1,411 |
| `AK-CORE-CATALOG.md` | 89,016 | 976 | 571 |
| `AK-Core-Master-Prompt.md` | 68,457 | 1,180 | 274 |
| `AK-Core-Master-Implementation-Plan.md` | 46,998 | 507 | 521 |
| `AK-CORE-SRS.md` | 46,632 | 391 | 696 |
| `AK-CORE-TRD.md` | 26,219 | 342 | — |
| `AK-CORE-PRD.md` | 23,408 | 290 | — |
| `AK-CORE-BRS.md` | 22,121 | 242 | — |
| `readme.md` | 7,589 | 104 | — |

## B1. Very large files

### RD-STR-056 — `AK-CORE.md` is one 278 KB file

- **Evidence:** 278,525 bytes, 3,473 lines, 38,756 words; 30 Parts (0–29) and 7 Appendices; about 70,000 tokens (estimate). The largest Part (24) is 26,754 bytes. 108 files in the tree mention `AK-CORE.md`; 124 references name a Part or Appendix.
- **Impact:** A — at 25,000 tokens per read, at least three reads to see it once; `CLAUDE.md` already has to forbid loading it, and briefs were written to stand in for it (RD-STR-068). B — cannot find where to start. M — cannot review a change in context; one file collects every merge conflict. S — cannot give one Part to one owner.
- **Proposal:** `docs/spec/core/part-NN-<slug>.md` and `appendix-X-<slug>.md`, one file per Part, with Part numbers, section numbers and IDs unchanged. Keep `AK-CORE.md` as a short index (front matter, Part 0 reading rules, table of contents with links). A textual reference "`AK-CORE.md` Part 24" then still resolves by one click. `check-references.mjs` gets an alias map from Part number to file.

### RD-STR-057 — Four more spec files exceed one read or come close

- **Evidence:** Catalog 89,016 bytes (630 table rows); Master Prompt 68,457 bytes (1,180 lines; MP-ORCH and P00–P44); Plan 46,998 bytes; SRS 46,632 bytes. The spec plans `prompts/<ID>-<NAME>.md` "generated from `AK-Core-Master-Prompt.md`" and, from AK3, `catalogs/**` as the registry owner with the catalog file regenerated.
- **Impact:** A — a prompt is needed one at a time, yet the source is one large file; search hits both the source and the generated copy. B, M — a 630-row table is not readable. S — the direction of generation differs between catalog (small files own, large file generated) and prompts (large file owns, small files generated).
- **Proposal:** Use one direction everywhere: small files own, the large view is generated. Prompts: `prompts/P21-independent-review.md` is the source and `AK-Core-Master-Prompt.md` becomes a generated index or is retired. Catalog: as already planned at T4.4. Plan: one file per stage under `docs/spec/plan/` with a generated overview. SRS: keep one file until it passes the size limit, or split by requirement class.

### RD-STR-058 — The largest files are machine output inside agent state

- **Evidence:** `ai/prep/REFERENCE-GRAPH.json` 563,680 bytes (has `generatedAt`); `ai/prep/inventory.json` 146,876 bytes; `ai/prep/inventory-files.md` 57,699 bytes; `ai/prep/evidence/prep-01/codex-cli-checks.txt` 265,177 bytes in 45 lines (about 5,900 characters per line). No read-deny rule covers them; the deny list covers secrets only.
- **Impact:** A — one accidental read or one broad `grep` fills the context; every search for a file name hits the graph and the inventory. B, M — the state folder looks larger and more complex than it is. S — regenerable data is versioned.
- **Proposal:** Regenerate the graph and inventory on demand (they are validator output) and keep only a small summary in git, or move them to `ai/archive/prep/`. Add `Read` deny rules for raw evidence logs and generated graphs. Wrap or compress logs with very long lines.

### RD-STR-059 — `docs/rd/research/`: 25 catalogs, each larger than one read, no index

- **Evidence:** 25 files, 55,350 to 119,021 bytes each; `docs/rd` totals 2,484,464 bytes. No README or index in `docs/rd/` or `docs/rd/research/`. `docs/research/AK-CORE-RD.md` (58,030 bytes) has no linked table of contents and names 10 of the 25 files. This file is of the same kind.
- **Impact:** A — no way to find an item without `grep`; no file can be read whole in one call. B — will not open them. M, S — cannot see which items were accepted, rejected or turned into requirements. In addition, AK-Core is a template: unless `ak init` prunes it, 2.5 MB of research is copied into every client project.
- **Proposal:** (1) A generated `INDEX.md` per folder: file, ID prefix, item count, date, top takeaways. (2) An item register (`docs/research/register.yaml` or CSV): ID, title, status (`open | accepted | rejected | merged`), target requirement or CR. Agents query the register and open one item. (3) Add `docs/research/`, `docs/change-requests/`, `docs/handoffs/` and `ai/archive/` to the `ak init` prune list.

### RD-STR-060 — Research file names do not sort

- **Evidence:** `RD-R1-…`, `RD-R10-…`, `RD-R11-…` … `RD-R2-…`: a listing shows R10–R19 before R2.
- **Impact:** A — none beyond noise. B, M, S — the listing order is not the reading order; R26 and later make it worse.
- **Proposal:** At restructure time rename to `RD-R01-…` with `git mv` and a redirect table in the index. Item IDs (`RD-XXX-nnn`) do not change. Until then the generated index gives the order.

## B2. Root directory and names

### RD-STR-061 — Root clutter now, and more in the planned layout

- **Evidence:** 28 root entries today; eight of the nine canonical files (589 KB) sit beside `AGENTS.md`, `CLAUDE.md`, `CHANGELOG.md` and `LICENSE`. `AK-CORE.md` 3.1 names 40 root entries, including 15 visible directories (`apps, libs, skills, catalogs, tooling, templates, prompts, markets, schemas, governance, infra, design, docs, ai, evals`). With the four existing configuration dotfiles, a lock file, a base `tsconfig` and a lint configuration the root reaches about 47 entries.
- **Impact:** A — the first listing is long and the large spec files are the first search hits for most terms. B — cannot tell entry points from reference. M — "where does this go" has 15 candidate directories. S — no visible separation between product code, framework assets and records.
- **Proposal:** Move the spec to `docs/spec/`. Limit visible top-level directories to nine by grouping: agent assets (`skills, prompts, evals, catalogs`) under one parent and governance assets (`gates, schemas, markets, templates`) under `governance/`. Nine of the fifteen planned directories do not exist yet, including six of the eight that would be grouped, so grouping them costs spec text only. `schemas/` (1 file; 58 lines outside `ai/` and `docs/rd/` name `review-findings.schema.json`) and `prompts/` (2 files) exist and need a reference update. See the target tree in B7.

### RD-STR-062 — Three spellings in the names of the nine files

- **Evidence:** `AK-CORE-*.md` (upper case), `AK-Core-Master-*.md` (mixed case), `readme.md` (lower case). The checkout folder is `Ak-Core`; the spec calls the repository `ak-core`. In Markdown files: `AK-Core` 2,665 times, `AK-CORE` 1,956, `ak-core` 134, `Ak-Core` 6. No rule states which spelling is used where.
- **Impact:** A — a case-sensitive search for one spelling misses the others. B — unsure whether these are different things. M — typing mistakes in paths and links. S — a naming rule that exists only by habit.
- **Proposal:** One written rule: the product name in prose is `AK-Core`; file and folder names are lower-case kebab-case; requirement IDs keep their upper-case prefixes. Under `docs/spec/` the files need no product prefix (`srs.md`, `trd.md`, `plan/…`), which removes the problem.

### RD-STR-063 — `readme.md` at the root, `README.md` in 118 other places

- **Evidence:** One lower-case `readme.md` (the entry point; `AK-CORE.md` 3.1: "lowercase by decision; no README.md"; plan D0.5 checks for it). 118 `README.md` files elsewhere, and the spec requires `README.md` per module (`AK-CORE.md` Part 8, NFR-12).
- **Impact:** A — a search for `README.md` misses the entry point. B — tools and habit create `README.md`; on macOS and Windows a second file cannot coexist, on Linux it can. M, S — a recorded exception that every newcomer must be told.
- **Proposal:** `README.md` everywhere, by change request (3.1, 3.2, plan D0.5, readme row 1, NFR-09). If the owner keeps the decision, add a validator that forbids `README.md` at the root and write the reason next to the rule.

### RD-STR-064 — The entry point is out of date

- **Evidence:** `readme.md` line 8: "Nothing below exists as code yet; only the nine draft documents exist." Section 6 is dated 3 December 2026 and lists hooks, validators and agents as `PLANNED`. `CHANGELOG.md` lists hooks with tests, validators, Codex adapters, the installer and AK Default 1.0.0 as added. Line 40 says "`/ak` once that skill exists"; `.claude/skills/ak/SKILL.md` exists. The tree holds 1,235 files.
- **Impact:** A — follows the entry point; a contradicting second page costs steps and tokens (RD-STR-032). B — concludes there is nothing to run. M, S — cannot trust the status table.
- **Proposal:** Remove dated status statements from the readme. Link to one generated status view (`ak state`, or until then `ai/prep/HANDOFF.md`). Add a validator: the readme may not contain status labels other than through a generated block.

### RD-STR-065 — The document map omits most of the tree

- **Evidence:** `readme.md`, `AGENTS.md` and `CLAUDE.md` contain no mention of `docs/rd`, `research` or `docs/change-requests` (27 change requests, 460,225 bytes). `prompts/` and `schemas/` appear only in the target layout list. `docs/research/AK-CORE-RD.md` carries the `AK-CORE` name prefix without being one of the nine canonical files.
- **Impact:** A — treats research as normative or does not find it. B, M — do not know which documents are rules and which are background. S — the precedence order does not say where non-normative material ranks.
- **Proposal:** Add a "non-normative material" block to the map: research, hand-offs, pre-stage records. Rename the R&D master so it does not look canonical (for example `docs/research/README.md` plus `rd-master.md`).

### RD-STR-066 — 23 of 26 inspected folders have no README or index

- **Evidence:** No README or index in `ai`, `ai/prep`, `ai/prep/evidence`, `ai/prep/reviews`, `ai/prep/research`, `ai/prep/briefs`, `docs`, `docs/rd`, `docs/rd/research`, `docs/handoffs`, `design`, `design/ak-default/{source,exports,qa,governance}`, `tooling`, `tooling/validators`, `tooling/claude`, `tooling/codex`, `prompts`, `schemas`, `.claude`, `.claude/hooks`. Present in `docs/change-requests` (README and INDEX), `design/ak-default` and `tooling/agents`.
- **Impact:** A — must list and open files to learn a folder's purpose. B — no guidance at any level below the root. M — cannot tell generated from hand-written folders. S — no stated owner per folder.
- **Proposal:** A folder README template of at most 40 lines (purpose; belongs here; does not belong here; owner; generated or hand-written; how to regenerate; status). Required for every directory down to depth 2 and for every Nx project. Created by a generator and checked by a validator. `docs/change-requests/README.md` is a good model.

## B3. State, evidence, research and derived copies

### RD-STR-067 — `ai/prep/` mixes six kinds of content

- **Evidence:** State and logs (`HANDOFF.md`, `BLOCKERS.md`, `DECISIONS.md`, `OPERATIONS-LOG.md`), evidence (524 files in 72 directories, depth up to 7), reviews, research (`ai/prep/research/`, 6 files — a second research location beside `docs/rd/research/`), derived briefs (13 files, 337,745 bytes), machine inventories and a shell script (`rollback.sh`). `ai/` holds 568 files and 3.36 MB; the state an agent needs to resume is `HANDOFF.md` (8,116 bytes).
- **Impact:** A — the resume file is 0.2% of the folder; every search under `ai/` returns logs. B — the folder looks like the centre of the project. M, S — retention and review rules cannot be set per kind.
- **Proposal:** When AK-PREP closes: freeze and move to `ai/archive/prep/` (the spec already makes it read-only then). Research sources go to `docs/research/sources/`. Scripts go to `tooling/`. From AK0 the layout of `AK-CORE.md` 25.1 applies, with `archive/` added and default search rules that skip `evidence/`, `runs/` and `archive/`.

### RD-STR-068 — The spec briefs are stale derived copies

- **Evidence:** `ai/prep/briefs/G01-akcore-parts-0-10.md` states "`AK-CORE.md` (3296 lines total …)" and gives line references. The file now has 3,473 lines. `CLAUDE.md` tells agents to read the spec through briefs with `file:line`. Plan T0.1 says to reuse the briefs "where the documents did not change"; no hash records whether they did.
- **Impact:** A — acts on a paraphrase whose line references are wrong by up to 177 lines; a paraphrase can also differ from the rule. M, S — a second, unreviewed version of the spec exists.
- **Proposal:** Each brief records the SHA-256 of its source, and a validator marks a brief stale when the hash differs. Better: after the split (RD-STR-056) the parts are small enough to read directly, and the briefs retire.

### RD-STR-069 — Evidence has a human index but no machine index, and holds duplicates

- **Evidence:** 524 files: 197 `.log`, 90 `.json`, 60 `.txt`, 40 `.stderr`, 33 `.diff`, 27 `.md`. `ai/prep/EVIDENCE.md` (126 lines) is the index for people. Byte-identical pairs exist: each `codex-selftest/run-*/reviews/*.json` equals its copy under `runs/`; `ds-1.0.0/round-4-gate-draft/qa-results/latest.json` equals `design/ak-default/qa/results/latest.json`.
- **Impact:** A — cannot select evidence by gate or date without reading the Markdown index; duplicates double the hits. M, S — no way to verify that a file still matches the hash recorded when it was captured.
- **Proposal:** `evidence/manifest.jsonl` (id, gate or task, date, path, SHA-256, bytes, producing command), written by `ak evidence add` (T4.2) and back-filled for the pre-stage at import. Store a duplicate once and reference it by hash.

### RD-STR-070 — Templates stored under live instruction-file names

- **Evidence:** `tooling/claude/global/CLAUDE.md` (40 lines) and `tooling/codex/AGENTS.md` (67 lines) are the sources of the user-level configuration that the installer copies outside the repository. Inside the repository they carry the reserved names. Claude Code loads a subdirectory `CLAUDE.md` when it reads a file in that subdirectory (RD-STR-015). Codex concatenates `AGENTS.md` files from the root to the working directory (`RD-AIW-159`).
- **Impact:** A — an agent working in `tooling/claude/global/` receives the global rules a second time as project rules; a later edit to the template takes effect in the repository before it is installed or reviewed as a global change. S — two meanings for one file name.
- **Proposal:** Rename the sources (`CLAUDE.global.md`, `AGENTS.global.md`) and let the installer map the names; or add `claudeMdExcludes` for the template path. Add a validator: `CLAUDE.md` and `AGENTS.md` may exist only at registered instruction paths.

### RD-STR-071 — The planned skill projections triple every skill

- **Evidence:** `AK-CORE.md` 3.1 and 24.1: `skills/` is canonical and is generated into `.claude/skills/` and `.agents/skills/`. The catalog counts 36 workflow and 266 specialist skills. That is up to 906 skill folders for 302 skills.
- **Impact:** A — three search hits per skill; with hundreds of skills "some skills lose their descriptions entirely" (RD-STR-023). M, S — reviews show each skill change three times.
- **Proposal:** Project only the skills enabled for the repository (through `ak.modules.yaml` or a profile). Mark projections as generated and block reads of the source or of the projections, not both. Deliver specialist skills as on-demand references under a small set of workflow skills, or as a versioned plugin.

### RD-STR-072 — `prompts/` mixes generated and hand-written files and two naming styles

- **Evidence:** `prompts/21-INDEPENDENT-REVIEW.md` (generated, with a header; named `21-…` although the ID is `P21`) and `prompts/ds-audit-ak-default.md` (no ID, no generated header, lower case). The spec describes `prompts/` as generated. A 31,512-byte prompt also lives at `docs/handoffs/PROMPT-claude-code-AK-PREP.md`. No README.
- **Impact:** A — cannot tell which prompt file may be edited. B, M — three places and three naming styles for prompts. S — the rule "generated, do not edit" is false for half of the folder.
- **Proposal:** File name = full ID + kebab slug (`P21-independent-review.md`). Hand-written prompts without an ID get one, or move to a separate folder. One README states which files are generated.

### RD-STR-073 — Superseded material is not labelled

- **Evidence:** Two findings schemas: `schemas/review-findings.schema.json` (987 bytes; top-level `findings`, `summary`) and `docs/handoffs/2026-12-05-cowork/codex-findings.schema.json` (2,541 bytes; six top-level properties). `docs/handoffs/` has no README and no banner. Markdown lint ignores the folder.
- **Impact:** A — a search for "findings schema" returns two and gives no reason to prefer one. B, M — read old hand-offs as current instructions. S — history and current truth share one tree.
- **Proposal:** A first-line banner on superseded files ("SUPERSEDED by `<path>` on `<date>`"). `docs/handoffs/` gets a README that marks it as history. Add the folder to the agents' default search exclusions and to the `ak init` prune list.

## B4. Design system folder

### RD-STR-074 — Source and generated output share one level; three near-copies of the component CSS

- **Evidence:** `components/bundle.css` 238,298 bytes; `source/components.css` 171,803; `exports/ak-components.css` 171,717. Tokens: `tokens.json` 125,293; `exports/dtcg/base.tokens.json` 114,856; `exports/ak-default.css` 72,896; `tokens.css` 54,258. Four of the files checked (`bundle.css`, `ak-components.css`, `tokens.css`, `tokens.json`) carry a generated note; `exports/dtcg/base.tokens.json` shows none in its first 400 bytes. `.gitattributes` marks only `package-lock.json` as generated. `tokens.json` at the top level is generated by `source/build.ts` while the folder is called the single source of truth.
- **Impact:** A — a search for a class or token name returns three or four files; an edit to a generated copy is lost. B — cannot tell which file to open. M — large diffs on every build. S — "source of truth" needs a precise file-level meaning.
- **Proposal:** No move now: paths are covered by `SHA256SUMS` and a signed release. Now: add the generated paths to `.gitattributes` (`linguist-generated`) and to the read-deny rules, and add a `GENERATED.md` list (path, source, command). At the next design-system minor version consider `source/` and `dist/` as the only two top-level groups.

### RD-STR-075 — Three npm sub-projects inside a pnpm repository

- **Evidence:** `design/ak-default/qa`, `platforms/expo` and `platforms/angular` each have `package.json` and `package-lock.json` (the Expo lock file is 247,264 bytes). The repository standard is pnpm, and the workspace does not exist yet.
- **Impact:** A — two package managers; lock files appear in searches. B, M — which install command applies where is undocumented at the root. S — these projects are outside future workspace policies (pins, boundaries, Renovate).
- **Proposal:** Decide by ADR at AK3: either join the pnpm workspace, or stay standalone with a README that says so and an explicit exclusion in `pnpm-workspace.yaml`. Until then add the install command to each sub-project README.

### RD-STR-076 — Generated design docs carry no generated marker

- **Evidence:** 112 component `README.md` files (215,471 bytes in total) and 11 `foundations/*.md` files. The lint configuration calls them "generated design-system docs". The first 400 bytes of `components/Button/README.md` and `foundations/02-color.md` contain no generated marker. `foundations/01-brand-layer.md` is byte-identical to `source/templates/brand.md.tpl`.
- **Impact:** A — edits the README instead of the generator input. B, M — the same. S — the release check fails later with a checksum mismatch that does not explain itself.
- **Proposal:** The first line of each generated document is an HTML comment with source and command. It is invisible when rendered and costs no context in instruction files (RD-STR-020).

## B5. Planned layout compared with Part A

### RD-STR-077 — Decisions live in five registers

- **Evidence:** ADR-0001…0021 exist as table rows in `AK-CORE-TRD.md`; `docs/adr/` does not exist yet (planned at T2.1). Other registers: `AK-CORE.md` Appendix C ("Decisions Taken in This Version"), `ai/prep/DECISIONS.md` (PD-nnn), owner decisions D-nn cited in `CHANGELOG.md`, and 27 change requests with a status field.
- **Impact:** A — cannot answer "what was decided about X" from one place. B — does not know that five exist. M, S — two registers can disagree, and precedence is defined only for ADRs.
- **Proposal:** One generated `docs/decisions/INDEX.md` across all five (ID, date, title, status, supersedes, file). ADRs as one file each (RD-STR-028). The TRD table is generated from ADR front matter.

### RD-STR-078 — Project docs use 15 numbered folders; AK-Core's own `docs/` uses another scheme

- **Evidence:** `AK-CORE.md` 3.2: `docs/00-ak-core` … `docs/14-releases`. AK-Core's own `docs/` holds `change-requests`, `handoffs`, `rd`; the spec and plan also name `docs/adr/`, `docs/architecture/`, `docs/security/` and `docs/ADOPTION.md`.
- **Impact:** A — none from the numbers; path-scoped rules already depend on them (`docs/08-api/**`, `docs/09-design/**`). B — numbers help reading order. M — adding a folder between two numbers forces a renumbering or breaks the order; 15 is twice the comfortable list length. S — two schemes to learn, one in the template and one in projects.
- **Proposal:** One scheme for both. Either numbers with gaps (`10-client`, `20-business` …) so that insertions do not renumber, or names without numbers and the order given by `docs/README.md`. Group to at most nine folders, for example requirements, architecture (with `adr/`), data-and-api, design, quality-and-security, operations (with `runbooks/`), releases.

### RD-STR-079 — Platform-first kernel layout spreads a module over up to four trees

- **Evidence:** `libs/kernel/backend/<slug>`, `libs/kernel/web/admin-<slug>`, `libs/kernel/mobile/…`, `libs/contracts/<slug>`. The owner approved platform-first on 2026-12-08 (CR-024, with the trade-off stated there); ADR-0021 is formally decided at T2.1. Tags defined: `kernel:<slug>` and `platform:<…>`; no `type:` dimension.
- **Impact:** A — a module task needs files from three or four distant folders, so one nested instruction file or one sparse path per module is not possible. B — cannot see a module as one thing. M — a module change is a multi-folder PR. S — Nx guidance prefers grouping by domain (RD-STR-001).
- **Proposal:** Keep the decision and add the missing controls. (1) A `type:` tag dimension (RD-STR-009). (2) A generated page per module (`docs/modules/<slug>.md`) listing every part, its path, its public API and its "changes together" list. (3) The tag query for a module stated in `AGENTS.md`. (4) `CODEOWNERS` generated from the `kernel:` tag. (5) The ADR text records the Nx guidance and why platform-first was still chosen.

### RD-STR-080 — Generators arrive after the first modules

- **Evidence:** Plan T9.2 builds the `nx-ak` generators (module, entity, page, skill, adr, rfc). Kernel modules start at T6.1 and T7.1. ADRs are written at T2.1.
- **Impact:** A — creates the structure of the first modules freehand, each run slightly different. M, S — the generator must later be fitted to modules that already differ; early modules need rework to match.
- **Proposal:** Move a minimal `module`, `adr` and `readme` generator to AK3–AK4, before T6. Build the first module with it, correct the generator, and regenerate. Keep the full generator set at T9.2.

### RD-STR-081 — Five path lists must change together on any move

- **Evidence:** Paths are listed separately in `.github/CODEOWNERS` (9 rules; `/ai/approvals/` and `/ai/evidence/` do not exist yet), `.claude/hooks/protected-paths.conf` (24 lines), `.markdownlint-cli2.jsonc` (9 ignore globs), `.gitignore` and `.claude/settings.json` deny rules. The planned `.claude/rules/*.md` add eight more path lists.
- **Impact:** A — a guard that still points to an old path protects nothing, silently. M, S — every restructure carries a hidden checklist.
- **Proposal:** One path registry (for example `governance/paths.yaml`: path, kind, owner, protected, generated, lint, searchable). Generate `CODEOWNERS`, the ignore lists and the deny rules from it. Until it exists, keep the list of dependent files in the restructure change request.

### RD-STR-082 — Very wide tables and template headings inside the spec

- **Evidence:** `AK-CORE.md`: longest line 1,411 characters; 51 lines over 400 characters; 858 table rows. 54 lines start with a hash sign and a space; 38 are real headings (the title, 30 Parts, 7 Appendices) and 16 are inside code blocks (template headings such as `# Phase Summary` and `# ADR-NNNN`, and shell comments). The catalog has 630 table rows.
- **Impact:** A — one search hit returns a 1,400-character row; heading-based splitting and outline tools that ignore code fences split in the wrong places. B, M — rows do not fit a screen or a diff view. S — registries kept as prose tables cannot be validated by schema.
- **Proposal:** Move templates to `templates/` files (already planned) and refer to them by path. Move registries to YAML with generated tables. Table row limit of 200 characters in hand-written documents.

### RD-STR-083 — No home for contribution and placement rules

- **Evidence:** `CONTRIBUTING.md` is absent and is not mentioned in `AK-CORE.md`, the SRS, the TRD, the plan or the readme. `SECURITY.md` and `VERSION` are planned in 3.1 and absent.
- **Impact:** A — none directly; agents have `AGENTS.md`. B — no setup steps and no "where does this go". M — no PR and review rules for people. S — team mode has no onboarding contract.
- **Proposal:** `CONTRIBUTING.md` for people: setup, placement decision tree (RD-STR-045), branch and PR rules, how to run generators. It links to `AGENTS.md` for shared rules and does not restate them.

## B6. Is the split between spec, state, evidence, research and design clear?

| Kind | Where it is now | Clear? | Gap |
|---|---|---|---|
| Specification (normative) | Root, nine files | Partly | Shares the root with entry and agent files; no folder; one file is 278 KB |
| Decisions | TRD table, Appendix C, `ai/prep/DECISIONS.md`, change requests, changelog | No | Five registers, no index |
| State | `ai/prep/HANDOFF.md` and siblings | Partly | Mixed with evidence, briefs and inventories |
| Evidence | `ai/prep/evidence/` | Partly | Human index only; duplicates; raw logs in git |
| Research | `docs/rd/research/` and `ai/prep/research/` | No | Two locations; no index; not in the document map |
| Design system | `design/ak-default/` | Mostly | Source and generated output share one level |
| Agent setup | `.claude/`, `tooling/claude/`, `tooling/codex/`, `tooling/agents/` | Partly | Templates use live instruction names |
| History | `docs/handoffs/` | No | Not labelled as history |

## B7. Proposed target tree (top two to three levels)

```text
ak-core/
├── README.md  AGENTS.md  CLAUDE.md  CONTRIBUTING.md  SECURITY.md  CHANGELOG.md  LICENSE  VERSION
├── AK-CORE.md                      # short index: reading rules + links to docs/spec/core/ (Part numbers unchanged)
├── package.json  pnpm-workspace.yaml  nx.json  tsconfig.base.json  ak.modules.yaml  renovate.json
├── apps/                           # sandbox-api, sandbox-worker, sandbox-web, sandbox-admin, sandbox-mobile
├── libs/
│   ├── kernel/{backend,web,mobile}/<slug>/     # ADR-0021; each with README.md, package.json, tags
│   ├── contracts/<slug>/
│   ├── shared/<name>/
│   └── api-client/                 # generated
├── tooling/                        # ak-cli, nx-ak, validators, agents, claude, codex, design-qa, doc-builder, page-map-builder, context, metrics
├── infra/                          # docker, caddy, nginx, scripts, cloudflare, observability
├── design/                         # ak-default, brand, claude-design, approved, reviews, inbox
├── agent-kit/                      # agent-facing sources
│   ├── skills/{workflow,specialist,shared}/
│   ├── prompts/                    # one file per prompt (source)
│   ├── catalogs/                   # registries, tags.yaml, id-prefixes.yaml
│   └── evals/
├── governance/                     # gates/, schemas/, markets/, templates/, paths.yaml, exceptions
├── docs/
│   ├── README.md                   # start here by role; generated INDEX.md beside it
│   ├── spec/
│   │   ├── core/                   # part-00-… part-29-…, appendix-a-… appendix-g-…
│   │   ├── brs.md  prd.md  srs.md  trd.md
│   │   ├── plan/                   # one file per stage + generated overview
│   │   └── catalog.md              # generated from agent-kit/catalogs
│   ├── adr/                        # 0001-<slug>.md …, generated index
│   ├── decisions/INDEX.md          # generated: ADR, CR, D-, PD-, Appendix C
│   ├── modules/<slug>.md           # generated per-module page
│   ├── guides/                     # tutorials and how-to (adoption, troubleshooting)
│   ├── operations/runbooks/
│   ├── change-requests/
│   ├── research/                   # INDEX.md, register, RD-Rnn-….md, sources/   (pruned by ak init)
│   └── history/                    # former docs/handoffs                         (pruned by ak init)
├── ai/
│   ├── PROGRESS.json  CURRENT-STATE.md  HANDOFF.md  TODO.md …   # 25.1 state files
│   ├── evidence/                   # manifest.jsonl + records
│   ├── reviews/  approvals/  conflicts/  handoffs/  recovery/
│   ├── runs/                       # ignored by git
│   └── archive/prep/               # frozen pre-stage record
└── .claude/  .agents/  .github/  .mcp.json  .nvmrc  .editorconfig  .gitattributes  .gitignore
```

Nine visible top-level directories instead of fifteen. The names `agent-kit/` and the grouping under `governance/` are proposals. The smaller alternative keeps the fifteen directories of Part 3.1 and moves only the spec and the research.

## B8. Migration order that keeps IDs and links valid

Rules for every step: one change request and one PR per step; `git mv` only, so history follows; no content edits in a move commit; `check-references.mjs` passes before and after; the five path lists of RD-STR-081 are updated in the same PR; requirement IDs, Part numbers, section numbers, CR numbers and research item IDs never change.

| Step | When | What | Why links stay valid |
|---|---|---|---|
| 0 | Now (AK-PREP), no moves | Folder READMEs and indexes; generated markers and `.gitattributes`; read-deny rules; fix the stale readme; `claudeMdExcludes` for the two templates; research index and register; decisions index | Files are added, comments inserted and one status text corrected; no path changes |
| 1 | AK0, before the `AK-SPEC` sign-off | Split `AK-CORE.md` into `docs/spec/core/`; keep `AK-CORE.md` as index; move the other spec files to `docs/spec/` with a one-line pointer file left at each old path for one release | "`AK-CORE.md` Part N" still opens the index, which links to the part; old paths still resolve through the pointer files; the alias map lets the validator accept both forms |
| 2 | AK0, same window | `README.md` rename (if approved); zero-padded research file names; `docs/rd` → `docs/research`; `docs/handoffs` → `docs/history` with banners | Redirect table in each index; item IDs unchanged |
| 3 | AK3, with the workspace | Create `apps/`, `libs/`, grouped `agent-kit/` and `governance/` directly in their final place; path registry; minimal generators; `CONTRIBUTING.md` | These directories do not exist yet, so nothing moves |
| 4 | AK4 (T4.2, T4.4) | Evidence import with manifest; freeze `ai/prep` into `ai/archive/prep`; catalog to YAML with generated view; per-prompt files become the source | Import records old path and hash in the manifest; generated views keep the old headings and IDs |
| 5 | Next design-system minor | `source/` and `dist/` split, if still wanted | New `SHA256SUMS` and signed tag; migration note in the design-system governance file |
| 6 | After 1.0 | Remove pointer files; optional docs site | One release of overlap has passed |

Step 1 is placed before `AK-SPEC` because the four requirement documents are `PROPOSED` until that sign-off; afterwards the same move needs the change-impact procedure of Appendix G.

---

# Top 10 takeaways for AK-Core

1. Split `AK-CORE.md` (278 KB, about 70,000 tokens) by Part and keep a short index under the old name; it is the single largest obstacle for agents and people.
2. State each fact once and generate every copy; a measured test showed agents follow an outdated page even after noticing the contradiction.
3. Fix the entry point first: `readme.md` says nothing exists as code while 1,235 files do.
4. Add a README or index to every folder down to depth 2; 23 of 26 inspected folders have none.
5. Decide how nested instructions reach both agents: with a root `CLAUDE.md`, Claude Code does not read nested `AGENTS.md` files by default.
6. Reserve the names `CLAUDE.md` and `AGENTS.md` for live instructions; two templates in `tooling/` use them today.
7. Add a `type:` tag dimension and a closed tag vocabulary; the spec has only `kernel:` and `platform:` tags.
8. Move minimal generators before the first kernel module (T9.2 is three weeks after T6.1).
9. Separate state, evidence, research and history, and add a machine-readable evidence manifest; the resume file is 0.2% of `ai/`.
10. Limit the root to conventional files and nine directories; the planned layout reaches about 47 root entries.

---

# Owner questions

Each question has the recommended option first.

**Q1. What happens to the large spec files?**

- A. Split `AK-CORE.md` by Part into `docs/spec/core/` and keep `AK-CORE.md` as a short index; move the other spec files to `docs/spec/`. *(Recommended.)* Reason: each part then fits one read, and every existing "Part N" reference still resolves.
- B. Keep the nine files whole and generate read-only per-part views plus an index.
- C. Keep everything as it is and rely on briefs.

**Q2. When is the restructuring done?**

- A. In two steps: additions with no moves now, moves at AK0 before the `AK-SPEC` sign-off. *(Recommended.)* Reason: the baseline is then signed in its final form, and the number of references to update is at its lowest.
- B. Everything at AK3, together with the workspace.
- C. Everything now, inside AK-PREP.
- D. After 1.0.

**Q3. Which name does the root entry file have?**

- A. `README.md` everywhere. *(Recommended.)* Reason: 118 files already use it, and tools and newcomers create that name by default.
- B. Keep `readme.md` at the root and `README.md` elsewhere, with a validator and a written reason.
- C. `readme.md` everywhere.

**Q4. How many top-level directories?**

- A. At most nine, with agent assets grouped under one parent and governance assets under `governance/`. *(Recommended.)* Reason: nine of the fifteen planned directories do not exist yet, so grouping costs little more than spec text.
- B. Keep the fifteen directories of Part 3.1 and move only the spec and the research.
- C. No limit.

**Q5. Where does research live?**

- A. `docs/research/` with a generated index and an item register, removed from client projects by `ak init`. *(Recommended.)* Reason: it stays next to the spec it informs and never reaches a client repository.
- B. Keep `docs/rd/` and add only an index.
- C. A separate repository.

**Q6. Nested instruction files?**

- A. Two levels: the root, plus one generated pair (`AGENTS.md` and a one-line `CLAUDE.md` that imports it) per app and per library group. *(Recommended.)* Reason: both agents then read the same local rules, and the count stays near ten files.
- B. Root only, plus path-scoped rules in `.claude/rules/` (Claude Code only; Codex gets the content through the adapter prompt).
- C. One pair per library (more than 40 files).

**Q7. Per-library README?**

- A. A fixed generated template with required sections (purpose, public API, commands, configuration, events, permissions, changes together, status), at most 300 lines, checked by a validator. *(Recommended.)* Reason: a reader finds the same answer in the same place in all 30 modules.
- B. A short free-form README with purpose and commands only.
- C. No README; the module manifest is the only description.

**Q8. A generated docs site?**

- A. Not before 1.0; a generated `docs/INDEX.md` now. *(Recommended.)* Reason: agents read Markdown, and a site adds a build and pins without adding content.
- B. A site from AK3.
- C. Never.

**Q9. A maximum file size rule?**

- A. Enforced limits with a registered exception list: document 500 lines or 40 KB, source file 400 lines, instruction file 200 lines, table row 200 characters. *(Recommended.)* Reason: a limit that only warns is ignored by agents and by people under time pressure.
- B. The same limits as warnings only.
- C. No rule.

**Q10. How is a kernel module seen as one thing under the platform-first layout?**

- A. Keep platform-first and add a generated page per module, a `type:` tag dimension and tag-based `CODEOWNERS`. *(Recommended.)* Reason: it keeps the decision of 2026-12-08 and closes the navigation gap it creates.
- B. Keep platform-first with tag queries only.
- C. Reopen the layout at T2.1 with the Nx guidance as new evidence.

**Q11. Skill projections (`.claude/skills/`, `.agents/skills/`)?**

- A. Commit projections of the enabled subset only, marked as generated, with a drift check. *(Recommended.)* Reason: skills are present on every surface without a build step, and search returns far fewer copies.
- B. Do not commit projections; build them at session start.
- C. Commit all 302 skills in all three places.

**Q12. Evidence storage?**

- A. A manifest in git, and raw logs above 100 KB compressed in git. *(Recommended.)* Reason: the audit trail stays complete in one place with no extra infrastructure.
- B. Everything raw in git, as now.
- C. A manifest in git and raw logs outside git, referenced by hash.

**Q13. When do generators arrive?**

- A. Minimal `module`, `adr` and `readme` generators at AK3–AK4, the full set at T9.2. *(Recommended.)* Reason: the first modules are then created by the tool that all later modules use.
- B. Keep T9.2 and regenerate the early modules afterwards.
- C. Keep T9.2 and accept differences in the early modules.

---

# Source list

| Key | Source | Date | Use |
|---|---|---|---|
| S1 | Nx docs, "Folder structure" — <https://nx.dev/docs/kb/folder-structure.md> | not stated; fetched 2026-12-18 | Fetched (summary) |
| S2 | Nx docs, "Enforce module boundaries" — <https://nx.dev/docs/kb/enforce-module-boundaries> | not stated | Context7 |
| S3 | Nx docs, "Tag in multiple dimensions" — <https://nx.dev/docs/guides/enforce-module-boundaries/tag-multiple-dimensions> | not stated | Context7 |
| S4 | Nx docs, "TypeScript project linking" — <https://nx.dev/docs/kb/typescript-project-linking> | not stated | Context7 |
| S5 | Nx docs, "Switch to workspaces and project references" — <https://nx.dev/docs/kb/switch-to-workspaces-project-references> | not stated | Context7 |
| S6 | Nx docs, "Crafting your workspace" — <https://nx.dev/docs/getting-started/tutorials/crafting-your-workspace> | not stated | Context7 |
| S7 | Nx docs, "AI setup" — <https://nx.dev/docs/getting-started/ai-setup> | not stated | Context7 |
| S8 | Nx docs, "Enhance your AI coding agent" — <https://nx.dev/docs/features/enhance-ai> | not stated | Context7 |
| S9 | Nx docs, "Sync generators" — <https://nx.dev/docs/concepts/sync-generators> | not stated | Located only |
| S10 | Nx docs, "Conformance reference" — <https://nx.dev/docs/platform-features/enterprise/conformance-reference> | not stated | Located only |
| S11 | Claude Code docs, "How Claude remembers your project" — <https://code.claude.com/docs/en/memory.md> | not stated; fetched 2026-12-18 | Fetched (full text) |
| S12 | Claude Code docs, "Set up Claude Code in a monorepo or large codebase" — <https://code.claude.com/docs/en/large-codebases.md> | not stated; fetched 2026-12-18 | Fetched (full text) |
| S13 | GitHub Blog, "How to write a great agents.md: Lessons from over 2,500 repositories" — <https://github.blog/ai-and-ml/github-copilot/how-to-write-a-great-agents-md-lessons-from-over-2500-repositories/> | 2025-11-19 | Fetched (summary) |
| S14 | Paipuru, "CodeCompass: Navigating the Navigation Paradox in Agentic Code Intelligence" — <https://arxiv.org/abs/2602.20048> | 2026-02-23 | Fetched (abstract, summary) |
| S15 | Sourcegraph, "Why coding agents fail in large codebases (and what to do about it)" — <https://sourcegraph.com/blog/why-coding-agents-fail-large-codebases> | 2026-05-08 | Fetched (summary) |
| S16 | Microsoft developer blog, "Do inconsistent docs hurt AI coding agents?" — <https://developer.microsoft.com/blog/do-inconsistent-docs-hurt-ai-coding-agents/> | 2026-11-25 | Fetched (summary) |
| S17 | Diátaxis, "Diátaxis in complex hierarchies" — <https://diataxis.fr/complex-hierarchies/> | not stated | Fetched (summary) |
| S18 | Diátaxis — <https://diataxis.fr/> | not stated | Located only |
| S19 | MADR, Markdown Any Decision Records — <https://adr.github.io/madr> | not stated | Located only |
| S20 | Backstage TechDocs, "Creating and publishing your docs" — <https://backstage.io/docs/features/techdocs/creating-and-publishing> | not stated | Located only |
| S21 | GitHub Docs, "About READMEs" — <https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes> | not stated | Located only |
| S22 | GitHub Docs, "Creating a default community health file" — <https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/creating-a-default-community-health-file> | not stated | Located only |
| S23 | GitHub Docs, "Customizing how changed files appear on GitHub" — <https://docs.github.com/en/repositories/working-with-files/managing-files/customizing-how-changed-files-appear-on-github> | not stated | Located only |
| S24 | Angular, style guide — <https://angular.dev/style-guide> | not stated | Located only |
| S25 | Expo docs, "Work with monorepos" — <https://docs.expo.dev/guides/monorepos/> | not stated | Located only |
| S26 | DEV Community, "I made stale coding-agent context fail CI instead of failing silently" — <https://dev.to/agentskit/i-made-stale-coding-agent-context-fail-ci-instead-of-failing-silently-3434> | not known | Located only (title) |
| L1 | Description of the file-reading tool in this agent session ("returns up to 25,000 tokens a call") | 2026-12-18 | Local |
| L2 | Local measurements on `/home/user/Ak-Core` (`ls`, `find`, `wc`, `grep`, `awk`, `sha256sum`) | 2026-12-18 | Local |

Earlier catalogs referenced, not repeated: `RD-R5` (`RD-AIW-009`, `RD-AIW-159`), `RD-R7` (`RD-DOC-059`), `RD-R13` (`RD-AGO-040`), `RD-R25` (`RD-AIW-235`).
