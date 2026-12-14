# CR-014 — Rename the optional host "Cursor" to "Grok Build" (CLI `grok`) across the specification

| Field | Value |
|---|---|
| ID | CR-014 |
| Title | Cursor → Grok Build (CLI `grok`), `cursor-cli` kept as alias; citation rule for "decision Dn" vs "stage Dn" |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (CR-drafting subagent, AK-PREP PREP-05) |
| Status | IMPLEMENTED (owner decision CP-2, 2026-12-08: approved with recommended options; applied by `tooling/validators/apply-crs.sh --in-place`) |
| Class | spec-text |
| Sources | D-12; GAP-006; briefs G01–G07, G10; `AGENTS.md:3, 27`; `CLAUDE.md:7` |
| Impacted IDs | AK-CORE 1.1, 2.3, 3.2, 6.x (labels), 19.6, 23.1, 23.2, 23.3, 24.9 row 9, 29.2, Appendix C (decisions 3, 26, D6; new citation rule); SRS FR-167, IR-03; BRS STK-05, BR-11, AS-02, RK-03; TRD §3 diagram; CATALOG skills projection, `cursor-cli` → `grok-cli`, hosts table; `readme.md` §3 |

## 1. Reason

- The owner's baseline names the optional third implementer "Grok Build (formerly Cursor; CLI `grok`)" (`AGENTS.md:3, 27`; `CLAUDE.md:7`; D-12 in the owner AK-PREP prompt, `docs/handoffs/PROMPT-claude-code-AK-PREP.md:58`). The nine spec files still say "Cursor" in 25 places (GAP-006), so agents read two names for one host.
- Rename fact, split by evidence (`ai/prep/research/source-checks-2026-12-07.md`, fetched 2026-12-07):
  - The rename itself — **PARTIALLY_VERIFIED**: <https://cursor.com/blog> and <https://cursor.com/changelog> (HTTP 200, 2026-12-07) show an undated banner "Cursor is now Grok Build" linking to <https://grok.com/product/build>; the changelog of 2026-12-07 mentions Grok Build. The pages show no date for the rename.
  - The date 2026-11-30 — **ASSUMPTION** (owner baseline; no date found on the checked pages).
  - The CLI command `grok` — **ASSUMPTION** (not found on the checked pages; <https://x.ai/news> returned HTTP 403).
  The AK3 ADR (decision D6, D-12) must cite an official source for the date and the CLI before the adapter is enabled.
- Related VERIFIED fact kept as is: SpaceX agreed on 16 Jun 2026 to acquire Anysphere (Cursor), closing expected Q3 2026 — <https://techrepublic.com/article/news-spacex-cursor-acquisition/> — VERIFIED (agreement only) in `AK-CORE.md:2715`; completion UNVERIFIED.
- "D6" is used for two things (GAP-006): owner decision D6 "Agent hosts" (`AK-CORE.md:3058`, cited at `:2113`, `AGENTS.md:27`, `AK-CORE-SRS.md:210`, `AK-CORE-CATALOG.md:953`) and design stage D6 "Design QA" (`AK-CORE.md:230`). D1–D5 have the same overlap (decisions D1–D5 at `:3053–3057` vs design stages D1–D5 at `:225–229`). Most citations already say "owner decision Dn" or "stage Dn"; two bare citations remain (SRS FR-167 trace column, CATALOG hosts row).
- Not renamed on purpose: `AK-CORE.md:1204, 1411` ("cursor pagination", API cursor — not the product); `AK-CORE-TRD.md:220` (same); `AK-CORE-CATALOG.md:684` (quotes the Vercel `skills` README, which lists "Cursor"; an external fact as published).

## 2. Changes

Each location quotes the current text exactly and gives a unified diff (2 lines of context), rebased in the CP-2 fix round onto the tree after all earlier CRs in the canonical order (`INDEX.md`); it applies with plain `git apply` through `tooling/validators/apply-crs.sh` (no `--unidiff-zero`). Line numbers in the prose refer to base `c5b76a4`. Neighbouring lines are also changed by CR-010 (23.1 Codex row, 24.9 row 8, 29.2 Codex row, CATALOG `codex-cli`, SRS FR-166), CR-015 (23.3 tree), CR-016 (3.2 tree) and CR-017 (BRS AS-03, `readme.md` stack row, Appendix C); no two CRs replace the same line.

### C1. AK-CORE 1.1: AI control plane adapters

`AK-CORE.md`, line 146. Current text (end of the cell):

````text
adapters for Codex and Cursor |
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -144,5 +144,5 @@
 | **Method** | Lifecycle, gates, document standards, prompts, review rules | This file + `ak-core/governance`, `ak-core/prompts` |
 | **Platform Kernel** | Reusable backend, frontend and infrastructure modules every project starts with (auth, roles, settings, flags, notifications, payments, CMS, AI gateway…) | `ak-core/kernel` → copied/generated into each project as Nx libraries |
-| **AI Control Plane** | Claude Code configuration, skills, subagents, hooks, MCP servers, adapters for Codex and Cursor | `ak-core/.claude`, `ak-core/agents`, `ak-core/tooling` |
+| **AI Control Plane** | Claude Code configuration, skills, subagents, hooks, MCP servers, adapters for Codex and Grok Build | `ak-core/.claude`, `ak-core/agents`, `ak-core/tooling` |
 
 AK-Core is **not** a giant boilerplate. It starts every project with a complete, tested kernel and switches capabilities on or off by configuration, so nothing unused ships and nothing needed is rebuilt.
````

### C2. AK-CORE 2.3: column header

`AK-CORE.md`, line 287. Current text:

````text
| Step | Owner | Claude Code (Orchestrator) | Codex | Cursor |
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -285,5 +285,5 @@
 ## 2.3 What the owner does vs what the agents do
 
-| Step | Owner | Claude Code (Orchestrator) | Codex | Cursor |
+| Step | Owner | Claude Code (Orchestrator) | Codex | Grok Build (optional, formerly Cursor) |
 |---|---|---|---|---|
 | Intake | Talks to the client, answers questions | Drafts question rounds, records answers | — | — |
````

### C3. AK-CORE 3.2: `ai/runs` comment

`AK-CORE.md`, line 413. Current text:

````text
│   └── runs/                      # logs of delegated Codex/Cursor runs
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -411,5 +411,5 @@
 │   ├── evidence/                  # one JSON/MD record per verification
 │   ├── reviews/                   # Codex and subagent review reports
-│   └── runs/                      # logs of delegated Codex/Cursor runs
+│   └── runs/                      # logs of delegated Codex/Grok Build runs
 ├── .claude/  CLAUDE.md  AGENTS.md
 ├── ak.modules.yaml                # enabled kernel modules and packs (Part 9)
````

### C4. AK-CORE backlog labels: agent label

`AK-CORE.md`, line 739. Current text (part of the line):

````text
`agent:{claude,codex,cursor,human}`
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -737,5 +737,5 @@
 - **Tool:** GitHub Issues + GitHub Projects (single ordered Product Backlog). The GitHub MCP server lets agents read and update it; `ai/TODO.md` mirrors only the current cycle for offline resumption.
 - **Hierarchy:** Epic (`CAP-*`/`FEAT-*`) → Story (`US-*`) → Task (agent-sized, ≤ 1 day of agent work, one worktree, one PR).
-- **Labels:** `type:{story,bug,debt,spike,chore}`, `module:{K01..,domain-*}`, `platform:{web,app,admin,api}`, `risk:{high,medium,low}`, `gate:{…}`, `agent:{claude,codex,cursor,human}`.
+- **Labels:** `type:{story,bug,debt,spike,chore}`, `module:{K01..,domain-*}`, `platform:{web,app,admin,api}`, `risk:{high,medium,low}`, `gate:{…}`, `agent:{claude,codex,grok,human}`.
 - **Fields:** priority score, estimate (agent-hours), cycle, requirement IDs, page IDs, status.
 - **Columns (Kanban):** Backlog → Ready → In Progress → In Review → Verified → Done. Explicit entry/exit policy per column written in the board description.
````

### C5. AK-CORE 19.6 heading

No link points to the 19.6 anchor (`grep -n "19-6" *.md` returns nothing, 2026-12-07).

`AK-CORE.md`, line 1933. Current text:

````text
## 19.6 Engineering-agent security (Claude Code, Codex, Cursor)
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -1931,5 +1931,5 @@
 Per K29: untrusted content isolation, tool permission levels, mandatory human confirmation for write/money/destructive tools, budget caps, logging and retention, PII redaction options, abuse monitoring.
 
-## 19.6 Engineering-agent security (Claude Code, Codex, Cursor)
+## 19.6 Engineering-agent security (Claude Code, Codex, Grok Build)
 
 - Agents run with least privilege: permission profiles (Part 24.8), sandboxed shells, no production credentials in development sessions.
````

### C6. AK-CORE 23.1: optional adapters row

`AK-CORE.md`, line 2116. Current text:

````text
| **Optional adapters: Cursor, OpenCode, Kilo Code** | Disabled by default. Enabled one at a time only after AK3 verification (CLI name, flags, plan, data policy) and an ADR. SpaceX agreed on 16 Jun 2026 to acquire Cursor's parent Anysphere (closing expected Q3 2026; completion not verified here); re-verify its CLI and terms before use. If none is verified, Codex takes their tasks. |
````

Proposed change:

````diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2162,5 +2162,5 @@ Caddy is the default (`infra/caddy/`). An Nginx adapter (`infra/nginx/`) provide
 | **Claude (claude.ai)** | Discovery and documents when the owner prefers chat; **Claude Design** (design systems and page designs as artifacts). | Long-form writing, documents, design artifacts. Outputs are saved into the repo by Claude Code. |
 | **Codex CLI via `codex exec`, only through the `tooling/agents/` adapters** | Independent reviewer and second implementer, in two modes (23.3). **Review mode** (default): read-only review of a diff or of files and documents, with structured output (`--output-schema`); never edits. **Task mode** (on assignment): implements one isolated task in its own git worktree (`--sandbox workspace-write`); never commits, pushes or merges. Reads `AGENTS.md` and `.agents/skills`. There is no Codex MCP server: `codex mcp-server` was removed in Codex 0.154.0. | A different model family catches different mistakes (writer ≠ reviewer). Included in the owner's ChatGPT plan; no API key. |
-| **Optional adapters: Cursor, OpenCode, Kilo Code** | Disabled by default. Enabled one at a time only after AK3 verification (CLI name, flags, plan, data policy) and an ADR. SpaceX agreed on 16 Jun 2026 to acquire Cursor's parent Anysphere (closing expected Q3 2026; completion not verified here); re-verify its CLI and terms before use. If none is verified, Codex takes their tasks. | Extra parallel capacity without lock-in. |
+| **Optional adapters: Grok Build (formerly Cursor; CLI `grok`), OpenCode, Kilo Code** | Disabled by default (decision D6). Enabled one at a time only after AK3 verification (CLI name, flags, plan, data policy) and an ADR. SpaceX agreed on 16 Jun 2026 to acquire Cursor's parent Anysphere (closing expected Q3 2026; completion not verified here). Cursor was renamed Grok Build (PARTIALLY_VERIFIED 2026-12-07: undated banner on <https://cursor.com/blog>); the rename date 2026-11-30 and the CLI `grok` are ASSUMPTIONS (owner baseline) that the AK3 ADR must confirm with an official source. Re-verify its CLI and terms before use. If none is verified, Codex takes their tasks. | Extra parallel capacity without lock-in. |
 | **ChatGPT (app)** | Not controllable programmatically. Owner's ad-hoc second opinions only. | — |
 
````

### C7. AK-CORE 23.2: frontend page batches

`AK-CORE.md`, line 2131. Current text:

````text
| Frontend page batches | Claude Code (`frontend-builder`) or Cursor | Codex | worktree per batch |
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2129,5 +2129,5 @@
 | Adversarial tests / edge cases | Codex | Claude Code (`test-engineer`) | worktree |
 | Design intake & frontend plan | Claude Code (`design-intake`) | Codex | n/a |
-| Frontend page batches | Claude Code (`frontend-builder`) or Cursor | Codex | worktree per batch |
+| Frontend page batches | Claude Code (`frontend-builder`) or Grok Build (when enabled by ADR) | Codex | worktree per batch |
 | Security review | Claude Code (`security-reviewer`) + Codex | owner for acceptance of risks | read-only |
 | Release & deploy | Claude Code (`release-manager`) via CI only | owner approval | CI |
````

### C8. AK-CORE 23.3: optional adapter file name

`AK-CORE.md`, line 2143. Current text:

````text
├── run-cursor-task.sh      # optional; disabled until verified at bootstrap
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2141,5 +2141,5 @@
 ├── run-codex-review.sh     # read-only review of a diff/path with a JSON schema for findings
 ├── run-codex-task.sh       # implement a task in a dedicated worktree with workspace-write sandbox
-├── run-cursor-task.sh      # optional; disabled until verified at bootstrap
+├── run-grok-task.sh        # optional Grok Build adapter; disabled until verified at bootstrap
 ├── schemas/review-findings.schema.json
 └── README.md               # exact verified CLI versions and flags, date verified
````

### C9. AK-CORE 24.9: installation row 9

`AK-CORE.md`, line 2379. Current text:

````text
| 9 | Cursor CLI (optional) | verify current name, install and plan at setup | Extra implementer |
````

Proposed change:

````diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2448,5 +2448,5 @@ Reference machine: Linux x86_64, 8+ cores, 32 GB RAM, 200 GB free SSD. Install i
 | 7 | Claude Code | official installer; sign in with the Claude plan | Orchestrator |
 | 8 | Codex CLI (exact version pinned in the version matrix, Part 29.1) | official installer; sign in with ChatGPT; install the `ak-review` and `ak-task` profiles from `tooling/codex/` | Independent reviewer (review mode), delegated tasks (task mode), only through `tooling/agents/` adapters |
-| 9 | Cursor CLI (optional) | verify current name, install and plan at setup | Extra implementer |
+| 9 | Grok Build CLI `grok` (optional; formerly Cursor CLI) | verify current name, install and plan at setup | Extra implementer |
 | 10 | `typescript-language-server` + `typescript` | `npm install -g typescript-language-server typescript` | LSP for the code-intelligence plugin |
 | 11 | Playwright browsers | `pnpm exec playwright install --with-deps chromium` | E2E, design QA, MCP |
````

### C10. AK-CORE 29.2: reference row

`AK-CORE.md`, line 2715. Current text:

````text
| Cursor | VERIFIED (agreement only): SpaceX agreed to acquire Anysphere (Cursor) on 16 Jun 2026, closing expected Q3 2026 — https://techrepublic.com/article/news-spacex-cursor-acquisition/ ; completion UNVERIFIED; verify CLI docs at bootstrap |
````

Proposed change:

````diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2787,5 +2787,5 @@ Rule: never write `latest` in documents, Dockerfiles, CI or `.mcp.json`. Pin exa
 | Claude Design migration | https://support.claude.com/en/articles/17440474 |
 | Codex non-interactive | https://learn.chatgpt.com/docs/non-interactive-mode.md · profiles https://learn.chatgpt.com/docs/config-file/config-advanced.md · MCP server removal https://learn.chatgpt.com/docs/mcp-server.md (VERIFIED 2026-12-06; `developers.openai.com/codex/*` redirects here) |
-| Cursor | VERIFIED (agreement only): SpaceX agreed to acquire Anysphere (Cursor) on 16 Jun 2026, closing expected Q3 2026 — https://techrepublic.com/article/news-spacex-cursor-acquisition/ ; completion UNVERIFIED; verify CLI docs at bootstrap |
+| Grok Build (formerly Cursor) | VERIFIED (agreement only): SpaceX agreed to acquire Anysphere (Cursor) on 16 Jun 2026, closing expected Q3 2026 — https://techrepublic.com/article/news-spacex-cursor-acquisition/ ; completion UNVERIFIED; rename to Grok Build PARTIALLY_VERIFIED 2026-12-07 (undated banner on <https://cursor.com/blog>); rename date 2026-11-30 and CLI `grok`: ASSUMPTION (owner baseline); verify CLI docs at bootstrap |
 | Requirements | ISO/IEC/IEEE 29148:2018; BABOK v3; EARS (Mavin et al.) |
 | Quality model | ISO/IEC 25010:2023 |
````

### C11. AK-CORE Appendix C decision 3

`AK-CORE.md`, line 3019. Current text (part of the line):

````text
Codex and Cursor are delegated through CLI adapters
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -3017,5 +3017,5 @@
 | 1 | This file replaces all earlier AK-Core blueprints | One source of truth, organized around the actual lifecycle |
 | 2 | English as the specification language | Agents follow English specs most reliably; client documents stay in the client's language |
-| 3 | Claude Code is the Orchestrator; Codex and Cursor are delegated through CLI adapters; Claude Project for discovery, documents and Claude Design | Only Claude Code can drive local tools; ChatGPT's app cannot be automated, Codex can |
+| 3 | Claude Code is the Orchestrator; Codex and Grok Build (formerly Cursor) are delegated through CLI adapters; Claude Project for discovery, documents and Claude Design | Only Claude Code can drive local tools; ChatGPT's app cannot be automated, Codex can |
 | 4 | Backend and data first; frontend only after `BACKEND_VERIFIED` (now: `BACKEND_REVIEWED` + `DESIGN_APPROVED`, Part 2.2) | Prevents rework and schema churn |
 | 5 | Stack: NestJS + PostgreSQL + TypeORM + Redis/BullMQ + Angular + Expo, Nx monorepo | Owner's expertise and stability |
````

### C12. AK-CORE Appendix C decision 26

`AK-CORE.md`, line 3042. Current text (part of the line):

````text
subscriptions (Claude, ChatGPT Pro, Cursor) without API keys
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -3040,5 +3040,5 @@
 | 24 | Permission-aware retrieval and OWASP LLM/Agentic checklists for AI features | AI that never leaks data across users or tenants |
 | 25 | Distribution as a template repository with `ak init` and `ak sync`; sandbox apps test the kernel; the first new client project is the golden reference | Owner's choice; simplest model that still allows upgrades |
-| 26 | Engineering environment on Linux + VS Code; subscriptions (Claude, ChatGPT Pro, Cursor) without API keys | Owner's setup; Codex reviews run locally |
+| 26 | Engineering environment on Linux + VS Code; subscriptions (Claude, ChatGPT Pro, Grok Build, formerly Cursor) without API keys | Owner's setup; Codex reviews run locally |
 | 27 | Context engineering: principles + Serena, Context7, TypeScript LSP approved; Graphify, RTK, Caveman, AutoJev on measured trial with privacy settings | Smaller contexts without losing evidence |
 | 28 | UI: custom components on Angular CDK; motion stack GSAP + Lenis + View Transitions + Three.js (with fallback) + Lottie/Rive | Bespoke luxury without a recognizable component kit |
````

### C13. AK-CORE Appendix C: citation rule for "D" identifiers

`AK-CORE.md`, line 3047. Current text:

````text
Decisions 5, 10, 26 and 27 are refined by D2–D4, D6–D7 and T1–T5 below; all others stand.
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -3047,4 +3047,6 @@
 Decisions 5, 10, 26 and 27 are refined by D2–D4, D6–D7 and T1–T5 below; all others stand.
 
+Citation rule: owner decisions are cited as "decision Dn" (for example decision D6, agent hosts); the design stages D1–D6 of Part 2.1 are cited as "stage Dn" (for example stage D6, Design QA). AK-PREP decisions use the separate prefix D-nn.
+
 ### C.2 Decision baseline approved on 3 December 2026 (version 2.0.0)
 
````

### C14. AK-CORE Appendix C decision D6

`AK-CORE.md`, line 3058. Current text (last cell):

````text
| Cursor/OpenCode/Kilo disabled until verified (Part 23.1) |
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -3056,5 +3056,5 @@
 | D4 | Scope of 1.0 | All 30 modules, longer schedule | 22–26 weeks; R1/R2/1.0 (Part 28) |
 | D5 | Registry location | Ninth canonical file | `AK-CORE-CATALOG.md` + machine YAML in `catalogs/` from AK3 |
-| D6 | Agent hosts | Claude Code + Codex + optional adapters | Cursor/OpenCode/Kilo disabled until verified (Part 23.1) |
+| D6 | Agent hosts | Claude Code + Codex + optional adapters | Grok Build (formerly Cursor)/OpenCode/Kilo disabled until verified (Part 23.1) |
 | D7 | Context tools | Staged with measurement | LSP/Context7/Serena first; RTK/Graphify measured; Caveman restricted; AutoJev deferred (Part 24.12) |
 | D8 | Design vs backend | Controlled parallelism | Design track from `DATA_FROZEN`; production frontend (`FRONTEND_PLAN` onward) after `BACKEND_REVIEWED` (owner-approved `BACKEND_VERIFIED`) + `DESIGN_APPROVED` (Part 2.2; wording made precise after independent review R-07) |
````

### C15. SRS FR-167

`AK-CORE-SRS.md`, line 210. Current text:

````text
| FR-167 | If an optional host adapter (Cursor, OpenCode, Kilo) is not verified and approved by ADR, then the adapter shall stay disabled and its tasks shall be routed to Codex. | FEAT-31, D6 | Must@R1 | T |
````

Proposed change:

````diff
diff --git a/AK-CORE-SRS.md b/AK-CORE-SRS.md
--- a/AK-CORE-SRS.md
+++ b/AK-CORE-SRS.md
@@ -208,5 +208,5 @@ Module-specific requirements (class: C = core, G = gated):
 | FR-165 | The `session-start` hook shall print current state (both tracks), next task, blockers and pending approvals in ≤ 40 lines. | FEAT-29 | Must@R1 | T |
 | FR-166 | The Codex review adapter shall run `codex exec` read-only with `--output-schema` and write findings JSON to `ai/runs/`; the task adapter shall run in a dedicated git worktree with `--sandbox workspace-write` and produce a branch; neither shall use `--full-auto` (removed from the Codex CLI); Codex shall be reached only through these adapters. | FEAT-31 | Must@R1 | T |
-| FR-167 | If an optional host adapter (Cursor, OpenCode, Kilo) is not verified and approved by ADR, then the adapter shall stay disabled and its tasks shall be routed to Codex. | FEAT-31, D6 | Must@R1 | T |
+| FR-167 | If an optional host adapter (Grok Build, formerly Cursor; OpenCode; Kilo) is not verified and approved by ADR, then the adapter shall stay disabled and its tasks shall be routed to Codex. | FEAT-31, decision D6 | Must@R1 | T |
 | FR-168 | Every skill shall have positive and negative trigger evals and task cases; CI shall run skill evals on any skill change (headless Claude Code when no API key is configured). | FEAT-33 | Should@1.0 | T |
 | FR-169 | The context-engineering toolkit shall be introduced in stages: stage 1 (AK3) `typescript-lsp`, Context7, Serena; stage 2 (AK7) RTK and Graphify with the measurement script comparing tokens, time, success and evidence completeness with and without each tool; Caveman restricted to internal output; AutoJev deferred. | FEAT-32, D7 | Must@1.0 | T |
````

### C16. SRS IR-03

`AK-CORE-SRS.md`, line 269. Current text:

````text
| IR-03 | Optional hosts | Cursor, OpenCode, Kilo — disabled until verified (FR-167) |
````

Proposed change:

````diff
--- a/AK-CORE-SRS.md
+++ b/AK-CORE-SRS.md
@@ -267,5 +267,5 @@
 | IR-01 | Claude Code | Configuration via documented files only (`CLAUDE.md`, `.claude/`, `.mcp.json`); headless `claude -p` usable by scripts |
 | IR-02 | Codex CLI | `codex exec` non-interactive; flags verified and recorded in `tooling/agents/README.md`; reads `AGENTS.md` and `.agents/skills` |
-| IR-03 | Optional hosts | Cursor, OpenCode, Kilo — disabled until verified (FR-167) |
+| IR-03 | Optional hosts | Grok Build (formerly Cursor), OpenCode, Kilo — disabled until verified (FR-167) |
 | IR-04 | GitHub | `gh` CLI and GitHub MCP (read-only toolsets) for issues, projects, PRs, deployments |
 | IR-05 | MCP servers | Per `AK-CORE-CATALOG.md` Part 8; pinned; read-only by default |
````

### C17. BRS STK-05

`AK-CORE-BRS.md`, line 96. Current text (first cells):

````text
| STK-05 | Optional agents (Cursor, OpenCode, Kilo) |
````

Proposed change:

````diff
--- a/AK-CORE-BRS.md
+++ b/AK-CORE-BRS.md
@@ -94,5 +94,5 @@
 | STK-03 | Claude Code (Orchestrator) | Clear rules, small context, deterministic gates | Medium (executes) | Delegated autonomy inside gates | R (execution) |
 | STK-04 | Codex (independent reviewer, second implementer) | Scoped tasks, clear contracts | Low | None | R (assigned tasks), C (reviews) |
-| STK-05 | Optional agents (Cursor, OpenCode, Kilo) | — | Low | None | I (disabled until verified) |
+| STK-05 | Optional agents (Grok Build, formerly Cursor; OpenCode; Kilo) | — | Low | None | I (disabled until verified) |
 | STK-06 | Future collaborators | Fast onboarding, readable standards | Medium (future) | Per delegation | C / I |
 | STK-07 | Providers (hosting, payments, messaging, AI, tool vendors) | Correct integration | Low | None | I |
````

### C18. BRS BR-11

`AK-CORE-BRS.md`, line 161. Current text (part of the line):

````text
(Claude, ChatGPT/Codex, optionally Cursor)
````

Proposed change:

````diff
--- a/AK-CORE-BRS.md
+++ b/AK-CORE-BRS.md
@@ -159,5 +159,5 @@
 | BR-09 | Legal and tax statements are guidance and must be confirmed by the client's counsel | Market profile checklist | None |
 | BR-10 | Real client data never enters development tools or AI prompts during build | Demo data generator used instead | Production support with explicit owner approval and masking |
-| BR-11 | AK-Core's own operation uses the owner's existing subscriptions (Claude, ChatGPT/Codex, optionally Cursor) and requires no paid model API keys; scoped service tokens are allowed (GitHub fine-grained read-only PAT, Context7 key, CI token for headless skill evals) when stored in the OS keychain or CI secrets, never in files, prompts or logs, and exposed only to the process that needs them; other tools that require third-party API keys or send task content to a third party are deferred unless approved | Codex reviews run locally through `codex exec` | A client project may add API keys for in-product AI |
+| BR-11 | AK-Core's own operation uses the owner's existing subscriptions (Claude, ChatGPT/Codex, optionally Grok Build, formerly Cursor) and requires no paid model API keys; scoped service tokens are allowed (GitHub fine-grained read-only PAT, Context7 key, CI token for headless skill evals) when stored in the OS keychain or CI secrets, never in files, prompts or logs, and exposed only to the process that needs them; other tools that require third-party API keys or send task content to a third party are deferred unless approved | Codex reviews run locally through `codex exec` | A client project may add API keys for in-product AI |
 | BR-12 | Each type of information has one owning document; others reference it by ID | A requirement is written once in the SRS | None |
 | BR-13 | Externally changing facts (versions, prices, provider features, laws) carry a verification date and source; nothing uses `latest` | Compatibility matrix with links and dates | None |
````

### C19. BRS AS-02

`AK-CORE-BRS.md`, line 197. Current text (first cells):

````text
| AS-02 | Optional adapters (Cursor post-acquisition, OpenCode, Kilo) may be unavailable or change terms |
````

Proposed change:

````diff
--- a/AK-CORE-BRS.md
+++ b/AK-CORE-BRS.md
@@ -195,5 +195,5 @@
 |---|---|---|---|---|
 | AS-01 | Claude Code, Codex CLI and Claude Design remain available on the owner's plans with similar capabilities | Owner | Each bootstrap | Adjust adapters and prompts; Codex review falls back to a Claude reviewer subagent (recorded as reduced independence) |
-| AS-02 | Optional adapters (Cursor post-acquisition, OpenCode, Kilo) may be unavailable or change terms | Orchestrator | AK3 | Codex takes their tasks (already the default) |
+| AS-02 | Optional adapters (Grok Build, formerly Cursor, after the acquisition and rename; OpenCode; Kilo) may be unavailable or change terms | Orchestrator | AK3 | Codex takes their tasks (already the default) |
 | AS-03 | NestJS 12, Angular 22, Expo SDK 58 and TypeORM 1.x run on one Node 24 LTS line | Orchestrator | AK1 compatibility POC | Split runtimes per app via ADR |
 | AS-04 | A first new client project starts after AK-Core 1.0 | Owner | AK9 | Validate on an internal sandbox product only |
````

### C20. BRS RK-03

`AK-CORE-BRS.md`, line 210. Current text (first cells):

````text
| RK-03 | Tool churn (AI tools, Claude Design, Cursor) |
````

Proposed change:

````diff
--- a/AK-CORE-BRS.md
+++ b/AK-CORE-BRS.md
@@ -208,5 +208,5 @@
 | RK-01 | 30 modules plus frontend and tooling exceed the 22–26-week window | High | High | R1/R2/1.0 checkpoints; Monte Carlo forecast from week 4; cut polish, never gates; owner re-decides scope at R2 if forecast exceeds 26 weeks |
 | RK-02 | Over-engineering the platform before real use | Medium | High | Every module passes sandbox gates and serves a requirement; first client project validates; Ponytail-style complexity review |
-| RK-03 | Tool churn (AI tools, Claude Design, Cursor) | High | Medium | Adapters, adoption scorecard, re-verification at bootstrap, local design archives |
+| RK-03 | Tool churn (AI tools, Claude Design, Grok Build) | High | Medium | Adapters, adoption scorecard, re-verification at bootstrap, local design archives |
 | RK-04 | Template copies drift from AK-Core after projects start | Medium | Medium | `ak sync` with gates; changelog with migration notes |
 | RK-05 | Owner burnout | Medium | High | WIP limits, retrospectives, realistic forecasts, scope cuts before overtime |
````

### C21. TRD context diagram

`AK-CORE-TRD.md`, line 67. Current text:

````text
  CC -.->|disabled until verified| Opt[Optional hosts<br/>Cursor · OpenCode · Kilo]
````

Proposed change:

````diff
--- a/AK-CORE-TRD.md
+++ b/AK-CORE-TRD.md
@@ -65,5 +65,5 @@
   CC -->|reads/writes| Repo[(AK-Core template /<br/>Project repository)]
   CC -->|codex exec| Codex[Codex CLI<br/>reviewer + implementer]
-  CC -.->|disabled until verified| Opt[Optional hosts<br/>Cursor · OpenCode · Kilo]
+  CC -.->|disabled until verified| Opt[Optional hosts<br/>Grok Build · OpenCode · Kilo]
   CC -->|MCP, pinned, read-only| MCPs[GitHub · Playwright · Context7 · Serena ·<br/>Sentry/Cloudflare when used]
   Owner -->|Master/Guide/Page prompts| CD[Claude Design<br/>artifacts in Claude]
````

### C22. CATALOG skills projection

`AK-CORE-CATALOG.md`, line 117. Current text:

````text
        └──► .agents/skills/<id>/        (Codex; Cursor/OpenCode/Kilo when enabled)
````

Proposed change:

````diff
--- a/AK-CORE-CATALOG.md
+++ b/AK-CORE-CATALOG.md
@@ -115,5 +115,5 @@
         │  pnpm ak skills:sync  (generator; checksum manifest skills/.sync-manifest.json)
         ├──► .claude/skills/<id>/        (Claude Code)
-        └──► .agents/skills/<id>/        (Codex; Cursor/OpenCode/Kilo when enabled)
+        └──► .agents/skills/<id>/        (Codex; Grok Build/OpenCode/Kilo when enabled)
 ```
 
````

### C23. CATALOG tool row (`cursor-cli` kept as alias)

`AK-CORE-CATALOG.md`, line 781. Current text:

````text
| `cursor-cli` | Optional third implementer (SpaceX agreed to acquire Cursor's parent Anysphere, 16 Jun 2026) | verify at AK3 | verify | Cursor | to Cursor | plan login | DEFERRED (disabled until verified) |
````

Proposed change:

````diff
diff --git a/AK-CORE-CATALOG.md b/AK-CORE-CATALOG.md
--- a/AK-CORE-CATALOG.md
+++ b/AK-CORE-CATALOG.md
@@ -779,5 +779,5 @@ Every tool: exact version pinned in `docs/COMPATIBILITY.md` at AK1; `ak doctor`
 | `claude-code` | Orchestrator CLI (VS Code extension too) | official installer | `claude --version`; `claude doctor` | Anthropic | prompts/code to Anthropic under plan terms | subscription login | PROPOSED |
 | `codex-cli` | Independent reviewer (review mode) / second implementer (task mode), only through `tooling/agents/` adapters (`codex exec`, read-only by default; `--sandbox workspace-write`; `-p ak-review` / `-p ak-task`; `-c approval_policy="never"`; `--output-schema`; `-o`; `--json`; `--full-auto` removed; no MCP server mode since 0.154.0) | official installer | `codex --version` | OpenAI | prompts/code to OpenAI under plan terms | ChatGPT login | PROPOSED |
-| `cursor-cli` | Optional third implementer (SpaceX agreed to acquire Cursor's parent Anysphere, 16 Jun 2026) | verify at AK3 | verify | Cursor | to Cursor | plan login | DEFERRED (disabled until verified) |
+| `grok-cli` (alias: `cursor-cli`) | Optional third implementer: Grok Build, formerly Cursor, CLI `grok` (rename PARTIALLY_VERIFIED 2026-12-07 from an undated cursor.com banner; the date 2026-11-30 and the CLI name are ASSUMPTIONS until a source is recorded; SpaceX agreed to acquire Cursor's parent Anysphere, 16 Jun 2026) | verify at AK3 | verify (`grok --version`) | Grok Build vendor (verify at AK3) | to the Grok Build vendor | plan login | DEFERRED (disabled until verified) |
 | `typescript-language-server` | LSP backing `typescript-lsp` plugin | npm global | `typescript-language-server --version` | — | — | — | PROPOSED |
 | `typescript` | TS 6.0.x (Angular 22 constraint); TS 7 `tsc` optional for fast typecheck | devDependency | `pnpm tsc -v` | — | — | — | PROPOSED |
````

### C24. CATALOG hosts row

`AK-CORE-CATALOG.md`, line 953. Current text:

````text
| Cursor (CLI/IDE) | `AGENTS.md`, `.cursor/rules` | `.cursor/skills/`, `.agents/skills/`, `.claude/skills/` (compat) | `.cursor/rules/*.mdc` | verify | verify | verify | verify | DISABLED until verified (D6) |
````

Proposed change:

````diff
--- a/AK-CORE-CATALOG.md
+++ b/AK-CORE-CATALOG.md
@@ -951,5 +951,5 @@
 | Claude Code | `CLAUDE.md` (imports `@AGENTS.md`) | `.claude/skills/` | `.claude/rules/*.md` (path-scoped) | `.claude/agents/*.md` | `.claude/settings.json` | `.mcp.json` (project), `~/.claude.json` (user) | marketplaces / `.claude/skills` auto-load | PRIMARY (orchestrator) |
 | Codex CLI | `AGENTS.md` | `.agents/skills/` | via AGENTS.md | n/a (Codex runs as a delegated agent) | n/a | `~/.codex/config.toml` (project MCP only for trusted projects) | Codex plugins (verify) | SUPPORTED (reviewer + implementer) |
-| Cursor (CLI/IDE) | `AGENTS.md`, `.cursor/rules` | `.cursor/skills/`, `.agents/skills/`, `.claude/skills/` (compat) | `.cursor/rules/*.mdc` | verify | verify | verify | verify | DISABLED until verified (D6) |
+| Grok Build (formerly Cursor; CLI `grok`) | `AGENTS.md`; Cursor used `.cursor/rules` (verify at AK3) | Cursor used `.cursor/skills/`, `.agents/skills/`, `.claude/skills/` (compat) (verify at AK3) | Cursor used `.cursor/rules/*.mdc` (verify at AK3) | verify | verify | verify | verify | DISABLED until verified (decision D6) |
 | OpenCode | `AGENTS.md` | verify (skills support claimed) | via AGENTS.md | verify | plugins | `opencode.json` | npm plugins | OPTIONAL adapter (disabled) |
 | Kilo Code | `AGENTS.md` (verify) | verify | verify | verify | verify | verify | verify | OPTIONAL adapter (disabled) |
````

### C25. `readme.md` baseline decisions: hosts

`readme.md`, line 49. Current text:

````text
| Hosts | Claude Code + Codex; Cursor, OpenCode and Kilo adapters stay disabled until verified by ADR |
````

Proposed change:

````diff
--- a/readme.md
+++ b/readme.md
@@ -47,5 +47,5 @@
 | Identity | Hybrid: template + workflow + kernel + agent ecosystem |
 | Modules | 30 kernel modules in 1.0; 13 core modules are always on (K01–K07, K13, K14, K18, K19, K20, K25); the other 17 are enabled only when a requirement justifies them |
-| Hosts | Claude Code + Codex; Cursor, OpenCode and Kilo adapters stay disabled until verified by ADR |
+| Hosts | Claude Code + Codex; Grok Build (formerly Cursor), OpenCode and Kilo adapters stay disabled until verified by ADR |
 | Stack | Node 24 LTS (Node 26 in the CI matrix), TypeScript 6.0, Nx ≥ 23.2, pnpm, NestJS 12 (ESM), Angular 22, Expo SDK 58, TypeORM 1.x, PostgreSQL 18, Valkey + BullMQ, Zod as the contract source |
 | Edge | Caddy by default, with an Nginx adapter |
````

## 3. Impact

- Requirements: FR-167 and IR-03 text (no behavior change: the adapter stays disabled until AK3 + ADR, D-12). BRS STK-05, BR-11, AS-02, RK-03 wording.
- Identifiers: catalog tool ID becomes `grok-cli`; `cursor-cli` stays as an alias so `catalogs/tooling/cli-tools.yaml` (AK3, T4.4) and any search for the old ID still resolve. The backlog label becomes `agent:grok`. The optional adapter file becomes `tooling/agents/run-grok-task.sh` (not built; disabled).
- Plan: no task changes. The AK3 ADR for Grok Build (GAP-025: no plan task exists yet) must record the official rename source.
- Decision vocabulary: the citation rule (C13) removes the D-identifier ambiguity without renumbering design stages or decisions.
- Files: `AK-CORE.md`, `AK-CORE-SRS.md`, `AK-CORE-BRS.md`, `AK-CORE-TRD.md`, `AK-CORE-CATALOG.md`, `readme.md`. `AGENTS.md` and `CLAUDE.md` already use the new name.
- Effort: under 1 hour.

## 4. Risk and rollback

- Risk: the rename date or CLI name is wrong (both ASSUMPTION; the rename itself is PARTIALLY_VERIFIED). Mitigation: every statement carries its label; the adapter stays disabled; the AK3 ADR must cite an official source and correct the text if needed. Nothing executes against the `grok` CLI before then.
- Risk: readers search for "Cursor". Mitigation: every renamed place keeps "formerly Cursor" at least once per document, and the catalog alias `cursor-cli` stays.
- Rollback: revert the commit; text only.

## 5. Options

| Option | Consequence |
|---|---|
| **A. Rename now with "formerly Cursor", PARTIALLY_VERIFIED/ASSUMPTION labels and `cursor-cli` alias; add the D-citation rule (recommended)** | Spec matches `AGENTS.md`/`CLAUDE.md` and D-12; the unverified part is visible and bounded |
| B. Wait until an official source is found, keep "Cursor" | Two names for one host stay in the repository; agents keep reading conflicting text |
| C. Rename and drop "Cursor" completely | Loses the link to the VERIFIED acquisition fact and to existing tool knowledge; harder to audit |

D-ambiguity sub-options: (1) citation rule only **(recommended; no renumbering)**; (2) rename design stages D1–D6 to DS1–DS6 (touches Part 2.1, 14.2, 14.3, 14.8 and every "stage Dn" reference); (3) rename owner decisions D1–D9 to OD-1…OD-9 (touches Appendix C and every citation in all nine documents).

## 6. Verification

After applying:

```bash
grep -n -i "cursor" AK-CORE*.md readme.md | grep -v -i -E "formerly cursor|cursor-cli|cursor pagination|cursor-based|\`cursor\`|nextCursor|Anysphere \(Cursor\)|Cursor's parent|Cursor used|Cursor, OpenCode and 50"
# expect no output
grep -n -E "\| (FEAT-31, )?D6 \||\(D6\) \|" AK-CORE-SRS.md AK-CORE-CATALOG.md     # expect no output (bare D6 citations)
node tooling/validators/check-references.mjs --strict-ids                          # no new unresolved IDs
```

Patch check: `tooling/validators/apply-crs.sh` applies all CRs in canonical order with plain `git apply` (fix round, 2026-12-07, exit 0).
