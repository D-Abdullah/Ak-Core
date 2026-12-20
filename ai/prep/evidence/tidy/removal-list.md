# Removal list for the repository tidy (task A1.2)

> Note of 2026-12-20: the owner approved this list (PD-029) and the 31 files of group A were removed. The text below is the
> list as it was approved.

Status: PROPOSED. Nothing is removed until the owner approves this list (task A1.3) and the approval is recorded as a
`PD` entry. Commit: `45c547a1f030e4d0f204b98306cec297ca94876c`. Generated 2026-12-20 from git blob ids and a text search over all 1497 tracked files.

## Result

| Group | Files | Bytes | Proposal |
|---|---|---|---|
| A. Adapter output stored twice, not cited | 31 | 54698 | Remove |
| B. Same as A, but cited by path in stored logs | 3 | 3414 | Keep |
| C. Identical content that is itself the evidence | 75 | 567506 | Keep |
| D. Owner patches that are already applied | 3 | 6322 | Owner question 2 |
| E. Briefs of AK-PREP | 13 | - | Owner question 3 |

No path under `design/ak-default/` is listed for removal. Git history keeps every removed file, so the size of a clone
does not shrink; the gain is fewer files in the working tree.

## Conflict with plan 3.0.0 (task A1.2, class a)

The plan counts 109 duplicate evidence copies (about 624 KB) as removable. The count is confirmed by hash: 109, plus one
file that equals a file under `design/ak-default/`. Most of them are not redundant:

| Kind | Copies | Bytes | Why it stays |
|---|---|---|---|
| `build-1.sha256` and `build-2.sha256` | 11 | 563003 | The two lists are equal because the build is reproducible. That equality is the proof |
| Empty `*.diff`, `*.stderr` and `*.log` | 20 | 0 | An empty file records "no difference" or "no error" for that run |
| Short `*.stderr` and `*.err` captures | 32 | 1084 | Output of different runs that happens to be equal |
| Build, typecheck and platform logs | 11 | 1357 | Output of different runs or tests that happens to be equal |
| `round-4-gate-draft/qa-results/latest.json` | 1 | 2062 | Equals `design/ak-default/qa/results/latest.json`, which changes in 1.0.1 |

One more pair of equal files is two review results of different runs, both kept.

## A. Proposed for removal

Class: duplicate evidence. Reason for every row: `run-codex-review.sh` writes its result to `runs/` and copies it to
`reviews/`; the self-test stored both. The copy in "Kept twin" has the same content. Citation search: no tracked file
mentions the removed path. Paths are relative to `ai/prep/evidence/codex-selftest/`.

| # | Remove | Kept twin | sha256 |
|---|---|---|---|
| 1 | `run-1/runs/codex-review-20261208T153504Z-361295.json` | `run-1/reviews/codex-review-20261208T153504Z-361295.json` | `8068233bf65a9ebf8db0e7cbf3b9ec497b508f3106e20e6ce7290142259233ca` |
| 2 | `run-1/runs/codex-review-20261208T153536Z-363555.json` | `run-1/reviews/codex-review-20261208T153536Z-363555.json` | `73ce7b14b964cb854896e5b74615262477d0dff02e704d371023812f901f17bc` |
| 3 | `run-1/runs/codex-review-20261208T153551Z-364931.json` | `run-1/reviews/codex-review-20261208T153551Z-364931.json` | `a2cb55cbfa6a6f0dfe6d0e10f185bacecece7decf0ed0c73c3f0d0f301accfde` |
| 4 | `run-1/runs/codex-task-SELFTEST-TASK-20261208T153616Z.log` | `run-1/codex-task-SELFTEST-TASK-20261208T153616Z.log` | `57f61712dcd9cc4e7a336ed6a03af49c6f163863b300b945a613b07baf18319d` |
| 5 | `run-2-failed-criteria/runs/codex-review-20261208T162836Z-479861.json` | `run-2-failed-criteria/reviews/codex-review-20261208T162836Z-479861.json` | `b516d6be023d6c59ac651419640c61233f1a6255672b05f469e7623d4bb6490a` |
| 6 | `run-3-b-fixture/runs/codex-review-20261208T163626Z-500683.json` | `run-3-b-fixture/reviews/codex-review-20261208T163626Z-500683.json` | `acbfa9b075e90a73b5fd73b7357728d270d7c46c4d27ddcbfc89d92b9109ff62` |
| 7 | `run-3-b-fixture/runs/codex-review-20261208T163703Z-503832.json` | `run-3-b-fixture/reviews/codex-review-20261208T163703Z-503832.json` | `2bf4563a69131c0a1b5367dd30f591021e637ae07d1bc8d52e9e941589bd8cd4` |
| 8 | `run-4/runs/codex-review-20261208T164122Z-515949.json` | `run-4/reviews/codex-review-20261208T164122Z-515949.json` | `635d037e051ae7baf310d8a5b5d7c65d535d53ac19d74411e67dd22a69673e0a` |
| 9 | `run-4/runs/codex-review-20261208T164140Z-517493.json` | `run-4/reviews/codex-review-20261208T164140Z-517493.json` | `92a39dbc0449807125fe80bd1dda20b3ab0bc56de1fae0955baa986f18010895` |
| 10 | `run-4/runs/codex-review-20261208T164147Z-518728.json` | `run-4/reviews/codex-review-20261208T164147Z-518728.json` | `dd575fc5c9ddb36c74be9c106abffb8b20be4b97b1d7401cc25a8538fa73264f` |
| 11 | `run-5-uncommitted-tree/runs/codex-review-20261208T183346Z-725087.json` | `run-5-uncommitted-tree/reviews/codex-review-20261208T183346Z-725087.json` | `05ffc368d1a6aa13ae6785f5f1292781dd5bcd5579ef10da5f1abe7d83d6684a` |
| 12 | `run-5-uncommitted-tree/runs/codex-review-20261208T183410Z-727099.json` | `run-5-uncommitted-tree/reviews/codex-review-20261208T183410Z-727099.json` | `a3be667967eb81db1e618cd1158e6b8494988b21eead95ff8108c89dbc1c6fa6` |
| 13 | `run-5-uncommitted-tree/runs/codex-review-20261208T183417Z-728561.json` | `run-5-uncommitted-tree/reviews/codex-review-20261208T183417Z-728561.json` | `cebf96fac14028b82a2bd30fbfda25b1038c1860fa8e62d2fc4ba638fcf923e4` |
| 14 | `run-6/runs/codex-review-20261208T183516Z-736229.json` | `run-6/reviews/codex-review-20261208T183516Z-736229.json` | `39131308a0ebdb6b4566448bc0b9f6bb21efac68bd07554f82cc629c493c1a05` |
| 15 | `run-6/runs/codex-review-20261208T183541Z-737907.json` | `run-6/reviews/codex-review-20261208T183541Z-737907.json` | `610732d28db8c61d0858e4ea10e39f18b6d0a861aa70cb2a9bce65dafe82af91` |
| 16 | `run-6/runs/codex-review-20261208T183548Z-739118.json` | `run-6/reviews/codex-review-20261208T183548Z-739118.json` | `0973bf5e369f74b36e6401e9399ce3fec58e64f2b928c61e7a7107a5d505185f` |
| 17 | `run-7/runs/codex-review-20261208T191002Z-814854.json` | `run-7/reviews/codex-review-20261208T191002Z-814854.json` | `02613a3913bb4d4630b9d19336e92ba532c1a9fdb164d79e49533e6ab801782e` |
| 18 | `run-7/runs/codex-review-20261208T191024Z-816472.json` | `run-7/reviews/codex-review-20261208T191024Z-816472.json` | `58cc7cbfb9d79d594e95a2095f0def1e264892b63424f9749e6439a528fcd771` |
| 19 | `run-7/runs/codex-review-20261208T191032Z-817707.json` | `run-7/reviews/codex-review-20261208T191032Z-817707.json` | `ee467966a671b80dd819b57c24a341330aa14fc73d013274f0e53b949b280e42` |
| 20 | `runs/codex-review-20261218T193924Z-1704907.json` | `reviews/codex-review-20261218T193924Z-1704907.json` | `58aa9ed85c0a0cd0d48cf653b9a846718c84a496609c09bc5a2d7a34cd5afbb5` |
| 21 | `runs/codex-review-20261218T194017Z-1734033.json` | `reviews/codex-review-20261218T194017Z-1734033.json` | `e57ff70830df1d257f6779b02db76d499b28125f9af662383a40166c44fc1c09` |
| 22 | `runs/codex-review-20261218T194023Z-1740948.json` | `reviews/codex-review-20261218T194023Z-1740948.json` | `61eb9ec22e3a57d239e46e42c03c89c6db7898d9d2c362e4291e16d453510aaa` |
| 23 | `runs/codex-review-20261219T001812Z-3312585.json` | `reviews/codex-review-20261219T001812Z-3312585.json` | `f057b48bcc390d79895c34a40ddf507625cf2688034e202f967f16b9e24a01eb` |
| 24 | `runs/codex-review-20261219T001854Z-3314787.json` | `reviews/codex-review-20261219T001854Z-3314787.json` | `fde3356f1aa332580c344dd6acf8839fdb6fc60ec12c989f44e2723b27e8b7f7` |
| 25 | `runs/codex-review-20261219T001900Z-3315901.json` | `reviews/codex-review-20261219T001900Z-3315901.json` | `65095467333d9091c4d258042fba924593295b6b705b4c767d1fd2971381fe8b` |
| 26 | `runs/codex-review-20261219T010450Z-7978.json` | `reviews/codex-review-20261219T010450Z-7978.json` | `9a929a06da9dc15f90e8209c89f8ded2e3f6d55a67686c7009d14f3d12995ac8` |
| 27 | `runs/codex-review-20261219T010536Z-10266.json` | `reviews/codex-review-20261219T010536Z-10266.json` | `e57ff70830df1d257f6779b02db76d499b28125f9af662383a40166c44fc1c09` |
| 28 | `runs/codex-review-20261219T010543Z-11470.json` | `reviews/codex-review-20261219T010543Z-11470.json` | `6020f094ffc0451c6dc3c0bb7e56744ad9d7400c50b9a991ff1038ce80dd2a9b` |
| 29 | `runs/codex-review-20261219T015057Z-516477.json` | `reviews/codex-review-20261219T015057Z-516477.json` | `e2b5c4f8a336783681c1d7e5633fd4297f0861788bd62ae5312b7476c43f7eb1` |
| 30 | `runs/codex-review-20261219T015146Z-518798.json` | `reviews/codex-review-20261219T015146Z-518798.json` | `b0b758505befaff6c73d54bbd87afeec962402d0c6c3d6495283f1d6a3489260` |
| 31 | `runs/codex-review-20261219T015152Z-519914.json` | `reviews/codex-review-20261219T015152Z-519914.json` | `708953faf63f98232283b39180ac89370fc670df437fa53765dff263b03cf53a` |

The raw transcripts (`runs/*.log`) stay. The launcher check reads only `SUMMARY.txt` and `manifest.txt`
(`tooling/agents/run-unattended.sh:142-145`), which are not touched. A later self-test run writes both copies again.

## B. Kept because a stored log cites the path

| File | Cited by |
|---|---|
| `run-2-failed-criteria/runs/codex-review-20261208T162853Z-481377.json` | `run-2-failed-criteria/selftest.log` |
| `run-2-failed-criteria/runs/codex-review-20261208T162908Z-482717.json` | `run-2-failed-criteria/selftest.log` |
| `run-3-b-fixture/runs/codex-review-20261208T163645Z-502406.json` | `run-3-b-fixture/selftest.log` |

## D. Owner patches

| Patch (`ai/prep/setup-redesign/`) | Applied in | Proof |
|---|---|---|
| `CR-SD-05-owner.patch` | `bc87329` | `git apply --check -R` passes on that commit for `CLAUDE.md` and `.claude/settings.json`. On HEAD the settings hunk no longer matches, because later patches changed the lines next to it |
| `CR-SD-09-owner.patch` | `8ef2a10` | Same `git patch-id` as the commit |
| `CR-SD-09-owner-2.patch` | `8229628` | Same `git patch-id` as the commit; `git apply --check -R` passes on HEAD |

## Owner questions

1. **Group A.** (a) Remove the 31 files (recommended). (b) Remove nothing.
2. **Group D.** (a) Keep the three patches and record the applying commit in `CRs.md` (recommended: together they are
   6 KB, and the master plan cites one by path, so removing it needs a plan change). (b) Remove them and update every citation.
3. **Group E, `ai/prep/briefs/`.** (a) Keep them with a "historical record" banner (recommended: applied change requests
   and `CONFLICTS.md` cite them). (b) Move them in change request CR-029.

## Banner only, no removal

As the plan states: `ai/prep/inventory-files.md`, `ai/prep/inventory.json`, `ai/prep/REFERENCE-GRAPH.json` and
`tooling/validators/restructure-prep04.sh`. JSON has no comments, so the two JSON files are marked in the README of their folder.
