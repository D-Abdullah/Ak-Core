// Accessibility of the first page of the starter in a real browser: axe, keyboard, narrow and large text, forced
// colours, reduced motion and the language of parts, in Arabic and English. The API is answered by the test.
// A green run is a part of the check only: what a person has to hear and judge is in the skill ak-accessibility.
// Run: see the skill ak-accessibility, "The check that runs".
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import process from 'node:process';
import { after, before, test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import { chromium } from 'playwright';

const BASE = process.env.PAGE_URL ?? 'http://web.test:8080';
const AXE = process.env.AXE ?? '/opt/axe.min.js';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const TRACE = '531759d57ab17475df1a8449ee274a19';
const LANGUAGES = ['ar', 'en'];
/** 80 characters without a space, the longest and hardest name that the sample takes. */
const LONG = 'x'.repeat(80);

let browser;
before(async () => {
  assert.ok(existsSync(AXE), `axe is not at ${AXE}: not run`);
  browser = await chromium.launch();
});
after(() => browser?.close());

const item = (label, status = 'done') => ({
  id: '01900000-0000-7000-8000-00000000000a',
  label,
  status,
  traceId: TRACE,
  createdAt: new Date().toISOString(),
  processedAt: status === 'pending' ? null : new Date().toISOString(),
});

/** The states of the page. `list` answers the read; `act` brings the page further. */
const STATES = {
  empty: { list: () => ({ json: { items: [] } }), ready: '.ak-empty' },
  items: { list: () => ({ json: { items: [item(LONG)] } }), ready: '.ak-list__item' },
  'failed read': { list: () => ({ status: 502, body: '' }), ready: '[role=alert]' },
  'refused name': {
    list: () => ({ json: { items: [] } }),
    ready: '.ak-empty',
    act: async (page) => {
      await page.route('**/api/v1/pings', (route) =>
        route.request().method() === 'POST'
          ? route.fulfill({
              status: 400,
              contentType: 'application/problem+json',
              body: JSON.stringify({ type: 'about:blank', title: 'Bad request', status: 400, code: 'REQUEST_INVALID', traceId: TRACE }),
            })
          : route.fulfill({ json: { items: [] } }),
      );
      await page.click('button[type=submit]');
      await page.locator('[aria-invalid=true]').waitFor();
    },
  },
};

/** A visit of its own in one language, on one state. */
async function visit(t, language, state, options) {
  const context = await browser.newContext(options);
  t.after(() => context.close());
  const page = await context.newPage();
  page.setDefaultTimeout(10_000);
  await page.addInitScript((value) => localStorage.setItem('language', value), language);
  await page.route('**/api/v1/pings', (route) => route.fulfill(STATES[state].list()));
  await page.route('**/api/v1/client-logs', (route) => route.fulfill({ status: 204 }));
  await page.goto(BASE);
  await page.locator(`html[lang="${language}"]`).waitFor();
  await page.locator(STATES[state].ready).first().waitFor();
  await STATES[state].act?.(page);
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function axe(page) {
  await page.addScriptTag({ path: AXE });
  const result = await page.evaluate((tags) => window.axe.run(document, { runOnly: { type: 'tag', values: tags } }), TAGS);
  assert.ok(result.passes.length > 0, 'axe checked nothing');
  const found = result.violations.map((rule) => `${rule.id}: ${rule.nodes.map((node) => node.target.join(' ')).join(', ')}`);
  assert.deepEqual(found, []);
}

/** Tab from the start to the end. Each stop must change the picture: a focus that nobody sees fails. */
async function walk(page) {
  const picture = () => page.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide' });
  await page.evaluate(() => document.activeElement?.blur());
  const unfocused = await picture();
  const stops = [];
  for (let press = 0; press < 40; press += 1) {
    await page.keyboard.press('Tab');
    const stop = await page.evaluate(() => {
      const element = document.activeElement;
      if (!element || element === document.body) return null;
      return `${element.tagName.toLowerCase()} ${element.id || element.getAttribute('type') || element.textContent.trim().slice(0, 30)}`;
    });
    if (stop === null) return stops;
    assert.ok(!unfocused.equals(await picture()), `no visible focus on: ${stop}`);
    stops.push(stop);
  }
  assert.fail(`the focus never leaves the page, a trap or too many stops: ${stops.slice(-6).join(' | ')}`);
}

/** Every control that a pointer can use and that is not reached by Tab. A radio group counts once. */
const controls = (page) =>
  page.evaluate(() => {
    const all = [...document.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])')];
    const seen = all.filter((e) => !e.disabled && e.type !== 'hidden' && e.getClientRects().length && !e.closest('[inert]'));
    const groups = new Set(seen.filter((e) => e.type === 'radio').map((e) => e.name));
    return seen.filter((e) => e.type !== 'radio').length + groups.size;
  });

/** Text that a person hears or reads in the other language and that no `lang` says so. */
const strangers = (page, language) =>
  page.evaluate((own) => {
    const arabic = /\p{Script=Arabic}/u;
    const latin = /\p{Script=Latin}/u;
    const other = (text) => (own === 'en' ? arabic.test(text) : latin.test(text) && !arabic.test(text));
    const marked = (element) => element.closest('[lang]') !== document.documentElement;
    const found = [];
    for (const element of document.querySelectorAll('[aria-label], [alt], [title], [placeholder], [aria-description]')) {
      for (const name of ['aria-label', 'alt', 'title', 'placeholder', 'aria-description']) {
        const text = element.getAttribute(name);
        if (text && other(text) && !marked(element)) found.push(`${name}="${text}"`);
      }
    }
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const element = node.parentElement;
      // bdi holds values: names that people typed, IDs and codes. Their language is not known.
      if (element.closest('script, style, noscript, bdi') || marked(element)) continue;
      if (other(node.textContent)) found.push(node.textContent.trim());
    }
    return found;
  }, language);

const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const language of LANGUAGES) {
  for (const state of Object.keys(STATES)) {
    test(`${language}, ${state}: axe finds nothing`, async (t) => {
      await axe(await visit(t, language, state));
    });
  }

  test(`${language}: axe finds nothing in the dark and high contrast themes`, async (t) => {
    for (const options of [{ colorScheme: 'dark' }, { contrast: 'more' }, { colorScheme: 'dark', contrast: 'more' }]) {
      await axe(await visit(t, language, 'items', options));
    }
  });

  test(`${language}: every control is reached by Tab and the focus is seen, also in forced colours`, async (t) => {
    for (const forcedColors of ['none', 'active']) {
      const page = await visit(t, language, 'items', { forcedColors });
      const stops = await walk(page);
      assert.equal(stops.length, await controls(page), `stops: ${stops.join(' | ')}`);
    }
  });

  test(`${language}: a refused name keeps the focus on its field, which carries the message`, async (t) => {
    const page = await visit(t, language, 'refused name');
    await page.locator('#label:focus').waitFor();
    const id = await page.locator('#label').getAttribute('aria-describedby');
    assert.ok((await page.locator(`#${id}`).textContent()).includes(TRACE));
  });

  test(`${language}: nothing scrolls sideways when narrow, with large text or with wide spacing`, async (t) => {
    // Each on a page of its own: reflow at 320 px, text at 200 percent, and the text spacing of the standard.
    const spacing =
      '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-block-end: 2em !important; }';
    for (const [width, content] of [
      [320, ''],
      [640, 'html { font-size: 200%; }'],
      [320, spacing],
    ]) {
      const page = await visit(t, language, 'items', { viewport: { width, height: 720 } });
      if (content) await page.addStyleTag({ content });
      assert.equal(await overflow(page), 0, `${width} px ${content.slice(0, 24)}`);
    }
  });

  test(`${language}: with reduced motion nothing moves, also while a check is sent`, async (t) => {
    const page = await visit(t, language, 'empty', { reducedMotion: 'reduce' });
    await page.route('**/api/v1/pings', async (route) => {
      await sleep(3000);
      await route.fulfill({ status: 502, body: '' });
    });
    await page.fill('#label', 'one');
    await page.click('button[type=submit]');
    await page.locator('.ak-spinner').waitFor();
    // Short fades of colour are allowed; everything else that runs counts as movement.
    const moving = await page.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => a.playState === 'running' && !/color$|^opacity$|^box-shadow$/.test(a.transitionProperty ?? ''))
        .map((a) => a.animationName ?? a.transitionProperty ?? 'script animation'),
    );
    assert.deepEqual(moving, []);
  });

  test(`${language}: the title is set and text in the other language says so`, async (t) => {
    const page = await visit(t, language, 'items');
    assert.ok((await page.title()).trim());
    assert.equal(await page.locator('html').getAttribute('dir'), language === 'ar' ? 'rtl' : 'ltr');
    assert.deepEqual(await strangers(page, language), []);
  });
}
