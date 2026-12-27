// Behaviour cases of the content parts that a fresh review of wave 2 found missing (T2.4): called by behaviour.test.ts.
// The words said aloud are compared as whole texts: a test that only looks for a digit passes on a broken sentence.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

type Check = (id: string, name: string, ok: boolean, detail?: unknown) => void;

export async function contentCases(browser: any, check: Check, DS: string) {
  const css = ['tokens.css', 'components/bundle.css'].map((f) => readFileSync(join(DS, f), 'utf8')).join('');
  const open = async (card: string, width: number, height: number) => { const p = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    await p.goto(`file://${join(DS, 'components', card, 'preview.html')}`); await p.addStyleTag({ content: css }); return p; };
  const settle = (p: any) => p.waitForTimeout(150);

  // notification centre: the exact words, and only new unread rows are announced
  for (const [lang, two, one, none, oneNew, twoNew, title] of [
    ['en', 'Notifications, 2 unread', 'Notifications, 1 unread', 'Notifications', 'New notification: Costs $& more', 'New notifications: 2', 'Costs $& more'],
    ['ar', 'الإشعارات، غير المقروءة: 2', 'الإشعارات، غير المقروءة: 1', 'الإشعارات', 'إشعار جديد: زاد السعر $&', 'إشعارات جديدة: 2', 'زاد السعر $&'],
  ]) {
    const p = await open('NotificationCentre', 1280, 800), root = p.locator(`.pv-panel[lang="${lang}"] [data-ak-variant="bell"]`), bell = root.locator('.ak-bell');
    const name = () => bell.getAttribute('aria-label'), said = () => root.locator('[data-ak-notices-live]').textContent();
    const add = async (ids: string[], where: 'first' | 'last', unread: boolean) => { await root.evaluate((el: HTMLElement, o: any) => {
      el.querySelector('[data-ak-notices-live]')!.textContent = ''; const lists = el.querySelectorAll('.ak-notices__day ul'), list = o.where === 'first' ? lists[0] : lists[lists.length - 1];
      const made = o.ids.map((id: string) => { const row = el.querySelector('.ak-notice')!.cloneNode(true) as HTMLElement; row.dataset.id = id; row.toggleAttribute('data-unread', o.unread); row.querySelector('.ak-notice__title a')!.textContent = o.title; return row; });
      if (o.where === 'first') list.prepend(...made); else list.append(...made); }, { ids, where, unread, title }); await settle(p); return said(); };
    await bell.click(); const names = [await name()]; await root.locator('[data-ak-notice-read]').first().click(); names.push(await name()); await root.locator('[data-ak-notices-read]').click(); names.push(await name());
    check('T2.4', `notifications ${lang}: the bell says its number in a whole sentence`, names.join('|') === [two, one, none].join('|'), names);
    const single = await add(['a1'], 'first', true), counted = await name(), many = await add(['a2', 'a3'], 'first', true);
    check('T2.4', `notifications ${lang}: one new notification is announced with its title, several with their number`, single === oneNew && counted === one && many === twoNew, { single, counted, many });
    const older = await add(['o1', 'o2'], 'last', true), afterOlder = await name(), read = await add(['r1'], 'first', false);
    check('T2.4', `notifications ${lang}: older rows that are loaded below, and rows that are already read, are not announced as new`, older === '' && !!afterOlder?.includes('5') && read === '', { older, afterOlder, read }); await p.close();
  }

  // chat thread: earlier messages loaded above are not new, whoever wrote them, and the reader stays at the same message
  for (const lang of ['en', 'ar']) for (const from of ['them', 'me']) {
    const p = await open('ChatThread', 800, 900), thread = p.locator(`.pv-panel[lang="${lang}"] [data-ak-component="ChatThread"]`), log = thread.locator('.ak-chat__log'), more = thread.locator('[data-ak-new]');
    const put = (way: 'prepend' | 'append', who: string) => log.evaluate((l: HTMLElement, o: any) => { const made = [0, 1, 2].map(() => { const m = document.createElement('div'); m.className = 'ak-msg'; m.dataset.from = o.who;
      m.innerHTML = '<div class="ak-msg__bubble"><p class="ak-msg__text">x<br>x<br>x</p></div>'; return m; }); if (o.way === 'prepend') l.prepend(...made); else l.append(...made); }, { way, who });
    const place = () => log.evaluate((l: HTMLElement) => Math.round(l.querySelector('.ak-msg[id]')!.getBoundingClientRect().top - l.getBoundingClientRect().top));
    await log.evaluate((l: HTMLElement) => { l.style.maxBlockSize = '300px'; l.scrollTop = l.scrollHeight; }); await settle(p); await log.evaluate((l: HTMLElement) => { l.scrollTop = 0; }); await settle(p);
    const before = await place(); await put('prepend', from); await settle(p); const after = await place(), button = await more.isVisible();
    check('T2.4', `chat thread ${lang}: earlier messages of "${from}" loaded above are not counted and do not move the reader`, !button && Math.abs(after - before) <= 2, { before, after, button });
    await put('append', 'them'); await settle(p); const words = await more.textContent(), shown = await more.isVisible(), still = await place();
    check('T2.4', `chat thread ${lang}: after earlier messages of "${from}", new messages below are counted from one`, shown && !!words?.endsWith(': 3') && Math.abs(still - before) <= 2, { shown, words, still }); await p.close();
  }

  // media viewer: loading and error are said, and a retry leaves the focus where the keys work
  for (const [lang, forward, loading, failed] of [['en', 'ArrowRight', 'Loading the picture…', 'The picture did not load. Check the connection.'], ['ar', 'ArrowLeft', 'جارٍ تحميل الصورة…', 'تعذّر تحميل الصورة. تحقق من الاتصال.']]) {
    const p = await open('MediaViewer', 800, 700), panel = p.locator(`.pv-panel[lang="${lang}"]`), dialog = panel.locator('dialog[id]'), said = () => dialog.locator('[data-ak-viewer-live]').textContent({ timeout: 2000 }).catch(() => null);
    const state = (value: string | null) => dialog.locator('.ak-viewer__slide').first().evaluate((s: HTMLElement, v: string | null) => { if (v) s.dataset.state = v; else delete s.dataset.state; }, value);
    const at = () => dialog.evaluate((d: HTMLDialogElement) => ({ slide: [...d.querySelectorAll('.ak-viewer__slide')].findIndex((s) => !(s as HTMLElement).hidden), stage: document.activeElement?.className === 'ak-viewer__stage' }));
    await panel.locator('[data-ak-view]').first().click(); await state('loading'); await settle(p); const first = await said(); await state('error'); await settle(p); const second = await said();
    const retry = dialog.locator('.ak-viewer__slide').first().locator('[data-ak-viewer="retry"]'); await retry.focus(); await p.keyboard.press('Enter'); await state('loading'); await settle(p); const kept = await at(), third = await said();
    await p.keyboard.press(forward); const moved = await at(), quiet = await said(); await p.keyboard.press('Home'); await settle(p); const again = await said();
    check('T2.4', `media viewer ${lang}: loading and error of the picture on show are said, and nothing is said for a picture without a state`, first === loading && second === failed && third === loading && quiet === '' && again === loading, { first, second, third, quiet, again });
    check('T2.4', `media viewer ${lang}: a retry moves the focus to the picture area, and the arrows go on from there`, kept.slide === 0 && kept.stage && moved.slide === 1, { kept, moved });
    await dialog.locator('.ak-viewer__stage').focus(); await p.keyboard.press('Home'); await state('error'); if (await retry.isVisible()) await retry.focus(); await p.keyboard.press(forward); const left = await at(); await p.keyboard.press(forward); const next = await at();
    check('T2.4', `media viewer ${lang}: an arrow pressed on the retry button does not lose the focus`, left.slide === 1 && left.stage && next.slide === 2, { left, next }); await p.close();
  }

  // card rail: where all cards fit, the grid is no tab stop and leaves the keys to the page; in a narrow place it is a rail again
  for (const lang of ['en', 'ar']) {
    const p = await open('CardRail', 1280, 700), track = p.locator(`.pv-panel[lang="${lang}"] [data-ak-variant="grid"] .ak-rail__track`); await settle(p);
    const wide = await track.evaluate((t: HTMLElement) => { const key = (k: string) => { const e = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }); t.dispatchEvent(e); return e.defaultPrevented; };
      return { over: t.scrollWidth - t.clientWidth, stop: t.hasAttribute('tabindex'), taken: ['Home', 'End', 'ArrowLeft', 'ArrowRight'].filter(key) }; });
    await p.setViewportSize({ width: 360, height: 700 }); await settle(p); const narrow = await track.evaluate((t: HTMLElement) => ({ over: t.scrollWidth - t.clientWidth, stop: t.getAttribute('tabindex') }));
    check('T2.4', `card rail ${lang}: a grid in which every card fits is no tab stop and leaves Home, End and the arrows to the page; a narrow one is a rail again`, wide.over <= 2 && !wide.stop && !wide.taken.length && narrow.over > 100 && narrow.stop === '0', { wide, narrow }); await p.close();
  }

  // the menu button of the home page opens its menu with and without invoker commands, and gives the focus back
  for (const lang of ['en', 'ar']) for (const older of [false, true]) {
    const p = await open('TemplateWebHome', 390, 800); if (older) await p.evaluate(() => { for (const b of document.querySelectorAll('[commandfor]')) { b.removeAttribute('commandfor'); b.removeAttribute('command'); } });
    const menu = p.locator(`.pv-panel[lang="${lang}"] .ak-topnav__menu`), drawer = p.locator(`.pv-panel[lang="${lang}"] .ak-drawer`); const closed = await drawer.isHidden();
    await menu.focus(); await p.keyboard.press('Enter'); const shown = await drawer.isVisible(); await p.keyboard.press('Escape'); const back = await menu.evaluate((b: Element) => b === document.activeElement), gone = await drawer.isHidden();
    check('T2.4', `home page ${lang}, 390 px, ${older ? 'without' : 'with'} invoker commands: the menu button opens the menu, Escape closes it and the focus is back`, closed && shown && gone && back, { closed, shown, gone, back }); await p.close();
  }
}
