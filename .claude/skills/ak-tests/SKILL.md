---
name: ak-tests
description: Which test for which risk in this project, and how to write it so that it can fail - unit, database, contract and page tests with Vitest, Playwright and node --test, and which checks a change needs. Use for "write tests for this", "how should we test it", "which tests do I have to run", "add an end to end test", "test the other tenant", "the test passes but the bug is still there", "compare screenshots", "this test is flaky". The same requests in Arabic count. Not for a fault with an unknown cause (ak-debug), not for the one happy path test of a new slice (ak-slice), and not for accessibility checks (ak-accessibility).
---
# ak-tests: the cheapest test that would catch it

Name the risk first: what goes wrong for whom. Then take the cheapest row that would catch it. A higher row costs more and hides more.

## 1. Risk, test, command

All commands run from the root of the project. `tools` below is short for `docker compose run --rm --build tools`.

| Risk | Test | Command |
|---|---|---|
| A rule or a schema takes what it must refuse | Unit test beside the code in `libs/` | `tools pnpm exec vitest run contracts/ping` |
| Wrong rows, another tenant's rows, a half-saved change, a job | Database test with real PostgreSQL and Valkey | `tools pnpm exec vitest run domain/ping` |
| The server and a reader disagree about a shape | Contract test | the same |
| The page shows the wrong thing, or a press does nothing | Page test in a real browser, API answered by the test | `docker compose up --build --wait`, then `docker compose run --rm --build page-test` |
| Page, API, database and worker do not fit together | The one flow | `bash scripts/app/flow-test.sh` |
| A job is lost in an outage | Outage script, about five minutes | `bash scripts/app/outage-test.sh` |
| The look changed without anybody meaning it | Stored picture, only if the project added it | see visual-regression-testing |
| A border between modules, a tenant rule, a migration that loses data | Already guarded | `tools pnpm lint`, `tools node scripts/app/border-test.mjs` |

## 2. Traps of this project

Each one was seen to happen. A green result can mean that nothing ran.

1. **Vitest runs the compiled files** (`dist/`), so name a test by a part of its name or folder (`ping.list`), never by its `src/…ts` path: that finds nothing. `vitest related` with a source path says "No affected test files" and **ends with 0**.
2. **A test file in `apps/web/src` never runs.** The web application is not built into `dist/` by `tsc -b`, and no test runner for components is set up.
3. **A new file in `scripts/app/` never runs by itself:** the `page-test` image starts `page.test.mjs` only.
4. **A test name that matches nothing** misleads: `vitest -t` ends with 0 and reports the tests as skipped; `node --test --test-name-pattern` on a page test never ends, because the browser stays open. Read the number of passed tests.
5. **Without `--build` the old code is tested**, red or green.
6. **One test run at a time per stack:** all database tests empty and share `app_test`.
7. **`.github/workflows/ci.yml` runs the checks on a pull request**, but not the page, flow and outage tests. What ran neither there nor on your machine was not run.

## 3. Rules

- **See it fail once.** Before the fix, or with the code broken on purpose and put back (`git diff` must be clean after). Write the failing line into the hand over.
- **Never weaken a test** to make it pass: no removed assertion, no `skip`, no `retry`, no longer wait, no new stored picture without looking at it. When the test is wrong, say why and let the owner see the change.
- **"Could not run" is a failure.** Report it as `NOT RUN` with the reason.
- **Do not add a test tool** (coverage, `@playwright/test`, a component runner) without a yes of the owner; pin it.

## 4. Open the one file that fits

| Question | Read |
|---|---|
| What to test at all, for a module or a release | [test-strategy-design](references/test-strategy-design.md) |
| "Which checks does this change need?" | [test-impact-selection](references/test-impact-selection.md) |
| A rule, a schema, a calculation | [unit-test-engineering](references/unit-test-engineering.md) |
| Database, queue, tenant, API of a module | [integration-test-engineering](references/integration-test-engineering.md) |
| A shape or an event that two sides read | [contract-testing](references/contract-testing.md) |
| Rows, tenants, time and names for tests | [test-data-management](references/test-data-management.md) |
| A journey through the page: locators, stubs, traces | [e2e-playwright-testing](references/e2e-playwright-testing.md) |
| Angular in the browser: rendering, both directions | [angular-e2e-testing](references/angular-e2e-testing.md) |
| Pictures of the page | [visual-regression-testing](references/visual-regression-testing.md) |
| It fails only sometimes | [flaky-test-investigation](references/flaky-test-investigation.md) |

## 5. Neighbours

Keyboard, screen reader, zoom: `ak-accessibility`. An unknown cause: `ak-debug`. Speed and load: `ak-web-performance`, `tooling/patterns/README.md`. Proof for a claim: `evidence-capture`. When the tests stand, the work goes on in the skill that asked for them, and the batch ends in `ak-review`.
