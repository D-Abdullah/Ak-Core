// Built parts of a page that a person also writes in. Each part stands between two comment lines that carry a
// name and the checksum of what was written. Text outside the parts is kept byte for byte. A part that a person
// changed is never overwritten. It reads and returns text; it writes no file.
import { hash } from '../plan/model.mjs';
import { refuse } from './lib.mjs';

const OPEN = /^<!-- built:report ([a-z0-9-]+) ([0-9a-f]{12}) -->\r?$/;
const CLOSE = /^<!-- \/built:report ([a-z0-9-]+) -->\r?$/;

/** Text of a person or a client on its way into a page: it cannot open a comment, so it cannot be a marker. */
export const inert = (text) => String(text).replace(/<(?=!--)/g, '&lt;');

/** The file as a list of free text and built parts; refuses a missing, doubled or damaged marker. */
export function segmentsOf(text, file) {
  const broken = (why) => refuse(`${file}: ${why}. Nothing was written; repair the marker lines first`);
  const out = [];
  let free = '';
  let part = null;
  const names = new Set();
  for (const line of text.match(/[^\n]*\n|[^\n]+$/g) ?? []) {
    const bare = line.replace(/\n$/, '');
    const open = bare.match(OPEN);
    const close = bare.match(CLOSE);
    if (!open && !close && /<!--\s*\/?built:report/.test(bare)) broken('a marker line is damaged');
    if (open) {
      if (part) broken(`the part "${part.name}" has no end`);
      if (names.has(open[1])) broken(`the part "${open[1]}" stands twice`);
      names.add(open[1]);
      if (free) out.push({ text: free });
      free = '';
      part = { name: open[1], sum: open[2], text: line, body: [] };
    } else if (close) {
      if (part?.name !== close[1]) broken(`the end of "${close[1]}" has no beginning`);
      part.text += line;
      part.edited = hash(part.body.join('\n')) !== part.sum;
      out.push(part);
      part = null;
    } else if (part) {
      part.text += line;
      part.body.push(bare.replace(/\r$/, ''));
    } else free += line;
  }
  if (part) broken(`the part "${part.name}" has no end`);
  if (free) out.push({ text: free });
  return out;
}

const partText = (name, body, eol) => [`<!-- built:report ${name} ${hash(body)} -->`, ...body.split('\n'), `<!-- /built:report ${name} -->`, ''].join(eol);

/**
 * Brings the parts of a page to `wanted`, a list of `{ name, body }` in their order. `held` keeps the text of
 * a part that a person changed while it has no place on the page, so that it comes back with the part.
 * With `mine`, only those parts are touched; the others belong to another command and stay.
 * Returns the new text and the names that a person changed.
 */
export function merge(text, wanted, held, file, mine = () => true) {
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const bodies = new Map(wanted.map((w) => [w.name, w.body]));
  const changed = [];
  const out = [];
  for (const s of segmentsOf(text, file)) {
    if (s.name === undefined || !mine(s.name)) out.push(s);
    else if (bodies.has(s.name)) {
      // The page holds the part, so nothing needs to be kept for it.
      delete held[s.name];
      if (s.edited) changed.push(s.name);
      out.push(s.edited ? s : { name: s.name, text: partText(s.name, bodies.get(s.name), eol) });
    } else if (s.edited) held[s.name] = s.text;
    else delete held[s.name];
  }
  wanted.forEach((w, i) => {
    if (out.some((s) => s.name === w.name)) return;
    // The kept text stays until a later run finds it on the page: a stop on the way must not lose it.
    const back = held[w.name];
    if (back) changed.push(w.name);
    const fresh = { name: w.name, text: back ?? partText(w.name, w.body, eol) };
    const before = wanted.slice(0, i).map((x) => x.name);
    const after = out.reduce((at, s, n) => (before.includes(s.name) ? n : at), -1);
    const next = out.findIndex((s) => s.name !== undefined);
    const at = after >= 0 ? after + 1 : next >= 0 ? next : out.length;
    const head = out.slice(0, at).map((s) => s.text).join('');
    const gap = !head || head.endsWith(`${eol}${eol}`) ? '' : head.endsWith('\n') ? eol : `${eol}${eol}`;
    out.splice(at, 0, { name: w.name, text: gap + fresh.text });
  });
  return { text: out.map((s) => s.text).join(''), changed };
}

/** One part of a page, added or brought up to date; everything else on the page stays. */
export const withPart = (text, name, body, file) => merge(text, [{ name, body }], {}, file, (n) => n === name).text;
