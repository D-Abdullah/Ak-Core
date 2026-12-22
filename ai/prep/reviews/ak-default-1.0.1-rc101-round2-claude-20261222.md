# AK Default 1.0.1: second review of the final fixes, Claude reviewer

Reviewer: Claude `independent-reviewer`, fresh context, 2026-12-22. Reviewed: commit `9c32680` against its parent `28f804f`. Verdict: **FAIL**, 2 major findings open. This is the orchestrator's record of the reviewer's report; the Codex review of the same range is stored beside it as JSON.

| ID | Severity | File | Finding | Same as (Codex) |
|---|---|---|---|---|
| F-01 | major | `design/ak-default/source/docs.ts` (Dialog) | The text asks for a tab stop on a scrolling dialog body only when Tab reaches nothing in it. With a `select` or a range slider as the only control, Page Down, End and Arrow Down leave `scrollTop` at 0 of 2110, in ltr and rtl. With a tab stop on the body, Page Down reaches 2109 | RC101-R2-02 |
| F-02 | major | `design/ak-default/source/components.css` (`.ak-dialog__body`) | The focus ring of that tab stop is cut off by `overflow: auto` on `.ak-dialog`. Ring pixels with a header: top 400, bottom 0, left 0, right 0; without a header: 0 on all sides. Forced colours: the same. A bare side panel without its header also showed 0; with its header it was not measured. The CSS is older than these fixes; the new guidance leads people to it | none |
| F-03 | minor (major in the Codex review) | `tooling/validators/ds-checksums.sh` | `--check` accepts a staged `SHA256SUMS` that differs from the folder: with `assume-unchanged`, and with a clean filter | RC101-R2-01 |
| F-04 | minor | `ai/prep/PROBLEM-REGISTER.md`, `governance.md`, `qa-report.md` | They cite the extension of PD-037 and the release bar without the decisions that say so: PD-104 and PD-096, in commit `5fda503` of the decisions branch. "A minor finding gets a task" is PD-080 and is about 2.0 | none |
| F-05 | nit | `design/ak-default/source/components.css` (swipe row) | `hidden` on `.ak-swipe__actions` itself still moves the open row (66 px at 320 px); with no container at all it moves by 132 px | RC101-R2-04 (minor) |
| F-06 | nit | `design/ak-default/exports/ak-default.css` (brand) | A light area inside a brand part in dark, hc or hc-dark gets the shadow `rgba(33, 29, 26, …)` instead of the brand's `rgba(30, 30, 33, …)` | none |

Closed by the reviewer's own tests: RC101-01 (27,615 comparisons, 0 different; 2,536 different before), RC101-02, RC101-03 (with F-04), RC101-04 (121 combinations; with F-05), RC101-06. Not closed: RC101-05. PRB-DS-253: mostly, see F-03.

**Not tested by the reviewer:** Firefox, Safari, devices, screen readers, the full run over all cards, the Angular and Expo proofs, typechecks.
