# Contracts

**Belongs here:** Shared schemas, branded IDs, error codes, event payloads.

**Does not belong here:** Implementation code.

| Package | Holds |
|---|---|
| `@app/contracts-platform` (`platform/`) | Trace header and ID, tenant ID, error codes, error body |
| `@app/contracts-ping` (`ping/`) | Request and answer of the sample module, and its event |

The API, the worker and the browser check their data against the same schema, so a change here is a change of the contract: write it before the code that relies on it. These packages import `zod` and each other only; lint refuses anything else of the workspace.

**Check alone:** `docker compose run --rm --build tools pnpm exec tsc -b libs/contracts/ping`.
