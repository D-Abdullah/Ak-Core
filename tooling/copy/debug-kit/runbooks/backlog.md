# Runbook: events wait and are not worked on

| Field | Value |
|---|---|
| Alert | `backlog`: an event written more than a minute ago that was not published or that no job took |
| Severity | set by the project: who is told, and how fast |
| Owner | set by the project (a role) |
| Last tried | not yet tried in this project |

## What the user sees

An action stays "waiting" and never finishes.

## First five minutes

1. `node tooling/debug-kit/alerts.mjs` for the newest trace, then `node tooling/debug-kit/errors.mjs`.
2. `node tooling/debug-kit/trace.mjs <id>` with that trace.
3. Stuck or repeated work: `docker compose exec -T postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < tooling/debug-kit/stuck-work.sql`.

## Likely causes

| You see | Cause | What to do |
|---|---|---|
| No `outbox.published` | The worker or the queue is away | `docker compose ps`, then `docker compose logs worker valkey`; start what is down |
| `OUTBOX_PUBLISH_FAILED` | The queue refuses | Check Valkey and `VALKEY_URL` |
| Published, no `job.started` | No worker takes jobs | Restart the worker; check `QUEUE_PREFIX` |

## Stop the damage

Nothing is lost: events stay in the outbox and are published when the parts are back. Do not delete rows.

## Done when

The query above is empty and no event waits longer than a minute.

## Afterwards

One line in the problems and lessons file of the project: symptom, cause, fix, and the test that now catches it.
