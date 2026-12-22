# Triage: release pull request of AK Default 1.0.1

Date: 2026-12-23. The release commit `72360b6` had its own two Codex looks (`codex-review-20261222T214728Z-1450320.json`, then
`codex-review-20261222T214901Z-1470215.json` with no finding). This file is about what came after it: the steps for the owner, the release
notes and the records.

## Codex, full round, `codex-review-20261222T230249Z-2981406.json`: 5 major, 2 minor

| Finding | Decision |
|---|---|
| R-01 the tag is made from `origin/main`, which can move after the check | Fixed: step 2 takes the commit once and uses only that commit |
| R-02 a failed `git tag` does not stop the push of an older local tag | Fixed: each block stops at the first failure and refuses an existing tag, here and on GitHub |
| R-03 the signature is first checked after the push | Fixed: the key is named, and `git tag -v` runs before the push |
| R-04 the publishing is not bound to the repository and the tag object | Fixed: the repository is named in each command; step 3 compares the object id and the signature on GitHub again |
| R-05 the release notes can change after the review | Fixed: steps 2 and 3 compare the blob id of the notes |
| R-06 the known limits leave out PRB-DS-266 | Fixed in the notes, with the limit of the Angular link |
| R-07 the handoff still allows work on the old backup script | Fixed |

The writer found one more while testing: `"$C:design"` means something else in `zsh`, so the block failed there. It is now `"${C}:design"`.

Proof: `ai/prep/evidence/ds-1.0.1/release/owner-steps-test.log`, 13 cases in `bash` and the same 13 in `zsh`, with a local stand-in for GitHub.
