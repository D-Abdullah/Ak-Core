# Ping contracts

**Purpose:** what the sample module accepts, returns and publishes. No behaviour.

**Public entry:** `src/index.ts`, package `@app/contracts-ping`.

**Events:** `ping.requested` with `{ pingId }`, published and handled by `libs/domain/ping`.

**Run and test alone:** `docker compose run --rm --build tools pnpm exec tsc -b libs/contracts/ping`. The tests of `libs/domain/ping` use these schemas.

**Common faults:** the page refuses an answer: a field is missing or has another type than the schema says, so change the contract first. A build error after a change: the API, the worker and the page all read these types.
