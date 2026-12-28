# test-impact-selection

Run what the change can break, after the last edit; the full suite once per pull request.

## From the changed files

```bash
git status --short
docker compose run --rm --build tools pnpm exec nx show projects --affected --files=libs/domain/ping/src/ping.service.ts
```

The second line needs no Git in the image. Give several files with commas. It follows the packages, so a change in a contract names `@app/web`, `@app/api` and `@app/worker`. **It knows nothing about files outside `apps/` and `libs/` packages:** for `design/`, `infra/`, `scripts/`, `tooling/` and `vitest.config.mjs` it prints nothing, and that is not "nothing to test".

| Changed | Run |
|---|---|
| `libs/contracts/<name>` | `vitest run contracts/<name> domain/<its module>`, `pnpm typecheck`, flow test |
| `libs/domain/<m>`, rules or endpoints | `vitest run domain/<m> apps/api` |
| Entity or migration | the same, and `node tooling/patterns/migration-guard.mjs` |
| `libs/kernel/backend/platform` | The whole suite: every module stands on it |
| Jobs, outbox, retry | the whole suite and `bash scripts/app/outage-test.sh` |
| `apps/web` | `pnpm typecheck`, `docker compose up --build --wait`, flow test, and the accessibility test |
| `design/ak-default/exports/` | `docker compose up --build --wait`, flow test, the accessibility test, the pictures if the project keeps them |
| `infra/`, `compose.yaml`, `.dockerignore` | `docker compose up --build --wait`, flow test |
| `tooling/eslint/`, `scripts/app/border-test.mjs` | `pnpm lint`, `node scripts/app/border-test.mjs` |
| `package.json`, `pnpm-lock.yaml`, `tsconfig*.json`, `vitest.config.mjs` | Everything: `docker compose run --rm --build tools`, flow test |
| Documents only | The checks named in `AGENTS.md` |

**The accessibility test** is there when the project has `scripts/app/access.test.mjs`. Its command is in `ak-accessibility`, "The check that runs"; the flow test does not start it unless the project added it to the `page-test` stage.

Each `vitest run`, `pnpm` and `node` above stands behind `docker compose run --rm --build tools`. A test that was named must also have run: read the count.

## Faster inside one module

`vitest related` follows static imports, but only between compiled files. Name the built file, which the build writes under `dist/`:

```bash
docker compose run --rm --build tools pnpm exec vitest related libs/domain/ping/dist/ping.service.js --run
```

With the `src/…ts` path it answers "No affected test files found" and ends with 0. Dynamic imports and programs started by a test are not followed, so it narrows a loop while you work; it does not replace the table. `vitest --changed` does not work in the image: there is no Git in it.

Source: <https://github.com/vitest-dev/vitest/blob/main/docs/guide/cli.md> (`vitest related`), read on 2026-12-28.
