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
  // a white box with a text and, between the two, something dark that is no ancestor of the text. The Arabic sentences first, or axe finds some of these itself
  const layered = (colour: string, layer: string, css = '') => afterArabic('', `<style>.fx-w { position: relative; padding: 16px; background: #fff; } .fx-l { position: absolute; inset: 0; background: #111; } ${css}</style><div class="fx-w">${layer}<p style="position: relative; margin: 0; color: ${colour}">Total amount due</p></div>`);
  const drawing = '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#777"/></svg>', file = `<img alt="" src="data:image/svg+xml,${encodeURIComponent(drawing)}">`;
  const avatar = (photo: string, opacity: number) => card(`<style>.fx-a > * { position: absolute; inset: 0; opacity: ${opacity}; }</style><div style="background: #fff"><span class="fx-a" role="img" aria-label="Layla Hassan" style="display: grid; place-items: center; position: relative; inline-size: 64px; block-size: 64px; color: #767676">LH${photo}</span></div>`);

  // a text in a white box and a veil that is painted over it
  const veiled = (colour: string, veil: string, words = 'Total amount due today') => afterArabic('', `<div style="position: relative; inline-size: 200px; background: #fff"><p style="margin: 0; color: ${colour}">${words}</p><div style="position: absolute; inset: 0; ${veil}"></div></div>`);
  // a header that stays at the top of the window, white on white there, and far down another faint text on a dark layer, to which the page must be scrolled
  const header = afterArabic('', '<style>.fx-d { position: relative; block-size: 3000px; background: #fff; } .fx-d::before { content: ""; position: absolute; inset: 0; background: #111; }</style><div style="background: #fff; block-size: 1500px"></div><div class="fx-d"><p style="position: absolute; inset-block-start: 1500px; color: #222">Other faint line</p></div><div style="position: fixed; inset-block-start: 0; z-index: 9; color: #fff"><p style="margin: 0">Total amount due</p></div>');
  // lines of a grey that is just dark enough on white, on a page longer than the window
  const lines = (over: string) => card(`<div style="background: #fff; color: #737373">${Array.from({ length: 40 }, (_, i) => `<p style="margin: 0; block-size: 40px">Order line ${i + 1}</p>`).join('')}${over}</div>`);

  const cases = [
    { id: 'TXT-1', what: 'faint Arabic text, which axe drops without reporting it', args: light, setup: text(faint, strong), expect: rule('undecided-contrast', /"يمكنك تعديل الطلب قبل اعتماده\." 1\.1/) },
    { id: 'TXT-2', what: 'faint English text behind an Arabic panel, dropped by axe in the same way', args: light, setup: text(strong, faint), expect: rule('undecided-contrast', /"You can edit the request before it is ap[^"]*" 1\.1/) },
    { id: 'TXT-3', what: 'the same texts in black on white', args: light, setup: text(strong, strong), expect: 'clean' as const },
    { id: 'LAY-1', what: 'dark text on a dark sibling that lies over the white box of the text', args: light, setup: layered('#222', '<div class="fx-l"></div>'), expect: rule('undecided-contrast', /"Total amount due" 1\.\d+:1/) },
    { id: 'LAY-2', what: 'dark text on a dark ::before layer', args: light, setup: layered('#222', '', '.fx-w::before { content: ""; position: absolute; inset: 0; background: #111; }'), expect: rule('undecided-contrast', /"Total amount due" 1\.\d+:1/) },
    { id: 'LAY-3', what: 'dark text on a dark shape of an SVG drawing', args: light, setup: layered('#222', '<svg aria-hidden="true" style="position: absolute; inset: 0; inline-size: 100%; block-size: 100%"><rect width="100%" height="100%" fill="#111"/></svg>'), expect: rule('undecided-contrast', /"Total amount due" 1\.\d+:1/) },
    { id: 'LAY-4', what: 'white text that stands outside its own dark box, on the white page', args: light, setup: card('<div style="background: #fff; padding-block-end: 64px"><div style="background: #111; block-size: 24px"><p style="margin: 0; padding-block-start: 40px; color: #fff">Total amount due</p></div></div>'), expect: rule('undecided-contrast', /"Total amount due" 1\.\d+:1/) },
    { id: 'LAY-5', what: 'white text on a dark sibling', args: light, setup: layered('#fff', '<div class="fx-l"></div>'), old: 'reports' as const, expect: 'clean' as const },
    { id: 'LAY-6', what: 'half translucent grey text on a dark sibling, 2:1 as it is drawn', args: light, setup: layered('rgb(136 136 136 / 0.5)', '<div class="fx-l"></div>'), expect: rule('undecided-contrast', /"Total amount due" [12]\.\d+:1 where something else is painted/) },
    { id: 'LAY-7', what: 'a text under an opaque sibling, of which nothing can be measured', args: light, setup: card('<div style="position: relative; background: #fff"><p style="margin: 0; color: #000">Total amount due</p><div style="position: absolute; inset: 0; background: #fff"></div></div>'), expect: rule('contrast-not-judged', /"Total amount due"/) },
    { id: 'LAY-8', what: 'the initials of an avatar under its photo', args: light, setup: avatar(file, 1), expect: 'clean' as const },
    { id: 'LAY-11', what: 'the initials of an avatar under a photo that is a drawing in the page', args: light, setup: avatar(drawing, 1), expect: 'clean' as const },
    { id: 'LAY-9', what: 'the same initials under a photo that lets them shine through', args: light, setup: avatar(file, 0.2), expect: rule('undecided-contrast', /"LH" [1-4]\.\d+:1/) },
    { id: 'LAY-10', what: 'white text on a dark sibling, with the white underline of its link through the letters', args: light, setup: layered('#fff', '<div class="fx-l"></div><p style="position: relative; margin: 0; color: #fff; text-decoration: underline; text-decoration-skip-ink: none; text-underline-offset: -6px"><span>Amount to pay</span></p>'), old: 'reports' as const, expect: 'clean' as const },
    { id: 'LAY-12', what: 'the shadow of a pinned bar on lines that can be scrolled clear of it', args: light, setup: lines('<div style="position: sticky; inset-block-end: 0; block-size: 40px; background: #fff; box-shadow: 0 -60px 0 rgb(0 0 0 / 0.2)"></div>'), expect: 'clean' as const },
    { id: 'LAY-13', what: 'a grey veil over the whole window, which no scrolling takes away', args: light, setup: lines('<div style="position: fixed; inset: 0; background: rgb(0 0 0 / 0.2)"></div>'), expect: rule('undecided-contrast', /"Order line \d+" [1-4]\.\d+:1/) },
    { id: 'LAY-14', what: 'grey text under a veil that lets three quarters of it through, 3.2:1 as it is drawn', args: light, setup: veiled('#6b6b6b', 'background: rgb(255 255 255 / 0.25)'), expect: rule('undecided-contrast', /"Total amount due today" 3\.[12]\d*:1/) },
    { id: 'LAY-15', what: 'black text of which only the first letters stand beside a white veil', args: light, setup: veiled('#000', 'inset-inline-start: 50px; background: rgb(255 255 255 / 0.7)'), expect: rule('undecided-contrast', /"Total amount due today" 2\.[01]\d*:1/) },
    { id: 'LAY-16', what: 'black text in a group of opacity 0.6 on a white sibling, 5.7:1 as it is drawn', args: light, setup: layered('#000; opacity: 0.6', '<div class="fx-l" style="background: #fff"></div>'), old: 'reports' as const, expect: 'clean' as const },
    { id: 'LAY-17', what: 'black text under a white veil of 40%, 5.7:1 as it is drawn', args: light, setup: veiled('#000', 'background: rgb(255 255 255 / 0.4)'), old: 'reports' as const, expect: 'clean' as const },
    { id: 'LAY-22', what: 'Arabic letters with many dots under a thin veil, 5:1 as they are drawn', args: light, setup: veiled('#5f5f5f', 'background: rgb(255 255 255 / 0.1)', '<span lang="ar" dir="rtl">يصلك إشعار عند تغيير حالة الطلب</span>'), expect: 'clean' as const },
    { id: 'LAY-18', what: 'a fixed white header on the white top of a page that is dark further down', args: light, setup: header, expect: rule('undecided-contrast', /"Total amount due" 1\.\d+:1/) },
    { id: 'LAY-19', what: 'white text in the corner of a dark circle, where the circle does not reach', args: light, setup: card('<div style="background: #fff"><div style="inline-size: 120px; block-size: 120px; border-radius: 50%; background: #111; color: #fff"><p style="margin: 0">Total amount due</p></div></div>'), expect: rule('undecided-contrast', /"Total amount due" 1\.\d+:1/) },
    { id: 'LAY-20', what: 'a text with z-index -1, behind the background of its parent', args: light, setup: card('<div style="isolation: isolate; background: #fff"><div style="background: #fff"><p style="position: relative; z-index: -1; margin: 0; color: #000">Total amount due</p></div></div>'), expect: rule('contrast-not-judged', /"Total amount due"/) },
    { id: 'LAY-21', what: 'dark text on the thick dark outline of a neighbour', args: light, setup: layered('#222', '<div style="position: absolute; inset-inline: 0; inset-block-start: -30px; block-size: 4px; outline: 60px solid #111"></div>'), expect: rule('undecided-contrast', /"Total amount due" 1\.\d+:1/) },
    { id: 'OFF-1', what: 'faint text of an element with display: contents', args: light, setup: card('<p style="background: #fff; color: #000">Total <span style="display: contents; color: #eee">amount due</span></p>'), expect: rule('undecided-contrast', /"amount due" 1\.1/) },
    { id: 'OFF-2', what: 'faint text in an inert part', args: light, setup: card('<div inert style="background: #fff"><p style="color: #eee">Total amount due</p></div>'), expect: rule('undecided-contrast', /"Total amount due" 1\.1/) },
    { id: 'OFF-3', what: 'a faint paragraph in a switched-off fieldset', args: light, setup: card('<fieldset disabled style="background: #fff"><p style="color: #eee">Total amount due</p></fieldset>'), expect: rule('undecided-contrast', /"Total amount due" 1\.1/) },
    { id: 'OFF-4', what: 'faint text of a switched-off button and of the label of a switched-off field', args: light, setup: card('<fieldset disabled style="background: #fff"><button type="button" style="background: #fff; color: #bbb; block-size: 48px">Save</button><label style="color: #bbb">Name <input style="block-size: 48px"></label></fieldset>'), expect: 'clean' as const },
    // a tall pinned button over the upper half of the window: it covers a button that is scrolled to the middle, not one that is scrolled to the end
    { id: 'GT-02a', what: 'a sticky target that covers another at the middle of the window, which can be scrolled clear of it', args, setup: card('<button type="button" class="fx-t" style="position: sticky; inset-block-start: 0; inline-size: 100%; block-size: 520px">Pinned</button><div style="block-size: 700px"></div><div class="fx-row"><button type="button" class="fx-t" tabindex="-1">Far</button></div><div style="block-size: 900px"></div>', '<style>.fx-t { all: revert; min-inline-size: 96px; min-block-size: 48px; background: #fff; color: #000; border: 2px solid #000; } .fx-t:focus-visible { outline: 4px solid #000; outline-offset: 4px; }</style>'), old: 'reports' as const, expect: 'clean' as const },
    { id: 'GT-02b', what: 'a sticky target over 2 x 2 px of a corner of the grown area of another', args, setup: beside(42), expect: rule('target-overlap', /(Grown.*Pinned|Pinned.*Grown)/) },
    { id: 'GT-02c', what: 'the same two targets 2 px apart', args, setup: beside(46), expect: 'clean' as const },
  ];
  return { checks, cases };
}
