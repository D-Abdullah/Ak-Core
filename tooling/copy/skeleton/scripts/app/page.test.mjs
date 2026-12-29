// The page in a real browser, against the running stack. The first test goes all the way to the worker. The
// others answer the API from the test itself, to make outages and slow answers that cannot be asked for.
// It does not look at layout or colours beyond what a test names. Run: bash scripts/app/flow-test.sh
// Angular compares the server's page with the browser's page only in a build without optimization, and tells a
// mismatch (NG05xx) in the console only. To look for one, set "optimization": false in apps/web/angular.json and
// run this again, which builds again; an optimized build stays quiet.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import process from 'node:process';
import { after, before, test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import { chromium } from 'playwright';

const BASE = process.env.PAGE_URL ?? 'http://web.test:8080';
const PINGS = '**/api/v1/pings';
const TRACE = '531759d57ab17475df1a8449ee274a19';

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(() => browser?.close());

/**
 * A visit of its own. `prepare` runs before the page is loaded. Every visit must end without a script error and
 * without a mismatch; a test that causes errors on purpose says so with `expectErrors()`.
 */
async function visit(t, prepare, options, load) {
  const context = await browser.newContext(options);
  const errors = [];
  let expected = false;
  t.after(async () => {
    await context.close();
    if (!expected) assert.deepEqual(errors, []);
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10_000);
  page.on('pageerror', (error) => errors.push(error.message));
  // Angular catches its own errors, so a mismatch never reaches pageerror.
  page.on('console', (line) => {
    if (/\bNG0?5\d\d\b/.test(line.text())) errors.push(line.text());
  });
  await prepare?.(page);
  await page.goto(BASE, load);
  return { page, expectErrors: () => (expected = true) };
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
  const { page } = await visit(t);
  const label = `page test ${Date.now()}`;
  await page.fill('#label', label);
  await submit(page);
  await row(page, label).locator('[data-tone="success"]').waitFor({ timeout: 15_000 });
  const traceId = await row(page, label).locator('bdi.ak-ltr-wrap').textContent();
  assert.match(traceId, /^[0-9a-f]{32}$/);
  assert.equal(await page.inputValue('#label'), '');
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

test('a refused name is also said when the focus is already in its field', async (t) => {
  const { page } = await visit(t);
  const said = page.locator('form [role=status]');
  // Before Angular runs, Enter would send the form the browser's own way.
  await page.locator('section .ak-list, section .ak-empty').waitFor();
  // From the button the focus moves to the field, which reads its message itself.
  await submit(page);
  await page.locator('#label[aria-invalid=true]:focus').waitFor();
  assert.equal(await said.textContent({ timeout: 1000 }), '');
  await page.keyboard.press('Enter');
  await said.filter({ hasText: /\S/ }).waitFor();
});

test('text typed before the page has started is kept', async (t) => {
  let release;
  const held = new Promise((resolve) => (release = resolve));
  const scripts = (page) =>
    page.route('**/*.js', async (route) => {
      await held;
      await route.continue();
    });
  const { page } = await visit(t, scripts, undefined, { waitUntil: 'commit' });
  await page.fill('#label', 'typed early');
  release();
  // The list, or the note that it is empty, stands there only once Angular runs.
  await page.locator('section .ak-list, section .ak-empty').waitFor();
  assert.equal(await page.inputValue('#label'), 'typed early');
});

test('the page describes itself in both languages, also before it has started', async (t) => {
  const { page } = await visit(t);
  const served = await (await page.request.get(BASE)).text();
  // Arabic, as the page itself is at a first visit.
  assert.match(served, /<meta name="description" content="\p{Script=Arabic}/u);
  await page.click('label[lang=en]');
  await page.getByRole('heading', { name: 'Connection check' }).waitFor();
  const description = page.locator('head meta[name=description]');
  assert.equal(await description.count(), 1);
  assert.match(await description.getAttribute('content'), /^A starter application/);
});

test('a browser that refuses storage still gets the list and the language switch', async (t) => {
  const stub = api({ reads: () => answer({ items: [ping('no storage')] }) });
  const { page } = await visit(t, async (p) => {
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

const CLIENT_LOGS = '**/api/v1/client-logs';

// Catches what the page sends to the log address; while `fail` says so, the send does not arrive.
function logs(fail = () => false) {
  const bodies = [];
  const prepare = (page) =>
    page.route(CLIENT_LOGS, (route) => {
      if (fail()) return route.abort();
      bodies.push(route.request().postData());
      return route.fulfill({ status: 204 });
    });
  return { bodies, prepare };
}
const until = async (done) => {
  for (let i = 0; i < 100 && !done(); i += 1) await sleep(100);
  assert.ok(done(), 'nothing arrived in ten seconds');
};

test('a failed call is recorded with its trace and without what was typed', async (t) => {
  const sent = logs();
  const stub = api({ reads: () => answer({ items: [] }), send: () => OUTAGE });
  const { page } = await visit(t, async (p) => {
    await sent.prepare(p);
    await stub.prepare(p);
  });
  await page.fill('#label', 'Jane Roe 0170 1234567');
  await submit(page);
  const shown = await page.locator('[role=alert] bdi').textContent();
  await until(() => sent.bodies.length);
  const all = sent.bodies.join('');
  assert.match(all, /"CLIENT_API_FAILED"/);
  assert.ok(all.includes(shown), 'the line carries the ID that the user sees');
  assert.doesNotMatch(all, /Jane|Roe|1234567/);
});

test('an uncaught error shows an error ID, is sent without its message and keeps the console quiet', async (t) => {
  const sent = logs();
  const written = [];
  const { page, expectErrors } = await visit(t, async (p) => {
    p.on('console', (line) => written.push(line.text()));
    await sent.prepare(p);
  });
  expectErrors();
  await page.locator('h1').waitFor();
  await page.evaluate(() => {
    setTimeout(() => {
      throw new TypeError('typed password hunter2');
    });
    void Promise.reject(new Error('token abc123secret'));
  });
  const shown = await page.locator('[data-crash] bdi').textContent();
  assert.match(shown, /^[0-9a-f]{32}$/);
  await until(() => /CLIENT_UNCAUGHT/.test(sent.bodies.join('')) && /CLIENT_REJECTION/.test(sent.bodies.join('')));
  const all = sent.bodies.join('');
  assert.ok(all.includes(shown));
  assert.doesNotMatch(all, /hunter2|abc123secret/);
  assert.doesNotMatch(written.join('\n'), /hunter2|abc123secret/);
});

test('lines wait without a connection and are sent when it is back', async (t) => {
  let away = true;
  const sent = logs(() => away);
  const { page, expectErrors } = await visit(t, sent.prepare);
  expectErrors();
  await page.locator('h1').waitFor();
  await page.context().setOffline(true);
  await page.evaluate(() => {
    setTimeout(() => {
      throw new TypeError('x');
    });
  });
  await sleep(3000);
  assert.equal(sent.bodies.length, 0);
  assert.match(await page.evaluate(() => localStorage.getItem('client-log-queue')), /CLIENT_UNCAUGHT/);
  away = false;
  await page.context().setOffline(false);
  await until(() => sent.bodies.join('').includes('CLIENT_UNCAUGHT'));
});

test('every error ID that is shown is recorded, also when the same call fails again at once', async (t) => {
  const sent = logs();
  const stub = api({ reads: () => answer({ items: [] }), send: () => OUTAGE });
  const { page } = await visit(t, async (p) => {
    await sent.prepare(p);
    await stub.prepare(p);
  });
  const shown = [];
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    await page.fill('#label', `try ${attempt}`);
    await submit(page);
    // The message of the attempt before can still stand there for a moment.
    const id = page.locator('[role=alert] bdi').filter({ hasNotText: shown.at(-1) ?? 'none' });
    shown.push(await id.textContent());
  }
  assert.equal(stub.seen.sends, 3);
  await until(() => shown.every((id) => sent.bodies.join('').includes(id)));
});

test('the ID of a list that fails again after a recovery is recorded too', async (t) => {
  const sent = logs();
  // Fails, works with a check that still waits (so the page reads again), and fails for good.
  const stub = api({ reads: (n) => (n === 2 ? answer({ items: [ping('waits', 'pending')] }) : OUTAGE) });
  const { page } = await visit(t, async (p) => {
    await sent.prepare(p);
    await stub.prepare(p);
  });
  const id = page.locator('[role=alert] bdi');
  const first = await id.textContent();
  await id.waitFor({ state: 'detached' });
  const second = await id.textContent();
  assert.notEqual(first, second);
  await until(() => [first, second].every((shown) => sent.bodies.join('').includes(shown)));
});

test('a harmless notice of the browser is not shown as a broken page', async (t) => {
  const sent = logs();
  const stub = api({ reads: () => answer({ items: [] }) });
  const { page } = await visit(t, async (p) => {
    await sent.prepare(p);
    await stub.prepare(p);
  });
  await page.locator('h1').waitFor();
  const notice = await page.evaluate(
    () =>
      new Promise((resolve) => {
        window.addEventListener('error', (event) => resolve(event.message), true);
        const box = document.createElement('div');
        box.style.width = '100px';
        document.body.append(box);
        let turns = 0;
        new ResizeObserver(() => {
          turns += 1;
          if (turns < 4) box.style.width = `${100 + turns * 10}px`;
        }).observe(box);
      }),
  );
  assert.match(notice, /ResizeObserver loop/);
  // An error event without an error is recorded, but nothing in the page broke.
  await page.evaluate(() => window.dispatchEvent(new ErrorEvent('error', { message: 'Script error.' })));
  await until(() => sent.bodies.join('').includes('CLIENT_UNCAUGHT'));
  assert.equal(sent.bodies.join('').split('CLIENT_UNCAUGHT').length, 2);
  assert.equal(await page.locator('[data-crash]').count(), 0);
});
