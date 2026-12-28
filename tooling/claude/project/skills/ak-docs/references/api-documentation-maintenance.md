# api-documentation-maintenance

The contract is the Zod schema in `libs/contracts/<name>/`: API, worker and page check against it. There is **no OpenAPI file and no generator** in the skeleton (`apps/README.md`, "Not set up yet"). `docs/08-api/README.md` names an `openapi.yaml`; adding one, with its pinned tool, needs a yes of the owner. Until then, `docs/08-api/API.md` is written by hand (`node scripts/docs/new.mjs document api`) and compared as below. What breaks a client is `ak-api`.

## Compare

1. Routes: `git grep -nE "@(Controller|Get|Post|Put|Patch|Delete)\(" -- libs apps`. The sample's comment in the contract names the full path with its `/api/v1/` prefix; read where the prefix is set before writing a path.
2. Shapes, from the built contract:

   ```bash
   corepack pnpm install --frozen-lockfile && corepack pnpm exec tsc -b
   node .claude/skills/ak-docs/contract-shape.mjs libs/contracts/ping
   ```

   It prints every exported schema as JSON Schema: fields, required, lengths, ranges, unknown fields refused (`additionalProperties: false`). `trim()` and `refine()` rules are **not** in the output (the NUL character of `createPingSchema`, for one): read the source for them. The tools image holds no `.claude/`, so run it on the host after an install.

   **It executes the built package.** Use only a build that you just made from this project's own source, never a `dist/` that came from somewhere else.

   A schema that changes values has two shapes: the input (what a caller may send, the default) and the output (`--output`: what it hands on after defaults and transforms, the one to compare for an answer). It ends 0 when every schema is printed in full. It ends 2, printing no shape, when a type has no JSON Schema (a date, a transform on the output side): it names schema and field. Read those in the source and write them by hand.

   Two limits end 0 and are yours to check: a schema inside an exported object or a function is not printed (the export is named as skipped), and `z.coerce` and `z.preprocess` show only the inner type, not what they accept and convert.
3. Errors: the codes are in `libs/contracts/platform/src/`; say for each what the caller does next.
4. Each route in the guide: who may call it, what it takes and returns, its errors, and what a second identical call does. Another tenant's ID must be described as the code answers it.

## Examples

An example request is run against the local stack (`docker compose up --build --wait`) before it goes on the page, Arabic text included. Never paste a real token, a real customer or a line of a production log.

Source, read 2026-12-28: <https://zod.dev/json-schema> (`z.toJSONSchema`, `io`, `unrepresentable`). The skeleton pins `zod` 4.6.7; the page does not name a version, the script was run with 4.6.7.
