# Debug kit

**Purpose:** find a fault from the logs and traces. Plain Node, no package to install. The rules are in `docs/standards/11-logs-and-traces.md`.

| File | What it does |
|---|---|
| `trace.mjs <id> [logs]` | The story of one trace, record, job, message or device, first failure marked, gaps named |
| `errors.mjs [--all] [logs]` | New warnings and errors since the last run, remembered for each log file (`.scratch/debug-kit/errors.state`). Says how many lines it read; ends with 1 when it could read none |
| `alerts.mjs [--now <time>] [logs]` | The four alerts, each with its page in `runbooks/`; ends with 1 when one fires, 2 when the logs could not be read, or not whole, and none fires |
| `source.mjs` | Used by `trace`: the source line of a browser error, from the source maps |
| `device-sim.mjs` | A device without hardware, and the checks of its receiver |
| `stuck-work.sql` | Stuck or repeated work in the database, read only |
| `stack.compose.yaml`, `export-otlp.mjs` | A local view of logs, spans and metrics in Grafana (large image) |
| `runbook-template.md` | One page for one alert |
| `faults.mjs` | Plants one of four faults in a throwaway copy of the sample, for practice. It empties only folders that it made, and refuses a folder whose path holds a symbolic link |

A browser error needs the maps of the build that runs. The build keeps them out of the served folder; copy them from the server image of the same build:

```bash
docker compose cp api:/repo/apps/web/dist/web/source-maps/. .scratch/debug-kit/source-maps
```

`DEBUG_KIT_MAPS` names another folder.

Without a file, `trace` and `errors` read `docker compose logs` of the current folder. A file or folder reads `*.log` and `*.jsonl`.

The error codes are in `libs/contracts/platform/src/catalogue.ts` of the project. Without that file `trace` and `errors` still work and say that the meanings are missing.

**Run the tests:** `node --test "tooling/debug-kit/*.test.mjs"`.
