# Runbook: a device says nothing

| Field | Value |
|---|---|
| Alert | `silent-device`: a device without a heartbeat for longer than allowed, and no message since |
| Severity | set by the project: who is told, and how fast |
| Owner | set by the project (a role) |
| Last tried | not yet tried in this project |

## What the user sees

Readings or actions of one place are missing.

## First five minutes

1. `node tooling/debug-kit/alerts.mjs` for the newest trace, then `node tooling/debug-kit/errors.mjs`.
2. `node tooling/debug-kit/trace.mjs <id>` with that trace.
3. Read the device log and the gateway log for its ID: `node tooling/debug-kit/trace.mjs <device id> <logs>`.

## Likely causes

| You see | Cause | What to do |
|---|---|---|
| `link.down`, no `link.up` | Network | Check the link at the place; messages wait in the queue of the device |
| No line at all | Power or a crashed program | Restart the device |
| `DEVICE_GAP` afterwards | The queue of the device overflowed | Compare the sequence numbers and note what is lost |

## Stop the damage

Work by hand for that place until it is back. Do not clear the queue of the device.

## Done when

Heartbeats arrive for 10 minutes and the missing numbers are listed.

## Afterwards

One line in the problems and lessons file of the project: symptom, cause, fix, and the test that now catches it.
