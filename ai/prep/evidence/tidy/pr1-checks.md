# Pull request 1 (safe tidy): checks

Run on 2026-12-20 on branch `agent/claude/tidy-safe`. Raw output: `pr1-checks.log` in this folder. The log names the
commit and any uncommitted file at the time of the run. The expected values come from `baseline-record.md`.

| Check | Command | Expected |
|---|---|---|
| Reference checker | `node tooling/validators/check-references.mjs --root <clean copy of the tracked files>`, as in the baseline | 0 broken links; missing backtick paths not above 1573 |
| Hook tests | `.claude/hooks/tests/test-hooks.sh` | 207 passed, 0 failed |
| Validator tests | `node --test` on the two test files (references, secrets) in `tooling/validators/tests/` | 0 failed |
| Secret scan | `node tooling/validators/scan-secrets.mjs --commits refs/remotes/origin/main` | 0 findings |
| AK Default unchanged | `sha256sum -c --quiet SHA256SUMS` in `design/ak-default/`, and `git diff --stat origin/main` on the folder | No output from either |
| Removed files | `git diff --name-status --diff-filter=D origin/main` | Exactly the 31 files of `removal-list.md` |
| Live citations | `git grep -lF` for every removed path | Only the records of this folder and stored review files |
| Twins stay | `sha256sum -c` on the 31 twins, with the hashes of the approved list | All match |

## Notes

- The first run of the reference checker used the working tree and gave 1564. That number cannot be compared with the
  baseline, because ignored files also count there. On a clean copy the same commit gave 1610, above the limit: the new
  README files named folders in backticks, relative to their own folder. Those names are now links, which the checker
  verifies. The log holds the run after this correction.
- The number of unresolved ID references rises from 170 (41 IDs) to the number in the log (42 IDs). The additional ID is
  CR-030, a change request that the new records name before its file exists.
- **Exception to the acceptance check of A1.4.** Approved by the owner on 2026-12-22 (PD-038). The text below is from before that. Plan 3.0.0 asks that no tracked file cites a removed
  path. Three records of this folder cite them on purpose: `baseline-manifest.txt`, `removal-list.md` and
  `pr1-checks.log`. So does the stored output of the Codex reviews of this pull request, which quotes a removed path
  (`ai/prep/reviews/`). No other tracked file does (last block of the log). The check cannot pass as written, because the plan
  also asks for the first two records. CR-030 corrects the text (finding MP-002). Until the owner decides, A1.4 is
  `IMPLEMENTED`, not `VERIFIED`.
- Markdown lint (markdownlint-cli2 0.24.2) on the changed files reports 8 issues in 3 files: `ai/prep/HANDOFF.md`,
  `ai/prep/setup-redesign/CRs.md` and `tooling/agents/README.md`. They are in lines that this pull request does not
  change. No task requires the lint yet.
- Not run: the full setup validator (`check-agent-setup.sh`). Plan task A2.1 runs it on the tidy tree.
