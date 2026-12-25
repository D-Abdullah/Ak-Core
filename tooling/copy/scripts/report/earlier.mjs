#!/usr/bin/env node
// Reads requirements and feature lists that were written before the project had this tree: Markdown tables,
// lists and headings, and CSV. It keeps their own IDs, prints what it read and every line it could not read.
// It writes nothing. A spreadsheet file is not read: save it as CSV first.
// Exit codes: 0 = read; 1 = a file could not be read; 2 = usage error.
import fs from 'node:fs';
import path from 'node:path';
import { Usage, loadTable, parseArgs, withoutFences } from '../docs/lib.mjs';
import { command, flat, refuse } from './lib.mjs';

const USAGE = 'node scripts/report/earlier.mjs <file.md|file.csv>... [--root <dir>]';

const idPattern = () => loadTable().trace.pattern;

/** Items and unreadable lines of a Markdown file. Headings and the head of a table are not reported. */
function markdown(text) {
  const item = new RegExp(`^\\s*(?:\\|\\s*|#{1,6}\\s+|[-*+]\\s+|\\d+[.)]\\s+)[*\`_]*(${idPattern()})[*\`_]*\\s*(?:[|:.)-]\\s*|\\s+|$)(.*)$`);
  const lines = text.replace(/^\uFEFF/, '').split(/\r\n|\r|\n/);
  const open = withoutFences(lines);
  const items = [];
  const bad = [];
  lines.forEach((line, i) => {
    if (!line.trim()) return;
    if (!open[i].trim()) return bad.push({ line: i + 1, why: 'inside a code block', text: line });
    const m = open[i].match(item);
    if (m) return items.push({ line: i + 1, id: m[1], title: m[2].split('|')[0].trim() });
    const divider = (l) => /^\s*\|[\s:|-]+\|?\s*$/.test(l ?? '');
    if (/^\s*#{1,6}\s/.test(line) || divider(line) || divider(lines[i + 1])) return;
    bad.push({ line: i + 1, why: 'no ID at its start', text: line });
  });
  return { items, bad };
}

/** The records of a CSV text with the line each one starts on; a quote that never closes is its own record. */
function records(text) {
  const out = [];
  let cells = [''];
  let quoted = false;
  let line = 1;
  let start = 1;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '\n') line++;
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') cells[cells.length - 1] += text[++i];
      else if (c === '"') quoted = false;
      else cells[cells.length - 1] += c;
    } else if (c === '"' && !cells.at(-1)) quoted = true;
    else if (c === ',') cells.push('');
    else if (c === '\n') {
      out.push({ line: start, cells });
      cells = [''];
      start = line;
    } else if (c !== '\r') cells[cells.length - 1] += c;
  }
  if (cells.length > 1 || cells[0]) out.push({ line: start, cells, open: quoted });
  return out;
}

/** The first column is the ID, the second the title. A row without an ID is named, also the first one. */
function csv(text) {
  const whole = new RegExp(`^(?:${idPattern()})$`);
  const items = [];
  const bad = [];
  records(text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')).forEach(({ line, cells, open }, i) => {
    const id = cells[0].trim();
    if (open) bad.push({ line, why: 'a quote is not closed; the rest of the file was not read', text: cells.join(',') });
    else if (whole.test(id)) items.push({ line, id, title: cells[1]?.trim() ?? '' });
    else if (cells.some((c) => c.trim())) bad.push({ line, why: i ? 'no ID in the first column' : 'no ID in the first column; taken as the head row', text: cells.join(',') });
  });
  return { items, bad };
}

command((argv) => {
  const { opts, rest } = parseArgs(argv, { options: ['root'], flags: ['preview'] });
  if (!rest.length) throw new Usage('name the files to read');
  const seen = new Map();
  for (const name of rest) {
    const full = path.resolve(opts.root, name);
    if (path.relative(opts.root, full).startsWith('..')) refuse(`${flat(name)} leaves the project: copy it into the project first`);
    if (/\.(xlsx?|xlsm|ods|numbers)$/i.test(name)) refuse(`${flat(name)}: a spreadsheet file is not read; save it as CSV first`);
    if (!/\.(md|markdown|txt|csv)$/i.test(name)) refuse(`${flat(name)} cannot be read: only Markdown and CSV are`);
    let text;
    try {
      if (fs.lstatSync(full).isSymbolicLink()) refuse(`${flat(name)} is a link`);
      text = fs.readFileSync(full, 'utf8');
    } catch (e) {
      refuse(`${flat(name)} cannot be read: ${e.code ?? e.message}`);
    }
    const { items, bad } = /\.csv$/i.test(name) ? csv(text) : markdown(text);
    console.log(`# ${flat(name)}: ${items.length} read, ${bad.length} not read`);
    for (const x of items) {
      if (seen.has(x.id)) bad.push({ line: x.line, why: `the ID ${x.id} stands twice, first in ${seen.get(x.id)}`, text: x.title });
      else {
        seen.set(x.id, `${flat(name)}:${x.line}`);
        console.log(`${x.id}\t${flat(x.title)}`);
      }
    }
    for (const x of bad.sort((a, b) => a.line - b.line)) console.log(`not read: ${flat(name)}:${x.line}: ${x.why}: ${flat(x.text).slice(0, 80)}`);
  }
  return 0;
}, USAGE);
