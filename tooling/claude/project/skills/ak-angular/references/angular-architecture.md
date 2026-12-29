# angular-architecture: where things go

## The map

| What | Where |
|---|---|
| A page and all that only it uses | `apps/web/src/app/<page>/`: `<page>-page.ts`, `.html`, `<page>.data.ts` (its calls), `<page>.texts.ts`, `mock.ts` while there is no API |
| Calls to the API | `apps/web/src/app/api.ts`: trace ID, time limit, check of the answer, one error type |
| Shape of a request and its answer | `libs/contracts/<name>`, shared with the API |
| A component that two pages use | `libs/ui`. Not there at the start: see "The first shared component" |
| Business rules | The API (`libs/domain/<name>`). The page never decides what is allowed |
| Errors, logs of the page | `apps/web/src/app/recorder.ts`, the only file that may use `console` |

Group by feature, not by kind: no folders `components/`, `services/`, `models/`. The borders are checked by `pnpm lint` (rule `app/module-borders`): an application imports only packages with the tag `type:domain`, `type:kernel` or `type:contracts`, and the web application of those only the ones for the web or shared ones, nothing of the backend.

## The first shared component

`libs/ui` holds only a README at the start and needs five things. Without the first tag `pnpm lint` refuses the import, and without the fourth step the build stops with "not found in TypeScript compilation".

1. `libs/ui/package.json`, with the exact version of Angular that the web application has:

   ```json
   {
     "name": "@app/ui",
     "private": true,
     "type": "module",
     "exports": { ".": "./src/index.ts" },
     "dependencies": { "@angular/core": "22.3.4" },
     "nx": { "tags": ["type:kernel", "platform:web"] }
   }
   ```

2. The line `  - libs/ui` under `packages` in `pnpm-workspace.yaml`.
3. `"@app/ui": "workspace:*"` in the `dependencies` of `apps/web/package.json`. Then write the lockfile again with the service `lock` of the compose file.
4. In `apps/web/tsconfig.app.json`: `"rootDir": "../.."`, and `"../../libs/ui/src/**/*.ts"` added to `include`.
5. The component in `libs/ui/src/`, exported from `index.ts` there, and imported from `@app/ui`.

## Three layers in a page

1. **Page** (routed): holds the state, calls the data functions, shows loading, empty, failed and full.
2. **Parts**: get values by `input`, tell by `output`. They know no API and no route.
3. **Data functions**: plain `async` functions with types from the contract. No signals, no texts.

Start with the page alone. Cut out a part when it is used twice or the file passes 300 lines.

## State: the smallest place that works

| Who needs it | Place |
|---|---|
| One component | `signal` in it |
| Parent and child | In the parent, down by `input`, up by `output` |
| Survives a reload or can be sent as a link (filter, tab, page number) | The address, see `angular-standalone-and-routing.md` |
| Pages far apart (language, signed-in person) | One service with `providedIn: 'root'`, private `signal`, public `asReadonly()` |

No store library. When one seems needed, say which of the four places failed, and ask.

## Services

- `@Injectable({ providedIn: 'root' })` as in the skeleton. The docs of 22.3 also show `@Service()`, a short form of the same without constructor parameters. Do not mix both in one application.
- Something to be made anew for each render uses `useFactory`. `useValue` is one object for all renders on a server.
- A service made for one component goes into its `providers` and dies with it.

## Errors

- Expected failures (`ApiError`) are caught where the call is made and shown there, with the trace ID.
- Everything else is thrown on and reaches `ErrorHandler`, which here is the recorder. Never an empty `catch`.
- Angular does not catch what a method throws that you call yourself, for example in a timer: catch it or let it reach the browser, where the recorder listens too.

---
Sources, Angular 22.3.4, read on 2026-12-28: <https://angular.dev/style-guide>, <https://angular.dev/guide/di/creating-and-using-services>, <https://angular.dev/best-practices/error-handling>, and the code standard `docs/standards/13-code.md`. The five steps were tried in a copy: `pnpm lint`, the type check, both builds and the page in a browser. With `platform:web` as the only tag, `pnpm lint` failed.
