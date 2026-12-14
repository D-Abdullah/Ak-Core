# Why the Claude Code sessions keep disconnecting (diagnosis 2026-12-14)

Status: VERIFIED from local logs (commands below, run 2026-12-14 ~05:20Z).

## Finding

The disconnects are not sleep and not network. The Claude desktop app's Remote Control bridge stops a session
after about 60 minutes without a conversation turn ("idle sweep"), even when the session still has live
background tasks (subagents, background shells, monitors). The session process exits, its background tasks
are torn down, and it only comes back when a new message arrives (coordinator relay or the owner).

Evidence (`~/.config/Claude/logs/remote-control.log` and `main.log`):

| Stop time (Cairo) | Log line |
|---|---|
| 12-13 04:33, 09:40, 14:05, 16:44, 18:42, 19:47, 22:18 | `idle sweep: session=cse_01Aw8LRy… idle for 36xxxxxms` |
| 12-14 01:00, 03:46, 05:10 | same, followed by `[CCD] Session local_d2c807c1… torn down with 1-2 live task(s) — settling as stopped (exited)` |

Ten stops in about 25 hours, each at 3,602,377–3,653,147 ms of idle time (60.0–60.9 min). The two stops the
coordinator reported (03:46 and 05:10 Cairo) match exactly, and the `remember` plugin logged `session-end` at
03:46:54 and 05:10:56.

Ruled out:
- Sleep/suspend: `journalctl` from 2026-12-13 18:00 has no suspend/resume entry. The lid closed at 18:24 but
  the inhibitor held; the journal is continuous.
- Network: no NetworkManager disconnect or link-down in the windows; only a routine DHCP renewal at 19:30.
- Usage limit: one separate stop on 2026-12-13 22:00 Cairo was the 5-hour usage limit (HTTP 429), not a disconnect.

Pattern that triggers it: the orchestrator ends its turn and waits for a long background job (gate QA run
~1 h, auditor subagents ~45 min). With no new turn for 60 minutes, the sweep stops the session.

Side effects seen:
- Background shells launched by the session were sometimes killed with it (the content-gate-draft QA step
  was cut twice). Processes started with `setsid nohup` survive (the 04:32Z gate kept running after the 05:10 stop).
- Separate, harmless: the `remember` plugin's summarizer fails with
  `OAuth session expired and could not be refreshed` (its nested `claude` CLI login expired), so session
  summaries in `.remember/` are not being written. Fix: run `claude` in a terminal and log in again (`/login`).

## Settings checked

`ccd_settings.get_settings` has no idle-timeout key. `keep_awake_while_working` is On (it prevents idle sleep only).

## Mitigations

1. Agents: never end a turn while waiting on jobs longer than ~50 min; wait in the foreground in ≤10-minute
   steps, or schedule a self-wake-up before 60 min. Start long jobs with `setsid nohup … &` so a stop cannot kill them.
2. Owner option: run long unattended work from a terminal `claude` session without Remote Control
   (or with the desktop app in focus), or report the idle sweep killing sessions with live tasks as a
   desktop-app bug (it logs "torn down with N live task(s)").

## Commands used

```
grep -h "idle sweep\|torn down with" ~/.config/Claude/logs/remote-control.log ~/.config/Claude/logs/main.log
journalctl --since "2026-12-13 18:00" -o short-iso | grep -iE "suspend|sleep|resume|lid|NetworkManager"
tail .remember/logs/memory-2026-12-14.log
```
