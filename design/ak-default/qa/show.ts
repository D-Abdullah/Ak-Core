// AK Default — viewer: every card in a browser, in each language, mode, density and width. Read-only; no outside requests.
// Usage: node show.ts [--port 4173] [--lan]    --lan also answers other devices on the same network, such as a phone.
import { createSocket } from 'node:dgram';
import { networkInterfaces } from 'node:os';
import { parseArgs } from 'node:util';
import { cards, DENSITIES, fontsShipped, LANGS, MODES, serve, styles } from './card-page.ts';

const usage = (msg: string): never => { console.error(`qa/show.ts: ${msg}\nUsage: node show.ts [--port 4173] [--lan]`); process.exit(2); };
const options = () => { try { return parseArgs({ options: { port: { type: 'string', default: '4173' }, lan: { type: 'boolean', default: false } } }).values; } catch (e) { return usage((e as Error).message); } };
const { port: wanted, lan } = options();
if (!/^\d{1,5}$/.test(wanted) || Number(wanted) > 65535) usage(`--port needs a number from 0 to 65535, not "${wanted}"`);

const WIDTHS = ['390', '768', '1280', 'full'];
const LABELS: Record<string, string> = { ar: 'Arabic', en: 'English', light: 'Light', dark: 'Dark', hc: 'High contrast', 'hc-dark': 'High contrast dark', default: 'Default', compact: 'Compact', touch: 'Touch', full: 'Full' };

// Runs in the browser. The address holds the settings; a value that is not a choice of its control falls back to the first one
const CLIENT = `
const $ = (id) => document.getElementById(id), KEYS = ['lang', 'mode', 'density', 'width'];
const links = [...document.querySelectorAll('[data-card]')];
let card = '';
const settings = () => Object.fromEntries(KEYS.map((k) => [k, $(k).value]));
const address = (name) => '/?' + new URLSearchParams({ card: name, ...settings(), ...($('q').value ? { q: $('q').value } : {}) });
const filter = () => {
  const q = $('q').value.trim().toLowerCase(); let n = 0;
  for (const s of document.querySelectorAll('[data-group]')) {
    let any = false;
    for (const a of s.querySelectorAll('[data-card]')) { const hit = (a.dataset.card + ' ' + s.dataset.group).toLowerCase().includes(q); a.parentElement.hidden = !hit; if (hit) { any = true; n++; } }
    s.hidden = !any;
  }
  $('count').textContent = n + ' of ' + links.length + ' cards';
};
const update = () => {
  const s = settings(), alone = '/components/' + card + '/preview.html?' + new URLSearchParams({ lang: s.lang, mode: s.mode, density: s.density });
  document.documentElement.dataset.theme = s.mode;
  document.title = card + ' — AK Default viewer';
  $('name').textContent = card; $('alone').href = alone; $('frame').title = card;
  $('frame').style.inlineSize = s.width === 'full' ? '100%' : s.width + 'px';
  if ($('frame').getAttribute('data-at') !== alone) { $('frame').setAttribute('data-at', alone); $('frame').contentWindow.location.replace(alone); }
  for (const a of links) { a.href = address(a.dataset.card); if (a.dataset.card === card) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
};
const load = () => {
  const p = new URLSearchParams(location.search);
  for (const k of KEYS) { const v = p.get(k), o = [...$(k).options]; $(k).value = o.some((x) => x.value === v) ? v : o[0].value; }
  $('q').value = p.get('q') || '';
  card = links.some((a) => a.dataset.card === p.get('card')) ? p.get('card') : links[0].dataset.card;
  filter(); update();
};
for (const k of KEYS) $(k).addEventListener('change', () => { history.replaceState(null, '', address(card)); update(); });
$('q').addEventListener('input', () => { history.replaceState(null, '', address(card)); filter(); update(); });
for (const a of links) a.addEventListener('click', (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; // a new tab or window
  e.preventDefault(); card = a.dataset.card; history.pushState(null, '', address(card)); update(); $('view').scrollIntoView({ block: 'nearest' });
});
addEventListener('popstate', load);
load();`;

const CSS = `
body { margin: 0; background: var(--color-bg-canvas); color: var(--color-text-primary); font-family: var(--font-text); display: grid; grid-template-columns: var(--size-sidebar-expanded) minmax(0, 1fr); min-block-size: 100vh; }
[hidden] { display: none !important; }
nav { position: sticky; inset-block-start: 0; block-size: 100vh; overflow: auto; box-sizing: border-box; padding: var(--space-inset-md); background: var(--color-bg-surface); border-inline-end: var(--border-width-default) solid var(--color-border-default); }
nav h2 { margin: var(--space-stack-md) 0 var(--space-stack-xs); color: var(--color-text-muted); }
nav ul { list-style: none; margin: 0; padding: 0; }
nav .ak-navitem:focus-visible { outline: var(--border-width-focus) solid var(--color-focus-ring); outline-offset: calc(var(--border-width-focus) * -1); }
#count { color: var(--color-text-muted); margin: var(--space-stack-xs) 0 0; }
main { display: flex; flex-direction: column; gap: var(--space-stack-md); padding: var(--space-inset-md); min-inline-size: 0; block-size: 100vh; box-sizing: border-box; position: sticky; inset-block-start: 0; }
header { display: flex; flex-wrap: wrap; align-items: end; gap: var(--space-inline-md); }
h1 { margin: 0; flex: 1 1 100%; }
header .ak-field { inline-size: var(--space-160); }
#stage { flex: 1; min-block-size: 0; overflow: auto; }
iframe { display: block; box-sizing: content-box; block-size: calc(100% - 2 * var(--border-width-default)); margin-inline: auto; border: 0; outline: var(--border-width-default) solid var(--color-border-default); outline-offset: calc(var(--border-width-default) * -1); background: var(--color-bg-canvas); }
@media (max-width: 767px) { body { grid-template-columns: minmax(0, 1fr); } nav { position: static; block-size: auto; max-block-size: 40vh; border-inline-end: 0; border-block-end: var(--border-width-default) solid var(--color-border-default); } header .ak-field { flex: 1 1 40%; } }`;

const index = () => {
  const all = cards(), groups = [...new Set(all.map((c) => c.group))].sort();
  const choice = (id: string, label: string, values: string[]) => `<div class="ak-field"><label class="ak-field__label label" for="${id}">${label}</label><div class="ak-control" data-select><select id="${id}">${values.map((v) => `<option value="${v}">${LABELS[v] ?? `${v} px`}</option>`).join('')}</select><svg class="ak-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9.5l6 6 6-6"/></svg></div></div>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>AK Default viewer</title>
${styles()}
<style>${CSS}</style>
</head>
<body>
<nav aria-label="Cards">
<div class="ak-field"><label class="ak-field__label label" for="q">Filter cards</label><div class="ak-control"><input id="q" type="search" autocomplete="off"></div></div>
<p id="count" class="caption" role="status"></p>
${groups.map((g) => `<section data-group="${g}"><h2 class="overline">${g}</h2><ul>${all.filter((c) => c.group === g).map((c) => `<li><a class="ak-navitem body-sm" data-card="${c.name}" href="/?card=${c.name}">${c.name}</a></li>`).join('')}</ul></section>`).join('\n')}
</nav>
<main id="view">
<header><h1 class="heading-md" id="name"></h1>
${choice('lang', 'Language', LANGS)}${choice('mode', 'Mode', MODES)}${choice('density', 'Density', DENSITIES)}${choice('width', 'Width', WIDTHS)}
<a class="ak-btn" data-variant="secondary" id="alone" target="_blank" href="/">Open alone</a></header>
<div id="stage"><iframe id="frame" title="Card"></iframe></div>
</main>
<script>${CLIENT}</script>
</body>
</html>`;
};

// The address of this computer on its network: the one the system would use to leave it. Connecting a UDP socket only picks the route, nothing is sent
// (192.0.2.1 is a documentation address). Without a route, every outside address of this computer is named
const lanAddresses = () => new Promise<string[]>((resolve) => {
  const socket = createSocket('udp4'), all = () => Object.values(networkInterfaces()).flatMap((x) => x ?? []).filter((x) => x.family === 'IPv4' && !x.internal).map((x) => x.address);
  const done = (found: string[]) => { socket.close(); resolve(found); };
  socket.once('error', () => done(all()));
  socket.connect(9, '192.0.2.1', () => done([socket.address().address]));
});

try {
  const { port } = await serve(lan ? '0.0.0.0' : '127.0.0.1', Number(wanted), index);
  console.log(`AK Default viewer: http://127.0.0.1:${port}/`);
  if (lan) for (const a of await lanAddresses()) console.log(`On the phone (same Wi-Fi): http://${a}:${port}/`);
  if (!fontsShipped()) console.log('Note: exports/fonts/ holds no font files yet, so text uses the fonts of the device.');
  console.log('Stop with Ctrl+C.');
} catch (e) { console.error(`qa/show.ts: ${(e as NodeJS.ErrnoException).code === 'EADDRINUSE' ? `port ${wanted} is in use; choose another one with --port` : (e as Error).message}`); process.exit(1); }
