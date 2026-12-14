# AK-PREP Evidence Log

Each phase appends one entry: phase, date (UTC), result, evidence paths, verification command and outcome.
Statuses follow AK-CORE.md Part 0: PLANNED → IMPLEMENTED → VERIFIED (evidence stored) → APPROVED (owner only).

## EV-PREP-00 — Preflight and safety net

- Date: 2026-12-06T20:08:39Z
- Status: VERIFIED (evidence below); not APPROVED (owner label)

### Environment (command output recorded verbatim in `evidence/prep-00/preflight.txt`)

| Item | Value |
|---|---|
| OS | Ubuntu 26.04.1 LTS, Linux 7.0.0-44-generic x86_64 |
| Shell | /usr/bin/zsh |
| git | 2.53.0 |
| node / npm / pnpm | v24.16.0 / 11.13.0 / 10.34.5 |
| claude | 2.1.319 (Claude Code) |
| codex | codex-cli 0.173.0 |
| gh | 2.92.0 (2026-04-28) |
| gpg | 2.4.8 |
| Signing | `user.signingkey` unset, `gpg.format` unset, no GPG secret key; SSH public keys present |
| Disk | 170G available on / (62% used) |

### Repository state before any change

- Branch `main` == `origin/main` at `7dfe25a` (2 commits: `e12cccf Initial commit`, `7dfe25a document`).
- Untracked: `AGENTS.md`, `CLAUDE.md`, `PROMPT-claude-code-AK-PREP.md`, `ai/`.
- Extra worktree (not created by this stage, left untouched): `~/.local/share/kilo/worktree-pool/ak-core-8354802fe06c/tan-spider` (detached at `7dfe25a`).
- No `.gitignore`, no `.env*` files in the repo.

### Backups (`~/backups/ak-prep/`, mode 600, outside the repo, never committed)

| File | sha256 |
|---|---|
| AK-Core-20261206T200907Z.tar.gz | 6d572c34fc9c0754fddf7c0ff677dbff2387680fc34ba0e573920d7f53c47ab2 |
| claude-home-20261206T200907Z.tar.gz | dab75cb96df063783a3a2ca8b9c0b64051814a491e3646b9d4b60c771973040d |
| claude-json-20261206T200907Z.tar.gz | 02a02c3195b37594c06dfbad518a89df832d09c7e7478861a75f9de992613afb |
| codex-home-20261206T200907Z.tar.gz | 6d2b8c263d3299e83018f08259eca959ad96cb0db78365dc94590d09bb94b80a |

Verification: `cd ~/backups/ak-prep && sha256sum -c SHA256SUMS-20261206T200907Z.txt` → all `OK`.
The repo tarball includes `.git/` (89 entries) and all untracked files, including `ai/AK Default.zip`.

Excluded by name, contents never read (listing of each tarball confirmed absence):

- `~/.claude/.credentials.json`, `~/.claude/daemon/control.key`, `~/.claude/sessions/*.key`,
  `~/.claude/daemon-auth-status.json`, `~/.claude/daemon-auth-cooldown`
- `~/.codex/auth.json`, `~/.codex/auth.json.lock`, `~/.codex/auth.lock`
- `~/.codex/packages` (1.4G binary cache), `~/.codex/.tmp`, `~/.codex/tmp` (size; not configuration)

`~/.claude.json` was scanned by key name only (no values read): no token/secret keys, no MCP `env`/`headers` entries;
it contains account identity fields (`oauthAccount.*`). Codex `*.toml` files: 0 inline `token|api_key|password` keys.

### Branch

- `agent/claude/ak-prep` created from `main` at `7dfe25a`.

### Rollback script

- `ai/prep/rollback.sh` written, NOT run. `bash -n` passes. Dry run: `ai/prep/rollback.sh --dry-run` → exit 0,
  checksums OK, prints the planned commands only; full output in `evidence/prep-00/rollback-dry-run.txt`.
- Design: verifies backup checksums first, saves the current state to `pre-rollback-<ts>/` (so rollback is reversible),
  extracts over `$HOME`, never deletes credential files or files created after the backup (lists them for review).

## EV-PREP-00a — Tooling and structure inventory (owner request)

- Date: 2026-12-06. Status: IMPLEMENTED (document); facts VERIFIED by re-runnable commands listed in the file.
- Output: `ai/prep/TOOLING-INVENTORY.md` (findings FIND-PREP-001…010, CONFLICT-PREP-001, preliminary scores).
- DS integrity re-check: `cd ai/AK_Default_Design_System && sha256sum -c --quiet "../Claude outputs/SHA256SUMS-ak-default-1.4.0.txt"`
  → 514/526 OK, 12 missing (identical to the prompt's table).
- ZIP: `sha256sum "ai/AK Default.zip"` → `fc4588e38489082c82599cb80e3e0b32464e9da422a71e5575e33c803d3bbf80` (CONFLICT-PREP-001).

## EV-PREP-01 — Claude Code and Codex setup audit and upgrade

- Date: 2026-12-06/07. Status: IMPLEMENTED; independent review done, dispositions recorded, re-review pending (not VERIFIED yet).
- Audit: `ai/prep/SETUP-AUDIT.md`. Review: `ai/prep/reviews/PREP-01-independent-review.md` + `PREP-01-dispositions.md`.
- Evidence: `ai/prep/evidence/prep-01/` — hook-tests.txt (124/124), install-*.txt (apply then 0 changes),
  claude-doctor.txt, claude-mcp-list.txt, codex-*.txt. Home-directory prefixes in stored logs are normalized to `~`.
- Backups of global files changed by the installer: `~/backups/ak-setup/20261206T202415Z`, `…T203330Z`, `20261207T002944Z`.

## EV-PREP-02/03 — Deep read, inventory, gaps, migration map (CP-1 package)

- Date: 2026-12-07. Status: IMPLEMENTED; CP-1 package independently reviewed, findings fixed; awaiting owner decision.
- Briefs: `ai/prep/briefs/G01–G12`. Inventory: `node tooling/checks/inventory.mjs --json ai/prep/inventory.json --md ai/prep/inventory-files.md` → 792 files, 89 tracked, 9 duplicate groups.
- References: `node tooling/checks/check-references.mjs --strict-ids --json ai/prep/REFERENCE-GRAPH.json` (run 1 output `evidence/check-references-run1.txt`).
- Restoration sources: `evidence/ds-restore-sources.txt` (12/12). Node facts: `evidence/node-lts-check.txt`.
- Outputs: GAPS.md (40), CONFLICTS.md (9), MIGRATION-MAP.md, INVENTORY.md, CP-1.md; review `reviews/CP-1-package-review.md`.

## EV-PREP-04 — Restructure executed (CP-1 approved map)

- Date: 2026-12-07. Status: IMPLEMENTED; checks below VERIFIED by stored output.
- Script: `tooling/validators/restructure-prep04.sh` (log: `evidence/prep04-restructure.txt`; every removal in OPERATIONS-LOG OP-007…OP-035).
- Design system now at `design/ak-default/`; 12 files restored; `sha256sum -c governance/history/SHA256SUMS-1.4.0.txt` → OK 526/526.
- Rebuild in a scratch copy (`node source/build.ts`): `OK 1.4.0 …`; only `foundations/08-locale.md:3` differs (Node version text) —
  `evidence/prep04-rebuild.txt`.
- References: `node tooling/validators/check-references.mjs` → 170 files, 137 links, 0 broken (`evidence/check-references-run2.txt`).
- Inventory: 701 files, 624 tracked, duplicate groups outside `.remember/`: 1 expected (brand template = rendered foundation)
  (`evidence/inventory-run2.txt`).
- Parse: every JSON valid, every YAML valid (`evidence/prep04-parse.txt`).
- Markdown lint (pinned markdownlint-cli2 0.24.2, config `.markdownlint-cli2.jsonc`): 0 issues in AK-PREP-authored files;
  133 formatting issues remain in the spec documents and AGENTS.md (blank lines around headings/lists, bare URLs) — format-only,
  proposed as CR-023 at CP-2 (`evidence/prep04-markdownlint.txt`).
- Root files added: LICENSE (MIT), CHANGELOG.md, .nvmrc 24.23.0, .editorconfig, .gitattributes; `tooling/checks/` → `tooling/validators/`.
- Installer re-run: `~/.config/ak-default/path` → `design/ak-default`.

## EV-PREP-05 — Change requests applied (CP-2)

- Date: 2026-12-08. Status: IMPLEMENTED (owner approved at CP-2, PD-012).
- Review chain: drafts (c5b76a4) → independent review FAIL, 16 findings → fix round (1fe69be) → `apply-crs.sh` 26 CRs / 123 blocks OK.
- In-place apply + checks: `ai/prep/evidence/cp2-apply.txt` — markdownlint 0 issues (all markdown), reference checker 0 broken
  links (exit 0; 89 unresolved ID references remain only in history/governance/CR prose, 11 example references exempted),
  validator tests 3/3, hook tests 192/192.

## EV-PREP-06 — Codex automation (adapters, schema, self-tests)

- Date: 2026-12-08. Status: IMPLEMENTED; self-test VERIFIED at 0b3ab74 (run 7, 5/5: `evidence/codex-selftest/run-7/`,
  manifest with sha256 of every tested script and fixture).
- Files: `tooling/agents/{run-codex-review.sh,run-codex-task.sh,build-prompts.sh,README.md,selftest/}`,
  `schemas/review-findings.schema.json` (byte-identical to Appendix A.2), `prompts/21-INDEPENDENT-REVIEW.md` (generated).
- Review chain: Codex review 1 (2 blockers) → Claude review 1 (4 major) → fixes c400351 → Codex re-review (2 major) +
  Claude re-review (FAIL) → fixes 9e8e48a → Codex review of the round-3 diff (3 major) → fixes 0b3ab74. Review JSON in
  `ai/prep/reviews/codex-review-*.json`; Claude reviews in the session transcript and dispositions in commits.
- Self-test history kept: run-1 (pre-hardening), run-2 (criteria too narrow), run-3 (prose fixture), run-5 (uncommitted
  tree), run-6 and run-7 (clean, 5/5).
- Accepted residual risk: read-only sandbox does not confine reads (PD-013).
