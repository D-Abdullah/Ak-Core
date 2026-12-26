#!/usr/bin/env node
// Makes the project copy of AK-Core in an empty folder, after manifest.json. It takes only files that Git tracks and
// that are committed. It does not run git in the new folder, never pushes, adds no remote and installs nothing.
// Usage: node tooling/copy/make-copy.mjs <new folder> [--source <tree>] [--manifest <file>]
// Exit codes: 0 = written; 1 = refused, or stopped by a write error (the message says if a part was written); 2 = usage error.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CopyError, git, planCopy } from './manifest.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const USAGE = 'node tooling/copy/make-copy.mjs <new folder>';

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
function refuse(source, target) {
  if (fs.existsSync(target)) {
    if (!fs.statSync(target).isDirectory()) throw new CopyError(`${target} is a file, not a folder`);
    if (fs.readdirSync(target).length) throw new CopyError(`${target} is not empty`);
  }
  // Every checkout of the repository counts, the main one and each worktree.
  const checkouts = git(source, 'worktree', 'list', '--porcelain').split('\n').filter((l) => l.startsWith('worktree '))
    .map((l) => l.slice('worktree '.length)).filter((p) => fs.existsSync(p)).map((p) => fs.realpathSync(p));
  if ([fs.realpathSync(source), ...checkouts].some((c) => inside(target, c))) throw new CopyError(`${target} is inside AK-Core; choose a folder outside it`);
  const changes = git(source, 'status', '--porcelain', '--untracked-files=all');
  if (changes) throw new CopyError(`the source tree has changes that are not committed:\n${changes.trimEnd()}`);
}

/** Writes the planned files. The folder tree goes in with place-tree.mjs, which never overwrites a file. */
function write(target, targets) {
  const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'ak-tree-'));
  const put = (root, rel, file, flag) => {
    const to = path.join(root, rel);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.writeFileSync(to, file.data, { flag });
    fs.chmodSync(to, file.executable ? 0o755 : 0o644);
  };
  try {
    fs.mkdirSync(target, { recursive: true });
    const tree = [...targets].filter(([, f]) => f.from === 'tree');
    for (const [rel, file] of tree) put(stage, rel, file, 'wx');
    if (tree.length) {
      const placed = spawnSync(process.execPath, [path.join(here, 'scripts/docs/place-tree.mjs'), '--from', stage, '--root', target], { encoding: 'utf8' });
      if (placed.status !== 0) throw new CopyError(`place-tree.mjs failed:\n${placed.stderr}`);
    }
    for (const [rel, file] of targets) if (file.from !== 'tree') put(target, rel, file, 'wx');
  } catch (e) {
    if (!(e instanceof CopyError) && !e.code) throw e;
    const part = fs.existsSync(target) && fs.readdirSync(target).length;
    throw new CopyError(`${e.message}${part ? `\n${target} holds only a part of the copy: delete it, then start again` : ''}`);
  } finally {
    fs.rmSync(stage, { recursive: true, force: true });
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
    refuse(opts.source, target);
    const { targets } = planCopy(opts.source, opts.manifest ?? path.join(opts.source, 'tooling/copy/manifest.json'));
    write(target, targets);
    console.log(JSON.stringify({ copy: target, files: targets.size }));
    console.log(`Next: node tooling/copy/check-copy.mjs ${word(target)}`);
    return 0;
  } catch (e) {
    if (!(e instanceof CopyError)) throw e;
    console.error(`make-copy: ${e.message}`);
    return 1;
  }
}

process.exitCode = main(process.argv.slice(2));
