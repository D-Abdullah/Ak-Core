// The page in a real browser, against the running stack. The first test goes all the way to the worker. The
// others answer the API from the test itself, to make outages and slow answers that cannot be asked for.
// It does not look at layout or colours beyond what a test names. Run: bash scripts/app/flow-test.sh
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import process from 'node:process';
import { after, before, test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import { chromium } from 'playwright';

const BASE = process.env.PAGE_URL ?? 'http://web:8080';
const PINGS = '**/api/v1/pings';
const TRACE = '531759d57ab17475df1a8449ee274a19';

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(() => browser?.close());

/** A visit of its own. `prepare` runs before the page is loaded; script errors are collected in `errors`. */
async function visit(t, prepare, options) {
  const context = await browser.newContext(options);
  t.after(() => context.close());
  const page = await context.newPage();
  page.setDefaultTimeout(10_000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await prepare?.(page);
  await page.goto(BASE);
  return { page, errors };
}

const ping = (label, status = 'done') => ({
  id: randomUUID(),
  label,
  status,
  traceId: TRACE,
  createdAt: new Date().toISOString(),
  processedAt: status === 'pending' ? null : new Date().toISOString(),
});
const answer = (body, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) });
/** What the web server answers while the API is away. */
const OUTAGE = { status: 502, body: '' };

/** Answers the calls of the page: `reads(n)` for the n-th list, `send()` for a new check. */
const api = ({ reads, send }) => {
  const seen = { reads: 0, sends: 0 };
  const prepare = (page) =>
    page.route(PINGS, async (route) => {
      if (route.request().method() === 'POST') {
        seen.sends += 1;
        return route.fulfill(await send());
      }
      seen.reads += 1;
      return route.fulfill(await reads(seen.reads));
    });
  return { seen, prepare };
};

const submit = (page) => page.click('button[type=submit]');
const row = (page, label) => page.locator('li', { hasText: label });

test('a check goes from the page through the worker and back', async (t) => {
  const { page, errors } = await visit(t);
  const label = `page test ${Date.now()}`;
  await page.fill('#label', label);
  await submit(page);
  await row(page, label).locator('[data-tone="success"]').waitFor({ timeout: 15_000 });
  const traceId = await row(page, label).locator('bdi.ak-ltr-wrap').textContent();
  assert.match(traceId, /^[0-9a-f]{32}$/);
  assert.equal(await page.inputValue('#label'), '');
  assert.deepEqual(errors, []);
  // flow-test.sh looks for this trace in the database and in the logs.
  console.log(`page-trace: ${traceId}`);
});

test('an outage is told once, not again at every new try', async (t) => {
  const stub = api({ reads: (n) => (n === 1 ? answer({ items: [ping('waits', 'pending')] }) : OUTAGE) });
  const { page } = await visit(t, stub.prepare);
  const alert = page.locator('[role=alert]');
  await alert.waitFor();
  const first = await alert.textContent();
  while (stub.seen.reads < 4) await sleep(200);
  await sleep(300);
  assert.equal(await alert.textContent(), first);
});

test('a failed first read recovers without a reload', async (t) => {
  const stub = api({ reads: (n) => (n === 1 ? OUTAGE : answer({ items: [ping('back again')] })) });
  const { page } = await visit(t, stub.prepare);
  await page.locator('[role=alert]').waitFor();
  await row(page, 'back again').waitFor({ timeout: 8000 });
  assert.equal(await page.locator('[role=alert]').count(), 0);
});

test('a check on its way is visible, and a second press does nothing', async (t) => {
  const stub = api({
    reads: () => answer({ items: [] }),
    send: async () => {
      await sleep(1500);
      return answer(ping('slow'), 201);
    },
  });
  const { page } = await visit(t, stub.prepare);
  const idle = await page.locator('button[type=submit]').textContent();
  await page.fill('#label', 'slow');
  await submit(page);
  const button = page.locator('button[type=submit][aria-busy=true]');
  await button.locator('.ak-spinner').waitFor({ timeout: 1000 });
  assert.notEqual((await button.locator('.ak-btn__label').textContent()).trim(), idle.trim());
  await submit(page);
  await button.waitFor({ state: 'detached' });
  assert.equal(stub.seen.sends, 1);
});

test('text typed while a check is sent stays in the field', async (t) => {
  const stub = api({
    reads: () => answer({ items: [] }),
    send: async () => {
      await sleep(1000);
      return answer(ping('one'), 201);
    },
  });
  const { page } = await visit(t, stub.prepare);
  await page.fill('#label', 'one');
  await submit(page);
  await page.locator('button[aria-busy=true]').waitFor();
  await page.fill('#label', 'two');
  await page.locator('button[aria-busy=true]').waitFor({ state: 'detached' });
  assert.equal(await page.inputValue('#label'), 'two');
});

test('an older answer does not replace a newer one', async (t) => {
  const stub = api({
    reads: async (n) => {
      if (n > 1) return answer({ items: [ping('newer')] });
      await sleep(2000);
      return answer({ items: [] });
    },
    send: () => answer(ping('newer'), 201),
  });
  const { page } = await visit(t, stub.prepare);
  while (stub.seen.reads < 1) await sleep(50);
  await page.fill('#label', 'newer');
  await submit(page);
  await row(page, 'newer').waitFor();
  await sleep(2500);
  assert.equal(await row(page, 'newer').count(), 1);
});

test('a refused name is tied to its field', async (t) => {
  const { page } = await visit(t);
  await submit(page);
  const field = page.locator('#label[aria-invalid=true]');
  await field.waitFor();
  const description = page.locator(`#${await field.getAttribute('aria-describedby')}.ak-field__error`);
  assert.match(await description.textContent(), /[0-9a-f]{32}/);
  await page.locator('#label:focus').waitFor();
  assert.equal(await page.locator('[role=alert]').count(), 0);
});

test('a browser that refuses storage still gets the list and the language switch', async (t) => {
  const stub = api({ reads: () => answer({ items: [ping('no storage')] }) });
  const { page, errors } = await visit(t, async (p) => {
    await p.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('refused', 'SecurityError');
        },
      });
    });
    await stub.prepare(p);
  });
  await row(page, 'no storage').waitFor();
  await page.click('label[lang=en]');
  await page.getByRole('heading', { name: 'Connection check' }).waitFor();
  assert.deepEqual(errors, []);
});

test('the theme follows the light, dark and contrast settings of the system', async (t) => {
  const { page } = await visit(t, undefined, { colorScheme: 'dark' });
  const theme = (name) => page.locator(`html[data-theme="${name}"]`).waitFor();
  await theme('dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await theme('light');
  await page.emulateMedia({ contrast: 'more' });
  await theme('hc');
});

test('a trace ID is one line on a phone, in Arabic', async (t) => {
  const stub = api({ reads: () => answer({ items: [ping('phone')] }) });
  const { page } = await visit(t, stub.prepare, { viewport: { width: 360, height: 780 } });
  const id = row(page, 'phone').locator('bdi.ak-ltr-wrap');
  await id.waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await id.evaluate((element) => element.getClientRects().length), 1);
});

test('a missing asset is not answered with the page', async (t) => {
  const { page } = await visit(t);
  assert.equal((await page.request.get(`${BASE}/assets/icons/sprite.svg`)).status(), 200);
  assert.equal((await page.request.get(`${BASE}/assets/icons/missing.svg`)).status(), 404);
});
