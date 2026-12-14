# Round 3 — ds-design-auditor (fresh-context Claude, read-only) — HEAD 248c9aa

Stored by the orchestrator. FAIL against D-10: 9 findings (0 blocker, 2 major, 5 minor, 2 nit).
Round 2: 11 of 12 fixed and verified; DD2-01 partial on phones (now DD3-05).

| id | sev | file:line | title |
|---|---|---|---|
| DD3-01 | major | components.css:65; 9 previews; Link README; README.md:60 | data-standalone links lose underline at rest; colour only (CtaBand 1.00:1) — regression |
| DD3-02 | major | components.css:501,504; Slider README:27; Slider.html.tpl:1 | Slider: 20 px thumb is the only target; track tap does nothing; typed alternative promised but absent (pre-existing) |
| DD3-03 | minor | components.css:86,98 | Select value not vertically centred when control grows |
| DD3-04 | minor | components.css:291,1334,522,1329,387 | Touch-layer gaps: control actions 32 px at Web 390; calendar days 40 px at coarse; TopNav links 40-42 px |
| DD3-05 | minor | components.css:1162 | DataGridAdvanced phones: column 2 still partly under frozen column |
| DD3-06 | minor | components.css:1319 | Footer/breadcrumb short labels centred out of alignment |
| DD3-07 | minor | components.css:207,1060 | Neutral count badge invisible in HC; TabBar badge covers icon without ring |
| DD3-08 | nit | Sidebar.html.tpl:30 | Rail drops "Due 4" count |
| DD3-09 | nit | TemplateAdminList filter bar; components.css:1332-1336 | Mixed control heights in one toolbar row at coarse pointer |

Limit noted by the auditor: round-3-gate/11-qa.log was still running when read (gate in progress).
