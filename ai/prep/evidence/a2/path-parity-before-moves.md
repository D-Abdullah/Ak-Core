# Path parity before the moves (plan task A2.2, first run)

Date: 2026-12-20. Author: Claude Code (Phase A). Checked at commit `219d7c5`, with the committed version of each list.

**This is the first of two runs.** The structure moves of A1.8 have not happened. Repeat this check after them; A2.2 is
done only with that second run. Nothing was applied: the patches below are text for the owner.

## Result

- **No list points at a path that was moved or deleted by mistake.** There are 0 unexplained dangling paths.
- Four protected folders do not exist yet. They are reserved for later plan tasks, but the lists do not say so (patch 1).
- **Acceptance exception, open:** the settings list is JSON and cannot hold such a mark. The owner decides on the
  substitute with `X5` in `decision-sheet.md`. Without that answer the check of A2.2 is not met for this list.
- One existing file that should be guarded is guarded by no hook or deny rule: `.mcp.json` (patch 2, decision `18.4`).

| List | Exists | Reserved for a later task | Local, generated or secret pattern | Unexplained |
|---|---|---|---|---|
| `.github/CODEOWNERS` (9 rules) | 7 | 2 | 0 | 0 |
| `.claude/hooks/protected-paths.conf` (20 patterns) | 5 | 4 | 11 | 0 |
| `.markdownlint-cli2.jsonc` (9 ignores) | 7 | 0 | 2 | 0 |
| `.gitignore` (10 patterns; its 2 exceptions allow example files and are not counted) | 0 | 0 | 10 | 0 |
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
| Environment files (two patterns) | Secret patterns |
| Example files (two exceptions, `!.env.example` and `!.env.*.example`) | Allowed exceptions |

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

The settings file is JSON and cannot hold a comment, so "marked in the list itself" cannot be met here. Proposed substitute
(`X5a`, an owner decision): patch 1 writes the four reservations for the settings rules into `protected-paths.conf`, and the
second run compares the reserved paths of the settings rules, and only those, with that comment.

## Differences between the lists

| Path | Hook | Settings | CODEOWNERS | Remark |
|---|---|---|---|---|
| `.mcp.json` | No | No | Only `*` | It starts programs. Patch 2 guards it against direct edits only |
| `.codex/` | No | No | Only `*` | Project rules of Codex. No patch: CODEOWNERS covers it; decide at T3.2 |
| `governance/` | Yes | Yes | Only `*` | Add a named line when the folder exists: with CR-034 (branch `agent/claude/a2-isolation-sandbox`, merged after this one), if approved, otherwise at T4.7 |
| `.ssh/`, `.aws/`, `.gnupg/`, `.netrc`, `.envrc`, `.secrets/` | Yes | No | - | The hook covers them in the project |

## Patch 1 for the owner: mark the reserved paths

It adds comments only. It meets the acceptance check of A2.2 ("marked in the list itself") for `CODEOWNERS` and
`protected-paths.conf`. For the settings rules it is only a substitute, which needs the answer `X5a`.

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
@@ -12,6 +12,8 @@
 \.credentials\.json$
 (^|/)\.codex/auth\.json$
 # Records written only by CLI processes (AK-CORE.md 24.3 self-protection), in any worktree.
+# Reserved, not built yet: ai/approvals/ (T4.7), ai/evidence/ (T4.2), governance/ (T4.7), .github/workflows/ (S1b.1).
+# The same four reservations hold for the deny rules of .claude/settings.json, because JSON has no comments.
 (^|/)ai/approvals/
 (^|/)ai/evidence/
 # Guardrail self-protection (AK-CORE.md 24.3; PD-003, activated 2026-12-08 after CP-2). Changes to these paths are
```

## Patch 2 for the owner: guard `.mcp.json` against direct edits

Apply it only with the answer `18.4a` in `decision-sheet.md`. **It is defence in depth, not a border.**

| Layer | What the patch does | What it does not do |
|---|---|---|
| Claude file tools | The hook and the deny rules block `Write` and `Edit` on the file | - |
| Claude shell commands | Nothing | A command such as `cp new.json .mcp.json` still works (tested, see below) |
| Codex | Names the file, the workflow folder and `CODEOWNERS` in the protected list of `tooling/codex/AGENTS.md` | That list is an instruction. Codex does not enforce it; the enforced version is only planned (`tooling/codex/config.toml:28-41`) |
| GitHub | A named owner line in `CODEOWNERS` | The protection of `main` requires a pull request, but no review by a code owner (read on 2026-12-20). Your own look at the diff is the control |

**Residual risk:** an agent can still change the file through the shell or Codex, and the server name stays approved. What can
find it: your review of the diff, and check AC-03, which compares the file with `plugins.lock.json` when the validator runs.
The patch changes only this repository. The installed `~/.codex/AGENTS.md` then differs, so the checks **AC-07 and AC-08 fail until the owner
runs `tooling/update-agent-setup.sh`**. Patch 3 has the same effect on AC-08, and on AC-07 for its Codex file.

```diff
--- a/.github/CODEOWNERS
+++ b/.github/CODEOWNERS
@@ -3,6 +3,7 @@
 *                       @D-Abdullah
 /AGENTS.md              @D-Abdullah
 /CLAUDE.md              @D-Abdullah
+/.mcp.json              @D-Abdullah
 /.claude/               @D-Abdullah
 /.github/               @D-Abdullah
 /tooling/               @D-Abdullah
--- a/.claude/hooks/protected-paths.conf
+++ b/.claude/hooks/protected-paths.conf
@@ -18,6 +18,7 @@
 # made by the owner, or by an agent only through an owner-approved change request applied with the owner present.
 ^AGENTS\.md$
 ^CLAUDE\.md$
+(^|/)\.mcp\.json$
 ^\.claude/settings[^/]*\.json$
 ^\.claude/hooks/
 ^governance/
--- a/.claude/settings.json
+++ b/.claude/settings.json
@@ -37,6 +37,8 @@
       "Bash(codex e *)",
       "Edit(/AGENTS.md)",
       "Edit(/CLAUDE.md)",
+      "Edit(/.mcp.json)",
+      "Edit(**/.mcp.json)",
       "Edit(/.claude/settings.json)",
       "Edit(/.claude/settings.local.json)",
       "Edit(/.claude/hooks/**)",
--- a/.claude/hooks/tests/test-hooks.sh
+++ b/.claude/hooks/tests/test-hooks.sh
@@ -206,7 +206,8 @@
   "$ROOT/infra/secrets/x.yaml" "$ROOT/ai/approvals/pending/A.json" "$ROOT/ai/evidence/r.json" \
   "$ROOT/docs/../ai/evidence/x.json" "$ROOT//ai/approvals/x" "$ROOT/./ai/evidence/x" "ai/evidence/rel.json" \
   "$ROOT/.claude/worktrees/w1/ai/evidence/x.json" "$ROOT/../wt-T1/ai/approvals/x.json" \
-  "$HOME/.ssh/config" "$HOME/.claude/.credentials.json" "$HOME/.netrc"; do path_case 2 "$p"; done
+  "$HOME/.ssh/config" "$HOME/.claude/.credentials.json" "$HOME/.netrc" \
+  "$ROOT/.mcp.json" "$ROOT/.claude/worktrees/w1/.mcp.json"; do path_case 2 "$p"; done
 for p in "$ROOT/.env.example" "$ROOT/apps/api/.env.local.example" "$ROOT/ai/prep/EVIDENCE.md" "$ROOT/docs/spec/AK-CORE.md" \
   "$ROOT/README.md" "$ROOT/ai/evidence-staging/x.md"; do path_case 0 "$p"; done
 
--- a/tooling/codex/AGENTS.md
+++ b/tooling/codex/AGENTS.md
@@ -14,7 +14,8 @@
 
 - Never push to `main`/`master`, force-push, merge, tag, release or approve a gate. Those belong to a human.
 - Never write to a repository's protected paths (for AK-Core: `AGENTS.md`, `CLAUDE.md`, `.claude/**`,
-  `ai/approvals/**`, `ai/evidence/**`, `governance/**`). Propose the change instead.
+  `ai/approvals/**`, `ai/evidence/**`, `governance/**`, `.github/workflows/**`,
+  `.github/CODEOWNERS`, `.mcp.json`). Propose the change instead.
 - Never read, print or transmit secrets (`.env*`, keys, tokens, credential files, keyring entries).
 - Never request or suggest `danger-full-access` or sandbox-bypass flags.
 - Never fabricate file contents, line numbers, command output, versions or test results. Say what you did not verify.
```

Tested in disposable copies of `219d7c5`: both patches apply in either order, and patch 2 also applies alone. With both, the hook
tests pass (209 of 209; 207 before). The shell copy stays possible. All three sequences and the
name rules for environment files are in `owner-patches-and-cr-checks.txt`.

The patches are written against the committed files at `219d7c5`. The main checkout holds an uncommitted change of the owner in
`.claude/settings.json`. It is not part of this report, and the patches do not depend on it. Only the owner decides how the two
fit together.

## Patch 3, only with the answer `18.2a`: neutral language rule

It changes the last commit of `ak-report.md`, so the commit named for it in CR-032 is updated when both are applied.
`ai/prep/setup-redesign/DESIGN.md` line 52 also names the dialect; it is the design history of the setup and stays as it is.

The dialect is in four files: the Codex instructions and the three copies of the output style `ak-report`.

```diff
--- a/.claude/output-styles/ak-report.md
+++ b/.claude/output-styles/ak-report.md
@@ -25,7 +25,7 @@
 
 ## Language
 
-- Chat in the user's language; when the user writes in Arabic, reply in Egyptian Arabic. Keep technical terms, code,
+- Chat in the user's language. Keep technical terms, code,
   paths and commands in English.
 - Everything written to files, commits, PRs and prompts is English.
 
--- a/tooling/claude/global/output-styles/ak-report.md
+++ b/tooling/claude/global/output-styles/ak-report.md
@@ -25,7 +25,7 @@
 
 ## Language
 
-- Chat in the user's language; when the user writes in Arabic, reply in Egyptian Arabic. Keep technical terms, code,
+- Chat in the user's language. Keep technical terms, code,
   paths and commands in English.
 - Everything written to files, commits, PRs and prompts is English.
 
--- a/tooling/claude/project/output-styles/ak-report.md
+++ b/tooling/claude/project/output-styles/ak-report.md
@@ -25,7 +25,7 @@
 
 ## Language
 
-- Chat in the user's language; when the user writes in Arabic, reply in Egyptian Arabic. Keep technical terms, code,
+- Chat in the user's language. Keep technical terms, code,
   paths and commands in English.
 - Everything written to files, commits, PRs and prompts is English.
 
--- a/tooling/codex/AGENTS.md
+++ b/tooling/codex/AGENTS.md
@@ -62,4 +62,4 @@
 ## Language
 
 - Write findings, code, commits and files in English.
-- When the user talks to you in Arabic, reply in Egyptian Arabic; keep technical terms and code in English.
+- Reply in the user's language; keep technical terms and code in English.
```

It applies with and without the other two. Run the setup update afterwards, as for patch 2.

## The second run, after A1.8

1. Read the list of moves in CR-029 and look for each old path in the five lists.
2. Repeat the tables above. Give each path exactly one state:

   | State | Passes when |
   |---|---|
   | Exists | It is in the repository |
   | Reserved | It is missing, a later plan task creates it, and the list (or the substitute of `X5a`) says so |
   | Local | It is missing in a clean checkout and belongs to one machine |
   | Generated | It is missing in a clean checkout and a tool creates it |
   | Secret pattern | No file has such a name, after the exceptions of the ordered rules are applied |
   | Allowed exception | Always; the file may exist. Check the name only |

   Any other missing path is dangling and fails. Remove the reserved mark of a folder that exists by then (`governance/`, if
   CR-034 is applied).
3. Look at every new folder: does it need a guard, an owner line or a lint exception?
4. Update the patches if the moves changed one of these files, then run the hook tests.
