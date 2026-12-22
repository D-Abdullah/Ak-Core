# Third review of the fixes of AK Default 1.0.1: evidence

2026-12-22, Node 24.23.0, Chromium 153. "Red" is the check on the state or with the proof of commit `0f5f0b1` (LR-04: `66339d7`), "green" is the same check on this state. The full gate (`ds-qa-round.sh`) and the negative harness
have not run on this state; the final gate is pending.

| Item | Finding | Red | Green |
|---|---|---|---|
| 1 | RC101-R3-01, LR-03: product dialogs in the CDK | `angular-red.log`, lines RC101-R3-01 | `angular-green.log`, the same lines, and all checks of the confirm dialog (PRB-DS-265) |
| 2 | RC101-R3-02 to 04, LR-01, LR-02: menus, popovers and the other surfaces go back to `66339d7` | `compare-red.log` | `compare-green.log` |
| 5 | RC101-R3-05: tab stop of a drawer body; RC101-R3-06: where `hidden` goes | `behaviour-red-0f5f0b1.log` | `behaviour-green.log` |
| 5 | RC101-R3-07: hydration proof; RC101-R3-09: Expo proof, both on a broken kit | `proofs-red.log` | `proofs-green.log` |
| 5 | RC101-R3-08: gate summary | `records-gate-red.log` | `records-gate-green.log` |
| 5 | LR-04: focus ring in right-to-left, scrollbar on the left, which is inline-end there | `behaviour-red-66339d7.log`, lines LR-04; `behaviour-red-inset-ring.log`: with a ring that the scrollbar covers, the left side has 0% or 1% of its ring in right-to-left | `behaviour-green.log`, lines LR-04 |
| 4, 5 | PRB-DS-265 and 266, RC101-R3-10, LR-05: records | `records-red.log` | `records.log` |

## The comparison of item 2

`compare-surfaces.mjs` compares this tree with `66339d7` and with the tag `ak-default-v1.0.0`, with the same markup.

- **Rules.** Against `66339d7`, `exports/ak-components.css` differs in six rules only: the focus ring of the three dialog bodies (round 2, new), the three rules of the swipe count (round 2, in place of three) and the two rules of
  `.ak-dialog--confirm` (new). All rules for menu, popover, calendar popover, listbox, filter panel, sheet, action sheet, command palette and dialog have the same text and order. `exports/ak-default.css` is the same file.
- **Computed styles and places.** Menu, popover, calendar popover, listbox, filter panel (also with its one class), sheet, action sheet, command palette and dialog, opened as a popover, beside a trigger or as a modal dialog, with
  the trigger at the top and at the bottom, usual and long text, ltr and rtl, at 320 × 640, 768 × 1024, 1280 × 800 and 320 × 256 px. No value differs from `66339d7`, and none from 1.0.0 where `66339d7` had none.
- **Product dialog in the real CDK**, `.ak-dialog` on its host: a pane of 320 px, the width of the CDK, a global and a connected position strategy, and no settings. The same result, and the dialog stands in its pane.
- `66339d7` itself differs from 1.0.0 in a few properties of these surfaces, by other fixes of 1.0.1. The end of `compare-green.log` lists them.

## Test cases that were removed

52 cases of `design/ak-default/qa/behaviour.test.ts`, block PRB-DS-265. They asserted the behaviour that is taken back; all 52 fail on this tree (`known-issue.log`, which is the suite of `0f5f0b1` on this tree; its 53rd failure is the
old wording of the MobileDrawer text, item RC101-R3-05). They are the known issue PRB-DS-266.

| Cases, each in `ar` and `en`, at 320 × 256 | Number |
|---|---|
| `usual text size` and `200% text size`: `.ak-sheet`, `.ak-actionsheet`, `.ak-popover`, `.ak-filterpanel`, `.ak-menu`, `.ak-listbox` "as a popover: all of it can be reached" | 24 |
| `usual text size` and `200% text size`: `.ak-menu`, `.ak-listbox`, `.ak-calpop` "as a popover beside its trigger: all of it can be reached" | 12 |
| "a browser without anchor positioning": `.ak-popover`, `.ak-filterpanel`, `.ak-menu`, `.ak-listbox`, `.ak-calpop` "as a popover: all of it can be reached" | 10 |
| "long `.ak-popover` as a popover" and "long `.ak-sheet` as a popover: the keyboard reaches the last line" | 4 |
| `200% text size`: `.ak-palette` "as a modal dialog: all of it can be reached" | 2 |

## Limits of these results

- Chromium 153 only. Not run: Firefox, Safari, real older browsers, devices, screen readers.
- The comparison covers the light mode without forced colours, and no hover or focus state. The rules are compared for all of them.
- `ssr.log` keeps the two limits of Angular 22.3.2 from round 2, now only for links with an early pointer click.
- `compare-red.log` is not complete: in both of its two runs a page of part C (CDK) did not load within 30 s on the busy machine, and the script ended. Parts A and B are complete, and every case of part C that ran fails.
  `compare-green.log` is complete (974 checks).
- `records-red.log` runs on a copy of `0f5f0b1` outside git, so its first failure (the texts of PD-104 and PD-096) comes from the copy and not from the records.
- PD-113 is not in `ai/prep/DECISIONS.md` of this branch or of commit `5fda503`. `records-check.mjs` prints a note, and fails if PD-104 is there and PD-113 is not.

## Other checks

| Log | Check |
|---|---|
| `build-twice.log`, `checksums-check.log` | Two builds, the same bytes; `ds-checksums.sh --check` |
| `typecheck-qa.log`, `typecheck-angular.log`, `typecheck-expo.log` | Types; Expo in a copy with its packages |
| `ssr.log`, `expo.log`, `css-proof.log` | The other proofs of the platform kits and of the final review |
| `lint-cases.log`, `validators.log`, `mutations-apply.log` | Lint cases, tests of the validators, dry run of the patches of the negative harness |
| `references.log`, `secrets.log` | Reference check without the two installed `node_modules` folders; secret scan of the tree and of the commits since `origin/main` |
| `runner-changed-cards.log` | `npm run qa` in a copy: the 17 cards whose CSS changed against `66339d7` or `0f5f0b1`, then the behaviour suite |
