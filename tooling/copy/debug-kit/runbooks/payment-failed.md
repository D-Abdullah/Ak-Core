# Runbook: a payment or a critical step failed

| Field | Value |
|---|---|
| Alert | `payment-failed`: a payment without an answer, with another amount or to refund, or a job that failed for good, within 15 minutes |
| Severity | set by the project: who is told, and how fast |
| Owner | set by the project (a role) |
| Last tried | not yet tried in this project |

## What the user sees

A payment that stays open, money taken without the item, or work that never finishes.

## First five minutes

1. `node tooling/debug-kit/alerts.mjs` for the newest trace, then `node tooling/debug-kit/errors.mjs`.
2. `node tooling/debug-kit/trace.mjs <id>` with that trace.
3. Stuck or repeated work: `docker compose exec -T postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < tooling/debug-kit/stuck-work.sql`.

## Likely causes

| You see | Cause | What to do |
|---|---|---|
| `PAYMENT_UNKNOWN` | The provider is slow or down | Never charge again with a new key; wait for its message, then the daily matching |
| `PAYMENT_REFUND_DUE` | Paid after the hold ended | Refund at the provider |
| `PAYMENT_AMOUNT_DIFFERS` | Fault in the adapter or at the provider | Compare with the provider; a person settles the difference |
| `JOB_ABANDONED` | Every attempt failed | Find the first `JOB_FAILED` of the trace |

## Stop the damage

Switch payments off with their setting (new payments are refused, open ones still settle). The owner decides about refunds.

## Done when

No new line for 15 minutes, and every listed payment is settled or written down.

## Afterwards

One line in the problems and lessons file of the project: symptom, cause, fix, and the test that now catches it.
