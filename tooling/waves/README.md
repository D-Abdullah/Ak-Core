# Wave scripts

Small checks that keep parallel work safe. Node 24, no dependencies. Every script has `--help`.
Exit codes: 0 pass, 1 check failed or could not run, 2 usage error. The task graph is `ai/waves/ak-default-2.0.json`.

```bash
# The graph is valid; --ready lists the tasks that can start now
node tooling/waves/check-graph.mjs --ready

# Every changed file of this worktree belongs to the task
node tooling/waves/check-owns.mjs --task T0.4 --base agent/claude/ak-default-2.0

# The command passes, and at least 10 tests really ran
node tooling/waves/run-check.mjs --min 10 -- node --test tooling/waves/
```

- `needs` is a dependency, `after` is order only. Two tasks may own the same files only when one comes after the other.
- `owns`: `*` stays inside one folder level, `**` crosses levels, a final `/` is the whole folder.
- `ownsNote`: words of the plan that are not paths yet. The integrator adds the paths to `owns` before the task starts.
- `needsNote`: a condition that a list of ids cannot express. Read it before the task starts.
