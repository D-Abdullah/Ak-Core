// AK Default — behaviour cases for the chart adapter (exports/charts): the size of the script, the colours in every mode, the direction of the axes,
// the keyboard, motion, patterns, a strict content security policy and the SVG for a server. behaviour.test.ts runs them.
// It does not judge how a chart looks: the ChartKit card and its pictures do that.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const QA = dirname(fileURLToPath(import.meta.url));
/** ADR-0024: everything that loads for charts, compressed. Only the owner raises it. */
export const CHART_SCRIPT_LIMIT = 200_000;

type Check = (id: string, what: string, ok: boolean, got?: unknown) => void;

/** Bundles the adapter of a design system folder the way a product would, and says how big it is compressed. */
export function chartBundle(ds: string, format: 'iife' | 'esm' = 'iife') {
  const { buildSync } = createRequire(import.meta.url)('esbuild');
  const out = buildSync({ entryPoints: [join(ds, 'exports/charts/ak-charts.js')], bundle: true, minify: true, format, globalName: format === 'iife' ? 'AKCharts' : undefined,
    write: false, nodePaths: [join(QA, 'node_modules')], define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'silent' });
  const code: string = out.outputFiles[0].text;
  return { code, gzip: gzipSync(code).length };
}

export async function chartCases(browser: any, check: Check, ds: string) {
  const read = (f: string) => readFileSync(join(ds, f), 'utf8');
  const { code, gzip } = chartBundle(ds);
  console.log(`     chart script: ${code.length} bytes minified, ${gzip} bytes gzip, limit ${CHART_SCRIPT_LIMIT}`);
  check('T2.3', `the chart script is at most ${CHART_SCRIPT_LIMIT} bytes compressed`, gzip <= CHART_SCRIPT_LIMIT, gzip);

  const figures = [...read('components/ChartKit/preview.html').matchAll(/<figure class="ak-chart" data-ak-chart="[a-z]+"[\s\S]*?<\/figure>/g)].map((m) => m[0]);
  const english = figures.slice(figures.length / 2), arabic = figures.slice(0, figures.length / 2);
  check('T2.3', 'the card has the five chart types in Arabic and in English', figures.length === 10, figures.length);

  // ADR-0024, rule 6: a chart that is drawn by hand also starts at the right in Arabic and at the left in English. The Arabic marks must be the mirror of the English ones.
  for (const [card, chart, marks, first] of [['KpiStat', '.ak-spark', 'path, circle', '0-100'], ['TemplateWebHome', '.ak-chart__plot', '.bar', '13']]) {
    const p = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    await p.goto(`file://${join(ds, 'components', card, 'preview.html')}`);
    // how far each mark is from the start of the chart, in percent of its width; for a line: its first and its last point
    const places = (lang: string) => p.locator(`.pv-panel[lang="${lang}"] ${chart}`).first().evaluate((svg: Element, a: any) => {
      const box = svg.getBoundingClientRect(), from = (x: number) => Math.round(100 * (a.lang === 'ar' ? box.right - x : x - box.left) / box.width);
      return [...svg.querySelectorAll(a.marks)].map((m: any) => {
        if (m.tagName !== 'path') { const r = m.getBoundingClientRect(); return from((r.left + r.right) / 2); }
        const at = (n: number) => from(m.getPointAtLength(n).matrixTransform(m.getScreenCTM()).x);
        return `${at(0)}-${at(m.getTotalLength())}`;
      }).join(' ');
    }, { marks, lang });
    const en = await places('en'), ar = await places('ar');
    check('T2.3', `${card}: the hand-drawn chart starts at the right in Arabic and at the left in English`, en === ar && en.startsWith(first), { en, ar });
    await p.close();
  }

  // The policy of a strict site: scripts and styles only with the nonce of this page, nothing from anywhere else.
  const styles = `${read('tokens.css')}\n${read('exports/ak-components.css')}\n${['demo-aubergine', 'demo-forest'].map((b) => read(`exports/brands/${b}.css`)).join('\n')}`;
  const open = async (lang: 'ar' | 'en', media: Record<string, string> = {}, list = lang === 'ar' ? arabic : english) => {
    const p = await browser.newPage({ viewport: { width: 1000, height: 800 } });
    await p.emulateMedia({ reducedMotion: 'reduce', ...media });
    await p.addInitScript(() => { (window as any).violations = []; document.addEventListener('securitypolicyviolation', (e) => (window as any).violations.push(`${e.violatedDirective} ${e.sample}`)); });
    const html = `<!doctype html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}" data-theme="light"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-ak'; style-src 'nonce-ak'"><style nonce="ak">${styles}</style></head><body>${list.join('')}<script nonce="ak">${code}</script><script nonce="ak">window.charts = [...document.querySelectorAll('figure[data-ak-chart]')].map((f) => AKCharts.mountChart(f));</script></body></html>`;
    await p.route('http://charts.test/', (r: any) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: html }));
    const errors: string[] = []; p.on('pageerror', (e: Error) => errors.push(e.message));
    const logged: string[] = []; p.on('console', (m: any) => { if (m.type() === 'error') logged.push(m.text()); });
    await p.goto('http://charts.test/');
    await p.waitForTimeout(150);
    return { p, errors, logged };
  };
  const settle = (p: any) => p.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 80)))));

  for (const lang of ['en', 'ar'] as const) {
    const { p, errors } = await open(lang);
    const parts = await p.evaluate(() => [...document.querySelectorAll<HTMLElement>('figure[data-ak-chart]')].map((f) => ({
      type: f.dataset.akChart, svg: !!f.querySelector('.ak-chart__canvas svg'), title: !!f.querySelector('figcaption')?.textContent?.trim(),
      summary: !!f.querySelector('.ak-chart__summary')?.textContent?.trim(), rows: f.querySelectorAll('.ak-chart__data tbody tr').length,
      still: [...f.querySelectorAll<SVGElement>(':scope > svg')].filter((s) => getComputedStyle(s).display !== 'none').length,
      name: f.querySelector('.ak-chart__canvas')?.getAttribute('aria-labelledby') === f.querySelector('figcaption')?.id,
    })));
    check('T2.3', `${lang}: every chart is drawn, with its title, sentence and table, and the still drawing is hidden`,
      parts.length === 5 && parts.every((x: any) => x.svg && x.title && x.summary && x.rows >= 3 && x.still === 0 && x.name), parts);

    // Colours: the first series must be painted with the token of the mode that is showing, also after the mode changes on the open page.
    const wrong: unknown[] = [], seen = new Set<string>();
    for (const brand of ['', 'demo-aubergine', 'demo-forest']) for (const mode of ['light', 'dark', 'hc', 'hc-dark']) {
      await p.evaluate(([m, b]: string[]) => { const r = document.documentElement; r.setAttribute('data-theme', m); if (b) r.setAttribute('data-ak-brand', b); else r.removeAttribute('data-ak-brand'); }, [mode, brand]);
      await settle(p);
      const got = await p.evaluate(() => {
        const probe = document.createElement('i'); document.body.append(probe); probe.style.color = 'var(--color-dataviz-cat-1)';
        const token = getComputedStyle(probe).color; probe.remove();
        const painted = (window as any).charts.map((c: any) => {
          const paints = [...c.instance.getDom().querySelectorAll('path')].flatMap((e: any) => [e.getAttribute('fill'), e.getAttribute('stroke')]);
          return { token: paints.includes(c.instance.getOption().color[0]), option: c.instance.getOption().color[0], decal: c.instance.getOption().aria[0]?.decal?.show ?? c.instance.getOption().aria.decal.show };
        });
        return { token, painted };
      });
      seen.add(got.token);
      // A chart with patterns paints its areas with the pattern, so there the colour in the option is what counts.
      const bad = got.painted.filter((x: any) => x.option !== got.token || (!x.decal && !x.token) || x.decal !== mode.startsWith('hc'));
      if (bad.length) wrong.push({ brand, mode, token: got.token, bad });
    }
    check('T2.3', `${lang}: in four modes and both demo themes the charts take the colour tokens, with patterns in high contrast only`, !wrong.length && seen.size >= 2, { wrong: wrong.slice(0, 3), colours: seen.size });
    await p.evaluate(() => { document.documentElement.setAttribute('data-theme', 'light'); document.documentElement.removeAttribute('data-ak-brand'); });
    await settle(p);

    const axes = await p.evaluate(() => (window as any).charts.slice(0, 2).map((c: any) => {
      const n = c.instance.getOption().xAxis[0].data.length, at = (i: number) => c.instance.convertToPixel({ xAxisIndex: 0 }, i);
      const values = [...c.instance.getDom().querySelectorAll('text')].filter((t: any) => /^[\d.,]+$/.test(t.textContent)).map((t: any) => t.getBoundingClientRect().x - c.instance.getDom().getBoundingClientRect().x);
      return { first: at(0), last: at(n - 1), values, width: c.instance.getWidth(), axisShown: c.instance.getOption().yAxis[0].show };
    }));
    check('T2.3', `${lang}: the categories run ${lang === 'ar' ? 'from right to left' : 'from left to right'} and the value axis stands at the start`,
      axes.every((a: any) => (lang === 'ar' ? a.first > a.last : a.first < a.last)) && axes[1].axisShown && axes[1].values.length > 2 && axes[1].values.every((x: number) => (lang === 'ar' ? x > axes[1].width / 2 : x < axes[1].width / 2)), axes);

    // The names beside the lines are read on a fresh drawing: once a tooltip has been open, its text could satisfy the check on its own.
    const beside = await p.evaluate(() => [...(window as any).charts[1].instance.getDom().querySelectorAll('text')].map((t: any) => t.textContent));
    const names = await p.locator('figure[data-ak-chart="line"] .ak-chart__data thead th').evaluateAll((h: HTMLElement[]) => h.slice(1).map((e) => e.textContent!.trim()));
    check('T2.3', `${lang}: every line is named beside it, not by the legend alone`, names.length === 2 && names.every((n: string) => beside.includes(n)), { names, beside });

    // Keyboard: forward is the way the chart runs; the value is said in a status, and the second series is one key down.
    const forward = lang === 'ar' ? 'ArrowLeft' : 'ArrowRight';
    const line = p.locator('figure[data-ak-chart="line"]'), status = () => line.locator('[role="status"]').textContent();
    const rows = await line.locator('.ak-chart__data tbody tr').evaluateAll((r: HTMLTableRowElement[]) => r.map((x) => [...x.cells].map((c) => c.textContent!.trim())));
    await line.locator('.ak-chart__canvas').focus();
    const ring = await line.locator('.ak-chart__canvas').evaluate((e: HTMLElement) => getComputedStyle(e).outlineStyle);
    await p.keyboard.press(forward); const one = await status();
    await p.keyboard.press(forward); const two = await status();
    await p.keyboard.press('ArrowDown'); const down = await status();
    await p.keyboard.press('End'); const end = await status();
    await p.keyboard.press('Escape'); const gone = await status();
    check('T2.3', `${lang}: the arrow keys read the values, with a visible focus`, ring !== 'none' && one!.startsWith(rows[0][0]) && two!.startsWith(rows[1][0]) && down !== two && down!.startsWith(rows[1][0]) && end!.startsWith(rows.at(-1)![0]) && end!.includes('1.10') && gone === '', { ring, one, two, down, end, gone });

    const calm = await p.evaluate(() => (window as any).charts.map((c: any) => c.instance.getOption().animation));
    check('T2.3', `${lang}: no animation under reduced motion`, calm.every((x: boolean) => x === false), calm);

    await p.setViewportSize({ width: 320, height: 800 }); await settle(p);
    const narrow = await p.evaluate(() => ({ page: document.documentElement.scrollWidth, charts: (window as any).charts.map((c: any) => c.instance.getWidth()) }));
    check('T2.3', `${lang}: the charts follow a 320 px column without a sideways scroll`, narrow.page <= 320 && narrow.charts.every((w: number) => w <= 320), narrow);

    const violations = await p.evaluate(() => (window as any).violations);
    check('T2.3', `${lang}: no violation of a strict content security policy and no script error`, !violations.length && !errors.length, { violations: violations.slice(0, 4), errors });
    await p.close();
  }

  { const { p, errors } = await open('en', { reducedMotion: 'no-preference' });
    const moving = await p.evaluate(() => (window as any).charts.map((c: any) => c.instance.getOption().animation));
    const after = await p.evaluate(async () => { const c = (window as any).charts[0];
      c.update({ type: 'bar', title: 'Requests in April', summary: 'No requests in April yet.', categories: [], series: [] });
      const f = c.instance.getDom().closest('figure');
      const empty = { note: getComputedStyle(f.querySelector('.ak-chart__empty')).display, plot: getComputedStyle(c.instance.getDom()).display, title: f.querySelector('figcaption').textContent };
      c.destroy();
      return { ...empty, left: f.querySelectorAll('.ak-chart__canvas').length, still: getComputedStyle(f.querySelector(':scope > svg')).display }; });
    check('T2.3', 'with motion allowed the first drawing moves; new empty data shows the empty state; destroy() gives the still drawing back',
      moving.every((x: boolean) => x) && after.note !== 'none' && after.plot === 'none' && after.title === 'Requests in April' && after.left === 0 && after.still !== 'none' && !errors.length, { moving, after, errors });
    await p.close(); }

  await tableCases(open, check, settle);

  // The SVG for a server: token references, so it takes the colours of the page that shows it without any script.
  const server = await import(`data:text/javascript;base64,${Buffer.from(chartBundle(ds, 'esm').code).toString('base64')}`);
  const svg: string = server.renderChartSVG({ type: 'bar', title: 'Requests', summary: 'March is the busiest.', categories: ['Feb', 'Mar'], series: [{ name: 'Requests', values: [2, 5] }] }, { width: 320, height: 200 });
  const p = await browser.newPage(); await p.setContent(`<!doctype html><html data-theme="dark"><head><style>${styles}</style></head><body>${svg}<i style="color: var(--color-dataviz-cat-1)">x</i></body></html>`);
  const painted = await p.evaluate(() => ({ token: getComputedStyle(document.querySelector('i')!).color, bars: [...document.querySelectorAll('svg path')].map((e) => getComputedStyle(e).fill) }));
  check('T2.3', 'the server SVG is painted with the tokens of the page, without script', svg.startsWith('<svg') && svg.includes('var(--color-dataviz-cat-1)') && painted.bars.includes(painted.token), painted);
  await p.close();
}

/** A figure as a product writes it: the chart is read from its table. A row is the text of its heading and cells. */
const figure = (type: string, id: string, head: string[], rows: string[][]) => `<figure class="ak-chart" data-ak-chart="${type}" id="${id}"><figcaption class="heading-sm">${id}</figcaption><p class="ak-chart__summary">${id}.</p><details class="ak-chart__data"><summary>Table</summary><table class="ak-table"><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></details></figure>`;

// What a table may hold, what the chart makes of it, and what it writes into the drawing and the tooltip.
async function tableCases(open: any, check: Check, settle: (p: any) => Promise<unknown>) {
  const read: [string, number | null][] = [['\u221240', -40], ['-40', -40], ['\u200f\u200e-5.00 \u200f\u0631.\u0633.\u200f', -5], ['\u061c\u2212\u0664\u0660', -40], ['\u0661\u0662\u066b\u0665', 12.5], ['\u06f1\u06f2\u06f3', 123], ['\u0661\u066c\u0662\u0663\u0664', 1234],
    ['1,234,567.50', 1234567.5], ['1 234', 1234], ['12\u00a0500', 12500], ['\u00a481,000.00', 81000], ['\u200f81,000.00 \u00a4', 81000], ['12%', 12], ['\u0661\u0662\u066a', 12], ['US$ 5', 5], ['SAR \u22127', -7], ['+12', 12], ['0.004', 0.004],
    ['<b>40</b>', 40], ['40 <span>EGP</span>', 40], ['<!-- total -->40<!-- --> %', 40], ['<span>\u2212</span>40', -40], ['\n  <b>\u0661\u0662</b>\n', 12],
    ['\u2014', null], ['-', null], ['\u2212', null], ['', null]];
  const refused = ['12,50', '1.2.3', '12\u060c5', '1e3', '0,500', '1,25', '1.250,00', 'n/a', '12 items', '5 MIO', '40-', '--5', '-\u00a4-5', '1,234 567', '(40)', '<0.01', '12345678901234567', '1\u200f000', 'SAR', '5 % \u00a4', 'NaN', 'Infinity', '0x10',
    // Digits in more than one text node are more than one number, also when only a comment stands between them.
    '40<sup>1</sup>', '\u0664\u0660<sup>\u0661</sup>', '12<br>500', '<del>10</del>120', '45<span class="ak-sr-only">3</span>', '40<!-- -->1', '1<b>,</b>234', '12 <i>500</i>', '<b>1</b>.5', '<p>4</p><p>0</p>'];
  const { p } = await open('en', {}, []);
  const got = await p.evaluate(([cells, html]: [string[], string]) => cells.map((text) => {
    const box = document.createElement('div'); box.innerHTML = html;
    box.querySelector('td')!.innerHTML = text;
    const spec = (window as any).AKCharts.readSpec(box.firstElementChild);
    return { text, value: spec.series[0].values[0], refused: !!spec.problems?.length };
  }), [[...read.map((r) => r[0]), ...refused], figure('bar', 'one', ['Month', 'Total'], [['May', '0']])]);
  const misread = read.map(([, want], i) => ({ want, ...got[i] })).filter((x) => x.value !== x.want || x.refused);
  check('T2.3', 'a table is read: minus signs, direction marks, Arabic and Persian digits and separators, a currency or percent sign, a dash for no value', !misread.length, misread);
  const guessed = got.slice(read.length).filter((x: any) => !x.refused || x.value !== null);
  check('T2.3', 'a cell that cannot be read for certain is refused, never turned into a number or into "no data"', !guessed.length, guessed);
  await p.close();

  // BL-013 and BL-014: a form control without data-value is not "no value"; a torn minus sign and a hidden or deleted number are not read
  {
    const { p } = await open('en', {}, []);
    const shell = figure('bar', 'one', ['Month', 'Total'], [['May', '0']]);
    const ask = (cells: string[], value?: string) => p.evaluate(([cells, html, value]: [string[], string, string | null]) => cells.map((text) => {
      const box = document.createElement('div'); box.innerHTML = html;
      const cell = box.querySelector('td')!; cell.innerHTML = text; if (value !== null) cell.dataset.value = value;
      const spec = (window as any).AKCharts.readSpec(box.firstElementChild);
      return { text, value: spec.series[0].values[0], refused: !!spec.problems?.length };
    }), [cells, shell, value ?? null]);
    const controls = ['<input value="40">', '<input type="text">', '<input type="number" value="40">', '<input type="range" value="40">', '40<input value="50">', '<select><option>40</option></select>', '<select><option>1</option><option selected>2</option></select>',
      '<textarea>40</textarea>', '<input type="checkbox" checked>', '<input type="radio">', '<span><meter value="0.4"></meter></span>', '<progress value="40" max="100">40%</progress>'];
    const torn = ['-<br>40', '\u2212<br>\u0664\u0660', '+<br/>5', '-<hr>40', '<div>-</div>40', '<p>\u2212</p><p>40</p>', '<span>\u2212</span><br>40', '-SAR<br>7',
      '<del>40</del>', '<s>40</s>', '<strike>40</strike>', '<span><del><b>40</b></del></span>', '<span hidden>40</span>', '<b hidden>-40</b>', '<span hidden>-</span>40', '<del>-</del>40', '<del>\u2014</del>'];
    for (const [id, what, cells] of [['BL-013', 'a form control without data-value is refused', controls], ['BL-014', 'a torn minus sign and a hidden or deleted number are refused', torn]] as const) {
      const bad = (await ask([...cells])).filter((x: any) => !x.refused || x.value !== null);
      check(id, what, !bad.length, bad);
    }
    const good: [string, number][] = [['40<input type="hidden" value="7">', 40], ['<input type="checkbox"> 40', 40], ['40 <input type="button" value="x">', 40], ['<output>40</output>', 40],
      ['40<br>', 40], ['EGP<br>40', 40], ['40<br>%', 40], ['<div>-40</div>', -40], ['<p>\u221240</p>', -40], ['<div><span>\u2212</span>40</div>', -40], ['-<!-- -->40', -40],
      ['<span hidden></span>40', 40], ['40<span hidden> </span>', 40], ['<del></del>40', 40], ['<span class="ak-sr-only">40</span>', 40]];
    const got = await ask(good.map((g) => g[0]));
    const lost = good.map(([, want], i) => ({ want, ...got[i] })).filter((x) => x.value !== x.want || x.refused);
    check('BL-013', 'cells that are right today stay right, beside a hidden or ticked control and around a line break', !lost.length, lost);
    const own = [...(await ask(['<input value="7">', '<select><option>7</option></select>', '<del>50</del>', '-<br>50'], '40'))].filter((x: any) => x.value !== 40 || x.refused);
    check('BL-014', 'data-value wins over a control, a deleted number and a torn sign', !own.length, own);
    await p.close();
  }
  // The same with what only the style of the page shows, in a table inside closed details, as a chart has it
  {
    const { p } = await open('en', {}, [figure('bar', 'styled', ['Month', 'Total'], [['May', '0']])]);
    const got = await p.evaluate(() => {
      const sheet = document.styleSheets[0];
      for (const rule of ['.t-none { display: none }', '.t-unseen { visibility: hidden }', '.t-block { display: block }', '.t-flat { display: inline }']) sheet.insertRule(rule, sheet.cssRules.length);
      const figure = document.querySelector('#styled')!, cell = figure.querySelector('td')!;
      const read = (html: string, own = '') => { cell.innerHTML = html; cell.className = own; const spec = (window as any).AKCharts.readSpec(figure); return { html, own, value: spec.series[0].values[0], refused: !!spec.problems?.length }; };
      const refused = [read('<span class="t-none">40</span>'), read('<span class="t-unseen">40</span>'), read('<span class="t-none">-</span>40'), read('<span class="t-block">-</span>40')];
      const good = [read('40'), read('<b>40</b>'), read('<div class="t-flat">-</div>40'), read('40', 't-none'), read('40', 't-unseen')];
      figure.querySelector('table')!.className = 't-unseen'; good.push(read('<b>40</b>'));
      return { refused, good };
    });
    check('BL-014', 'a number or sign that the style hides or breaks off is refused', got.refused.every((x: any) => x.refused && x.value === null), got.refused);
    check('BL-014', 'a cell or a table that the page hides as a whole, and an element styled inline, are still read', got.good.every((x: any) => !x.refused && Math.abs(x.value) === 40), got.good);
    await p.close();
  }

  const head = ['Month', 'Revenue', 'Target'];
  const bad = [
    figure('line', 'comma', head, [['July', '1', '2'], ['August', '3', '12,50']]),
    figure('bar', 'words', ['Month', 'Total'], [['July', 'about ten']]),
    figure('line', 'short', head, [['July', '1', '2'], ['August', '3']]),
    figure('donut', 'below', ['Part', 'Total'], [['Alpha', '5'], ['Beta', '\u22123']]),
    figure('bar', 'footnote', ['Month', 'Total'], [['July', '40<sup>1</sup>'], ['August', '3']]),
    // All of these have as many cells in a row as headings, so only the size of the merged cell or heading gives them away.
    figure('line', 'merged', head, [['July', '1', '2'], ['August', '3', '4']]).replace('<td>3</td>', '<td colspan="2">3</td>'),
    figure('line', 'merged-heading', head, [['July', '1', '2'], ['August', '3', '4']]).replace('<th scope="col">Revenue', '<th scope="col" colspan="2">Revenue'),
    figure('line', 'merged-row-heading', head, [['July', '1', '2'], ['August', '3', '4']]).replace('<th scope="row">August', '<th scope="row" colspan="2">August'),
    figure('line', 'merged-first-heading', head, [['July', '1', '2'], ['August', '3', '4']]).replace('<th scope="col">Month', '<th scope="col" colspan="2">Month'),
    figure('line', 'merged-down', head, [['July', '1', '2'], ['August', '3', '4']]).replace('<td>1</td>', '<td rowspan="2">1</td>'),
    figure('line', 'merged-to-the-end', head, [['July', '1', '2'], ['August', '3', '4']]).replace('<th scope="row">July', '<th scope="row" rowspan="0">July'),
  ];
  for (const lang of ['en', 'ar'] as const) {
    const { p, errors, logged } = await open(lang, {}, [...bad, figure('bar', 'good', ['Month', 'Total'], [['July', '\u0661\u066b\u0662\u0665'], ['August', '\u0663']])]);
    const state = await p.evaluate(() => [...document.querySelectorAll('figure')].map((f) => {
      const shown = (s: string) => [...f.querySelectorAll<HTMLElement>(s)].filter((e) => getComputedStyle(e).display !== 'none');
      return { id: f.id, drawn: shown('.ak-chart__canvas').length, open: f.querySelector('details')!.open, note: shown('.ak-chart__empty').map((e) => e.textContent).join(' '), legend: shown('.ak-legend').length };
    }));
    const sentence = lang === 'ar' ? /^[\u0600-\u06ff ،؛]+\.$/ : /^[^.]+not shown[^.]+\.$/;
    check('T2.3', `${lang}: a chart that cannot be drawn truly is not drawn; its table is open and one sentence says so`,
      state.length === bad.length + 1 && state.slice(0, -1).every((s: any) => !s.drawn && s.open && sentence.test(s.note) && !s.legend) && state.at(-1).drawn === 1 && !state.at(-1).open && !state.at(-1).note && !errors.length, { state, errors });
    check('T2.3', `${lang}: the console names the row and the column`, ['August', 'Target', '12,50', 'July', 'Total', 'about ten', 'Beta', '40 | 1'].every((w) => logged.join('\n').includes(w)), logged);
    const written = await p.evaluate(() => [...document.querySelectorAll('#good svg text')].map((t) => t.textContent));
    check('T2.3', `${lang}: the number of decimals is read from Arabic digits too`, written.includes('1.25') && written.includes('3.00'), written);
    await p.close();
  }

  // Names are only text, a line is named at its last value, the tooltip runs the way of the page, and small numbers are not zero.
  const name = 'Plan {b} {a|x} 10%\n next', said = 'Plan {b} {a|x} 10% next';
  for (const lang of ['en', 'ar'] as const) {
    const { p, errors } = await open(lang, {}, [figure('line', 'hostile', ['Month', name, 'Other'], [['Jan', '\u221240', '2'], ['Feb', '5', '3'], ['Mar', '\u2014', '4']])]);
    const labels = await p.evaluate(() => { const c = (window as any).charts[0].instance, left = c.getDom().getBoundingClientRect().x;
      const feb = c.convertToPixel({ xAxisIndex: 0 }, 1), mar = c.convertToPixel({ xAxisIndex: 0 }, 2);
      return [...c.getDom().querySelectorAll('svg text')].map((t: any) => { const b = t.getBoundingClientRect(); return { text: t.textContent, x: b.x + b.width / 2 - left, feb, mar }; }); });
    const mine = labels.filter((l: any) => l.text === said);
    check('T2.3', `${lang}: a name with braces, a percent sign and a line break is written as it is, at the last value of its line`,
      mine.length === 1 && Math.abs(mine[0].x - mine[0].feb) < Math.abs(mine[0].x - mine[0].mar), labels);

    await p.locator('#hostile .ak-chart__canvas').focus();
    await p.keyboard.press('Home'); await settle(p);
    const tip = await p.evaluate(() => { const t = document.querySelector<HTMLElement>('#hostile .ak-chart__tip'); if (!t) return null;
      return { dir: getComputedStyle(t).direction, hidden: t.closest('[aria-hidden="true"]') !== null,
        rows: [...t.querySelectorAll('.ak-chart__tip-row')].map((r) => { const [n, v] = [...r.querySelectorAll('bdi')]; return { name: n.textContent, value: v.textContent, gap: v.getBoundingClientRect().x - n.getBoundingClientRect().x, seen: n.getBoundingClientRect().width > 0 }; }) }; });
    check('T2.3', `${lang}: the tooltip runs ${lang === 'ar' ? 'right to left' : 'left to right'}, the name at the start and the value at the end, as plain text`,
      tip !== null && tip.dir === (lang === 'ar' ? 'rtl' : 'ltr') && tip.hidden && tip.rows.length === 2 && tip.rows[0].name === said && tip.rows[0].value === '-40'
      && tip.rows.every((r: any) => r.seen && (lang === 'ar' ? r.gap < 0 : r.gap > 0)), tip);
    const violations = await p.evaluate(() => (window as any).violations);
    check('T2.3', `${lang}: an open tooltip breaks no content security policy`, !violations.length && !errors.length, { violations: violations.slice(0, 4), errors });
    await p.close();
  }

  // A year of months on a phone: every bar is named. With room enough the names stay level.
  const MONTHS = {
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
  };
  for (const lang of ['en', 'ar'] as const) for (const width of [390, 320, 1000]) {
    const { p, errors } = await open(lang, {}, [figure('bar', 'year', ['Month', 'Total'], MONTHS[lang].map((m, i) => [m, String(20 + i * 7)]))]);
    await p.setViewportSize({ width, height: 800 });
    await p.waitForTimeout(150); await settle(p);
    const got = await p.evaluate((names: string[]) => {
      const dom = (window as any).charts[0].instance.getDom(), box = dom.getBoundingClientRect();
      const labels = [...dom.querySelectorAll('svg text')].filter((t: any) => names.includes(t.textContent)) as SVGTextElement[];
      return { named: labels.length, level: labels.every((t) => { const m = t.getScreenCTM()!; return Math.abs(m.b) < 0.01; }),
        inside: labels.every((t) => { const r = t.getBoundingClientRect(); return r.left >= box.left - 1 && r.right <= box.right + 1 && r.bottom <= box.bottom + 5; }) }; // a line box reaches a few pixels under its letters
    }, MONTHS[lang]);
    check('T2.3', `${lang}: ${width} px: all twelve months are named under their bars${width === 1000 ? ', level' : ''}`, got.named === 12 && got.inside && (width !== 1000 || got.level) && !errors.length, { ...got, errors });
    // A server has no page to measure the names in, so there the width of a name is an estimate.
    const drawn: string = await p.evaluate(([names, w]: [string[], number]) => (window as any).AKCharts.renderChartSVG({ type: 'bar', title: 't', summary: 's.', categories: names, series: [{ name: 'n', values: names.map((_, i) => i + 1) }] }, { width: w, rtl: true }), [MONTHS[lang], width - 16]);
    const missing = MONTHS[lang].filter((m) => !drawn.includes(`>${m}</text>`));
    check('T2.3', `${lang}: ${width} px: the server SVG names all twelve months`, !missing.length, missing);
    await p.close();
  }

  // A month of days on a phone: a name has less than a line of room, so names are left out on purpose. Those that stay are whole, level, evenly spaced and start with the first day.
  for (const lang of ['en', 'ar'] as const) for (const width of [390, 320]) {
    const days = Array.from({ length: 31 }, (_, i) => String(i + 1));
    const { p, errors } = await open(lang, {}, [figure('bar', 'month', ['Day', 'Total'], days.map((d, i) => [d, String(120 + i * 7)]))]);
    await p.setViewportSize({ width, height: 800 });
    await p.waitForTimeout(150); await settle(p);
    const got = await p.evaluate(() => {
      const dom = (window as any).charts[0].instance.getDom(), box = dom.getBoundingClientRect(), all = [...dom.querySelectorAll('svg text')] as SVGTextElement[];
      const low = Math.max(...all.map((t) => t.getBoundingClientRect().bottom)); // the axis is the lowest line of text
      const shown = all.filter((t) => low - t.getBoundingClientRect().bottom < 3).map((t) => { const r = t.getBoundingClientRect(); return { day: Number(t.textContent), left: r.left, right: r.right, x: (r.left + r.right) / 2, level: Math.abs(t.getScreenCTM()!.b) < 0.01, inside: r.left >= box.left - 1 && r.right <= box.right + 1 }; }).sort((a, b) => a.day - b.day);
      return { shown, rows: document.querySelectorAll('.ak-chart__data tbody tr').length };
    });
    const names = got.shown.map((s: any) => s.day), step = names[1] - names[0], gaps = got.shown.slice(1).map((s: any, i: number) => Math.abs(s.x - got.shown[i].x));
    const apart = got.shown.slice(1).every((s: any, i: number) => (lang === 'ar' ? got.shown[i].left - s.right : s.left - got.shown[i].right) > 0);
    check('T2.3', `${lang}: ${width} px: a month of days names evenly spaced days from the first to one of the last, whole, and the table has all`,
      names.length >= 6 && names[0] === 1 && 31 - names.at(-1)! < step && names.slice(1).every((d: number, i: number) => d - names[i] === step) && Math.max(...gaps) - Math.min(...gaps) < 1.5
      && apart && got.shown.every((s: any) => s.level && s.inside) && got.rows === 31 && !errors.length, { names, gaps: gaps.map(Math.round), apart, rows: got.rows, errors });
    await p.close();
  }

  // What the axis names (the texts under the plot) and every other text of the drawing: how many, how many pairs touch, and the gap between level names.
  const drawing = (p: any, names: string[]) => p.evaluate((names: string[]) => {
    const chart = (window as any).charts[0].instance, dom = chart.getDom(), box = dom.getBoundingClientRect(), plot = chart.getModel().getComponent('grid').coordinateSystem.getRect();
    // The corners of a text, so that two turned names are compared as they stand and not by the upright rectangles around them.
    const corners = (t: any) => { const b = t.getBBox(), m = t.getScreenCTM(); return [[b.x, b.y], [b.x + b.width, b.y], [b.x + b.width, b.y + b.height], [b.x, b.y + b.height]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]); };
    const meet = (a: number[][], b: number[][]) => [a, b].every((q) => q.every((v, i) => { const w = q[(i + 1) % 4], on = (r: number[][]) => r.map((c) => c[0] * (w[1] - v[1]) + c[1] * (v[0] - w[0])), x = on(a), y = on(b); return Math.max(...x) > Math.min(...y) + 0.5 && Math.max(...y) > Math.min(...x) + 0.5; }));
    const touching = (l: any[]) => l.reduce((n: number, t: any, i: number) => n + l.slice(i + 1).filter((u: any) => meet(corners(t), corners(u))).length, 0);
    const all = [...dom.querySelectorAll('svg text')] as any[];
    const named = all.filter((t) => { const r = t.getBoundingClientRect(); return names.includes(t.textContent) && (r.top + r.bottom) / 2 > box.top + plot.y + plot.height; });
    const rest = all.filter((t) => !named.includes(t));
    const rects = named.map((t) => t.getBoundingClientRect()).sort((a, b) => a.left - b.left), level = named.every((t) => Math.abs(t.getScreenCTM().b) < 0.01);
    const o = chart.getOption();
    return { named: named.length, level, touch: touching(named), gap: level ? Math.min(...rects.slice(1).map((r, i) => r.left - rects[i].right)) : null,
      inside: named.every((t) => { const r = t.getBoundingClientRect(); return r.left >= box.left - 1 && r.right <= box.right + 1; }),
      labelled: !!o.series[0].label?.show, axis: !!o.yAxis[0].show, others: rest.map((t) => t.textContent), othersTouch: touching(rest) };
  }, names);
  const sized = async (lang: string, type: string, names: string[], values: string[], widths: number[]) => {
    const { p, errors } = await open(lang, {}, [figure(type, 'sized', ['Name', 'Total'], names.map((n, i) => [n, values[i]]))]);
    const got: any[] = [];
    for (const width of widths) {
      await p.setViewportSize({ width, height: 800 });
      await p.waitForTimeout(150); await settle(p);
      got.push({ width, ...(await drawing(p, names)) });
    }
    await p.close();
    return { got, errors };
  };
  const count = (n: number) => Array.from({ length: n }, (_, i) => i);
  for (const lang of ['en', 'ar'] as const) {
    // Names that fit neither level with room between them nor at all are turned; none is left out.
    for (const type of ['bar', 'line']) {
      const { got, errors } = await sized(lang, type, count(5).map((i) => `${i + 1} Septem`), count(5).map((i) => String(120 + i * 7)), [320, 340, 360, 380, 400, 420, 440, 460]);
      const bad = got.filter((g) => g.named !== 5 || !g.inside || g.touch);
      check('T2.3', `${lang}: ${type}: five names of a little less than their place are all named, inside and apart, from 320 to 460 px`, !bad.length && !errors.length, { bad: bad.map(({ others, ...g }) => g), errors });
    }
    // Where the values have no room, no bar carries one and the value axis says them.
    const month = await sized(lang, 'bar', count(31).map((i) => String(i + 1)), count(31).map((i) => String(1200 + i * 7)), [320, 360, 390]);
    check('T2.3', `${lang}: 320 to 390 px: 31 bars carry no value above them, and a value axis with numbers stands beside them`,
      month.got.every((g) => !g.labelled && g.axis && g.others.length >= 3 && g.others.includes('0') && !g.others.includes('1,207') && !g.othersTouch) && !month.errors.length,
      { got: month.got.map((g) => ({ width: g.width, labelled: g.labelled, axis: g.axis, others: g.others.length, touch: g.othersTouch })), errors: month.errors });
    const values = count(12).map((i) => String(20 + i * 7));
    const year = await sized(lang, 'bar', count(12).map((i) => String(i + 1)), values, [320]);
    check('T2.3', `${lang}: 320 px: twelve bars with two digits all carry their value, and no two touch`,
      !year.got[0].axis && values.every((v) => year.got[0].others.includes(v)) && !year.got[0].othersTouch && !year.errors.length, { ...year.got[0], errors: year.errors });
    // Long values make the value axis wide: the room for the names is what it leaves.
    const long = await sized(lang, 'bar', count(5).map((i) => `${i + 1} Septem`), count(5).map((i) => (1234567.5 + i * 100000).toFixed(2)), [380, 390, 400, 420, 440]);
    check('T2.3', `${lang}: beside a wide value axis, level names keep a gap between them`,
      long.got.every((g) => g.named === 5 && !g.touch && (!g.level || g.gap >= 4)) && !long.errors.length, { got: long.got.map(({ others, ...g }) => g), errors: long.errors });
  }

  // Just under one and a half times the text size of room, names that do not fit are skipped: at even distances, never where the library finds an overlap.
  for (const lang of ['en', 'ar'] as const) {
    const days = count(31).map((i) => String(i + 1));
    const { got, errors } = await sized(lang, 'line', days, days.map((d) => String(120 + Number(d) * 7)), [680]);
    const { p } = await open(lang, {}, [figure('line', 'sized', ['Name', 'Total'], days.map((d) => [d, '1']))]);
    await p.setViewportSize({ width: 680, height: 800 }); await p.waitForTimeout(150); await settle(p);
    const shown: number[] = await p.evaluate(() => { const chart = (window as any).charts[0].instance, dom = chart.getDom(), box = dom.getBoundingClientRect(), plot = chart.getModel().getComponent('grid').coordinateSystem.getRect();
      return [...dom.querySelectorAll('svg text')].filter((t: any) => { const r = t.getBoundingClientRect(); return (r.top + r.bottom) / 2 > box.top + plot.y + plot.height; }).map((t: any) => Number(t.textContent)).sort((a: number, b: number) => a - b); });
    await p.close();
    check('T2.3', `${lang}: 680 px: the days that a line chart names are evenly spaced from the first`,
      shown[0] === 1 && shown.every((d, i) => i === 0 || d - shown[i - 1] === shown[1] - shown[0]) && !errors.length, { shown, named: got[0].named, errors });
  }

  // Long names on a phone: they end in an ellipsis inside the picture, and the bars keep a good part of the height.
  const LONG = {
    en: ['Requests for the reading room and the exhibition', 'Repairs of the lighting on the second floor', 'Questions about the opening hours in summer', 'Loans between the branches of the library', 'Short name'],
    ar: ['طلبات حجز قاعة القراءة وقاعة المعارض الكبرى', 'إصلاح الإضاءة في الطابق الثاني من المبنى الرئيسي', 'أسئلة عن مواعيد العمل في أشهر الصيف القادمة', 'الإعارة بين فروع المكتبة في المدن المجاورة', 'اسم قصير'],
  };
  for (const lang of ['en', 'ar'] as const) for (const width of [390, 320]) {
    const { p, errors } = await open(lang, {}, [figure('bar', 'long', ['Kind', 'Total'], LONG[lang].map((m, i) => [m, String(20 + i * 7)]))]);
    await p.setViewportSize({ width, height: 800 });
    await p.waitForTimeout(150); await settle(p);
    const got = await p.evaluate((names: string[]) => {
      const chart = (window as any).charts[0].instance, dom = chart.getDom(), box = dom.getBoundingClientRect(), plot = chart.getModel().getComponent('grid').coordinateSystem.getRect();
      const cut = (t: any) => /…\u200f?$/.test(t.textContent) && names.some((n) => n.startsWith(t.textContent.replace(/…\u200f?$/, '').trim()));
      const labels = [...dom.querySelectorAll('svg text')].filter((t: any) => names.includes(t.textContent) || cut(t));
      // Where the ellipsis is drawn, not where it stands in the text: left of the first letter in Arabic, right of it in English.
      const after = labels.filter(cut).every((t: any) => { const dots = t.getExtentOfChar(t.textContent.indexOf('…')).x, first = t.getExtentOfChar(0).x; return document.documentElement.dir === 'rtl' ? dots < first : dots > first; });
      return { named: labels.length, after, whole: labels.filter((t: any) => names.includes(t.textContent)).length, share: Math.round(100 * plot.height / box.height),
        inside: labels.every((t) => { const r = t.getBoundingClientRect(); return r.left >= box.left - 1 && r.right <= box.right + 1 && r.bottom <= box.bottom + 5; }) };
    }, LONG[lang]);
    check('T2.3', `${lang}: ${width} px: long names end in an ellipsis inside the picture, a short one stays whole, and the bars keep a third of the height`, got.named === 5 && got.whole === 1 && got.after && got.inside && got.share >= 33 && !errors.length, { ...got, errors });
    await p.close();
  }

  { const { p, errors } = await open('en', {}, [figure('donut', 'small', ['Part', 'Total'], [['A', '1']])]);
    const legend: string = await p.evaluate(() => { (window as any).charts[0].update({ type: 'donut', title: 't', summary: 's.', categories: ['A', 'B', 'C', 'D'], series: [{ name: 'n', values: [0.001, 0.004, 0, 2] }] });
      return document.querySelector('#small .ak-legend')!.textContent; });
    check('T2.3', 'a value that is not zero is not written as 0', legend === 'A: 0.001B: 0.004C: 0D: 2' && !errors.length, legend);
    await p.close(); }

  // The labels of the value axis from the bottom up, and the table that update() writes. The first three sets need more than two decimals.
  const written: { values: number[]; axis: string; table: string; decimals?: number; unit?: string }[] = [
    { values: [0.005, 0.01, 0.015], axis: '0 0.003 0.006 0.009 0.012 0.015', table: '0.005 0.01 0.015' },
    { values: [0.006, -0.0025], axis: '-0.004 -0.002 0 0.002 0.004 0.006', table: '0.006 -0.0025', decimals: 0 },
    { values: [0.1 + 0.2, 1.005], axis: '0 0.2 0.4 0.6 0.8 1 1.2', table: '0.30 1.005', decimals: 2 },
    { values: [1e-7, 3e-7], axis: '0 0.00000005 0.0000001 0.00000015 0.0000002 0.00000025 0.0000003', table: '0.00000010 0.00000030', decimals: 8 },
    { values: [1, 2.5], axis: '0 0.5 1 1.5 2 2.5', table: '1.00 2.50', decimals: 2 },
    { values: [-40, 40], axis: '-40 -20 0 20 40', table: '-40 40' },
    { values: [1234567.5, 2000000], axis: '0 500,000 1,000,000 1,500,000 2,000,000', table: '1,234,567.5 2,000,000' },
    { values: [12, 48], axis: '0% 10% 20% 30% 40% 50%', table: '12% 48%', unit: '%' },
    { values: [500, 2000.5], axis: '0EGP 500EGP 1000EGP 1500EGP 2000EGP 2500EGP', table: '500EGP 2000.5EGP', unit: 'EGP' },
  ];
  for (const lang of ['en', 'ar'] as const) {
    const { p, errors } = await open(lang, {}, [figure('line', 'axis', ['Month', 'Total'], [['A', '1'], ['B', '2']])]);
    const got = await p.evaluate((sets: any[]) => sets.map(({ values, decimals, unit }) => {
      const chart = (window as any).charts[0];
      chart.update({ type: 'line', title: 't', summary: 's.', categories: ['A', 'B', 'C'].slice(0, values.length), series: [{ name: 'n', values }], decimals, ...(unit ? { format: (n: number) => `${n}${unit}` } : {}) });
      const labels = [...chart.instance.getDom().querySelectorAll('svg text')].filter((t: any) => /\d/.test(t.textContent)).sort((a: any, b: any) => b.getBoundingClientRect().y - a.getBoundingClientRect().y).map((t: any) => t.textContent);
      return { axis: labels.join(' '), ticks: chart.instance.getModel().getComponent('yAxis').axis.scale.getTicks().map((t: any) => t.value), table: [...document.querySelectorAll('#axis tbody td')].map((t) => t.textContent).join(' ') };
    }), written);
    const lossy = got.map((g: any, i: number) => ({ ...g, want: written[i] })).filter((g: any) => {
      const said = g.axis.split(' ').map((t: string) => Number(t.replace(/,|%|EGP/g, '')));
      return g.axis !== g.want.axis || g.table !== g.want.table || new Set(said).size !== said.length || said.join() !== g.ticks.join();
    });
    check('T2.3', `${lang}: every label of the value axis says its tick, no two are the same, and update() writes its values without rounding`, !lossy.length && !errors.length, { lossy, errors });
    await p.close();
  }
}
