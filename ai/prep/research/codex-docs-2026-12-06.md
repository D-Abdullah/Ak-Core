# Codex CLI facts audit (codex-cli 0.173.0)

- Access date for every source: 2026-12-06
- Installed binary: `codex-cli 0.173.0` (standalone install, `~/.local/bin/codex`). `codex doctor` reports that 0.174.0 is available (released 2026-12-04).
- Auth mode: ChatGPT sign-in (from `codex doctor`; `auth.json` was not read).
- Official docs: `https://developers.openai.com/codex/*` now returns **308 redirects** to `https://learn.chatgpt.com/docs/*`. The Markdown twins (`<page>.md`) were fetched with curl, because WebFetch was unavailable.
- Labels:
  - VERIFIED: an official doc or local `--help`/CLI output confirms the fact.
  - PARTIALLY_VERIFIED: the evidence is indirect or covers only part of the claim.
  - ASSUMPTION: no evidence was found.
- Prompt-injection scan: no text addressed to AI agents was found in the fetched pages. The only machine-oriented line is the standard note that `.md` versions and `llms.txt` exist.

## 1. Models, reasoning effort, Ultra

| Fact | Syntax | Source URL | Date | Label |
|---|---|---|---|---|
| Docs recommend GPT-6.2 Astra for demanding work. Their example is to trace a bug across services, fix it and test the change. | `gpt-6.2-astra` | https://learn.chatgpt.com/docs/models.md | 2026-12-06 | VERIFIED |
| Docs recommend GPT-6.2 Sol for everyday coding. It costs fewer credits per token than Astra. It is the default catalog selection. | `gpt-6.2-sol` | https://learn.chatgpt.com/docs/models.md ; changelog 0.171.0 (#62106) https://learn.chatgpt.com/docs/changelog | 2026-12-06 | VERIFIED |
| The model-selection guide says "start with GPT-6.2 Sol" for most tasks and Astra for complex projects. On Software engineering it ranks Astra above Sol, Terra and Luna. | n/a | https://learn.chatgpt.com/docs/model-selection.md | 2026-12-06 | VERIFIED |
| The docs' own review example uses Sol. | `codex exec -m gpt-6.2-sol "Review the current changes"` | https://learn.chatgpt.com/docs/models.md | 2026-12-06 | VERIFIED |
| Other current models | `gpt-6.1-sol`, `gpt-6.1-terra` (CLI >= 0.159.0), `gpt-6-astra`, `gpt-6-luna` | https://learn.chatgpt.com/docs/models.md | 2026-12-06 | VERIFIED |
| Retired from Codex with ChatGPT sign-in: GPT-5.6 Sol and Terra (2026-12-02; auto-switch from 2026-12-23), gpt-5.5 (2026-10-14), gpt-5.4 and gpt-5.4-mini (2026-08-31), gpt-5.3-codex-spark (2026-09-14). gpt-5.2 and gpt-5.3-codex are deprecated. | n/a | https://learn.chatgpt.com/docs/models.md | 2026-12-06 | VERIFIED |
| **THIS ACCOUNT's local model catalog does NOT list gpt-6.2-astra or gpt-6.2-sol.** It lists `gpt-reserve` (hidden), `gpt-6-luna` (listed), `gpt-5.6-terra` (hidden, legacy), `gpt-5.6-luna` (listed, legacy) and `codex-auto-review` (hidden). Pinning `gpt-6.2-astra` may fail for this plan. Check with `/model` first. | `codex debug models` ; `~/.codex/models_cache.json` (fetched_at 2026-12-06T20:14Z, client 0.173.0) | local CLI | 2026-12-06 | VERIFIED (local); plan cause = ASSUMPTION |
| The config key accepts the efforts that the selected model advertises. Docs list `low`, `medium`, `high`, `xhigh`, `max`, `ultra`. Available levels depend on the model and client. | `model_reasoning_effort = "high"` | https://learn.chatgpt.com/docs/config-file/config-reference.md | 2026-12-06 | VERIFIED |
| In the local catalog, every model supports `low`/`medium`/`high`/`xhigh`/`max`, and only `gpt-5.6-terra` adds `ultra`. Each model's default effort is `medium`. | `codex debug models` | local CLI | 2026-12-06 | VERIFIED |
| Max gives one task more reasoning time. Ultra uses subagents to work on parts of a task in parallel. Most tasks need neither. GPT-6 Luna goes up to Max but does not support Ultra. In the CLI, open `/model` and choose "More reasoning…" to see the options. | `/model` → More reasoning… | https://learn.chatgpt.com/docs/models.md | 2026-12-06 | VERIFIED |
| Effort guidance: Medium for surveys, High to trace one cause across systems, Extra High when several causes may interact. | n/a | https://learn.chatgpt.com/guides/prompting-gpt-6-2-astra.md | 2026-12-06 | VERIFIED |
| Speed modes are separate from effort. Fast runs at about 1.5x and Ultrafast at up to 4.5x on GPT-6.2. Both are plan-gated: Ultrafast on Pro $200 is Sol only, and Pro $500 gets both models. In the CLI, use `/fast` and `/ultrafast`. The config flags are `features.fast_mode` and `features.ultrafast_mode`. | `/fast`, `/ultrafast` | https://learn.chatgpt.com/docs/agent-configuration/speed.md | 2026-12-06 | VERIFIED |
| Default context: Astra 272k, Sol 500k, both up to 1M. Set it with `model_context_window`. | `model_context_window = <n>` | https://learn.chatgpt.com/docs/models.md | 2026-12-06 | VERIFIED |
| If `model` is unset, the client uses a recommended model. | omit `model` | https://learn.chatgpt.com/docs/models.md | 2026-12-06 | VERIFIED |

## 2. config.toml keys

| Fact | Syntax | Source URL | Date | Label |
|---|---|---|---|---|
| model | `model = "gpt-6.2-sol"` | https://learn.chatgpt.com/docs/config-file/config-reference.md | 2026-12-06 | VERIFIED |
| `review_model` overrides the model used by `/review`. It defaults to the session model. | `review_model = "<slug>"` | config-reference.md ; developer-commands.md | 2026-12-06 | VERIFIED |
| Plan-mode effort override | `plan_mode_reasoning_effort = "<level>"` | config-reference.md | 2026-12-06 | VERIFIED |
| sandbox_mode values | `read-only` \| `workspace-write` \| `danger-full-access` | config-reference.md ; `codex --help` | 2026-12-06 | VERIFIED |
| approval_policy values: `on-request`, `never`, or `{ granular = {...} }`. **`untrusted` is no longer supported and can prevent startup.** `on-failure` is deprecated. The CLI `-a` flag lists only `on-request` and `never`. | `approval_policy = "on-request"` | config-reference.md ; agent-approvals-security.md ; `codex --help` | 2026-12-06 | VERIFIED |
| Auto-review of approvals (sends approvals to a reviewer model) | `approvals_reviewer = "auto_review"` ; CLI `--approve-for-me` | agent-approvals-security.md ; `codex exec --help` | 2026-12-06 | VERIFIED |
| **Profiles = separate files only (since 0.134.0).** `--profile name` layers `$CODEX_HOME/name.config.toml` on top of `config.toml`. Profile files use top-level keys. `[profiles.<name>]` tables are NOT read. | `~/.codex/review.config.toml` + `codex -p review` | https://learn.chatgpt.com/docs/config-file/config-advanced.md ; `codex --help` ("Layer $CODEX_HOME/<name>.config.toml") | 2026-12-06 | VERIFIED |
| The top-level `profile = "name"` selector is **no longer supported**. Use `--profile` on each invocation instead. Codex ignores `profile`/`profiles` in project `.codex/config.toml`. | n/a | config-advanced.md ; config-reference.md | 2026-12-06 | VERIFIED |
| Precedence, highest first: CLI flags and `-c`, then project `.codex/config.toml` (trusted projects only), then the profile file, then `~/.codex/config.toml`, then cloud-managed config, then `/etc/codex/config.toml`, then built-in defaults. | n/a | https://learn.chatgpt.com/docs/config-file/config-basic.md | 2026-12-06 | VERIFIED |
| Trusted projects: an untrusted project skips the project `.codex/` layers (config, hooks, rules). | `[projects."/abs/path"]` `trust_level = "trusted"` \| `"untrusted"` | config-reference.md ; agent-approvals-security.md | 2026-12-06 | VERIFIED |
| `codex exec`/`codex review --trust` saves trust for the project. It cannot be combined with `--ignore-user-config`. | `--trust` | non-interactive-mode.md ; `codex exec --help` | 2026-12-06 | VERIFIED |
| MCP client servers: stdio servers use `command`, `args`, `env`, `env_vars` and `cwd`. HTTP servers use `url`, `bearer_token_env_var` and `env_http_headers`. Common fields: `enabled`, `required`, `startup_timeout_sec` (default 10), `tool_timeout_sec` (default 60), `enabled_tools`, `disabled_tools`. | `[mcp_servers.<id>]` | config-reference.md | 2026-12-06 | VERIFIED |
| Manage MCP servers from the CLI. The command writes `~/.codex/config.toml`. | `codex mcp add <name> -- <cmd...>` ; `codex mcp add <name> --url <URL> [--bearer-token-env-var VAR]` ; `codex mcp list/get/remove/login/logout` | `codex mcp --help`, `codex mcp add --help` | 2026-12-06 | VERIFIED |
| Network access in workspace-write defaults to off. | `[sandbox_workspace_write]` `network_access = true\|false` | config-reference.md ; agent-approvals-security.md | 2026-12-06 | VERIFIED |
| Other `sandbox_workspace_write` keys | `writable_roots`, `exclude_tmpdir_env_var`, `exclude_slash_tmp` | config-reference.md | 2026-12-06 | VERIFIED |
| Protected read-only paths inside writable roots: `.git` (including a gitdir pointer target), `.agents`, `.codex` and `.aws`. **In workspace-write, Codex cannot write `.git`, so it cannot commit.** | n/a | agent-approvals-security.md | 2026-12-06 | VERIFIED (doc); commit consequence = PARTIALLY_VERIFIED |
| web_search values: `disabled`, `cached` (default; uses an OpenAI index with no external access), `indexed`, `live`. With full access it defaults to `live`. `--search` equals live. | `web_search = "cached"` | config-reference.md ; `codex --help` | 2026-12-06 | VERIFIED |
| Beta alternative: permission profiles. Do not combine them with `sandbox_mode`. | `default_permissions = ":read-only"\|":workspace"\|":danger-full-access"` | config-reference.md ; https://learn.chatgpt.com/docs/permissions.md | 2026-12-06 | VERIFIED |
| `--strict-config` fails on unknown keys. Use it to validate profile files. | `codex exec --strict-config ...` | `codex exec --help` | 2026-12-06 | VERIFIED |
| Current local config parses OK. MCP servers = 0. The model is the default. The sandbox is restricted fs and restricted network with OnRequest approval. | `codex doctor` | local CLI | 2026-12-06 | VERIFIED |

## 3. `codex exec` and `codex review`

| Fact | Syntax | Source URL | Date | Label |
|---|---|---|---|---|
| Alias `e`. Progress goes to stderr. Only the final message goes to stdout. | `codex exec "<task>"` | non-interactive-mode.md ; `codex --help` | 2026-12-06 | VERIFIED |
| **Default sandbox for exec is read-only** | `--sandbox read-only\|workspace-write\|danger-full-access` (`-s`) | non-interactive-mode.md ; `codex exec --help` | 2026-12-06 | VERIFIED |
| `--full-auto` has been removed. Use `--sandbox workspace-write` or `--approve-for-me`. | n/a | non-interactive-mode.md | 2026-12-06 | VERIFIED |
| `codex exec` has no `-a/--ask-for-approval` flag in 0.173.0; the flag is top-level only. Set approval with `-c approval_policy="never"` or in a profile file. In 0.174.0, exec honors the configured approvals and declines requests that need interactive approval. | `-c approval_policy="never"` | `codex exec --help` ; changelog 0.174.0 (#63515) | 2026-12-06 | VERIFIED |
| Structured output | `--output-schema <schema.json>` | non-interactive-mode.md ; `--help` | 2026-12-06 | VERIFIED |
| Writes the last message to a file and still prints it to stdout | `-o, --output-last-message <FILE>` | same | 2026-12-06 | VERIFIED |
| Streams JSONL events: `thread.started`, `turn.started`, `turn.completed`, `turn.failed`, `item.*`, `error` | `--json` | same | 2026-12-06 | VERIFIED |
| Working root | `-C, --cd <DIR>` ; extra writable dirs `--add-dir <DIR>` | `--help` | 2026-12-06 | VERIFIED |
| Model and overrides | `-m <model>` ; `-c key=value` (the value is parsed as TOML) ; `--enable/--disable <feature>` | `--help` | 2026-12-06 | VERIFIED |
| Profile | `-p, --profile <name>` (loads `$CODEX_HOME/<name>.config.toml`) | `--help` | 2026-12-06 | VERIFIED |
| Stdin: if the prompt is `-` or omitted, the prompt is read from stdin. If you pass both a prompt and piped stdin, stdin is appended as a `<stdin>` block. | `cat p.md \| codex exec -` | `codex exec --help` ; non-interactive-mode.md | 2026-12-06 | VERIFIED |
| Requires a git repo unless you override it | `--skip-git-repo-check` | same | 2026-12-06 | VERIFIED |
| Other flags: `--ephemeral` (no session files), `--ignore-user-config`, `--ignore-rules`, `--worktree`, `--trust` | see help | `codex exec --help` | 2026-12-06 | VERIFIED |
| A prompt is required with images, `--output-schema`, `-o` or `--ephemeral`. | n/a | developer-commands.md | 2026-12-06 | VERIFIED |
| Resume or fork a run | `codex exec resume --last "<next>"` ; `codex exec resume <ID>` ; `codex exec fork <ID>` | non-interactive-mode.md ; `--help` | 2026-12-06 | VERIFIED |
| Exit codes: exec exits with an error if a `required = true` MCP server fails. No exit-code table is documented for exec. Assume 0 = success and non-zero = failure, and check `turn.failed` in `--json`. | n/a | non-interactive-mode.md | 2026-12-06 | PARTIALLY_VERIFIED (codes themselves: ASSUMPTION) |
| `codex review` exists at the top level and as `codex exec review`. Targets: `--uncommitted`, `--base <BRANCH>`, `--commit <SHA>` [`--title`], or a custom PROMPT (`-` reads stdin). The targets are mutually exclusive. | `codex exec review --base main -o out.md --json` | `codex review --help`, `codex exec review --help` ; developer-commands.md | 2026-12-06 | VERIFIED |
| `codex exec review` takes `-m`, `-c`, `--json`, `-o`, `--output-schema`, `--ephemeral`, `--skip-git-repo-check` and `--worktree`. It does NOT take `-p/--profile` or `-s`, so use `-c` for sandbox and effort. Top-level `codex review` also takes no `-m` or `-p`. | `codex exec review -c sandbox_mode="read-only" -c model_reasoning_effort="xhigh" --base main` | `--help` output | 2026-12-06 | VERIFIED |
| API key for one run (avoid job-level env) | `CODEX_API_KEY=... codex exec ...` | non-interactive-mode.md | 2026-12-06 | VERIFIED |

## 4. `codex mcp-server` (Codex as an MCP server)

| Fact | Syntax | Source URL | Date | Label |
|---|---|---|---|---|
| **`codex mcp-server` and the `codex-mcp-server` binary have been REMOVED.** They were deprecated on 2026-08-24, removal was announced on 2026-09-05, and the removal shipped in CLI 0.154.0 (#42993). | n/a | https://learn.chatgpt.com/docs/mcp-server.md ; https://learn.chatgpt.com/docs/changelog | 2026-12-06 | VERIFIED |
| Local 0.173.0 confirms this: `codex mcp-server --help` prints the top-level help, and `mcp-server` is not a subcommand. Without `--help`, `codex mcp-server` would probably be read as an interactive PROMPT and start the TUI, so `claude mcp add codex -- codex mcp-server` is broken. | n/a | local CLI | 2026-12-06 | VERIFIED (missing subcommand); TUI behavior = ASSUMPTION |
| The documented replacement is the Codex **app server**. It uses JSON-RPC, is not MCP and is not a drop-in replacement. It is experimental and not supported for production. | `codex app-server [--listen stdio://]` | mcp-server.md ; https://learn.chatgpt.com/docs/app-server.md ; `codex app-server --help` | 2026-12-06 | VERIFIED |
| Claude Code should call Codex through Bash, for example `codex exec review ...` or `codex exec -p review --output-schema ... -o ...`. An alternative is the Codex plugin for Claude Code (`/codex:review`, which AK-Core CLAUDE.md references). No official recommended MCP registration exists any more. | Bash invocation | inference from the above | 2026-12-06 | ASSUMPTION |
| Codex as an MCP *client* still works through `codex mcp` and `[mcp_servers.*]`. | `codex mcp add ...` | mcp-server.md ; `codex mcp --help` | 2026-12-06 | VERIFIED |

## 5. AGENTS.md discovery

| Fact | Syntax | Source URL | Date | Label |
|---|---|---|---|---|
| Global level: `$CODEX_HOME/AGENTS.override.md` if it exists, otherwise `AGENTS.md`. Only the first non-empty file is used. | `~/.codex/AGENTS.md` | https://learn.chatgpt.com/docs/agent-configuration/agents-md.md | 2026-12-06 | VERIFIED |
| Project level: Codex walks from the project root (usually the git root) down to the cwd. In each directory it uses the first of `AGENTS.override.md`, `AGENTS.md`, or the fallback names, at most one file per directory. Files are concatenated root-first, so closer files win. | n/a | agents-md.md | 2026-12-06 | VERIFIED |
| Size cap: 32 KiB combined by default. Empty files are skipped. | `project_doc_max_bytes = 65536` | agents-md.md ; config-reference.md | 2026-12-06 | VERIFIED |
| Fallback filenames | `project_doc_fallback_filenames = ["TEAM_GUIDE.md"]` | same | 2026-12-06 | VERIFIED |
| Discovery runs once per run. Use `-C <dir>` to change which nested files load. | `codex --cd sub/dir` | agents-md.md | 2026-12-06 | VERIFIED |
| Implication: `~/projects/AGENTS.md` sits above the AK-Core git root, so Codex does **not** load it. Only `~/.codex/AGENTS.md` (4.3 KB) and `AK-Core/AGENTS.md` load. | n/a | derived from the documented rules + `git` root = `~/projects/AK-Core` (`codex doctor`) | 2026-12-06 | PARTIALLY_VERIFIED |
| `CLAUDE.md` is not read by Codex unless it is listed in the fallback names, and fallbacks apply only when `AGENTS.md` is missing. | n/a | agents-md.md | 2026-12-06 | VERIFIED |
| Local managed worktrees copy an ignored `AGENTS.override.md` automatically. | n/a | git-worktrees.md | 2026-12-06 | VERIFIED |

## 6. Worktrees and non-interactive implementation tasks

| Fact | Syntax | Source URL | Date | Label |
|---|---|---|---|---|
| `--worktree` runs a new or forked exec in a new **managed** git worktree. It requires local execution. Do not combine it with `resume`, `review`, `--ephemeral` or `--ignore-user-config`. | `codex exec --worktree "implement T1.2"` | developer-commands.md ; `codex exec --help` | 2026-12-06 | VERIFIED |
| Managed worktrees live under `$CODEX_HOME/worktrees` by default. Codex keeps the 15 most recent and takes a snapshot before deleting one. `.worktreeinclude` copies ignored files into them (desktop app). | n/a | https://learn.chatgpt.com/docs/environments/git-worktrees.md | 2026-12-06 | VERIFIED |
| Alternative that matches the owner's git-worktree rule: create the worktree yourself, then run `codex exec -C <worktree> --sandbox workspace-write -o result.md --json "<task>"`. Commit from the orchestrator, because `.git` is read-only inside the sandbox. | `git worktree add ../wt-T1.2 -b agent/codex/T1.2` | agent-approvals-security.md (protected `.git`) + exec help | 2026-12-06 | PARTIALLY_VERIFIED |
| Docs best practice: use a feature branch, keep `git status` clean before delegating, prefer patch-based flows (`git diff`/`git apply`), and review every diff like a PR. | n/a | agent-approvals-security.md#version-control | 2026-12-06 | VERIFIED |
| CI pattern from the docs: the Codex job has `contents: read` and exports a patch. A separate job holding write permission applies it and opens the PR. | `openai/codex-action@v1` | non-interactive-mode.md | 2026-12-06 | VERIFIED |
| Reviews: give the reviewer least privilege with `--sandbox read-only` and `approval_policy=never`. | `codex exec -p review ...` (profile) or `-s read-only -c approval_policy="never"` | agent-approvals-security.md (table "Read-only non-interactive (CI)") | 2026-12-06 | VERIFIED |

## Conflicts with prior notes

1. **Model name `gpt-6.2-astra`.** This is a real official slug, and the docs name it the strongest model for hard coding work. Sol (`gpt-6.2-sol`) is the default and is recommended for everyday coding and review. **However, this account's live catalog does not include either GPT-6.2 model.** It lists only `gpt-6-luna`, `gpt-5.6-luna` and hidden `gpt-reserve`, `gpt-5.6-terra` and `codex-auto-review`. Proposed resolution: do not pin `model` globally. Verify with `/model` or `codex debug models` before pinning `gpt-6.2-astra` in `review.config.toml`. Record this as a CONFLICT (docs vs local catalog).
2. **Effort levels.** The claim `low/medium/high/xhigh/max` is correct, and the docs add `ultra`. Ultra is model-dependent: locally only `gpt-5.6-terra` offers it, and GPT-6 Luna does not support it. Speed modes (Fast and Ultrafast) are separate, plan-gated settings, not effort levels.
3. **Profile format.** The separate-file approach (`~/.codex/<name>.config.toml`) is the ONLY supported format since 0.134.0. The existing `review.config.toml` and `research.config.toml` match it. `[profiles.<name>]` tables and the `profile = "..."` selector are no longer read.
4. **`codex mcp-server`.** It was removed in 0.154.0, so any plan step that registers it in Claude Code (`claude mcp add codex -- codex mcp-server`) is invalid on 0.173.0. Use Bash `codex exec`/`codex exec review` or the Codex plugin instead. The app server is experimental JSON-RPC, not MCP.
5. **`approval_policy = "untrusted"`.** It has been retired and can block startup, so check that no file sets it. The current files use `on-request` and `never`, which is fine.
6. **`codex exec review`.** It does not accept `-p/--profile`, so `codex exec review --profile review` fails to parse (local help shows no `-p`). Pass the review settings with `-c` (`sandbox_mode`, `approval_policy`, `model_reasoning_effort`), or use `codex exec -p review "<review prompt>"` instead.
7. **Version.** 0.174.0 (2026-12-04) is available. It fixes exec so that it honors configured approvals. Updating counts as a dependency change and needs owner approval.
8. **Docs host.** `developers.openai.com/codex/*` now permanently redirects to `learn.chatgpt.com/docs/*`. Update the source URLs in the specs.
