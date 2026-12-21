# Triage: AK Default 1.0.1, review round 3, product part

Date: 2026-12-20. Triage and fixes by a Claude subagent, starting from commit `a5e0757`. A second model reviewed the fixes (last section), and the final review of 2026-12-22 read the whole change (`triage-ak-default-1.0.1-final.md`).
Status of every fix: IMPLEMENTED. Scope: CSS, cards, exports and documents. Build gates, QA runner, tools and `platforms/` are not in this file.

| Source | Findings | Fixed | Rejected | Needs the owner |
|---|---|---|---|---|
| Codex, CSS and cards (P2-CSS-01 to 05, P2-QA-01, R3-A07, R3-A12) | 8 | 8 | 0 | 0 |
| Codex, exports and documents (P21-01 to 04, 17 to 20) | 8 | 8 | 0 | 0 (P21-18: one question) |
| Design audit (DA3-1 to DA3-5) | 5 | 5 | 0 | 0 |
| Technical audit (TA3-2) | 1 | 1 | 0 | 0 |
| Found by the agent of the platform kits (R3-N2) | 1 | 1 | 0 | 0 |

Paths are relative to `design/ak-default/`. "css" is `source/components.css`. Proof scripts and their logs on `a5e0757` (before) and on the fixed
folder (after) are in `ai/prep/evidence/ds-1.0.1/r3-source/`; every proof named here fails before and passes after.

## CSS and cards

| ID | Severity | Verdict | Fix | Proof (`css-proof-r3`, unless named) |
|---|---|---|---|---|
| P2-CSS-01 | blocker | Fixed. Worse than reported: light and dark fail too, and a ButtonGroup on both bars | Pressed ghost controls on BulkActionsBar and Banner take the text colour of their fill (css:674-675, css:814) | Before 1:1 to 1.24:1 at rest, after at least 4.5:1, four modes |
| P2-CSS-02 | blocker | Fixed | Forced colours: pressed and disabled is filled with `GrayText` (css:1502-1504) | Pixels that differ from disabled only at 3:1: before 0, after at least 20; light and dark palettes, both ways to disable |
| P2-CSS-03 | blocker | Fixed | The buttons do not shrink, the number does; the stepper stays inside its container (css:330-332) | 144 px APP row, both directions: buttons before 35 px, after 49 x 48 px, reachable |
| P2-CSS-04 | blocker | Fixed; the same fault was in the side panel and the drawer | The surface scrolls as a whole and its body has a minimum height (css:179, 185, 440, 443, 879, 884) | 320 x 180 px, Arabic and English: before, texts and actions out of reach; after, none. Control: a dialog on a normal screen has the same height |
| P2-CSS-05 | minor | Fixed | Only a checkbox has the mixed look, also in forced colours (css:141-142, 1493, 1506) | A radio looks the same before and after another one is chosen, four modes and forced colours |
| R3-N2 | not rated | Fixed. Confirmed in all four modes and, for the parts below, in forced colours | The existing disabled rules also match `:disabled`, and `.ak-control` matches a disabled field inside it (css:109-111 and each rule with `aria-disabled`). `:has()` was needed before, so the minimum browsers stay. A native disabled field does not need `data-disabled` | 155 cases: variants, hover, pressed, toggles, switches, fields, BulkActionsBar, Banner (also warning), CtaBand. Before: all 155 differ from the marked look, with the attribute and with a fieldset. After: 0. The hash of the marked look is the same before and after in the four modes (in forced colours it changes by P2-CSS-02) |
| P2-QA-01 | major | Fixed, nothing is accepted any more | The disabled text colour is a swatch with a readable label; the disabled button is a real disabled control (`components/ColorRoles/preview.html:18`, `:60`, `:69`). The four entries of ColorRoles are removed from `qa/accepted.json` (7 to 3) | axe on ColorRoles without any exception: before 4 nodes in each mode, after 0 |
| R3-A07 | major | Fixed | An avatar covers a sixteenth of its neighbour (css:641) | `avatar-overlap-r3`, now with "MW" judged: before 16 of 32 cut (gap -0.9 to -0.7 px), after 0 (gap at least 0.6 px) |
| R3-A12 | minor | Fixed | One grid per language (`components/TypeSpecimen/preview.html:21`, `:70-71`) | 81 widths from 320 to 1920 px: before mixed rows from 680 to 880 px, after none |
| DA3-1 | major | Fixed | `break-word` only on the rows, fluid Web sizes below 768 px, prices do not wrap (`components/TypeSpecimen/preview.html:11-12`, `:27`, `:117`). The English price has its sign in front, as in the line above the table | Split words and prices at 320, 360, 390, 768 and 1280 px: before 2 to 9, after none |
| DA3-2 | minor | Fixed | Below 400 px the open row hides the avatar and an action is 66 px wide; the second line does not wrap (css:1168-1169) | 320 px: the first word with its ellipsis needs 86 px; room before 42 px, after 104 px; actions at least 48 px |
| DA3-3 | minor | Fixed. Avatar ("+3") had the same fault | Signed numbers are isolated (`components/DataViz/preview.html:40`, `source/previews/Avatar.html.tpl:11`) | All 112 cards: signs on the wrong side before in 2 cards, after in none |
| DA3-4 | nit | Fixed | English lines in the Arabic column are isolated (`components/ColorRoles/preview.html:89`) | The full stop is to the right of the last letter |
| DA3-5 | nit | Fixed. The report also names `exports/locale/format.ts`; that file has no Hijri line, so nothing changes there | No-break spaces in the Hijri date (`source/build.ts:329-330`) | 320, 360 and 390 px, both languages: one line |

## Exports and generated files

| ID | Severity | Verdict | Fix | Proof |
|---|---|---|---|---|
| P21-01 | blocker | Fixed | New file `exports/ak-default-fallback.css`, the whole system without `light-dark()` (`source/build.ts:541-558`); README and migration name it. An added file, nothing is removed | Admin with hc and reduced motion: 32 px, 2 px, 0 ms. Equal to `exports/ak-default.css` for 133 tokens, the Admin density and the Arabic type in 32 combinations of OS colour, OS contrast, platform and theme |
| P21-02 | blocker | Fixed | A light or dark area inside high contrast resets the width of control borders (`source/build.ts:163-164`; narrowed by F2) | Preview CSS, light or dark inside high contrast: before 2 px, after 1 px |
| P21-03 | blocker | Fixed | An area declares its colours, component aliases and shadows again where the mode around it gives other values (`source/build.ts:503-535`; narrowed by F2) | 16 pairs of outer and inner mode, 133 tokens, three style sheets: before up to 131 wrong values, after 0 |
| P21-04 | blocker | Fixed | Tags in guideline texts and tables become code spans (`source/build.ts:409-437`) | `docs-proof-r3`: live tags before in 37 files, after in none |
| P21-17 | minor | Fixed | The layer comes from the definition of the token, not from its name (`source/build.ts:721-726`). Six rows change: `size-control-*`, `size-dialog-*` | `docs-proof-r3` |

## Documents

| ID | Severity | Verdict | Fix | Proof (`docs-proof-r3`) |
|---|---|---|---|---|
| P21-18 | minor | Documented; see the question | Rows in *Deprecations* and in `governance/migration.md`; the texts that said "nothing is renamed" name the QA rule | Rows found in both files |
| P21-19 | minor | Fixed, in two more guidelines than reported | Textarea, Tooltip, StatusTag, Table, DataGrid (`source/docs.ts:91`, `:152`, `:173`, `:180`, `:381`, `:385`) | No guideline names a build batch or a missing component |
| P21-20 | nit | Fixed | The old request to an agent is replaced by a description that names the release tag (`governance/qa-report.md` section 6) | The block is gone |
| TA3-2 | nit | Fixed | Migration row for the divider of a secondary SplitButton | Row found |

## Question for the owner (P21-18)

**Answered on 2026-12-22: option 1, one exception (PD-040).**

The QA rule `touch-target-overlap` has the new name `target-overlap` without an alias. The versioning rule says that an old name stays for one minor version.

1. **Allow this one exception (recommended).** It is the name of a check, not a token, class or attribute. An old entry in a copied `qa/accepted.json` is reported as unused, so nothing is accepted by mistake.
2. Read the old name as an alias in `qa/run.ts` until 1.1.0. This changes the QA runner, so it was not done here.

## Gate changes that follow from these fixes (not made here)

Some cases of `qa/negative.test.ts` use the old text of two cards. They need new fixtures before the next run of the harness; this is read from the code, the harness was not run.

| Case | Why | Proposal |
|---|---|---|
| P2-12 | It expects 4 nodes; three of them were the accepted samples | Expect `/^1 node.*Pay now/` |
| R2-10a | It looks for `<span class="btn b-dis">Disabled</span>`, which is now a button | Replace `disabled>Disabled<` by `style="color: #a39d98">Disabled<` (an enabled control with the same colour) |
| R2-10b | axe leaves out a control that is really disabled | Use the same rule on `.t3`, or on a `span` added by the case |
| R2-10c | `qa/accepted.json` has no contrast entry left to change | Let the case add its own entry with a pattern in place of a colour |
| P2-13b | It expects a width above 735 px. Measured: 449 px, on `a5e0757` as well, so this is older than these fixes | Lower the limit to 400 px |

**After the merge with the platform fixes (orchestrator, 2026-12-20).** The five cases are updated in `qa/negative.test.ts`; `qa/run.ts` is not changed. P2-13b failed in
the full harness run on `a5e0757`: the runner reported the fault, but the case still expected the old width. All five pass with the current runner, and the runner of the
version that each case names still misses them (R2-10a: it reports other findings, as before). R2-10b now expects `undecided-contrast`, because axe leaves this text to the runner.

Also for the gate: the media-query grammar of the build knows no height, so a rule for low screens (P2-CSS-04) cannot use one; the fix does not need it.

## Second-model review

An independent review of these fixes gave 7 points. All are confirmed and fixed. "Before" is commit `ac95c69`. Proof: `review2-proof.mjs` (30 of 65 checks fail before, 0 after)
and, for F4, `review2-negative.log`.

| ID | Severity | Verdict | Fix | Proof |
|---|---|---|---|---|
| F1 | major | Fixed | The native branch of every disabled rule leaves out `aria-busy="true"` (css, each rule with `:disabled:where(...)`). In forced colours the browser itself greys a disabled button, so one rule gives a busy one its text colour back (css:1501); on `a5e0757` it was grey there | 128 cases (variants, hover, pressed, toggles, switches, on the page and on three bars), `disabled` and fieldset, four modes and forced colours: before 128 do not look busy, after 0. `aria-disabled="true"` with busy: no change since `a5e0757`, apart from P2-CSS-01 and P2-CSS-02 |
| F2 | major | Fixed | An area states its values again only where it must (`source/build.ts:150-164`, `:503-535`): light or dark inside high contrast, explicit or from the system setting; shadows of light inside dark; component tokens of high contrast inside another mode. The last two are needed too: without them P21-03 comes back | Four overrides on `:root`, 32 pairs of page and area: what arrived on `a5e0757` arrives, except the cases of the migration row. Shadow of a brand in a light and a dark area as on `a5e0757`. No wrong value in 64 chains of three modes and 32 areas under the system settings, both export files |
| F3 | minor | Fixed | A control looks disabled only when no field in it is enabled (css:111), also its border in forced colours | Phone control, each field alone and both, four modes and forced colours |
| F4 | minor | Fixed | Two cases in `qa/negative.test.ts`. P2-12a: an accepted entry that names its node is valid and accepts it. P2-12b: another label with the same colours in the same place, count still 1, is a finding. `qa/run.ts` is not changed | The current runner passes both; the runner and accepted list of `4538c27` miss P2-12b |
| F5 | minor | Fixed | The rule for the second line is inside the media query (css:1169) | 399 px: `nowrap`; 400 and 600 px: `normal` |
| F6 | nit | Claim narrowed | `min-inline-size: 0` has a side effect: in a 144 px flex row with a long text the stepper shrinks to 48 px and cuts its buttons. The migration row now names the exception and the grid column to use | Block and grid with `minmax(0, 1fr)`: 144 px; the side effect is measured in the log |
| F7 | nit | Fixed | The browser row says what the fallback file replaces and what nothing replaces (`governance/migration.md`) | Text check |

## Seen, not changed

- `.ak-control__action` has no disabled look of its own outside forced colours, marked or native.
- `.ak-page` is made for links; a native `<button class="ak-page">` keeps the border and fill of the browser.
- An element inside the page with `data-ak-platform="web"` and no `data-theme` becomes light in a dark page with `exports/ak-default.css`. The fallback file keeps the mode of the page there. Put `data-ak-platform` on `<html>`.
