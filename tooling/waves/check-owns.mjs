#!/usr/bin/env node
// Refuses changes outside the files that a task owns.
// Usage: node tooling/waves/check-owns.mjs --task <id> --base <ref> [--graph <file>]
//   --graph   default: ai/waves/ak-default-2.0.json of this worktree. The integrator gives its own copy,
//             so that a task cannot widen its own "owns".
// Compares the current worktree with the merge base of HEAD and <ref>: committed, staged, unstaged and
// untracked files; files that Git ignores do not count. A rename counts as both paths.
// Fails when a file is outside "owns", nothing changed, the task is unknown or "owns" is empty.
// Exit codes: 0 = pass; 1 = check failed or could not run; 2 = usage error.
import path from 'node:path';
import { parseArgs } from 'node:util';
import { GRAPH, fieldProblems, git, help, owns, readGraph, stop } from './lib.mjs';

let args;
try {
  const value = { type: 'string' };
  args = parseArgs({ options: { task: value, base: value, graph: value, help: { type: 'boolean', short: 'h' } } }).values;
} catch (e) { stop(2, e.message); }
if (args.help) { help(import.meta.url); process.exit(0); }
if (!args.task || !args.base) stop(2, 'usage: check-owns.mjs --task <id> --base <ref> [--graph <file>]');

try {
  const root = git(process.cwd(), 'rev-parse', '--show-toplevel').replace(/\n$/, '');
  const found = readGraph(args.graph ?? path.join(root, GRAPH)).tasks.filter((t) => t?.id === args.task);
  if (found.length !== 1) stop(1, `FAIL task ${args.task} is in the graph ${found.length} times`);
  const [task] = found;
  const invalid = fieldProblems(task);
  if (invalid.length) stop(1, invalid.map((p) => `FAIL ${p}`).join('\n'));
  if (!task.owns.length) stop(1, `FAIL "owns" of ${task.id} is empty: ${task.ownsNote}`);

  const base = git(root, 'merge-base', '--end-of-options', args.base, 'HEAD').trim();
  const diff = ['diff', '--name-only', '-z', '--no-renames', '--no-relative', '--no-ext-diff', '--ignore-submodules=none'];
  const outputs = [
    git(root, ...diff, base, 'HEAD'), // committed
    git(root, ...diff, '--cached', 'HEAD'), // staged
    git(root, ...diff), // unstaged
    git(root, 'ls-files', '-z', '--others', '--exclude-standard'), // untracked
  ];
  const changed = [...new Set(outputs.flatMap((out) => out.split('\0').filter(Boolean)))].sort();
  if (!changed.length) stop(1, `FAIL nothing changed since ${base.slice(0, 12)}`);

  const outside = changed.filter((file) => !task.owns.some((glob) => owns(glob, file)));
  for (const file of changed) console.log(`${outside.includes(file) ? 'OUTSIDE' : 'ok     '} ${JSON.stringify(file)}`);
  if (outside.length) stop(1, `FAIL ${outside.length} of ${changed.length} changed file(s) are outside "owns" of ${task.id}`);
  console.log(`OWNS OK: ${changed.length} changed file(s), all owned by ${task.id}`);
} catch (e) { stop(1, `FAIL could not run: ${e.message}`); }
