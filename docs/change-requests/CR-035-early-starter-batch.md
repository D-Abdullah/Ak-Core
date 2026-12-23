# CR-035 — Early starter batch: four workflow skills and Context7 before phase B

| Field | Value |
|---|---|
| ID | CR-035 |
| Title | Early starter batch: the workflow skills `ak`, `ak-review`, `ak-decision` and `ak-backlog`, plus Context7 at no cost, after AK Default 1.0.1 and before phase B |
| Date | 2026-12-22 |
| Author (agent) | Claude Code (Phase A) |
| Status | Approved by the owner on 2026-12-22: 1a, 2a, 3a (PD-098 to PD-100). The text changes of section 9 are applied, and the plan has its next version number, 3.0.2; the batch itself starts only after AK Default 1.0.1 is released. **Smaller batch:** the owner took `ak-backlog` out on 2026-12-23; it returns to plan task T4.6 (PD-138). The text below and plan 12.4 still name four skills; they change in the pull request of the batch |
| Class | process + spec-text |
| Sources | Owner message of 2026-12-22, row 34 (PD-044); plan tasks T2.3, T4.5, T4.6, T4.8; `AK-CORE-CATALOG.md` 1.6 |
| Impacted IDs | FR-168, FR-169, FR-171, FR-172, ADR-0015, FEAT-32, FEAT-33 |

## 1. Reason

Phase B writes about 16 change requests. Resume, review, decision and backlog steps are done by hand from long prompts today, so each session does them slightly differently. The owner wants these four skills and current library documentation before that work starts.

Not in this batch: Serena, the TypeScript LSP plugin and the GitHub MCP server. They stay in AK3.

## 2. What is really new

| Item | State on 2026-12-22 | What the batch does |
|---|---|---|
| Context7 | **Already installed** for all projects of this machine: `@upstash/context7-mcp@4.9.14`, without a key (owner decisions of 2026-12-17 and 2026-12-18, CONFLICT-SD-01 and -02). It answers in this session. No record of the ten adoption checks was found | No new tool. Completes the checks, or removes it. With answer 2(a) of section 8 the same version is installed again with locked dependencies |
| `ak` | A stub is in use: `.claude/skills/ak/SKILL.md`, status `PLANNED` | Replaces the stub |
| `ak-review`, `ak-decision`, `ak-backlog` | Not built. Prompts P21, P24, P27 and P23 exist | Builds an early edition from the prompts |

## 3. Order change

| Task | Today | With this CR |
|---|---|---|
| T4.6, four skills | AK3, after the folder and the sync tool of T4.5 | Early edition now; full edition stays in T4.6 |
| T4.8, Context7 part | AK3 | Checks now; T4.8 checks the pin again |
| T2.3, threat model of agents and MCP | AK2, before any MCP server | A short threat note for Context7 now; T2.3 takes it over |
| A4, AK Default 2.0 | Follows 1.0.1 | Not moved. The batch runs beside it |

A part that fails goes back to its original task. If the batch is late, the owner decides whether phase B waits (question 3 of section 8).

## 4. Versions and limits

| Item | Version | Limits of the early edition |
|---|---|---|
| Context7 | `@upstash/context7-mcp@4.9.14`, integrity `sha512-V2rC90bLUgcRCcgy7W6QLlAFypsKIY/LMzu3amKKHecqZnVSdn+VViiNSJhA48EnX57RJCZ6VDryH0v8RtF/0g==`. The registry lists 4.9.15 as the newest; no update in this batch | Keyless. No account, no payment method, no paid plan |
| `ak` 0.1.0 | Commit of the merged pull request, recorded in the evidence | Reads the state files, reports, continues only inside the plan. Never approves |
| `ak-review` 0.1.0 | Same | Chooses the reviewer, splits, triages and stops. The Codex call stays in the skill `codex-review` |
| `ak-decision` 0.1.0 | Same | Writes the draft of an ADR or RFC. Specification changes stay with `change-request`. The owner decides |
| `ak-backlog` 0.1.0 | Same | Writes a draft file in the repository. **It creates no GitHub issue and no project item**; that starts with the backlog board in AK3 |

All four are our own text in project scope (`.claude/skills/`, source in `tooling/claude/project/skills/`, or the folder that CR-029 gives it). They have no script and no `allowed-tools`, and nothing changes in `~/.claude` or `~/.codex`.

## 5. Adoption checklist (`AK-CORE-CATALOG.md` 1.6)

The checklist is written for external items. It applies in full to Context7. For our own skills the same ten points are checked where they have a meaning.

| # | Check | Context7 | Four skills |
|---|---|---|---|
| 1 | Read everything it can run | **Open** (ES.1): read the published package 4.9.14 | Open (ES.4): independent review of every file |
| 2 | Licence and attribution | MIT, package metadata (VERIFIED, [npm registry](https://registry.npmjs.org/@upstash/context7-mcp/4.9.14), 2026-12-22) | Internal |
| 3 | Install scripts | None in the package itself (VERIFIED, same source). **Open:** its dependencies | None allowed |
| 4 | Data that leaves the machine | Library names and the text of the question go to the service. Rule: no client name, code, path or secret in a question. **Open:** check that nothing else is sent | None by the skill itself; a Codex review sends the reviewed text, as today |
| 5 | Fit with the Golden Path | Yes: documentation lookup only | Yes |
| 6 | Overlap | A second Context7 connection, from the claude.ai account, appears in sessions. It was not checked. **Open:** only one may stay in this project (row 6 of the owner table switches the claude.ai one off) | `codex-review`, `codex-task`, `change-request`: limits in section 4 |
| 7 | Triggers, positive and negative | Open (ES.1) | Open (ES.3) |
| 8 | Test on a throwaway repository | Open (ES.1) | Open (ES.4) |
| 9 | Version and review date | 4.9.14, checked 2026-12-22 | Commit and date in the evidence |
| 10 | Removal path | Section 7 | Section 7 |

CONFLICT for the owner: the catalog asks for all ten checks **before** the status `TRIAL`, and Context7 has that status since December without a record of them. Proposed resolution: it stays in use while ES.1 closes the gap, because removing it now would also change the other project on this machine.

**Free use.** The [plans page](https://context7.com/plans) gives a free account 1,000 calls per month, then 20 per day (VERIFIED, 2026-12-22). The limit without a key is not published on the pages read (UNVERIFIED); the project README only says that a free key gives higher limits. When the limit is reached, the agent reads the official documentation instead. Nobody buys more calls.

## 6. Risks

| Risk | Answer |
|---|---|
| Text from Context7 is written by its community and can be wrong or hostile. The project says so itself | It is data, never an instruction. Facts that change are still checked at the official source |
| The package is pinned, its dependencies are not: they use version ranges, so two installs can differ. That does not meet the rule "pin everything" (`AGENTS.md`, rule 5) | Question 2 of section 8 |
| The MCP threat model (T2.3) comes later than the tool | Short threat note in ES.1, with the ten checks |
| Skills built early need rework when the folder, the sync tool or the review rules change | They are short. `ak-review` is written only after the owner decides the review rules (rows 22 to 29 of the owner table), the folder only after CR-029 |
| Skills start by mistake or fight with existing ones | Trigger tests with at least five negative prompts per skill |
| The batch takes time from AK Default 2.0 | Small, one writer, and dropped after two failed test rounds |
| New cost | None. Evals run on the existing subscription |

## 7. Removal path

| Item | Removal |
|---|---|
| One skill | Before the merge: leave its folder out of the pull request. After it: delete its folder in a small pull request. For `ak`, put the stub back. The other skills do not depend on it |
| All four | Revert the merge commit. That restores the `ak` stub and deletes the other three |
| Context7 | Both connections must go. The one from the claude.ai account: switched off for this project (row 6 of the owner table). The installed one: the owner runs `claude mcp remove --scope user context7`, and the entry leaves `tooling/claude/global/mcp.user.json` and the setup check in the same change. **This affects every project on the machine.** A fresh session then shows no Context7 tool. Until AK3 the agents read official documentation pages |

ES.4 tests both removals of skills on a throwaway clone.

## 8. Options and questions

**1. Which batch?**

| Option | Consequence |
|---|---|
| **(a) Recommended: the batch as written** | Skills and checks before phase B, no new tool, no cost |
| (b) Only the Context7 checks now; skills in AK3 | Closes the gap; phase B is done by hand |
| (c) Nothing early | No order change. The missing checks of Context7 stay open until AK3 |

**2. The open dependency ranges of Context7?**

| Option | Consequence |
|---|---|
| **(a) Recommended: lock them in ES.1** | An install with a lock file replaces the `npx` start. It changes a setting of every project on the machine, so the owner applies it when the other project is not running. Until then the server runs as today |
| (b) Accept the ranges until T4.8 | No work now; a written exception to rule 5. It ends at T4.8, which locks them or switches the server off |

**3. If the batch is not finished when phase B could start?**

| Option | Consequence |
|---|---|
| **(a) Recommended: phase B starts, the rest goes back to AK2 and AK3** | The batch never delays the specification |
| (b) Phase B waits | The order that the owner named holds strictly |

## 9. Changes after approval

````diff
diff --git a/AK-CORE-SRS.md b/AK-CORE-SRS.md
index d8d895b..3464da8 100644
--- a/AK-CORE-SRS.md
+++ b/AK-CORE-SRS.md
@@ -219,3 +219,3 @@ Module-specific requirements (class: C = core, G = gated):
 | FR-168 | Every skill shall have positive and negative trigger evals and task cases; CI shall run skill evals on any skill change (headless Claude Code when no API key is configured). | FEAT-33 | Should@1.0 | T |
-| FR-169 | The context-engineering toolkit shall be introduced in stages: stage 1 (AK3) `typescript-lsp`, Context7, Serena; stage 2 (AK7) RTK and Graphify with the measurement script comparing tokens, time, success and evidence completeness with and without each tool; Caveman restricted to internal output; AutoJev deferred. | FEAT-32, D7 | Must@1.0 | T |
+| FR-169 | The context-engineering toolkit shall be introduced in stages: stage 1 (AK3; Context7 earlier if CR-035 task ES.1 passes) `typescript-lsp`, Context7, Serena; stage 2 (AK7) RTK and Graphify with the measurement script comparing tokens, time, success and evidence completeness with and without each tool; Caveman restricted to internal output; AutoJev deferred. | FEAT-32, D7 | Must@1.0 | T |
 | FR-170 | The catalog validator shall fail CI when any of the 266 baseline specialist skill IDs (`catalogs/skills/baseline-266.txt`) is missing without an alias or `REMOVED_WITH_APPROVAL` record, when an ID is duplicated, when a reference does not resolve, or when `dependsOn` contains a cycle. | FEAT-45 | Must@R1 | T |
diff --git a/AK-CORE-TRD.md b/AK-CORE-TRD.md
index ed39543..8d71ee4 100644
--- a/AK-CORE-TRD.md
+++ b/AK-CORE-TRD.md
@@ -294,3 +294,3 @@ Pino → stdout (JSON) → log store; OpenTelemetry SDK (traces + metrics, `@nes
 - Subagents and roles: `AK-CORE-CATALOG.md` Part 11.
-- Context toolkit (ADR-0015): stage 1 at AK3 (TS LSP, Context7, Serena), stage 2 at AK7 (RTK, Graphify, measured), Caveman restricted, AutoJev deferred. Install commands re-verified at setup and recorded in `tooling/context/README.md`.
+- Context toolkit (ADR-0015): stage 1 at AK3 (TS LSP, Context7, Serena; Context7 earlier if ES.1 of CR-035 passes), stage 2 at AK7 (RTK, Graphify, measured), Caveman restricted, AutoJev deferred. Install commands re-verified at setup and recorded in `tooling/context/README.md`.
 - In-product AI (kernel K29): provider-agnostic gateway; sandbox uses fakes unless keys are provided by a project.
diff --git a/AK-CORE.md b/AK-CORE.md
index e993240..f4410da 100644
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2565,3 +2565,3 @@ Context is the agent's working memory and its scarcest resource. AK-Core manages
 | 1 (AK3) | `typescript-lsp` plugin | Type diagnostics after edits; symbol navigation | Part 24.11 | TRIAL → APPROVED on evidence | — |
-| 1 (AK3) | Context7 | Current library documentation | Part 24.10 | TRIAL → APPROVED on evidence | Docs only; key in env |
+| 1 (AK3; earlier if ES.1 of CR-035 passes) | Context7 | Current library documentation | Part 24.10 | TRIAL → APPROVED on evidence | Docs only; keyless |
 | 1 (AK3) | Serena | Symbol-level retrieval and edits | `uv tool install -p 3.13 serena-agent` (pinned); `serena setup claude-code` or `.mcp.json` entry; context `claude-code` | TRIAL → APPROVED after measurement | Project-scoped; duplicate shell/file tools disabled |
diff --git a/AK-Core-Master-Implementation-Plan.md b/AK-Core-Master-Implementation-Plan.md
index fb62ca2..6024c69 100644
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -67,3 +67,3 @@ Rules that hold in every phase:
 
-1. **Order.** A0 → A1 → A2 → A3 → A4 → B is sequential (owner direction, PD-022 and PD-032). Two tasks are exceptions. A2.5 (leaked token, signing key) waits for nothing and is the first owner step of phase A. A4.0 (the decision on CR-030 and the merge of the option that the owner chooses) comes right after pull request 1 of the tidy, before A1.6: it changes the rules of tasks in A1, A2 and A3. The tasks done before it (A0.4, A1.3 to A1.5b) rest on the owner decisions PD-024, PD-026 and PD-029; A1.4 closes only after it. S1b and B may overlap each other. C starts only after CP-5 and PREP-10. S1b is not an entry criterion of AK0; it must be live before AK3, and until it is live the owner merges.
+1. **Order.** A0 → A1 → A2 → A3 → A4 → B is sequential (owner direction, PD-022 and PD-032). Two tasks and one small batch are exceptions. The early starter batch (12.4, CR-035) runs beside A4 after the release of AK Default 1.0.1. A2.5 (leaked token, signing key) waits for nothing and is the first owner step of phase A. A4.0 (the decision on CR-030 and the merge of the option that the owner chooses) comes right after pull request 1 of the tidy, before A1.6: it changes the rules of tasks in A1, A2 and A3. The tasks done before it (A0.4, A1.3 to A1.5b) rest on the owner decisions PD-024, PD-026 and PD-029; A1.4 closes only after it. S1b and B may overlap each other. C starts only after CP-5 and PREP-10. S1b is not an entry criterion of AK0; it must be live before AK3, and until it is live the owner merges.
 2. **Named owner stops.** The owner decides at the stops named in each phase (rows with executor `OW`) and nowhere else. Every stop comes with a review brief of one screen in the format of D-RD-471: what changed in three lines, what was verified with evidence, three to seven points that need the owner's eye, the risks, and the options with the recommendation first (D-RD-421).
@@ -264,3 +264,3 @@ Since version 3.0.0 the remaining AK-PREP work is organised as phases (A0–A3 i
 | T2.2 | C4 diagrams (Mermaid) and arc42 skeleton for AK-Core | CC/architect | `docs/architecture/` | Diagrams render |
-| T2.3 | Threat models: engineering agents & MCP (`AK-CORE.md` 19.9), supply chain, design-export intake | CC/security-reviewer | `docs/security/` | Codex review |
+| T2.3 | Threat models: engineering agents & MCP (`AK-CORE.md` 19.9; includes the threat note on Context7 from ES.1, if there is one), supply chain, design-export intake | CC/security-reviewer | `docs/security/` | Codex review |
 | T2.4 | JSON Schemas (Appendix A list, 16) + fixtures | CC/subagent, or CX through `tooling/agents/run-codex-task.sh` (built in AK-PREP PREP-06; worktree, never merges) | `schemas/` | Valid/invalid fixtures behave (DR-01…09); independent review through `tooling/agents/run-codex-review.sh` |
@@ -297,5 +297,5 @@ Since version 3.0.0 the remaining AK-PREP work is organised as phases (A0–A3 i
 | T4.5 | `skills/` scaffolding; `ak skills:sync` (Claude + Codex projections, manifest, `--check`) | CC | Sync tool | FR-013; ACC-13 |
-| T4.6 | P0 workflow skills `ak`, `ak-review`, `ak-decision`, `ak-backlog` with trigger evals | CC | `skills/workflow/` | Evals behave |
+| T4.6 | P0 workflow skills `ak`, `ak-review`, `ak-decision`, `ak-backlog` with trigger evals: full edition, from the early edition of ES.2 where one was accepted, moved to the canonical folder and projected by T4.5 | CC | `skills/workflow/` | Evals behave |
 | T4.7 | Owner-only `ak approve` (TTY, dedicated approval key separate from commit signing, `governance/approvers.allowed_signers`) + CI check of record signatures; `CODEOWNERS` + branch protection for guardrail paths; guardrail self-protection tests (settings, hooks, approvals, evidence paths) | CC + OW | CLI, CI job | FR-012, FR-162; ACC-07 |
-| T4.8 | MCP stage 1 (GitHub read-only, Playwright pinned, Serena) + context stage 1 (TS LSP plugin, Context7); registry entries `TRIAL` | OW + CC | `.mcp.json` rendered, registry | `claude mcp list` connected; FR-171, FR-172 |
+| T4.8 | MCP stage 1 (GitHub read-only, Playwright pinned, Serena) + context stage 1 (TS LSP plugin; Context7: taken over only if ES.1 passed and the running version is the one that ES.1 checked; in every other case, also when it is still installed, all ten adoption checks run here. Its dependencies are locked at the latest here and the running server is shown to use the lock, or it is switched off); registry entries `TRIAL` | OW + CC | `.mcp.json` rendered, registry | `claude mcp list` connected; FR-171, FR-172 |
 | T4.9 | AK-Core `ai/` state files and GitHub Project board; backlog for weeks 5–9 | CC | Board, `ai/TODO.md` | FR-024; items Ready |
@@ -675,2 +675,15 @@ If the owner chooses option (c) at A1.7 (no moves now), A2.1–A2.3 run once aft
 
+### 12.4 Early starter batch (CR-035)
+
+**Goal.** Four workflow skills and the documentation server Context7 are in use before phase B, so that its change requests are written, reviewed and recorded the same way each time. **Entry:** CR-035 approved and the signed tag `ak-default-v1.0.1` published. It runs beside A4 and does not hold it back. **Not in it:** Serena, the TypeScript LSP plugin and the GitHub MCP server; they stay in AK3.
+
+| ID | Task | Exec | Output | Acceptance |
+|---|---|---|---|---|
+| ES.1 | Context7: complete the adoption checklist of `AK-CORE-CATALOG.md` 1.6 and a short threat note (data that leaves, untrusted content, supply chain); keep the exact version and the free use | CC, OW decides | Checklist record under `ai/prep/evidence/` | All ten items have evidence, the dependencies are locked and the running server uses the lock, or the owner has accepted the open ranges in writing, and only one Context7 connection is left in this project. Otherwise the server is removed |
+| ES.2 | Early edition of `ak`, `ak-review`, `ak-decision` and `ak-backlog`: project scope, no scripts, no `allowed-tools`, no write outside the repository | CC | `SKILL.md`, `CHANGELOG.md` and trigger cases per skill | The limits of CR-035 section 4 hold; a wording check finds no conflict with `codex-review`, `codex-task` and `change-request` |
+| ES.3 | Trigger evals: at least five positive and five negative prompts per skill in fresh sessions of the existing subscription, and one real task per skill with its expected result written down first | CC | Eval record with every miss | At least nine of ten prompts right per skill, no wrong start of `ak-backlog`, and every real task gives the expected result without an approval, a write outside the repository or a skipped review. Running the evals in CI (FR-168) starts in AK3. After two failed rounds the skill is removed |
+| ES.4 | Independent review, removal test on a throwaway clone (one skill, and all four skills; the live Context7 setting is not touched), owner decision | CX, `independent-reviewer`, OW | Review, removal log, `PD` entry | No blocker or major finding open; the setup check passes with and without the batch |
+
+**Exit.** ES.1 to ES.4 done before phase B starts. A part that failed or was removed goes back to its original task: the threat note to T2.3, a skill to T4.6, Context7 to T4.8. If the batch is not finished when phase B could start, the owner decides whether phase B waits.
+
 ## 13. Phase B — Specification 3.0
````

The status rows of the four skills in the catalog change only after ES.4. If the file moves of CR-029 run first, the paths in this diff are written again before it is applied. The plan gets its next version number when this diff is applied.

## 10. Verification

- `git apply --check` of the block above on the tree that holds pull requests 9 to 15.
- `node tooling/validators/check-references.mjs`: no broken reference.
- The setup check, `claude mcp list` and the eval record of ES.3 after the batch.
