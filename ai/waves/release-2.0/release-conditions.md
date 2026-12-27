# Release conditions of AK Default 2.0.0

Every condition for the release that CR-031, CR-046 or [DECISIONS.md](../../DECISIONS.md) sets, read on 2026-12-27, with its evidence and one result:

- **met**: the evidence exists now.
- **changed by the owner**: a later decision of the owner replaced or dropped it.
- **open**: not met yet. The last column says what closes it. No release commit is made while a row of the first table is open, except the rows that the release commit itself closes (marked "with the release").

This file approves nothing. `DS/` = `design/ak-default/`, LOG = [ak-default-2.0-log.md](../ak-default-2.0-log.md), gate 3 = `ai/evidence-staging/ds-2.0.0/gate-3/SUMMARY.txt` (head `56ba032d`, 2026-12-26, all 14 steps passed; 151 of 151 cards, 198,386 checks, 0 findings, 1228 behaviour checks).

## Open now

| # | Condition | Source | Why it is open | What closes it |
|---|---|---|---|---|
| O-1 | No blocker, major or high finding is open; **accessibility and Arabic or right-to-left findings count as major** | PD-080, PD-156 | The reviews called some of these findings minor, and nobody applied the second half of PD-080. In [BACKLOG.md](../../BACKLOG.md) eleven findings of the design system itself carry the mark A11Y/RTL: BL-001, BL-003 to BL-011 and BL-037 | The owner chooses: fix them before the release, or accept them by name for 2.0.1. BL-012 is about the sample application of the copy, and BL-039 is dropped as a condition by PD-183 |
| O-2 | The deprecation and versioning rule has the approved new wording | CR-031 4.1 | `DS/source/templates/gov.md.tpl` lines 81 and 87 still have the old wording | The approved words go in with the release texts (T5) |
| O-3 | The build fails when a component still reads a deprecated name | CR-031 4.2 | Only the first half is built: a released name that is gone needs a row (`DS/source/check-aliases.ts`, cases AL-1 to AL-4). 2.0.0 has no deprecated token, so nothing is broken | The second half and its two cases go in with the release texts (T5) |
| O-4 | Every licence of what is published fits MIT | PD-184, PD-185 | The contrast report needs `apca-w3` 0.1.9 (restricted licence), which brings `colorparsley` 0.1.8 (AGPL v3). Both are test-only; none of their code is in the repository or the archive | The owner chooses: remove the report and the package, or keep them for tests only and name them in `NOTICE.md` |
| O-5 | Each open minor finding has a task and a target release | PD-080 | `ai/BACKLOG.md` is written but not joined | Its join |
| O-6 | The owner blocks are tried on a state that holds the MIT change; `LICENSE` is in the archive and the MIT notice is in the copy | order of the owner, 2026-12-27 | T9 is not joined | `owner-steps-test.sh` on the state with T9, before the release commit |
| O-7 | `tooling/session/` and the active `plan.mjs` are protected | PD-182, CR-050 | The patch is proven and reviewed, not applied | The block of the owner |
| O-8 | Full QA gate on every card, on the release commit | CR-031 6.1 (2) | Gate 3 passed on an older commit | With the release: `ds-qa-round.sh` on the release commit |
| O-9 | Two separate reviews of the release commit, by nobody who wrote it | CR-046 rule 5, PD-159 | Needs the release commit | With the release |
| O-10 | The owner approves, before the merge, in a row that the build compares | CR-031 6.1 (5), PD-181 | The approval was given on 2026-12-27; its row PD-186 is written with the release commit | With the release |

## Release bar of CR-031, section 6

| Condition | Source | Evidence | Result |
|---|---|---|---|
| Zero open findings of any severity | 6.1 (1) | Replaced by "no blocker, major or high" with two limits: PD-080, PD-156. See O-1 and O-5 | changed by the owner |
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
| Contrast report that never fails a build | 3.9, B1.7, PD-167 | `DS/qa/results/contrast-apca.md`. The answer to O-4 may remove it | met |
| Pass on real devices | 3.9, B3.7, CR-046 section 3 | Done by the owner on an iPhone and an Android phone, acceptable on both. Models, system versions and a result per page were not noted: PD-182 | met |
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
| Alerts of GitHub on dependencies | plan of the release, T5 | Two, both moderate, neither can be exploited in what is shipped; the updates are planned for 2.0.1 | met |
| English only, and no secret in the history | PD-160, PD-184 | `check-language.mjs` 0 findings; history scan of 2026-12-27: 6 hits, none a real secret | met |

## Records to correct with the release

These rows of [PROBLEM-REGISTER.md](../../PROBLEM-REGISTER.md) are older than the facts: PRB-DS-017 says that no fonts are shipped (they are, since T1.1); PRB-DS-019 waits for a decision that PD-082 gave; PRB-DS-012 is done except for the screen reader (PD-183, BL-039).
