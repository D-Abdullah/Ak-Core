# Triage of task A0.4: Codex review of plan 3.0.0 and the R&D files

Date: 2026-12-20. Triage by Claude (Orchestrator); the reviewer was Codex (codex-cli 0.178.0, profile `ak-review`), round 1.
Material: the files as committed at `532496d`.

| Part | Review file (`ai/prep/reviews/`) | Blocker | Major | Minor |
|---|---|---|---|---|
| P: master plan 3.0.0 | `codex-review-20261220T045357Z-207366.json` | 0 | 8 | 1 |
| R: R&D master file and round 2 | `codex-review-20261220T045358Z-207720.json` | 0 | 5 | 2 |
| D: three decision registers | `codex-review-20261220T045400Z-208625.json` | 0 | 8 | 1 |

**Result.** 25 findings: 24 accepted, 1 rejected with evidence (D RD-01). No finding disputes the removal list of task A1.2,
so the condition of PD-029 is met.

**Where the fixes go.** The plan changes only through a change request, so part P goes to CR-030. The R&D files are
`PROPOSED` and not normative; their decisions reach the specification only through the clusters CR-RD-nn. Each accepted
finding of parts R and D is therefore an input that the named cluster must close in its own change request (phase B,
method 13.1, step 1). The R&D text is not edited here. CR-030 gets its own Codex review, which is the second round for
part P. Parts R and D have no second round, because nothing in them changed.

## P: master plan

| ID | Severity | Finding | Checked against | Disposition |
|---|---|---|---|---|
| MP-001 | major | The leaked token is rotated only after A0 and A1 | Plan rows A2.5, rule 1 of section 0 | Accepted. CR-030: A2.5 is the first step of phase A and waits for nothing. Owner action, still open (PRB-SD-030) |
| MP-002 | major | A1.4 forbids any citation of a removed path, while the manifest and the removal list must keep those paths | Plan rows A1.2, A1.4 | Accepted. CR-030: the search leaves out the tidy records. Used this way in A1.4 |
| MP-003 | major | T2.5, T3.2, T3.3 and T9.4 let an agent write protected files | Plan rows; `.claude/hooks/protected-paths.conf` | Accepted for T2.5, T3.2, T3.3 (`AGENTS.md`, `CLAUDE.md`, settings, hooks, `governance/`). CR-030: CC drafts, OW applies. `.claude/agents/` (T9.4) is not a protected path today, so T9.4 stays |
| MP-004 | major | S1b can start agents by a trigger before the isolation decision B5 | Plan section 14, S1b.4; rule "Run mode" of section 15 | Accepted. CR-030: the trigger part of S1b.4 waits for the accepted ADR |
| MP-005 | major | If a review can run only on the owner's machine, S1b has no valid exit | Plan rows S1b.0, S1b.6 | Accepted. CR-030: a second exit for attended operation |
| MP-006 | major | AK7 does not name `BACKEND_REVIEWED` and `DESIGN_APPROVED` | `AGENTS.md` rule 1; `AK-CORE.md` 2.2 and the transition table of Part 26 | Accepted. CR-030: both records are an entry condition of T18.1 |
| MP-007 | major | RP-04 needs staging from R1 and RP-15 needs the frontend kernel at `AK-DESIGN` | Plan rows RP-04, RP-15, D0.3, T22.1 | Accepted. CR-030: RP-15 is checked in two steps; RP-04 starts with a release check and adds deployment when staging exists |
| MP-008 | major | Phase D can close with a failed proof, because only a record is required | Plan section 17 | Accepted. CR-030: each proof must pass, or the owner accepts the exception by name |
| MP-009 | minor | Open instruction to remove sandbox placeholder files and "similar paths" | Plan section 14, "Entry" | Accepted. The sandbox is off (PD-027). CR-030: a read-only check reports such files; the owner removes them |

## R: R&D master file and round 2

| ID | Severity | Finding | Disposition |
|---|---|---|---|
| RD-001 | major | Automatic merge comes before the check for protected changes | Accepted, CR-RD-15. Plan S1b.3 already holds those paths; the cluster must make the classification a required check that fails closed |
| RD-002 | major | The production step drops the client's acceptance test and go-live sign-off | Accepted, CR-RD-07 with CR-RD-14. Neither CONFLICT-RD-21 nor CONFLICT-RD-37 covers these two sign-offs. Needs an owner decision in the cluster |
| RD-003 | major | Repository transfer needs a closed project, and closing needs the transfer record | Accepted, CR-RD-07 with CR-RD-14: define the order of hand-over steps |
| RD-004 | major | Evaluation cases from failed conversations can keep personal data | Accepted, CR-RD-08 with CR-RD-10. Same subject as D RD-07 |
| RD-005 | major | A gateway switch after an unknown payment result can charge twice | Accepted, CR-RD-16. Same subject as D RD-06 |
| RD-006 | minor | Four items have two owning clusters (D-RD-418, 428, 429 and KA-009) | Accepted, plan task B0.3 (record alignment) names one owner each |
| RD-007 | minor | Hand-off blocks inside research text read like instructions | Accepted, plan task B0.3. `docs/rd/README.md` already says that the folder is not normative |

## D: decision registers

| ID | Severity | Finding | Disposition |
|---|---|---|---|
| RD-01 | major | Automatic merge conflicts with the merge authority of the owner, with no conflict record | **Rejected.** CONFLICT-RD-47 in `docs/rd/AK-CORE-RD-ROUND2.md` records exactly this conflict and keeps the baseline until CR-RD-15 is approved. The reviewer did not have that file in this part |
| RD-02 | major | "Documentation" merges on checks alone, which could include the specification | Accepted, CR-RD-15. Plan S1b.3 already holds specification files; the closed list must say so |
| RD-03 | major | A nightly logical dump plus the write-ahead log cannot give a 15-minute recovery point | Accepted, CR-RD-09: a physical base backup outside the server is needed, and a restore test proves it |
| RD-04 | major | Clean-up windows may remove columns or endpoints that a supported version still uses | Accepted, CR-RD-07 with CR-RD-04 and CR-RD-06: conditions for a removal |
| RD-05 | major | Switching a feature off can block a payment or refund that is already running | Accepted, CR-RD-16: a draining state |
| RD-06 | major | A fallback gateway has no rule for an unknown payment result | Accepted, CR-RD-16 |
| RD-07 | major | Cleaning names only leaves other personal data in evaluation cases | Accepted, CR-RD-08 with CR-RD-10 |
| RD-08 | major | The backend gate asks for an endpoint and a table for every requirement, even for UI-only ones | Accepted, CR-RD-07: each requirement names the layer that proves it |
| RD-09 | minor | Some rows read like orders to act now | Accepted, plan task B0.3 |
