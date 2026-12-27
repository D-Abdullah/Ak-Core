# Live state

The one state file of the agents: what is true now, ten lines at most per batch. Plan: [waves/ak-default-2.0-plan.md](waves/ak-default-2.0-plan.md), graph with the status of every task: [waves/ak-default-2.0.json](waves/ak-default-2.0.json). Finished batches with their proofs, limits and backlog: [waves/ak-default-2.0-log.md](waves/ak-default-2.0-log.md). Decisions that still bind: [DECISION-INDEX.md](DECISION-INDEX.md); newest: PD-148 to PD-181. Everything in `prep/` is history.

**Leader:** the session `577076e9` (since 2026-12-25, 20:15 Cairo). A new session writes its own name here first; a session that no longer stands here stops writing.

## Now (2026-12-27, all waves are joined, the release waits for the owner)

- **Joined and pushed:** waves 0 to 4, all 28 improvements (PD-180), T5.1 to T5.4, T5.6 and T5.7. Gate 3, the full check on `56ba032d`, passed: 14 steps, 151 cards, 1228 behaviour tests, 0 findings (`ai/evidence-staging/ds-2.0.0/gate-3`). Batches with their proofs and limits: the log.
- **T5.5:** pull request 35 is open; agents never merge it. The phone test and the approval are with the owner.
- **T5.8, ready and unjoined** (`wt-ds2-t5.8`, branch `agent/claude/ds2-t5.8`, `5d2edb18`, pushed): the part of the release commit that needs no approval, and the owner steps. Two reviews, one fix pass, and the re-check passed: B-1, F1 and F2 are closed. Final check on `5d2edb18`: build, types, 370 negative tests, 1228 behaviour tests, 293 trial cases of the owner steps, checksums, links, language, secrets, 0 failed. It is joined together with the release commit, after the approval sentence, not before. Backlog, minor, for the agent that makes the release commit: `owner-release.md:72` can be read as if a change of `ai/DECISIONS.md` needed no new release commit (block 1 stops anyway); check the dates by hand, `fill.sh` does not refuse a leftover `<DATE>`.
- **Heavy suites one after the other, with `TMPDIR` on the disk** (a new folder below `.scratch/`): `/tmp` is 62% full of file entries, and a trial gate beside the final check gave false failures in both (3 negative tests, 7 trial cases; all pass in the repeated run).
- **Order of the release (PD-181):** owner items 1 to 4 below; the approval sentence; an agent makes the release commit on pull request 35 together with T5.8, runs the full gate on that commit, and gets two reviews; the owner merges with a merge commit and runs the blocks of `ai/waves/release-2.0/owner-release.md`; an agent checks the published release; then `owner-copy.md` for the private copy. The list for the agent stands in `owner-release.md`. After the release commit `main` may differ from it only below `ai/`, so owner patches go in before it. The prepared diff is `.scratch/notes/release-commit-simulated.patch`.
- **For the release:** the approval row in `ai/DECISIONS.md` must begin its decision text with "The release of AK Default 2.0.0 is approved." (form: top of `source/check-approval.ts`); `LAST_RELEASE` names the same version, date and PD number.
- **Until the phone test result arrives:** the main folder stays on its branch and nothing in its `design/ak-default` changes. So no `seal.sh` there, because it builds that folder; run links, language and secrets by hand.
- **Disk space (PD-174), a standing rule:** check `df -h /` at the start and before heavy work; under 40 GB free it goes into NEEDS YOU (102 GB free on 2026-12-27). Remove a worktree when its work is pushed and joined, and your own temporary folders; every branch stays. Kept: `wt-ds2-t5.8` (active), `wt-ds2-t4.16` and `wt-ds2-t4.7a` (item 7 below), `wt-ds2-t2.2b` (one uncommitted file), the calm home page, and those that are not joined.

## Waits for the owner (12)

Each item in full, with command and recommendation: `.scratch/notes/owner-list.md` (only on this laptop). Every final message to the owner writes the whole list out.

Before the approval sentence:

1. Phone test: [design/ak-default/governance/phone-test.md](../design/ak-default/governance/phone-test.md).
2. Home page Bold (joined, recommended) or Calm (`agent/claude/ds2-t1.8-calm`, `e50389e`), PD-168.
3. Hook test, `docs/change-requests/CR-049-owner.patch`.
4. Working rule 14, disk space, `docs/change-requests/CR-046-owner-3.patch`.

Nothing waits for these:

5. Do `tooling/session/` and `ak-plan/plan.mjs`, which the hooks start, become protected files? Recommended: yes.
6. Two entries of [the file table](waves/ak-default-2.0-file-order.md): keep `ai/prep/evidence/`, delete two one-time scripts after 2.0.0.
7. Remove the old worktrees `wt-ds2-t4.16` and `wt-ds2-t4.7a`.
8. Delete 8 GB of test folders of T5.8.
9. Delete the older test folders and four Docker images.
10. Delete the copy of Node 27 that was downloaded by mistake.
11. Run `/autocompact` and check that it shows 200k.
12. Choose the parts of the global settings: [guide](../tooling/global-settings/README.md).

## To know while working

- A Docker network that starts or stops makes Chromium drop requests (`ERR_NETWORK_CHANGED`): false findings. Read the first finding before you search for a fault.
- `run.ts --only` voids its result when any file of the design folder of that checkout changes during the run.
- Decided for all sample pages: request 1042 is "Confirm the reading room floor plan", 1045 "Update the records policy" (due 5 March), the paid request 1051 "Annual report review" (949.50); times are in UTC+02:00.
- Reviews: Codex when it answers, otherwise a fresh `independent-reviewer` at once (PD-159); Codex has usage again: it answered two reviews on 2026-12-26 (09:23 and 09:26 UTC, `codex-cli` 0.179.0), so it is the first choice again for what Claude wrote. Agents are Sonnet (PD-165). Release bar: no blocker, major or high finding open (PD-156).
- Briefs `.scratch/notes/brief-*.md`, points of the owner `.scratch/notes/points/<nn>.md` (never in Git), run log `.scratch/notes/run-log.md`. Backups of all local branches: `~/ak-core-backups/`.
- New backlog, minor: the Bash guard needs about 20 ms per command line, so a command of 450 lines or more can pass its limit of 10 seconds; `gh api graphql -F query=@file` and a direct `PATCH` of `git/refs/heads/main` pass it. A changed date in `ai/CHANGES-FROM-AK-CORE.md` of a copy is not noticed. Shop pages: typing `25` key by key leaves the total at the price for 2; the range error of the quantity field has no live region.
- `/tmp` can run out of file entries (`df -i /tmp`) while it has free space; Chromium then crashes in the middle of a suite. Read why a test failed before you count it as "fails on the old code".
