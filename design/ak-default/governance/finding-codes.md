# The `DS-nn` codes

The codes that still appear in the tracked files of the repository, not counting the history folders. There are two
kinds. `DS-01` to `DS-51` are design decisions of the system. `DS-221` to `DS-251` are review findings: each is the case
of that name in [negative.test.ts](../qa/negative.test.ts) and the row `PRB-DS-nnn` of the
[problem register](../../../ai/PROBLEM-REGISTER.md).

## Design decisions

| Code | Meaning | Where it is decided or applied |
| --- | --- | --- |
| DS-01 | Meaning not recorded (cited only as the start of the range `DS-01` to `DS-47`) | [qa-report.md](qa-report.md) |
| DS-10 | Web is light by default, even when the system is dark | [02-color.md](../foundations/02-color.md) |
| DS-11 | Three densities; APP is always touch density | [04-space-layout.md](../foundations/04-space-layout.md) |
| DS-12 | A client brand is a scoped swap of the primitive values | [governance.md](governance.md) |
| DS-13 | Arabic uses Western digits | [08-locale.md](../foundations/08-locale.md) |
| DS-14 | The Hijri date is an optional second line; other dates are Gregorian | [08-locale.md](../foundations/08-locale.md) |
| DS-15 | Motion defaults differ by platform | [05-motion.md](../foundations/05-motion.md) |
| DS-20 | Springs are critically damped, so nothing overshoots | [motion.ts](../source/tokens/motion.ts) |
| DS-22 | The icons are an original outline set; no shape is copied | [07-iconography.md](../foundations/07-iconography.md) |
| DS-26 | State attributes of components (one section with `DS-27`) | [06-component-inventory.md](../foundations/06-component-inventory.md) |
| DS-27 | State attributes of components (one section with `DS-26`) | [06-component-inventory.md](../foundations/06-component-inventory.md) |
| DS-29 | Phone numbers are stored in E.164 and shown left to right inside Arabic | [08-locale.md](../foundations/08-locale.md) |
| DS-30 | Meaning not recorded (cited beside `DS-45` about the tab bar and the top navigation) | [qa-report.md](qa-report.md) |
| DS-39 | Sample logos and testimonials are labelled fictional | [09-sample-data.md](../foundations/09-sample-data.md) |
| DS-43 | Sample amounts use the currency `XXX`, formatted by locale; products set their own | [03-typography.md](../foundations/03-typography.md) |
| DS-45 | The Web tab bar is navigation with `aria-current`; a tablist is only for tabs inside a page | [qa-report.md](qa-report.md) |
| DS-46 | Every scrollable region can be reached with the keyboard and has a name | [qa-report.md](qa-report.md) |
| DS-47 | Release bar by scorecard (at least 85); replaced for 2.0 by the severity bar of `PD-156` | [governance.md](governance.md) |
| DS-48 | A data-driven template has a state card for each state its data can reach | [migration.md](migration.md) |
| DS-49 | Sample data and interface words come only from foundations 09 and 10 | [migration.md](migration.md) |
| DS-50 | English is formatted as `en-GB` with US spelling; Arabic as `ar-EG` | [08-locale.md](../foundations/08-locale.md) |
| DS-51 | Definition of done of a component, with native Arabic review and forced colours | [qa-report.md](qa-report.md) |

The short wording of `DS-45` to `DS-51` is also in the history brief
[G11](../../../ai/prep/briefs/G11-design-system.md).

## Review findings of the build and the checks

All are fixed; the register has the evidence.

| Code | What was wrong |
| --- | --- |
| DS-221 | The build accepted a right-to-left rule on an ancestor as the mirrored twin of a rule |
| DS-225 | The approval check did not ask for the recorded approval |
| DS-227 | A tiny or shared change of paint passed as the mark of keyboard focus |
| DS-228 | A hidden row could satisfy the check of frozen columns |
| DS-231 | Visible text hidden from screen readers was not measured for hover and pressed contrast |
| DS-232 | A touch target a little under its minimum size passed |
| DS-245 | A scroll in one direction hid clipping in the other |
| DS-248 | An accepted contrast entry could hold a wildcard |
| DS-249 | A sticky cell that scrolls away counted as a frozen column |
| DS-251 | An invisible SVG stroke could hide a failing icon colour |
