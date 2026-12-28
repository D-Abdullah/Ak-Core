#!/usr/bin/env node
// Brings a project that was copied from AK-Core to the version of this checkout, and keeps every line of its own work.
// Usage: node tooling/update-copy/update-copy.mjs --project <folder> [--apply] [--restore <file>]... [--settled <file>]...
//   (nothing)   shows what would happen and writes nothing in the project
//   --apply     writes the files that the project never changed, the new files, and the commit in the origin note
//   --restore   brings back this one file, which the project has removed (path as in the report)
//   --settled   you have joined this file by hand, or a file that AK-Core removed is dealt with: do not name it again
// Run it from a clean checkout of AK-Core at the release tag, with its whole Git history. The project may be the root
// or a folder of a repository. Each file is compared three ways: as AK-Core made it for the copy (the commit and the day
// stand in ai/CHANGES-FROM-AK-CORE.md of the project), as this checkout makes it, and as it is in the project.
//   changed only here -> written. Changed only in the project -> kept. Changed in both -> conflict, never written.
//   Removed or moved by the project -> stays so. Removed here -> named, never deleted. Not from AK-Core -> never touched.
// Protected files (list: .claude/hooks/protected-paths.conf of the copy) are never written by this script. For them it
// prints one block that the owner runs; it makes a backup, joins .claude/settings.json and may run twice.
// --apply needs the project in Git, with the files it would write committed: the last commit is the way back.
// If a write fails in the middle it names what was written and what was not; a second run does the rest.
// Exit codes: 0 = clean; 1 = conflicts are left, or a write failed; 2 = usage, or refused and nothing written.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { help, stop } from '../waves/lib.mjs';
import { inspect, NOTE, ownerBlock, SETTINGS, show, SOURCE, Stop, writeAll } from './lib.mjs';

const word = (text) => (/^[\w@.+/-]+$/.test(text) ? text : `'${text.replaceAll("'", "'\\''")}'`);
const files = (n) => `${n} file${n === 1 ? '' : 's'}`;
const list = (rels, most = 30) => [...rels.slice(0, most).map((r) => `  ${show(r)}`), ...(rels.length > most ? [`  ... and ${rels.length - most} more`] : [])];
/** How many files in which top folder, so that the owner sees where the update lands. */
const where = (writes) => {
  const tops = new Map();
  for (const [rel] of writes) { const top = rel.includes('/') ? `${rel.split('/')[0]}/` : 'top folder'; tops.set(top, (tops.get(top) ?? 0) + 1); }
  return writes.length ? ` (${[...tops].map(([t, n]) => `${t} ${n}`).join(', ')})` : '';
};

/** What `to` has that `from` has not, as lines of a diff. Both are written to a temporary folder outside the project. */
function difference(from, to) {
  if (from.data.equals(to.data)) return [`  only the right to run it as a program differs: ${from.executable ? 'yes' : 'no'} -> ${to.executable ? 'yes' : 'no'}`];
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'ak-update-diff-'));
  try {
    fs.writeFileSync(path.join(temp, 'a'), from.data);
    fs.writeFileSync(path.join(temp, 'b'), to.data);
    const r = spawnSync('git', ['diff', '--no-index', '--no-color', '--no-ext-diff', '--no-textconv', 'a', 'b'], { cwd: temp, encoding: 'utf8', maxBuffer: 1 << 28 });
    const lines = r.stdout.split('\n');
    const start = lines.findIndex((l) => l.startsWith('@@'));
    if (start < 0) return ['  not a text file; take the new one from a fresh copy of AK-Core'];
    // A control character of a file must not steer the terminal.
    return lines.slice(start, -1).map((l) => `  ${l.replace(/[\0-\x08\x0b-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g, (c) => `\\x${c.charCodeAt(0).toString(16)}`)}`);
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
}

function report(r, opts, applied) {
  const out = [];
  const say = (...lines) => out.push(...lines);
  const again = (...more) => `node ${word(path.join(SOURCE, 'tooling/update-copy/update-copy.mjs'))} --project ${word(r.project.root)}${more.map((m) => ` ${m}`).join('')}`;
  const writes = r.update.length + r.add.length;
  const need = r.conflicts.length ? `${files(r.conflicts.length)} need${r.conflicts.length === 1 ? 's' : ''} your decision` : 'no conflict';
  const owner = r.block.length ? `, ${files(r.block.length)} wait${r.block.length === 1 ? 's' : ''} for the owner block` : '';
  if (applied) say(r.writes.length ? `Updated: ${files(writes)} written, ${need}${owner}.` : `Nothing to write: ${need}${owner}.`);
  else say(`Nothing was written. ${files(writes)} can be updated, ${need}${owner}.`);
  say(`From AK-Core ${r.project.note.version} (${r.project.note.commit.slice(0, 8)}) to ${r.version} (${r.head.slice(0, 8)}). Project: ${show(r.project.root)}`, '');

  const did = applied ? '' : 'to be ';
  say(`${String(r.update.length).padStart(6)}  ${did}updated: you never changed them${where(r.update)}`,
    `${String(r.add.length).padStart(6)}  ${did}added${where(r.add)}`,
    `${String(r.same).padStart(6)}  already as AK-Core has them`,
    `${String(r.kept.length).padStart(6)}  kept as you changed them`,
    `${String(r.conflicts.length).padStart(6)}  conflicts`,
    `${String(r.missing.length).padStart(6)}  removed or moved by you, not brought back`,
    `${String(r.removed.length).padStart(6)}  no longer part of AK-Core, left in place`,
    `${String(r.block.length).padStart(6)}  protected, for the owner block`,
    `${String(r.own).padStart(6)}  yours: at places that AK-Core does not use, not touched`);

  if (r.bullmq.length) say('', `${applied && r.update.some(([rel]) => r.bullmq.includes(rel)) ? 'This update has moved bullmq from 5 to 6. Before you install or deploy' : 'The project has bullmq 5, and this version of AK-Core has 6. Before you upgrade'}, move your repeatable jobs:`,
    `  ${show(path.join(SOURCE, 'tooling/copy/UPDATE-2.1.md'))}`, '  bullmq 5 stands in:', ...list(r.bullmq));

  if (r.conflicts.length) {
    say('', 'CONFLICTS. Your files are as they were. For each one, take over by hand what you want of the difference below:');
    for (const c of r.conflicts) say(`  ${show(c.rel)}`, `      ${c.why}`);
    say('Do it before you install or start the project: files that were updated may need the new version of these.');
    say('When a file is done, commit it and tell the script, so that it is not named again:', `  ${again('--apply', ...r.conflicts.map((c) => `--settled ${word(c.rel)}`))}`);
  }
  if (r.missing.length) {
    say('', 'REMOVED OR MOVED BY YOU. They stay as you left them:', ...list(r.missing.map((m) => m.rel)));
    const moved = r.missing.filter((m) => m.movedTo);
    if (moved.length) say('Moved, so far as the same content shows it. A new version does not reach the new place by itself:', ...moved.map((m) => `  ${show(m.rel)} is now ${show(m.movedTo)}`));
    say('To bring one back:', `  ${again('--apply', `--restore ${word(r.missing[0].rel)}`)}`);
  }
  if (r.removed.length) say('', 'NO LONGER PART OF AK-CORE. Nothing was deleted. Delete what you do not use, or keep it and name it with --settled:',
    ...list(r.removed.map((m) => m.rel)));
  if (r.loud) say('', `Until ${r.block.some((b) => b.rel === SETTINGS) ? 'the owner block has run' : `the conflict in ${SETTINGS} is solved`}, all ${r.skills} skills show in full in the project.`);

  if (!applied && r.project.inGit && r.uncommitted.length) say('', 'NOT COMMITTED. --apply refuses until these are committed:', ...list(r.uncommitted));
  if (!applied && !r.project.inGit) say('', 'NOT IN GIT. --apply refuses, because there would be no way back. Commit the project to Git first.');

  if (r.block.length) {
    say('', 'OWNER BLOCK. These files are protected, so a person runs this in a terminal, as it stands. It makes a backup first and can be run twice:',
      ...r.block.map((b) => `  ${show(b.rel)}: ${b.now === null ? 'new' : b.rel === SETTINGS ? 'joined, your own entries stay' : 'updated, you never changed it'}`), '', ownerBlock(r, opts.restore));
  }

  if (applied && r.writes.length) say('', 'NEXT: look at the change with `git diff`, install, run the checks of the project, then commit.');
  if (!applied && r.writes.length) say('', 'TO WRITE IT:', `  ${again('--apply', ...opts.restore.map((f) => `--restore ${word(f)}`), ...opts.settled.map((f) => `--settled ${word(f)}`))}`);
  if (r.conflicts.length) {
    say('', 'DIFFERENCES');
    for (const c of r.conflicts) {
      if (c.now.kind !== 'file') { say('', `${show(c.rel)}: ${c.why}`); continue; }
      say('', c.was ? `${show(c.rel)}: what AK-Core changed since your copy` : `${show(c.rel)}: from your file to the new file of AK-Core`, ...difference(c.was ?? c.now, c.ours));
    }
  }
  return out.join('\n');
}

async function main() {
  let opts;
  try {
    const many = { type: 'string', multiple: true, default: [] };
    opts = parseArgs({ options: { project: { type: 'string' }, apply: { type: 'boolean', default: false }, restore: many, settled: many, help: { type: 'boolean', short: 'h' } } }).values;
  } catch (e) { stop(2, e.message); }
  if (opts.help) { help(import.meta.url); return 0; }
  if (!opts.project) stop(2, 'usage: update-copy.mjs --project <folder> [--apply] [--restore <file>] [--settled <file>]');

  const refuse = (...lines) => { console.error(['Nothing was written.', ...lines].join('\n')); return 2; };
  let r;
  try { r = await inspect(opts.project, opts); } catch (e) {
    // The copy tool of AK-Core says in its own words what is wrong with a checkout.
    if (e instanceof Stop || e.constructor.name === 'CopyError') return refuse(e.message);
    throw e;
  }
  if (opts.apply && r.writes.length) {
    if (!r.project.inGit) return refuse(`The project is not committed to Git (${NOTE} is not tracked), so there would be no way back. Commit it, then run again.`, r.project.gitError);
    if (r.uncommitted.length) return refuse(`${files(r.uncommitted.length)} of the update ${r.uncommitted.length === 1 ? 'has' : 'have'} changes that are not committed. Commit them, then run again:`, ...list(r.uncommitted));
    if (r.notWritable.length) return refuse('No right to write in:', ...list(r.notWritable));
    const done = writeAll(r.project, r.writes);
    if (done.error) {
      console.error([`Stopped in the middle at ${done.error}`, `WRITTEN: ${files(done.written.length)}`, ...list(done.written, Infinity),
        `NOT WRITTEN: ${files(done.left.length)}`, ...list(done.left, Infinity),
        'Remove the cause and run the same command again; it does the rest.'].join('\n'));
      return 1;
    }
  }
  console.log(report(r, opts, opts.apply));
  return r.conflicts.length ? 1 : 0;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = await main();
