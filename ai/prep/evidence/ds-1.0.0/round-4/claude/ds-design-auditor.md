# Round 4 — ds-design-auditor (fresh-context Claude, read-only) — HEAD 1e9c6d2

Stored by the orchestrator. FAIL against D-10: 10 findings (0 blocker, 3 major, 5 minor, 2 nit — auditor's summary line said 2 major; table has 3).
Round 3: 7 of 9 fixed; DD3-04 partial (DD4-04), DD3-07 rail not fixed (DD4-02).

| id | sev | file:line | title |
|---|---|---|---|
| DD4-01 | major | Slider.html.tpl:35 | Typed Slider field turns Arabic-Indic digits / invalid text into 0 silently |
| DD4-02 | minor | components.css:448 | Collapsed Sidebar rail badge has no edge in HC |
| DD4-03 | minor | components.css:103-118; Slider.html.tpl:36 | Range slider close thumbs: min thumb undraggable on touch; mouse track tap drops focus |
| DD4-04 | minor | components.css:532,1218,393 | Touch layer misses wide coarse screens: DateRangePicker days 40 px, TopNav links 40-42 px |
| DD4-05 | minor | components.css:342,1338 | Segmented control taller than neighbours |
| DD4-06 | major | components.css:107; Combobox, MultiSelect, CommandPalette | aria-activedescendant active option invisible in forced colours |
| DD4-07 | minor | IconButton README:21; components.css:52,1328 | IconButton data-size documented/used but no CSS |
| DD4-08 | minor | components.css:15-17 | a.ak-btn 2 px taller than button.ak-btn (content-box) |
| DD4-09 | nit | Link.html.tpl:8; Link README | External-link hint uses preview-only .pv-label; wording differs |
| DD4-10 | nit | Table, TemplateAdminList, TemplateAdminStates, Slider | Money column without currency; LTR number field alignment inconsistent in RTL |
