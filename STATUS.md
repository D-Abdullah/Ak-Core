# AK-Core status

> **Last updated:** 2026-12-22 (hand-written). **Source commit:** `main` at `ffea077` (pull requests 9 to 15 merged).
> This file is the one place to read after an absence. It is a view of the state records listed in section 8; it is
> not a second source of truth. If it disagrees with a record, the record wins and this file is corrected.
> Rules for this file: `docs/rd/AK-CORE-RD-ROUND2.md` section 6.8 (D-RD-510, D-RD-523 to D-RD-527, D-RD-530).

## 1. One screen

| | |
|---|---|
| **Main goal** | AK-Core is a machine that finishes and closes many projects at very high speed while keeping quality and cleanliness (owner rule D-RD-417). |
| **Product** | A governed foundation template: template repository, enforced workflow, kernel of 30 modules, agent and tool ecosystem. |
| **Current stage** | **AK-PREP** (the stage before AK0). Build stages AK0 to AK9 have not started. |
| **Implementation status** | `PLANNED`. No kernel code exists. What exists: the nine specification documents, the agent setup, the AK Default design system 1.0.0, the validators in `tooling/validators/` and the R&D files. |
| **Progress** | Roadmap steps closed: **1 of 5** (step 1, agent setup, closed by the owner's merge of pull request 7 on 2026-12-19 03:41Z). Build stages closed: **0 of 10**. A percentage is not calculated yet, because `ai/PROGRESS.json` does not exist before AK0. |
| **Target** | AK-Core 1.0, then proof that it is ready for real projects. The specification still states a window of 22 to 26 weeks (BRS CON-10). Master plan 3.0.0 (change request CR-028, merged by the owner on 2026-12-19) reports that the forecast cannot meet it, because every round-2 addition is inside 1.0 (D-RD-413). A labelled forecast is in the plan, section 18; the committed duration is set at owner checkpoint CP-5. |
| **Blockers** | None that stop all work. BLK-002 (signing key not registered on GitHub) blocks checkpoint CP-4 and both AK Default releases. BLK-004 (agent sandbox) is closed: the owner keeps the sandbox off (PD-027). |

### Waiting for the owner

The owner approved the decision table (rows 1 to 35; rows 7 and 11 stay deferred) and the seven questions on 2026-12-22: PD-043 to PD-105. Two things are left: the actions in the first table, and five choices
of the agent in the second one. The agent made them under PD-114; they can be undone and wait for the owner's word.

| # | Item | Where |
|---|---|---|
| 1 | **Register the SSH signing key on GitHub** (task A2.5, second half; BLK-002). It waits for nothing, and every release tag needs it | `ai/prep/evidence/a2/decision-sheet.md`, entry 13 |
| 2 | Review and merge the pull request that holds this file | Section 5 |
| 3 | Review the pull request of AK Default 1.0.1 when it is open, then approve the release or not (A3.8). Look first at the known limits: PD-113 accepts one of them, choice A below names more | Section 5 |
| 4 | Apply the patches of protected files: **not yet.** The patches for settings and paths wait with the team tools (PD-117); the agent says when a patch is ready | `docs/change-requests/CR-034-sandbox-off-accepted-risk.md` |
| 5 | Changes of `~/.claude` and `~/.codex`: once, with a backup, when the other project on the machine is not running (PD-075) | `ai/prep/HANDOFF.md` |
| 6 | Delete the unencrypted copy of the old setup, after the three checks (PD-050): **not yet.** The script for the checks is not ready (PD-118). Keep the copy | `ai/prep/HANDOFF.md` |
| 7 | Ask OpenAI about unattended runs (PD-076) | `ai/prep/HANDOFF.md` |

| Choice of the agent, not confirmed | What it changes | Where |
|---|---|---|
| A. The known issue of AK Default 1.0.1 (PRB-DS-266) names more than the owner accepted | PD-113 accepts that the end of a long menu is out of reach at 400% zoom. The agent added: calendars, filter panels and sheets on a screen of 320 x 256 px; at 200% text the result list of the command palette, its last key hint in Arabic, and the last line of a dialog, side panel or drawer text. All of it is in 1.0.0 too. If the owner says no, these are fixed before the release | PD-115 |
| B. The early starter batch CR-035 is parked | It was planned between 1.0.1 and AK Default 2.0 (PD-105) | PD-116, CONFLICT-PREP-027 |
| C. The team tools are parked | They were the middle one of three commits (PD-097) | PD-117 |
| D. The script that checks the old backup is parked | The old copy stays until a corrected script is reviewed (PD-050) | PD-118 |
| E. The preparation of the moves of CR-029 is parked | It was the third commit (PD-097). The moves and the removal of the three tool files wait for it | PD-119 |

### Waiting for a client

Nothing. AK-Core has no client; client projects start after AK-Core 1.0 and Phase D (D-RD-320, PD-032).

### Start here (next session)

**Now: plan tasks B4.1 and B4.2, brought forward by the owner on 2026-12-22 (PD-120).** Nothing else in the plan moves.

| Part | Branch | State |
|---|---|---|
| CR-037, the change of the plan | `agent/claude/cr-037`, on top of pull request #18 | `PROPOSED`; the owner approves the text |
| B4.1, standards for client file, BRS, PRD, SRS, TRD and ADR | `agent/claude/doc-standards`, from `main`, new files only | In work |
| B4.2, Page Map standard | `agent/claude/page-map-standard`, from `main`, new files only | In work |

**AS.1 (guards of CR-036) is parked:** local branch `agent/claude/as1-guards`, safe point `59f05b9`, not pushed, not reviewed after its fixes.
What is done, left and not run is in `STATUS.md` and `ai/prep/as1/WIP.md` on that branch. Its patches are not to be applied.

Phase A is being executed. Read in this order: this file, then `ai/prep/HANDOFF.md` ("Current state").

**The agent works on without a stop at each question (PD-114).** State on 2026-12-22. All branches are local worktrees under `.claude/worktrees/`; what is pushed is in section 5.

| # | Item | Branch | State | Next action |
|---|---|---|---|---|
| 1 | Team tools | `agent/claude/team-tools` @ `bd10001` (local) | **Parked (PD-117):** round 4 failed again, 5 majors by Codex and 1 by Claude (`ai/prep/reviews/triage-team-tools-round4-20261222.md`) | Nothing until the owner agrees to one more attempt |
| 2 | Move preparation | `agent/claude/move-preparation` @ `ec6982c` (local) | **Parked (PD-119):** round 4 left 2 majors by Codex (`ai/prep/reviews/triage-move-preparation-round4-20261222.md`) | Nothing until the owner agrees to one more attempt |
| 3 | Pull request with the decisions | `agent/claude/owner-decisions` | Reviewed three times; the parts that failed are out | The owner reviews and merges it |
| 4 | AK Default 1.0.1 | `agent/claude/ak-default-1.0.1` @ `45ab16c` | Review round 4: no major open. The full gate passed on `703b9ff` (12 of 12 steps, 112 cards), and all negative tests passed on `4f4f7d1`; both are stored on that branch. Not approved and not released | The owner reviews its pull request, merges it after 3, and approves the release or not (A3.8) |
| 5 | Moves of CR-029 | New local branch on top of 3 | Not started | Wait for 2; merge commit, never squash |
| 6 | CR-035 | `agent/claude/early-starter-batch` @ `1258a52` (local) | **Parked (PD-116):** the review failed again with 7 majors, six of them in the test runner. Open fixes: `ai/prep/evidence/starter-batch/review-round1.md` there, last section | Nothing until the owner agrees to one more attempt |
| 7 | CR-036 build and test | `agent/claude/as1-guards` @ `59f05b9` (local) | AS.1 parked in the fixes of review round 1 | After B4.1 and B4.2, inside AK-Core only. What needs the moves or CR-035 waits |

### Next steps, in the owner's order (PD-105)

1. AK Default 1.0.1: six review findings and PRB-DS-253 fixed with tests, independent review, one full gate on the final commit, pull request.
2. In parallel: one pull request with the decisions and the state. It is the one that holds this file. In the owner's order it also had the team tools and the move preparation (PD-097); the agent parked both (PD-117 and PD-119, not confirmed).
3. After both merges, and when the parked preparation has passed a review: the file moves of CR-029 in a pull request of their own, then a pull request that removes the three tool files.
4. After the release of 1.0.1: the early starter batch, CR-035. The agent parked it (PD-116, not confirmed).
5. Then AK Default 2.0 (CR-031). Phase B starts after it (PD-032). The parked batch does not hold it back: plan 12.4 and CONFLICT-PREP-027.

After these: the R&D decisions become change requests in four batches (phase B), and the merge pipeline is built as
roadmap step 1b once change request CR-RD-15 is approved (CONFLICT-RD-47; the owner's answer of 2026-12-19 ~02:25Z in
the setup thread, recorded in `ai/prep/HANDOFF.md`, supersedes the timing of D-RD-447). No CI workflow exists today.
Nothing in the R&D is applied to the specification before its change request is approved.

## 2. Roadmap (owner order of 2026-12-18)

| Step | Content | Status | Detail |
|---|---|---|---|
| 1 | Agent setup closed: global and project Claude Code and Codex configuration | **Closed** on 2026-12-19 03:41Z by the owner's merge of pull request 7 | Pull requests 3 and 7 merged. Validator `fails=0` on the owner's machine (2026-12-19 01:04Z). Codex rounds 3-6: 10, 10, 9, 6 findings; all fixed or recorded (triage files in `ai/prep/reviews/`). Real unattended runs locked (CR-SD-09 4.2b). Left open with records: BLK-002, PRB-SD-030, CONFLICT-SD-07 (plan phase A2). |
| 2 | AK Default closed completely | Not started (no longer paused: step 1 is closed); it follows the tidy and the settings confirmation in the owner's order of 2026-12-19 | 1.0.0 released on 2026-12-14 (tag `ak-default-v1.0.0`). Open for 1.0.1: K-01, K-02, K-04, K-06, K-07. Version 2.0 is decided in the R&D (round R2-34) and follows 1.0.1 inside Phase A (owner decision PD-022, which replaces PD-019). |
| 3 | Standards for the foundational documents (BRS, PRD, SRS, TRD, client file, ADRs) | In work | Brought forward by the owner (PD-120, CR-037). Decisions exist in the R&D (rounds R2-01, R2-02, R2-31). Task B4.1; the specification text follows in phase B, batch 4. |
| 4 | Page-map prompt standards and a master prompt per platform | In work | Brought forward by the owner (PD-120, CR-037). Decisions exist in the R&D (rounds R2-05, R2-06, R2-07). Task B4.2; the specification text follows in phase B, batch 4. |
| 5 | Master implementation plan finalised, then AK-Core is built (AK0 to AK9) | Plan 3.0.1 in force on `main` (CR-028 and CR-030, merged by the owner); version 3.0.2 with the text of CR-035 comes with this pull request; build not started | The committed duration follows at checkpoint CP-5, after the R&D change requests are approved (plan section 13). |

### Later work named by the owner on 2026-12-22 (PD-106)

Both are `PLANNED`; the order of work above does not change. For the AI setup only the read-only checks and the change request exist.

| Item | Content | Starts when |
|---|---|---|
| AI setup | One AI setup, built and tested inside AK-Core first. Only what passes moves to the global settings later | The files arrived on 2026-12-22 and stay outside this repository. Change request CR-036 is approved for this repository (PD-110, PD-111); the build is prepared on a local branch only, until the moves of CR-029 are merged (their preparation is parked, PD-119). The global install is not approved |
| Control panel | A web command centre that governs AK-Core and the projects. It is the last step of AK-Core, before client projects | Its design is being prepared and is **not approved** |

### Order of work from 2026-12-19 (owner direction 03:21Z, PD-018; plan 3.0.0 section 0)

| Phase | Content | State |
|---|---|---|
| A0 | Quiet tree: merge the open pull requests; Codex review of the plan and the R&D (A0.4) | Done: pull requests 6 to 15 merged; A0.4 done on 2026-12-20 |
| A1 | Repository tidy: safe tidy, then the structure moves of change request CR-029 | Safe tidy merged (pull request 9). CR-029 accepted on 2026-12-22 (PD-046 to PD-049): 51 files move, `AK-CORE.md` is split, its index becomes `docs/spec/AK-CORE.md`. The moves wait for the merge of the first two pull requests of section 5 and for their preparation, which is parked (PD-119) |
| A2 | Agent settings confirmed on the tidy tree; leftovers of step 1 settled | Decided (A2.6): the 18 entries, CR-032 and CR-034; CR-033 is deferred to phase B, ADR-0025 to B5. The late review of the setup range (PD-053) is done, 12 findings; the merge without it stays recorded as an exception. Open: when PRB-SD-200 to PRB-SD-208 are fixed (owner), the owner's steps, then the confirmation record A2.8 |
| A3 | AK Default 1.0.1 released and published | Release candidate ready for its pull request: the findings of the fresh review and PRB-DS-253 are fixed, review round 4 left no major open, the full gate passed on `703b9ff` and the negative tests on `4f4f7d1`; later commits hold only records of these runs, and the gate runs again on the release commit. Not approved, not released. 42 findings close before the 2.0 gate: 39 on checks and tools (PD-037), PRB-DS-254 and PRB-DS-255 (PD-104), and the major PRB-DS-266. For menus and small popovers the owner decided that (PD-113); its other surfaces wait for the owner's word (PD-115) |
| A4 (was T-DS) | AK Default 2.0, after A3 and inside Phase A (PD-022). Its release and the owner's sign-off on the closure report (A4.7) close roadmap step 2; phase B waits for both | Scope accepted (CR-031, PD-077 to PD-082), build not started; it follows the release of 1.0.1. PD-105 puts CR-035 before it and the plan puts CR-035 beside it (CONFLICT-PREP-027); the parked batch does not hold it back. In the plan from version 3.0.1 (change request CR-030, option (a) approved, PD-038) |
| S1b | Merge pipeline for the AK-Core repository (roadmap step 1b) | Not started; needs A2 and CR-RD-15; must be live before AK3 |
| B | Specification 3.0: the 16 R&D change-request clusters in four batches, roadmap steps 3 and 4, plan baseline, checkpoint CP-5 | Not started |
| C | Build AK0 to AK9 | Not started |
| D | Readiness for real projects (plan section 17) | Not started |

## 3. R&D (research and discovery)

| Item | State |
|---|---|
| Files | `docs/rd/AK-CORE-RD.md` (master) and `docs/rd/AK-CORE-RD-ROUND2.md` (supplement), three decision registers, 30 research files under `docs/rd/research/` |
| Status | `PROPOSED`, not normative. Version 0.3.0. |
| Decisions | Round 1: D-RD-001 to D-RD-068. Round 2: 440 decision cards answered in 40 rounds (D-RD-069 to D-RD-530), 22 owner rules, 34 own choices against the recommendation. No card is open. |
| Conflicts with the specification | 42 recorded in round 2 (CONFLICT-RD-12 to CONFLICT-RD-53). None is resolved silently. Three are marked resolved by later owner decisions (CONFLICT-RD-16, 19, 45); the others wait for their change requests. |
| Change requests | Ten clusters proposed in round 2 (CR-RD-07 to CR-RD-16), plus CR-RD-01 to CR-RD-06 from round 1. **None is drafted yet.** |
| Reviews | Two independent Claude reviews are recorded under `ai/prep/reviews/` (`rd-round2-claude-review-2026-12-19.md`: the files as committed at 00:16Z, D-RD-069 to D-RD-412; `rd-round2-claude-review-2-2026-12-19.md`: section 6.8, section 10 and this file). Answers and rounds recorded after 00:16Z, including R2-27 to R2-37, had no independent Claude review. Codex reviewed the plan, the R&D files and the registers on 2026-12-20: 25 findings, 0 blockers, 24 accepted and 1 rejected; each accepted finding is handed to a named change request or plan task (`ai/prep/reviews/triage-A0.4-plan-and-rd-20261220.md`). |
| Open items | OI-13 to OI-18, OI-20 and OI-21 in the supplement, section 12. OI-21: verify the Paymob and Kashier adapter details from the full vendor documentation. |

## 4. Decisions waiting

| Item | Who decides | Note |
|---|---|---|
| Each change request CR-RD-01 to CR-RD-16, when drafted | Owner, after Codex review | Several change a line of the fixed baseline (backend before UI, run-time feature switches, agents merging pull requests, duration). |
| New duration of 1.0 | Owner | Checkpoint CP-5 (plan section 13, task B7), from the sized forecast. First order of magnitude in plan section 18: about week 42 to week 65 from the start of AK0 (INFERENCE, low confidence). |
| CR-033 (guard list) | Owner | Deferred to phase B, batch 1 (PD-052). Its text must be revised first: it describes the `ask` list that the owner removed (PD-035). |
| ADR-0025 (isolated environment for unattended runs) | Owner | Deferred to task B5 (PD-076). Until then runs stay attended. |
| AK Default 1.0.1 release | Owner | Task A3.8, after its pull request. The release bar: no blocker or major finding open; accessibility and right-to-left findings are fixed now (PD-096, which replaces PD-031). |

## 5. Open pull requests

| Pull request | Content | State |
|---|---|---|
| The one that holds this file (`agent/claude/owner-decisions`) | Decisions and state (PD-097 without its second and third commit: PD-117, PD-119) | Waits for the owner's review and merge |
| Branch `agent/claude/ak-default-1.0.1` | Release candidate 1.0.1 | Review, full gate and negative tests are done. It follows the first one and is merged after it |
| Branch `agent/claude/cr-036` | The approved change request CR-036 (text only, PD-107 to PD-112). Nothing is built | It contains the first one, so it is merged after it |
| Branch `agent/claude/cr-037` | Change request CR-037 and this status. Text only | In work. It contains #18, so it is merged after it |
| Branches `agent/claude/doc-standards` and `agent/claude/page-map-standard` | B4.1 and B4.2, new files under `docs/standards/` | In work. They depend on no open pull request |

Pull requests 3 to 15 are merged. The live list is on GitHub; a waiting pull request is also
announced to the owner at once (D-RD-528).

## 6. Known risks carried now

| Risk | Where recorded |
|---|---|
| No CI workflows exist yet, so nothing checks a pull request automatically | F-14 in the R&D supplement |
| The plan was already over capacity before round 2 added work; with the round-2 work the first client project moves to about ten to fifteen months after the start of AK0 (INFERENCE, low confidence) | F-11, CONFLICT-RD-32; plan section 18, risk PR-10 |
| The repository is public: kernel code, guard rules and agent instructions are visible | D-RD-444, D-RD-477 |
| Codex review rounds on the setup have not converged to zero findings (14, 10, 10, 9, 6); since the run lock no finding concerns publication | `ai/prep/reviews/triage-CR-SD-09-round*.md` |

## 7. How this file is kept

- Until the `ak` tool exists, the agent that ends a session updates this file in the same pull request as its work,
  and changes the "Last updated" line.
- When the `ak` tool exists (stages AK3 to AK4), this file is generated from the state records after every merge and
  every decision, is not edited by hand, and a check fails when it is out of date (D-RD-524).
- Language: plain English. An Arabic summary is produced on request, outside the repository (D-RD-526).
  An Arabic explanation of master plan 3.0.0 was produced for the owner on 2026-12-19 as a PDF outside the repository.
- In a client project this file is internal to the owner and the agents, and it is removed from the delivered copy
  (D-RD-530).

## 8. State records behind this file

| Record | Holds |
|---|---|
| `ai/prep/HANDOFF.md` | AK-PREP state and the roadmap order |
| `ai/prep/setup-redesign/HANDOFF.md` | Agent setup state and the owner's terminal steps |
| `ai/prep/BLOCKERS.md`, `ai/prep/DECISIONS.md`, `ai/prep/CONFLICTS.md` | Blockers, owner decisions (PD), conflicts of AK-PREP |
| `ai/prep/KNOWN-ISSUES-ak-default-1.0.1.md` | Open AK Default issues |
| `ai/prep/PROBLEM-REGISTER.md` | Every failed item and review finding of the setup work |
| `docs/rd/` | R&D decisions, conflicts, proposed change requests |
| `AK-Core-Master-Implementation-Plan.md` | The order of work, phases, stages AK0 to AK9 and their gates, tasks, forecast and readiness list |
| `CHANGELOG.md` | What changed in the repository |
