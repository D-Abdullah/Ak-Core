// Edge of an avatar against the surface, read from the pixels of a screenshot (DA2-1). High contrast needs 3:1 for every avatar; light and dark are only printed.
// Usage: node avatar-edge.mjs <design/ak-default dir> <package.json of a folder with playwright installed>
import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs'; import { join, resolve } from 'node:path';
const D = resolve(process.argv[2]); const { chromium } = createRequire(resolve(process.argv[3]))('playwright');
const css = ['exports/ak-default.css', 'exports/ak-components.css'].map((f) => readFileSync(join(D, f), 'utf8')).join('\n').replace(/@import url\([^)]*\);/g, '');
const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const b = await chromium.launch(); let bad = 0;
for (const [name, theme, media] of [['light', 'light'], ['dark', 'dark'], ['hc', 'hc'], ['hc-dark', 'hc-dark'], ['OS contrast', '', { contrast: 'more' }], ['OS contrast, dark', '', { contrast: 'more', colorScheme: 'dark' }]]) for (const dir of ['ltr', 'rtl']) {
  const p = await (await b.newContext({ viewport: { width: 500, height: 200 }, deviceScaleFactor: 4, ...media })).newPage();
  await p.setContent(`<!doctype html><html dir="${dir}" ${theme ? `data-theme="${theme}"` : ''}><head><style>${css} body { margin: 0; padding: 20px; background: var(--color-bg-surface); }</style></head><body>
    <span class="ak-avatar" data-k="accent alone"></span> <span class="ak-avatar" data-tone="neutral" data-k="neutral alone"></span>
    <div class="ak-avatars"><span class="ak-avatar" data-k="accent in group"></span><span class="ak-avatar" data-tone="neutral" data-k="neutral in group"></span></div></body></html>`);
  const boxes = await p.$$eval('[data-k]', (es) => es.map((e) => { const r = e.getBoundingClientRect(); return { k: e.dataset.k, x: r.x + r.width / 2, y: r.y }; }));
  const png = `data:image/png;base64,${(await p.screenshot()).toString('base64')}`;
  // the column through the top of each circle: 2 px above it (surface, outside the separator is the same colour) to 2 px inside
  const cols = await p.evaluate(async ([src, pts]) => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0);
    return pts.map(({ x, y }) => { const at = (yy) => [...g.getImageData(Math.round(x * 4), Math.round(yy * 4), 1, 1).data].slice(0, 3); return { out: at(y - 4), edge: at(y + 0.5), fill: at(y + 4) }; }); }, [png, boxes]);
  const res = boxes.map(({ k }, i) => ({ k, r: ratio(cols[i].edge, cols[i].out) })); const fail = !/^(light|dark)$/.test(name) && res.some((x) => x.r < 3); if (fail) bad++;
  console.log(`${fail ? 'FAIL' : /^(light|dark)$/.test(name) ? 'INFO' : 'PASS'} ${name} ${dir}: ${res.map((x) => `${x.k} ${x.r.toFixed(2)}:1`).join(', ')}`); await p.close(); }
await b.close(); console.log(`${bad} of 8 high-contrast cases fail`); process.exit(bad ? 1 : 0);
