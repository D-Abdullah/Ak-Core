Round 3: all five round-2 findings are closed, and I found two new nits (TA3-1, TA3-2) and no regression or weakened check. Nothing at minor or above is open. The two nits still count against the zero-open-findings bar (PD-031).

I worked from a `git archive` of HEAD a5e0757 in `<scratch>/r3-ta`, plus probes in `…/scratchpad/r3-ta-probes` and logs in `…/scratchpad/r3-logs`. I wrote nothing in the tree and ran neither the full gate nor the negative tests.

## 1. Round-2 findings

| ID | Status | Evidence |
|---|---|---|
| TA2-1, migration intro | Closed | `governance/migration.md:174` now says no API is removed or renamed and some behaviours change (see the rows with an action). It also says a CSS-and-tokens-only product "can usually upgrade without a code change", while a product that copied the kits checks its kit's rows. A repo-wide grep for the old claim finds nothing outside the evidence and review folders. |
| TA2-2, frozen-grid `[dir="rtl"]` rule | Closed | `source/components.css:1240` now uses `.ak-grid:dir(rtl)[data-frozen="2"] :is(th, td):first-child`. I rebuilt in my folder and reran the 640 px probe. A grid with `dir="rtl"` on the table now has `+1px`, and an ltr grid inside rtl ancestors has `-1px`. The system CSS has no `[dir="rtl"]` left. The new lint (`checks.ts:396-398`) flags `[dir]` on an ancestor in 8 of 8 probe shapes. It does not flag `:dir(rtl)` or `.x[dir="rtl"]` on the element itself. |
| TA2-3, Expo border width | Closed | The fix reverses the earlier change. `theme.tsx` keeps `borderWidth` with its 1.0.0 type and values, and adds `controlBorderWidth(theme)`. Migration row 203 matches the code. |
| TA2-4, stale comments | Closed | The `:dir(rtl)` wording is now in the breadcrumb and keyframe comments. |
| TA2-5, browser floor | Closed | Migration row 197 and README line 94 give minimum versions and cite MDN BCD 8.1.14. I checked them against what I know, not against the cited file: `:dir()` is Chrome 120, Firefox 49 and Safari 16.4; `light-dark()` and popovers are as stated. `components.css` has no new higher-floor feature, since `field-sizing` and `anchor-name` degrade silently. |

## 2. Regressions and weakened checks in 02fd03e..HEAD

I found none.

- **Build and exports:** the build reproduces the committed tree byte for byte (`diff -r` against the tree, which differs only by the tree's own `node_modules`). `ds-checksums.sh --check` gives `SHA256SUMS OK: 538 files` after a `git add` in my copy. `tsc` for `qa` and the Angular and Expo typechecks pass (Node 24.16.0). `git diff 2439862 02fd03e -- design` is empty, so the rebase map is true.
- **`qa/accepted.json`:** 15 entries became 7: 4 SwipeActions, 2 ColorRoles `horizontal-scroll` and 2 TypeSpecimen entries are gone, which matches `qa-report.md:638` and the governance text. The remaining ColorRoles contrast entries now pin exact colours instead of a hex pattern, which is stricter. None was added or widened.
- **Card changes for the removed entries:** ColorRoles and DataViz switch to `auto-fit` columns, TypeSpecimen wraps long words, and SwipeActions gets a `title` on the name. These are real fixes of the cards, not weaker checks. A run of those cards in 4 modes gave 0 findings with the entries removed.
- **`qa/run.ts` and `source/checks.ts`:** these are net stricter. The target check is one function with a minimum per context, hit-tested pseudo-element areas, an all-pairs overlap check, and a hover/press ownership check. The disabled forced-colours 3:1 floor is back. The motion observer, the unreadable-stylesheet finding, component-pair contrast and the `[dir]` ancestor lint are new. The only relaxation is the documented calendar-day width exception, which I treated as known. It needs a day of at least 24 px, full column width and full height, and a calendar actually narrower than 7 minimums. A run counts those days (130 at 320 px, touch).
- **Last CSS commits:** the SplitButton secondary border (`border-inline-start-width: var(--border-width-control)`, matching its `margin-inline-start`), ColorRoles, DataViz, TypeSpecimen, ButtonGroup pressed-and-disabled, disabled checked marks, Avatar group and Banner, BulkActionsBar and CtaBand states, and the swipe ellipsis all look consistent.
- **Kits** (read, not run): toast `start`, `pause`, `resume` and `present` are consistent, and Escape stops propagation to the toast only. ak-button `jsaction` and `ngb` removal is a documented, version-specific workaround. ak-tabs has no new break. Ids have no literal ids or `for=` in the kit, so the hydration claim holds.
- **Migration:** rows for `resume()`, Escape, ids, early clicks and the Expo RTL setup are present and match the code.
- **`ds-checksums.sh` and `ds-codex-audit.sh`:** the changes only add refusals (symlinked folders, unknown version or status forms).

## 3. New findings

**TA3-1 — nit — `design/ak-default/platforms/angular/src/lib/ak-toast.ts:15`**
- The comment says to pass `timeoutMs: 2_147_483_647`, "which keeps the toast until it is closed". The value is capped to that and passed to `setTimeout`, so the toast is dismissed after about 24.86 days (2,147,483,647 ms), not kept until closed. WCAG 2.2.1 is cited in the same comment. The same wording is in `platforms/README.md:19` (I saw it only in the grep, not in full).
- Fix: say "about 24 days", or let `Infinity` mean no timer.
- Test: with fake timers, call `show('info', 'x', undefined, 2_147_483_647)`, advance 2_147_483_647 ms and expect the toast to be gone. After the fix, expect it to stay if `Infinity` is supported.
- Confidence: high on the arithmetic and code; not run in Angular.

**TA3-2 — nit — `design/ak-default/governance/migration.md` (1.0.0 → 1.0.1 table)**
- `governance.md:122` records the SplitButton fix: the menu button of a secondary SplitButton gets `border-inline-start-width: var(--border-width-control)`. Before, the divider was the hairline from `.ak-splitbtn > .ak-btn:last-of-type`. In high contrast the divider is now 2 px, where `--border-width-hairline` has the 1 px of the light and dark modes. Migration has no row for SplitButton (a case-insensitive grep finds none), although it has rows for similar visible CSS changes such as Avatar and `.ak-btngroup`.
- Fix: add one row, "SplitButton, secondary: the divider has the control border width (2 px in high contrast), and the menu button no longer covers 1 px of the main button. Action: None".
- Test: a documentation check that each CSS rule changed in the diff has a migration row or a stated reason for none.
- Confidence: medium. The change is visible only in high contrast.

Observation, not a finding: the new `ak-tabs` effect writes a corrected `selected` back to the parent when no tab has that index. A parent that fills the tabs progressively from a URL could see its deep-link index overwritten. The code comment documents the correction, so I left it out.

## Run

- **Rebuild and checks:** `node source/build.ts` gave `OK 1.0.1 …`. The `diff -rq` against the tree, `ds-checksums.sh --check`, `npx tsc -p tsconfig.json` in `qa`, and `npm run typecheck` for Angular and Expo all passed (node_modules for the kits symlinked from my round-2 scratch).
- **Probes:** `r3-ta-probes/probe-grid3.mjs` (grid shadow) and `r3-ta-probes/lint.mts` (9 `lintCss` cases).
- **Focused QA run A:** `node run.ts --only ColorRoles,DataViz,TypeSpecimen,Cover,SwipeActions,SplitButton,Avatar,BulkActionsBar,Checkbox,ButtonGroup,DateRangePicker,CtaBand,TemplateFlowStates --modes light,dark,hc,hc-dark --densities default --aria` gave 0 findings.
- **Focused QA run B:** `node run.ts --only SwipeActions,SplitButton,Avatar,ButtonGroup,DateRangePicker,DatePicker,BulkActionsBar,DataGrid,Table --modes light,hc --densities default,compact,touch` gave 0 findings.
- **Logs:** `…/scratchpad/r3-logs/sel-a.log` and `sel-b.log`.

## Not run

- The full gate, the negative-test harness and the rest of the 112 cards. Full runs would trigger `accepted-unused`, so the stale-entry check ran in neither of my focused runs.
- The Angular and Expo kits at run time: no browser, no hydration test, no device. The Expo `direction: 'ltr'` check mark and the RTL reload logic are read only.
- Firefox, WebKit, screen readers, Node 24.23.0, and `ds-qa-round.sh`.
- The BCD version numbers, against the cited MDN files.
- A second independent scan for raw literals beyond the build lint; I relied on the build lint for this round.
- The contents of the triage files beyond the TA2 rows and the counts I compared, and the rest of the diff outside the listed areas.
