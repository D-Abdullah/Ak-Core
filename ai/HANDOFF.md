# Live state

The one state file of the agents: what is true now, ten lines at most per batch. Plan: [waves/ak-default-2.0-plan.md](waves/ak-default-2.0-plan.md), graph with the status of every task: [waves/ak-default-2.0.json](waves/ak-default-2.0.json). Finished batches with their proofs, limits and backlog: [waves/ak-default-2.0-log.md](waves/ak-default-2.0-log.md). Decisions that still bind: [DECISION-INDEX.md](DECISION-INDEX.md); newest: PD-148 to PD-189. Everything in `prep/` is history.

**Leader:** the session `2c6b47af` (since 2026-12-27, 20:30 Cairo). A new session writes its own name here first; a session that no longer stands here stops writing.

## Now (2026-12-28, 01:45 Cairo; newest, wins over the section below)

- **Pull request 35 was merged early by the owner**, at 715f7a22; main is a3f6c5f3. It holds neither the last fixes nor the MIT licence nor the release texts. No revert. Nothing is published. No new work goes to agent/claude/ak-default-2.0.
- **The last four fixes are joined and BL-099 stays a named limit.** agent/claude/ds2-release is 39014c34, pushed, with the new main merged in. All suites run on it since 01:34 (results in .scratch/joined.HEs7y3); nothing writes into wt-ds2-release until they end.
- **Not joined:** ds2-rel-records (2a0b0a7d), ds2-rel-texts (b4eb81f4) and ds2-rel-order (this branch: the release steps after the early merge).
- **Open on this branch:** owner-release.md lines 12, 13, 18, 19 and 70 still name pull request B, and owner-steps-test.sh must push a merge commit as main, as GitHub makes it. The app lost its connection, so the editing tools did not run. After that: .scratch/notes/order-trial.sh runs the trial and the rehearsal.
- **Questions to the owner** wait for an answer: BL-102 and BL-103, the points of the phone test, old worktrees, GitHub settings. Answers go into DECISIONS.md from PD-191.
- **Then:** join order, records and texts; a new draft pull request from ds2-release to main; the release commit, the full gate, two reviews; STOP 1.

## Now (2026-12-28, the last four points are fixed and in their re-check)

- **Active plan:** `~/.claude/plans/pasted-content-id-62c6-you-are-pure-newt.md`, version 2, approved by the owner; T1 to T4 done, T9 and T5 running.
- **Patch applied:** CR-050 is in as `2efd5734`, pushed, equal to the reviewed patch; hook tests 417 passed. Pull request 35 is open; agents never merge it.
- **Answers of the owner: 2A, 3A, 4A** (PD-187, PD-188, PD-189). Number PD-186 is kept for the approval row, which is written with the release commit.
- **Release branch:** `agent/claude/ds2-release` (`9faf226b`, worktree `wt-ds2-release`), pushed. All suites passed on it: negative, behaviour 1339 checks, copy 139, hooks 417, 0 failed (logs in `.scratch/joined.Qg7lId`). Negative and behaviour run again after the last four fixes are joined (`.scratch/notes/joined-suites.sh`).
- **Look approved by the owner on 2026-12-27.** The newest order of the owner covers the way to the end of the plan; verbatim in `.scratch/notes/owner-message-2026-12-27.md` (only on this laptop).
- **Texts and records are written, pushed, not joined:** `agent/claude/ds2-rel-texts` (`ba1606ee`) and `agent/claude/ds2-rel-records` (`50524a99`). They are joined only after the last trial. The orchestrator writes the row PD-186, fills in condition O-6 and rebuilds; without that row the build refuses the texts. Every release date is the day of the release commit; the approval stays 2026-12-27. The drafts of T8 are ready in `.scratch/t8-drafts/` (not committed). The new text of pull request 35 is a draft with open places in `.scratch/notes/pr35-body.md`. Since 2026-12-28 one writer per branch corrects them for the last four fixes, on top of `b273c08b`; read `git log` of both branches before going on.
- **Open release condition O-1:** `agent/claude/ds2-last-four` (`b273c08b`, pushed, not joined, a direct descendant of `ds2-release`) fixes BL-096, BL-097 and BL-098. BL-099 (centred calendar and filter panel under CSS `zoom`) stays a named limit for 2.0.1, confirmed by the owner on 2026-12-28. The first review failed with three major findings; the one fix pass is finished. Running now: the re-check of only those findings (no third round; files in `.scratch/recheck-last-four/`) and the whole behaviour suite (`.scratch/fix-last-four/behaviour-2.txt`). After both pass: build without a change, typecheck, language and links in `wt-ds2-last-four`, then a fast-forward join into `ds2-release`, push, and the other suites. The before and after pictures were sent to the owner on 2026-12-28.
- **2A is joined.** BL-011 (last row of the command palette) did not reproduce: a test was added, no style change. Looks changed: BL-007 on phones, BL-004 where Arabic emphasis stands in a heading, BL-010 with twelve months on a phone; BL-003, BL-009 and BL-037 only with large text or zoom. New for the backlog: text typed into a field does not grow when only the root font size is 200% (it does with the large-text preference).
- **Order of the owner from here:** (1) join the last four fixes, suites again; (2) `owner-steps-test.sh` and `rehearse.mjs` again, before the texts; (3) join `agent/claude/ds2-rel-records` and `agent/claude/ds2-rel-texts`; the texts also say that the phone test was before the last look fixes and that those were tried in Chromium only; (4) T6. `ds2-release` is pushed after every joined step.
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
