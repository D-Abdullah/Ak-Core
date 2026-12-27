# One finished page in the web app

**Purpose:** a worked example of how a finished page of AK Default becomes a real page of the `web` app of the skeleton without drawing it twice. The page is `TemplateAdminList`: search, filter tabs, selection, taking requests, a table that turns into cards on a phone. It runs on sample data, in Arabic (right to left) and English, with loading, empty and error states.

It is not a module of a product: there is no API, table, sign-in or permission behind it, and the buttons "Start a request", "Add a request" and "Export" and the other entries of the menu lead nowhere.

## Where each file goes

The folder `files/` mirrors the project root. `skeleton.patch` changes what already exists.

| File | What it is |
|---|---|
| `apps/web/src/app/requests/requests-page.html` | The markup of the design page, with its classes and `data-ak-component` |
| `apps/web/src/app/requests/requests-page.ts` | Its behaviour and states |
| `apps/web/src/app/requests/requests.texts.ts` | Every text in both languages, from the two panels of the design page |
| `apps/web/src/app/requests/requests.data.ts` | The shape of the data and the two functions that will call the API |
| `apps/web/src/app/requests/mock.ts` | The sample data that answers until then |
| `apps/web/src/app/language.ts` | Language, direction and title of a routed page |
| `apps/web/src/app/root.ts`, `routes.ts` | The router: `/` stays the first page, `/requests` is the new one |
| `scripts/app/requests.test.mjs` | The page in a real browser |
| `skeleton.patch` | `main.ts`, `main.server.ts`, `app.config.ts` (router), `recorder.ts` (the new address), `package.json` and `pnpm-lock.yaml` (`@angular/router`, the version that the lockfile already holds for `@angular/ssr`), `Caddyfile.local` (serve the page that was rendered for an address) |

## Assemble, build and try

From the root of the template:

```bash
bash tooling/copy/page-example/assemble.sh <new folder>
cd <new folder>
docker compose up --build --wait                          # then open http://127.0.0.1:47810/requests
docker compose run --rm --build tools pnpm --filter @app/web typecheck
docker compose run --rm --build -e PAGE_URL=http://web.test:8080 page-test node --test scripts/app/requests.test.mjs
```

Without Docker: `pnpm install --prefer-offline`, `pnpm build`, serve `apps/web/dist/web/browser` with the fonts and `icons/sprite.svg` of the exports under `assets/`, and answer an address with its own `index.html`.

States without a server: `/requests?mock=slow`, `?mock=empty`, `?mock=error`, `?mock=slow-error`, `?mock=take-error`.

## From sample data to the API

Replace `apps/web/src/app/requests/requests.data.ts` with the file below and delete `mock.ts`. The page, its template and its texts do not change. The answer is checked against the same shape that the sample had.

```ts
/** The calls of the requests page. It decides nothing: the API answers in the language that is asked for. */
import { newTraceId, problemSchema, toTraceparent, TRACE_HEADER } from '@app/contracts-platform';
import { z } from 'zod';
import { ApiError } from '../api';
import type { Language } from '../texts';

const personSchema = z.object({ id: z.string(), name: z.string() });
const itemSchema = z.object({
  id: z.string(),
  number: z.number().int(),
  title: z.string(),
  from: z.string(),
  assignee: personSchema.nullable(),
  status: z.enum(['received', 'waiting', 'review', 'confirmed']),
  replyBy: z.iso.date(),
});
const listSchema = z.object({ me: personSchema, scope: z.string(), items: z.array(itemSchema) });

/** Where a request stands. */
export type RequestStatus = RequestItem['status'];
/** One request of the list. */
export type RequestItem = z.infer<typeof itemSchema>;
/** The answer of the list call. */
export type RequestList = z.infer<typeof listSchema>;

async function call(path: string, init: RequestInit): Promise<unknown> {
  const traceId = newTraceId();
  let response: Response;
  try {
    response = await fetch(`/api/v1/${path}`, {
      ...init,
      headers: { ...init.headers, 'content-type': 'application/json', [TRACE_HEADER]: toTraceparent(traceId) },
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new ApiError('UNREACHABLE', traceId);
  }
  const body: unknown = await response.json().catch(() => undefined);
  if (response.ok) return body;
  const problem = problemSchema.safeParse(body);
  throw new ApiError(problem.success ? problem.data.code : 'SERVICE_UNAVAILABLE', problem.data?.traceId ?? traceId);
}

/** The requests of the tenant, with titles and names in the language of the page. */
export async function listRequests(language: Language): Promise<RequestList> {
  const list = listSchema.safeParse(await call('requests', { headers: { 'accept-language': language } }));
  if (!list.success) throw new ApiError('INTERNAL_ERROR', newTraceId());
  return list.data;
}

/** Gives the requests to the signed-in person. */
export async function takeRequests(ids: string[]): Promise<void> {
  await call('requests/take', { method: 'POST', body: JSON.stringify({ ids }) });
}
```

In a product the schema goes to `libs/contracts/` so that the API checks the same one, and the call goes through the one of `api.ts`, which also tells the recorder about slow and failed calls. The `?mock` cases of the test then answer the calls with `page.route`, as `scripts/app/page.test.mjs` does.

## What differs from the design page

- The behaviour of the script of the design page is written as component state, not run as a script. The script keeps the list in the DOM: it cannot call an API, its texts would stay in the old language after a switch, and it stops with an error when no row belongs to the signed-in person.
- The menu entry for the other language switches the language; the design page only draws it.
- Added from `TemplateAdminStates`: loading, first use and load failed. A failed take, and a failed read while a list is shown (with Reload, over the old list), have an `Alert`, which neither design page shows.
- In a browser without invoker commands the component opens the phone menu as a modal dialog, so the page behind it cannot be reached; elsewhere the browser does it.
- The skip link moves the focus by script: following `requests#requests-main` would load the page again and lose its query and state.
- **No Angular kit.** `KIT-LIST.md` says yes for Button, IconButton, Checkbox and Dialog, but the page keeps the plain markup and `ak-` classes of the design page. The kit (`design/ak-default/platforms/angular/`) is reference code: the app takes only the exports of the design system and cannot import from the kit. Its checkbox needs `@angular/forms` and its dialog `@angular/cdk`, which the app does not have; the checkbox always shows its label, while the row boxes have none on screen; and the dialog is a confirmation, while the page has only a menu drawer. A product that brings the kit into `libs/ui` uses it there.
- Links point to `requests`, because the pages behind them do not exist yet, and `#` would leave the page when a `<base>` is set.

## Kit list

[KIT-LIST.md](KIT-LIST.md) names which components have no Angular and no Expo version yet. `node tooling/copy/page-example/kit-list.mjs` writes it again; `--check` fails when it is out of date.
