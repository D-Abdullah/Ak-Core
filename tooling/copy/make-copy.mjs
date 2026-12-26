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

const inside = (child, parent) => child === parent || child.startsWith(parent.endsWith(path.sep) ? parent : `${parent}${path.sep}`);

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
  checkouts.push(fs.realpathSync(source));
  if (checkouts.some((c) => inside(target, c))) throw new CopyError(`${target} is inside AK-Core; choose a folder outside it`);
  const held = checkouts.find((c) => inside(c, target));
  if (held) throw new CopyError(`${target} contains AK-Core (${held}); choose a folder beside it`);
  const changes = git(source, 'status', '--porcelain', '--untracked-files=all');
  if (changes) throw new CopyError(`the source tree has changes that are not committed:\n${changes.trimEnd()}`);
}

/** A name as a disk without case sees it (macOS, Windows), where `Docs` and `docs` are one folder. */
const fold = (name) => name.normalize('NFC').toLowerCase();

const NESTED = 'is a repository of its own';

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
          else if (entry.isDirectory()) {
            next.push(at);
            if (list(at, rel).some((e) => fold(e.name) === '.git')) note(at, NESTED, rel);
          }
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
  const head = `${clashes.size} clashes in ${target}; nothing was written`;
  // Most of the list then comes from the stopped run, and advice about files of the owner would mislead.
  if (clashes.has(MARKER)) return [head, `An earlier run did not finish, and most clashes may come from it. Read ${MARKER} first: it says how to clear up.`, ...lines].join('\n');
  const advice = ['Rename or move what is listed, run again, then bring your own content into the files of the copy.'];
  if ([...clashes.values()].some(({ why }) => why === NESTED)) {
    advice.push('A repository on the way would take the files into its own history, not into yours: move it out of the way, or choose another folder for the copy.');
  }
  if (clashes.has('.gitignore')) {
    advice.push('.gitignore: move yours aside, for example to gitignore.mine. After the run, add your lines to the new file before your next `git add`, or files that you ignore get committed.');
  }
  if (clashes.has('.gitattributes')) {
    advice.push('.gitattributes: move yours aside, for example to gitattributes.mine. After the run, add your lines at the end of the new file.');
  }
  return [head, ...lines, ...advice].join('\n');
}

/**
 * What tells an entry that the run made from one that came later. The change time of a file moves with every write,
 * rename and change of mode. That of a folder moves with each file put in it, so a folder is known by its birth.
 */
const identity = (s, dir) => [s.dev, s.ino, ...(dir ? [s.birthtimeNs] : [s.size, s.ctimeNs])].join(' ');

/**
 * Removes one entry that the run made, only if it is still that entry and no folder above it became a link. Returns
 * 'removed', 'gone', 'not empty', or why it was left. Node cannot check and remove in one step, so a change in the
 * instant between the two is not seen.
 */
function takeBack({ at, dir, id }) {
  try {
    // The target is a real path, so every folder above an entry of the run was real when it was made.
    const parent = path.dirname(at);
    if (fs.realpathSync(parent) !== parent) return 'is behind a link now';
    if (identity(fs.lstatSync(at, { bigint: true }), dir) !== id) return 'was changed or replaced after the run made it';
    if (dir) fs.rmdirSync(at); else fs.rmSync(at);
    return 'removed';
  } catch (e) {
    if (e.code === 'ENOENT' || e.code === 'ENOTDIR') return 'gone';
    if (dir && (e.code === 'ENOTEMPTY' || e.code === 'EEXIST')) return 'not empty';
    return `could not be removed (${e.code})`;
  }
}

/** Takes back all that the run made, last first, and tells what became of it. The marker stays while something is left. */
function takeAllBack(target, made) {
  const marker = path.join(target, MARKER);
  const files = made.filter((m) => !m.dir && m.at !== marker);
  const [left, notes] = [[], []];
  let removed = 0;
  for (const entry of made.toReversed()) {
    if (left.length && entry.at === marker) continue;
    const result = takeBack(entry);
    if (result === 'removed') removed += files.includes(entry) ? 1 : 0;
    else if (result === 'gone') { if (!entry.dir) notes.push(`no longer there: ${entry.at}`); }
    else if (result === 'not empty') {
      // With something of the run left inside, that line says enough.
      if (!left.some((l) => inside(l.at, entry.at))) notes.push(`stays, because it is not empty: ${entry.at}`);
    } else left.push({ at: entry.at, why: result });
  }
  if (!left.length && !notes.length) return `the run removed what it had written (${files.length} files)`;
  const lines = [`the run removed ${removed} of the ${files.length} files that it had written`];
  if (left.length) lines.push(`${left.length} left in place:`, ...left.map(({ at, why }) => `left: ${at}: ${why}`));
  lines.push(...notes);
  if (left.length && fs.lstatSync(marker, { throwIfNoEntry: false })) lines.push(`${marker} stays: read it before you delete anything`);
  return lines.join('\n');
}

/**
 * Writes the planned files, each one only where nothing is. The marker goes in first and out last, and the files of
 * `last` are written after all others. After an error the run takes back what it made itself, as far as it is unchanged.
 */
function write(target, targets, last) {
  const made = [];
  const folder = (dir) => {
    fs.mkdirSync(dir);
    const entry = { at: dir, dir: true };
    made.push(entry);
    entry.id = identity(fs.lstatSync(dir, { bigint: true }), true);
  };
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
    const entry = { at };
    made.push(entry);
    try { fs.writeFileSync(fd, data); fs.fchmodSync(fd, mode); } finally {
      // Also after a failed write, so that half a file can be taken back.
      try { entry.id = identity(fs.fstatSync(fd, { bigint: true })); } finally { fs.closeSync(fd); }
    }
    return entry;
  };
  try {
    const missing = [];
    for (let dir = target; !fs.existsSync(dir); dir = path.dirname(dir)) missing.unshift(dir);
    missing.forEach(folder);
    const order = [...targets].sort(([a], [b]) => Number(last.has(a)) - Number(last.has(b)));
    const marker = put(MARKER, [
      'A run of make-copy.mjs did not finish, so this is not a finished copy.', '',
      'Below are the paths that the run planned to write. It may have stopped before some, or taken some back, so a file at',
      'one of these paths is not always from the run: a file that you made or changed since is yours.',
      'To tell them apart, make a copy in a new, empty folder and compare the two, before you delete anything here.',
      'Then delete the files that came from the run and this file, and run again. A file that is not listed is not from the run.', '',
      ...order.map(([rel]) => rel), '',
    ].join('\n'), 0o644);
    for (const [rel, file] of order) put(rel, file.data, file.executable ? 0o755 : 0o644);
    const end = takeBack(marker);
    if (end !== 'removed' && end !== 'gone') throw new CopyError(`${marker.at} ${end}`);
  } catch (e) {
    const after = takeAllBack(target, made);
    if (!(e instanceof CopyError) && !e.code) { console.error(`make-copy: ${after}`); throw e; }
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
    const named = path.resolve(rest[0]);
    if (named !== target) console.log(`${named} leads through a link; writing to ${target}`);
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
