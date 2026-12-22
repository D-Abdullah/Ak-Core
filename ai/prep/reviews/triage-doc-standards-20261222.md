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
