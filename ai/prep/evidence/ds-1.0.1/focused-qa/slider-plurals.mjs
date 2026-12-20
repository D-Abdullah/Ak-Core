// node slider-plurals.mjs: move the days slider of the Slider card and print the visible value and aria-valuetext (K06-M-01)
import { chromium } from 'playwright';
const b = await chromium.launch(), p = await b.newPage();
await p.goto(new URL('../components/Slider/preview.html', import.meta.url).href);
const rows = await p.evaluate(() => [...document.querySelectorAll('[data-ak-unit="days-before"]')].flatMap((s) => { const i = s.querySelector('input'), o = s.querySelector('output'), l = s.closest('[lang]').lang, start = o.textContent;
  return [0, 1, 2, 3, 11, 15, 25].map((v) => { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); return [l, v, o.textContent, i.getAttribute('aria-valuetext') === o.textContent ? 'valuetext same' : 'VALUETEXT DIFFERS: ' + i.getAttribute('aria-valuetext')].join(' | '); }).concat(`${l} | start | ${start}`); }));
console.log(rows.join('\n')); await b.close();
