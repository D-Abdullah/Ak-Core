# PREP-01 review — writer dispositions

Review: `PREP-01-independent-review.md` (fresh-context Claude reviewer, 2026-12-06; findings unchanged).
Dispositions by the orchestrator (writer), 2026-12-07. Proof paths are under `ai/prep/evidence/prep-01/`.

| ID | Status | Change / rationale | Proof |
|---|---|---|---|
| R-01 | FIXED (guard) / OPEN (binding control) | guard-bash parses every `git … push` segment (global options, `-C`, combined short flags, mirror/all/delete, `+refspec`, `refs/heads/main`). Branch protection + CODEOWNERS on GitHub need the owner (repository settings); listed for CP-1. | hook-tests.txt (124/124) |
| R-02 | FIXED | Credential stores (Claude/Codex credential files, netrc, git-credentials, gh hosts file, pgpass, process environ), `printenv <VAR>`, `export -p`, `declare -x` blocked; `cat *` and other wide wildcards are no longer pre-allowed (`remove-allow.json`). | hook-tests.txt |
| R-03 | FIXED | guard-paths normalizes with `realpath -m` and matches relative and absolute paths; `(^|/)ai/(approvals|evidence)/` covers worktrees; project deny rules anchored (`/…`) plus `**/…`. | hook-tests.txt |
| R-04 | FIXED | Guards fail closed without jq; the installer checks prerequisites. | hook-tests.txt (no-jq PATH cases) |
| R-05 | FIXED | stop-progress reads `git status -z` and compares mtimes with the newest state file. | hook-tests.txt (temp repo cases) |
| R-06 | FIXED | `[project]` rules and the Codex-adapter rule are stripped/disabled in the global copy; `codex exec --help` allowed. | clean-HOME install check (session transcript) |
| R-07 | FIXED (docs) / OPEN until PREP-06 | CLAUDE.md states there is no approved Codex path until the adapters exist; independent-reviewer is used meanwhile. | CLAUDE.md |
| R-08 | ACCEPTED for PREP-06 | The review adapter will pass `-s read-only` and `-c approval_policy="never"` explicitly. | HANDOFF.md |
| R-09 | FIXED | Strict parse first; string-aware trailing-comma fallback; header documents that baseline keys override. | installer source |
| R-10 | ACCEPTED | Retraction goes through `remove-allow.json` (documented). | — |
| R-11 | PARTIAL | Quote/backslash stripping, bracket and `?` globs, `rm -rf ..`, `/home/*`, lowercase drop database covered; arbitrary shell obfuscation remains possible (guards are not a sandbox; BLK-001). | hook-tests.txt |
| R-12 | FIXED | Commit messages, `.gitignore` appends, grep exclusions, `codex exec --help`, documentation searches allowed. | hook-tests.txt |
| R-13 | FIXED | `(^|/)\.env(\.[^/]*)?$` covers multi-segment env files. | hook-tests.txt |
| R-14 | FIXED | Anchored `/…` + `**/…` deny rules. | `.claude/settings.json` |
| R-15 | ACCEPTED (deviation DEV-04) | Migration-host, test-network and redirection-write checks need the workspace (AK3–AK4). | SETUP-AUDIT.md |
| R-16 | OPEN | Global self-protection of `~/.claude/settings.json` and hooks deferred with PD-003 (AK-PREP must still install). | DECISIONS.md PD-003 |
| R-17 | FIXED | SETUP-AUDIT counts refreshed. | SETUP-AUDIT.md |
| R-18 | FIXED | Settings merge computed before any install step. | installer source |
| R-19 | FIXED | Missing tool reported as skipped; parser error text returned on stderr. | format-and-check.sh |
| R-20 | FIXED | CLAUDE.md guardrail wording narrowed. | CLAUDE.md |
| R-21 | ACCEPTED | Language preference and the AK Default line come from D-11c / owner instructions, not personal data. | D-11c |
| R-22 | FIXED | Dead allow rule removed. | `.claude/settings.json` |
| R-23 | FIXED | Trust-entry check accepts both quote styles. | installer source |
| R-24 | FIXED | `--home` validates its argument. | installer source |
| R-25 | ACCEPTED | Stale files are left for manual removal (installer never deletes). | installer header |
| R-26 | FIXED | `umask 077`. | installer source |
| R-27 | FIXED | Plugin disables moved to `.claude/settings.local.json` (git-ignored). | `.gitignore` |
| R-28 | ACCEPTED | `.mcp.json` additions still need approval via `enabledMcpjsonServers`. | — |
| R-29 | NO CHANGE | Comment matches the docs. | — |

Re-review: the same reviewer role re-checks R-01…R-09 on the fixed state before PREP-01 is marked VERIFIED.
