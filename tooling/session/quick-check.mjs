#!/usr/bin/env node
// The quick stop check: a Stop hook that sends broken changed files back to Claude at the end of a turn. It is not
// the test suite and it changes no project file.
//
// It looks at the files Git reports as changed in the worktree the session stands in, and only at those not yet checked
// in their present state, so a turn without a change costs one `git status`. It cannot loop: it stays silent while
// Claude is already continuing because of a Stop hook, and it reports the same state of a file once.
//
// A file counts as checked only after its checks ran. A batch that is too large is announced once and stays unchecked
// until it is small enough; meanwhile only files changed after the warning are checked. A file whose check could not
// start or ran out of time is tried again with the next change, never on its own, so it cannot cost time at every turn.
//
// Built in: syntax of .js, .mjs, .cjs, .sh and .json. Types and lint are the project's own tools: list them in
// quick-check.json next to this file. Each command gets the matching files as last arguments unless `files` is
// false; `cwd` is relative to the project root.
//   { "checks": [ { "match": "\\.ts$", "cwd": ".", "files": false, "command": ["npx", "--no-install", "tsc", "--noEmit"] } ] }
// A tool that is not installed, cannot start or runs out of time is not broken code. Neither is JSON whose only fault
// is its comments. Node cannot read JSX in a .js file: unless a command above matches the file, a message says that it
// was not checked.
import { spawnSync } from 'node:child_process';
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
// What npx, npm and pnpm say when the tool itself is absent, also without a network. Each is a whole line, and only
// these launchers are believed: a checker that ran may use the same words. Exit codes 126 and 127 say it too.
const LAUNCHERS = new Set(['npx', 'npm', 'pnpm']);
const NOT_INSTALLED = [
  /^npm (error|ERR!) (npx canceled due to missing packages and no YES option: .*|could not determine executable to run|code (E404|ENOTFOUND|EAI_AGAIN|ENOTCACHED))\r?$/m,
  /^\s*(\[?ERR_PNPM_[A-Z_]+\]?:?\s+)?Command "[^"]+" not found\r?$/m,
];
const UNFINISHED = Symbol('the check did not run');
const UNREADABLE = Symbol('Node cannot read this JSX');
const brief = (text) => text.trim().split('\n').slice(0, 12).join('\n');

const parses = (text) => { try { JSON.parse(text); return true; } catch { return false; } };
// Both leave strings as they are.
// A text that never ends is kept as it is, so that nothing inside it is taken for a comment.
const withoutComments = (text) => text
  .replace(/("(?:[^"\\\n]|\\.)*"?)|\/\/[^\n]*|\/\*[^]*?\*\//g, (_, string) => string ?? ' ');
// Only a comma after a value may be the last one: `[,]`, `{,}` and `[1,,]` lack a value.
const withoutLastCommas = (text) => text
  .replace(/("(?:[^"\\\n]|\\.)*")|(?<=[^\s,[{:]\s*),(?=\s*[}\]])/g, (_, string) => string ?? '');
// Node prints the line and marks the place of the fault. A tag there is JSX; `a = < 5` is broken.
const stopsAtTag = (stderr) => {
  const lines = stderr.split('\n');
  const at = lines.findIndex((line) => /^\s*\^+\s*$/.test(line));
  return at > 0 && /^<(>|[A-Za-z])/.test(lines[at - 1].slice(lines[at].indexOf('^')));
};

const builtIn = (file) => {
  if (file.endsWith('.json')) {
    // These editor and compiler files allow comments and commas at the end.
    const lenient = /(^|\/)(tsconfig[^/]*|jsconfig|devcontainer)\.json$|(^|\/)\.vscode\//.test(file);
    return (root) => {
      const text = fs.readFileSync(path.join(root, file), 'utf8').replace(/^\uFEFF/, '');
      try { JSON.parse(text); return null; } catch (e) {
        const rest = withoutComments(text);
        if (!lenient && (rest === text || path.basename(file) === 'package.json')) return e.message;
        try { JSON.parse(withoutLastCommas(rest)); return null; } catch (fault) { return fault.message; }
      }
    };
  }
  const tool = /\.[cm]?js$/.test(file) ? [process.execPath, '--check'] : file.endsWith('.sh') ? ['bash', '-n'] : null;
  return tool && ((root) => {
    const r = run(tool[0], [tool[1], file], root);
    if (!r) return UNFINISHED;
    if (r.status === 0) return null;
    return file.endsWith('.js') && r.stderr.includes("Unexpected token '<'") && stopsAtTag(r.stderr) ? UNREADABLE : r.stderr;
  });
};

const main = () => {
  const input = JSON.parse(fs.readFileSync(0, 'utf8'));
  if (input.stop_hook_active || input.agent_id) return 0;
  // The folder of the session comes first: in a worktree, CLAUDE_PROJECT_DIR can still name the main checkout.
  let cwd;
  let top;
  for (cwd of [input.cwd, process.env.CLAUDE_PROJECT_DIR]) {
    top = cwd && run('git', ['rev-parse', '--show-toplevel', '--git-path', 'quick-check-seen'], cwd);
    if (top?.status === 0) break;
  }
  if (top?.status !== 0) return 0;
  const [root, seenName] = top.stdout.split('\n');
  const seen = path.resolve(cwd, seenName);
  const status = run('git', ['status', '--porcelain', '-z', '--no-renames', '--untracked-files=all'], root);
  if (status?.status !== 0) return 0;

  let before = {};
  try { before = JSON.parse(fs.readFileSync(seen, 'utf8')); } catch { /* first run */ }
  // checked: files whose checks ran. skipped: the last batch that was too large. unfinished: a check did not run.
  const { checked = {}, skipped = {}, unfinished = {} } = before;
  const now = {};
  for (const entry of status.stdout.split('\0')) {
    const file = entry.slice(3);
    if (!file || /(^|\/)(\.scratch|node_modules)\//.test(file)) continue;
    let stat;
    try { stat = fs.lstatSync(path.join(root, file)); } catch { continue; } // deleted
    if (!stat.isFile()) continue;
    now[file] = `${stat.mtimeMs} ${stat.size}`;
  }
  const pending = Object.keys(now).filter((f) => checked[f] !== now[f]);
  const tried = (f) => unfinished[f] === now[f];
  if (pending.every(tried)) return 0;
  const stamps = (list) => Object.fromEntries(list.map((f) => [f, now[f]]));
  const state = { checked: stamps(Object.keys(now).filter((f) => checked[f] === now[f])), skipped, unfinished };
  const save = () => fs.writeFileSync(seen, JSON.stringify(state)); // if this fails, nothing is reported or repeated

  let files = pending;
  if (files.length > MAX_FILES) { // a merge or a generated tree is not one turn's work
    files = files.filter((f) => skipped[f] !== now[f]);
    if (files.length > MAX_FILES) {
      state.skipped = stamps(pending);
      save();
      console.log(JSON.stringify({ systemMessage: `Quick check skipped: ${pending.length} files changed, it reads ${MAX_FILES} at most.` }));
      return 0;
    }
  }
  files.sort((a, b) => tried(a) - tried(b)); // a check that never finishes must not use up the time of the others

  const broken = [];
  const faulty = new Set();
  const late = new Set();
  const unread = new Set();
  for (const file of files) {
    const error = builtIn(file)?.(root);
    if (error === UNFINISHED) late.add(file);
    else if (error === UNREADABLE) unread.add(file);
    else if (error) { broken.push(`${file}\n${brief(error)}`); faulty.add(file); }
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
    matched.forEach((f) => unread.delete(f));
    const names = check.files === false ? [] : matched.map((f) => path.relative(where, path.join(root, f)));
    const [command, ...rest] = check.command;
    const r = run(command, [...rest, ...names], where);
    const missing = r && (r.status === 126 || r.status === 127 || (r.status !== 0 && LAUNCHERS.has(path.basename(command))
      && NOT_INSTALLED.some((line) => line.test(`${r.stdout}\n${r.stderr}`))));
    if (!r || missing) matched.forEach((f) => late.add(f));
    else if (r.status !== 0) {
      broken.push(`${check.command.join(' ')}\n${brief(`${r.stdout}\n${r.stderr}`)}`);
      matched.forEach((f) => faulty.add(f));
    }
  }

  for (const file of files) {
    delete unfinished[file];
    if (late.has(file) && !faulty.has(file)) unfinished[file] = now[file];
    // Beside broken work the message about JSX would not be shown: such a file stays unchecked, so it comes later.
    else if (!(broken.length && unread.has(file))) state.checked[file] = now[file];
  }
  save();
  if (!broken.length) {
    if (unread.size) console.log(JSON.stringify({ systemMessage: `Quick check did not check ${[...unread].join(', ')}: Node cannot read JSX.` }));
    return 0;
  }
  console.error(`Quick check of the changed files found broken work:\n${broken.join('\n\n')}`);
  return 2;
};

try { process.exitCode = main(); } catch { process.exitCode = 0; }
