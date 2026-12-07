# PREP-01 re-review

Reviewer: fresh-context Claude subagent (`independent-reviewer`, read-only, not the writer), 2026-12-07.
Stored by the orchestrator because the reviewer role has no write tool; content transcribed from its hand-back, unchanged in substance.
Repository: branch `agent/claude/ak-prep`, HEAD d9dd973 → 6234e94 during the review (only `AGENTS.md` added).
Probes were JSON-encoded and fed to the hooks' stdin; nothing was executed. No credential file or `.env` was read.

## Summary

- Of 21 findings the writer marked FIXED or PARTIAL: 14 confirmed fixed, 7 still open, 0 regressed.
- Still open: R-01 (major), R-02 (major), R-11, R-12, R-13, R-17, R-19. Confirmed fixed: R-03, R-04, R-05, R-06, R-07 (docs), R-09, R-14, R-18, R-20, R-22, R-23, R-24, R-26, R-27.
- New findings: N-01 major; N-02, N-03 minor; N-04…N-08 nit.

## Status per finding (abridged evidence)

| ID | Re-review | Evidence |
|---|---|---|
| R-01 | STILL OPEN (major) | Exit 0 on both guards: `git push origin main&`, `… main>/dev/null`, `(git push origin main)`, `{main,x}`, `$B`, `$(echo main)`, `ma$'i'n`, bare `git push`, `git -C . push`; `git --no-pager push origin HEAD:main>/dev/null` matches no ask/deny rule. Branch protection: 404; no CODEOWNERS. |
| R-02 | STILL OPEN (major) | `Bash(cat *)` still in baseline and installed allow lists. Exit 0: glob spellings of the Claude/Codex credential files, `cd ~/.codex && cat auth.json`, netrc/npmrc/gh-hosts globs, `/proc/self/env*`, `gh auth token`, `--show-token`, `git credential fill`, `export`, `declare -p`, `typeset -x`, `env -0`, `/usr/bin/env`, `compgen -v`. |
| R-03 | CONFIRMED FIXED | `..`, `.`, `//`, worktree and symlink paths blocked; `ai/evidence-staging/` allowed. |
| R-04 | CONFIRMED FIXED | No-jq cases exit 2; installer checks prerequisites (residual N-04). |
| R-05 | CONFIRMED FIXED | `-z` + mtime logic; residual nit on renames/deletions. |
| R-06 | CONFIRMED FIXED | Global guard byte-identical to installer output; project rules off globally (residual N-07). |
| R-07 | CONFIRMED FIXED (docs) | Codex path open until PREP-06 as declared. |
| R-09 | CONFIRMED FIXED | String with `a,}` survives; overrides documented. |
| R-11 | STILL OPEN (minor) | `npm i --location=global`, `pnpm add -g`, `codex -p … exec`, path-qualified codex, `codex review`, `base64 -d | bash`, `node ak.js approve`. |
| R-12 | STILL OPEN (minor) | 5 of 12 false positives fixed; `--recursive`, `--recurse-submodules`, `--output-indicator-new`, `npm i -g ./pkg`, grep of documentation strings still blocked; fix introduced N-01. |
| R-13 | STILL OPEN (minor, partial) | `secrets?/` rule blocks `apps/api/src/secrets/secrets.service.ts`. |
| R-15 | STILL OPEN (partial record) | DEV-04 omits unknown Codex flags, `design/approved/**`, generated skills, applied migrations, checkpoint target file. |
| R-16 | STILL OPEN (as declared) | Global self-protection absent (DEV-05). |
| R-17 | STILL OPEN (minor, partial) | Rollback section lists one backup set of three; "Codex pinned … by upgrade" wording. |
| R-19 | STILL OPEN (minor, partial) | Bad JSON reports Node banner line instead of the parse error. |
| R-14, R-18, R-20, R-22, R-23, R-24, R-26, R-27 | CONFIRMED FIXED | — |

## New findings

| ID | Severity | File | Title | Recommendation |
|---|---|---|---|---|
| N-01 | major | `.claude/hooks/guard-bash.sh` | `.env` exemptions applied to the whole command (`git commit -m x && cat .env`, `grep '' .env --exclude=x`, `cat .env >> .gitignore`, subshell/glob/brace spellings) | Per-segment exemptions; strip only the commit message / flag values; add `)` `#` terminators |
| N-02 | minor | dispositions, tests | Dispositions overstate fixes; tests use exact strings only | Correct dispositions; add variant-class tests |
| N-03 | minor | guard-bash rm rule | `rm -rf .git`, `/usr`, `/etc/` allowed | Add `.git` and system top-level dirs |
| N-04 | nit | `lib.sh` | Unparseable input fails open | Validate with `jq -e .` and block |
| N-05 | nit | protected paths | `.envrc` unprotected | Add `(^|/)\.envrc$` |
| N-06 | nit | installer | Trust check misses spaced/dotted TOML forms | Use `tomllib` |
| N-07 | nit | global baseline, codex-review skill | AK-only deny and Codex rule in global files | Move to project; add non-AK fallback |
| N-08 | nit | installer | Dry-run diff unreadable for non-strict settings | Diff lenient-normalized JSON |

## Checks

| Check | Result |
|---|---|
| Hook test suite | PASS 124/0 (weak tests, N-02) |
| Installer dry-run on clean HOME | PASS (21 planned, HOME untouched) |
| Push guard | FAIL (R-01) |
| Credential guard | FAIL (R-02) |
| `.env` guard | FAIL (N-01) |
| Protected paths approvals/evidence | PASS |
| Global self-protection | FAIL, declared open |
| Installed global files match sources | PASS (`cmp`) |
| Branch protection / CODEOWNERS | FAIL (404, absent) |
| Prompt-injection scan | PASS |

## Writer response (orchestrator, 2026-12-07)

Round 2 changes: guard-bash rewritten to judge each command segment by its command word; `git push` allowlisted to
`git push [-u] origin <branch>` (non-main) instead of denylisting targets; credential patterns cover glob spellings,
`gh auth token`, `--show-token`, `git credential`, `/proc/*/env*`, environment dumps (`env -0`, `export`, `declare -p`,
`typeset -x`, `compgen -v`); `.env` exemptions now per segment with the commit message and `--exclude/--glob` values
stripped first; any pipe into a shell blocked; `rm -rf .git` and system directories blocked; Codex variants and
`pnpm/npm --location=global` covered; unparseable input blocked; `.envrc` protected; secrets path narrowed to
`infra/secrets/` and `.secrets/`; file-reading wildcards (`cat`, `head`, `tail`, `grep`, `rg`, `echo`) removed from the
global allow list; AK-only deny moved to project; codex-review skill fallback for non-AK projects; TOML-aware trust
check; lenient dry-run diff; JSON error message fixed. Every probe listed above is now a test case:
`.claude/hooks/tests/test-hooks.sh` 186 passed, 0 failed (`ai/prep/evidence/prep-01/hook-tests.txt`).
Still open: R-01 binding control (branch protection + CODEOWNERS, owner action), R-15/R-16 (DEV-04/DEV-05),
residual `Bash(*ak approve*)` deny in the installed global settings (deny entries are only added by the merge).
A third review pass runs before PREP-01 is marked VERIFIED.
