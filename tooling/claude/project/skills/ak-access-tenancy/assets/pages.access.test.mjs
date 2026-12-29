// Which page opens for whom, in a real browser. The test itself answers the question who is signed in, so it shows
// what the pages do and not what the API allows: that is for the access tests of the API.
// Every address of routes.ts has a row here. Run it as the other page tests:
// docker compose run --rm --build -e PAGE_URL=http://web.test:8080 page-test node --test scripts/app/pages.access.test.mjs
import assert from 'node:assert/strict';
import process from 'node:process';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';

const BASE = process.env.PAGE_URL ?? 'http://web.test:8080';
/** What the API says about each kind of person. */
const PEOPLE = {
  visitor: { status: 401, body: { type: 'about:blank', title: 'Sign in first', status: 401, code: 'SIGN_IN_REQUIRED', traceId: '1'.repeat(32) } },
  reader: { status: 200, body: { permissions: ['ping.ping.read'] } },
  nobody: { status: 200, body: { permissions: [] } },
};
const SIGN_IN = (from) => `/sign-in?next=${encodeURIComponent(from)}`;
const CLOSED = '/not-allowed';

/** Where each person ends up. An address that is new in routes.ts gets a row. */
const PAGES = {
  '/': { visitor: SIGN_IN('/'), reader: '/', nobody: CLOSED },
  '/requests': { visitor: SIGN_IN('/requests'), reader: '/requests', nobody: '/requests' },
  '/sign-in': { visitor: '/sign-in', reader: '/sign-in', nobody: '/sign-in' },
  '/not-allowed': { visitor: CLOSED, reader: CLOSED, nobody: CLOSED },
};

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(() => browser?.close());

async function open(t, address, answer) {
  const context = await browser.newContext();
  t.after(() => context.close());
  const page = await context.newPage();
  await page.route('**/api/v1/me', (route) =>
    route.fulfill({ status: answer.status, contentType: 'application/json', body: JSON.stringify(answer.body) }),
  );
  const asked = answer.status >= 500 ? page.waitForResponse('**/api/v1/me') : undefined;
  await page.goto(BASE + address);
  await asked;
  return page;
}
const place = (page) => page.evaluate(() => location.pathname.replace(/(.)\/$/, '$1') + location.search);

for (const [address, row] of Object.entries(PAGES)) {
  for (const [who, expected] of Object.entries(row)) {
    test(`${address} as ${who} shows ${expected}`, async (t) => {
      const page = await open(t, address, PEOPLE[who]);
      await page.locator('h1').first().waitFor({ timeout: 10_000 });
      assert.equal(decodeURIComponent(await place(page)), decodeURIComponent(expected));
    });
  }
}

test('no page opens while nobody can say who is signed in', async (t) => {
  const page = await open(t, '/requests', { status: 503, body: {} });
  await page.waitForTimeout(500);
  assert.equal(await page.locator('h1').count(), 0);
});
