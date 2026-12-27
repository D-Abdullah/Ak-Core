#!/usr/bin/env node
// Applies one part of this block to a home folder: node apply.mjs --part <name> [--home <folder>] [--yes]
//
// Without --yes it only shows what would change. The whole part is checked before the first write: when one file is not
// what was expected, nothing is changed. The old bytes are kept first (see lib.mjs), and undo.mjs brings them back.
// Of the settings file it names keys only, never values.
// Exit codes: 0 = done, shown, or nothing to do; 1 = refused or failed.
import fs from 'node:fs';
import path from 'node:path';
import { addHooks, BACKUPS, change, locked, modeOf, openRecord, read, readArguments, Refusal, REPO, sha256, swapLines } from './lib.mjs';
import { PARTS } from './parts.mjs';

// One step: { say } alone when there is nothing to do, else also { to, old, bytes, mode, how }. `how` is what undo needs.
const plan = (home, entry) => {
  const { kind, to } = entry;
  const old = read(home, to);
  if (kind === 'lines') {
    if (!old) return { say: `~/${to}: not there, so there is no line to change` };
    const bytes = swapLines(old, entry.swap, to);
    if (bytes.equals(old)) return { say: `~/${to}: has the new text already` };
    const lines = entry.swap.flatMap(([from, into]) => [`    old: ${from}`, `    new: ${into}`]);
    return { to, old, bytes, how: { kind, swap: entry.swap }, say: [`~/${to}: change`, ...lines].join('\n') };
  }
  if (kind === 'settings') {
    const { bytes, added } = addHooks(old, entry.add, to);
    if (!added.length) return { say: `~/${to}: has the entries already` };
    const keys = added.map((event) => `hooks.${event}`).join(', ');
    return { to, old, bytes, mode: 0o600, how: { kind, add: Object.fromEntries(added.map((event) => [event, entry.add[event]])) }, say: `~/${to}: ${old ? 'add' : 'create, with'} one entry below each of ${keys}` };
  }
  const bytes = fs.readFileSync(path.join(REPO, entry.from));
  if (sha256(bytes) !== entry.sha) throw new Refusal(`${entry.from} is not the text that was tested with this block. Nothing is changed.`);
  const step = { to, old, bytes, mode: 0o644, how: { kind, sha: entry.sha } };
  if (!old) {
    if (entry.onlyIfThere) return { say: `~/${to}: not installed, so there is nothing to update` };
    return { ...step, say: `~/${to}: create` };
  }
  if (old.equals(bytes)) return { say: `~/${to}: has the new text already` };
  if (!entry.older.includes(sha256(old))) throw new Refusal(`~/${to} is not a version that this block knows; it may hold your own edits. Nothing is changed.`);
  return { ...step, say: `~/${to}: replace the older copy` };
};

const run = (home, part, yes) => {
  const steps = PARTS[part].changes.map((entry) => plan(home, entry));
  const todo = steps.filter((step) => step.to);
  const record = openRecord(home);
  const known = record.parts[part] ?? {};
  for (const { to, old } of todo) {
    // After a run that was cut off, the file is still the one from before, and the record already says so.
    if (Object.hasOwn(known, to) && known[to].old !== (old && sha256(old))) throw new Refusal(`~/${to} changed since this part was applied. Run undo.mjs for this part first.`);
  }
  for (const step of steps) console.log(step.say);
  if (!todo.length) return 'Nothing to do.';
  if (!yes) return 'Nothing was changed. Add --yes to do it.';
  record.folders(`${BACKUPS}/x`, 0o700);
  record.parts[part] = known;
  record.save(); // before the first backup, so that no backup is ever without a record
  const kept = todo.map(({ to, old, how }) => [to, { old: record.keep(old), ...(old && { mode: modeOf(home, to) }), ...how }]);
  record.parts[part] = { ...known, ...Object.fromEntries(kept) };
  record.save(); // before the first write, so that undo knows about a run that is cut off
  for (const { to } of todo) record.folders(to);
  record.save();
  for (const { to, old, bytes, mode } of todo) change(home, to, bytes, old, mode);
  return `Done. ${PARTS[part].note}`;
};

try {
  const { home, part, yes } = readArguments(process.argv.slice(2));
  console.log(`Part "${part}", home ${home}`);
  console.log(yes ? locked(home, () => run(home, part, true)) : run(home, part, false));
} catch (error) {
  console.error(error instanceof Refusal ? `Refused: ${error.message}` : `Failed: ${error.code ?? error.name} ${error.path ?? ''}. Run undo.mjs for this part, or this command again.`);
  process.exitCode = 1;
}
