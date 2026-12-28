# AK-PREP PREP-01 — Claude Code and Codex Setup Audit

Date: 2026-12-06 (UTC). Stage: AK-PREP, phase PREP-01. Decisions: D-04, D-05, D-11, D-12, D-13, PD-002…PD-006.
Status: IMPLEMENTED; independent review done (0 blocker / 9 major / 14 minor / 6 nit), dispositions in `ai/prep/reviews/PREP-01-dispositions.md`, re-review pending; items marked VERIFIED cite stored evidence under `ai/prep/evidence/prep-01/`. Independent review:
`ai/prep/reviews/PREP-01-independent-review.md` (fresh-context Claude reviewer). Codex review of this setup runs through the
adapter in PREP-06 (the adapter does not exist yet; direct `codex exec` is denied by design).

Sources: `ai/prep/research/claude-code-docs-2026-12-06.md` (code.claude.com docs + CHANGELOG + local `--help`),
`ai/prep/research/codex-docs-2026-12-06.md` (learn.chatgpt.com docs + openai/codex + local `--help`),
`ai/prep/research/removed-source-pages.md` (the pricing and models pages; the saved page texts were removed on 2026-12-27). Baseline: `TOOLING-INVENTORY.md`.

## 1. Scores (0–5)

| Dimension | Before | After | Evidence / reason |
|---|---|---|---|
| Safety | 1 | 4 | 45 global deny rules + 21 project denies; global and project `guard-bash`, project `guard-paths`; probes blocked (`printenv`, write to `ai/evidence/`). Not 5: Bash denies and pattern hooks are not a security boundary and the sandbox cannot run on this kernel (BLK-001). |
| Determinism | 1 | 4 | SessionStart, PreToolUse, PostToolUse, Stop, PreCompact hooks; `format-and-check` caught invalid JSON live. Prettier/ESLint/typecheck arrive with the Nx workspace. |
| Context efficiency | 2 | 4 | Global CLAUDE.md 35 lines (was a long personal charter); project CLAUDE.md routing table; 4 unrelated plugins disabled for this project; `spec-reader` for document reads. |
| Delegation | 2 | 4 | 5 global subagents with "use proactively" descriptions; `codex-dispatcher`; routing table. Codex adapters pending (PREP-06). |
| Quality gates | 1 | 3 | `independent-reviewer`, `evidence-capture`, `change-request`, `codex-review` skills; stop-progress hook. Enforced "Codex review before merge" check arrives with adapters/CI (PREP-06). |
| RTL / a11y / DS awareness | 1 | 4 | `ak-default-design-system` skill (auto-trigger), `independent-ds-qa`, `ds-tech-auditor`, `ds-design-auditor`; Codex global AGENTS.md DS line (D-11c). |
| Reproducibility | 2 | 4 | Canonical configs in `tooling/`; idempotent installer (2nd run: 0 changes); Playwright MCP pinned `0.0.86`; Codex CLI at 0.174.0 (latest stable on 2026-12-06; the standalone install has no version pin other than the upgrade). Plugins are pinned only by marketplace cache (no install-time pin exists — research §6). |
| Observability | 3 | 4 | Statusline: model, effort, dir, branch, context %; PreCompact checkpoint file; evidence logs. |
| Portability | 1 | 4 | No personal info in global CLAUDE.md; DS located via `$AK_DEFAULT_DS_DIR` / `~/.config/ak-default/path`; installer supports `--home`. Personal absolute paths remain only in machine-local files (`~/.codex/config.toml` trust entry, `~/.config/ak-default/path`). |

## 2. Changes applied (each reversible; backup set `~/backups/ak-setup/20261206T202415Z/` + PREP-00 tarballs)

| # | Area | Change | Reason | Source (accessed 2026-12-06) | Label |
|---|---|---|---|---|---|
| C-01 | `~/.claude/settings.json` | Rewritten as strict JSON with `$schema`; baseline merged (personal keys kept) | Settings files are strict JSON; trailing comma made it unparseable by tools | code.claude.com/docs/en/settings | VERIFIED |
| C-02 | permissions | `defaultMode: auto` kept (PD-002 1a); 45 deny, 8 ask added; allow entries that collide with ask/deny or are listed in `remove-allow.json` dropped (security review) | Deny > ask > allow at any scope; `auto` honored only from user scope | code.claude.com/docs/en/permissions | VERIFIED |
| C-03 | permissions | Path rules use `Read()`/`Edit()` only; `~/` for home | `Write()` path rules never match; `//` = absolute, `/` = relative to settings file | code.claude.com/docs/en/permissions | VERIFIED |
| C-04 | model | `model: opusplan` (PD-002 5a) | Matches owner's stated default | settings docs | VERIFIED (key) |
| C-05 | safety | `skipDangerousModePermissionPrompt: false` | Keep the confirmation before bypass mode | settings docs | VERIFIED (key) |
| C-06 | hooks (global) | PreToolUse(Bash) → `~/.claude/hooks/ak-guard-bash.sh` (copy of project guard) | Destructive/secret guard in every project | code.claude.com/docs/en/hooks | VERIFIED |
| C-07 | statusline | `~/.claude/hooks/ak-statusline.sh` (model, effort, dir, branch, ctx %) | Prompt requirement; previous caveman statusline resolved by unpinned glob | code.claude.com/docs/en/statusline | VERIFIED (fields; `used_percentage` semantics differ before 2.1.336) |
| C-08 | `~/.claude/CLAUDE.md` | Replaced by 35-line project-agnostic file (PD-002 2a) | D-13; docs recommend short memory files | code.claude.com/docs/en/memory | VERIFIED |
| C-09 | `~/.claude/agents/` | spec-reader, independent-reviewer, ds-tech-auditor, ds-design-auditor, codex-dispatcher | Prompt PREP-01.4; reviewers have no edit tools | code.claude.com/docs/en/sub-agents | VERIFIED |
| C-10 | `~/.claude/skills/` | ak-default-design-system, independent-ds-qa, evidence-capture, change-request, codex-review, codex-task (`disable-model-invocation: true`) | Prompt PREP-01.4; D-11a | code.claude.com/docs/en/skills | VERIFIED (skills listed live in session) |
| C-11 | `~/.config/ak-default/path` | Points to the DS root in this repo (re-run installer after PREP-04 move) | D-13 configurable path | — | IMPLEMENTED |
| C-12 | Codex CLI | 0.173.0 → 0.174.0 (PD-006) | Fix: `codex exec` honors configured approvals | github.com/openai/codex releases | VERIFIED |
| C-13 | Codex profiles | `ak-review` (gpt-6-luna, high, read-only, never, web off), `ak-task` (gpt-6-luna, medium, workspace-write, never, network off) | PD-004; profiles are `<name>.config.toml` files since 0.134.0 | learn.chatgpt.com/docs/config-reference | VERIFIED (format); load PARTIALLY_VERIFIED (`debug prompt-input` exit 0; full exec test in PREP-06) |
| C-14 | `~/.codex/AGENTS.md` | Grok Build line corrected (D-12); AK Default line added (D-11c); rest preserved | D-11c, D-12 | — | IMPLEMENTED |
| C-15 | `~/.codex/config.toml` | Trusted-project entry for this repo appended | Project config/hooks load only for trusted projects | learn.chatgpt.com/docs/config-reference | VERIFIED (key) |
| C-16 | Project `.claude/settings.json` | Deny/ask/allow, hooks (6), `enabledMcpjsonServers`, 4 plugins disabled for this project | AK-CORE.md 24.3/24.4; FIND-PREP-007 | settings, hooks docs | VERIFIED |
| C-17 | Project hooks | `.claude/hooks/*.sh` + `tests/test-hooks.sh` (186 cases) | AK-CORE.md 24.4 | hooks docs | VERIFIED (hook-tests.txt; live probes) |
| C-18 | Project CLAUDE.md | Routing table, guardrails, red lines; AK-PREP resume pointer | AK-CORE.md 23.4/24.2 | — | IMPLEMENTED |
| C-19 | `.claude/skills/ak/` | `/ak` entry stub (PLANNED full version in AK3) | AK-CORE.md 23.4 | skills docs | IMPLEMENTED |
| C-20 | `.mcp.json` | Playwright MCP `@playwright/mcp@0.0.86` (npm latest stable on 2026-12-06) | Pinned, project-reproducible | npm registry | VERIFIED (`claude mcp list`: Connected) |

## 3. Deviations and conflicts

| ID | Deviation | Record |
|---|---|---|
| CONFLICT-PREP-002 | Guardrail self-protection of AGENTS.md / CLAUDE.md / `.claude/settings*.json` / `.claude/hooks/**` staged until end of PREP-05 | PD-003 |
| CONFLICT-PREP-003 | No Codex MCP server (removed upstream); model `gpt-6.2-astra` unavailable | PD-004, PD-005 |
| DEV-01 | AK-CORE.md 24.3 uses `Write(...)` deny rules; official docs say `Write()` path rules never match → `Edit()` used | CR in PREP-05 |
| DEV-02 | Sandbox stays disabled (bubblewrap blocked by `kernel.apparmor_restrict_unprivileged_userns=1`); compensating controls: deny rules + hooks | BLK-001, PD-002 6a |
| DEV-04 | AK-CORE.md 24.4 guard-bash checks for migrations against non-local hosts, test network calls and shell-redirection writes to protected paths need the Nx workspace (AK3–AK4) | PREP-01 review R-15 |
| DEV-05 | Global settings/hooks are not self-protected yet (same reason as CONFLICT-PREP-002) | PREP-01 review R-16 |
| DEV-03 | `claude doctor` run from a subprocess reports org policy fetch 401 (the subprocess lacks the desktop session's credentials); "No installation issues found" | evidence/prep-01/claude-doctor.txt |

## 4. Verification evidence (`ai/prep/evidence/prep-01/`)

| Check | Result | File |
|---|---|---|
| Hook unit tests | 186 passed, 0 failed | hook-tests.txt |
| Live: global guard blocks a command containing a force-push pattern | blocked (exit 2) | session transcript; reproduced by hook-tests |
| Live: `printenv` blocked by project guard-bash | blocked | session transcript; hook-tests |
| Live: write to `ai/evidence/probe.txt` | denied by permission rule | session transcript |
| Live: invalid JSON write caught by format-and-check | blocked with reason | session transcript |
| Installer dry-run, apply, idempotent re-run | 21 changes, then 0 | install-dry-run.txt, install-apply.txt |
| `claude doctor` | no installation issues | claude-doctor.txt |
| `claude mcp list` | playwright and context7 Connected | claude-mcp-list.txt |
| Codex version | 0.174.0 | codex-upgrade-0.174.0.txt |
| Codex Free plan works with gpt-6-luna | exit 0, reply OK | codex-free-plan-smoke.txt |
| Codex profiles resolve | exit 0 (both) | codex-profiles-load.txt |

## 5. Rollback

- Everything: `ai/prep/rollback.sh` (restores `~/.claude`, `~/.claude.json`, `~/.codex` from PREP-00 backups; `--dry-run` first).
- Installer changes only: copy files back from the installer backup sets under `~/backups/ak-setup/` (`20261206T202415Z`, `20261206T203330Z`, `20261207T002944Z`, `20261207T004500Z`; restore in reverse order; same relative paths under `$HOME`).
- Codex binary: `~/.codex/packages/standalone/releases/0.173.0-x86_64-unknown-linux-musl/bin/codex` is still present.
- Project files: `git checkout` / `git revert` on branch `agent/claude/ak-prep`.
