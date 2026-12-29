// The requests page in a real browser, on the sample data: what a person does with it, its states and its size.
// It does not judge the look and does not call an API. Run: PAGE_URL=<address> node --test scripts/app/requests.test.mjs
import assert from 'node:assert/strict';
import process from 'node:process';
import { after, before, test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import { chromium } from 'playwright';

const BASE = process.env.PAGE_URL ?? 'http://web.test:8080';

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(() => browser?.close());

/** A visit of its own, in English unless the test says otherwise. Script errors are collected in `errors`. */
async function visit(t, { query = '', language = 'en', width = 1280 } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  t.after(() => context.close());
  await context.addInitScript((chosen) => {
    if (!localStorage.getItem('language')) localStorage.setItem('language', chosen);
  }, language);
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (line) => line.type() === 'error' && errors.push(line.text()));
  // There is no API here; the log address of the recorder is answered so that it stays quiet.
  await page.route('**/api/v1/client-logs', (route) => route.fulfill({ status: 204 }));
  await page.goto(`${BASE}/requests${query}`);
  return { page, errors };
}

/** The page renders after the event: waits for the reading to become what is expected, then asserts it. */
async function settles(read, expected, message) {
  for (let i = 0; i < 40 && (await read()) !== expected; i += 1) await sleep(50);
  assert.equal(await read(), expected, message);
}

const rows = (page) => page.locator('[data-table] tbody tr:visible');
const count = (page) => page.locator('[data-count]');
const box = (page, number) => page.getByRole('checkbox', { name: `Select request ${number}` });
const ready = (page) => count(page).filter({ hasText: 'Showing 6 of 6' }).waitFor();
const focused = (page) => page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent);

test('Arabic is the start, English is a switch away, and the choice is kept', async (t) => {
  const { page, errors } = await visit(t, { language: 'ar' });
  await page.getByRole('heading', { level: 1, name: 'الطلبات' }).waitFor();
  assert.equal(await page.getAttribute('html', 'dir'), 'rtl');
  await count(page).filter({ hasText: 'المعروض: 6 من 6' }).waitFor();
  await page.locator('.ak-sidebar__foot a').click();
  await ready(page);
  assert.equal(await page.getAttribute('html', 'dir'), 'ltr');
  await page.reload();
  await ready(page);
  assert.deepEqual(errors, []);
});

test('search and filters narrow the list, and an empty result has a way back', async (t) => {
  const { page } = await visit(t);
  await ready(page);
  for (const [name, shown] of [['Mine', 4], ['Unassigned', 2], ['Waiting', 1], ['All', 6]]) {
    await page.getByRole('radio', { name }).check();
    await settles(() => rows(page).count(), shown, name);
  }
  const search = page.getByRole('searchbox', { name: 'Search requests' });
  await search.fill('1036');
  await settles(() => rows(page).count(), 1);
  await search.fill('nothing like this');
  await page.getByRole('heading', { name: 'No requests match' }).waitFor();
  await settles(() => page.locator('[data-table]').isVisible(), false);
  await settles(() => page.locator('[data-all-label]').isVisible(), false);
  await page.getByRole('button', { name: 'Show all requests' }).click();
  await ready(page);
  await settles(() => focused(page), 'Search requests');
});

test('a row that leaves the view is no longer selected', async (t) => {
  const { page } = await visit(t);
  await ready(page);
  await box(page, 1045).check();
  await box(page, 1042).check();
  await settles(() => page.locator('[data-selected-count]').textContent(), '2 selected');
  await settles(() => page.locator('[data-all]').evaluate((all) => all.indeterminate), true);
  await page.getByRole('radio', { name: 'Unassigned' }).check();
  await settles(() => page.locator('[data-selected-count]').textContent(), '1 selected');
  await page.getByRole('radio', { name: 'All' }).check();
  await settles(() => box(page, 1042).isChecked(), false);
  await page.getByRole('button', { name: 'Clear selection' }).click();
  await settles(() => page.locator('[data-bulk]').isVisible(), false);
});

test('search, filter, select all and take work by keyboard alone', async (t) => {
  const { page, errors } = await visit(t);
  await ready(page);
  const search = page.getByRole('searchbox', { name: 'Search requests' });
  for (let i = 0; i < 30 && !(await search.evaluate((field) => field === document.activeElement)); i += 1) {
    await page.keyboard.press('Tab');
  }
  await page.keyboard.type('plates');
  await settles(() => rows(page).count(), 1);
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Tab');
  // Two arrows from "All" reach "Unassigned".
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await settles(() => rows(page).count(), 2);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await settles(() => page.locator('[data-selected-count]').textContent(), '2 selected');
  await page.keyboard.press('Tab');
  await settles(async () => (await focused(page)).trim(), 'Take selected');
  await page.keyboard.press('Enter');
  await page.locator('[data-done]').filter({ hasText: 'You now hold the 2 selected.' }).waitFor();
  await settles(() => focused(page), 'Search requests');
  // As in the design page, the taken rows stay in view until the filter changes.
  await settles(() => rows(page).count(), 2);
  await settles(() => rows(page).filter({ hasText: 'Omar Nabil' }).count(), 2);
  await page.getByRole('radio', { name: 'All' }).check();
  await page.getByRole('radio', { name: 'Unassigned' }).check();
  await page.getByRole('heading', { name: 'No requests match' }).waitFor();
  assert.deepEqual(errors, []);
});

test('a slow list shows its shape while it loads', async (t) => {
  const { page } = await visit(t, { query: '?mock=slow' });
  await page.locator('[aria-busy=true] .ak-skeleton').first().waitFor();
  await page.getByRole('status').filter({ hasText: 'Loading requests' }).waitFor({ state: 'attached' });
  await ready(page);
  assert.equal(await page.locator('.ak-skeleton').count(), 0);
});

test('a list without requests says so, without search or filters', async (t) => {
  const { page } = await visit(t, { query: '?mock=empty' });
  await page.getByRole('heading', { name: 'No requests yet' }).waitFor();
  assert.equal(await page.getByRole('searchbox').count(), 0);
});

test('a failed read keeps the search, and Reload brings the list', async (t) => {
  const { page } = await visit(t, { query: '?mock=error' });
  const alert = page.getByRole('alert');
  await alert.filter({ hasText: "Couldn't load requests" }).waitFor();
  assert.match(await alert.textContent(), /[0-9a-f]{32}/);
  await page.getByRole('searchbox').fill('plates');
  // The next read succeeds.
  await page.evaluate(() => history.replaceState(null, '', location.pathname));
  await page.getByRole('button', { name: 'Reload' }).click();
  await count(page).filter({ hasText: 'Showing 1 of 6' }).waitFor();
  await settles(() => focused(page), 'Search requests');
});

test('a failed read over a list says so and keeps the list, and Reload brings it up to date', async (t) => {
  const { page } = await visit(t);
  await ready(page);
  await page.evaluate(() => history.replaceState(null, '', '?mock=slow-error'));
  // The language switch reads the list again; this time the read fails.
  await page.locator('.ak-sidebar__foot a').click();
  const alert = page.getByRole('alert');
  await alert.filter({ hasText: 'تعذّر تحديث الطلبات' }).waitFor();
  assert.match(await alert.textContent(), /[0-9a-f]{32}/);
  assert.equal(await rows(page).count(), 6);
  const reload = page.getByRole('button', { name: 'أعد التحميل' });
  await reload.focus();
  await page.keyboard.press('Enter');
  await page.locator('[data-reload][aria-busy=true]').waitFor();
  await page.locator('[data-reload]:not([aria-busy])').waitFor();
  await settles(async () => (await focused(page)).trim(), 'أعد التحميل');
  await page.evaluate(() => history.replaceState(null, '', location.pathname));
  await page.keyboard.press('Enter');
  await settles(() => alert.count(), 0);
  await settles(() => focused(page), 'ابحث في الطلبات');
});

test('a Reload that fails again leaves the keyboard on Reload', async (t) => {
  const { page } = await visit(t, { query: '?mock=slow-error' });
  const reload = page.getByRole('button', { name: 'Reload' });
  await reload.focus();
  await page.keyboard.press('Enter');
  // While the list is on its way the loading shape shows, and the keyboard is still on the page.
  await page.locator('[aria-busy=true] .ak-skeleton').first().waitFor();
  assert.equal(await page.evaluate(() => document.activeElement.tagName), 'MAIN');
  await reload.waitFor();
  await settles(async () => (await focused(page)).trim(), 'Reload');
});

test('a Reload that finds no requests leaves the keyboard on the content', async (t) => {
  const { page } = await visit(t, { query: '?mock=error' });
  const reload = page.getByRole('button', { name: 'Reload' });
  await reload.focus();
  await page.evaluate(() => history.replaceState(null, '', '?mock=empty'));
  await page.keyboard.press('Enter');
  await page.getByRole('heading', { name: 'No requests yet' }).waitFor();
  await settles(() => page.evaluate(() => document.activeElement.tagName), 'MAIN');
});

test('a failed take says so and keeps the selection', async (t) => {
  const { page } = await visit(t, { query: '?mock=take-error' });
  await ready(page);
  await box(page, 1045).check();
  await page.getByRole('button', { name: 'Take selected' }).click();
  await page.getByRole('alert').filter({ hasText: 'The requests were not taken' }).waitFor();
  assert.equal(await box(page, 1045).isChecked(), true);
  await settles(() => rows(page).filter({ hasText: 'Nobody yet' }).count(), 2);
});

test('a second press while a take is on its way does nothing', async (t) => {
  const { page } = await visit(t, { query: '?mock=slow' });
  await ready(page);
  await box(page, 1045).check();
  const take = page.getByRole('button', { name: 'Take selected' });
  await take.click();
  await page.locator('[data-take][aria-busy=true]').waitFor();
  await box(page, 1036).check();
  // Were this press taken, the message would count the second request too.
  await take.click();
  await page.locator('[data-done]').filter({ hasText: 'You now hold the 1 selected.' }).waitFor();
});

test('a selection made while a take is on its way stays', async (t) => {
  const { page } = await visit(t, { query: '?mock=slow' });
  await ready(page);
  await box(page, 1045).check();
  await page.getByRole('button', { name: 'Take selected' }).click();
  await page.locator('[data-take][aria-busy=true]').waitFor();
  await box(page, 1036).check();
  await page.locator('[data-done]').filter({ hasText: 'You now hold the 1 selected.' }).waitFor();
  assert.equal(await box(page, 1036).isChecked(), true);
  assert.equal(await box(page, 1045).isChecked(), false);
  await settles(() => page.locator('[data-selected-count]').textContent(), '1 selected');
  // The bar is still there, so the keyboard is not pulled away from the box that was just ticked.
  assert.equal(await focused(page), 'Select request 1036');
});

test('the skip link moves the focus and keeps the address and the state of the page', async (t) => {
  const { page } = await visit(t, { query: '?from=mail' });
  await ready(page);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'requests-main');
  const search = page.getByRole('searchbox');
  await search.fill('plates');
  const address = page.url();
  await page.locator('.ak-skip-link').focus();
  await page.keyboard.press('Enter');
  // A reload of the page would take a moment to show itself.
  await page.waitForTimeout(700);
  assert.equal(page.url(), address);
  assert.equal(new URL(address).search, '?from=mail');
  assert.equal(await search.inputValue(), 'plates');
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'requests-main');
});

test('without invoker commands the phone menu is still modal, and closing it returns the focus', async (t) => {
  const { page, errors } = await visit(t, { width: 390 });
  await ready(page);
  // The page as an older browser sees it: no commandForElement, the command attributes do nothing, and no
  // `closedby`, which would let the browser close the menu in place of the page.
  await page.evaluate(() => {
    delete HTMLButtonElement.prototype.commandForElement;
    document.querySelector('#requests-menu').removeAttribute('closedby');
    for (const button of document.querySelectorAll('[commandfor]')) {
      button.removeAttribute('commandfor');
      button.removeAttribute('command');
    }
  });
  const menu = page.getByRole('button', { name: 'Menu', exact: true });
  const drawer = page.locator('#requests-menu');
  const close = drawer.getByRole('button', { name: 'Close menu' });
  const search = page.getByRole('searchbox');
  /** Whether the page behind the menu can take the focus. */
  const reachable = () =>
    search.evaluate((field) => {
      const had = document.activeElement;
      field.focus();
      const got = document.activeElement === field;
      had.focus();
      return got;
    });

  await menu.click();
  assert.equal(await drawer.evaluate((dialog) => dialog.matches(':modal')), true, 'the menu is modal');
  assert.equal(await close.evaluate((button) => button === document.activeElement), true);
  assert.equal(await reachable(), false);
  for (let i = 0; i < 12; i += 1) {
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => !!document.activeElement.closest('main')), false, `Tab ${i + 1}`);
  }

  const ways = {
    'the close button': () => close.click(),
    Escape: () => page.keyboard.press('Escape'),
    'a tap beside the panel': () => page.mouse.click(382, 450),
  };
  for (const [way, shut] of Object.entries(ways)) {
    if (!(await drawer.isVisible())) await menu.click();
    await shut();
    await settles(() => drawer.isVisible(), false, way);
    await settles(() => focused(page), 'Menu', way);
    assert.equal(await reachable(), true, way);
  }

  // A wide window has no menu button, so the menu must not stay open and hold the page.
  await menu.click();
  await page.setViewportSize({ width: 1280, height: 900 });
  await settles(() => drawer.isVisible(), false);
  assert.equal(await reachable(), true);
  assert.deepEqual(errors, []);
});

test('no sideways scroll on narrow screens, in either language and in every state', async (t) => {
  for (const language of ['ar', 'en']) {
    for (const query of ['', '?mock=empty', '?mock=error']) {
      const { page } = await visit(t, { query, language, width: 320 });
      await page.locator('[data-count], .ak-state').first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320, `${language} ${query}`);
    }
  }
});
