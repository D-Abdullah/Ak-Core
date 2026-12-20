# Path parity before the moves (plan task A2.2, first run)

Date: 2026-12-20. Author: Claude Code (Phase A). Checked at commit `219d7c5`, with the committed version of each list.

**This is the first of two runs.** The structure moves of A1.8 have not happened. Repeat this check after them; A2.2 is
done only with that second run. Nothing was applied: the patches below are text for the owner.

## Result

- **No list points at a path that was moved or deleted by mistake.** There are 0 unexplained dangling paths.
- Four protected folders do not exist yet. They are reserved for later plan tasks, but the lists do not say so (patch 1).
- One existing file that should be guarded is guarded nowhere: `.mcp.json` (patch 2, decision `18.4`).

| List | Exists | Reserved for a later task | Local, generated or secret pattern | Unexplained |
|---|---|---|---|---|
| `.github/CODEOWNERS` (9 rules) | 7 | 2 | 0 | 0 |
| `.claude/hooks/protected-paths.conf` (20 patterns) | 5 | 4 | 11 | 0 |
| `.markdownlint-cli2.jsonc` (9 ignores) | 7 | 0 | 2 | 0 |
| `.gitignore` (12 patterns, 2 of them exceptions) | 0 | 0 | 12 | 0 |
| `.claude/settings.json`, deny rules with a path | see below | see below | see below | 0 |

"Secret pattern" means a rule for files that must never exist in the repository. A missing file is the wanted state.

## `.github/CODEOWNERS`

| Path | State |
|---|---|
| `*`, `/AGENTS.md`, `/CLAUDE.md`, `/.claude/`, `/.github/`, `/tooling/`, `/design/ak-default/` | Exists |
| `/ai/approvals/` | Missing, reserved for T4.7 |
| `/ai/evidence/` | Missing, reserved for T4.2 |

The rule `*` covers every other file, so no path is without an owner.

## `.claude/hooks/protected-paths.conf`

| Pattern | State |
|---|---|
| `AGENTS.md`, `CLAUDE.md`, `.claude/settings*.json`, `.claude/hooks/`, `.github/CODEOWNERS` | Exists |
| `ai/approvals/` | Missing, reserved for T4.7 |
| `ai/evidence/` | Missing, reserved for T4.2 |
| `governance/` | Missing, reserved for T4.7 (`governance/approvers.allowed_signers`) |
| `.github/workflows/` | Missing, reserved for S1b.1 and T3.4 |
| Environment files, `infra/secrets/`, `.secrets/`, `.envrc`, `.ssh/`, `.aws/`, `.gnupg/`, `.netrc`, `.git-credentials`, `.credentials.json`, `.codex/auth.json` | Secret patterns |

## `.markdownlint-cli2.jsonc`

| Path | State |
|---|---|
| `design/ak-default/**`, `docs/handoffs/**`, `ai/prep/briefs/**`, `ai/prep/research/**`, `ai/prep/reviews/**`, `ai/prep/evidence/**`, `ai/prep/inventory-files.md` | Exists |
| `.remember/**`, `**/node_modules/**` | Local or generated; ignored by git |

## `.gitignore`

| Pattern | State |
|---|---|
| `.claude/settings.local.json`, `.claude/worktrees/`, `.remember/`, `ai/runs/`, `ai/CHECKPOINT.md` | Local or generated; not in a fresh checkout |
| `node_modules/`, `*.zip`, `/ak-default-*.tar.gz` | Generated files that are never committed |
| Environment files (two patterns and two exceptions for examples) | Secret patterns |

## Deny rules of `.claude/settings.json`

Rules for `Bash(...)` name commands, not paths, and are not part of this check.

| Path in the rule | State |
|---|---|
| `/AGENTS.md`, `/CLAUDE.md`, `/.claude/settings.json`, `/.claude/hooks/**`, `/.github/CODEOWNERS` | Exists |
| `/.claude/settings.local.json` | Local file |
| `ai/approvals/**`, `ai/evidence/**` (two spellings each) | Missing, reserved for T4.7 and T4.2 |
| `/governance/**` | Missing, reserved for T4.7 |
| `.github/workflows/**` (two spellings) | Missing, reserved for S1b.1 and T3.4. The two `Write(...)` rules have no effect; see CONFLICT-SD-16 in `ai/prep/setup-redesign/CRs.md` |
| Environment files, `infra/secrets/**` | Secret patterns |

The settings file is JSON and cannot hold a comment. This table is the "reserved" mark for it.

## Differences between the lists

| Path | Hook | Settings | CODEOWNERS | Remark |
|---|---|---|---|---|
| `.mcp.json` | No | No | Only `*` | It starts programs. Patch 2 |
| `.codex/` | No | No | Only `*` | Project rules of Codex. No patch: CODEOWNERS covers it; decide at T3.2 |
| `governance/` | Yes | Yes | Only `*` | Add a named line at T4.7, when the folder exists |
| `.ssh/`, `.aws/`, `.gnupg/`, `.netrc`, `.envrc`, `.secrets/` | Yes | No | - | The hook covers them in the project |

## Patch 1 for the owner: mark the reserved paths

It adds comments only. This meets the acceptance check of A2.2 ("marked in the list itself").

```diff
--- a/.github/CODEOWNERS
+++ b/.github/CODEOWNERS
@@ -7,5 +7,6 @@
 /.github/               @D-Abdullah
 /tooling/               @D-Abdullah
 /design/ak-default/     @D-Abdullah
+# Reserved: plan tasks T4.7 (approvals) and T4.2 (evidence) create these two folders.
 /ai/approvals/          @D-Abdullah
 /ai/evidence/           @D-Abdullah
--- a/.claude/hooks/protected-paths.conf
+++ b/.claude/hooks/protected-paths.conf
@@ -12,6 +12,7 @@
 \.credentials\.json$
 (^|/)\.codex/auth\.json$
 # Records written only by CLI processes (AK-CORE.md 24.3 self-protection), in any worktree.
+# Reserved, not built yet: ai/approvals/ (T4.7), ai/evidence/ (T4.2), governance/ (T4.7), .github/workflows/ (S1b.1).
 (^|/)ai/approvals/
 (^|/)ai/evidence/
 # Guardrail self-protection (AK-CORE.md 24.3; PD-003, activated 2026-12-08 after CP-2). Changes to these paths are
```

## Patch 2 for the owner: protect `.mcp.json`

Apply it only with the answer `18.4a` in `decision-sheet.md`. Afterwards an agent can change this file only through you.

```diff
--- a/.claude/hooks/protected-paths.conf
+++ b/.claude/hooks/protected-paths.conf
@@ -18,6 +18,7 @@
 # made by the owner, or by an agent only through an owner-approved change request applied with the owner present.
 ^AGENTS\.md$
 ^CLAUDE\.md$
+^\.mcp\.json$
 ^\.claude/settings[^/]*\.json$
 ^\.claude/hooks/
 ^governance/
--- a/.claude/settings.json
+++ b/.claude/settings.json
@@ -37,6 +37,7 @@
       "Bash(codex e *)",
       "Edit(/AGENTS.md)",
       "Edit(/CLAUDE.md)",
+      "Edit(/.mcp.json)",
       "Edit(/.claude/settings.json)",
       "Edit(/.claude/settings.local.json)",
       "Edit(/.claude/hooks/**)",
```

Both patches pass `git apply --check` at `219d7c5`, and they also apply one after the other. The hook tests were not run
with them. After applying, run `bash .claude/hooks/tests/test-hooks.sh`.

Note: the main checkout has an uncommitted change in `.claude/settings.json`. Commit or drop it before patch 2.

## The second run, after A1.8

1. Read the list of moves in CR-029 and look for each old path in the five lists.
2. Repeat the tables above. Each path must exist or be marked as reserved.
3. Look at every new folder: does it need a guard, an owner line or a lint exception?
4. Update the patches if the moves changed one of these files, then run the hook tests.
