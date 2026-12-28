# estimation-and-sizing

- Size a task by its lane in the working rules of `AGENTS.md`. A task that does not fit its lane is split before it starts.
- Base a number on what was measured here: `node tooling/session/run-log.mjs show` and the run log. Times of another project or from memory are not a measurement.
- Give a range, its confidence and what it assumes: "2 to 3 slices; medium; the provider's test account exists".

| Confidence | Means |
|---|---|
| High | The same kind of task was measured in this project |
| Medium | A similar one was measured |
| Low | Nothing comparable: do one slice first and estimate again |

- Agent time, the owner's time and waiting for outside are three numbers, never one.
- A price or a date for a client is the owner's decision (`ak-product`).
