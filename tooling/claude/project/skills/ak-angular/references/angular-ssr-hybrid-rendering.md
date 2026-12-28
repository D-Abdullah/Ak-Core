# angular-ssr-hybrid-rendering: what is rendered where

**Here:** every page is rendered once, in the build. `outputMode` in `apps/web/angular.json` is `static`; Caddy serves the files; no Node server runs for the page. The rule is in `apps/web/src/main.server.ts`:

```ts
provideServerRendering(withRoutes([{ path: '**', renderMode: RenderMode.Prerender }]))
```

So the first answer holds the text of the page in Arabic, and **no data**: the data is read in the browser.

## What that asks of the code

- Nothing in a constructor, a field or `ngOnInit` touches `window`, `localStorage`, sizes or the API. That belongs in `afterNextRender`. In a constructor or a field it stops the build; in `ngOnInit` or an `effect` the release build ends well and is silent. Only the output of the build without optimisation shows it (section 3 of `SKILL.md`).
- `DOCUMENT` from `@angular/common` instead of `document`.
- The first render in the browser must be the same as in the build. No date of today, no random number, no stored language before `afterNextRender`. Never `isPlatformBrowser` in an `@if`.
- The page shows its waiting state in the prerendered HTML. That is right: it is what a reader sees until the data comes.

## An address with a parameter

`/items/:id` under the rule above stops the build: "uses prerendering and includes parameters, but 'getPrerenderParams' is missing". Two ways, both tried, and a third row for an address with a guard:

| Way | Rule before `**` | What happens |
|---|---|---|
| The values are known in the build (articles, services) | `{ path: 'items/:id', renderMode: RenderMode.Prerender, getPrerenderParams: async () => [{ id: '1' }, { id: '2' }] }` | A file for each. An unknown one falls back to the browser |
| They are not known, or they are private (a request) | `{ path: 'items/:id', renderMode: RenderMode.Client }` | No file for the address. The build also writes `index.csr.html`, an empty page that starts the application |
| **The address has a guard** | `{ path: 'private', renderMode: RenderMode.Client }` | The guard runs in the browser, where the session is. Without this rule it runs in the build, where nobody is signed in: the file of the address becomes a "Redirecting" page that sends **everybody** to the sign-in page first |

An address without a file gets what `try_files` in `Caddyfile.local` names last. **Today that is `/index.html`, the prerendered home page**, in the skeleton and in the page example: the right page follows without an error, but the reader sees the home page first, and a search engine gets its text. `/index.csr.html` as the last name repairs that, but the file exists only when the project has a rule for `Client`. Change both together, and say so in the report: the file belongs to the web server and not to the page.

In `getPrerenderParams`, `inject()` works only before the first `await`.

## When a server is really needed

Text that changes by the hour and must be found by search engines, or a page that differs by person in its first answer. That is `outputMode: "server"`: a Node process to run, watch and secure. It is a decision about the system and not about a page: write it down with its cost and ask the owner. Then these hold too: `useFactory` instead of `useValue` for what belongs to one request; `REQUEST` is null in the build; `allowedHosts` is set to the real names; and `TransferState` never holds data of a person in a page that is cached.

## Check

```bash
docker compose up --build --wait web
```

The build says how many routes were prerendered; it must be the number you expect. An address with a rule for `Client` does not count. The number says nothing about faults: for those run the second build of section 3 of `SKILL.md`. Then read the first answer without a browser (`curl` the address): the heading is in it. Data for search engines: skill `ak-seo`. Speed: skill `ak-web-performance`.

---
Sources, Angular 22.3.4, read on 2026-12-28: <https://angular.dev/guide/ssr>. Both ways for a parameter were opened in a browser with a small file server that follows the rule of Caddy. The address with a guard was opened behind Caddy itself, with each of the two fallbacks.
