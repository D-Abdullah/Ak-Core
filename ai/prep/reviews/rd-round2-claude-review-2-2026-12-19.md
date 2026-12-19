# Independent review 2 — AK-Core R&D round 2 (rounds R2-38 and R2-39) and `STATUS.md`

- Reviewer: fresh-context Claude subagent (general-purpose, read-only; writer ≠ reviewer). Codex review: PENDING
  (the adapter runs on the owner's machine only).
- Date: 2026-12-19. Scope: the diff `eee0504..7e84634`, limited to (1) the new root `STATUS.md`, every claim checked
  against the state records, and (2) `docs/rd/AK-CORE-RD-ROUND2.md` Sections 6.8 and 10 and the rows CONFLICT-RD-52
  and CONFLICT-RD-53, checked against the decision registers.
- Not in scope, and so not independently reviewed: the answers and rounds recorded after the first review
  (`rd-round2-claude-review-2026-12-19.md`, file as committed at 00:16Z), including R2-27 to R2-37 and Section 6.7.
- Verdict: PASS WITH FINDINGS (0 blocker, 5 major, 9 minor). The dispositions below were written by the author and
  were not re-reviewed.

| ID | Severity | Finding (short) | Disposition |
|---|---|---|---|
| RV3-01 | major | `STATUS.md` listed the adapter self-test as waiting for the owner; it is done (commit `4476859`, `ai/prep/evidence/codex-selftest/SUMMARY.txt`: 5/5 at 2026-12-19T01:52:35Z) | Fixed in `STATUS.md`: only the update tests and Codex round 4 remain. The setup hand-off files still list it; they belong to the setup work and were not edited here (reported to the setup thread) |
| RV3-02 | major | The "Waiting for the owner" list was incomplete: leaked token rotation (PRB-SD-030), the other pending owner decisions in `ai/prep/PROBLEM-REGISTER.md` section 7, CONFLICT-SD-07 open | Fixed: three rows added, with a note that the list of 2026-12-18 holds entries decided or done since |
| RV3-03 | major | Step 1 was called "last checks" while the next step added the automatic-merge pipeline, which the roadmap record does not hold and which needs CR-RD-15 | Fixed: the pipeline is shown as decided (D-RD-447) but blocked on CR-RD-15 and CONFLICT-RD-47; status reworded to "review rounds" |
| RV3-04 | major | "Independent Claude review recorded" had no scope limit; the first record predates R2-27 onward | Fixed in `STATUS.md` and in the supplement (Sections 11 and 13): both reviews named with their scope, and what had no independent review is stated |
| RV3-05 | major | D-RD-420 ("three gateways ready") against D-RD-507 and D-RD-512 (two ready first, Stripe and Tap on need) with no recorded override | Fixed: the register row D-RD-420 and Section 4 carry the narrowing; Section 6.8 and CONFLICT-RD-48 state it. The owner answered the card D-RD-512 on exactly this point, so no new card |
| RV3-06 | minor | Pull request 5 was still a draft when `STATUS.md` said it waits for the owner's merge; the AK Default 1.0.1 approval is not waiting yet | The pull request is marked ready with this commit; the 1.0.1 approval moved to "Decisions waiting" with a note |
| RV3-07 | minor | "OI-13 to OI-21": OI-19 does not exist | Fixed: "OI-13 to OI-18, OI-20 and OI-21" |
| RV3-08 | minor | "Each conflict waits for its change request": CONFLICT-RD-16, 19 and 45 are marked resolved | Fixed |
| RV3-09 | minor | K-08 is deferred to 1.0.x, not 1.0.1. Related drift: `CHANGELOG.md` still says AK Default 1.0.0 is "pending owner approval" | K-08 fixed in `STATUS.md`. The changelog line belongs to the AK Default work and was not changed here (reported) |
| RV3-10 | minor | Section 6.8 heading ended at D-RD-528 although it decides D-RD-529 and 530; "the text below is decided" covered a line that says "not decided" | Fixed: heading range and the sentence |
| RV3-11 | minor | "A project enables one by ADR" was attributed to D-RD-463; CONFLICT-RD-52 omitted D-RD-529 and named no cluster | Fixed: attributed to the recommendation of Section 6.7 (CONFLICT-RD-48); CONFLICT-RD-52 cites D-RD-529 and CR-RD-16 |
| RV3-12 | minor | D-RD-516 says a gateway change is shown in the status file; nothing says how a run-time change reaches a file generated from repository records | Recorded as an open point for CR-RD-16 in Section 6.8, with a RECOMMENDATION |
| RV3-13 | minor | "`IMPLEMENTED`" for `STATUS.md` contradicted "Nothing here is `IMPLEMENTED`" | Reworded: the file was added by hand; its generator and freshness check are `PLANNED` |
| RV3-14 | minor | HANDOFF block said "draft PR 4"; pull request 4 is merged | Fixed |
