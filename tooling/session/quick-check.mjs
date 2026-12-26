#!/usr/bin/env node
// The quick stop check: a Stop hook that sends broken changed files back to Claude at the end of a turn. It is not
// the test suite and it changes no project file.
//
// It looks at the files Git reports as changed, and only when one of them changed since its last run, so a turn
// without a change costs one `git status`. It cannot loop: it stays silent while Claude is already continuing
// because of a Stop hook, and it reports the same state of the files once.
//
// Built in: syntax of .js, .mjs, .cjs, .sh and .json. Types and lint are the project's own tools: list them in
// quick-check.json next to this file. Each command gets the matching files as last arguments unless `files` is
// false; `cwd` is relative to the project root.
//   { "checks": [ { "match": "\\.ts$", "cwd": ".", "files": false, "command": ["npx", "--no-install", "tsc", "--noEmit"] } ] }
// A tool that is not installed, cannot start or runs out of time is not broken code: it is skipped. So are files
// that a stricter reader refuses without being broken: JSX in a .js file, JSON with comments.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const TIME_PER_CHECK = 10_000;
const TIME_IN_TOTAL = 20_000;
const MAX_FILES = 100;
const start = Date.now();

// A Git hook sets GIT_DIR and others; they would point these calls at another repository.
const clean = Object.fromEntries(Object.entries(process.env)
  .filter(([key]) => !key.startsWith('GIT_') && key !== 'NODE_TEST_CONTEXT'));
const run = (command, args, cwd) => {
  const left = Math.min(TIME_PER_CHECK, TIME_IN_TOTAL - (Date.now() - start));
  if (left <= 0) return null;
  const r = spawnSync(command, args, { cwd, env: clean, encoding: 'utf8', timeout: left, maxBuffer: 1 << 24 });
  return r.error || r.status === null ? null : r;
};
// What npx and pnpm say when the tool itself is absent, also without a network. Exit codes 126 and 127 say it too.
const NOT_INSTALLED = /missing packages|could not determine executable|npm error code (E404|ENOTFOUND|EAI_AGAIN|ENOTCACHED)|Command "[^"]+" not found/;
const brief = (text) => text.trim().split('\n').slice(0, 12).join('\n');

const builtIn = (file) => {
  if (file.endsWith('.json')) {
    // These editor and compiler files allow comments and commas at the end.
    if (/(^|\/)(tsconfig[^/]*|jsconfig|devcontainer)\.json$|(^|\/)\.vscode\//.test(file)) return null;
    return (root) => {
      const text = fs.readFileSync(path.join(root, file), 'utf8').replace(/^\uFEFF/, '');
      try { JSON.parse(text); return null; } catch (e) {
        const hasComment = /\/[/*]/.test(text.replace(/"(?:[^"\\\n]|\\.)*"/g, '""'));
        return hasComment ? null : e.message;
      }
    };
  }
  const tool = /\.[cm]?js$/.test(file) ? [process.execPath, '--check'] : file.endsWith('.sh') ? ['bash', '-n'] : null;
  return tool && ((root) => {
    const r = run(tool[0], [tool[1], file], root);
    if (!r || r.status === 0) return null;
    return file.endsWith('.js') && r.stderr.includes("Unexpected token '<'") ? null : r.stderr;
  });
};

const main = () => {
  const input = JSON.parse(fs.readFileSync(0, 'utf8'));
  if (input.stop_hook_active || input.agent_id) return 0;
  const cwd = process.env.CLAUDE_PROJECT_DIR || input.cwd;
  const top = run('git', ['rev-parse', '--show-toplevel', '--git-path', 'quick-check-seen'], cwd);
  if (top?.status !== 0) return 0;
  const [root, seenName] = top.stdout.split('\n');
  const seen = path.resolve(cwd, seenName);
  const status = run('git', ['status', '--porcelain', '-z', '--no-renames', '--untracked-files=all'], root);
  if (status?.status !== 0) return 0;

  const files = [];
  const state = createHash('sha256');
  for (const entry of status.stdout.split('\0')) {
    const file = entry.slice(3);
    if (!file || /(^|\/)(\.scratch|node_modules)\//.test(file)) continue;
    let stat;
    try { stat = fs.lstatSync(path.join(root, file)); } catch { continue; } // deleted
    if (!stat.isFile()) continue;
    files.push(file);
    state.update(`${file}\0${stat.mtimeMs}\0${stat.size}\0`);
  }
  if (!files.length || files.length > MAX_FILES) return 0; // a merge or a generated tree is not one turn's work
  const mark = state.digest('hex');
  try { if (fs.readFileSync(seen, 'utf8') === mark) return 0; } catch { /* first run */ }
  fs.writeFileSync(seen, mark); // if this fails, nothing is reported, so nothing can repeat

  const broken = [];
  for (const file of files) {
    const error = builtIn(file)?.(root);
    if (error) broken.push(`${file}\n${brief(error)}`);
  }
  let checks = [];
  try {
    checks = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'quick-check.json'), 'utf8')).checks ?? [];
  } catch (e) {
    if (e.code !== 'ENOENT') console.error(`quick check: quick-check.json ignored: ${e.message}`);
  }
  for (const check of checks) {
    const where = path.resolve(root, check.cwd ?? '.');
    const matched = files.filter((f) => new RegExp(check.match).test(f));
    if (!matched.length) continue;
    const names = check.files === false ? [] : matched.map((f) => path.relative(where, path.join(root, f)));
    const [command, ...rest] = check.command;
    const r = run(command, [...rest, ...names], where);
    const missing = r && (r.status === 126 || r.status === 127 || (r.status !== 0 && NOT_INSTALLED.test(r.stderr)));
    if (r && r.status !== 0 && !missing) broken.push(`${check.command.join(' ')}\n${brief(`${r.stdout}\n${r.stderr}`)}`);
  }
  if (!broken.length) return 0;
  console.error(`Quick check of the changed files found broken work:\n${broken.join('\n\n')}`);
  return 2;
};

try { process.exitCode = main(); } catch { process.exitCode = 0; }
