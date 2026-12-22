# Triage: AK Default 1.0.1, review round 2, QA runner and negative-test harness

Date: 2026-12-20. Triage and fixes by a Claude subagent on branch `agent/claude/ak-default-1.0.1-fix2-qa`, starting from commit `2439862`.
An independent review of these fixes is still open. Status of every fix: IMPLEMENTED.

| Source | Findings | Fixed | Rejected | Needs the owner |
|---|---|---|---|---|
| Codex, part 2 (P2-QA-01 to P2-QA-10; here with the prefix R2-) | 10 | 10 | 0 | 0 |
| Codex, diff review (DS102B-02 to 11, 13, 14, 15) | 13 | 13 | 0 | 0 |
| Round 2 gate (R2-GATE-01) | 1 | 1 | 0 | 0 |
| **Total** | **24** | **24** | **0** | **0** |

Three pairs are one fix: B-05 with R2-01, B-06 with R2-02, B-08 with R2-07. The source findings of round 2 are in `triage-ak-default-1.0.1-r2-source.md`.

Paths: `run.ts`, `accepted.json` and `negative.test.ts` are in `design/ak-default/qa/`. "Harness" is
`ai/prep/evidence/ds-1.0.1/negative-tests/run-negative-tests.sh`, "self-test" is `test-harness.sh` beside it. A "case" is a case of `negative.test.ts`.
Unless the row says otherwise, the runner of `2439862` misses the case and the new runner reports it.

## Findings

| ID | Severity | Verdict | Fix | Test |
|---|---|---|---|---|
| R2-P2-QA-01 | major | Fixed | One function gives every target its minimum: 48 px in APP, 44 px in a touch context, 24 px elsewhere (`run.ts:230`). One check with this function replaces the two old ones in every pass (`run.ts:260`). Calendar: a day, and its selected cell, may be narrower only if it fills its column, has the full height, is at least 24 px wide and the calendar is narrower than seven targets (`run.ts:286`). Such days are counted in the result | R2-01a to f |
| R2-P2-QA-02 | major | Fixed | The area of a `::before` or `::after` counts only after hit-testing on a grid; boxes are cut by clipping ancestors (`run.ts:237`) | R2-02a to c |
| R2-P2-QA-03 | major | Fixed | Targets are also measured at 1024 and 1280 px with a fine pointer, in each density and right to left (`run.ts:562`), and at 1280 px in dark and both high-contrast modes | R2-03 |
| R2-P2-QA-04 | major | Fixed | One threshold for every focus stop: 20 px at 3:1. A demo that does not reach it on focus must reach it in its demo state (`run.ts:509`) | R2-04 |
| R2-P2-QA-05 | major | Fixed | Only painted text counts (no SVG title, hidden or clipped text), in the colour that is painted. Every shape of an icon is measured and the worst counts (`run.ts:336`). Same class: contrast nodes that axe leaves undecided are measured by the runner, over a background image on pixels (`run.ts:565`, `:315`) | R2-05a to c, R2-12a, b |
| R2-P2-QA-06 | major | Fixed | An observer in the first script of the page records each animation and transition (`run.ts:380`). Dialogs, popovers and details are opened once. SVG animation and smooth scrolling are findings. The settled snapshot stays (`run.ts:388`) | R2-06a to c |
| R2-P2-QA-07 | major | Fixed | Grids are found in the parsed page, and the mandatory grid cards are always swept (`run.ts:593`) | R2-07a, b |
| R2-P2-QA-08 | major | Fixed | The active descendant of a visible owner must exist and be rendered (`run.ts:419`). The cue is checked in every selected mode, not only in light | R2-08a, b |
| R2-P2-QA-09 | major | Fixed | The Arabic panel must be visible, right to left, with Arabic text, the same component instances as the English panel, and Arabic words in them (`run.ts:542`). The four hand-written cards name their Arabic part (`run.ts:540`). Same class: text checks now read the whole body of cards without panels | R2-09a to c, R2-11 |
| R2-P2-QA-10 | major | Fixed | A contrast detail carries the state read from the page. An accepted contrast entry must give that state and the exact two colours of each node, else the run stops with exit 2 (`run.ts:63`). The four ColorRoles entries are narrowed | R2-10a to c. In R2-10a the old runner reports too, but only because the selector text changed |
| DS102B-02 | major | Fixed | The harness compares the real path of each tracked file with its name before anything is written, finds no link in the copy, and resolves each folder again before a delete or a write (harness `:32`, `:40` to `:44`) | Self-test: linked `qa` (two forms), and a link that appears in the copy. Exit 3, the outside folder is unchanged |
| DS102B-03 | major | Fixed | Fixtures and fingerprint are made of `git ls-files` only (harness `:30`, `negative.test.ts:21`). A tracked file with the name of a credential file is refused by name | Self-test: an ignored sentinel with mode 000 is not read, not copied, and the fingerprint stays the same |
| DS102B-04 | major | Fixed | The finding is right: round 1 made this check weaker. 3:1 is back for checked, pressed and selected, also in a disabled control; 1.1:1 is only for the disabled state itself (`run.ts:459`) | B2-04 |
| DS102B-05 | major | Fixed | With R2-01: native buttons and `role=button` have the 48 px minimum | B2-05a, b |
| DS102B-06 | major | Fixed | With R2-02 | B2-06a, b |
| DS102B-07 | major | Fixed | The exception holds only for two neighbouring `.ak-btn` in `.ak-btngroup` or `.ak-splitbtn`, only as wide as both visible borders, and never for a grown hit area (`run.ts:283`) | B2-07; P2-17b stays clean, P2-17c stays a finding |
| DS102B-08 | major | Fixed | With R2-07. Coverage is counted per grid and per panel (`run.ts:600`) | B2-08a (each density and direction), B2-08b (only the Arabic grid is broken) |
| DS102B-09 | major | Fixed | A hover ratio counts only while the control matches `:hover`. A pressed ratio counts only when the press landed in the control and it matches `:active`; else `state-not-measured` (`run.ts:365`, `:369`) | B2-09 |
| DS102B-10 | major | Fixed | The results folder is deleted after the setup; a result needs a page count and a findings list (`negative.test.ts:146`) | Self-test with a stub runner: no result, no page and no list each fail |
| DS102B-11 | major | Fixed | A baseline that is the same file on disk (device and inode) as any output image is refused, under any name (`run.ts:91`). Outputs are written to a new file and renamed (`run.ts:86`) | B2-11a, b (b also compares the bytes) |
| DS102B-13 | minor | Fixed | Spaces between elements belong to the label; label and title are compared with the same white space (`run.ts:190`) | B2-13a, b |
| DS102B-14 | minor | Fixed | Both probes ask the browser whether the text is visible, with opacity and all ancestors, and they load the component CSS first (`focused-qa/*.mjs`). Without that CSS, which a card does not link, a value hidden by the CSS passed | Mutations S3 and B3: each probe fails for Arabic and English. The harness now also asks for the expected line |
| DS102B-15 | nit | Fixed | One sentence in `triage-ak-default-1.0.1-r1-qa.md` says that the merge steps are done | None |
| R2-GATE-01 | gate FAIL | Fixed | The gate on `2439862` failed only with `accepted-unused`, four times, all SwipeActions. The entries are unused because the card is no longer clipped: round 1 gave the row `box-sizing: border-box` (DA-14); before, its padding made it wider than its list. The check did not lose its sight: its code is the same in `ce60af7` and `2439862`, and it reports again when the old width is put back (below). Exactly these four entries are removed; no document names them as accepted. A probe found an older gap of the same class: text that sticks out at the start of a clipping box was never seen, because `scrollWidth` counts only the end. The check now compares the place of the text too (`run.ts:162`) | R2-G1a (old width back: the runner of `2439862` let it pass, because the four entries accepted it), R2-G1b (the name cut at the start) |

`negative.test.ts` is now in the typecheck (`qa/tsconfig.json`).

### Output for R2-GATE-01

SwipeActions of `2439862`, light, default density, no accepted entry for the card (`swipe-probe.log` in the results folder):

| Card | Runner of `2439862` | New runner |
|---|---|---|
| As it is | 0 findings | 0 findings |
| Width of 1.0.0 put back | `clipped-content` at 320, 390 and 640 px in both directions, `text-spacing-clipped` at 1280 px, 4 nodes each | The same, and `app-control-size` |
| Open row without its start padding | 0 findings | `clipped-content` in the same 6 places and `text-spacing-clipped`, 2 nodes each |

## Stored mutations

All 30 patches apply to `34db063`. Four no longer reached the runner or the probe, because the build gates of round 2 stop them first: N3 (`[dir]` on an ancestor), N4, S3 and B3 (an inline style attribute).
They are written again with the same fault in the CSS. N4 now names its element `tag stray`. The pattern of S1 allows `set 1` or `set 3`, because the mutation breaks another plural form in each language and the harness now asks for both.
On `ee47f8c` every mutation failed, because that commit did not build (`platforms/angular/src/lib/ak-button.ts:28`, the word "event" in a comment); `34db063` repaired it.

## Comparison with the thresholds of `ce60af7`

Every numeric limit and every filter of the two runners was read side by side. DS102B-04 was the only lower threshold, and it is restored.

| Check | `ce60af7` | Now | Result |
|---|---|---|---|
| Text in hover and pressed states | 4.5, large text 3, rounded to 2 decimals before the comparison | Same limits, not rounded | Stricter |
| Icons in hover and pressed states | 3, first shape of the first icon, rounded | 3, every shape | Stricter |
| SVG text | 4.5, from 24 px 3 | Same | Same limit. Opacity is applied once; the old code applied it twice (P2-19b) |
| Control border | 3 | 3 | Same limit, judged with the control's own background |
| Focus | 20 px at 3:1; a demo passed with any changed pixel | 20 px at 3:1 for all | Stricter |
| Active descendant | 20 px at 3:1; light, RTL, forced colours | Same; every mode | Stricter |
| State cue, forced colours: checked, pressed, selected | 20 px at 3:1 | 20 px at 3:1 | Same (1.1 in a disabled control in `2439862`, restored) |
| State cue, forced colours: disabled | 20 px at 1.1:1, only if no other state was set | 20 px at 1.1:1, always | Stricter |
| Target, fine pointer | 24 px, spacing exception, only at 320 px | 24 px (0.001 px for rounding), no spacing exception, five widths | Stricter |
| Target, touch | 44 px less 0.5, read from the CSS under test | 44 px less 0.5, fixed in the runner | Stricter, except the calendar day (below) |
| Target, APP | 48 px less 0.5 for some classes and fields | 48 px less 0.5 for every target | Stricter |
| Overlap | More than 0.5 px, only if a hit area was grown | More than 0.5 px, all pairs | Stricter. The shared border of plain buttons in a joined control is exempt |
| Overflow, clipping, containment | 1 px | 1 px | Same limit, more elements, and the start side of a clipping box |
| Frozen column | Overlap over 1 px, 320 to 800 px in steps of 10 | Same, plus coverage per grid | Stricter |
| Reduced motion | Same list of allowed properties, settled page | Same list, from the first frame | Stricter |
| Stable screenshot, focus walk | 8 captures; cap of 2000 stops | Same, plus trap and missed stops | Stricter |
| Sampled controls | First 40 and one per variant | Same; a control that cannot be measured is a finding | Stricter |
| Accepted findings | 16 entries | 11 entries; none added, no limit raised | Stricter |

Three filters accept something that `ce60af7` could report. None is a threshold:

1. A calendar day in a calendar too narrow for seven targets: the documented exception of R2-01.
2. An element that cannot take a pointer (`pointer-events: none`, `visibility: hidden`, `inert`) is not a target. The old touch check had the same filter, the old 24 px check did not.
3. A hit-tested `::before` or `::after` area also counts for the 24 px minimum. The old 24 px check read only the box, but accepted any small box with space around it.

## Defects that the stricter checks expose

Measured on `34db063` of `agent/claude/ak-default-1.0.1` with the new runner. None was added to `accepted.json`. They belong to the source half.

| Card | Mode | Finding |
|---|---|---|
| ColorRoles | 320 and 390 px, every density, default also right to left (8 findings) | `content-escapes`: `escapes mode: overline` |
| DataViz | The same 8 places | `text-clipped`: `text overflows its box: SPAN` (the labels at the ends of the scale) |
| TypeSpecimen | The same 8 places | `content-escapes`: `escapes col: marker` |
| SplitButton (secondary) | hc and hc-dark, 1280 px (2 findings) | `target-overlap`: "Download invoice" / "Other download formats", Arabic and English. The menu button has a border of 1 px but a margin of -2 px, so it covers 1 px more than the shared line |
| TemplateAdminDetail | hc and hc-dark, 1280 px (2 findings) | `target-overlap`: "Change reviewer" / "More actions", the same cause |

`trial-source-fixes-r2.diff` in the results folder is a tried proposal for all of them: with it, the runner had no finding on these cards. It also makes the two `horizontal-scroll` entries of ColorRoles and TypeSpecimen per width unnecessary. It is not applied.

Fixed by the source half in the meantime, seen on `2439862`: slider thumbs of 20 x 20 px with a fine pointer, and calendar days 38 px high at 320 px with touch density.

**After the merge (orchestrator, 2026-12-20).** The proposal is applied on `agent/claude/ak-default-1.0.1`, and the four `horizontal-scroll` entries of ColorRoles and TypeSpecimen are removed from `accepted.json` (11 to 7 entries). Every check with `--aria` on ColorRoles, DataViz, TypeSpecimen, SplitButton, TemplateAdminDetail and Cover: 0 findings, no unused entry (`ai/prep/evidence/ds-1.0.1/r2-merge/`).

### Calendar days: one exception waits for the owner

The runner has the exception built in, and counts the days in its result (`calendar days at full column width (narrow calendar)`). It is not hidden, but it is also not yet a decision of the owner.
Without the exception the runner reports, on the merged source, one finding for each of the two cards, only at 320 px with touch density:

- DatePicker, `touch-target-size`, 64 nodes: `button.ak-cal__day "..." 38.2x44` (the fifth column 38.3x44).
- DateRangePicker, `touch-target-size`, 66 nodes: the same, and `td "10" 38.2x44` for the cell of a selected day.

The cards show 38.2 px, not the 40.8 px of the documents: the preview panel has its own margin, and the cards are Web, so the height is 44 px. If the owner wants accepted entries instead of the built-in rule, this is
the narrow form, one per card (64 and 66 nodes, `td "\\d+"` added for DateRangePicker):
`{ "rule": "touch-target-size", "page": "DatePicker", "mode": "320px", "maxNodes": 64, "detail": "^button\\.ak-cal__day \"[^\"]+\" 38\\.[23]x44( \\| button\\.ak-cal__day \"[^\"]+\" 38\\.[23]x44)*$", "reason": "..." }`

A document of the source half still has the old names: `governance/qa-report.md` (table of rules, `touch-target-overlap`) describes the passes of 1.0.0. The rule is now `target-overlap`.

## Runs

| Run | Result |
|---|---|
| `npm run typecheck` in `qa/` | Pass |
| Harness self-test (stubs only) | `HARNESS SELF-TEST OK`, 34 lines PASS, exit 0 |
| Harness on `34db063` with the QA files of `fa8229b`, references `ak-default-v1.0.0`, `ce60af7`, `2439862` | `overall=PASS`, exit 0: 30 of 30 mutations, 308 lint cases, 85 cases of the runner. The runner of `ce60af7` misses 33 faults, the runner of `2439862` misses 37 faults |
| New runner on `34db063`, 52 cards (all cards changed since `2439862`, SwipeActions, both calendars, the pickers, the avatars), every check, `--aria` | 28 findings, all in the table above; 378 s in 7 parallel parts |
| New runner on `34db063`, all 112 cards, without focus walk, hover and pressed states, state cues and frozen columns | The same 28 findings; 357 s in 7 parallel parts |
| SwipeActions alone, every check, `--aria`, on `34db063` | 0 findings |

Evidence: `ai/prep/evidence/ds-1.0.1/negative-tests/results-34db063-with-qa-fa8229b-runner-93850841-fixture-1.0.1/`. The tree was a scratch copy of the merged source with the QA files on top.

**Extra time.** Measured with timers on 14 cards with the runner of `527d0d1`: the target sizes at 1024 and 1280 px take 3.7 s, the active descendant in three more modes 2.5 s and the target sizes in three more modes 0.2 s, together 6.3 s of 469 s (1.4 %). That is about 0.5 s per card, so about 50 s for 112 cards (calculated, not measured). The contrast of nodes that axe leaves undecided was not timed alone.

Not run: the full gate (all cards, every check), `--visual` on real cards, and any run on merged branches. `SHA256SUMS` was not written again. The harness must run again on the merged tree.

## Known limits of the runner

- The older check for cut text (`text-clipped`) still measures a fixed element inside a text box as part of that box. It can report too much, never too little. No card has this.
- A control without text or icon (a switch, a spin button, a plain field) has no hover or pressed ratio. This was so before, and is now stated in the header of `run.ts`.
- At 320, 390 and 640 px only the light mode is measured.
- Clipping by `clip-path`, and layers of another element over a plain box, are not part of the size of a target; the hover check reports a covered control.
