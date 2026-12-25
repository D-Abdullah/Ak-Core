# Live state

The one state file of the agents. Newest batch first, ten lines at most per batch. Plan: [waves/ak-default-2.0-plan.md](waves/ak-default-2.0-plan.md), graph: [waves/ak-default-2.0.json](waves/ak-default-2.0.json). Decisions: CR-046, PD-148 to PD-166. Everything in `prep/` is history.

**Leader:** the session `577076e9` (since 2026-12-25, 20:15 Cairo). A new session writes its own name here first; a session that no longer stands here stops writing.

## Now (2026-12-25, evening)

- **Done:** wave 0 (T0.1 to T0.11); of wave 1: T1.1, T1.2, T1.3, T1.4, T1.6, T1.7; S1, S5; of wave 4: T4.2, T4.9, T4.10, T4.11, T4.12, T4.15. S1, T4.9, T4.11 and T4.12 were reviewed on 2026-12-25 by a fresh `independent-reviewer`: 3 blockers and 2 major findings. The run log (lost rows of parallel writers) and the `ak` skill (never wrote the log) are fixed and passed the re-check; the three in `tooling/copy/scripts/plan/` were fixed by T4.23.
- **Pull request A** is [34](https://github.com/D-Abdullah/Ak-Core/pull/34), full gate passed on `1359661`; the owner merges it.
- **Running:** T1.5 (its full gate ended with 11 findings, all `touch-target-size`; it sorts them, adds the reload and merges the 2.0 branch), the fix pass of T4.16, T4.13 and T1.8 bold (`wt-ds2-t1.8-bold`).
- **T4.23 is joined** (122 tests of `tooling/copy/` passed); its independent review runs, with the re-check of the three findings of T4.12. T4.7 adds `node scripts/plan/person.mjs <name>` to the first-day list and lets `gaps.mjs` use the requirement rule of `trace.mjs` instead of repeating it. The client report belongs to T4.14. Not tried: `plansDirectory` in a live plan mode.
- **T4.16 is built, not joined** (`agent/claude/ds2-t4.16`, `a1c256a`). Review of start, tools and page: four major findings (alert repeated on every poll, no recovery after a failed first read, sending not visible, flow test never runs the page code). The review of the data side runs. One fix pass for both, in which the settings go as a table into `apps/README.md` (no `.env.example`: the permission rules refuse the file, the secret check flags it, and the stack starts without it). Join it as one squashed commit, because `a195364` holds the local default password in an address. With the join: two entries in `check-language.allow.json` (`apps/web/src/app/texts.ts`, `libs/domain/ping/src/ping.sample.ts`), `.nx/` in `gitignore.tpl`, the start command in `README.md.tpl`. T4.7 ships `.nvmrc` and `design/ak-default/exports/` and lets a README of the skeleton replace the one of the tree.
- T1.8 calm is finished on `agent/claude/ds2-t1.8-calm` (`e50389e`, not joined): its cards passed, the full gate and the negative suite did not run on it. One worktree `.claude/worktrees/wt-ds2-<task>` and one branch `agent/claude/ds2-<task>` per task.
- **Next, as writers get free (at most 4):** T4.17 (after the join of T4.16), T2.1, T2.2. When both home pages are ready, the owner sees them beside the page of today and picks one; only that one is joined. T1.9 reviews wave 1 after T1.5.
- **Handed on by T1.4 and T1.6:** the motion level of a theme is declared, not enforced; themes exist only as CSS (no DTCG, no Expo); the themes are not tried on the page patterns (T3.5); no screen reader, Firefox or Safari was used on the preferences; their fallback sheet and the sync between two tabs have no browser test.
- **Before T4.3 puts the hook lines into the owner patch:** `tooling/session/quick-check.mjs` calls valid files broken (JSX in `.js`, JSON with a BOM or comments, a tool that is not installed).
- **Handed on by T4.9:** `tooling/session/settings-hooks.json` holds the hook lines for the owner patch of T4.3 (append, never replace); the meter was not tried in a live session or in VS Code.
- **Browser runs and Docker:** a Docker network that starts or stops makes Chromium drop requests (`ERR_NETWORK_CHANGED`), which shows as false findings. Read the first finding before you search for a fault.
- **For T3.6:** GitHub names two moderate notices for `minimatch` in `design/ak-default/platforms/expo/package-lock.json` (one is fixed in 11.0.1, one in 11.0.8). Update it with the Expo kit.
- **S5 is joined** (16 tests; three trial prompts better with the skill), not reviewed yet: it goes into the review of T4.13. Open: the texts of `from-draft.mjs` and of the start prompt follow PD-166; plan mode was tried in the terminal only, not in VS Code. Its lines for protected files are in the plan under wave 4.
- **Handed on by S1:** the tool table of `CLAUDE.md` gets a line for `ak`, `ak-review` and `ak-debug`, and `AGENTS.md` the rule for short requests (both in the owner patch of T4.3); no gate runs the three `check.mjs` files of the skills yet; Arabic requests and the trigger by description are untested.
- **Handed on by T4.10** (reviewed twice, joined): T4.7 ships `.claude/hooks/lib.sh`, the guards, `tooling/validators/` with `redact.mjs`, `tooling/agents/` and `design/ak-default/`, leaves `docs.test.mjs` out, rewrites the texts "binding control" (`guard-bash.sh:7`) and "AK-Core guard" (`lib.sh:6`) for the copy, and checks the names in the agent files against the finished copy.
- **Handed on by T4.11:** T4.7 cleans the history codes in `docs/standards/` 01 to 06 for the copy and places the tree with `place-tree.mjs`; T4.7 copies `scripts/plan/` beside `scripts/docs/`, both without their tests; T4.16 fills the stubs `new module` and `new page`; a change request for the new folders of Part 3.2 is still to be written.
- **The 28 points of the owner** are tasks now (second part of wave 4 in the plan, PD-164). All are finished before the private copy.
- Agents are Sonnet (PD-165). Briefs: `.scratch/notes/brief-*.md`; the text of each point: `.scratch/notes/points/<nn>.md` (never in Git). Run log: `.scratch/notes/run-log.md`.

## Wave 0 (joined 2026-12-25)

- The full gate takes 12:12 in six parts, 75:32 in one, with equal results. The stricter gate lists 117 known findings in 23 entries (`design/ak-default/qa/known-findings.json`), each with the task that repairs it; the list must be empty for the release.
- PRB-DS-221 stays open for T1.5.
- Reviews: Codex when it answers, otherwise a fresh `independent-reviewer` at once (PD-159). Codex says it has no usage until 2026-12-27 00:16.
- Release bar of 2.0: no blocker, major or high finding open (PD-156).
- Backups of all local branches: `~/ak-core-backups/`, two verified bundles of 2026-12-25.
