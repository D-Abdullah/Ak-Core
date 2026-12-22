# AK Default 1.0.1: review round 3 of the final fixes (the last round)

Range `66339d7..0f5f0b1`, 2026-12-22. Codex: `codex-review-20261222T044909Z-229334.json` (04:49:09Z to 04:54:25Z; it read a copy without 48 raw logs). Claude `independent-reviewer`, fresh context: 04:49:22Z to about 04:58Z. Both: **not ready**. The work stopped here for the owner (PD-105: a major open after the review).

All ten findings of round 2 are closed in the Claude review; Codex sees rest cases of two of them (minor, RC101-R3-05 and -06). The open majors come from the low-screen fix PRB-DS-265 (commit `2d6f6cd`).

| # | Major | Codex | Claude | State of the proof |
|---|---|---|---|---|
| 1 | The placement for the confirm dialog also applies to every product dialog in the Angular CDK with `.ak-dialog` on its host | R3-01 | LR-03 (minor) | Read in the code: `.cdk-dialog-container > .ak-dialog`, specificity 0,2,0 |
| 2 | The new fallback of menus, calendars and listboxes beats a product's own one-class flip rule; a menu can cover its trigger at normal sizes | R3-03 | LR-02 (probably major) | Specificity read in the code; the final position was not measured |
| 3 | A listbox in a popover loses its limit of six rows and can grow from 288 to 768 px on a screen of 800 px in browsers without `position-try-fallbacks` | – | LR-01 | Read in the code; not run |
| 4 | A popover that now scrolls can hold text that the keyboard cannot reach, for example with a slider as its only control | R3-02 | – | Not reproduced |
| 5 | `.ak-filterpanel[popover]` alone does not get the fix, although the migration guide names it | R3-04 | – | Read in the code |

**Minor:** R3-05 to R3-10, LR-04 (focus ring test has no rtl case), LR-05 (nit: PD-096 and PD-104 are cited as merged and are not merged yet).

**Limit of the Claude review:** the guard hook blocked its own browser scripts. What it ran in a browser are the committed tests; the placement of popovers at normal sizes was judged from the code only. Not tested by anyone: Firefox, Safari, real older browsers, devices, screen readers, the full gate.
