# AK-Core status

> **Last updated:** 2026-12-23 (hand-written). **Source commit:** `main` at `a89d40d` (pull requests 9 to 18 merged).
> This file is the one place to read after an absence. It is a view of the state records listed in section 8; it is
> not a second source of truth. If it disagrees with a record, the record wins and this file is corrected.
> Rules for this file: `docs/research/AK-CORE-RD-ROUND2.md` section 6.8 (D-RD-510, D-RD-523 to D-RD-527, D-RD-530).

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

The owner's answers are in PD-043 to PD-136. Eleven entries are choices of the agent: PD-115 was confirmed by PD-122 and PD-121 (1) by PD-126; PD-116 to PD-119 (parking) stand as they were written, and PD-122 and PD-128 grant the retries; PD-125 is replaced by PD-130; PD-133 (parking) is answered by PD-134 and PD-135; PD-124, PD-132 and PD-137 are not confirmed yet.

| # | Item | Where |
|---|---|---|
| 1 | **Register the SSH signing key on GitHub** (task A2.5, second half; BLK-002). It waits for nothing, and every release tag needs it | `ai/prep/evidence/a2/decision-sheet.md`, entry 13 |
| 2 | Review and merge the pull requests of section 5, in the order written there. Decide CR-039 (#23): AK Default 2.0 beside phase B. CR-037 and CR-038 are approved (PD-126, PD-127); the words of the addition in CR-038, limit 8, and its two plan rows are new and are read with #20 | `docs/change-requests/` |
| 3 | Sign the tag of AK Default 1.0.1 and publish it, after step 1 and after the merge of the release pull request. The full gate passed on the release commit; the release is approved (PD-131), not done | `ai/prep/evidence/ds-1.0.1/release/owner-steps.md` |
| 4 | Check of the old backup: postponed to the end of phase A (PD-135). The unencrypted copy stays where it is; nobody works on the script or on the commands until then | `ai/prep/reviews/triage-old-backup-script-20261222.md` on `agent/claude/old-backup-script` |
| 5 | Apply the patches of protected files: **not yet.** The agent says when a patch is ready | `docs/change-requests/CR-034-sandbox-off-accepted-risk.md` |
| 6 | Changes of `~/.claude` and `~/.codex`: once, with a backup, when the other project is not running (PD-075) | `ai/prep/HANDOFF.md` |
| 7 | Ask OpenAI about unattended runs (PD-076) | `ai/prep/HANDOFF.md` |
| 8 | Assign the early client preview of CR-038 before it starts: one sentence without a name here, and the same assignment in the private records of the project, until its private copy exists (CR-038, limits 1 and 8). The planning does not wait for this | `docs/change-requests/CR-038-first-project-design-first.md` |

### Waiting for a client

Nothing. AK-Core has no client; client projects start after AK-Core 1.0 and Phase D (D-RD-320, PD-032). One exception (PD-127, CR-038): the first client project is planned now and built in parallel with AK-Core, in a private copy made at build time after its TRD. Nothing of it is stored here.

### Start here (next session)

**The order and the working rules of the owner of 2026-12-23 (PD-136) win over older ones:** the release pull request of 1.0.1 (row 8), CR-029 (row 4), the diffs of CR-037 and CR-038 (row 3), CR-035 (row 5). Rows 6, 7 and 9 wait for the end of phase A. Pull requests #16, #17 and #18 are merged. What is pushed is in section 5.

| # | Item | Branch | State | Next action |
|---|---|---|---|---|
| 1 | B4.1, standards for client file, BRS, PRD, SRS, TRD and ADR | `agent/claude/doc-standards` | Pull request #19 open; `PROPOSED`. Three Codex rounds and two fresh Claude reviews, the last one passed; its nine small fixes had no further review | The owner reviews and merges |
| 2 | B4.2, Page Map standard | `agent/claude/page-map-standard` | Pull request [#21](https://github.com/D-Abdullah/Ak-Core/pull/21) open; `PROPOSED`. Three Codex rounds, then fresh Claude reviews until the last one passed; its three small fixes had no further review. No prompt has been run in a tool yet | The owner reviews and merges |
| 3 | CR-037 (order of the plan) and CR-038 (first client project: design first) | `agent/claude/cr-037` | Pull request [#20](https://github.com/D-Abdullah/Ak-Core/pull/20) open; both approved (PD-126, PD-127). The diffs are applied on `agent/claude/cr-037-038-text`, on top of the moves | The owner merges #20, and the diffs after the moves; the patch `CR-038-owner.patch` for `AGENTS.md` is the owner's |
| 4 | File moves of CR-029, own pull request | `agent/claude/a1-8-moves` | The last try (PD-134) with the simpler design passed: the tool lists every old name that is left, compares the list with a reviewed list and stops at any difference. Review: `ai/prep/reviews/triage-move-preparation-round7-20261223.md`. The moves are made and stand on top of it | The owner merges #24, then applies the owner patch on the branch of the moves, runs `test-agent-setup.sh` there and merges (CR-029, 2.9, steps 7 to 9) |
| 5 | First skills, CR-035 | `agent/claude/cr-035-skills` (local) | The skills only; the test runner goes to the backlog (PD-136). `ak`, `ak-review` and `ak-decision` pass. `ak-backlog` failed its second round, and the rule of ES.3 then removes it; the owner decides whether that stands | Local preparation is allowed (PD-114, point 3). The batch itself starts, and its pull request opens, after 4 and after the release of 1.0.1 (PD-129) |
| 6 | AI setup, CR-036 | `agent/claude/as1-guards` (local) | AS.1 parked in the fixes of review round 1; its patches are not to be applied. State: `ai/prep/as1/WIP.md` there | At the end of phase A (PD-136), inside AK-Core only |
| 7 | Team tools | `agent/claude/team-tools` @ `51967e6` (local) | One more try. Open fixes: `ai/prep/reviews/triage-team-tools-round4-20261222.md` | At the end of phase A (PD-136) |
| 8 | AK Default 1.0.1 | `agent/claude/ak-default-1.0.1-release` | Release approved (PD-131), not released. The release commit passed the full gate and two Codex looks; the steps for the owner had a Codex round, a Claude round and one re-check | The owner merges its pull request after #20, then signs the tag and publishes |
| 9 | Check of the old backup | `agent/claude/old-backup-script` (local) | Postponed to the end of phase A (PD-135). The script was refused twice by Codex and passed by a fresh Claude reviewer (PD-133). Not run on a real backup | Nothing until the end of phase A |

### Next steps, in the owner's order (PD-136, which replaces the order of PD-122)

1. The release pull request of AK Default 1.0.1. The owner merges it after #20, signs the tag and publishes.
2. The file moves of CR-029 in their own pull request.
3. The diffs of CR-037 and CR-038. They come before step 2, on the current paths, if CR-029 has no pull request after two hours of work.
4. CR-035, four skills only. Its pull request opens after the owner has published 1.0.1 (PD-129).
5. At the end of phase A: AS.1 of CR-036, the team tools, the check of the old backup (PD-135).

AK Default 2.0 (CR-031), with PRB-DS-266 and the three dependency alerts, is still part of phase A. CR-039 (#23) proposes to move it beside phase B; until the owner approves it nothing changes there.

Not part of this order: the moves leave three tool files over (CR-029, 2.9). PD-049 gives their removal a pull request of its own, and PD-122 forbids agents to delete. Until the owner decides, they stay (CONFLICT-PREP-030).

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
| 5 | Master implementation plan finalised, then AK-Core is built (AK0 to AK9) | Plan 3.0.2 in force on `main` (CR-028, CR-030 and CR-035, merged by the owner); the text of CR-037 is not applied; build not started | The committed duration follows at checkpoint CP-5, after the R&D change requests are approved (plan section 13). |

### Later work named by the owner on 2026-12-22 (PD-106)

Both are `PLANNED`; the order of work above does not change. For the AI setup only the read-only checks and the change request exist.

| Item | Content | Starts when |
|---|---|---|
| AI setup | One AI setup, built and tested inside AK-Core first. Only what passes moves to the global settings later | The files arrived on 2026-12-22 and stay outside this repository. Change request CR-036 is approved for this repository (PD-110, PD-111); the build is prepared on a local branch only, until the moves of CR-029 and CR-035 are done (PD-122). The global install is not approved |
| Control panel | A web command centre that governs AK-Core and the projects. It is the last step of AK-Core, before client projects (the one of CR-038 excepted) | Its design is being prepared and is **not approved** |

### Order of work from 2026-12-19 (owner direction 03:21Z, PD-018; plan 3.0.0 section 0)

| Phase | Content | State |
|---|---|---|
| A0 | Quiet tree: merge the open pull requests; Codex review of the plan and the R&D (A0.4) | Done: pull requests 6 to 18 merged; A0.4 done on 2026-12-20 |
| A1 | Repository tidy: safe tidy, then the structure moves of change request CR-029 | Safe tidy merged (pull request 9). CR-029 accepted on 2026-12-22 (PD-046 to PD-049): 51 files move, `AK-CORE.md` is split, its index becomes `docs/spec/AK-CORE.md`. The moves wait for their preparation, which gets one more try (PD-119, PD-122) |
| A2 | Agent settings confirmed on the tidy tree; leftovers of step 1 settled | Decided (A2.6): the 18 entries, CR-032 and CR-034; CR-033 is deferred to phase B, ADR-0025 to B5. The late review of the setup range (PD-053) is done, 12 findings; the merge without it stays recorded as an exception. Open: when PRB-SD-200 to PRB-SD-208 are fixed (owner), the owner's steps, then the confirmation record A2.8 |
| A3 | AK Default 1.0.1 released and published | Merged with pull request 17, not released: the findings of the fresh review and PRB-DS-253 are fixed, review round 4 left no major open, the full gate passed on `703b9ff` and the negative tests on `4f4f7d1`; the release commit changes only the release status, its texts and the checksums, and the full gate passed again on it (`72360b6`). The release bar is PD-096: no blocker or major open, accessibility and right-to-left findings fixed, with the named exception PRB-DS-266; the plan still states the older bar (CONFLICT-PREP-031). Release approved (PD-131), not released. 42 findings close before the 2.0 gate: 39 on checks and tools (PD-037), PRB-DS-254 and PRB-DS-255 (PD-104), and the major PRB-DS-266. For menus and small popovers the owner decided that in PD-113, for its other surfaces in PD-122 (1a) |
| A4 (was T-DS) | AK Default 2.0, after A3 and inside Phase A (PD-022). Its release and the owner's sign-off on the closure report (A4.7) close roadmap step 2; phase B waits for both | Scope accepted (CR-031, PD-077 to PD-082), build not started; it follows the release of 1.0.1. PD-105 puts CR-035 before it and the plan puts CR-035 beside it (CONFLICT-PREP-027); the parked batch does not hold it back. In the plan from version 3.0.1 (change request CR-030, option (a) approved, PD-038) |
| S1b | Merge pipeline for the AK-Core repository (roadmap step 1b) | Not started; needs A2 and CR-RD-15; must be live before AK3 |
| B | Specification 3.0: the 16 R&D change-request clusters in four batches, roadmap steps 3 and 4, plan baseline, checkpoint CP-5 | Not started |
| C | Build AK0 to AK9 | Not started |
| D | Readiness for real projects (plan section 17) | Not started |

## 3. R&D (research and discovery)

| Item | State |
|---|---|
| Files | `docs/research/AK-CORE-RD.md` (master) and `docs/research/AK-CORE-RD-ROUND2.md` (supplement), three decision registers, 30 research files under `docs/research/` |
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

## 5. Open pull requests

Order: #19, #20, #21, #22, #24, #25 (the file moves, with the owner steps written there), then the diffs of CR-037 and CR-038. #23 can be merged at any time after #22. Always with a merge commit, never with squash.

| Pull request | Content | State |
|---|---|---|
| [#20](https://github.com/D-Abdullah/Ak-Core/pull/20), `agent/claude/cr-037` | CR-037, CR-038 and this status. Text only | Ready for the owner; both change requests are approved |
| [#19](https://github.com/D-Abdullah/Ak-Core/pull/19), `agent/claude/doc-standards` | B4.1, new files under `docs/standards/` | Ready for the owner |
| [#21](https://github.com/D-Abdullah/Ak-Core/pull/21), `agent/claude/page-map-standard` | B4.2, new files under `docs/standards/page-map/` | Ready for the owner |
| [#22](https://github.com/D-Abdullah/Ak-Core/pull/22), `agent/claude/ak-default-1.0.1-release` | Release commit of AK Default 1.0.1 and the steps of the owner. Contains #20 | Ready for the owner |
| [#23](https://github.com/D-Abdullah/Ak-Core/pull/23), `agent/claude/cr-039` | CR-039, a proposal: AK Default 2.0 beside phase B. Contains #22 | Waits for the decision of the owner |
| [#24](https://github.com/D-Abdullah/Ak-Core/pull/24), `agent/claude/move-preparation` | Preparation of the file moves (CR-029). Contains #19 to #22 | Ready for the owner |
| [#25](https://github.com/D-Abdullah/Ak-Core/pull/25), `agent/claude/a1-8-moves` | The file moves (CR-029). Contains #24 | Needs the owner patch and `test-agent-setup.sh` on that branch, then the merge |
| `agent/claude/cr-037-038-text` (holds this file) | The approved diffs of CR-037 and CR-038, plan 3.0.3, and the patch for `AGENTS.md`. Contains the moves | Ready for the owner, after the moves |

Pull requests 3 to 18 are merged. The live list is on GitHub; a waiting pull request is also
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
| `docs/research/` | R&D decisions, conflicts, proposed change requests |
| `docs/spec/AK-Core-Master-Implementation-Plan.md` | The order of work, phases, stages AK0 to AK9 and their gates, tasks, forecast and readiness list |
| `CHANGELOG.md` | What changed in the repository |
