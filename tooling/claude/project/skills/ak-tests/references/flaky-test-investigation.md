# flaky-test-investigation

A test that fails sometimes has a cause. The loop that runs one test until it fails is in `apps/README.md` under "A test that fails sometimes"; how to prove a cause is `ak-debug`. This file adds what to vary and what has been met.

## Vary one thing

| Suspicion | Run | Reading |
|---|---|---|
| Order of tests | `docker compose run --rm --build tools pnpm exec vitest run <name> --sequence.shuffle --sequence.seed=7`, then other seeds | The same seed gives the same order again. A failure that follows a seed is state left by an earlier test |
| Another test beside it | the whole suite in the loop | It passes alone and fails in company: shared database, module state, a port |
| Time | run near midnight, another `TZ` | dates in the code or in the data |
| A slow machine | the page test with the scripts held back (angular-e2e-testing) | the test acts before the application runs |
| A second run on the same stack | run twice in a row | data left in `app`, or two runs at once that empty `app_test` |

**Met in the skeleton:** `report-failures.test.ts` of the platform passes in file order and fails when shuffled, because a warning is written once for each process. Ask of every test that counts a warning or a cached value: who was here before me?

## What is not a fix

`--retry`, a longer timeout, a fixed sleep, `skip`, or running the file again until it is green. Each hides the fault. When the cause cannot be found now, say so, keep the test red or leave it with the owner's yes, and write what was tried. A quarantine without an owner and a date is a deleted test.

After the fix: the seed or the loop that failed, run again, enough times to have failed before. Say how often.
