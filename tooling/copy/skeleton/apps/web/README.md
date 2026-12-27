# Web app

**Belongs here:** The public website and the signed-in web app.

**Does not belong here:** Admin screens, once `apps/admin/` has code.

One page: send a check and watch the worker finish it. Arabic with right-to-left is the start; English is a switch away. The build renders the page once (no server runs for it), and the browser then talks to `/api` on the same address.

| File | What it does |
|---|---|
| `src/app/app.ts`, `app.html` | The page and its states: loading, empty, list, error |
| `src/app/api.ts` | The only calls to the API, with the trace ID and the contract check |
| `src/app/texts.ts` | The texts of this page and the error messages, in both languages. A new page keeps its texts in its own folder |
| `src/app/recorder.ts` | Records errors and failed calls and sends them to our log address; never typed text |
| `angular.json` | Which style sheets of `design/ak-default/exports/` are loaded |

Use the classes and tokens of the design system; `src/styles.css` holds layout only.

**Run and check alone:** `docker compose up --build --wait web` starts it with the API. Type check: `docker compose run --rm --build tools pnpm --filter @app/web typecheck`. Its tests run in a real browser against the running stack, as part of `bash scripts/app/flow-test.sh` (`scripts/app/page.test.mjs`). They do not judge the look: see it yourself in both languages, on a narrow and a wide screen.

## A new page

1. Choose the app. Customers and visitors: here. Staff: `apps/admin/`; while that app has no code, the page is built here, and `ai/HANDOFF.md` says so.
2. Before you build, two things exist: the requirement in the SRS (`docs/04-requirements/`), and the record of the page: `node scripts/docs/new.mjs page "Suppliers" --app web --req FR-001` (`--app` names the app that holds the code, so a staff page that is built here also gets `web`). It lands in `docs/09-design/pages/`.
3. The page gets a folder of its own, for example `src/app/suppliers/`, with its markup, texts and data. It starts on sample data. In a project, `docs/00-ak-core/page-example/` shows one finished page and the router it needs.

A new route goes into `ROUTES` of the recorder; an unlisted address is recorded as `/other`. A call whose path holds a name must pass a fixed pattern instead.

**Common faults:** the build stops on a missing style sheet, font or icon file: `design/ak-default/exports/` is not in the project. An error with a trace ID: search the API log for it.
