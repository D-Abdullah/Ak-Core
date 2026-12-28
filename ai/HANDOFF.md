# Live state

The one state file of the agents: what is true now, ten lines at most per batch. **Active plan:** [waves/ak-core-2.1-plan.md](waves/ak-core-2.1-plan.md) (version 2, approved), graph with the status of every task: [waves/ak-core-2.1.json](waves/ak-core-2.1.json). The finished batch of 2.0: [waves/ak-default-2.0-log.md](waves/ak-default-2.0-log.md). Decisions that still bind: [DECISION-INDEX.md](DECISION-INDEX.md); newest: PD-198 to PD-214. Everything in `prep/` is history.

**Leader:** the session `2b23980a` (since 2026-12-28; the session `ebf50772` has ended). A new session writes its own name here first; a session that no longer stands here stops writing.

## Now: AK-Core 2.1.0 is being built (2026-12-28)

- **Goal:** anyone can copy AK-Core and start a real project with 47 strong skills, checked tools and no missing setup. Two releases at the end: AK-Core 2.1.0 and the design system 2.0.1. Branch: `agent/claude/ak-core-2.1`, from `main` at `f7c8a270`; one draft pull request, not opened yet.
- **First, by order of the owner (PD-209): done.** The three home page skills T5, T20, T41 are joined, and T43 tried them in a copy of `ak-default-v2.0.0`. The copy command for the owner takes them from `70103974`; it and the routing lines stand in `.scratch/_tmp/T43/copy-skills.sh` and `routing-lines.md`.
- **Then, by the addition of the owner (PD-213):** T44, two reference files in `ak-art-direction`, right after T43; T45, one full proof page after T44, T7, T20 and T41, before the release. T19 comes after both. The owner sees the page and the table in T39, not before.
- **Also by the owner (PD-214):** T33 writes a routing table for every skill, tool and subagent, and T46 tests it with about 100 requests before T37. The owner gets the block of T33 only after T46. Each brief names the skills that its task needs.
- **Joined:** T1 to T4, T5 (`ak-luxury-finish`, the first of the three), T20 (`ak-scroll-world`, the second), T41 (`ak-motion-3d`, the third), T43, T6 (`ak-angular`, with its notice in `NOTICE.md`), T42 (`ak-context`) and T27 (the four alerts close on GitHub when the branch reaches `main`). T2 with its fix pass; small points for later tasks: `.scratch/_tmp/waves/later-notes.md`. All checks of a skill join in one call: `node .scratch/_tmp/waves/join-check.mjs <skill>`; the whole `check-all.mjs` fails only for three old skills until T19.
- **Running:** T23 (T8, T24 and T25 wait for it): one writer, strongest model, high; then two separate reviewers, Codex first. T44: written, reviewed once by the strongest model (5 major findings, none a blocker), now in its one fix pass; then the same reviewer looks again at those findings only, and the leader changes the line on photographs in the Arabic page of ak-luxury-finish, so that a second file that was planned mirrored is allowed. The finding on the order of work in a copied project is fixed in tooling/copy/manifest.json, with a test. T7 (sonnet high makes the pairs; a fresh reviewer judges them blind). T22, first half (sonnet medium: gitleaks, Chrome DevTools MCP, Lighthouse CI, Angular Aria, TypeScript language server, trivy or syft with grype); the second half follows in the same worktree. Briefs `.scratch/_tmp/waves/<id>.md`, common rules `common.md` there. Worktrees `.claude/worktrees/ak21-<id>`, branches `agent/claude/ak-core-2.1-<id>`. If their session has ended, read the commits and `git status` there first, then join, or restart with the same brief.
- **Joined without a review yet:** T21 (`docs/spec/tool-inspection-2026-12.md`, 136 tools, 104 of them free); its review comes together with T22. **After T44 and T7:** T45, then T19.
- **For T46:** in the trial of T43 a plain request for a 3D model opened `ak-motion-3d` with Sonnet and Opus; Haiku answered by itself and only named the skill (one run each).
- **Next when a place is free:** T28, T29, T35, T36, at most 4 writers. Briefs: `.scratch/_tmp/waves/<id>.md`, made by `make-briefs.py` there; `status.py` there sets a status in the plan and the graph together. Method: skill `ak-run-waves`.
- **The graph field `wave` stops at 5:** 1 to 5 are the phases of the plan, 5 also holds T37 to T40, and 0 is the work beside them (T21 to T36).
- **Only the leader** runs `sync.mjs` and writes `.claude/skills/`, `.agents/skills/` and `tooling/copy/manifest.json`, once per join.
- **The command guard refuses two harmless forms:** `git switch -c` (use `git branch`, then `git switch`) and a regular expression with a dot, a star and a question mark before a bracket, which it takes for a dot-env file. Write such a script with the file tool.
- **Leave alone:** the worktrees `wt-ds2-fix-behaviour` and `wt-ds2-t2.2b`, which hold uncommitted files, and the Kilo folder.

## Before that: 2.0.0 is published; steps of the owner are left

- **AK Default 2.0.0 is published** (2026-12-28, 02:57 UTC): [release](https://github.com/D-Abdullah/Ak-Core/releases/tag/ak-default-v2.0.0), tag `ak-default-v2.0.0` on the merge commit `3b8acde2b8ae9329e8335c330235fb65315092c6` (pull request 36). SHA-256 of `ak-default-2.0.0.tar.gz`: `18ee3689056785d8fe5d8f46ba0828af4945ea3812d684d52a7e9e85bc58df02`.
- **Checked after a real download (T7 done):** GitHub shows the signature as valid; two files; 896 checksums pass; the design tree is the one that the gate tested; `LICENSE` in the archive and the licence on GitHub are MIT; the notes are the reviewed ones. In the unpacked archive, outside the repository: `npm ci`, build, typecheck and the browser check of Button and Dialog pass, and the build changes no file.
- **Plan of that release:** `~/.claude/plans/pasted-content-id-62c6-you-are-pure-newt.md`, version 2; T1 to T7 and T9 done; **T8 is done when this text is on `main`**. Orders of the owner: `.scratch/notes/owner-message-2026-12-27.md` (laptop only); newer rules: Sonnet for subagents except reviews, push after each step, English only.
- **T8, the last pull request** (branch `agent/claude/ds2-published`): records say published, PD-195 to PD-197, the two one-time scripts are gone, contributing files and `.github/` templates, CR-052, graph closed. Two independent reviews passed, one of the whole diff and one of the CR-052 patch. Before its merge the owner runs the `AGENTS.md` block on that branch (STOP 3); the merge is a merge commit.
- **END:** the final list with the cleanup block, the GitHub clicks (`github-settings.md`; the tag ruleset for `ak-default-v*` restricts updates and deletions, never creation), blocks 3 and 4 of `waves/release-2.0/owner-copy.md`, and the seven global settings.
- **Cleanup block (PD-193), without `--force`, all branches stay:** `.scratch/notes/cleanup-after-2.0.0.sh` (laptop only), tried in a throwaway clone; it runs after the last merge. It gives three loose commits a branch and copies ignored review results to `.scratch/kept-from-worktrees/` first. `wt-ds2-t2.2b`, the calm home page, the Kilo folder and `wt-ds2-fix-behaviour` (44 uncommitted built files, not compared) stay.
- **Four alerts on `main`** (3 moderate, 1 low): development and test packages in two lock files, nothing shipped uses them at run time (BL-031); update planned for 2.0.1. Disk: 104 GB free on 2026-12-28.

## Waits for the owner

Every final message writes the list out. After the last merge: the cleanup block; the GitHub clicks; blocks 3 and 4 for the private copy; the seven global settings ([guide](../tooling/global-settings/README.md)); `/autocompact` shows 200k. The same list: [STATUS.md](../STATUS.md).

## To know while working

- A Docker network that starts or stops makes Chromium drop requests (`ERR_NETWORK_CHANGED`): false findings. Read the first finding before you search for a fault.
- `run.ts --only` voids its result when any file of the design folder of that checkout changes during the run.
- Decided for all sample pages: request 1042 is "Confirm the reading room floor plan", 1045 "Update the records policy" (due 5 March), the paid request 1051 "Annual report review" (949.50); times are in UTC+02:00.
- Reviews: Codex when it answers, otherwise a fresh `independent-reviewer` at once (PD-159); Codex has usage again: it answered two reviews on 2026-12-26 (09:23 and 09:26 UTC, `codex-cli` 0.179.0), so it is the first choice again for what Claude wrote. Agents are Sonnet (PD-165). Release bar: no blocker, major or high finding open (PD-156).
- Briefs `.scratch/notes/brief-*.md`, points of the owner `.scratch/notes/points/<nn>.md` (never in Git), run log `.scratch/notes/run-log.md`. Backups of all local branches: `~/ak-core-backups/`.
- `/tmp` can run out of file entries (`df -i /tmp`) while it has free space; Chromium then crashes in the middle of a suite. Read why a test failed before you count it as "fails on the old code".
