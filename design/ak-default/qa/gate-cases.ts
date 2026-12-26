// AK Default — negative cases for two gate scripts: what theme-pages.ts may pass as "0 findings", and how run.ts judges targets under a sticky part and texts that axe drops.
// negative.test.ts runs them with the rest; this file only says what each fixture breaks and what the gate must answer. It runs nothing on its own.
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

type Found = { rule: string; page: string; mode: string; detail: string };
type Setup = (d: string) => void;
type Tools = {
  files: string[]; root: string; here: string;
  node: (args: string[], cwd: string) => Promise<{ status: number | null; stdout: string }>;
  card: (html: string, head?: string) => Setup;
  rule: (name: string, detail?: RegExp) => { finding: (f: Found) => boolean };
};

const append = (file: string, text: string) => writeFileSync(file, `${readFileSync(file, 'utf8')}\n${text}\n`);

export function gateCases({ files, root, here, node, card, rule }: Tools) {
  // One template with one theme, in a copy that one fixture has changed; `wrong` says what is missing in the answer
  const themed = (id: string, what: string, change: Setup, status: number, said: RegExp[]) => ({ id, what, check: async () => {
    const d = mkdtempSync(join(tmpdir(), 'ak-qa-neg-'));
    try {
      for (const f of files) { mkdirSync(dirname(join(d, f)), { recursive: true }); copyFileSync(join(root, f), join(d, f)); }
      symlinkSync(join(here, 'node_modules'), join(d, 'qa', 'node_modules'));
      change(d);
      const r = await node(['theme-pages.ts', '--only', 'TemplateCart', '--theme', 'demo-forest'], join(d, 'qa'));
      const missing = said.filter((s) => !s.test(r.stdout));
      return r.status === status && !missing.length ? '' : `exit ${r.status}, not said: ${missing.join(' ')}; ${r.stdout.trim().split('\n').slice(0, 4).join(' ')}`;
    } finally { rmSync(d, { recursive: true, force: true }); }
  } });
  const css = (text: string): Setup => (d) => append(join(d, 'components', 'bundle.css'), text);
  const arabic = (mode: string) => `html[lang="ar"][data-theme="${mode}"] [data-ak-component="TemplateCart"]`;
  // a one-letter text that axe leaves undecided, black on its own white box, inside a group at a quarter of its opacity: 1.8:1 on the screen
  const faded: Setup = (d) => { const f = join(d, 'components', 'TemplateCart', 'preview.html'), s = readFileSync(f, 'utf8'), at = s.indexOf('</p>', s.indexOf('<p class="pv-title'));
    writeFileSync(f, `${s.slice(0, at + 4)}<div style="background: #fff"><div style="opacity: 0.25"><p style="background: #fff; color: #000">x</p></div></div>${s.slice(at + 4)}`); };

  const checks = [
    themed('GT-base', 'theme pages: the unchanged template has no finding', () => {}, 0, [/THEMES ON PAGES OK/]),
    themed('GT-01a', 'theme pages: the whole template is not shown in Arabic in dark mode', css(`${arabic('dark')} { display: none; }`), 1, [/TemplateCart: the template is not shown/, /demo-forest ar dark 390px/]),
    themed('GT-01b', 'theme pages: the cart lines are hidden in Arabic in dark mode only', css(`${arabic('dark')} .ak-com-lines { visibility: hidden; }`), 1, [/TemplateCart: shows \d+ texts, \d+ in another mode/, /demo-forest ar dark/]),
    themed('GT-01c', 'theme pages: Arabic text in light grey, which axe does not judge', css(`${arabic('light')} .ak-com-line__text :is(h2, .ak-field__hint) { color: #eeeeee !important; }`), 1, [/TemplateCart: contrast .*ak-com-line.*\(measured\)/, /demo-forest ar light/]),
    themed('GT-03', 'theme pages: a text in a faded group with its own opaque box', faded, 1, [/TemplateCart: contrast [^\n]* 1\.\d+:1/]),
  ];

  // The target checks of run.ts under a sticky part, with touch density, where a 40 px button with an ::after of 48 px is a target of 48 px
  const args = '--only Divider --modes light --densities default,touch';
  const corner = '<style>.fx-g, .fx-s { all: revert; box-sizing: border-box; padding: 0; border: 2px solid #000; background: #fff; color: #000; } .fx-g { position: relative; inline-size: 40px; block-size: 40px; } .fx-g::after { content: ""; position: absolute; inset: -6px; } .fx-s { inline-size: 48px; block-size: 48px; } .fx-g:focus-visible, .fx-s:focus-visible { outline: 4px solid #000; outline-offset: 4px; }</style>';
  // the ::after stands 4 px outside each side of the button, and the sticky button begins 2 px inside that ring at one corner
  const beside = (gap: number) => card(`<div style="display: flex; align-items: flex-start; padding: 24px"><button type="button" class="fx-g" aria-label="Grown"></button><div style="position: sticky; inset-block-start: 0; margin-block-start: ${gap}px; margin-inline-start: ${gap - 40}px"><button type="button" class="fx-s" aria-label="Pinned"></button></div></div>`, corner);
  // axe takes joined Arabic letters for an icon ligature, and after three such texts it skips every later text of that font family without a word. The bare
  // fixture page gets three Arabic sentences first, so axe is in that state when it comes to what follows them
  const afterArabic = (inArabic: string, inEnglish: string): Setup => (d) => { card(inEnglish)(d); const f = join(d, 'components', 'Divider', 'preview.html');
    const first = ['التعليقات والمرفقات تبقى مع الطلب.', 'الطلبات المغلقة تبقى في الأرشيف سنتين.', 'يصلك إشعار عند تغيير حالة الطلب.'].map((t) => `<p>${t}</p>`).join('');
    const page = readFileSync(f, 'utf8'), out = page.replace('<p data-ak-component="Divider">نص عربي</p>', () => `<div data-ak-component="Divider">${first}${inArabic}</div>`);
    if (out === page) throw new Error('fixture: the Arabic paragraph of the bare card page has changed');
    writeFileSync(f, out); };
  const faint = 'background: #fff; color: #eeeeee', strong = 'background: #fff; color: #000';
  const text = (arabic: string, english: string) => afterArabic(`<p style="${arabic}">يمكنك تعديل الطلب قبل اعتماده.</p>`, `<p style="${english}">You can edit the request before it is approved.</p>`);
  const light = '--only Divider --modes light --densities default';

  const cases = [
    { id: 'TXT-1', what: 'faint Arabic text, which axe drops without reporting it', args: light, setup: text(faint, strong), expect: rule('undecided-contrast', /"يمكنك تعديل الطلب قبل اعتماده\." 1\.1/) },
    { id: 'TXT-2', what: 'faint English text behind an Arabic panel, dropped by axe in the same way', args: light, setup: text(strong, faint), expect: rule('undecided-contrast', /"You can edit the request before it is ap[^"]*" 1\.1/) },
    { id: 'TXT-3', what: 'the same texts in black on white', args: light, setup: text(strong, strong), expect: 'clean' as const },
    // a tall pinned button over the upper half of the window: it covers a button that is scrolled to the middle, not one that is scrolled to the end
    { id: 'GT-02a', what: 'a sticky target that covers another at the middle of the window, which can be scrolled clear of it', args, setup: card('<button type="button" class="fx-t" style="position: sticky; inset-block-start: 0; inline-size: 100%; block-size: 520px">Pinned</button><div style="block-size: 700px"></div><div class="fx-row"><button type="button" class="fx-t" tabindex="-1">Far</button></div><div style="block-size: 900px"></div>', '<style>.fx-t { all: revert; min-inline-size: 96px; min-block-size: 48px; background: #fff; color: #000; border: 2px solid #000; } .fx-t:focus-visible { outline: 4px solid #000; outline-offset: 4px; }</style>'), old: 'reports' as const, expect: 'clean' as const },
    { id: 'GT-02b', what: 'a sticky target over 2 x 2 px of a corner of the grown area of another', args, setup: beside(42), expect: rule('target-overlap', /(Grown.*Pinned|Pinned.*Grown)/) },
    { id: 'GT-02c', what: 'the same two targets 2 px apart', args, setup: beside(46), expect: 'clean' as const },
  ];
  return { checks, cases };
}
