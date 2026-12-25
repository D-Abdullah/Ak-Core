#!/usr/bin/env node
// Puts the folder tree of the copy into a project that may already hold its own files. When any file would be
// hit, it lists all of them and writes nothing; it never overwrites, moves or merges a file.
// Usage: node place-tree.mjs --from <tree folder> --root <project> [--preview]
// Exit codes: 0 = placed (or, with --preview, it would be); 1 = clashes, nothing written; 2 = usage error.
import fs from 'node:fs';
import path from 'node:path';
import { Usage, listFiles, parseArgs, run } from './lib.mjs';

/** Why `rel` cannot be created in `root`, or null. Names that differ only in case count as the same file. */
export function clashOf(root, rel) {
  let dir = root;
  const parts = rel.split('/');
  for (let i = 0; i < parts.length; i++) {
    const last = i === parts.length - 1;
    const names = fs.readdirSync(dir);
    const found = names.includes(parts[i]) ? parts[i] : names.find((n) => n.toLowerCase() === parts[i].toLowerCase());
    if (found === undefined) return null;
    const at = parts.slice(0, i).concat(found).join('/');
    const stat = fs.lstatSync(path.join(dir, found));
    if (stat.isSymbolicLink()) return `${at} is a link`;
    if (last || !stat.isDirectory()) return `${at} already exists`;
    if (found !== parts[i]) return `${at}/ differs only in case from ${parts[i]}/`;
    dir = path.join(dir, found);
  }
  return null;
}

run((argv) => {
  const { opts, rest } = parseArgs(argv, { options: ['root', 'from'], flags: ['preview'] });
  if (rest.length || !opts.from) throw new Usage('--from is needed');
  const from = path.resolve(opts.from);
  if (!fs.existsSync(from)) throw new Usage(`no such folder: ${from}`);
  if (!fs.existsSync(opts.root) || !fs.statSync(opts.root).isDirectory()) throw new Usage(`no such folder: ${opts.root}`);
  // The tree holds files that Git may ignore on this computer, so all of it is read.
  const files = listFiles(from, { gitIgnore: false });
  if (!files.length) throw new Usage(`nothing to place in ${from}`);
  const clashes = files.flatMap((rel) => {
    const why = clashOf(opts.root, rel);
    return why ? [`clash: ${rel}: ${why}`] : [];
  });
  if (clashes.length) {
    for (const c of clashes) console.error(c);
    console.error(`${clashes.length} clashes; nothing was written`);
    return 1;
  }
  for (const rel of files) {
    if (opts.preview) { console.log(`would write ${rel}`); continue; }
    const to = path.join(opts.root, rel);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(path.join(from, rel), to, fs.constants.COPYFILE_EXCL);
  }
  console.log(JSON.stringify({ files: files.length, written: opts.preview ? 0 : files.length }));
  return 0;
}, 'node place-tree.mjs --from <tree folder> --root <project> [--preview]');
