#!/usr/bin/env node
// Makes the project copy of AK-Core in a folder, after manifest.json. It takes only files that Git tracks and that are
// committed. The folder may be new, or hold a repository and files of its owner: then every path of the copy is
// compared with what is there first, and one clash means that nothing is written. It never overwrites, moves or merges
// a file. It does not run git in the folder, never touches `.git`, never pushes, adds no remote and installs nothing.
// Usage: node tooling/copy/make-copy.mjs <folder> [--source <tree>] [--manifest <file>]
// Exit codes: 0 = written; 1 = refused, or stopped by a write error (the message says what is left); 2 = usage error.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CopyError, git, planCopy } from './manifest.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const USAGE = 'node tooling/copy/make-copy.mjs <folder>';
// Stands in the folder for as long as a run is writing, so that a stopped run cannot pass for a finished copy.
// check-copy.mjs knows the same name.
const MARKER = 'COPY-NOT-FINISHED.txt';

/** The real path of a folder that may not exist yet: links are resolved in the part that does. */
function realTarget(folder) {
  let dir = path.resolve(folder);
  const rest = [];
  while (!fs.existsSync(dir)) { rest.unshift(path.basename(dir)); dir = path.dirname(dir); }
  return path.join(fs.realpathSync(dir), ...rest);
}

/** A path as one word of a shell command. */
const word = (p) => (/^[\w./-]+$/.test(p) ? p : `'${p.replaceAll("'", "'\\''")}'`);

const inside = (child, parent) => child === parent || child.startsWith(`${parent}${path.sep}`);

/** Stops when the folder is not fit to receive a copy, or the source is not fit to be copied. */
function refuse(source, named, target) {
  if (fs.lstatSync(path.resolve(named), { throwIfNoEntry: false })?.isSymbolicLink()) {
    throw new CopyError(`${path.resolve(named)} is a symbolic link; name the real folder`);
  }
  if (fs.existsSync(target) && !fs.statSync(target).isDirectory()) throw new CopyError(`${target} is a file, not a folder`);
  if (target.split(path.sep).some((part) => fold(part) === '.git')) throw new CopyError(`${target} is inside a .git folder`);
  // Every checkout of the repository counts, the main one and each worktree.
  const checkouts = git(source, 'worktree', 'list', '--porcelain').split('\n').filter((l) => l.startsWith('worktree '))
    .map((l) => l.slice('worktree '.length)).filter((p) => fs.existsSync(p)).map((p) => fs.realpathSync(p));
  if ([fs.realpathSync(source), ...checkouts].some((c) => inside(target, c))) throw new CopyError(`${target} is inside AK-Core; choose a folder outside it`);
  const changes = git(source, 'status', '--porcelain', '--untracked-files=all');
  if (changes) throw new CopyError(`the source tree has changes that are not committed:\n${changes.trimEnd()}`);
}

/** A name as a disk without case sees it (macOS, Windows), where `Docs` and `docs` are one folder. */
const fold = (name) => name.normalize('NFC').toLowerCase();

/**
 * Every place in the folder that stands in the way of one of the paths, as a Map from the path in the folder to the
 * reason and the first path of the copy that meets it. Reads only, and never follows a link.
 */
function findClashes(target, paths) {
  const clashes = new Map();
  if (!fs.existsSync(target)) return clashes;
  const listed = new Map();
  const note = (at, why, rel) => { if (!clashes.has(at)) clashes.set(at, { why, rel }); };
  const list = (dir, rel) => {
    if (!listed.has(dir)) {
      try { listed.set(dir, fs.readdirSync(path.join(target, dir), { withFileTypes: true })); }
      catch (e) { note(dir || '.', `cannot be read (${e.code})`, rel); listed.set(dir, []); }
    }
    return listed.get(dir);
  };
  /** A folder that gets a new entry must take one, or the run would stop half way. */
  const writable = (dir, rel) => {
    try { fs.accessSync(path.join(target, dir), fs.constants.W_OK | fs.constants.X_OK); }
    catch { note(dir || '.', 'cannot be written to', rel); }
  };
  for (const rel of paths) {
    const parts = rel.split('/');
    // The folders that are there and that the path, with any upper or lower case, goes through.
    let dirs = [''];
    for (const [i, part] of parts.entries()) {
      const last = i === parts.length - 1;
      const next = [];
      for (const dir of dirs) {
        const found = list(dir, rel).filter((e) => fold(e.name) === fold(part));
        if (!found.some((e) => e.name === part)) writable(dir, rel);
        for (const entry of found) {
          const at = dir ? `${dir}/${entry.name}` : entry.name;
          if (entry.name !== part) note(at, `differs only in upper or lower case from ${parts.slice(0, i + 1).join('/')}`, rel);
          if (entry.isSymbolicLink()) note(at, 'is a symbolic link', rel);
          else if (entry.isDirectory() && last) note(at, 'is a folder where a file should go', rel);
          else if (entry.isDirectory()) next.push(at);
          else note(at, last ? 'a file is already there' : 'is a file where a folder should go', rel);
        }
      }
      dirs = next;
    }
  }
  return clashes;
}

/** The message for a folder with clashes: the whole list, and what the owner can do. */
function clashReport(target, clashes) {
  const lines = [...clashes].sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([at, { why, rel }]) => `clash: ${at}: ${why}${at === rel ? '' : ` (the copy writes ${rel})`}`);
  const advice = ['Rename or move what is listed, run again, then bring your own content into the files of the copy.'];
  if (clashes.has(MARKER)) advice.push(`An earlier run did not finish: ${MARKER} says which files to delete.`);
  if (clashes.has('.gitignore')) {
    advice.push('.gitignore: move yours aside, for example to gitignore.mine. After the run, add your lines to the new file before your next `git add`, or files that you ignore get committed.');
  }
  if (clashes.has('.gitattributes')) {
    advice.push('.gitattributes: move yours aside, for example to gitattributes.mine. After the run, add your lines at the end of the new file.');
  }
  return [`${clashes.size} clashes in ${target}; nothing was written`, ...lines, ...advice].join('\n');
}

/**
 * Writes the planned files, each one only where nothing is. The marker goes in first and out last, and the files of
 * `last` are written after all others. After an error the run takes back what it made itself, and nothing else.
 */
function write(target, targets, last) {
  const made = [];
  const folder = (dir) => { fs.mkdirSync(dir); made.push({ at: dir, dir: true }); };
  const put = (rel, data, mode) => {
    let dir = target;
    for (const part of rel.split('/').slice(0, -1)) {
      dir = path.join(dir, part);
      const there = fs.lstatSync(dir, { throwIfNoEntry: false });
      if (!there) folder(dir);
      else if (!there.isDirectory()) throw new CopyError(`${dir} is not a folder`);
    }
    const at = path.join(target, rel);
    // "wx" fails on anything that is there, a link included.
    const fd = fs.openSync(at, 'wx');
    made.push({ at });
    try { fs.writeFileSync(fd, data); fs.fchmodSync(fd, mode); } finally { fs.closeSync(fd); }
  };
  try {
    const missing = [];
    for (let dir = target; !fs.existsSync(dir); dir = path.dirname(dir)) missing.unshift(dir);
    missing.forEach(folder);
    const order = [...targets].sort(([a], [b]) => Number(last.has(a)) - Number(last.has(b)));
    put(MARKER, [
      'A run of make-copy.mjs did not finish, so this is not a finished copy.',
      'None of the files below was here when the run started. Delete those that are there, then this file, and run again.',
      'Delete nothing else: every other file in this folder is yours.', '',
      ...order.map(([rel]) => rel), '',
    ].join('\n'), 0o644);
    for (const [rel, file] of order) put(rel, file.data, file.executable ? 0o755 : 0o644);
    fs.rmSync(path.join(target, MARKER));
  } catch (e) {
    let left = 0;
    for (const { at, dir } of made.reverse()) {
      // While a file could not be removed, the marker stays and names it.
      if (left && at === path.join(target, MARKER)) continue;
      try { if (dir) fs.rmdirSync(at); else fs.rmSync(at, { force: true }); } catch { if (!dir) left++; }
    }
    if (!(e instanceof CopyError) && !e.code) throw e;
    const after = left ? `${left} files of this run could not be removed; ${path.join(target, MARKER)} lists what the run writes`
      : `the run removed what it had written; nothing else in ${target} was changed`;
    throw new CopyError(`${e.message}\n${after}`);
  }
}

function main(argv) {
  const opts = { source: path.resolve(here, '../..') };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    if ((argv[i] === '--source' || argv[i] === '--manifest') && argv[i + 1]) opts[argv[i].slice(2)] = path.resolve(argv[++i]);
    else if (argv[i].startsWith('--')) { console.error(`unknown argument: ${argv[i]}\nUsage: ${USAGE}`); return 2; }
    else rest.push(argv[i]);
  }
  if (rest.length !== 1) { console.error(`Usage: ${USAGE}`); return 2; }
  try {
    const target = realTarget(rest[0]);
    refuse(opts.source, rest[0], target);
    const { manifest, targets } = planCopy(opts.source, opts.manifest ?? path.join(opts.source, 'tooling/copy/manifest.json'));
    const unsafe = [...targets.keys()].filter((rel) => rel.split('/').some((p) => ['', '.', '..', '.git'].includes(fold(p))));
    if (unsafe.length) throw new CopyError(`the manifest would write to: ${unsafe.join(', ')}`);
    const clashes = findClashes(target, [MARKER, ...targets.keys()]);
    if (clashes.size) throw new CopyError(clashReport(target, clashes));
    const held = fs.existsSync(target) && fs.readdirSync(target).length > 0;
    // check-copy.mjs starts from the origin note, so it is written last: a run that stops early leaves none.
    write(target, targets, new Set((manifest.origin ?? []).map((r) => r.in)));
    console.log(JSON.stringify({ copy: target, files: targets.size }));
    console.log(`Next: node tooling/copy/check-copy.mjs ${word(target)}${held ? ' --own-files' : ''}`);
    return 0;
  } catch (e) {
    if (!(e instanceof CopyError)) throw e;
    console.error(`make-copy: ${e.message}`);
    return 1;
  }
}

process.exitCode = main(process.argv.slice(2));
