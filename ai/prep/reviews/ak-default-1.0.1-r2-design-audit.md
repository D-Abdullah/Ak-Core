# Design and copy audit of AK Default 1.0.1, round 2 (ds-design-auditor, commit 2439862)

Condensed from the auditor's report. DA-1 to DA-14 of round 1 are closed (DA-8 as an accepted difference).
6 open: 4 minor, 2 nit. Paths are relative to `design/ak-default/`.

| ID | Severity | Location | Finding | Proposed fix |
|---|---|---|---|---|
| DA2-1 | minor | source/components.css:624-626, :617 | In hc and hc-dark the avatars of a group lose the ring that a single avatar has, and the overlap cuts the initials | Keep the inset outline together with the separator ring; smaller overlap |
| DA2-2 | minor | source/components.css:1137-1142, SwipeActions | At 320 px the open row breaks the name inside words (the text column is about 64 px) | Ellipsis on the name in the open state, or a shorter sample name |
| DA2-3 | minor | source/model.ts:294, README.md:84, foundations/04-space-layout.md:35, source/templates/layout.md.tpl | The 24 px pointer target is still documented as "Admin only"; the CSS applies it on every platform | Name the controls that it applies to |
| DA2-4 | minor | source/previews/TemplateFlowStates.html.tpl:19 | "Check requests" is a plain link beside a form that promises to keep the answers; the README mentions an idempotency key that the card does not show | Open in a new tab with the hint of the Link pattern, or document the behaviour |
| DA2-5 | nit | foundations/10-content-glossary.md:3, foundations/08-locale.md | The glossary says Monday-first for both locales (DS-50); the locale page and the Arabic cards start on Saturday | One answer, or a recorded conflict |
| DA2-6 | nit | components/TypeSpecimen/preview.html:21 | At 1280 px the mode tiles split 5 and 3, so the first row mixes the languages | Wider minimum, so that 4 fit in a row |

Not checked by the auditor: a native review of the Arabic, the QA runner on 2439862, a real forced-colours session, screen
readers, touch devices, every state of every changed card at every width. A new doubt for the native speaker: "مراجعة الطلبات"
for "Check requests" can also read as the request type "Review".
