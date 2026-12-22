# Triage: AK Default 1.0.1, final review

Date: 2026-12-22. Reviewed commit: `dca0a54`. Reviewers: a fresh `independent-reviewer` subagent on the whole change
(`ak-default-1.0.1-final-claude-review-20261222.md`) and Codex in three parts through `tooling/agents/run-codex-review.sh`: hand-written CSS, cards and texts
(`codex-review-20261221T223803Z-2166433.json`), platform kits and records (`codex-review-20261221T224301Z-2495687.json`), build, gates and tools
(`codex-review-20261221T224806Z-2749269.json`). Triage and fixes: Claude, the writer. Status of every fix: IMPLEMENTED.

37 findings: 12 from the reviewer (5 minor, 7 nit), 25 from Codex (12 major, 10 minor, 3 nit). Fixed in the product, a tool or a text: 26. Closes with the final gate: 0 (F3). Closed as a documented
limit: 4. In the problem register: 3, one of them known already. Rejected with a reason: 4.

Update of the same day: Codex reviewed the fixes in commit `28f804f` and gave 6 findings (section "Review of the fixes"). The counts above and the rows R3-02, R3-04, R3-05 and F3 are corrected there.
A second review of those fixes, commit `9c32680`, gave 10 more (section "Second review of the fixes").

**The final gate on `dca0a54` was stopped by the session before its QA step ended**, because these findings change the design system. It gives no result. The gate runs
again on the corrected candidate.

**The final gate passed on 2026-12-22 on commit `703b9ff`**, the candidate after the fourth review, with a clean tree on Node 24.23.0: `ai/prep/evidence/ds-1.0.1/final-gate/SUMMARY.txt`. The sections below were written before it.

## Codex, CSS and cards

| ID | Severity | Answer | What changed | Proof |
|---|---|---|---|---|
| DS101-01 | major | Fixed | An element that is a dialog and a popover is hidden only when it is neither open nor shown as a popover | P2-CSS-01 |
| DS101-02 | major | Fixed | The Slider card compares the thumbs with the same box as the CSS: disc, pointer target or `--ak-hit`, the largest | P2-CSS-02 |
| DS101-03 | major | Documented limit | The Dialog guideline says (corrected with RC101-05 and RC101-R2-02) that a scrolling body needs `tabindex="0"`, a role and a name. A stylesheet cannot add a tab stop; the behaviour is that of 1.0.0 | Read |
| DS101-04 | major | Fixed | The open row is no longer hidden from assistive technology, and each action names its person; the ARIA snapshot shows it | `qa/aria/SwipeActions.yml` |
| DS101-05 | major | Documented limit | Guideline and migration guide give the minimum place: 132 px on touch, 144 px in APP. In a narrower one three full targets have no room; 1.0.0 shrank the buttons there | Read |
| DS101-06 | minor | Fixed | The row opens by the number of its actions, 1 to 3; only those that show count (RC101-04) | P2-CSS-06, RC101-04 |
| DS101-07 | minor | Fixed | The line of the second frozen column has a low specificity. The finding was wider than reported: the invalid look was hidden too, and in right-to-left the focus ring and, on phones, the reset of the line | P2-CSS-07 |
| DS101-08 | minor | Fixed | The high-contrast edge is one inherited property, which each area with its own theme states again | P2-CSS-08 |
| DS101-09 | minor | Fixed | The inventory names the roles that the cards have | Read |
| DS101-10 | nit | Rejected | The text is a maintainer instruction in a document about maintenance. The review adapter already treats reviewed files as data | |

## Codex, platform kits and records

| ID | Severity | Answer | What changed | Proof |
|---|---|---|---|---|
| DS101-P2-01 | major | Fixed | `aria-disabled="true"` stops an anchor with `href` too. The browser menu can still open it, so the texts say: remove `href` as well | FR-P2-01 |
| DS101-P2-02 | major | Documented limit | Before hydration no kit code runs. Class comment, README and migration guide say what to do (corrected with RC101-02: `disabled` on a submit button; a link without `href`) | Read |
| DS101-P2-03 | major | Documented limit | Angular 22.3.2 keeps one list of replay events for each element, so the click cannot be taken out alone. Class comment, README and migration guide say it | Read |
| DS101-P2-04 | major | Fixed | Escape in a toast also prevents the default action, which closes a native dialog | FR-P2-04 |
| DS101-P2-05 | minor | Fixed (text) | The class comment gives the room that spinner and padding take | Read |
| DS101-P2-06 | minor | Fixed | The migration row names the timeout before the first display, and server rendering | Read |
| DS101-P2-07 | major | Fixed | PRB-DS-011, PRB-DS-211 and the list of open items follow PD-041. Same as F4 | Read |
| DS101-P2-08 | minor | Rejected | The register has 34 major and 5 minor rows: PRB-DS-240 to 243 and 252 are the minor ones. The same numbers as in the report | Count of the rows |
| DS101-P2-09 | nit | Rejected | The text is deleted by this change | |

## Codex, build, gates and tools

| ID | Severity | Answer | What changed | Proof |
|---|---|---|---|---|
| R3-01 | major | Register | Already there: PRB-DS-226 | |
| R3-02 | major | Fixed | First in the register (PRB-DS-253); the owner decided on 2026-12-22 to fix it in 1.0.1. The list is made from the staged blobs, and a folder with other bytes is refused | `tooling/validators/tests/ds-checksums.test.mjs` |
| R3-03 | minor | Fixed | The nearest theme decides for a brand element, at any depth since RC101-01. The finding was wider than reported: without any system setting, a brand in a light area inside a dark one was dark | R3-03, RC101-01 |
| R3-04 | minor | Register | New row PRB-DS-254 | |
| R3-05 | minor | Register | New row PRB-DS-255. No shadow of this release uses a percentage | |
| R3-06 | nit | Rejected | As DS101-10 | |

The owner decided on 2026-12-22 (PD-104): PD-037 (39 findings, PRB-DS-214 to PRB-DS-252) also covers PRB-DS-254 and PRB-DS-255, so 41 findings are deferred to before the 2.0
gate; PRB-DS-253 is fixed in 1.0.1. The release bar of 1.0.1 is PD-096. One exception: PRB-DS-266 stays open until the gate of 2.0. The owner decided it for menus and small popovers (PD-113); for its other surfaces it is a choice of the agent, not confirmed by the owner yet (PD-115). PD-096, PD-104, PD-113 and PD-115 come with the pull request of branch `agent/claude/owner-decisions` (`ai/prep/DECISIONS.md`; PD-096 and PD-104: commit
`5fda503`), on condition that it is merged first.

## Reviewer

| ID | Severity | Answer | What changed |
|---|---|---|---|
| F1 | minor | Fixed | The migration row names the four parts without a disabled look and limits the advice |
| F2 | minor | Fixed | The unproved sentence is removed. The final reviews read all kit sources, which is now the evidence |
| F3 | minor | Fixed (record), by the final gate | `qa/results/latest.json` is the result of the final gate, which passed on `703b9ff` (`ai/prep/evidence/ds-1.0.1/final-gate/SUMMARY.txt`) |
| F4 | minor | Fixed | As DS101-P2-07 |
| F5 | minor | Fixed | The Slider guideline quotes the texts of the card |
| F6 | nit | Fixed | Three texts say why the kit still sets `aria-disabled` |
| F7 | nit | Fixed | The action leaves with its toast |
| F8 | nit | Fixed | The comment names `04-space-layout.md` |
| F9 | nit | Fixed | Both options name their unit: "150 requests" and "400 requests" under the group name "Maximum requests", in both languages. The first fix, a longer text, made the QA runner report that the switch ran out of the card at 320 px. The cause was in the CSS: the grid column of `.ak-pricing` grew with its content. Fixed too (P2-PRICE) |
| F10 | nit | Fixed | The old recommendation of K-07 is marked as history |
| F11 | nit | Fixed | Header and answer in the round-3 product triage |
| F12 | nit | Fixed | The evidence README lists the open steps |

## Review of the fixes

Codex on the fixes, commit `28f804f`: `codex-review-20261222T000429Z-328258.json`, 6 findings (3 major, 3 minor), all accepted. Each has a test or check that failed before the fix and passes after it.
Status: IMPLEMENTED; the independent review of these fixes and the final gate are still to come.

| ID | Severity | Answer | What changed | Proof |
|---|---|---|---|---|
| RC101-01 | major | Fixed | No selector finds the nearest of several themes. Each area now sets inherited switches (`--ak-in-*`) and one brand rule reads them. The finding was wider than reported: `light > hc > brand` on a page in `hc` failed too. Fixed on the way: a light area inside a brand element in a dark area had the dark brand colours | `qa/behaviour.test.ts`: 680 nested areas for each of 3 roots and 6 system settings, with both CSS files |
| RC101-02 | major | Fixed (texts) | Three texts: `disabled` stops a submit button; a link ignores it and needs no `href` and `aria-disabled="true"` until it may be used | `qa/behaviour.test.ts`; Angular kit: `ssr-proof.mjs` |
| RC101-03 | major | Fixed (records) | 41 findings deferred by the owner, PRB-DS-253 fixed; register, report, changelog and this file | `records-check.mjs` |
| RC101-04 | minor | Fixed | Only actions that show count; each swipe row has its own default | `qa/behaviour.test.ts`, 320 and 1280 px, both directions |
| RC101-05 | minor | Fixed (text) | The guideline asks if Tab reaches something in the body, not if there is a control. Not enough: see RC101-R2-02 | `qa/behaviour.test.ts`; Chromium stands for a browser without automatic tab stops. Not run in Safari |
| RC101-06 | minor | Fixed (records) | F3 is pending until the final gate has passed; totals corrected | `records-check.mjs` |

## Second review of the fixes

A fresh Claude reviewer (`ak-default-1.0.1-rc101-round2-claude-20261222.md`, F-01 to F-06) and Codex (`codex-review-20261222T021409Z-538867.json`, RC101-R2-01 to 07) on commit `9c32680`: 13 findings, 10 different ones. The owner
approved fixing all ten. Status: IMPLEMENTED; the independent review of these fixes and the final gate are still to come.

| ID | Severity | Answer | What changed | Proof |
|---|---|---|---|---|
| RC101-R2-01, F-03 | major | Fixed | `ds-checksums.sh --check` compares the new list with the list in the folder and with its staged blob | `ds-checksums.test.mjs` |
| RC101-R2-02, F-01 | major | Fixed (texts) | Every dialog or side panel body that can scroll needs a named tab stop, whatever controls it holds. No body in the cards scrolls (336 measured); the body of the Angular confirm dialog scrolls since PRB-DS-265 and is a named tab stop, see below | `qa/behaviour.test.ts`, `scrolling-bodies.mjs`, `ng-proof.mjs` |
| F-02 | major | Fixed | The ring is inside the three bodies. It is an outline with a negative offset, not the inset shadow that other controls use: the scrollbar covered the shadow at the end side, and fields covered it at the top | `qa/behaviour.test.ts`: 72 cases, each at three scroll positions |
| RC101-R2-03 | major | Fixed | The tests give git an environment without `GIT_*`. `scan-secrets.test.mjs` did so already, and `check-references.test.mjs` does not use git | `ds-checksums.test.mjs` |
| RC101-R2-04, F-05 | minor | Fixed | A row whose action group is hidden (`until-found` too) or missing does not move. The 121 sets of up to four actions have the result of before | `qa/behaviour.test.ts` |
| RC101-R2-05 | minor | Fixed (proof and texts); one platform limit | The page with the early clicks is the one that hydrates. After a pointer click from before hydration Angular 22.3.2 stops every later navigation of a link with a click listener, also without the kit. The proof prints this as `LIMIT`. The texts name it and the way out, `pointer-events: none` until the link may be used, which is tested | `ssr-proof.mjs` |
| RC101-R2-06 | minor | Fixed (records) | A fixed F3 needs one consistent gate summary of the expected commit with a clean tree. F3 stays pending | `records-gate.test.mjs` |
| RC101-R2-07 | minor | Fixed | `qa/qa.ts` gives the options to `run.ts`, then starts the behaviour suite | `qa-args.mjs` |
| F-04 | minor | Fixed (records) | PD-104 and PD-096 are cited; the sentence with the rule of PD-080, which is about 2.0, is corrected | `records-check.mjs` |
| F-06 | nit | Fixed | The brand layer states its light shadows again for a light area inside it. Wider than reported: with `ak-default-fallback.css` and `tokens.css` such an area lost all brand colours, so the primitives are stated again too | `qa/behaviour.test.ts`: 456 orders, 7 roots and settings, 3 CSS files |

**Found on the way, not one of the ten, fixed under PD-096 (PRB-DS-265, major):** the Angular confirm dialog got no height limit from the CDK container. With an ordinary text it was 321 px high on a screen of 320 × 256 px (1280 × 1024 at 400%
zoom), and nothing scrolled. The search for the same cause found every surface with the `popover` attribute, and two parts that were too low at 200% text size (list of the command palette, text of a dialog). Proof: `ng-proof.mjs`,
`rn-proof.mjs` and `qa/behaviour.test.ts`, logs `item11-*` in `rc101-r2/`. **The fix of those other surfaces is taken back**, see the next section; the one of the confirm dialog stays.

## Third review of the fixes

A fresh Claude reviewer (`ak-default-1.0.1-rc101-round3-20261222.md`, LR-01 to LR-05) and Codex (`codex-review-20261222T044909Z-229334.json`, RC101-R3-01 to 10) on commit `0f5f0b1`: five majors, all from the wide part of
PRB-DS-265. The owner decided on 2026-12-22: the fix stays for the confirm dialog of the kit only, the other surfaces go back, and their case is a known issue (PRB-DS-266, PD-113). Status: IMPLEMENTED; the fourth review
follows below, the final gate is still to come.

| ID | Severity | Answer | What changed | Proof |
|---|---|---|---|---|
| RC101-R3-01, LR-03 | major | Fixed | The rule is on `.ak-dialog--confirm`, a class that only the host of the confirm dialog has. A product dialog in the CDK keeps the place and the size of its pane | `ng-proof.mjs`, lines RC101-R3-01; `compare-surfaces.mjs`, part C |
| RC101-R3-02, 03, 04, LR-01, LR-02 | major | Taken back | All rules for popovers, menus, listboxes, calendars, filter panels, sheets and the command palette are those of commit `66339d7`. The low screen is PRB-DS-266, open | `compare-surfaces.mjs`, parts A and B |
| RC101-R3-05 | minor | Fixed (text) | The MobileDrawer guideline asks if Tab reaches all of the content; disabled buttons and links with `tabindex="-1"` do not count | `qa/behaviour.test.ts` |
| RC101-R3-06 | minor | Fixed (texts) | `hidden` goes on the action group or on its actions. On an element around the group it does not count; no support for that is added | `qa/behaviour.test.ts` |
| RC101-R3-07 | minor | Fixed (proof) | `LIMIT` is allowed only for a link with a confirmed early pointer click, beside a stopped link of plain Angular | `proofs.test.mjs` |
| RC101-R3-08 | minor | Fixed (check) | The gate summary needs the Node version of `.nvmrc` in its header and at its end, and the exact names of the steps in order | `records-gate.test.mjs` |
| RC101-R3-09 | minor | Fixed (proof) | The Expo proof looks at every part, also after the first long text | `proofs.test.mjs` |
| RC101-R3-10 | minor | Fixed (record) | The row of the final gate says that it is pending | `records-check.mjs` |
| LR-04 | minor | Fixed (test) | The focus ring test runs in right-to-left too, with the scrollbar on the left, which is inline-end there | `qa/behaviour.test.ts`, lines LR-04 |
| LR-05 | nit | Fixed (records) | The decisions are cited with the condition that their pull request is merged first | `records-check.mjs` |

## Fourth review of the fixes

Codex (`codex-review-20261222T062816Z-1920528.json`, RC101-R4-01 to 08) and a fresh Claude reviewer (R4-01 to R4-03, with own measures against 1.0.0 and `66339d7`) on commit `b34341d`: no blocker and no major. The answers change no
CSS and no kit code. Status: IMPLEMENTED; the final gate is still to come. Red and green logs: `ai/prep/evidence/ds-1.0.1/final-review/rc101-r4/`.

| ID | Severity | Answer | What changed | Proof |
|---|---|---|---|---|
| RC101-R4-01 | minor | Fixed (test) | The command palette at 200% text size is tested again: its width and every control and text outside its result list. The restored case found one more fault that 1.0.0 has too: in Arabic the last key hint below the list is cut off. It is added to PRB-DS-266. Only the list and, in Arabic, this hint are left out | `qa/behaviour.test.ts` |
| RC101-R4-02 | minor | Fixed (check) | One gate header with the commit and the Node version in the same line, and the three lines of the end in their complete format | `records-gate.test.mjs` |
| RC101-R4-03 | minor | Fixed (check) | As soon as PD-104 is in the tree, the text of PD-113 is checked, and PD-115 must be there for PRB-DS-266 | `records-gate.test.mjs` |
| RC101-R4-04 | minor | Fixed (proof) | Every text counts, not only the unchanged test text | `rn-proof.mjs`; `rc101-r4/proofs.test.mjs` |
| RC101-R4-05 | minor | Fixed (proof) | The files are compared as they are; only the browser copy is without `@import` | `compare-surfaces.mjs`, part A |
| RC101-R4-06, R4-01 | minor | Fixed (texts) | The known limit in full: start or end, ordinary calendars and filter panels, 10 px of width; the advice for a calendar is back | `low-screen.mjs`, `records-check.mjs` |
| R4-02 | nit | Fixed (texts) | The two faults at 200% text size are in the change log, the migration guide and the register, with the values of 1.0.0 | `low-screen.mjs`, `records-check.mjs` |
| R4-03 | nit | Fixed (record) | The register cites PD-113 for menus and small popovers and PD-115 for the rest, as not confirmed by the owner yet | `records-check.mjs` |
| RC101-R4-07 | minor | Fixed (texts) | The limit of Angular 22.3.2 is about a link with a click handler that is clicked with a pointer before hydration | `records-check.mjs`, `ssr-proof.mjs` |
| RC101-R4-08 | nit | Fixed (texts) | In right-to-left the scrollbar is on the left, which is inline-end | `qa/behaviour.test.ts`, lines LR-04 |

## Proofs

| Proof | Before (`dca0a54`) | After |
|---|---|---|
| `ai/prep/evidence/ds-1.0.1/final-review/css-proof.mjs` in Chromium 153: P2-CSS-01 to 08, P2-PRICE, R3-03 | 22 failed | 0 failed |
| `ai/prep/evidence/ds-1.0.1/r1-platforms/run-all.sh`, with three new checks FR-P2-01 and FR-P2-04 | 3 failed | 0 failed |
| `design/ak-default/qa/behaviour.test.ts` (before: `28f804f`) | 78 of 115 failed | 0 of 115 failed |
| `tooling/validators/tests/ds-checksums.test.mjs` (before: `28f804f`) | 4 of 6 failed | 0 of 6 failed |
| `ai/prep/evidence/ds-1.0.1/r1-platforms/ssr-proof.mjs` with the link advice of `platforms/README.md` (before: `28f804f`) | 1 failed: the link opened | 0 failed |
| `ai/prep/evidence/ds-1.0.1/final-review/records-check.mjs` (before: `28f804f`) | 13 of 16 failed | 0 of 16 failed |

Logs: `ai/prep/evidence/ds-1.0.1/final-review/`, those of RC101 in `rc101/`, those of RC101-R2 in `rc101-r2/`, those of RC101-R3 in `rc101-r3/` and those of RC101-R4 in `rc101-r4/` (their `README.md` have the red and the green log of each item). Not run: Firefox, Safari, devices, screen readers.
