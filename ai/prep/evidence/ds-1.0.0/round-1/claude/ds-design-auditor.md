# Round 1 — ds-design-auditor (fresh-context Claude, read-only) — commit c18b031

Stored by the orchestrator (the auditor role cannot write files). Totals: 16 findings (0 blocker, 5 major, 6 minor, 5 nit). FAIL against D-10.

| id | sev | file:line | title |
|---|---|---|---|
| DD-01 | major | source/components.css:547,780 (461) | `overflow-x: clip` truncation shows no ellipsis; long text overflows into neighbouring controls (grid/flex items keep min-size:auto) — regression from d91eb1f |
| DD-02 | major | qa/run.ts:74; governance/qa-report.md:452 | QA runner blind to clip overflow (scrollWidth==clientWidth); qa-report claim "ellipsis still renders" false; no long-string fixtures |
| DD-03 | major | source/components.css:461,583 | Long filter/MultiSelect chips never truncate; in RTL the remove button goes off-screen (pre-existing) |
| DD-04 | major | source/components.css:1118-1122, 220; DataGridAdvanced | Frozen grid hides the focused cell at 390 px; no scroll-padding; sticky header z-index |
| DD-05 | major | source/components.css:352, 509, 413-415 | Forced colors: Pagination current, DatePicker selected day, Sidebar rail current shown by weight/colour only |
| DD-06 | minor | source/components.css:382 | TopNav chevron rotates under reduced motion |
| DD-07 | minor | README.md:13 | Rule 5 "accent once per view" contradicts component use of the accent |
| DD-08 | minor | components/Card/preview.html:13-41; README.md:32 | Card states incomplete; 2-line clamp guidance has no CSS |
| DD-09 | minor | components/Card/preview.html:24,41 | Sample price contradicts the fixture sheet |
| DD-10 | minor | components/TemplateBookingFlow/preview.html:44 | EN "Due before the event" vs glossary "balance" |
| DD-11 | minor | components/List/README.md:26 | README says ellipsis; card wraps |
| DD-12 | minor | components/TemplateWebHome/preview.html:16,32 | Template hero lacks lead and proof line required by Hero guideline |
| DD-13 | nit | FormField, NewsletterSignup, Toast previews | Emails inside Arabic sentences not isolated with `<bdi>` |
| DD-14 | nit | components/TemplateAppStates/preview.html | APP states shown outside the app shell |
| DD-15 | nit | README.md:3 | Shipped list stale (Divider, Spinner; "Everything else PLANNED") |
| DD-16 | nit | source/components.css:718 | OfflineBanner comment says sticky; README rule 8 cites scroll-padding that no component defines |

Checks: states FAIL; hover/pressed contrast PASS (prior evidence); keyboard/forced colors FAIL (DD-05); sticky focus FAIL (DD-04);
RTL FAIL (DD-03, DD-04); copy FAIL minor; accent/primary PASS templates, FAIL docs; hierarchy PASS; reduced motion FAIL (DD-06);
PLANNED look PASS; truncation FAIL (DD-01..03); README/foundations FAIL.
Limits: fallback fonts only; ~10 templates + ~14 cards closely viewed; no screen reader or devices.
Full recommendations and tests-to-prove: in the auditor hand-back (session transcript, 2026-12-12).
