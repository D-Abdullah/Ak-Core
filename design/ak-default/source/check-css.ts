// AK Default — verification: what a browser gives the custom properties of <html>, read from the written CSS (2.0, T0.9; F5). No browser and no imports.
// It knows what the exports use: @layer, @media, attribute selectors, :root, :not(), :is(), :where(), var() with fallbacks and light-dark(). A media query or an
// at-rule that it does not know stops the build. Areas inside a page (a dark card on a light page) are tested in the browser: qa/behaviour.test.ts.
export type Page = { attrs?: Record<string, string>; media?: Record<string, string>; width?: number };
type Rule = { sels: string[]; decls: { name: string; value: string; important: boolean }[]; media: string[]; layer: string };

/** Splits at a character that is outside of brackets and quotes. */
export function splitAt(s: string, sep: string): string[] {
  const out: string[] = []; let depth = 0, quote = '', cur = '';
  for (const ch of s) { if (quote) { if (ch === quote) quote = ''; } else if (ch === '"' || ch === "'") quote = ch; else if (ch === '(' || ch === '[') depth++; else if (ch === ')' || ch === ']') depth--;
    if (ch === sep && !depth && !quote) { out.push(cur); cur = ''; } else cur += ch; }
  return [...out, cur];
}
const closing = (s: string, open: number) => { let d = 0; for (let i = open; i < s.length; i++) { if (s[i] === '(') d++; if (s[i] === ')' && --d === 0) return i; } return s.length; };

export function cssRules(source: string): { rules: Rule[]; layers: string[] } {
  const css = source.replace(/\/\*[\s\S]*?\*\//g, ' '), rules: Rule[] = [], layers: string[] = [];
  const walk = (from: number, to: number, media: string[], layer: string) => { let start = from;
    for (let i = from; i < to; i++) {
      if (css[i] === ';') { const at = /^\s*@layer\s+([^{;]+)$/.exec(css.slice(start, i)); if (at) for (const l of at[1].split(',').map((x) => x.trim())) if (!layers.includes(l)) layers.push(l); start = i + 1; continue; }
      if (css[i] !== '{') continue;
      const head = css.slice(start, i).replace(/\s+/g, ' ').trim(); let depth = 1, end = i + 1; for (; end < to && depth; end++) { if (css[end] === '{') depth++; if (css[end] === '}') depth--; }
      if (head.startsWith('@media')) walk(i + 1, end - 1, [...media, head.slice(6).trim()], layer);
      else if (head.startsWith('@layer')) { const l = head.slice(6).trim(); if (!layers.includes(l)) layers.push(l); walk(i + 1, end - 1, media, l); }
      else if (head.startsWith('@')) throw new Error(`source/check-css.ts does not know ${head}`);
      else rules.push({ sels: splitAt(head, ',').map((x) => x.trim()), media, layer, decls: splitAt(css.slice(i + 1, end - 1), ';').filter((d) => d.includes(':')).map((d) => { const c = d.indexOf(':'), v = d.slice(c + 1);
        return { name: d.slice(0, c).trim(), value: v.replace(/!\s*important\s*$/i, '').replace(/\s+/g, ' ').trim(), important: /!\s*important\s*$/i.test(v) }; }) });
      i = end - 1; start = end; } };
  walk(0, css.length, [], ''); return { rules, layers };
}

/** Specificity of a selector (classes, attributes and pseudo-classes count 1000, types and pseudo-elements 1; the CSS has no ids). :where() is 0; :is(), :not() and :has() count their strongest argument. */
export function specificity(sel: string): number {
  let s = sel, n = 0;
  for (let m = /:(is|not|has|where|dir|lang)\(/.exec(s); m; m = /:(is|not|has|where|dir|lang)\(/.exec(s)) { const open = m.index + m[0].length - 1, end = closing(s, open), inside = s.slice(open + 1, end);
    n += m[1] === 'where' ? 0 : /^(dir|lang)$/.test(m[1]) ? 1000 : Math.max(...splitAt(inside, ',').map(specificity)); s = s.slice(0, m.index) + s.slice(end + 1); }
  const count = (re: RegExp) => { let k = 0; s = s.replace(re, () => { k++; return ' '; }); return k; };
  n += count(/\[[^\]]*\]/g) * 1000; n += count(/::[\w-]+(\([^)]*\))?/g); n += count(/[.:][\w-]+(\([^)]*\))?/g) * 1000; return n + count(/[a-z][\w-]*/gi);
}
// does the selector match <html> with these attributes? A selector with a combinator needs an ancestor or a sibling, which <html> has not
function matches(sel: string, attrs: Record<string, string>): boolean {
  let s = sel.trim(); if (!s) return false;
  while (s) {
    const fn = /^:(is|where|not)\(/.exec(s);
    if (fn) { const end = closing(s, fn[0].length - 1), any = splitAt(s.slice(fn[0].length, end), ',').some((x) => matches(x, attrs)); if (any === (fn[1] === 'not')) return false; s = s.slice(end + 1); continue; }
    const m = /^(?::root|html(?![\w-])|\*|\[([\w-]+)(?:=["']?([^"'\]]*)["']?)?\])/.exec(s); if (!m) return false;
    if (m[1] && !(m[1] in attrs && (m[2] === undefined || attrs[m[1]] === m[2]))) return false;
    s = s.slice(m[0].length); }
  return true;
}
const FEATURES = ['prefers-color-scheme', 'prefers-contrast', 'prefers-reduced-motion', 'prefers-reduced-transparency', 'forced-colors'];
const applies = (query: string, page: Page) => splitAt(query, ',').some((q) => q.trim().split(/\s+and\s+/).every((p) => { const m = /^\(([\w-]+):\s*([^)]+)\)$/.exec(p.trim());
  if (m && /^(min|max)-width$/.test(m[1])) return m[1] === 'max-width' ? (page.width ?? 1280) <= parseFloat(m[2]) : (page.width ?? 1280) >= parseFloat(m[2]);
  if (!m || !FEATURES.includes(m[1])) throw new Error(`source/check-css.ts does not know the media query ${query}`); return page.media?.[m[1]] === m[2].trim(); }));

/** The values of the custom properties of <html>, with every var() and light-dark() resolved. undefined = not set, or a var() in it has no value. */
export function rootValues({ rules, layers }: { rules: Rule[]; layers: string[] }, page: Page): (name: string) => string | undefined {
  type Win = { value: string; rank: number[] }; const won = new Map<string, Win>(), attrs = page.attrs ?? {};
  rules.forEach((r, order) => { const hit = r.sels.filter((x) => matches(x, attrs)); if (!hit.length || !r.media.every((q) => applies(q, page))) return; const at = r.layer ? layers.indexOf(r.layer) : layers.length, sp = Math.max(...hit.map(specificity));
    for (const d of r.decls) { const rank = [+d.important, d.important ? -at : at, sp, order], old = won.get(d.name), i = old ? rank.findIndex((x, k) => x !== old.rank[k]) : 0; if (!old || i < 0 || rank[i] > old.rank[i]) won.set(d.name, { value: d.value, rank }); } });
  const dark = (depth: number) => { const s = sub(won.get('color-scheme')?.value ?? 'light', depth) ?? 'light'; return /\blight\b/.test(s) && /\bdark\b/.test(s) ? page.media?.['prefers-color-scheme'] === 'dark' : /\bdark\b/.test(s); };
  const sub = (v: string, depth: number): string | undefined => { if (depth > 32) return undefined; let s = v;
    for (let i = s.search(/\b(var|light-dark)\(/); i >= 0; i = s.search(/\b(var|light-dark)\(/)) { const open = s.indexOf('(', i), end = closing(s, open), inside = s.slice(open + 1, end), parts = splitAt(inside, ','); let got: string | undefined;
      if (s.startsWith('var', i)) { const own = won.get(parts[0].trim())?.value; got = own === undefined || own === 'initial' ? undefined : sub(own, depth + 1); if (got === undefined && parts.length > 1) got = sub(parts.slice(1).join(',').trim(), depth + 1); }
      else got = sub(parts[dark(depth + 1) ? 1 : 0].trim(), depth + 1);
      if (got === undefined) return undefined; s = s.slice(0, i) + got + s.slice(end + 1); }
    return s.replace(/\s+/g, ' ').trim(); };
  return (name) => { const v = won.get(name)?.value; return v === undefined ? undefined : sub(v, 0); };
}
