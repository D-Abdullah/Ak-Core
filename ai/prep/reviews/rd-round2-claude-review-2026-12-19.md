# Independent review — AK-Core R&D round 2 (version 0.3.0 draft)

- Reviewer: fresh-context Claude subagent (general-purpose, read-only; writer ≠ reviewer). Codex review: PENDING
  (the adapter runs on the owner's machine only).
- Date: 2026-12-19. Scope: `docs/rd/AK-CORE-RD-ROUND2.md`, `docs/rd/AK-CORE-RD-ROUND2-DECISIONS-1..3.md` and the
  diff of `docs/rd/AK-CORE-RD.md`.
- Reviewer's stated checks: all four round-2 files in full; the master diff (additive only); about 110 D-RD
  citations including every one in Sections 3, 5 and 9; every `AK-CORE.md` line cited in Section 9;
  `tooling/agents/README.md:20`; the master file's D-RD-001..068, QB-025, KA-017 and OI-07.
- Reviewer's stated limits: PR numbers, research sources, facts F-02..F-12 and the AK Default `AssistantChat`
  component (CONFLICT-RD-29) were not checked.
- Verdict on the draft: PASS WITH FINDINGS (0 blocker, 11 major, 7 minor). Dispositions below were applied before
  the first commit of version 0.3.0. The dispositions were written by the author and were not re-reviewed.

| ID | Severity | Finding (short) | Disposition |
|---|---|---|---|
| RV2-01 | major | Round-1 decisions changed with no conflict row (D-RD-011, 012, 054, 053, 018) | Added CONFLICT-RD-37, 38, 39, 40; override lists extended in the supplement §13 and the master change summary |
| RV2-02 | major | Spec lines 960, 961, 1461, 1441 (admin MFA, token model, one Valkey) changed without a conflict | Added CONFLICT-RD-41, 42, 43. The MFA reading is a RECOMMENDATION for the owner to confirm in CR-RD-10 |
| RV2-03 | major | Agents deploy alone to a staging that runs on the production server; a Compose project is not a security boundary | Added CONFLICT-RD-44; owner card posted (D-RD-406, recommended: restricted CI deploy path); §5 and §6.4 reworded |
| RV2-04 | major | A nightly off-server copy bounds loss to 24 h, not to the 15-minute target | CONFLICT-RD-24 rewritten; owner card posted (D-RD-407, recommended: continuous encrypted log shipping, key off the server) |
| RV2-05 | major | The safeguard for "agreement only on request" missed the risk and cited a rule with no ID | §5 row rewritten; owner card posted (D-RD-409, recommended: ready template, signed or waived in writing) |
| RV2-06 | major | Feedback button: the ZIP cannot sit behind the password; feedback is untrusted text | Owner card posted (D-RD-412); §5 row and OI-14 point to it |
| RV2-07 | major | Default-on memory lacks notice, an expiry value and a rule for eval cases | Owner card posted (D-RD-411); §5 row states the retention tension |
| RV2-08 | major | Hosted runtime decided with no safeguard; it bypasses the in-process gateway | Owner card posted (D-RD-408); §5 and the HANDOFF say it stays off until decided |
| RV2-09 | major | Pending cards shown as decided | The "how we use AI" paragraph removed from §3; D-RD-073 safeguard marked PROPOSED; §6.1 heading limited to R2-08; staging load-test line and the anonymous-visitor extras labelled RECOMMENDATION |
| RV2-10 | major | HANDOFF order contradicted the master; clusters rested on unanswered rounds | HANDOFF rewritten: master order kept (CR-RD-01..06 first), a cluster is drafted only when its rounds are fully answered, baseline list and inputs extended; a note added to the master HANDOFF |
| RV2-11 | major | "Client approves a gate"; automatic merge of pin bumps without review | §3 row 6 reworded (the owner records `UI-APPROVED` with client evidence, D-RD-153); owner card posted for the allow-list (D-RD-410, recommended: no version bumps) |
| RV2-12 | minor | Wrong or incomplete line citations | Fixed: line 585; GSAP 1886 and Lenis 1887; RTO ≤ 1 h added; CONFLICT-RD-18 lines extended |
| RV2-13 | minor | Decisions that look opposed with no stated reading | Added §9.1 "Intended readings" |
| RV2-14 | minor | Register header claimed all rows are dated decisions; round count; ranges include rule rows | Header reworded in all three registers; "27 rounds" stated; §6.6 column header clarified |
| RV2-15 | minor | Rows that lost their content | Eleven rows enriched from the research wording (D-RD-142, 146, 185, 216, 219, 233, 234, 244, 255, 274) |
| RV2-16 | minor | Label and wording mismatches | §11.4 reworded; F-10 marked UNVERIFIED; UNVERIFIED defined in §2; "hashed" claim tied to D-RD-053 |
| RV2-17 | minor | Cluster mapping not checkable by ID | §10 maps split rounds by D-RD ID; parts corrected; CONFLICT-RD-31 mapped to CR-RD-14 |
| RV2-18 | minor | Checker does not index R&D IDs; stale path wording; private pricing practice stored in D-RD-071 | HANDOFF verification reworded; conflict-file path fixed; D-RD-071 trimmed to the rule only and the old CONFLICT-RD-37 (pricing practice) removed |

Out of scope, noted for the owner: `AK-CORE.md` line 585 contains the owner's own name in the ownership clause
(a canonical file; not changed from this thread).
