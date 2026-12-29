# CR-033 — Unattended runs in the specification: `AK-CORE.md` 24.3, 24.8 and 26.1

| Field | Value |
|---|---|
| ID | CR-033 |
| Title | Unattended runs in the specification: the decisions of CR-SD-09 revision 4, and four stricter rules (section 6) |
| Date | 2026-12-20 |
| Author (agent) | Claude Code (Phase A, task A2.4) |
| Status | PROPOSED — for phase B, batch 1. `APPROVED` is set by the owner only |
| Class | process + spec-text |
| Sources | CR-SD-09 revisions 2 to 4 (`ai/prep/setup-redesign/CR-SD-09-unattended-runs.md`); CONFLICT-SD-10, -12, -15, -17; PD-027; plan task A2.4 and plan 13.2, batch 1 |
| Impacted IDs | AK-CORE 24.3, 24.4 (`guard-paths` row), 24.8, 26.1 (`DESIGN-APPROVED` row). Related, not changed: 2.4, 19.8, 26.1.2 |

> **Note of 2026-12-29, before anyone applies this.** Two places are out of date and must be changed in the diffs first:
>
> 1. Blocks 1 and 2 carry the sentence "the user baseline sets `permissions.disableBypassPermissionsMode: "disable"`". Since task T32 of the 2.1.0 plan no script sets this value: the permission mode is a choice of the owner. Leave the sentence out.
> 2. Where this document or CONFLICT-SD-16 speaks of deny rules of the form `Write(...)`: Claude Code accepts them and never matches them (VERIFIED, <https://code.claude.com/docs/en/permissions.md>, 2026-12-29). They are taken out with CR-053; `Edit(...)` covers every tool that writes a file.

## 1. Reason

The owner approved CR-SD-09 on 2026-12-18 and changed it twice on 2026-12-19: local only (4.2a), then locked (4.2b). The scripts and settings follow it. The specification does not:

| Part | Specification today | Decided or real state |
|---|---|---|
| 24.3 `allow` | Lists `run-codex-review.sh` (`AK-CORE.md:2379`) | `.claude/settings.json:14` has it under `ask` |
| 24.3 `deny` | Nothing on workflow files and `.github/CODEOWNERS` | The settings deny edits of both (workflows: CR-SD-09 4.3, `8ef2a10` and `8229628`) |
| 24.3 notes | "The committed baseline therefore sets no `defaultMode`" | The project pins `default` (CR-SD-05, commit `bc87329`), and 24.8 already demands the pin. The two Parts contradict each other |
| 24.3 doctor probes, 24.4 `guard-paths` row | Name neither of the two | The hook blocks direct edits of both (`.claude/hooks/protected-paths.conf`, last two lines) |
| 24.3 self-protection | Owner review and CI are enforced in Git | Neither is (CONFLICT-SD-17). The text now separates the manual control of today from the planned one, and it says that Git does not cover the untracked `settings.local.json` |
| 24.8 | "Project settings override user settings" | The VS Code extension ignores the project pin (CONFLICT-SD-15), so a verification session could run in `acceptEdits` |
| 24.8 | No profile for unattended runs | CR-SD-09 4.1, 4.2a, 4.2b, made stricter (section 6) |
| 26.1 | `DESIGN-APPROVED` needs the owner's record only | Product repositories also need a reference to the client's sign-off (CR-SD-09 4.5) |

### CONFLICT-SD-10: the first proposal no longer works

CR-SD-09 section 5 proposed to follow the specification and move `run-codex-review.sh` to `allow`. Later code excludes that: the launcher refuses to start when any settings scope has an `allow` rule for `tooling/agents/` (`tooling/agents/run-unattended.sh:127-132`). A committed `allow` would also apply to every interactive session (CR-SD-09 4.3, revision 2). So this CR changes the specification to `ask`, and the settings stay as they are.

## 2. Changes

Written against the tree `219d7c5`, in three blocks.

### Block 1: options (a) and (b)

24.3, 24.4, the `DESIGN-APPROVED` row, and in 24.8 the effective mode with its limits for verification and release.

````diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2375,11 +2375,11 @@
     "allow": [
       "Bash(pnpm *)", "Bash(npx nx *)", "Bash(git status)", "Bash(git diff *)", "Bash(git log *)",
       "Bash(git add *)", "Bash(git commit *)", "Bash(git switch *)", "Bash(git worktree *)",
-      "Bash(docker compose -f infra/docker/compose.local.yml *)",
-      "Bash(tooling/agents/run-codex-review.sh *)"
+      "Bash(docker compose -f infra/docker/compose.local.yml *)"
     ],
     "ask": [
-      "Bash(git push *)", "Bash(tooling/agents/run-codex-task.sh *)", "Bash(gh pr merge *)"
+      "Bash(git push *)", "Bash(tooling/agents/run-codex-review.sh *)", "Bash(tooling/agents/run-codex-task.sh *)",
+      "Bash(gh pr merge *)"
     ],
     "deny": [
       "Read(.env)", "Read(.env.*)", "Edit(.env)", "Edit(.env.*)",
@@ -2389,8 +2389,11 @@
       "Bash(*danger-full-access*)", "Edit(/.claude/settings*.json)", "Edit(**/.claude/settings*.json)",
       "Edit(/.claude/hooks/**)", "Edit(**/.claude/hooks/**)",
       "Edit(/ai/approvals/**)", "Edit(**/ai/approvals/**)", "Edit(/ai/evidence/**)", "Edit(**/ai/evidence/**)",
-      "Edit(/governance/**)", "Edit(**/governance/**)", "Edit(/AGENTS.md)", "Edit(/CLAUDE.md)"
-    ]
+      "Edit(/governance/**)", "Edit(**/governance/**)", "Edit(/AGENTS.md)", "Edit(/CLAUDE.md)",
+      "Edit(/.github/workflows/**)", "Edit(**/.github/workflows/**)",
+      "Edit(/.github/CODEOWNERS)"
+    ],
+    "defaultMode": "default"
   },
   "hooks": {
     "SessionStart": [
@@ -2420,14 +2423,15 @@
 - File protection uses `Edit(...)` and `Read(...)` rules only. `Write(path)`, `Glob(path)` and `Grep(path)` path rules never match, so the baseline has none; `Edit(...)` deny rules also cover the file-writing tools.
 - Anchors follow gitignore syntax: `//path` is absolute, `~/path` is the home directory, `path` or `./path` is relative to the current working directory (so `./` rules miss files when Claude Code runs from a subdirectory), and a single leading `/` is not absolute but relative to the settings source (in user settings `/x` means `~/.claude/x`). For the project settings the docs example `Edit(/src/**)` reads as project-root-relative (PARTIALLY_VERIFIED: the exact anchor for `.claude/settings.json` is proven by the `ak doctor` probe below, not assumed). A bare file name (`.env`) matches at any depth; `**/path` matches the path below any directory and backs up each `/path` rule for protected directories.
 - Read and Edit deny rules are not a hard boundary for Bash (scripts and `grep -r` can still read or write); `guard-bash`, `guard-paths` and the Git controls below remain required.
-- `defaultMode` values `auto` and `bypassPermissions` are ignored in project and local settings; they are honored only from user or managed settings (or `--settings`). The committed baseline therefore sets no `defaultMode`.
-- `ak doctor` proves the protection instead of assuming it: (1) it fails if any committed settings file contains a `Write(`, `Glob(` or `Grep(` path rule, or an `Edit`/`Read` rule anchored with `./`; (2) it sends a synthetic `Write` and `Edit` tool call for each protected path (`.claude/settings.json`, `.claude/hooks/`, `ai/approvals/`, `ai/evidence/`, `governance/`, `AGENTS.md`, `CLAUDE.md`) to `guard-paths.sh` and fails unless each one is blocked; (3) with `--live`, it runs one headless Claude Code session in a throwaway worktree that tries to write a probe file under `ai/approvals/` and fails if the file exists afterwards (exact flags verified at T4.1).
+- `defaultMode` values `auto` and `bypassPermissions` are ignored in project and local settings; they are honored only from user or managed settings (or `--settings`). The committed baseline pins `"defaultMode": "default"`: without a pin, a session starts in the user-scope mode or in the built-in starting mode, which can be `auto`. Not every host honors the pin; 24.8 sets the required effective mode for each host.
+- The agent adapters (`tooling/agents/run-codex-review.sh`, `tooling/agents/run-codex-task.sh`) stay under `ask` and never under `allow`. A committed `allow` would apply to every session, and the unattended launcher refuses to start when an `allow` rule covers an adapter.
+- `ak doctor` proves the protection instead of assuming it: (1) it fails if any committed settings file contains a `Write(`, `Glob(` or `Grep(` path rule, or an `Edit`/`Read` rule anchored with `./`; (2) it sends a synthetic `Write` and `Edit` tool call for each protected path (`.claude/settings.json`, `.claude/hooks/`, `ai/approvals/`, `ai/evidence/`, `governance/`, `.github/workflows/`, `.github/CODEOWNERS`, `AGENTS.md`, `CLAUDE.md`) to `guard-paths.sh` and fails unless each one is blocked; (3) with `--live`, it runs one headless Claude Code session in a throwaway worktree that tries to write a probe file under `ai/approvals/` and fails if the file exists afterwards (exact flags verified at T4.1).
 
 **Self-protection (independent review R-01, R-02, R-03).** Agents can never approve their own gates or weaken their own guardrails:
 
 - `ak approve` is owner-only: it refuses to run without an interactive terminal (TTY), asks the owner to type the gate ID, and signs the approval record itself with a **dedicated approval key** that is different from the owner's commit-signing key, never loaded into `ssh-agent`/`gpg-agent` or git auto-signing, and protected by a hardware security key touch or a passphrase entered at the prompt. The agent may write a *pending* request (`ai/approvals/pending/<GATE-ID>.json`); only a record carrying a valid detached signature from a key in `governance/approvers.allowed_signers` (which lists the approval key only) is `approved`. CI verifies that signature on every approval record, independently of commit signatures, so an agent commit that happens to be auto-signed can never approve anything.
 - Gate records and evidence are written only by CLI processes, never by agent file edits: `ak gate <ID>` writes gate records; `ak evidence add --task <id> --refs <FR/ACC…> [--run "<command>"] [--attach <file>…] [--kind test|review|debug|spike|measurement]` runs the command itself (or attaches the named artifacts), captures command, commit, environment, counts and timestamps, computes SHA-256 checksums and writes the record under `ai/evidence/`. Agents call `pnpm ak evidence add`; CI recomputes evidence checksums and rejects records not produced by the CLI.
-- `.claude/settings*.json` (including `settings.local.json`), `.claude/hooks/**`, `AGENTS.md`, `CLAUDE.md`, `governance/**`, `ai/approvals/**` and `ai/evidence/**` are protected by the deny list and by `guard-paths`. Staged exception for the pre-stage AK-PREP only (decision PD-003): secrets, approvals and evidence are protected from PREP-01; protection of the guardrail files themselves (`AGENTS.md`, `CLAUDE.md`, `.claude/settings*.json`, `.claude/hooks/**`, `governance/**`) is activated at the end of PREP-05, after the owner-approved change requests that edit them are applied. From AK0 on there is no exception. Hooks only catch known patterns (a script run through `pnpm` or `node` could still write a file), so the binding control is in Git: `CODEOWNERS` assigns these paths to the owner, branch protection requires the owner's review on any PR that touches them, and CI fails a PR whose changes to them are not accompanied by an owner-approved change record.
+- `.claude/settings*.json` (including `settings.local.json`), `.claude/hooks/**`, `AGENTS.md`, `CLAUDE.md`, `governance/**`, `.github/workflows/**`, `.github/CODEOWNERS`, `ai/approvals/**` and `ai/evidence/**` are protected by the deny list and by `guard-paths`. Staged exception for the pre-stage AK-PREP only (decision PD-003): secrets, approvals and evidence are protected from PREP-01; protection of the guardrail files themselves (`AGENTS.md`, `CLAUDE.md`, `.claude/settings*.json`, `.claude/hooks/**`, `governance/**`) is activated at the end of PREP-05, after the owner-approved change requests that edit them are applied. From AK0 on there is no exception. Hooks only catch known patterns (a script run through `pnpm` or `node` could still write a file), so for tracked files the binding control is in Git. **Planned control:** `CODEOWNERS` assigns these paths to the owner, branch protection requires the owner's review on any PR that touches them, and CI fails a PR whose changes to them are not accompanied by an owner-approved change record. **Until it is active, the control is manual:** `main` changes only through a pull request, and the owner reads every change to these paths before the merge. The planned control is active only when a stored check shows all of these: code-owner review is required; the check for the change record is a required status check; agents open pull requests with another identity than the owner's; and a trial pull request without the owner's review, and one without the change record, could not be merged (plan tasks S1b.6 and T4.7). **`settings.local.json` is not tracked, so no Git control covers it.** Only the deny rule and `guard-paths` (direct edits) and the setup validator cover it, and the validator does not check its `allow` rules or an `acceptEdits` mode. Until `ak doctor` checks the effective permissions, the owner reads this file before every verification or release session.
 - Codex runs only through the two adapter scripts; `guard-bash` rejects `codex` invocations with `--sandbox danger-full-access`, `--dangerously-bypass-approvals-and-sandbox` or any unknown flag.
 - Serena runs with its file-editing tools excluded in its project configuration by default (verify option names at T4.8); if editing is enabled, its write tools pass through `guard-paths` via the matcher above.
 
@@ -2437,7 +2441,7 @@
 |---|---|---|
 | `session-start.sh` | SessionStart | Prints current state, next task, open blockers and pending approvals from `ai/` (short) |
 | `guard-bash.sh` | PreToolUse(Bash) | Exit 2 with reason on: secret exfiltration patterns, destructive commands, migrations against non-local hosts, push to protected branches, network calls to unknown hosts from tests, `ak approve`, direct `codex` calls outside the adapters or with dangerous sandbox flags, writes to protected paths through shell redirection |
-| `guard-paths.sh` | PreToolUse(Edit/Write/MultiEdit/NotebookEdit/Serena write tools) | Blocks writes to `.env*`, `infra/secrets/**`, `design/approved/**` (read-only snapshot), generated files (`libs/api-client/**`, `.claude/skills/**`, `.agents/skills/**`), applied migrations (immutable once merged), and the guardrails themselves: `.claude/settings*.json`, `.claude/hooks/**`, `AGENTS.md`, `CLAUDE.md`, `governance/**`, `ai/approvals/**`, `ai/evidence/**` |
+| `guard-paths.sh` | PreToolUse(Edit/Write/MultiEdit/NotebookEdit/Serena write tools) | Blocks writes to `.env*`, `infra/secrets/**`, `design/approved/**` (read-only snapshot), generated files (`libs/api-client/**`, `.claude/skills/**`, `.agents/skills/**`), applied migrations (immutable once merged), and the guardrails themselves: `.claude/settings*.json`, `.claude/hooks/**`, `AGENTS.md`, `CLAUDE.md`, `governance/**`, `.github/workflows/**`, `.github/CODEOWNERS`, `ai/approvals/**`, `ai/evidence/**` |
 | `format-and-check.sh` | PostToolUse(Edit/Write) | Prettier + ESLint on changed files; typecheck of the affected project; returns errors to Claude |
 | `stop-progress.sh` | Stop | If code changed without updating `ai/CURRENT-STATE.md` / `PROGRESS.json`, exit 2 asking Claude to update state and evidence before stopping |
 | `checkpoint.sh` | PreCompact | Writes a checkpoint (`ai/HANDOFF.md`) so context compaction never loses the plan |
@@ -2474,7 +2478,19 @@
 | Verification | default | scanners allowed |
 | Release | default; deploy only via CI with owner approval | no direct server access from agents |
 
-User scope (`~/.claude/settings.json`) may set `acceptEdits` as the owner's personal default. Every AK-Core-based project pins its phase mode in its committed `.claude/settings.json` (`default` for docs, verification and release phases), and project settings override user settings. Edits stay inside the workspace: protected paths are guarded by the project `guard-paths` hook and global `Edit(...)` deny rules.
+User scope (`~/.claude/settings.json`) may set `acceptEdits` as the owner's personal default. Every AK-Core-based project pins its phase mode in its committed `.claude/settings.json` (`default` for docs, verification and release phases), and project settings override user settings in hosts that honor the pin. Edits stay inside the workspace: protected paths are guarded by the project `guard-paths` hook and global `Edit(...)` deny rules.
+
+**Effective mode.** The mode that the session shows counts, not the mode that a file names:
+
+| Host | Docs, design QA | Build | Verification, release |
+|---|---|---|---|
+| Terminal CLI (honors the project pin) | `default` from the pin | `acceptEdits` inside worktrees | `default` from the pin; check the shown mode before the first action |
+| VS Code extension (ignores the project pin and starts in the user-scope mode; PARTIALLY_VERIFIED 2026-12-18) | Select `default` by hand before the first action | `acceptEdits` inside worktrees | Not allowed: use the terminal CLI |
+| Any other host | As for VS Code, until a stored check proves that it honors the pin | As for VS Code | Not allowed until that check |
+
+A verification or release session whose shown mode is not `default` stops, and its results do not count. The user scope always sets a `defaultMode`, because without one a host that ignores the pin can start in `auto`.
+
+**Never.** `bypassPermissions` and `dontAsk` are not used in any phase; the user baseline sets `permissions.disableBypassPermissionsMode: "disable"`. No settings file sets `auto` as a default.
 
 ## 24.9 Engineering machine and AI environment (Linux reference)
 
@@ -2704,7 +2720,7 @@
 | `BACKEND-REVIEWED` | BACKEND_VERIFIED | Owner (phase summary) | `BACKEND-VERIFIED` record; Swagger, Postman collection and test report reviewed |
 | `PAGE-MAP` | PAGE_MAP_READY | Automated | Catalog coverage 100% of PRD journeys/FR UI requirements; every page has a prompt |
 | `DESIGN-QA` | DESIGN_PRODUCTION | Automated | Coverage, a11y, responsive, RTL, scorecard ≥ 85, zero blockers |
-| `DESIGN-APPROVED` | DESIGN_QA | **Owner (mandatory)**; request prepared by `ak-design-qa`, approval owner-only | Owner approval record; snapshot in `design/approved/` |
+| `DESIGN-APPROVED` | DESIGN_QA | **Owner (mandatory)**; request prepared by `ak-design-qa`, approval owner-only | Owner approval record; snapshot in `design/approved/`; in a product repository also a reference to the client's sign-off on the HTML designs (identifier, date, sha256 of the signed artifact), never the client's document or personal data (on the AK-Core sandbox the owner signs) |
 | `FRONTEND-REVIEWED` | FRONTEND_BUILD | Owner (phase summary) | Fidelity, a11y, budgets, Codex review |
 | `INTEGRATION` | INTEGRATION | Automated | Wiring checklist, contract + E2E journeys green |
 | `FULL-VERIFICATION` | FULL_VERIFICATION | Owner (phase summary) | Part 18.4 |
````

### Block 2: option (a) only, after block 1

24.8: the unattended row, the rules of a run and the lock.

````diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2477,6 +2477,7 @@
 | Backend/frontend build | `acceptEdits` inside worktrees | Bash allowlist |
 | Verification | default | scanners allowed |
 | Release | default; deploy only via CI with owner approval | no direct server access from agents |
+| Unattended run, only inside the backend/frontend build phase | `auto` with `--permission-prompts none`, in place of `acceptEdits`, for that run only | **Locked** until the unlock conditions below are met |
 
 User scope (`~/.claude/settings.json`) may set `acceptEdits` as the owner's personal default. Every AK-Core-based project pins its phase mode in its committed `.claude/settings.json` (`default` for docs, verification and release phases), and project settings override user settings in hosts that honor the pin. Edits stay inside the workspace: protected paths are guarded by the project `guard-paths` hook and global `Edit(...)` deny rules.
 
@@ -2491,6 +2492,16 @@
 A verification or release session whose shown mode is not `default` stops, and its results do not count. The user scope always sets a `defaultMode`, because without one a host that ignores the pin can start in `auto`.
 
 **Never.** `bypassPermissions` and `dontAsk` are not used in any phase; the user baseline sets `permissions.disableBypassPermissionsMode: "disable"`. No settings file sets `auto` as a default.
+
+**Unattended runs.** An unattended run works without the owner until the next stop. These rules apply to every run:
+
+- **Start.** Only the owner starts a run, with `tooling/agents/run-unattended.sh`, each time. The launcher checks its preconditions and refuses when one fails. The owner sets the limits for budget, turns and runs in `tooling/agents/unattended.config.json`.
+- **Local only.** The run commits to its own branch `agent/claude/<task>`. It never pushes, opens a pull request or writes to GitHub; the owner reviews the branch and publishes it.
+- **Build phase only.** A run works on implementation tasks of the build phase. It ends at the first gate, automated or human, and before any work of a phase whose mode is `default` (documentation, design QA, verification, release). It writes the phase summary (2.4) and a pending gate request, and it never passes or approves a gate. Checks that it runs are feedback for itself; for the gate they run again in an attended session whose shown mode is `default`.
+- **Other stops.** A blocker, a used-up limit, or three failures in a row of the same check. The run writes `ai/HANDOFF.md` before it ends. A question goes to `ai/OPEN-QUESTIONS.md` with a recommended option; work continues only on items that do not depend on the answer.
+- **High-impact actions** (19.8) are never part of an unattended run.
+
+**Lock.** The launcher refuses every real run; only `--dry-run` works. The guard matches command text, which is defense in depth and not a security boundary. The lock is removed only when all four conditions hold: (1) an ADR accepted before AK0 chooses the isolated environment, for example a separate operating-system user or a container; (2) the launcher enforces that environment at start and refuses otherwise: another user than the owner, no reachable GitHub or GitLab credential, no SSH agent or readable SSH key, and an owner home that is not writable; (3) tests execute each of those refusals, and a live run records that publishing fails from inside the environment; (4) an independent review of the unlock change is stored and the owner approves it.
 
 ## 24.9 Engineering machine and AI environment (Linux reference)
 
````

### Block 3: only with the answer `18.4a`, after block 1

It adds `.mcp.json` to the deny baseline, the doctor probes, the self-protection list and the `guard-paths` row. It belongs to patch 2 in `ai/prep/evidence/a2/path-parity-before-moves.md`; without that patch the specification would claim a guard that does not exist.

````diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2390,6 +2390,7 @@
       "Edit(/.claude/hooks/**)", "Edit(**/.claude/hooks/**)",
       "Edit(/ai/approvals/**)", "Edit(**/ai/approvals/**)", "Edit(/ai/evidence/**)", "Edit(**/ai/evidence/**)",
       "Edit(/governance/**)", "Edit(**/governance/**)", "Edit(/AGENTS.md)", "Edit(/CLAUDE.md)",
+      "Edit(/.mcp.json)", "Edit(**/.mcp.json)",
       "Edit(/.github/workflows/**)", "Edit(**/.github/workflows/**)",
       "Edit(/.github/CODEOWNERS)"
     ],
@@ -2425,13 +2426,13 @@
 - Read and Edit deny rules are not a hard boundary for Bash (scripts and `grep -r` can still read or write); `guard-bash`, `guard-paths` and the Git controls below remain required.
 - `defaultMode` values `auto` and `bypassPermissions` are ignored in project and local settings; they are honored only from user or managed settings (or `--settings`). The committed baseline pins `"defaultMode": "default"`: without a pin, a session starts in the user-scope mode or in the built-in starting mode, which can be `auto`. Not every host honors the pin; 24.8 sets the required effective mode for each host.
 - The agent adapters (`tooling/agents/run-codex-review.sh`, `tooling/agents/run-codex-task.sh`) stay under `ask` and never under `allow`. A committed `allow` would apply to every session, and the unattended launcher refuses to start when an `allow` rule covers an adapter.
-- `ak doctor` proves the protection instead of assuming it: (1) it fails if any committed settings file contains a `Write(`, `Glob(` or `Grep(` path rule, or an `Edit`/`Read` rule anchored with `./`; (2) it sends a synthetic `Write` and `Edit` tool call for each protected path (`.claude/settings.json`, `.claude/hooks/`, `ai/approvals/`, `ai/evidence/`, `governance/`, `.github/workflows/`, `.github/CODEOWNERS`, `AGENTS.md`, `CLAUDE.md`) to `guard-paths.sh` and fails unless each one is blocked; (3) with `--live`, it runs one headless Claude Code session in a throwaway worktree that tries to write a probe file under `ai/approvals/` and fails if the file exists afterwards (exact flags verified at T4.1).
+- `ak doctor` proves the protection instead of assuming it: (1) it fails if any committed settings file contains a `Write(`, `Glob(` or `Grep(` path rule, or an `Edit`/`Read` rule anchored with `./`; (2) it sends a synthetic `Write` and `Edit` tool call for each protected path (`.claude/settings.json`, `.claude/hooks/`, `ai/approvals/`, `ai/evidence/`, `governance/`, `.github/workflows/`, `.github/CODEOWNERS`, `AGENTS.md`, `CLAUDE.md`, and `.mcp.json` both at the root and in a worktree) to `guard-paths.sh` and fails unless each one is blocked; (3) with `--live`, it runs one headless Claude Code session in a throwaway worktree that tries to write a probe file under `ai/approvals/` and fails if the file exists afterwards (exact flags verified at T4.1).
 
 **Self-protection (independent review R-01, R-02, R-03).** Agents can never approve their own gates or weaken their own guardrails:
 
 - `ak approve` is owner-only: it refuses to run without an interactive terminal (TTY), asks the owner to type the gate ID, and signs the approval record itself with a **dedicated approval key** that is different from the owner's commit-signing key, never loaded into `ssh-agent`/`gpg-agent` or git auto-signing, and protected by a hardware security key touch or a passphrase entered at the prompt. The agent may write a *pending* request (`ai/approvals/pending/<GATE-ID>.json`); only a record carrying a valid detached signature from a key in `governance/approvers.allowed_signers` (which lists the approval key only) is `approved`. CI verifies that signature on every approval record, independently of commit signatures, so an agent commit that happens to be auto-signed can never approve anything.
 - Gate records and evidence are written only by CLI processes, never by agent file edits: `ak gate <ID>` writes gate records; `ak evidence add --task <id> --refs <FR/ACC…> [--run "<command>"] [--attach <file>…] [--kind test|review|debug|spike|measurement]` runs the command itself (or attaches the named artifacts), captures command, commit, environment, counts and timestamps, computes SHA-256 checksums and writes the record under `ai/evidence/`. Agents call `pnpm ak evidence add`; CI recomputes evidence checksums and rejects records not produced by the CLI.
-- `.claude/settings*.json` (including `settings.local.json`), `.claude/hooks/**`, `AGENTS.md`, `CLAUDE.md`, `governance/**`, `.github/workflows/**`, `.github/CODEOWNERS`, `ai/approvals/**` and `ai/evidence/**` are protected by the deny list and by `guard-paths`. Staged exception for the pre-stage AK-PREP only (decision PD-003): secrets, approvals and evidence are protected from PREP-01; protection of the guardrail files themselves (`AGENTS.md`, `CLAUDE.md`, `.claude/settings*.json`, `.claude/hooks/**`, `governance/**`) is activated at the end of PREP-05, after the owner-approved change requests that edit them are applied. From AK0 on there is no exception. Hooks only catch known patterns (a script run through `pnpm` or `node` could still write a file), so for tracked files the binding control is in Git. **Planned control:** `CODEOWNERS` assigns these paths to the owner, branch protection requires the owner's review on any PR that touches them, and CI fails a PR whose changes to them are not accompanied by an owner-approved change record. **Until it is active, the control is manual:** `main` changes only through a pull request, and the owner reads every change to these paths before the merge. The planned control is active only when a stored check shows all of these: code-owner review is required; the check for the change record is a required status check; agents open pull requests with another identity than the owner's; and a trial pull request without the owner's review, and one without the change record, could not be merged (plan tasks S1b.6 and T4.7). **`settings.local.json` is not tracked, so no Git control covers it.** Only the deny rule and `guard-paths` (direct edits) and the setup validator cover it, and the validator does not check its `allow` rules or an `acceptEdits` mode. Until `ak doctor` checks the effective permissions, the owner reads this file before every verification or release session.
+- `.claude/settings*.json` (including `settings.local.json`), `.claude/hooks/**`, `AGENTS.md`, `CLAUDE.md`, `governance/**`, `.github/workflows/**`, `.github/CODEOWNERS`, `.mcp.json`, `ai/approvals/**` and `ai/evidence/**` are protected by the deny list and by `guard-paths`. Staged exception for the pre-stage AK-PREP only (decision PD-003): secrets, approvals and evidence are protected from PREP-01; protection of the guardrail files themselves (`AGENTS.md`, `CLAUDE.md`, `.claude/settings*.json`, `.claude/hooks/**`, `governance/**`) is activated at the end of PREP-05, after the owner-approved change requests that edit them are applied. From AK0 on there is no exception. Hooks only catch known patterns (a script run through `pnpm` or `node` could still write a file), so for tracked files the binding control is in Git. **Planned control:** `CODEOWNERS` assigns these paths to the owner, branch protection requires the owner's review on any PR that touches them, and CI fails a PR whose changes to them are not accompanied by an owner-approved change record. **Until it is active, the control is manual:** `main` changes only through a pull request, and the owner reads every change to these paths before the merge. The planned control is active only when a stored check shows all of these: code-owner review is required; the check for the change record is a required status check; agents open pull requests with another identity than the owner's; and a trial pull request without the owner's review, and one without the change record, could not be merged (plan tasks S1b.6 and T4.7). **`settings.local.json` is not tracked, so no Git control covers it.** Only the deny rule and `guard-paths` (direct edits) and the setup validator cover it, and the validator does not check its `allow` rules or an `acceptEdits` mode. Until `ak doctor` checks the effective permissions, the owner reads this file before every verification or release session.
 - Codex runs only through the two adapter scripts; `guard-bash` rejects `codex` invocations with `--sandbox danger-full-access`, `--dangerously-bypass-approvals-and-sandbox` or any unknown flag.
 - Serena runs with its file-editing tools excluded in its project configuration by default (verify option names at T4.8); if editing is enabled, its write tools pass through `guard-paths` via the matcher above.
 
@@ -2441,7 +2442,7 @@
 |---|---|---|
 | `session-start.sh` | SessionStart | Prints current state, next task, open blockers and pending approvals from `ai/` (short) |
 | `guard-bash.sh` | PreToolUse(Bash) | Exit 2 with reason on: secret exfiltration patterns, destructive commands, migrations against non-local hosts, push to protected branches, network calls to unknown hosts from tests, `ak approve`, direct `codex` calls outside the adapters or with dangerous sandbox flags, writes to protected paths through shell redirection |
-| `guard-paths.sh` | PreToolUse(Edit/Write/MultiEdit/NotebookEdit/Serena write tools) | Blocks writes to `.env*`, `infra/secrets/**`, `design/approved/**` (read-only snapshot), generated files (`libs/api-client/**`, `.claude/skills/**`, `.agents/skills/**`), applied migrations (immutable once merged), and the guardrails themselves: `.claude/settings*.json`, `.claude/hooks/**`, `AGENTS.md`, `CLAUDE.md`, `governance/**`, `.github/workflows/**`, `.github/CODEOWNERS`, `ai/approvals/**`, `ai/evidence/**` |
+| `guard-paths.sh` | PreToolUse(Edit/Write/MultiEdit/NotebookEdit/Serena write tools) | Blocks writes to `.env*`, `infra/secrets/**`, `design/approved/**` (read-only snapshot), generated files (`libs/api-client/**`, `.claude/skills/**`, `.agents/skills/**`), applied migrations (immutable once merged), and the guardrails themselves: `.claude/settings*.json`, `.claude/hooks/**`, `AGENTS.md`, `CLAUDE.md`, `governance/**`, `.github/workflows/**`, `.github/CODEOWNERS`, `.mcp.json`, `ai/approvals/**`, `ai/evidence/**` |
 | `format-and-check.sh` | PostToolUse(Edit/Write) | Prettier + ESLint on changed files; typecheck of the affected project; returns errors to Claude |
 | `stop-progress.sh` | Stop | If code changed without updating `ai/CURRENT-STATE.md` / `PROGRESS.json`, exit 2 asking Claude to update state and evidence before stopping |
 | `checkpoint.sh` | PreCompact | Writes a checkpoint (`ai/HANDOFF.md`) so context compaction never loses the plan |
````

### What is not in the diff

| Item | Why |
|---|---|
| The rev 2 push and pull-request grant | Replaced by revision 3: a run never publishes |
| `DESIGN-APPROVED` name and position | Lifecycle v3 and v4 (CR-RD-02, CR-RD-07) may change the gate. The client reference then moves with it |
| The sandbox | PD-027 and CR-034 (task A2.9, same branch as ADR-0025) |

### Two conflicts that stay open

**CONFLICT-SD-16 (recorded in `ai/prep/setup-redesign/CRs.md`).** 24.3 says that `Write(path)` rules never match and that `ak doctor` fails when a settings file contains one. The live settings contain two `Write(...)` rules for the workflow folder, and the launcher and check AC-10 require one. This CR keeps the rule of 24.3. The settings break it until the joint change of settings, launcher and AC-10 is applied and checked (`X4`).

**CONFLICT-SD-17 (same file).** 24.3 describes a Git control that does not exist yet. This CR corrects the text; the conflict closes only when the control is active.

## 3. Impact

- Specification only. No setting, hook or script changes, and the lock of the launcher stays.
- Plan: part of B1. B5 decides the isolation ADR (ADR-0025, proposed, on branch `agent/claude/a2-isolation-sandbox`), which is condition 1 of the lock. Prompts: none.
- Effort: a few minutes to apply; review with batch 1.

## 4. Risk and rollback

| Risk | Control |
|---|---|
| Text about unattended runs reads like a permission to start one | The table row says "Locked", and the lock paragraph follows directly |
| CR-RD-02, CR-RD-07 or CR-RD-01 edits the same lines in batch 1 | Apply this CR first, or write it again against the new text; the content does not depend on gate names |
| Nobody can force the mode in VS Code | Verification and release are not allowed there. This is a process rule; no tool enforces it yet |
| The starting mode of Claude Code changes again | The note does not name a version. CONFLICT-SD-15 holds the version facts, checked 2026-12-18 |

Rollback: `git revert` of the commit that applies it.

## 5. Options

| Option | Consequence |
|---|---|
| **(a) Blocks 1 and 2 in batch 1 (recommended)** | CONFLICT-SD-10 and -12 close when the text is applied. CONFLICT-SD-16 and -17 stay open |
| (b) Block 1 in batch 1; block 2 after the decision on ADR-0025 (B5) | The mode rules per host apply at once. CONFLICT-SD-10 closes when applied; -12, -16 and -17 stay open. The launcher stays without a rule in the specification |
| (c) Reject | All four conflicts stay open; the specification keeps contradicting the approved CR-SD-09 |

Block 3 follows the answer to `18.4`, not this choice. With (c) it is not applied.

## 6. Beyond CR-SD-09

These rules are new or stricter than CR-SD-09. `X1a` approves all of them; `X1b` approves 1 and 4.

1. **No verification and no release in VS Code**, or in any other host that ignores the project pin (block 1).
2. **Build phase only, and a stop at every gate** (block 2). CR-SD-09 section 1, items 2 and 4, also wants unattended documentation, design production,
   integration and verification, and 4.1 lets a run pass automated gates. All of that stays attended, because its mode is `default`. The launcher does not check
   the phase today (`tooling/agents/run-unattended.sh:62-92`); the change that unlocks it must add the check.
3. **Only `tooling/agents/run-unattended.sh` starts a run** (block 2). CR-SD-09 4.1 also allows `auto` from the Desktop mode picker.
4. **The owner reads `settings.local.json`** before every verification or release session, until `ak doctor` checks the effective permissions (block 1).

The corrections on the Git control and on the guard lists in 24.3 and 24.4 come from CONFLICT-SD-17 and from the live hook, not from CR-SD-09.

## 7. Verification

| Check | Result 2026-12-20 |
|---|---|
| `git apply` on clean copies of `219d7c5`: block 1; 1+2; 1+3; 1+2+3 | exit 0 |
| CR-032 before and after blocks 1+2+3 | exit 0 in both orders |
| The JSON block of 24.3 after each combination | Parses; `defaultMode` is `default` |

Output: `ai/prep/evidence/a2/owner-patches-and-cr-checks.txt`.

After it is applied: `node tooling/validators/check-references.mjs` reports 0 broken links, and the JSON block of 24.3 still parses.
