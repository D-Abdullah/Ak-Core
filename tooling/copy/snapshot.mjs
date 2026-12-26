// Says what lies in a folder and what became of it: every file, folder and link outside `.git`, ignored ones too.
// It follows no link and writes nothing. rehearse.mjs and tooling/evals/whole-way.mjs use it to prove that a step
// left the files of the owner alone.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/** Every entry below a folder, as its path with `/` to its type and, for a file, a checksum of the bytes. */
export function snapshot(root, below = '') {
  const found = new Map();
  for (const name of fs.readdirSync(path.join(root, below)).sort()) {
    if (name === '.git') continue;
    const rel = below ? `${below}/${name}` : name;
    const file = path.join(root, rel);
    const stat = fs.lstatSync(file);
    if (stat.isDirectory()) {
      found.set(rel, 'folder');
      for (const [r, entry] of snapshot(root, rel)) found.set(r, entry);
    } else if (stat.isSymbolicLink()) found.set(rel, `link to ${fs.readlinkSync(file)}`);
    else if (stat.isFile()) found.set(rel, `file ${createHash('sha256').update(fs.readFileSync(file)).digest('hex')}`);
    else found.set(rel, 'neither file, folder nor link');
  }
  return found;
}

/** The paths that were added, removed or changed between two snapshots, in order. */
export const changedEntries = (before, after) =>
  [...new Set([...before.keys(), ...after.keys()])].filter((rel) => before.get(rel) !== after.get(rel)).sort();

/** Whether every entry of `before` is still the same. Entries that were added do not matter. */
export const unchangedIn = (before, after) => [...before].every(([rel, entry]) => after.get(rel) === entry);

/** Whether nothing was added, removed or changed. */
export const sameEntries = (before, after) => changedEntries(before, after).length === 0;
