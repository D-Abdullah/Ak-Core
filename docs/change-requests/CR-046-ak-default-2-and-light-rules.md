# CR-046 — AK Default 2.0 now, light working rules, and one private copy

| Field | Value |
|---|---|
| ID | CR-046 |
| Title | AK Default 2.0 starts now; ten light working rules; nine first skills; final file order; one private copy for the first project, then AK-Core is parked |
| Date | 2026-12-25 |
| Author (agent) | Claude Code (Orchestrator) |
| Status | Decided by the owner on 2026-12-25 (PD-148 to PD-155). The unprotected files are changed on `agent/claude/ak-default-2.0`; `AGENTS.md`, `CLAUDE.md`, the settings and the hooks are changed on `main` since the owner merged pull request 32 (`CR-046-owner.patch`). Changed later on the same day: PD-158 to PD-163 |
| Class | process + scope + design |
| Sources | Owner messages of 2026-12-25; the approved plan [ak-default-2.0-plan.md](../../ai/waves/ak-default-2.0-plan.md) |
| Replaces | The matching parts of CR-031, CR-038, CR-039, PD-084, PD-139 and PD-144 (section 3) |

CR-040 to CR-045 are drafts on local branches. They wait and are not part of this request.

## 1. Reason

The first project needs a finished design system, a short process and a repository in which a newcomer finds the way. The process had become slower than the work, and the present pages look like wireframes.

## 2. Decisions

1. **AK Default 2.0 starts now**, on `agent/claude/ak-default-2.0` from `origin/main`. It enters `main` only after the tag `ak-default-v1.0.1`.
2. **Scope** is CR-031 plus the additions in the coverage table of the plan (section 7). Dropped: the blind comparison, the score of three judges, the migration guide and transforms with the six months of fixes for 1.x.
3. **After 2.0: one copy, no upstream sync.** The owner copies AK-Core once into a private repository for the first project. What is missing goes into the TRD of that project, inside the copy. AK-Core files may be edited there. The technology stack stays the same.
4. **Before the copy** only 2.0, the nine skills, the rules, the file order and the copy guide are done. Phase B, CR-040 to CR-045 and the kernel wait.
5. **The ten rules of section 4** apply to every agent at once. They win over older order, team, review, test and effort rules.
6. **Nine skills** are built now: `ak`, `ak-review`, `ak-debug`, `ak-run-waves`, `ak-prototype`, `ak-art-direction`, `ak-copy-ar-en`, `ak-page-map`, `ak-slice`. At most 12 skills are visible at a time; a task loads one to three, the rest are called by name. Nothing is removed from the catalog.
7. **Temporary AI work** goes to `.scratch/`, which Git ignores ([STRUCTURE.md](../STRUCTURE.md)).
8. **The repository stays free of the first project:** no name, data, rule or hint. It is called "the first project".

## 3. What it replaces

| Older text | Replaced part | Still valid |
|---|---|---|
| CR-031 | Blind comparison and scores (D-RD-496, D-RD-505), migration guide and transforms (D-RD-501), three separate owner batches (D-RD-502) | Scope of sections 3.3 to 3.9, ADR-0022 to ADR-0024, the release bar of 2.0 (PD-080: no blocker, major or high finding open), the device pass |
| CR-039 (MP-D-06) | "Runs beside phase B; phase B goes first" | 2.0 is released before AK6 |
| CR-038, limit 9 and PD-139 | A general feature is built in AK-Core first; the copy merges releases from upstream; AK-Core files are never edited there; the copy is made after the TRD | Design comes before the TRD; nothing about the client enters this repository |
| PD-144 | Checklists and signed records for every gate of the first project; no backend code before R1 | The project sets its own gates in the copy, before code |
| PD-084 | Effort `high` and `xhigh` by role | Models by role: Opus writes and reviews, Sonnet searches and does mechanical edits |
| PD-136 | Its order of work | Its review and test limits, now rules 4 and 5 |

## 4. The rules

They went word for word into `AGENTS.md` through the owner patch. Rules 2 and 5 were changed later by PD-159; the words in force are those of `AGENTS.md` after `CR-046-guard.patch`.

1. Work only on the current product goal. Prepare nothing for a later stage unless the owner asks.
2. Pick a lane. Small: no behaviour change, or a local fix. Normal: a feature inside approved scope. High risk: sign-in, permissions, money, secrets, migrations, deletion, releases, agent guards.
3. First a thin working slice that the owner can see, happy path tested. Then one hardening pass: errors, empty and loading states, permissions, right-to-left, accessibility, edge cases. Then stop.
4. Run the related tests after the last edit. Rerun only after a related change or a failure. Full suite once per pull request, full gate once per batch or release. "Tests could not run" is a failure. A behaviour change without a check is not done.
5. Every change is in one review per batch, by the model that did not write it. One fix pass, then re-check the blockers only. High risk gets two reviewers. No third round: split, simplify or backlog.
6. Effort: medium where an automatic check can catch a mistake; high where none exists, for high risk and hard bugs; low for mechanical edits.
7. Run every task whose needs are done, at most 4 writers and 10 agents, Codex included. One writer per file set, each in its own worktree. One integrator. A shared file has one owner.
8. Update state once per batch, ten lines at most. No evidence file for small work.
9. After two failed corrections of the same problem, start clean with a better prompt.
10. Report in five lines: result, check, what is left.

A blocker is a reproduced defect that loses data, leaks a secret, opens access, reports false success, breaks accessibility or right-to-left in a shipped part, or misses the request. Everything else is backlog.

What never changes: agents do not merge, push to `main`, force-push, tag, release, publish, delete data or approve a gate; secrets stay out of files; dependencies are pinned; protected files change only through a patch that the owner applies.

## 5. Files

| File | Change |
|---|---|
| `docs/spec/AK-Core-Master-Implementation-Plan.md` | Version 3.0.5: MP-D-07, order, parallel limits, review and evidence lines, section 16 |
| `docs/spec/AK-CORE-CATALOG.md` | Seven entries as `PROPOSED`, load limit in 1.3 |
| `docs/STRUCTURE.md`, `.gitignore`, `.mcp.json` | `.scratch/`; browser output goes there |
| `ai/waves/ak-default-2.0-plan.md` | The plan, with the edits of the owner |
| `CR-046-owner.patch` | `AGENTS.md`, `CLAUDE.md`, settings and hooks, together with the open patches of CR-029 and CR-038 |
| `CR-046-guard.patch` | The two guards, and in `AGENTS.md` and `CLAUDE.md` the review rule (PD-159) and the language rule (PD-160). One block: refusing it refuses all of them; then the two rules need a patch of their own |
| `CR-046-owner-2.patch` | `AGENTS.md`: working rules 11 (time per slice), 12 (questions before a plan) and 13 (short requests). `CLAUDE.md`: a row for each `ak` skill. `.claude/settings.json`: the context meter, the quick check when a session stops, the check of a plan; appended, nothing replaced. `guard-bash.sh`: refuses `gh pr merge`, the same merge through `gh api`, and a changed `core.hooksPath`; its head comment no longer promises branch protection. Tests for all of it |
| `CR-046-owner-3.patch` | `AGENTS.md`: working rule 14, disk space (PD-174). The rule already binds the agents; the patch only puts it beside the other rules |

## 6. Risk and way back

| Risk | Guard |
|---|---|
| Fewer records hide a defect | Checks with a must-fail case, one review per batch, a full gate before the release |
| The copy and AK-Core drift apart | Accepted by the owner: one copy, no sync |
| The light rules are used for risky work | The high-risk lane keeps two reviewers |

Way back: revert the pull requests. Nothing is deleted.
