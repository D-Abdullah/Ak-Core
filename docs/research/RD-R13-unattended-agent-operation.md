# RD-R13 — Running coding agents unattended at maximum speed and quality

- **Date:** 2026-12-18
- **Status:** `RESEARCH (non-normative)`
- **ID prefix:** `RD-AGO-###` (80 items)
- **Scope:** The positive design of a multi-hour to multi-day autonomous build with Claude Code (orchestrator) and OpenAI Codex (independent reviewer and isolated implementer): verified platform settings, harness patterns, parallelism, orchestration, speed levers, quality levers, stop rules, budgets, recovery and field evidence. Round 1 (RD-R4, RD-R5) catalogued the problems. This file does not repeat them. It records what to build so that those problems do not occur.
- **Relation to existing decisions:** builds on `docs/research/AK-CORE-RD.md` D-RD-031 (caps), D-RD-037 (feature ledger), AIC-001…006 (unattended run contract) and CR-SD-09. Where an item only confirms one of those, the item says so.

## Method

1. Queries were planned first, then run. Official documentation was read before practitioner reports.
2. Each item separates the **source claim** (what the page says) from the **design inference** (what AK-Core should do with it). Inferences are marked as such.
3. Confidence labels: `VERIFIED` = the source was opened in this pass and supports the claim. `PARTIALLY_VERIFIED` = only the search-result title and URL were seen, or the source supports part of the claim; details then come from the author's own knowledge. `UNVERIFIED` = own knowledge, no source opened.

## Limitations (stated honestly)

- **Web budget used:** 17 of 18 `WebSearch` calls and 8 of 8 `WebFetch` calls. One fetch was consumed by a cross-host redirect (developers.openai.com → learn.chatgpt.com). One fetch returned only a landing page (the Codex long-running-work whitepaper is a PDF that was not opened).
- **Search results carried titles and URLs only, no snippets.** A source seen only in search results is therefore never better than `PARTIALLY_VERIFIED`.
- **Documentation lookups outside the web budget:** 8 Context7 documentation queries and 3 library-ID lookups (Claude Code docs, Codex source, Nx docs), as the repository's tool routing prescribes for library documentation. They are marked **C** in the source list.
- **Read partially:** the Claude Code permission-modes page is 120,000 characters; the first 100,000 were read.
- **Not verified in this pass:** plan-specific usage-limit numbers (Pro, Max, Team); the exact terms for using the Agent SDK or `claude -p` on a subscription plan; fast-mode pricing; the `--max-turns` flag (cited by round 1, not seen again here); daily run caps for cloud scheduled tasks; the Claude Code agent-teams and dynamic-workflows pages; Codex cloud tasks and automations; the content of the Codex whitepaper PDF.
- **Version numbers** (for example "v2.1.302") are quoted from the vendor pages as read on 2026-12-18. They move quickly. Every one must be re-checked when the launcher is built.
- **Untrusted content:** the Claude Code docs pages start with an `agent:` front-matter block that tells agents to use a site search endpoint. It was treated as data and not followed. No hostile instruction was found.

## Source keys

| Key | Source | Date | How seen |
|---|---|---|---|
| S1 | Claude Code docs, "Permission modes" — https://code.claude.com/docs/en/permission-modes.md | living doc, read 2026-12-18 | Fetched (first 100K chars) |
| S2 | Claude Code docs, "Run Claude Code programmatically" — https://code.claude.com/docs/en/headless.md | living doc, read 2026-12-18 | Fetched (full) |
| S3 | Anthropic Engineering, "Harness design for long-running apps" — https://anthropic.com/engineering/harness-design-long-running-apps | 2026-03-24 | Fetched |
| S4 | OpenAI Codex docs, "Agent approvals & security" — https://learn.chatgpt.com/docs/agent-approvals-security.md | living doc, read 2026-12-18 | Fetched |
| S5 | OpenAI, "Harness engineering: leveraging Codex in an agent-first world" — https://openai.com/index/harness-engineering/ | 2026-02-11 | Fetched |
| S6 | Very Good Ventures, "How to run a fleet of AI coding agents unattended" — https://verygood.ventures/blog/building-with-an-agent-fleet/ | 2026-12-01 | Fetched |
| S7 | OpenAI, "Codex-maxxing: long-running work" (landing page of a whitepaper) — https://openai.com/index/codex-maxxing-long-running-work/ | 2026-06-22 | Fetched (landing page only) |
| S8 | Claude Code docs, settings reference (sandbox keys) — https://code.claude.com/docs/en/settings-reference | living doc | **C** |
| S9 | Claude Code docs, worktrees / CLI reference / subagents / file checkpointing — https://code.claude.com/docs/en/worktrees , https://code.claude.com/docs/en/cli-reference , https://code.claude.com/docs/en/sub-agents , https://code.claude.com/docs/en/agent-sdk/file-checkpointing | living docs | **C** |
| S10 | Codex source, `codex-rs/exec/src/cli.rs`, `sdk/typescript/src/exec.ts`, `codex-rs/exec/tests/suite/agents_md.rs` — https://github.com/openai/codex | main branch, read 2026-12-18 | **C** |
| S11 | Claude Code docs, errors and environment variables — https://code.claude.com/docs/en/errors , https://code.claude.com/docs/en/env-vars | living docs | **C** |
| S12 | Claude Code docs, scheduling and cloud — https://code.claude.com/docs/en/desktop-scheduled-tasks , https://code.claude.com/docs/en/common-workflows , https://code.claude.com/docs/en/claude-code-on-the-web , https://code.claude.com/docs/en/scheduled-tasks , https://code.claude.com/docs/en/routines.md | living docs | **C** |
| S13 | Nx docs, AI setup / bring your own compute / sandbox sockets — https://nx.dev/docs/getting-started/ai-setup , https://nx.dev/docs/kb/bring-your-own-compute , https://nx.dev/docs/kb/nx-sandbox-unix-sockets | living docs | **C** |
| S14 | Claude Code docs, model configuration and cache TTL — https://code.claude.com/docs/en/model-config , https://code.claude.com/docs/en/claude-apps-gateway-config , https://code.claude.com/docs/en/microsoft-foundry | living docs | **C** |
| S15 | Claude Code docs, hooks reference and guide — https://code.claude.com/docs/en/hooks , https://code.claude.com/docs/en/hooks-guide | living docs | **C** |
| S16 | Anthropic Engineering, "Effective harnesses for long-running agents" — https://anthropic.com/engineering/effective-harnesses-for-long-running-agents | 2025-11 (older) | Title only |
| S17 | Anthropic Engineering, "Building a C compiler with a team of parallel Claudes" — https://anthropic.com/engineering/building-c-compiler ; The Register title — https://www.theregister.com/2026/02/09/claude_opus_46_compiler/ | 2026-02 | Title only |
| S18 | Cursor, "Scaling long-running autonomous coding" — https://cursor.com/blog/scaling-agents | 2026-01 | Title only |
| S19 | Anthropic Engineering, "Demystifying evals for AI agents" — https://anthropic.com/engineering/demystifying-evals-for-ai-agents | 2026-01 | Title only |
| S20 | Merge-queue reports — https://mergify.com/blog/merge-queues-and-ai-coding-agents ; https://tianpan.co/blog/2026-07-02-the-merge-queue-is-the-new-bottleneck ; https://thenewstack.io/merge-gate-coding-agents/ | 2026 | Title only |
| S21 | Anthropic support, "Use the Claude Agent SDK with your Claude plan" — https://support.claude.com/en/articles/15036540-use-the-claude-agent-sdk-with-your-claude-plan ; "About Claude's Max plan usage" — https://support.claude.com/en/articles/11014257-about-claude-s-max-plan-usage | undated | Title only |
| S22 | OpenAI Developers, "Run long horizon tasks with Codex" — https://developers.openai.com/blog/run-long-horizon-tasks-with-codex | 2026 | Title only |
| S23 | DEV, "Running multiple Claude Code agents in parallel: what worktrees cannot see" — https://dev.to/naw103/running-multiple-claude-code-agents-in-parallel-what-worktrees-cannot-see-4le7 | 2026 | Title only |
| S24 | Ralph loop — https://claude.com/plugins/ralph-loop ; https://www.dreamhost.com/blog/ralph-wiggum/ | 2026 | Title only |
| S25 | Nx blog, "Autonomous AI workflows with Nx" — https://nx.dev/blog/autonomous-ai-workflows-with-nx ; self-healing CI docs — https://nx.dev/docs/features/ci-features/self-healing-ci.md | 2025–2026 | Title only |

---

## 1. Catalog

### A. Claude Code: settings that make an unattended run possible

#### RD-AGO-001 — The documented unattended profile is `auto` plus `--permission-prompts none`
- **Practice:** The docs give this exact form for a job nobody watches: `claude -p "<task>" --permission-mode auto --permission-prompts none`. The classifier reviews each action. Anything that would still prompt is denied, Claude is told nobody can approve it and not to retry, and the run continues. The flag needs v2.1.259 or later and lasts one run; `permissions.denyInsteadOfPrompting: true` in user or managed settings makes it permanent.
- **Why it matters:** Without it, a run with a permission host waits forever on the first prompt. The owner's goal of "no permission prompts inside agreed limits" maps to this flag, not to bypass mode.
- **Remedy (2026):** Launch every unattended run with both flags. Read `permission_denials` from the final JSON result.
- **AK-Core:** `run-unattended.sh` hard-codes the pair and refuses to start if the installed version is below the pinned minimum. Denials go into the run report.
- **Source:** S2 · VERIFIED

#### RD-AGO-002 — Always pass the permission mode explicitly; the built-in default differs per surface and version
- **Practice:** Per the docs: interactive terminal and VS Code sessions start in `auto` from v2.1.283. `claude -p` and the Agent SDK start in Manual (`default`) from v2.1.302 when nothing sets a mode. `auto` and `bypassPermissions` written in the project `.claude/settings.json` are ignored; other values are honored in terminal sessions. VS Code never reads project settings for the starting mode. The desktop app remembers the mode per folder and that outranks the project value.
- **Why it matters:** A launcher that relies on defaults behaves differently after an update. This also answers CONFLICT-RD-04 in `AK-CORE-RD.md`: the docs do say new interactive sessions start in auto; a project pin of `default` wins in the terminal but not in VS Code or desktop.
- **Remedy (2026):** Mode comes from the launcher flag for unattended runs and from user or managed settings for interactive work.
- **AK-Core:** `ak doctor` prints the effective mode for terminal, `-p` and VS Code, and fails when it differs from the documented baseline. Update AK-CORE.md 24.8 with the verified precedence.
- **Source:** S1 · VERIFIED

#### RD-AGO-003 — Give auto mode exact-command allow rules through fixed gate scripts
- **Practice:** On entering auto mode Claude Code drops broad allow rules: `Bash(*)`, wildcarded interpreters, `Bash(timeout *)`, package-manager run commands, `Agent` and `Monitor` rules. Narrow rules such as `Bash(npm test)` stay. A bare `Bash` in `--allowedTools` is dropped the same way.
- **Why it matters:** Allow rules resolve immediately, before the classifier. Exact rules remove a classifier round-trip from the hottest commands of the loop.
- **Remedy (2026):** Design inference: expose each gate as one script with a fixed name and no free arguments (`tooling/gates/verify-fast.sh`, `verify-full.sh`, `db-reset-local.sh`) and allow exactly those.
- **AK-Core:** Generate the allow list from the gate registry. `ak doctor` flags any allow rule that auto mode would drop.
- **Source:** S1, S2 · VERIFIED (rule dropping); design inference for the script pattern

#### RD-AGO-004 — Treat repeated denials as a stop signal
- **Practice:** Interactive auto mode pauses after 3 blocks in a row or 20 in total. A `-p` run with no permission host keeps going past those thresholds. With `denyInsteadOfPrompting`, the turn ends after 20 consecutive blocked or refused calls. If the review server gives no verdict the action is denied; after 10 consecutive no-verdict responses the turn can stop.
- **Why it matters:** A headless run can spend its budget retrying what will never be approved.
- **Remedy (2026):** The supervisor counts `permission_denied` events in the `stream-json` output and ends the task as a blocker above a small threshold.
- **AK-Core:** Blocker class `PERMISSION_WALL` with the denied action and the policy name returned by the classifier (for example `[Destructive or Unwanted Actions]`). Threshold is a pinned cap next to the D-RD-031 caps.
- **Source:** S1, S2 · VERIFIED

#### RD-AGO-005 — Run boundaries are deny rules, never chat sentences
- **Practice:** The docs state that boundaries given in conversation ("don't push") are re-read from the transcript and can be lost when the context is compacted, and recommend a deny rule instead. A chat approval covers one named action only.
- **Why it matters:** A multi-hour run compacts several times. A limit that lives only in the prompt silently expires.
- **Remedy (2026):** Every limit of the run contract becomes a deny rule or a `PreToolUse` hook.
- **AK-Core:** The launcher compiles the run contract (allowed paths, branches, hosts) into a `--settings` file with deny rules. Phase prompts carry no safety-relevant limits.
- **Source:** S1 · VERIFIED

#### RD-AGO-006 — Auto mode's defaults are close to the AK red lines but not identical
- **Practice:** Blocked by default: `curl | bash`, production deploys and migrations, force push, `git reset --hard`, `git clean -fd`, `git stash drop`, merging unapproved PRs, disabling CI checks, printing live credentials, `terraform destroy`, agent loops with `--dangerously-skip-permissions`. Allowed by default: local file work, installing lock-file dependencies, **reading `.env` and sending credentials to their matching API**, read-only HTTP, **pushing to any branch of the current repository**, creating PRs. Trusted destinations are listed in `autoMode.environment`; standing approvals in `autoMode.allow`.
- **Why it matters:** Two AK red lines (never read `.env*`, never push to `main`) are not covered by the classifier defaults.
- **Remedy (2026):** Keep the AK deny rules and guard hooks as the primary control; the classifier is a second layer.
- **AK-Core:** A table in AK-CORE.md 24 mapping each red line to "deny rule / hook / classifier default / branch protection", with a test per row.
- **Source:** S1 · VERIFIED

#### RD-AGO-007 — In auto mode, restrict subagents through tool lists, not `permissionMode`
- **Practice:** Subagents are checked at spawn (task description), during the run and on completion (the report is reviewed and can be delivered with a security warning). The `permissionMode` field in subagent frontmatter is ignored in auto mode.
- **Why it matters:** A reviewer defined as read-only through `permissionMode` is not read-only in an auto-mode run.
- **Remedy (2026):** Reviewers and explorers get a `tools:` list without edit tools.
- **AK-Core:** `catalogs/agents/subagents.yaml` validation: every reviewer role has an explicit tool list; `permissionMode` is not accepted as the control.
- **Source:** S1 · VERIFIED

#### RD-AGO-008 — Use `dontAsk` with an exact allowlist for mechanical steps; do not use bypass mode
- **Practice:** `dontAsk` denies everything that would prompt and runs only reads and pre-approved tools. The docs' CI example is `claude -p "run the test suite" --permission-mode dontAsk --allowedTools "Bash(npm test)" "Read"`. `bypassPermissions` is meant only for isolated containers, is refused as root, and is not offered in cloud sessions.
- **Why it matters:** Gate runners, summarizers and evidence collectors need no judgment and should have no latitude.
- **Remedy (2026):** Two launch profiles: `build` (auto + no prompts) and `mechanic` (dontAsk + exact allowlist). No profile uses bypass.
- **AK-Core:** Profiles are files under `tooling/agents/profiles/`; the profile name is recorded in the run ledger.
- **Source:** S1, S2 · VERIFIED

#### RD-AGO-009 — Sandbox block for the build profile
- **Practice:** Settings keys: `sandbox.enabled`, `sandbox.autoAllowBashIfSandboxed` (default `false` since v2.1.324), `sandbox.allowUnsandboxedCommands: false` (strict mode, managed settings), `sandbox.filesystem.allowWrite` / `denyRead`, `sandbox.network.allowedDomains` / `deniedDomains` / `allowLocalBinding`, `sandbox.excludedCommands`. Since v2.1.341 the sandbox hides common credential locations by default. In an unattended run an unsandboxed retry that needs approval is denied.
- **Why it matters:** Sandboxed commands can run without prompts, and the network list is the egress allowlist that AIC-006 asks for at the process level.
- **Remedy (2026):** Enable the sandbox inside the container as a second layer: allowed domains = package registry, git host, model API; `allowLocalBinding: true` for the local API, PostgreSQL and Valkey.
- **AK-Core:** Template the block. `ak doctor --live` proves that a write outside the workspace and a request to an unlisted host both fail.
- **Source:** S8, S2 · VERIFIED

#### RD-AGO-010 — Nx needs socket paths allowlisted inside the sandbox
- **Practice:** Nx documents the entries for Claude Code's sandbox: `allowRead` and `allowWrite` for `/tmp/.nx` and `~/.nx`, and `network.allowUnixSockets` for the same roots. Wildcards do not work. `nx configure-ai-agents` generates the file, the Nx MCP server entry, agent instruction files and skills.
- **Why it matters:** Without it the Nx daemon and plugin workers fail inside the sandbox and the agent "fixes" the build in the wrong place.
- **Remedy (2026):** Ship the entries in the template; do not let the agent discover them.
- **AK-Core:** Add to the committed sandbox block. Decide by ADR whether `nx configure-ai-agents` output is adopted or only used as reference (it writes instruction files that AK-Core governs itself).
- **Source:** S13 · VERIFIED

#### RD-AGO-011 — Never run governed work in `--bare` mode, and watch for it becoming the default
- **Practice:** `--bare` skips hooks, skills, custom commands, subagents, MCP servers, auto memory and `CLAUDE.md`, disables background tasks, and does not use the subscription login (it needs `ANTHROPIC_API_KEY` or an `apiKeyHelper`). Hooks do not run in bare mode even when passed with `--settings`. The docs call it the recommended mode for scripted calls that need no hooks and say it will become the default for `-p` in a future release.
- **Why it matters:** AK-Core's guards are hooks. The day bare becomes the default, an unpinned launcher would run with no guards and no project instructions.
- **Remedy (2026):** Pin the Claude Code version. Use bare only for stateless helper calls (summaries, classification) on API billing.
- **AK-Core:** `ak doctor --live` sends a probe that a guard hook must block; the launcher aborts if the probe passes. Release notes are checked for the bare default at every version bump.
- **Source:** S2 · VERIFIED

#### RD-AGO-012 — A non-bare `-p` run executes project hooks and MCP servers without a trust dialog
- **Practice:** The docs warn that `claude -p` runs the hooks in a project's `.claude/settings.json` and connects the servers in `.mcp.json` even in a folder that was never trusted, with no dialog.
- **Why it matters:** Headless runs in a repository received from a client or a third party execute that repository's hooks.
- **Remedy (2026):** Unattended runs only in repositories generated from AK-Core or reviewed first; brownfield intake runs in a throwaway container with no credentials.
- **AK-Core:** Brownfield onboarding step: review `.claude/`, `.mcp.json`, `.codex/` and `AGENTS*.md` before the first headless run.
- **Source:** S2 · VERIFIED

#### RD-AGO-013 — Build the run ledger from the structured result
- **Practice:** `--output-format json` returns `result`, `session_id`, `total_cost_usd`, a per-model cost breakdown, `is_error` and `permission_denials`. When an API error ends the run, `is_error` is `true` while `subtype` is still `"success"`. `--json-schema` adds a validated `structured_output` field (absent if the model declined). Costs are client-side estimates. `--resume <session_id>` works from any directory; `--continue` reports the accumulated cost.
- **Why it matters:** Exit code and prose are not enough to decide the next step.
- **Remedy (2026):** One JSON record per task: session ID, cost, denials, error flag, structured verdict.
- **AK-Core:** `ai/runs/<run-id>/<task-id>.json` written by the launcher (not by the agent). Task reports use a JSON schema: status, commits, gate output, open issues, surprises.
- **Source:** S2 · VERIFIED

#### RD-AGO-014 — Preflight from the `system/init` event
- **Practice:** In `stream-json` output the first event lists model, tools, `mcp_servers` with status, `mcp_server_errors`, `plugins` and `plugin_errors`. An invalid MCP entry is skipped and the run still exits cleanly. With `--mcp-config`, Claude Code waits up to `MCP_TIMEOUT` (30 s) for pending servers.
- **Why it matters:** A run that starts without the Playwright or Context7 server will "verify" the UI without a browser.
- **Remedy (2026):** Fail the run in the first second if a required server or plugin is missing.
- **AK-Core:** Each profile lists required MCP servers; the launcher checks them against `system/init`.
- **Source:** S2 · VERIFIED

#### RD-AGO-015 — Set timeouts above the longest gate and never trust exit code 0 alone
- **Practice:** After the last turn a `-p` run waits for background work, by default at most 10 idle minutes (`CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS`). When a subagent's long command moves to the background at its timeout, the run can exit with code 0 before the command finishes. `BASH_DEFAULT_TIMEOUT_MS` raises the command timeout. Reaching `--max-budget-usd` stops remaining background work.
- **Why it matters:** An end-to-end suite that takes 15 minutes can be cut off while the run reports success.
- **Remedy (2026):** Timeouts derived from measured gate durations; completion is decided by the gate evidence file, not by the exit code.
- **AK-Core:** The launcher sets both variables from the gate registry. The integrator re-runs the gate itself before accepting a task.
- **Source:** S2 · VERIFIED

#### RD-AGO-016 — Stop with SIGINT first; resume with the interrupted-turn switch
- **Practice:** SIGTERM ends a `-p` run with exit code 143, leaves the turn unfinished, kills running Bash process trees and still runs `SessionEnd` hooks. SIGINT (or the SDK's `interrupt()`) ends the turn cleanly. On resume the interrupted turn is left as it is unless `CLAUDE_CODE_RESUME_INTERRUPTED_TURN=1` is set.
- **Why it matters:** Caps, limits and machine restarts all stop runs. The stop path decides how much is lost.
- **Remedy (2026):** Supervisor order: SIGINT, grace period, SIGTERM. A `SessionEnd` hook writes the handoff. Resume by session ID with the switch set.
- **AK-Core:** Implements RD-AIW-032 ("exit without a handoff") with the documented mechanism; add the sequence to AK-CORE.md 25 recovery.
- **Source:** S2 · VERIFIED

#### RD-AGO-017 — The Stop hook is the definition-of-done gate, within its cap
- **Practice:** A Stop hook that returns `decision: "block"` with a reason makes Claude continue. Claude Code allows 8 consecutive continuations, then ends the turn; the counter resets whenever Claude calls a tool; `CLAUDE_CODE_STOP_HOOK_BLOCK_CAP` raises it. The input carries `stop_hook_active`, `last_assistant_message`, `background_tasks` and `session_crons`, so a hook can tell "finished" from "paused waiting for background work".
- **Why it matters:** This is the supported form of the "keep going until the check passes" loop, with a built-in guard against endless blocking.
- **Remedy (2026):** The hook runs the fast gate and blocks with the failing output; it lets the stop through when background tasks are still running.
- **AK-Core:** Extend `stop-progress.sh`: state updated, fast gate green, task report present. It reads `background_tasks` before judging.
- **Source:** S15 · VERIFIED

#### RD-AGO-018 — Steer compaction with a PreCompact hook
- **Practice:** When a PreCompact hook exits 0, its stdout (up to 10,000 characters) is used as instructions for the compaction summary. Exit code 2 blocks a proactive compaction. Matchers: `manual` and `auto`.
- **Why it matters:** Round 1 proposed re-injecting rules after compaction. Steering the summary itself keeps task ID, gate state and ownership inside it.
- **Remedy (2026):** The hook prints "keep verbatim: task ID, owned paths, done-gate command, open blockers, last green tag".
- **AK-Core:** New hook `pre-compact.sh`, generated from the active task file.
- **Source:** S15 · VERIFIED

#### RD-AGO-019 — Size tasks to fit well inside the auto-compact window
- **Practice:** `-p` and SDK sessions use the `auto` compact window. On current models with a native 1M context it is 400K, and compaction runs at about 367K tokens. `/autocompact 1m` opts out.
- **Why it matters:** A task that needs more than one window pays for compaction and risks drift; a task that fits needs neither.
- **Remedy (2026):** One task = one fresh session = one PR, planned to stay under roughly half the window. Design inference.
- **AK-Core:** The plan's "agent-sized task" rule (AK-CORE.md 6) gains a token estimate; the run ledger records peak context per task so the estimate is calibrated from data.
- **Source:** S14 · VERIFIED (thresholds); design inference for sizing

#### RD-AGO-020 — Worktree lifecycle: isolate, warm, never delete under a live session
- **Practice:** `isolation: worktree` in subagent frontmatter and `claude -w <name>` create worktrees under `.claude/worktrees/`. A periodic sweep removes subagent and background-session worktrees older than `cleanupPeriodDays`. `WorktreeCreate` and `WorktreeRemove` hooks exist. If a session's working directory is deleted, the session keeps running and its shell commands fail.
- **Why it matters:** One field report lost two hours when a worktree cleanup deleted gitignored generated outputs.
- **Remedy (2026):** Build outputs, caches and generated assets live outside worktrees. Cleanup only after the session has ended and its branch is merged or archived.
- **AK-Core:** `WorktreeCreate` hook runs the warm-up (RD-AGO-055); `WorktreeRemove` hook refuses while a session ID is registered for the path.
- **Source:** S9, S15, S2, S6 · VERIFIED

#### RD-AGO-021 — Git commits and tags are the real checkpoints
- **Practice:** File checkpointing does not undo changes made by Bash commands, does not track most subagent edits, is tied to one session and does not undo directory operations.
- **Why it matters:** In a build that mostly runs commands and subagents, rewind cannot restore a known-good state.
- **Remedy (2026):** Commit per task; tag every state that passed the full gate; the last green tag is the fallback.
- **AK-Core:** Tag scheme `green/<wave>/<n>` written by the integrator only. Recovery (AK-CORE.md 25) resets to the last green tag in a new worktree, never in place.
- **Source:** S9, S6 · VERIFIED

#### RD-AGO-022 — Four schedulers, four different jobs
- **Practice:** Cloud scheduled tasks (formerly routines): run on Anthropic's cloud from a fresh clone, machine may be off, minimum interval 1 hour, auto mode by default, also triggered by API call or GitHub event. Desktop scheduled tasks: local machine must be on, local files available. `/loop`: inside an open session, minimum 1 minute. GitHub Actions: in the CI pipeline.
- **Why it matters:** The main build needs local services and state; maintenance jobs do not.
- **Remedy (2026):** Main build on the runner under a supervisor. Maintenance (doc gardening, entropy sweep, dependency-pin check) as cloud scheduled tasks. `/loop` for watching CI inside a session.
- **AK-Core:** A "scheduled agents" table in the catalog: job, scheduler, trigger, output (always a PR or a report, never a merge).
- **Source:** S12 · VERIFIED

#### RD-AGO-023 — Cloud sessions are overflow capacity, with limits
- **Practice:** `claude --cloud "<task>"` starts a cloud session that clones the GitHub remote at the current branch (local commits must be pushed first). Cloud sessions offer Accept edits, Plan and Auto, never bypass, and ignore `defaultMode: "dontAsk"` from settings.
- **Why it matters:** Extra parallel streams without more local CPU, and work continues with the laptop closed.
- **Remedy (2026):** Send self-contained tasks there: those that need only the repository and its setup script.
- **AK-Core:** The repository must bootstrap from a clean clone with one script. Mark each task in the task graph as `local-only` or `cloud-ok`.
- **Source:** S12, S1 · VERIFIED

#### RD-AGO-024 — Task-level hooks give a second place to enforce "done"
- **Practice:** `TaskCompleted` and `TeammateIdle` hooks can keep a task open or a teammate working with exit code 2 or `decision: "block"`. `TaskCreated` can cancel a task. `SubagentStop` can keep a subagent running.
- **Why it matters:** The orchestrator's acceptance check can run mechanically at the moment a worker claims completion.
- **Remedy (2026):** `SubagentStop` hook checks that the fixed report exists and the done-gate output is attached.
- **AK-Core:** Implements "the Orchestrator accepts a delegated result only after checking its evidence" (AK-CORE.md 24) as a hook instead of a prompt rule.
- **Source:** S15 · VERIFIED

### B. Codex: settings for the reviewer and the isolated implementer

#### RD-AGO-025 — Codex unattended presets
- **Practice:** Sandbox modes: `read-only`, `workspace-write` (workspace plus temp directories, network off by default), `danger-full-access`. Approval policies: `on-request`, `never`, and `granular` (keeps chosen categories interactive and auto-rejects the others). Documented presets: non-interactive `codex exec --sandbox workspace-write`; read-only CI `--sandbox read-only --ask-for-approval never`. Network is enabled with `sandbox_workspace_write.network_access = true` and can be limited by `[features.network_proxy]` domain rules. Auto-review (`approvals_reviewer = "auto_review"`) needs interactive approvals, so it does not combine with `never`.
- **Why it matters:** These two presets match AK-Core's review mode and task mode.
- **Remedy (2026):** Review: `read-only` + `never`. Task: `workspace-write` + `never`, network off, dependencies installed before the task starts.
- **AK-Core:** Confirms AK-CORE.md 23.3. Add "network off; adapter pre-installs dependencies" to the task-mode adapter.
- **Source:** S4 · VERIFIED

#### RD-AGO-026 — Remove retired Codex settings and fail fast on configuration drift
- **Practice:** The `untrusted` approval policy is retired; a client may fail to start if it is set. The approvals page does not mention `--full-auto`. `codex exec` has `--strict-config`, which errors when `config.toml` contains fields this version does not recognize.
- **Why it matters:** A stale flag in an adapter stops the mandatory review step in the middle of a run.
- **Remedy (2026):** Adapters use only documented flags and pass `--strict-config`.
- **AK-Core:** `ak doctor` runs each adapter with a no-op prompt. A Codex version bump is a change request with this check as acceptance.
- **Source:** S4, S10 · VERIFIED

#### RD-AGO-027 — Codex cannot write `.git`, `.agents`, `.codex` or `.aws`, so the adapter commits
- **Practice:** These paths stay read-only even inside writable roots, including the resolved git directory of a worktree.
- **Why it matters:** It enforces "Codex never commits, pushes or merges" at the sandbox level, and protects the skills directory from the implementer.
- **Remedy (2026):** The adapter, outside the sandbox, stages and commits Codex's diff after the fast gate.
- **AK-Core:** Record in AK-CORE.md 23.3 that the rule is sandbox-enforced, and keep the adapter as the only committer for Codex worktrees.
- **Source:** S4 · VERIFIED

#### RD-AGO-028 — `codex exec` output contract
- **Practice:** Flags in the current source: `--json` (JSONL events), `--output-schema <FILE>` (JSON Schema for the final response; **not supported with the `review` subcommand**), `-o/--output-last-message <FILE>`, `--ephemeral`, `--ignore-user-config`, `--ignore-rules`, `--skip-git-repo-check`; subcommands `resume`, `fork`, `review`. Reasoning effort is set with `-c model_reasoning_effort="..."`.
- **Why it matters:** AK-Core's review adapter relies on a structured verdict.
- **Remedy (2026):** Structured reviews use plain `codex exec` with a review prompt and `--output-schema`; `--ignore-user-config` makes runs reproducible.
- **AK-Core:** Verdict schema: `verdict` (SHIP / NO-SHIP), findings with `ruleId`, `path`, `line`, `severity`, `evidence`. Store the JSONL under `ai/reviews/`.
- **Source:** S10 · VERIFIED (main branch; pin the version)

#### RD-AGO-029 — Block `AGENTS.override.md`
- **Practice:** Codex's own tests show that `AGENTS.override.md` in the workspace replaces `AGENTS.md` in the prompt.
- **Why it matters:** One stray file silently removes the governed instructions for the reviewer.
- **Remedy (2026):** Repository check that the file does not exist anywhere in the tree.
- **AK-Core:** Add to `guard-paths` (deny create) and to CI document validation.
- **Source:** S10 · VERIFIED

#### RD-AGO-030 — Prove the Codex sandbox works inside the runner
- **Practice:** Linux uses `bwrap` plus `seccomp`; macOS uses Seatbelt; Windows uses MXC; WSL1 is unsupported. `codex sandbox <macos|linux|windows>` tests it.
- **Why it matters:** Container runtimes often restrict the kernel features `bwrap` needs. Design inference: a runner where the sandbox cannot start pushes people toward full access.
- **Remedy (2026):** Test the sandbox on the runner image before any run.
- **AK-Core:** `ak doctor` runs the sandbox self-test for both CLIs on the runner; the runner ADR (OI-07) lists the required kernel settings.
- **Source:** S4 · VERIFIED (mechanisms, test command); design inference for containers

#### RD-AGO-031 — Codex long-horizon work rests on durable files and verifiable steps
- **Practice:** OpenAI's June 2026 guide says to break ambitious goals into verifiable steps, maintain continuity across workstreams, and decide where human oversight matters. An earlier OpenAI post (title seen only) describes long runs driven by a small set of repository files: the spec, a milestone plan with validation commands, a runbook and a status log.
- **Why it matters:** The same file-based continuity works for both vendors, so one handoff format can serve both.
- **Remedy (2026):** Vendor-neutral task files: contract, plan with milestones and commands, status log.
- **AK-Core:** `ai/tasks/<id>/` holds `contract.md`, `plan.md`, `status.md`; both adapters read the same files.
- **Source:** S7 (landing page), S22 (title) · PARTIALLY_VERIFIED

### C. Harness patterns for long runs

#### RD-AGO-032 — Keep the planning spec at deliverable level
- **Practice:** In Anthropic's three-agent harness the planner expands a short brief into a product spec and is told to stay at product and high-level design. The authors reasoned that granular technical errors in a spec cascade into the implementation. The planner was kept after simplification because without it the generator under-scoped.
- **Why it matters:** AK-Core's planner is the owner-approved document set. Over-detailed task instructions freeze wrong decisions.
- **Remedy (2026):** Tasks state deliverables, acceptance and constraints (ADRs, contracts); the builder chooses the implementation.
- **AK-Core:** Task template has no "how" section beyond links to ADRs and contracts.
- **Source:** S3 · VERIFIED

#### RD-AGO-033 — Agree the task contract before any code
- **Practice:** Before each sprint the generator proposes what "done" means and how it will be verified; the evaluator reviews until both agree; they communicate through files.
- **Why it matters:** The reviewer's criteria are known before the build, so review cannot move the goalposts and the builder cannot define done downward.
- **Remedy (2026):** A contract file with acceptance commands and expected observations, signed off by the reviewer role first.
- **AK-Core:** Codex review mode gets a "contract review" step per high-risk task; the contract hash is stored with the evidence.
- **Source:** S3 · VERIFIED

#### RD-AGO-034 — The evaluator is a separate, tuned, skeptical asset
- **Practice:** Findings: agents praise their own work even when it is mediocre; out of the box "Claude is a poor QA agent" that finds issues and then talks itself into approving; a standalone evaluator is far easier to tune toward skepticism. Tuning took several rounds of reading evaluator logs against the author's own judgment. Few-shot examples with score breakdowns reduced drift. Each criterion has a hard threshold; one miss fails the sprint.
- **Why it matters:** An untuned evaluator gives false confidence, which is worse than none.
- **Remedy (2026):** Version the evaluator prompt and its calibration examples; sample verdicts for owner review.
- **AK-Core:** Evaluator prompts live in the prompt library with calibration cases. Each phase summary shows a small sample of evaluator verdicts so the owner can spot disagreement.
- **Source:** S3 · VERIFIED

#### RD-AGO-035 — The "backend is really done" check drives the running system
- **Practice:** The evaluator used the Playwright MCP to operate the running app and checked UI, API endpoints and database state. With Opus 4.6 it still found stubbed features and missing interactions that the generator had reported as done.
- **Why it matters:** Reading code does not detect a stub that returns plausible data.
- **Remedy (2026):** An independent session boots the stack, runs journey tests against the real API, inspects database state, and searches for stubs and TODO markers.
- **AK-Core:** `BACKEND_REVIEWED` evidence = journey run logs plus a database-state assertion file plus a stub scan, produced by a session that did not write the code.
- **Source:** S3 · VERIFIED

#### RD-AGO-036 — Prefer a fresh session per task; do not build reset machinery
- **Practice:** Context resets with structured handoffs were essential for an older model that showed "context anxiety". With newer models the resets were dropped and one continuous session with automatic compaction ran coherently for over two hours.
- **Why it matters:** Heavy reset logic is now a cost without a benefit; cheap handoff files are still useful for crashes and limits.
- **Remedy (2026):** Natural resets at task boundaries; handoff files written by hooks.
- **AK-Core:** Keep `HANDOFF.md` and the 25.x recovery inspection; do not add mid-task forced resets.
- **Source:** S3 · VERIFIED

#### RD-AGO-037 — Re-test the harness at every model release
- **Practice:** "Every harness component encodes an assumption about what the model can't do." The authors removed components one at a time to find the load-bearing ones; a radical cut-back failed.
- **Why it matters:** A harness tuned for last year's model slows this year's model down.
- **Remedy (2026):** A harness review at each model change: remove one component, run the benchmark (RD-AGO-072), compare.
- **AK-Core:** Model upgrade = change request with a harness-review checklist and benchmark evidence.
- **Source:** S3 · VERIFIED

#### RD-AGO-038 — Match harness cost to task risk
- **Practice:** Reported runs: solo agent 20 minutes and $9 with a broken core feature; full harness 6 hours and $200; simplified harness on a newer model 3 h 50 min and $124.70. The evaluator is worth its cost when the task "sits beyond what the current model does reliably solo".
- **Why it matters:** A full evaluator loop on every CRUD endpoint multiplies cost without finding more.
- **Remedy (2026):** Three tiers: deterministic gates only; gates plus one independent review; gates plus contract review plus evaluator.
- **AK-Core:** The risk tier is a field on each task (auth, money, permissions, migrations and agent configuration are always top tier).
- **Source:** S3 · VERIFIED

#### RD-AGO-039 — Session start ritual for workers
- **Practice:** Anthropic's earlier harness post describes an initializer session that creates the environment (feature list with every item failing, start script, progress notes, first commit) and worker sessions that each read the notes and git log, run a smoke test, do one feature, verify it end to end, commit and update the notes.
- **Why it matters:** The smoke test at session start catches a broken base before new work is stacked on it.
- **Remedy (2026):** A `SessionStart` hook injects task file, last status and smoke-test result.
- **AK-Core:** D-RD-037 already covers the ledger. Add the smoke test to `session-start.sh`.
- **Source:** S16 · PARTIALLY_VERIFIED (title seen; details from own knowledge; source is from 2025)

#### RD-AGO-040 — `AGENTS.md` is a map of about 100 lines
- **Practice:** OpenAI's team found that one giant `AGENTS.md` failed: it crowded out context, made everything equally "important", rotted and could not be checked mechanically. Their current file is about 100 lines pointing to a versioned `docs/` tree. "Give Codex a map, not a 1,000-page instruction manual."
- **Why it matters:** Both agents load this file in every session.
- **Remedy (2026):** A size limit with a CI check; detail moves to linked documents.
- **AK-Core:** CI check on `AGENTS.md` and `CLAUDE.md` line counts (limit set at T3.2); the governed edition keeps the "sources of truth" table as its core.
- **Source:** S5 · VERIFIED

#### RD-AGO-041 — Execution plans are checked in with progress and decision logs
- **Practice:** `docs/exec-plans/active` and `completed`, plus a technical-debt tracker, all versioned. Small changes use short-lived plans.
- **Why it matters:** The next session, the other vendor's agent and the owner all read the same record.
- **Remedy (2026):** A plan file per task with a dated decision log; moved to `completed` on merge.
- **AK-Core:** Fits `ai/tasks/<id>/plan.md` (RD-AGO-031) and the debt register (CR-RD-02).
- **Source:** S5 · VERIFIED

#### RD-AGO-042 — Verify documentation mechanically and garden it on a schedule
- **Practice:** Linters and CI check that docs are current, cross-linked and well structured. A recurring "doc-gardening" agent finds stale docs and opens fix-up PRs.
- **Why it matters:** Agents treat stale documentation as truth.
- **Remedy (2026):** Link, anchor and ID cross-reference checks in CI; a weekly gardening job.
- **AK-Core:** Document validation already exists as a manual step; make it a CI job and add the gardening job to the scheduled-agents table (RD-AGO-022).
- **Source:** S5 · VERIFIED

#### RD-AGO-043 — Lint messages that tell the agent how to fix; invariants instead of implementations
- **Practice:** Architecture is enforced by custom linters and structural tests (fixed layers with validated dependency direction; cross-cutting concerns enter through one interface). The error messages contain remediation instructions, which land in the agent's context. Rules state invariants ("parse data at the boundary"), not libraries. "Taste" rules include structured logging, naming, and file-size limits.
- **Why it matters:** The correction arrives at the moment of the mistake, without a prompt change or a review round.
- **Remedy (2026):** Module-boundary rules and custom ESLint rules whose messages name the rule ID, the reason and the fix.
- **AK-Core:** Standard for every AK lint rule: message = rule ID + one-line fix + link. Boundary validation with Zod is an invariant rule.
- **Source:** S5 · VERIFIED

#### RD-AGO-044 — Make the application legible to the agent, per worktree
- **Practice:** The app boots per git worktree so each change has its own instance. The browser's DevTools protocol is wired in with skills for DOM snapshots, screenshots and navigation. Each worktree gets an ephemeral observability stack; agents query logs and metrics. This allows prompts such as "startup under 800 ms".
- **Why it matters:** Agents can only verify what they can observe. A practitioner title notes that worktrees isolate files but not ports, databases or other shared state.
- **Remedy (2026):** One command boots API, database schema and cache namespace for a worktree on its own ports, with queryable local logs.
- **AK-Core:** `ak dev --worktree`: port block, PostgreSQL database and Valkey prefix derived from the worktree name; teardown on removal. Structured logs to a local file the agent may query.
- **Source:** S5 · VERIFIED; S23 · PARTIALLY_VERIFIED (title)

#### RD-AGO-045 — Fix the environment, not the prompt
- **Practice:** At OpenAI, when an agent fails the question is which capability, guardrail or document is missing; the agent then writes that fix into the repository. Review comments and bugs become docs, and when docs fail, tooling. The fleet report recommends promoting agent-reported "surprises" to traps in the spec before each fan-out.
- **Why it matters:** Each failure then improves every later run.
- **Remedy (2026):** Every blocker and every surprise ends as a proposed harness change.
- **AK-Core:** The fixed task report has a `surprises` field; the phase summary lists the proposed lint rule, hook, skill or doc change for each, as change requests.
- **Source:** S5, S6 · VERIFIED

#### RD-AGO-046 — Continuous small cleanup instead of cleanup days
- **Practice:** The team first spent every Friday (20% of the week) cleaning agent-made drift; that did not scale. They encoded "golden principles" as mechanical rules and let background tasks scan for deviations, update quality grades and open small refactor PRs that take under a minute to review.
- **Why it matters:** Agents copy existing patterns, including poor ones, so drift compounds.
- **Remedy (2026):** A weekly scheduled "entropy sweep" that opens small PRs per rule.
- **AK-Core:** Quality grade per module in the debt register; the sweep is a scheduled agent whose PRs pass the normal gates.
- **Source:** S5 · VERIFIED

#### RD-AGO-047 — Close the knowledge gap for very new framework versions
- **Practice:** OpenAI's team prefers "boring", stable technologies that are well represented in training data and sometimes reimplements small utilities. Anthropic notes that work on thinly covered topics needed extra prompting. OpenAI keeps `docs/references/` with `llms.txt` files for dependencies.
- **Why it matters:** AK-Core's baseline uses the newest major versions of its frameworks, where model knowledge is thinnest. Design inference: this is a standing risk to unattended quality.
- **Remedy (2026):** Pinned reference files per major dependency, version-pinned documentation lookups, and lint rules for known outdated APIs.
- **AK-Core:** `docs/references/<dependency>@<version>.md` generated at each upgrade; builders must cite it in the task report when they use a new API.
- **Source:** S5, S3 · VERIFIED (practice); design inference for the AK stack

### D. Parallelism and integration

#### RD-AGO-048 — Freeze contracts, then fan out
- **Practice:** In the fleet run a contract author produced scaffold, interfaces, gate scripts and an ownership map; these were committed, tagged and frozen. Amendments went through the conductor only. Result: 15 build streams with zero merge conflicts.
- **Why it matters:** Parallel streams collide on shared definitions, not on their own code.
- **Remedy (2026):** A tagged contract baseline before any parallel work.
- **AK-Core:** After `DATA_FROZEN`: Zod contracts, OpenAPI document, module skeletons and gate scripts are tagged `contracts/vN`. A contract change during a wave is a change request and restarts affected streams.
- **Source:** S6 · VERIFIED

#### RD-AGO-049 — Every path and every spec noun has exactly one owner
- **Practice:** Each stream touched only its owned paths. Two features fell between streams because no ownership row claimed them. Recommendation: "give every spec noun an owner".
- **Why it matters:** Unowned requirements are not built, and nobody reports them missing.
- **Remedy (2026):** An ownership map checked two ways: no path with two writers; no requirement ID without a stream.
- **AK-Core:** `ak plan check` fails the fan-out when a `FEAT-*`/`FR-*` of the cycle has no owning task or a path glob has two owners.
- **Source:** S6 · VERIFIED

#### RD-AGO-050 — Shared files change through one integrator
- **Practice:** A stream that needs a change in a shared file writes a request into its own directory (`INTEGRATION_REQUESTS.md`); the integrator applies it. The integrator is the only writer to the main line.
- **Why it matters:** Lock files, workspace configuration, route tables and module registries are where parallel edits conflict.
- **Remedy (2026):** Declare the hot files; streams may not write them.
- **AK-Core:** Hot-file list (design inference: `package.json`, `pnpm-lock.yaml`, `nx.json`, root module registration, migration index, i18n catalogs, route tables) enforced by `guard-paths` per stream. The integrator works on an integration branch; `main` stays owner-gated.
- **Source:** S6 · VERIFIED (pattern); design inference for the list

#### RD-AGO-051 — Merge in dependency order, verify after each merge, tag every green state
- **Practice:** The integrator merged streams in dependency order, ran a fast verification after each merge and the full gate after all. Every wave, review round and release was tagged only after the full gate passed.
- **Why it matters:** A failure is attributed to one merge, and there is always a green state to return to.
- **Remedy (2026):** The task graph supplies the order; the integrator bisects by construction.
- **AK-Core:** Integrator procedure in the `release-manager` or a new `integrator` subagent definition; tags per RD-AGO-021.
- **Source:** S6 · VERIFIED

#### RD-AGO-052 — Size the wave from the machine, not from the plan
- **Practice:** The agent planned 16 concurrent builders; an 8-core machine held 6. Recommendation: 16–32 cores or cloud agents.
- **Why it matters:** Over-subscription makes every stream slower and makes timing-sensitive tests fail.
- **Remedy (2026):** Concurrency = function of cores, memory and the number of database instances the tests need.
- **AK-Core:** The WIP limit of 3 worktrees stays the default; `ak run plan` computes a ceiling from the runner and prints it in the pre-flight summary.
- **Source:** S6 · VERIFIED

#### RD-AGO-053 — Warm every new worktree offline
- **Practice:** Fresh worktrees resolved packages to the main checkout. Recommendation: a post-create hook that fetches packages offline, and a pre-approved toolchain.
- **Why it matters:** A cold or wrongly linked worktree costs minutes per stream and produces misleading errors.
- **Remedy (2026):** Post-create hook: frozen-lockfile offline install from the shared store, copy of the allowed untracked files, local database creation.
- **AK-Core:** `WorktreeCreate` hook plus the `.worktreeinclude` list already proposed in RD-R5; pnpm's shared store makes the offline install fast (own knowledge, not verified in this pass).
- **Source:** S6 · VERIFIED (pattern); pnpm detail UNVERIFIED

#### RD-AGO-054 — Performance checks run alone and compare within one run
- **Practice:** Benchmarks run side by side distorted each other; absolute numbers moved with machine load. A median benchmark missed a tail-latency regression. Headless and real-hardware smoke results differed by a factor of four, so they are kept as separate tiers.
- **Why it matters:** Parallel agents make performance numbers noisy exactly when regressions are being introduced.
- **Remedy (2026):** Performance gates run serialized on a quiet runner, compare against a baseline measured in the same run, and assert percentiles, not medians.
- **AK-Core:** Performance gate belongs to the full gate, never to the per-stream fast gate. Mobile and web budgets are checked on real devices or emulation before client demos.
- **Source:** S6 · VERIFIED

#### RD-AGO-055 — Peer agents can coordinate with claim files, if the tests are excellent
- **Practice:** Anthropic's parallel-agents compiler project (16 agents, about 2,000 sessions, about $20,000, a 100,000-line result) used no orchestrator: each agent claimed a task by writing a lock file, worked in its own container and synchronized through git. Reported lessons: the test suite must be near perfect because agents solve exactly what the tests define; keep command output short and log details to files; give a fast sampled test mode for the inner loop; use a known-good oracle to split one large failure into independent ones.
- **Why it matters:** It shows what is needed when there is no integrator: a very strong oracle.
- **Remedy (2026):** For AK-Core scale, keep the orchestrator and integrator; adopt the output discipline and the oracle idea.
- **AK-Core:** Gate scripts print one summary line and write details to a log file. The fast gate is "affected only" (RD-AGO-066).
- **Source:** S17 · PARTIALLY_VERIFIED (titles seen; details from own knowledge)

#### RD-AGO-056 — At larger scale, hierarchy beats flat coordination
- **Practice:** Cursor's report on week-long runs with many agents describes that flat self-coordination with locks failed (agents held locks too long and became risk-averse) and that a planner → worker → judge structure worked; an extra integrator role became a bottleneck at that scale.
- **Why it matters:** The single integrator that works for 6–15 streams is a deliberate choice for AK-Core's scale, not a universal rule.
- **Remedy (2026):** Keep one integrator while concurrency is at most about 6; revisit by ADR if it grows.
- **AK-Core:** Note the scale assumption in the parallelization section of AK-CORE.md 6.
- **Source:** S18 · PARTIALLY_VERIFIED (title seen; details from own knowledge)

#### RD-AGO-057 — Serialize merges through a queue that tests the merged result
- **Practice:** Several 2026 engineering posts name the merge queue as the new bottleneck once agents open many parallel PRs.
- **Why it matters:** Two PRs that are green alone can be red together.
- **Remedy (2026):** A merge queue on the integration branch, or an integrator that does the same by hand; affected-only testing keeps it cheap.
- **AK-Core:** For solo operation the integrator agent is the queue. For human teams, enable the git host's merge queue on the integration branch (ADR).
- **Source:** S20 · PARTIALLY_VERIFIED (titles only)

#### RD-AGO-058 — Steer before the fan-out; after it, stop and restart
- **Practice:** New instructions reached a long-running agent only after its roughly two-hour job ended. Two steers in the first hour were cheap only because builders had not started, and still cost a 34-minute amendment phase. Recommendation: a human steering window of about 15 minutes before fan-out, a versioned spec, and restart of in-flight agents when it changes.
- **Why it matters:** The owner's attention is most valuable in one short, planned moment.
- **Remedy (2026):** A pre-flight summary (task graph, ownership, caps, cost estimate) with a go / change / stop choice. Later changes wait for the next wave.
- **AK-Core:** Add the pre-flight summary to the AIC run contract as a multiple-choice card in AK-CORE.md 2.4 format.
- **Source:** S6 · VERIFIED

### E. Orchestration and review

#### RD-AGO-059 — Route models by role and escalate after two failures
- **Practice:** Fleet roles: top model for conductor, contract author, integrator and visual judge; mid model for reviewers and UI builders; small model for mechanics (gates, failure summaries, captures). A failing mid-model agent retries at most twice with the failure output; then the top model gets full context and the failed diffs. Claude Code supports a model per subagent and a forced subagent model (`CLAUDE_CODE_SUBAGENT_MODEL` with `..._FORCE`). In `-p` mode `/model`, `/effort` and `/fast` take arguments; Codex takes `model_reasoning_effort`.
- **Why it matters:** Usage limits are partly per model family (RD-AGO-077), so routing is also how a run lasts longer.
- **Remedy (2026):** A routing table per role with an escalation rule, in configuration.
- **AK-Core:** `catalogs/agents/subagents.yaml` gains `model`, `effort` and `escalateAfter` per role; the run ledger records the model used per task.
- **Source:** S6, S9, S2, S10 · VERIFIED

#### RD-AGO-060 — One delegation brief format
- **Practice:** Each agent prompt contained: role, stream ID, owned paths, one spec file (a pointer, not a restatement), applicable skills, the done-gate command, and a fixed report format (status, commits, gate output, open issues, surprises).
- **Why it matters:** Restated specs drift from the source; free-form reports cannot be checked by a hook.
- **Remedy (2026):** A brief template rendered from the task file.
- **AK-Core:** The launcher renders briefs; agents never write another agent's brief by hand. The report schema is the one in RD-AGO-013.
- **Source:** S6 · VERIFIED

#### RD-AGO-061 — Review loops need a terminating exit rule
- **Practice:** The rule "stop after two consecutive rounds with no new blocking findings" was never met in six rounds: fresh blocking findings were 37, 19, 16, 18, 16 and 20. Each round re-reviewed everything, and fixes created new material. The loop used about 10M of 17.2M tokens. Proposed rule: stop when gates are green, no critical finding is open, the round's delta has zero rule-cited important findings and the visual checklist passes; review only the delta between rounds, with a full review at the start and the end.
- **Why it matters:** This is the largest single cost and time sink reported for an unattended fleet. Round 1 asked for an iteration cap; the data shows the cap must come with delta-only review.
- **Remedy (2026):** Full review once, delta reviews after fixes, a hard maximum of rounds, then escalation with the open list.
- **AK-Core:** Review protocol in AK-CORE.md 23: round 1 full, rounds 2–3 delta only, then a blocker with the remaining findings. Tokens per round are logged.
- **Source:** S6 · VERIFIED (the proposed rule is the author's estimate, not yet tested)

#### RD-AGO-062 — Only rule-cited findings can block
- **Practice:** Reviewers returned about 50 findings per round, a third labelled important. De-duplication by file and title failed because reviewers rephrase the same issue. The proposed exit rule counts only "rule-cited" important findings.
- **Why it matters:** Opinion findings never run out; rule-based findings do.
- **Remedy (2026):** A blocking finding must cite a requirement ID, ADR, lint rule or security policy and a code location. De-duplicate by rule ID plus location.
- **AK-Core:** The review verdict schema (RD-AGO-028) makes `ruleId` mandatory for blocking severity; other findings go to the debt register.
- **Source:** S6 · VERIFIED (problem); design inference for the schema

#### RD-AGO-063 — Judges use pass/fail checklists, blind comparison and a fixed shot list
- **Practice:** A visual judge scoring 0–10 drifted and once reported on an element that was absent. It was changed to a pass/fail checklist with blind A/B comparison against the previous round, then to a deterministic shot list where a missing screenshot fails. Anthropic also observed that a middle iteration was sometimes better than the last.
- **Why it matters:** Design quality is central to the owner's goal and is the hardest thing to judge automatically.
- **Remedy (2026):** Screenshot list derived from the page map; checklist per screen; blind comparison to the previous approved capture; keep every iteration tagged.
- **AK-Core:** The page map file generates the shot list for the design QA auditors; a missing shot is a failed gate.
- **Source:** S6, S3 · VERIFIED

#### RD-AGO-064 — An independent reviewer gives an explicit SHIP or NO-SHIP on every merge
- **Practice:** In follow-up rounds with one builder per worktree and a separate reviewer before merge, the reviewer returned NO-SHIP three times while tests were green: two performance regressions and one hidden UI element after a restored graphics context.
- **Why it matters:** Green tests are necessary and not sufficient; the second reader finds what the tests do not encode.
- **Remedy (2026):** A structured verdict from a different model family before the integrator merges.
- **AK-Core:** Confirms rule 2 (writer ≠ reviewer). The integrator's merge precondition is `verdict == SHIP` in the stored review JSON.
- **Source:** S6 · VERIFIED

#### RD-AGO-065 — Decide the merge-gate philosophy on purpose
- **Practice:** OpenAI's team uses minimal blocking merge gates, short-lived PRs, agent-to-agent review with optional human review, and reruns for flaky tests, arguing that corrections are cheap when throughput is very high. They add that this would be irresponsible at low throughput and depends on their repository investment.
- **Why it matters:** AK-Core delivers client projects with a security and quality promise; its gates are stricter by design. Copying the minimal-gate approach without the investment would break that promise.
- **Remedy (2026):** Strict gates into the integration branch for high-risk tiers, lighter for low-risk tiers; owner gates unchanged.
- **AK-Core:** Keep gates. Adopt only "short-lived PRs" and a flake quarantine policy (owner question 10).
- **Source:** S5 · VERIFIED

### F. Speed levers

#### RD-AGO-066 — Affected-only tasks and a cache shared by all worktrees
- **Practice:** Nx's CI recipes run `nx affected --base=$NX_BASE --head=$NX_HEAD -t lint,test,build,e2e-ci --parallel=N`. Nx Cloud adds remote caching, task distribution and `nx fix-ci` (self-healing CI that proposes fixes).
- **Why it matters:** The inner loop of every agent is "change, verify". Verifying only what changed, with results reused across worktrees, is the largest mechanical speed-up available.
- **Remedy (2026):** Fast gate = affected lint, type check and unit tests against the stream's base tag. One cache location shared by all worktrees and the runner.
- **AK-Core:** Gate scripts compute base from the contract tag. Cache placement and remote cache (self-hosted or vendor) are an ADR; the cache must be outside any worktree (RD-AGO-020).
- **Source:** S13 · VERIFIED (commands); S25 · PARTIALLY_VERIFIED (titles); shared-cache layout is design inference

#### RD-AGO-067 — Two gate tiers, each printing one JSON line
- **Practice:** Gates were scripts that print one JSON line and stop at the first failure, in the order format, analyze, coverage, rules, function smoke, performance smoke, reduced-motion smoke, review last. A stream is done when its gate passes and it commits; a fast verify follows each merge and the full gate follows the wave.
- **Why it matters:** Cheap checks fail first; model review is spent only on changes that are already mechanically clean.
- **Remedy (2026):** `verify-fast` (seconds to a few minutes) per task and merge; `verify-full` per wave.
- **AK-Core:** Gate output schema `{gate, status, failedStep, logPath, durationMs}`; the launcher and hooks read only this line.
- **Source:** S6 · VERIFIED

#### RD-AGO-068 — Keep the prompt cache warm and the prefix stable
- **Practice:** Claude Code enables prompt caching automatically with a 5-minute default lifetime. A 1-hour lifetime can be requested on some deployments (`ENABLE_PROMPT_CACHING_1H=1`; gateway `promptCacheTtl: 1h`), with higher write cost.
- **Why it matters:** Long tool calls and waits between turns outlive a 5-minute cache, and the whole prefix is paid again.
- **Remedy (2026):** Design inference: do not change instruction files, skills or MCP servers during a run; keep long waits in background tasks; evaluate the 1-hour lifetime for the orchestrator session only.
- **AK-Core:** Extends AK-CORE.md 24.12 rule 6 ("stable prefixes"): configuration is frozen for the duration of a wave.
- **Source:** S14 · VERIFIED (lifetimes); design inference for the rest

#### RD-AGO-069 — Pre-flight check before every long run
- **Practice:** Reported losses: a reviewer died mid-review when the login switched; a toolchain that was not pre-approved; cold worktrees. Recommendations: check authentication before long runs and pre-approve the toolchain.
- **Why it matters:** A failure in minute 5 that is found in hour 8 wastes the night.
- **Remedy (2026):** One command that checks: both CLIs authenticated, required MCP servers load, sandbox self-tests pass, ports and disk free, services up, git tree clean, usage headroom, version pins.
- **AK-Core:** `ak doctor --run` is the first step of `run-unattended.sh`; its output is stored as run evidence.
- **Source:** S6, S2 · VERIFIED

#### RD-AGO-070 — Fast mode and effort are per-step choices
- **Practice:** Claude Code has a fast mode with its own rate-limit handling and effort levels; both can be set per run. Pricing and limits of fast mode were not verified here.
- **Why it matters:** Design inference: the critical path of a run is the orchestrator and the integrator, not the builders that already run in parallel.
- **Remedy (2026):** Reserve faster or higher-effort settings for the serial steps; measure before making it a default.
- **AK-Core:** Fields in the routing table (RD-AGO-059); values set after the measurement week planned in OI-01.
- **Source:** S11, S2 (existence) · PARTIALLY_VERIFIED

#### RD-AGO-071 — Clock and token accounting come from the system, not from the agent
- **Practice:** The conductor's time estimates drifted by 15–25 minutes. Recommendations: stamp time from the system clock, use epoch values for deadlines, log tokens per phase.
- **Why it matters:** Caps and deadlines enforced by an agent's sense of time are not enforced.
- **Remedy (2026):** The supervisor owns the clock and the counters and passes the deadline as an argument.
- **AK-Core:** Run ledger fields `startedAt`, `deadlineEpoch`, `tokensByPhase`, `costByPhase`; these feed the "AI-spend line per phase" proposed in RD-R5.
- **Source:** S6 · VERIFIED

### G. Quality levers for the harness itself

#### RD-AGO-072 — A small benchmark for the harness
- **Practice:** Agent evaluation guidance: a fixed task set, deterministic graders where possible, several trials per task because results vary, and a regression suite that is run on every change.
- **Why it matters:** Without it, a prompt, hook or model change is judged by feel.
- **Remedy (2026):** About a dozen representative tasks (CRUD module, auth change, migration, UI page, bug fix) with scripted pass criteria; record success rate, time, cost and review rounds.
- **AK-Core:** `tooling/harness-bench/`; required evidence for any change request that touches agent configuration.
- **Source:** S19 · PARTIALLY_VERIFIED (title seen; details from own knowledge)

#### RD-AGO-073 — Evidence must come from a build at or after the reviewed commit
- **Practice:** Fixers attach before and after captures "from a build newer than HEAD". OpenAI's agents record a failure video and a resolution video.
- **Why it matters:** A screenshot from an older build proves nothing about the change.
- **Remedy (2026):** Evidence files carry the commit hash of the build that produced them.
- **AK-Core:** `ak evidence add` rejects a record whose build hash is not the task head or a descendant.
- **Source:** S6, S5 · VERIFIED

#### RD-AGO-074 — Prompts are code
- **Practice:** One apostrophe in a prompt broke a workflow script's parsing and stopped a phase. Recommendation: template literals or prompt files; deadlines as arguments.
- **Why it matters:** A quoting bug at 02:00 ends the run.
- **Remedy (2026):** Prompts are read from files; scripts never interpolate prose into shell strings; scripts pass static analysis.
- **AK-Core:** Launchers accept `--prompt-file` only. `format-and-check` already validates shell; add a test that renders every brief with awkward characters.
- **Source:** S6 · VERIFIED

#### RD-AGO-075 — The conductor logs every system change it makes
- **Practice:** The conductor recorded 13 system changes during the run (11 its own, 2 by the contract author). Toolchain, network or permission failures go to the conductor, which records them and then descopes or stops; it "must never silently change the stack or drop a success criterion".
- **Why it matters:** The owner must be able to see after the run what was decided without them.
- **Remedy (2026):** An append-only run log with decision, reason and effect on scope.
- **AK-Core:** `ai/runs/<run-id>/decisions.md`; any descoped item appears in the phase summary as an open decision. Stack changes are not a conductor power: they are blockers.
- **Source:** S6 · VERIFIED

### H. Stop conditions, budgets, limits and recovery

#### RD-AGO-076 — Seed the caps from field numbers, then measure
- **Practice:** Reference points: one unattended fleet run lasted 8 h 10 min with 161 agents and 17.2M subagent tokens; app builds with an evaluator took about 4–6 hours and $125–$200; single Codex runs of up to 6 hours are described as routine. `--max-budget-usd` exists for `-p` runs and stops background work when reached.
- **Why it matters:** OI-01 (cap values) is still open; these are the only measured anchors found.
- **Remedy (2026):** Start with a per-run wall-clock cap of 8 hours and a per-task cap derived from tier; replace with measured percentiles after the first weeks.
- **AK-Core:** Fill D-RD-031 defaults provisionally; the run ledger supplies the data to revise them.
- **Source:** S6, S3, S5, S2 · VERIFIED (`--max-turns` not re-verified in this pass)

#### RD-AGO-077 — Know the shape of subscription limits
- **Practice:** Subscription plans have a rolling session limit, a weekly limit, and separate limits for model families. Session and weekly limits are shared across all models; a family limit applies only to that family, so switching to another family keeps the session working.
- **Why it matters:** A fan-out drains one shared pool. Family limits make model routing a capacity tool.
- **Remedy (2026):** Budget a wave against the weekly allowance; route so that the top model is used only where it matters.
- **AK-Core:** The pre-flight summary shows estimated use against remaining allowance (from the usage view). Exact numbers per plan must be read from the vendor at the time; they were not verified here.
- **Source:** S11 · VERIFIED (structure); plan numbers UNVERIFIED

#### RD-AGO-078 — Let the client wait out limits, with a ceiling
- **Practice:** `CLAUDE_CODE_RETRY_WATCHDOG=1` is intended for unattended sessions: it keeps retrying capacity errors beyond `CLAUDE_CODE_MAX_RETRIES` (default 10). `CLAUDE_CODE_RETRY_WATCHDOG_MAX_USAGE_LIMIT_WAIT_MS` caps how long one request waits for a plan limit to reset; if the reset is further away, the request fails at once. `..._USAGE_LIMIT_RECHECK_MS` rechecks whether the limit was lifted early. With the watchdog, the `system/api_retry` event carries `usage_limit.resets_at` (v2.1.348+).
- **Why it matters:** A run can sleep through a session-limit reset by itself and continue, without losing its context.
- **Remedy (2026):** Watchdog on; wait ceiling equal to the longest acceptable pause; if the reset is beyond it, checkpoint and reschedule.
- **AK-Core:** Supervisor policy: read `resets_at`; wait or hand off according to the owner's choice (owner question 6).
- **Source:** S11, S2 · VERIFIED

#### RD-AGO-079 — Decide the billing path for headless runs explicitly
- **Practice:** Bare mode never uses the subscription login. Non-bare `-p` runs can; the docs mention a long-lived `CLAUDE_CODE_OAUTH_TOKEN`. The watchdog text refers to "usage credits" that can extend a plan limit. An Anthropic support article titled "Use the Claude Agent SDK with your Claude plan" exists; its terms were not read.
- **Why it matters:** The cost model of a multi-day build depends on which pool pays, and terms changed during 2026.
- **Remedy (2026):** Subscription first; a capped paid overflow only if the owner allows it; never an uncapped API key on the runner.
- **AK-Core:** ADR "billing path for unattended runs" with the current vendor terms attached as evidence; the launcher refuses to run with an API key unless a spend cap is set.
- **Source:** S2, S11 · VERIFIED (mechanisms); S21 · PARTIALLY_VERIFIED (title only)

#### RD-AGO-080 — Two vendors are also two quota pools
- **Practice:** Design inference from the items above: when Claude Code waits on a limit, work that is already specified (adversarial tests, isolated tasks, reviews) can continue in Codex task mode, and the reverse.
- **Why it matters:** The run keeps producing while one pool recovers, and writer ≠ reviewer is preserved if roles swap consistently.
- **Remedy (2026):** The task graph marks tasks either agent may take; the supervisor reassigns on a limit event, keeping the rule that the reviewer is the other vendor.
- **AK-Core:** `assignee: claude | codex | either` per task; a reassignment is logged as a conductor decision (RD-AGO-075).
- **Source:** none · UNVERIFIED (design inference)

---

## 2. Top 10 takeaways for AK-Core

1. **The unattended profile is `--permission-mode auto --permission-prompts none` inside a container with the sandbox on**; boundaries are deny rules and hooks, because chat boundaries are lost on compaction (001, 005, 009).
2. **Never depend on defaults.** The starting mode differs by surface and version, and `--bare` (no hooks, no `CLAUDE.md`) is announced as the future default for `-p`. Pin the version and prove the guards fire before each run (002, 011).
3. **Freeze contracts and an ownership map, then fan out, with one integrator.** This gave 15 parallel streams and zero conflicts; unowned spec items were the failure (048–051).
4. **Review loops must end by rule:** full review once, then delta-only, only rule-cited findings block, maximum three rounds. An open-ended loop used about 58% of a run's tokens without converging (061, 062).
5. **"Done" is decided by an independent session operating the running system**, not by the builder and not by reading code. Evaluators need tuning and calibration (034, 035, 064).
6. **Structured I/O everywhere:** JSON run results, one-line JSON gates, schema-bound review verdicts, fixed task reports. Hooks and the supervisor act on these, not on prose (013, 028, 060, 067).
7. **Speed comes from the inner loop:** exact-command allow rules, affected-only gates, a cache shared by all worktrees, warm worktrees, and a pre-flight check (003, 053, 066, 069).
8. **Limits are a scheduling problem.** Use the retry watchdog with a wait ceiling, route models by role, and use the second vendor as a second pool (059, 077, 078, 080).
9. **Every failure becomes a harness change** (lint rule with a fix message, hook, doc, skill), and the harness is re-tested with a small benchmark at each model release (037, 043, 045, 072).
10. **The owner's best leverage is a 15-minute steering window before fan-out.** After that, redirecting means stop and restart (058).

---

## 3. Owner questions

Each question is answered by picking one option. The recommended option is listed first.

1. **Where do unattended runs execute?**
   - A. A dedicated runner (VPS or always-on machine) in a container, with Claude cloud sessions as overflow for self-contained tasks. *(recommended: local services and state are available, the laptop can be closed, and overflow adds streams)*
   - B. The owner's own machine, in a container.
   - C. Claude cloud sessions only.

2. **Which permission profile do build runs use inside the container?**
   - A. `auto` + no prompts + sandbox + AK deny rules and hooks. *(recommended: no prompts, and three independent layers still check each action)*
   - B. `bypassPermissions` inside the container (fastest, only deny rules and hooks remain).
   - C. `dontAsk` with an exact allowlist only (safest, but stalls on anything not foreseen).

3. **How many parallel build streams by default?**
   - A. 3 by default, up to 6 when the runner has at least 16 cores. *(recommended: matches the measured ceiling of about 6 agents on 8 cores and the existing WIP limit)*
   - B. Always 3.
   - C. As many as the task graph allows.

4. **When does a review loop stop?**
   - A. Full review once, then delta-only; at most 3 rounds; only rule-cited findings block; then stop and report. *(recommended: the only reported open-ended loop never converged in 6 rounds)*
   - B. Continue until a round has zero findings.
   - C. One review pass, no loop.

5. **How deep is independent evaluation?**
   - A. By risk tier: contract review and evaluator for high-risk work and at the end of each wave; one independent review for the rest. *(recommended: full evaluation cost about 20 times a solo run in the cited example)*
   - B. Full evaluator on every task.
   - C. Deterministic gates only, with one review at the end.

6. **What happens when a usage limit is reached mid-run?**
   - A. Wait if the reset is within 5 hours, move eligible tasks to the other vendor meanwhile; otherwise write a handoff and reschedule. *(recommended: keeps context when the wait is short and never idles a whole night)*
   - B. Always wait for the reset.
   - C. Always stop and hand off.

7. **May a run spend beyond the subscription (usage credits or API billing)?**
   - A. Yes, up to a fixed cap per run that the owner sets once per project tier. *(recommended: serves "maximum speed" with a bounded cost)*
   - B. No, never.
   - C. Yes, without a cap.

8. **Who merges agent work?**
   - A. An integrator agent merges into an integration branch when gates are green and the independent verdict is SHIP; `main` moves only at owner gates. *(recommended: no waiting inside a run, and the owner still controls what counts as released)*
   - B. The owner approves every PR.
   - C. Agents merge directly to `main` when gates are green.

9. **How is steering handled?**
   - A. A pre-flight summary with a go / change / stop choice before each fan-out; later changes wait for the next wave. *(recommended: mid-run redirects cost a restart)*
   - B. The owner may interrupt at any time; affected streams restart.
   - C. No steering window; runs start as soon as documents are approved.

10. **How are flaky tests treated during unattended runs?**
    - A. One automatic rerun, then quarantine with a debt ticket; a wave fails if more than a set number are quarantined. *(recommended: progress continues, and flakiness cannot grow unnoticed)*
    - B. Any flaky test blocks until fixed.
    - C. Rerun until green.

11. **Which maintenance agents run on a schedule?**
    - A. Weekly doc gardening, entropy sweep and dependency-pin check as cloud scheduled tasks that open small PRs and never merge. *(recommended: continuous small cleanup replaced a weekly cleanup day in the cited team)*
    - B. None; run them on demand.
    - C. Daily, with automatic merge for trivial changes.

12. **How is the harness itself tested?**
    - A. A fixed set of about 12 benchmark tasks, rerun on every model or agent-configuration change. *(recommended: enough to detect a regression, cheap enough to run each time)*
    - B. No benchmark; judge by project results.
    - C. A large suite of 50 or more tasks.

13. **What is the longest single unattended run?**
    - A. 8 hours, then a mandatory handoff and summary. *(recommended: matches the longest well-documented successful run and one night)*
    - B. 4 hours.
    - C. 24 hours or more, continuous.

14. **How are models assigned?**
    - A. Top model for orchestrator, contracts, integrator and high-risk review; mid model for builders; small model for mechanical steps; escalate after two failures. *(recommended: keeps quality where judgment is needed and stretches the usage allowance)*
    - B. Top model for every role.
    - C. Mid model for every role.

---

## 4. Source list (deduplicated)

Opened in this pass (fetched or read through documentation lookup):

- https://code.claude.com/docs/en/permission-modes.md
- https://code.claude.com/docs/en/headless.md
- https://code.claude.com/docs/en/settings-reference
- https://code.claude.com/docs/en/worktrees
- https://code.claude.com/docs/en/cli-reference
- https://code.claude.com/docs/en/sub-agents
- https://code.claude.com/docs/en/agent-sdk/file-checkpointing
- https://code.claude.com/docs/en/errors
- https://code.claude.com/docs/en/env-vars
- https://code.claude.com/docs/en/desktop-scheduled-tasks
- https://code.claude.com/docs/en/common-workflows
- https://code.claude.com/docs/en/claude-code-on-the-web
- https://code.claude.com/docs/en/scheduled-tasks
- https://code.claude.com/docs/en/agent-sdk/typescript
- https://code.claude.com/docs/en/model-config
- https://code.claude.com/docs/en/claude-apps-gateway-config
- https://code.claude.com/docs/en/microsoft-foundry
- https://code.claude.com/docs/en/hooks
- https://code.claude.com/docs/en/hooks-guide
- https://anthropic.com/engineering/harness-design-long-running-apps (2026-03-24)
- https://learn.chatgpt.com/docs/agent-approvals-security.md (redirect target of https://developers.openai.com/codex/agent-approvals-security.md)
- https://github.com/openai/codex (files `codex-rs/exec/src/cli.rs`, `sdk/typescript/src/exec.ts`, `codex-rs/exec/tests/suite/agents_md.rs`, `codex-rs/utils/cli/src/config_override.rs`)
- https://openai.com/index/harness-engineering/ (2026-02-11)
- https://openai.com/index/codex-maxxing-long-running-work/ (2026-06-22, landing page only)
- https://verygood.ventures/blog/building-with-an-agent-fleet/ (2026-12-01)
- https://nx.dev/docs/getting-started/ai-setup
- https://nx.dev/docs/kb/bring-your-own-compute
- https://nx.dev/docs/kb/nx-sandbox-unix-sockets

Seen in search results only (title and URL; not opened):

- https://code.claude.com/docs/en/routines.md
- https://anthropic.com/engineering/effective-harnesses-for-long-running-agents
- https://anthropic.com/engineering/building-c-compiler
- https://www.theregister.com/2026/02/09/claude_opus_46_compiler/
- https://anthropic.com/engineering/claude-code-auto-mode
- https://anthropic.com/engineering/demystifying-evals-for-ai-agents
- https://cursor.com/blog/scaling-agents
- https://developers.openai.com/blog/run-long-horizon-tasks-with-codex
- https://support.claude.com/en/articles/15036540-use-the-claude-agent-sdk-with-your-claude-plan
- https://support.claude.com/en/articles/11014257-about-claude-s-max-plan-usage
- https://mergify.com/blog/merge-queues-and-ai-coding-agents
- https://tianpan.co/blog/2026-07-02-the-merge-queue-is-the-new-bottleneck
- https://thenewstack.io/merge-gate-coding-agents/
- https://dev.to/naw103/running-multiple-claude-code-agents-in-parallel-what-worktrees-cannot-see-4le7
- https://claude.com/plugins/ralph-loop
- https://www.dreamhost.com/blog/ralph-wiggum/
- https://nx.dev/blog/autonomous-ai-workflows-with-nx
- https://nx.dev/docs/features/ci-features/self-healing-ci.md
