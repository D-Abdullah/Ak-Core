---
title: "RD-R23 — Delivery speed through reusable foundations"
date: 2026-12-18
status: RESEARCH (non-normative)
author: rd-delivery-speed
id_prefix: RD-SPD
item_count: 87
target_item_count: "about 80"
---

# RD-R23 — Delivery speed through reusable foundations

## 1. Header

**Scope.** What makes template repositories, starter kits, boilerplates, internal platforms, golden paths, code generators and reusable kernels speed up the delivery of many different client projects, and why such foundations fail or are abandoned. AK-Core is such a foundation: a template repository plus a 30-module kernel, planned over about 24 weeks before the first client project, built by one senior engineer with AI agents. The catalog covers: evidence on starter kits, template drift and update propagation, versioning and support, premature abstraction and build-first versus extract, agency and platform lessons at solo scale, generators, module optionality, discoverability for agents, honest speed metrics, measured AI-assisted throughput, the fastest safe path to a first real project, and maintenance, bus factor and licensing.

**Not repeated.** Code-level clean-code rules (RD-R3, including the code-level rule of three in RD-CCA-006), foundational documents and the Golden Path ADR pack (RD-R7, RD-DOC-067), and the architecture phase including walking skeletons for non-default choices (RD-R8) are referenced, not restated. The 2025 METR trial is already cited in RD-R5; this file adds only the 2026 follow-up.

**Method.**

1. Spec mapping by `grep` on `AK-CORE.md`, `AK-CORE-SRS.md`, `AK-CORE-BRS.md` and `AK-Core-Master-Implementation-Plan.md`. The "AK-Core implication" field says `Covered`, `Partial` or `GAP` where a grep result supports it. Facts found this way: distribution as a template copied per project with `ak init` and `ak sync` ("merges newer AK-Core versions from the upstream remote on a branch and runs all gates", Part 3.1); semantic versioning with a version pin in `docs/00-ak-core/VERSION` and "codemods or migration guides" (roadmap part); pack harvest lifecycle (10.1); decisions D1 (AK-Core first, fully) and D4 (all 30 modules in 1.0); plan target of 24 weeks (range 22–26) with upper effort ≈ 133 working days against ≈ 125 available (plan section 7); BRS risk RK-02 "over-engineering the platform before real use".
2. Web research on 2026-12-18: **18 WebSearch calls** and **8 WebFetch calls** (the hard limit). All eight fetches returned content.
3. Tool behaviour was checked in current documentation through Context7 (2 library lookups, 3 documentation queries; not part of the web budget): Nx migration generators, Nx Release, Copier update.

**Limitations (stated honestly).**

- WebSearch returned titles and URLs only, no snippets. A source that was not fetched is labelled `PARTIALLY_VERIFIED`, and the claim is limited to what its title says.
- Several fetched pages were served from stored copies (retrieval dates between 2026-09-29 and 2026-12-18). The content may have changed since.
- No independent, longitudinal data on starter-kit outcomes after 6 to 12 months was found. The public reports are blog posts, and most are written by people who sell a kit. The two fetched reports ([S03], [S08]) are of this kind; their numbers are anecdotes.
- The DORA 2025 report was read through an InfoQ summary [S06], not the report PDF.
- METR time-horizon pages, the GitClear report, platform-engineering articles, the GitHub and GitLab template-sync discussions, shadcn/ui update guidance, React2Shell advisories and all "in-house framework" essays are known by title only.
- Git merge behaviour on pruned copies, Cruft, git subtree, Plop, Hygen, jscpd, Angular's deprecation policy, Expo prebuild, app-store review and account-verification durations, Team Topologies, SPACE, Brooks and the Knight Capital case are cited from knowledge without a source opened in this session. These items are `UNVERIFIED`.
- Nothing was installed or run. The proposed sync mechanism (RD-SPD-011) is a design derived from verified parts; the combination is untested.
- Thresholds marked "proposed" are this report's suggestions, not values from a source.
- Legal items are not legal advice.

**Confidence labels.** `VERIFIED` = source opened in this session (web fetch or Context7 documentation) and it supports the claim. `PARTIALLY_VERIFIED` = title or URL only, or the source supports part of the claim. `UNVERIFIED` = own knowledge or analysis, no source opened.

**Item format.** Problem / Why it matters / Remedy (2026) / AK-Core implication / Source.

---

## 2. Catalog

### A. What the evidence says about boilerplates and starter kits

#### RD-SPD-001 — The evidence base is thin and vendor-authored
- **Problem:** Public reports on "starter kit after 6 months" are mostly blog posts by kit vendors. No independent study was found.
- **Why it matters:** Speed claims for foundations, including AK-Core's own, cannot be borrowed from the market. The fetched article on boilerplate debt [S03] is written by a boilerplate seller and gives only anecdotal numbers.
- **Remedy (2026):** Treat every multiplier as a hypothesis. Collect own data from the first projects.
- **AK-Core implication:** Metric "foundation ledger" (RD-SPD-050): hours spent on the kernel against measured cycle times of projects. No speed multiplier appears in a proposal until the ledger has data from two projects. `GAP`.
- **Source:** [S03], [S42] — `VERIFIED`

#### RD-SPD-002 — The abstraction trap
- **Problem:** Kits wrap authentication and payments in custom hooks and proprietary patterns. The buyer then debugs the kit author's model, not their own code.
- **Why it matters:** [S03]: "Suddenly you're not debugging your code. You're reverse-engineering someone else's mental model at 2am." The same article describes a buyer who expected to save 3 weeks and spent 4 weeks fighting abstractions (anecdote).
- **Remedy (2026):** Thin wrappers. Count the layers between project code and the vendor API. [S03] asks for "one obvious way to do each thing" and "boring, well-documented dependencies".
- **AK-Core implication:** Policy "layer budget": at most two kernel layers (port and adapter) between a module's public API and a third-party SDK. The module README shows the call path. Review rejects a third layer without an ADR. `GAP`.
- **Source:** [S03] — `VERIFIED`

#### RD-SPD-003 — The whiteboard test
- **Problem:** A foundation saves time only if its user can explain its main flows without reading the code.
- **Why it matters:** [S03] proposes the test: after a day with the codebase, explain sign-up, payment failure, sessions and subscription webhooks. If that fails, the kit is not saving time. A human dev team joining an AK-Core project is in the buyer's position.
- **Remedy (2026):** Each module documents its flows in about ten lines and one sequence diagram.
- **AK-Core implication:** Module README template section "Flows". Agent check: a fresh agent with only the README answers a fixed set of flow questions; wrong answers fail the module's documentation gate. `GAP`.
- **Source:** [S03] — `VERIFIED`

#### RD-SPD-004 — Day-one deletion
- **Problem:** A kit that cannot be cut down leaves code the project does not need.
- **Why it matters:** [S03] says good boilerplates let you "delete 40% on day one". Residual code is dead weight for humans, agents and security review.
- **Remedy (2026):** Pruning is a tested feature, not a manual task.
- **AK-Core implication:** `ak init` prunes (`Covered`, Part 3.1). Add a proof: after pruning, CI finds no dangling import, route, navigation entry, permission, job or environment key of a removed module. Test "core-only" and each archetype preset (RD-SPD-025). `Partial`.
- **Source:** [S03] — `VERIFIED`

#### RD-SPD-005 — Maintainer risk
- **Problem:** The user of a kit depends on its maintainer.
- **Why it matters:** [S03]: if the maintainer disappears, the buyer may be unable to debug billing issues. AK-Core has one maintainer, and clients own platforms built on it.
- **Remedy (2026):** Deliver everything a third party needs to maintain the project without the author.
- **AK-Core implication:** Gate `ak handover:verify` before delivery (RD-SPD-082). `GAP`.
- **Source:** [S03] — `VERIFIED`

#### RD-SPD-006 — "Lifetime updates" reach the kit, not the projects started from it
- **Problem:** Kits are sold with lifetime updates ([S08] offers "one payment with lifetime updates"). The updates change the kit. A project already started from it must port them by hand.
- **Why it matters:** After a few months of project work the port is not done, and the project stays on the old version, including its security defects. Titles such as "Hidden costs of SaaS boilerplates nobody talks about" [S42] point at this cost; the articles were not opened.
- **Remedy (2026):** Decide the update channel when the foundation is designed, and state in the contract what "updates" means.
- **AK-Core implication:** Contract annex names the update scope (which zone, RD-SPD-011), the channel (`ak sync`) and the end date (RD-SPD-029). `GAP`.
- **Source:** [S08], [S42] — `PARTIALLY_VERIFIED`

#### RD-SPD-007 — Kits that last are extracted by their heaviest user
- **Problem:** A kit built ahead of use encodes guesses. A kit extracted from delivered work encodes fixes.
- **Why it matters:** [S08] (a solo design engineer, promotional article) describes a kit that came from client work: "every patch folded back into one boilerplate instead of into a client repo I would abandon." The author is the kit's heaviest user, so the schema cannot rot and a framework major cannot be skipped. Claimed saving: the first three days of each project (not measured).
- **Remedy (2026):** The owner uses the foundation on a real project as early as possible and feeds every fix back.
- **AK-Core implication:** Harvest lifecycle (`Covered`, 10.1) and the first-project feedback loop (AK9). The gap is timing: the first real use is planned after week 24 (RD-SPD-041).
- **Source:** [S08] — `VERIFIED`

#### RD-SPD-008 — Incidents are the best source of kit content
- **Problem:** Guards that matter come from failures, not from planning.
- **Why it matters:** [S08] lists the incidents behind the kit's rules: a CMS migration that wiped a dataset, a CDN that served a stale image for three weeks, a webhook that fired twice and corrupted a sitemap.
- **Remedy (2026):** Every production incident in a delivered project becomes a kernel regression test and a harvest ticket.
- **AK-Core implication:** Policy "incident-to-kernel": a postmortem is closed only when the kernel has a failing-then-passing test for the cause, or a recorded reason why the cause is project-specific. `GAP`.
- **Source:** [S08] — `VERIFIED`

### B. Template drift and update propagation

#### RD-SPD-009 — A project created from a template has no update channel by default
- **Problem:** Template features of code hosts create a new repository. They do not keep a link for later updates.
- **Why it matters:** Users ask for it repeatedly: GitHub community discussions "How to sync repository template changes?" [S20] and "Is it possible to automatically sync updates from template repositories to derived repositories?" [S20], and a GitLab feature request for syncing template changes to projects created earlier [S23]. Third-party actions exist to fill the gap [S21].
- **Remedy (2026):** Design the update mechanism before the first project is created. It cannot be added cleanly afterwards.
- **AK-Core implication:** `ak sync` exists in the spec (`Covered` as intent). The mechanism needs an ADR and a spike before AK4 freezes `ak init` (RD-SPD-010, 011).
- **Source:** [S20], [S21], [S23] — `PARTIALLY_VERIFIED`

#### RD-SPD-010 — A full upstream merge into a pruned, renamed copy produces structural conflicts
- **Problem:** The spec defines `ak sync` as an upstream merge on a branch. After `ak init` has pruned modules and renamed apps, a merge meets modify/delete conflicts on every pruned module and rename conflicts on every renamed path. If the copy does not share history with upstream, git treats the histories as unrelated.
- **Why it matters:** The cost of each sync grows with every kernel release and every project edit. Syncs get postponed, then abandoned. This is the usual end of template-based foundations.
- **Remedy (2026):** Replace "merge everything" with path-scoped rules (RD-SPD-011). Prove it with a spike.
- **AK-Core implication:** Spike before the `AK-KERNEL-CORE` gate: create a pruned sandbox copy at kernel version N, make typical project edits, sync to N+1 and N+2, and record conflicts and owner minutes. The result decides the ADR. `GAP` (the current text is exactly the risky design).
- **Source:** git behaviour from knowledge; not tested here — `UNVERIFIED`

#### RD-SPD-011 — Three ownership zones decide how each path is updated
- **Problem:** One update rule for all files fails, because files have different owners.
- **Why it matters:** Kernel code should never be edited in a project; scaffold files are edited by both sides; project code belongs to the client.
- **Remedy (2026):** Zone K (kernel-owned: `libs/kernel/**`, kernel tools, agent setup) is replaced wholesale from the kernel release. Zone S (shared scaffold: root configuration, CI workflows, dependency versions) is updated by three-way merge or codemod (RD-SPD-014, 026). Zone P (project-owned: apps, project libraries, project documents) is never touched.
- **AK-Core implication:** File `ak.zones.yaml` in the kernel lists the zone of every path pattern. `ak sync` applies the zone rule. CI fails when a path has no zone. The parts are taken from [S05] (path-scoped replace with a tracking file) and [S12] (three-way update); the combination is an untested proposal. `GAP`.
- **Source:** [S05], [S12] — `PARTIALLY_VERIFIED`

#### RD-SPD-012 — Pull-based, path-scoped sync with a tracking file (a published ADR)
- **Problem:** A template owner needs a way to deliver updates to repositories it does not control.
- **Why it matters:** A public ADR (status Accepted, 2025-10-01) [S05] chose this design: each derived repository runs a workflow, daily and on manual trigger; it diffs only the paths listed in a sync configuration from the last synced template commit (stored in a tracking file) to the template head; it replaces changed directories and copies changed files; it opens or updates one pull request. Rejected options: push-based updates (need write access to every repository), a manual process (relies on people remembering), webhooks (set-up complexity, pull-request spam) and git submodules (cannot sync selectively).
- **Remedy (2026):** Use the same shape: pull, path scope, tracking file, one pull request.
- **AK-Core implication:** `ak sync` opens or updates exactly one pull request per project. Lock file `.ak/sync.lock` records kernel version, commit and per-zone hashes. The pull-request body is computed: changelog entries, migrations run, files replaced, conflicts. An issue is opened only when a human decision is needed or the run fails. Pull fits "the client owns the project code": the owner never needs write access to a client repository.
- **Source:** [S05] — `VERIFIED`

#### RD-SPD-013 — Every sync creates review load
- **Problem:** Each kernel release produces one pull request per delivered project.
- **Why it matters:** [S05] lists the consequences: ongoing review load, dependency on the template staying reachable, and up to 24 hours of delay. For one owner, N projects mean N reviews per release.
- **Remedy (2026):** Release the kernel in batches. Keep security patches minimal and separate from feature releases.
- **AK-Core implication:** Release cadence policy: one minor kernel release per month at most (proposed); patch releases only for security and data-loss defects. Metric "sync cost": owner minutes per project per release, recorded in the sync pull request. `GAP`.
- **Source:** [S05] — `VERIFIED`

#### RD-SPD-014 — Copier-style update: re-render old and new, replay the project's changes
- **Problem:** Scaffold files (Zone S) are edited by the project and by the kernel. A wholesale replace would destroy project edits.
- **Why it matters:** Copier solves this for templates [S12]. Its update re-renders the old template version, computes the project's own diff against it, renders the new version, and replays the project's diff. Hunks that no longer apply are merged three-way and shown as inline conflict markers (default) or as `.rej` files. The documentation recommends a pre-commit hook that forbids committing conflict markers.
- **Remedy (2026):** Use the same algorithm for Zone S, in the `ak` CLI or with a pinned Copier (ADR; Copier is a Python tool and compares tags by PEP 440, not by npm semver).
- **AK-Core implication:** `ak sync` step "scaffold": re-render at the old and new kernel versions from stored init answers, three-way merge, and a hook that blocks conflict markers and `.rej` files. `GAP`.
- **Source:** [S12] — `VERIFIED`

#### RD-SPD-015 — Init answers must be stored, or an update cannot be reproduced
- **Problem:** A three-way update needs the old render. That needs the answers given at creation.
- **Why it matters:** Copier's stated conditions for a good update are: a valid answers file in the project, a template versioned with git tags, and a project under git with a clean status [S12].
- **Remedy (2026):** Persist every `ak init` input and the kernel version it ran against.
- **AK-Core implication:** `ak.modules.yaml` records modules and markets (`Covered`). Add the remaining init answers (names, archetype, platform set) and the kernel commit to `.ak/sync.lock`. `ak doctor` fails when the lock is missing or does not match the kernel zone. `Partial`.
- **Source:** [S12] — `VERIFIED`

#### RD-SPD-016 — Drift check in the project's CI
- **Problem:** A project falls behind the kernel silently.
- **Why it matters:** Cruft, a Cookiecutter-based updater, stores the template commit in the project and offers a check command for CI that fails when the project is behind the template (from knowledge; the repository was found by title only [S44]).
- **Remedy (2026):** A scheduled check that reports versions behind and pending security advisories.
- **AK-Core implication:** `ak sync --check` as a weekly CI job in every project: warns when the project is behind, fails when it is behind a release marked `security`. `GAP`.
- **Source:** [S44] — `UNVERIFIED`

#### RD-SPD-017 — Versioned packages versus copied source
- **Problem:** Kernel code can reach a project as published packages or as source inside the repository.
- **Why it matters:** Packages give a clean version boundary, lockfile pins and automated update pull requests, and nobody edits them locally. They cost a build and publish pipeline for each platform (Angular libraries, React Native libraries, ESM server packages), registry credentials in every client CI, a dependency on the owner's registry, and source that is harder for the client and for agents to read. Copied source is readable, patchable and works without a registry; its cost is silent local edits.
- **Remedy (2026):** For one owner and client-owned repositories: source in Zone K with integrity enforcement (RD-SPD-019). Revisit packages when a human team or more than a handful of projects makes the publishing pipeline worth its cost.
- **AK-Core implication:** ADR "kernel distribution form" with both options and the revisit trigger. Owner question 1.
- **Source:** analysis — `UNVERIFIED`

#### RD-SPD-018 — Copied-source UI libraries show the same trade-off in public
- **Problem:** The "open code" model distributes components as source that the project owns. Updates then need guidance.
- **Why it matters:** Titles found: a Vercel Academy lesson "Updating and maintaining components", an article "Keeping copied components updated", and a community thread "Centralized shadcn/ui component library vs. per-repo usage for enterprise teams" [S24]. The update problem is common enough to need its own documentation.
- **Remedy (2026):** Separate what a project is expected to change (theme, tokens, composition) from what it should not (behaviour, accessibility).
- **AK-Core implication:** UI zone rule: tokens and theme values live in Zone P; component behaviour lives in Zone K; a project adds a variant by wrapping, not by editing. This is where a "premium bespoke design" project will most want to edit, so the rule needs an escape (RD-SPD-020).
- **Source:** [S24] — `PARTIALLY_VERIFIED`

#### RD-SPD-019 — "Just this once" edits to kernel code end the update path
- **Problem:** With source in the repository, an agent or developer fixes a kernel bug in place.
- **Why it matters:** The next wholesale replace removes the fix, or the fix blocks the replace. Either way the project stops syncing.
- **Remedy (2026):** An integrity manifest and recorded patches. The model is the package-manager patch feature: a patch file with a reason, re-applied after each update.
- **AK-Core implication:** `ak doctor --kernel-integrity` compares Zone K with the checksum manifest of the pinned kernel version; CI fails on a difference unless a file in `patches/kernel/` (reason, kernel issue reference) explains it. `ak sync` re-applies patches; a patch that no longer applies blocks the sync pull request. Each patch opens a kernel issue. `GAP`.
- **Source:** analysis — `UNVERIFIED`

#### RD-SPD-020 — Explicit eject instead of a silent fork
- **Problem:** Some projects will need to change a kernel module beyond its extension points.
- **Why it matters:** Tools that offered a one-way "eject" left users without updates; tools that regenerate derived projects from configuration avoid the fork (from knowledge, not checked). A silent fork is worse than both: nobody knows that the module no longer receives fixes.
- **Remedy (2026):** Make leaving the path a recorded, visible decision.
- **AK-Core implication:** `ak eject <module>` moves a module from Zone K to Zone P, sets `ownership: project` in `ak.modules.yaml`, and stops kernel updates and security patches for it. It needs an owner approval record and a change record. The fleet register (RD-SPD-023) shows ejected modules. `GAP`.
- **Source:** analysis — `UNVERIFIED`

#### RD-SPD-021 — Git submodule and subtree for the kernel
- **Problem:** Git has two built-in ways to embed one repository in another.
- **Why it matters:** [S05] rejected submodules because they "cannot sync selectively". A subtree keeps the source in the project with no extra clone step and is used in practice for vendored packages (title only, [S32]). A subtree maps one prefix to one upstream; a kernel that is pruned per project is a subset of many directories, which a single prefix cannot express.
- **Remedy (2026):** Replace by manifest (RD-SPD-011) instead of submodule or subtree.
- **AK-Core implication:** The distribution ADR records submodule and subtree as rejected options with these reasons, so agents do not propose them again.
- **Source:** [S05], [S32] — `PARTIALLY_VERIFIED`

#### RD-SPD-022 — One repository per client project; the kernel in its own repository
- **Problem:** Many client projects can live in one monorepo or in one repository each.
- **Why it matters:** Clients own their project code. A shared multi-client monorepo mixes ownership, access and confidentiality and makes handover hard; it would also put client code next to the kernel, against the rule that client code never enters AK-Core. One repository per client (each an Nx workspace) costs N pull requests for a cross-project change. Guidance titles: GitHub Well-Architected "Exploring repository architecture strategy", Nx "Monorepo vs polyrepo" [S30], [S31].
- **Remedy (2026):** Polyrepo across clients, monorepo inside each project, plus fleet tooling for cross-project work.
- **AK-Core implication:** `Covered` by the template-copy model. The missing part is fleet tooling (RD-SPD-023).
- **Source:** [S30], [S31] — `PARTIALLY_VERIFIED`

#### RD-SPD-023 — A fleet register: which project runs which kernel version
- **Problem:** Without an inventory, a security fix cannot be targeted and support obligations cannot be seen.
- **Why it matters:** In [S05] the tracking file records which template commit each derived repository matches. With client-owned repositories the owner needs the same fact outside those repositories.
- **Remedy (2026):** A private register: project, kernel version, enabled and ejected modules, support tier and end date, last sync date, contact.
- **AK-Core implication:** The register contains client names, so it must live outside the AK-Core repository (project-agnostic rule), in a private operations repository. AK-Core ships only the schema and the command `ak fleet report`, which reads each project's `VERSION`, `ak.modules.yaml` and SBOM. `GAP`.
- **Source:** [S05] — `PARTIALLY_VERIFIED`

#### RD-SPD-024 — Kernel releases as signed bundles that work offline
- **Problem:** A pull-based sync needs the kernel release to be reachable from the client's repository, also years later.
- **Why it matters:** [S05] names "forks depend on the template repository remaining reachable" as a consequence. The owner decided that the kernel is licensed perpetually with source. A client must be able to build and sync without the owner's servers.
- **Remedy (2026):** Each kernel release is a signed archive with checksums and an SBOM. Sync can run from the archive.
- **AK-Core implication:** Artifact `ak-kernel-vX.Y.Z` (archive, checksum manifest, SBOM, signature). `ak sync --from <bundle>` and `ak enable <module> --from <bundle>` work without network access to the kernel repository. `GAP`.
- **Source:** [S05] — `PARTIALLY_VERIFIED`

#### RD-SPD-025 — The template must be tested as a template
- **Problem:** A template is tested where it is written, not where it is instantiated.
- **Why it matters:** Tooling exists only for this purpose: a validator that instantiates Copier templates with preset answer sets and runs checks on the results is listed in the documentation index used for [S12] (entry seen, not opened), and a 2026 conference talk covers project template automation [S43].
- **Remedy (2026):** CI instantiates the template and runs the result's own gates.
- **AK-Core implication:** Kernel CI matrix: `ak init` for core-only, all modules on, and each archetype preset, followed by install, lint, typecheck, test and build. A second job, "sync test": init at the previous release, apply a fixed set of project edits, `ak sync` to head, run gates. The gate `BOOTSTRAP-LOCAL` exists; the matrix and the sync test are `GAP`.
- **Source:** [S12], [S43] — `PARTIALLY_VERIFIED`

### C. Versioning, compatibility and support

#### RD-SPD-026 — Breaking kernel changes ship as migration generators
- **Problem:** A migration guide costs every project manual work. A codemod costs the kernel author once.
- **Why it matters:** Nx supports this for plugins [S10]: `nx generate @nx/plugin:migration` creates a migration, registers it in `migrations.json` with the package version it belongs to, and points `package.json` (`nx-migrations`) at that file. The migration is a function over the workspace tree using `@nx/devkit`.
- **Remedy (2026):** One migration per breaking change, keyed by kernel version, run in order during sync.
- **AK-Core implication:** The spec allows "codemods or migration guides". Tighten the policy: a breaking change needs a migration in the `nx-ak` plugin's `migrations.json`; a guide alone is allowed only when a codemod is not possible, with the owner's sign-off. `ak sync` runs pending migrations after the Zone K replace. Each migration is tested against the previous release's sandbox. `Partial`.
- **Source:** [S10] — `VERIFIED`

#### RD-SPD-027 — Semantic versioning needs a declared public API
- **Problem:** With source in the repository, every file can be imported. Then every change is potentially breaking, and version numbers mean nothing.
- **Why it matters:** Semantic versioning starts from a declared public API (from knowledge).
- **Remedy (2026):** One entry file per module is the public API. Deep imports are a lint error. An API report file per module is committed, and its diff decides major, minor or patch.
- **AK-Core implication:** Lint rule against deep imports into `libs/kernel/**`; kernel CI job "API diff" that fails when a public API changes without the matching version bump and migration. Spec has one hit for "public API"; treat as `Partial`.
- **Source:** semver.org (not opened) — `UNVERIFIED`

#### RD-SPD-028 — One version for the whole kernel
- **Problem:** Thirty modules can be versioned together or independently.
- **Why it matters:** Nx Release supports both: release groups with a `fixed` or `independent` relationship, version bumps derived from Conventional Commits, and per-project changelogs [S11]. Independent versions give thirty numbers and a compatibility matrix nobody can test.
- **Remedy (2026):** One `fixed` release group for the kernel. A project pins one number.
- **AK-Core implication:** `nx.json` release configuration with one fixed group; changelog generated from Conventional Commits (already required by the repository rules). Matches the single `VERSION` pin in the spec. Owner question 7.
- **Source:** [S11] — `VERIFIED`

#### RD-SPD-029 — A support window for delivered projects
- **Problem:** The spec defines versions and sync, but no support window (no hit for "support window" or "backport").
- **Why it matters:** Without a stated window the owner implicitly supports every kernel version ever delivered. The load grows with each project and never shrinks.
- **Remedy (2026):** A written policy: which lines receive security patches and for how long.
- **AK-Core implication:** `SUPPORT.md` in the kernel and a contract annex. Proposed default: the current major receives everything; the previous major receives security patches for 12 months after the next major is released. The fleet register flags projects outside the window. Owner question 8. `GAP`.
- **Source:** analysis — `UNVERIFIED`

#### RD-SPD-030 — Security patch propagation to delivered clients
- **Problem:** A critical vulnerability in a dependency affects every project started from the foundation at the same time.
- **Why it matters:** React2Shell (CVE-2025-55182) was described as a critical unauthenticated remote code execution affecting React Server Components [S33] (title). Every application on an affected version had to be upgraded; projects started from starters had no channel that did it for them. The AK-Core web stack differs, but the pattern applies to any dependency.
- **Remedy (2026):** SBOM per delivered release, matching of advisories against the fleet, a patch release on every supported line, and a stated response time.
- **AK-Core implication:** `ak fleet advisories` matches new advisories against stored SBOMs. A sync pull request of type `security` touches the minimum set of files. Proposed targets: notify affected clients within 24 hours of a critical advisory and offer a patch pull request within 72 hours. The contract states who deploys. SBOM is `Covered`; the fleet match and the targets are `GAP`.
- **Source:** [S33] — `PARTIALLY_VERIFIED`

#### RD-SPD-031 — A deprecation policy with dates
- **Problem:** The spec has a `DEPRECATED` state with a replacement and a removal date, but no minimum period.
- **Why it matters:** Frameworks with a stated deprecation period and automated update schematics keep their users upgrading; removal without notice makes users stop (general observation, not checked against a source).
- **Remedy (2026):** Deprecate in a minor release, keep for a stated period, remove only in a major release with a migration.
- **AK-Core implication:** Proposed rule: a deprecated kernel API stays for at least one minor line and 90 days; it carries a `@deprecated` tag that the project's lint reports as a warning; removal needs a migration (RD-SPD-026). `Partial`.
- **Source:** analysis — `UNVERIFIED`

#### RD-SPD-032 — Schema migrations are the riskiest part of a kernel update
- **Problem:** A kernel update can carry database migrations into a production database that the client owns.
- **Why it matters:** A failed code update is reverted; a failed data migration may not be. [S08] reports a migration that wiped a dataset.
- **Remedy (2026):** Kernel migrations are ordered separately from project migrations, use expand-then-contract steps, and are immutable after release (hash check). A sync that contains migrations runs first against a restored copy.
- **AK-Core implication:** Migration safety is in the spec (12.7). Add to the `SYNC` gate: "migrate a copy of the project's data from the pinned release to the new release" as evidence, and a hash check on released kernel migrations. `Partial`.
- **Source:** [S08] — `PARTIALLY_VERIFIED`

#### RD-SPD-033 — Dependency majors are the kernel's hidden release train
- **Problem:** The web framework, the mobile SDK, the server framework, the runtime and the ORM each release majors on their own schedule.
- **Why it matters:** The kernel must absorb each of them for all supported lines. This work exists whether or not any client asks for a feature. Release cadences were not checked in this session.
- **Remedy (2026):** A planned "platform upgrade" kernel release each quarter. Third-party migrations run through the framework tools; projects receive dependency bumps only through kernel releases.
- **AK-Core implication:** Policy "single source of versions": kernel-managed dependencies are pinned by the kernel (catalog or overrides in Zone S) and are not bumped independently in projects; the project's dependency bot is limited to project-only dependencies. Capacity is reserved for it (owner question 9). `Partial` (compatibility file and dependency bot exist in the spec).
- **Source:** analysis — `UNVERIFIED`

#### RD-SPD-034 — Configuration files need versions and migrations too
- **Problem:** `ak.modules.yaml` and module configuration written for kernel N must load in N+1.
- **Why it matters:** A renamed key that fails at start-up in production turns a routine sync into an incident.
- **Remedy (2026):** A `schemaVersion` in every kernel-read file, a migration per change, and a start-up error that names the migration to run.
- **AK-Core implication:** Add `schemaVersion` to all `ak.*.yaml` schemas; configuration migrations ship in the same `migrations.json`. `GAP`.
- **Source:** analysis — `UNVERIFIED`

### D. Premature abstraction, the second system, and build-first versus extract

#### RD-SPD-035 — A wrong abstraction costs more than duplication
- **Problem:** A shared component built early absorbs different workflows through flags.
- **Why it matters:** [S04] (2026-11-05): "Duplication can easily be removed, but a wrong abstraction can be expensive to undo." The case is one "item action" component that took on approve, change and move workflows; each new flag raised coordination cost. Recovery: inline the shared code back into each call site, delete unused branches, and re-extract only what is shared.
- **Remedy (2026):** Extract when the pattern has appeared three times for the same reason.
- **AK-Core implication:** A kernel module built before any client is an abstraction with no confirmed reason to change. Add `evidenceLevel` to the module manifest: `sandbox` or `field-proven(n)` with the count of real projects. The plan already has the term "field-proven" (section 7). `Partial`.
- **Source:** [S04] — `VERIFIED`

#### RD-SPD-036 — The rule of three at module level
- **Problem:** RD-CCA-006 applies the rule to code. The same question exists for whole modules.
- **Why it matters:** [S04] adds the test "shared reason to change": if a requirement changed, would all users change together? The 13 core modules (identity, access, audit and similar) pass: every project needs them for the same reason. The 17 gated modules vary by client; their reasons to change are not yet known.
- **Remedy (2026):** Freeze an extension point only after its second real use.
- **AK-Core implication:** Manifest field `stability: experimental | stable` per module API. Breaking changes to `experimental` APIs do not need a major version; a module becomes `stable` after two real uses. Gated modules ship as "minimum slice" (already in plan section 7).
- **Source:** [S04] — `VERIFIED`

#### RD-SPD-037 — What is safe to share from day one
- **Problem:** Not everything needs three uses.
- **Why it matters:** [S04] names what is worth sharing immediately: primitives, design tokens, accessibility behaviour and standards-driven code (dates, currency, protocol clients).
- **Remedy (2026):** Build the standards-shaped parts first and the business-shaped parts last.
- **AK-Core implication:** Kernel build order follows this list: tokens, UI primitives, accessibility, locale, dates and money, authentication protocols, error format, queue and audit come before business-shaped modules. This order also decides what stays in a reduced kernel (owner question 3).
- **Source:** [S04] — `VERIFIED`

#### RD-SPD-038 — The configuration smell test
- **Problem:** A module that merges unrelated workflows shows it in its configuration.
- **Why it matters:** [S04]: properties that say what to render (children, size, tone) indicate a sound abstraction; properties that describe the caller's situation (mode, variant, isSpecial) indicate that unrelated things were combined.
- **Remedy (2026):** Apply the same test to module configuration keys.
- **AK-Core implication:** Review rule for module configuration schemas: a key that switches between behaviour families (`mode`, `variant`, `is…`, an archetype name) is rejected; the module is split, or the variation moves to a capability pack. `GAP`.
- **Source:** [S04] — `VERIFIED`

#### RD-SPD-039 — Frameworks that lasted were extracted from working applications
- **Problem:** AK-Core is built first and used later (decision D1). The known successful frameworks went the other way.
- **Why it matters:** Titles found: "The Rails Way on premature extraction" (2006), "Why the greatest frameworks are extractions" (2017), "What Rails teaches us about building platforms and frameworks" [S13]. The sources are old and were not opened. The spec's mitigation is sandbox applications; these are written by the kernel's author with the kernel's assumptions, so they confirm the design more than they test it.
- **Remedy (2026):** Put one real product, a client's or the owner's own, on the kernel as early as a usable core exists.
- **AK-Core implication:** Change request to D1 (owner question 3 and 11). If D1 stays: the sandbox requirements are written by a different model from an unseen brief, so that the kernel meets requirements it did not choose.
- **Source:** [S13] — `PARTIALLY_VERIFIED`

#### RD-SPD-040 — The second-system effect
- **Problem:** The second system a designer builds tends to include every feature that was left out of the first.
- **Why it matters:** AK-Core consolidates an earlier blueprint (the spec has a lineage table from a "legacy blueprint") into 30 modules, a large skill catalog and many gates. This is the classic set-up. The BRS already lists the risk (RK-02).
- **Remedy (2026):** A feature budget, a written "not now" list, and a minimum slice per module.
- **AK-Core implication:** The plan has minimum slices and a descoping order. Add a "not now" list per stage that the owner signs at each gate, and a rule that an item leaves the list only with a requirement ID from a real project.
- **Source:** Brooks, *The Mythical Man-Month* (not opened) — `UNVERIFIED`

#### RD-SPD-041 — Twenty-four weeks without field feedback
- **Problem:** The plan targets 24 weeks (range 22 to 26) to version 1.0; its upper effort range (about 133 working days) exceeds the about 125 days available. The first real project starts after 1.0.
- **Why it matters:** The largest design decisions (distribution, sync, module boundaries) get their first real test after all 30 modules depend on them. Dependencies also move during the build.
- **Remedy (2026):** Decision points for "start a real project now" at R1 (week 9) and R2 (week 14).
- **AK-Core implication:** Add a standing item to the R1 and R2 phase summaries: "Is there a real project that the current kernel could serve? Start it: yes or no." Owner question 3.
- **Source:** `AK-Core-Master-Implementation-Plan.md` sections 1 and 7 (repository, read by grep) — `VERIFIED`

#### RD-SPD-042 — "Frameworkism": building the framework instead of the product
- **Problem:** Senior engineers find framework work more attractive than delivery.
- **Why it matters:** Titles found: "Frameworkism: Senior Software Developers' Pit of Doom", "Don't write your own framework", "Homegrown decay", "How in-house frameworks keep crawling back from the dead" [S14], [S39]. Not opened.
- **Remedy (2026):** Make the split of time visible and capped.
- **AK-Core implication:** Metric "kernel share": owner hours on the kernel divided by total hours, per month, after 1.0. A cap is an owner decision (owner question 9).
- **Source:** [S14], [S39] — `PARTIALLY_VERIFIED`

#### RD-SPD-043 — A tracer through all layers before thirteen modules deep
- **Problem:** The stages are horizontal: backend for all modules (AK4, AK5), then design (AK6), then frontend and integration (AK7).
- **Why it matters:** Integration risks between backend, web, mobile, deployment, `ak init` and `ak sync` appear from about week 15. A defect in the module shape found then is paid for thirty times.
- **Remedy (2026):** One module (authentication) goes through every layer and through `ak init` and `ak sync` into a throw-away project before the other modules are built.
- **AK-Core implication:** Add a tracer task in AK4: one module, end to end, including a deployed instance and one sync. This is kernel work, not product design work; if it is read as conflicting with "backend first", record it as a change request.
- **Source:** analysis of the repository plan — `UNVERIFIED`

### E. Agencies, studios and platform engineering at solo scale

#### RD-SPD-044 — Practitioners report days saved per project, not multiples
- **Problem:** Marketing for foundations speaks of 10x. Practitioner reports are smaller.
- **Why it matters:** [S08] claims the first three days of each project are saved (not measured). Other titles found: "Just How Practical Are Starter Kits?" (a studio), "10x digital agency" (a CMS vendor), "Agency IP productization 2026" [S40]; not opened. A foundation removes set-up and commodity features. It does not remove discovery, design approval, content or client decisions (RD-SPD-081).
- **Remedy (2026):** State the expected saving as a range in days per phase, and replace it with measured values after each project.
- **AK-Core implication:** Proposal templates must not contain a speed multiplier. The estimate sheet separates "kernel-covered" and "new" requirements (RD-SPD-076).
- **Source:** [S08], [S40] — `PARTIALLY_VERIFIED`

#### RD-SPD-045 — One holder of the architecture, and the opinion written down for agents
- **Problem:** Agents without a stated architecture produce a different one on each run.
- **Why it matters:** [S08]: "It has no opinion to hold, so it invents one each time and you inherit the drift." The kit therefore ships `AGENTS.md` and scoped skills, and one person holds the architecture.
- **Remedy (2026):** Conventions in the agent instruction files, plus executable conformance checks so that the opinion is enforced, not only described.
- **AK-Core implication:** Agent set-up ships in the template (`Covered`, Part 24). Add architecture conformance tests in every project (dependency rules between zones and modules) so that a deviation fails CI instead of relying on the agent reading the file.
- **Source:** [S08] — `VERIFIED`

#### RD-SPD-046 — A platform is a product; its measure is use
- **Problem:** Internal platforms are judged by their features. Their value is whether they are used.
- **Why it matters:** Titles found: "Internal platforms are products", "Platform success: why product thinking beats technical excellence", and a guide on "the platform challenge of low developer adoption" [S45], [S17]; not opened. At solo scale the users are the owner, the agents and later human teams.
- **Remedy (2026):** Measure, per project, which kernel modules and generators were used and which were bypassed. A bypass is feedback on the kernel.
- **AK-Core implication:** Retrospective input generated by `ak`: generators run against files created by hand in generator-owned patterns; kernel APIs available against re-implementations found (RD-SPD-064). `GAP`.
- **Source:** [S45], [S17] — `PARTIALLY_VERIFIED`

#### RD-SPD-047 — Golden path, not golden cage
- **Problem:** A path that cannot be left is worked around.
- **Why it matters:** Title found: "Golden cage syndrome: why internal developer platforms fail" [S16]; not opened. For AK-Core the pressure will come from client-specific needs and from human teams with their own habits.
- **Remedy (2026):** Documented exits with a known price: extension points, recorded patches (RD-SPD-019), eject (RD-SPD-020), a deviation ADR.
- **AK-Core implication:** Count deviations per project (ADRs of type "Golden Path deviation", patches, ejected modules). A rising count for one module means the module is wrong, not the projects.
- **Source:** [S16] — `PARTIALLY_VERIFIED`

#### RD-SPD-048 — Platforms and AI amplify what is there, and invite larger risks
- **Problem:** Good safety systems change behaviour.
- **Why it matters:** The DORA 2025 report, as summarised by InfoQ [S06]: nearly 90% of technology professionals use AI at work (nearly 5,000 surveyed); AI's primary role is "that of an amplifier"; 90% of organisations have adopted internal platforms and 76% have dedicated platform teams; high-quality platforms correlate with slight increases in delivery instability, which the researchers call "risk compensation". AI adoption has a positive link to throughput while instability continues to rise.
- **Remedy (2026):** Keep batch-size limits and watch change failure rate even when gates are strong.
- **AK-Core implication:** Strong gates must not justify larger unattended batches. Keep the size cap per task and report change failure rate and rework per project next to throughput (RD-SPD-071).
- **Source:** [S06] — `VERIFIED`

#### RD-SPD-049 — The thinnest viable kernel for the first project
- **Problem:** "All 30 modules in 1.0" (decision D4) sets the scope by a list, not by what the first project needs.
- **Why it matters:** Platform practice recommends the thinnest platform that serves the next user (concept from *Team Topologies*; not opened). Each module built before use carries the risks in section D and adds permanent maintenance (RD-SPD-083).
- **Remedy (2026):** Define a "thin 1.0": platform base, the 13 core modules, UI shells for web, admin and mobile, deployment, `ak init` and `ak sync`. Gated modules stay `PLANNED` with their specifications and are built when a real requirement asks for them, through the harvest lifecycle.
- **AK-Core implication:** Change request to D4 with three options (owner question 3). The status labels and the harvest rule already support it.
- **Source:** analysis — `UNVERIFIED`

#### RD-SPD-050 — Leverage is not automatic: the break-even and the foundation ledger
- **Problem:** A foundation pays back only if saved time across projects exceeds build plus maintenance time.
- **Why it matters:** Title found: "Challenging the assumption that platform teams automatically create leverage" [S46]; not opened. For AK-Core the build cost is known from the plan (about 125 to 133 working days). Break-even projects = build days ÷ (days saved per project − maintenance days per project). If maintenance per project approaches the saving, break-even is never reached. No value for "days saved" exists yet.
- **Remedy (2026):** Record the inputs from the first project on and compute the break-even at each kernel release.
- **AK-Core implication:** File `ai/metrics/foundation-ledger.json` in the kernel repository (no client names): kernel build days, kernel maintenance days per month, and per project (anonymous ID) the cycle time per requirement for kernel-covered and for new requirements, plus sync minutes. `GAP`.
- **Source:** [S46]; plan numbers from the repository — `PARTIALLY_VERIFIED`

### F. Scaffolding and generators

#### RD-SPD-051 — Deterministic generators for structure, AI for content
- **Problem:** An agent can create a module's files by writing them. The result varies from run to run.
- **Why it matters:** Structure has invariants: file layout, registration, permissions, routes, test and migration skeletons. A deterministic generator produces the same result each time, costs no tokens, and is reviewed once. AI generation fits the parts without a fixed shape: domain logic, edge cases, copy. [S08] reports the drift when structure is left to the agent.
- **Remedy (2026):** Agents call generators for structure and fill in content. Use the workspace's own generator framework rather than a second templating tool (lighter template runners such as Plop or Hygen were not evaluated here).
- **AK-Core implication:** Generators exist in the spec (`nx-ak`: module, entity, page, skill, adr, rfc, prune, rename). Add a skill and hook rule: files in generator-owned patterns are created through the generator. Add a structure lint in CI that checks those files against the generator's shape. `Partial`.
- **Source:** [S08] — `PARTIALLY_VERIFIED`

#### RD-SPD-052 — Generators rot unless they are tested
- **Problem:** The kernel's conventions change; the generator still emits last quarter's shape.
- **Why it matters:** New code then starts out non-conforming, and agents copy the nearest example, which may be either shape.
- **Remedy (2026):** A CI test per generator: generate, lint, typecheck, test, build; compare the output tree with a snapshot.
- **AK-Core implication:** Kernel CI gate "generator e2e". A pull request that changes a convention must change the generator and its snapshot in the same pull request (checklist item for the independent review). `GAP`.
- **Source:** analysis — `UNVERIFIED`

#### RD-SPD-053 — Derived files are regenerated, never edited
- **Problem:** One-shot scaffolds go stale. Wiring files (permission catalog, navigation, route registry, API client) drift from their sources.
- **Why it matters:** A hand-edited derived file is overwritten by the next generation, or blocks it.
- **Remedy (2026):** Mark derived files as generated and give each generator a `--check` mode for CI. Nx offers sync generators for this kind of file (from knowledge; not checked in this session).
- **AK-Core implication:** The spec already generates the permission catalog and the design guides and forbids editing them. Extend the rule to every wiring file and list them in `ak.zones.yaml` as Zone K "derived". `Partial`.
- **Source:** analysis — `UNVERIFIED`

#### RD-SPD-054 — A vertical-slice generator, with tests that fail first
- **Problem:** The largest saving is one command that creates entity, migration, service, controller, contract, tests and the admin and mobile stubs. The largest risk is code nobody needs and tests that pass without behaviour.
- **Why it matters:** Unused scaffolding is dead code from the first commit, and a generated green test hides missing behaviour.
- **Remedy (2026):** Layers are opt-in flags with a minimal default. Generated tests fail until the behaviour is implemented.
- **AK-Core implication:** Generator `slice` composed from the existing `entity` and `page` generators; a kernel CI check proves that a freshly generated slice has failing behaviour tests. `GAP`.
- **Source:** analysis — `UNVERIFIED`

#### RD-SPD-055 — A rule of three for generators
- **Problem:** Agents produce the same structure repeatedly, each time with tokens, variance and review.
- **Why it matters:** Agent pull requests carry measurably more redundancy than human ones (RD-SPD-061).
- **Remedy (2026):** When the same structure has been produced three times, write a generator.
- **AK-Core implication:** Retrospective item per cycle: "structures produced more than twice". Each becomes a generator backlog entry with the three examples attached.
- **Source:** [S07] — `PARTIALLY_VERIFIED`

### G. Module boundaries and optionality

#### RD-SPD-056 — Seventeen gated modules are 131,072 combinations
- **Problem:** 2^17 = 131,072 on/off combinations cannot all be tested.
- **Why it matters:** A combination that was never built fails for the first time in a client project. Research on feature flags and configuration spaces exists (page title only, [S27]).
- **Remedy (2026):** Test core-only, all-on, each archetype preset, each gated module alone on top of core (17 builds), and a pairwise covering set. Declare dependencies and conflicts in manifests.
- **AK-Core implication:** CI already validates that the dependencies of enabled modules are enabled. Add the build matrix (RD-SPD-025) and a statement of support: archetype presets are supported combinations; any other combination must pass the full gate set in the project before it is used (owner question 12). `Partial`.
- **Source:** [S27]; arithmetic — `PARTIALLY_VERIFIED`

#### RD-SPD-057 — Disabled modules that remain in the repository are dead code
- **Problem:** A module that is switched off but present can be switched on by mistake, is read by agents as an example, and adds dependencies and attack surface.
- **Why it matters:** The Knight Capital incident of 2012 is the standard case of dormant code activated by a reused flag, with a loss of about 440 million US dollars in about 45 minutes (from knowledge; the regulator's order was not opened).
- **Remedy (2026):** Disabled means absent. Modules are selected at build time by presence.
- **AK-Core implication:** `ak init` prunes and `ak disable` requires a data decision (`Covered`). `ak enable` must be able to restore a module at the pinned kernel version from the release bundle (RD-SPD-024). `Partial`.
- **Source:** from knowledge — `UNVERIFIED`

#### RD-SPD-058 — Module presence and feature flags are different mechanisms
- **Problem:** Module enablement is permanent and decided at build time. Feature flags are temporary and decided at run time. Using flags for both creates flag debt.
- **Why it matters:** Titles found: "Feature flag debt" and a vendor training unit on feature toggle maintenance [S29]; not opened.
- **Remedy (2026):** Flags have an owner and an expiry date. Module enablement is never a run-time flag.
- **AK-Core implication:** Flag schema with `owner` and `expires`; CI warns on expired flags. A lint rule keeps module presence checks out of run-time flag evaluation. The spec uses flags for `experimental` modules; check that the two uses stay separate. `Partial`.
- **Source:** [S29] — `PARTIALLY_VERIFIED`

#### RD-SPD-059 — Configuration explosion
- **Problem:** Every module adds environment variables and settings. Thirty modules can mean hundreds of keys.
- **Why it matters:** Bootstrap time and misconfiguration risk grow with each required key. [S03] asks for "one obvious way to do each thing".
- **Remedy (2026):** A typed configuration schema per module with safe defaults. A new project starts with the minimum.
- **AK-Core implication:** `ak init` writes an environment example that contains only the keys of enabled modules. Proposed budget: a core-only project boots with at most 8 required keys; each module declares its required-key count in the manifest and CI reports the total. `GAP`.
- **Source:** [S03] — `PARTIALLY_VERIFIED`

#### RD-SPD-060 — Optional-module seams leak into core as "if enabled" checks
- **Problem:** Core code asks whether an optional module is present.
- **Why it matters:** Each check is a hidden dependency from core to a gated module and multiplies the combinations in RD-SPD-056.
- **Remedy (2026):** Ports with default adapters. Core calls the port; an enabled module replaces the adapter.
- **AK-Core implication:** The spec does this for notifications (`NotificationPort` with a built-in email adapter) and forbids core-to-gated dependencies. Add a lint rule that forbids module-presence checks in core libraries. `Partial`.
- **Source:** analysis — `UNVERIFIED`

### H. Discoverability: reuse instead of rewriting

#### RD-SPD-061 — Agents re-implement what already exists
- **Problem:** Coding agents write new code where existing code could be reused.
- **Why it matters:** A study accepted at MSR 2026 [S07] measured redundancy on 617 pull requests of one Python repository: an average maximum redundancy of 0.2867 for agent pull requests against 0.1532 for human ones, "nearly a 1.87x increase" (p<0.001). Reviewers showed less negative sentiment towards agent pull requests, which the authors link to hidden technical debt. Limits: one repository for the redundancy analysis, Python only. A 2025 industry report on rising duplication is known by title only [S37].
- **Remedy (2026):** Treat reuse of the kernel as something to verify, not to hope for.
- **AK-Core implication:** The kernel's value is reuse. A project change that duplicates kernel functionality is a gate finding (RD-SPD-063, 064). `GAP`.
- **Source:** [S07], [S37] — `VERIFIED`

#### RD-SPD-062 — A machine-readable kernel catalog
- **Problem:** An agent cannot reuse what it does not know exists, and it cannot read 30 modules into its context.
- **Why it matters:** Without an index the agent searches by guessed names and, on a miss, writes its own version.
- **Remedy (2026):** A generated index of every public export: one line of purpose, import path, one example. A short index first, details on request.
- **AK-Core implication:** `ak catalog:build` generates `kernel.catalog.json` and `KERNEL-INDEX.md` from module manifests and documentation comments, with a `--check` mode in CI. The spec has `catalog:*` commands for skills and tools; the code catalog is `GAP`.
- **Source:** analysis — `UNVERIFIED`

#### RD-SPD-063 — "Search before write" as a required step
- **Problem:** An instruction to "reuse the kernel" in a prompt is advice.
- **Why it matters:** Advice is ignored under context pressure; a required field is checked.
- **Remedy (2026):** The task record has a "reuse check" field: the kernel APIs considered, with paths, before any new utility is written. The independent reviewer's checklist asks whether the change duplicates the kernel.
- **AK-Core implication:** Add the field to the task brief schema and the question to the review adapter's prompt. A task with new shared utility code and an empty reuse check fails its gate. `GAP`.
- **Source:** analysis — `UNVERIFIED`

#### RD-SPD-064 — Duplicate detection in CI
- **Problem:** Token-based clone detectors find copy-and-paste. They miss a re-implementation in different words.
- **Why it matters:** [S07] needed code embeddings to measure redundancy, after filtering moves and renames.
- **Remedy (2026):** Two layers: a clone detector for copies, and a restricted-API lint for the known cases (for example: no direct date or currency formatting outside the kernel's locale library).
- **AK-Core implication:** A restricted-API list generated from the kernel catalog ("use the kernel's money type, not raw arithmetic on amounts"), enforced by lint in every project. Embedding-based comparison against the catalog is an optional advisory step in review. Clone-detector tools were not evaluated in this session. `GAP`.
- **Source:** [S07] — `PARTIALLY_VERIFIED`

#### RD-SPD-065 — Short documentation next to the code, and one way to do each thing
- **Problem:** Long central documents are not read by humans and do not fit an agent's context.
- **Why it matters:** [S03] asks for kits that "read like a tutorial, not a framework" and have "one obvious way to do each thing". Two kernel APIs for one job make every agent choose, and both get used.
- **Remedy (2026):** A README per module with a fixed outline and a length limit: purpose, public API, flows, extension points, and what not to do.
- **AK-Core implication:** README template with a length cap checked in CI. Kernel review rule: when two public APIs overlap, one is deprecated in the same release (RD-SPD-031).
- **Source:** [S03] — `VERIFIED`

### I. Measuring speed honestly

#### RD-SPD-066 — Time to first deploy of a new project
- **Problem:** The first proof of a foundation is how long a new project takes to reach a deployed, working skeleton.
- **Why it matters:** Golden-path writing uses this measure (article titles on a "30 minute deployment road" and golden paths were found, not opened). It is the one speed metric the kernel controls completely.
- **Remedy (2026):** Measure from the start of `ak init` to a healthy staging URL with sign-in working.
- **AK-Core implication:** Metric TTFD, recorded as evidence in every project's bootstrap. Proposed target: 60 minutes elapsed and 15 minutes of owner attention (owner question 5). Measured for the first time at the `AK-KERNEL-CORE` gate on a sandbox copy. `GAP` (no hit for "time to first" in the spec).
- **Source:** analysis — `UNVERIFIED`

#### RD-SPD-067 — Brief-to-production lead time, split into touch time and waiting time
- **Problem:** A kernel shortens work time. Most elapsed time in client delivery may be waiting.
- **Why it matters:** Title found: "Coding was never a bottleneck" [S35]; not opened. If waiting dominates, a faster kernel does not move the delivery date.
- **Remedy (2026):** Record elapsed time per phase and classify blocked time by reason: client approval, client content, third party, owner review, agent.
- **AK-Core implication:** The spec has cycle time, lead time and blocked time (6.8). Add the blocked-reason list and report "flow efficiency" (active time ÷ elapsed time) in each phase summary. `Partial`.
- **Source:** [S35] — `PARTIALLY_VERIFIED`

#### RD-SPD-068 — Reuse ratio, measured by requirements
- **Problem:** "How much of this project came from the kernel?" has no number today (no hit for "reuse ratio").
- **Why it matters:** Without it the owner cannot see whether a module is used. A ratio by lines of code rewards a bloated kernel.
- **Remedy (2026):** Count requirements, not lines: satisfied by kernel configuration only; by kernel plus extension; by new code.
- **AK-Core implication:** The traceability records already link requirements to code. Add a field `satisfiedBy: kernel-config | kernel-extension | new` per functional requirement and report the three shares at delivery. `GAP`.
- **Source:** analysis — `UNVERIFIED`

#### RD-SPD-069 — Rework rate at task level
- **Problem:** Fast first delivery followed by repeated correction is not speed.
- **Why it matters:** The DORA 2025 summary reports rising instability alongside higher throughput with AI [S06]. The spec lists "deployment rework rate" among delivery metrics.
- **Remedy (2026):** Add task-level rework: tasks reopened after their gate, and changes that modify code merged less than 21 days earlier (proposed window).
- **AK-Core implication:** Extend the metrics tool with reopen rate and "changes after approval" for design and frontend. `Partial`.
- **Source:** [S06] — `PARTIALLY_VERIFIED`

#### RD-SPD-070 — Perceived speed is not measured speed
- **Problem:** People using AI tools believe they are faster.
- **Why it matters:** DORA 2025 via InfoQ: more than 80% of respondents think AI has increased their productivity, while only 3% report "high trust" in AI-generated output [S06]. The 2025 METR trial found a measured slowdown against a perceived speed-up (RD-R5). A title from 2026 states "93% of developers use AI coding tools. Productivity hasn't moved." [S36]; not opened.
- **Remedy (2026):** Speed statements come from logged timestamps.
- **AK-Core implication:** Rule for the readme, proposals and phase summaries: a speed figure cites a metric record. An estimate is labelled as an estimate.
- **Source:** [S06], [S36] — `VERIFIED`

#### RD-SPD-071 — Pair every speed metric with a counter-metric
- **Problem:** A single number gets optimised at the expense of what it does not show.
- **Why it matters:** The SPACE framework argues for several dimensions measured together (from knowledge; not opened).
- **Remedy (2026):** Fixed pairs: lead time with change failure rate; time to first deploy with gate pass rate on first run; reuse ratio with kernel defects found in projects; throughput with rework rate.
- **AK-Core implication:** The metrics report shows the pairs side by side and never a speed number alone.
- **Source:** from knowledge — `UNVERIFIED`

### J. AI-assisted throughput and estimation

#### RD-SPD-072 — The 2026 follow-up to the 2025 slowdown study: an uncertain speed-up
- **Problem:** Plans assume a multiplier from AI. The measured evidence is weak in both directions.
- **Why it matters:** METR's update of 2026-02-24 [S01]: the original study found tasks took 19% longer with AI (confidence interval +2% to +39%). A new study started in August 2025 with 57 developers, 143 repositories and more than 800 tasks. Developers from the original study: −18% time (interval −38% to +9%). Newly recruited developers: −4% (interval −15% to +9%). METR calls this "only very weak evidence" of a larger speed-up. Between 30% and 50% of developers said they did not submit some tasks because they did not want to do them without AI, so the estimate is likely a lower bound and "a bad proxy for the real productivity impact of AI tools". The study covers experienced open-source developers, not a solo owner orchestrating agents.
- **Remedy (2026):** Plan from own measured throughput. Do not put an AI multiplier into the plan or a proposal.
- **AK-Core implication:** The weekly Monte Carlo re-forecast from own data is in the plan (`Covered`). Add the rule that no estimate may contain an assumed multiplier.
- **Source:** [S01] — `VERIFIED`

#### RD-SPD-073 — Hours are not measurable when agents run in parallel
- **Problem:** Time tracking breaks down with parallel agents.
- **Why it matters:** METR lists among its method problems that "time tracking was unreliable when agents ran in parallel" [S01]. "Hours worked" stops describing the work.
- **Remedy (2026):** Measure elapsed lead time per task and the owner's attention minutes (review, decisions, unblocking).
- **AK-Core implication:** Task records carry start, end and "owner attention" entries. Proposals are priced on scope, not on agent hours.
- **Source:** [S01] — `VERIFIED`

#### RD-SPD-074 — The owner's attention is the constraint
- **Problem:** Several agents produce changes; one person reviews, decides and approves.
- **Why it matters:** Output queues in front of the owner. Throughput rises and stability falls when review is rushed (the DORA pattern in RD-SPD-048).
- **Remedy (2026):** A work-in-progress limit on the owner's queue, not on the agents.
- **AK-Core implication:** Proposed limit: at most 5 items awaiting an owner decision; the orchestrator starts no new slice above the limit. Phase summaries batch decisions (`Covered`, 2.4).
- **Source:** analysis; [S06] — `UNVERIFIED`

#### RD-SPD-075 — Agent reliability falls with task length
- **Problem:** Long tasks fail more often than short ones.
- **Why it matters:** METR publishes "task-completion time horizons" of frontier models, a note on their limitations (2026-01-22) and a capability update (2026-11-20); a paper asks "Is there a half-life for the success rates of AI agents?" [S34]. Titles only; no figures are taken from them.
- **Remedy (2026):** Estimate in counts of small tasks with a size cap. A task that fails twice is split, not retried.
- **AK-Core implication:** Size cap in the task schema and a rule in the orchestrator prompt: second failure triggers a split and a note. Check the current horizon figures before setting the cap.
- **Source:** [S34] — `PARTIALLY_VERIFIED`

#### RD-SPD-076 — Estimate from reference classes, not from a human estimate times a factor
- **Problem:** "Human estimate ÷ AI factor" has no measured basis (RD-SPD-072).
- **Why it matters:** The first proposals will be priced before any project data exists.
- **Remedy (2026):** Two reference classes with observed cycle times: kernel-covered requirements and new requirements. Separate lines for verification, owner review and external waiting. The first project uses wide ranges.
- **AK-Core implication:** Estimate sheet in the proposal stage fed by the foundation ledger (RD-SPD-050). Until two projects are done, each estimate states "no reference data" and a range.
- **Source:** analysis — `UNVERIFIED`

### K. The fastest safe path to a first project, bootstrap, and time a foundation does not remove

#### RD-SPD-077 — A deployed skeleton on the first day of a project
- **Problem:** Deployment problems found in the last week delay delivery.
- **Why it matters:** A walking skeleton (see RD-R8 for architecture choices) applied to delivery: the client's domain, sign-in, the pipeline and monitoring work before the first feature.
- **Remedy (2026):** The bootstrap ends with a deployed instance, not with a local build.
- **AK-Core implication:** The gate `BOOTSTRAP-LOCAL` exists. Add `BOOTSTRAP-DEPLOYED`: staging URL healthy, sign-in works, a rollback was performed once. `Partial`.
- **Source:** established practice — `UNVERIFIED`

#### RD-SPD-078 — Project bootstrap automated end to end
- **Problem:** Repository, branch protection, environments, pipeline secrets, DNS, server, database, mail and monitoring are often set up by hand.
- **Why it matters:** Each manual step adds delay and a difference between projects.
- **Remedy (2026):** Two idempotent commands: local (`ak init`) and infrastructure (`ak provision`), driven by one project file. Secrets are read from a secret manager and are never printed or written to files.
- **AK-Core implication:** `ak init` is `Covered`. `ak provision` with infrastructure-as-code (tool choice by ADR) is `GAP`. Its run time is part of TTFD (RD-SPD-066).
- **Source:** analysis — `UNVERIFIED`

#### RD-SPD-079 — Accounts and verifications are long-lead items
- **Problem:** Developer accounts for app stores, organisation verification, payment provider onboarding, message sender registration and domain changes take days or weeks and belong to the client.
- **Why it matters:** No kernel shortens them. Started late, they decide the launch date. Durations were not checked in this session; the spec already notes sender-ID lead times in market profiles.
- **Remedy (2026):** A long-lead checklist generated from the enabled modules, platforms and market profiles, started on the day the proposal is approved.
- **AK-Core implication:** `ak init` (or the proposal step) generates `LONG-LEAD.md` with owner, start date and status per item; open items count as blocked time with the reason "third party" (RD-SPD-067). `GAP`.
- **Source:** analysis — `UNVERIFIED`

#### RD-SPD-080 — Store review at the end of a mobile project
- **Problem:** App review adds elapsed time and can reject the build.
- **Why it matters:** A first submission in the final week puts the delivery date in a third party's hands. Current review times and rules were not checked.
- **Remedy (2026):** Submit an internal test build in the first third of the project. Check the store rules that apply to the archetype (sign-in, account deletion, payments) at design time.
- **AK-Core implication:** Mobile release runbook with the rule "first store submission by the second milestone" and a store-rule checklist linked to the modules that trigger each rule. `GAP`.
- **Source:** from knowledge — `UNVERIFIED`

#### RD-SPD-081 — Waiting for the client
- **Problem:** Approvals, content and access come from the client and often arrive late.
- **Why it matters:** This is elapsed time that the kernel cannot reduce. No data on its share was found.
- **Remedy (2026):** Agreed review windows in the contract, content deadlines with a placeholder policy, an early static preview for approval, and demo data so that work continues without real content.
- **AK-Core implication:** The demo data generator is in the spec. Report "blocked on client" time in every phase summary so that the delivery date and its causes are visible to both sides (RD-SPD-067).
- **Source:** analysis — `UNVERIFIED`

### L. Maintenance burden, bus factor, licensing, and build versus adopt

#### RD-SPD-082 — Bus factor of one: prove that a third party can take over
- **Problem:** One person knows how the kernel works.
- **Why it matters:** Clients and human teams depend on that person. Title found: "Being the only person who knows how it works (2026)" [S39]; not opened. [S03] names the missing maintainer as a main risk of kits.
- **Remedy (2026):** A clean-room test before every delivery: a fresh machine, only the delivered repository, the kernel bundle and the documents, no owner credentials; install, test, build and deploy to a new server.
- **AK-Core implication:** Gate `ak handover:verify` runs the clean-room test in a container and stores the result as evidence. The handover pack lists every external account and who owns it. `GAP`.
- **Source:** [S03], [S39] — `PARTIALLY_VERIFIED`

#### RD-SPD-083 — Maintenance grows with every delivered project
- **Problem:** Each delivered project adds a kernel version to support, sync pull requests to review and advisories to handle.
- **Why it matters:** With no limit, maintenance takes the time that new projects need. The spec has no capacity rule for it.
- **Remedy (2026):** Support tiers with end dates (RD-SPD-029), at most two supported majors, batched releases (RD-SPD-013), and a reserved share of capacity.
- **AK-Core implication:** Proposed reservation: 20% to 25% of the owner's capacity for kernel maintenance after 1.0, reviewed each quarter against the foundation ledger (owner question 9). `GAP`.
- **Source:** analysis — `UNVERIFIED`

#### RD-SPD-084 — Licence terms and a visible licence boundary for kernel code inside client projects
- **Problem:** The owner decided: the client owns the project code; the kernel is licensed perpetually with source. The spec text says that whether source code is delivered "is decided in the contract" (Part 5). The two statements differ.
- **Why it matters:** WIPO guidance (2026-07-14) [S09]: the agreement should specify that "the developer retains ownership of tools, libraries or methodologies they owned prior to the agreement", should state "the exact moment ownership will be transferred (upon payment, delivery, or the signature)", and on termination the client should "always ask for the source code, documentation, and passwords". The page does not say what licence the client should receive for such tools; that part is this report's proposal.
- **Remedy (2026):** A licence annex: non-exclusive, perpetual, irrevocable after full payment, with source, with the right to modify for the client's own platform, without the right to resell the kernel as a foundation, surviving termination, with updates only under a support tier. A lawyer reviews it for each jurisdiction.
- **AK-Core implication:** Record the CONFLICT between the decision and Part 5 and resolve it by change request. `ak init` writes a `LICENSE` and `NOTICE` file into Zone K, and Zone K files carry a licence identifier, so that the boundary between kernel and client code is visible in the repository. The zone file (RD-SPD-011) is the technical definition of "kernel" for the contract. `Partial`.
- **Source:** [S09] — `PARTIALLY_VERIFIED`

#### RD-SPD-085 — Open-source components inside the kernel
- **Problem:** The kernel passes third-party licences on to every client.
- **Why it matters:** [S09] advises checking open-source use and making "a list of acceptable licenses", because some libraries "may have restrictive licenses that have commercial consequences".
- **Remedy (2026):** A licence allow-list enforced in CI, and a licence report delivered with each release.
- **AK-Core implication:** Dependency licence review and SBOM are in the spec (`Covered`). Add the deliverable: SBOM and licence report attached to every client release and to every kernel bundle.
- **Source:** [S09] — `VERIFIED`

#### RD-SPD-086 — Warranties for kernel code written by AI agents
- **Problem:** Development agreements ask the developer to certify non-infringement and to indemnify the client [S09]. Much of the kernel is written by AI agents.
- **Why it matters:** The copyright status of AI-generated code and the risk of reproduced licensed code differ by jurisdiction and are not settled (from knowledge; not checked). A broad warranty may promise more than the owner can know.
- **Remedy (2026):** Keep provenance records (agent-written, human-reviewed), keep the licence scan results, and have the warranty clause reviewed by a lawyer.
- **AK-Core implication:** The evidence records already link changes to tasks and reviews. Add a provenance summary to the kernel release bundle. Not legal advice.
- **Source:** [S09] — `PARTIALLY_VERIFIED`

#### RD-SPD-087 — Adopt, wrap or build, decided per module
- **Problem:** A kernel module can be written from scratch, wrap a maintained open-source component, or be left to an external service.
- **Why it matters:** Each self-written module is permanent maintenance (RD-SPD-083). For security-critical functions (authentication protocols, cryptography, payments) a widely used component has more review than one person's code. [S03] recommends "boring, well-documented dependencies".
- **Remedy (2026):** Four questions per module: Is it a differentiator of the owner's offer? Is there a maintained component with an acceptable licence on this stack? Is it security-critical? Would a wrapper be thinner than a rewrite?
- **AK-Core implication:** Each kernel module's ADR records "adopt, wrap or build" with the alternative considered. The layer budget (RD-SPD-002) keeps wrappers thin. Search results for commercial starters were dominated by one other web framework; fewer ready-made starters exist for this stack, which raises the value of a kernel and lowers the amount of community reference material (search titles only).
- **Source:** [S03] — `PARTIALLY_VERIFIED`

---

## 3. Top 10 takeaways for AK-Core

1. Replace "`ak sync` merges upstream" with a zone-based, pull-based sync: kernel paths replaced wholesale, scaffold merged three-way, project paths untouched, one pull request, a lock file (RD-SPD-010, 011, 012, 014).
2. Prove the sync before 30 modules depend on it: a spike across three kernel versions on a pruned copy, then a permanent "sync test" in kernel CI (RD-SPD-010, 025).
3. Start a real project when the core kernel is usable. A "thin 1.0" with the 13 core modules, shells, deployment, init and sync is enough to learn from; gated modules follow real requirements (RD-SPD-039, 041, 049).
4. Protect the update path: integrity manifest for kernel paths, recorded patches, and an explicit `ak eject` (RD-SPD-019, 020).
5. Write the support policy before the first delivery: support window, security patch targets, a private fleet register, signed offline release bundles (RD-SPD-023, 024, 029, 030).
6. Every breaking kernel change ships as a migration generator; one version number for the whole kernel; a declared public API (RD-SPD-026, 027, 028).
7. Make reuse checkable: a generated kernel catalog, a required reuse check in each task, a restricted-API lint. Agents duplicate about twice as much as humans in the one study found (RD-SPD-061 to 064).
8. Measure four things from the first project: time to first deploy, lead time split into work and waiting, reuse ratio by requirement, and the foundation ledger for break-even (RD-SPD-050, 066, 067, 068).
9. Put no AI multiplier into plans or proposals. The best 2026 evidence is an uncertain speed-up with wide intervals; the owner's attention is the constraint (RD-SPD-072, 073, 074).
10. Start the long-lead items and the first deployment on day one; the kernel does not shorten accounts, store review or client waiting (RD-SPD-077, 079, 080, 081).

## 4. Conflicts and change-request candidates

- **CONFLICT (licence).** Location: `AK-CORE.md` Part 5 ownership statement ("Whether source code is delivered is decided in the contract") against the owner's decision given in this research task (client owns project code; kernel licensed perpetually with source). Proposed resolution: change request that updates Part 5 and adds the licence annex (RD-SPD-084).
- **Change-request candidate (scope and order).** Decisions D1 and D4 (kernel first, fully; all 30 modules in 1.0) against the evidence in section D. This is not a conflict between sources. It is a decision for the owner (owner questions 3 and 11).
- **Change-request candidate (sync mechanism).** Part 3.1 and the `SYNC` gate describe an upstream merge. RD-SPD-010 to 014 propose a different mechanism (owner question 1).

## 5. Owner questions

1. **How do delivered client projects receive kernel updates?**
   - A (recommended): Zone-based pull sync. Kernel source sits in the project, kernel paths are replaced wholesale, scaffold is merged three-way, one pull request per release.
   - B: Versioned packages from a private registry; projects update version numbers.
   - C: Keep the full upstream git merge described in the spec today.
   - D: No updates after delivery; security notices only.
   - Reason: A keeps the source readable and owned by the client, needs no registry, and avoids the structural conflicts of a full merge.

2. **What update service does a delivered client get by default?**
   - A (recommended): Security patches for 12 months are included; feature updates need a paid maintenance agreement.
   - B: All kernel updates for 12 months are included.
   - C: Nothing is included; every update is contracted separately.
   - Reason: A limits the owner's standing obligation and still protects clients from known vulnerabilities.

3. **Is the kernel scope cut before the first client project?**
   - A (recommended): Yes. "Thin 1.0" = platform base, 13 core modules, shells, deployment, init and sync; a real project starts at about week 12 to 14; gated modules are built when a real requirement asks for them.
   - B: Partly. All 30 modules, but gated modules only as backend minimum slices; a real project starts at about week 18.
   - C: No. Keep decisions D1 and D4: all 30 modules, first project after week 24.
   - Reason: Modules built before use are the least certain and the most expensive to maintain; the core modules are needed by every project.

4. **Which number is the headline measure of speed?**
   - A (recommended): Lead time from approved brief to production, shown as work time and waiting time.
   - B: Time to first deploy of a new project.
   - C: Reuse ratio (share of requirements met by the kernel).
   - D: The DORA delivery metrics only.
   - Reason: A is what the client experiences, and the split shows what the kernel can and cannot change.

5. **What is the target for time to first deploy of a new project?**
   - A (recommended): 60 minutes elapsed, 15 minutes of owner attention, measured at the `AK-KERNEL-CORE` gate.
   - B: One working day.
   - C: No target until three projects have been measured.
   - Reason: A is strict enough to force full automation of bootstrap and can be checked on a sandbox copy before any client exists.

6. **May kernel code be edited inside a client project?**
   - A (recommended): No direct edits. Recorded patches and an explicit, approved `ak eject` are the only ways.
   - B: Yes, freely; sync becomes best effort.
   - C: No edits and no patch mechanism; every fix waits for a kernel release.
   - Reason: A keeps the update path alive and still lets a project fix an urgent defect.

7. **How is the kernel versioned?**
   - A (recommended): One version number for the whole kernel.
   - B: An independent version per module.
   - Reason: One number can be pinned, tested and supported; thirty numbers create combinations nobody tests.

8. **How many kernel versions are supported at once?**
   - A (recommended): The current major, plus security patches for the previous major for 12 months.
   - B: The current major only.
   - C: Every delivered version, without an end date.
   - Reason: A gives clients a year to upgrade and puts a limit on the owner's load.

9. **How much capacity is reserved for kernel maintenance after 1.0?**
   - A (recommended): A fixed share of 20% to 25%, reviewed each quarter against the foundation ledger.
   - B: One fixed maintenance week per quarter.
   - C: No reservation; maintenance is done when needed.
   - Reason: A fixed share prevents both neglect of the kernel and unlimited framework work.

10. **Who merges kernel sync pull requests in a client-owned repository?**
    - A (recommended): The owner under a maintenance agreement; the client's team otherwise.
    - B: Always the client's team.
    - C: Automatic merge for security patches to kernel paths when all gates pass.
    - Reason: A matches responsibility to the contract and keeps a human approval on every sync.

11. **What counts as proof that a kernel module works ("field-proven")?**
    - A (recommended): Use in at least one real project (a client's or the owner's own product) that reached production.
    - B: Use in the sandbox application with requirements written by a different model from an unseen brief.
    - C: The sandbox application as planned today.
    - Reason: Only requirements the kernel author did not choose can test the kernel's abstractions.

12. **Which module combinations are supported?**
    - A (recommended): The archetype presets are supported; any other combination must pass the full gate set in the project first.
    - B: Any combination of the 17 gated modules is supported.
    - Reason: 131,072 combinations cannot be tested; a promise of support must match what CI builds.

13. **How strictly is kernel reuse by agents enforced?**
    - A (recommended): Blocking gate: required reuse check in each task and a restricted-API lint in CI.
    - B: Advisory: the independent reviewer comments on duplication.
    - Reason: Measured agent behaviour shows more duplication than human work, and advice is ignored under context pressure.

14. **In what form does the client hold the kernel for the perpetual licence?**
    - A (recommended): Kernel source in the project repository plus a signed release bundle; sync works offline from the bundle.
    - B: Read access to the private kernel repository.
    - C: Packages from the owner's registry only.
    - Reason: A lets the client build and maintain the platform without any server of the owner, which is what "perpetual, with source" requires in practice.

## 6. Source list

Fetched in this session (web):

- [S01] METR, "uplift update", 2026-02-24 — https://metr.org/blog/2026-02-24-uplift-update/
- [S03] DEV Community (author sells a boilerplate), "Why most SaaS boilerplates become technical debt within 6 months", posted 13 February (year not shown; account created February 2026) — https://dev.to/getdevits/why-most-saas-boilerplates-become-technical-debt-within-6-months-2a3i
- [S04] Stack Overflow Blog, "Don't build the reusable component yet", 2026-11-05 — https://stackoverflow.blog/2026/11/05/don-t-build-the-reusable-component-yet/
- [S05] Azure OSDU SPI, "ADR 012: Template update propagation strategy", Accepted 2025-10-01 — https://azure.github.io/osdu-spi/adr/012-template-update-propagation-strategy
- [S06] InfoQ, news on the DORA 2025 State of AI-assisted Software Development report, 2025-09 — https://www.infoq.com/news/2025/09/dora-state-of-ai-in-dev-2025
- [S07] Huang et al., "More Code, Less Reuse: Investigating Code Quality and Reviewer Sentiment towards AI-generated Pull Requests", arXiv 2601.21276v1, 2026-01-29 (MSR '26) — https://arxiv.org/html/2601.21276v1
- [S08] Codrops, "From Years of Client Work to a Next.js + Sanity Starter Kit", 2026-07-02 (promotional) — https://tympanus.net/codrops/2026/07/02/from-years-of-client-work-to-a-next-js-sanity-starter-kit/
- [S09] WIPO, "How to Secure IP Ownership with a Software Development Agreement", 2026-07-14 — https://www.wipo.int/en/web/ip-commercialization/w/blog/how-to-secure-ip-ownership-with-a-software-development-agreement

Opened through Context7 documentation queries:

- [S10] Nx, "Migration generators" and plugin generator reference — https://nx.dev/docs/kb/migration-generators , https://nx.dev/docs/reference/plugin/generators
- [S11] Nx Release guides — https://nx.dev/docs/guides/nx-release/release-groups , https://nx.dev/docs/guides/nx-release/automatically-version-with-conventional-commits , https://nx.dev/docs/guides/nx-release/release-projects-independently
- [S12] Copier, "Updating a project" (documentation and source) — https://github.com/copier-org/copier/blob/master/docs/updating.md , https://copier.readthedocs.io/en/latest/updating/

Title and URL only (not opened):

- [S13] https://rubyonrails.org/2006/11/15/the-rails-way-on-premature-extraction (2006) ; https://emilebosch.github.io/2017/07/16/great-frameworks-are-extractions/ (2017) ; https://philou.github.io/what-rails-teaches-us-about-building-platforms-and-frameworks/
- [S14] https://aaronstannard.com/frameworkism/
- [S16] https://platformengineering.org/blog/golden-cage-syndrome-why-internal-developer-platforms-fail
- [S17] https://www.thoughtworks.com/insights/blog/platforms/platform-engineering-challenges--a-guide-to-overcoming-an-inadeq/turning-the-tide--overcoming-the-platform-challenge-of-low-devel
- [S20] https://github.com/orgs/community/discussions/23528 ; https://www.Github.com/orgs/community/discussions/122019
- [S21] https://redirect.github.com/AndreasAugustin/actions-template-sync ; https://github.com/nhs-england-tools/update-from-template-app ; https://www.ianlewis.org/til/2025/04/10/syncing-with-github-repository-templates
- [S23] https://gitlab.com/gitlab-org/gitlab/-/issues/355757
- [S24] https://vercel.com/academy/shadcn-ui/updating-and-maintaining-components ; https://21st.dev/blog/keeping-copied-components-updated ; https://community.vercel.com/t/centralized-shadcn-ui-component-library-vs-per-repo-usage-for-enterprise-teams/31856
- [S27] https://www.cs.cmu.edu/~ckaestne/featureflags/
- [S29] https://dzone.com/articles/feature-flag-debt ; https://docs.microsoft.com/en-us/training/modules/implement-blue-green-deployment-feature-toggles/6-describe-feature-toggle-maintenance
- [S30] https://wellarchitected.github.com/library/architecture/recommendations/scaling-git-repositories/repository-architecture-strategy
- [S31] https://nx.dev/docs/concepts/decisions/monorepo-vs-polyrepo
- [S32] https://blog.apollographql.com/blog/how-apollo-manages-swift-packages-in-a-monorepo-with-git-subtrees
- [S33] https://rapid7.com/blog/post/etr-react2shell-cve-2025-55182-critical-unauthenticated-rce-affecting-react-server-components ; https://vercel.com/changelog/cve-2025-55182 ; https://react2shell.com/
- [S34] https://metr.org/time-horizons/ ; https://metr.org/notes/2026-01-22-time-horizon-limitations/ ; https://metr.org/blog/2026-11-20-q4-2026-capability-update/ ; https://arxiv.org/pdf/2505.05115
- [S35] https://oreilly.com/radar/coding-was-never-a-bottleneck
- [S36] https://philippdubach.com/posts/93-of-developers-use-ai-coding-tools.-productivity-hasnt-moved.
- [S37] https://www.devclass.com/ai-ml/2025/02/20/ai-is-eroding-code-quality-states-new-in-depth-report/1626250 ; https://techcrunch.com/2025/02/21/report-ai-coding-assistants-arent-a-panacea
- [S39] https://www.pravinkumar.co/blog/being-the-only-person-who-knows-how-it-works-2026 ; https://stitcher.io/blog/dont-write-your-own-framework ; https://rywalker.com/homegrown-decay ; https://itnext.io/how-in-house-frameworks-keep-crawling-back-from-the-dead-️-3f2eb761928e
- [S40] https://www.instrument.com/latest/just-how-practical-are-starter-kits ; https://payloadcms.com/posts/blog/10x-digital-agency-part-1 ; https://blog.codercops.com/blog/agency-ip-productization-2026
- [S42] https://dev.to/royce_fabbd83cb268312e928/hidden-costs-of-saas-boilerplates-nobody-talks-about-35a9 ; https://www.indiehackers.com/post/using-saas-starter-kits-thoughts-c8eb6b6523 ; https://dev.to/glen_alloy_10f4adb7fa0617/mistakes-i-made-building-my-first-saas-starter-kit-2adi
- [S43] https://pycon.de/archive/2026/talks/kickstart-coding-at-scale-how-project-template-automation-unlocks-developer-productivity/
- [S44] https://github.com/cruft/cruft
- [S45] https://thenewstack.io/internal-platforms-are-products/?p=22815650 ; https://platformengineering.org/blog/platform-success-why-product-thinking-beats-technical-excellence ; https://dora.dev/capabilities/platform-engineering/
- [S46] https://thinkpieces.stavros.io/posts/challenging-the-assumption-that-platform-teams-automatically/

Cited from knowledge without a URL (all `UNVERIFIED`): semver.org; F. Brooks, *The Mythical Man-Month* (1975); Skelton and Pais, *Team Topologies* (2019); Forsgren et al., "The SPACE of Developer Productivity" (2021); the Knight Capital incident (2012); Cruft behaviour; git submodule and subtree behaviour.

