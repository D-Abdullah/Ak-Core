// Writes the messages of the card TemplateEmail as complete files that an email program can show (exports/email/).
// It takes the markup and the texts from the preview template and the look from the mail part of css/page-commerce.css,
// so there is one source. Email programs know no variables, few selectors and no logical properties, so every value is
// resolved to a plain light value and written inline; only the dark colours go into one <style> block.
// It does not send anything, and it does not try to cover the whole of CSS: a rule or value of the mail part that it
// cannot write inline is reported as a problem and stops the build, so that nothing is left out without a word.
import type { TypeRow } from './tokens/type.ts';

export type Lang = 'ar' | 'en';

export type EmailInput = {
  /** source of the preview TemplateEmail, with its placeholders */
  template: string;
  /** fills the placeholders of a piece of the template for one language */
  fill: (src: string, lang: Lang) => string;
  /** css/page-commerce.css as written */
  css: string;
  /** custom properties as `--name: value;` lines: light holds everything, dark only what differs */
  light: string;
  dark: string;
  type: readonly TypeRow[];
  /** font lists by family name, as the tokens state them */
  families: Record<string, string>;
  version: string;
};

/** rules of the mail part that only arrange the preview page: they have no counterpart in a message */
const PREVIEW_ONLY = new Set(['.ak-com-mails', '.ak-com-mailbox', '.ak-com-mailbox > h2']);
const MAILS = ['receipt', 'code', 'reminder'] as const;
const WIDTH = 600;
/** families that only this system's own @font-face rules or shipped files provide; a message cannot load them */
const OWN_FONT = /^"?(IBM Plex|AK |Fraunces|Amiri)/;

type Node = { tag: string; attrs: Record<string, string>; kids: (Node | string)[]; up?: Node };

function parse(html: string): Node {
  const root: Node = { tag: '', attrs: {}, kids: [] };
  let at = root;
  for (const m of html.matchAll(/<(\/?)([a-z][a-z0-9]*)((?:"[^"]*"|[^">])*?)(\/?)>|([^<]+)/gi)) {
    const [, close, tag, rest, selfClose, text] = m;
    if (text !== undefined) { at.kids.push(text); continue; }
    if (close) { at = at.up ?? root; continue; }
    const node: Node = { tag, attrs: Object.fromEntries([...rest.matchAll(/([a-zA-Z-]+)(?:="([^"]*)")?/g)].map((a) => [a[1], a[2] ?? ''])), kids: [], up: at };
    at.kids.push(node);
    if (!selfClose && tag !== 'br') at = node;
  }
  return root;
}
const elements = (n: Node): Node[] => n.kids.filter((k): k is Node => typeof k !== 'string');
const all = (n: Node): Node[] => elements(n).flatMap((e) => [e, ...all(e)]);
const textOf = (n: Node): string => n.kids.map((k) => (typeof k === 'string' ? k : textOf(k))).join('');

// ── selectors: classes, tags, `*`, and the combinators descendant, `>` and `+`. Anything else is refused.
type Part = { combinator: ' ' | '>' | '+'; tag: string; classes: string[] };
function selector(text: string): { parts: Part[]; weight: number } | null {
  const tokens = text.trim().replace(/\s*([>+])\s*/g, ' $1 ').split(/\s+/);
  const parts: Part[] = [];
  let combinator: Part['combinator'] = ' ', weight = 0;
  for (const t of tokens) {
    if (t === '>' || t === '+') { combinator = t; continue; }
    const m = /^(\*|[a-z][a-z0-9]*)?((?:\.[A-Za-z0-9_-]+)*)$/.exec(t);
    if (!m || !t) return null;
    const classes = m[2].split('.').filter(Boolean), tag = m[1] && m[1] !== '*' ? m[1] : '';
    weight += classes.length * 100 + (tag ? 1 : 0);
    parts.push({ combinator, tag, classes });
    combinator = ' ';
  }
  return { parts, weight };
}
function matches(node: Node, parts: Part[], i = parts.length - 1): boolean {
  const p = parts[i], classes = (node.attrs.class ?? '').split(/\s+/);
  if (!node.tag || (p.tag && p.tag !== node.tag) || !p.classes.every((c) => classes.includes(c))) return false;
  if (i === 0) return true;
  if (p.combinator === '>') return !!node.up && matches(node.up, parts, i - 1);
  if (p.combinator === '+') { const near = node.up ? elements(node.up) : [], before = near[near.indexOf(node) - 1]; return !!before && matches(before, parts, i - 1); }
  for (let a = node.up; a; a = a.up) if (matches(a, parts, i - 1)) return true;
  return false;
}

type Rule = { text: string; parts: Part[]; weight: number; decls: [string, string][] };
/** the rules of the mail part, in the order in which they apply */
function mailRules(css: string, problems: string[]): Rule[] {
  const start = css.indexOf('/* ── Email:'), end = start < 0 ? -1 : css.indexOf('\n@', start);
  if (start < 0 || end < 0) { problems.push('css/page-commerce.css: the mail part must start with "/* ── Email:" and end before the first at-rule after it'); return []; }
  const bare = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '');
  if (bare(css.slice(0, start) + css.slice(end)).includes('ak-com-mail')) problems.push('css/page-commerce.css: a rule for the messages stands outside the mail part, so it cannot be written inline');
  const rules: Rule[] = [];
  const rest = bare(css.slice(start, end)).replace(/([^{}]+)\{([^{}]*)\}/g, (_, sel: string, body: string) => {
    const decls = body.split(';').map((d) => d.trim()).filter(Boolean).map((d): [string, string] => [d.slice(0, d.indexOf(':')).trim(), d.slice(d.indexOf(':') + 1).trim()]);
    for (const one of sel.split(',').map((s) => s.trim())) {
      if (PREVIEW_ONLY.has(one)) continue;
      const s = selector(one);
      if (!s) problems.push(`css/page-commerce.css: the selector "${one}" of the mail part cannot be applied inline`);
      else rules.push({ text: one, parts: s.parts, weight: s.weight, decls });
    }
    return '';
  });
  if (rest.trim()) problems.push(`css/page-commerce.css: the mail part holds text that is no rule: ${rest.trim().slice(0, 60)}`);
  return rules.sort((a, b) => a.weight - b.weight); // stable: equal weight keeps the source order
}

const properties = (lines: string) => new Map([...lines.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
function plain(value: string, env: Map<string, string>, depth = 0): string | null {
  if (depth > 16) return null;
  let missing = false;
  let v = value.replace(/var\((--[\w-]+)\)/g, (_, name) => { const got = env.has(name) ? plain(env.get(name)!, env, depth + 1) : null; if (got === null) missing = true; return got ?? ''; });
  v = v.replace(/calc\(\s*([\d.]+)px\s*\*\s*([\d.]+)\s*\)/g, (_, a, b) => `${+(a * b).toFixed(2)}px`);
  return missing || /var\(|calc\(|oklch\(|clamp\(|light-dark\(|min\(|max\(|\d(rem|em)\b/.test(v) ? null : v;
}

/** one resolved declaration for the light and the dark look */
type Value = { light: string; dark: string };
type Style = Map<string, Value>;
const INHERITED = ['font-family', 'font-size', 'line-height', 'font-weight', 'letter-spacing', 'color', 'text-align', 'font-variant-numeric', 'white-space', 'overflow-wrap'];
const KEPT = new Set(['color', 'text-decoration', 'font-family', 'font-weight', 'font-variant-numeric', 'white-space', 'overflow-wrap', 'vertical-align', 'border', 'border-radius', 'border-collapse', 'border-spacing', 'table-layout', 'box-sizing']);
const SIDES = ['top', 'right', 'bottom', 'left'];

/** maps one declaration of the mail part to what email programs read; null when there is no such form */
function physical(prop: string, value: string, rtl: boolean): [string, string][] | null {
  const start = rtl ? 'right' : 'left', end = rtl ? 'left' : 'right', words = value.split(/\s+/);
  const sides = (name: string, v: string[]): [string, string][] => SIDES.map((s, i) => [`${name}-${s}`, v[[0, 1, 0, 1][i]] ?? v[0]]);
  if (prop === 'padding') return words.length <= 2 ? sides('padding', words) : null;
  if (prop === 'padding-block') return [['padding-top', words[0]], ['padding-bottom', words[1] ?? words[0]]];
  if (prop === 'padding-inline') return [[`padding-${start}`, words[0]], [`padding-${end}`, words[1] ?? words[0]]];
  if (prop === 'padding-inline-start') return [[`padding-${start}`, value]];
  if (prop === 'margin') return [['margin', value]];
  if (prop === 'margin-block-start') return [['margin-top', value]];
  if (prop === 'border-block-start') return [['border-top', value]];
  if (prop === 'border-block-end') return [['border-bottom', value]];
  if (prop === 'inline-size') return [['width', value]];
  if (prop === 'max-inline-size') return [['max-width', value]];
  if (prop === 'block-size') return [['height', value]];
  if (prop === 'min-block-size') return [['min-height', value]];
  if (prop === 'background') return [['background-color', value]];
  if (prop === 'text-align') return [['text-align', value === 'start' ? start : value === 'end' ? end : value]];
  if (prop === 'display') return value === 'inline-flex' || value === 'inline-block' ? [['display', 'inline-block']] : null;
  // only centres the text of the link inside its height; in a message the padding does that
  if (prop === 'align-items') return value === 'center' ? [] : null;
  return KEPT.has(prop) ? [[prop, value]] : null;
}

function styleAll(table: Node, lang: Lang, rules: Rule[], input: EmailInput, problems: Set<string>): Map<Node, Style> {
  const rtl = lang === 'ar', light = properties(input.light), dark = new Map([...light, ...properties(input.dark)]);
  const styles = new Map<Node, Style>();
  const fontList = (name: string) => (input.families[name] ?? '').split(',').map((f) => f.trim()).filter((f) => f && !OWN_FONT.test(f)).join(', ').replace(/"/g, "'");
  const fixed = (v: string): Value => ({ light: v, dark: v });
  const set = (style: Style, prop: string, raw: string, where: string) => {
    const family = /^var\(--font-(mono|text|display)\)$/.exec(raw);
    const l = family ? fontList(family[1]) : plain(raw, light), d = family ? l : plain(raw, dark);
    const mapped = l === null || d === null ? null : physical(prop, l, rtl), mappedDark = mapped && physical(prop, d!, rtl);
    if (!mapped || !mappedDark) { problems.add(`css/page-commerce.css: ${where} { ${prop}: ${raw} } cannot be written inline in a message`); return; }
    mapped.forEach(([p, v], i) => style.set(p, { light: v, dark: mappedDark[i][1] }));
  };
  const walk = (node: Node, inherited: Style) => {
    const style: Style = new Map();
    for (const c of (node.attrs.class ?? '').split(/\s+/)) {
      const t = input.type.find((row) => row[0] === c);
      if (!t) continue;
      const [, family, , latin, weight, height, tracking, arabic] = t;
      const size = rtl ? arabic[1] : latin;
      style.set('font-family', fixed(fontList(family)));
      style.set('font-size', fixed(`${size}px`));
      style.set('line-height', fixed(`${Math.round(size * (rtl ? arabic[3] : height))}px`));
      style.set('font-weight', fixed(String(rtl ? arabic[2] : weight)));
      style.set('letter-spacing', fixed(!rtl && tracking ? `${+(tracking * size).toFixed(2)}px` : '0'));
    }
    for (const r of rules) if (matches(node, r.parts)) for (const [p, v] of r.decls) set(style, p, v, r.text);
    for (const p of INHERITED) if (!style.has(p) && inherited.has(p)) style.set(p, inherited.get(p)!);
    styles.set(node, style);
    for (const e of elements(node)) walk(e, style);
  };
  const base: Style = new Map([['text-align', fixed(rtl ? 'right' : 'left')]]);
  walk(table, base);
  return styles;
}

const PRINTED: Record<string, string[]> = {
  table: ['width', 'max-width', 'table-layout', 'border-collapse', 'border-spacing', 'background-color', 'border', 'border-radius', ...INHERITED],
  tbody: [], tr: [],
};

/** turns one styled element into markup; `dark` collects the class of every declaration that differs in the dark look */
function markup(node: Node, styles: Map<Node, Style>, dark: Map<string, string>, lang: Lang): string {
  const style = styles.get(node)!, rtl = lang === 'ar';
  const tag = node.tag === 'h3' ? 'h1' : node.tag === 'bdi' ? 'span' : node.tag;
  const attrs: Record<string, string> = {};
  for (const k of ['role', 'scope', 'href', 'dir']) if (node.attrs[k] !== undefined) attrs[k] = node.attrs[k];
  if (node.tag === 'bdi') attrs.dir ??= rtl ? 'rtl' : 'ltr';

  const isLink = tag === 'a';
  if (isLink && style.has('min-height')) {
    // a link has no minimum height in many programs, so the height comes from its padding
    const need = Math.ceil((parseFloat(style.get('min-height')!.light) - parseFloat(style.get('line-height')!.light)) / 2);
    for (const side of ['top', 'bottom']) {
      const have = parseFloat(style.get(`padding-${side}`)?.light ?? '0');
      style.set(`padding-${side}`, { light: `${Math.max(have, need)}px`, dark: `${Math.max(have, need)}px` });
    }
    style.delete('min-height');
  }

  const wanted = PRINTED[tag] ?? [...new Set([...style.keys()])];
  const css: string[] = [], classes: string[] = [];
  for (const p of wanted) {
    const v = style.get(p);
    if (!v || (p === 'letter-spacing' && v.light === '0') || (p === 'text-align' && (tag === 'span' || isLink))) continue;
    css.push(`${p}:${v.light}`);
    if (v.dark !== v.light) {
      const rule = `${p}:${v.dark} !important`;
      if (!dark.has(rule)) dark.set(rule, `d${dark.size + 1}`);
      classes.push(dark.get(rule)!);
    }
  }
  if (tag === 'span' && node.tag === 'bdi') css.push('unicode-bidi:isolate');
  if (isLink) css.push('text-align:center');

  const bg = style.get('background-color')?.light;
  if (tag === 'table') {
    Object.assign(attrs, { cellpadding: '0', cellspacing: '0', border: '0' });
    if (style.get('width')?.light === '100%') attrs.width = '100%';
    if (style.has('max-width')) attrs.align = 'center';
    attrs.dir = rtl ? 'rtl' : 'ltr';
  }
  if (tag === 'td' || tag === 'th') {
    attrs.align = style.get('text-align')!.light;
    if (style.has('vertical-align')) attrs.valign = style.get('vertical-align')!.light;
    // some programs read the attribute only
    if (style.has('height')) attrs.height = String(parseFloat(style.get('height')!.light));
    // before the sides that are stated: after them the shorthand would reset the ones at the start and end of the line
    if (!style.has('padding-top')) { const at = css.findIndex((c) => c.startsWith('padding-')); css.splice(at < 0 ? css.length : at, 0, 'padding:0'); }
  }
  if (bg && (tag === 'table' || tag === 'td')) attrs.bgcolor = bg;
  if (classes.length) attrs.class = classes.join(' ');
  if (css.length) attrs.style = css.join(';');

  const inner = node.kids.map((k) => (typeof k === 'string' ? (/^\s*\n\s*$/.test(k) ? '' : k) : markup(k, styles, dark, lang))).join('');
  const open = `<${tag}${Object.entries(attrs).map(([k, v]) => ` ${k}="${v}"`).join('')}>`;
  return `${open}${inner}</${tag}>${tag === 'tr' || tag === 'table' ? '\n' : ''}`;
}

/** the six files by their path under design/ak-default, and what could not be written; with any problem no file, so that a part of the set is never published */
export function emailFiles(input: EmailInput): { files: Map<string, string>; problems: string[] } {
  const problems = new Set<string>(), files = new Map<string, string>();
  const listed: string[] = [];
  const rules = mailRules(input.css, listed);
  for (const p of listed) problems.add(p);
  const light = properties(input.light), dark = new Map([...light, ...properties(input.dark)]);
  const canvas = { light: plain('var(--color-bg-canvas)', light)!, dark: plain('var(--color-bg-canvas)', dark)! };
  const gutter = plain('var(--space-inset-md)', light)!;
  const panel = input.template.match(/<!--PANEL-->([\s\S]*?)<!--\/PANEL-->/)?.[1] ?? '';

  for (const lang of ['ar', 'en'] as const) {
    const dir = lang === 'ar' ? 'rtl' : 'ltr';
    const found = all(parse(input.fill(panel, lang))).filter((n) => n.tag === 'table' && n.attrs['data-ak-mail'] !== undefined);
    // compared one by one: joined into one text, "receipt,code" and "reminder" would read like the three names
    const names = found.map((t) => t.attrs['data-ak-mail']);
    if (names.length !== MAILS.length || MAILS.some((m, i) => names[i] !== m)) problems.add(`previews/TemplateEmail.html.tpl: the messages must be ${MAILS.join(', ')}, in this order`);
    for (const table of found) {
      const name = table.attrs['data-ak-mail'];
      table.up = undefined; // the message is matched on its own, without the preview page around it
      const heading = all(table).find((n) => n.tag === 'h3');
      if (!heading) { problems.add(`previews/TemplateEmail.html.tpl: the message "${name}" has no h3 heading to take its title from`); continue; }
      for (const a of all(table).filter((n) => n.tag === 'a')) if (!/^https:\/\/example\.com\/\S+$/.test(a.attrs.href ?? '')) problems.add(`previews/TemplateEmail.html.tpl: a link of "${name}" must be a full https://example.com/ address`);
      const colours = new Map<string, string>([[`background-color:${canvas.dark} !important`, 'd1']]);
      const body = markup(table, styleAll(table, lang, rules, input, problems), colours, lang);
      const darkRules = [...colours].map(([rule, c]) => `  .${c} { ${rule}; }`).join('\n');
      files.set(`exports/email/${name}.${lang}.html`, `<!doctype html>
<!-- AK Default ${input.version}. Generated by source/build.ts from the card TemplateEmail; never edit by hand. -->
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${textOf(heading).trim()}</title>
<style>
:root { color-scheme: light dark; }
@media (prefers-color-scheme: dark) {
${darkRules}
}
</style>
</head>
<body class="d1" lang="${lang}" dir="${dir}" bgcolor="${canvas.light}" style="margin:0;padding:0;background-color:${canvas.light}">
<table role="presentation" class="d1" width="100%" cellpadding="0" cellspacing="0" border="0" lang="${lang}" dir="${dir}" bgcolor="${canvas.light}" style="width:100%;background-color:${canvas.light}">
<tr><td align="center" style="padding:${gutter}">
<!--[if mso]><table role="presentation" width="${WIDTH}" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
${body}<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>
`);
    }
  }
  return { files: problems.size ? new Map() : files, problems: [...problems] };
}
