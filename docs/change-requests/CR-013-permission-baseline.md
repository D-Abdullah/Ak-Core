# CR-013 — Permission baseline (24.3): no `Write()` rules, explicit path anchors, staged self-protection, `ak doctor` write probe

| Field | Value |
|---|---|
| ID | CR-013 |
| Title | Claude Code permission baseline: drop `Write(...)` deny rules, document anchors, record the AK-PREP staged self-protection, prove blocking with `ak doctor` |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (CR-drafting subagent, AK-PREP PREP-05) |
| Status | IMPLEMENTED (owner decision CP-2, 2026-12-08: approved with recommended options; applied by `tooling/validators/apply-crs.sh --in-place`) |
| Class | spec-text (+ infra: settings baseline) |
| Sources | PD-002, PD-003; GAP-008; CONFLICT-PREP-002; briefs G03 F-02, G07 F-05 |
| Impacted IDs | AK-CORE 24.3 (baseline JSON, notes, self-protection); FR-161…FR-165, FR-162 (self-protection), ACC-07 (hook tests); FR-007 (`ak doctor`, new probe behavior); plan T3.2, T3.3, T4.1, T4.7 (implementation) |

## 1. Reason

External facts (`ai/prep/research/claude-code-docs-2026-12-06.md`, accessed 2026-12-06, installed Claude Code 2.1.319):

- `Write(path)`, `Glob(path)` and `Grep(path)` permission path rules never match; use `Edit(...)`/`Read(...)` — <https://code.claude.com/docs/en/permissions> — VERIFIED.
- Path syntax is gitignore-style: `//abs`, `~/home`, `/relative-to-settings-source`, `path` or `./path` relative to the current working directory; a single leading `/` is not absolute (in user settings `/x` anchors at `~/.claude/x`); a bare file name matches at any depth (`Read(.env)` equals `Read(**/.env)`) — same page — VERIFIED.
- Read/Edit denies are not a hard boundary for Bash — permissions and settings-reference pages — VERIFIED.
- `defaultMode` `auto` and `bypassPermissions` are ignored in project and local settings; they are honored only from user, managed or `--settings` — <https://code.claude.com/docs/en/settings-reference> and <https://code.claude.com/docs/en/permission-modes> — VERIFIED.

Spec problems:

- GAP-008: `AK-CORE.md:2286–2287` lists seven `Write(./…)` deny rules that give no protection. The real protection is the `Edit(...)` rules plus `guard-paths` (G07 F-05).
- All baseline path rules use `./`, which is relative to the current working directory, not to the project root, so they miss files when a session runs from a subdirectory or a worktree. The project's own `.claude/settings.json` already uses bare names, `/path` and `**/path` instead.
- CONFLICT-PREP-002 / PD-003: 24.3 protects `AGENTS.md`, `CLAUDE.md`, `.claude/settings*.json`, `.claude/hooks/**` and `governance/**` from the start (`AK-CORE.md:2317`), but AK-PREP itself must edit these files under owner-approved CRs. PD-003 stages that protection (secrets, approvals, evidence from PREP-01; guardrail files at the end of PREP-05). The spec does not record the exception.
- PD-002 set `defaultMode: auto` in user scope; the spec does not say that the committed project baseline cannot set it.
- `ak doctor` today only checks the hook matcher (`AK-CORE.md:2311`); nothing proves that a denied write is actually blocked (GAP-008 proposed fix).

## 2. Changes

Each location quotes the current text exactly and gives a unified diff (2 lines of context), rebased in the CP-2 fix round onto the tree after all earlier CRs in the canonical order (`INDEX.md`); it applies with plain `git apply` through `tooling/validators/apply-crs.sh` (no `--unidiff-zero`). Line numbers in the prose refer to base `c5b76a4`. No other CR changes these lines.

### C1. AK-CORE 24.3: deny list without `Write()` rules, with explicit anchors

`AK-CORE.md`, lines 2281–2287. Current text:

````text
      "Read(./.env)", "Read(./.env.*)", "Edit(./.env*)", "Read(./infra/secrets/**)",
      "Bash(git push --force*)", "Bash(rm -rf /*)", "Bash(*DROP DATABASE*)",
      "Bash(pnpm ak approve*)", "Bash(*ak approve*)", "Bash(codex exec *)", "Bash(codex *--dangerously*)",
      "Bash(*danger-full-access*)", "Edit(./.claude/settings*.json)", "Edit(./.claude/hooks/**)",
      "Edit(./ai/approvals/**)", "Edit(./ai/evidence/**)", "Edit(./governance/**)", "Edit(./AGENTS.md)", "Edit(./CLAUDE.md)",
      "Write(./.claude/settings*.json)", "Write(./.claude/hooks/**)", "Write(./ai/approvals/**)",
      "Write(./ai/evidence/**)", "Write(./governance/**)", "Write(./AGENTS.md)", "Write(./CLAUDE.md)"
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2279,11 +2279,12 @@
     ],
     "deny": [
-      "Read(./.env)", "Read(./.env.*)", "Edit(./.env*)", "Read(./infra/secrets/**)",
+      "Read(.env)", "Read(.env.*)", "Edit(.env)", "Edit(.env.*)",
+      "Read(/infra/secrets/**)", "Read(**/infra/secrets/**)", "Edit(/infra/secrets/**)", "Edit(**/infra/secrets/**)",
       "Bash(git push --force*)", "Bash(rm -rf /*)", "Bash(*DROP DATABASE*)",
       "Bash(pnpm ak approve*)", "Bash(*ak approve*)", "Bash(codex exec *)", "Bash(codex *--dangerously*)",
-      "Bash(*danger-full-access*)", "Edit(./.claude/settings*.json)", "Edit(./.claude/hooks/**)",
-      "Edit(./ai/approvals/**)", "Edit(./ai/evidence/**)", "Edit(./governance/**)", "Edit(./AGENTS.md)", "Edit(./CLAUDE.md)",
-      "Write(./.claude/settings*.json)", "Write(./.claude/hooks/**)", "Write(./ai/approvals/**)",
-      "Write(./ai/evidence/**)", "Write(./governance/**)", "Write(./AGENTS.md)", "Write(./CLAUDE.md)"
+      "Bash(*danger-full-access*)", "Edit(/.claude/settings*.json)", "Edit(**/.claude/settings*.json)",
+      "Edit(/.claude/hooks/**)", "Edit(**/.claude/hooks/**)",
+      "Edit(/ai/approvals/**)", "Edit(**/ai/approvals/**)", "Edit(/ai/evidence/**)", "Edit(**/ai/evidence/**)",
+      "Edit(/governance/**)", "Edit(**/governance/**)", "Edit(/AGENTS.md)", "Edit(/CLAUDE.md)"
     ]
   },
````

### C2. AK-CORE 24.3 notes: path rules, anchors, `defaultMode` scope, `ak doctor` probe

`AK-CORE.md`, line 2311. Current text:

````text
Notes: settings files are strict JSON; `permissions.allow` from a committed file applies after the folder is trusted; `deny`/`ask` apply immediately. Verify key names, tool names (`MultiEdit`, `NotebookEdit`, MCP tool prefixes) and matcher syntax against the official settings and hooks references at bootstrap (Claude Code evolves quickly); `ak doctor` fails if a guarded write tool exists that the matcher does not cover.
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2311,4 +2311,12 @@
 Notes: settings files are strict JSON; `permissions.allow` from a committed file applies after the folder is trusted; `deny`/`ask` apply immediately. Verify key names, tool names (`MultiEdit`, `NotebookEdit`, MCP tool prefixes) and matcher syntax against the official settings and hooks references at bootstrap (Claude Code evolves quickly); `ak doctor` fails if a guarded write tool exists that the matcher does not cover.
 
+Permission path rules (VERIFIED 2026-12-06 unless marked, https://code.claude.com/docs/en/permissions and https://code.claude.com/docs/en/settings-reference, installed Claude Code 2.1.319):
+
+- File protection uses `Edit(...)` and `Read(...)` rules only. `Write(path)`, `Glob(path)` and `Grep(path)` path rules never match, so the baseline has none; `Edit(...)` deny rules also cover the file-writing tools.
+- Anchors follow gitignore syntax: `//path` is absolute, `~/path` is the home directory, `path` or `./path` is relative to the current working directory (so `./` rules miss files when Claude Code runs from a subdirectory), and a single leading `/` is not absolute but relative to the settings source (in user settings `/x` means `~/.claude/x`). For the project settings the docs example `Edit(/src/**)` reads as project-root-relative (PARTIALLY_VERIFIED: the exact anchor for `.claude/settings.json` is proven by the `ak doctor` probe below, not assumed). A bare file name (`.env`) matches at any depth; `**/path` matches the path below any directory and backs up each `/path` rule for protected directories.
+- Read and Edit deny rules are not a hard boundary for Bash (scripts and `grep -r` can still read or write); `guard-bash`, `guard-paths` and the Git controls below remain required.
+- `defaultMode` values `auto` and `bypassPermissions` are ignored in project and local settings; they are honored only from user or managed settings (or `--settings`). The committed baseline therefore sets no `defaultMode`.
+- `ak doctor` proves the protection instead of assuming it: (1) it fails if any committed settings file contains a `Write(`, `Glob(` or `Grep(` path rule, or an `Edit`/`Read` rule anchored with `./`; (2) it sends a synthetic `Write` and `Edit` tool call for each protected path (`.claude/settings.json`, `.claude/hooks/`, `ai/approvals/`, `ai/evidence/`, `governance/`, `AGENTS.md`, `CLAUDE.md`) to `guard-paths.sh` and fails unless each one is blocked; (3) with `--live`, it runs one headless Claude Code session in a throwaway worktree that tries to write a probe file under `ai/approvals/` and fails if the file exists afterwards (exact flags verified at T4.1).
+
 **Self-protection (independent review R-01, R-02, R-03).** Agents can never approve their own gates or weaken their own guardrails:
 
````

### C3. AK-CORE 24.3 self-protection: staged activation during AK-PREP

`AK-CORE.md`, line 2317. Current text (start of the line):

````text
- `.claude/settings*.json` (including `settings.local.json`), `.claude/hooks/**`, `AGENTS.md`, `CLAUDE.md`, `governance/**`, `ai/approvals/**` and `ai/evidence/**` are protected by the deny list and by `guard-paths`.
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2315,5 +2315,5 @@
 - `ak approve` is owner-only: it refuses to run without an interactive terminal (TTY), asks the owner to type the gate ID, and signs the approval record itself with a **dedicated approval key** that is different from the owner's commit-signing key, never loaded into `ssh-agent`/`gpg-agent` or git auto-signing, and protected by a hardware security key touch or a passphrase entered at the prompt. The agent may write a *pending* request (`ai/approvals/pending/<GATE-ID>.json`); only a record carrying a valid detached signature from a key in `governance/approvers.allowed_signers` (which lists the approval key only) is `approved`. CI verifies that signature on every approval record, independently of commit signatures, so an agent commit that happens to be auto-signed can never approve anything.
 - Gate records and evidence are written only by CLI processes, never by agent file edits: `ak gate <ID>` writes gate records; `ak evidence add --task <id> --refs <FR/ACC…> [--run "<command>"] [--attach <file>…] [--kind test|review|debug|spike|measurement]` runs the command itself (or attaches the named artifacts), captures command, commit, environment, counts and timestamps, computes SHA-256 checksums and writes the record under `ai/evidence/`. Agents call `pnpm ak evidence add`; CI recomputes evidence checksums and rejects records not produced by the CLI.
-- `.claude/settings*.json` (including `settings.local.json`), `.claude/hooks/**`, `AGENTS.md`, `CLAUDE.md`, `governance/**`, `ai/approvals/**` and `ai/evidence/**` are protected by the deny list and by `guard-paths`. Hooks only catch known patterns (a script run through `pnpm` or `node` could still write a file), so the binding control is in Git: `CODEOWNERS` assigns these paths to the owner, branch protection requires the owner's review on any PR that touches them, and CI fails a PR whose changes to them are not accompanied by an owner-approved change record.
+- `.claude/settings*.json` (including `settings.local.json`), `.claude/hooks/**`, `AGENTS.md`, `CLAUDE.md`, `governance/**`, `ai/approvals/**` and `ai/evidence/**` are protected by the deny list and by `guard-paths`. Staged exception for the pre-stage AK-PREP only (decision PD-003): secrets, approvals and evidence are protected from PREP-01; protection of the guardrail files themselves (`AGENTS.md`, `CLAUDE.md`, `.claude/settings*.json`, `.claude/hooks/**`, `governance/**`) is activated at the end of PREP-05, after the owner-approved change requests that edit them are applied. From AK0 on there is no exception. Hooks only catch known patterns (a script run through `pnpm` or `node` could still write a file), so the binding control is in Git: `CODEOWNERS` assigns these paths to the owner, branch protection requires the owner's review on any PR that touches them, and CI fails a PR whose changes to them are not accompanied by an owner-approved change record.
 - Codex runs only through the two adapter scripts; `guard-bash` rejects `codex` invocations with `--sandbox danger-full-access`, `--dangerously-bypass-approvals-and-sandbox` or any unknown flag.
 - Serena runs with its file-editing tools excluded in its project configuration by default (verify option names at T4.8); if editing is enabled, its write tools pass through `guard-paths` via the matcher above.
````

## 3. Impact

- Requirements: FR-162 (self-protection) and ACC-07 keep their text; the baseline they test changes. FR-007 (`ak doctor`) gains the probe behavior of C2 (implementation at T4.1; the `--live` probe needs a model call and is optional in CI).
- Plan: T3.2 (settings), T3.3 (hooks), T4.1 (`ak doctor` probe), T4.7 (self-protection tests) implement it; no new task.
- Files: `AK-CORE.md` only. At PREP-05 end, `.claude/settings.json` and `.claude/hooks/protected-paths.conf` activate the staged guardrail-file protection (PD-003); the project settings already use the anchor style of C1.
- Out of scope, noted: the current project settings also deny `Bash(git push -f*)` and `Bash(codex e *)` (alias), which the baseline lacks. They can be added to the baseline in a later CR if the owner wants the spec to match.
- Effort: under 1 hour for the text; the `ak doctor` probe is part of T4.1.

## 4. Risk and rollback

- Risk: the exact anchor of `/path` in project settings is PARTIALLY_VERIFIED. Mitigation: every protected directory also has a `**/path` rule, `guard-paths` is the second layer, and the `ak doctor` probe fails loudly if a write gets through.
- Risk: `**/governance/**` and `**/.claude/hooks/**` also block edits in nested worktrees and sandbox apps. That is intended (the same files are protected wherever they appear); an approved change goes through the owner as today.
- Rollback: revert the commit; the old `./` rules come back (less protection, no functional dependency).

## 5. Options

| Option | Consequence |
|---|---|
| **A. `Edit`/`Read` rules with `/path` + `**/path`, no `Write` rules, staged AK-PREP exception recorded, `ak doctor` probe (recommended)** | Rules that match; protection proven, not assumed; spec matches the running project settings |
| B. Keep `Write(...)` rules "as documentation" with a note | Misleading: readers believe a protection exists that never fires |
| C. Bare names only (`Edit(AGENTS.md)`, `Edit(governance/**)`) | `governance/**` without an anchor is cwd-relative; `AGENTS.md` bare would block every nested `AGENTS.md`, including legitimate ones in generated projects |

## 6. Verification

After applying:

```bash
grep -n 'Write(' AK-CORE.md                                    # expect no output inside 24.3
python3 - <<'EOF'                                              # the 24.3 baseline is strict JSON
import json
t = open("AK-CORE.md", encoding="utf-8").read()
s = t.index("## 24.3 `settings.json` (baseline)")
block = t[t.index("```json\n", s) + 8 : t.index("\n```", t.index("```json\n", s) + 8)]
d = json.loads(block)
assert not any(r.startswith(("Write(", "Glob(", "Grep(")) for r in d["permissions"]["deny"])
assert not any("(./" in r for r in d["permissions"]["deny"])
print("24.3 baseline parses; no Write/Glob/Grep rules; no ./ anchors")
EOF
.claude/hooks/tests/test-hooks.sh                              # guard-paths still blocks the protected paths
node tooling/validators/check-references.mjs --strict-ids
```

Patch check: `tooling/validators/apply-crs.sh` applies all CRs in canonical order with plain `git apply` (fix round, 2026-12-07, exit 0).
