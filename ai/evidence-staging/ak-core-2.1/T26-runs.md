# T26: the runs of the sample application (BL-052, BL-112)

Date 2026-12-29 (UTC). Run on a laptop.

## States

| State | What was under test |
|---|---|
| A | copy made from commit `b84bff32`, with the page example put in (`files/` and `skeleton.patch`) and the test file of `57eaf1a2` |
| B | commit `57eaf1a2` |
| C | the copy of A with `requests-page.ts` as committed in `51026acc` |

## Short names

Run in the folder of the copy with `COMPOSE_PROJECT_NAME=ak21t26 WEB_PORT=47890`. `<scratch>` is a throwaway folder, `<notes>` the folder of the raw logs.

- `R` = `docker compose run --rm -T`
- `RB` = `docker compose run --rm --build -T`
- `PT` = `-e PAGE_URL=http://web.test:8080 page-test node --test --test-reporter=spec`
- `T` = `scripts/app/requests.test.mjs`
- `ONE` = `--test-name-pattern="without invoker"`

Exit codes: where marked `*`, the code was read on the screen of the session and no log file keeps it.

## Runs

| State | Run | Command | Exit | Numbers |
|---|---|---|---|---|
| A | Stack | `docker compose up --build --wait` | 0* | about 5 minutes, another build ran beside it |
| A | Build | `RB tools pnpm build` | 0 | |
| A | Type check of the page | `R tools pnpm --filter @app/web typecheck` | 0 | |
| A | Tests | `R tools pnpm test` | 0 | 23 files, 223 tests |
| A | All checks (`pnpm verify`) | `R tools` | **1** | border test fails, see fault 1 |
| C | Stack | `docker compose up --build --wait` | 0 | |
| C | All checks (`pnpm verify`) | `RB tools` | 0 | 23 files, 223 tests; no `NOT REFUSED`; migration guard 0 refused |
| A | Page example | `RB PT T` | 0 | 16 of 16 |
| C | Page example | `RB PT T` | 0 | 16 of 16 |
| A | Web server | `bash infra/caddy/web-test.sh` | 0 | 73 lines `ok` |
| A | Flow | `bash scripts/app/flow-test.sh` | 0 | 17 of 17 page tests |
| A | Outage | `bash scripts/app/outage-test.sh` | 0 | 217 s, `outage test passed` |
| A | k6 2.4.0, holds | `k6 run --no-usage-report -e BASE_URL=http://127.0.0.1:47890 tooling/patterns/load.k6.js` | 0* | load average about 38 from other work, so not a capacity: 50 users, 20 s; 5327 requests, 264/s, p95 266 ms, 100 holds of 100, unexpected 0 |
| A | k6 2.4.0, read and create | `k6 run --no-usage-report -e BASE_URL=http://127.0.0.1:47890 <scratch>/read.k6.js` (throwaway, not committed: 10 users share 100 rounds of `POST` and `GET /api/v1/pings`) | 0* | load average about 38, so not a capacity: 200 requests, 0 failed, p95 33 ms |
| B | Rehearsal | `node tooling/copy/rehearse.mjs <scratch>/rehearsal` | 1 | 44 steps, 3 failed, see below |
| A | Assemble | `bash tooling/copy/page-example/assemble.sh <scratch>/assembled` | 0* | |
| A | Kit list | `node tooling/copy/page-example/kit-list.mjs --check` | 0* | 104 components |
| B | Copy tests | `node --test tooling/copy/copy.test.mjs` | 0* | 82 of 82 |

The load numbers say nothing about a server.

The three failed steps of the rehearsal are those of the design system that is not built (task T30): the build changes committed files, the checksum list, and the check that nothing changed.

## The menu test with the fallback taken out (BL-112)

The planted fault: in `apps/web/src/app/requests/requests-page.ts`, inside `closeMenuBeside`, the line `      this.closeMenu();` (line 149 in state A, line 151 in state C) became `      // fallback taken out`. Then `docker compose up --build --wait web`.

| State | Test | Command | Exit | Result |
|---|---|---|---|---|
| A, planted | new | `RB PT ONE T` | 1* | fails at "a tap beside the panel" |
| A, planted, same build | of `b84bff32`, mounted as `requests.before.test.mjs` | `R PT ONE scripts/app/requests.before.test.mjs`, with `-v <notes>/requests.test.before.mjs:/repo/scripts/app/requests.before.test.mjs:ro` before `page-test` | 0* | passes, so it did not test the fallback |
| C, planted | new | `RB PT ONE T` | 1 | fails at "a tap beside the panel" |

With the fallback in place the new test is part of the 16 of 16 above.

## Dark mode and forced colours

State A. Chromium of the page test image; `colorScheme` dark, and `forcedColors` active with light and dark; Arabic and English; 390 and 1280 pixels, with the phone menu open. 18 pictures looked at; axe 4.10.3 on each.

The command, for the pictures and axe together (`<scratch>/look.mjs` is a throwaway script, not committed):

`R --user "$(id -u):$(id -g)" -v <scratch>/look.mjs:/repo/scripts/app/t26-look.mjs:ro -v <scratch>/axe.min.js:/opt/axe.min.js:ro -v <scratch>/out:/out page-test node scripts/app/t26-look.mjs`

It ran twice. The first run (exit 0) did not show forced colours in the full-page pictures of the phone; the script was changed to a tall window, and the second run (exit 0*) gave the results here. The script exits 0 also when axe finds something: the findings are in its output.

- Dark: 0 violations, nothing broken seen.
- Forced colours: all text readable in the pictures. Axe reports `color-contrast` in the bar of the selection (both languages on the phone, English on the laptop). Its foreground is the token colour, not the colour that is drawn, and the pictures show system text on system background: read as a fault of the measure, not of the page.
- Forced colours: the dot of a status is not drawn and leaves a gap (`design/ak-default/exports/ak-components.css:275`, no rule for forced colours). The text still says the status.
- The pictures use the committed exports of the design system, which the rehearsal shows to be behind their sources.

## Faults found

1. **Repaired in `51026acc`.** A project that took the page example got a red `pnpm verify`: the migration guard refused the read `HTMLButtonElement.prototype` in `apps/web/src/app/requests/requests-page.ts:132`, and the border test then said `NOT REFUSED: a planted migration that drops a column`, because it wants a clean run before it. The page now asks the menu button itself (`'commandForElement' in opener`) inside the click handler, so nothing of it runs while the page is prerendered. The guard is unchanged. For the backlog: `tooling/patterns/migration-guard.mjs:839` refuses every `.prototype` and `.__proto__`, reads too, in all of `apps/` and `libs/` (except `Object.prototype.hasOwnProperty.call` and `.toString.call`); its message says "changing" and names no way out, so it does not help somebody who only tests for a browser feature.
2. The status dot in forced colours (above).
3. No k6 version or image is pinned in the project (the tool list only proposes 2.4.0), and `load.k6.js` creates but does not read.

## CI: what nobody has run

By hand, state B, on a fresh copy with a repository of its own, Node 24.23.0:

| Command | Exit |
|---|---|
| `node tooling/validators/scan-secrets.mjs` | 0* |
| `node tooling/validators/check-references.mjs` | 0* |
| `node scripts/docs/check.mjs` | 0* |
| `node tooling/validators/check-language.mjs --all` | 0* |
| `node tooling/validators/check-language.mjs --text <notes>/pr.txt` (a made-up title, text and branch name) | 0* |

Not run: the two workflows on GitHub (checkout, setup-node, the runner `ubuntu-24.04`, the time limits, the concurrency groups); language with `--base` (the form of a pull request and of a later push); the check of a pull request text from the base commit; `pnpm verify` on a copy **without** the page example.

## Not run

- A real payment provider: it needs an account. The load test uses the fake provider of the skeleton and pays nothing.
