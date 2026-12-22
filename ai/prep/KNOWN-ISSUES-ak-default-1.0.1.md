# AK Default 1.0.0 — known issues, deferred to 1.0.1

Update 2026-12-22: the owner approved the release of 1.0.1 (A3.8, PD-131). The full gate passed again on the release commit `72360b6` (`ai/prep/evidence/ds-1.0.1/release-gate/SUMMARY.txt`); the owner signs the tag and publishes.

Update 2026-12-20 (plan phase A3): the Status column shows the state in the 1.0.1 release candidate of that day. Its gate, its reviews and the approval
followed on 2026-12-22, see the line above. The rest of the text is as the owner approved it.

Status: owner-approved on 2026-12-14 (PD-016 in `ai/prep/DECISIONS.md`). The release bar is "no critical/high finding open; lower findings recorded here".
The owner's words (relayed verbatim, 14:49:57Z): "أيوه موافق. طبعا كل حاجة لازم تبقى متسجلة، لو في أي أخطاء لازم تبقى متسجلة،
وكل حاجة لازم تبقى متوثقة بأفضل توصياتك واقتراحاتك."

None of the open items is a defect seen in the shipped cards. K-01 and K-02 are gaps in the checks. K-03 was a real runtime defect and is fixed in 1.0.0.

| # | Source | Severity (source) | Issue | Status | Recommendation |
|---|---|---|---|---|---|
| K-01 | Codex final review P2-CSSQA-01 (`ai/prep/evidence/ds-1.0.0/final-review/codex/`) | major (check gap) | The QA target-size check measures native controls and focusable elements only. Custom-role interactive elements that are not focusable are not measured. | **Fixed in the 1.0.1 candidate** (22aba64, negative tests K1 to K3) | Add every supported interactive ARIA role to the shared target selector in `qa/run.ts`, and add a negative test (a 30 px `role="button"` span). First task of 1.0.1, because target size is the only check that failed at the final gate. |
| K-02 | Codex final review P4-01 | major (check gap) | The domain-term lint skips a term in every card if any glossary row allows it. It is not context-aware. A grep of all cards found no domain terms today. | **Fixed in the 1.0.1 candidate** (bd5096f, negative tests C1, C2) | Replace the global allow-list with per-file, per-line reviewed exceptions (file, term, reason), and keep K-04 in the same change. |
| K-03 | Codex final review P3-01 | minor | Angular `ak-tabs.ts`: an out-of-range selected index left no tab focusable. | **Fixed in 1.0.0** | Fixed with a `current` index clamped to the tabs that exist. Angular `ngc` typecheck and the `npm run platforms` check pass. |
| K-04 | Content round 2 decision | — | "reserve" was taken out of the domain denylist because it flagged "reserve space" in the Gallery README. "reservation(s)" is still listed. | Owner-approved for 1.0.0; **made context-aware in the 1.0.1 candidate** (bd5096f, negative test C3) | Make it context-aware together with K-02. |
| K-05 | Content round 2 decision | — | Generic finance samples are kept: "Invoices" in DataGrid, and a price per request in PricingTable and PriceDisplay, with no tax rate. | Owner-approved | Keep them. Invoices and prices are generic to most products. Do not add domain-specific pricing. |
| K-06 | Process | — | The focused tech and design re-review of the content round-2 fixes (93a3926) stopped at the usage limit. The owner then dropped further review rounds. The fixes were checked by build ×2, 117 lint cases, typecheck and the final gate. | **Fixed in the 1.0.1 candidate**: two audits, 78 findings, all fixed (`ai/prep/evidence/ds-1.0.1/k06-audit/triage.md`). The independent re-check is open (A3.7) | Run one ds-design-auditor pass on the 64 rewritten cards before the next release. Arabic copy and the meaning of EN/AR pairs are where a human or auditor adds most. |
| K-07 | Process | — | The full 112-card QA was not re-run after the final `.ak-tab` CSS fix. Only `Tabs` and `TemplateAdminDetail` use that class, and both pass in all modes, densities and directions. | **Superseded by the gate on 1.0.1** (owner decision PD-041, 2026-12-22; CONFLICT-PREP-025): result in `ai/prep/evidence/ds-1.0.1/final-gate/SUMMARY.txt`. The tag `ak-default-v1.0.0` was never run in full after its last CSS change | None. The recommendation of 1.0.0, history: run `tooling/validators/ds-qa-round.sh` once on the release tag, detached (`setsid nohup`, ~1 h). This is the cheapest full proof. |
| K-08 | Deferred by owner (2026-12-13) | — | Product-type templates, APCA contrast, and tests on real devices and screen readers. | Deferred, 1.0.x | Do the screen-reader pass (VoiceOver and TalkBack on one form, one dialog and one data grid) first. The automated checks cannot cover it. |
