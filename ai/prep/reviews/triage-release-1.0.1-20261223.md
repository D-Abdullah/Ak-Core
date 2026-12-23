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

## Claude `independent-reviewer`, full round, fresh context, on `bf4d9fa`: PASS, no blocker

It ran the test script, tried failing blocks in an interactive `zsh`, and compared every claim of the release notes.

## Codex, re-check of the fixes, `codex-review-20261222T231156Z-3198792.json`: 4 major, 1 minor

By PD-136 a blocker is a reproduced defect. None of these was reproduced: they need another push address in the settings, or somebody who replaces
the tag in the same seconds. The fixes are one or two lines each, so they are made anyway. There is no third round: **no reviewer has seen these last
fixes**; the test script has.

| Finding | Decision |
|---|---|
| RC-01 a different push address of `origin` gets the tag | Fixed: the address is written out for fetch, check and push. New test case with a fork |
| RC-02 the local tag can be replaced between the check and the push | Fixed: the block takes the id of the tag object once, checks it and pushes it |
| RC-03 the tag on GitHub can be replaced during the publishing | Reduced: step 3 compares the object again after the publishing, so it cannot end with "complete". A rule on GitHub that protects release tags is backlog |
| RC-04 a sign-in code could be copied to the agent | Fixed: the text asks only for the block number and the last command |
| RC-05 only blocks 2 and 3 were tried | Fixed |

## Backlog

| Item | Source |
|---|---|
| Protect release tags on GitHub against change and deletion (owner setting) | RC-03 |
| Release notes: say that full right-to-left pages ran in light mode, and that the cut last line of a dialog is about text at 200% | Claude B5, B6 |
| Test script: assert the command at which a block stops | Claude B7 |
