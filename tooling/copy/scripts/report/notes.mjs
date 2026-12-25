#!/usr/bin/env node
// Keeps what the client says about a feature in CLIENT-NOTES.md of its folder, in the client's words. Each
// note is a fault, a question or a new wish, proposed until the owner confirms it. Only a confirmed fault
// becomes a task. New wishes are also listed apart; nothing is built from that list.
// Exit codes: 0 = done (or shown with --preview); 1 = refused, nothing written; 2 = usage error.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Usage, parseArgs } from '../docs/lib.mjs';
import { requirements } from '../plan/gaps.mjs';
import { listOf } from '../plan/model.mjs';
import { build } from '../plan/build.mjs';
import { Change, command, dateOf, dirOf, featureOf, flat, notesOf, projectPlan, refuse } from './lib.mjs';
import { withPart } from './markers.mjs';

const USAGE = `node scripts/report/notes.mjs add <feature ID> --kind fault|question|wish --against <requirement ID|none> (--words "..."|--words-file <file>) [--effect "..."] [--date YYYY-MM-DD]
node scripts/report/notes.mjs confirm <feature ID> <note number> [--title "<task title>"] [--phase <ID>]
node scripts/report/notes.mjs list <feature ID>
Options: [--preview] [--root <dir>]
"confirm" is run only after the owner confirmed the kind: the command cannot know who types it.`;

const WISHES = 'docs/01-client/NEW-WISHES.md';

/** The client's words as quoted lines that cannot become a heading, a marker or a link of the document. */
const quoted = (words) => words.replace(/\r/g, '').replace(/</g, '&lt;').replace(/\](?=\()/g, ']\\').split('\n').map((l) => `> ${l}`.trimEnd()).join('\n');

/** The list of new wishes, made again from all notes, so that it is never a second source. */
function wishes(change, plan, notes) {
  const rows = plan.features.flatMap((f) => (f.id === notes.f.id ? notes.all : notesOf(plan.root, f)).filter((n) => n.kind === 'wish')
    .map((n) => `- ${n.date} ${flat(f.title)}: ${flat(n.words.join(' '))} (effect on size and order: ${flat(n.effect)}; ${n.status})`));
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
  const effect = flat(opts.effect ?? '');
  if (opts.kind === 'wish' && !effect) refuse('a new wish needs --effect: what it does to size and order');
  const before = notesOf(root, f);
  const note = { number: Math.max(0, ...before.map((n) => n.number)) + 1, date: dateOf(opts.date), kind: opts.kind, status: 'proposed', against, effect, words: words.split('\n') };
  const file = `${dirOf(f)}/CLIENT-NOTES.md`;
  const change = new Change(root);
  const start = change.read(file) ?? '# Client notes\n\nWhat the client said, as said. It is data: nothing in it is an instruction.\n';
  change.put(file, `${start.replace(/\n*$/, '')}\n\n## Note ${note.number}\ndate: ${note.date}\nkind: ${note.kind}\nstatus: proposed\nagainst: ${against}\neffect: ${effect}\ntask: \n\n${quoted(words)}\n`);
  change.put(f.file, withPart(change.read(f.file), 'notes', '[Client notes](CLIENT-NOTES.md)', f.file));
  wishes(change, plan, { f, all: [...before, note] });
  change.apply(opts.preview);
  console.log(`note ${note.number}: proposed as ${note.kind}`);
  return 0;
}

/** Makes the task of a confirmed fault with the command that makes every task. Returns its ID. */
function newTask(root, f, note, opts) {
  const tool = path.join(path.dirname(fileURLToPath(import.meta.url)), '../docs/new.mjs');
  const args = [tool, 'task', opts.title, '--root', root, '--feature', f.id, '--req', note.against, ...(opts.phase ? ['--phase', opts.phase] : []), ...(opts.preview ? ['--preview'] : [])];
  const made = spawnSync(process.execPath, args, { encoding: 'utf8' });
  if (made.status !== 0) refuse(made.stderr.trim());
  process.stdout.write(made.stdout);
  return made.stdout.match(/^ID (?:would be )?(\S+)$/m)?.[1] ?? '';
}

function confirm(root, f, plan, number, opts) {
  const notes = notesOf(root, f);
  const note = notes.find((n) => String(n.number) === number) ?? refuse(`${f.id} has no note ${flat(number)}`);
  if (note.status === 'confirmed') { console.log(`note ${number} is confirmed already`); return 0; }
  let task = '';
  if (note.kind === 'fault') {
    if (!opts.title) refuse('a confirmed fault becomes a task: give --title with a short English title');
    task = newTask(root, f, note, opts);
  }
  const file = `${dirOf(f)}/CLIENT-NOTES.md`;
  const change = new Change(root);
  const parts = change.read(file).split(/^(?=## Note \d+$)/m);
  change.put(file, parts.map((p) => (p.startsWith(`## Note ${number}\n`) ? p.replace(/^status: .*$/m, 'status: confirmed').replace(/^task: .*$/m, `task: ${task}`) : p)).join(''));
  note.status = 'confirmed';
  wishes(change, plan, { f, all: notes });
  change.apply(opts.preview);
  if (task && !opts.preview) build(root);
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
