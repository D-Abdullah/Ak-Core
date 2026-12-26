# Live state

The one state file of the agents: what is true now, ten lines at most per batch. Plan: [waves/ak-default-2.0-plan.md](waves/ak-default-2.0-plan.md), graph with the status of every task: [waves/ak-default-2.0.json](waves/ak-default-2.0.json). Finished batches with their proofs, limits and backlog: [waves/ak-default-2.0-log.md](waves/ak-default-2.0-log.md). Decisions that still bind: [DECISION-INDEX.md](DECISION-INDEX.md); newest: PD-148 to PD-174. Everything in `prep/` is history.

**Leader:** the session `577076e9` (since 2026-12-25, 20:15 Cairo). A new session writes its own name here first; a session that no longer stands here stops writing.

## Now (2026-12-26, waves 0 to 3 are joined, wave 4 is close to its end)

- **Disk space (PD-174), a standing rule:** check `df -h /` at the start and before heavy work; under 40 GB free it goes into NEEDS YOU. Remove a worktree when its work is pushed and joined, and your own temporary folders. 24 old worktrees are gone (110 GB free now). 60 more are clean and joined, but their own branches were never pushed: the owner decides. Scripts: `.scratch/notes/worktree-audit.py`, `worktree-remove.py`. The line for `AGENTS.md` waits as `docs/change-requests/CR-046-owner-3.patch`.
- **T4.25 is joined** (CR-047: one form of Codex review, the pack). Both reviewers failed the first version (5 major findings); one fix pass; the re-check passed correctness and left one older gap (the trusted context was not scanned), repaired in `d7cae120` and read by the leader, no third round. On the joined tree: 99 review and adapter tests, the unattended suite, 389 hook tests, 93 copy tests, 8 audit tests, links, secrets: 0 failed. Not run: real Codex, `test-agent-setup.sh` (owner only). Limits: (a) a pack folder written by hand can name any commit as its base; (b) **condition before unattended runs are ever unlocked:** `pack.json` can change between the approval and the read of the adapter; (c) a batch that changes the prompt, standards or schema goes to `independent-reviewer`, not to Codex; (d) the stored Codex self-test no longer matches the adapter, so the unattended launcher refuses until it runs again; (e) the copy has no `agent-kit/`, although Part 3.2 lists it. To be written: a change request for (e) and for the old forms still named in the specification (Master Prompt 113, 383, 885; Part 23; TRD 165, 214; appendix A 26; Implementation Plan 223, 296).
- **T4.26 is joined** (the design-system audit sends three limited review packs). One reviewer passed it, the other found a blocker (a review that left standards open counted as read); one fix pass (`9d502d79`), and the same reviewer closed the blocker with 13 stand-in answers. On the joined tree: 109 review and adapter tests, 26 audit tests, 389 hook tests, 93 copy tests, links, secrets: 0 failed. Not run: real Codex. A part may end as `could-not-judge` when only standard 7 (tests) is open; that counts as read. Open before T5.3: 298 changed design files (cards, previews, ARIA trees) are in no part of the audit, somebody must be named for them.
- **CR-049 is a proposal** (the specification follows the one form of review; `agent-kit/` leaves Part 3.2). It is joined as a text only; nothing is applied before the owner decides.
- **T4.7, all three halves have run and pass.** Documents: BRS and ADR by a fresh agent in a copy, no question, 0 findings. Page: suppliers page on sample data by a fresh agent; the leader walked through it in Arabic and English at 320, 390 and 1280 px (add, refused empty form, search without a match): no sideways scroll, no script error. Faults: a guard out of the settings, a harmless guard script and a migration that drops a column are refused; the last item was sold once in each of 10 rounds with 50 buyers.
- **T4.7 found and repaired, on `agent/claude/ds2-t4.7`, not joined yet:** (a) a table that becomes cards on a phone put a wrapped name in the other script on the wrong side (`source/css/data-grid.css`, new test); (b) the document templates follow the sections of their standard; (c) `ak-slice` says what to do when the owner asks for a page without a requirement, and lists what the request left open under "Chosen". Left: behaviour suite and card gate of four pages, one review of the batch, join.
- **Gap for the owner:** inside a project the hook tests still pass when a guard is only taken out of `.claude/settings.json`; the test is a protected file (part of the answer to CR-049). Not checked on the page: screen reader, forced colours, 200% zoom.
- **Next:** join T4.7 and remove its copies (`t47`, `t47b` in the scratchpad of the session `577076e9`); then T4.8, T4.5, T5.1 to T5.6. The graph wins over the plan table for the order of T4.8 and T4.5: T4.8 first.

## Waits for the owner (no task waits for these)

0. CR-049, `docs/change-requests/CR-049-one-review-form-in-spec.md`: review text 1 or 2, `agent-kit/` A, B or C, patch of the hook test yes or no. Recommended: "1, A, yes".
1. The third owner patch, `docs/change-requests/CR-046-owner-3.patch` (working rule 14, disk space).
2. May the 60 clean and joined worktrees go, although their own branches were never pushed? Recommended: yes, the 2.0 branch on GitHub holds every commit.
3. Do `tooling/session/` and `ak-plan/plan.mjs`, which the hooks start, become protected files? Recommended: yes.
4. Bold home page (joined, recommended) or the calm one (`agent/claude/ds2-t1.8-calm`, `e50389e`), PD-168.
5. Choose the parts of the global settings: [guide](../tooling/global-settings/README.md). Check that `/autocompact` shows 200k.
6. Two deletions in [the file table](waves/ak-default-2.0-file-order.md): keep `ai/prep/evidence/`, delete two one-time scripts after 2.0.0 (both recommended).

## Must pass before the project copy


## For T4.7 (collected from the finished tasks; details in the log)

- **Ship:** `.nvmrc`; `design/ak-default/` with `exports/`, without `apca-w3`; `.claude/hooks/` with `lib.sh`, `segments.awk`, `format-and-check.sh` and the hook tests; `tooling/validators/` with `redact.mjs`; `tooling/agents/`, `tooling/session/`, `tooling/review/`, `tooling/waves/` (with the path of the graph of the copy); the skills, `ak-plan` included.
- **Move:** `tooling/copy/scripts/report/`, `docs/` and `plan/` to `scripts/`, without tests (leave out `docs.test.mjs`); `debug-kit/` to `tooling/debug-kit/`; `skeleton-patterns/` to `tooling/patterns/`; `code-rules/` to `tooling/code-rules/` (`border-test.mjs` needs both folders); decide the place of `page-example/`, which `ak-slice` names. Place the tree with `place-tree.mjs`; a README of the skeleton replaces the one of the tree.
- **Change for the copy:** the texts "binding control" (`guard-bash.sh`; gone with the second owner patch) and "AK-Core guard" (`lib.sh:6`); history codes in `docs/standards/` 01 to 06; names in the agent files; `run-log.mjs start` writes below `.scratch/_tmp/`; its own allow lists (the two entries of the skeleton), ignore file and deny rules; `gaps.mjs` uses the requirement rule of `trace.mjs`.
- **After T4.6:** a copy keeps `copy-exceptions.json` in step with its glossary and `tokens/release.ts` with `pendingReleaseStatus`; the 15 negative cases about the words of AK-Core are left out in a renamed copy, with a visible line (on the branch of T4.7a).
- **Add to `AGENTS.md` of the copy:** "Before writing code, read `docs/standards/13-code.md`; run `node tooling/code-rules/check.mjs` once per join." First-day list: `node scripts/plan/person.mjs <name>`. `check.mjs --base` is for task branches only (PD-166).
- **Fault rehearsal:** also one switch off, one refused migration, the race test. No gate runs the `check.mjs` of the skills yet.

## To know while working

- A Docker network that starts or stops makes Chromium drop requests (`ERR_NETWORK_CHANGED`): false findings. Read the first finding before you search for a fault.
- `run.ts --only` voids its result when any file of the design folder of that checkout changes during the run.
- Decided for all sample pages: request 1042 is "Confirm the reading room floor plan", 1045 "Update the records policy" (due 5 March), the paid request 1051 "Annual report review" (949.50); times are in UTC+02:00.
- Reviews: Codex when it answers, otherwise a fresh `independent-reviewer` at once (PD-159); Codex has usage again: it answered two reviews on 2026-12-26 (09:23 and 09:26 UTC, `codex-cli` 0.179.0), so it is the first choice again for what Claude wrote. Agents are Sonnet (PD-165). Release bar: no blocker, major or high finding open (PD-156).
- Briefs `.scratch/notes/brief-*.md`, points of the owner `.scratch/notes/points/<nn>.md` (never in Git), run log `.scratch/notes/run-log.md`. Backups of all local branches: `~/ak-core-backups/`.
- New backlog, minor: the Bash guard needs about 20 ms per command line, so a command of 450 lines or more can pass its limit of 10 seconds; `gh api graphql -F query=@file` and a direct `PATCH` of `git/refs/heads/main` pass it. A changed date in `ai/CHANGES-FROM-AK-CORE.md` of a copy is not noticed. Shop pages: typing `25` key by key leaves the total at the price for 2; the range error of the quantity field has no live region.
- `/tmp` can run out of file entries (`df -i /tmp`) while it has free space; Chromium then crashes in the middle of a suite. Read why a test failed before you count it as "fails on the old code".
