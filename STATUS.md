# AK-Core status

> **Last updated:** 2026-12-23 (hand-written). **Source commit:** `main` at `c917e6d` (pull requests 3 to 27 merged).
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

The owner's answers are in PD-043 to PD-141. Eleven entries are choices of the agent: PD-115 was confirmed by PD-122 and PD-121 (1) by PD-126; PD-116 to PD-119 (parking) stand as they were written, and PD-122 and PD-128 grant the retries; PD-125 is replaced by PD-130; PD-133 (parking) is answered by PD-134 and PD-135; point 1 of PD-137 is approved (PD-138); PD-124 and PD-132 are not confirmed yet.

| # | Item | Where |
|---|---|---|
| 1 | **Register the SSH signing key on GitHub** (task A2.5, second half; BLK-002). It waits for nothing, and every release tag needs it | `ai/prep/evidence/a2/decision-sheet.md`, entry 13 |
| 2 | Run the command block in the text of pull request [#28](https://github.com/D-Abdullah/Ak-Core/pull/28). It applies the two owner patches on a new branch and opens their pull request; then merge that one. The old block in #27 is not to be used any more | Section 5 |
| 3 | Sign the tag of AK Default 1.0.1 and publish it, after step 1. Its pull request #22 is merged. The full gate passed on the release commit; the release is approved (PD-131), not done | `ai/prep/evidence/ds-1.0.1/release/owner-steps.md` |
| 4 | Check of the old backup: postponed to the end of phase A (PD-135). The unencrypted copy stays where it is; nobody works on the script or on the commands until then | `ai/prep/reviews/triage-old-backup-script-20261222.md` on `agent/claude/old-backup-script` |
| 5 | Apply the other patches of protected files (CR-034): **not yet.** The agent says when they are ready | `docs/change-requests/CR-034-sandbox-off-accepted-risk.md` |
| 6 | Changes of `~/.claude` and `~/.codex`: once, with a backup, when the other project is not running (PD-075) | `ai/prep/HANDOFF.md` |
| 7 | Ask OpenAI about unattended runs (PD-076) | `ai/prep/HANDOFF.md` |
| 8 | Read the list of old cards in the Claude artifact and say whether they go, before A3.9 (PD-066) | `ai/prep/evidence/a2/old-cards-20261222.md` |
| 9 | Nothing: the six questions Q1 to Q6 are answered | "Questions of the execution order", below |

### Waiting for a client

Nothing. AK-Core has no client; client projects start after AK-Core 1.0 and Phase D (D-RD-320, PD-032). One exception (PD-127, CR-038): the first client project is planned now and built in parallel with AK-Core, in a private copy made at build time after its TRD. Design comes first; the TRD is not written now. A general feature that it needs is built and released in AK-Core first (PD-139). The owner assigned the early client preview (PD-140); the matching entry is kept privately. Nothing of the project is stored here.

### Start here (next session)

The order and the working rules of the owner of 2026-12-23 (PD-136) win over older ones. Pull requests #16 to #27 are merged. What is open is in section 5.

| # | Item | Branch | State | Next action |
|---|---|---|---|---|
| 1 | Owner patches of CR-029 and CR-038 | `agent/claude/owner-patches` (made by the block) | `main` at `c917e6d` does not have them: #25, #26 and #27 were merged without them, the last one without the command block in its text. `AGENTS.md`, `CLAUDE.md`, the `/ak` skill and `codex-dispatcher.md` name old places there, and `AGENTS.md` does not name the exception of CR-038 | The owner runs the block in the text of #28, then merges the pull request that it opens |
| 2 | CR-039: AK Default 2.0 beside phase B; the decisions PD-138 to PD-140 | `main` | Merged with #27 on 2026-12-23; plan 3.0.4 is in force | Nothing |
| 3 | AK Default 1.0.1 | `main` | Release approved (PD-131), commit merged with #22, **not released** | The owner signs the tag and publishes: `ai/prep/evidence/ds-1.0.1/release/owner-steps.md`. Then the agent does A3.9 and A3.10 |
| 4 | First skills, CR-035: `ak`, `ak-review`, `ak-decision` | `agent/claude/cr-035-skills` (local) | `ak` and `ak-review` pass. `ak-decision`: the one retest of PD-142 is run. Its draft has the right number (ADR-0018) and the right content, but one read of a subagent has no session proof, so by the rule of round 4 the result is "not decided". A run before it is not counted, because its set-up was wrong; both are in the record. No third run. `ak-backlog` is out and returns to T4.6 (PD-138) | The owner decides whether `ak-decision` stays with that one open point (recommended: it stays). The pull request opens after the release of 1.0.1 (PD-129) |
| 5 | Phase B, specification 3.0 | — | Starts after the release of 1.0.1 (CR-039); the file moves are merged | Batch 1 of the clusters (plan section 13) |
| 6 | AK Default 2.0, CR-031 | — | Beside phase B, after the release of 1.0.1; phase B goes first when both need the same agents or the owner | A4.2, once 1.0.1 is out |
| 7 | AI setup, CR-036 | `agent/claude/as1-guards` (local) | AS.1 parked in the fixes of review round 1; its patches are not to be applied. State: `ai/prep/as1/WIP.md` there | At the end of phase A (PD-136), inside AK-Core only |
| 8 | Team tools | `agent/claude/team-tools` @ `51967e6` (local) | One more try. Open fixes: `ai/prep/reviews/triage-team-tools-round4-20261222.md` | At the end of phase A (PD-136) |
| 9 | Check of the old backup | `agent/claude/old-backup-script` (local) | Postponed to the end of phase A (PD-135). The script was refused twice by Codex and passed by a fresh Claude reviewer (PD-133). Not run on a real backup | Nothing until the end of phase A |

### Execution order (approved by the owner on 2026-12-23, PD-141)

It orders the work on top of plan 3.0.4 and changes no task ID, gate or rule. Preparation on local branches may start before the release of 1.0.1; no change request of phase B goes to the owner before it.

| # | Task | Output | Needs | Writer / reviewer |
|---|---|---|---|---|
| 1 | Now: record of this order | This text, CONFLICT-PREP-033 to -035 | The approval | Claude / Codex |
| 2 | Now: B0.1, the part for batch 1 | One note of verified inputs per cluster | Nothing | Claude / Codex |
| 3 | Now: B0.3 | R&D records aligned (MP-C-04; RD-006, RD-007 and RD-09 of the A0.4 triage) | Nothing | Claude / Codex |
| 4 | Now: local drafts of batch 1 | Three streams: safety, lifecycle, delivery | Row 2, cluster by cluster | Claude; reviewed in row 9 |
| 5 | `ak-decision`: one sentence, one retest (ES.2, ES.3) | Pass, or back to T4.6. Run on 2026-12-23: "not decided" | The owner's word on the one unproven read | Claude / Codex |
| 6 | PRB-SD-201, -203, -204, -207 (major, A2) | A fix and a test that fails first, for each | Nothing more (Q6 answered, PD-146) | Codex / Claude |
| 7 | A3.9, then A3.10 | Artifact equal to the tag; closure record of A3 | The release of 1.0.1; the owner's word on the old cards | Claude and owner / Codex |
| 8 | CR-035 (ES.4) | Pull request with `ak` and `ak-review`; `ak-decision` too if its retest passes | The release, and row 5 | Claude / Codex |
| 9 | B1, change requests of batch 1, one pull request each, in this order: CR-033 revision 2; CR-RD-01; CR-RD-02 with CR-RD-07; CR-RD-15, beside the change request on the no-merge rules; the small texts (MP-C-08, MP-C-09, PD-102, CONFLICT-PREP-026 and -035) | Owner decision and merge for each | Row 7 | Claude / Codex; a second Claude reviewer where access is touched |
| 10 | Beside row 9: the browser step of the gate in about six parts (PD-136) | Parts equal to one serial run | The release | Codex / Claude |
| 10b | Beside phase B and the build: AK Default 2.0, A4.2 to A4.6 (PD-138). Phase B goes first when both need the same agents or the owner | Signed tag `ak-default-v2.0.0` | The release of 1.0.1; must be released before AK6 | As in plan section 16 |
| 11 | Batch 2 with B0.4 (PD-103), then batches 3 and 4; S1b once CR-RD-15 is approved and A2 is confirmed | Plan sections 13 and 14 | Row 9 | Claude / Codex |
| 12 | End of phase A: A2.1, A2.3, A2.8; AS.1; team tools; check of the old backup; then A4.7. The five minor findings of PRB-SD-200 to -208 are fixed here (PD-146) | Closure report of phase A, **signed off by the owner** | The sign-off comes before CP-5; without it CP-5 does not start | As in the plan |

The four branches that exist only on the owner's machine are saved in one Git bundle outside the repository (2026-12-23: `git bundle verify` passes, and the four branch tips in it are `cbc38fa`, `859c346`, `51967e6` and `e5c422d`). `agent/claude/cr-035-skills` has moved on since then.

### Questions of the execution order

The approval of the order was no answer to them. The owner answered all six on 2026-12-23 (PD-142 to PD-147).

| # | Question | Recommended | State on 2026-12-23 |
|---|---|---|---|
| Q1 | `ak-decision` failed twice, the last time on a reserved ADR number: stay in CR-035 or return to T4.6? | Stay, with one sentence (a subject with a reserved number and no file yet takes that number, everything else the next free one) and one retest; a miss sends it back to T4.6 for good | **Answered: as recommended** (PD-142) |
| Q2 | `LICENSE` is MIT, BR-07 says that AK-Core is the owner's property (CONFLICT-PREP-033) | BR-07 holds: the repository stays public with a licence that reserves all rights. Settled before the private copy is made | **Answered: as recommended** (PD-147) |
| Q3 | The leftover tool files of CR-029 (CONFLICT-PREP-030) | One pull request of the agent removes the four named files; the owner merges | **Answered: as recommended** (PD-143) |
| Q4 | Gates of the first client project while no engine checks them (CR-038) | By hand until `AK-BOOTSTRAP`, each with a checklist and a signed record in the private copy; no backend code of the project before R1 | **Answered: as recommended** (PD-144) |
| Q5 | The way to R1 | One change request: CP-5 in two steps, and the order inside AK5. The owner decides after reading it; until then MP-D-02 holds | **Answered: the agent writes the change request** (PD-145). Its content is not decided |
| Q6 | When are the open findings of the setup review fixed (PRB-SD-200 to -208)? | The four major ones now, the five minor ones with row 12 | **Answered: as recommended** (PD-146) |

In phase B the R&D decisions become change requests in four batches, and the merge pipeline is built as
roadmap step 1b once change request CR-RD-15 is approved (CONFLICT-RD-47; the owner's answer of 2026-12-19 ~02:25Z in
the setup thread, recorded in `ai/prep/HANDOFF.md`, supersedes the timing of D-RD-447). No CI workflow exists today.
Nothing in the R&D is applied to the specification before its change request is approved.

## 2. Roadmap (owner order of 2026-12-18)

| Step | Content | Status | Detail |
|---|---|---|---|
| 1 | Agent setup closed: global and project Claude Code and Codex configuration | **Closed** on 2026-12-19 03:41Z by the owner's merge of pull request 7 | Pull requests 3 and 7 merged. Validator `fails=0` on the owner's machine (2026-12-19 01:04Z). Codex rounds 3-6: 10, 10, 9, 6 findings; all fixed or recorded (triage files in `ai/prep/reviews/`). Real unattended runs locked (CR-SD-09 4.2b). Left open with records: BLK-002, PRB-SD-030, CONFLICT-SD-07 (plan phase A2). |
| 2 | AK Default closed completely | In work | 1.0.0 released on 2026-12-14 (tag `ak-default-v1.0.0`). 1.0.1: release approved, release commit merged; the tag and the publication are open (owner). 2.0: scope accepted, build not started. Version 2.0 is decided in the R&D (round R2-34); it follows 1.0.1 and runs beside phase B (CR-039, PD-138, which replaces PD-022). |
| 3 | Standards for the foundational documents (BRS, PRD, SRS, TRD, client file, ADRs) | In work | Brought forward by the owner (PD-120, CR-037). Decisions exist in the R&D (rounds R2-01, R2-02, R2-31). Task B4.1; the specification text follows in phase B, batch 4. |
| 4 | Page-map prompt standards and a master prompt per platform | In work | Brought forward by the owner (PD-120, CR-037). Decisions exist in the R&D (rounds R2-05, R2-06, R2-07). Task B4.2; the specification text follows in phase B, batch 4. |
| 5 | Master implementation plan finalised, then AK-Core is built (AK0 to AK9) | Plan 3.0.4 in force on `main` (CR-028, CR-030, CR-035, CR-037, CR-038 and CR-039, merged by the owner); build not started | The committed duration follows at checkpoint CP-5, after the R&D change requests are approved (plan section 13). |

### Later work named by the owner on 2026-12-22 (PD-106)

Both are `PLANNED`; the order of work above does not change. For the AI setup only the read-only checks and the change request exist.

| Item | Content | Starts when |
|---|---|---|
| AI setup | One AI setup, built and tested inside AK-Core first. Only what passes moves to the global settings later | The files arrived on 2026-12-22 and stay outside this repository. Change request CR-036 is approved for this repository (PD-110, PD-111); the build is prepared on a local branch only, until the moves of CR-029 and CR-035 are done (PD-122). The global install is not approved |
| Control panel | A web command centre that governs AK-Core and the projects. It is the last step of AK-Core, before client projects (the one of CR-038 excepted) | Its design is being prepared and is **not approved** |

### Order of work from 2026-12-19 (owner direction 03:21Z, PD-018; plan 3.0.0 section 0)

| Phase | Content | State |
|---|---|---|
| A0 | Quiet tree: merge the open pull requests; Codex review of the plan and the R&D (A0.4) | Done: pull requests 6 to 27 merged; A0.4 done on 2026-12-20 |
| A1 | Repository tidy: safe tidy, then the structure moves of change request CR-029 | Safe tidy merged (pull request 9). CR-029 accepted on 2026-12-22 (PD-046 to PD-049): 52 paths move, `AK-CORE.md` among them; it is split, and its index becomes `docs/spec/AK-CORE.md`. Moves merged on 2026-12-23 (pull request 25). Result record A1.9: `ai/prep/evidence/tidy/result.md`. Open: the owner patches, in a pull request of their own (section 5) |
| A2 | Agent settings confirmed on the tidy tree; leftovers of step 1 settled | Decided (A2.6): the 18 entries, CR-032 and CR-034; CR-033 is deferred to phase B, ADR-0025 to B5. The late review of the setup range (PD-053) is done, 12 findings; the merge without it stays recorded as an exception. Open: when PRB-SD-200 to PRB-SD-208 are fixed (owner), the owner's steps, then the confirmation record A2.8 |
| A3 | AK Default 1.0.1 released and published | Work merged with pull request 17, the release commit with pull request 22; **not tagged and not released**. The findings of the fresh review and PRB-DS-253 are fixed, review round 4 left no major open, the full gate passed on `703b9ff` and the negative tests on `4f4f7d1`; the release commit changes only the release status, its texts and the checksums, and the full gate passed again on it (`72360b6`). The release bar is PD-096: no blocker or major open, accessibility and right-to-left findings fixed, with the named exception PRB-DS-266; the plan says the same from version 3.0.4 (CONFLICT-PREP-031). Release approved (PD-131), not released. 42 findings close before the 2.0 gate: 39 on checks and tools (PD-037), PRB-DS-254 and PRB-DS-255 (PD-104), and the major PRB-DS-266. For menus and small popovers the owner decided that in PD-113, for its other surfaces in PD-122 (1a) |
| A4 (was T-DS) | AK Default 2.0, after A3 and beside phase B; it is no longer part of phase A (CR-039, PD-138). Its release closes roadmap step 2 and must come before AK6 | Scope accepted (CR-031, PD-077 to PD-082), build not started; it follows the release of 1.0.1 |
| S1b | Merge pipeline for the AK-Core repository (roadmap step 1b) | Not started; needs A2 and CR-RD-15; must be live before AK3 |
| B | Specification 3.0: the 16 R&D change-request clusters in four batches, roadmap steps 3 and 4, plan baseline, checkpoint CP-5 | Not started; starts after the release of 1.0.1 (CR-039) |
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

Always with a merge commit, never with squash.

| Pull request | Content | State |
|---|---|---|
| [#28](https://github.com/D-Abdullah/Ak-Core/pull/28), `agent/claude/execution-order` (holds this file) | The approved execution order (PD-141), the questions Q1 to Q6 with their answers (PD-142 to PD-147), CONFLICT-PREP-033 to -035 | The owner merges it. The block in its text is for the owner patches and does not touch this branch |
| [#29](https://github.com/D-Abdullah/Ak-Core/pull/29), `agent/claude/cr-029-cleanup` | Removes the four leftover files of CR-029 (PD-143) | The owner merges it |
| [#30](https://github.com/D-Abdullah/Ak-Core/pull/30), `agent/claude/licence-all-rights` | `LICENSE`: all rights reserved (PD-147) | The owner merges it, best before the tag of 1.0.1, because the tag takes `main` as it is |

Pull requests 3 to 27 are merged. The live list is on GitHub; a waiting pull request is also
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
