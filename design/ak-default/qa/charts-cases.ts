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

  // The policy of a strict site: scripts and styles only with the nonce of this page, nothing from anywhere else.
  const styles = `${read('tokens.css')}\n${read('exports/ak-components.css')}\n${['demo-aubergine', 'demo-forest'].map((b) => read(`exports/brands/${b}.css`)).join('\n')}`;
  const open = async (lang: 'ar' | 'en', media: Record<string, string> = {}, list = lang === 'ar' ? arabic : english) => {
    const p = await browser.newPage({ viewport: { width: 1000, height: 800 } });
    await p.emulateMedia({ reducedMotion: 'reduce', ...media });
    await p.addInitScript(() => { (window as any).violations = []; document.addEventListener('securitypolicyviolation', (e) => (window as any).violations.push(`${e.violatedDirective} ${e.sample}`)); });
    const html = `<!doctype html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}" data-theme="light"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-ak'; style-src 'nonce-ak'"><style nonce="ak">${styles}</style></head><body>${list.join('')}<script nonce="ak">${code}</script><script nonce="ak">window.charts = [...document.querySelectorAll('figure[data-ak-chart]')].map((f) => AKCharts.mountChart(f));</script></body></html>`;
    await p.route('http://charts.test/', (r: any) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: html }));
    const errors: string[] = []; p.on('pageerror', (e: Error) => errors.push(e.message));
    await p.goto('http://charts.test/');
    await p.waitForTimeout(150);
    return { p, errors };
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

    const beside = await p.evaluate(() => [...(window as any).charts[1].instance.getDom().querySelectorAll('text')].map((t: any) => t.textContent));
    const names = await p.locator('figure[data-ak-chart="line"] .ak-chart__data thead th').evaluateAll((h: HTMLElement[]) => h.slice(1).map((e) => e.textContent!.trim()));
    check('T2.3', `${lang}: every line is named beside it, not by the legend alone`, names.length === 2 && names.every((n: string) => beside.includes(n)), { names, beside });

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

  // The SVG for a server: token references, so it takes the colours of the page that shows it without any script.
  const server = await import(`data:text/javascript;base64,${Buffer.from(chartBundle(ds, 'esm').code).toString('base64')}`);
  const svg: string = server.renderChartSVG({ type: 'bar', title: 'Requests', summary: 'March is the busiest.', categories: ['Feb', 'Mar'], series: [{ name: 'Requests', values: [2, 5] }] }, { width: 320, height: 200 });
  const p = await browser.newPage(); await p.setContent(`<!doctype html><html data-theme="dark"><head><style>${styles}</style></head><body>${svg}<i style="color: var(--color-dataviz-cat-1)">x</i></body></html>`);
  const painted = await p.evaluate(() => ({ token: getComputedStyle(document.querySelector('i')!).color, bars: [...document.querySelectorAll('svg path')].map((e) => getComputedStyle(e).fill) }));
  check('T2.3', 'the server SVG is painted with the tokens of the page, without script', svg.startsWith('<svg') && svg.includes('var(--color-dataviz-cat-1)') && painted.bars.includes(painted.token), painted);
  await p.close();
}
