# Triage: AK Default 1.0.1, review round 2, source, CSS and documents

Date: 2026-12-20. Triage and fixes by a Claude subagent, starting from commit `2439862`. An independent review of these fixes is still open.
Status of every fix: IMPLEMENTED. Paths are relative to `design/ak-default/` unless they start with `ai/`.

| Source | Findings | Fixed | Rejected | Needs the owner |
|---|---|---|---|---|
| Design audit (DA2-1 to DA2-6, `ak-default-1.0.1-r2-design-audit.md`) | 6 | 6 | 0 | 0 |

## Design audit

| ID | Severity | Verdict | Fix | Test |
|---|---|---|---|---|
| DA2-1 | minor | Fixed | The cut was in all four modes, not only in high contrast. The ring of a single avatar stays inside the separator, and the next avatar covers an eighth of the size, separator included (`source/components.css:625-632`). A visible change: changelog and migration row. A neutral avatar has an edge in hc, hc-dark and with the OS contrast setting, alone and in a group (`color-border-strong`); light and dark stay as they are | `avatar-overlap.mjs`: 16 of 32 combinations of mode, direction and size cut before, 0 now. `avatar-edge.mjs`, read from pixels: 13:1 or more for every avatar in high contrast (3:1 needed); before, 1:1 for the neutral tone. QA run on the Avatar card. **Known limit of the fix:** with fallback fonts the widest pair, "MW", is still cut by up to 1 px; the script reports it and does not judge it. IBM Plex Sans was not installed, so the result with the real font is not known |
| DA2-2 | minor | Fixed | In the open state the name is one line with an ellipsis and has a `title` with the full text (`source/components.css:1149`, `source/previews/SwipeActions.html.tpl:8`). The closed row shows a name in full | QA run; screenshot at 320 px |
| DA2-3 | minor | Fixed | Token description, README and layout page name the controls; every platform (`source/model.ts:294`, `source/templates/layout.md.tpl:26`, `README.md:84`) | List compared with the rules in `source/components.css` that use the token |
| DA2-4 | minor | Fixed | "Check requests" uses the Link pattern: new tab, icon and hint, in both languages (`source/previews/TemplateFlowStates.html.tpl:19`). Text and hint share one element, because at 320 px separate ones broke words. The sentence about the idempotency key is marked as behaviour that the card does not show (`source/docs.ts`, TemplateFlowStates) | QA run, ARIA snapshot; screenshot at 320 px |
| DA2-5 | nit | Fixed | The glossary and the locale page name both week starts (`source/templates/content.md.tpl:3`, `source/build.ts:468`) | `Intl.Locale.getWeekInfo()`: ar-EG first day 6 (Saturday), en-GB first day 1 (Monday) |
| DA2-6 | nit | Fixed | Never more than four tiles in a row (`components/TypeSpecimen/preview.html:21`) | 4 + 4 tiles from 900 to 1920 px, 2 per row at 640 px, 1 at 320 and 390 px; page width there 417 px, inside the accepted 420 px |

Open for a native speaker, text unchanged: "مراجعة الطلبات" for "Check requests" can also read as the request type "Review".

## Evidence

Folder `ai/prep/evidence/ds-1.0.1/r2-source/`. `SHA256SUMS` was not written again.
