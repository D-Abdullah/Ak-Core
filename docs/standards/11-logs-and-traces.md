# Logs and traces standard

Status `PROPOSED`, version 0.1.0. Product rules: `AK-CORE.md` Part 22 and Part 19, kernel modules K13 (audit), K14 (observability) and K27 (jobs); they are not repeated here. The working code is the debug kit and the sample application of the copy (`tooling/copy/`).

## 1. One ID

- A trace ID (32 hex digits, W3C Trace Context) is made where work starts: the page, the app, the device. It goes through API, database row, outbox event, queue job, provider call and device message. The error a user sees shows it; it is the error ID. A page records every ID that it shows, also when the same thing failed a moment before.
- Money, orders and other critical records also carry one business ID (`businessId` in the line).
- A record that a user or an auditor relies on is a business record (append-only, never sampled, K13), apart from the logs. Every money step has an idempotency key that the database enforces, and a check finds stuck, duplicate and unmatched work (`stuck-work.sql` shows the form).
- Sampling of traces, once spans are used, keeps every error and every slow request.

## 2. One line format

One JSON object per line: `time`, `level`, `event` (`module.thing`), `service`, `traceId`, `tenantId` and only the fields of `LOG_FIELDS`. An unlisted field is left out and named in `dropped`. The logger offers only the calls for the five levels, so there is no way around the list; an `event` of another form is replaced by `log.event_refused`.

- A warning or an error names a `code` of the catalogue (`catalogue.ts`: meaning, likely cause, first step). Lint refuses an unknown or missing code and any `console` call. A code is never renamed or reused.
- Never logged: typed text, passwords, tokens, cookies, card data, names, addresses, phone numbers, request and response bodies. Pass IDs. Every text of a line is cleaned (`redact.ts`: secrets by their name or form, e-mail addresses, phone, card and account numbers, in English and Arabic), which is a net, not a permission: it cannot know a person's name, or a secret without a name or a known form. Fields for IDs and times keep long numbers, so never put a phone number there.
- A new field or code is a reviewed change to the list or the catalogue.

## 3. Clients

- A client sends to `POST /api/v1/client-logs` in the format of `client-log.ts`. It records errors and rejected promises, failed and slow calls, a blank screen, files that did not load, failed form steps, storage faults and poor page measures, with release, page route, kind of device, browser, language, online state and the last steps.
- No message of an error is kept unless the browser itself wrote it; a stack keeps names and positions. Steps say the kind of thing used, never its text. Session recording is off. A privacy notice and consent rules of the project apply before this runs for real users.
- Offline, lines wait in a queue of at most 50 and are sent in groups of 10. The same line within a minute is recorded once, except when the user sees its ID.
- Until source maps exist, a stack of a built page is minified. To read it, build the same release again with source maps, on your machine only (`pnpm --filter @app/web build --source-map`), and look up the `line:column` of the first frame in the `.map` file (the sources panel of a browser does it). First check that both builds are the same: the hash in the file name differs, but the two `main` files must be equal up to the `//#` lines at the end of yours. If they are not, the positions say nothing.
- The address is public: it limits size (16 kB), rate (per address, an IPv6 network /64 counting as one, and in total) and the bytes that client lines may add to the log, accepts the exact format only, and marks every line as the word of a client (`*` in `trace`). The byte limit is 50 kB a minute after a burst of 50 kB: the API keeps 30 MB, so a flood that never stops needs about ten hours to push the lines of the server out, and one minute never adds more than 100 kB. A batch over the limit gets 429 and stays in the queue of its client. The limits live in one API process, and they do not cover the line that every ordinary request writes: a deployed setup adds a rate limit at its proxy.
- Source maps go to the error tool only and are never served. Release is written into the `release` meta tag by the deployment.
- A mobile or desktop client joins with the same format and ID: it needs its own queue and listeners and the platform and version in `release`.
- Devices add `deviceId`, `messageId`, `seq` and both clocks to each message, send heartbeats, queue without a link and replay in order. The device logs when its link goes down and up, with the number of waiting messages. The receiver reports gaps (with the first 20 missing numbers), repeats, wrong clocks and silence (`device-sim.mjs`).

## 4. Every part

"Kept" is the local setting. A deployed project writes its own periods (Part 19) and access list here before release.

| Part | Logs | Read with | Kept locally | May open |
|---|---|---|---|---|
| API, worker | requests, events, jobs, errors | `docker compose logs api worker` | 3 files of 10 MB | developers |
| Pages | client lines (inside the API log) | same | same | developers |
| Reverse proxy | every request, and its own errors when the API is away, both without headers, client address or query | `docker compose logs web` | 3 files of 10 MB | developers |
| Database | statements over 500 ms (no values), lock waits, errors | `docker compose logs postgres` | 3 files of 10 MB | developers, database owner |
| Queue | start, stop, errors of Valkey; job lines in the worker | `docker compose logs valkey` | 3 files of 10 MB | developers |
| Scheduled jobs | none exists yet; a scheduler logs start, end and count of each run | worker log | as worker | developers |
| Outside providers | each call: provider, outcome, time, their request ID; never payloads. The sample does not log each call yet, only the events of a payment | log of the caller | as caller | developers |
| Deployments | who, what, from which version | the CI and host of the project | not set up | owners |
| Changed settings | key, old and new value, who, when, why; never a secret value; the log has event `settings.changed` with the field `setting` | table `setting_changes` | as long as the database | owners |
| Devices | sent and received messages | device and gateway logs | with the simulator run | developers |

## 5. Using it

| To | Run (in a project: `tooling/debug-kit/`) |
|---|---|
| Read the story of an ID | `node trace.mjs <id>`: marks the first failure of a server; one that only a page or device reports has a `*` |
| See what is new | `node errors.mjs`: remembers each log file on its own, says how many lines it read, ends with 1 when it could read none |
| Find stuck work | `stuck-work.sql` through `psql` |
| Look at logs as dashboards | `docker compose -f stack.compose.yaml up -d --wait`, then `node export-otlp.mjs`; one shared instance, the worktree name as a label; read only |
| Try a device without hardware | `node device-sim.mjs` |

Find a fault: reproduce, read the trace, name the cause with its line, fix the smallest thing, add one test, write one line in problems and lessons. When a trace exists, never guess from the code alone.

## 6. Health and alerts

Every process has `/health/live` and `/health/ready`. Alert on symptoms only: failed payments, age of the oldest unpublished outbox event, queue backlog, silent device, error rate. Each alert has a one-page runbook from `runbook-template.md`. No alert is sent by the local setup.

## 7. Quality checklist

| Check | Question | Who |
|---|---|---|
| LT1 | Does one ID lead from the error the user sees to every part that worked on it? | Reviewer |
| LT2 | Is every warning and error code in the catalogue, with a first step? | Test and lint |
| LT3 | Is there a test that a secret or typed text does not reach a log, for each new field or client? | Reviewer |
| LT4 | Has every part of the table a place, a period and a list of readers? | Owner |
| LT5 | Has every alert a runbook that was tried? | Reviewer |
| LT6 | Can a second reader find a planted fault from the logs alone? | Fresh reader |
