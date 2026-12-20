// AK Default — negative tests of the QA runner (1.0.1 audit, findings P2-05, P2-06, P2-11 to P2-27, DS101A-05 and DS101A-06). Each case breaks one thing in a temporary copy of the design system and
// names the finding (or the refusal, exit 2) that run.ts must give; a "clean" case must stay without findings. The tree itself is never changed.
// Usage: node negative.test.ts [--case P2-14,P2-17] [--old <qa folder>]
//   --old runs the same cases with the run.ts and accepted.json of an older version, to show that it missed them: a case passes when the old runner
//   gives no finding and no refusal. A crash, a run without a result file or any finding of the old runner is a failure. Exit code 1 when any case fails.
// The release harness (ai/prep/evidence/ds-1.0.1/negative-tests/run-negative-tests.sh) runs this file with the other negative tests.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const opt = (k: string) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? undefined : process.argv[i + 1]; };
const OLD = opt('old'), WANTED = opt('case')?.split(',');
type Found = { rule: string; page: string; mode: string; detail: string; density?: string; dir?: string; width?: number };
type Case = { id: string; what: string; args: string; setup: (d: string) => void; env?: (d: string) => Record<string, string>; old?: 'reports'; expect: 'clean' | { stop: RegExp } | { finding: (f: Found) => boolean } };

const edit = (file: string, from: string | RegExp, to: string) => { const s = readFileSync(file, 'utf8'); const n = s.replace(from, () => to); if (n === s) throw new Error(`fixture: ${basename(file)} does not contain ${from}`); writeFileSync(file, n); };
// The Divider card, replaced by a bare page with an Arabic RTL panel and the fixture in the English one
const card = (html: string, head = '') => (d: string) => writeFileSync(join(d, 'components', 'Divider', 'preview.html'), `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Fixture</title><style>.fx-row { display: flex; flex-wrap: wrap; gap: 40px; padding: 16px; }</style>${head}</head>
<body class="pv"><div class="pv-dirs"><section class="pv-panel" dir="rtl" lang="ar" aria-label="العربية"><p>نص</p></section>
<section class="pv-panel" dir="ltr" lang="en" aria-label="English"><p>Text</p>${html}</section></div></body></html>
`);
const tail = (page: string, html: string) => (d: string) => edit(join(d, 'components', page, 'preview.html'), '</body>', `${html}</body>`);
const tokens = (from: string | RegExp, to: string) => (d: string) => edit(join(d, 'tokens.css'), from, to);
const bundle = (css: string) => (d: string) => { const f = join(d, 'components', 'bundle.css'); writeFileSync(f, `${readFileSync(f, 'utf8')}\n${css}\n`); };
const all = (...f: ((d: string) => void)[]) => (d: string) => f.forEach((x) => x(d));
const shots = (d: string) => { const r = spawnSync('node', ['run.ts', '--only', 'Divider', '--modes', 'light', '--densities', 'default', '--visual'], { cwd: join(d, 'qa'), encoding: 'utf8' }); if (r.status !== 0) throw new Error(`fixture: the baseline run failed\n${r.stdout}${r.stderr}`); cpSync(join(d, 'qa', 'visual'), join(d, 'base'), { recursive: true }); };
const D = '--only Divider --modes light --densities default', DT = `${D},touch`;
const range = (style: string, over = '') => `<style>${style}</style><div style="block-size: 1400px"></div><fieldset class="ak-slider ak-fieldset" style="position: relative"><legend class="label">Budget</legend><div class="ak-slider__track"><span class="ak-slider__rail"></span><input type="range" min="0" max="100" value="20" aria-label="Minimum"><input type="range" min="0" max="100" value="80" aria-label="Maximum"></div>${over}</fieldset>`;
const label = 'A long customer label that cannot fit in one hundred pixels';
const ELL = 'inline-size: 100px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; block-size: 48px';
const rule = (r: string, detail = /./, more: (f: Found) => boolean = () => true) => ({ finding: (f: Found) => f.rule === r && detail.test(f.detail) && more(f) });

const CASES: Case[] = [
  { id: 'base', what: 'the bare fixture page has no finding', args: DT, setup: card('<div class="fx-row"><button type="button" class="ak-btn" data-variant="primary">Save</button></div>'), expect: 'clean' },
  { id: 'P2-05b', what: 'a rating option of 44 x 44 px inside APP', args: DT, setup: card('<div data-ak-platform="app" style="padding: 8px"><div role="radiogroup" aria-label="Rating"><label style="all: revert; display: inline-grid; place-items: center; inline-size: 44px; block-size: 44px">1<input type="radio" name="r" value="1" style="all: revert"></label></div></div>'), expect: rule('app-control-size', /^label "1" 44x44/) },
  { id: 'P2-06b', what: 'a compact button on mobile Web that has no --ak-hit', args: D, setup: card('<div data-ak-platform="web" data-ak-density="compact" style="--ak-hit: initial; padding: 8px"><button type="button" class="ak-btn" data-variant="secondary">Save all</button></div>'), expect: rule('touch-target-size', /Save all" \d+x32/, (f) => f.density === 'mobile-web') },
  { id: 'P2-11a', what: 'a listed card loses its preview', args: '--only Button --modes light --densities default', setup: (d) => rmSync(join(d, 'components', 'Divider', 'preview.html')), expect: { stop: /without components\/<Card>\/preview\.html: Divider/ } },
  { id: 'P2-11b', what: 'a preview that is not listed', args: D, setup: (d) => cpSync(join(d, 'components', 'Divider'), join(d, 'components', 'Extra'), { recursive: true }), expect: { stop: /not listed in qa\/cards\.json: Extra/ } },
  { id: 'P2-11c', what: 'an ARIA baseline without a card', args: D, setup: (d) => cpSync(join(d, 'qa', 'aria', 'Divider.yml'), join(d, 'qa', 'aria', 'Gone.yml')), expect: { stop: /ARIA baseline but not listed in qa\/cards\.json: Gone/ } },
  { id: 'P2-12', what: 'an active low-contrast label replaces a disabled sample, the count stays 4', args: '--only ColorRoles --modes light --densities default', setup: tail('ColorRoles', '<script>{ const b = document.querySelector(\'[data-ak-variant="dark"] .b-dis\'); b.className = "btn"; b.textContent = "Pay now"; b.style.color = "#5f5a55"; }</script>'), expect: rule('color-contrast', /^4 node.*Pay now/) },
  { id: 'P2-13a', what: 'a wide control overflows in place of a removed specimen row', args: '--only TypeSpecimen --modes light --densities default', setup: all((d) => edit(join(d, 'components', 'TypeSpecimen', 'preview.html'), /\n *\['mono-md'.*\n/, '\n'), tail('TypeSpecimen', '<button type="button" class="wide-control" style="all: revert; inline-size: 560px; block-size: 48px">Wide control</button>')), expect: rule('horizontal-scroll', /wide-control/) },
  { id: 'P2-13b', what: 'an accepted specimen row grows by 400 px', args: '--only TypeSpecimen --modes light --densities default', setup: tail('TypeSpecimen', '<style>@media (max-width: 500px) { .display-2xl { padding-inline-end: 400px; } }</style>'), expect: rule('horizontal-scroll', /./, (f) => Number(/scrollWidth (\d+)/.exec(f.detail)?.[1]) > 735) },
  { id: 'P2-14', what: 'a 20 x 20 px button with free space around it', args: D, setup: card('<div class="fx-row"><button type="button" aria-label="Small" style="all: revert; box-sizing: border-box; inline-size: 20px; block-size: 20px; padding: 0"></button></div>'), expect: rule('target-size', /Small 20\.0x20\.0/) },
  { id: 'P2-15a', what: 'the touch target token is 0px', args: DT, setup: tokens('--size-target-touch: 44px;', '--size-target-touch: 0px;'), expect: rule('density-platform', /token --size-target-touch: "0px"/) },
  { id: 'P2-15b', what: 'the touch density height token is missing', args: D, setup: tokens(/--density-control-height-touch: 48px;/, ''), expect: rule('density-platform', /token --density-control-height-touch: ""/) },
  { id: 'P2-16a', what: 'a 10 px slider thumb below the fold', args: DT, setup: card(range('.ak-slider { --ak-slider-thumb-box: 10px !important; --ak-slider-thumb-pad: 0px !important; }')), expect: rule('touch-target-size', /thumb 1[01]x1[01]/) },
  { id: 'P2-16b', what: 'a slider whose thumbs are covered', args: DT, setup: card(range('', '<div style="position: absolute; inset: 0"></div>')), expect: rule('range-thumb-not-hit', /input/) },
  { id: 'P2-17', what: 'two 44 px buttons that overlap inside one parent', args: DT, setup: card('<div style="padding: 16px"><button type="button" class="ak-btn" data-variant="secondary" style="inline-size: 120px">First</button><button type="button" class="ak-btn" data-variant="secondary" style="inline-size: 120px; margin-inline-start: -24px">Second</button></div>'), expect: rule('touch-target-overlap', /First.*Second/) },
  { id: 'P2-17b', what: 'a button group whose neighbours share their border line', args: DT, setup: card('<div class="ak-btngroup" role="group" aria-label="View"><button type="button" class="ak-btn" data-variant="secondary" style="inline-size: 120px">First</button><button type="button" class="ak-btn" data-variant="secondary" style="inline-size: 120px">Second</button></div>'), expect: 'clean' },
  { id: 'P2-17c', what: 'a button group whose neighbours overlap by 8 px', args: DT, setup: card('<div class="ak-btngroup" role="group" aria-label="View"><button type="button" class="ak-btn" data-variant="secondary" style="inline-size: 120px">First</button><button type="button" class="ak-btn" data-variant="secondary" style="inline-size: 120px; margin-inline-start: -8px">Second</button></div>'), expect: rule('touch-target-overlap', /First.*Second/) },
  { id: 'P2-18', what: 'a hover colour at 4.497:1', args: D, setup: card('<div class="fx-row"><button type="button" class="fx">Rounded</button></div>', '<style>.fx { all: revert; min-inline-size: 96px; min-block-size: 48px; background: #fff !important; color: #000; } .fx:hover { color: #777773; }</style>'), expect: rule('hover-contrast', /Rounded 4\.49\d:1/) },
  { id: 'P2-19a', what: 'SVG text on an 80 % black layer', args: D, setup: card('<div style="background: #fff"><div style="background: rgba(0, 0, 0, 0.8); padding: 16px"><svg width="120" height="24" role="img" aria-label="Chart"><text x="0" y="16" font-size="14" fill="#595959">Total</text></svg></div></div>'), expect: rule('svg-text-contrast', /Total/) },
  { id: 'P2-19b', what: 'SVG text with fill-opacity 0.7 (5.7:1 when it is applied once)', args: D, setup: card('<div style="background: #fff; padding: 16px"><svg width="120" height="24" role="img" aria-label="Chart"><text x="0" y="16" font-size="14" fill="#202020" fill-opacity="0.7">Total</text></svg></div>'), old: 'reports', expect: 'clean' },
  { id: 'P2-20', what: 'a button under a transparent layer', args: D, setup: card('<div class="fx-row" style="position: relative"><button type="button" class="ak-btn" data-variant="secondary">Covered</button><div style="position: absolute; inset: 0"></div></div>'), expect: rule('state-not-measured', /Covered.*intercepts pointer events/) },
  { id: 'P2-21a', what: 'Tab cycles between two buttons, the last one is never reached', args: D, setup: card('<div class="fx-row"><button type="button" class="ak-btn" data-variant="secondary">One</button><button type="button" class="ak-btn" data-variant="secondary" id="a">Two</button><button type="button" class="ak-btn" data-variant="secondary" id="b">Three</button></div><button type="button" class="ak-btn" data-variant="secondary">Four</button><script>document.getElementById("b").addEventListener("keydown", (e) => { if (e.key === "Tab") { e.preventDefault(); document.getElementById("a").focus(); } });</script>'), expect: rule('focus-trap', /Two/) },
  { id: 'P2-21b', what: 'focus wraps to the first stop before the last control', args: D, setup: card('<div class="fx-row"><button type="button" class="ak-btn" data-variant="secondary" id="a">One</button><button type="button" class="ak-btn" data-variant="secondary" id="b">Two</button></div><button type="button" class="ak-btn" data-variant="secondary">Three</button><script>document.getElementById("b").addEventListener("keydown", (e) => { if (e.key === "Tab") { e.preventDefault(); document.getElementById("a").focus(); } });</script>'), expect: rule('focus-stop-unreached', /Three/) },
  { id: 'P2-22', what: 'a pressed and disabled button that shows only "pressed" in forced colours', args: D, setup: card('<div class="fx-row"><button type="button" class="fx" aria-pressed="true" aria-disabled="true">Bold</button></div>', '<style>.fx { all: revert; min-inline-size: 96px; min-block-size: 48px; border: 0; background: #fff; -webkit-text-fill-color: #000; forced-color-adjust: none !important; } .fx[aria-pressed="true"]::before { content: "\u2713 "; font-size: 24px; } .fx:focus-visible { outline: 4px solid #000; outline-offset: 4px; }</style>'), expect: rule('state-not-visible', /^disabled: Bold/) },
  { id: 'P2-23', what: 'a script error 1.2 s after load', args: D, setup: card('<div class="fx-row"><button type="button" class="ak-btn" data-variant="secondary">One</button><button type="button" class="ak-btn" data-variant="secondary">Two</button></div><script>setTimeout(() => { throw new Error("late failure"); }, 1200);</script>'), expect: rule('page-error', /late failure/) },
  { id: 'P2-24a', what: '--compare with a folder that does not exist', args: `${D} --visual --compare ../no-such-folder`, setup: card(''), expect: { stop: /no folder/ } },
  { id: 'P2-24b', what: '--compare with one baseline image missing', args: `${D} --visual --compare ../base`, setup: all(card(''), shots, (d) => rmSync(join(d, 'base', 'Divider-dark-1280.png'))), expect: { stop: /Divider-dark-1280\.png \(missing/ } },
  { id: 'P2-24c', what: '--compare with the output folder', args: `${D} --visual --compare visual`, setup: all(card(''), shots), expect: { stop: /must not be the output folder/ } },
  { id: 'P2-24d', what: '--compare with a good baseline of the same page', args: `${D} --visual --compare ../base`, setup: all(card(''), shots), expect: 'clean' },
  { id: 'P2-25a', what: 'the grid loses its scroll padding in compact RTL only', args: '--only DataGrid --modes light --densities default,compact', setup: bundle('[dir="rtl"][data-ak-density="compact"] .ak-table-wrap { scroll-padding: 0 !important; }'), expect: rule('frozen-column-overlap', /./, (f) => f.density === 'compact' && f.dir === 'rtl') },
  { id: 'P2-25b', what: 'no column is frozen any more', args: '--only DataGrid --modes light --densities default', setup: bundle('.ak-grid :is(th, td) { position: static !important; }'), expect: rule('frozen-column-not-measured') },
  { id: 'P2-26a', what: 'a cut label inside a nested span, without a title', args: D, setup: card(`<div style="${ELL}"><span>${label}</span></div>`), expect: rule('text-clipped', /ellipsis without the full text/) },
  { id: 'P2-26b', what: 'the same label with its full text in a title', args: D, setup: card(`<div style="${ELL}" title="${label}"><span>${label}</span></div>`), expect: 'clean' },
  { id: 'A-05a', what: 'a 16 px control with a fallback role list and no tabindex', args: D, setup: card('<div class="fx-row"><span role="button link" style="display: inline-block; inline-size: 16px; block-size: 16px; font-size: 10px; line-height: 16px">On</span></div>'), expect: rule('target-size', /On 16\.0x16\.0/) },
  { id: 'A-05b', what: 'a 16 px selectable native table row without a role', args: D, setup: card('<table role="grid" aria-label="Files" style="all: revert; border-spacing: 0; font-size: 10px; line-height: 12px"><tbody><tr aria-selected="false"><td style="padding: 2px 4px">Contract</td></tr></tbody></table>'), expect: rule('target-size', /Contract \d+\.\dx16\.0/) },
  { id: 'A-06', what: 'a 16 px tree row behind a hidden description', args: DT, setup: card('<ul class="ak-tree" role="tree" aria-label="Folders"><li class="ak-treeitem" role="treeitem" aria-expanded="true" aria-label="Reports"><span hidden>Folder with one file</span><div class="ak-treeitem__row" style="min-block-size: 0; block-size: 16px"><span>Reports</span></div><ul role="group"><li class="ak-treeitem" role="treeitem" aria-label="May"><div class="ak-treeitem__row"><span>May</span></div></li></ul></li></ul>'), expect: rule('touch-target-size', /ak-treeitem__row "Reports" \d+x16/) },
  { id: 'P2-27a', what: 'AXE_PATH points to a script that never reports', args: D, setup: all(card('<img src="data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=" width="32" height="32">'), (d) => writeFileSync(join(d, 'fake-axe.js'), 'window.axe = { run: async () => ({ violations: [] }) };')), env: (d) => ({ AXE_PATH: join(d, 'fake-axe.js') }), expect: rule('image-alt') },
  { id: 'P2-27b', what: 'the installed axe.min.js was changed', args: D, setup: (d) => { const m = join(d, 'qa', 'node_modules'); rmSync(m); mkdirSync(m); for (const x of readdirSync(join(HERE, 'node_modules'))) if (x !== 'axe-core') symlinkSync(join(HERE, 'node_modules', x), join(m, x)); cpSync(join(HERE, 'node_modules', 'axe-core'), join(m, 'axe-core'), { recursive: true }); writeFileSync(join(m, 'axe-core', 'axe.min.js'), `${readFileSync(join(m, 'axe-core', 'axe.min.js'), 'utf8')}\n// changed`); }, expect: { stop: /axe-core is 4\.10\.3 \(sha256/ } },
];

const unknown = (WANTED ?? []).filter((w) => !CASES.some((c) => c.id.startsWith(w))); if (unknown.length) { console.error(`unknown --case: ${unknown.join(', ')}`); process.exit(2); }
let failed = 0;
for (const c of CASES.filter((x) => !WANTED || WANTED.some((w) => x.id.startsWith(w)))) {
  const d = mkdtempSync(join(tmpdir(), 'ak-qa-neg-')); let ok = false, got = '';
  try {
    cpSync(join(HERE, '..'), d, { recursive: true, filter: (p) => !/[\\/](node_modules|platforms|results|visual)$/.test(p) });
    symlinkSync(join(HERE, 'node_modules'), join(d, 'qa', 'node_modules'));
    if (OLD) for (const f of ['run.ts', 'accepted.json']) cpSync(join(OLD, f), join(d, 'qa', f));
    c.setup(d);
    const r = spawnSync('node', ['run.ts', ...c.args.split(' ')], { cwd: join(d, 'qa'), encoding: 'utf8', env: { ...process.env, ...(c.env?.(d) ?? {}) } });
    const file = join(d, 'qa', 'results', 'latest.json'); const found: Found[] = r.status !== 2 && existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).findings : [];
    const e = c.expect; const hit = e !== 'clean' && 'finding' in e ? found.filter(e.finding) : [];
    const ran = (r.status === 0 && existsSync(file) && !found.length) || (r.status === 1 && found.length > 0); // a crash exits 1 as well, but leaves no result
    const reported = e === 'clean' ? r.status === 1 && found.length > 0 : 'stop' in e ? r.status === 2 && e.stop.test(r.stderr) : r.status === 1 && hit.length > 0;
    ok = !OLD ? (e === 'clean' ? ran && !reported : reported) : e === 'clean' ? ran && reported === (c.old === 'reports') : ran && !reported && !found.length; // an old runner that reports anything at all did not miss the case
    const say = (f?: Found) => (f ? `${f.rule} @${f.mode}${f.density ? `@${f.density}` : ''}${f.dir === 'rtl' ? '@rtl' : ''}: ${f.detail}` : ''); const first = hit[0] ?? found[0];
    got = `exit ${r.status}, ${found.length} finding(s)${r.status === 2 ? `, ${r.stderr.trim().split('\n')[0]}` : first ? `, ${say(first)}` : ''}`;
    if (r.status !== 0 && r.status !== 1 && r.status !== 2) got += r.stderr.slice(0, 400);
  } catch (e) { got = String(e).slice(0, 600); } finally { rmSync(d, { recursive: true, force: true }); }
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${c.id.padEnd(7)} ${c.what}${OLD && ok && c.expect !== 'clean' ? ' (the old runner missed it)' : ''}\n         ${got.slice(0, 300)}`);
}
console.log(failed ? `FAILED ${failed}` : `NEGATIVE TESTS OK${OLD ? ' (old runner)' : ''}`);
process.exit(failed ? 1 : 0);
