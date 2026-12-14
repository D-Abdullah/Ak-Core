# AK Default 1.0.0 — known issues, deferred to 1.0.1

Status: PROPOSED. It applies only if the owner approves the relaxed release bar ("no critical/high open"; see
`design/ak-default/governance/qa-report.md` §19). None of these is a defect seen in the shipped cards; most are gaps in the checks.

| # | Source | Severity (source) | Issue | Planned fix |
|---|---|---|---|---|
| K-01 | Codex final review P2-CSSQA-01 (`ai/prep/evidence/ds-1.0.0/final-review/codex/`) | major | The QA target-size check selects native controls and focusable elements only. Custom-role interactive elements that are not focusable are not measured. | Add the supported interactive ARIA roles to the shared target selector. |
| K-02 | Codex final review P4-01 | major | The domain-term lint skips a term in every card if any glossary row allows it. It is not context-aware. The current grep found no domain terms. | Keep context-sensitive terms in the results and require a reviewed exception for each use. |
| K-03 | Codex final review P3-01 | minor | Angular `ak-tabs.ts:42`: if the selected index is out of range after the tab list changes, no tab can take focus. | Clamp the selected index when tabs or the model change. |
| K-04 | Content round 2 decision | — | "reserve" was taken out of the domain denylist because it flagged "reserve space" in the Gallery README. "reservation(s)" is still listed. | Make the term context-aware (see K-02). |
| K-05 | Content round 2 decision | — | Generic finance samples are kept: "Invoices" in DataGrid, and a price per request in PricingTable and PriceDisplay, with no tax rate. | Owner to confirm these count as neutral. |
| K-06 | Process | — | The focused tech and design re-review of the content round-2 fixes (93a3926) stopped at the usage limit. The owner then dropped further review rounds. The fixes were checked by build ×2, 117 lint cases, typecheck and the final gate. | Run one auditor pass in 1.0.1. |
| K-07 | Process | — | The full 112-card QA was not re-run after the final `.ak-tab` CSS fix. Only `Tabs` and `TemplateAdminDetail` use that class, and both pass in all modes. | The next full gate covers it. |
| K-08 | Deferred by owner (2026-12-13) | — | Product-type templates, APCA contrast, and tests on real devices and screen readers. | 1.0.x |
