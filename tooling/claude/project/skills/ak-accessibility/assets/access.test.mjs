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
/** The controls that the page must have. Tab reaches each one, and each shows where the focus is. */
const CONTROLS = ['input[name=language]:checked', '#label', 'button[type=submit]'];
/** The four themes of the page, as the settings of the system choose them. */
const THEMES = {
  light: {},
  dark: { colorScheme: 'dark' },
  hc: { contrast: 'more' },
  'hc-dark': { colorScheme: 'dark', contrast: 'more' },
};
/** Product names and terms that may stand in Latin letters on the Arabic page. */
const NAMES = [];
/** The longest fade of colour or opacity that may run under reduced motion, in milliseconds. */
const FADE_MS = 120;
/**
 * A focus is taken as shown when at least FOCUS_PIXELS pixels around the control differ by more than FOCUS_STEP (of
 * 255) in one channel. A ring of 1 px around the smallest control here has about 190 pixels; a ring in the colour of
 * the background differs by almost nothing. A faint ring can still pass: the eye decides.
 */
const FOCUS_STEP = 40;
const FOCUS_PIXELS = 100;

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

/** How many pixels of two pictures of the same size differ by more than FOCUS_STEP. */
const changed = (page, before, after) =>
  page.evaluate(
    async ([one, two, step]) => {
      const pixels = async (data) => {
        const image = new Image();
        image.src = `data:image/png;base64,${data}`;
        await image.decode();
        const canvas = new OffscreenCanvas(image.width, image.height);
        const context = canvas.getContext('2d');
        context.drawImage(image, 0, 0);
        return context.getImageData(0, 0, image.width, image.height).data;
      };
      const [a, b] = [await pixels(one), await pixels(two)];
      let count = 0;
      for (let i = 0; i < a.length; i += 4) {
        if ([0, 1, 2].some((channel) => Math.abs(a[i + channel] - b[i + channel]) > step)) count += 1;
      }
      return count;
    },
    [before.toString('base64'), after.toString('base64'), FOCUS_STEP],
  );

/**
 * Tab from the start to the end. Every control of CONTROLS must be reached, and the picture around it must change
 * clearly when it has the focus. A changed picture is only a hint: that the focus is clear is also looked at by hand.
 */
async function walk(page) {
  await page.evaluate(() => document.activeElement?.blur());
  const boxes = [];
  for (const control of CONTROLS) {
    assert.equal(await page.locator(control).count(), 1, `one ${control} is on the page`);
    // The ring of a field stands on its frame, that of a choice on its label.
    const clip = await page.locator(control).evaluate((element) => {
      const box = (element.closest('.ak-control, label') ?? element).getBoundingClientRect();
      return { x: box.x + window.scrollX - 6, y: box.y + window.scrollY - 6, width: box.width + 12, height: box.height + 12 };
    });
    const picture = () => page.screenshot({ clip, fullPage: true, animations: 'disabled', caret: 'hide' });
    boxes.push({ control, picture, unfocused: await picture() });
  }
  const reached = new Set();
  for (let press = 0; press < 40; press += 1) {
    await page.keyboard.press('Tab');
    const at = await page.evaluate((controls) => {
      const element = document.activeElement;
      if (!element || element === document.body) return null;
      return { control: controls.find((control) => element.matches(control)) ?? null };
    }, CONTROLS);
    if (at === null) {
      assert.deepEqual(CONTROLS.filter((control) => !reached.has(control)), [], 'controls that Tab does not reach');
      return reached;
    }
    const box = boxes.find((one) => one.control === at.control);
    if (!box) continue;
    const count = await changed(page, box.unfocused, await box.picture());
    assert.ok(count >= FOCUS_PIXELS, `no visible focus on ${at.control}: ${count} pixels changed`);
    reached.add(at.control);
  }
  assert.fail('the focus never leaves the page: a trap, or more than 40 stops');
}

/** A control that a pointer can use and that Tab never reaches. */
const unreachable = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]')]
      .filter((e) => !e.disabled && e.type !== 'hidden' && e.getClientRects().length && !e.closest('[inert]'))
      .filter((e) => e.tabIndex < 0 && e.type !== 'radio' && !e.matches('main, h1, h2, [role=region]'))
      .map((e) => e.outerHTML.slice(0, 80)),
  );

/**
 * Passages whose letters do not fit the language that is declared for them: the nearest `lang` counts.
 * On Arabic text, a text in Latin letters alone or two Latin words in a row; elsewhere, any Arabic letter.
 */
const strangers = (page) =>
  page.evaluate((names) => {
    const arabic = /\p{Script=Arabic}/u;
    const latin = /\p{Script=Latin}/u;
    const phrase = /\p{Script=Latin}{2,}[\p{P}\s]+\p{Script=Latin}{2,}/u;
    const wrong = (element, raw) => {
      const text = names.reduce((rest, name) => rest.replaceAll(name, ''), raw);
      const lang = element.closest('[lang]')?.getAttribute('lang') ?? '';
      if (!lang.startsWith('ar')) return arabic.test(text);
      return (latin.test(text) && !arabic.test(text)) || phrase.test(text);
    };
    const found = [];
    for (const element of document.querySelectorAll('[aria-label], [alt], [title], [placeholder], [aria-description]')) {
      for (const name of ['aria-label', 'alt', 'title', 'placeholder', 'aria-description']) {
        const text = element.getAttribute(name);
        if (text && wrong(element, text)) found.push(`${name}="${text}"`);
      }
    }
    if (wrong(document.documentElement, document.title)) found.push(`title: ${document.title}`);
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const element = node.parentElement;
      // bdi and dir="auto" hold values: names that people typed, IDs and codes. Their language is not known, so a
      // forgotten translation inside one of them is not seen.
      if (element.closest('script, style, noscript, bdi, [dir=auto]')) continue;
      if (wrong(element, node.textContent)) found.push(node.textContent.trim());
    }
    return found;
  }, NAMES);

/** Notes every movement of each frame, until the page is closed: what runs is kept in `window.moved`. */
const watch = (page) =>
  page.evaluate((fadeMs) => {
    const fades = /color$|^opacity$/;
    const moved = new Set();
    window.moved = moved;
    const look = () => {
      for (const animation of document.getAnimations()) {
        if (animation.playState !== 'running') continue;
        const property = animation.transitionProperty;
        const time = animation.effect.getComputedTiming().duration;
        if (property && fades.test(property) && time <= fadeMs) continue;
        moved.add(`${animation.animationName ?? property ?? 'script animation'} ${time} ms`);
      }
      requestAnimationFrame(look);
    };
    look();
  }, FADE_MS);

const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const language of LANGUAGES) {
  for (const state of Object.keys(STATES)) {
    for (const [theme, options] of Object.entries(THEMES)) {
      test(`${language}, ${state}, ${theme}: axe finds nothing`, async (t) => {
        const page = await visit(t, language, state, options);
        await page.locator(`html[data-theme="${theme}"]`).waitFor();
        await axe(page);
      });
    }
  }

  test(`${language}: Tab reaches each control and the focus is seen, also in forced colours`, async (t) => {
    for (const forcedColors of ['none', 'active']) {
      const page = await visit(t, language, 'items', { forcedColors });
      await walk(page).catch((error) => assert.fail(`forced colours ${forcedColors}: ${error.message}`));
      assert.deepEqual(await unreachable(page), [], 'controls taken out of the Tab order');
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

  for (const [outcome, sent, shown] of [
    ['a failure', () => ({ status: 502, body: '' }), '[role=alert]'],
    ['a success', () => ({ status: 201, json: item('one') }), '.ak-list__item'],
  ]) {
  test(`${language}: with reduced motion nothing moves from the press to after ${outcome}`, async (t) => {
    let saved = false;
    const page = await visit(t, language, 'empty', { reducedMotion: 'reduce' });
    let answer;
    const held = new Promise((resolve) => {
      answer = resolve;
    });
    await page.route('**/api/v1/pings', async (route) => {
      if (route.request().method() !== 'POST') return route.fulfill({ json: { items: saved ? [item('one')] : [] } });
      await held;
      saved = sent().status === 201;
      return route.fulfill(sent());
    });
    await page.fill('#label', 'one');
    await watch(page);
    await page.click('button[type=submit]');
    await page.locator('.ak-spinner').waitFor();
    await sleep(2000);
    answer();
    await page.locator(shown).waitFor();
    await sleep(1000);
    assert.deepEqual(await page.evaluate(() => [...window.moved]), []);
  });
  }

  for (const state of Object.keys(STATES)) {
    test(`${language}, ${state}: the title is set and each passage fits its declared language`, async (t) => {
      const page = await visit(t, language, state);
      assert.ok((await page.title()).trim());
      assert.equal(await page.locator('html').getAttribute('dir'), language === 'ar' ? 'rtl' : 'ltr');
      assert.deepEqual(await strangers(page), []);
    });
  }
}
