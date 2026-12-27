#!/usr/bin/env node
// Undoes one part of this block in a home folder: node undo.mjs --part <name> [--home <folder>] [--yes]
//
// Without --yes it only shows what would change. A file that nobody touched since, or that is missing by now, gets its
// exact old bytes back. In the settings file, and in files where only lines were swapped, later edits stay and only the
// change of this part is taken out. A whole file that was edited since is refused. The parts can be undone in any order.
// It works from the record that apply.mjs left, so it still fits when the parts of this block have a newer text by then.
// Exit codes: 0 = done, shown, or nothing to do; 1 = refused or failed.
import { BACKUPS, change, locked, openRecord, read, readArguments, Refusal, removeHooks, sha256, swapLines } from './lib.mjs';

const plan = (home, to, { kind, sha, swap, add, mode }, old) => {
  const now = read(home, to);
  if (!now) return old ? { to, now, bytes: old, mode, say: `~/${to}: is missing; bring back the exact old bytes` } : { say: `~/${to}: nothing to undo` };
  let bytes = old;
  if (kind === 'settings') bytes = removeHooks(now, add, old, to);
  else if (kind === 'lines') bytes = swapLines(now, swap.map(([from, into]) => [into, from]), to);
  else if (sha256(now) !== sha && !(old && now.equals(old))) {
    throw new Refusal(`~/${to} was edited since. Nothing is changed.${old ? ` The old text is in ~/${BACKUPS}/${sha256(old)}` : ''}`);
  }
  if (bytes && now.equals(bytes)) return { say: `~/${to}: nothing to undo` };
  let say = 'take out the change of this part, keep the later edits';
  if (bytes === null) say = 'remove, as there was no such file before';
  else if (old && bytes.equals(old)) say = 'bring back the exact old bytes';
  return { to, now, bytes, mode, say: `~/${to}: ${say}` };
};

// The kept settings of a part that was applied later hold the entries of this one. They are taken out there too, so that
// undoing that part ends at the first state and not at this one. Returns those files with their new old bytes.
const rebase = (record, part, files) => files.filter(([, how]) => how.kind === 'settings').flatMap(([to, { add, old }]) => (
  Object.entries(record.parts).filter(([other, its]) => other !== part && its[to]).map(([other, its]) => {
    const kept = record.old(its[to].old);
    try {
      return { file: its[to], bytes: removeHooks(kept, add, record.old(old), to) };
    } catch (error) {
      if (!(error instanceof Refusal)) throw error;
      throw new Refusal(`An entry of this part was edited before the part "${other}" was applied. Nothing is changed. Undo "${other}" first.`);
    }
  })));

const run = (home, part, yes) => {
  const record = openRecord(home);
  const files = Object.entries(record.parts[part] ?? {});
  if (!Object.hasOwn(record.parts, part)) return 'Nothing to do: this block has not applied this part here.';
  const steps = files.map(([to, how]) => plan(home, to, how, record.old(how.old)));
  const others = rebase(record, part, files);
  for (const step of steps) console.log(step.say);
  if (!files.length) console.log('The files are as they were. Only the record of an earlier run has to be cleared.');
  if (!yes) return 'Nothing was changed. Add --yes to do it.';
  for (const { file, bytes } of others) file.old = record.keep(bytes);
  record.save();
  // The settings go first: a hook must not name a script that is gone.
  for (const { to, now, bytes, mode = 0o600 } of steps.filter((step) => step.to).reverse()) change(home, to, bytes, now, mode);
  record.close(part);
  return 'Done. The part is undone.';
};

try {
  const { home, part, yes } = readArguments(process.argv.slice(2));
  console.log(`Part "${part}", home ${home}`);
  console.log(yes ? locked(home, () => run(home, part, true)) : run(home, part, false));
} catch (error) {
  console.error(error instanceof Refusal ? `Refused: ${error.message}` : `Failed: ${error.code ?? error.name} ${error.path ?? ''}. Run this command again.`);
  process.exitCode = 1;
}
