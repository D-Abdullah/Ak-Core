# angular-e2e-testing

What is different because the page is Angular, rendered once in the build, Arabic first. Locators, isolation and traces: e2e-playwright-testing.

## Wait until the application runs

The HTML is on screen before the application is alive, and there is no Angular hook for a test (no zone, no `whenStable` from outside). **Text typed before the scripts have run is thrown away:** with the scripts held back, a filled field was empty again after the start. So wait for something that only the running application shows. In the sample that is the list or its empty text, because the build renders no data. Its "Loading…" line **is** in the built page, so "anything in the list area" is not enough:

```js
const running = (page) => page.locator('section [aria-live] > :is(ul, .ak-empty)').waitFor();
```

A new page needs its own such sign. Without it a test is green on a fast machine and fails on a slow one.

## The three looks of one page

Run in the sample. A project does not have this file; save yours as `scripts/app/directions.test.mjs`:

```js
// Both directions, the keyboard, and the page as the build rendered it. The API is answered by the test.
// Run: docker compose run --rm --build page-test node --test scripts/app/directions.test.mjs
import assert from 'node:assert/strict';
import process from 'node:process';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';

const BASE = process.env.PAGE_URL ?? 'http://web.test:8080';

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(() => browser?.close());

/** A visit of its own: own storage, and no call reaches the running API. */
async function visit(t, options) {
  const context = await browser.newContext(options);
  t.after(() => context.close());
  const page = await context.newPage();
  page.setDefaultTimeout(10_000);
  await page.route('**/api/v1/pings', (route) => route.fulfill({ json: { items: [] } }));
  await page.route('**/api/v1/client-logs', (route) => route.fulfill({ status: 204 }));
  return page;
}

/** The build renders no data, so a list or its empty text means that the application is running. */
const running = (page) => page.locator('section [aria-live] > :is(ul, .ak-empty)').waitFor();

test('the built page is Arabic and right to left before any script runs', async (t) => {
  const page = await visit(t, { javaScriptEnabled: false });
  await page.goto(BASE);
  assert.equal(await page.locator('html').getAttribute('lang'), 'ar');
  assert.equal(await page.locator('html').getAttribute('dir'), 'rtl');
  assert.equal(await page.getByRole('heading', { level: 1 }).count(), 1);
});

test('the keyboard alone changes the language and the direction', async (t) => {
  const page = await visit(t);
  await page.goto(BASE);
  await running(page);
  await page.getByRole('radio', { name: 'العربية' }).focus();
  // In a radio group the arrow keys move and choose; right to left, the next one is on the left.
  await page.keyboard.press('ArrowLeft');
  await page.locator('html[lang="en"][dir="ltr"]').waitFor({ timeout: 3000 });
  assert.ok(await page.getByRole('radio', { name: 'English' }).isChecked());
});
```

```bash
docker compose up --build --wait
docker compose run --rm --build page-test node --test scripts/app/directions.test.mjs
```

- The build's own picture (`javaScriptEnabled: false`) is what a search engine and a slow phone get first.
- The language is kept in `localStorage` under `language`; `page.addInitScript` sets it before the page starts.
- The console: a mismatch between the build's render and the browser's render is a warning with `NG0500`, not a page error, and a release build hides most of it. How to see it: `ak-angular`.
- On a phone width (`viewport: { width: 390, height: 844 }`) look at what breaks: IDs, numbers and codes inside Arabic.
