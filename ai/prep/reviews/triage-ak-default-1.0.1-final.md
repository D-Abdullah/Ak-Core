# Triage: AK Default 1.0.1, final review

Date: 2026-12-22. Reviewed commit: `dca0a54`. Reviewers: a fresh `independent-reviewer` subagent on the whole change
(`ak-default-1.0.1-final-claude-review-20261222.md`) and Codex in three parts through `tooling/agents/run-codex-review.sh`: hand-written CSS, cards and texts
(`codex-review-20261221T223803Z-2166433.json`), platform kits and records (`codex-review-20261221T224301Z-2495687.json`), build, gates and tools
(`codex-review-20261221T224806Z-2749269.json`). Triage and fixes: Claude, the writer. Status of every fix: IMPLEMENTED.

37 findings: 12 from the reviewer (5 minor, 7 nit), 25 from Codex (12 major, 10 minor, 3 nit). Fixed in the product or in a text: 25. Closed as a documented
limit: 4. In the problem register: 4, one of them known already. Rejected with a reason: 4.

**The final gate on `dca0a54` was stopped by the session before its QA step ended**, because these findings change the design system. It gives no result. The gate runs
again on the corrected candidate.

## Codex, CSS and cards

| ID | Severity | Answer | What changed | Proof |
|---|---|---|---|---|
| DS101-01 | major | Fixed | An element that is a dialog and a popover is hidden only when it is neither open nor shown as a popover | P2-CSS-01 |
| DS101-02 | major | Fixed | The Slider card compares the thumbs with the same box as the CSS: disc, pointer target or `--ak-hit`, the largest | P2-CSS-02 |
| DS101-03 | major | Documented limit | The Dialog guideline says when a scrolling body needs `tabindex="0"`, a role and a name. A stylesheet cannot add a tab stop; the behaviour is that of 1.0.0 | Read |
| DS101-04 | major | Fixed | The open row is no longer hidden from assistive technology, and each action names its person; the ARIA snapshot shows it | `qa/aria/SwipeActions.yml` |
| DS101-05 | major | Documented limit | Guideline and migration guide give the minimum place: 132 px on touch, 144 px in APP. In a narrower one three full targets have no room; 1.0.0 shrank the buttons there | Read |
| DS101-06 | minor | Fixed | The row opens by the number of its actions, 1 to 3 | P2-CSS-06 |
| DS101-07 | minor | Fixed | The line of the second frozen column has a low specificity. The finding was wider than reported: the invalid look was hidden too, and in right-to-left the focus ring and, on phones, the reset of the line | P2-CSS-07 |
| DS101-08 | minor | Fixed | The high-contrast edge is one inherited property, which each area with its own theme states again | P2-CSS-08 |
| DS101-09 | minor | Fixed | The inventory names the roles that the cards have | Read |
| DS101-10 | nit | Rejected | The text is a maintainer instruction in a document about maintenance. The review adapter already treats reviewed files as data | |

## Codex, platform kits and records

| ID | Severity | Answer | What changed | Proof |
|---|---|---|---|---|
| DS101-P2-01 | major | Fixed | `aria-disabled="true"` stops an anchor with `href` too. The browser menu can still open it, so the texts say: remove `href` as well | FR-P2-01 |
| DS101-P2-02 | major | Documented limit | Before hydration no kit code runs. Class comment, README and migration guide say: bind `disabled` too | Read |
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
| R3-02 | major | Register | New row PRB-DS-253. The repository has no CRLF conversion (`.gitattributes`), so the list of this release is right; the gate compares it on a clean export | |
| R3-03 | minor | Fixed | The nearest theme decides for a brand element. The finding was wider than reported: without any system setting, a brand in a light area inside a dark one was dark | R3-03 |
| R3-04 | minor | Register | New row PRB-DS-254 | |
| R3-05 | minor | Register | New row PRB-DS-255. No shadow of this release uses a percentage | |
| R3-06 | nit | Rejected | As DS101-10 | |

The three new rows are check gaps of the same kind as the 39 of PD-037. They are in the same task and have the same deadline. That is the writer's reading of PD-037;
the owner sees it in the pull request.

## Reviewer

| ID | Severity | Answer | What changed |
|---|---|---|---|
| F1 | minor | Fixed | The migration row names the four parts without a disabled look and limits the advice |
| F2 | minor | Fixed | The unproved sentence is removed. The final reviews read all kit sources, which is now the evidence |
| F3 | minor | Fixed with the gate | `qa/results/latest.json` is replaced by the result of the final gate, after it |
| F4 | minor | Fixed | As DS101-P2-07 |
| F5 | minor | Fixed | The Slider guideline quotes the texts of the card |
| F6 | nit | Fixed | Three texts say why the kit still sets `aria-disabled` |
| F7 | nit | Fixed | The action leaves with its toast |
| F8 | nit | Fixed | The comment names `04-space-layout.md` |
| F9 | nit | Fixed | Both options name their unit: "150 requests" and "400 requests" under the group name "Maximum requests", in both languages. The first fix, a longer text, made the QA runner report that the switch ran out of the card at 320 px. The cause was in the CSS: the grid column of `.ak-pricing` grew with its content. Fixed too (P2-PRICE) |
| F10 | nit | Fixed | The old recommendation of K-07 is marked as history |
| F11 | nit | Fixed | Header and answer in the round-3 product triage |
| F12 | nit | Fixed | The evidence README lists the open steps |

## Proofs

| Proof | Before (`dca0a54`) | After |
|---|---|---|
| `ai/prep/evidence/ds-1.0.1/final-review/css-proof.mjs` in Chromium 153: P2-CSS-01 to 08, P2-PRICE, R3-03 | 22 failed | 0 failed |
| `ai/prep/evidence/ds-1.0.1/r1-platforms/run-all.sh`, with three new checks FR-P2-01 and FR-P2-04 | 3 failed | 0 failed |

Logs: `ai/prep/evidence/ds-1.0.1/final-review/`. Not run: Firefox, Safari, devices, screen readers.
