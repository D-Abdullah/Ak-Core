# Triage: reviews of the team tools, round 1

Date: 2026-12-22. Reviewed: commit `b8f9668` (base `5fda503`, 42 files, 151,675 characters). High risk (agent configuration), so two reviewers: Codex through the new adapter, level final (03:11:01Z to 03:16:05Z, 304 s; JSON `codex-review-20261222T031101Z-1250095.json`), and Claude `independent-reviewer` with a fresh context (03:11Z to about 03:32Z). Codex: 7 major, 5 minor, 1 nit. Claude: **FAIL**, 2 major, 4 minor, 6 nits.

The Codex run was also the first live run of the new adapter: one part, exit 0, one metrics line.

| # | Finding | Codex | Claude | Decision |
|---|---|---|---|---|
| 1 | The reviewed branch supplies the splitter, prompt and schema of its own review, and the README said that it cannot steer the reviewer | F-03 (part) | F-01 major | Fix: byte comparison with a direct `git diff`, a named warning in prompt, log and result, and honest documentation. The influence is reduced, not removed |
| 2 | In rounds 2 and 3 the branch's own `AGENTS.md` became the trusted context | – | F-02 major | Fix: always from `origin/main` |
| 3 | The coverage check trusts the manifest | F-03 major | F-01 | Fix: with row 1 |
| 4 | A source file that git calls binary ends in a successful review | F-01 major | – | Fix: media and archive types are named; any other binary file stops the review |
| 5 | An exclusion of a file also hides a folder of that name | F-02 major | F-08 nit | Fix: exact names |
| 6 | The heavy-job lock ends before the job when the wrapper is stopped | F-04 major | F-04 minor | Fix, with tests for TERM and KILL |
| 7 | The owner's command blocks go on after a failed step | F-05, F-06 major | F-05 minor | Fix; the owner runs nothing before (PD-112) |
| 8 | The result is written under its final name before it is complete | F-07 major | – | Fix: staging file and rename |
| 9 | Lock files are left out as "generated from reviewed sources" | – | F-06 minor | Fix: they are reviewed |
| 10 | Eight of 15 mutations pass the offline tests | – | F-03 minor | Fix: one test each |
| 11 | Exit codes, exit 137, changed brief, metrics of parts, load value, scope text in the metrics, test list | F-08 to F-11 | F-07, F-09, F-11 | Fix |
| 12 | One git process per file, long file lists | F-12 minor | – | In part: the complete input is measured and the list is shortened. Batching is rejected: 1,512 files take 5 seconds |
| 13 | Old limits and a fixed fault in `HANDOFF.md`; no log paths in the splitter proof | – | F-10, F-12 | Fixed in the handoff. The logs of the two Codex runs lay in a temporary folder: see the note in the proof |
| 14 | A test fixture contains an injection sentence | F-13 nit | – | No change: it is the input of a negative test |

**Question of the Codex review:** the hook of this repository does not block `.claude/agents`, `.claude/skills` and `.claude/output-styles`, but `tooling/claude/project/README.md` says that only the owner copies files there, and the global agent rules protect all of `.claude/`. The decisions of the owner (rows 14 to 30) name the content, not who writes the files. So the direct edits of the agent on the branch `agent/claude/team-tools` are a **breach of that rule, not an exception the owner gave**. None of these files is in the decisions pull request. Before the branch is taken up again, these edits leave it and become text that the owner applies. (Corrected on 2026-12-22 after finding R05 of the review of the decisions pull request.)

**Not covered by the reviews:** `tooling/tests/test-agent-setup.sh` did not finish in the Claude review (127 of 165 steps passed, 0 failed, then its time limit). The final run on the fixed commit must be complete.
