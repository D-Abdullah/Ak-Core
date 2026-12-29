#!/usr/bin/env node
// Creates one item from its template, in its place, with the next ID and its line in the index. It never
// overwrites a file: when anything is in the way it lists everything and writes nothing. It does not set or
// report progress.
// Usage (from the project root):
//   node scripts/docs/new.mjs round|phase|task|feature|module|page|adr "<title>" [options]
//   node scripts/docs/new.mjs document <type> ["<title>"] [options]
// Options: --root <dir>  --preview  --id <existing ID>  --slug <english-name>  --date YYYY-MM-DD
//   --req <IDs>  --round <ID> (for a phase)  --phase <ID> (for a task)  --feature <ID>
//   --app web|admin|mobile  --group NN (for a page)
// Exit codes: 0 = done (or shown with --preview); 1 = refused, nothing written; 2 = usage error.
import fs from 'node:fs';
import path from 'node:path';
import { Usage, clashOf, escapeRe, listFiles, loadTable, parseArgs, run, slugOf } from './lib.mjs';

const USAGE = 'node scripts/docs/new.mjs <kind> "<title>" | document <type> ["<title>"] [--root <dir>] [--preview]';
const TEMPLATES = 'docs/standards/templates';
const NOT_STARTED = 'Not started.';

/** The answer is no: the message says why, and nothing has been written yet. */
class Refused extends Error {}

const fill = (text, values) => text.replace(/\{\{([A-Z]+)\}\}/g, (all, k) => values[k] ?? all);
const fillPath = (text, values) => text.replace(/\{([a-z]+)\}/g, (all, k) => values[k] ?? all);

/** The folders and files below `dir`, by name; empty when the folder is not there yet. */
function namesBelow(root, dir) {
  if (!fs.existsSync(path.join(root, dir))) return [];
  const names = [];
  for (const rel of listFiles(path.join(root, dir), { gitIgnore: false })) {
    rel.split('/').forEach((name, i, parts) => names.push({ name, rel: `${dir}/${parts.slice(0, i + 1).join('/')}`, folder: i < parts.length - 1 }));
  }
  return [...new Map(names.map((n) => [n.rel, n])).values()];
}

const startsWithId = (name, id) => name === id || ['-', '_', '.'].some((c) => name.startsWith(id + c));

/** The folder of the parent item, chosen by its ID or the only one there is. */
function parentOf(root, table, kindName, asked) {
  const kind = table.kinds[kindName];
  const own = new RegExp(`^(${escapeRe(kind.id.prefix)}\\d+)-`);
  const folders = namesBelow(root, kind.dir).filter((n) => n.folder && (asked ? startsWithId(n.name, asked) : own.test(n.name)));
  if (folders.length === 1) return { dir: folders[0].rel, id: asked ?? folders[0].name.match(own)[1] };
  if (!folders.length) throw new Refused(asked ? `there is no ${kindName} ${asked}` : `there is no ${kindName} yet: create one first`);
  throw new Refused(`give --${kindName} <ID>: ${folders.map((f) => f.rel).join(', ')}`);
}

/** The next free number: above every file name and every index line that carries the prefix. */
function nextId(root, kind, prefix, indexText) {
  const inName = new RegExp(`^${escapeRe(prefix)}(\\d+)(?!\\d)`);
  const inIndex = new RegExp(`\\[${escapeRe(prefix)}(\\d+)(?!\\d)`, 'g');
  const used = [
    ...namesBelow(root, kind.dir).map((n) => n.name.match(inName)?.[1]),
    ...[...indexText.matchAll(inIndex)].map((m) => m[1]),
  ].filter(Boolean).map(Number);
  return prefix + String(Math.max(0, ...used) + 1).padStart(kind.id.width, '0');
}

/** Adds a line to the marked block of an index. */
function addLine(text, kindName, line, file) {
  const block = new RegExp(`(<!-- index:${kindName} -->\\n)([\\s\\S]*?)(<!-- /index:${kindName} -->)`);
  if (!block.test(text)) throw new Refused(`${file} has no block "index:${kindName}"; restore it, then try again`);
  return text.replace(block, (_, open, body, close) => `${open}${body.split('\n').filter((l) => l.trim() && l !== NOT_STARTED).concat(line).join('\n')}\n${close}`);
}

/** Changes the table row that carries `<!-- name -->`. */
function setRow(text, name, change, file) {
  const row = text.split('\n').find((l) => l.startsWith('|') && l.includes(`<!-- ${name} -->`));
  if (!row) throw new Refused(`${file} has no row marked <!-- ${name} -->; restore it, then try again`);
  const cells = row.split('|');
  change(cells);
  return text.replace(row, () => cells.join('|'));
}

function plan(argv) {
  const { opts, rest } = parseArgs(argv, { options: ['root', 'id', 'slug', 'date', 'req', 'round', 'phase', 'feature', 'app', 'group'], flags: ['preview'] });
  const table = loadTable();
  const [command, ...words] = rest;
  const kindName = command === 'document' ? words.shift() : command;
  const kind = Object.hasOwn(table.kinds, kindName ?? '') ? table.kinds[kindName] : null;
  if (!kind || kind.command !== (command === 'document' ? 'document' : kindName)) {
    const names = (c) => Object.keys(table.kinds).filter((k) => (table.kinds[k].command === 'document') === c).join(', ');
    throw new Usage(`unknown kind: ${[command, kindName].filter((x, i) => x && (i === 0 || x !== command)).join(' ') || '(none)'}. Kinds: ${names(false)}. Document types: ${names(true)}`);
  }
  if (words.length > 1) throw new Usage('give the title as one argument, in quotes');
  const root = opts.root;
  const single = !kind.id;
  const title = (words[0] ?? (single ? kind.label : '')).trim();
  if (!title || /[\r\n|[\]]/.test(title)) throw new Usage('a title is needed, in one line, without [ ] or |');
  const date = opts.date ?? new Date().toLocaleDateString('en-CA');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Usage('--date is YYYY-MM-DD');
  const slug = opts.slug ?? slugOf(title);
  if (!single && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new Usage('give --slug with a short English name such as reserve-a-tool');

  const values = { slug };
  let dir = kind.dir;
  let parent = null;
  if (kind.parent) {
    parent = parentOf(root, table, kind.parent, opts[kind.parent]);
    dir = parent.dir;
  }
  const indexFile = kind.index ?? table.index;
  if (!fs.existsSync(path.join(root, indexFile)) || !fs.existsSync(path.join(root, table.index))) throw new Refused(`${indexFile} is missing: is this the project root?`);
  const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8').replace(/\r\n/g, '\n');

  let id = '';
  if (!single) {
    let prefix = kind.id.prefix;
    if (kind.apps) {
      values.app = opts.app ?? 'web';
      const group = opts.group ?? '01';
      if (!Object.hasOwn(kind.apps, values.app)) throw new Usage(`--app is one of ${Object.keys(kind.apps).join(', ')}`);
      if (!/^\d{2}$/.test(group)) throw new Usage('--group is two digits');
      prefix = prefix.replace('{app}', kind.apps[values.app]).replace('{group}', group);
    }
    const text = read(indexFile);
    id = opts.id ?? nextId(root, kind, prefix, text);
    if (!/^[A-Za-z0-9]+([._-][A-Za-z0-9]+)*$/.test(id)) throw new Usage('--id is letters and digits joined by - . or _');
    const taken = namesBelow(root, kind.dir).filter((n) => startsWithId(n.name, id)).map((n) => n.rel);
    if (text.includes(`[${id} `)) taken.push(`${indexFile} already lists ${id}`);
    if (taken.length) throw new Refused(`the ID ${id} is used:\n${taken.join('\n')}`);
    values.id = id;
  }

  const fields = {
    ID: id, TITLE: title, DATE: date, SLUG: slug, APP: values.app ?? '', REQ: opts.req ?? '', FEATURE: opts.feature ?? '',
    ROUND: kind.parent === 'round' ? parent.id : '',
  };
  const main = single ? kind.path : `${dir}/${fillPath(kind.path, values)}`;
  const files = [{ path: main, template: kind.template }, ...(kind.extra ?? []).map((e) => ({ path: fillPath(e.path, values), template: e.template }))]
    .map((f) => {
      const source = `${TEMPLATES}/${f.template.includes('.') ? f.template : `${f.template}.md`}`;
      if (!fs.existsSync(path.join(root, source))) throw new Refused(`the template ${source} is missing`);
      return { path: f.path, text: fill(read(source), fields) };
    });
  const clashes = files.flatMap((f) => {
    const why = clashOf(root, f.path);
    return why ? [`${f.path}: ${why}`] : [];
  });
  if (clashes.length) throw new Refused(`already in the way:\n${clashes.join('\n')}`);

  // Index changes are worked out before anything is written, so a damaged index stops the whole command.
  const edits = new Map();
  const edit = (rel, change) => edits.set(rel, change(edits.get(rel) ?? read(rel)));
  const linkFrom = (rel) => path.posix.relative(path.posix.dirname(rel), main);
  if (single) {
    edit(table.index, (t) => setRow(t, kindName, (c) => {
      c[2] = ` [${path.posix.basename(main)}](${linkFrom(table.index)}) `;
      c[3] = ' draft ';
    }, table.index));
  } else {
    edit(indexFile, (t) => addLine(t, kindName, `- [${id} ${title}](${linkFrom(indexFile)})${parent ? ` (${parent.id})` : ''}`, indexFile));
    edit(table.index, (t) => setRow(t, kindName, (c) => { c[3] = ' started '; }, table.index));
  }
  return { opts, id, files, edits, note: kind.note };
}

run((argv) => {
  let p;
  try {
    p = plan(argv);
  } catch (e) {
    if (!(e instanceof Refused)) throw e;
    console.error(`${e.message}\nNothing was written.`);
    return 1;
  }
  const { opts, id, files, edits, note } = p;
  for (const f of files) {
    if (opts.preview) console.log(`would write ${f.path}`);
    else {
      const to = path.join(opts.root, f.path);
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.writeFileSync(to, f.text, { flag: 'wx' });
      console.log(`wrote ${f.path}`);
    }
  }
  for (const [rel, text] of edits) {
    if (opts.preview) console.log(`would update ${rel}`);
    else {
      fs.writeFileSync(path.join(opts.root, rel), text);
      console.log(`updated ${rel}`);
    }
  }
  if (id) console.log(`${opts.preview ? 'ID would be' : 'ID'} ${id}`);
  if (note) console.log(note);
  return 0;
}, USAGE);
