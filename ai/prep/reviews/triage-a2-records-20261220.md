# Triage: Codex review of the A2 records (tasks A2.2, A2.4, A2.6)

Date: 2026-12-20. Triage by Claude Code, the writer of the reviewed files. Reviewer: Codex (profile `ak-review`).
Review: `codex-review-20261220T060524Z-942660.json`, round 1, of branch `agent/claude/a2-records` at `efdec7a`.

## Round 1

10 findings: 0 blocker, 6 major, 4 minor (counted from the JSON). All accepted, each checked against the repository first.

| ID | Severity | Finding | Verdict | Correction |
|---|---|---|---|---|
| A2R-01 | major | Patch 2 overstates the protection of `.mcp.json` | Accepted. Tested: with the patch, `cp new.json .mcp.json` still passes `guard-bash` | The report and entry 18.4 say "defence in depth, not a border" and name the residual risk per layer. Patch 2 now also has the Codex list (`tooling/codex/AGENTS.md`), a named `CODEOWNERS` line, the worktree form and two hook tests. The Codex list is an instruction, not enforced; `main` requires no review by a code owner |
| A2R-02 | major | The VS Code exception leaves the verification and release modes unenforced | Accepted (CONFLICT-SD-15) | CR-033, 24.8: a table with the required effective mode per host and phase. Verification and release are not allowed in a host that ignores the pin. This is a process rule; no tool enforces it yet |
| A2R-03 | major | The workflow folder is missing from the guard probes | Accepted. The hook itself blocks both calls already (tested) | CR-033 adds the folder to the doctor probes (24.3) and to the `guard-paths` row (24.4). CONFLICT-SD-16 allows the removal of the `Write(...)` checks only together with positive checks |
| A2R-04 | major | The default answer closes entries without proof | Accepted | Entries 6 and 14 moved to a new group "still open". `6a`, `14.1a` and `14.2a` keep the check open with a trigger; `14.3a` records "not applicable". The sheet says that an answer is a decision, not proof |
| A2R-05 | major | The later review is narrower than the original obligation | Accepted. `732ff56` also changes the backup, the installer, the validator and the global settings | `1.2a` covers the whole range `d4130b5..945f3d4`. `945f3d4` is the base of the next recorded full review (`triage-CR-SD-09-impl-20261218.md`). The sheet and the register say that a later review does not repair the missing review before the merge |
| A2R-06 | major | `X1` cannot express the decision on CR-033 | Accepted | `X1a`, `X1b`, `X1c` are the options (a), (b), (c) of the CR, with the effect on CONFLICT-SD-10 and -12. `X1d` means "decide later" and approves nothing |
| A2R-07 | minor | "Changes nothing" is wrong for a full reinstallation | Accepted | `CRs.md`, CONFLICT-SD-08: state after the move, recovery and a check before any move. The same error in CONFLICT-SD-09 is corrected too |
| A2R-08 | minor | Patch 1 does not mark the reservations in the settings list | Accepted | Recorded as an open acceptance exception. Proposed substitute: a comment in `protected-paths.conf`, decided by the owner with the new code `X5` |
| A2R-09 | minor | Two different sources for the five agents | Accepted | CR-032: 24.6 and the catalog now name the same source (the files in `tooling/claude/`) and one switch (plan task T4.4) |
| A2R-10 | minor | "Commit or drop" could destroy a change of the owner | Accepted | The sentence is removed. The patches were tested in clean copies of `219d7c5`; the owner decides how they fit with the open change |

### The same errors, found in the second pass over the sheet

| Entry | Correction |
|---|---|
| 2 | The effect of each option on CONFLICT-SD-07 is stated. The letters are the options of CR-032 |
| 4 | The manual checks of the validator stay with A2.3 |
| 5, 13 | They stay open until the record exists, or GitHub lists the key |
| 16.1 | "Closes D0.6" removed: no archive was checked. D0.6 becomes not applicable only on the owner's statement |
| 16.5 | The Node 26 test in CI was described as if it existed. It is planned |
| 14.3 | The proof was indirect: AC-03 does not name the `remember` plugin. Now marked as an inference |
| 15.2, 13, 16.2 | The GitHub output is now stored |

## Round 2

Review: `codex-review-20261220T061539Z-3013586.json`, at `3313896`. 8 findings: 0 blocker, 4 major, 4 minor (counted from the
JSON). All accepted, none rejected.

| ID | Severity | Finding | Verdict | Correction |
|---|---|---|---|---|
| A2R-20 | major | Option (b) of CR-033 brings the mode contradiction back | Accepted | CR-033 has three blocks. Block 1, part of (a) and (b), holds the mode rules per host and the limits for verification and release. Only block 2 (unattended runs) waits for ADR-0025 |
| A2R-21 | major | The workaround does not bring Codex back, and `1.1a` could delete the only copy | Accepted. Today `codex` resolves to `~/.codex`, not to the backup | CONFLICT-SD-08 says that no tested way exists and when a recovery is complete. `1.1a` removes the copy only after the check in a new terminal |
| A2R-22 | major | The text relies on a Git control that does not exist | Accepted (`github-facts.txt`) | New CONFLICT-SD-17. CR-033 separates the manual control of today from the planned one and names the conditions that make it active |
| A2R-23 | major | `.mcp.json` is missing from the guard contract | Accepted | CR-033, block 3, only with `18.4a`: deny rules, probes (root and worktree), self-protection list, `guard-paths` row |
| A2R-24 | minor | Option (a) claims full agreement | Accepted | It names only CONFLICT-SD-10 and -12. CONFLICT-SD-16 stays open under `X4a` |
| A2R-25 | minor | The second run would reject local and secret paths | Accepted | Five exclusive states with a pass rule each; only reserved paths are compared with the mark |
| A2R-26 | minor | Recovery runs unchecked text from a backup | Accepted | Owner only, read first, with the list of allowed operations (replaced in round 3). Agents never run it. The setup update is no longer a step of the report |
| A2R-27 | minor | Wrong totals for round 1 | Accepted | 6 major and 4 minor |

Second pass: the isolation ADR is named ADR-0025; `governance/` may exist earlier than T4.7 (CR-034); "the hook protects" became
"blocks direct edits"; CONFLICT-SD-09 had the same recovery error as -08.

## Round 3 (last Codex round)

Review: `codex-review-20261220T062313Z-3962578.json`, at `74cfc62`. 9 findings: 0 blocker, 5 major, 4 minor (counted from the
JSON). All accepted, none rejected.

| ID | Severity | Finding | Verdict | Correction |
|---|---|---|---|---|
| A2R-40 | major | The recovery list still allows harmful moves | Accepted | Nobody runs the stored `UNDO.txt`. The owner restores by named file after comparing with the encrypted file list, never over something that exists |
| A2R-41 | major | Git cannot protect the untracked `settings.local.json` | Accepted. The validator reads the file for remaps, agent, plugins, sandbox, disabled hooks and forbidden modes, not for `allow` rules | CR-033 limits the Git control to tracked files, and names the real controls and the gap |
| A2R-42 | major | `auto` conflicts with the modes per phase | Accepted | An unattended run works only in the build phase and stops at every gate. Stricter than CR-SD-09 4.1, so the CR and `X1a` say it. The launcher does not check the phase yet |
| A2R-43 | major | `1.1a` does not prove that the archive is complete | Accepted | Compare the copy with the file list, restore one file, and keep the copy if a check fails |
| A2R-44 | major | `.github/CODEOWNERS` is missing from the guard contract | Accepted | Added to the deny rules, probes, self-protection list, `guard-paths` row and the Codex list of patch 2 |
| A2R-45 | minor | Removal leaves hooks registered | Accepted | CR-032 separates retiring in the repository from the clean-up on the machine, with the settings references |
| A2R-46 | minor | The second run rejects allowed example files | Accepted | Own state "allowed exception"; names tested with `git check-ignore` |
| A2R-47 | minor | `13a` relies on unchecked commands | Accepted | Owner only, with account and fingerprint to compare; open until GitHub verifies the tag |
| A2R-48 | minor | Two patch sequences had no stored proof | Accepted | All three sequences are stored |

## Second-model review

Reviewer: `independent-reviewer` subagent on Claude Sonnet, with repository access, at commit `9c8ef8a`. 8 findings and 3 nits, received through the
coordinator; the severity was given only for V-1. All accepted, none disproved.

| ID | Finding | Correction |
|---|---|---|
| V-1 (major) | CR-033 adds rules and presents them as decided in CR-SD-09 | Section 6 "Beyond CR-SD-09" lists four rules; `X1a` and `X1b` name them in plain words; new title. "Before AK0" is back in lock condition 1 |
| V-2 | AC-07 and AC-08 fail after patch 2 or `18.2a` | Said at both answers and in the report: the owner runs `tooling/update-agent-setup.sh` |
| V-3 | Entry 4 cites a result from before PD-027 | Entry 4 says so and that AC-05 fails now |
| V-4 | Section numbers collide with entry numbers | Sections have no numbers; entries 5 and 13 come first in their group |
| V-5 | `16b` and similar codes have no clear meaning | Without a point number only `a` is valid for entries 1 and 14 to 18 |
| V-6 | `14.3a` and `16.1a` could read as proof | The `PD` entry must say "not checked" |
| V-7 | CR-034, ADR-0025 and PD-033 are not on this branch | The branch is named at the first mention |
| V-8 | CR-032 mixes kinds, and the statuses lack a commit | One table per skill kind, a sentence for the output style, a commit in every status |
| Nits | Plugin status, `.gitignore` count, no text for `18.2a` | Corrected; patch 3 is the exact diff. Own check: the dialect is also in the three copies of `ak-report.md`, so the patch covers four files, not one line |

## Final review of the changed parts: same reviewer, range `9c8ef8a..ea75aea`

All earlier findings are closed. One minor and two nits, all accepted and fixed.

| ID | Severity | Finding | Correction |
|---|---|---|---|
| W-1 | minor | "Workflow skills" in CR-032 does not fit the definition in Part 1.1 | The headings describe the skills and say that they are not entries of Part 3 or 4 |
| W-2 | nit | The titles of CR-032 still promise a row for the output style | Titles corrected |
| W-3 | nit | Patch 3 changes a commit named in CR-032; `DESIGN.md` still names the dialect | Both noted at patch 3 |

## State

All corrections are IMPLEMENTED. The corrections of the final review were checked by the automated checks and by the coordinator only.

Evidence: `ai/prep/evidence/a2/owner-patches-and-cr-checks.txt` and `ai/prep/evidence/a2/github-facts.txt`.

Not tested: the reinstallation sequence of CONFLICT-SD-08 and -09, the mode of VS Code, and an edit by Codex.
