# AK-PREP Tooling and Structure Inventory (pre-change baseline)

Date: 2026-12-06 (UTC). Scope: owner request "scan skills, plugins, tools, MCP, agents and file structure" + PREP-01 step 1.
Method: shell inventory by file/key names; secret values never read (see EVIDENCE.md EV-PREP-00).
Status: VERIFIED for facts below (commands re-runnable); scores are preliminary and become final in `SETUP-AUDIT.md`.

## 1. Conflicts and findings raised by this scan

| ID | Severity | Finding | Evidence | Proposed action |
|---|---|---|---|---|
| CONFLICT-PREP-001 | major | `ai/AK Default.zip` sha256 is `fc4588e38489082c82599cb80e3e0b32464e9da422a71e5575e33c803d3bbf80`, not the `e3a919b8…9129` stated in the AK-PREP prompt "verified starting state". | `sha256sum "ai/AK Default.zip"` (2026-12-06) | Record actual hash in DS governance; owner to confirm which export the stated hash referred to. ZIP stays excluded from git either way. |
| FIND-PREP-001 | major | `~/.claude/settings.json` is not strict JSON (trailing comma after `env.PATH`, line 4). Strict parsers (`jq`) fail; validation tooling cannot read it. | `node -e JSON.parse(...)` → "Expected double-quoted property name … line 4 column 3" | Rewrite as strict JSON in PREP-01 (installed from `tooling/claude/global/`). |
| FIND-PREP-002 | major | Zero `permissions.deny` and zero `ask` rules globally and in `settings.local.json`; `defaultMode: auto`; `skipDangerousModePermissionPrompt: true`; sandbox now `enabled: false`. Nothing blocks reads of `.env*`, `~/.ssh`, `git push --force`, etc. | settings summary below | PREP-01 deny baseline (prompt §PREP-01.4). |
| FIND-PREP-003 | major | No commit/tag signing configured (BLK-002). D-07 needs a signed tag. | `git config --get user.signingkey` empty; 0 GPG secret keys | Owner chooses SSH or GPG signing before CP-4. |
| FIND-PREP-004 | minor | Global `CLAUDE.md` holds personal profile text ("Abdullah's Second Mind", "Founder"), references `ruflo`/`.swarm/`, model routing names; `spinnerVerbs` reference "Cognitum"/swarm tooling not installed. Violates D-13 intent. | `~/.claude/CLAUDE.md`, `settings.json.spinnerVerbs` | Replace with lean project-agnostic global CLAUDE.md (≤60 lines). |
| FIND-PREP-005 | minor | Global `~/.codex/AGENTS.md` (54 lines) names "Grok Build (formerly Cursor) executes implementation tasks" as current fact; D-12 says disabled until AK3 + ADR. It also lacks the D-11c AK Default line. | `~/.codex/AGENTS.md` line 4 | Rewrite in PREP-01 (Codex section). |
| FIND-PREP-006 | minor | Codex has no trusted-project entry for the repo (0 `[projects.*]` sections); profiles exist as separate files `review.config.toml` (read-only, never, xhigh) and `research.config.toml`, model unpinned by design. Profile-file mechanism must be verified against official Codex docs. | `~/.codex/config.toml` header comments | Verify in PREP-01 research; add `ak-review` / `ak-task` per prompt. |
| FIND-PREP-007 | minor | Plugins pinned to git SHAs or semver in the plugin cache, but nothing in a repo records them; 33 installed (22 enabled) incl. unrelated stacks (laravel-boost, php-lsp, data-engineering) that load in every session; `laravel-boost` MCP fails (`php` not installed). | `installed_plugins.json`, session MCP status | Propose per-project enablement; disable unrelated plugins for AK-Core at project scope. |
| FIND-PREP-008 | minor | Second worktree of this repo exists from another tool (`~/.local/share/kilo/worktree-pool/…/tan-spider`, detached `7dfe25a`). | `git worktree list` | Leave untouched; owner decides cleanup. |
| FIND-PREP-009 | info | `.remember/` (plugin journal, 20 files) lives in the repo root, untracked, with its own `.gitignore`. | `find .remember` | Add to root `.gitignore` in PREP-04 (state, not source). |
| CONFLICT-PREP-002 | major | AK-CORE.md 24.3 deny list protects AGENTS.md, CLAUDE.md, .claude/settings*.json and .claude/hooks/** immediately, but AK-PREP (PREP-01, PREP-04, PREP-05) must edit exactly those files under owner-approved CRs. | AK-CORE.md 24.3 lines 2284–2287, 2317 | Stage self-protection; activate at end of PREP-05 (PD-003); include in the AK-PREP CR. |
| CONFLICT-PREP-003 | major | AK-PREP prompt D-05 and AK-CORE.md 23.3/24.x expect a Codex MCP server registered in Claude Code; `codex mcp-server` was removed in Codex 0.154.0. Also `gpt-6.2-astra` (prompt) is not in the account catalog (Free plan). | evidence/prep-01/codex-cli-checks.txt, codex-models.txt | Adapters only via `codex exec` (PD-005); model PD-004; CR in PREP-05. |
| FIND-PREP-011 | major | Model aliases are remapped in the Claude Code process environment: `ANTHROPIC_DEFAULT_SONNET_MODEL`, `_HAIKU_`, `_OPUS_`, `_FABLE_MODEL` and `ANTHROPIC_BASE_URL` are set (values not read). A subagent with `model: sonnet` failed with HTTP 404 for a local model id (`qwen3.5:9b`); WebFetch failed the same way (`qwen3-vl:8b-instruct`). Not set in shell rc files; source is the app/launcher environment. | failed agent run 2026-12-06T20:31Z; `compgen -e` (names only) | Subagents use `model: inherit` (applied). Owner to decide whether the alias overrides are intended. |
| FIND-PREP-012 | major | Secrets are exported into every agent shell: `ANTHROPIC_API_KEY`, `ANTHROPIC_AUTH_TOKEN`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `PGPASSWORD`, `GITHUB_TOKEN`, `GITHUB_PERSONAL_ACCESS_TOKEN`, `BRAVE_API_KEY`, `PSI_API_KEY`, `GOOGLE_APPLICATION_CREDENTIALS` (names only; values never read). Any tool or MCP server spawned by an agent inherits them. | `compgen -e` 2026-12-06 | Move to per-command injection (keyring / `op run`-style) or scope them to the processes that need them; guard-bash blocks env dumps meanwhile. Owner decision. |
| FIND-PREP-010 | info | 12 DS files missing vs the 1.4.0 checksum list (514/526 OK) — matches the prompt's table exactly. | `sha256sum -c --quiet` from DS root | Restore in PREP-04. |

## 2. Claude Code — global (`~/.claude`, `~/.claude.json`)

| Area | Current state |
|---|---|
| Version | Claude Code 2.1.319 |
| settings.json keys | env(PATH only), permissions, model=`sonnet`, enableAllProjectMcpServers=false, hooks, worktree.baseRef=fresh, enableWorkflows, statusLine, enabledPlugins, extraKnownMarketplaces, outputStyle=`Concise`, sandbox{enabled:false, allowUnsandboxedCommands:false}, spinnerVerbs, pluginConfigs (agents-md: claude-md-and-agents-md), tui=fullscreen, skipDangerousModePermissionPrompt=true, theme, editorMode, verbose=true, remoteControlAtStartup=true, agentPushNotifEnabled |
| Permissions | defaultMode `auto`; allow 64 (+7 in settings.local.json); deny 0; ask 0 |
| Hooks | PostToolUse(Bash) → daily-report `on-commit.mjs`; SessionEnd → daily-report `on-session-end.mjs` |
| Statusline | caveman plugin script resolved by `ls` glob of plugin cache (version-unpinned path) |
| CLAUDE.md | personal "Global Operating Charter" (see FIND-PREP-004) |
| Skills (user) | `daily-report` only |
| agents/ commands/ rules/ output-styles/ hooks/ | empty |
| MCP (user scope, ~/.claude.json) | none; project entry for AK-Core: no servers, trust accepted |
| Marketplaces | claude-plugins-official (anthropics/claude-plugins-official), nx-claude-plugins (nrwl/nx-ai-agents-config), caveman (JuliusBrussee/caveman) |
| Backups dir | `~/.claude/backups` + two `settings.json.bak-*` files and `SETUP-AUDIT-2026-07-11.md` from an earlier setup pass |

### Installed plugins (33; scope user unless noted)

Enabled (22): superpowers 7.0.0, context7 @0412be76f50a, code-review 1.0.1, code-simplifier 1.0.0, playwright @0412be76f50a,
claude-md-management 1.0.0, claude-code-setup 1.0.0, chrome-devtools-mcp 1.11.0, remember 0.43.1, frontend-design 1.1.1,
github @0412be76f50a, feature-dev 1.0.1, commit-commands 1.0.1, security-guidance 2.0.18, agent-sdk-dev 1.0.1,
explanatory-output-style 1.0.1, playground @0412be76f50a, php-lsp 1.0.0, laravel-boost @0412be76f50a, data-engineering 0.1.0,
typescript-lsp 1.0.0, caveman @0d95a81d35a9.
Disabled (10): plugin-dev, prisma, ralph-loop, serena, sentry, qodo-skills, sourcegraph, coderabbit, postman, figma.
Project-scope: nx@nx-claude-plugins 0.2.34.

Additional plugins visible in this desktop session come from the claude.ai account / Cowork plugin set (design, engineering,
marketing, product-management, ui-color-palette, seo, gtm, astronomer-data, ui-ux-behaves, …) and are not in `~/.claude`.
MCP connection state at session start: github/asana/hubspot fail (auth server lacks dynamic client registration);
laravel-boost fails (`php` missing); figma-desktop/sketch refused; penpot/gitlab unconfigured; axe MCP closed.

## 3. Codex (`~/.codex`)

| Area | Current state |
|---|---|
| Version | codex-cli 0.173.0 (latest per local version.json, checked 2026-12-03) |
| config.toml | approval_policy=on-request, sandbox_mode=workspace-write, model_reasoning_effort=high, web_search=cached, network_access=false, history=save-all; model intentionally unpinned; no trusted projects; no MCP servers |
| Profiles | `review.config.toml` (read-only, approval never, xhigh); `research.config.toml` (read-only, on-request, xhigh). No `ak-review`/`ak-task` |
| AGENTS.md | 54-line global reviewer charter (FIND-PREP-005) |
| skills/ plugins/ | skills empty; plugins/cache only |
| Credentials | `auth.json` present (not read) |

## 4. Repository (`~/projects/AK-Core`, branch `agent/claude/ak-prep` from `main@7dfe25a`)

| Path | Files | Size | Tracked | Note |
|---|---|---|---|---|
| root spec set (AK-CORE*.md ×6, Plan, Master-Prompt, readme.md) | 9 | — | yes | spec package |
| AGENTS.md, CLAUDE.md | 2 | — | no | bootstrap edition |
| PROMPT-claude-code-AK-PREP.md | 1 | 31.5 KB | no | owner's AK-PREP prompt (Cowork-authored copy) |
| ai/AK_Default_Design_System/ | 631 | 5.2 MB | no | DS source + generated output; 12 files missing |
| ai/AK Default.zip | 1 | 3.2 MB | no | incomplete export; never commit |
| ai/Claude outputs/ | 15 | 256 KB | no | checksums, duplicates, Cowork handoffs |
| ai/handoffs/ | 9 | 316 KB | no | holds 8 of the 12 missing DS files under wrong names |
| ai/prep/ | 9 | — | no | this stage |
| .remember/ | 20 | — | no | plugin journal |
| .claude/ | 1 (`.cc-writes`) | — | no | no settings, hooks or skills yet |
| .mcp.json, .gitignore, .gitattributes, .editorconfig | 0 | — | — | absent |

Total files outside `.git`: 696.

## 5. Preliminary scores (0–5, pre-change; finalized in SETUP-AUDIT.md after doc research)

| Dimension | Score | Why |
|---|---|---|
| Safety | 1 | no deny/ask rules, auto mode, dangerous-mode prompt skipped, sandbox off |
| Determinism | 1 | only daily-report hooks; no format/lint, session-start or stop-progress hooks |
| Context efficiency | 2 | long personal global CLAUDE.md; 25 plugins + many skills always listed |
| Delegation | 2 | good plugin agents exist; no project subagents, no Codex routing |
| Quality gates | 1 | no review-before-merge enforcement, no evidence capture |
| RTL / a11y / DS awareness | 1 | design plugins present but no AK Default skill |
| Reproducibility | 2 | plugin versions cached but not recorded in repo; statusline resolves by glob |
| Observability | 3 | statusline + daily-report logs + verbose |
| Portability | 1 | personal info and absolute personal paths in global files |
