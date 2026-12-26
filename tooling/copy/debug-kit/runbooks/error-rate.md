# Runbook: many requests or pages fail

| Field | Value |
|---|---|
| Alert | `error-rate`: at least 3 server errors and 5 percent of requests, or 5 broken pages, within 5 minutes |
| Severity | set by the project: who is told, and how fast |
| Owner | set by the project (a role) |
| Last tried | not yet tried in this project |

## What the user sees

Error messages with an error ID, or an empty screen.

## First five minutes

1. `node tooling/debug-kit/alerts.mjs` for the newest trace, then `node tooling/debug-kit/errors.mjs`.
2. `node tooling/debug-kit/trace.mjs <id>` with that trace.
3. Health: `docker compose ps` and `/health/ready` of each process.

## Likely causes

| You see | Cause | What to do |
|---|---|---|
| `SERVICE_UNAVAILABLE` | Database or queue down | Start it; read its log |
| `INTERNAL_ERROR` since a release | A fault in the new code | Roll the release back |
| `CLIENT_UNCAUGHT` or `CLIENT_BLANK_SCREEN` | A fault in the page | `trace` prints the source line when the maps of the build are copied |

## Stop the damage

Roll back to the last good release, or switch the failing part off by its setting. A rolled back release does not undo migrations.

## Done when

No new failure for 15 minutes.

## Afterwards

One line in the problems and lessons file of the project: symptom, cause, fix, and the test that now catches it.
