# e2e-playwright-testing

The project uses the **library** `playwright` with `node --test`, not the runner `@playwright/test`. So there is no `expect(locator)`, no config file, no `--ui`, no automatic trace. Assert with `node:assert`, wait with `locator.waitFor`. The model to copy is `scripts/app/page.test.mjs`. What is special to Angular and to both directions: angular-e2e-testing.

## Start

```bash
docker compose up --build --wait
docker compose run --rm --build page-test
docker compose run --rm --build page-test node --test scripts/app/page.test.mjs
```

The test reaches the built web server at `PAGE_URL`, so bring the stack up again after every change of the page. A new file, say `checkout.test.mjs`, runs only when it is named: add it to the `CMD` of the `page-test` stage in `infra/docker/Dockerfile` (then `flow-test.sh` runs it), or add the cases to `page.test.mjs`. A new file in `scripts/` needs an opening comment, or the code rules fail the project. One test is picked with `--test-name-pattern=keyboard` before the file name; a pattern that matches nothing never ends (the browser stays open), so stop it with Ctrl+C.

## Rules that keep a journey true

- **One context for each test** (`browser.newContext`, closed in `t.after`): own storage, own cookies, own routes.
- **Find by what a person sees:** `getByRole('button', { name })`, `getByLabel`. A CSS class of the design system changes with the design; a role does not. Where two languages share one test, take the name from the same text the page shows.
- **Stub the API** with `page.route` for outages, slow answers and lists that cannot be made on demand; answer in the shape of the contract. Count the calls: "a second press sends nothing" is `assert.equal(seen.sends, 1)`.
- **One journey goes all the way** without a stub (the first test of `page.test.mjs`); the others are stubbed, or they depend on each other's rows.
- Collect `pageerror` and fail on it. A locator waits and tries again by itself; a `sleep` hides a race.

## A trace of a failed test

```js
const context = await browser.newContext();
await context.tracing.start({ screenshots: true, snapshots: true });
t.after(async () => {
  await context.tracing.stop(t.passed ? {} : { path: '/tmp/trace.zip' });
  await context.close();
});
```

The file is inside the container, so keep the container and copy it out:

```bash
docker compose run --build --name page-trace -T page-test node --test scripts/app/page.test.mjs
docker cp page-trace:/tmp/trace.zip .
docker rm page-trace
```

A trace holds what was on the page and what was sent. Treat it like data of the product and do not upload it anywhere. Open it with the viewer of the same Playwright version (`playwright show-trace`); this was not tried here, only that the file is written.

Sources: <https://playwright.dev/docs/browser-contexts>, <https://playwright.dev/docs/best-practices>, <https://playwright.dev/docs/api/class-tracing>, read on 2026-12-28 (current documentation; not checked against 1.66.1 line by line).
