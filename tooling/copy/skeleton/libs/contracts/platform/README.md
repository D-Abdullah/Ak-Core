# Platform contracts

**Purpose:** the shapes that every part shares: trace ID, tenant ID, error codes, error body, redaction and the lines of clients. Nothing of a single module.

**Public entry:** `src/index.ts`, package `@app/contracts-platform`.

**Events:** none.

**Run and test alone:** `docker compose run --rm --build tools pnpm exec tsc -b libs/contracts/platform`. Its behaviour is tested from the platform library: `pnpm exec vitest run redact client-logs`.

**Common faults:** lint refuses an unknown code: add it to `src/catalogue.ts`. A browser line is refused with 400: the client and the server come from different releases.
