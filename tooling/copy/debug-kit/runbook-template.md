# Runbook: <the symptom, in the words of the alert>

One page. An alert is for something a user or the business feels, not for a cause. One runbook per alert.

| Field | Value |
|---|---|
| Alert | <rule: what is counted, over which time, above which limit> |
| Severity | <who is told, and how fast> |
| Owner | <role, not a person> |
| Last tried | <date and how it was tried> |

## What the user sees

<One or two sentences.>

## First five minutes

1. `errors` since the last run: `node tooling/debug-kit/errors.mjs`.
2. Take one trace ID and read it: `node tooling/debug-kit/trace.mjs <id>`.
3. <The health check or query that shows the size of the problem, ready to paste.>

## Likely causes

| You see | Cause | What to do |
|---|---|---|
| <line or code> | <cause> | <step, ready to paste> |

## Stop the damage

<How to switch the part off, roll back, or queue the work. Say what is lost by each, and who may decide it.>

## Done when

<The measure is back to normal for <time>, and the stuck work is finished or listed.>

## Afterwards

One line in the problems and lessons file of the project: symptom, cause, fix, and the test that now catches it.
