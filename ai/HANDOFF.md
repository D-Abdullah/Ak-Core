# Live state

The one state file of the agents: what is true now, ten lines at most per batch. Plan: [waves/ak-default-2.0-plan.md](waves/ak-default-2.0-plan.md), graph with the status of every task: [waves/ak-default-2.0.json](waves/ak-default-2.0.json). Finished batches with their proofs, limits and backlog: [waves/ak-default-2.0-log.md](waves/ak-default-2.0-log.md). Decisions that still bind: [DECISION-INDEX.md](DECISION-INDEX.md); newest: PD-148 to PD-185. Everything in `prep/` is history.

**Leader:** the session `2c6b47af` (since 2026-12-27, 20:30 Cairo). A new session writes its own name here first; a session that no longer stands here stops writing.

## Now (2026-12-27, the release is approved and being prepared)

- **Active plan:** `~/.claude/plans/pasted-content-id-62c6-you-are-pure-newt.md`, version 2, approved by the owner; tasks T1 to T9 with their status. The approval row of the release is written with the release commit, not before.
- **Joined and pushed:** waves 0 to 4, all 28 improvements (PD-180), T5.1 to T5.4, T5.6 and T5.7. Gate 3 on `56ba032d` passed. Both older owner patches are in (`a24a2c8e`, `b85996b5`). Pull request 35 is open; agents never merge it.
- **Branch for the preparation:** `agent/claude/ds2-release`, worktree `wt-ds2-release`; it holds T5.8 (`5d2edb18`). T5 (release texts) and T9 (MIT) are joined there. Pull request 35 gets it only after the owner wrote "patch applied" (CR-050).
- **Order of the owner for the release commit:** T9 changes the archive and the copy tool, so `owner-steps-test.sh` runs again on a state that holds T9, before the texts of T5 are in (it makes its own release texts), or adapted. All cases pass, and one shows `LICENSE` in the archive and the MIT notice in the project copy.
- **Done: T1, T2, T3, and the review of T4.** CR-050 passed its one review: no blocker, major or high finding. Two minor wording points are corrected; two gaps (shell writes, deny entries) go to `ai/BACKLOG.md`. The patch itself is unchanged since its proof. The owner has the block. **This branch does not move until "patch applied"**; new state goes into `.scratch/notes/state-while-waiting.md` until then.
- **Writers on Sonnet, own worktrees from `ds2-release`.** Finished, not joined, not reviewed: `wt-ds2-rel-licence` (`38efc789`, T9 steps 1, 2, 5) and `wt-ds2-rel-readme` (`268e1df4`, T9 steps 6, 8, 9). Running: `wt-ds2-rel-copy` (T9 steps 3, 4, the adapted trial script), `wt-ds2-rel-texts` (T5 steps 1 to 3), `wt-ds2-rel-records` (T5 step 5, `ai/BACKLOG.md`). Join the T9 branches first, then run the trial, then join the texts. A new session reads `git log` and `git status` of these worktrees, and gives an unfinished one to a fresh writer.
- **Finished without a finding for the owner:** the history holds no real secret, and no open alert can be exploited in what we ship: `.scratch/notes/t5-t9-results.md`.
- **Open question to the owner, no release commit before the answer:** the contrast report `design/ak-default/qa/gate-contrast.ts` needs `apca-w3` 0.1.9 (restricted licence, not open source), which brings `colorparsley` 0.1.8 (AGPL v3). Both are only downloaded by `npm ci` in `qa`; no code of them is in the repository or the archive, and the project copy leaves them out. A (recommended): remove the report, its result and the package. B: keep it for tests only (PD-185), named in `NOTICE.md`.
- **For the join of T9:** the copy rule must make `docs/00-ak-core/LICENSE-AK-Core.txt` from the root `LICENSE`, because the new case `LIC-1` compares it with `design/ak-default/LICENSE` in a copy; `tooling/copy/manifest.json` must name `NOTICE.md`, or `make-copy` stops. The leader adds the row of CR-051 to the index. The copy writer knows both.
- **Not started:** T5 steps 4 (`ai/waves/release-2.0/release-conditions.md`, on the branch `agent/claude/ds2-rel-records`) and 7 (new texts of the state files and of pull request 35); the review of T9.
- **Heavy suites one after the other, with `TMPDIR` on the disk**, in a new folder below `.scratch/`.
- **Disk space (PD-174):** 111 GB free on 2026-12-27. Under 40 GB free it goes into NEEDS YOU. Kept: `wt-ds2-t2.2b` (one uncommitted file), the calm home page, and every worktree that is not joined.

## Waits for the owner

The full list with commands: `.scratch/notes/owner-list.md` (only on this laptop). Every final message writes it out.

1. The block of CR-050; then "patch applied". The answer A or B on the contrast report (see above).
2. Later: merge pull request 35, the blocks of `ai/waves/release-2.0/owner-release.md`, the last pull request, then the project copy.
3. Nothing waits: the seven global settings, [guide](../tooling/global-settings/README.md).

## To know while working

- A Docker network that starts or stops makes Chromium drop requests (`ERR_NETWORK_CHANGED`): false findings. Read the first finding before you search for a fault.
- `run.ts --only` voids its result when any file of the design folder of that checkout changes during the run.
- Decided for all sample pages: request 1042 is "Confirm the reading room floor plan", 1045 "Update the records policy" (due 5 March), the paid request 1051 "Annual report review" (949.50); times are in UTC+02:00.
- Reviews: Codex when it answers, otherwise a fresh `independent-reviewer` at once (PD-159); Codex has usage again: it answered two reviews on 2026-12-26 (09:23 and 09:26 UTC, `codex-cli` 0.179.0), so it is the first choice again for what Claude wrote. Agents are Sonnet (PD-165). Release bar: no blocker, major or high finding open (PD-156).
- Briefs `.scratch/notes/brief-*.md`, points of the owner `.scratch/notes/points/<nn>.md` (never in Git), run log `.scratch/notes/run-log.md`. Backups of all local branches: `~/ak-core-backups/`.
- New backlog, minor: the Bash guard needs about 20 ms per command line, so a command of 450 lines or more can pass its limit of 10 seconds; `gh api graphql -F query=@file` and a direct `PATCH` of `git/refs/heads/main` pass it. A changed date in `ai/CHANGES-FROM-AK-CORE.md` of a copy is not noticed. Shop pages: typing `25` key by key leaves the total at the price for 2; the range error of the quantity field has no live region.
- `/tmp` can run out of file entries (`df -i /tmp`) while it has free space; Chromium then crashes in the middle of a suite. Read why a test failed before you count it as "fails on the old code".
