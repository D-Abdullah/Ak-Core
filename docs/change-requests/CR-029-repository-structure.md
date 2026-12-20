# CR-029 — Repository structure: specification under `docs/spec/`, `AK-CORE.md` split by Part, nine root folders

| Field | Value |
|---|---|
| ID | CR-029 (alias CR-RD-13 part 1) |
| Title | Structure moves of plan task A1.8: 51 files move, `AK-CORE.md` is split into 37 files with an index at the root |
| Date | 2026-12-20 |
| Author (agent) | Claude (Phase A, task A1.6) |
| Status | PROPOSED — waits for the owner's decision (plan task A1.7). `APPROVED` is set by the owner only |
| Class | spec-text (layout) + process |
| Sources | Plan 12.1 (A1.6 to A1.8, "Inputs for CR-029"), DD-10, MP-C-01; PD-018, PD-029; R2-23 (D-RD-364 to D-RD-377, `PROPOSED`); RD-R27 (RD-STR-056, -061, -063, -070, -081) |
| Impacted IDs | `AK-CORE.md` header, 0.2, 3.1, 3.2, 24.1 and every text that names a moved folder; plan D0.5. Replaces for the layout: PD-007 as recorded in CONFLICT-PREP-004 (specification in the root, lower-case `readme.md`) |

Files that belong to this change request, all in this folder:

| File | Content |
|---|---|
| `CR-029-move-map.tsv` | Old path, new path, group, reason: 51 rows |
| `CR-029-split-map.tsv` | Line ranges of `AK-CORE.md` and their files: 38 rows |
| `CR-029-text.patch` | Text edits outside `AK-CORE.md`, not protected |
| `CR-029-owner.patch` | Edits of protected files, and one copy that must stay equal: 5 files. **Only the owner applies it** |
| `CR-029-base.tsv` | Blob IDs of the 51 moved files, `AK-CORE.md` and `build-prompts.sh`. A changed source stops the tool |
| `CR-029-changes.tsv` | Every file whose text changes, with the number of replacements |
| `CR-029-tool.mjs` | `check` (read-only), `apply <clone>`, `join <root>`, `refresh` |

The tests of the tool and their log: `ai/prep/evidence/a1/`.

Nothing has moved. Line numbers refer to commit `78b3cf6`, the base of this branch. `AK-CORE.md` and six of the seven documents of `docs/spec/` are the same there as in `219d7c5`; only the plan changed (3 lines, and 2 new lines after line 679).

## 1. Reason

- `AK-CORE.md` has 3,477 lines and 280,068 bytes. An agent cannot load it in one read, and phase B edits it in 16 clusters. After the split the largest file has 282 lines (Part 24), under the limit of 500 lines or 40 KB (D-RD-373). VERIFIED with `CR-029-tool.mjs check`.
- Seven large specification files sit in the root beside the entry files. `AK-CORE.md` 3.1 (lines 327 to 378) plans 15 visible folders; D-RD-368 allows nine.
- The entry file is `readme.md`; every other folder uses `README.md` (RD-STR-063).
- `tooling/claude/global/CLAUDE.md` and `tooling/codex/AGENTS.md` are templates with the names of live instruction files. An agent that works in those folders can read them as project rules (RD-STR-070).
- Time: D-RD-366 puts the moves in AK0. The later owner direction (PD-018, MP-C-01) puts them in phase A. This change request asks for that decision.

## 2. Changes

### 2.1 Target tree (what exists after the moves)

```text
README.md  AK-CORE.md (index)  AGENTS.md  CLAUDE.md  STATUS.md  CHANGELOG.md  LICENSE  SECURITY.md  VERSION
agent-kit/prompts/  agent-kit/schemas/
ai/                 unchanged
design/             unchanged
docs/spec/          seven documents, README.md (new)
docs/spec/core/     30 Parts and 7 Appendices
docs/research/      R&D files and reports in one folder, README.md is the index
docs/adr/  docs/change-requests/  docs/handoffs/   unchanged
tooling/            unchanged, except two renamed templates
```

Visible root folders: 6 today, 5 after. With the planned `apps/`, `libs/`, `governance/` and `infra/` there are nine.

### 2.2 Moves

| Group | Files | From | To |
|---|---|---|---|
| `entry` | 1 | `readme.md` | `README.md` |
| `agent-kit` | 5 | `prompts/` (3), `schemas/` (2) | `agent-kit/prompts/`, `agent-kit/schemas/` |
| `templates` | 2 | `tooling/claude/global/CLAUDE.md`, `tooling/codex/AGENTS.md` | `CLAUDE.global.md`, `AGENTS.global.md` in the same folders |
| `research` | 36 | `docs/rd/`, `docs/rd/research/` | `docs/research/` (one level) |
| `spec` | 7 | `AK-CORE-BRS`, `-PRD`, `-SRS`, `-TRD`, `-CATALOG`, the plan, the Master Prompt | `docs/spec/`, same file names |
| **Total** | **51** | | |

Every row: `CR-029-move-map.tsv`. New files: 37 Part and Appendix files, `docs/spec/README.md`, `agent-kit/README.md`.

File names do not change inside `docs/spec/`. A text that says only `AK-CORE-SRS.md` therefore stays correct; 0.2 gets one sentence about it.

### 2.3 What does not move

| Path | Reason |
|---|---|
| `design/ak-default/` | Covered by `SHA256SUMS` and the signed tag; not part of A1 |
| `ai/prep/` | Stays until AK-PREP closes; see 2.8 |
| `ai/reviews/` | It is the one place for review records. `ai/prep/reviews/` is used only while AK-PREP runs |
| `docs/handoffs/` | Already marked as history by its README (A1.5); a new name adds nothing |
| `.claude/` and `tooling/claude/project/` copies, `apply-crs.sh` | Excluded by plan 12.1 |

### 2.4 Split of `AK-CORE.md`

The cut is at each `# Part` and `# Appendix` heading outside code blocks. A file keeps every byte of its range except the last line break, so the files joined with one line break are equal to the document as it is just before the split commit. That text already holds the edits of 2.6 and the new folder names of 2.7, so it is not equal to `AK-CORE.md` of today. The tool proves it from the commits: the joined document is equal to `AK-CORE.md` of the commit before the split.

| Lines | File | Content |
|---|---|---|
| 1–64 | `AK-CORE.md` | Header and table of contents |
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

Lines 1 to 64 stay in `AK-CORE.md`. Only the links of its table of contents change: they point to the new files. `join` turns them back into links to the headings, so it returns the whole document, with the header and a table of contents that works.

### 2.5 How to read an old citation

| Old citation | New place |
|---|---|
| `AK-CORE.md` Part N, N.m or §N.m | File `part-NN-…`, same section number. The index links to it |
| `AK-CORE.md` Appendix X, X.n | File `appendix-x-…`, same section number |
| `AK-CORE.md:LINE` | Find the row of 2.4 with first ≤ LINE ≤ last. Line in the new file = LINE − first + 1. Example: `AK-CORE.md:2263` → Part 23, line 66 |
| `AK-CORE-SRS.md:LINE` and the other six documents | `docs/spec/<same name>:LINE`. No text edit of this change request adds or removes a line in these seven files; the tool checks it |
| `docs/rd/X`, `docs/rd/research/X` | `docs/research/X` |
| `prompts/X`, `schemas/X` | `agent-kit/prompts/X`, `agent-kit/schemas/X` |

Limits of the line rule:

- It is exact for the text of commit `78b3cf6`. `AK-CORE.md` last changed in `33ff695` (2026-12-18).
- An older record cites an older text. Read it with `git show <commit of the record>:AK-CORE.md`, find the section, then use the section number.
- The text edits of this change request shift lines in the header, Part 0 and Part 3.
- The rule for the seven other documents is also exact for commit `78b3cf6` only. For an older or a newer record, use `git show <commit of the record>:<old path>`.

Records are not rewritten: 401 citations of the form `AK-CORE.md:LINE` in 44 files stay as they are, most of them in `ai/prep/` and in older change requests. Basis: the tracked files of commit `78b3cf6` without `ai/prep/REFERENCE-GRAPH.json`. That generated file holds 462 more, so the total is 863 in 45 files.

### 2.6 New text of `AK-CORE.md` (header, 0.2, 3.1, 3.2, 23.3, 24.1)

````diff
diff --git a/AK-CORE.md b/AK-CORE.md
index e993240..3f2d6d9 100644
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -13,10 +13,10 @@
 | Language | English (owner decision D10). Client-facing documents are produced in the client's language |
 | Scope | Project-agnostic and market-neutral. Market specifics live in market profiles (Part 20); nothing here belongs to a specific client project |
 | Primary reader | Claude Code acting as the AK-Core Orchestrator. Secondary: the owner, Codex, optional adapters, human collaborators |
-| Canonical set (9 files) | `readme.md` (entry point) · `AK-CORE.md` (this file) · `AK-CORE-BRS.md` · `AK-CORE-PRD.md` · `AK-CORE-SRS.md` · `AK-CORE-TRD.md` · `AK-CORE-CATALOG.md` (skills, tools, MCP, plugins, agents, hosts) · `AK-Core-Master-Implementation-Plan.md` · `AK-Core-Master-Prompt.md` (prompt library) |
+| Canonical set (9 documents) | `README.md` (entry point) · `AK-CORE.md` (this document: index at the root, one file per Part in `docs/spec/core/`) · in `docs/spec/`: `AK-CORE-BRS.md` · `AK-CORE-PRD.md` · `AK-CORE-SRS.md` · `AK-CORE-TRD.md` · `AK-CORE-CATALOG.md` (skills, tools, MCP, plugins, agents, hosts) · `AK-Core-Master-Implementation-Plan.md` · `AK-Core-Master-Prompt.md` (prompt library) |
 | Distribution | Template repository copied per project (`ak init`); updates pulled with `ak sync` |
 
-> **How to use this file.** Put it at the root of the AK-Core repository as `AK-CORE.md`. Every generated project receives a copy pinned to the AK-Core version that created it (`docs/00-ak-core/AK-CORE.md`). Claude Code reads the sections it needs through skills and path-scoped rules generated from it; it never loads the whole file at once. Prompts live in `AK-Core-Master-Prompt.md`; registries live in `AK-CORE-CATALOG.md`; this file defines the rules both must obey.
+> **How to use this document.** `AK-CORE.md` at the root of the AK-Core repository is the index. Each Part and each Appendix is one file in `docs/spec/core/`; the files joined in order are the whole document. "`AK-CORE.md` 24.3" means section 24.3 in the file of Part 24. Every generated project receives the joined document, pinned to the AK-Core version that created it (`docs/00-ak-core/AK-CORE.md`). Claude Code reads the sections it needs through skills and path-scoped rules generated from it; it never loads the whole file at once. Prompts live in `AK-Core-Master-Prompt.md`; registries live in `AK-CORE-CATALOG.md`; this file defines the rules both must obey.
 
 ---
 
@@ -95,7 +95,9 @@ Each kind of information has exactly one owning document. Others reference it by
 | `AK-CORE-CATALOG.md` | Registry content: skill IDs, tools, plugins, MCP servers, agent roles, subagents, host adapters — until AK3 passes; from then `catalogs/**` owns registry content and this file is regenerated from it (`AK-CORE-CATALOG.md` header) |
 | `AK-Core-Master-Implementation-Plan.md` | Execution sequence, tasks, milestones, progress baseline for building AK-Core |
 | `AK-Core-Master-Prompt.md` | Operational prompts; they reference rules here and never restate them in conflicting form |
-| `readme.md` | Entry point, navigation, operator onboarding; no normative content |
+| `README.md` | Entry point, navigation, operator onboarding; no normative content |
+
+`README.md` and the index `AK-CORE.md` are in the repository root. The other documents of this table are in `docs/spec/`; text may name them without the folder.
 
 Precedence when sources disagree (applies to AK-Core itself and to every project):
 
@@ -326,12 +328,9 @@ AK-Core is distributed as a **template repository**. A project starts as a copy;
 
 ```text
 ak-core/
-├── readme.md                      # entry point (lowercase by decision; no README.md)
-├── AK-CORE.md                     # operating specification (this file)
-├── AK-CORE-BRS.md  AK-CORE-PRD.md  AK-CORE-SRS.md  AK-CORE-TRD.md   # AK-Core as a product
-├── AK-CORE-CATALOG.md             # skills, tools, plugins, MCP, agents, hosts (human view)
-├── AK-Core-Master-Implementation-Plan.md  AK-Core-Master-Prompt.md   # how AK-Core is built + prompt library
-├── VERSION  CHANGELOG.md  LICENSE  SECURITY.md
+├── README.md                      # entry point
+├── AK-CORE.md                     # index of the operating specification; the text is in docs/spec/core/
+├── STATUS.md  VERSION  CHANGELOG.md  LICENSE  SECURITY.md
 ├── apps/                          # sandbox-api, sandbox-worker, sandbox-web, sandbox-admin, sandbox-mobile
 ├── libs/
 │   ├── kernel/backend/<slug>/     # NestJS module per kernel module K01–K30, plus platform (Part 8.1)
@@ -340,8 +339,14 @@ ak-core/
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
@@ -356,10 +361,6 @@ ak-core/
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
@@ -368,7 +369,14 @@ ak-core/
 │   ├── brand/  inbox/  reviews/   # brand assets (14.2), export intake (15.7), Design QA reports (14.9)
 │   ├── claude-design/             # Claude Design exports per platform (14.6)
 │   └── approved/<date>/           # approved design snapshots with manifest and checksums (14.9, 14.11)
-├── docs/  ai/  evals/
+├── docs/
+│   ├── spec/                      # AK-CORE-BRS, -PRD, -SRS, -TRD, -CATALOG, Master Implementation Plan, Master Prompt
+│   │   └── core/                  # AK-CORE.md by Part: part-00-… to part-29-…, appendix-a-… to appendix-g-…
+│   ├── change-requests/           # one file per change request, with INDEX.md
+│   ├── adr/                       # architecture decision records (Part 0.2)
+│   ├── research/                  # R&D decisions and reports; not normative; `ak init` removes it
+│   └── handoffs/                  # history; `ak init` removes it
+├── ai/                            # state, evidence, reviews (25.1); prep/ is the record of AK-PREP
 ├── .claude/                       # settings.json, rules/, agents/, hooks/, output-styles/, skills/ (generated)
 ├── .agents/skills/                # generated projection for Codex and other Agent-Skills hosts
 ├── .mcp.json  CLAUDE.md  AGENTS.md
@@ -376,6 +384,8 @@ ak-core/
 └── ak.modules.yaml  nx.json  pnpm-workspace.yaml  package.json  .nvmrc  renovate.json
 ```
 
+The root has at most nine visible folders: the ones above. A new asset goes into one of them; a tenth folder needs a change request. `CLAUDE.md` and `AGENTS.md` are names of live instruction files only; a template of one carries another name (`CLAUDE.global.md`, `AGENTS.global.md` under `tooling/`).
+
 Capability packs (Part 10) are not pre-built in 1.0: the first project that needs a pack builds it inside the project following the module contract, then it is harvested into AK-Core.
 
 ## 3.2 Every project generated by AK-Core
@@ -433,7 +443,7 @@ Capability packs (Part 10) are not pre-built in 1.0: the first project that need
 ├── .claude/  CLAUDE.md  AGENTS.md
 ├── ak.modules.yaml                # enabled kernel modules and packs (Part 9)
 ├── .github/workflows/
-└── readme.md  SECURITY.md  CHANGELOG.md
+└── README.md  SECURITY.md  CHANGELOG.md
 ```
 
 Rule: generators create only what enabled modules need. Empty placeholder documents are forbidden ("documentation deadwood").
@@ -2232,7 +2242,7 @@ tooling/agents/
 ├── run-codex-review.sh     # read-only review of a diff/path with a JSON schema for findings
 ├── run-codex-task.sh       # implement a task in a dedicated worktree with workspace-write sandbox
 ├── run-grok-task.sh        # optional Grok Build adapter; disabled until verified at bootstrap
-└── README.md               # exact verified CLI versions and flags, date verified; findings schema: schemas/review-findings.schema.json (Appendix A.2)
+└── README.md               # exact verified CLI versions and flags, date verified; findings schema: agent-kit/schemas/review-findings.schema.json (Appendix A.2)
 ```
 
 Codex flags (VERIFIED on 2026-12-06 against Codex CLI 0.173.0/0.174.0 `codex exec --help` and <https://learn.chatgpt.com/docs/non-interactive-mode.md>, <https://learn.chatgpt.com/docs/config-file/config-advanced.md>, <https://learn.chatgpt.com/docs/mcp-server.md>; `developers.openai.com/codex/*` now redirects there; re-verify at T1.2): `codex exec` runs read-only by default; `--sandbox workspace-write` allows edits; `--full-auto` has been removed — never used; `codex exec` has no `-a/--ask-for-approval` flag, so the approval policy is set with `-c approval_policy="never"` or in a profile; `-p/--profile <name>` layers `~/.codex/<name>.config.toml` on top of `config.toml` (`[profiles.<name>]` tables and the `profile = "…"` selector are no longer read); `codex exec review` takes no `-p` or `-s`, so the adapters use `codex exec` with the P21 prompt; `--output-schema <file>` enforces a JSON Schema on the final answer; `-o/--output-last-message <file>` writes it to a file; `--json` streams JSONL events; `-C` sets the working directory; the prompt can come from stdin with `-`; project configuration and project MCP servers load only for trusted projects; inside `workspace-write`, `.git` is read-only, so Codex cannot commit. `codex mcp-server` was removed in 0.154.0 (its documented successor, `codex app-server`, is experimental JSON-RPC, not MCP), so Codex is never registered as an MCP server.
@@ -2330,7 +2340,7 @@ skills/                            # canonical skills → generated into .claude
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

Rule for text: a folder name at the start of a path gets the new prefix (`prompts/`, `schemas/`, `catalogs/`, `skills/`, `markets/`, `templates/` → `agent-kit/…`; `docs/rd/` → `docs/research/`; `readme.md` → `README.md`). The tool applies it to live files only: 235 replacements in 45 files, and text edits in 11 files. `CR-029-changes.tsv` lists each file with its count; a run with another result fails. In the R&D files it updates only the full paths of other R&D files. In `AK-CORE.md` the rule also changes cells of three appendices: Appendix C (D5: `catalogs/`; T8: `skills/`), Appendix F (rows 3 and 23: `skills/`, `catalogs/`, `templates/`) and Appendix G (rows "Skill" and "Market profile"). Reason: these tables say where something is, and a reader must find a valid path there. Only the folder prefix changes, never the decision. The old text stays readable in the git history: `git show 78b3cf6:AK-CORE.md`, lines 3238, 3252, 3395, 3415, 3469 and 3474. The rule does not touch records (`ai/prep/`, `docs/handoffs/`, change requests, `CHANGELOG.md`), `design/ak-default/`, installed files in `tooling/claude/global/` and protected files.

| File with a hardcoded path | Change | By |
|---|---|---|
| `tooling/agents/run-codex-review.sh` | Prompt and schema path | Tool |
| `tooling/agents/build-prompts.sh` | Source and output path; P21 is generated again | Tool |
| `tooling/agents/run-unattended.sh`, `unattended-permission.sh` | Prompt, schema and Master Prompt path | Tool |
| `tooling/agents/selftest/run-selftest.sh`, `tooling/agents/README.md` | Prompt and schema path | Tool |
| `tooling/validators/ds-codex-audit.sh` | Prompt path | Tool |
| `tooling/agent-setup.inventory`, `tooling/install-agent-setup.sh`, `tooling/validators/check-agent-setup.sh` | Source names of the two templates. The installed names do not change | Tool |
| `tooling/tests/test-unattended.sh`, `test-agent-setup.sh`, `test-update-agent-setup.sh` | The same paths | Tool |
| `STATUS.md` | Path of the plan and the R&D files | Tool |
| `.claude/agents/codex-dispatcher.md` and its copy `tooling/claude/project/agents/codex-dispatcher.md` | Name of the Codex template | **Owner** (`CR-029-owner.patch`). The copy is not protected; it is in this patch so that both stay equal in every commit |
| `.claude/skills/ak/SKILL.md` | Path of the plan and the Master Prompt | **Owner** (`CR-029-owner.patch`) |
| `AGENTS.md`, `CLAUDE.md` | Table of sources, path of MP-ORCH | **Owner** (`CR-029-owner.patch`) |

Checked, no change needed:

| File | Result |
|---|---|
| `.github/CODEOWNERS`, `.gitattributes`, `.gitignore`, `.markdownlint-cli2.jsonc` | The effective owner, attributes and ignore rules are the same for each old path and its new path, all 37 Part and Appendix files included (`check` compares them) |
| `.claude/hooks/protected-paths.conf` | It matches no old path and no new path, so no file gains or loses protection |
| `.claude/settings.json` | Names no old path |
| `.claude/hooks/` scripts, `.codex/rules/`, `check-references.mjs`, `ds-qa-round.sh`, `update-agent-setup.sh` | They name `AK-CORE.md` in comments only, or read paths from the inventory |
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

1. Merge the other open branches first, this change request included. The branch `ak-default-1.0.1` will be stacked above this one and is not in the tests of this change request: after its merge, step 2 (`check`) must run again on the merged `main` before anything else. CR-032, CR-033 and CR-034 need no fixed place in this order; section 3 says how each one is handled. Then make the **work branch** `agent/claude/a1-8-prepare`. Do not name it `agent/claude/a1-8-moves`: the tool makes that branch itself and refuses a clone that has it.

   ```bash
   git fetch origin main
   git branch agent/claude/a1-8-prepare refs/remotes/origin/main
   git switch agent/claude/a1-8-prepare
   ```

   Node.js: use 24.16.0, the version of all stored runs. The tool also runs on 20.20.2, 24.15.0 and 26.1.0 (`check` and `apply`, same result). The line `node --test` of section 6 fails on 20.20.2, so do not use Node.js 20 there.
2. `node docs/change-requests/CR-029-tool.mjs check`. If a source changed since this draft, it fails and writes nothing. Then, on purpose:
   - `refresh` writes the blob IDs and the line ranges again. A new file in a moved folder first needs a row in the move map and a new count in the tool.
   - `CR-029-text.patch` that does not apply is made again in a separate clone: `git apply --reject <patch>`; correct the rejected part by hand and remove the `.rej` file; `git add -N agent-kit/README.md docs/spec/README.md`, because `git diff` leaves out new files; `git diff > <patch>`. The tool refuses a patch that does not hold exactly its 10 approved files. The diff of 2.6 and the owner patch are corrected in the same way. This was done once, on 2026-12-20, for the base `78b3cf6`: `docs/README.md` had a new row for `docs/adr/`, and the plan had a new blob ID. The move map, the line ranges, the counts in the tool and `CR-029-changes.tsv` stayed the same.
   - `apply <clone> --record` writes `CR-029-changes.tsv` again. Review its diff.
   - Commit the new files on the work branch. Only then make the clone of step 3.
3. From the work branch, make the clone, give it the trusted `main`, and apply. `NEW` is a folder that does not exist. Stop at the first command that fails.

   ```bash
   git fetch origin main
   git diff --exit-code refs/remotes/origin/main HEAD -- AGENTS.md    # prints nothing: main has the version that this branch is based on
   git clone -q . "$NEW"
   git -C "$NEW" fetch -q "$PWD" refs/remotes/origin/main:refs/heads/main
   test "$(git -C "$NEW" rev-parse main:AGENTS.md)" = "$(git rev-parse HEAD:AGENTS.md)"
   node docs/change-requests/CR-029-tool.mjs apply "$NEW"
   ```

   The review adapter reads its trusted `AGENTS.md` from a local branch `main`. A normal clone has none, and then the test R-84 fails. The tool checks everything first, then makes six commits on the new branch `agent/claude/a1-8-moves` of the clone: `entry` with the text edits, `agent-kit`, `templates`, `research`, `spec`, split. References change in the commit of their group.
4. Run the checks of section 6 in the clone (`cd "$NEW"`). One failure is known and older than this change: R-83 in `test-agent-setup.sh`.
5. Bring the branch into the repository. This is no merge: the branch is new here.

   ```bash
   git fetch -q "$NEW" agent/claude/a1-8-moves:agent/claude/a1-8-moves
   git switch agent/claude/a1-8-moves
   ```

6. Agent, on that branch: refresh the block "Current state" of `ai/prep/HANDOFF.md` (the plan is in `docs/spec/`, the next task) and commit it. Put one line above the history: "Paths and commands below are from before the moves; see CR-029, 2.5." The tool leaves `ai/prep/` as it is, so without this step line 7 names the old path of the plan, and the commands of A0.4 (lines 95 to 97) fail when somebody copies them. The history itself (for example lines 31 and 52) is not rewritten. This is the only edit in `ai/prep/`, apart from new evidence files.
7. **Owner:** apply and commit the owner patch on the same branch: `AGENTS.md`, `CLAUDE.md`, the dispatcher (two copies) and the `/ak` skill. Until then they name the old paths, so this happens in the same pull request.

   ```bash
   git apply --index docs/change-requests/CR-029-owner.patch
   git commit -m "docs: point the agent instructions to the new paths (CR-029)"
   ```

   Then run these checks again, because the patch changes files that they read. Each must end as in step 4. The other lines of section 6 (`node --test`, the checksums, the history, `join`) read nothing that this patch changes. Run the `join` line only in step 4: it compares with `HEAD~1`, so after the commits of steps 6 and 7 it fails although nothing is wrong.

   ```bash
   cmp .claude/agents/codex-dispatcher.md tooling/claude/project/agents/codex-dispatcher.md
   node tooling/validators/check-references.mjs
   .claude/hooks/tests/test-hooks.sh
   HOME="$(mktemp -d /var/tmp/ak-home.XXXXXX)" bash tooling/tests/test-update-agent-setup.sh
   HOME="$(mktemp -d /var/tmp/ak-home.XXXXXX)" bash tooling/tests/test-unattended.sh
   HOME="$(mktemp -d /var/tmp/ak-home.XXXXXX)" bash tooling/tests/test-agent-setup.sh   # only R-83 fails; 23 to 35 minutes
   ```

8. Push and pull request. The owner runs these commands, or approves that the agent runs them. `BODY` is a file with what, why and how verified.

   ```bash
   git push -u origin agent/claude/a1-8-moves
   gh pr create --base main --head agent/claude/a1-8-moves --title "docs(structure): structure moves of CR-029" --body-file "$BODY"
   ```

9. **Owner:** the merge of the pull request. An agent does not merge.

`test-agent-setup.sh` takes 23 to 35 minutes (measured: 23 in our runs, about 35 in the second review) and runs twice, in step 4 and in step 7. The other checks take a few minutes together.

**What the owner reviews.** The tool has about 360 lines. The owner is not expected to review it line by line. These results prove the moves, whatever the tool does inside:

| Result | How to see it |
|---|---|
| The final tree holds exactly the expected files: 51 moved, 39 new, none lost | `apply` stops otherwise. Without the tool: `git diff --name-status -M main...agent/claude/a1-8-moves` before step 6 shows 50 `R`, 40 `A` and 1 `D`. The 51st move is the pair `D docs/rd/README.md` and `A docs/research/README.md`: its text changes too much for Git to call it a rename. So 50 + 1 moved, and 39 new |
| The protected files did not change before the owner patch: 21 equal object IDs | Line "protected paths unchanged: 21". Without the tool, before step 7: `git diff main...agent/claude/a1-8-moves -- .claude .github AGENTS.md CLAUDE.md` prints nothing |
| No text of `AK-CORE.md` is lost in the split | Line "join equals AK-CORE.md of the commit before the split", and the `join` line of section 6 |

**Removal of the tool.** `CR-029-tool.mjs` is for one use. After A1.9 (the result record is stored and checked), the agent opens a small pull request that removes it with the two scripts that only run it (`cr-029-negative-tests.mjs`, `cr-029-runbook.mjs`). The owner decides this in question 3 of section 5. The maps, the patches, the list of changes and the logs stay as the record; the tool stays readable in the git history.

Two limits of the tool, on purpose:

- Its own git calls in the disposable clone run without hooks. This is not a way around the hooks of the repository: none is installed today. If there are commit hooks at A1.8, run them on the result before the pull request.
- It runs `tooling/agents/build-prompts.sh` of the clone. That is repository code, pinned by its blob ID, and its edit is reviewed in the same pull request. There is no sandbox. It may change one file, the generated prompt. Any other change in the working tree or the index stops the run before the commit, and each commit must hold exactly the expected operation for each path (move, change or new file, with its mode).

## 3. Impact

- **Requirements.** No requirement, ID, gate or section number changes. FR, DR and ADR rows change only in the folder prefix.
- **Findings handed over.** The triage of A0.4 hands no finding to CR-029 (no row names it). The one open offer, moving `ai/prep/briefs/` here (removal list, question 3), was answered by PD-029: the briefs stay.
- **R2-23 decisions.** Carried here: D-RD-365, -367, -368, and -369 without the generated item register. D-RD-366 is replaced by the owner's answer to this change request. Left for CR-RD-13 part 2: D-RD-370 to D-RD-377. Still over the size limit: the plan (880 lines), the Master Prompt (1,180), the catalog (976), the SRS (46,632 bytes) and most research files.
- **Phase B.** The clusters are written against small files.
- **Other open branches.** A branch that edits a moved file must be rebased after the merge. Merge the other A1, A2 and A4 branches first.
- **New files since the first draft.** `docs/adr/ADR-0022` to `ADR-0025` are live text by the rule of 2.7, so the tool reads them; they name no moved path today, and nothing changes in them. CR-031 to CR-034 (change requests and patches) and the new files in `ai/prep/` are records: they stay as they are. `STATUS.md`, the plan and `docs/README.md` are live and change.
- **Open change requests with a diff on old paths.** CR-032, CR-033 and CR-034 are `PROPOSED`. The tool does not rewrite them, and no one changes an unapproved diff in silence. Each can be applied before or after the moves. Both orders were tested in clones and give the same tree, with 0 broken links (log of section 6):

  | Change request | Applied before A1.8 | Applied after the moves |
  |---|---|---|
  | CR-032 (`AK-CORE-CATALOG.md`, `AK-CORE.md` 24.6) | As written. Then `check` refuses, and step 2 of 2.9 (`refresh`, `--record`) is needed | Does not apply as written; a converted copy is needed |
  | CR-033 (`AK-CORE.md` 24.3, 24.8, 26.1; planned for phase B, batch 1) | The same | The same. Its hunks go to two files, Part 24 and Part 26 |
  | CR-034 (two patch files) | As written. `check` stays OK | As written. It names no moved path |

  Recommended: keep the plan of each request. CR-033 then comes after the moves; CR-032 comes before them only if the owner approves it before A1.8. For a request that comes after, the agent makes a converted copy as a new file beside it (`CR-032-after-moves.patch`, `CR-033-after-moves.patch`, one part for each block), and the owner sees it before it is applied. The original stays. The conversion changes only three things: the file path (`docs/spec/AK-CORE-CATALOG.md`; for `AK-CORE.md` the Part file of 2.4 that holds the line), the line numbers of the hunks, and the folder prefix of 2.7 inside the lines (`catalogs/agents/subagents.yaml` becomes `agent-kit/catalogs/agents/subagents.yaml`). The command in section 7 of CR-032 then reads `docs/spec/AK-CORE-CATALOG.md`.
- **Codex self-test.** The stored result (`ai/prep/evidence/codex-selftest/manifest.txt`) lists hashes and paths of adapter files. It is already out of date today, because `run-unattended.sh` changed. After the moves it must run again (task A2.1, owner's machine).
- **Installed setup.** The content of the two templates does not change, so nothing must be installed again because of the rename.
- **Effort.** The moves are scripted. Review of the pull request is the main work.

## 4. Risk and rollback

| Risk | Answer |
|---|---|
| A link or script keeps an old path | Simulated on a clone (section 6); reference checker and test suites run again in A1.8 |
| `git log --follow` does not cross the split: for a Part file it shows only the split commit | `git blame -C -C -C <file>` finds the original commits (tested). The 51 moved files keep their history with `--follow` |
| Links from outside to the old paths on GitHub break | Accepted. No pointer files are left; `AK-CORE.md` keeps its path |
| A reader opens only the index | The index says in its first lines where the Parts are |
| The check reports more missing paths in inline code | Records keep old paths on purpose; the number is in section 6 |

**Recovery before the merge.** The tool writes only in the disposable clone. A refusal writes nothing, and the tool gives no advice to delete anything: the folder may hold other work. Only after the tool has created its branch in an accepted clone does it name that clone for deletion (failure before the first commit, between two groups, or in the split). Then start again from a new clone. The repository that was cloned is unchanged. If step 5 is done but the pull request is not merged: close it and make a new branch from `main`.

**Recovery after the merge.** The owner decides. `git revert -m 1 <merge>` on a branch gives the original tree (tested: equal tree IDs), as long as no later change edits a moved file; a later change needs a revert or a conflict resolution first. The moves change no data and no installed file.

## 5. Options

| | (a) recommended | (b) | (c) |
|---|---|---|---|
| Content | All moves now, with the split | All moves now, the split at AK0 | No moves before AK0 (D-RD-366 as recorded) |
| Work now | 1 pull request, 6 commits, 109 files, 1 owner patch (5 files) | 1 pull request, 5 commits, 1 owner patch, and the other texts listed below | None. Pull request 2 of A1 is dropped |
| Work at AK0 | None | A second pull request: split, the same 7 files again, a second owner patch | All of (a), and every reference that is written until then |
| Open branches disturbed | Once | Twice | Once, at AK0, when more work is open |
| Phase B | Edits files of at most 282 lines | Edits one file of 3,477 lines, then the split moves all of it | The same file, and all old paths |
| Review load | One review of moves and split | Two reviews of 3.1 and the document map | One review, with more references |

Hours are not estimated: there is no measured basis. The moves and the split are scripted in all options; review is the main work.

**What option (b) needs.** The header of `AK-CORE.md`, 0.2, 3.1, `README.md`, `docs/README.md`, `docs/spec/README.md`, TRD section 6, the Master Prompt (Part A step 2 and MP-ORCH) and the owner patch (`AGENTS.md`) must not describe an index or `docs/spec/core/`: 14 places in 7 files. The tool loses its split step. These edits were simulated once: 0 broken links, and no live text still names `docs/spec/core/`, except the plan lines that list the inputs of this change request. The agent prepares this version before A1.8 if the owner chooses it.

**Citations in option (b).** Records keep their line citations in every option (2.5). Only live documents would need new ones at AK0. Today no live document cites `AK-CORE.md:LINE`; the number at AK0 depends on what phase B writes.

### Decision for the owner

**Question 1. Which option?**

1. (a) All moves now, with the split (recommended).
2. (b) All moves now, the split at AK0.
3. (c) No moves before AK0.

Options (a) and (b) also approve these proposals of R2-23, which are still `PROPOSED`: D-RD-365 (split of `AK-CORE.md`, the other specification files in `docs/spec/`; with (b) the split waits for AK0), D-RD-367 (`README.md` everywhere), D-RD-368 (at most nine root folders) and D-RD-369 (`docs/research/`; without the generated item register, which stays with CR-RD-13 part 2). Both replace the time in D-RD-366. Both also replace PD-007, the owner's earlier decision to keep the specification in the root with a lower-case `readme.md`. Option (c) approves none of them and keeps PD-007.

**Question 2. Assumptions for the owner's review**, only for options (a) and (b). For each one: accept (recommended), or the alternative.

| # | Accept (recommended) | Reason | Alternative |
|---|---|---|---|
| 1 | `schemas/`, `templates/` and `markets/` go to `agent-kit/` | RD-R27 proposes `governance/`, but that folder is protected: the owner would apply every schema, template and market profile by hand (T2.4, T5.6, T20.3). D-RD-368 names only "agent assets" and "governance" | `governance/`, with that extra owner work |
| 2 | The folder name is `agent-kit/` | From RD-R27, which calls it a proposal | `agent-assets/`, the words of D-RD-368 |
| 3 | File names in `docs/spec/` stay | Hundreds of references stay valid | Short names such as `srs.md` (RD-R27) |
| 4 | The plan and the Master Prompt go to `docs/spec/` | One place for the canonical documents | A folder of their own, `docs/delivery/` |
| 5 | `docs/research/` has one level and keeps the report names | Short paths, names stay searchable | Keep a second level, `docs/research/reports/` |
| 6 | `docs/handoffs/` keeps its name | Its README already marks it as history | `docs/archive/handoffs/` |
| 7 | `ai/prep/` is frozen in place at B8 (2.8) | Many records cite it by path | Move it to an archive folder at B8 |
| 8 | No pointer files at the old paths | No second file to keep correct; `AK-CORE.md` keeps its path | Pointer files for one release (RD-R27) |
| 9 | `ak init` joins the index and the Parts into one `docs/00-ak-core/AK-CORE.md` in a project | 3.2 and SRS FR-002 stay valid. The command is built in T9.3 | The project gets the index and the Parts as separate files; 3.2 and FR-002 then change |
| 10 | `README.md` is also the name in generated projects (3.2) | D-RD-367 says "everywhere" | `readme.md` stays in generated projects |

The alternative of 7 changes nothing now. Each other alternative changes the move map, the patches or the tool: the agent prepares them and repeats the tests before A1.8.

**Question 3. May the agent remove the tool after A1.9?** Only for options (a) and (b). Three files: `docs/change-requests/CR-029-tool.mjs`, `ai/prep/evidence/a1/cr-029-negative-tests.mjs` and `ai/prep/evidence/a1/cr-029-runbook.mjs`.

1. Yes, in a separate pull request after the result record is stored and checked (recommended). The answer in the `PD` entry of A1.7 is the approval record of the removal.
2. No, keep them.

Short answer that approves all recommendations: "1a, 2 all accepted, 3 yes".

## 6. Verification

Before the decision (read-only): `node docs/change-requests/CR-029-tool.mjs check`. It checks, against the target: the approved list of moves with a count for each group; the blob IDs; that no source, target or parent folder is a symlink or leaves the repository; that no target exists or is ignored; that the patches apply and touch no protected file; the rules of 2.7; the split map and the table of contents. `apply` runs the same checks before its first write.

Negative tests: `node ai/prep/evidence/a1/cr-029-negative-tests.mjs <empty folder>`.

In the clone, after `apply` (2.9, step 4). The tests of the agent setup run with an empty temporary home, never with the real one. It is in `/var/tmp`, because the Codex CLI prints a warning for a home in `/tmp` and its rules test then fails:

```bash
node tooling/validators/check-references.mjs                 # 0 broken links
node --test 'tooling/validators/tests/*.test.mjs'
.claude/hooks/tests/test-hooks.sh
HOME="$(mktemp -d /var/tmp/ak-home.XXXXXX)" bash tooling/tests/test-update-agent-setup.sh
HOME="$(mktemp -d /var/tmp/ak-home.XXXXXX)" bash tooling/tests/test-unattended.sh
(cd design/ak-default && sha256sum -c --quiet SHA256SUMS)
git log --follow --oneline -- docs/spec/AK-CORE-SRS.md       # shows the commits before the move
node docs/change-requests/CR-029-tool.mjs join . | cmp - <(git show HEAD~1:AK-CORE.md)    # the document before the split
HOME="$(mktemp -d /var/tmp/ak-home.XXXXXX)" bash tooling/tests/test-agent-setup.sh   # only R-83 fails, as before the moves
```

### Simulation of option (a)

Run on 2026-12-20 on the base `78b3cf6` (the branches `tidy-safe`, `cr-030`, `a2-records`, `a2-isolation-sandbox` and `a4-cr-031`), in throwaway clones of this branch: `CR-029-tool.mjs apply`, then the owner patch. Log: `ai/prep/evidence/a1/cr-029-simulation.log`. The commands of 2.9 were also run exactly as they are written here, against a local stand-in for GitHub that has this change request on `main`: `ai/prep/evidence/a1/cr-029-runbook-2.log` (steps 1, 3, 4, 5, 7 and the push; without `test-agent-setup.sh` and `gh pr create`).

Both columns were measured at commit `f9dd544` (before: that commit; after: the moves with the owner patch). One row is older: `test-agent-setup.sh` was not run again on this base. Its numbers come from the state before the rebase (commit `f6f511d`, now `7bcc01f`: the same change on the older base; log `cr-029-runbook.log`). Reason: the logic of the tool and the tested files did not change. The only changed file that this test reads is `ai/prep/setup-redesign/CRs.md`, for one text search (no user name or home path); that search was repeated by hand and finds nothing. Step 4 of 2.9 runs the whole test again in any case.

| Check | Before | After |
|---|---|---|
| `git apply --check` of the owner patch | applies | applies |
| `join` from a new clone of the result = `AK-CORE.md` of the commit before the split | — | equal (281,742 bytes, with the `docs/adr/` line that was added after the run in the log); 37 of 37 links of its table of contents have a heading |
| Protected files (both lists): object IDs | 21 files, 18 of them in `.claude/` | the same |
| Negative tests of the tool | — | 156 of 156 |
| `check-references.mjs`: links / broken links | 269 / 0 | 281 / 0 |
| Unresolved ID references | 156 | 156 |
| Missing paths in inline code (information only) | 1,694 | 1,687 |
| Hook tests | 207 pass, 0 fail | 207 pass, 0 fail |
| Validator unit tests (`node --test`) | 0 fail | 0 fail |
| `test-unattended.sh` | 121 of 121 | 121 of 121 |
| `test-update-agent-setup.sh` | 35 of 35 | 35 of 35 |
| `test-review6.sh`, `test-setup-review5.sh`, `test-validator-hardening.sh` | 2, 9, 33 pass; 0 fail | the same |
| `test-agent-setup.sh` (before the rebase) | 164 of 165; R-83 fails | the same |
| `SHA256SUMS` of AK Default | OK | OK |
| Tracked files | 1,552 | 1,591 (37 + 2 new files) |
| `git diff --name-status -M` of the six commits | — | 50 `R`, 40 `A`, 1 `D`, 18 `M` |
| CR-032, CR-033 (each allowed set of blocks) and CR-034: applied before or after the moves | — | The same tree in both orders, 0 broken links |

The one failure exists before the change and has nothing to do with it. **R-83:** ShellCheck 0.11.0 reports two unused variables in `check-agent-setup.sh` (SC2034: `i`, line 82, and `CAPPED_LAST_PID`, line 96). Both are there since commit `43748cf` (2026-12-18). This change request does not correct them.

**R-84** failed in the first simulations only because the clones had no branch `main`: the review adapter takes the trusted `AGENTS.md` from that branch. With `main` in the clone it passes before and after the moves. A second test sends the owner patch and the text patch through the migrated adapter: every reviewed line stays inside the data region. Both use a substitute for the Codex command. Found on the way, not part of this change request: without the branch `main` the adapter does not stop. It runs the review without the trusted context.

What the simulation found, now fixed in the tool:

- `install-agent-setup.sh` builds the path of the Claude template from a variable. A search for the full path does not find it. The first run failed with "mandatory row missing or changed".
- `check-agent-setup.sh` (AC-07) compares `~/.codex/AGENTS.md` with a source of the same name. It was found by reading the script; a test install with `--with-codex` then gave `fails=0`.

This is the second base. The first runs were made on `219d7c5`. On the new base `check` refused twice, for the patch of `docs/README.md` and for the changed plan; after step 2 of 2.9 it passed, and `CR-029-changes.tsv` stayed the same. So the refresh works as it is written. It is needed again when the base changes: the branch `ak-default-1.0.1` comes above this one, and `check` must run on the merged `main` before A1.8 (2.9, steps 1 and 2).

Not tested: a real Codex review with the new prompt and schema paths (needs the owner's login), the installed setup in the owner's home (task A2.1), and the branch `ak-default-1.0.1` together with the moves.
