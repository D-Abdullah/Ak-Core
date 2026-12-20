# CR-033 — Unattended runs in the specification: `AK-CORE.md` 24.3, 24.8 and 26.1

| Field | Value |
|---|---|
| ID | CR-033 |
| Title | The specification says what CR-SD-09 revision 4 decided: unattended runs are local only, stop at every human gate, and are locked until an isolation ADR |
| Date | 2026-12-20 |
| Author (agent) | Claude Code (Phase A, task A2.4) |
| Status | PROPOSED — for phase B, batch 1. `APPROVED` is set by the owner only |
| Class | process + spec-text |
| Sources | CR-SD-09 revisions 2 to 4 (`ai/prep/setup-redesign/CR-SD-09-unattended-runs.md`); CONFLICT-SD-10, -12, -15; PD-027; plan task A2.4 and plan 13.2, batch 1 |
| Impacted IDs | AK-CORE 24.3, 24.4 (`guard-paths` row), 24.8, 26.1 (`DESIGN-APPROVED` row). Related, not changed: 2.4, 19.8, 26.1.2 |

## 1. Reason

The owner approved CR-SD-09 on 2026-12-18 and changed it twice on 2026-12-19: local only (4.2a), then locked (4.2b). The scripts and settings follow it. The specification does not:

| Part | Specification today | Decided or real state |
|---|---|---|
| 24.3 `allow` | Lists `run-codex-review.sh` (`AK-CORE.md:2379`) | `.claude/settings.json:14` has it under `ask` |
| 24.3 `deny` | Nothing on workflow files | Agents may not edit `.github/workflows/` (CR-SD-09 4.3; applied in `8ef2a10` and `8229628`) |
| 24.3 notes | "The committed baseline therefore sets no `defaultMode`" | The project pins `default` (CR-SD-05, commit `bc87329`), and 24.8 already demands the pin. The two Parts contradict each other |
| 24.3 doctor probes, 24.4 `guard-paths` row | Do not name the workflow folder | The hook protects it (`.claude/hooks/protected-paths.conf`, last line) |
| 24.8 | "Project settings override user settings" | The VS Code extension ignores the project pin (CONFLICT-SD-15), so a verification session could run in `acceptEdits` |
| 24.8 | No profile for unattended runs | CR-SD-09 4.1, 4.2a, 4.2b |
| 26.1 | `DESIGN-APPROVED` needs the owner's record only | Product repositories also need a reference to the client's sign-off (CR-SD-09 4.5) |

### CONFLICT-SD-10: the first proposal no longer works

CR-SD-09 section 5 proposed to follow the specification and move `run-codex-review.sh` to `allow`. Later code excludes that: the launcher refuses to start when any settings scope has an `allow` rule for `tooling/agents/` (`tooling/agents/run-unattended.sh:127-132`). A committed `allow` would also apply to every interactive session (CR-SD-09 4.3, revision 2). So this CR changes the specification to `ask`, and the settings stay as they are.

## 2. Changes

Written against the tree `219d7c5`. One block:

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
@@ -2389,8 +2389,10 @@
       "Bash(*danger-full-access*)", "Edit(/.claude/settings*.json)", "Edit(**/.claude/settings*.json)",
       "Edit(/.claude/hooks/**)", "Edit(**/.claude/hooks/**)",
       "Edit(/ai/approvals/**)", "Edit(**/ai/approvals/**)", "Edit(/ai/evidence/**)", "Edit(**/ai/evidence/**)",
-      "Edit(/governance/**)", "Edit(**/governance/**)", "Edit(/AGENTS.md)", "Edit(/CLAUDE.md)"
-    ]
+      "Edit(/governance/**)", "Edit(**/governance/**)", "Edit(/AGENTS.md)", "Edit(/CLAUDE.md)",
+      "Edit(/.github/workflows/**)", "Edit(**/.github/workflows/**)"
+    ],
+    "defaultMode": "default"
   },
   "hooks": {
     "SessionStart": [
@@ -2420,14 +2422,15 @@
 - File protection uses `Edit(...)` and `Read(...)` rules only. `Write(path)`, `Glob(path)` and `Grep(path)` path rules never match, so the baseline has none; `Edit(...)` deny rules also cover the file-writing tools.
 - Anchors follow gitignore syntax: `//path` is absolute, `~/path` is the home directory, `path` or `./path` is relative to the current working directory (so `./` rules miss files when Claude Code runs from a subdirectory), and a single leading `/` is not absolute but relative to the settings source (in user settings `/x` means `~/.claude/x`). For the project settings the docs example `Edit(/src/**)` reads as project-root-relative (PARTIALLY_VERIFIED: the exact anchor for `.claude/settings.json` is proven by the `ak doctor` probe below, not assumed). A bare file name (`.env`) matches at any depth; `**/path` matches the path below any directory and backs up each `/path` rule for protected directories.
 - Read and Edit deny rules are not a hard boundary for Bash (scripts and `grep -r` can still read or write); `guard-bash`, `guard-paths` and the Git controls below remain required.
-- `defaultMode` values `auto` and `bypassPermissions` are ignored in project and local settings; they are honored only from user or managed settings (or `--settings`). The committed baseline therefore sets no `defaultMode`.
-- `ak doctor` proves the protection instead of assuming it: (1) it fails if any committed settings file contains a `Write(`, `Glob(` or `Grep(` path rule, or an `Edit`/`Read` rule anchored with `./`; (2) it sends a synthetic `Write` and `Edit` tool call for each protected path (`.claude/settings.json`, `.claude/hooks/`, `ai/approvals/`, `ai/evidence/`, `governance/`, `AGENTS.md`, `CLAUDE.md`) to `guard-paths.sh` and fails unless each one is blocked; (3) with `--live`, it runs one headless Claude Code session in a throwaway worktree that tries to write a probe file under `ai/approvals/` and fails if the file exists afterwards (exact flags verified at T4.1).
+- `defaultMode` values `auto` and `bypassPermissions` are ignored in project and local settings; they are honored only from user or managed settings (or `--settings`). The committed baseline pins `"defaultMode": "default"`: without a pin, a session starts in the user-scope mode or in the built-in starting mode, which can be `auto`. Not every host honors the pin; 24.8 sets the required effective mode for each host.
+- The agent adapters (`tooling/agents/run-codex-review.sh`, `tooling/agents/run-codex-task.sh`) stay under `ask` and never under `allow`. A committed `allow` would apply to every session, and the unattended launcher refuses to start when an `allow` rule covers an adapter (24.8).
+- `ak doctor` proves the protection instead of assuming it: (1) it fails if any committed settings file contains a `Write(`, `Glob(` or `Grep(` path rule, or an `Edit`/`Read` rule anchored with `./`; (2) it sends a synthetic `Write` and `Edit` tool call for each protected path (`.claude/settings.json`, `.claude/hooks/`, `ai/approvals/`, `ai/evidence/`, `governance/`, `.github/workflows/`, `AGENTS.md`, `CLAUDE.md`) to `guard-paths.sh` and fails unless each one is blocked; (3) with `--live`, it runs one headless Claude Code session in a throwaway worktree that tries to write a probe file under `ai/approvals/` and fails if the file exists afterwards (exact flags verified at T4.1).
 
 **Self-protection (independent review R-01, R-02, R-03).** Agents can never approve their own gates or weaken their own guardrails:
 
 - `ak approve` is owner-only: it refuses to run without an interactive terminal (TTY), asks the owner to type the gate ID, and signs the approval record itself with a **dedicated approval key** that is different from the owner's commit-signing key, never loaded into `ssh-agent`/`gpg-agent` or git auto-signing, and protected by a hardware security key touch or a passphrase entered at the prompt. The agent may write a *pending* request (`ai/approvals/pending/<GATE-ID>.json`); only a record carrying a valid detached signature from a key in `governance/approvers.allowed_signers` (which lists the approval key only) is `approved`. CI verifies that signature on every approval record, independently of commit signatures, so an agent commit that happens to be auto-signed can never approve anything.
 - Gate records and evidence are written only by CLI processes, never by agent file edits: `ak gate <ID>` writes gate records; `ak evidence add --task <id> --refs <FR/ACC…> [--run "<command>"] [--attach <file>…] [--kind test|review|debug|spike|measurement]` runs the command itself (or attaches the named artifacts), captures command, commit, environment, counts and timestamps, computes SHA-256 checksums and writes the record under `ai/evidence/`. Agents call `pnpm ak evidence add`; CI recomputes evidence checksums and rejects records not produced by the CLI.
-- `.claude/settings*.json` (including `settings.local.json`), `.claude/hooks/**`, `AGENTS.md`, `CLAUDE.md`, `governance/**`, `ai/approvals/**` and `ai/evidence/**` are protected by the deny list and by `guard-paths`. Staged exception for the pre-stage AK-PREP only (decision PD-003): secrets, approvals and evidence are protected from PREP-01; protection of the guardrail files themselves (`AGENTS.md`, `CLAUDE.md`, `.claude/settings*.json`, `.claude/hooks/**`, `governance/**`) is activated at the end of PREP-05, after the owner-approved change requests that edit them are applied. From AK0 on there is no exception. Hooks only catch known patterns (a script run through `pnpm` or `node` could still write a file), so the binding control is in Git: `CODEOWNERS` assigns these paths to the owner, branch protection requires the owner's review on any PR that touches them, and CI fails a PR whose changes to them are not accompanied by an owner-approved change record.
+- `.claude/settings*.json` (including `settings.local.json`), `.claude/hooks/**`, `AGENTS.md`, `CLAUDE.md`, `governance/**`, `.github/workflows/**`, `ai/approvals/**` and `ai/evidence/**` are protected by the deny list and by `guard-paths`. Staged exception for the pre-stage AK-PREP only (decision PD-003): secrets, approvals and evidence are protected from PREP-01; protection of the guardrail files themselves (`AGENTS.md`, `CLAUDE.md`, `.claude/settings*.json`, `.claude/hooks/**`, `governance/**`) is activated at the end of PREP-05, after the owner-approved change requests that edit them are applied. From AK0 on there is no exception. Hooks only catch known patterns (a script run through `pnpm` or `node` could still write a file), so the binding control is in Git: `CODEOWNERS` assigns these paths to the owner, branch protection requires the owner's review on any PR that touches them, and CI fails a PR whose changes to them are not accompanied by an owner-approved change record.
 - Codex runs only through the two adapter scripts; `guard-bash` rejects `codex` invocations with `--sandbox danger-full-access`, `--dangerously-bypass-approvals-and-sandbox` or any unknown flag.
 - Serena runs with its file-editing tools excluded in its project configuration by default (verify option names at T4.8); if editing is enabled, its write tools pass through `guard-paths` via the matcher above.
 
@@ -2437,7 +2440,7 @@
 |---|---|---|
 | `session-start.sh` | SessionStart | Prints current state, next task, open blockers and pending approvals from `ai/` (short) |
 | `guard-bash.sh` | PreToolUse(Bash) | Exit 2 with reason on: secret exfiltration patterns, destructive commands, migrations against non-local hosts, push to protected branches, network calls to unknown hosts from tests, `ak approve`, direct `codex` calls outside the adapters or with dangerous sandbox flags, writes to protected paths through shell redirection |
-| `guard-paths.sh` | PreToolUse(Edit/Write/MultiEdit/NotebookEdit/Serena write tools) | Blocks writes to `.env*`, `infra/secrets/**`, `design/approved/**` (read-only snapshot), generated files (`libs/api-client/**`, `.claude/skills/**`, `.agents/skills/**`), applied migrations (immutable once merged), and the guardrails themselves: `.claude/settings*.json`, `.claude/hooks/**`, `AGENTS.md`, `CLAUDE.md`, `governance/**`, `ai/approvals/**`, `ai/evidence/**` |
+| `guard-paths.sh` | PreToolUse(Edit/Write/MultiEdit/NotebookEdit/Serena write tools) | Blocks writes to `.env*`, `infra/secrets/**`, `design/approved/**` (read-only snapshot), generated files (`libs/api-client/**`, `.claude/skills/**`, `.agents/skills/**`), applied migrations (immutable once merged), and the guardrails themselves: `.claude/settings*.json`, `.claude/hooks/**`, `AGENTS.md`, `CLAUDE.md`, `governance/**`, `.github/workflows/**`, `ai/approvals/**`, `ai/evidence/**` |
 | `format-and-check.sh` | PostToolUse(Edit/Write) | Prettier + ESLint on changed files; typecheck of the affected project; returns errors to Claude |
 | `stop-progress.sh` | Stop | If code changed without updating `ai/CURRENT-STATE.md` / `PROGRESS.json`, exit 2 asking Claude to update state and evidence before stopping |
 | `checkpoint.sh` | PreCompact | Writes a checkpoint (`ai/HANDOFF.md`) so context compaction never loses the plan |
@@ -2473,8 +2476,31 @@
 | Backend/frontend build | `acceptEdits` inside worktrees | Bash allowlist |
 | Verification | default | scanners allowed |
 | Release | default; deploy only via CI with owner approval | no direct server access from agents |
-
-User scope (`~/.claude/settings.json`) may set `acceptEdits` as the owner's personal default. Every AK-Core-based project pins its phase mode in its committed `.claude/settings.json` (`default` for docs, verification and release phases), and project settings override user settings. Edits stay inside the workspace: protected paths are guarded by the project `guard-paths` hook and global `Edit(...)` deny rules.
+| Unattended run between gates | `auto` with `--permission-prompts none`, for that run only | **Locked** until the unlock conditions below are met |
+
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
+
+**Unattended runs.** An unattended run works without the owner until the next stop. These rules apply to every run:
+
+- **Start.** Only the owner starts a run, with `tooling/agents/run-unattended.sh`, each time. The launcher checks its preconditions and refuses when one fails. The owner sets the limits for budget, turns and runs in `tooling/agents/unattended.config.json`.
+- **Local only.** The run commits to its own branch `agent/claude/<task>`. It never pushes, opens a pull request or writes to GitHub; the owner reviews the branch and publishes it.
+- **Stops at human gates.** The run stops at every gate whose approval in 26.1 or 26.1.1 names the owner, the client or client counsel. It writes the phase summary (2.4) and a pending gate request, and it never approves. It passes an automated gate only with green evidence and every required review stored; otherwise it stops with a blocker.
+- **Other stops.** A blocker, a used-up limit, or three failures in a row of the same check. The run writes `ai/HANDOFF.md` before it ends. A question goes to `ai/OPEN-QUESTIONS.md` with a recommended option; work continues only on items that do not depend on the answer.
+- **High-impact actions** (19.8) are never part of an unattended run.
+
+**Lock.** The launcher refuses every real run; only `--dry-run` works. The guard matches command text, which is defense in depth and not a security boundary. The lock is removed only when all four conditions hold: (1) an accepted ADR chooses the isolated environment, for example a separate operating-system user or a container; (2) the launcher enforces that environment at start and refuses otherwise: another user than the owner, no reachable GitHub or GitLab credential, no SSH agent or readable SSH key, and an owner home that is not writable; (3) tests execute each of those refusals, and a live run records that publishing fails from inside the environment; (4) an independent review of the unlock change is stored and the owner approves it.
 
 ## 24.9 Engineering machine and AI environment (Linux reference)
 
@@ -2704,7 +2730,7 @@
 | `BACKEND-REVIEWED` | BACKEND_VERIFIED | Owner (phase summary) | `BACKEND-VERIFIED` record; Swagger, Postman collection and test report reviewed |
 | `PAGE-MAP` | PAGE_MAP_READY | Automated | Catalog coverage 100% of PRD journeys/FR UI requirements; every page has a prompt |
 | `DESIGN-QA` | DESIGN_PRODUCTION | Automated | Coverage, a11y, responsive, RTL, scorecard ≥ 85, zero blockers |
-| `DESIGN-APPROVED` | DESIGN_QA | **Owner (mandatory)**; request prepared by `ak-design-qa`, approval owner-only | Owner approval record; snapshot in `design/approved/` |
+| `DESIGN-APPROVED` | DESIGN_QA | **Owner (mandatory)**; request prepared by `ak-design-qa`, approval owner-only | Owner approval record; snapshot in `design/approved/`; in a product repository also a reference to the client's sign-off on the HTML designs (identifier, date, sha256 of the signed artifact), never the client's document or personal data (on the AK-Core sandbox the owner signs) |
 | `FRONTEND-REVIEWED` | FRONTEND_BUILD | Owner (phase summary) | Fidelity, a11y, budgets, Codex review |
 | `INTEGRATION` | INTEGRATION | Automated | Wiring checklist, contract + E2E journeys green |
 | `FULL-VERIFICATION` | FULL_VERIFICATION | Owner (phase summary) | Part 18.4 |
````

### What is not in the diff

| Item | Why |
|---|---|
| The rev 2 push and pull-request grant | Replaced by revision 3: a run never publishes |
| `DESIGN-APPROVED` name and position | Lifecycle v3 and v4 (CR-RD-02, CR-RD-07) may change the gate. The client reference then moves with it |
| The sandbox | PD-027 and the change request of task A2.9 |

### A new conflict, for the owner's eye

**CONFLICT-SD-16 (recorded in `ai/prep/setup-redesign/CRs.md`).** 24.3 says that `Write(path)` rules never match and that `ak doctor` fails when a settings file contains one. The live settings contain two `Write(...)` rules for the workflow folder, and the launcher and check AC-10 require one. This CR keeps the rule of 24.3 and writes `Edit(...)` rules only. The doctor probes now cover the workflow folder with a `Write` and an `Edit` call. The launcher and AC-10 lose their `Write(...)` assertion only when they assert two things instead: the `Edit(...)` deny rules, and a hook that rejects both calls.

## 3. Impact

- Specification only. No setting, hook or script changes, and the lock of the launcher stays.
- Plan: part of B1. B5 (the isolation ADR) decides condition 1 of the lock. Prompts: none.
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
| **(a) Apply as written in batch 1 (recommended)** | Specification, settings and launcher agree. CONFLICT-SD-10 and -12 close when the text is applied, not with the answer |
| (b) Only 24.3, 24.4 and 26.1 now, 24.8 after the isolation ADR (B5) | CONFLICT-SD-10 closes when applied; CONFLICT-SD-12 stays open. No text about unattended runs until they can run; the scripts stay without a rule in the specification. The agent splits the diff first |
| (c) Reject | CONFLICT-SD-10 and -12 stay open; the specification keeps contradicting the approved CR-SD-09 |

## 6. Assumption

- "Stops at every gate whose approval names the owner, the client or client counsel" replaces the list of gate names in CR-SD-09 4.1. Today it gives the same result for every gate of that table, and it stays right when batch 1 renames gates. It also covers `SYNC` and the AK gates of 26.1.1, which the table does not name.

## 7. Verification

| Check | Result 2026-12-20 |
|---|---|
| `git apply --check` of the block above, on the tree `219d7c5` plus the records of this branch | exit 0 |
| CR-032 then CR-033, and CR-033 then CR-032, with plain `git apply` | exit 0 in both orders |
| The JSON block of 24.3 after the change | Parses; `defaultMode` is `default` |

Output: `ai/prep/evidence/a2/owner-patches-and-cr-checks.txt`.

After it is applied: `node tooling/validators/check-references.mjs` reports 0 broken links, and the JSON block of 24.3 still parses.
