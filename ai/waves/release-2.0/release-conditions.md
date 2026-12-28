# Release conditions of AK Default 2.0.0

Every condition for the release that CR-031, CR-046 or [DECISIONS.md](../../DECISIONS.md) sets, read on 2026-12-27, with its evidence and one result:

- **met**: the evidence exists now.
- **changed by the owner**: a later decision of the owner replaced or dropped it.
- **open**: not met yet. The last column says what closes it. No release commit is made while a row of the first table is open, except the rows that the release commit itself closes (marked "with the release").

2.0.0 was published on 2026-12-28 ([release](https://github.com/D-Abdullah/Ak-Core/releases/tag/ak-default-v2.0.0)). This file is kept as the reading before the release; the rows are not rewritten. The decision row that row O-1 announces is PD-195.

This file approves nothing. `DS/` = `design/ak-default/`, LOG = [ak-default-2.0-log.md](../ak-default-2.0-log.md), gate 3 = `ai/evidence-staging/ds-2.0.0/gate-3/SUMMARY.txt` (head `56ba032d`, 2026-12-26, all 14 steps passed; 151 of 151 cards, 198,386 checks, 0 findings, 1228 behaviour checks).

## Open now

| # | Condition | Source | Why it is open | What closes it |
|---|---|---|---|---|
| none | No condition is open | | | |

## Closed since the first reading

| # | Condition | Closed by | Result |
|---|---|---|---|
| O-1, first part | No blocker, major or high finding is open; accessibility and Arabic or right-to-left findings count as major (PD-080, PD-156) | PD-187: nine fixed, BL-011 did not reproduce (a test was added), BL-005 accepted for 2.0.1. BL-096, BL-097 and BL-098: fixed, branch commit `b273c08b`; BL-099 accepted by name for 2.0.1 by the owner on 2026-12-28 ([BACKLOG.md](../../BACKLOG.md)). First review of these fixes: failed, three major findings; one fix pass. BL-102 and BL-103, added after the fixes, carry the same mark; accepted by name for 2.0.1 by the owner on 2026-12-28 (PD-191) | Re-check of only these findings on `b273c08b`: two closed; the emphasis fix had one side effect in the row headings of two tables, repaired in `26580337` with a test that fails without it. No third round (CR-046 rule 5): the two reviews of the release commit cover that repair. New minor points: BL-104 and BL-105. Met |
| O-1, second part | The two accessibility points that the reviews of the release commit found (they count as major, PD-080) | BL-106 and BL-107, accepted by name for 2.0.1 by the owner on 2026-12-28 (typed in the session `ebf50772`). `ai/DECISIONS.md` must stay as in the release commit until the tag, so the PD row follows in the last pull request. The release notes do not name the two | met |
| O-2 | The deprecation and versioning rule has the approved new wording (CR-031 4.1) | `b4d792d7` on `agent/claude/ds2-rel-texts` | met with the join of the release texts |
| O-3 | The build fails when a component still reads a deprecated name (CR-031 4.2) | `b4d792d7`, cases AL-5 and AL-6 | met with the join of the release texts |
| O-4 | Every licence of what is published fits MIT (PD-184, PD-185) | PD-188: the contrast report, `apca-w3` and `colorparsley` are removed (`ffe2fd2c`, `7bb621fe`) | met |
| O-5 | Each open minor finding has a task and a target release (PD-080) | [BACKLOG.md](../../BACKLOG.md), joined | met |
| O-7 | `tooling/session/` and the active `plan.mjs` are protected (PD-182, CR-050) | the owner patch, `2efd5734` | met |
| O-6 | The owner steps are tried on the state that holds the MIT change (T9); `LICENSE` is in the archive and the MIT notice is in the copy (order of the owner, 2026-12-27) | 2026-12-28, on `5304501b` with a simulated release commit on top: `owner-steps-test.sh` 299 passed, 0 failed, both licence texts compared byte by byte in bash and zsh; `tooling/copy/rehearse.mjs` 49 steps, 0 failed. The steps and the copy tools did not change after it | met |
| O-8 | Full QA gate on every card, on the release commit (CR-031 6.1 (2)) | `ai/evidence-staging/ds-2.0.0/release/SUMMARY.txt`, 2026-12-28, head `6e6e9984`: all 14 steps passed, `overall=PASS`; 151 of 151 cards, 198,386 counted checks (11,275 of them skipped texts), 0 findings outside the 3 entries of `qa/accepted.json`, 1423 behaviour checks, 0 failed | met |
| O-9 | Two separate reviews of the release commit, by nobody who wrote it (CR-046 rule 5, PD-159) | 2026-12-28, on `6e6e9984`. Fresh reviewer: pass, four minor points and two nits. Codex, static reading of 88 of 169 changed files: fix first, 1 blocker, 13 major, 7 minor (`ai/reviews/codex-review-20261228T00*.json`). They disagreed, so a third, fresh reviewer ruled on the blocker and every major finding: pass, none stands as blocker or major; four rejected, one already corrected, the others minor | met; the two accessibility points are in the second part of O-1. Minor points: BL-108 to BL-116 |
| O-10 | The owner approves, before the merge, in a row that the build compares (CR-031 6.1 (5), PD-181) | PD-186 in [DECISIONS.md](../../DECISIONS.md), sentence typed by the owner on 2026-12-27; the build passes with it | met with the release commit |
| none | No full text of another company is in the current files (finding about third-party texts) | PD-189 (`bdee9f06`, `17a18d55`); older tags and the history still hold them | met |

## Release bar of CR-031, section 6

| Condition | Source | Evidence | Result |
|---|---|---|---|
| Zero open findings of any severity | 6.1 (1) | Replaced by "no blocker, major or high" with two limits: PD-080, PD-156. See O-1 | changed by the owner |
| Three review rounds, then the owner decides | 6.1 (1) | Replaced by one review, one fix pass and a re-check: CR-046 rule 5, PD-159 | changed by the owner |
| Scores of three judges reach the thresholds; no blind comparison is lost | 6.1 (3), 6.2, 6.3 | Dropped: PD-149, CR-046 section 3. Section 6.4 has no effect without scores | changed by the owner |
| Migration checks and transforms | 6.1 (4), 6.5 | Dropped: PD-149, CR-046 section 3. `DS/governance/migration.md` says what a product changes by hand | changed by the owner |
| Screen-reader pass | 6.1 (4), PD-081 | Dropped: PD-183. The release texts say that no screen reader was used | changed by the owner |
| Page speed: LCP at most 2.5 s, CLS at most 0.1 | 6.2 | `DS/qa/results/page-speed.md`: the slowest template is `TemplateWebHome`, 2120 ms and 0.078; text sent compressed (PD-167) | met |

## Answers and scope of CR-031

| Condition | Source | Evidence | Result |
|---|---|---|---|
| Full scope | Q1, PD-082, PD-149 | Coverage table in [ak-default-2.0-plan.md](../ak-default-2.0-plan.md), section 7; the rows below | met |
| Typefaces and their licences | Q3, PD-078, ADR-0022 | `DS/exports/fonts/` with `LICENSES.md` and three licence texts | met |
| Chart library within its size limit | Q4, PD-079, ADR-0024 | ECharts 6.1.0, five chart types; 198,175 of 200,000 bytes compressed, a check fails above it (LOG, T2.3 and later) | met |
| Direction of charts | ADR-0024 rule 6 | Mirrored in Arabic: PD-170 | changed by the owner |
| No token is removed | Q5, PD-077 | Cases AL-1 to AL-4; the build passed in gate 3 | met |
| No name leaves without an alias | Q5, PD-077 | Exception for three Hero classes only: PD-177 | changed by the owner |
| Four neutral recipes | Q7, B3.5 | `DS/foundations/12-recipes.md` | met |
| Four round-1 decisions stay | Q9, PD-082 | Nothing in 2.0 changes them on purpose; not tested one by one. The register row PRB-DS-019 still reads "needs a decision" although PD-082 gave it | met |
| Twelve page patterns | 3.3 | All cards of the table exist, `TemplateStates` included; covered by gate 3 | met |
| Motion levels, three signature moments, reduced motion | 3.4, B1.3, B2.3, ADR-0023 | Cases M-1 to M-9 and R2-06 in `DS/qa/negative.test.ts`. The level of a theme is declared, not enforced (LOG) | met |
| Eight illustrations with a licence record | 3.5, B1.8, B2.5 | Eight SVG files and `LICENSES.md` in `DS/exports/illustrations/` | met |
| Two demo themes on the twelve patterns, theme check | 3.8, B1.5, B3.6 | `DS/exports/brands/`, `DS/qa/theme-pages.ts` (T3.5). Charts keep the default colours (LOG) | met |
| Contrast report that never fails a build | 3.9, B1.7, PD-167 | The report and its two packages are removed: PD-188. The WCAG contrast checks are unchanged | changed by the owner |
| Pass on real devices | 3.9, B3.7, CR-046 section 3 | Done by the owner on an iPhone and an Android phone, acceptable on both. Models, system versions and a result per page were not noted: PD-182. The test was before the last look fixes, which were tried in Chromium only (BL-100) | met |
| Reference kits for Angular and Expo | B2.6 | Gate 3, step `10-platforms` | met |
| Page speed is measured on every template | B1.9 | `DS/qa/results/page-speed.md` | met |
| Own approval of the owner for each batch | section 5 | Replaced by the approved plan: CR-046 section 3, PD-148 | changed by the owner |

## CR-046 and the decisions

| Condition | Source | Evidence | Result |
|---|---|---|---|
| 2.0 enters `main` only after 1.0.1 is tagged | PD-148 | `ak-default-v1.0.1` is signed and published: PD-162 | met |
| No open major row of the design system in the problem register | PD-163 | Read by script on 2026-12-27: no major or blocker row `PRB-DS-*` is open. 40 of them carry the status `FIXED-UNVERIFIED`: old findings of the 1.0.0 audit whose fix nobody checked one by one for this release; gate 3 covers the cards, not each finding. PRB-DS-065 is accepted as a false alarm. Open major rows of other families (agent setup, prompts, tools) are not about the design system | met |
| Ten more components | PD-161 | T2.1 to T2.4 are joined (LOG) | met |
| The 28 improvements | PD-164, PD-180 | T4.27 to T4.30 are joined (LOG) | met |
| Known findings of 1.0.1 are closed | PD-163, T5.7 | LOG, T5.7: no known finding of 1.0.1 is left; PRB-DS-266 is closed | met |
| Final review of the whole change | T5.3, PD-175 | "Fix first", fixes T5.4a to T5.4i, re-check of both parts passed (LOG) | met |
| Tested owner block for the release, tested steps for the copy | PD-162 | Tried in T5.6 and T5.8; the new trial is O-6 | met |
| Alerts of GitHub on dependencies | plan of the release, T5 | Four on `main` on 2026-12-28, three moderate and one low: `cron-parser` and `minimatch` in the lock file of the project skeleton, `minimatch` twice in that of the Expo kit. Nothing that is shipped uses them at run time (BL-031); the updates are planned for 2.0.1 | met |
| English only, and no secret in the history | PD-160, PD-184 | `check-language.mjs` 0 findings; history scan of 2026-12-27: 6 hits, none a real secret | met |
| The owner sees every change of look before the release commit | PD-187 | Approved by the owner from before and after pictures: on 2026-12-27, and on 2026-12-28 for the last four points (PD-190) | met |

## Records corrected

The rows PRB-DS-012, PRB-DS-017 and PRB-DS-019 of [PROBLEM-REGISTER.md](../../PROBLEM-REGISTER.md) were older than the facts and are corrected (2026-12-27).
