#!/usr/bin/env node
// Prints only the part of a large document that defines an ID or carries a heading, so that nobody reads the
// whole file. It reads only. Without a definition it lists the lines that mention the words.
// Usage (from the project root): node scripts/docs/find.mjs <ID | section number | heading words>
//   [--file <path>] [--root <dir>] [--max <lines>]     Without --file it looks in every Markdown file of docs/.
// Exit codes: 0 = printed; 1 = no definition found; 2 = usage error.
import fs from 'node:fs';
import path from 'node:path';
import { Usage, escapeRe, idRe, listFiles, parseArgs, readLines, run, withoutFences } from './lib.mjs';

const HEADING = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
const plain = (s) => s.replace(/<!--.*?-->|[*`_]/g, '').trim();

/** The end of a heading's section: the next heading of the same or a higher level. */
function sectionEnd(text, lines, start, level) {
  let i = start + 1;
  while (i < text.length && !(HEADING.test(text[i]) && text[i].match(HEADING)[1].length <= level)) i++;
  while (i > start + 1 && !lines[i - 1].trim()) i--;
  return i;
}

/** The parts of one document that define the words: heading sections, table rows and list items. */
function partsIn(text, lines, query) {
  const q = query.toLowerCase();
  const startsWith = new RegExp(`^${escapeRe(query)}(?=$|[\\s:.,)—-])`, 'i');
  const found = [];
  text.forEach((line, i) => {
    const h = line.match(HEADING);
    if (h) {
      const title = plain(h[2]);
      if (startsWith.test(title) || (/\d/.test(query) && idRe(query).test(title))) found.push({ from: i, to: sectionEnd(text, lines, i, h[1].length), rank: 1 });
      else if (title.toLowerCase().includes(q)) found.push({ from: i, to: sectionEnd(text, lines, i, h[1].length), rank: 2 });
      return;
    }
    if (line.startsWith('|') && plain(line.split('|')[1] ?? '').toLowerCase() === q) {
      let head = i;
      while (head > 0 && text[head - 1].startsWith('|')) head--;
      // The column names and the dashes below them, then the row itself.
      const own = head + 2 <= i ? [head, head + 1, i] : [i];
      found.push({ from: i, to: i + 1, show: own, rank: 1 });
      return;
    }
    const item = line.match(/^(\s*)(?:[-*+]|\d+\.)\s+(.*)$/);
    if (item && /^[*`_]{1,3}/.test(item[2]) && startsWith.test(plain(item[2]))) {
      let end = i + 1;
      while (end < text.length && text[end].trim() && text[end].search(/\S/) > item[1].length) end++;
      found.push({ from: i, to: end, rank: 1 });
    }
  });
  return found.map((p) => ({ ...p, show: p.show ?? Array.from({ length: p.to - p.from }, (_, k) => p.from + k), lines }));
}

run((argv) => {
  const { opts, rest } = parseArgs(argv, { options: ['root', 'file', 'max'], flags: ['preview'] });
  const query = rest.join(' ').trim();
  const max = Number(opts.max ?? 200);
  if (!query || !Number.isInteger(max) || max < 1) throw new Usage('say what to find');
  let files;
  if (opts.file) {
    if (!fs.existsSync(path.resolve(opts.root, opts.file))) throw new Usage(`no such file: ${opts.file}`);
    files = [path.relative(opts.root, path.resolve(opts.root, opts.file))];
  } else {
    if (!fs.existsSync(path.join(opts.root, 'docs'))) throw new Usage(`no docs/ in ${opts.root}`);
    files = listFiles(opts.root).filter((f) => f.startsWith('docs/') && f.endsWith('.md') && !f.startsWith('docs/standards/templates/'));
  }
  const all = files.flatMap((rel) => {
    const lines = readLines(opts.root, rel);
    return partsIn(withoutFences(lines), lines, query).map((p) => ({ ...p, rel }));
  });
  const best = Math.min(...all.map((p) => p.rank));
  const parts = all.filter((p) => p.rank === best);
  if (parts.length) {
    let left = max;
    for (const p of parts) {
      if (left <= 0) {
        console.log(`(more in ${p.rel}:${p.from + 1})`);
        continue;
      }
      console.log(`== ${p.rel}:${p.from + 1}-${p.to}`);
      const shown = p.show.slice(0, left);
      for (const i of shown) console.log(p.lines[i]);
      left -= shown.length;
      if (shown.length < p.show.length) console.log(`(cut: read ${p.rel} from line ${shown.at(-1) + 2} to ${p.to})`);
    }
    return 0;
  }
  const mentions = files.flatMap((rel) => readLines(opts.root, rel).flatMap((l, i) => (l.toLowerCase().includes(query.toLowerCase()) ? [`${rel}:${i + 1}`] : [])));
  console.error(`nothing defines "${query}"${mentions.length ? `; mentioned at ${mentions.slice(0, 10).join(', ')}${mentions.length > 10 ? ` and ${mentions.length - 10} more` : ''}` : ''}`);
  return 1;
}, 'node scripts/docs/find.mjs <ID | section | words> [--file <path>] [--root <dir>] [--max <lines>]');
