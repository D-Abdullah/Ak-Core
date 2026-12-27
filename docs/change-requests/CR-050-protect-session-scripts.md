# CR-050: The scripts that the guard hooks start are protected like the hooks

| Field | Value |
|---|---|
| ID | CR-050 |
| Title | `tooling/session/` and the active `plan.mjs` join the list of protected paths, here and in every project copy |
| Date | 2026-12-27 |
| Author | Claude Code (agent) |
| Status | Approved by the owner on 2026-12-27 (PD-182); waits as an owner patch: `CR-050-owner.patch` |
| Class | agent-guard |
| Sources | The approved plan of the 2.0.0 release, tasks T2 to T4 |
| Impacted IDs | none; `.claude/hooks/protected-paths.conf`, its copy in `tooling/copy/edition/files/`, and two test files |

## Reason

`.claude/hooks/` is protected, but some hooks only start a script that lies elsewhere: `tooling/session/` and
`.claude/skills/ak-plan/plan.mjs`. An agent could edit those scripts with its normal tools, and so change what a guard
does without touching a protected file.

## Changes

1. Both lists of protected paths get two rules: `^tooling/session/` and `^\.claude/skills/ak-plan/plan\.mjs$`.
2. The hook tests expect that these paths are refused in all three kinds of checkout, and that similar paths stay
   allowed: `SKILL.md` beside the script, the source copy below `tooling/claude/project/`, and a `tooling/session/`
   folder below another folder.
3. The tests of the project copy fail when its list loses either rule.

From then on a change of these scripts needs an owner patch. The two copies of `plan.mjs` stay identical; the one below
`tooling/claude/project/` can still be edited.

## Review

The working rules ask for two separate reviews on agent guards. For this patch the owner chose one.

## Results (2026-12-27, in a throwaway clone)

| Check | Result |
|---|---|
| Only the new tests, without the rules | Hook tests: 9 of 417 fail, all of them new cases. Edition tests fail |
| Hook tests with the whole patch | 417 passed, 0 failed |
| `check-edition.mjs` | 0 findings |
| Tests of the edition, the copy, the session scripts and the plan tool | 60, 69, 36 and 23 passed, 0 failed |
| Tests of the wave tools | 25 passed, 0 failed |
| Trial copy with `make-copy.mjs`, then its own hook tests | 417 passed, 0 failed |
| A merge that changes `tooling/session/` | Goes through |
| `run-log.mjs show`, `context-hook.mjs --status`, `quick-check.mjs` | Exit code 0 |
| Links, language, secrets | 0 broken links, 0 findings, 0 findings |

Two checks failed in the first run because of the trial setup and passed when it was corrected. The temporary folder of
the wave tests lay inside a repository, which one test needs to be absent. The language check compared with an old
`main` that the clone had taken over.

## Way back

Revert the commit of the owner. Nothing else depends on the two rules.
