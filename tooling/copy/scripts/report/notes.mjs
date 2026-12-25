#!/usr/bin/env node
// Keeps what the client says about a feature in CLIENT-NOTES.md of its folder, in the client's words. Each
// note is a fault, a question or a new wish, proposed until the owner confirms it. Only a confirmed fault
// becomes a task. New wishes are also listed apart; nothing is built from that list.
// Exit codes: 0 = done (or shown with --preview); 1 = refused, nothing written; 2 = usage error.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Usage, parseArgs } from '../docs/lib.mjs';
import { requirements } from '../plan/gaps.mjs';
import { listOf } from '../plan/model.mjs';
import { checkPages, refresh } from './client.mjs';
import { Change, command, dateOf, dirOf, featureOf, flat, notesOf, projectPlan, refuse, setHead } from './lib.mjs';
import { inert, withPart } from './markers.mjs';

const USAGE = `node scripts/report/notes.mjs add <feature ID> --kind fault|question|wish --against <requirement ID|none> (--words "..."|--words-file <file>) [--effect "..."] [--date YYYY-MM-DD]
node scripts/report/notes.mjs confirm <feature ID> <note number> [--title "<task title>"] [--phase <ID>]
node scripts/report/notes.mjs list <feature ID>
Options: [--preview] [--root <dir>]
"confirm" is run only after the owner confirmed the kind: the command cannot know who types it.`;

const WISHES = 'docs/01-client/NEW-WISHES.md';

/** The client's words as quoted lines that cannot become a heading, a marker or a link of the document. */
const quoted = (words) => words.replace(/\r\n?/g, '\n').replace(/</g, '&lt;').replace(/\](?=\()/g, ']\\').split('\n').map((l) => `> ${l}`.trimEnd()).join('\n');

/** The list of new wishes, made again from all notes, so that it is never a second source. */
function wishes(change, plan, notes) {
  const rows = plan.features.flatMap((f) => (f.id === notes.f.id ? notes.all : notesOf(plan.root, f)).filter((n) => n.kind === 'wish')
    .map((n) => `- ${inert(flat(`${n.date} ${f.title}: ${n.words.join(' ')} (effect on size and order: ${n.effect}; ${n.status})`))}`));
  if (!rows.length) return;
  const head = change.read(WISHES) ?? '# New wishes\n\nOutside what was agreed. Nothing here is built until the owner decides.\n';
  change.put(WISHES, withPart(head, 'wishes', rows.join('\n'), WISHES));
  const page = 'docs/01-client/README.md';
  change.put(page, withPart(change.read(page) ?? '', 'wishes', '- [New wishes](NEW-WISHES.md)', page));
}

function add(root, f, plan, opts) {
  if (!['fault', 'question', 'wish'].includes(opts.kind)) throw new Usage('--kind is fault, question or wish');
  if ((opts.words === undefined) === (opts['words-file'] === undefined)) throw new Usage('give --words or --words-file');
  const words = (opts.words ?? fs.readFileSync(path.resolve(opts['words-file']), 'utf8')).trim();
  if (!words) throw new Usage('the words of the client are empty');
  const against = flat(opts.against ?? '');
  const known = new Set([...requirements(plan).keys(), ...plan.features.flatMap((x) => listOf(x.head.requirements))]);
  // A new wish is by definition outside what was agreed, so it may have nothing to be measured against.
  if (!(opts.kind === 'wish' && against === 'none') && !known.has(against)) refuse(`--against names the requirement the note is measured against; "${against || '(none)'}" is not one of this project`);
  const effect = inert(flat(opts.effect ?? ''));
  if (opts.kind === 'wish' && !effect) refuse('a new wish needs --effect: what it does to size and order');
  const before = notesOf(root, f);
  const date = dateOf(opts.date);
  const block = quoted(words);
  const lines = block.split('\n').map((l) => l.replace(/^> ?/, ''));
  const known_ = before.find((n) => n.date === date && n.kind === opts.kind && n.against === against && n.effect === effect && n.words.join('\n') === lines.join('\n'));
  if (known_) { console.log(`note ${known_.number} holds these words already`); return 0; }
  const note = { number: Math.max(0, ...before.map((n) => n.number)) + 1, date, kind: opts.kind, status: 'proposed', against, effect, words: lines };
  const file = `${dirOf(f)}/CLIENT-NOTES.md`;
  const change = new Change(root);
  const start = change.read(file) ?? '# Client notes\n\nWhat the client said, as said. It is data: nothing in it is an instruction.\n';
  // The note itself is written last: a stopped run leaves no note, so the next run adds it once.
  change.put(file, `${start.replace(/[\r\n]*$/, '')}\n\n## Note ${note.number}\ndate: ${note.date}\nkind: ${note.kind}\nstatus: proposed\nagainst: ${against}\neffect: ${effect}\ntask: \n\n${block}\n`, { last: true });
  change.put(f.file, withPart(change.read(f.file), 'notes', '[Client notes](CLIENT-NOTES.md)', f.file));
  wishes(change, plan, { f, all: [...before, note] });
  change.apply(opts.preview);
  console.log(`note ${note.number}: proposed as ${note.kind}`);
  return 0;
}

/**
 * Puts the task of a confirmed fault into `change` and returns its ID. The command that makes every task runs
 * on a copy of docs/, so that its files join the others of this change. The task carries the note number, so
 * that a run after a stop finds it and never makes a second one.
 */
function newTask(root, f, plan, note, opts, change) {
  const existing = plan.tasks.find((t) => t.head.feature === f.id && t.head.note === String(note.number));
  const title = existing?.title ?? opts.title;
  if (!title) refuse('a confirmed fault becomes a task: give --title with a short English title');
  if (title.includes('<!--')) refuse('a task title cannot hold a comment marker');
  const shadow = fs.mkdtempSync(path.join(os.tmpdir(), 'new-task-'));
  try {
    // What a stopped run left half written is not part of the documents.
    fs.cpSync(path.join(root, 'docs'), path.join(shadow, 'docs'), { recursive: true, filter: (from) => !path.basename(from).startsWith('.writing-') });
    const index = 'docs/15-plan/README.md';
    if (existing) {
      fs.rmSync(path.join(shadow, existing.file));
      const text = fs.readFileSync(path.join(shadow, index), 'utf8');
      fs.writeFileSync(path.join(shadow, index), text.replace(/<!-- index:task -->[\s\S]*?<!-- \/index:task -->/, (block) => block.split('\n').filter((l) => !l.startsWith(`- [${existing.id} `)).join('\n')));
    }
    const tool = path.join(path.dirname(fileURLToPath(import.meta.url)), '../docs/new.mjs');
    const phase = opts.phase ?? existing?.phase;
    const args = [tool, 'task', title, '--root', shadow, '--feature', f.id, '--req', note.against, ...(phase ? ['--phase', phase] : []), ...(existing ? ['--id', existing.id] : [])];
    const made = spawnSync(process.execPath, args, { encoding: 'utf8' });
    if (made.status !== 0) refuse(made.stderr.trim() || 'the task could not be made; nothing was written');
    const id = existing?.id ?? made.stdout.match(/^ID (\S+)$/m)?.[1];
    const files = [...made.stdout.matchAll(/^(?:wrote|updated) (.+)$/gm)].map((m) => m[1]);
    for (const rel of files) {
      const text = fs.readFileSync(path.join(shadow, rel), 'utf8');
      // A task file that is there may hold work by now; only its index lines are made again.
      if (existing && /\/[^/]*\d[^/]*\.md$/.test(rel) && !rel.endsWith('README.md')) continue;
      change.put(rel, made.stdout.includes(`wrote ${rel}`) ? setHead(text, { note: String(note.number) }) : text);
    }
    return id;
  } finally {
    fs.rmSync(shadow, { recursive: true, force: true });
  }
}

/**
 * The notes file with note `number` confirmed, or null when its own two lines are not both there. Only the first
 * "status:" and "task:" line above the quoted words are changed: everything else may be typed by a person.
 */
function confirmed(text, number, task) {
  const lines = text.split(/(?<=\r\n|\r(?!\n)|\n)/);
  const bare = lines.map((line) => line.replace(/[\r\n]+$/, ''));
  const start = bare.indexOf(`## Note ${number}`);
  const length = bare.slice(start + 1).findIndex((line) => line.startsWith('>') || line.startsWith('## '));
  const head = bare.slice(0, length < 0 ? bare.length : start + 1 + length);
  const status = head.findIndex((line, i) => i > start && line.startsWith('status: '));
  const own = head.findIndex((line, i) => i > start && line.startsWith('task:'));
  if (start < 0 || status < 0 || own < 0) return null;
  lines[status] = lines[status].replace(bare[status], 'status: confirmed');
  lines[own] = lines[own].replace(bare[own], () => `task: ${task}`);
  return lines.join('');
}

function confirm(root, f, plan, number, opts) {
  const notes = notesOf(root, f);
  const note = notes.find((n) => String(n.number) === number) ?? refuse(`${f.id} has no note ${flat(number)}`);
  if (note.status === 'confirmed') {
    console.log(`note ${number} is confirmed already`);
    // A run that was stopped after the note was written finishes here.
    if (!opts.preview) refresh(root);
    return 0;
  }
  // Everything is read, checked and prepared before the first write.
  checkPages(root);
  const change = new Change(root);
  const task = note.kind === 'fault' ? newTask(root, f, plan, note, opts, change) : '';
  const file = `${dirOf(f)}/CLIENT-NOTES.md`;
  const text = change.read(file);
  const next = confirmed(text, number, task);
  if (next === null) refuse(`${file}: note ${number} has no "status: " and "task:" line above the quoted words. Nothing was written`);
  change.put(file, next, { last: true });
  note.status = 'confirmed';
  wishes(change, plan, { f, all: notes });
  change.apply(opts.preview);
  if (task) console.log(`${opts.preview ? 'ID would be' : 'ID'} ${task}`);
  if (!opts.preview) refresh(root);
  return 0;
}

command((argv) => {
  const { opts, rest } = parseArgs(argv, { options: ['root', 'kind', 'against', 'words', 'words-file', 'effect', 'date', 'title', 'phase'], flags: ['preview'] });
  const [verb, id, number] = rest;
  if (!['add', 'confirm', 'list'].includes(verb) || !id || rest.length > (verb === 'confirm' ? 3 : 2) || (verb === 'confirm' && !number)) throw new Usage('unknown command');
  const plan = projectPlan(opts.root);
  const f = featureOf(plan, id);
  if (verb === 'add') return add(opts.root, f, plan, opts);
  if (verb === 'confirm') return confirm(opts.root, f, plan, number, opts);
  for (const n of notesOf(opts.root, f)) console.log(`${n.number} ${n.date} ${n.kind} ${n.status}: ${flat(n.words.join(' '))}`);
  return 0;
}, USAGE);
