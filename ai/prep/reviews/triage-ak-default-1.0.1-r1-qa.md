# Triage: AK Default 1.0.1, review round 1, QA runner and negative-test harness

Date: 2026-12-20. Triage and fixes by a Claude subagent on branch `agent/claude/ak-default-1.0.1-fix1-qa`, starting from commit `ce60af7`.
An independent review of these fixes is still open. Status of every fix: IMPLEMENTED.

| Source | Findings | Fixed | Rejected | Needs the owner |
|---|---|---|---|---|
| Codex, part 2 (P2-11 to P2-27) | 17 | 17 | 0 | 0 |
| Runner half of P2-05 and P2-06 (P2-05b, P2-06b) | 2 | 2 | 0 | 0 |
| Codex, diff review (DS101A-05, 06, 08, 09, 10; DS101B-07, 09, 10) | 8 | 8 | 0 | 0 |
| **Total** | **27** | **27** | **0** | **0** |

One proposal inside a fixed finding was not followed: P2-23 (see its row). The other findings of round 1 are in `triage-ak-default-1.0.1-r1-source.md`.

Paths: `run.ts`, `accepted.json`, `cards.json` and `negative.test.ts` are in `design/ak-default/qa/`. "Harness" is
`ai/prep/evidence/ds-1.0.1/negative-tests/run-negative-tests.sh`. A "case" is a case of `negative.test.ts` with that ID. Unless the row says
otherwise, the runner of `ce60af7` misses the case and the new runner reports it.

## Coverage of the runner

| ID | Severity | Verdict | Fix | Test |
|---|---|---|---|---|
| P2-05b | blocker | Fixed | The 48 px APP check covers every button, field, label, checkbox, radio, rating and switch; a checkbox or radio is measured by its label (`run.ts:236`) | Case P2-05b |
| P2-06b | major | Fixed | The mobile Web pass takes its targets from platform, viewport and touch density (`inTouch`, `run.ts:239`), also for slider thumbs (`run.ts:250`). An element without `--ak-hit` is measured. Compact density is a pass of its own | Case P2-06b |
| P2-11 | major | Fixed | `cards.json` names the 112 cards. A missing, duplicate or unexpected preview, or an ARIA baseline without a card, stops the run with exit 2 (`run.ts:75`) | Cases P2-11a to c |
| P2-12 | major | Fixed | Each contrast finding names every failing node with its text and colours (`run.ts:494`). Accepted entries need a whole-string pattern (`run.ts:64`) | Case P2-12 |
| P2-13 | major | Fixed | Overflow entries need a pattern and `maxWidth` (`run.ts:64`, `:101`). The entries of TypeSpecimen, Cover and ColorRoles are narrower now; none was added or widened | Cases P2-13a, b |
| P2-14 | major | Fixed | 24 px is absolute; the spacing exception is gone. A hit area counts only where it covers no other target (`run.ts:214`, `:224`) | Case P2-14 |
| P2-15 | major | Fixed | The minimum sizes are constants of the runner (`run.ts:196`); tokens and density cases are compared with them (`run.ts:406`) | Cases P2-15a, b |
| P2-16 | major | Fixed | Each slider is scrolled into view; a thumb that takes no pointer is the finding `range-thumb-not-hit` (`run.ts:428`) | Cases P2-16a, b |
| P2-17 | major | Fixed | Every unrelated pair is compared (`run.ts:236`, `:430`). Only the one border line that joined buttons share by design is left out (`joined`, `run.ts:260`) | Cases P2-17, P2-17c; P2-17b (no false finding) |
| P2-18 | major | Fixed | Ratios are compared without rounding; the printed value is rounded down (`run.ts:135`, `:306`) | Case P2-18 |
| P2-19 | major | Fixed | One compositing helper for all contrast checks: translucent layers are blended, SVG opacity is applied once (`run.ts:135`) | Case P2-19a. P2-19b is the opposite: the old runner reports a false finding, the new one does not |
| P2-20 | major | Fixed | A control that could not be hovered or pressed is the finding `state-not-measured` (`run.ts:328`) | Case P2-20 |
| P2-21 | major | Fixed | New findings `focus-trap` and `focus-stop-unreached` (`run.ts:458`, `:480`) | Cases P2-21a, b |
| P2-22 | major | Fixed | Forced colours: one check per element and state (`run.ts:388`) | Case P2-22 |
| P2-23 | major | Fixed, one part not done | Script errors are reported for the whole life of the page (`run.ts:436`). The 600 ms delay stays: it lets entry motion end before a measurement, and it no longer limits the error listener | Case P2-23 |
| P2-24 | major | Fixed | All baselines are read and checked before any output; a missing or damaged image, or the output folder as baseline, stops the run (`run.ts:85`) | Cases P2-24a to d |
| P2-25 | major | Fixed | The frozen-column sweep runs for each density in both directions (`run.ts:506`). A data grid whose frozen column could not be measured is a finding (`run.ts:512`) | Cases P2-25a, b |
| P2-26 | major | Fixed | Text in nested elements of a cut container is read (`run.ts:156`) | Cases P2-26a, b (b: no false finding) |
| P2-27 | major | Fixed | `AXE_PATH` is gone. Version and SHA-256 of `axe.min.js` are checked and written to the result (`run.ts:42`, `:574`) | Cases P2-27a, b |
| DS101A-05 | major | Fixed | Roles are matched as list items (`role="button link"`); native `tr` is covered (`run.ts:202`, `:205`) | Cases A-05a, b |
| DS101A-06 | major | Fixed | The row of a tree item is its row element, else its first rendered child that is not hidden (`run.ts:211`) | Case A-06 |

## Negative-test harness and probes

| ID | Severity | Verdict | Fix | Test |
|---|---|---|---|---|
| DS101A-08 | major | Fixed | Every path resolution, temporary folder, copy and link is checked and stops the run with exit 3. An empty path and `/` are refused before any file operation. Only a folder that the harness made itself is removed (harness, `resolve`, `owned`, `drop`, `fresh`, `copy`) | `test-harness.sh`: 23 checks, with stubs only |
| DS101A-09 | major | Fixed | The output folder must be new or empty, the result is deleted before each run, and one finding must match rule, page and part together (`check-result.mjs`) | `test-harness.sh` |
| DS101A-10 | major | Fixed | A setup error, a crash or a missing result of the old version fails the run; only exit 0 with a readable result counts as "missed" | `test-harness.sh` |
| DS101B-07 | major | Fixed | `focused-qa/slider-plurals.mjs` compares the announced text with the expected Arabic and English forms and exits 1 on a difference | Mutations S1, S2 |
| DS101B-09 | minor | Fixed | Each comparison log starts with commit, git blob and SHA-256 of the old runner, the fixture version and the command | Logs `*.at-*.log` in the new results folder |
| DS101B-10 | minor | Fixed | `focused-qa/bottomsheet-range.mjs` asserts name, value, minimum, maximum and hint of the item count field of BottomSheet, read from the accessibility tree | Mutations B1, B2 |

The old `results/` folder and `focused-qa/slider-plurals.txt` are unchanged history.

## Runs

| Run | Result |
|---|---|
| `npm run typecheck` in `design/ak-default/qa` | Exit 0. `negative.test.ts` is not in `tsconfig.json` (outside the scope of this task) |
| `node negative.test.ts` on this branch | All 38 cases pass on the new runner; the runner of `ce60af7` misses each fault. 36 cases in one run, P2-17b and c added and P2-13b corrected after it; the harness run below repeats all 38. P2-13b: its first fixture was reported by the old runner at 640 px and was counted as missed by mistake; the fixture is new, and any finding of the old runner now fails a comparison |
| New runner on the source of `de34f65`, 34 cards, 4 modes, all densities, `--aria` | 37 findings. 18 were a false finding of the new overlap check (shared border line) and are corrected in `4e07bc6`. 19 are the defects below |
| The same source with `trial-source-fixes.diff`, 8 cards (Table, DataGrid, TypeSpecimen, TemplateAdminDetail, TemplateAppHome, SplitButton, ButtonGroup, Checkbox) | 0 findings |
| Harness with `ak-default-v1.0.0` and `ce60af7` as old versions, on that same tree | `overall=PASS`, exit 0. 38 of 38 audit cases; the runner of `ce60af7` misses 33 of 33 faults (the other 5 cases check that there is no false finding). Evidence: `ai/prep/evidence/ds-1.0.1/negative-tests/results-de34f65-with-qa-9f32d05-runner-555ebb32-fixture-1.0.1-trial/`. The tree is a scratch copy; `lint-cases.ts` and mutation C2 came from `de34f65`, because that branch changed them |
| `test-harness.sh`, `shellcheck` | Pass |

Not run: the full runner over all 112 cards, and any run on the merged branches. The harness must be repeated on the merged source.

**Extra time.** The frozen-column sweep of P2-25 adds about 75 s to a full run (compact and touch, RTL: DataGrid 11 s, DataGridAdvanced 22 s, TemplateAdminList and
TemplateAdminStates 2.4 s each, per density and direction). The other new checks were not timed one by one.

## Order of the merge

History, nothing to do: these steps were completed when round 1 was integrated in `2439862`.

1. Fix the defects below in the source half.
2. Then narrow `accepted.json` again. With `trial-source-fixes.diff` TypeSpecimen measures 417 px and 15 nodes at 320 and 390 px and does not overflow at 640 px: set
   `maxNodes` 15 and `maxWidth` 420 for both, and delete the 640 px entry, because a full run reports an unused entry. It is not done here: on this branch the source is not repaired.
3. Run the harness and the full gate on the merged tree.

## Defects that the stricter checks expose

These are real and open on `de34f65`. None was added to `accepted.json`. They belong to the source half; `trial-source-fixes.diff` in the new results folder is a tried proposal.

| Card | Where | Element | Measured |
|---|---|---|---|
| Table, DataGrid | 320 px, light; default, compact, default RTL | Row checkbox without text, `label.ak-check` (`source/components.css:1391`) | 18 x 24 px, needs 24 x 24 |
| TypeSpecimen | 320 and 390 px; default, compact, touch | Sections `.pair` and `.modes` overflow, not only the accepted specimen rows | Page 565 and 600 px wide; RTL 343 and 396 px |
| TypeSpecimen | 360 px and 390 px; touch and coarse pointer, also RTL | Links "View details" and "عرض التفاصيل" in `.modes` | 3 to 6 overlapping pairs |

On `ce60af7` the new runner also reported links that were too low in DataGrid (21 px), TypeSpecimen (21 px), AssistantChat (22.8 px), Breadcrumbs (21 px) and Footer (16.8 to
22.8 px). The source of `de34f65` has fixed them.
