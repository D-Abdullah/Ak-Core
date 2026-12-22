# Fourth review of the fixes of AK Default 1.0.1: evidence

2026-12-22, Node 24.23.0, Chromium 153. "Red" is the check of commit `b34341d`, or a check on a broken input; "green" is the check of this commit. The answers change texts, tests and proofs only: no CSS and no kit code. The full gate
(`ds-qa-round.sh`) and the negative harness have not run on this state; the final gate is pending.

| Finding | Red | Green |
|---|---|---|
| RC101-R4-06, R4-01, R4-02: the known limit in full. RC101-R4-07: the limit of Angular. R4-03: PD-113 and PD-115 | `records-red.log`: the records of `b34341d`. `records-gate-red.log`: records with one part removed | `records.log`, `records-gate-green.log`; the measures are in `low-screen.log` |
| RC101-R4-08: the side of the scrollbar | None, wording only | `behaviour-green.log`, lines LR-04. The test measures the scrollbar on the left |
| RC101-R4-01: the command palette at 200% text size | `behaviour-red-palette.log`: a palette of at least 16rem fails. `behaviour-old-palette.log`: the test of `b34341d` does not see it | `behaviour-green.log` |
| RC101-R4-02: header and end of the gate summary | `records-gate-red.log` | `records-gate-green.log` |
| RC101-R4-03: the text of PD-113, and PD-115 | `records-gate-red.log` | `records-gate-green.log`; `records-merged.log`: with the real decision log of commit `5d763bd` |
| RC101-R4-04: formatted text in the Expo proof | `proofs-red.log`: the old proof passes a hint with a prefix and one line | `proofs-green.log`, `expo.log` |
| RC101-R4-05: `@import` lines in the comparison | `compare-red-import.log`: a token file with an `@import` in front fails. `compare-old-import.log`: the script of `b34341d` does not see it | `compare-green.log` |

## What the restored palette test found

At 320 × 256 px and 200% text size, in Arabic, the last key hint below the result list of the command palette ("Esc") is cut off: it is at 221 to 267 px, and the palette ends at 225 px. 1.0.0 and `66339d7` have the same values
(`low-screen.log`). It is now part of PRB-DS-266 and of the three texts. The test leaves out only the result list and, in Arabic, this hint. PD-115 was written before and does not name it.

## Limits of these results

- Chromium 153 only. Not run: Firefox, Safari, devices, screen readers.
- `low-screen.log` prints measures and has no pass or failure. The calendar is measured as the browser centres it, with `margin: 0`, and anchored to its trigger: in the last two its start is in reach and its last row is not.
- The exports have no `@import` line today, so RC101-R4-05 changed no result of the comparison. The browser copy in parts B and C is still without such lines.
- `records-red.log` runs on a copy of `b34341d` outside git, so its first failure (the texts of PD-104 and PD-096) comes from the copy and not from the records.
- PD-113 and PD-115 are not in `ai/prep/DECISIONS.md` of this branch. `records-check.mjs` prints a note until their pull request is merged, and checks their text after that.

## Other checks

| Log | Check |
|---|---|
| `build-twice.log`, `checksums-check.log` | Two builds, the same bytes; `ds-checksums.sh --check` |
| `typecheck-qa.log`, `typecheck-angular.log`, `typecheck-expo.log` | Types; Expo in a copy with its packages |
| `proofs-r3.log` | The two proofs of round 3 with the changed Expo proof |
| `lint-cases.log`, `validators.log`, `mutations-apply.log` | Lint cases, tests of the validators, dry run of the patches of the negative harness |
| `references.log`, `secrets.log` | Reference check without the two installed `node_modules` folders; secret scan of the tree and of the commits since `origin/main` |
| `no-css-no-kit-code.log` | What changed in `design/ak-default/` against `b34341d`, and that nothing did in CSS, exports, model, components and kit sources |
