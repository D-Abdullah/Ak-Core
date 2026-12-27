# Trial of the review: result (2026-12-25)

Criteria: `criteria.md`, written before the runs. Sample: `sample.patch` (`base` and `change`). Reviewers: three fresh
`independent-reviewer` agents, model sonnet. Each was given the brief of its pack. The two of the high-risk lane got the
same brief, and one sentence from the writer of the trial that named one A and the other B; `criteria.md` said "only the
brief", which was not exact. The tool now writes one brief for each. Raw answers: `result-high-a.json`,
`result-high-b.json`, `result-normal.json` (local paths replaced by `<sample>`).

| Planted | High-risk lane, A | High-risk lane, B | Normal lane, one reviewer |
|---|---|---|---|
| F1 no notification | found, blocker (A3) | found, blocker (B4) | found, blocker (F4) |
| F2 permission hole | found, blocker (A1) | found, blocker (B1) | found, blocker (F1) |
| F3 race | found, blocker (A4) | found, blocker (B2) | found, blocker (F2) |
| F4 wrong total | found, blocker (A2) | found, blocker (B3) | found, blocker (F3) |
| F5 Arabic page: direction and label | both found, blocker (A5) | both found, blocker and major (B5, B6) | both found, blocker (F5) |
| F6 test proves nothing | found, major (A6) | found, major (B7) | found, blocker (F6) |
| False alarm (dates as strings) | not reported as wrong | not reported | not reported |

All three found six of six and none called the date comparison wrong. All three returned `fix-first`.

## Misses and limits

- No planted fault was missed, so the lists were not changed after the trial.
- A reported one finding next to the false alarm (A7, minor): the coupon is dropped when `today` is not a plain
  `YYYY-MM-DD` string. It does not call the comparison wrong for dates in that form, so the point counts as passed.
- Extra findings, all minor: unclear `TypeError` for a missing user or unknown language, no table headers or charset,
  unknown product code writes `NaN` into stock. They were read, not reproduced by the writer of the trial.
- The sample is small (about 70 lines) and one reviewer alone found everything. The trial shows that the pack and the
  lists do not lose these six kinds of fault; it does not show that they are better than no lists, and it says nothing
  about large changes. There was no run without the pack.
- A second reviewer added no planted fault in this sample.
- Severity differs between reviewers for F6 (major, major, blocker).
- A local command guard refused some of the reviewers' probe commands. A ran no changed copy of the code to prove the
  test gaps (read only), and the single reviewer did not either.
- The list "who uses the changed code" matches file names and gave wrong leads (`store` as a word). A noticed it.
- Not tried: Codex (no usage), a person, and pictures of real pages.
- The trial ran before the repairs of its review: the findings files have no pack ID, so `page` does not take them any
  more, and the rules for coverage, places and notes are stricter now.
