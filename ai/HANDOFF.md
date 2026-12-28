# Live state

The one state file of the agents: what is true now, ten lines at most per batch. Plan: [waves/ak-default-2.0-plan.md](waves/ak-default-2.0-plan.md), graph with the status of every task: [waves/ak-default-2.0.json](waves/ak-default-2.0.json). Finished batches with their proofs, limits and backlog: [waves/ak-default-2.0-log.md](waves/ak-default-2.0-log.md). Decisions that still bind: [DECISION-INDEX.md](DECISION-INDEX.md); newest: PD-148 to PD-194. Everything in `prep/` is history.

**Leader:** the session `ebf50772` (since 2026-12-28; the session `2c6b47af` has ended). A new session writes its own name here first; a session that no longer stands here stops writing.

## Now (2026-12-28, the owner has answered; on the way to STOP 1)

- **Active plan:** `~/.claude/plans/pasted-content-id-62c6-you-are-pure-newt.md`, version 2, approved; T1 to T4 and T9 done, T5 to T8 left. The newest order of the owner wins over it; the older one is in `.scratch/notes/owner-message-2026-12-27.md` (only on this laptop).
- **Pull request 35 was merged early by the owner**, at `715f7a22`; `main` is `a3f6c5f3`. It holds neither the last fixes nor the MIT License nor the release texts. No revert. Nothing is published. No new work goes to `agent/claude/ak-default-2.0`.
- **Answers of the owner** (PD-191 to PD-194, on `agent/claude/ds2-rel-records`): BL-102 and BL-103 stay named limits for 2.0.1; the points of the phone test come later; which old folders go; four GitHub settings. No more questions until STOP 1.
- **Release commit: `6e6e9984c23878aa11c8816670223e54cbfcc3bc`** on `agent/claude/ds2-release` (worktree `wt-ds2-release`), pushed. `fill.sh` accepted it (147 components, 673 tokens). **Draft pull request 36** to `main` is open; its text comes from `.scratch/notes/release-pr-body.md`.
- **Passed on its files:** negative 373, behaviour 1423 checks, copy 139, hooks 417, 0 failed (`.scratch/joined.GqRIxv`). Trial of the owner steps 299, rehearsal 49 steps, 0 failed, both on `5304501b`. Nothing below `design/` changed after the suites.
- **Running since the release commit:** the full gate into `ai/evidence-staging/ds-2.0.0/release/` (`SUMMARY.txt` must name the release commit and end with `overall=PASS`); 11 steps passed, the browser step was still open at the last look.
- **Reviews of the release commit do not agree.** The fresh reviewer: PASS, four minor points and two nits. Codex (three packs, static reading, 88 of 169 files; `ai/reviews/codex-review-20261228T00*.json`, not committed yet): `fix-first`, 1 blocker (block 1 may tag a later commit of `main` that differs only below `ai/`), 13 major, 7 minor. A fresh reviewer now rules on the blocker and each major finding; its result decides whether a new release commit is needed. The minor points of both go to `ai/BACKLOG.md`. The detached worktree `wt-review-6e6e9984` belongs to the Codex run; remove it after STOP 1 is prepared.
- **Then:** commit the gate result (only `ai/evidence-staging/`), fix only a blocker, major or high finding (a fix outside `ai/` makes a new release commit and a new gate), fill the text of pull request 36, take it out of draft, STOP 1.
- **Stops:** 1, the merge of the new pull request (the owner gets the release commit id, the gate summary, both verdicts, the number and the command); 2, the blocks 0 to 2 of `ai/waves/release-2.0/owner-release.md`; 3, the last pull request with the `AGENTS.md` block. Drafts of T8: `.scratch/t8-drafts/` (not committed before 2.0.0 is published).
- **Heavy suites one after the other, with `TMPDIR` on the disk**, in a new folder below `.scratch/`. Disk: 104 GB free on 2026-12-28; under 40 GB it goes into NEEDS YOU.
- **Cleanup at the end:** `wt-ds2-t2.2b` and the Kilo folder stay. Three commits are on no branch (`4671ea6d` in `review-rc101`, `460d77a3`, `3615de07`) and get a local branch first. `wt-ds2-fix-behaviour` has 44 uncommitted built files that nobody compared yet: it stays out until then.

## Waits for the owner

The full list with commands: `.scratch/notes/owner-list.md` (only on this laptop). Every final message writes it out.

1. Nothing blocks. Open: is the Arabic for "Running check…" in the sample application of the copy right (BL-012, `texts.ts` line 42)? Next: STOP 1, the merge of the new pull request.
2. Later: the blocks of the release, the last pull request, the project copy with the seven global settings ([guide](../tooling/global-settings/README.md)), the GitHub settings, the cleanup block.

## To know while working

- A Docker network that starts or stops makes Chromium drop requests (`ERR_NETWORK_CHANGED`): false findings. Read the first finding before you search for a fault.
- `run.ts --only` voids its result when any file of the design folder of that checkout changes during the run.
- Decided for all sample pages: request 1042 is "Confirm the reading room floor plan", 1045 "Update the records policy" (due 5 March), the paid request 1051 "Annual report review" (949.50); times are in UTC+02:00.
- Reviews: Codex when it answers, otherwise a fresh `independent-reviewer` at once (PD-159); Codex has usage again: it answered two reviews on 2026-12-26 (09:23 and 09:26 UTC, `codex-cli` 0.179.0), so it is the first choice again for what Claude wrote. Agents are Sonnet (PD-165). Release bar: no blocker, major or high finding open (PD-156).
- Briefs `.scratch/notes/brief-*.md`, points of the owner `.scratch/notes/points/<nn>.md` (never in Git), run log `.scratch/notes/run-log.md`. Backups of all local branches: `~/ak-core-backups/`.
- New backlog, minor: the Bash guard needs about 20 ms per command line, so a command of 450 lines or more can pass its limit of 10 seconds; `gh api graphql -F query=@file` and a direct `PATCH` of `git/refs/heads/main` pass it. A changed date in `ai/CHANGES-FROM-AK-CORE.md` of a copy is not noticed. Shop pages: typing `25` key by key leaves the total at the price for 2; the range error of the quantity field has no live region.
- `/tmp` can run out of file entries (`df -i /tmp`) while it has free space; Chromium then crashes in the middle of a suite. Read why a test failed before you count it as "fails on the old code".
