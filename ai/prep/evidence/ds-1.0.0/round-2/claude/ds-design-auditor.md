# Round 2 — ds-design-auditor (fresh-context Claude, read-only) — HEAD 0f97ad4

Stored by the orchestrator. FAIL against D-10: 12 findings (0 blocker, 2 major, 6 minor, 4 nit).
Round 1: 15 of 16 fixed and verified; DD-04 partial (now DD2-01). New regression: DD2-02 (chip touch hit areas overlap).

| id | sev | file:line | title |
|---|---|---|---|
| DD2-01 | major | source/components.css:1131,1140; DataGridAdvanced README | Frozen grid: focused cell still covered/off screen; scroll-padding 128 vs col1 131 px; focus() does not reveal |
| DD2-02 | major | source/components.css:466-467 | Chip remove 44 px ::after hit areas overlap neighbours at touch density (wrong filter removed) |
| DD2-03 | minor | Card.html.tpl:19; components.css:540; Card README | Card focus: demo, real focus and forced colours differ |
| DD2-04 | minor | components.css:205-215; Card.html.tpl:32 | StatusTag without tone renders as plain text |
| DD2-05 | minor | README.md:15,31; TemplateAdminList, Filters | Accent count badge is a second accent fill under rule 5 |
| DD2-06 | minor | Filters.html.tpl:10; Filters README | "Clear all" vs "Clear filters" for one action |
| DD2-07 | minor | components.css:235 | Skeletons vanish in forced colours |
| DD2-08 | minor | Sidebar README:12; components.css:431 | Rail tooltip state not designed; counts lost in rail |
| DD2-09 | nit | components.css:1248 | Forced colours: badge in current nav item keeps author colours |
| DD2-10 | nit | components.css:1172 | TopNav brand ellipsis without full-text fallback |
| DD2-11 | nit | DataGridAdvanced README:11 | Frozen variant text ignores phone behaviour |
| DD2-12 | nit | TemplateAppStates.html.tpl:5 | APP states stacked vertically; use .pv-phones |

Limits: fallback fonts; Chromium only; runner on 20 pages (rest from committed latest.json); grid keyboard simulated.
