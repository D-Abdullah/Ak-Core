# Result of the repository tidy (task A1.9)

Measured 2026-12-23 with `git ls-tree -r -l` and `git diff --name-status -M` on the first-parent history of `main`, from
`45c547a1f030e4d0f204b98306cec297ca94876c` (baseline of A1.1) to `8252b00` (merge of pull request 25).

## Counts

Files before − files removed + files added = files after. Paths are counted without rename detection, so a moved file is
one path removed and one path added.

| Step | Before | Removed | Added | After | Bytes after |
|---|---|---|---|---|---|
| Baseline, `45c547a` | | | | 1497 | 14386713 |
| Safe tidy, pull request 9 (`323fab6`) | 1497 | 31 | 34 | 1500 | 14666429 |
| Work that is not the tidy, pull requests 10 to 24 (`0c90ad5`) | 1500 | 0 | 906 | 2406 | 22317616 |
| Moves of CR-029, pull request 25 (`8252b00`) | 2406 | 52 | 93 | 2447 | 22327792 |
| **All together** | 1497 | 83 | 1033 | 2447 | 22327792 |

A direct comparison of the first and the last commit shows 80 removed and 1030 added paths: three files were added by pull
request 9 and moved by pull request 25, so they are in neither tree under their old name. The equation holds for each of
the 17 merges: `result-per-merge.log`, which counts from the file lists of the two commits, without rename detection.

The tidy did not make the repository smaller. Of the 950 files that came on top, 44 come from the tidy and the moves (most of
them from the split of `AK-CORE.md`) and 906 from the work between them, 713 of these from pull request 17 (AK Default
1.0.1 with its evidence).

## What was removed

31 files, the group A of `removal-list.md`, approved by the owner before the removal (PD-029). Their content is stored a
second time in the repository, and the git history keeps them. No other file was removed: the 52 paths that pull request 25
takes away are the 52 rows of the move map.

## What moved

| Check | Result |
|---|---|
| Rows of `docs/change-requests/CR-029-move-map.tsv` | 52 |
| Old path still there | 0 |
| New path missing | 0 |
| Path gone that is not in the map | 0 |
| Moved with the same content / moved and edited | 21 / 31 |
| New files that are no target of a move | 41: 37 files in `docs/spec/core/` (the split of `AK-CORE.md`), two `README.md`, and the log and the triage of the moves |

The edits are paths and the texts that CR-029 lists; the check that the joined parts are equal to the old `AK-CORE.md` is in
`ai/prep/evidence/a1/cr-029-moves-20261223.log`.

| Root of the repository | Before | After |
|---|---|---|
| Files | 20 | 14 |
| Folders | 9 | 8 (`agent-kit` is new; `prompts` and `schemas` are inside it) |

## Open

- The owner patch `docs/change-requests/CR-029-owner.patch` was not in the merge of pull request 25. Pull request 26 was
  merged without it too. Until it is applied, protected files name old paths.
- Whether an agent may remove the tool files of CR-029: CONFLICT-PREP-030.
