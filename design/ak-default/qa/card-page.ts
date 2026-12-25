// AK Default — the card pages and the read-only file server shared by show.ts (viewer) and look.ts (look sheets).
// A card page is components/<Card>/preview.html with the release CSS, as in run.ts, with one difference: it shows only the panel of the chosen language, over the
// full width, so 390 and 1280 px mean one Arabic or one English page and not two panels side by side. Everything is read again on each request.
import { createServer, type Server } from 'node:http';
import { existsSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';

const ROOT = realpathSync(join(import.meta.dirname, '..'));
export const LANGS = ['ar', 'en'], MODES = ['light', 'dark', 'hc', 'hc-dark'], DENSITIES = ['default', 'compact', 'touch'];
export type Card = { name: string; group: string };

const read = (...path: string[]) => readFileSync(join(ROOT, ...path), 'utf8');
export const cards = (): Card[] => readdirSync(join(ROOT, 'components')).filter((c) => existsSync(join(ROOT, 'components', c, 'preview.html'))).sort()
  .map((name) => ({ name, group: /<!-- @dsCard [^>]*?group="([^"]+)"/.exec(read('components', name, 'preview.html'))?.[1] ?? 'Other' }));
export const cardPath = (card: string, lang: string, mode: string, density = 'default') => `/components/${card}/preview.html?${new URLSearchParams({ lang, mode, density })}`;

// font-face.css names /assets/fonts/<file>, the place in a product; here the files are in exports/fonts/. A folder without fonts is not linked: that would only give failed requests
export const fontsShipped = () => readdirSync(join(ROOT, 'exports', 'fonts')).some((f) => f.endsWith('.woff2'));
export const styles = () => `<link rel="icon" href="data:,">${fontsShipped() ? '<link rel="stylesheet" href="/exports/fonts/font-face.css">' : ''}<link rel="stylesheet" href="/tokens.css"><link rel="stylesheet" href="/components/bundle.css">`;

const oneOf = (known: string[], value: string | null) => (value !== null && known.includes(value) ? value : known[0]);
const cardPage = (card: string, query: URLSearchParams) => {
  const html = read('components', card, 'preview.html'), lang = oneOf(LANGS, query.get('lang')), density = oneOf(DENSITIES, query.get('density'));
  if (!html.includes('<html lang="en">') || !html.includes('<head>')) throw new Error(`${card}: preview.html must hold <html lang="en"> and a plain <head>`);
  const own = `.pv-dirs:has(> .pv-panel[lang="${lang}"])`;
  const head = `<head>${html.includes('name="viewport"') ? '' : '<meta name="viewport" content="width=device-width, initial-scale=1">'}${styles()}
<style>${own} { grid-template-columns: minmax(0, 1fr); } ${own} > .pv-panel:not([lang="${lang}"]) { display: none; }</style>`;
  return html.replace('<head>', () => head)
    .replace('<html lang="en">', `<html lang="${lang}"${lang === 'ar' ? ' dir="rtl"' : ''} data-theme="${oneOf(MODES, query.get('mode'))}"${density === 'default' ? '' : ` data-ak-density="${density}"`}>`);
};

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp4': 'video/mp4', '.webm': 'video/webm', '.vtt': 'text/vtt; charset=utf-8',
};
const hidden = (parts: string[]) => parts.some((p) => p.startsWith('.') || p.toLowerCase() === 'node_modules');

// The answer to one path: a page, a file, or undefined (404). The path is judged as it was sent, before anything resolves its "..", and again as the real path on disk
const answer = (target: string, index?: () => string): { type: string; body: string | Buffer } | undefined => {
  const cut = target.indexOf('?'), query = new URLSearchParams(cut < 0 ? '' : target.slice(cut));
  let path: string; try { path = decodeURIComponent(cut < 0 ? target : target.slice(0, cut)); } catch { return; }
  if (!path.startsWith('/') || /[\\\0]/.test(path) || hidden(path.split('/'))) return;
  if (path === '/') return index && { type: TYPES['.html'], body: index() };
  const card = /^\/components\/([^/]+)\/preview\.html$/.exec(path)?.[1];
  if (card && cards().some((c) => c.name === card)) return { type: TYPES['.html'], body: cardPage(card, query) };
  let file: string; try { file = realpathSync(join(ROOT, path.replace(/^\/assets\/fonts\//, '/exports/fonts/'))); } catch { return; }
  if (!file.startsWith(ROOT + sep) || hidden(relative(ROOT, file).split(sep))) return;
  let body: string | Buffer; try { body = readFileSync(file); } catch (e) { if ((e as NodeJS.ErrnoException).code === 'EISDIR') return; throw e; }
  // The bundle repeats the @font-face rules for a card that is opened from disk; here the rules that a product gets are tested, so each face is there once. A display face
  // is optional: on a slow machine the first paint would keep the stand-in, and the picture would depend on the speed of the machine
  if (path === '/components/bundle.css') body = body.toString('utf8').replace(/@font-face\s*\{[^}]*\}\n?/g, '');
  if (path === '/exports/fonts/font-face.css') body = body.toString('utf8').replaceAll('font-display: optional', 'font-display: block');
  return { type: TYPES[extname(file).toLowerCase()] ?? 'text/plain; charset=utf-8', body };
};

export const serve = (host: string, port: number, index?: () => string): Promise<{ server: Server; port: number }> => new Promise((resolve, reject) => {
  const server = createServer((req, res) => {
    const send = (status: number, type: string, body: string | Buffer) => { res.writeHead(status, { 'Content-Type': type, 'Content-Length': Buffer.byteLength(body), 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'self' 'unsafe-inline' data: blob:; base-uri 'none'; form-action 'none'; frame-ancestors 'self'" }); res.end(req.method === 'HEAD' ? undefined : body); };
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.setHeader('Allow', 'GET, HEAD'); send(405, 'text/plain; charset=utf-8', 'Method not allowed\n'); return; }
    try { const found = answer(req.url ?? '/', index); if (found) send(200, found.type, found.body); else send(404, 'text/plain; charset=utf-8', 'Not found\n'); }
    catch (e) { console.error(e); send(500, 'text/plain; charset=utf-8', 'This page could not be built; the terminal shows why\n'); }
  });
  server.once('error', reject);
  server.listen(port, host, () => resolve({ server, port: (server.address() as { port: number }).port }));
});
