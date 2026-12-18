# Claude Code + Codex setup — target design (SD-2026-12)

Date: 2026-12-17 (v8: 2026-12-18) · Status: PLANNED (canonical files IMPLEMENTED in `tooling/`, see §11) · v3: owner decisions 2026-12-17 applied (§11) after v2 review round 1 (16 findings resolved, §10) · nothing installed in the real home
Inputs: SETUP-REDESIGN-INVENTORY-2026-12-17.md (INV-01..12), owner answers Q1–Q15 (2026-12-17), AK-CORE.md Parts 0, 2.4, 23, 24; AK-CORE-CATALOG.md Parts 7, 11, 12; decisions D-02, D-11, D-12, D-13, PD-002, PD-004, PD-013.

## 0. Bottom line

Three layers, one source of truth in the AK-Core repo. v8 (owner decision after Codex review 4): a backup script takes a verified encrypted backup and prints the move-aside commands; the owner moves the old setup aside; a fresh-only installer copies the validated tree into absent destinations. No script deletes, moves or overwrites existing files.

| Layer | Path | Holds | Rule |
|---|---|---|---|
| L0 global Claude | `~/.claude`, `~/.claude.json` | lean CLAUDE.md, user settings, `ak-report` style, AK Default skills, generic reviewer agents, Context7 MCP | project-agnostic, no personal or client data (D-13) |
| L1 project (AK-Core template) | repo `AGENTS.md`, `CLAUDE.md`, `.claude/`, `.mcp.json`, `.agents/skills/` | governed rules, hooks, agents, skills, project plugins | committed; inherited by every product |
| L2 Codex | `~/.codex` | `config.toml` (daily interactive), profiles `ak-review`, `ak-task`, global `AGENTS.md`, Codex skills | reviews/tasks only through `tooling/agents/` adapters |
| Source | repo `tooling/claude/global/`, `tooling/codex/`, `tooling/backup-agent-setup.sh`, `tooling/install-agent-setup.sh` | canonical copies + manifest with SHA256 | backup = encrypt + verify + print commands; install = fresh only (absent or empty-directory destinations); undo = printed reverse `mv` (§6) |

## 1. Owner decisions applied

| Q | Decision | Design effect |
|---|---|---|
| Q1 | Wipe everything incl. logins/history/memory | Full encrypted backup + SHA256 first; owner re-logs in to Claude, Codex, gh after install |
| Q2 | Canonical config in AK-Core | `tooling/claude/{global,project,claudeai}/`, `tooling/codex/` (v3: no `tooling/setup/`; needs CR, see CR-SD-01) |
| Q3 | Laravel/PHP per project | `laravel-boost`, `php-lsp` enabled only in those repos' `.claude/settings.json` |
| Q4 | Anthropic only | No `ANTHROPIC_BASE_URL`, no `ANTHROPIC_DEFAULT_*_MODEL` remaps; install verifies none set |
| Q5 | Opus + high effort; cheaper read-only subagents | `model: "opus"`; `effortLevel: "high"` in every project's `.claude/settings.json` via a per-project template (user scope ignores it for Opus 5.5, VERIFIED code.claude.com/docs/en/model-config.md 2026-12-17); reader agents `model: sonnet` in frontmatter |
| Q6 | ChatGPT Pro ($100) | Re-pick models after re-login via `/model`; replaces PD-004 |
| Q7 | Disable claude.ai connectors/plugins in Code | `disableClaudeAiConnectors: true`, `syncClaudeAiPlugins: false`; per-project re-enable |
| Q8 | Local plugins = CATALOG TRIAL list, pinned | see §3 |
| Q9 | One style `ak-report` | `~/.claude/output-styles/ak-report.md`; caveman + explanatory removed |
| Q10 | `acceptEdits` (confirmed by owner 2026-12-17; **v5: shipped as opt-in**, CONFLICT-SD-06; **2026-12-18: CR-SD-04 approved, CONFLICT-SD-06 resolved with option 2**) | Baseline ships `permissions.defaultMode: "default"`; `install-agent-setup.sh --enable-accept-edits` sets `acceptEdits` only when AK-Core `.claude/settings.json` already pins `default` and the gate-approval deny (Codex review R-12). CR-SD-04 (approved 2026-12-18) adds the user-scope rule to Part 24.8; AK-Core `.claude/settings.json` pins `default` through CR-SD-05 (owner applies `CR-SD-05-owner.patch`), then the owner installs with `--enable-accept-edits` (§6) |
| Q11 | Fix sandbox | AppArmor `bwrap` profile first (owner runs sudo), `bwrap` probe passes, then `sandbox.enabled: true`; `failIfUnavailable` flips to `true` only after AC-05 passes |
| Q12 | REVISED 2026-12-17: secrets move to the OS keyring | No secret values in any settings `env` block and no secret-vars file. `gh` keeps its token in its own keyring entry (`gh auth login`). Other tools read tokens at process start through `~/.config/ak-setup/bin/keyring-exec.sh VAR -- cmd` (`secret-tool lookup service ak-setup account VAR`), which exports the value only into that child process; nothing is exported globally. The installer drops the `env` key from an existing `settings.json` (names printed, never values); gitleaks runs on `tooling/` |
| Q13 | auto-memory + daily-report | `remember` plugin removed; daily-report hooks stay global but generic |
| Q14 | Desktop + CLI equally | Every setting must work in both; Desktop-only gaps listed in §8 |
| Q15 | Codex also daily interactive | Default `config.toml` = interactive; reviews/tasks keep isolated profiles via adapters (CR-SD-02) |

**Decisions recorded 2026-12-18 (owner, questions window, ~15:20 Cairo):** every entry of `CRs.md` approved as
proposed: CR-SD-01..08 and CONFLICT-SD-01..05; CR-SD-04 also resolves CONFLICT-SD-06 with owner option 2 (approve
CR-SD-04 and the project delta, then install with `--enable-accept-edits`). Applied by the agent in the unprotected
targets; the protected targets of CR-SD-05 (`CLAUDE.md`, `.claude/settings.json`, `.claude/settings.local.json`) are
blocked for agents by the permission deny rules and `guard-paths`, so the owner applies `CR-SD-05-owner.patch`
(status per entry in `CRs.md`).

## 2. L0 — global Claude (`~/.claude`)

| File | Content |
|---|---|
| `CLAUDE.md` (≤ 60 lines) | Language (chat in user's language; files English), honesty and claim labels, safety red lines, engineering basics (pin, writer≠reviewer, smallest change), question format (numbered, recommendation first). Repo rules win. No AK-specific paths |
| `settings.json` | `model: "opus"`; `outputStyle: "ak-report"`; `permissions.defaultMode: "default"` (`acceptEdits` opt-in, §1 Q10); `remoteControlAtStartup: false`; `enableWorkflows: false` (enable per task); allow (read-only git/ls/jq/gh view…), ask (`git push`, `gh pr merge`, `git tag`, `gh release`, destructive git), deny (secret paths, `.env*`, force/main push, `curl\|bash`, `@latest` installs, `ak approve`, bypass flags, and self-protection: `Edit(~/.claude/settings*.json)`, `Edit(~/.claude/hooks/**)`, `Edit(~/.claude/output-styles/**)`, `Edit(~/.codex/**)`, `Edit(~/.config/ak-setup/**)`; none of these in the sandbox write allowlist); `sandbox: {enabled: true, failIfUnavailable: false, network.allowedDomains: [pinned list]}` (`failIfUnavailable` flips to `true` only after AC-05 passes, owner 2026-12-17); `disableClaudeAiConnectors: true`; `syncClaudeAiPlugins: false`; `enabledPlugins` (§3; every entry `false` until PINNED); generic hooks; `statusLine` generic (branch, model, context %) |
| `settings.json` env | None. No secret values (Q12 revised: OS keyring) and no model/base-URL variables (Q4) |
| `hooks/guard-bash.sh` | Generic guard (secrets, destructive, force/main push, `@latest`, `curl\|bash`). AK-specific checks move to project hooks |
| `output-styles/ak-report.md` | Bottom line first; Egyptian Arabic in chat, English in files; tables for comparisons; numbered questions with recommendation first; claim labels; no caveman; `keep-coding-instructions: true` |
| `skills/` | `ak-default-design-system`, `ak-default-documents` (D-11), `evidence-capture`, `change-request` (generic versions) |
| `agents/` | `spec-reader` (sonnet, read-only), `independent-reviewer` (opus, read-only). `codex-dispatcher` moves to AK-Core L1 (adapters exist only there) |
| `~/.claude.json` | User-scope MCP: Context7 only, stdio `npx -y @upstash/context7-mcp@4.9.14` (owner 2026-12-17; version VERIFIED `npm view`, 2026-12-17; canonical `tooling/claude/global/mcp.user.json`; keyless, a key would come from the keyring wrapper); CATALOG change in CONFLICT-SD-01/02. Location `~/.claude.json` VERIFIED (code.claude.com/docs/en/mcp.md) vs AK-CORE.md:2502, see CONFLICT-SD-03. Project list starts empty |
| Daily-report | Skill + PostToolUse/SessionEnd hooks; logs stay per repo; global files never record repo names (D-13). v8 (R-81): generic copy in `tooling/claude/global/skills/daily-report/` (client and person names removed; `config.json` ships placeholders and is owner-edited after install, so it is outside the manifest); hooks registered in `settings.baseline.json`; the cron draft (`install-cron.mjs`) stays an owner step |

Removed from global: AK guard hook, AK statusline, `ds-*` auditors, `codex-review`/`codex-task`/`independent-ds-qa` skills (move to project L1), all non-TRIAL plugins, `remember`, `caveman`, `explanatory-output-style`, any `agent` key.

## 3. Plugins (v5, Codex review R-11: every plugin is `TRIAL-pending` in `plugins.lock.json` and ships DISABLED; the installer refuses an enabled plugin unless its lock entry is `PINNED` with a 40-hex sha; AC-03 FAILs on an enabled non-PINNED plugin) (pinned via marketplace `sha`, Claude Code ≥ 2.1.324; every plugin passes the CATALOG 1.6 inspection; sha + removal command recorded in CATALOG Part 7; AC-03 compares installed sha to the record)

| Plugin | Scope | Status |
|---|---|---|
| superpowers | user | TRIAL after CATALOG 1.6 inspection |
| context7 | user (MCP in `~/.claude.json`) | MCP only, pinned 4.9.14 (owner 2026-12-17); CATALOG row change proposed in CONFLICT-SD-01 |
| frontend-design | user | TRIAL after CATALOG 1.6 inspection |
| typescript-lsp, security-guidance (ships hooks), code-review | project (AK-Core) | TRIAL after CATALOG 1.6 inspection |
| ponytail | project | TRIAL, install after inspection checklist (CATALOG:122-126) |
| caveman | — | removed (Q9) |
| laravel-boost, php-lsp | PHP repos only | per project (Q3) |
| claude.ai synced plugins | off | re-enable per repo by `"<name>@synced": true` |

## 4. L1 — project (AK-Core)

Follows AK-CORE Part 24 exactly; deltas only:
- Commit plugin enable/disable to `.claude/settings.json` (fixes INV-08).
- Add `.claude/output-styles/ak-report.md` (project copy wins), `.claude/rules/` (8 path-scoped files), `.claude/agents/` (9 retained + `ds-tech-auditor`, `ds-design-auditor`), `.agents/skills/` via `ak skills:sync` (stays PLANNED until T4.x).
- `effortLevel: "high"` in `.claude/settings.json`.
- Fix stale CLAUDE.md line 8 (Codex adapters exist).
- `.mcp.json`: Playwright pinned (exists); GitHub read-only MCP deferred — keep `gh` CLI (record CONFLICT 3.3 resolution via CR).

## 5. L2 — Codex (`~/.codex`)

| File | Content |
|---|---|
| `config.toml` (interactive default) | model chosen after Pro re-login (candidates GPT-6.3 Astra / GPT-6.2 Sol, PARTIALLY_VERIFIED, help.openai.com 2026-12-17; confirm with `/model`); `approval_policy = "on-request"`; `sandbox_mode = "workspace-write"`; `[sandbox_workspace_write] network_access = false` (re-check Codex config reference at install); `web_search = "cached"`; no MCP servers; execpolicy rules `~/.codex/rules/ak-protected.rules` forbid force/main pushes, `gh pr merge`, token printing and keyring reads, and prompt for push/tag/release (format VERIFIED learn.chatgpt.com/docs/agent-configuration/rules.md 2026-12-17; rules match command prefixes only, not file paths). Write protection for AK-Core protected paths (`AGENTS.md`, `CLAUDE.md`, `.claude/**`, `ai/approvals/**`, `ai/evidence/**`, `governance/**`) needs a Codex permission profile (`default_permissions`, `[permissions.<name>.filesystem]`, PARTIALLY_VERIFIED config reference 2026-12-17): PLANNED, shipped commented out in `tooling/codex/config.toml` until a local test proves it blocks edits |
| `ak-review.config.toml` | strongest available model, effort high/xhigh, `read-only`, `approval_policy = "never"`, web search off. Adapters pass explicit overrides (no MCP, no web, no network) so nothing from interactive `config.toml` leaks in; adapter selftest proves it |
| `ak-task.config.toml` | model chosen for cost/speed, effort medium, `workspace-write`, never, network off |
| `research.config.toml` | kept: read-only + live web search |
| `review.config.toml` | removed (superseded by `ak-review`) |
| `AGENTS.md` (≤ 80 lines) | Two modes: interactive helper (follow repo AGENTS.md, never push/merge/approve) and reviewer charter (findings format); AK Default line (D-11); English files |
| `skills/` | `ak-default-design-system` copy + `evidence-capture` (Codex format), generated from repo. v8: NOT in the install inventory yet (R-81); deferred until the Codex skill format is verified; deferral confirmed by the owner 2026-12-18 (CR-SD-08) |

## 6. Backup, move aside, install, undo (v8; owner-run)

No script deletes, moves or overwrites an existing file (owner decision after Codex review 4, 2026-12-18). Moving the
old setup aside is a printed owner step.

0. Close every Claude Code, Claude Desktop and Codex session. Sandbox first: the owner installs the AppArmor `bwrap`
   profile; AC-05 FAILs until the probe passes.
1. Backup: `tooling/backup-agent-setup.sh --age-identity <file outside the home>`. It writes one age-encrypted tar
   (`backup.tar.zst.age`, permissions, symlinks and hard links kept) of every existing managed destination
   (`~/.claude`, `~/.claude.json`, `~/.codex`, `~/.config/ak-setup`, `~/.config/ak-default`), the shell rc files and
   the Desktop config (`~/.config/Claude/*.json`), plus an encrypted NUL-separated sha256 list, into the new directory
   `~/backups/ak-setup/<UTC>/`. Before it reports success it decrypts the archive into a mode-700 work dir under the
   home and compares it with the live files (names, types, modes, bytes, symlink targets, hard-link groups); on any
   difference it removes the incomplete backup and stops. Symlinked roots and special files are refused. Tools:
   age, age-keygen, zstd, tar and python3 from `/usr/local/bin:/usr/bin:/bin`, root-owned package files; age also
   passes a behavioural encryption check; path, sha256 and package go into `README.txt`. The identity must live
   outside the home, not on a volatile path, mode 600 (created when missing; keep a second copy offline).
2. Move aside (owner): `bash ~/backups/ak-setup/<UTC>/MOVE-ASIDE.txt` runs the printed `mv -T -n` commands that move
   the existing managed destinations to `~/backups/ak-setup/<UTC>/moved/` (rc and Desktop files stay in place). Each
   `mv` is followed by a check that the source is gone (`mv -n` can exit 0 without moving), and the file runs with
   `set -e`.
3. Install: `tooling/install-agent-setup.sh --with-codex --enable-accept-edits [--approve-keyring VAR=<sha256>]`
   (owner decision 2026-12-18, CONFLICT-SD-06 option 2; `--enable-accept-edits` needs CR-SD-05 applied to the
   AK-Core `.claude/settings.json` first, else the installer refuses and changes nothing).
   It refuses, changing nothing, when any managed destination of the mode exists, unless it is an empty directory
   (a file, even empty, is never replaced; a symlink is never accepted). Then: lock; inventory check (structure,
   unique destinations, mandatory rows with fixed kind, mode and source, every daily-report file; R-58, R-77, R-81);
   staging and validation in a private work dir (JSON, TOML, shell syntax, the STAGED guard and its test, keyring and
   Codex rules tests, plugin pins); containment (no symlink in any destination or its parents); every file created
   with a no-clobber link (`ln -T` of a private temp file; it fails if the name exists); installed bytes and modes
   verified; then the manifest and the install state (`codex 0|1`) are created the same way as new files in the new
   `~/.config/ak-setup` (R-69). `settings.json` is the baseline (plus options), `~/.claude.json` holds only the
   canonical MCP servers, `~/.codex/config.toml` is the repository config plus the trust entry for the repository.
4. Owner: copy the project memory back from `moved/.claude/projects/<project>/memory` if wanted; logins (`claude`,
   `codex`, `gh auth login`); set the daily-report fields in `~/.claude/skills/daily-report/config.json`; store
   secrets with `secret-tool store --label "ak-setup NAME" service ak-setup account NAME`.
5. Acceptance checks (§7). After AC-05 passes the owner sets `sandbox.failIfUnavailable=true` in
   `~/.claude/settings.json` (the installer does not run again on a non-empty home).
6. Undo: `bash ~/backups/ak-setup/<UTC>/UNDO.txt` moves the installed setup (if present) to
   `~/backups/ak-setup/<UTC>/installed/` and moves the originals back from `moved/`, with the same `mv -T -n` plus
   check. If `moved/` is lost or damaged, decrypt the archive:
   `age -d -i <identity> backup.tar.zst.age | zstd -d | tar -C <empty dir> -xpf -`, then move the entries into place by
   hand. Nothing is deleted at any step; the owner removes `moved/` and `installed/` when no longer needed.

Concurrency: one backup or install at a time per home through `flock` on `~/.ak-setup.lock.d`. Other tools do not
take that lock; the control is closing every session. A file created by another process during an install is never
overwritten (the link fails and the installer stops; files created so far stay and are listed by the error). A write
during a backup makes the verification fail.

## 7. Acceptance checks (script `tooling/validators/check-agent-setup.sh`; output to `ai/prep/evidence/`)

| ID | Check | Exact probe and expected result |
|---|---|---|
| AC-01 | No base-URL/model remap | static read of rc files, environment.d, .pam_environment and every settings scope (v5, R-18: no login shell is started; files sourced from rc files are MANUAL): no `ANTHROPIC_BASE_URL` / `ANTHROPIC_DEFAULT_*_MODEL` names (0 hits); `/status` shows Anthropic API |
| AC-02 | Main agent is default | `jq 'has("agent")'` on every settings scope: all `false` |
| AC-03 | Only listed plugins/MCP | enabled plugins (user and project) = PINNED lock entries with matching sha; `~/.claude.json` MCP definitions equal `mcp.user.json` in full (command, type, args, env); `.mcp.json` equals `projectMcp` and every server is version-pinned (v5, R-11/R-19) |
| AC-04 | Output style | `jq -r .outputStyle ~/.claude/settings.json`: `ak-report` |
| AC-05 | Sandbox | FAIL when the sandbox is off, `allowUnsandboxedCommands` is not false or the bwrap probe fails (v5, R-13); then MANUAL in a session: write outside workspace blocked, non-allowlisted domain blocked |
| AC-06 | Guards | installed guard and test equal the repository copies (`cmp`); the repository copy of the self-test runs (nothing from the inspected home is executed, R-18); guard registered exactly once; requested project tests must exist and pass (R-20); v8: daily-report skill files equal the repository and its PostToolUse(Bash) and SessionEnd hooks are registered exactly once (R-81) |
| AC-07 | Codex | `tooling/agents/selftest`: 5/5 plus isolation test (no MCP, no network); configured models present in Codex models cache. v8: coverage is resolved first (flag, else install state holding exactly `codex 0` or `codex 1`, R-67); a Claude-only installation reports Codex as outside its scope (R-78) |
| AC-08 | Integrity | manifest membership equals the inventory for the coverage; the independently enumerated files are hashed (nothing named by the manifest is opened, R-61); v8: every active keyring allowlist entry equals a canonical entry, is no package runner, and its root-owned executable has the recorded digest (R-80); every inspected file is opened only when regular and not behind a symlink (R-76). Output of every AC is sanitized for the repository: `~`, `<repo>`, `<project>`, `<tmp>`, `<user>`; other projects as counts and opaque ids (R-21) |
| AC-09 | Desktop parity | AC-02..AC-04 probes run from a Desktop Code tab session in AK-Core: same results |

## 8. Risks and conflicts

**The Bash guard hooks (global `guard-bash.sh` and the project guard) are pattern-based defense in depth, not a
security boundary.** They parse shell text and can be bypassed by forms they do not model; every review round so far
has found new ones. The real controls are the OS sandbox (`sandbox.enabled`, `allowUnsandboxedCommands: false`), the
permission deny rules in settings, and the `keyring-exec.sh` allowlist (fixed path, absolute commands, scrubbed
environment, owner-only work dir). A guard pass is never evidence that a command is safe.

| ID | Item | Handling |
|---|---|---|
| RISK-SD-04 | Guard bypass through shell forms the parser does not model | Accepted as residual: guard is defense in depth only (see above); sandbox, deny rules and the keyring allowlist hold the line; each found bypass gets a regression test in `hooks/tests/test-guard.sh` |
| RISK-SD-01 | Secrets (Q12 revised): moved to the OS keyring; residual risk = a tool started through `keyring-exec.sh` sees its own token, and an agent could call `secret-tool` | No global export, no settings `env`; deny `Bash(secret-tool lookup *)` in Claude settings and `forbidden` rule in Codex; keyring files denied for Read/Edit; rotate the previously leaked PAT |
| RISK-SD-02 | Q1 wipe loses sessions/memory | Encrypted backup + documented restore; auto-memory files restorable per project |
| CR-SD-01 | `tooling/claude/project/`, `tooling/codex/rules/`, `rollback-agent-setup.sh`, `check-agent-setup.sh` not in AK-CORE 3.1 layout (CONFLICT-PREP-008) | Change request for 3.1 (`CRs.md`). **Owner APPROVED 2026-12-18; applied with CR-SD-06 (backup script, no rollback script).** |
| CR-SD-02 | Codex interactive use vs "Codex only via adapters" (AK-CORE.md:2205) | CR: adapters required for review/task evidence; interactive use allowed, its output never counts as independent review. **Owner APPROVED 2026-12-18; applied.** |
| CR-SD-03 | Replace PD-002 (`auto`) with `acceptEdits`; PD-004 model with Pro models | Decision records. **Owner APPROVED 2026-12-18; recorded as PD-017.** |
| GAP-SD-01 | Desktop app honors `disableClaudeAiConnectors` only from managed settings (Desktop ≥ 6.6395.0) | Owner toggles connectors in Desktop or uses managed settings file |
| GAP-SD-02 | `effortLevel` ignored at user scope for Opus 5.5 | Set in per-project template (AK-Core + PHP repos) |
| CR-SD-04 | User-scope `acceptEdits` vs Part 24.8 (acceptEdits only inside worktrees) | CR for 24.8, or owner revisits Q10. **Owner APPROVED CR-SD-04 2026-12-18 (CONFLICT-SD-06 option 2); 24.8 text applied.** |
| CONFLICT-SD-01 | Context7 as user MCP (AK-CORE.md:2532) vs plugin (CATALOG:729) | Owner chose user MCP (2026-12-17); CATALOG change proposed in `CRs.md`. **Owner APPROVED 2026-12-18; CATALOG Parts 7 and 8 applied.** |
| CONFLICT-SD-02 | Context7 stdio pinned package vs HTTP + API key (24.10) | Owner chose stdio pinned package (2026-12-17); AK-CORE text change proposed in `CRs.md`. **Owner APPROVED 2026-12-18; applied.** |
| CONFLICT-SD-03 | User MCP location `~/.claude/settings.json` (AK-CORE.md:2502) vs `~/.claude.json` (docs, CATALOG Part 12) | CR to fix AK-CORE.md:2502. **Owner APPROVED 2026-12-18; applied.** |
| CONFLICT-SD-04 | GitHub read-only MCP (AK-CORE.md:2357) vs `gh` CLI in project CLAUDE.md | CR; design keeps `gh`. **Owner APPROVED 2026-12-18; applied (GitHub MCP DEFERRED to AK3).** |
| CONFLICT-SD-05 | `ASSUMPTION` label used but absent from Part 0.1 (CONFLICT-PREP-024) | CR to Part 0.1. **Owner APPROVED 2026-12-18; applied.** |
| RISK-SD-03 | Interactive Codex has no Claude hooks, and execpolicy rules cannot protect file paths | Command rules (`ak-protected.rules`) + workspace-write sandbox + isolated adapters; path write protection via a permission profile stays PLANNED until tested; interactive output never counts as review (CR-SD-02) |

## 9. Sources (2026-12-17)

- code.claude.com/docs/en/{mcp, plugins/loading, output-styles, permissions, sandbox-setup, sandbox-troubleshooting, plugins/marketplace-reference, model-config, sub-agents}.md — VERIFIED unless noted in §8.
- help.openai.com/en/articles/20001354, learn.chatgpt.com/docs/pricing — Codex Pro models PARTIALLY_VERIFIED (sources inconsistent; `/model` is authoritative).

## 10. Review round 1 (independent fresh-context reviewer, 2026-12-17): resolution

| Finding | Sev | Resolution |
|---|---|---|
| F-01 two installers | blocker | Extend existing `tooling/install-agent-setup.sh` with `--fresh`; no second installer |
| F-02 secret source | blocker | v2: uncommitted secret-vars file. v3 (Q12 revised): no secret values in any config; OS keyring + `keyring-exec.sh`; installer drops settings `env` (names only printed); gitleaks on `tooling/` |
| F-03 backup safety | blocker | Test-decrypt + diff before wipe; no plaintext staging; key location + offline copy |
| F-04 sandbox order | blocker | AppArmor first; `failIfUnavailable` true only after AC-05 |
| F-05 acceptEdits vs 24.8 | major | CR-SD-04 |
| F-06 global self-protection | major | Deny edits to global config paths |
| F-07 Codex interactive isolation | major | execpolicy path rules, adapter overrides, isolation selftest |
| F-08 `network_access` placement | major | Under `[sandbox_workspace_write]`; recheck at install |
| F-09 remap source | major | Scope includes shell rc + `~/.config/Claude`; AC-01 scripted |
| F-10 plugin inspection | major | CATALOG 1.6 inspection for every plugin; sha recorded and checked |
| F-11 silent conflict resolution | major | CONFLICT-SD-01..05 |
| F-12 memory loss | major | Restore AK-Core project memory; confirm decisions in `ai/prep/` |
| F-13 remote control / workflows | minor | Both off by default |
| F-14 untestable ACs | minor | Exact probes + evidence path |
| F-15 D-13 globals | minor | `codex-dispatcher` to L1; daily-report repo-local |
| F-16 effort per project | minor | Per-project template |

Codex review: pending until the owner re-logs in with Pro; it runs through `tooling/agents/run-codex-review.sh` before install.

## 11. Changelog

### v3 — 2026-12-17 (owner decisions, builder pass)

| Change | Why | Where |
|---|---|---|
| Q12 revised: secrets move to the OS keyring; no secret values in any settings `env` block, no secret-vars file; `gh` keeps its own keyring; other tools use `keyring-exec.sh` (`secret-tool lookup`), nothing exported globally | Owner decision; removes RISK-SD-01's main exposure | §1 Q12, §2 env row, §6 step 6, §8 RISK-SD-01, §10 F-02; `tooling/claude/global/bin/keyring-exec.sh` |
| Q10 confirmed: `acceptEdits` at user scope; AK-Core project stays `default` until CR-SD-04 | Owner decision | §1 Q10; `settings.baseline.json`; `tooling/claude/project/settings.delta.json` |
| Context7: user-scope stdio MCP pinned to `@upstash/context7-mcp@4.9.14` (VERIFIED `npm view`, 2026-12-17); CATALOG change via CR | Owner decision | §2 `~/.claude.json` row, §3, §8 CONFLICT-SD-01/02; `tooling/claude/global/mcp.user.json` |
| Sandbox enabled with `failIfUnavailable: false` until AC-05 passes | Owner decision | §2 settings row |
| Anthropic only, Opus, `ak-report` (no caveman, no explanatory plugin), `disableClaudeAiConnectors: true`, `syncClaudeAiPlugins: false`, `remoteControlAtStartup: false`, `enableWorkflows: false` | Owner decision (unchanged intent, now in the baseline) | `tooling/claude/global/settings.baseline.json` |
| Codex execpolicy: rules match command prefixes only (VERIFIED); path write protection moved to a PLANNED permission profile | Docs check 2026-12-17 showed rules cannot match file paths | §5 `config.toml` row, §8 RISK-SD-03; `tooling/codex/rules/ak-protected.rules`, `tooling/codex/config.toml` |
| No `tooling/setup/`; L1 canonical files under `tooling/claude/project/` | Fits existing folders | §1 Q2, §8 CR-SD-01 |
| Change requests written | Deliverable of the builder pass | `ai/prep/setup-redesign/CRs.md` (CR-SD-01..05, CONFLICT-SD-01..05 resolutions) |
| Spec line drift: Context7 sentence is `AK-CORE.md:2532` (v2 said 2530); GitHub MCP lines are 755, 2290, 2359 | Re-read 2026-12-17 | `CRs.md` |
| Test evidence (temp home only; real home untouched) | Evidence rule | `ai/prep/evidence/setup-redesign/` |

### v4 — 2026-12-17 (fixes for independent review round 1: 4 major, 9 minor)

| ID | Change | Where |
|---|---|---|
| M-01 | Installer prepares and validates everything (settings and `.claude.json` merges, JSON/TOML parse, `bash -n`, guard and wrapper self-tests) before preflight, backup and wipe; after the wipe it only copies | `tooling/install-agent-setup.sh` sections 1-3; §6 step 0 |
| M-02 | Global guard blocks `secret-tool`, `keyring-exec`, keyring dirs, `kwallet`, age identity/key names, `age -d`, `age-keygen`; deny rules `Bash(*secret-tool*)`, `Bash(*keyring-exec*)`, `Read(**/*age-identity*)`, `Read(**/*.agekey)`; age identity required outside the home; `keyring-exec.sh` runs only allowlisted `VAR command-prefix` pairs (`keyring-exec.allow`, mode and owner checked) and refuses shells, interpreters, wrappers and inline-code flags | `hooks/guard-bash.sh`, `hooks/tests/test-guard.sh`, `settings.baseline.json`, `bin/keyring-exec.sh`, `bin/tests/test-keyring-exec.sh`, `keyring-exec.allow`; §6 step 3 |
| M-03 | `sandbox.allowUnsandboxedCommands: false` (VERIFIED code.claude.com/docs/en/settings.md 2026-12-17: when false the `dangerouslyDisableSandbox` parameter is ignored); deny entry `Bash(dangerouslyDisableSandbox:true)` removed; AC-05 FAILs unless the key is false | `settings.baseline.json`, `check-agent-setup.sh` |
| M-04 | AC-06 asserts with jq that `hooks.PreToolUse[matcher=Bash]` runs `~/.claude/hooks/guard-bash.sh`; the installer asserts the same on the prepared file | `check-agent-setup.sh`, installer |
| m-05 | Test-decrypt (install) and restore (rollback) use a 700 work dir under the home, never `/tmp` | installer, rollback |
| m-06 | Merge-mode backups of `settings*.json` are written with the `env` block values redacted; shred reminder printed | installer |
| m-07 | Preflight matches CLI, Desktop app and Codex processes and requires a typed confirmation or `--yes-sessions-closed` on the real home | installer |
| m-08 | Rollback restores shell rc files only with `--with-rc`; otherwise warns; also moves aside `~/.config/ak-setup` and `~/.config/ak-default` created after the backup | rollback |
| m-09 | AC-01 adds `~/.config/environment.d/*.conf`, `~/.pam_environment`, `systemctl --user show-environment` (real home only; names only); AC-03 checks `projects[*].mcpServers` (must be empty) and `.mcp.json` against `plugins.lock.json` `projectMcp`, and FAILs when `claude plugin list` fails; AC-08 FAILs on an empty manifest | `check-agent-setup.sh`, `plugins.lock.json` |
| m-10 | `ak-review` / `ak-task` comments state that profiles layer on the base config; AC-07 parses the base and every `*.config.toml` with tomllib and FAILs on any `mcp_servers` (dotted keys included) | `tooling/codex/*.config.toml`, `check-agent-setup.sh` |
| m-11 | Gate approval removed from the global layer (D-13): deny rule now in `tooling/claude/project/settings.delta.json`; Codex `forbidden` rule in the project layer `.codex/rules/ak-project.rules` (project-local rules load when the project `.codex/` layer is trusted: VERIFIED learn.chatgpt.com/docs/agent-configuration/rules.md 2026-12-17; the installer trusts the repo; loading not yet observed in a live session); global Codex rules forbid push to main/master with `-u`, `--set-upstream`, `--no-verify` and other flags and `HEAD:` / `refs/heads/` / `+` refspecs; `git -C` prompts | `tooling/codex/rules/ak-protected.rules`, `tooling/codex/rules/tests/test-rules.sh`; CR-SD-05 rows 10-11 |
| m-12 | Memory restore requires D-01..D-13 and PD-001..PD-013 | installer |
| m-13 | Test runner records each step's exit code; results labelled below | `ai/prep/evidence/setup-redesign/round7/test-run.log` (current), status in `ai/prep/evidence/setup-redesign/STATUS.txt` |
| N-01 | `keyring-exec.sh`: allowlist path fixed to the passwd-database home (no env override); test flags only in the repository copy (`TEST_SEAM=1`), the installed copy has `TEST_SEAM=0` and refuses them; allowlist entries hold absolute command paths (installer resolves bare names at install time); the wrapper executes the entry's absolute path with a fixed PATH; command files must not be group/other writable | `bin/keyring-exec.sh`, `bin/tests/test-keyring-exec.sh` (fake-`npx`-in-PATH and env-override bypass tests), `keyring-exec.allow`, installer |
| m-11 (re-review) | Project rules moved to the live project layer `.codex/rules/ak-project.rules` (not a protected path); AC-07 checks its gate-approval decision and that `~/.codex/config.toml` trusts the repository | `.codex/rules/`, `check-agent-setup.sh`; CR-SD-05 row 11 marked done |
| N-02 | Keyring guard rule strips commit messages first and matches the word "keyring" only as a command word or path component | `hooks/guard-bash.sh`, `hooks/tests/test-guard.sh` |
| N-03 | Rollback aside dir is created with `mktemp -d` (unique, never reused) | rollback |
| SR-01..04 (security review) | `keyring-exec.sh`: scrubbed environment (fixed variable set plus the secrets; done in-process so secrets never appear on a command line); target runs in a fresh mode-700 work dir `~/.cache/ak-keyring-exec.XXXXXX`, removed on exit, so a planted `.npmrc` or `node_modules/.bin` in the caller's cwd is never used; `npm_config_userconfig=~/.npmrc` and `npm_config_globalconfig=/etc/npmrc` are the only npm variables. Guard: command words built from globs or expansions are blocked; `env` options are parsed, and `env` without a command is a dump. **Preference:** allowlist targets should be the absolute path of a globally installed, version-pinned binary rather than `npx -y` (npx resolves and may download at run time); `npx -y pkg@x.y.z` stays accepted until the owner installs such a binary (nothing installed by agents) | `bin/keyring-exec.sh`, `bin/tests/test-keyring-exec.sh`, `hooks/guard-bash.sh`, `hooks/tests/test-guard.sh` |
| N-04 | Age identity refused on `/tmp`, `/run`, `/dev/shm`, `/proc`, `/sys` and any path whose `findmnt -T` filesystem is tmpfs or ramfs | installer |

**Status of the install/backup/rollback tests: VERIFIED (stub age).** The `--fresh` and rollback runs used test stubs
for `age` / `age-keygen` (no encryption). Real `age` is not installed on this machine, so encryption and decryption
with real `age` are UNPROVEN until the owner installs it and repeats the run; the real-age path was only shown to
refuse cleanly (exit 1, home unchanged). CONFLICT noted: the Claude Code permissions page documents
`Bash(dangerouslyDisableSandbox:true)` as a rule form, while the review called it invalid; the entry was removed
because `allowUnsandboxedCommands: false` covers the risk either way.

### v5 — 2026-12-17 (fixes for Codex review 1, R-01..R-22; resolution table: `CODEX-REVIEW-1-RESOLUTION.md`)

| Change | Reason | Where |
|---|---|---|
| `--fresh` backs up and restores every managed destination, records absent ones, leaves `~/.codex` alone without `--with-codex`, stages the full tree first, takes a per-home lock and re-hashes before the wipe | R-01, R-03, R-05, R-06 | installer, rollback, §6 |
| No stub age in production: `age-encryption.org/v1` header required; `--test-stub-age` only for marked non-passwd homes | R-04 | installer, rollback |
| Merge mode: credential-bearing files backed up only encrypted (identity required); no redaction, no value loss | R-02, R-17 | installer, §6 |
| `keyring-exec`: JSON allowlist matched on exact argv arrays with sha256-pinned absolute targets on trusted paths; fake secret backend under test flags; secrets exported only in the target subshell; work dir removed on every exit | R-07..R-10 | `bin/keyring-exec.sh`, `keyring-exec.allow.json`, tests, installer |
| All plugins `TRIAL-pending` and disabled; installer and AC-03 enforce PINNED | R-11 | `plugins.lock.json`, baseline, delta, §3 |
| `defaultMode: default` baseline; `--enable-accept-edits` gated on the project policy (CONFLICT-SD-06: owner decision Q10 said acceptEdits at user scope; proposed resolution: keep opt-in until CR-SD-04 is decided) | R-12 | baseline, installer, §1 |
| Hardening never undone; `--sandbox-hardened`; AC-05 FAILs on a failed probe; settings.json out of the manifest | R-13 | installer, validator |
| Guard: newlines are command separators (conservative for quoted and heredoc lines); 12 multiline cases | R-14 | `hooks/guard-bash.sh`, tests |
| Codex rules: `gh auth status` token-display forms forbidden, other option layouts and `gh auth login/switch/setup-git` prompt | R-15 | `ak-protected.rules`, tests |
| Validator executes nothing from the inspected home; compares installed copies; full MCP definitions; project plugin pins; requested project tests must exist; sanitized output; redesign evidence redacted | R-18..R-21 | validator, `ai/prep/evidence/setup-redesign/` |
| Dispatcher trust-boundary note (the review adapter already wraps material in nonce-delimited untrusted markers) | R-22 | `tooling/claude/project/agents/codex-dispatcher.md` |

### v6 — 2026-12-18 (fixes for Codex review 2, R-23..R-51; resolution table: `CODEX-REVIEW-2-RESOLUTION.md`)

- Shared library `tooling/lib/ak-setup-lib.sh`: canonical home, symlink containment (R-26), lock directory (R-25),
  identity checks (R-30), trusted tool resolution and age self-check (R-29), one archive validator used before the
  wipe and in rollback (R-23, R-27).
- Installer: quarantine instead of delete (R-28), encrypted merge backup (R-31), staging inventory (R-36), parsed Codex
  config (R-37), empty home (R-38), keyring approvals (R-33), accept-edits prerequisite (R-39), conservative sandbox
  merge (R-40), explicit success path (R-24).
- Validator: literal sanitizer and safe values (R-32, R-50), AC-03 MCP/plugin scope (R-44, R-45), AC-05 allow list
  (R-40), AC-06 guard state (R-46, R-47), AC-07 base config (R-49), AC-08 manifest (R-48).
- Guard and rules: R-41, R-42, R-43. Keyring wrapper: R-34, R-35.
- Concurrency limit documented in §6. R-51 open (residual risk).

### v7 — 2026-12-18 (fixes for Codex review 3, R-52..R-66; resolution table: `CODEX-REVIEW-3-RESOLUTION.md`)

- Backups: metadata version 3 with a NUL-delimited file list; hard links and permissions kept; one validator (Python
  tarfile for structure, resolved tar for extraction) before the fresh quarantine and in rollback (R-53, R-54, R-59).
- No clobbering: absent destinations are re-checked and created with a no-replace link; existing ones replaced by
  rename; rollback restores by `mv -n` (R-52). Manifest and install state written by rename, never via a symlink (R-55).
- Inventory structure and the mandatory file set are checked before staging (R-58). Install state records Codex
  coverage; Claude-only runs keep the Codex manifest records (R-60).
- Validator: no file named by an inspected manifest is opened (R-61); AC-05 over all settings scopes with fixed
  labels only (R-62, R-64); AC-07 fails closed on any TOML check error (R-63).
- Keyring wrapper: no runtime provider selection (R-56). Guard: continuation escape parity (R-57).
- Reproducible harness `tooling/tests/test-agent-setup.sh` (R-65). R-66 documented as legitimate configuration.

### v8 — 2026-12-18 (owner decision after Codex review 4, R-67..R-84; resolution table: `CODEX-REVIEW-4-RESOLUTION.md`)

- Simplified model (§0, §6): `tooling/backup-agent-setup.sh` (verified encrypted backup, prints move-aside and undo
  commands, never runs them); fresh-only installer (absent destinations or empty directories); no wipe, quarantine,
  merge, memory restore or rollback script (`tooling/rollback-agent-setup.sh` and the merge-only
  `tooling/claude/global/remove-allow.json` deleted). Undo = printed reverse `mv` plus decrypting the archive.
- Line counts (d16871a -> v8): installer 657 -> 240; rollback 159 -> 0 (deleted); shared library 314 -> 201 (archive
  validator and shell tree hash replaced by one Python tree comparison); new backup script 139. Installer, rollback and
  library together: 1130 -> 580 including the new backup script.
- Daily-report skill and hooks installed globally, generic (R-81). Validator fixes R-67, R-74, R-76, R-78, R-79,
  R-80; guard R-82 (comment-aware continuation reading); harness R-83 (structured ShellCheck) and R-84 (offline
  adapter boundary test).

### v8.2 — 2026-12-18 (Codex review 6, the last round; owner decision: fix blockers only)

- Blockers R-105..R-112 and security notes SEC-08, SEC-09 fixed; resolution: `CODEX-REVIEW-6-RESOLUTION.md`.
- **Known issues (deferred, owner decision 2026-12-18): R-114..R-117** (R-113 is fixed through SEC-09). See the
  "Known issues" section of `CODEX-REVIEW-6-RESOLUTION.md` before relying on daily-report reports from monorepo
  subdirectories, repositories whose paths collide after slugging, or `--send --no-next`.
