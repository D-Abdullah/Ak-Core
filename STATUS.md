# AK-Core status

> **Last updated:** 2026-12-19 03:35Z (hand-written; agent-setup rows by the setup session). **Source commit:** `main` at `5b78a3d` plus the agent-setup pull request after pull request 3.
> This file is the one place to read after an absence. It is a view of the state records listed in section 8; it is
> not a second source of truth. If it disagrees with a record, the record wins and this file is corrected.
> Rules for this file: `docs/rd/AK-CORE-RD-ROUND2.md` section 6.8 (D-RD-510, D-RD-523 to D-RD-527, D-RD-530).

## 1. One screen

| | |
|---|---|
| **Main goal** | AK-Core is a machine that finishes and closes many projects at very high speed while keeping quality and cleanliness (owner rule D-RD-417). |
| **Product** | A governed foundation template: template repository, enforced workflow, kernel of 30 modules, agent and tool ecosystem. |
| **Current stage** | **AK-PREP** (the stage before AK0). Build stages AK0 to AK9 have not started. |
| **Implementation status** | `PLANNED`. No kernel code exists. What exists: the nine specification documents, the agent setup, the AK Default design system 1.0.0 and the R&D files. |
| **Progress** | Roadmap steps closed: **0 of 5** (step 1 is in review rounds). Build stages closed: **0 of 10**. A percentage is not calculated yet, because `ai/PROGRESS.json` does not exist before AK0. |
| **Target** | AK-Core 1.0. The baseline says about 24 weeks. The owner put every round-2 addition inside 1.0, so the duration will be longer; the new number is calculated in roadmap step 5 (D-RD-413). |
| **Blockers** | None that stop all work. BLK-002 (signing key not registered on GitHub) blocks checkpoint CP-4 only. |

### Waiting for the owner

| # | Item | Where |
|---|---|---|
| 1 | Review and merge the agent-setup pull request that carries Codex rounds 4-6 (opened from branch `claude/project-thread-gg6s06` after pull request 3). Pull request 5 is merged | `ai/prep/setup-redesign/HANDOFF.md`, latest "Update" |
| 2 | Agent setup: owner terminal checks of the round-6 fixes (update tests) and the decision to close step 1 with that pull request. Done on the owner's machine: update tests 35/35 (round 5), adapter self-test 5/5 (commit `4476859`) | `ai/prep/setup-redesign/HANDOFF.md`, latest "Update" |
| 3 | Register the SSH signing key on GitHub (BLK-002) | `ai/prep/HANDOFF.md`, "Open" |
| 4 | Codex review of the R&D files on the owner's machine (pending) | `docs/rd/AK-CORE-RD-ROUND2.md` section 13 |
| 5 | Rotate the leaked personal access token; no rotation record was found (PRB-SD-030) | `ai/prep/PROBLEM-REGISTER.md` section 7, item 5 |
| 6 | The other entries in the list of pending owner decisions of the setup and AK Default work (18 entries, written 2026-12-18; some are decided or done since): residual risks, model remap source, connectors, plugins, post-release steps, housekeeping and more | `ai/prep/PROBLEM-REGISTER.md` section 7 |
| 7 | CONFLICT-SD-07 is open: CR-SD-05 row 9 needs exact text | `ai/prep/setup-redesign/CRs.md` |

### Waiting for a client

Nothing. AK-Core has no client; client projects start after AK-Core 1.0 (D-RD-320).

### Next three steps

1. Close roadmap step 1: merge the agent-setup pull request after Codex rounds 4-6. Real unattended runs are locked
   until an isolation ADR before AK0 (CR-SD-09 4.2b, owner decision 2026-12-19).
   The pull-request pipeline with automatic merge: the owner decided on 2026-12-19 ~02:25Z (question window in the
   setup thread) to make it a separate roadmap step 1b after step 1, recorded in `ai/prep/HANDOFF.md`. CONFLICT:
   D-RD-447 says it is built with step 1; the later owner answer is recorded here, the R&D record still needs the
   matching update. Step 1b is blocked until change request CR-RD-15 is drafted, reviewed and approved
   (CONFLICT-RD-47). No CI workflow exists today.
2. Close roadmap step 2: AK Default 1.0.1 (known issues K-01, K-02, K-06, K-07; K-08 is deferred to 1.0.x), then
   plan AK Default 2.0.
3. Turn the R&D decisions into change requests (CR-RD-01 to CR-RD-16), in the order of
   `docs/rd/AK-CORE-RD-ROUND2.md` section 10. Nothing in the R&D is applied to the specification before that.

## 2. Roadmap (owner order of 2026-12-18)

| Step | Content | Status | Detail |
|---|---|---|---|
| 1 | Agent setup closed: global and project Claude Code and Codex configuration | In progress, closing pull request | Pull request 3 merged into `main` on 2026-12-19. Validator `fails=0` on the owner's machine (2026-12-19 01:04Z). Codex rounds 3-6: 10, 10, 9, 6 findings; all fixed or recorded (triage files in `ai/prep/reviews/`). Real unattended runs locked (CR-SD-09 4.2b). |
| 2 | AK Default closed completely | Paused until step 1 closes | 1.0.0 released on 2026-12-14 (tag `ak-default-v1.0.0`). Open for 1.0.1: K-01, K-02, K-06, K-07. K-08 is deferred to 1.0.x. Version 2.0 is decided in the R&D (round R2-34), not started. |
| 3 | Standards for the foundational documents (BRS, PRD, SRS, TRD, client file, ADRs) | Not started | Decisions exist in the R&D (rounds R2-01, R2-02, R2-31). |
| 4 | Page-map prompt standards and a master prompt per platform | Not started | Decisions exist in the R&D (rounds R2-05, R2-06, R2-07). |
| 5 | Master implementation plan finalised, then AK-Core is built (AK0 to AK9) | Not started | The plan is rewritten with the R&D change requests and the new duration. |

## 3. R&D (research and discovery)

| Item | State |
|---|---|
| Files | `docs/rd/AK-CORE-RD.md` (master) and `docs/rd/AK-CORE-RD-ROUND2.md` (supplement), three decision registers, 30 research files under `docs/rd/research/` |
| Status | `PROPOSED`, not normative. Version 0.3.0. |
| Decisions | Round 1: D-RD-001 to D-RD-068. Round 2: 440 decision cards answered in 40 rounds (D-RD-069 to D-RD-530), 22 owner rules, 34 own choices against the recommendation. No card is open. |
| Conflicts with the specification | 42 recorded in round 2 (CONFLICT-RD-12 to CONFLICT-RD-53). None is resolved silently. Three are marked resolved by later owner decisions (CONFLICT-RD-16, 19, 45); the others wait for their change requests. |
| Change requests | Ten clusters proposed in round 2 (CR-RD-07 to CR-RD-16), plus CR-RD-01 to CR-RD-06 from round 1. **None is drafted yet.** |
| Reviews | Two independent Claude reviews are recorded under `ai/prep/reviews/` (`rd-round2-claude-review-2026-12-19.md`: the files as committed at 00:16Z, D-RD-069 to D-RD-412; `rd-round2-claude-review-2-2026-12-19.md`: section 6.8, section 10 and this file). Answers and rounds recorded after 00:16Z, including R2-27 to R2-37, had no independent review. Codex review pending. |
| Open items | OI-13 to OI-18, OI-20 and OI-21 in the supplement, section 12. OI-21: verify the Paymob and Kashier adapter details from the full vendor documentation. |

## 4. Decisions waiting

| Item | Who decides | Note |
|---|---|---|
| Each change request CR-RD-01 to CR-RD-16, when drafted | Owner, after Codex review | Several change a line of the fixed baseline (backend before UI, run-time feature switches, agents merging pull requests, duration). |
| New duration of 1.0 | Owner | Calculated in roadmap step 5. |
| AK Default 1.0.1 release | Owner | After the fixes and their checks. Not waiting yet: the work is paused until step 1 closes. |

## 5. Open pull requests

| Pull request | Content | State |
|---|---|---|
| 5 | R&D: owner rules of 2026-12-19 02:30Z, rounds R2-38 and R2-39, this status file | Waiting for the owner's merge |

## 6. Known risks carried now

| Risk | Where recorded |
|---|---|
| No CI workflows exist yet, so nothing checks a pull request automatically | F-14 in the R&D supplement |
| The plan was already over capacity before round 2 added work | F-11, CONFLICT-RD-32 |
| The repository is public: kernel code, guard rules and agent instructions are visible | D-RD-444, D-RD-477 |
| Codex review rounds on the setup have not converged to zero findings (14, 10, 10, 9, 6); since the run lock no finding concerns publication | `ai/prep/reviews/triage-CR-SD-09-round*.md` |

## 7. How this file is kept

- Until the `ak` tool exists, the agent that ends a session updates this file in the same pull request as its work,
  and changes the "Last updated" line.
- When the `ak` tool exists (stages AK3 to AK4), this file is generated from the state records after every merge and
  every decision, is not edited by hand, and a check fails when it is out of date (D-RD-524).
- Language: plain English. An Arabic summary is produced on request, outside the repository (D-RD-526).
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
| `CHANGELOG.md` | What changed in the repository |
| `AK-Core-Master-Implementation-Plan.md` | Stages AK0 to AK9 and their gates |
