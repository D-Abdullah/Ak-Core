# Claude Code official-docs verification (setup audit)

- Access date for every row: **2026-12-06**
- Installed CLI: **Claude Code 2.1.319** (`claude --version`)
- Latest release in official CHANGELOG: **2.1.337** (https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md)
- Docs base: `https://code.claude.com/docs/en/<page>` (raw markdown fetched via `<page>.md`)
- Labels: VERIFIED = seen in official doc or local `--help`; PARTIALLY_VERIFIED = seen but version-gated / indirect; ASSUMPTION = not confirmed
- Important caveat: the live docs describe versions up to 2.1.337. Facts tagged "requires v2.1.32x+" do NOT apply to the installed 2.1.319 (see "Differences" section).

Abbreviations: `SR` = https://code.claude.com/docs/en/settings-reference, `S` = .../settings, `P` = .../permissions, `PM` = .../permission-modes, `H` = .../hooks.

## 1. settings.json

| Fact | Syntax | Source URL | Date | Label |
|---|---|---|---|---|
| Four settings files + managed: user, shared project, project local, managed | `~/.claude/settings.json`, `.claude/settings.json`, `.claude/settings.local.json`, `managed-settings.json` (+ MDM / server-managed) | https://code.claude.com/docs/en/settings | 2026-12-06 | VERIFIED |
| Precedence, highest first: managed > command line `--settings` > project local > shared project > user | n/a | S | 2026-12-06 | VERIFIED |
| Env vars are not a precedence level; resolved per key/var pair (e.g. `ANTHROPIC_MODEL` beats `model`) | n/a | S | 2026-12-06 | VERIFIED |
| List keys (e.g. `permissions.allow`) merge across files rather than override | n/a | S | 2026-12-06 | VERIFIED |
| `~/.claude.json` is a separate app-written file (account, MCP user/local servers, trust state, global config keys) | `~/.claude.json` | S | 2026-12-06 | VERIFIED |
| **Strict JSON**: `//` comments and trailing commas are syntax errors ("Settings Error") | n/a | S | 2026-12-06 | VERIFIED |
| `$schema` URL exists; may lag newest CLI keys | `"$schema": "https://json.schemastore.org/claude-code-settings.json"` | S | 2026-12-06 | VERIFIED |
| Settings hot-reload for most keys (permissions, hooks, apiKeyHelper); `model`, `effortLevel`, `modelSettings` read at start only | n/a | S | 2026-12-06 | VERIFIED |
| `.claude/settings.local.json` is placed at the git repo root (v2.1.211+), auto-added to global git excludes when Claude writes it | `**/.claude/settings.local.json` in global excludes | S | 2026-12-06 | VERIFIED |
| `permissions` object keys | `allow`, `ask`, `deny`, `additionalDirectories`, `blockReadsOutsideWorkingDirectories`, `blockWritesOutsideWorkingDirectories`, `defaultMode`, `denyInsteadOfPrompting`, `disableBypassPermissionsMode`, `disableAutoMode` | SR | 2026-12-06 | VERIFIED |
| `defaultMode` values | `default`, `acceptEdits`, `plan`, `auto`, `dontAsk`, `bypassPermissions`, `manual` (alias of default) | SR | 2026-12-06 | VERIFIED |
| `auto` and `bypassPermissions` as `defaultMode` are ignored in project/local settings; set in user or managed (bypass rule since v2.1.257) | `~/.claude/settings.json` | SR, PM | 2026-12-06 | VERIFIED |
| CLI `--permission-mode` choices on 2.1.319 | `acceptEdits, auto, bypassPermissions, manual, dontAsk, plan` | local `claude --help` | 2026-12-06 | VERIFIED |
| `permissions.denyInsteadOfPrompting` requires v2.1.319 (exactly installed) | `"denyInsteadOfPrompting": true` | SR | 2026-12-06 | VERIFIED |
| `permissions.blockWritesOutsideWorkingDirectories` requires v2.1.314 | boolean | S | 2026-12-06 | VERIFIED |
| `additionalDirectories` grants file access only, not `.claude/` config discovery; project entries wait for workspace trust | `"additionalDirectories": ["../docs/"]` | SR | 2026-12-06 | VERIFIED |
| `model` key; overridden by `ANTHROPIC_MODEL` and `--model` | `"model": "claude-opus-5-5"` | S, SR | 2026-12-06 | VERIFIED |
| Effort key is `effortLevel`; values `low`/`medium`/`high`/`xhigh` (no `max` in the setting); `/effort` now writes `modelSettings` (v2.1.251+); `--effort` also accepts `max`; `CLAUDE_CODE_EFFORT_LEVEL` beats both | `"effortLevel": "high"` | SR, local `--help` | 2026-12-06 | VERIFIED |
| `env` block is an ordinary key; telemetry export vars ignored from project/local | `"env": {"K":"V"}` | S, SR | 2026-12-06 | VERIFIED |
| `outputStyle` key (any file); `/config` writes it to settings.local.json | `"outputStyle": "Explanatory"` | SR, S | 2026-12-06 | VERIFIED |
| `statusLine` object | `{"type":"command","command":"...","padding":N,"refreshInterval":S(>=1),"hideVimModeIndicator":bool}` | SR | 2026-12-06 | VERIFIED |
| `sandbox` keys | `enabled, failIfUnavailable, autoAllowBashIfSandboxed, excludedCommands, allowUnsandboxedCommands, enableWeakerNestedSandbox, enableWeakerNetworkIsolation, allowAppleEvents, allowNestedUserNamespaces, bwrapPath, socatPath, ignoreViolations, ripgrep` + `filesystem.{allowWrite,denyWrite,denyRead,allowRead,allowManagedReadPathsOnly,disabled}`, `network.{allowUnixSockets,allowAllUnixSockets,allowLocalBinding,allowMachLookup,allowedDomains,deniedDomains,strictAllowlist,allowManagedDomainsOnly,httpProxyPort,socksProxyPort,tlsTerminate}`, `credentials.{files,envVars,allowPlaintextInject,awsPairs,sigv4}` | SR | 2026-12-06 | VERIFIED |
| `cleanupPeriodDays` default 30, min 1; `0` fails validation | `"cleanupPeriodDays": 3650` | SR | 2026-12-06 | VERIFIED |
| `includeCoAuthoredBy` deprecated since v2.0.62; replaced by `attribution` (`commit`, `pr`, `sessionUrl`); `attribution: false` needs v2.1.281+ | `"attribution": {"commit":"","pr":"","sessionUrl":false}` | SR | 2026-12-06 | VERIFIED |
| `enabledPlugins` keyed `plugin@marketplace`; project beats user, so to opt out of a project-enabled plugin set `false` in `.claude/settings.local.json` (user `false` does NOT win) | `"enabledPlugins": {"x@mkt": false}` | SR | 2026-12-06 | VERIFIED |
| `enableAllProjectMcpServers` / `enabledMcpjsonServers` / `disabledMcpjsonServers`; reject beats approve; repo cannot self-approve in an untrusted folder | arrays of `.mcp.json` server names | SR, MCP page | 2026-12-06 | VERIFIED |
| Auto memory keys | `autoMemoryEnabled` (default true), `autoMemoryDirectory` (abs or `~/`; default `~/.claude/projects/<project>/memory/`); env `CLAUDE_CODE_DISABLE_AUTO_MEMORY` wins | SR | 2026-12-06 | VERIFIED |
| `worktree` keys | `baseRef` (`fresh` default / `head`), `symlinkDirectories`, `sparsePaths`, `bgIsolation` (`worktree` default / `none`), `location` (desktop SSH only) | SR | 2026-12-06 | VERIFIED |
| `.worktreeinclude` file copies gitignored files into new worktrees | `.worktreeinclude` at project root | SR | 2026-12-06 | VERIFIED |
| Some keys wait for workspace trust from repo files: `permissions.allow`, `additionalDirectories`, `extraKnownMarketplaces`, most `env`; `deny`/`ask` apply immediately | n/a | S, P | 2026-12-06 | VERIFIED |
| Hooks, `env`, `apiKeyHelper`, project skill hooks/`allowed-tools` are USED even in `claude -p` in an untrusted folder | n/a | P ("What runs before you trust a folder") | 2026-12-06 | VERIFIED |

## 2. Permission rule syntax

| Fact | Syntax | Source URL | Date | Label |
|---|---|---|---|---|
| Evaluation order deny > ask > allow; first match wins; specificity irrelevant; allow cannot carve exception from deny | n/a | https://code.claude.com/docs/en/permissions | 2026-12-06 | VERIFIED |
| Deny at any scope cannot be overridden by any other scope or `--allowedTools` | n/a | P | 2026-12-06 | VERIFIED |
| Bare tool name in deny removes the tool from context | `"deny": ["Bash"]`; `Bash(*)` == `Bash` | P | 2026-12-06 | VERIFIED |
| Read/Edit paths use gitignore syntax: `//abs`, `~/home`, `/relative-to-settings-source`, `path` or `./path` relative to cwd | `Read(//etc/**)`, `Read(~/.ssh/**)`, `Edit(/src/**)`, `Read(.env)` | P | 2026-12-06 | VERIFIED |
| Single leading `/` is NOT absolute; in user settings `/x` anchors at `~/.claude/x` | use `//` for absolute | P | 2026-12-06 | VERIFIED |
| Bare filename matches any depth (`Read(.env)` == `Read(**/.env)`); `src/**` is deeper in deny/ask than in allow | n/a | P | 2026-12-06 | VERIFIED |
| `Write(path)`, `Glob(path)`, `Grep(path)` path rules never match; use `Edit(...)`/`Read(...)` | n/a | P | 2026-12-06 | VERIFIED |
| `.claudeignore` has no effect; use Read deny rules | n/a | P | 2026-12-06 | VERIFIED |
| Read/Edit denies are not a hard boundary for Bash (e.g. `grep -r`, scripts) – use sandbox | n/a | P, SR | 2026-12-06 | VERIFIED |
| Bash `*` matches any text incl. spaces; `Bash(ls *)` matches `ls` but not `lsof`; `Bash(ls*)` matches `lsof`; `:*` is an equivalent trailing wildcard only at end | `Bash(npm run *)`, `Bash(ls:*)` | P | 2026-12-06 | VERIFIED |
| Compound commands split on `&&`, `||`, `;`, `|`, `|&`, `&`, newline; every subcommand must be allowed; deny/ask match any subcommand incl. `$()` and loop bodies | n/a | P | 2026-12-06 | VERIFIED |
| Stripped wrappers: `timeout`, `time`, `nice`, `nohup`, `stdbuf`, `command`, `builtin`, `noglob`, bare `xargs`; `npx`, `docker exec`, `direnv exec` NOT stripped | n/a | P | 2026-12-06 | VERIFIED |
| Bash rule does not stop `/usr/bin/curl`, `sh -c '...'`, `git -C . push` | n/a | P | 2026-12-06 | VERIFIED |
| WebFetch domain rules; `*.example.com` excludes apex; bare `WebFetch` vs `WebFetch(domain:*)` differ (only domain form feeds sandbox allowlist) | `WebFetch(domain:github.com)` | P | 2026-12-06 | VERIFIED |
| MCP rules: `mcp__server`, `mcp__server__*`, `mcp__server__tool`; allow globs only after literal `mcp__<server>__`; `mcp__` rules with parentheses skipped in settings | `mcp__github__get_*` | P, SR | 2026-12-06 | VERIFIED |
| Plugin MCP server rule form | `mcp__plugin_<plugin>_<server>__*` | P | 2026-12-06 | VERIFIED |
| Parameter rules (deny/ask only) | `Agent(model:opus)`, `Bash(run_in_background:true)`, `Bash(dangerouslyDisableSandbox:true)` | P | 2026-12-06 | VERIFIED |
| Subagent rules | `Agent(Explore)`, `Agent(my-agent)` | P | 2026-12-06 | VERIFIED |

## 3. Hooks

| Fact | Syntax | Source URL | Date | Label |
|---|---|---|---|---|
| Events: SessionStart, Setup, UserPromptSubmit, UserPromptExpansion, PreSkillShellCommand, PreToolUse, PermissionRequest, PermissionDenied, PostToolUse, PostToolUseFailure, PostToolBatch, Notification, MessageDisplay, SubagentStart, SubagentStop, TaskCreated, TaskCompleted, Stop, StopFailure, TeammateIdle, InstructionsLoaded, ConfigChange, CwdChanged, DirectoryAdded, FileChanged, WorktreeCreate, WorktreeRemove, PreCompact, PostCompact, PreModelSwitch, PostModelSwitch, Elicitation, ElicitationResult, SessionEnd | `"hooks": {"PreToolUse":[{"matcher":"Bash","hooks":[{"type":"command","command":"..."}]}]}` | https://code.claude.com/docs/en/hooks | 2026-12-06 | VERIFIED (some events may be newer than 2.1.319) |
| Handler types | `command`, `http`, `mcp_tool`, `prompt`, `agent` (agent = experimental) | H | 2026-12-06 | VERIFIED |
| Matcher: `*`/empty = all; only `[A-Za-z0-9_- ,|]` = exact list (`|` or `,`); anything else = unanchored JS regex | `"Edit|Write"`, `"^Edit$"`, `"mcp__memory__.*"` | H | 2026-12-06 | VERIFIED |
| Matcher must be a string, not an array (array under PreToolUse breaks the file's other hooks) | n/a | https://code.claude.com/docs/en/debug-your-config | 2026-12-06 | VERIFIED |
| SessionStart matcher values | `startup`, `resume`, `clear`, `compact`, `fork` | H | 2026-12-06 | VERIFIED |
| `if` field: one permission rule per handler, best-effort filter | `"if": "Bash(git *)"` | H | 2026-12-06 | VERIFIED |
| Common stdin fields | `session_id`, `prompt_id`, `transcript_path`, `cwd`, `scratchpad_dir`, `permission_mode`, `effort`, `hook_event_name`, (+`agent_id`,`agent_type`), event fields e.g. `tool_name`,`tool_input`,`tool_use_id` | H | 2026-12-06 | VERIFIED |
| Exit 0 = success (JSON applied); exit 2 = blocking error (stderr is reason) on blockable events; other codes = non-blocking (unless `onFailure:"block"`, v2.1.295+) | n/a | H | 2026-12-06 | VERIFIED |
| Exit 2 ignored as block on PostToolUse/Notification/SessionStart etc.; blocks PreToolUse, UserPromptSubmit, Stop, SubagentStop, PostToolBatch, ConfigChange, TaskCreated/Completed | n/a | H | 2026-12-06 | VERIFIED |
| Universal JSON fields | `continue`, `stopReason`, `suppressOutput` (documented as having no effect), `systemMessage`, `terminalSequence` | H | 2026-12-06 | VERIFIED |
| PreToolUse decision in `hookSpecificOutput`; top-level `decision`/`reason` deprecated for PreToolUse | `{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"allow|deny|ask|defer","permissionDecisionReason":"...","updatedInput":{...},"additionalContext":"..."}}` | H | 2026-12-06 | VERIFIED |
| Multi-hook precedence | `deny > defer > ask > allow` | H | 2026-12-06 | VERIFIED |
| Default timeouts (seconds): 600 command/http/mcp_tool; 30 prompt; 60 agent; 30 on UserPromptSubmit/model-switch events | `"timeout": 30` | H | 2026-12-06 | VERIFIED |
| Timed-out PreToolUse hook does NOT block (falls through to permission flow) | n/a | H | 2026-12-06 | VERIFIED |
| Matching hooks run in parallel; identical handlers across settings files dedupe | n/a | H | 2026-12-06 | VERIFIED |
| Env vars exported to hooks | `CLAUDE_PROJECT_DIR`, `CLAUDE_PLUGIN_ROOT`, `CLAUDE_PLUGIN_DATA`; `CLAUDE_ENV_FILE` (SessionStart only); no `$CLAUDE_MODEL` | H | 2026-12-06 | VERIFIED |
| stdout/additionalContext capped at 10,000 chars each | n/a | H | 2026-12-06 | VERIFIED |
| Hook JSON must be the only stdout (shell profile echo breaks it) | n/a | H | 2026-12-06 | VERIFIED |
| Settings edits to hooks apply without restart | n/a | S, debug-your-config | 2026-12-06 | VERIFIED |

## 4. Subagents

| Fact | Syntax | Source URL | Date | Label |
|---|---|---|---|---|
| Locations/priority: managed (1) > `--agents` (2) > `.claude/agents/` (3) > `~/.claude/agents/` (4) > plugin `agents/` (5); scanned recursively | `.claude/agents/<any>.md` | https://code.claude.com/docs/en/sub-agents | 2026-12-06 | VERIFIED |
| Required frontmatter: `name`, `description` only; filename need not match; `name` cannot contain `:` | YAML between `---` | sub-agents | 2026-12-06 | VERIFIED |
| Optional fields (camelCase; unknown fields silently ignored) | `tools`, `disallowedTools`, `model` (`sonnet`/`opus`/`haiku`/`fable`/full id/`inherit`), `permissionMode`, `maxTurns`, `autoCompactWindow`, `skills`, `mcpServers`, `hooks`, `memory` (`user`/`project`/`local`), `background`, `omitClaudeMd`, `effort`, `isolation: worktree`, `color`, `initialPrompt`, `experimental.cacheTtl` | sub-agents | 2026-12-06 | VERIFIED (some fields gated >2.1.296) |
| `permissionMode`, `mcpServers`, `hooks` ignored for plugin subagents | n/a | sub-agents | 2026-12-06 | VERIFIED |
| "use proactively" in description encourages auto-delegation (documented convention) | `description: ... Use proactively after code changes.` | sub-agents | 2026-12-06 | VERIFIED |
| Combined descriptions > 15,000 tokens -> startup warning | n/a | sub-agents | 2026-12-06 | VERIFIED |
| Custom subagents spawned from main conversation start in background by default | n/a | sub-agents | 2026-12-06 | VERIFIED |

## 5. Skills

| Fact | Syntax | Source URL | Date | Label |
|---|---|---|---|---|
| Locations | enterprise (managed dir) `.claude/skills/<n>/SKILL.md`; personal `~/.claude/skills/<n>/SKILL.md`; project `.claude/skills/<n>/SKILL.md`; nested subdir; `--add-dir`; plugin `<plugin>/skills/<n>/SKILL.md` (`/plugin:skill`) | https://code.claude.com/docs/en/skills | 2026-12-06 | VERIFIED |
| Custom commands merged into skills; `.claude/commands/*.md` still works (no `name`/`paths`); skill wins on name clash | n/a | skills | 2026-12-06 | VERIFIED |
| Frontmatter fields (kebab-case except `when_to_use`; all optional; unknown ignored) | `name`, `description`, `when_to_use`, `argument-hint`, `arguments`, `disable-model-invocation`, `user-invocable`, `allowed-tools`, `disallowed-tools`, `model`, `effort`, `context: fork`, `agent`, `background`, `hooks`, `paths`, `shell`, `metadata`, `license`, `compatibility` | skills | 2026-12-06 | VERIFIED |
| `description`+`when_to_use` truncated at 1,536 chars in listing | n/a | skills | 2026-12-06 | VERIFIED |
| `disable-model-invocation: true` -> description not in context, only user `/name`; `user-invocable: false` -> hidden from `/` menu | n/a | skills | 2026-12-06 | VERIFIED |
| `allowed-tools` grant lasts until next user message; applied even in `-p` in untrusted folder (review repo skills) | `allowed-tools: Bash(git add *) Bash(git commit *)` | skills | 2026-12-06 | VERIFIED |
| Reserved folder names `synced`, `anthropic-skills*` | n/a | skills | 2026-12-06 | VERIFIED |

## 6. Plugins and marketplaces

| Fact | Syntax | Source URL | Date | Label |
|---|---|---|---|---|
| Install with scope (default user) | `claude plugin install <p>@<mkt> --scope user|project|local` | local `claude plugin install --help`; https://code.claude.com/docs/en/plugins/install | 2026-12-06 | VERIFIED |
| No per-plugin `@version` flag on install; pinning is done at marketplace source (`#ref`) or marketplace entry (`ref` + 40-char `sha`) | `claude plugin marketplace add owner/repo#v1.2.0`; entry `"source":{"source":"github","repo":"o/r","ref":"v2.0.0","sha":"<40hex>"}` | install; https://code.claude.com/docs/en/plugins/marketplace-reference | 2026-12-06 | PARTIALLY_VERIFIED (no install-time version pin found) |
| Pinning a marketplace `ref` to a commit SHA requires v2.1.324+ (NOT installed 2.1.319); refused for reserved names like `claude-plugins-official` | `"ref": "<full sha>"` | marketplace-reference | 2026-12-06 | VERIFIED |
| `extraKnownMarketplaces` (alias `additionalMarketplaces`): `source` types `github`/`git`/`url`/`file`/`directory`(/`settings`), optional `autoUpdate`; honored from repo only after trust | see SR example | SR | 2026-12-06 | VERIFIED |
| `autoUpdate` default: true for official Anthropic marketplaces, false for third-party | n/a | SR | 2026-12-06 | VERIFIED |
| Project `enabledPlugins` does not install plugins; each user installs | n/a | SR | 2026-12-06 | VERIFIED |
| Enable/disable commands | `claude plugin enable|disable <p>@<mkt>`; `--plugin-dir <path>` for session-only | local help, install | 2026-12-06 | VERIFIED |
| `claude plugin marketplace update` refreshes listings but does not update installed plugins | n/a | install | 2026-12-06 | VERIFIED |

## 7. MCP

| Fact | Syntax | Source URL | Date | Label |
|---|---|---|---|---|
| Add syntax; scope default `local` | `claude mcp add [-s local|user|project] [-t stdio|sse|http] [-e K=V] [-H "h: v"] <name> <cmdOrUrl> [args...]`; stdio: `claude mcp add n -- cmd args` | local `claude mcp add --help` | 2026-12-06 | VERIFIED |
| Storage: local & user in `~/.claude.json` (local under `projects["<path>"].mcpServers`); project in `.mcp.json` at repo root | `{"mcpServers":{"n":{"type":"http","url":"..."}}}` | https://code.claude.com/docs/en/mcp | 2026-12-06 | VERIFIED |
| Precedence for same name: local > project > user > plugin > claude.ai connectors; entire entry used, no field merge | n/a | mcp | 2026-12-06 | VERIFIED |
| Env expansion in `command`, `args`, `env`, `url`, `headers` | `${VAR}`, `${VAR:-default}` | mcp | 2026-12-06 | VERIFIED |
| Project servers need approval in interactive sessions; `claude mcp reset-project-choices` resets; `-p`/SDK load them WITHOUT asking | n/a | mcp, local `claude mcp --help` | 2026-12-06 | VERIFIED |
| Other subcommands | `add-json`, `get`, `list`, `remove`, `login`, `logout`, `serve`, `add-from-claude-desktop` | local help | 2026-12-06 | VERIFIED |
| Lock down: `--strict-mcp-config` + `--mcp-config`, `--setting-sources`, `disabledMcpjsonServers` | n/a | mcp, local help | 2026-12-06 | VERIFIED |

## 8. Memory

| Fact | Syntax | Source URL | Date | Label |
|---|---|---|---|---|
| Locations: managed (`/etc/claude-code/CLAUDE.md` on Linux), user `~/.claude/CLAUDE.md`, project `./CLAUDE.md` or `./.claude/CLAUDE.md`, local `./CLAUDE.local.md` | n/a | https://code.claude.com/docs/en/memory | 2026-12-06 | VERIFIED |
| Ancestor CLAUDE.md files load at launch, concatenated root->cwd; subdirectory files load on demand | n/a | memory | 2026-12-06 | VERIFIED |
| Imports: `@path`, relative to importing file, recursive max depth **4 hops**; escape spaces with `\ `, quoted paths not imported | `@AGENTS.md` | memory | 2026-12-06 | VERIFIED |
| `.claude/rules/*.md` (recursive), optional `paths` frontmatter for path-scoped rules; user-level rules supported | n/a | memory | 2026-12-06 | VERIFIED |
| AGENTS.md read natively (v2.1.277+) only when no `CLAUDE.md`/`.claude/CLAUDE.md`/`CLAUDE.local.md` in cwd or ancestors (default `claude-md-or-agents-md`); importing via `@AGENTS.md` still works | `/config` -> Project instructions; or `pluginConfigs["cc-plugin-agents-md@builtin"].options.instructionFiles` (user/managed/--settings only) | memory | 2026-12-06 | VERIFIED |
| `AGENTS.local.md`, `AGENTS.override.md`, `.agents/` are not read | n/a | memory | 2026-12-06 | VERIFIED |
| Auto memory: `~/.claude/projects/<project>/memory/MEMORY.md`, first 200 lines or 25KB loaded; topic files on demand; shared across worktrees of a repo; not loaded into subagents (except forks) | n/a | memory | 2026-12-06 | VERIFIED |
| Block HTML comments in CLAUDE.md are stripped from context | `<!-- note -->` | memory | 2026-12-06 | VERIFIED |
| Target < 200 lines per CLAUDE.md; imports don't reduce context cost; files > 4 MiB skipped | n/a | memory | 2026-12-06 | VERIFIED |

## 9. Statusline

| Fact | Syntax | Source URL | Date | Label |
|---|---|---|---|---|
| Config | `"statusLine":{"type":"command","command":"~/.claude/statusline.sh","padding":0,"refreshInterval":5}` | https://code.claude.com/docs/en/statusline | 2026-12-06 | VERIFIED |
| JSON stdin fields | `model.id`, `model.display_name`, `workspace.current_dir`, `workspace.project_dir`, `workspace.added_dirs`, `workspace.git_worktree`, `workspace.repo.{host,owner,name}`, `cost.total_cost_usd`, `cost.total_duration_ms`, `cost.total_api_duration_ms`, `cost.total_lines_added/removed`, `context_window.{total_input_tokens,total_output_tokens,context_window_size,used_percentage,remaining_percentage,current_usage}`, `effort.level`, `thinking.enabled`, `rate_limits.five_hour/seven_day.{used_percentage,resets_at}`, `rate_limits.spend_limit.*`, `prompt.id`, `output_style.name`, `agent.name`, `pr.*`, `worktree.*`, `vim.mode` | statusline | 2026-12-06 | VERIFIED (fields may postdate 2.1.319) |
| `used_percentage` = % of auto-compact window since v2.1.336; on installed 2.1.319 it is % of `context_window_size` | `total_input_tokens*100/context_window_size` for full window | statusline, CHANGELOG 2.1.336 | 2026-12-06 | VERIFIED |
| Runs on new assistant message, `/compact`, mode change, timer; 300 ms debounce; in-flight run cancelled | n/a | statusline | 2026-12-06 | VERIFIED |

## 10. Sandboxing

| Fact | Syntax | Source URL | Date | Label |
|---|---|---|---|---|
| Linux/WSL2 needs `bubblewrap` + `socat`; ripgrep bundled; seccomp filter optional (`@anthropic-ai/sandbox-runtime`) | `sudo apt-get install bubblewrap socat` | https://code.claude.com/docs/en/sandboxing | 2026-12-06 | VERIFIED |
| Without `failIfUnavailable: true`, a sandbox that can't start silently falls back to unsandboxed | `"sandbox":{"enabled":true,"failIfUnavailable":true}` | SR | 2026-12-06 | VERIFIED |
| Ubuntu AppArmor `kernel.apparmor_restrict_unprivileged_userns=1` stops bwrap; fix = AppArmor profile `/etc/apparmor.d/bwrap` (`profile bwrap /usr/bin/bwrap flags=(unconfined) { userns, }`) + `systemctl reload apparmor`, or global `sysctl -w ...=0` (until reboot) | see page | sandboxing | 2026-12-06 | VERIFIED |
| Symptoms: `bwrap: setting up uid map: Permission denied`, `bwrap: loopback: Failed RTM_NEWADDR` | n/a | sandboxing | 2026-12-06 | VERIFIED |
| Local machine state: `kernel.apparmor_restrict_unprivileged_userns = 1`, `/usr/bin/bwrap` and `/usr/bin/socat` present, **no `/etc/apparmor.d/bwrap`** -> sandbox likely cannot start | `sysctl`, `which`, `ls` | local commands | 2026-12-06 | VERIFIED (local); sandbox start itself not tested |
| Unsandboxed retry via `dangerouslyDisableSandbox`; disable with strict mode | `"allowUnsandboxedCommands": false`; ask rule `Bash(dangerouslyDisableSandbox:true)` | sandboxing | 2026-12-06 | VERIFIED |
| `autoAllowBashIfSandboxed` default changed true -> false in v2.1.324/325; installed 2.1.319 still defaults **true** | `"autoAllowBashIfSandboxed": true` explicit | SR, CHANGELOG 2.1.325 | 2026-12-06 | VERIFIED |
| `excludedCommands` uses Bash rule syntax; must cover every subcommand | `["docker *"]` | SR | 2026-12-06 | VERIFIED |
| Inside unprivileged containers use `enableWeakerNestedSandbox` (weaker) | n/a | sandboxing | 2026-12-06 | VERIFIED |

## 11. Verification commands

| Fact | Syntax | Source URL | Date | Label |
|---|---|---|---|---|
| `claude doctor`: read-only install + settings diagnostics, lists rejected settings entries, reads settings without trust prompt; `/doctor` in-session can propose fixes | `claude doctor` | local `claude doctor --help`; https://code.claude.com/docs/en/debug-your-config | 2026-12-06 | VERIFIED |
| `/status` shows "Setting sources"; `/context`, `/memory`, `/skills`, `/hooks`, `/mcp`, `/permissions`, `/debug` | slash commands | debug-your-config | 2026-12-06 | VERIFIED |
| Debug log | `claude --debug[=hooks,mcp]`, log at `~/.claude/debug/<session-id>.txt` | local help, debug-your-config | 2026-12-06 | VERIFIED |
| There is **no `claude config` subcommand** on 2.1.319 (`claude config --help` prints top-level help); use `/config` or edit files | `/config key=value` | local `claude --help` Commands list; S | 2026-12-06 | VERIFIED |
| `claude mcp list/get` show pending approval status | n/a | local help | 2026-12-06 | VERIFIED |
| Isolation flags for audit runs | `--setting-sources user,project,local`, `--settings`, `--bare`, `--strict-mcp-config` | local help | 2026-12-06 | VERIFIED |

## 12. Best practices

| Fact | Syntax | Source URL | Date | Label |
|---|---|---|---|---|
| Keep CLAUDE.md short; only what Claude can't infer (verify commands, misleading code, off-repo decisions, repeated corrections) | n/a | https://code.claude.com/docs/en/best-practices | 2026-12-06 | VERIFIED |
| Target < 200 lines per CLAUDE.md | n/a | memory | 2026-12-06 | VERIFIED |
| Rules that can't have exceptions -> hooks, deny rules, managed settings (deterministic), not CLAUDE.md | n/a | best-practices | 2026-12-06 | VERIFIED |
| Drop old advice: IMPORTANT/ALL CAPS emphasis, "think harder" (use effort; `ultrathink` still works per turn), describing architecture/file layout in CLAUDE.md, delegating to subagents "for better answers" | n/a | best-practices | 2026-12-06 | VERIFIED |
| Give Claude a check to run; enforce with Stop hook | n/a | best-practices | 2026-12-06 | VERIFIED |

## Differences vs common assumptions

1. **Docs are ahead of the installed CLI.** Live docs cover up to v2.1.337; installed is 2.1.319. Version-gated items that do NOT apply locally: marketplace `ref` = commit SHA (2.1.324+), `autoAllowBashIfSandboxed` default `false` (2.1.324/325+; locally still `true`), statusline `used_percentage` vs auto-compact window (2.1.336+), MCP skills (2.1.331+). Update before relying on these.
2. **Settings are strict JSON** – no comments, no trailing commas (common JSONC assumption is wrong).
3. **`defaultMode: "auto"` / `"bypassPermissions"` in project or local settings is ignored** – only user/managed/`--settings`.
4. **User-level `enabledPlugins: false` cannot disable a project-enabled plugin**; use `.claude/settings.local.json`.
5. **`/path` in permission rules is not absolute** (`//path` is); in user settings `/x` means `~/.claude/x`.
6. **`Write(...)`, `Grep(...)`, `Glob(...)` path rules silently never match**; `.claudeignore` does nothing.
7. **Bash deny rules are not a security boundary** (`/usr/bin/curl`, `sh -c`, `git -C`); use sandbox + hooks.
8. **Hook timeout default is 600 s for command hooks** (not 60), and a timed-out PreToolUse hook does not block. Exit 1 does not block; only exit 2 (or `onFailure: "block"`).
9. **Repository hooks, `env`, `apiKeyHelper` and skill `allowed-tools` run in `claude -p` even in never-trusted folders**, and `.mcp.json` servers connect without approval in `-p`/SDK.
10. **AGENTS.md is read natively only when no CLAUDE.md exists** up the tree. AK-Core has both, so AGENTS.md reaches context only via the `@AGENTS.md` import in CLAUDE.md (correct as configured).
11. **`includeCoAuthoredBy` is deprecated** (since v2.0.62) in favor of `attribution`.
12. **`effortLevel` setting accepts `low|medium|high|xhigh` only**; `max` is CLI/frontmatter only. `/effort` writes `modelSettings`, not `effortLevel`.
13. **No `claude config` CLI subcommand** in 2.1.319.
14. **Plugins have no install-time `@version` pin**; reproducibility comes from pinning the marketplace source/entry.
15. **This machine: AppArmor userns restriction is ON and no bwrap profile exists** – enabling `sandbox.enabled` without the profile and without `failIfUnavailable: true` would likely silently run unsandboxed (not tested).

## Observed agent-directed text in sources

- Each fetched doc page starts with a block telling readers to fetch `https://code.claude.com/docs/llms.txt` for the documentation index. Benign navigation hint; not acted on beyond using it as an index. No other instructions aimed at AI agents were found (grep for "ignore previous"/"disregard" returned nothing).
