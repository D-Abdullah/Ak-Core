# monorepo-architecture

pnpm workspace, one lock file. Nx holds the project graph and the border rule; the tasks are the scripts of the root `package.json`, not Nx targets (only the web app has one, `build`), so `nx run-many` runs little.

**Ask the graph, do not guess:**

```bash
pnpm exec nx show projects
pnpm exec nx show project @app/ping --json        # tags, folder
pnpm exec nx show projects --affected --files=libs/contracts/ping/src/index.ts
```

**Add a library** by hand; no generator for this layout is installed, so no `nx g`. Example, the contracts of a module "notes":

1. `libs/contracts/notes/package.json`:

```json
{
  "name": "@app/contracts-notes",
  "private": true,
  "type": "module",
  "exports": { ".": { "types": "./dist/index.d.ts", "default": "./dist/index.js" } },
  "dependencies": { "zod": "4.6.7" },
  "nx": { "tags": ["type:contracts", "platform:shared"] }
}
```

Take the `zod` version that the neighbour libraries pin. Tags: `type:` is `app`, `domain`, `kernel` or `contracts`; `platform:` is `web`, `backend` or `shared`. A domain module is `type:domain` and `platform:backend`. **Both, always.**

2. `tsconfig.json` as in the neighbour (`libs/contracts/ping`, or `libs/domain/ping` with its `references`); `src/index.ts` with an opening comment and a doc comment on each export; `README.md` with Purpose, Public entry, Events, Run and test, Common faults. Without these the code rules fail, and the border test with them.
3. Add the folder to `references` of the root `tsconfig.json`.
4. Each user adds `"@app/contracts-notes": "workspace:*"` to its `package.json` and the folder to `references` of its `tsconfig.json`.
5. Update the lock file: `docker compose run --rm lock`, or `pnpm install`. The image installs with `--frozen-lockfile`.

**A folder outside the globs of `pnpm-workspace.yaml` has no border.** The globs are `apps/*`, `libs/contracts/*`, `libs/domain/*`, `libs/kernel/backend/*`. A first library in `libs/ui`, `libs/api-client`, `libs/ui-native` or a new kernel folder needs its glob added, then a planted wrong import that lint refuses.

The border rule of Nx: its source was read for version 24.1.1 (Context7 `/nrwl/nx`, `enforce-module-boundaries`, 2026-12-28) and its behaviour was tried with the pinned 24.2.1.
