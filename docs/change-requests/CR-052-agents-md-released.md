# CR-052: AGENTS.md says that AK Default 2.0 is released

| Field | Value |
|---|---|
| ID | CR-052 |
| Title | Two sentences of the current state in `AGENTS.md` are no longer true after the release of 2.0.0 |
| Date | 2026-12-28 |
| Author | Claude Code (agent) |
| Status | Owner patch `CR-052-owner.patch`. The owner approves it by running the block on the branch of this change; it is applied when `AGENTS.md` says "is released" |
| Class | process |
| Sources | T8 of the plan of the 2.0.0 release; [the release](https://github.com/D-Abdullah/Ak-Core/releases/tag/ak-default-v2.0.0) |
| Impacted IDs | none; `AGENTS.md`, a protected file |

## Reason

`AGENTS.md` line 9 says that AK Default 2.0 "is being built" and that, until the 2.0 branch is merged, the plan, the
state and some files are only on `agent/claude/ak-default-2.0` and work happens there. 2.0.0 is published and `main`
holds these files. An agent that follows the old text would work on a branch that is behind.

## Changes

1. `AGENTS.md`, line 9: "is being built" becomes "is released".
2. The same line: the sentence that starts "Until the 2.0 branch is merged" is removed.

Nothing else changes. The exact diff is `CR-052-owner.patch`.

## Impact

Instructions of all agents in this repository. No requirement, no code and no check changes. The project copy brings
its own `AGENTS.md`, so it is not affected.

## Risk and rollback

Low. `git apply -R` or a revert of the owner's commit takes it back.

## Verification

`git apply --check` of the patch, `.claude/hooks/tests/test-hooks.sh` and `node tooling/validators/check-references.mjs`.
