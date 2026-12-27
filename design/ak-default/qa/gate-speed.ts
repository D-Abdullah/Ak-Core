// AK Default — how fast a page template shows on a phone, measured in the browser of the gate: the largest contentful paint and the layout shift of the card,
// one language at a time, over a slow connection with a slow processor, with text sent compressed as a product's server sends it. It is a laboratory figure for the template, not for a product built from it, and it
// does not judge how the page reacts to input.

import { createServer, request } from 'node:http';
import { gzipSync } from 'node:zlib';
import { loadSteady } from './gate-load.ts';

/** The limits that fail the gate (the "good" marks of Core Web Vitals). */
export const LIMITS = { lcp: 2500, cls: 0.1 };
// A phone of 390 px; the network of Lighthouse's mobile preset (docs/throttling.md: 150 ms, 1.6 Mbit/s down, 750 kbit/s up) and a processor four times slower
export const PROFILE = { width: 390, height: 844, scale: 3, latency: 150, down: 1_600_000 / 8, up: 750_000 / 8, cpu: 4 };
export type Speed = { lcp: number; cls: number };
/** Which cards are measured: the page templates. */
export const isTemplate = (card: string): boolean => card.startsWith('Template');

// Runs in the page before anything else. The layout shift is the worst window of shifts: at most 1 s apart and 5 s long. Every shift counts: no input is ever
// sent here, yet Chromium marks an early shift of an emulated phone as following one, so leaving those out would hide real movement
const WATCH = `(() => { const s = window.__speed = { lcp: 0, cls: 0 }; let sum = 0, first = 0, last = 0;
  new PerformanceObserver((l) => { for (const e of l.getEntries()) s.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) { if (e.startTime - last > 1000 || e.startTime - first > 5000) { sum = 0; first = e.startTime; }
    last = e.startTime; sum += e.value; s.cls = Math.max(s.cls, sum); } }).observe({ type: 'layout-shift', buffered: true }); })()`;

// The card server sends every file as it is. A visitor of a product gets text compressed, several times smaller, so the pages are measured through this
async function compressing(origin: URL): Promise<{ origin: string; close: () => void }> {
  const server = createServer((req, res) => {
    request({ host: origin.hostname, port: origin.port, path: req.url }, (up) => {
      const parts: Buffer[] = [];
      up.on('data', (d: Buffer) => parts.push(d)).on('end', () => {
        const raw = Buffer.concat(parts), text = /^(text\/|application\/json|image\/svg)/.test(String(up.headers['content-type'])), body = text ? gzipSync(raw) : raw;
        res.writeHead(up.statusCode ?? 502, { ...up.headers, 'content-length': body.length, ...(text ? { 'content-encoding': 'gzip' } : {}) }); res.end(body);
      });
    }).on('error', () => res.destroy()).end();
  });
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  return { origin: `http://127.0.0.1:${(server.address() as { port: number }).port}`, close: () => { server.closeAllConnections(); server.close(); } };
}

/** One load of one page, with an empty cache. */
export async function measure(browser: any, url: string): Promise<Speed> {
  const ctx = await browser.newContext({ viewport: { width: PROFILE.width, height: PROFILE.height }, deviceScaleFactor: PROFILE.scale, isMobile: true, hasTouch: true });
  try {
    const pg = await ctx.newPage(), cdp = await ctx.newCDPSession(pg);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: PROFILE.latency, downloadThroughput: PROFILE.down, uploadThroughput: PROFILE.up });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: PROFILE.cpu });
    await pg.addInitScript(WATCH);
    // a load dropped by a network change would give a figure of a page without its styles
    await loadSteady(pg, async () => {
      await pg.goto(url, { waitUntil: 'load', timeout: 60_000 });
      await pg.evaluate('document.fonts.ready');
      await pg.waitForTimeout(1000); // a font or a late picture may still move the page
    });
    const s: Speed = await pg.evaluate('window.__speed');
    return { lcp: Math.round(s.lcp), cls: Math.round(s.cls * 1000) / 1000 };
  } finally { await ctx.close(); }
}

/** Whether a figure is over its limit; a page without a painted element was not measured and is over it too. */
export const tooSlow = (s: Speed): boolean => !s.lcp || s.lcp > LIMITS.lcp || s.cls > LIMITS.cls;

/**
 * The figures of one page: the worst of its URLs (one per language). A figure over a limit is measured once more and the better one counts, because a
 * busy machine slows a single load; a slow page is slow both times.
 */
export async function pageSpeed(browser: any, urls: string[]): Promise<Speed> {
  const worst: Speed = { lcp: 0, cls: 0 }; let painted = true;
  const near = await compressing(new URL(urls[0]));
  try {
  for (const address of urls) {
    const url = new URL(address), there = `${near.origin}${url.pathname}${url.search}`;
    let s = await measure(browser, there);
    if (tooSlow(s)) { const again = await measure(browser, there); s = { lcp: again.lcp && s.lcp ? Math.min(s.lcp, again.lcp) : s.lcp || again.lcp, cls: Math.min(s.cls, again.cls) }; }
    painted &&= !!s.lcp; worst.lcp = Math.max(worst.lcp, s.lcp); worst.cls = Math.max(worst.cls, s.cls);
  }
  } finally { near.close(); }
  return painted ? worst : { ...worst, lcp: 0 };
}

/** The small report of a run that measured every template. */
export const speedReport = (rows: [card: string, speed: Speed][]): string => `# Page speed of the templates

Written by the browser gate (qa/run.ts, qa/gate-speed.ts); never edit by hand. Laboratory figures: a phone of ${PROFILE.width} x ${PROFILE.height}, ${PROFILE.latency} ms latency,
${PROFILE.down * 8 / 1e6} Mbit/s down, the processor ${PROFILE.cpu} times slower, an empty cache, text sent gzipped; the worse of Arabic and English. They differ from run to run and from
machine to machine.

| Card | LCP (ms, limit ${LIMITS.lcp}) | CLS (limit ${LIMITS.cls}) |
| --- | --- | --- |
${rows.map(([c, s]) => `| ${c} | ${s.lcp || 'not measured'} | ${s.cls.toFixed(3)} |`).join('\n')}
`;
