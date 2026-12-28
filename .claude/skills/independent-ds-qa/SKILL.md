---
name: independent-ds-qa
description: Method for independently QA-ing a design system or UI built on one - reproducible build, checksums, axe in four modes and both directions, keyboard and forced-colors walk, contrast of states, reflow, target size, RTL, bilingual copy, honest docs, and sorting changed screenshots. Use before a design-system release, after component changes, for "audit the UI quality", "design QA", "the screenshots changed, is that a bug". The same requests in Arabic count. Not for writing or fixing UI, not for the finish of a page (ak-luxury-finish), and not for the accessibility of one page of the application (ak-accessibility).
---
# Independent design-system QA

The reviewer is never the writer. Run this method in a fresh context (the `ds-tech-auditor` and `ds-design-auditor` subagents use it) and work in a scratch copy, never in the source tree.

## The design QA (ak-design-qa)

**The full gate runs once for a commit, by the one who joins,** and every auditor gets its results folder and the commit: `tooling/validators/ds-qa-round.sh <folder for the results>`, on committed work. An auditor does not run it again: `head=` in `SUMMARY.txt` names the commit under audit; no result, ask for it. It is worthless once anything under `design/ak-default/`, `tooling/validators/ds-*` or `.nvmrc` has changed, and a `DRAFT-` result is no release evidence. A targeted check (`--only`) is enough to reproduce a finding, sort a changed picture or answer about one card. The gate checks the checksum list, builds a scratch copy twice, installs from the lockfiles, type-checks, runs the whole QA runner and fails on any finding. It installs packages and a browser: look at the free disk space first. Its logs are the evidence for items 1 to 7, as far as the runner measures them: the head of `design/ak-default/qa/run.ts` says what it does not cover (screen reader speech, real devices, 200 % zoom, rings after a delay). Look at those yourself or mark them not checked. A run with `--only` says PARTIAL and passes nothing.

Each item: PASS or FAIL with the path of its evidence.

1. Reproducible build: two builds are the same, and the same as the repository and its checksum list.
2. QA tools only from lockfiles (`npm ci`), the browser from the pinned Playwright version.
3. axe on every card and template in light, dark, hc, hc-dark, right-to-left and left-to-right: zero violations.
4. Every `aria-labelledby`, `aria-describedby`, `aria-controls`, `for` and `href="#…"` resolves.
5. Keyboard walk, also with forced colours: logical order, visible two-tone focus, no trap, Escape closes overlays, focus comes back.
6. Contrast of default, hover, pressed, disabled and focus states in all four modes (text 4.5:1, large and UI 3:1).
7. Reflow at 320, 390 and 640 CSS px: no sideways scroll, nothing cut; targets at least 24 × 24 CSS px.
8. Right-to-left: logical properties only, mirrored icons where they carry direction, numbers, phones and emails safe in mixed text.
9. Copy: Arabic and English both real and as the glossary says, no filler text, hard cases present.
10. Documents agree on versions, counts and statuses; nothing PLANNED is shown as done.

## Changed screenshots (visual-regression-triage)

In `design/ak-default/qa` of the scratch copy, `node run.ts --only <Card> --visual` writes pictures to the folder `visual` beside the runner, and `--compare <folder>` reports each one whose bytes differ from the folder as `visual-change`. That says "changed", not "wrong".

1. The baseline is made before the change, or from the base commit, on the same machine with the same lockfile, and copied out of that folder. A new card has none, and the runner refuses to compare it.
2. Open both pictures of each reported one and name its kind:

| Kind | Sign | Do |
|---|---|---|
| Intended | The task names this change | Accept it, by card name |
| Side effect | A token or shared style moved other cards | A finding that lists every card it moved |
| Unstable | It differs between two runs of the same commit | Find the cause; it is neither a pass nor a defect of this change |
| Defect | Cut, overlapped, lost or unreadable | A finding with both pictures |

3. Never make it green by taking a new baseline, `--aria --update` or a line in `accepted.json`: the owner of the change does that, after the findings are decided.

## Output

Findings table (id, severity blocker|major|minor|nit, file, line, title, evidence, recommendation, testToProve, confidence), the checklist with PASS or FAIL and evidence paths, and the exact commands run. Full logs are evidence; summaries are not.
