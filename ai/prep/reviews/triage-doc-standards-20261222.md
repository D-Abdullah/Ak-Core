# Triage: document standards (B4.1)

Reviewer: Codex through the review adapter, level deep, static review of the diff. Writer: Claude Code. The reviewer had the diff only; `AK-CORE.md` and foundation 11 of AK Default were not in its input.

## Round 1: `codex-review-20261222T193453Z-244071.json`, base `a89d40d`, commit `ef77364`

12 major, 10 minor (B41-01 to B41-22). All accepted and answered in `5bfbf39`.

## Round 2: `codex-review-20261222T194603Z-450035.json`, base `ef77364`, commit `5bfbf39`

5 major, 6 minor. Closed from round 1: B41-04, 06, 13, 14, 16 to 19, 22. All new findings accepted. Most concern the filled sample, not the rules.

| Finding | Severity | Answer |
|---|---|---|
| B41-03a a paper hand-out entered late can promise one tool twice | major | Rule changed at the root: a reservation ends when staff close the day, after the paper loans are entered (BR-04, FR-005, FR-010, ACC-05, ACC-12). A released item is never brought back |
| B41-09 a released loan that comes back breaks retention and the limit of three | major | Closed by the same change: the item keeps its member and counts until the day is closed |
| B41-02 a repeated request is answered before the rights are checked | major | Fixed: rows 1 and 2 are checked first (FR-002, ACC-18); the standard asks for it in the question "Twice" |
| B41-12 a second return has two answers | major | Fixed: the state table names repeated events; the standard asks for it |
| B41-05 two requests for the same member get the wrong refusal | major | Fixed: FR-003 speaks of two different members; for one member the table answers |
| B41-03b the move of a pick-up day does not name the member's request | minor | Fixed |
| B41-07 "taken until 30 June" is not always true | minor | Fixed in the error text and in UX-01 |
| B41-08 a reminder that waits at the email service | minor | Fixed: only the report "delivered" counts at 18:00; ACC-17 |
| B41-10 CF14 against the table of three options | minor | Fixed: the table stays and carries "For information" |
| B41-11 no home for errors in a Lite project | minor | Fixed |
| B41-20 the load test runs out of free days | minor | Fixed: fixed list of requests that do not overlap; the number of tools is calculated; 99% must succeed |

Question of the reviewer: "active membership" is now defined (opened by staff for one person after the fee is paid, one for each person).

## Round 3: `codex-review-20261222T195406Z-581842.json`, base `5bfbf39`, commit `44ddb3a`

3 major, 2 minor. Closed: eight of the eleven findings of round 2. All new findings are about one idea of the sample: loans that are written on paper and entered later. Every correction of it opened a new hole, in three rounds.

| Finding | Severity | Answer |
|---|---|---|
| B41-R3-01 cancelling or moving frees a tool that left on paper | major | The idea is removed from the sample: a tool leaves the desk only when the hand-out is recorded. The tablet has a second way into the network; without both, the desk waits. FR-010, ACC-12, API-05 and API-06 are gone, their numbers are not used again, and the sample says why |
| B41-R3-02 a day closed too early has no clean repair | major | Gone with it; there is no closing of the day by hand |
| B41-R3-03 the journey says "released" although the day may be open | major | Gone with it: the release runs at 18:00 again |
| B41-R3-04 lock against a repeated entry | minor | Gone with it |
| B41-R3-05 the client file promises a next free day in every case | minor | Fixed |

This was the last of the three Codex rounds. The removal is checked by a fresh Claude reviewer (below). The six standards themselves have no open finding since round 2; the open points were in the filled sample.

## Round 4: fresh Claude reviewer (`independent-reviewer`), commit `2163e49`

This was the reserve after three Codex rounds, with the whole worktree as input. Result: FAIL, 1 major, 9 minor, no blocker. "The six standards teach no wrong rule. The removal of paper loans is clean." All findings are in the filled samples; all accepted.

| Finding | Severity | Answer |
|---|---|---|
| R4-01 "next pick-up day" gives another answer than ACC-03; after closing time today was still a pick-up day | major | Fixed: both uses are defined, closing time is in the definition; ACC-19 |
| R4-02 no case for a good repeat; row 2 forgets a caller without membership; same key with other content | minor | Fixed: row 2, ERR-REQUEST-KEY, ACC-18, ACC-20, ACC-21 |
| R4-03 dropped IDs without the status `retired` | minor | Fixed: FR-010, ACC-12, API-05, API-06 |
| R4-04 the mobile network of the tablet has no owner and no cost | minor | Fixed: duty and cost note in the client file, IR-03 with the behaviour at closing time |
| R4-05 two emails are missing in the PRD | minor | Fixed |
| R4-06 the call list can hold a tool that came back | minor | Fixed; ACC-26 |
| R4-07 cases with more than one "When" | minor | Fixed: ACC-09, 15 and 16 are split (ACC-22 to ACC-25) |
| R4-08 fields that a requirement names are not in the data section | minor | Fixed: days late, extended; the section names what is cut |
| R4-09 a kernel module without a requirement | minor | Fixed: CP-05, FEAT-06, FR-012 |
| R4-10 the lock on the member's row can break ARCH-01 | minor | Fixed: MOD-02 owns the memberships |

Not checked by the reviewer: outside sources, the SQL of the ADR sample (its status is `NOT RUN`), legal wording.

## Round 5: fresh Claude reviewer on the change only, `2163e49..3e1bf37`

Result: **PASS**, no blocker, no major, 9 minor. R4-01 to R4-06 and R4-10 closed, R4-07 to R4-09 closed in part. The six cases ACC-01, 03, 19, 20, 21 and 26 were worked out by hand and give the expected results.

| Finding | Severity | Answer |
|---|---|---|
| D-01 a return during a network failure is late in the SRS, not in BR-05 | minor | Fixed: "returned" means recorded, in the BRS and in the client file |
| D-02 memberships without a data row | minor | Fixed: DR-03 and ENT-03 are named as cut |
| D-03 the offline half of FEAT-06 has no requirement | minor | Fixed: FR-013 |
| D-04 split cases are not linked | minor | Fixed |
| D-05 place of the request-key check | minor | Fixed: between rows 2 and 3 |
| D-06 "is reserved again" sounds automatic | minor | Fixed |
| D-07 the mobile network is a fact in the TRD and a condition in the client file | minor | Fixed: AS-02 |
| D-08 three copies of the call-list rule are old | minor | Fixed |
| D-09 two cases without day or free tool | minor | Fixed |

These last nine corrections are small and were checked by the writer and the validators only, not by another reviewer.
