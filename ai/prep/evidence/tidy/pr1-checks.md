# Pull request 1 (safe tidy): checks

Run on 2026-12-20 on branch `agent/claude/tidy-safe`. Raw output: `pr1-checks.log` in this folder. The log names the
commit and any uncommitted file at the time of the run. The expected values come from `baseline-record.md`.

| Check | Command | Expected |
|---|---|---|
| Reference checker | `node tooling/validators/check-references.mjs` | 0 broken links; missing backtick paths not above 1573 |
| Hook tests | `.claude/hooks/tests/test-hooks.sh` | 207 passed, 0 failed |
| Validator tests | `node --test` on the two test files in `tooling/validators/tests/` | 0 failed |
| Secret scan | `node tooling/validators/scan-secrets.mjs --commits origin/main` | 0 findings |
| AK Default unchanged | `sha256sum -c --quiet SHA256SUMS` in `design/ak-default/`, and `git diff --stat origin/main` on the folder | No output from either |
| Removed files | `git diff --name-status --diff-filter=D origin/main` | Exactly the 31 files of `removal-list.md` |
| Twins stay | `sha256sum -c` on the 31 twins, with the hashes of the approved list | All match |

## Notes

- The number of unresolved ID references rises from 170 (41 IDs) to the number in the log (42 IDs). The additional ID is
  CR-030, a change request that the new records name before its file exists.
- The paths of the removed files are cited only in `baseline-manifest.txt` and `removal-list.md`, which record them on
  purpose.
- Markdown lint (markdownlint-cli2 0.24.2) on the changed files reports 8 issues in 3 files: `ai/prep/HANDOFF.md`,
  `ai/prep/setup-redesign/CRs.md` and `tooling/agents/README.md`. They are in lines that this pull request does not
  change. No task requires the lint yet.
- Not run: the full setup validator (`check-agent-setup.sh`). Plan task A2.1 runs it on the tidy tree.
