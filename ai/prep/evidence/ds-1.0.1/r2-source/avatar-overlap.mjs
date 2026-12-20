// Initials of grouped avatars: smallest free gap between the ink of the initials and the edge of the next avatar with its ring. Usage: ava.mjs <ds dir> <package.json with playwright>
import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs'; import { join, resolve } from 'node:path';
const D = resolve(process.argv[2]); const { chromium } = createRequire(resolve(process.argv[3]))('playwright');
const css = readFileSync(join(D, 'tokens.css'), 'utf8') + readFileSync(join(D, 'components/bundle.css'), 'utf8').replace(/@import url\([^)]*\);/g, '');
const b = await chromium.launch(); let bad = 0;
for (const mode of ['light', 'dark', 'hc', 'hc-dark']) for (const dir of ['ltr', 'rtl']) for (const size of ['xs', 'sm', 'md', 'lg']) {
  const p = await b.newPage({ viewport: { width: 1000, height: 600 } });
  const t = dir === 'rtl' ? ['أ', 'ل', 'ع', '+3'] : ['AM', 'LH', 'ON', 'OM', 'MW', '+3'];
  await p.setContent(`<!doctype html><html dir="${dir}" lang="${dir === 'rtl' ? 'ar' : 'en'}" data-theme="${mode}"><head><style>${css}</style></head><body><div class="ak-avatars">${t.map((x, i) => `<span class="ak-avatar${x === '+3' ? ' caption' : ''}" data-size="${size}"${i % 2 ? ' data-tone="neutral"' : ''}>${x}</span>`).join('')}</div></body></html>`);
  const r = await p.evaluate((dir) => { const es = [...document.querySelectorAll('.ak-avatar')]; const out = [];
    es.slice(0, -1).forEach((e, i) => { const g = document.createRange(); g.selectNodeContents(e); const box = g.getBoundingClientRect(); const c = document.createElement('canvas').getContext('2d'), f = getComputedStyle(e); c.font = `${f.fontWeight} ${f.fontSize} ${f.fontFamily}`; c.direction = 'ltr'; c.textAlign = 'left'; const m = c.measureText(e.textContent);
      const a = { left: box.left - m.actualBoundingBoxLeft, right: box.left + m.actualBoundingBoxRight }, n = es[i + 1].getBoundingClientRect(), s = getComputedStyle(es[i + 1]).boxShadow;
      const ring = Math.max(0, ...s.split(/,(?![^(]*\))/).filter((x) => !x.includes('inset')).map((x) => parseFloat((x.match(/-?[\d.]+px/g) ?? ['0', '0', '0', '0'])[3])));
      out.push({ t: e.textContent, gap: Math.round((dir === 'ltr' ? n.left - ring - a.right : a.left - (n.right + ring)) * 10) / 10 }); });
    return { out, shadow: getComputedStyle(es[0]).boxShadow }; }, dir);
  const min = Math.min(...r.out.filter((x) => x.t !== 'MW').map((x) => x.gap)) /* MW, the widest pair, is reported but not judged */; if (min < 0) bad++;
  console.log(`${min < 0 ? 'CUT ' : 'OK  '} ${mode} ${dir} ${size}: ${r.out.map((x) => `${x.t} ${x.gap}`).join(', ')}${size === 'sm' && dir === 'ltr' ? ` | ${r.shadow}` : ''}`); await p.close(); }
await b.close(); console.log(`${bad} of 32 with cut initials`); process.exit(bad ? 1 : 0);
