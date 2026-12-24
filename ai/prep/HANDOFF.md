# AK-PREP Handoff

> **History since 2026-12-25.** The live state is [ai/HANDOFF.md](../HANDOFF.md). Do not run any command or owner block from this file: the block in pull request 28 is replaced by the one of CR-046, and the signing key (BLK-002) is registered.

## Current state (2026-12-23, after the merge of pull requests 19 to 27)

This block and everything below it is history, kept as it was written.

**Where the files are now (CR-029):** the specification, the plan and the Master Prompt are in `docs/spec/`, and `AK-CORE.md` is an index with its Parts in `docs/spec/core/`. Prompts and schemas are in `agent-kit/`, the research in `docs/research/`. Old names and their new places: `docs/change-requests/CR-029-move-map.tsv`; how to read an old citation: CR-029, 2.5. The moves are merged (pull request 25) without the owner patch `docs/change-requests/CR-029-owner.patch`: until the owner applies it (block in pull request #28), `AGENTS.md`, `CLAUDE.md`, the `/ak` skill and `codex-dispatcher.md` on `main` name old places.

**Now.** `main` is `c917e6d`; pull requests #3 to #27 are merged. The two owner patches, `CR-029-owner.patch` and `CR-038-owner.patch`, are still not in: #27 was merged without its command block. The text of pull request #28 has a new, short block that puts them on a branch of their own and opens the pull request. State, branches and next action of each item: `STATUS.md`, "Start here".

- **Decided on 2026-12-23 (PD-138, PD-139):** AK Default 2.0 runs beside phase B, and phase B starts after the release of 1.0.1 (CR-039). `ak-backlog` leaves CR-035 and returns to T4.6. The Part 20 line of CR-029 and pull requests on top of each other are approved. A general feature that the first client project needs is built and released in AK-Core first; the private copy is made after the TRD, and design comes before the TRD (CR-038, limit 9).
- **The exception of CR-038 is assigned (PD-140).** The matching entry is kept outside this repository; nothing here names the project.
- **Order of execution (PD-141):** approved on 2026-12-23; `STATUS.md`, "Execution order". Its six questions are answered (PD-142 to PD-147). That table is the resume point of the Orchestrator.
- **Next for the owner:** the block in #28 and the pull request that it opens; #28, #29 and #30; and the tag and the release of 1.0.1 (`ai/prep/evidence/ds-1.0.1/release/owner-steps.md`).
- **Next for the agent, after the release:** A3.9 and A3.10, then phase B, batch 1. Beside it, holding nothing back: the pull request of CR-035 (`ak`, `ak-review`, and `ak-decision` if its one retest passes; PD-129, PD-142), the browser step in parallel parts (PD-136), AK Default 2.0.
- **End of phase A:** AS.1 of CR-036, the team tools, the check of the old backup (PD-135).
- **Limits for every agent (PD-122, PD-136):** no merge, no push to `main`, no tag, no release, no deletion, no approval; `~/.claude`, `~/.codex` and the owner patches are not touched. The review and test rules of PD-136 win over older ones.
- **Arabic** is allowed in test data and samples only (PD-130).

**Paths and commands below are from before the moves; see CR-029, 2.5.**

### History: written before pull requests 16 to 18 were merged

Pull requests 9 to 15 are merged; `main` is `ffea077`. The owner approved the decision table, rows 1 to 35, and the seven questions. The entries are PD-043 to PD-105
in `ai/prep/DECISIONS.md`. **Deferred, not approved:** row 7 (CR-033, phase B batch 1) and row 11 (ADR-0025, task B5).

**Order of work (PD-105).** Phase B waits for the last step.

| # | Work | Branch | Starts when |
|---|---|---|---|
| 1 | AK Default 1.0.1: findings RC101-01 to RC101-06 and PRB-DS-253, each with a test that fails first; independent review; one full gate on the final commit (Node 24.23.0); negative tests; pull request | `agent/claude/ak-default-1.0.1` | Now. If a major finding is open after the review: stop and ask the owner |
| 2 | One pull request. The owner's order was three commits: decisions and state, team tools, move preparation (PD-097). The agent parked the team tools and the move preparation (PD-117 and PD-119, not confirmed), so it holds the decisions and the state | `agent/claude/owner-decisions` (this one) | Now, in parallel |
| 3 | The moves of CR-029 in their own pull request; then one more that removes the three tool files | New branch from `main` | The owner merged 1 and 2, and the parked preparation has passed a review (PD-119). Refresh the tool on the new `main` and run its tests first |
| 4 | Early starter batch, CR-035 (ES.1 to ES.4). Parked by the agent (PD-116, not confirmed) | `agent/claude/early-starter-batch` (local) | 1.0.1 is released and the owner agrees to one more attempt |
| 5 | AK Default 2.0, CR-031 | New branches | 1.0.1 is released. It does not wait for the parked row 4 (CONFLICT-PREP-027) |

**Where each step stands (2026-12-22).** The current table is in `STATUS.md`, "Start here"; this one is the short form.

| Step | State | Next action |
|---|---|---|
| 1 | The low-screen fix is narrowed as the owner decided (PD-113). The agent named more known limits than PD-113 does (PD-115, not confirmed): the owner sees them with A3.8. Review round 4: no major open. Full gate passed on `703b9ff`, negative tests on `4f4f7d1`; all on `agent/claude/ak-default-1.0.1` @ `45ab16c` | Pull request after step 2, as `agent/claude/ak-default-1.0.1`; then the owner approves or not (A3.8) |
| 2 | Decisions done, reviewed three times. Parked: team tools (`ai/prep/reviews/triage-team-tools-round4-20261222.md`) and move preparation (`ai/prep/reviews/triage-move-preparation-round4-20261222.md`) | The owner merges it **before** 1.0.1, because the records of 1.0.1 cite PD-096, PD-104, PD-113 and PD-115 |
| AI setup | CR-036 is approved for this repository only (PD-110, PD-111); its text is in the pull request of `agent/claude/cr-036` | Merge that one after steps 2 and 1. AS.1 is prepared on a local branch; its pull request waits for the moves |

The owner runs no patch of protected files for now. The settings and path patches of 2026-12-22 wait with the team tools (PD-117).

**Limits.** No merge, tag, release, push to `main` or force-push. No agent deletes the old backup (row 5) or the old cards (15.1): the owner sees the checks and the list
first. Protected files, `~/.claude` and `~/.codex`: patches and exact commands only. Nothing paid. At most ten agents, Codex included, at most four writers (PD-083). One
heavy job at a time (PD-086). Review rounds stop when no major finding is open, at most three (PD-093). PD-114 replaces the
stop after three rounds: fix and review again; after two more failures of the same item, write down why and take the next independent item.

**Steps of the owner**

| # | Step | How |
|---|---|---|
| 1 | Register the signing key (BLK-002) | `ai/prep/evidence/a2/decision-sheet.md`, entry 13 |
| 2 | When they are open: merge the pull requests of steps 2 and 1, in this order, with a merge commit | GitHub |
| 3 | Patches of protected files: **not yet**, see above | `docs/change-requests/CR-034-sandbox-off-accepted-risk.md`, section 7 |
| 4 | Three checks on the old backup, then delete the unencrypted copy: **not yet.** Keep the copy | The script is parked on the local branch `agent/claude/old-backup-checks` @ `ea61550` (PD-118). Do not run any version of it, also not one from the history of this branch |
| 5 | Read the list of old cards before anything is removed (task A3.9) | `ai/prep/evidence/a2/old-cards-20261222.md` |
| 6 | Home changes, once, when the other project is not running | CR-034 answer 3a, PD-075 and PD-099. The agent writes the exact commands before that step |
| 7 | Ask OpenAI | "May Codex CLI, signed in with a ChatGPT account on my own computer, run unattended on a public repository?" |
| 8 | Remove the second worktree of the other tool (15.3); run `/status` (PD-058); state whether the security log of GitHub was read (PD-034) | |

**After the owner approves 1.0.1 (A3.8):** one commit writes the approval into `source/model.ts` (`LAST_RELEASE`, `RELEASE_STATUS`); then build, checksums and a full gate on
that commit; then the owner signs the tag.

**Interrupted runs.** The full gate on `28f804f` and the tests that ran with it were interrupted and count as not run. The files of all branches were checked and are whole. The one full gate ran later, on `703b9ff`. The commits after it hold only the records of that gate: `SHA256SUMS`, the QA report, the stored results and evidence, no product file. So no gate covers the branch tip itself; the pull request says it, and the gate runs again on the release commit after A3.8, before the tag.

**AI setup (PD-106 to PD-111).** The three files of the owner stay in a private folder outside this public repository. **Never commit them.** Change request CR-036 is approved (PD-110) with local engines from any source (PD-111). Nothing is built. AS.1 needs the moves of CR-029, whose preparation is parked (PD-119); until then it is prepared on a local branch only. AS.6, the global install, is not approved.

**Late review of the setup range (PD-053):** done, 12 findings. None proves a leaked secret or a bypassed guard; SD6-10 (a refused answer is shown in part) and SD6-09 (results of the policy probe) name a risk there. Triage: `ai/prep/reviews/triage-setup-range-20261222.md`. Decided (PD-146): PRB-SD-201, -203, -204 and -207 now, the five minor ones at the end of phase A.

**Follow-up tasks, not started:** `tooling/agents/run-codex-review.sh` on `main` goes on when the base branch is missing (line 74; the fix waits with the team tools, PD-117); a gap in `tooling/tests/test-agent-setup.sh` (line 138, STR-33); `AK-CORE.md` 24.3 still shows an `ask` list (PD-035).

## State after the owner's answers (2026-12-21 23:04Z, Phase A) — history

The leaked token is deleted (owner's statement, PD-034). Branches 1 to 7 are pushed and have open pull requests with the base `main`. The owner reviews and merges
them in this order, each with a **merge commit**, not squash: later branches contain the commits of earlier ones.

| Part | Pull request | Branch | Content | Decision that stays open after the merge |
|---|---|---|---|---|
| 1 | [#9](https://github.com/D-Abdullah/Ak-Core/pull/9) | `agent/claude/tidy-safe` | Safe tidy: A0.3, A0.4, A1.1 to A1.5, secret scan | Nothing |
| 2 | [#10](https://github.com/D-Abdullah/Ak-Core/pull/10) | `agent/claude/cr-030` | CR-030, plan 3.0.1 (A4.0); option (a) approved, PD-038 | Nothing |
| 3 | [#11](https://github.com/D-Abdullah/Ak-Core/pull/11) | `agent/claude/a2-records` | CR-032, CR-033, decision sheet, path parity (A2.2, A2.4, A2.6) | Question 4 |
| 4 | [#12](https://github.com/D-Abdullah/Ak-Core/pull/12) | `agent/claude/a2-isolation-sandbox` | ADR-0025 and CR-034 (A2.7, A2.9) | Question 5 |
| 5 | [#13](https://github.com/D-Abdullah/Ak-Core/pull/13) | `agent/claude/a4-cr-031` | CR-031, ADR-0022 to ADR-0024 (A4.1), preparation of A4.2 | Question 6 |
| 6 | [#14](https://github.com/D-Abdullah/Ak-Core/pull/14) | `agent/claude/a1-cr-029` | CR-029, the structure change request (A1.6); moves no file | Question 3 |
| 7 | the one that holds this file | `agent/claude/phase-a-state` | This file, `STATUS.md`, the decision log, the owner's settings change | Nothing |

AK Default 1.0.1 is branch `agent/claude/ak-default-1.0.1`, based on part 6. The final review of 2026-12-22 found product findings; they are being fixed, then the final gate runs on Node 24.23.0. Its pull request is not open yet.

**Decided on 2026-12-22** (`ai/prep/DECISIONS.md`, PD-034 to PD-042): questions 1, 2, 7, 8 and 9 of the night work, all as recommended.
**Not decided, and not to be treated as approved:**

| # | Question | Recommendation |
|---|---|---|
| 3 | CR-029, the structure | `1a, 2 all accepted, 3 yes` |
| 4 | The 18 entries of A2.6 (entry 5 is answered by PD-034), CR-032, CR-033 | `ai/prep/evidence/a2/decision-sheet.md`. CR-033 must be revised first: it describes the `ask` list that the owner removed (PD-035) |
| 5 | CR-034, and ADR-0025 (at task B5) | CR-034 as written; a virtual machine |
| 6 | CR-031, questions Q1 to Q9 | (a) in each |

**Checks before the push:** secret scan on every branch, 0 findings. Setup tests with an empty `HOME` under `/var/tmp` on Node 24.23.0, on parts 1 to 7 merged:
165 of 165 pass (`ai/prep/evidence/a2/setup-tests-20261222.log`). The first run had one failure, step R-83 (ShellCheck: two unused variables in `check-agent-setup.sh`, also on
`main`). Part 1 removes the two variables.

**Next for the owner:** (1) review and merge parts 1 to 7 in order; (2) answer questions 3 to 6; (3) review the pull request of AK Default 1.0.1; (4) register
the signing key (BLK-002), which every release tag needs.

**Next for the agent:** after the merge of parts 1 to 7, run the A1.4 check on `main` and mark it. After the owner approves 1.0.1 (A3.8): one commit writes the approval into
`source/model.ts` (`LAST_RELEASE`, `RELEASE_STATUS`), because the build allows only two status texts; then build, checksums and a full gate on that commit; then the owner
signs the tag. After an answer to question 3: tasks A1.7 and A1.8.

**Working limits (PD-042):** at most two agents; never stop a process, container or port that the session did not start; run a failed gate once more alone before
it counts as a failure; no tag, no release, no merge.
(Note of 2026-12-22: the number of agents is replaced by PD-083 and PD-086, see the top of this file.)

**Follow-up tasks, not started:** `tooling/agents/run-codex-review.sh` goes on when the base branch is missing (line 74); a gap in
`tooling/tests/test-agent-setup.sh` (line 138, STR-33); the two lists of protected paths differ (CR-029, section 2.7); `AK-CORE.md` 24.3 still shows an `ask` list (PD-035).

## State after the night work (2026-12-20 16:30Z, PD-033) — history

**Nothing is pushed.** Every branch is local until the owner has deleted the leaked token and has written "اتمسح". Then push
and open the pull requests in this order; each one is stacked on the one above it.

| # | Branch | Content | State |
|---|---|---|---|
| 1 | `agent/claude/tidy-safe` | Safe tidy: A0.3, A0.4, A1.1 to A1.5, secret scan | Ready |
| 2 | `agent/claude/cr-030` | CR-030, plan 3.0.1 (A4.0) | Ready, needs a decision |
| 3 | `agent/claude/a2-records` | CR-032, CR-033, decision sheet, path parity (A2.2, A2.4, A2.6) | Ready, needs decisions |
| 4 | `agent/claude/a2-isolation-sandbox` | ADR-0025 and CR-034 (A2.7, A2.9) | Ready, needs decisions |
| 5 | `agent/claude/a4-cr-031` | CR-031, ADR-0022 to ADR-0024 (A4.1), preparation of A4.2 | Ready, needs decisions |
| 6 | `agent/claude/a1-cr-029` | CR-029, the structure change request (A1.6) | Ready, needs a decision |
| 7 | `agent/claude/phase-a-state` | This file, `STATUS.md`, the decision log, the commit map | Ready |
| 8 | `agent/claude/ak-default-1.0.1` | Release candidate 1.0.1 (A3.1 to A3.7) | **Not ready:** waits for question 1 and the final gate on Node 24.23.0 |

Branch 8 is based on branch 6, beside branch 7.

**AK Default 1.0.1.** Review rounds gave 134, 96 and 71 findings (duplicates counted). Round 3 was the last one. PD-031 says: stop and ask.

| Part of round 3 | Findings | State |
|---|---|---|
| Product: cards, CSS, exports, kits, documents. All 11 that Codex calls a blocker | 32 | `IMPLEMENTED`. A second model reviewed the fixes (7 findings, all closed) and then the changed parts (none) |
| Build gates, QA runner and tools that could miss a fault. None names a fault of the product | 39 | **Open**, question 1. List: `ai/prep/reviews/triage-ak-default-1.0.1-r3-checks.md` on that branch |

Runs on the corrected candidate `0d45f0c`: the full gate is `DRAFT-PASS` (112 cards, 0 findings; a draft because of Node 24.16.0), the negative tests are
`overall=PASS`. Evidence: `ai/prep/evidence/ds-1.0.1/round-3-fixes/` on that branch.

**Questions for the owner**, recommendation first:

| # | Question | Options |
|---|---|---|
| 1 | Closing rule of 1.0.1 after round 3 | (a) release with the product part fixed, as it is now, and move the 39 check findings to a register that closes before the 2.0 gate; (b) fix the 39 too and run a fourth full round; (c) skip 1.0.1 and go to 2.0 |
| 2 | CR-030 | (a), (b), (c) in its section 5; (a) recommended. With it: the exception of task A1.4 |
| 3 | CR-029 | Recommended answer `1a, 2 all accepted, 3 yes` |
| 4 | The 18 entries of A2.6, and CR-032, CR-033 | Recommended answers in `ai/prep/evidence/a2/decision-sheet.md` |
| 5 | CR-034, and ADR-0025 (at task B5) | Accept as written; a virtual machine |
| 6 | CR-031, questions Q1 to Q9 | (a) in each |
| 7 | 1.0.1: calendar days narrower than 48 px on a narrow phone; a toast with an action that closes after 10 s; minimum browsers Chrome and Edge 123, Safari 17.5, Firefox 125 | Accept the documented exception; keep and decide in the next minor release; accept |
| 8 | The QA rule `touch-target-overlap` has the new name `target-overlap` without an alias, against the versioning rule | Allow this one exception: it names a check, not a token or class; or add an alias until 1.1.0 |
| 9 | Target of K-07 | The gate of 1.0.1 replaces the run on the old tag (CONFLICT-PREP-025) |

**Steps only the owner can do:** delete the token and register the signing key (A2.5); install Node 24.23.0 (the gate marks every
result as a draft until then); say whether the change of `.claude/settings.json` of 2026-12-20 05:46Z is theirs: the whole `ask` list is gone, the
file is not committed and no agent work needs it.

**Assumptions taken in the night**, for the owner's review:

| # | Assumption |
|---|---|
| 1 | Tasks of A2 to A4 were prepared before A1 closed (PD-033 allows it) |
| 2 | CR-029 is stacked after CR-031, so its file map is refreshed once |
| 3 | Only this branch changes `STATUS.md`, this file and the decision log |
| 4 | Local commits were moved onto the stack. Review records name the old commits: `ai/prep/commit-map-20261220.md` |
| 5 | The night builds ran on Node 24.16.0 |
| 6 | The release number stays 1.0.1 although the kits gain optional API |
| 7 | `SHA256SUMS` is in byte order of the paths |
| 8 | Sample texts promise a reply in 2 working days |
| 9 | Neighbours in the sequential chart ramp differ by at least 5 ΔE |
| 10 | Each change request lists its own assumptions |

**Next for the agent:** wait for question 1; then the final build and gate on Node 24.23.0, `qa/results/latest.json` and `SHA256SUMS`. After "اتمسح": push and open
pull requests 1 to 7. The setup test suite (`test-agent-setup.sh`) was not run after the rebase. It must run with an empty `HOME`
under `/var/tmp`, never with the real one.

**Follow-up tasks found on the way, not started:** `tooling/agents/run-codex-review.sh` goes on when the base branch is missing (line 74); a gap
in `tooling/tests/test-agent-setup.sh` (line 138, STR-33); the two lists of protected paths differ (CR-029, section 2.7).

## State at the start of session S2 (2026-12-20) — history

- **Where:** branch `agent/claude/tidy-safe`, pull request 1 of the tidy. Plan: `AK-Core-Master-Implementation-Plan.md`,
  section 12, with the owner decisions PD-022 to PD-032 in `ai/prep/DECISIONS.md`.
- **Done:** A0.3, A0.4 (triage: `ai/prep/reviews/triage-A0.4-plan-and-rd-20261220.md`), A1.1, A1.2, A1.3 (PD-029).
- **Implemented, waiting for the owner's merge:** A1.4, A1.5 and the secret scan (PD-026). Proof, and one exception to an
  acceptance check of A1.4: `ai/prep/evidence/tidy/pr1-checks.md`. Codex review: `ai/prep/reviews/triage-pr1-tidy-20261220.md`.
- **Next for the owner, in this order:** (1) task A2.5, now: delete the leaked token, then register
  the signing key (commands under "RELEASED" below); (2) merge pull request 1; (3) decide CR-030 (plan 3.0.1), drafted on
  branch `agent/claude/cr-030`, which is stacked on the tidy branch. Record the answer as the next free `PD` number.
- **Next for the agent, after the owner answered and the chosen option of CR-030 is merged:** A1.6, the draft of CR-029 (structure). Then stop for its decision (A1.7). No file moves before.
- **Rules:** one writing session on this folder. Stop at each ready pull request and at the end of each group (PD-030).
  Phase B starts after A4 (PD-032). Release bar of 1.0.1: zero open findings (PD-031).
- **Open blocker:** BLK-002 (signing key). It stops A3.8 and A4.6.

### State note, 2026-12-20 06:00Z: start of the night work (PD-033)

| State | Tasks |
|---|---|
| Done | A0.1 to A0.4, A1.1 to A1.3 |
| Ready on a local branch, not pushed | `agent/claude/tidy-safe` (A1.4, A1.5, A1.5b); `agent/claude/cr-030` (A4.0: plan 3.0.1) |
| In progress, prepared tonight | A1.6 (CR-029), A2.2, A2.4, A2.6, A2.7, A2.9, A3.1 to A3.7, A4.1 (CR-031), preparation of A4.2 |
| Needs the owner | A1.7, A1.8 (protected paths), A2.1, A2.3, A2.5, the decisions of A2.6 and A2.9, A3.8, A3.9, A4.0, A4.1, A4.3, A4.6, A4.7 |
| Waits for other tasks | A1.9, A2.8, A3.10, A4.2 to A4.7 |

Owner decisions pending: the token and the signing key (A2.5), pull request 1, CR-030 with the exception of A1.4. The
tasks prepared tonight add CR-029, the decision sheet of A2.6, the sandbox change request (A2.9) and CR-031.

## Owner roadmap (2026-12-18 19:33Z, project chat) — history

The current order is in plan section 0. The pause of AK Default named here ended on 2026-12-19, when step 1 closed. Order
at that time:

1. **Agent setup closed** — global and project Claude Code + Codex configuration for three working modes (AI-native,
   owner as senior engineer, team of developers; solo or team): validator `fails=0`, harness `fail=0`, Codex review of
   the fixes, CR-SD-09 (unattended runs between owner gates, global operating model) decided and applied, PR merged.
   State: `ai/prep/setup-redesign/HANDOFF.md` (latest: 2026-12-19 03:35Z, Codex round 6 fixed, main merged; real
   unattended runs locked until an isolation ADR; waiting on owner: update tests, closing PR).
1b. **Merge pipeline (owner decision 2026-12-19 ~02:25Z, question window: "separate step 1b")** — CI workflows,
   public-repo safeguards and bot auto-merge (R&D proposal CR-RD-15, `docs/rd/AK-CORE-RD-ROUND2.md` 6.7 on branch
   `claude/project-thread-0t9au6`). Starts only after step 1 closes, CR-RD-15 is approved, and a change request amends
   the no-merge rules (global `~/.claude/CLAUDE.md` Safety and `rules/operating-model.md` phase 3, both sourced from
   `tooling/claude/global/`; the AGENTS.md roles table for Codex) and CR-SD-09 4.2a (local-only unattended runs).
   AGENTS.md rule 4 (owner-only gate approvals) stays unchanged (citation corrected 2026-12-19, Codex round 5 F-08). CONFLICT-RD-50 (private
   client repos on the free plan have no branch protection) must be resolved first.
2. **AK Default closed completely** (all open findings, 1.0.x release).
3. **Foundational document standards** — best-practice standards, patterns and templates for the raw material of every
   project: BRS, PRD, SRS, TRD (and client file, ADRs).
4. **Page-map prompt standards** — standards for PAGE-MAP prompts of every page (web, dashboard, responsive, guides,
   instructions, design system) plus a master prompt per platform, so every generated HTML page meets the highest
   quality bar.
5. **AK-Core Master Implementation Plan** finalised, then execution of AK-Core (AK0–AK9).

### Update 2026-12-19 04:00Z — order of work after step 1 (master plan 3.0.0)

- Step 1 is **closed**: the owner merged pull request 7 on 2026-12-19 03:41Z (`d7fcd73`). AK Default is no longer paused.
  Left open from step 1, with records: BLK-002 (signing key), PRB-SD-030 (token rotation record), CONFLICT-SD-07, the
  isolation ADR for unattended runs (CR-SD-09 4.2b).
- The owner set a new order of work on 2026-12-19 03:21Z (PD-018): tidy the repository, confirm the agent settings on
  the tidy tree, close and publish AK Default 1.0.1, then the specification update and the build. The master plan was
  written first, as `AK-Core-Master-Implementation-Plan.md` 3.0.0 (change request CR-028; the owner merged its pull request 6 on
  2026-12-19 04:03Z, PD-021). It keeps steps 1b, 3 and 4 of the list above and schedules them: 1b in plan section 14,
  3 and 4 in plan phase B, batch 4.
- Resume from the plan, section 0, then section 12: the next task is A1.1 (baseline manifest for the tidy). Owner
  decisions PD-019 (AK Default 2.0 in parallel) and PD-020 (all R&D change requests before the build) apply.

### Resume point 2026-12-19 04:14Z — the next session starts the execution of the plan

The owner closes the planning session after the merge of the pull request that carries this block (owner instruction
2026-12-19 04:09Z: `main` holds everything, and the next session starts the execution).

- State: plan 3.0.0 is in force on `main` (CR-028 `IMPLEMENTED`, PD-021). Phase A0 is done. Nothing of phase A1 has
  started: no baseline manifest, no removal list, no file moved or removed, CR-029 not drafted.
- Start: `STATUS.md`, then this block, then the plan, section 0 and section 12.
- First tasks, in order: A0.3 (list the open pull requests and unmerged branches; none may touch a path that A1 moves
  or removes), A1.1 (`ai/prep/evidence/tidy/baseline-manifest.txt`), A1.2 (`ai/prep/evidence/tidy/removal-list.md`).
- First owner stop: A1.3, the approval of the removal list as a decision card with the list attached. No tracked file
  is removed before the approval is recorded as a `PD` entry.
- Owner steps that wait for nothing: PRB-SD-030 (rotate the leaked token and write the rotation record) and BLK-002
  (register the SSH signing key); both are plan task A2.5.
- Pending reviews: the Codex review of plan 3.0.0 and of the R&D round-2 files runs on the owner's machine (plan task
  B0.2; CR-028 section 6). The fixes of the Claude review of the plan were not re-reviewed
  (`ai/prep/reviews/master-plan-3.0-claude-review-2026-12-19.md`).
- Rules that the next session keeps: a pull request per small step and an immediate notice to the owner when one
  waits (D-RD-528); `STATUS.md` updated in the same pull request at the end of the session (D-RD-524); the R&D
  decisions stay `PROPOSED` until their change requests are approved (plan section 0, rule 5).

### Resume point 2026-12-20 04:30Z: Phase A, session S1 stopped at A1.3 (history: A1.3 is approved, A0.4 is done)

This block replaces the block of 2026-12-19 04:14Z. Branch: `agent/claude/tidy-safe`, from `main` at `45c547a`, not pushed.

| Task | State | Evidence |
|---|---|---|
| A0.3 no open pull request or branch in the way | Done | `ai/prep/evidence/tidy/baseline-record.md` |
| A0.4 Codex review of the R&D files and plan 3.0.0 | Waits for the owner's terminal; then triage, 3 rounds at most | Commands below |
| A1.1 baseline manifest | Done, `sha256sum -c` passes | `ai/prep/evidence/tidy/baseline-manifest.txt` |
| A1.2 removal list | Done, waits for the owner | `ai/prep/evidence/tidy/removal-list.md` |
| A1.3 owner approval | **Open. Nothing is removed before it is recorded as a `PD` entry** | - |

Commands for A0.4, from the repository root. Each prints the path of its findings file:

```bash
export AK_REVIEWS_DIR=ai/prep/reviews
tooling/agents/run-codex-review.sh path "A0.4 master plan 3.0.0" AK-Core-Master-Implementation-Plan.md
tooling/agents/run-codex-review.sh path "A0.4 R&D record" docs/rd/AK-CORE-RD.md docs/rd/AK-CORE-RD-ROUND2.md
tooling/agents/run-codex-review.sh path "A0.4 R&D decision registers" docs/rd/AK-CORE-RD-ROUND2-DECISIONS-1.md docs/rd/AK-CORE-RD-ROUND2-DECISIONS-2.md docs/rd/AK-CORE-RD-ROUND2-DECISIONS-3.md
```

- Next, after A1.3 and the triage: A1.4 (approved removals, banners, stale text), A1.5 (READMEs, `VERSION`,
  `SECURITY.md`) and the secret-scan script (PD-026), all in one pull request. Then the draft of CR-029.
- New owner decisions: PD-022 to PD-026. New blocker entry: BLK-004.
- Owner steps that wait for nothing: PRB-SD-030 (token) and BLK-002 (signing key), plan task A2.5.
- Open questions, with the recommendation: the 1.0.1 release bar (no blocker or major finding open; needed by A3.0);
  when Phase B starts (after A4; needed by CR-030); which devices exist for the K-08 tests (needed by A4.1).

## Done (history of AK-PREP until 2026-12-14)

- PREP-00: preflight recorded, backups created and verified (EVIDENCE.md EV-PREP-00), branch created, ai/prep scaffold, rollback.sh written (not run).

- Owner-requested tooling/structure inventory: `ai/prep/TOOLING-INVENTORY.md` (commit 2bddeb7).

## Log of PREP-06 and PREP-07 (closed)

- PREP-07 D-10 loop (AK Default 1.0.0), 2026-12-13: rounds 1-3 fixed (0f97ad4, 248c9aa, 1e9c6d2); round-4 reviews
  stored (8e26cad: Codex 3 major, design 10, tech 9; clean gate PASS). Round-4 writer is editing design/ak-default
  (uncommitted). Next: draft gate round-5-gate-draft, commit, clean gate round-5-gate, round-5 reviews
  (tooling/validators/ds-codex-audit.sh + ds-tech-auditor + ds-design-auditor) = LAST round; CP-3 to owner if findings
  remain. Then SHA256SUMS (DT-02), publish to Claude (private artifact), push, PR, merge; owner approves 1.0.0 and signs tag.
  2026-12-13 19:15Z: device offline paused the round-4 writer; resumed, still editing (uncommitted). ETA given to owner: ~3-4 h active.
  2026-12-13 21:05Z: round-4 fixes 0c50ffa + rebuild cb2d637; round 5 running (Codex 5 findings, release review 15 stored;
  design/tech auditors running); final fix writer editing design/ak-default (uncommitted). NEW BLOCKER (owner): sample
  content is domain-specific (CONFLICT-PREP-023) -> after final fix pass: neutral content, layout-based template names
  (+ domain-free TemplateDocument per owner 21:07Z; no product-type tailoring; owner 21:35Z: 1.0.0 must carry
  AK-Core document rules into Claude: new foundation "Document standards", README + prompt-digest pointers, uploadable
  claude.ai SKILL.md; doc language per project (AK-Core files English; template supports RTL+LTR); deadline Tue 2026-12-15 morning Cairo, full 3-reviewer round on content change; deferred to 1.0.x: product-type templates, APCA, device/screen-reader tests), domain-term lint; then final clean gate (final-gate), focused review, publish. Sleep inhibitor 12 h.
  2026-12-14 04:10 Cairo: round-5 fixes committed 2add7e2 (Codex, RR, DD5-01..07, state-not-visible check); tech audit
  stored 5d3988b (DT5-02..06 folded into content pass, DT5-01 closes at final gate). Content-pass writer running,
  ~390 files uncommitted in design/ak-default (domain-free content, template renames, TemplateDocument, foundation 11,
  domain-term lint, tooling/claude/claudeai/ak-default-documents/SKILL.md). Device offline 01:46-04:09; writer resumed.
  Inhibitor restarted detached 36 h. Next: content-gate-draft, commit, final-gate, full review, CP-3, SHA256SUMS, publish, PR.
  Evidence: ai/prep/evidence/ds-1.0.0/round-*/. Owner asked to delete /tmp/tmp.Ze1Oees2Sz and /tmp/tmp.fS7gzkncCK.
  2026-12-14 07:30 Cairo (owner asleep, autonomous run): content pass checkpointed 51d912e; draft gate steps 01-10 PASS,
  11-qa interrupted. Full content review round stored 21bf97b (Codex 10 incl. 1 FP, tech 14, design 17). Content fix round 2
  writer running (uncommitted). Clean gate on 51d912e: ai/prep/evidence/ds-1.0.0/content-gate (QA running, detached).
  Next: verify + commit fixes, final gate (final-gate), focused re-review, SHA256SUMS, PR body draft. Stop before publish
  (push/PR/artifact/tag need owner).
  2026-12-14 17:15 Cairo — RELEASED (supersedes the state below; evidence
  ai/prep/evidence/ds-1.0.0/release-verification-2026-12-14.md):
  - Owner merged PR #1 (d91e88a), pushed signed tag ak-default-v1.0.0 (2354edd5 -> d91e88a) and published GitHub
    Release "AK Default 1.0.0" (tarball + SHA256SUMS). Verified: tarball matches SHA256SUMS, SHA256SUMS = tagged copy.
  - OPEN: GitHub shows the tag NOT Verified (reason unknown_key): SSH signing key not registered on GitHub (BLK-002).
    Owner: `gh auth refresh -h github.com -s admin:ssh_signing_key`, then
    `gh ssh-key add ~/.ssh/id_rsa.pub --type signing --title "AK-Core signing"`, then re-check
    `gh api repos/D-Abdullah/Ak-Core/git/tags/2354edd5bda0b08434c49558670bee1ced7324b3 --jq .verification`.
  - Claude sync done: private design-system artifact "AK Default" https://claude.ai/artifact/Va9p3TGuECXCY8hctwgZNr
    now holds release 1.0.0; 534/534 SHA256SUMS entries match by sha256. Old Booking/Venue cards moved to
    project/archived/ there (owner may delete).
  - Owner left: register signing key (above); upload tooling/claude/claudeai/ak-default-documents/SKILL.md on
    claude.ai Skills; archive old session local_d2c807c1; `claude /login` for the remember plugin.
  - Next for agents: K-07 full gate on the tag (background, setsid nohup), then 1.0.1 per KNOWN-ISSUES (K-01 first).
  - Untracked ak-default-1.0.0.tar.gz at repo root is the owner's release build; not committed.
  2026-12-14 16:50 Cairo — state before release:
  - Content round-2 fixes 93a3926 (41 findings, dispositions qa-report §18), pushed. Final gate (head 93a3926):
    steps 01-10 PASS, 11-qa 7 findings (one tab 43x44 px) -> fixed (.ak-tab min-inline-size + flex-shrink:0),
    Tabs + TemplateAdminDetail QA 0 findings; full QA not re-run (qa-report §19).
  - OWNER PLAN CHANGE 2026-12-14 14:41Z (fastest path): no more Codex/auditor rounds; fix critical/high only; lower
    findings -> ai/prep/KNOWN-ISSUES-ak-default-1.0.1.md.
  - OWNER-APPROVED 2026-12-14 14:49Z (PD-016): release bar "no critical/high open"; K-04, K-05; release 1.0.0 now.
  - K-03 (Angular tabs index) fixed in 1.0.0; K-01, K-02, K-06, K-07, K-08 open for 1.0.1 with recommendations
    (ai/prep/KNOWN-ISSUES-ak-default-1.0.1.md). design/ak-default/SHA256SUMS generated (DT-02).
  - PR #1 (agent/claude/ak-prep -> main) marked ready. Agents stop here.
  - Owner steps left: merge PR #1, SSH signing setup (BLK-002, PD-010), signed tag ak-default-v1.0.0,
    GitHub Release (tarball + SHA256SUMS), sync to Claude (PD-015). Then run K-07 full gate on the tag.
  - Old session local_d2c807c1 woke via Remote Control 07:53 and re-ran a gate; it stood down. Archiving it was
    blocked by auto mode: owner may archive it.
  Disconnect cause: Remote Control idle sweep after 60 min idle
  (ai/prep/evidence/session-disconnects-2026-12-14.md) — never idle >50 min; run long jobs with setsid nohup.
- PREP-06 DONE (EV-PREP-06): Codex adapters + schema + self-tests 5/5 at 0b3ab74; four review rounds closed;
  residual read-confinement risk accepted (PD-013). Guardrail files stay protected; every protected edit so far was
  owner-approved and logged in OPERATIONS-LOG.

## Work list of PREP-07 (closed by the release of 1.0.0; item 2, the 00_Guide generator, stays `PLANNED` for T16.2)

- PREP-07 AK Default 1.0.0 (`design/ak-default/`):
  1. Renumber (D-08): VERSION in `source/model.ts:5` = 1.0.0; history map rc.1–rc.10 → 0.1.0–0.10.0, 1.0.0 → 0.11.0,
     1.0.1 → 0.11.1, 1.1.0 → 0.12.0, 1.1.1 → 0.12.1, 1.2.0 → 0.13.0, 1.2.1 → 0.13.1, 1.3.0 → 0.14.0, 1.4.0 → 0.15.0
     (order preserved; patch semantics kept). Change via `source/templates/gov.md.tpl` and source; hand-maintained:
     README.md:3, governance/migration.md, governance/qa-report.md (add "renumbered on <date>" note, keep claims),
     platforms/README.md:1, components/Cover/preview.html:44. Rebuild with `node source/build.ts`.
  2. 00_Guide generator (C-06, governance.md lines 146–160: 11 files per platform) → `design/ak-default/guides/<Web|APP|Admin>/00_Guide/`
     (CONFLICT-PREP-009), wired into build + QA.
  3. Reproduce in a scratch copy: build, `qa/` `npm ci`, playwright chromium from lockfile, typecheck, platforms, qa; logs
     to `ai/prep/evidence/ds-1.0.0/round-0/`; regenerate `design/ak-default/SHA256SUMS`.
  4. Codex audit via `tooling/agents/run-codex-review.sh path …` with the audit prompt in
     `docs/handoffs/2026-12-05-cowork/codex-prompt-ak-default-1.4.0-audit.txt` (update paths/version, keep 10 areas);
     plus ds-tech-auditor + ds-design-auditor; fix loop ≤ 5 rounds → CP-3 if findings remain (D-10).
- Owner: SSH signing commands (PD-010) before CP-4.
