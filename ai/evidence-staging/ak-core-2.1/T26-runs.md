# T26: the runs of the sample application (BL-052, BL-112)

Date 2026-12-29 (UTC). Run on a laptop. Commit under test: `b84bff32`, plus the test change of `57eaf1a2`; the runs marked "after" add the repair of fault 1. Stack: fresh copy (`make-copy.mjs`) with the page example put in (`files/` and `skeleton.patch`), Docker Compose.

| Run | Command | Exit | Numbers |
|---|---|---|---|
| Stack | `docker compose up --build --wait` | 0 | about 5 minutes, another build ran beside it |
| Build | `docker compose run --rm --build tools pnpm build` | 0 | |
| Type check of the page | `... tools pnpm --filter @app/web typecheck` | 0 | |
| Tests | `... tools pnpm test` | 0 | 23 files, 223 tests |
| All checks | `docker compose run --rm tools` (`pnpm verify`) | **1** | before the repair: border test fails, see fault 1 |
| All checks, after | the same, with `--build` | 0 | 23 files, 223 tests; no `NOT REFUSED`; migration guard 0 refused |
| Page example, after | as above | 0 | 16 of 16 |
| Menu test, fallback taken out, after | new test | 1 | fails at "a tap beside the panel" |
| Page example | `... page-test node --test scripts/app/requests.test.mjs` | 0 | 16 of 16 |
| Web server | `bash infra/caddy/web-test.sh` | 0 | 73 lines `ok` |
| Flow | `bash scripts/app/flow-test.sh` | 0 | 17 of 17 page tests |
| Outage | `bash scripts/app/outage-test.sh` | 0 | 217 s, `outage test passed` |
| k6 2.4.0, holds | `k6 run --no-usage-report -e BASE_URL=http://127.0.0.1:47890 tooling/patterns/load.k6.js` | 0 | load average about 38 from other work, so not a capacity: 50 users, 20 s; 5327 requests, 264/s, p95 266 ms, 100 holds of 100, unexpected 0 |
| k6 2.4.0, read and create | throwaway script, `shared-iterations`: 100 x (`POST` and `GET /api/v1/pings`) | 0 | load average about 38, so not a capacity: 200 requests, 0 failed, p95 33 ms |
| Menu test, fallback taken out | `closeMenuBeside` no longer closes; new test | 1 | fails at "a tap beside the panel" |
| Menu test, fallback taken out | the same build; test of before | 0 | passes, so it did not test the fallback |
| Menu test, fallback in place | new test, in the 16 above | 0 | |
| Rehearsal | `node tooling/copy/rehearse.mjs <new folder>` | 1 | 44 steps, 3 failed, see below |
| Assemble, kit list | `assemble.sh`, `kit-list.mjs --check` | 0, 0 | 104 components |
| Copy tests | `node --test tooling/copy/copy.test.mjs` | 0 | 82 of 82 |

The load numbers say nothing about a server: the machine had a load average near 38 from other work.

The three failed steps of the rehearsal are those of the design system that is not built (task T30): the build changes committed files, the checksum list, and the check that nothing changed.

## Dark mode and forced colours

Chromium of the page test image; `colorScheme` dark, and `forcedColors` active with light and dark; Arabic and English; 390 and 1280 pixels, with the phone menu open. 18 pictures looked at; axe 4.10.3 on each.

- Dark: 0 violations, nothing broken seen.
- Forced colours: all text readable in the pictures. Axe reports `color-contrast` in the bar of the selection (both languages on the phone, English on the laptop). Its foreground is the token colour, not the colour that is drawn, and the pictures show system text on system background: read as a fault of the measure, not of the page.
- Forced colours: the dot of a status is not drawn and leaves a gap (`design/ak-default/exports/ak-components.css:275`, no rule for forced colours). The text still says the status.
- The pictures use the committed exports of the design system, which the rehearsal shows to be behind their sources.

## Faults found

1. **Repaired.** A project that took the page example got a red `pnpm verify`: the migration guard refused the read `HTMLButtonElement.prototype` in `apps/web/src/app/requests/requests-page.ts:132`, and the border test then said `NOT REFUSED: a planted migration that drops a column`, because it wants a clean run before it. The page now asks the menu button itself (`'commandForElement' in opener`) inside the click handler, so nothing of it runs while the page is prerendered. The guard is unchanged. For the backlog: `tooling/patterns/migration-guard.mjs:839` refuses every `.prototype` and `.__proto__`, reads too, in all of `apps/` and `libs/` (except `Object.prototype.hasOwnProperty.call` and `.toString.call`); its message says "changing" and names no way out, so it does not help somebody who only tests for a browser feature.
2. The status dot in forced colours (above).
3. No k6 version or image is pinned in the project (the tool list only proposes 2.4.0), and `load.k6.js` creates but does not read.

## CI: what nobody has run

By hand on a fresh copy with a repository of its own, Node 24.23.0, all exit 0: secrets, links, documents, language `--all`, the text check of a pull request.

Not run: the two workflows on GitHub (checkout, setup-node, the runner `ubuntu-24.04`, the time limits, the concurrency groups); language with `--base` (the form of a pull request and of a later push); the check of a pull request text from the base commit; `pnpm verify` on a copy **without** the page example.

## Not run

- A real payment provider: it needs an account. The load test uses the fake provider of the skeleton and pays nothing.
