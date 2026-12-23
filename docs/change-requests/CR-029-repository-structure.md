# CR-029 — Repository structure: specification under `docs/spec/`, `AK-CORE.md` split by Part, nine root folders

| Field | Value |
|---|---|
| ID | CR-029 (alias CR-RD-13 part 1) |
| Title | Structure moves of plan task A1.8: 52 files move, and `AK-CORE.md` is split into an index, `docs/spec/AK-CORE.md`, and 37 files in `docs/spec/core/` |
| Date | 2026-12-20; changed on 2026-12-22 and 2026-12-23 (section 7) |
| Author (agent) | Claude (Phase A, task A1.6) |
| Status | Approved by the owner on 2026-12-22 with the change of the index place; applied on the branch `agent/claude/a1-8-moves` on 2026-12-23, in force once the owner merges it. The text below is as it was before the moves. **One line was added after the approval and is not approved yet:** in Part 20, `ak-core/markets/<code>.md` becomes `agent-kit/markets/<code>.md` (2.6). It waits for the owner's confirmation in the pull request |
| Class | spec-text (layout) + process |
| Decision | Owner, 2026-12-22 (PD-046 to PD-049): 1a; all assumptions of question 2, with one change: the index is not in the root; question 3 yes. See section 5 |
| Sources | Plan 12.1 (A1.6 to A1.8, "Inputs for CR-029"), DD-10, MP-C-01; PD-018, PD-029; R2-23 (D-RD-364 to D-RD-377, `PROPOSED`); RD-R27 (RD-STR-056, -061, -063, -070, -081) |
| Impacted IDs | `AK-CORE.md` header, 0.2, 3.1, 3.2, Part 20 (first paragraph), 24.1 and every text that names a moved folder; plan D0.5. Replaces for the layout: PD-007 as recorded in CONFLICT-PREP-004 (specification in the root, lower-case `readme.md`) |

Files that belong to this change request, all in this folder:

| File | Content |
|---|---|
| `CR-029-move-map.tsv` | Old path, new path, group, reason: 52 rows |
| `CR-029-split-map.tsv` | Line ranges of `AK-CORE.md` and their files: 38 rows |
| `CR-029-text.patch` | Text edits outside `AK-CORE.md`, not protected |
| `CR-029-owner.patch` | Edits of protected files, and one copy that must stay equal: 5 files. **Only the owner applies it** |
| `CR-029-base.tsv` | Blob IDs of the 52 moved files and of the two scripts that the tool runs (`build-prompts.sh`, `check-references.mjs`): 54 rows. A changed source stops the tool |
| `CR-029-changes.tsv` | Every file whose text changes, with the number of replacements |
| `CR-029-missing-paths.tsv` | Every rewritten path that leads nowhere because its target is planned or an example: 70 rows (2.7) |
| `CR-029-kept-paths.tsv` | Every path that exists beside its text: `kept`, or `rewritten` when it exists in the root too (2.7). No row on this base |
| `CR-029-names.tsv` | Every word with an old name that is left in a file after the moves, with its count and the reason of a reader: 1,062 rows (2.7) |
| `CR-029-tool.mjs` | `check` (read-only), `apply <clone>`, `join <root>`, `diff`, `refresh` |

The tests of the tool and their log: `ai/prep/evidence/a1/`.

The base of this version is `main` at `a89d40d` together with the four pull requests that were open on 2026-12-23: 19 (document standards), 20 (CR-037 and CR-038), 21 (page map standard) and 22 (AK Default 1.0.1). They change none of the eight documents that move to `docs/spec/`. `AK-CORE.md` has the same line numbers there as in `78b3cf6`, the base of the version of 2026-12-20; the text of two lines differs. The catalog and the plan have new lines.

## 1. Reason

- `AK-CORE.md` has 3,477 lines and 280,525 bytes. An agent cannot load it in one read, and phase B edits it in 16 clusters. After the split the largest file has 282 lines (Part 24), under the limit of 500 lines or 40 KB (D-RD-373). VERIFIED with `CR-029-tool.mjs check`.
- Seven large specification files sit in the root beside the entry files. `AK-CORE.md` 3.1 (lines 327 to 378) plans 15 visible folders; D-RD-368 allows nine.
- The entry file is `readme.md`; every other folder uses `README.md` (RD-STR-063).
- `tooling/claude/global/CLAUDE.md` and `tooling/codex/AGENTS.md` are templates with the names of live instruction files. An agent that works in those folders can read them as project rules (RD-STR-070).
- Time: D-RD-366 puts the moves in AK0. The later owner direction (PD-018, MP-C-01) puts them in phase A. The owner decided it on 2026-12-22: now.

## 2. Changes

### 2.1 Target tree (what exists after the moves)

```text
README.md  AGENTS.md  CLAUDE.md  STATUS.md  CHANGELOG.md  LICENSE  SECURITY.md  VERSION
agent-kit/prompts/  agent-kit/schemas/
ai/                 unchanged
design/             unchanged
docs/spec/          AK-CORE.md (index), the seven other documents, README.md (new)
docs/spec/core/     30 Parts and 7 Appendices
docs/research/      R&D files and reports in one folder, README.md is the index
docs/adr/  docs/change-requests/  docs/handoffs/   unchanged
tooling/            unchanged, except two renamed templates
```

Visible root folders: 6 today, 5 after. With the planned `apps/`, `libs/`, `governance/` and `infra/` there are nine. Visible root files: 16 today, 8 after. No specification file is left in the root.

### 2.2 Moves

| Group | Files | From | To |
|---|---|---|---|
| `entry` | 1 | `readme.md` | `README.md` |
| `agent-kit` | 5 | `prompts/` (3), `schemas/` (2) | `agent-kit/prompts/`, `agent-kit/schemas/` |
| `templates` | 2 | `tooling/claude/global/CLAUDE.md`, `tooling/codex/AGENTS.md` | `CLAUDE.global.md`, `AGENTS.global.md` in the same folders |
| `research` | 36 | `docs/rd/`, `docs/rd/research/` | `docs/research/` (one level) |
| `spec` | 8 | `AK-CORE.md`, `AK-CORE-BRS`, `-PRD`, `-SRS`, `-TRD`, `-CATALOG`, the plan, the Master Prompt | `docs/spec/`, same file names |
| **Total** | **52** | | |

Every row: `CR-029-move-map.tsv`. New files: 37 Part and Appendix files, `docs/spec/README.md`, `agent-kit/README.md`.

File names do not change inside `docs/spec/`. A text that says only `AK-CORE-SRS.md`, `AK-CORE.md` 24.3 or `AK-CORE.md` Part 0 therefore stays correct; 0.2 says so. A link, a script or a command needs the path.

### 2.3 What does not move

| Path | Reason |
|---|---|
| `design/ak-default/` | Covered by `SHA256SUMS` and the signed tag; not part of A1 |
| `ai/prep/` | Stays until AK-PREP closes; see 2.8 |
| `ai/reviews/` | It is the one place for review records. `ai/prep/reviews/` is used only while AK-PREP runs |
| `docs/handoffs/` | Already marked as history by its README (A1.5); a new name adds nothing |
| `.claude/` and `tooling/claude/project/` copies, `apply-crs.sh` | Excluded by plan 12.1 |

### 2.4 Split of `AK-CORE.md`

The cut is at each `# Part` and `# Appendix` heading outside code blocks. A file keeps every byte of its range except the last line break, so the files joined with one line break are equal to the document as it is just before the split commit. That text already holds the edits of 2.6 and the new folder names of 2.7, so it is not equal to `AK-CORE.md` of today. The whole file first moves to `docs/spec/AK-CORE.md` with the group `spec`; the split then cuts it there. So `git log --follow` works for the index. The tool proves the split from the commits: the joined document is equal to `docs/spec/AK-CORE.md` of the commit before the split.

| Lines | File | Content |
|---|---|---|
| 1–64 | `docs/spec/AK-CORE.md` | Header and table of contents |
| 65–136 | `docs/spec/core/part-00-truth-and-status.md` | Part 0 — Truth, Status Labels and Reading Rules |
| 137–196 | `docs/spec/core/part-01-vision-and-principles.md` | Part 1 — Vision and Non-Negotiable Principles |
| 197–320 | `docs/spec/core/part-02-lifecycle.md` | Part 2 — The AK-Core Lifecycle: From Client Idea to Production |
| 321–442 | `docs/spec/core/part-03-repository-layouts.md` | Part 3 — Repository Layouts |
| 443–505 | `docs/spec/core/part-04-tiers-and-activation.md` | Part 4 — Project Tiers, Archetypes and Capability Activation |
| 506–736 | `docs/spec/core/part-05-document-standards.md` | Part 5 — Document Standards: Client Proposal, BRS, PRD, SRS, TRD |
| 737–830 | `docs/spec/core/part-06-delivery-management.md` | Part 6 — Product and Delivery Management (Agent-Ready) |
| 831–894 | `docs/spec/core/part-07-decision-toolkit.md` | Part 7 — Decision and Architecture Governance Toolkit |
| 895–1161 | `docs/spec/core/part-08-platform-kernel.md` | Part 8 — The Platform Kernel: Modules K01–K30 |
| 1162–1224 | `docs/spec/core/part-09-feature-toggling.md` | Part 9 — Feature Toggling: Modules, Flags, Kill Switches |
| 1225–1285 | `docs/spec/core/part-10-capability-packs.md` | Part 10 — Capability Packs (Opt-in) |
| 1286–1350 | `docs/spec/core/part-11-backend.md` | Part 11 — Backend Architecture and Engineering Rules |
| 1351–1448 | `docs/spec/core/part-12-data.md` | Part 12 — Data Architecture, Modeling and Migrations |
| 1449–1496 | `docs/spec/core/part-13-api-contracts.md` | Part 13 — API Contracts: OpenAPI, Swagger, Postman |
| 1497–1678 | `docs/spec/core/part-14-design-system.md` | Part 14 — Design System and Claude Design Production |
| 1679–1851 | `docs/spec/core/part-15-page-map.md` | Part 15 — PAGE-MAP.html: The Prompt Map |
| 1852–1912 | `docs/spec/core/part-16-frontend.md` | Part 16 — Frontend Engineering |
| 1913–1943 | `docs/spec/core/part-17-integration.md` | Part 17 — Integration and Wiring |
| 1944–1983 | `docs/spec/core/part-18-quality.md` | Part 18 — Quality Engineering and Verification |
| 1984–2067 | `docs/spec/core/part-19-security-and-privacy.md` | Part 19 — Security, Privacy and Compliance Baseline |
| 2068–2097 | `docs/spec/core/part-20-market-profiles.md` | Part 20 — Market Profiles (Law, Tax, Payments, Messaging) |
| 2098–2180 | `docs/spec/core/part-21-environments-and-delivery.md` | Part 21 — Environments, Docker, CI/CD, Staging and Production |
| 2181–2197 | `docs/spec/core/part-22-observability.md` | Part 22 — Observability and Operations |
| 2198–2312 | `docs/spec/core/part-23-ai-orchestration.md` | Part 23 — AI Orchestration: Claude Code as the Manager |
| 2313–2594 | `docs/spec/core/part-24-claude-code-setup.md` | Part 24 — Claude Code Setup: CLAUDE.md, Rules, Skills, Agents, Hooks, MCP, Plugins |
| 2595–2692 | `docs/spec/core/part-25-state-and-recovery.md` | Part 25 — State, Memory, Progress, Resume and Safe Recovery |
| 2693–2806 | `docs/spec/core/part-26-gates-and-evidence.md` | Part 26 — Gates, Definition of Done and Evidence |
| 2807–2831 | `docs/spec/core/part-27-prompt-library-rules.md` | Part 27 — Prompt Library Operating Rules |
| 2832–2857 | `docs/spec/core/part-28-building-ak-core.md` | Part 28 — Building AK-Core Itself: Stages AK0–AK9 |
| 2858–2904 | `docs/spec/core/part-29-versions-and-references.md` | Part 29 — Versions, Compatibility and Reference Library |
| 2905–3144 | `docs/spec/core/appendix-a-schemas.md` | Appendix A — Canonical Schemas and Data Contracts |
| 3145–3190 | `docs/spec/core/appendix-b-checklists.md` | Appendix B — Checklists |
| 3191–3258 | `docs/spec/core/appendix-c-decisions.md` | Appendix C — Decisions Taken in This Version |
| 3259–3348 | `docs/spec/core/appendix-d-templates.md` | Appendix D — Working Templates |
| 3349–3383 | `docs/spec/core/appendix-e-competency-map.md` | Appendix E — Engineering Competency Coverage Map |
| 3384–3457 | `docs/spec/core/appendix-f-source-matrix.md` | Appendix F — Source Preservation and Reconciliation Matrix |
| 3458–3477 | `docs/spec/core/appendix-g-change-impact-matrix.md` | Appendix G — Cross-Reference and Change Impact Matrix |

The first row is the index. Only the links of its table of contents change: they point to the new files, relative to `docs/spec/`, for example `core/part-00-truth-and-status.md`. There is no other relative link in `AK-CORE.md` today; the tool refuses one, because the folder of the text changes. `join` turns them back into links to the headings, so it returns the whole document, with the header and a table of contents that works.

### 2.5 How to read an old citation

| Old citation | New place |
|---|---|
| `AK-CORE.md` Part N, N.m or §N.m | File `part-NN-…`, same section number. The index links to it |
| `AK-CORE.md` Appendix X, X.n | File `appendix-x-…`, same section number |
| `AK-CORE.md:LINE` | Find the row of 2.4 with first ≤ LINE ≤ last. Line in the new file = LINE − first + 1. Examples: `AK-CORE.md:2263` → Part 23, line 66; `AK-CORE.md:16` → `docs/spec/AK-CORE.md`, line 16 |
| `AK-CORE-SRS.md:LINE` and the six other documents | `docs/spec/<same name>:LINE`. No text edit of this change request adds or removes a line in these seven files; the tool checks it |
| `docs/rd/X`, `docs/rd/research/X` | `docs/research/X` |
| `prompts/X`, `schemas/X` | `agent-kit/prompts/X`, `agent-kit/schemas/X` |

Limits of the line rule:

- It is exact for every text from commit `78b3cf6` to `a89d40d`: `AK-CORE.md` last changed in `5fda503` (2026-12-22), and no line moved. After a change, `refresh` writes the line ranges of 2.4 again (2.10); a citation of the older text then follows the next point.
- An older record cites an older text. Read it with `git show <commit of the record>:AK-CORE.md`, find the section, then use the section number.
- The text edits of this change request shift lines in the header, Part 0 and Part 3.
- The rule for the seven other documents is exact for commit `a89d40d`. The catalog and the plan had fewer lines before. For an older or a newer record, use `git show <commit of the record>:<old path>`.

Records are not rewritten: 401 citations of the form `AK-CORE.md:LINE` in 44 files stay as they are, most of them in `ai/prep/` and in older change requests. Basis: the tracked files of commit `78b3cf6` without `ai/prep/REFERENCE-GRAPH.json`. That generated file holds 462 more, so the total is 863 in 45 files.

### 2.6 New text of `AK-CORE.md` (header, 0.2, 3.1, 3.2, Part 20, 23.3, 24.1)

````diff
diff --git a/AK-CORE.md b/AK-CORE.md
index e993240..38a7fe4 100644
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -13,10 +13,10 @@
 | Language | English (owner decision D10). Client-facing documents are produced in the client's language |
 | Scope | Project-agnostic and market-neutral. Market specifics live in market profiles (Part 20); nothing here belongs to a specific client project |
 | Primary reader | Claude Code acting as the AK-Core Orchestrator. Secondary: the owner, Codex, optional adapters, human collaborators |
-| Canonical set (9 files) | `readme.md` (entry point) · `AK-CORE.md` (this file) · `AK-CORE-BRS.md` · `AK-CORE-PRD.md` · `AK-CORE-SRS.md` · `AK-CORE-TRD.md` · `AK-CORE-CATALOG.md` (skills, tools, MCP, plugins, agents, hosts) · `AK-Core-Master-Implementation-Plan.md` · `AK-Core-Master-Prompt.md` (prompt library) |
+| Canonical set (9 documents) | `README.md` (entry point, in the root) · in `docs/spec/`: `AK-CORE.md` (this document: the index, with one file per Part in `docs/spec/core/`) · `AK-CORE-BRS.md` · `AK-CORE-PRD.md` · `AK-CORE-SRS.md` · `AK-CORE-TRD.md` · `AK-CORE-CATALOG.md` (skills, tools, MCP, plugins, agents, hosts) · `AK-Core-Master-Implementation-Plan.md` · `AK-Core-Master-Prompt.md` (prompt library) |
 | Distribution | Template repository copied per project (`ak init`); updates pulled with `ak sync` |
 
-> **How to use this file.** Put it at the root of the AK-Core repository as `AK-CORE.md`. Every generated project receives a copy pinned to the AK-Core version that created it (`docs/00-ak-core/AK-CORE.md`). Claude Code reads the sections it needs through skills and path-scoped rules generated from it; it never loads the whole file at once. Prompts live in `AK-Core-Master-Prompt.md`; registries live in `AK-CORE-CATALOG.md`; this file defines the rules both must obey.
+> **How to use this document.** In the AK-Core repository, `docs/spec/AK-CORE.md` is the index. Each Part and each Appendix is one file in `docs/spec/core/`; the files joined in order are the whole document. "`AK-CORE.md` 24.3" means section 24.3 in the file of Part 24. Every generated project receives the joined document, pinned to the AK-Core version that created it (`docs/00-ak-core/AK-CORE.md`). Claude Code reads the sections it needs through skills and path-scoped rules generated from it; it never loads the whole file at once. Prompts live in `AK-Core-Master-Prompt.md`; registries live in `AK-CORE-CATALOG.md`; this file defines the rules both must obey.
 
 ---
 
@@ -95,7 +95,9 @@ Each kind of information has exactly one owning document. Others reference it by
 | `AK-CORE-CATALOG.md` | Registry content: skill IDs, tools, plugins, MCP servers, agent roles, subagents, host adapters — until AK3 passes; from then `catalogs/**` owns registry content and this file is regenerated from it (`AK-CORE-CATALOG.md` header) |
 | `AK-Core-Master-Implementation-Plan.md` | Execution sequence, tasks, milestones, progress baseline for building AK-Core |
 | `AK-Core-Master-Prompt.md` | Operational prompts; they reference rules here and never restate them in conflicting form |
-| `readme.md` | Entry point, navigation, operator onboarding; no normative content |
+| `README.md` | Entry point, navigation, operator onboarding; no normative content |
+
+`README.md` is in the repository root. The other documents of this table are in `docs/spec/`, the index `AK-CORE.md` too; its Parts are in `docs/spec/core/`. Text may name a document without its folder; a link, a script or a command uses the path.
 
 Precedence when sources disagree (applies to AK-Core itself and to every project):
 
@@ -326,12 +328,8 @@ AK-Core is distributed as a **template repository**. A project starts as a copy;
 
 ```text
 ak-core/
-├── readme.md                      # entry point (lowercase by decision; no README.md)
-├── AK-CORE.md                     # operating specification (this file)
-├── AK-CORE-BRS.md  AK-CORE-PRD.md  AK-CORE-SRS.md  AK-CORE-TRD.md   # AK-Core as a product
-├── AK-CORE-CATALOG.md             # skills, tools, plugins, MCP, agents, hosts (human view)
-├── AK-Core-Master-Implementation-Plan.md  AK-Core-Master-Prompt.md   # how AK-Core is built + prompt library
-├── VERSION  CHANGELOG.md  LICENSE  SECURITY.md
+├── README.md                      # entry point
+├── STATUS.md  VERSION  CHANGELOG.md  LICENSE  SECURITY.md
 ├── apps/                          # sandbox-api, sandbox-worker, sandbox-web, sandbox-admin, sandbox-mobile
 ├── libs/
 │   ├── kernel/backend/<slug>/     # NestJS module per kernel module K01–K30, plus platform (Part 8.1)
@@ -340,8 +338,14 @@ ak-core/
 │   ├── contracts/<module>/        # shared Zod schemas, branded IDs, error codes, event payloads
 │   ├── shared/                    # design-tokens (generated from design/ak-default, 14.4), result, ids, testing utilities
 │   └── api-client/                # generated (never edited)
-├── skills/                        # canonical skills (workflow/, specialist/, shared/) — Agent Skills format
-├── catalogs/                      # machine-readable registries (skills, agents, tooling) — AK-CORE-CATALOG Part 13
+├── agent-kit/                     # assets that agents and tools read
+│   ├── skills/                    # canonical skills (workflow/, specialist/, shared/) — Agent Skills format
+│   ├── prompts/                   # one file per prompt, generated from AK-Core-Master-Prompt.md
+│   ├── catalogs/                  # machine-readable registries (skills, agents, tooling) — AK-CORE-CATALOG Part 13
+│   ├── schemas/                   # JSON Schemas (Appendix A)
+│   ├── templates/                 # client, business, product, requirements, technical, architecture, design, quality
+│   ├── markets/                   # market profiles eg, sa, ae, eu, uk (Part 20)
+│   └── evals/                     # evaluation sets
 ├── tooling/
 │   ├── ak-cli/                    # ak init | enable | disable | doctor | gate | state | approve | sync | skills:sync | catalog:* | g …
 │   ├── nx-ak/                     # Nx generators: module, entity, page, skill, adr, rfc, prune, rename
@@ -356,10 +360,6 @@ ak-core/
 │   ├── agents/                    # Codex adapters (+ optional host adapters, disabled by default)
 │   ├── context/                   # context-engineering tools setup + measurement (Part 24.12)
 │   └── metrics/                   # flow, DORA, Monte Carlo
-├── templates/                     # client, business, product, requirements, technical, architecture, design, quality
-├── prompts/                       # one file per prompt, generated from AK-Core-Master-Prompt.md
-├── markets/                       # market profiles eg, sa, ae, eu, uk (Part 20)
-├── schemas/                       # JSON Schemas (Appendix A)
 ├── governance/                    # principles, gate definitions (gates/*.yaml), DoD, exceptions register
 ├── infra/                         # docker, caddy, nginx (adapter), scripts (deploy, backup, restore), cloudflare, observability
 ├── design/
@@ -368,7 +368,14 @@ ak-core/
 │   ├── brand/  inbox/  reviews/   # brand assets (14.2), export intake (15.7), Design QA reports (14.9)
 │   ├── claude-design/             # Claude Design exports per platform (14.6)
 │   └── approved/<date>/           # approved design snapshots with manifest and checksums (14.9, 14.11)
-├── docs/  ai/  evals/
+├── docs/
+│   ├── spec/                      # AK-CORE.md (index), AK-CORE-BRS, -PRD, -SRS, -TRD, -CATALOG, Master Implementation Plan, Master Prompt
+│   │   └── core/                  # the text of AK-CORE.md by Part: part-00-… to part-29-…, appendix-a-… to appendix-g-…
+│   ├── change-requests/           # one file per change request, with INDEX.md
+│   ├── adr/                       # architecture decision records (Part 0.2)
+│   ├── research/                  # R&D decisions and reports; not normative; `ak init` removes it
+│   └── handoffs/                  # history; `ak init` removes it
+├── ai/                            # state, evidence, reviews (25.1); prep/ is the record of AK-PREP
 ├── .claude/                       # settings.json, rules/, agents/, hooks/, output-styles/, skills/ (generated)
 ├── .agents/skills/                # generated projection for Codex and other Agent-Skills hosts
 ├── .mcp.json  CLAUDE.md  AGENTS.md
@@ -376,6 +383,8 @@ ak-core/
 └── ak.modules.yaml  nx.json  pnpm-workspace.yaml  package.json  .nvmrc  renovate.json
 ```
 
+The root has at most nine visible folders: the ones above. A new asset goes into one of them; a tenth folder needs a change request. `CLAUDE.md` and `AGENTS.md` are names of live instruction files only; a template of one carries another name (`CLAUDE.global.md`, `AGENTS.global.md` under `tooling/`).
+
 Capability packs (Part 10) are not pre-built in 1.0: the first project that needs a pack builds it inside the project following the module contract, then it is harvested into AK-Core.
 
 ## 3.2 Every project generated by AK-Core
@@ -433,7 +442,7 @@ Capability packs (Part 10) are not pre-built in 1.0: the first project that need
 ├── .claude/  CLAUDE.md  AGENTS.md
 ├── ak.modules.yaml                # enabled kernel modules and packs (Part 9)
 ├── .github/workflows/
-└── readme.md  SECURITY.md  CHANGELOG.md
+└── README.md  SECURITY.md  CHANGELOG.md
 ```
 
 Rule: generators create only what enabled modules need. Empty placeholder documents are forbidden ("documentation deadwood").
@@ -2067,7 +2076,7 @@ Agents may never: bypass a failed gate, hide or skip a failing test, delete or r
 
 # Part 20 — Market Profiles (Law, Tax, Payments, Messaging)
 
-AK-Core's core is market-neutral. Market-specific obligations live in **market profiles** (`ak-core/markets/<code>.md`) enabled per project in `ak.modules.yaml` (`markets: [eg, sa]`). Each profile configures K17 (privacy), K27 (payments/invoicing), K11 (messaging), K09 (locales, numerals, calendars), legal pages and the compliance checklist. Every profile entry is **guidance to verify with the client's lawyer and accountant**; it is re-checked at bootstrap and dated.
+AK-Core's core is market-neutral. Market-specific obligations live in **market profiles** (`agent-kit/markets/<code>.md`) enabled per project in `ak.modules.yaml` (`markets: [eg, sa]`). Each profile configures K17 (privacy), K27 (payments/invoicing), K11 (messaging), K09 (locales, numerals, calendars), legal pages and the compliance checklist. Every profile entry is **guidance to verify with the client's lawyer and accountant**; it is re-checked at bootstrap and dated.
 
 ## 20.1 Profile contract
 
@@ -2232,7 +2241,7 @@ tooling/agents/
 ├── run-codex-review.sh     # read-only review of a diff/path with a JSON schema for findings
 ├── run-codex-task.sh       # implement a task in a dedicated worktree with workspace-write sandbox
 ├── run-grok-task.sh        # optional Grok Build adapter; disabled until verified at bootstrap
-└── README.md               # exact verified CLI versions and flags, date verified; findings schema: schemas/review-findings.schema.json (Appendix A.2)
+└── README.md               # exact verified CLI versions and flags, date verified; findings schema: agent-kit/schemas/review-findings.schema.json (Appendix A.2)
 ```
 
 Codex flags (VERIFIED on 2026-12-06 against Codex CLI 0.173.0/0.174.0 `codex exec --help` and <https://learn.chatgpt.com/docs/non-interactive-mode.md>, <https://learn.chatgpt.com/docs/config-file/config-advanced.md>, <https://learn.chatgpt.com/docs/mcp-server.md>; `developers.openai.com/codex/*` now redirects there; re-verify at T1.2): `codex exec` runs read-only by default; `--sandbox workspace-write` allows edits; `--full-auto` has been removed — never used; `codex exec` has no `-a/--ask-for-approval` flag, so the approval policy is set with `-c approval_policy="never"` or in a profile; `-p/--profile <name>` layers `~/.codex/<name>.config.toml` on top of `config.toml` (`[profiles.<name>]` tables and the `profile = "…"` selector are no longer read); `codex exec review` takes no `-p` or `-s`, so the adapters use `codex exec` with the P21 prompt; `--output-schema <file>` enforces a JSON Schema on the final answer; `-o/--output-last-message <file>` writes it to a file; `--json` streams JSONL events; `-C` sets the working directory; the prompt can come from stdin with `-`; project configuration and project MCP servers load only for trusted projects; inside `workspace-write`, `.git` is read-only, so Codex cannot commit. `codex mcp-server` was removed in 0.154.0 (its documented successor, `codex app-server`, is experimental JSON-RPC, not MCP), so Codex is never registered as an MCP server.
@@ -2330,7 +2339,7 @@ skills/                            # canonical skills → generated into .claude
 │   ├── design.md       (paths: design/**, docs/09-design/**)
 │   ├── infra.md        (paths: infra/**, .github/**, **/Dockerfile*, **/compose*.yml)
 │   └── docs.md         (paths: docs/**)
-├── skills/                        # GENERATED from skills/ (Part 24.5) — never edit
+├── skills/                        # GENERATED from agent-kit/skills/ (Part 24.5) — never edit
 ├── agents/                        # Part 24.6
 ├── hooks/                         # scripts referenced by settings.json
 └── output-styles/ak-report.md     # phase summaries and gate reports format
````

The text edits of the other files are in `CR-029-text.patch`: `readme.md` (document map, layout), plan D0.5, Master Prompt (Part A step 2, source list of MP-ORCH), `AK-CORE-TRD.md` section 6 (`ak init` joins the index and the Parts), `AK-CORE-CATALOG.md` 1.5, `docs/README.md`, `docs/rd/README.md`, `tooling/codex/README.md`, and the two new README files.

### 2.7 References that change with the moves

Rule for text: a folder name at the start of a path gets the new prefix (`prompts/`, `schemas/`, `catalogs/`, `skills/`, `markets/`, `templates/` → `agent-kit/…`; `docs/rd/` → `docs/research/`; `readme.md` → `README.md`). The tool applies it to live files only: 238 replacements in 46 files, and text edits in 11 files. `CR-029-changes.tsv` lists each file with its count; a run with another result fails. In the R&D files it updates only the full paths of other R&D files. In `AK-CORE.md` the rule also changes cells of three appendices: Appendix C (D5: `catalogs/`; T8: `skills/`), Appendix F (rows 3 and 23: `skills/`, `catalogs/`, `templates/`) and Appendix G (rows "Skill" and "Market profile"). Reason: these tables say where something is, and a reader must find a valid path there. Only the folder prefix changes, never the decision. The old text stays readable in the git history: `git show 78b3cf6:AK-CORE.md`, lines 3238, 3252, 3395, 3415, 3469 and 3474. The rule does not touch records (`ai/prep/`, `docs/handoffs/`, change requests, `CHANGELOG.md`), `design/ak-default/`, installed files in `tooling/claude/global/` and protected files.

Three limits of the rule, and what the tool does about each:

- **A path to a file beside the text stays.** `tooling/agents/README.md` of the new agent tools names `templates/task-brief.md`, which is in `tooling/agents/templates/`. If a path exists in the folder of the file and not in the root, the rule leaves it (`kept`). If it exists in both places, the rule changes it (`rewritten`), and a person must read whether that is right. Both cases must be in `CR-029-kept-paths.tsv`; a new one stops the run. Here the list is empty; with the new agent tools it has one row.
- **A rewritten path must exist.** If the old path existed and the new one does not, the run stops, with `--record` too. If the old path did not exist either, it must be in `CR-029-missing-paths.tsv`; a new one stops the run. The list has 70 rows with 38 different paths. Of these, 36 are planned files and folders of the specification (`catalogs/`, `skills/`, `markets/`, `templates/`, and schemas that are not written yet). The other two are the example `prompts/t1.md` in `test-unattended.sh` and the short form `…-DECISIONS-1..3.md`, which stands for three files that exist.
- **The rule does not reach every old name, so a list shows what is left.** It skips a path behind a slash, a hyphen or a letter, because most of these lead somewhere else (`.claude/skills/`). The tool does not guess which of them are a mistake. After the moves it splits the text of every tracked file at its spaces, protected and installed files included, records not (`ai/prep/`, the review results `ai/reviews/codex-…`, `docs/handoffs/`, change requests, `CHANGELOG.md`). It counts each word that holds one of these names anywhere: the six folders, `docs/rd`, `rd` alone, `readme.md`, `CLAUDE.md`, `AGENTS.md` and the eight documents of the specification. In an R&D text, which keeps its wording, only `docs/rd` and `docs/research` count. Each word is a row of `CR-029-names.tsv` with its count and the reason why it may stay. A new word, another count, a row that is gone or a row without a reason stops the run. A file that is not text has the row `(not text)`.

The list has 1,062 rows in 188 files:

| Reason | Meaning | Rows |
|---|---|---|
| `new` | A new path of 2.2 | 208 |
| `term` | The plain word, for example "skills", or a name that is no path | 306 |
| `cited` | The name of a document of the specification as a citation, not as a path (2.5) | 204 |
| `other` | Another file or folder with the same name, for example `.claude/skills/` | 305 |
| `history` | An old path that is right there, because the text says what was; also a short source citation in an R&D text | 25 |
| `owner` | An old path in a protected file; the owner patch changes it | 12 |
| Two reasons joined by `+` | The same word stands in the file more than once, with different meanings | 2 |

An agent gave the reasons. It found one wrong path, before this list existed: `ak-core/markets/<code>.md` in the first paragraph of Part 20. It is in the diff of 2.6 (added after the approval, see section 5). Limits of the list: it does not see a name that a script puts together from pieces, a name in capital letters, a document name without `.md`, or one with a glob or an escape inside (`AK-CORE-*.md`, `AK-CORE\.md`). The test suites of section 6 run the scripts. A row says the file, not the line. When a word moves to another place of the same file, or one use goes and another one comes, the count stays and the list too. A word that the rule rewrites completely, for example `readme.md+x` with a file of that name beside it, is only counted in `CR-029-changes.tsv`; there is no such name in the tree.

| File with a hardcoded path | Change | By |
|---|---|---|
| `tooling/agents/run-codex-review.sh` | Prompt and schema path | Tool |
| `tooling/agents/build-prompts.sh` | Source and output path; P21 is generated again | Tool |
| `tooling/agents/run-unattended.sh`, `unattended-permission.sh` | Prompt, schema and Master Prompt path | Tool |
| `tooling/agents/selftest/run-selftest.sh`, `tooling/agents/README.md` | Prompt and schema path | Tool |
| `tooling/validators/ds-codex-audit.sh` | Prompt path | Tool |
| `tooling/agent-setup.inventory`, `tooling/install-agent-setup.sh`, `tooling/validators/check-agent-setup.sh` | Source names of the two templates. The installed names do not change | Tool |
| `tooling/tests/test-unattended.sh`, `test-agent-setup.sh`, `test-update-agent-setup.sh` | The same paths. `test-unattended.sh` also has one example command with the path `AK-CORE.md`; it becomes `docs/spec/AK-CORE.md` | Tool |
| `STATUS.md` | Path of the plan and the R&D files | Tool |
| `.claude/agents/codex-dispatcher.md` and its copy `tooling/claude/project/agents/codex-dispatcher.md` | Name of the Codex template | **Owner** (`CR-029-owner.patch`). The copy is not protected; it is in this patch so that both stay equal in every commit |
| `.claude/skills/ak/SKILL.md` | Path of the plan and the Master Prompt | **Owner** (`CR-029-owner.patch`) |
| `AGENTS.md`, `CLAUDE.md` | Table of sources (`docs/spec/AK-CORE.md` included), path of MP-ORCH | **Owner** (`CR-029-owner.patch`) |

Checked, no change needed:

| File | Result |
|---|---|
| `.github/CODEOWNERS`, `.gitattributes`, `.gitignore`, `.markdownlint-cli2.jsonc` | The effective owner, attributes and ignore rules are the same for each old path and its new path, all 37 Part and Appendix files included (`check` compares them) |
| `.claude/hooks/protected-paths.conf` | It matches no old path and no new path, so no file gains or loses protection |
| `.claude/settings.json` | Names no old path |
| `.claude/hooks/` scripts, `.codex/rules/`, `.github/CODEOWNERS`, `.gitignore`, `check-references.mjs`, `ds-qa-round.sh`, `update-agent-setup.sh` | They name `AK-CORE.md` in comments or messages only ("`AK-CORE.md` 24.3"), or read paths from the inventory |
| `tooling/agents/` scripts, `.claude/skills/ak/SKILL.md`, `prompts/ds-audit-ak-default.md`, the folder README files | Every other `AK-CORE.md` in them is a citation with a section, not a path. No script opens `AK-CORE.md`; `build-prompts.sh` reads the Master Prompt |
| `.claude/hooks/tests/test-hooks.sh` | Already uses `docs/spec/AK-CORE.md`, as an example of a path that is not protected |
| Markdown links | No live file links to `AK-CORE.md` today. The new links (`README.md`, `docs/spec/README.md`) point to `docs/spec/AK-CORE.md` |
| `tooling/claude/global/agents/independent-reviewer.md` | Names `schemas/…` as an example for any project. It is an installed file, so it stays |

**Protected paths.** Two lists exist, and the stricter one wins:

- the global rules for Codex (`tooling/codex/AGENTS.md`, "Rules for every mode"): `AGENTS.md`, `CLAUDE.md`, all of `.claude/`, `ai/approvals/`, `ai/evidence/`, `governance/`;
- the guard hook (`.claude/hooks/protected-paths.conf`): the same, but in `.claude/` only the settings and the hooks; also `.github/CODEOWNERS`, `.github/workflows/` and the secret files.

The tool uses both together, with all of `.github/`, for moves, patches and rewrites. It changes nothing in `.claude/`: after the run it proves that each protected file has the same object ID. It stops if the list of the hook lost one of these paths. CONFLICT for the owner: the two lists differ on `.claude/agents/`, `.claude/skills/` and `.claude/output-styles/`. This change request follows the stricter list and changes neither. Proposed resolution: one list, decided in a separate change request.

### 2.8 `ai/prep/` at the end of AK-PREP (plan task B8)

`ai/prep/` is frozen in place: no move, a "historical record" banner in its README, no new files. `ai/prep/evidence/` is cited by path in many records, and D-RD-376 (evidence index) belongs to CR-RD-13 part 2, which can still decide an archive folder. At B8 these files that name `ai/prep/` need an edit:

- Protected, owner: `AGENTS.md` (lines 9, 50), `CLAUDE.md` (5, 8, 9), `.claude/hooks/session-start.sh` (9, 12, 13), `stop-progress.sh` (9, 23), `checkpoint.sh` (11) and the hook tests.
- Protected by the global rules only, owner: the `/ak` skill.
- Not protected: `run-codex-review.sh` (44), `run-unattended.sh` (142, 201, 202), `run-selftest.sh` (13), `check-agent-setup.sh` (36), `test-agent-setup.sh` (13).

### 2.9 Order of work in A1.8

1. This version stands on pull requests 19 to 22, AK Default 1.0.1 among them (PD-046). Wait until these four and this version of the change request are merged, and every other pull request that is open beside it. Each of them can change a source of the moves; then the refresh of 2.10 is needed. Then make the **work branch** `agent/claude/a1-8-prepare`. Do not name it `agent/claude/a1-8-moves`: the tool makes that branch itself and refuses a clone that has it.

   ```bash
   git fetch origin main
   git branch agent/claude/a1-8-prepare refs/remotes/origin/main
   git switch agent/claude/a1-8-prepare
   ```

   Node.js: use 24.23.0 (`.nvmrc`), the version of the runs of 2026-12-23. The line `node --test` of section 6 fails on Node.js 20.
2. `node docs/change-requests/CR-029-tool.mjs check`. If a source changed, it fails and writes nothing: do the refresh of 2.10, and commit it on the work branch. Only then make the clone of step 3.
3. From the work branch, make the clone, give it the trusted `main`, and apply. `NEW` is a folder that does not exist. Stop at the first command that fails.

   ```bash
   git fetch origin main
   git diff --exit-code refs/remotes/origin/main HEAD -- AGENTS.md    # prints nothing: main has the version that this branch is based on
   git clone -q . "$NEW"
   git -C "$NEW" fetch -q "$PWD" refs/remotes/origin/main:refs/heads/main
   test "$(git -C "$NEW" rev-parse main:AGENTS.md)" = "$(git rev-parse HEAD:AGENTS.md)"
   node docs/change-requests/CR-029-tool.mjs apply "$NEW"
   ```

   The review adapter reads its trusted `AGENTS.md` from a local branch `main`. A normal clone has none, and then the test R-84 fails. The tool checks everything first, then makes six commits on the new branch `agent/claude/a1-8-moves` of the clone: `entry` with the text edits, `agent-kit`, `templates`, `research`, `spec`, split. References change in the commit of their group. The first five commits have broken Markdown links (43, 41, 41, 10 and 1), because the README files get their new text in the first commit and name targets that only a later commit creates. The last commit has none. So check links on the last commit only, and do not take a single one of the first five.
4. Run the checks of section 6 in the clone (`cd "$NEW"`). Every line must pass. The old failure R-83 in `test-agent-setup.sh` was corrected on `main` (commit `3b5d5a9`).
5. Bring the branch into the repository. This is no merge: the branch is new here.

   ```bash
   git fetch -q "$NEW" agent/claude/a1-8-moves:agent/claude/a1-8-moves
   git switch agent/claude/a1-8-moves
   ```

6. Agent, on that branch: refresh the block "Current state" of `ai/prep/HANDOFF.md` (the plan is in `docs/spec/`, the next task) and commit it. Put one line above the history: "Paths and commands below are from before the moves; see CR-029, 2.5." The tool leaves `ai/prep/` as it is, so older blocks name the old paths of the plan and the R&D files, and the commands of A0.4 fail when somebody copies them. The history itself is not rewritten. This is the only edit in `ai/prep/`, apart from new evidence files.
7. **Owner:** apply and commit the owner patch on the same branch: `AGENTS.md`, `CLAUDE.md`, the dispatcher (two copies) and the `/ak` skill. Until then they name the old paths, so this happens in the same pull request.

   ```bash
   git apply --index docs/change-requests/CR-029-owner.patch
   git commit -m "docs: point the agent instructions to the new paths (CR-029)"
   ```

   Then run these checks again, because the patch changes files that they read. Each must end as in step 4. The other lines of section 6 (`node --test`, the checksums, the history, `join`) read nothing that this patch changes. Run the `join` line only in step 4: it compares with `HEAD~1`, so after the commits of steps 6 and 7 it fails although nothing is wrong.

   ```bash
   test ! -e AK-CORE.md
   cmp .claude/agents/codex-dispatcher.md tooling/claude/project/agents/codex-dispatcher.md
   node tooling/validators/check-references.mjs
   .claude/hooks/tests/test-hooks.sh
   HOME="$(mktemp -d /var/tmp/ak-home.XXXXXX)" bash tooling/tests/test-update-agent-setup.sh
   HOME="$(mktemp -d /var/tmp/ak-home.XXXXXX)" bash tooling/tests/test-unattended.sh
   HOME="$(mktemp -d /var/tmp/ak-home.XXXXXX)" bash tooling/tests/test-agent-setup.sh   # 23 to 35 minutes
   ```

8. Push and pull request. The owner runs these commands, or approves that the agent runs them. `BODY` is a file with what, why and how verified.

   ```bash
   git push -u origin agent/claude/a1-8-moves
   gh pr create --base main --head agent/claude/a1-8-moves --title "docs(structure): structure moves of CR-029" --body-file "$BODY"
   ```

9. **Owner:** the merge of the pull request, with a **merge commit** ("Create a merge commit"), never with squash. An agent does not merge. Reason: `git log --follow` finds the old name of a file only in a commit that moves the file with almost the same text. Squash makes one commit of the move and the split. Git then no longer sees `docs/spec/AK-CORE.md` as the moved `AK-CORE.md`, and its history starts at that commit. The recovery of section 4 (`git revert -m 1`) needs a merge commit too.

`test-agent-setup.sh` takes 23 to 35 minutes (measured: 23 in our runs, about 35 in the second review) and runs twice, in step 4 and in step 7. The other checks take a few minutes together.

**What the owner reviews.** The tool has about 480 lines. The owner is not expected to review it line by line. These results prove the moves, whatever the tool does inside:

| Result | How to see it |
|---|---|
| The final tree holds exactly the expected files: 52 moved, 39 new, none lost | `apply` stops otherwise. Without the tool: `git diff --name-status -M refs/remotes/origin/main...agent/claude/a1-8-moves` before step 6 shows 50 `R`, 41 `A` and 2 `D`. The two other moves are the pairs `docs/rd/README.md` → `docs/research/README.md` and `AK-CORE.md` → `docs/spec/AK-CORE.md`: their text changes too much for Git to call the whole step a rename. So 50 + 2 moved, and 39 new |
| The protected files did not change before the owner patch: 21 equal object IDs | Line "protected paths unchanged: 21". It says 22 when the owner patches of the new agent tools (`tooling/patches/2026-12-22/`) are on `main`: then `.mcp.json` is protected too. Without the tool, before step 7 and in the root of the repository: `git diff --exit-code refs/remotes/origin/main...agent/claude/a1-8-moves -- .claude .github .mcp.json AGENTS.md CLAUDE.md ai/approvals ai/evidence governance` prints nothing and ends with status 0 |
| No `AK-CORE.md` is left in the root, and no link is broken | The same line of the tool. Without the tool: `test ! -e AK-CORE.md` and `node tooling/validators/check-references.mjs` |
| Every row of the list of old names has the reason of a reader | `CR-029-names.tsv` (2.7); the tool stops at a new word or another count. It does not see a word that changed its meaning with the same count (limits in 2.7) |
| No text of `AK-CORE.md` is lost in the split | Line "join equals AK-CORE.md of the commit before the split", and the `join` line of section 6 |

**Removal of the tool.** `CR-029-tool.mjs` is for one use. After A1.9 (the result record is stored and checked), the agent opens a small pull request that removes it with the two scripts that only run it (`cr-029-negative-tests.mjs`, `cr-029-runbook.mjs`). The owner approved this on 2026-12-22 (section 5). A third script, `cr-029-suites.sh`, came later; whether it goes too, the owner says with that pull request. The maps, the patches, the list of changes and the logs stay as the record; the tool stays readable in the git history.

Two limits of the tool, on purpose:

- Its own git calls in the disposable clone run without hooks. This is not a way around the hooks of the repository: none is installed today. If there are commit hooks at A1.8, run them on the result before the pull request.
- It runs two scripts of the clone: `tooling/agents/build-prompts.sh`, and `tooling/validators/check-references.mjs` on the result. That is repository code, pinned by its blob ID; the edit of the first one is reviewed in the same pull request. There is no sandbox. The first one may change one file, the generated prompt; the second one changes nothing. Any other change in the working tree or the index stops the run before the commit, and each commit must hold exactly the expected operation for each path (move, change or new file, with its mode).

### 2.10 Refresh on a new `main`

**Order.** This version stands on `main` at `a89d40d` with pull requests 19 to 22 merged into it: `check` passes there. When these four are merged as they are, no refresh is needed. This section is for a later `main`. If another pull request is merged before the moves and changes a file that the maps name, `check` refuses, or `apply` finds another count; then do this refresh. A conflict while merging is read before you choose. The new agent tools (`agent/claude/team-tools`) are a later pull request (PD-114); the end of this section says what changes with them.

Run the refresh on the work branch of 2.9 step 1, in the root of the repository, in Bash, line by line. Each line names its expected exit status at its end (`echo $?` shows it). **Stop at a line with another status.** `W` is a new folder.

**Commit first, always.** The repairs below take files back to the last commit. So `docs/change-requests` must be clean before you start (no file there may be marked with `git update-index --assume-unchanged` or `--skip-worktree`, because `git status` then hides its edits), and every correction by hand (tool, maps, patches) is committed before you run `diff <file>`, `refresh` or `--record` again. The lines with `git status` check that.

**1. Find the patches that do not apply.** `check` names them: "the diff of section 2.6", `CR-029-text.patch` or `CR-029-owner.patch`. Other messages ("changed since the maps were made") need only part 2. Part 2 always runs, because a new citation shows only there.

```bash
pending="$(git status --porcelain -- docs/change-requests)" && test -z "$pending"   # exit 0: nothing of yours can be lost
W="$(mktemp -d /var/tmp/ak-moves.XXXXXX)"                       # exit 0
node docs/change-requests/CR-029-tool.mjs check                 # exit 1: read the messages; exit 0: go to part 2
```

For each patch that `check` names, run its block. `apply --reject` ends with status 1 when an edit is rejected: that is expected here, and its output names the file. Make each rejected edit by hand in the clone and remove its `.rej` file. Status 0: there is nothing to do by hand. Status 1 without a `.rej` file: stop. A file of the patch is gone ("No such file" in the output), and other files of the patch can be changed already. Throw this clone away. `add -N` is needed because `git diff` leaves out new files. The line with `rej=` refuses while a `.rej` file is left, or when `git` cannot list them; the old patch is replaced only by the line after it. Only the owner edits protected files, in a clone too; so the owner patch has its own two ways below.

```bash
# CR-029-text.patch
git clone -q . "$W/text"                                        # exit 0
git -C "$W/text" apply --reject "$PWD/docs/change-requests/CR-029-text.patch"   # exit 0 or 1
# now repair each rejected edit and remove its .rej file
git -C "$W/text" add -N agent-kit/README.md docs/spec/README.md   # exit 0
rej="$(git -C "$W/text" ls-files -o -- "*.rej")" && test -z "$rej" && git -C "$W/text" diff > "$W/text-new.patch"   # exit 0
mv "$W/text-new.patch" docs/change-requests/CR-029-text.patch     # exit 0
```

```bash
# the diff of section 2.6
node docs/change-requests/CR-029-tool.mjs diff > "$W/spec.patch"  # exit 0
git clone -q . "$W/spec"                                        # exit 0
git -C "$W/spec" apply --reject "$W/spec.patch"                 # exit 0 or 1
# now repair each rejected edit and remove its .rej file
rej="$(git -C "$W/spec" ls-files -o -- "*.rej")" && test -z "$rej" && git -C "$W/spec" diff > "$W/spec-new.patch"   # exit 0
git diff --exit-code HEAD -- docs/change-requests/CR-029-repository-structure.md   # exit 0: the next line writes this file
node docs/change-requests/CR-029-tool.mjs diff "$W/spec-new.patch"   # exit 0
```

`diff <file>` takes only a patch of `AK-CORE.md` alone that applies to this repository. Otherwise the change request stays as it is. If it stops while it writes, only this file is touched: `git restore -- docs/change-requests/CR-029-repository-structure.md`, remove a left folder `docs/change-requests/.CR-029-*`, and run the last line again. The other repaired patches stay. If the message says "replaced and complete", the new text is in place: remove only the folder.

`CR-029-owner.patch`: use **one** of these two ways, never both.

**(a) Only the owner:** repair the files in the clone, all of them, and then make the patch again.

```bash
git clone -q . "$W/owner"                                       # exit 0
git -C "$W/owner" apply --reject "$PWD/docs/change-requests/CR-029-owner.patch"   # exit 0 or 1
# the owner repairs each rejected edit and removes its .rej file
rej="$(git -C "$W/owner" ls-files -o -- "*.rej")" && test -z "$rej" && git -C "$W/owner" diff > "$W/owner-new.patch"   # exit 0
mv "$W/owner-new.patch" docs/change-requests/CR-029-owner.patch   # exit 0
```

**(b) An agent or the owner:** correct the text of `CR-029-owner.patch` itself, by hand. An agent then only reads: it does not apply this patch, in a clone neither. Do not run the block of (a) after this: it writes the patch again without the correction.

```bash
git apply --check docs/change-requests/CR-029-owner.patch       # exit 0
git apply --stat docs/change-requests/CR-029-owner.patch        # exit 0, five files
grep -n "^+.*docs/spec/" docs/change-requests/CR-029-owner.patch   # exit 0: new lines for AGENTS.md, CLAUDE.md and the /ak skill
```

After both ways, compare the new patch with the old one (`git diff -- docs/change-requests/CR-029-owner.patch`): every edit of the old one must still be there, and the two copies of the dispatcher must have the same edit. The owner applies the patch and compares the copies in 2.9, step 7, in any case.

**2. Write the maps again, record the lists, read the new rows.** First commit the new patches, if part 1 made any. `refresh` writes this file and `CR-029-base.tsv` and `CR-029-split-map.tsv`; in this file only the line ranges in the table of 2.4. `--record` writes `CR-029-changes.tsv`, `CR-029-missing-paths.tsv`, `CR-029-kept-paths.tsv` and `CR-029-names.tsv`. In the last one a row keeps its reason only if file, word and count are the same as before. Every other row gets `NOT REVIEWED`.

```bash
pending="$(git status --porcelain -- docs/change-requests)" && test -z "$pending"   # exit 0: every correction is committed
node docs/change-requests/CR-029-tool.mjs refresh               # exit 0
git clone -q . "$W/record"                                      # exit 0
node docs/change-requests/CR-029-tool.mjs apply "$W/record" --record   # exit 0
node docs/change-requests/CR-029-tool.mjs check                 # exit 0
git diff --stat -- docs/change-requests                         # exit 0
grep -n "NOT REVIEWED" docs/change-requests/CR-029-names.tsv    # exit 0: the rows to read; exit 1: there is none
```

`refresh`, `--record` and `diff <file>` prepare all new files first and then replace the old ones, one after the other. When one step fails, they put the old files back and print what is true. This is not a guarantee. The files can be a mixture of old and new after the message "CHANGED in the change request and not put back", and after a killed process, which prints nothing. A folder `docs/change-requests/.CR-029-*` is a sign of both, and of a cleanup that failed. What to do:

| Message | Repair |
|---|---|
| "replaced and complete" | The files are right. Remove only the folder `.CR-029-*` and go on. After `--record` the last line of the message still says "delete this clone"; in this one case the clone is complete and stays, because you read the new rows in it |
| "unchanged", or the run stopped before it wrote | Restore nothing. Remove a left folder `.CR-029-*`. Correct the cause, commit the correction, and begin part 2 again with a new `$W/record` |
| "not put back", or no message | Restore only the files that this command writes: for `refresh` `CR-029-base.tsv`, `CR-029-split-map.tsv` and this file, for `--record` `CR-029-changes.tsv`, `CR-029-missing-paths.tsv`, `CR-029-kept-paths.tsv` and `CR-029-names.tsv`, each with `git restore -- docs/change-requests/<name>`. Look at `git diff -- docs/change-requests` first: nothing in it may be yours. Then remove the folder `.CR-029-*` and begin part 2 again |

A second start of part 2 finds the output of the first `refresh` in the folder. Read it and commit it, or restore the three files of `refresh`; then the first line passes.

**Read every row with `NOT REVIEWED`.** Look at the word in the clone. Many words hold backticks and some hold a quote, so never put one in a command: copy it into a file with an editor, one word in one line, and search with `git -C "$W/record" grep -nF -f <word file> -- <file>`. The tool does not show a word that changed its meaning with the same count, so look at the change of the live files too: `git diff <old base>..HEAD -- . ':!ai/prep' ':!docs/change-requests/CR-*'`. Then do one of these:

- The text is right: write the reason of 2.7 in the place of `NOT REVIEWED`.
- It is an old path: correct the text, in `AK-CORE.md` with the diff of 2.6, in another file with `CR-029-text.patch`, in a protected file with the owner patch. A script that **opens** the file, or passes its path to a command, needs an exact replacement in the tool (`EXACT`). Commit and begin part 2 again with a new `$W/record`; for the owner patch write `owner` instead, because the tool does not apply it.

Never write a reason to make the run pass. When every row has one, commit and prove it in a new clone:

```bash
git clone -q . "$W/proof"                                       # exit 0
node docs/change-requests/CR-029-tool.mjs apply "$W/proof"      # exit 0: the result equals the four lists
```

Tested on 2026-12-22 in clones, following this section as it was before the list of names:

| Commits on `main` + this version | Result |
|---|---|
| `5fda503` (decisions only) | Parts 1 and 2 are enough, without a known edit. One count changes: `agent-kit`, `AK-CORE-CATALOG.md`, 23 → 24. A run with one changed line under each patch went through part 1 for all three. Measured before the corrections of the first review (section 7) |
| The files of `5e74c33` (decisions) without the 42 files of `b8f9668` (agent tools); of `ai/prep/HANDOFF.md` all but the lines about the tools | Part 2 is enough. The same one count changes; no new row in a list |
| The same, and `45ab16c` (AK Default 1.0.1, branch `agent/claude/ak-default-1.0.1-fixes`) | The same result; `check` also names the changed audit prompt |
| The same with AK Default 1.0.1, and one changed line under each patch | Part 1 for all three patches, with both ways for the owner patch; a script did the part of the owner in a throwaway clone. This is a simulation, not a step for an agent |

Review the diff of `CR-029-changes.tsv`: each new line must be a wanted change. Review the diff of `CR-029-missing-paths.tsv` too: a new line is right only for a planned file or an example. In the diff of `CR-029-kept-paths.tsv`, read the text of each new line: `kept` is right if it means the file beside it, `rewritten` if it means the file in the root. Then correct the numbers in the file table, 2.7 and 2.9 if they changed, and commit.

`check` also refuses these cases, and then a decision is needed, not only a command:

| Message | What to do |
|---|---|
| "no row for", "files in the tree, … approved" | A file is new or gone in a moved folder: add or remove its row in the move map and change the count in the tool (`GROUPS`) |
| "pieces, … rows", "split map row … differs" with another title | A Part is new or renamed: change the split map by hand, then the table of 2.4 |
| "relative link inside" | Remove the link from `AK-CORE.md`, or write the path as text |
| "over 500 lines or 40 KB" | Ask the owner: a Part needs a second cut |
| "not found:" | A file changed: correct its row in `EXACT`, or remove the row if the text is gone (see the first edit for the agent tools below) |
| "rewritten to a path that does not exist" (from `apply`) | The rule changed a path that was right, or the target did not move with it: correct the rule or the move map. Do not add the path to the list of missing paths |
| "the result differs from CR-029-names.tsv" (from `apply`) | A name is new, gone or counted differently: part 2, then read the new rows |
| "rows without a reason" (from `apply`) | Read these rows, as in part 2 |

**3. Run the tests again.** Commit first. Each command wants a new, empty folder. The runbook runs the commands of 2.9 and of section 6 exactly as they are written; without `--skip-long` it also runs `test-agent-setup.sh` twice (23 to 35 minutes each). Both programs apply the owner patch in throwaway clones of their own. That is a simulation, not a step for an agent.

```bash
node ai/prep/evidence/a1/cr-029-negative-tests.mjs "$(mktemp -d /var/tmp/ak-neg.XXXXXX)"   # exit 0
node ai/prep/evidence/a1/cr-029-runbook.mjs "$(mktemp -d /var/tmp/ak-run.XXXXXX)"   # exit 0
```

Store the outputs in `ai/prep/evidence/a1/` with the date in the file name. Then go on with 2.9, step 3.

**If the new agent tools are merged before the moves.** AK Default 1.0.1 and the tools then have one conflict, `tooling/validators/ds-codex-audit.sh`: take the version of 1.0.1, without the value `AK_CODEX_TIMEOUT="${AK_CODEX_TIMEOUT:-2400}"` at the end of its `export` line, because the new adapter sets the limit. When the owner patches of the tools are on `main` too, 22 files are protected (2.9). Before part 1, two edits can be needed. Look at the files that are really there:

```bash
ls tooling/agents/selftest/test-offline.sh                      # exit 0
grep -c "../../schemas/" tooling/agents/README.md               # exit 1 and the count 0; exit 0 with another count
grep -n "echo .DATA-.NONCE>>>" tooling/agents/run-codex-review.sh   # exit 0
```

| Output | Meaning |
|---|---|
| The file exists, and the count is 0 (`grep` then has exit status 1) | The first edit is needed |
| The line of the adapter has an `echo;` of its own before the closing marker: `…; echo; echo "DATA-$NONCE>>>"` | The second edit is needed |
| The line has no such `echo;`: `cat "$DATA"; echo "DATA-$NONCE>>>"` | The old form: no second edit |
| `ls` has exit status 2 | The agent tools are not on `main`: this part is not needed |
| Anything else | The files changed again. Make the edit that fits the text that is there, and correct this section |

First edit: `CR-029-tool.mjs`, `EXACT`, group `agent-kit`. The README has no such path any more, and the new test has paths behind variables. Without it, `check` and `refresh` stop with `tooling/agents/README.md: not found: ../../schemas/`.

```text
-    ['tooling/agents/README.md', '../../schemas/', '../../agent-kit/schemas/'],
+    ['tooling/agents/selftest/test-offline.sh', '"$TOP/prompts', '"$TOP/agent-kit/prompts'],
+    ['tooling/agents/selftest/test-offline.sh', '"$TOP/schemas', '"$TOP/agent-kit/schemas'],
+    ['tooling/agents/selftest/test-offline.sh', '"$R/prompts', '"$R/agent-kit/prompts'],
+    ['tooling/agents/selftest/test-offline.sh', '"$R/schemas', '"$R/agent-kit/schemas'],
```

Second edit: `ai/prep/evidence/a1/cr-029-negative-tests.mjs`, the function `defect`. The new review adapter prints one more line break before the closing data marker. The test compares the data region exactly, so it needs the exact form of the adapter that is there; a form that accepts both would prove less. Without it, the test "adapter after the migration" fails with "the data region is not exactly the reviewed files".

```text
-    if (L.slice(dop[0] + 1, dc[0]).join('\n') !== material.map((f) => `=== FILE-${id} ${f} ===\n${fs.readFileSync(path.join(ad, f), 'utf8')}\n`).join('').replace(/\n$/, '')) return 'the data region is not exactly the reviewed files';
+    if (L.slice(dop[0] + 1, dc[0]).join('\n') !== material.map((f) => `=== FILE-${id} ${f} ===\n${fs.readFileSync(path.join(ad, f), 'utf8')}\n`).join('')) return 'the data region is not exactly the reviewed files';
```

Nothing else is edited by hand for the new agent tools. The rule of the tool, not an edit, keeps `templates/task-brief.md` in `tooling/agents/README.md` (2.7).

In part 3, run the offline tests of the tools too, on a clone after the moves. `"$W/record"` is one:

```bash
test ! -e tooling/agents/selftest/test-offline.sh || (cd "$W/record" && HOME="$(mktemp -d /var/tmp/ak-home.XXXXXX)" bash tooling/agents/selftest/test-offline.sh)   # exit 0
```

Tested with the commits `c87f8d3` + `9890aa6` and `b67dbe8` + `bd10001` (decisions + agent tools) before the tools got their own pull request: the two edits and part 2 were enough. `CR-029-changes.tsv` then has three more rows: `test-offline.sh` 9, `task-brief.md` 1, `tooling/patches/2026-12-22/README.md` 1. `CR-029-missing-paths.tsv` has one more, the example `prompts/none.md` in `test-offline.sh`, and `CR-029-kept-paths.tsv` one more, `templates/task-brief.md` in `tooling/agents/README.md`. A newer version of the tools can differ.

**If they are merged after the moves,** no refresh is needed. Their branch still names the old folders, so it gets the new paths of 2.2 in its own pull request, before it is merged. This case is not tested.

## 3. Impact

- **Requirements.** No requirement, ID, gate or section number changes. FR, DR and ADR rows change only in the folder prefix.
- **Findings handed over.** The triage of A0.4 hands no finding to CR-029 (no row names it). The one open offer, moving `ai/prep/briefs/` here (removal list, question 3), was answered by PD-029: the briefs stay.
- **R2-23 decisions.** Carried here: D-RD-365, -367, -368, and -369 without the generated item register. D-RD-366 is replaced by the owner's answer to this change request. Left for CR-RD-13 part 2: D-RD-370 to D-RD-377. Still over the size limit: the plan (893 lines), the Master Prompt (1,180), the catalog (1,011), the SRS (46,677 bytes) and most research files.
- **Phase B.** The clusters are written against small files.
- **Other open branches.** A branch that edits a moved file must be rebased after the merge. A branch that still edits `AK-CORE.md` can bring the file back to the root: `test ! -e AK-CORE.md` in section 6 finds it, and `join` refuses such a tree.
- **New files since the first draft.** `docs/adr/ADR-0022` to `ADR-0025` are live text by the rule of 2.7, so the tool reads them; they name no moved path today, and nothing changes in them. CR-031 to CR-035 (change requests and patches) and the new files in `ai/prep/` are records: they stay as they are. `STATUS.md`, the plan and `docs/README.md` are live and change.
- **Change requests with a diff on old paths.** The tool does not rewrite them, and no one changes a diff in silence. CR-032 is approved and applied in the pull request of the decisions, so before the moves. The owner approved CR-034 and applies its patches; it names no moved path. CR-033 is decided in phase B, so after the moves. The index place changes nothing here: their hunks in `AK-CORE.md` are in Parts 24 and 26. Both orders were tested in clones, again on 2026-12-22, and give the same tree, with 0 broken links (log of section 6):

  | Change request | Applied before A1.8 | Applied after the moves |
  |---|---|---|
  | CR-032 (`AK-CORE-CATALOG.md`, `AK-CORE.md` 24.6) | As written. Then `check` refuses, and the refresh of 2.10 is needed | Does not apply as written; a converted copy is needed |
  | CR-033 (`AK-CORE.md` 24.3, 24.8, 26.1; planned for phase B, batch 1) | The same | The same. Its hunks go to two files, Part 24 and Part 26 |
  | CR-034 (two patch files) | As written. `check` stays OK | As written. It names no moved path |

  For CR-033 the agent makes a converted copy as a new file beside it (`CR-033-after-moves.patch`, one part for each block), and the owner sees it before it is applied. The original stays. The conversion changes only three things: the file path (`docs/spec/AK-CORE-CATALOG.md`; for `AK-CORE.md` the Part file of 2.4 that holds the line), the line numbers of the hunks, and the folder prefix of 2.7 inside the lines (`catalogs/agents/subagents.yaml` becomes `agent-kit/catalogs/agents/subagents.yaml`).
- **Codex self-test.** The stored result (`ai/prep/evidence/codex-selftest/manifest.txt`) lists hashes and paths of adapter files. It is already out of date today, because `run-unattended.sh` changed. After the moves it must run again (task A2.1, owner's machine).
- **Installed setup.** The content of the two templates does not change, so nothing must be installed again because of the rename.
- **Effort.** The moves are scripted. Review of the pull request is the main work.

## 4. Risk and rollback

| Risk | Answer |
|---|---|
| A link or script keeps an old path | Simulated on a clone (section 6); reference checker and test suites run again in A1.8 |
| `git log --follow` does not cross the split: for a Part file it shows only the split commit | `git blame -C -C -C <file>` finds the original commits (tested). The 52 moved files keep their history, the index too, with `--follow` |
| Links from outside to the old paths on GitHub break, for `AK-CORE.md` too | Accepted by the owner on 2026-12-22. No pointer files are left |
| A reader looks for `AK-CORE.md` in the root | `AGENTS.md`, `README.md`, `docs/README.md` and MP-ORCH name the new path; 0.2 says that a text without a folder means `docs/spec/` |
| A later merge brings `AK-CORE.md` back to the root | `test ! -e AK-CORE.md` in section 6; `join` refuses |
| A reader opens only the index | The index says in its first lines where the Parts are |
| The check reports more missing paths in inline code | Records keep old paths on purpose; the number is in section 6 |

**Recovery before the merge.** The moves are written only in the disposable clone. A refusal writes nothing, and the tool gives no advice to delete anything: the folder may hold other work. Only after the tool has created its branch in an accepted clone does it name that clone for deletion (failure before the first commit, between two groups, or in the split). Then start again from a new clone. `apply` without `--record` changes nothing in the repository of the change request. `apply --record`, `refresh` and `diff <file>` replace files there. After a failure they put the old files back if they can, and the message says what is true; the repair is in 2.10, part 2. If step 5 is done but the pull request is not merged: close it and make a new branch from `main`.

**Recovery after the merge.** The owner decides. `git revert -m 1 <merge>` on a branch gives the original tree (tested: equal tree IDs), as long as no later change edits a moved file; a later change needs a revert or a conflict resolution first. The moves change no data and no installed file.

## 5. Decision and options

**Decision of the owner, 2026-12-22 (PD-046 to PD-049):**

| Question | Answer |
|---|---|
| 1. Which option? | (a) All moves now, with the split |
| 2. Assumptions | All accepted, with one change: the index of `AK-CORE.md` does not stay in the root. It is `docs/spec/AK-CORE.md`. There is no pointer file |
| 3. May the agent remove the tool after A1.9? | Yes: `CR-029-tool.mjs`, `cr-029-negative-tests.mjs` and `cr-029-runbook.mjs`, in a pull request of their own, after the result record is stored and checked |

The answer to question 1 also approves these proposals of R2-23: D-RD-365 (split of `AK-CORE.md`, the specification in `docs/spec/`; it proposed an index in the root, the owner changed that), D-RD-367 (`README.md` everywhere), D-RD-368 (at most nine root folders) and D-RD-369 (`docs/research/`; without the generated item register, which stays with CR-RD-13 part 2). It replaces the time in D-RD-366, and PD-007, the earlier decision to keep the specification in the root with a lower-case `readme.md`.

**Added after the approval, not approved yet.** The diff of 2.6 also changes one path in the first paragraph of Part 20: `ak-core/markets/<code>.md` becomes `agent-kit/markets/<code>.md`. The first review found it (F-4). It follows from assumption 1, but the owner did not see this line when he approved. It waits for his confirmation in the pull request. If he does not confirm it: remove these lines from the diff of 2.6. The old path is then a new row of `CR-029-names.tsv` and needs a reason.

**Options that were not taken:** (b) all moves now, the split at AK0: a second pull request with a second owner patch, and phase B edits one file of 3,477 lines. (c) No moves before AK0 (D-RD-366 as recorded): more references to change later. The full comparison is in the git history: `git show ffea077:docs/change-requests/CR-029-repository-structure.md`, section 5.

**Assumptions of question 2:**

| # | Accepted | Alternative, not taken |
|---|---|---|
| 1 | `schemas/`, `templates/` and `markets/` go to `agent-kit/` | `governance/`, which is protected: the owner would apply each file by hand |
| 2 | The folder name is `agent-kit/` | `agent-assets/` |
| 3 | File names in `docs/spec/` stay | Short names such as `srs.md` |
| 4 | The plan and the Master Prompt go to `docs/spec/` | `docs/delivery/` |
| 5 | `docs/research/` has one level and keeps the report names | A second level for reports |
| 6 | `docs/handoffs/` keeps its name | `docs/archive/handoffs/` |
| 7 | `ai/prep/` is frozen in place at B8 (2.8) | An archive folder at B8 |
| 8 | No pointer files at the old paths. **Changed:** this now holds for `AK-CORE.md` too; the draft kept its path | Pointer files for one release |
| 9 | `ak init` joins the index and the Parts into one `docs/00-ak-core/AK-CORE.md` in a project; 3.2 and SRS FR-002 stay valid. The command is built in T9.3 | Separate files in the project |
| 10 | `README.md` is also the name in generated projects (3.2) | `readme.md` there |

## 6. Verification

Before the moves (read-only): `node docs/change-requests/CR-029-tool.mjs check`. It checks, against the target: the approved list of moves with a count for each group; the blob IDs; that no source, target or parent folder is a symlink or leaves the repository; that no target exists or is ignored; that the patches apply and touch no protected file; the rules of 2.7; the split map and the table of contents. `apply` runs the same checks before its first write, and it compares its result with the four lists.

Negative tests: `node ai/prep/evidence/a1/cr-029-negative-tests.mjs <empty folder>`.

In the clone, after `apply` (2.9, step 4). The tests of the agent setup run with an empty temporary home, never with the real one. It is in `/var/tmp`, because the Codex CLI prints a warning for a home in `/tmp` and its rules test then fails:

```bash
test ! -e AK-CORE.md                                         # the index is docs/spec/AK-CORE.md, no copy in the root
node tooling/validators/check-references.mjs                 # 0 broken links
node --test 'tooling/validators/tests/*.test.mjs'
.claude/hooks/tests/test-hooks.sh
HOME="$(mktemp -d /var/tmp/ak-home.XXXXXX)" bash tooling/tests/test-update-agent-setup.sh
HOME="$(mktemp -d /var/tmp/ak-home.XXXXXX)" bash tooling/tests/test-unattended.sh
(cd design/ak-default && sha256sum -c --quiet SHA256SUMS)
git log --follow --oneline -- docs/spec/AK-CORE-SRS.md       # shows the commits before the move
git log --follow --oneline -- docs/spec/AK-CORE.md           # the same, for the index
node docs/change-requests/CR-029-tool.mjs join . | cmp - <(git show HEAD~1:docs/spec/AK-CORE.md)    # the document before the split
HOME="$(mktemp -d /var/tmp/ak-home.XXXXXX)" bash tooling/tests/test-agent-setup.sh   # 23 to 35 minutes
```

### Simulation

Run on 2026-12-23 with Node.js 24.23.0, in throwaway clones, on the branch `agent/claude/move-preparation`, which stands on `main` at `a89d40d` with pull requests 19 to 22. The suites and the runbook ran on `cf3e04a`. The review then changed the tool in two places (the README of `ai/reviews/` is live; odd file names are refused), so the negative tests and the proof on a new clone ran again, on `56d9210`. The scripts and tests that the suites run are the same in the result of both commits (`cr-029-same-code-20261223.log`). The commits after `56d9210` change only text, the lists, the logs and the review records. There are three states:

- **Base:** the commit itself.
- **Six commits:** the result of `CR-029-tool.mjs apply`, before the owner patch.
- **With owner patch:** the same after 2.9, step 7. A script applied the patch in a throwaway clone.

"Not run" means that this state has no run on this commit.

| Log in `ai/prep/evidence/a1/` | Content |
|---|---|
| `cr-029-negative-tests-20261223-r7.log` | Negative tests of the tool, on `56d9210` |
| `cr-029-suites-20261223-r7.log` | `cr-029-suites.sh`, on `cf3e04a`: every suite on the base and on the six commits |
| `cr-029-runbook-20261223-r7.log` | On `cf3e04a`: the commands of 2.9 and of this section exactly as they are written, against a local stand-in for GitHub; without `test-agent-setup.sh` and `gh pr create`. The only source for the column "with owner patch" |
| `cr-029-same-code-20261223.log` | Every file that differs between the results of the moves on `cf3e04a` and on the last commit before the push, and the proof on a new clone |
| `cr-029-negative-tests-20261222-r5.log`, `cr-029-runbook-20261222-r5.log`, `cr-029-suites-20261222-r5.log` | The runs on `85386be`, with the old design of the tool. History |
| `cr-029-negative-tests-20261222-r4.log`, `cr-029-runbook-20261222-r4.log`, `cr-029-suites-20261222-r4.log` | The runs on `ee0cd7d` and `5a43007`, before the fixes of the fifth review. History |
| `cr-029-simulation-20261222.log`, `cr-029-negative-tests-20261222.log`, `cr-029-runbook-20261222.log` | The runs on `3788ea3`, before the fixes of the fourth review. They also hold the merge with the new agent tools, the removal of each check of the tool, and the order test of CR-032 to CR-034. History |
| `cr-029-simulation.log`, `cr-029-runbook.log`, `cr-029-runbook-2.log`, `cr-029-negative-tests.log` | The runs of 2026-12-20, with the index in the root. History |

| Check | Base | Six commits | With owner patch |
|---|---|---|---|
| Negative tests of the tool | 253 of 253 | — | — |
| Owner patch | `git apply --check` passes | applies | — |
| Protected files (both lists): object IDs | 21 files | the same 21 | not compared; the patch changes five files |
| `join` of the result = `docs/spec/AK-CORE.md` of the commit before the split | — | equal (282,217 bytes) | not run; the patch changes no Part |
| `AK-CORE.md` in the root | yes | no | no |
| `check-references.mjs`: links / broken links | 345 / 0 | 357 / 0 | 357 / 0 |
| Unresolved ID references | 150 | 150 | 150 |
| Missing paths in inline code (information only) | 1,873 | 1,850 | 1,848 |
| Hook tests | 207 pass, 0 fail | 207 pass, 0 fail | 207 pass, 0 fail |
| Validator unit tests (`node --test`) | 59 pass, 0 fail | 59 pass, 0 fail | not run |
| `test-unattended.sh` | 121 pass, 0 fail | 121 pass, 0 fail | 121 pass, 0 fail |
| `test-update-agent-setup.sh` | 35 pass, 0 fail | 35 pass, 0 fail | 35 pass, 0 fail |
| `test-review6.sh` | 2 pass, 0 fail | 2 pass, 0 fail | not run |
| `test-setup-review5.sh` | 9 pass, 0 fail | 9 pass, 0 fail | not run |
| `test-validator-hardening.sh` | 33 pass, 0 fail | 33 pass, 0 fail | not run |
| `test-agent-setup.sh` | **not run** | **not run** | **not run** |
| `SHA256SUMS` of AK Default | OK | OK | not run |
| Tracked files | 2,395 | 2,434 (37 + 2 new files) | not run; the patch adds no file |
| `git diff --name-status -M` | — | 50 `R`, 41 `A`, 2 `D`, 18 `M` | not run |

Older numbers of missing paths after the moves (1,783 in the runs up to 2026-12-22) were too low by 45. `git mv` left three old folders empty in the clone, and the checker counted them as existing. The tool now removes them. On this base the difference is 46: 1,804 with the three folders, 1,850 without them.

`test-agent-setup.sh` was last run on `ffea077` with the tool of `950aead`: 165 of 165 before the moves, and 165 of 165 after them in the second run (in the first, one test reached its limit of 60 seconds on a busy machine). Not repeated since the tool was corrected. It is part of the command block above, so it runs on the real branch before the pull request of the moves is opened. It makes its own test keys with `age-keygen`; the agent does not start it, the owner does.

**The new agent tools** (`agent/claude/team-tools`) are not in this base. The runs with them are history (`3788ea3`); they are repeated when that branch comes back.

What the simulations found, now fixed in the tool:

- `install-agent-setup.sh` builds the path of the Claude template from a variable. A search for the full path does not find it. The first run failed with "mandatory row missing or changed".
- `check-agent-setup.sh` (AC-07) compares `~/.codex/AGENTS.md` with a source of the same name. It was found by reading the script; a test install with `--with-codex` then gave `fails=0`.

Found on the way, not part of this change request: without a local branch `main` the review adapter does not stop. It runs the review without the trusted context (R-84 in the tests).

Not tested: a real Codex review with the new prompt and schema paths (needs the owner's login), the installed setup in the owner's home (task A2.1), and `test-agent-setup.sh` with the corrected tool, alone or together with the new agent tools.

## 7. Revisions

| Date | Change | Reason |
|---|---|---|
| 2026-12-20 | Draft: 51 moves, index of `AK-CORE.md` in the root | Plan task A1.6 |
| 2026-12-22 | Status: approved by the owner, not yet applied. Section 5 holds the decision; the options are shortened | PD-046 to PD-049 |
| 2026-12-22 | The index is `docs/spec/AK-CORE.md`: one more move (52, group `spec` has 8 files), 8 visible files in the root instead of 9, links of the index relative to `docs/spec/`, new text in the header, 0.2, 3.1, TRD section 6, MP-ORCH, the README files and the owner patch | Owner decision, PD-047 |
| 2026-12-22 | Tool: refuses relative links in `AK-CORE.md`; runs the reference checker on the result; `join` refuses a second `AK-CORE.md` in the root; `diff` (new) and `refresh` also handle the change request itself | A leftover file or a broken link must fail; easy refresh |
| 2026-12-22 | Section 2.10 (refresh, with one known edit of the tool for the new agent tools). Base `ffea077`. `test-agent-setup.sh` must now pass completely | Other pull requests come before the moves; R-83 was corrected on `main` |
| 2026-12-22 | Corrections after the first independent review (F-1 to F-7). Tool: a path to a file beside the text stays; a rewritten path must exist or be in the new list `CR-029-missing-paths.tsv`; `ak-core/markets/` in Part 20 is corrected (2.6). Tests for these checks and for five older ones. 2.9: broken links in the first five commits; merge commit, never squash. 2.10: two known edits, and both come first | Review findings |
| 2026-12-22 | Corrections after the second independent review (CR029-01 to -08, N-1 to N-4). Tool: it stops at a path that it cannot read to its end; new list `CR-029-kept-paths.tsv`; it replaces its files in this folder all together or not at all; `diff <file>` accepts only a patch of `AK-CORE.md` that applies; the summary comes after the comparison. Runbook: only exit status 0 is a pass. 2.10: order of the pull requests, known conflicts, two ways for the owner patch, `test-offline.sh`. Section 6: the numbers name their commit. Status and section 5: the line in Part 20 waits for the owner | Review findings |
| 2026-12-22 | Corrections after the third independent review (R3-01 to R3-06, MP3-01 to MP3-06). Tool: it reads the whole word around a path, before and after it, and stops at a form that the tree does not use; bold text is no glob; a failed cleanup is reported as it is. 2.10: an expected exit status for each line, an agent only reads the owner patch, safe search for `.rej` files, repair after a stop, the agent tools are a later pull request, so the normal case has no known edit | Review findings |
| 2026-12-22 | Corrections after the fourth independent review (R4-01 to R4-06, N-2, N-3, N-5), on `main` at `a89d40d`. Tool: it checks the complete word at the place of each exact replacement; the search for hidden paths asks for the end of the name. 2.9: the check by hand also compares `.mcp.json`. 2.10: one repair step for each part. Maps refreshed (237 replacements). Section 6: new runs; `test-agent-setup.sh` is not run and says so | Review findings; pull requests 16 to 18 |
| 2026-12-22 | Corrections after the fifth independent review (R5-01 to R5-06, F-1 to F-9). Tool: several beginnings of a path in a row, the complete file name, a glob behind a name, and a variable before `../` stop the run; empty old folders are removed, so a link to one of them is found. 2.9: the check by hand compares all protected folders. 2.10: commit first, a repair restores only named files, order of work for `a89d40d`. Section 6: one column for each state, new runs on `85386be`, new script `cr-029-suites.sh` | Review findings; one found by the agent |
| 2026-12-23 | **Simpler design (owner decision PD-134), after the fifth and sixth review found new spellings each time.** Tool: it no longer guesses which old name is a mistake. It lists every old name that is left, compares the list with the reviewed list `CR-029-names.tsv`, and stops at any difference. The search for hidden paths is gone. Base: `main` at `a89d40d` with pull requests 19 to 22. 2.9 and 2.10 follow. After the review of this version: the README of `ai/reviews/` is live and in the list, a file name with an ASCII control character is refused, limits in 2.7 | Owner decision; review findings |
