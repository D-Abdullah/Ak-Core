# Live state

The one state file of the agents: what is true now, ten lines at most per batch. Plan: [waves/ak-default-2.0-plan.md](waves/ak-default-2.0-plan.md), graph with the status of every task: [waves/ak-default-2.0.json](waves/ak-default-2.0.json). Finished batches with their proofs, limits and backlog: [waves/ak-default-2.0-log.md](waves/ak-default-2.0-log.md). Decisions that still bind: [DECISION-INDEX.md](DECISION-INDEX.md); newest: PD-148 to PD-194. Everything in `prep/` is history.

**Leader:** the session `ebf50772` (since 2026-12-28; the session `2c6b47af` has ended). A new session writes its own name here first; a session that no longer stands here stops writing.

## Now (2026-12-28, 2.0.0 is published; the last pull request is next)

- **AK Default 2.0.0 is published** (2026-12-28, 02:57 UTC): [release](https://github.com/D-Abdullah/Ak-Core/releases/tag/ak-default-v2.0.0), tag `ak-default-v2.0.0` on the merge commit `3b8acde2b8ae9329e8335c330235fb65315092c6` (pull request 36). SHA-256 of `ak-default-2.0.0.tar.gz`: `18ee3689056785d8fe5d8f46ba0828af4945ea3812d684d52a7e9e85bc58df02`.
- **Checked after a real download (T7 done):** GitHub shows the signature as valid; two files; 896 checksums pass; the design tree is the one that the gate tested; `LICENSE` in the archive and the licence on GitHub are MIT; the notes are the reviewed ones. In the unpacked archive, outside the repository: `npm ci`, build, typecheck and the browser check of Button and Dialog pass, and the build changes no file.
- **Active plan:** `~/.claude/plans/pasted-content-id-62c6-you-are-pure-newt.md`, version 2; T1 to T7 and T9 done, **T8 left**. Orders of the owner: `.scratch/notes/owner-message-2026-12-27.md` (laptop only); newer rules: Sonnet for subagents except reviews, push after each step, English only.
- **T8 works on `agent/claude/ds2-published`** (worktree `wt-ds2-published`, from `main` after the merge). Only this state file has changed there. Drafts: `.scratch/t8-drafts/` of the main folder, with a hidden `.github/` folder (issue forms, pull request template).
- **Steps of T8:** (1) records say published, after `records-published.md`; its line numbers and its texts about pull request 35 are out of date, so go by the present words of `STATUS.md` and `CHANGELOG.md`; row O-8 of the conditions is closed. (2) A PD row (next number PD-195) for the words of the owner of 2026-12-28, "Accept both BL-106 and BL-107 for 2.0.1", with BL-012 closed because the owner finds its Arabic text good; also the merge of pull request 36 and the publishing; `DECISION-INDEX.md`. (3) `scripts-out.md`. (4) `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, the `.github/` templates, `manifest-entries.md`. (5) CR-052 with the patch for `AGENTS.md`: compute its fingerprint again, try the block in a throwaway clone. (6) Close the graph `waves/ak-default-2.0.json`. (7) Checks of the plan, one independent review, push, pull request.
- **STOP 3:** the owner runs the `AGENTS.md` block first, then merges the last pull request with a merge commit.
- **END:** the final list with the cleanup block, the GitHub clicks (`github-settings.md`; the tag ruleset for `ak-default-v*` restricts updates and deletions, never creation), blocks 3 and 4 of `waves/release-2.0/owner-copy.md`, and the seven global settings.
- **Cleanup block (PD-193), without `--force`, all branches stay:** `worktrees.md` lists the folders; read their state again first. Three commits are on no branch (`4671ea6d` in `review-rc101`, `460d77a3`, `3615de07`) and get a local branch first. `wt-ds2-t2.2b`, the calm home page and the Kilo folder stay. `wt-ds2-fix-behaviour` has 44 uncommitted built files that nobody compared yet: it stays out until then.
- **Four alerts on `main`** (3 moderate, 1 low): development and test packages in two lock files, nothing shipped uses them at run time (BL-031); update planned for 2.0.1. Disk: 104 GB free on 2026-12-28.

## Waits for the owner

Every final message writes the list out. Nothing waits now. Later: the `AGENTS.md` block and the last merge; the cleanup block; the GitHub clicks; blocks 3 and 4 for the private copy; the seven global settings ([guide](../tooling/global-settings/README.md)).

## To know while working

- A Docker network that starts or stops makes Chromium drop requests (`ERR_NETWORK_CHANGED`): false findings. Read the first finding before you search for a fault.
- `run.ts --only` voids its result when any file of the design folder of that checkout changes during the run.
- Decided for all sample pages: request 1042 is "Confirm the reading room floor plan", 1045 "Update the records policy" (due 5 March), the paid request 1051 "Annual report review" (949.50); times are in UTC+02:00.
- Reviews: Codex when it answers, otherwise a fresh `independent-reviewer` at once (PD-159); Codex has usage again: it answered two reviews on 2026-12-26 (09:23 and 09:26 UTC, `codex-cli` 0.179.0), so it is the first choice again for what Claude wrote. Agents are Sonnet (PD-165). Release bar: no blocker, major or high finding open (PD-156).
- Briefs `.scratch/notes/brief-*.md`, points of the owner `.scratch/notes/points/<nn>.md` (never in Git), run log `.scratch/notes/run-log.md`. Backups of all local branches: `~/ak-core-backups/`.
- New backlog, minor: the Bash guard needs about 20 ms per command line, so a command of 450 lines or more can pass its limit of 10 seconds; `gh api graphql -F query=@file` and a direct `PATCH` of `git/refs/heads/main` pass it. A changed date in `ai/CHANGES-FROM-AK-CORE.md` of a copy is not noticed. Shop pages: typing `25` key by key leaves the total at the price for 2; the range error of the quantity field has no live region.
- `/tmp` can run out of file entries (`df -i /tmp`) while it has free space; Chromium then crashes in the middle of a suite. Read why a test failed before you count it as "fails on the old code".
