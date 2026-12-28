---
name: ak-slice
description: Builds one thin working slice from the page to the data and back in the project's own application, with its happy path test, shows it to the owner, does one hardening pass and stops. Use for "build this page", "make it work end to end", "implement the first slice", "connect the page to the API", "wire up this screen", or "/ak slice". The same requests in Arabic count. Not for a throwaway click-through (ak-prototype), not for the list of pages (ak-page-map), not for planning (ak-plan), and not for a fault (ak-debug).
---
# ak-slice: one path that really works

One page, one path, real from the screen to the database and back. Then one pass to harden it. Then stop.

## 1. Check the scope, then name the slice

The page is a row of `docs/09-design/PAGE-MAP.md`, or an approved requirement says it. Neither, but the owner asked for exactly this page: add its row to the page map first (`ak-page-map` names the columns), with `none: asked for by the owner, no requirement yet` under Requirements. Neither, and nobody asked: say so and stop (`ak-page-map` or the owner). **The backend waits for the requirement.** Look for an approved requirement of this page each time, also when its row already stands in the map: a row is not a requirement. While Requirements says `none` or `open`, or names an ID that is not approved, the page stays on mock data. **Which way holds is in the `AGENTS.md` of the project: read it before step 2.** Where it says data and backend first, that is the normal way: the backend of step 4 comes first and the page after its design approval; a page on mock data before that needs the owner's recorded exception, also when the owner asked for the page: without one, stop and say what is missing. Where its "Order of work" has all pages approved on mock data first, such a page is design, and its backend waits until the database design is approved.

Write four lines: who, the one thing they get done, the path (page, call, stored data, what comes back), and the acceptance as Given, When, Then with the requirement IDs. No requirement yet: write "no requirement yet" in their place, never an invented ID. Read `apps/README.md`, the code standard `docs/standards/13-code.md` and the good example `libs/domain/ping` before writing. **The smallest complete change:** this one case works end to end and its failure is said; every file touched is needed by the acceptance. No role, path, option or setting for a later need; another fault is named, not fixed.

Where the request is silent, do not guess in secret. Take the smallest answer and list it under "Chosen" in the hand over:

- **Application:** customers and visitors: `apps/web`. Staff: `apps/admin`; while it does not exist, `apps/web`, and the hand over says so. Making `apps/admin` is a task of its own.
- **Fields and roles:** only those that the one path needs. A role that nobody named is "not decided", never invented.
- **Way in:** the page gets its entry in the navigation, and a link from the page before it on the path.
- **Words:** a new word of the business goes into the glossary in both languages before it is used in a text: `docs/02-business/BRS.md`. While there is no BRS, list the words under "Chosen".
- **Name of the product:** from the project; a placeholder such as "Starter app" that is still there goes into the hand over.

## 2. Contract first

The shape of the request and the answer goes into `libs/contracts/<name>` (schema and type), checked by both sides. A new module: `node scripts/docs/new.mjs module "<title>"`. A page record: `node scripts/docs/new.mjs page "<title>" --app <web, admin or mobile, as chosen above> --req <ID>`; without a requirement leave `--req` out.

## 3. ak-frontend-page: the page, moved and not redrawn

Take the finished page of AK Default: the approved one in `design/approved/`, else `design/ak-default/components/<Template>/preview.html` of the template named in the page map.

### design-handoff-analysis: read the design before moving it

Write down its regions and components, the states it shows and those it lacks, each shown value with its field in the contract, what changes at 390 px, and its scripts. A state or field that it lacks is named under "Chosen", not invented in the design; so is a value without a field in the contract, and where the contract comes first, adding the field is a change request (`change-request`).

1. Move its markup with every `ak-` class and `data-ak-component` into the page. Keep one language of the preview; every text goes into the text file of the page in Arabic and English (as `apps/web/src/app/texts.ts`).
2. Icons come from the sprite (`assets/icons/sprite.svg`), styles from the exports. Your own CSS is layout only.
3. Keep the component scripts: a script of the design page stays a file of its own, its logic unchanged, run after the page is rendered. Exception: a script that keeps the data of the page (rows, filters, selection) cannot call an API or change language. Write that behaviour as state of the page, from the script line by line, never from memory, and list what differs.
4. A component with an Angular version in `design/ak-default/platforms/angular/` (for mobile `platforms/expo/`) is used. The kit is reference code outside the skeleton: where the app does not have it, or using it would bring a new dependency that nobody approved, keep the `ak-` markup of the design page and name the exception and its reason in the hand over (the page example of step 5 does). A component without an Angular version is built now, in `libs/ui` (mobile `libs/ui-native`), from the `README.md` of its card: only the one this page needs.
5. The skeleton starts with one page and no router. The second page brings it: `tooling/copy/page-example/` shows the router, the address in the recorder and the rule in `Caddyfile.local`.

## 4. ak-wire: mock data in one place, then the real call

While the API does not exist, the data of the page is one typed value in `apps/web/src/app/<page>/mock.ts`, of the type of the contract, returned by the one function that will call the API. No sample value anywhere else. The backend step changes that function and deletes `mock.ts`; the page does not change. The plan check names a page that still imports a mock.

Then, only with an approved requirement, the backend: the module with its rule, endpoint and table (`tenant_id` on every table), and the call through the one API file, as in `apps/web/src/app/api.ts`: its trace ID, its check of the answer against the contract, its time limit and its error codes; no `fetch` of its own in a page. Not part of this slice: say "on mock data". Table: `ak-database`; endpoint: `ak-api`; module: `ak-backend`; roles: `ak-access-tenancy`; texts: `ak-copy-ar-en`; which tests: `ak-tests`.

## 5. The happy path test

One test that does what the owner will do, page to stored data and back: a case beside `scripts/app/page.test.mjs`, or the flow test of the module (`libs/domain/ping/src/ping.flow.test.ts` shows one). The stub that `new.mjs page` wrote holds only a `todo`, which counts as no test. From the project root, after the last edit, run the related tests (a page on mock data needs no module test):

```bash
docker compose up --build --wait
bash scripts/app/flow-test.sh
docker compose run --rm --build tools pnpm exec vitest run <name>
docker compose run --rm --build tools node tooling/code-rules/check.mjs
```

The full suite, `docker compose run --rm --build tools` (lint, types and every test), runs once for each pull request, not for each slice. Read the count: zero tests is a failure, "could not run" is a failure.

## 6. Show it

Send the owner the address (`http://127.0.0.1:47810`, or `WEB_PORT`), what to do, what comes back, and what is not real yet. Look at it yourself first, in both languages, wide and at 390 px. Go on without waiting; a change from the owner comes first.

## 7. One hardening pass, then stop

| Area | Done when |
|---|---|
| Errors | A failed call says what happened and what was kept; typed text stays |
| Empty, loading | Each has its own look, with one way on; no jump when data arrives |
| Permissions | The server refuses the wrong role and the other tenant, proven by a test. No sign-in yet: write "not checked: no sign-in" |
| Right-to-left | Both languages, direction marks and icons that turn, numbers and codes inside Arabic read correctly |
| Accessibility | The path by keyboard alone, focus visible, names on every control, errors announced |
| Edge cases | Double press sends once, a very long name, the most rows the page gets, offline |

Each row gets a check or a written reason. A minor finding that does not fit goes to the backlog, listed; approved scope goes there only with the word of the owner. Run the related tests again after its last edit. One pass: no second round of polishing. Review comes once per batch (`ak-review`).

## Steps and time

| Step | Time |
|---|---|
| Scope and contract | 2 min, measured once |
| Page from the design page | 8 min with its states, measured once |
| Data and backend | not measured yet |
| Happy path test and showing | 9 min, measured once |
| Hardening pass | 5 min, measured once |

## Hand over

```
Works: <path>, try it at <address>
Test: <command>, <passed>/<run>
On mock data: <none, or which file>
Chosen: <application, fields, roles, words that the request left open, or none>
Hardening: <rows done>; not checked: <what and why>
Backlog: <list or none>
```
