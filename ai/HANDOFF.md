# Live state

The one state file of the agents: what is true now, ten lines at most per batch. Plan: [waves/ak-default-2.0-plan.md](waves/ak-default-2.0-plan.md), graph with the status of every task: [waves/ak-default-2.0.json](waves/ak-default-2.0.json). Finished batches with their proofs, limits and backlog: [waves/ak-default-2.0-log.md](waves/ak-default-2.0-log.md). Decisions that still bind: [DECISION-INDEX.md](DECISION-INDEX.md); newest: PD-148 to PD-189. Everything in `prep/` is history.

**Leader:** the session `2c6b47af` (since 2026-12-27, 20:30 Cairo). A new session writes its own name here first; a session that no longer stands here stops writing.

## Now (2026-12-27, the owner patch is in, the last fixes before the release commit run)

- **Active plan:** `~/.claude/plans/pasted-content-id-62c6-you-are-pure-newt.md`, version 2, approved by the owner; T1 to T4 done, T9 and T5 running.
- **Patch applied:** CR-050 is in as `2efd5734`, pushed, equal to the reviewed patch; hook tests 417 passed. Pull request 35 is open; agents never merge it.
- **Answers of the owner: 2A, 3A, 4A** (PD-187, PD-188, PD-189). Number PD-186 is kept for the approval row, which is written with the release commit.
- **Release branch:** `agent/claude/ds2-release` (`2c5f1c5c`, worktree `wt-ds2-release`). The re-check passed; its fixes (`agent/claude/ds2-recheck-fixes`, `9faf226b`, passed by the reviewer) are joined into it. The full suites run on that final state with `.scratch/notes/joined-suites.sh` (logs in `.scratch/joined.*`); nothing is edited or built there until they end.
- **Look approved by the owner on 2026-12-27.** The newest order of the owner covers the way to the end of the plan; verbatim in `.scratch/notes/owner-message-2026-12-27.md` (only on this laptop).
- **Texts and records are written, pushed, not joined:** `agent/claude/ds2-rel-texts` (`ba1606ee`) and `agent/claude/ds2-rel-records` (`50524a99`). They are joined only after the last trial. The orchestrator writes the row PD-186, fills in condition O-6 and rebuilds; without that row the build refuses the texts. Not started: the new text of pull request 35, the drafts of T8.
- **Open release condition O-1:** BL-096 to BL-099 (typed text at a root size of 200%, faint Arabic emphasis, a chart with a month of days on a phone, popups under CSS `zoom`) count as major by PD-080, and the owner has not accepted them. A writer reproduces and fixes them on `agent/claude/ds2-last-four` (brief `.scratch/notes/brief-last-four.md`). Then: review, join into `ds2-release`, suites again, and the known limits in the texts and the rows in the records follow the result. A fix that changes the look at normal size is shown to the owner before the release commit. BL-002 (total of the sample cart while the number is out of range) also belongs in the known limits.
- **2A is joined.** BL-011 (last row of the command palette) did not reproduce: a test was added, no style change. Looks changed: BL-007 on phones, BL-004 where Arabic emphasis stands in a heading, BL-010 with twelve months on a phone; BL-003, BL-009 and BL-037 only with large text or zoom. New for the backlog: text typed into a field does not grow when only the root font size is 200% (it does with the large-text preference).
- **Order of the owner from here:** (1) suites on the final joined state; (2) `owner-steps-test.sh` and `rehearse.mjs` again, before the texts; (3) join `agent/claude/ds2-rel-records` and `agent/claude/ds2-rel-texts`; the texts also say that the phone test was before the last look fixes and that those were tried in Chromium only; (4) T6; while the gate runs, drafts of T8 in `.scratch/`, not committed. `ds2-release` is pushed after every joined step.
- **Stops:** the merge of pull request 35 (the owner gets the release commit id, the gate summary and both verdicts); the blocks 0 to 2 of the release; the last pull request.
- **At the joins:** the open points of texts and records are in `.scratch/notes/state-while-waiting.md`; the rows that the ten fixes close leave `ai/BACKLOG.md`.
- **Heavy suites one after the other, with `TMPDIR` on the disk**, in a new folder below `.scratch/`.
- **Disk space (PD-174):** 109 GB free on 2026-12-27. Under 40 GB free it goes into NEEDS YOU. Kept: `wt-ds2-t2.2b` (one uncommitted file), the calm home page, and every worktree that is not joined.

## Waits for the owner

The full list with commands: `.scratch/notes/owner-list.md` (only on this laptop). Every final message writes it out.

1. Nothing now. Next: merge pull request 35, when the release commit id, the gate result and both reviews are there.
2. Later: the blocks of `ai/waves/release-2.0/owner-release.md`, the last pull request, the project copy with the seven global settings.
3. Nothing waits: the seven global settings, [guide](../tooling/global-settings/README.md).

## To know while working

- A Docker network that starts or stops makes Chromium drop requests (`ERR_NETWORK_CHANGED`): false findings. Read the first finding before you search for a fault.
- `run.ts --only` voids its result when any file of the design folder of that checkout changes during the run.
- Decided for all sample pages: request 1042 is "Confirm the reading room floor plan", 1045 "Update the records policy" (due 5 March), the paid request 1051 "Annual report review" (949.50); times are in UTC+02:00.
- Reviews: Codex when it answers, otherwise a fresh `independent-reviewer` at once (PD-159); Codex has usage again: it answered two reviews on 2026-12-26 (09:23 and 09:26 UTC, `codex-cli` 0.179.0), so it is the first choice again for what Claude wrote. Agents are Sonnet (PD-165). Release bar: no blocker, major or high finding open (PD-156).
- Briefs `.scratch/notes/brief-*.md`, points of the owner `.scratch/notes/points/<nn>.md` (never in Git), run log `.scratch/notes/run-log.md`. Backups of all local branches: `~/ak-core-backups/`.
- New backlog, minor: the Bash guard needs about 20 ms per command line, so a command of 450 lines or more can pass its limit of 10 seconds; `gh api graphql -F query=@file` and a direct `PATCH` of `git/refs/heads/main` pass it. A changed date in `ai/CHANGES-FROM-AK-CORE.md` of a copy is not noticed. Shop pages: typing `25` key by key leaves the total at the price for 2; the range error of the quantity field has no live region.
- `/tmp` can run out of file entries (`df -i /tmp`) while it has free space; Chromium then crashes in the middle of a suite. Read why a test failed before you count it as "fails on the old code".
