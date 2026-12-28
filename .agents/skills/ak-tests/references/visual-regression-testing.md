# visual-regression-testing

**What the skeleton has today: none.** No stored picture, no comparison of pictures; the page tests do not look at layout or colours beyond what a test names. The checks of pictures under `design/ak-default/qa/` belong to the design system, not to the pages of the project.

Add it only for pages whose look is approved and whose breaking would matter, and after a yes of the owner: every wanted change of the design then needs new pictures.

## The rule that makes it work

A picture is only compared with a picture of the **same image**: same browser version, fonts and system libraries, which here is the `page-test` image. A picture made on a laptop or another image differs for no reason. A new Playwright version, font or design export means: make the pictures again and look at each one. Byte equality was stable over repeated runs on one machine; on another processor type it was not tried.

## A comparison with the tools that are there

Run in the sample. A project does not have it; save yours as `scripts/app/look.test.mjs`. It needs no new package, and it has no tolerance:

```js
// The page as a picture, in both languages on a phone, against a stored one. A stored picture holds only in the
// image that made it. A missing picture fails; UPDATE_PICTURES=1 writes them again.
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';

const BASE = process.env.PAGE_URL ?? 'http://web.test:8080';
const UPDATE = process.env.UPDATE_PICTURES === '1';
const FOLDER = 'scripts/app/pictures';

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(() => browser?.close());

// Fixed data: an ID, a time or a trace that changes would change the picture.
const items = [
  {
    id: '01900000-0000-7000-8000-00000000a001',
    label: 'طلب رقم ١٢ (test)',
    status: 'done',
    traceId: '531759d57ab17475df1a8449ee274a19',
    createdAt: '2026-01-01T09:00:00.000Z',
    processedAt: '2026-01-01T09:00:01.000Z',
  },
];

for (const language of ['ar', 'en']) {
  test(`the page in ${language} on a phone`, async (t) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'UTC', reducedMotion: 'reduce' });
    t.after(() => context.close());
    const page = await context.newPage();
    await page.addInitScript((chosen) => localStorage.setItem('language', chosen), language);
    await page.route('**/api/v1/pings', (route) => route.fulfill({ json: { items } }));
    await page.goto(BASE);
    await page.locator(`html[lang="${language}"]`).waitFor();
    await page.locator('section li').first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    const picture = await page.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide' });
    const file = `${FOLDER}/home-${language}-390.png`;
    if (UPDATE) {
      mkdirSync(FOLDER, { recursive: true });
      writeFileSync(file, picture);
      return;
    }
    // A missing picture is a failure, never a first run that passes.
    assert.ok(existsSync(file), `no stored picture ${file}: make it with UPDATE_PICTURES=1 and look at it`);
    if (!picture.equals(readFileSync(file))) {
      writeFileSync(`/tmp/home-${language}-390.new.png`, picture);
      assert.fail(`the picture of ${file} changed`);
    }
  });
}
```

Make the pictures, fetch them, open each one, and only then commit them:

```bash
docker compose up --build --wait
docker compose run --build --name app-pictures -T -e UPDATE_PICTURES=1 page-test node --test scripts/app/look.test.mjs
docker cp app-pictures:/repo/scripts/app/pictures scripts/app/
docker rm app-pictures
```

Compare:

```bash
docker compose run --rm --build page-test node --test scripts/app/look.test.mjs
```

To see a failed picture, run it with `--name` instead of `--rm` and `docker cp` the file from `/tmp/` of that container. A tolerance, or a picture of the differences, needs `@playwright/test` or a picture library: the project adds it, pinned, after a yes of the owner.

Source: <https://playwright.dev/docs/test-snapshots> (rendering differs between systems; compare in the same environment), read on 2026-12-28.
