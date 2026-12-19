# Independent review — Master Implementation Plan 3.0.0 (CR-028)

| Field | Value |
|---|---|
| Date | 2026-12-19 |
| Reviewed | Commit `a74c5e6` on branch `claude/project-thread-0t9au6`: `AK-Core-Master-Implementation-Plan.md` 3.0.0, `docs/change-requests/CR-028-master-plan-3.0.md`, `docs/change-requests/INDEX.md`, `STATUS.md`, `CHANGELOG.md` |
| Reviewer | Claude subagent with a fresh context (read-only). Same model family as the author: reduced independence |
| Input given to the reviewer | The owner's request (translated), the two owner card decisions, the project rules, nine checks. Not given: the author's reasoning or conclusions |
| Result | 20 findings: 1 blocker, 9 major, 10 minor. Verdict of the reviewer: "do not merge as is"; all are text fixes |
| Disposition | All 20 dispositioned below by the author. The fixes were **not** reviewed a second time |
| Codex review | Pending on the owner's machine: `tooling/agents/run-codex-review.sh path AK-Core-Master-Implementation-Plan.md` |

## Findings and dispositions

| ID | Severity | Finding (short) | Disposition |
|---|---|---|---|
| RV-01 | blocker | The 24-week declaration conflicts with documents the plan does not own (BRS CON-10, AS-07, RK-01; PRD; TRD TR-03; `AK-CORE.md` Part 28 and D4; `readme.md`), and CR-028 said "plan only" | Fixed. The plan no longer declares the window superseded: it reports that the forecast cannot meet it; CON-10 stays the recorded constraint; MP-C-05 lists every location; task B6 amends all of them in one change request at CP-5. Header, CR-028 (title, reason, impact), INDEX, CHANGELOG and STATUS reworded |
| RV-02 | major | CP-5 and the new task series inside AK-PREP contradict `AK-CORE.md` (Parts 26 and 28, T9) and `readme.md`; no conflict row | Fixed. MP-C-09 added; the amendment is scheduled in phase B batch 1; the AK-PREP note in section 6 and section 12 name it |
| RV-03 | major | The tidy would delete cited evidence; the acceptance could not detect broken citations; log compression breaks `file:line` citations; wrong `sha256sum` directory; no owner decision before removals | Fixed. Dated snapshots and cited one-off scripts get a banner and are not removed; a path is removable only when no tracked file cites it; new task A1.3 (owner approves the removal list); acceptance adds `backtickPathsMissing` and a full-text search; compression moved to CR-RD-13 part 2; command corrected; rollback added |
| RV-04 | major | Merge pipeline: forgeable review record, check implementations not on the hold list, review path without the owner's machine undefined, no kill switch or negative trials, catch-all `CODEOWNERS`, no drafting task for the no-merge-rule change request, timing against B8 undefined | Fixed. S1b.0 added (how each review runs; automatic merge stays off if it cannot run without the owner's machine); review check posted by the reviewer's own identity; hold list extended; `CODEOWNERS` narrowed; kill switch; negative trials in S1b.6; the change request is in batch 1; timing rule: not an AK0 criterion, live before AK3; risk PR-16 added |
| RV-05 | major | Owner decisions cited as closed without a `PD` record; "four batches" presented as the card answer; CR-028 applied before approval | Fixed. PD-018 to PD-020 written in this pull request; MP-D-02 reworded (the batch content is the plan's proposal). CR-028 status reworded: the text exists only on the pull-request branch and reaches `main` only by the owner's merge. Not changed: the plan text is in the pull request, because the owner asked for the plan in a pull request |
| RV-06 | major | `ai/prep/HANDOFF.md` not updated | Fixed. Update block added (step 1 closed, order of work, resume point) |
| RV-07 | major | Cited records existed only on the setup branch | Resolved by the merge of pull request 7 into `main` and of `main` into this branch; MP-C-04 evidence reworded |
| RV-08 | major | `STATUS.md`: time in the future, stale and contradicting rows, duplicate rows | Fixed. `STATUS.md` rewritten on top of the `main` version: step 1 closed, new next steps, order-of-work table, K-08 wording, one pull-request row |
| RV-09 | major | Readiness list not executable; RP-16 circular; RP-04 not in D-RD-431; reference project without tasks | Fixed. Closing rule with evidence location and an owner closing record; RP-16 is now a start rehearsal; RP-04 cites the plan's proposal; tasks REF.1–REF.3 with hosting and rough size |
| RV-10 | major | Forecast omits T-DS, S1b and the reference project; the rule starts from the upper end of the baseline | Fixed. Three rows added (T-DS marked "not sized"); the starting point of the rule and the cross-check (week 48 to 66) are stated |
| RV-11 | minor | "One owner stop per phase" is not true; DD-12 timing | Fixed. Rule 2 renamed "Named owner stops"; DD-12 is due before A3.3 |
| RV-12 | minor | DS2.4 needs a scorer that is built later | Fixed. The rubric is fixed in DS2.1 and applied by the existing auditors; the automated scorer re-scores in AK6 |
| RV-13 | minor | READMEs in protected or tool-loaded folders; B8 freeze needs owner-applied edits | Fixed. Those folders are excluded; B8 names the owner step |
| RV-14 | minor | MP-C-03 undercounted the order differences | Fixed. All differences listed |
| RV-15 | minor | B0.1 omitted findings that are only reported | Fixed. B0.1 covers every finding whose label is not `VERIFIED` |
| RV-16 | minor | Review brief format differs from D-RD-471 | Fixed. Rule 2 of section 0 uses the D-RD-471 format; 13.1 points to it |
| RV-17 | minor | Roadmap steps 3 and 4 without output and acceptance; phase B estimate optimistic | Fixed. Tasks B4.1 and B4.2 added; estimate widened to four to eight weeks and 8 to 24 owner hours (INFERENCE) |
| RV-18 | minor | Two truth rows without an allowed status; "done in" wording; CP-4 open | Fixed |
| RV-19 | minor | Phase letters collide with lane letters | Fixed by a naming note in section 0. Not renamed |
| RV-20 | minor | Record details: INDEX first line, CONFLICT-PREP-017 row, `readme.md` private, review record missing, `governance.md` path, unnamed patch, fonts decision by an agent, CP-5 with pending Codex reviews | Fixed, except `readme.md` (stale text is corrected in plan task A1.4, not in this pull request) |

## What the reviewer checked and found correct

- Preservation: every line removed from 2.0.0 is listed in CR-028 2.1; 106 `T` rows and 11 `PREP` rows match 2.0.0; sections 2, 4 and 7 untouched.
- Reference checker: 0 broken links before and after; the only new unresolved ID is CR-029 (planned).
- Arithmetic of sections 15 and 18.
- Inventory numbers of section 12.1 (file counts, duplicate evidence copies, folders without a README).
- About 75 cited IDs sampled; all exist.
- Named scripts and files exist, except the planned ones.
- The 16 clusters are covered exactly once.
- Tables well formed; English only; no client names; no protected path touched.

## Not verified by the reviewer

The owner's message and card times; the GitHub API read for repository visibility; Markdown lint (not installed); Codex review (not reachable from the cloud session); vendor facts.
