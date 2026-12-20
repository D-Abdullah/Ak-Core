# `tooling/lib/` — shared code of the setup scripts

| | |
|---|---|
| Purpose | Functions used by more than one script in `tooling/` |
| Owner | The Orchestrator. A change needs the tests in [`tooling/tests/`](../tests/README.md) |

| File | Content |
|---|---|
| `ak-setup-lib.sh` | Path checks, lock, trusted tools and file lists for backup and installation. Sourced, never run alone |
| `ak-reap.py` | Runs a command with a time limit and leaves no process behind |

**Does not belong here:** code used by one script only, kernel libraries (later under libs/).
