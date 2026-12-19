# Triage — CR-SD-09 Codex review round 3 (2026-12-19)

Input: `codex-review-20261219T011024Z-28209.json` (diff 8229628..9473451; 3 blocker, 6 major, 1 minor).
Writer: Claude Code (thread session). Owner decision for this round (question window 2026-12-19 ~01:20Z): "Harden
patterns again": fix all ten, then Codex round 4. My recommendation was different: ship step 1 with the launcher
locked and isolate unattended runs (dedicated OS user or container without GitHub credentials) by ADR before AK0,
because matching shell text is not a security boundary. That recommendation stays recorded as the revisit trigger
below. Fix commits: d0ad716, 4th-round follow-up for the guard regex. Evidence in session: test-unattended.sh 117/117
(`ai/prep/evidence/test-unattended-20261219T0230Z.txt`).

| ID | Sev | Decision | Change | Verification |
|---|---|---|---|---|
| F-01 | blocker | Accepted | Guard reduces every path-like word to its basename (/usr/bin/git, ./gh), blocks env/command/xargs forms, `$(...)`, inline interpreter code (python -c, perl -e, node -e, ruby -e, php -r), ANSI-C quoting, a variable or substitution as a command word, `. file`, `source`, `exec $X` | guard cases 30-80 (blocks) and the pass cases |
| F-02 | blocker | Accepted | Gate check: exactly one JSON object (empty or whitespace file refused), explicit "OK" token, pending approval refused whatever else the file holds, both akBuild and workflow checked when both exist | launcher cases "empty PROGRESS.json", "pending approval next to a runnable akBuild" |
| F-03 | blocker | Accepted | Journal records digest and mode of the prepared bytes, written before each write; verification compares bytes and mode; undo checks both | update tests (owner terminal): mode-only change -> CONFLICT |
| F-04 | major | Accepted | Guard calls the approver for any review-adapter call and blocks unless it allows; task adapter, draft-PR wrapper, launcher, selftest blocked by the guard | guard cases "changed adapter", "task adapter", "bash run-codex-review.sh" |
| F-05 | major | Accepted | Local remote configuration compared before every query; query pinned to the launch URL and run from `/` (no repository config) | code review; live AC-10 |
| F-06 | major | Accepted | Any failed or invalid invocation stops the run (no continuation without a validated CHECKPOINT) | code review; live AC-10 |
| F-07 | major | Accepted | One `jq -s` parse: exactly one object, cost finite and >= 0, turns integral and >= 0, last line after trailing empty lines only must equal the status line | code review; live AC-10 |
| F-08 | major | Accepted | Every journal append checked; "end" marker; undo reads and validates the whole journal before changing anything | update tests: malformed journal -> 65, nothing changed |
| F-09 | major | Accepted | Branch re-checked before and after every invocation (BRANCH_CHANGED, exit 4) | code review; live AC-10 |
| F-10 | minor | Accepted | Review adapter leaves `ai/(prep/)evidence/codex-selftest/runs/` out of diff exports (with a note of how many files) and refuses them in path mode | selftest rerun by the owner |

Residual risk (unchanged in kind): the guard inspects command text, not what a written script does at run time; the
remote digest is the backstop for refs, not for GitHub API writes without ref changes. Revisit trigger: before the first
unattended run (AK0), decide by ADR whether runs need an isolated environment without GitHub credentials.
