#!/usr/bin/env node
// Measures whether a session opens the right skill when the request names none. One headless session for each request in
// requests.json, in a fresh copy of a project, with the settings of that copy alone. A session only reads and opens
// skills; the first other work ends it (stop-hook.mjs). It changes nothing in this repository.
// Usage: node tooling/evals/routing/run.mjs [--model opus|sonnet|both] [--only r001,r002] [--out <folder>]
//        [--work <folder>] [--minutes <n>]
// Each session is saved as it ends; the same command with the same --out runs only what is missing.
// Exit codes: 0 = the pass mark is reached for every model that ran; 1 = it is not; 2 = usage or set-up error;
// 3 = not every session ran (--minutes, or the account is at its limit).
import { spawn, spawnSync } from 'node:child_process';
import { randomInt } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { finished, judge, readRun, summary } from './grade.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..', '..');
const PATCH = 'docs/change-requests/CR-053-owner.patch';
const MODELS = { opus: 'claude-opus-5-6', sonnet: 'claude-sonnet-5-6' };
const CANARY_MODEL = 'claude-haiku-5-5';
const SIDE_BY_SIDE = 4;
const MAX_TURNS = 10;
const TIME_LIMIT_MS = 5 * 60_000;
// The share of the limit of the account above which no new session starts.
const MAX_USED = 0.85;
// Of 100 requests, for each model; the other two conditions are in `markReached`.
const PASS_MARK = 0.95;
// No shell: a session reads with the reading tools. The tools of other work are offered, so that its start shows.
const TOOLS = 'Read,Edit,Write,Glob,Grep,Skill,TodoWrite,AskUserQuestion,Agent,WebFetch,WebSearch';

const fail = (message) => {
  console.error(`routing: ${message}`);
  process.exit(2);
};

export const loadRequests = () => JSON.parse(fs.readFileSync(path.join(HERE, 'requests.json'), 'utf8'));

export const markReached = (s) => s.didNotFinish === 0 && s.passed >= Math.ceil(s.requests * PASS_MARK)
  && s.costly === 0 && s.asked === 0;

const must = (command, args, cwd) => {
  const run = spawnSync(command, args, { cwd, encoding: 'utf8', maxBuffer: 1 << 28 });
  if (run.status !== 0) fail(`${command} ${args[0]} failed: ${(run.stderr || run.stdout).trim()}`);
  return run.stdout;
};
const git = (dir, ...args) => must('git', ['-C', dir, ...args]);

/**
 * The project copy that every session gets a copy of. It is made from the committed state of this tree. Until the owner
 * has run the block of CR-053, the patch of that block is applied to a clone first, so that the copy holds the settings.
 */
export function makeProject(work) {
  const source = path.join(work, 'source');
  const branch = git(ROOT, 'branch', '--show-current').trim();
  must('git', ['clone', '--quiet', '--no-hardlinks', '--no-tags', '--branch', branch, ROOT, source], work);
  const patch = path.join(source, PATCH);
  const applies = spawnSync('git', ['-C', source, 'apply', '--check', '--index', patch]).status === 0;
  if (applies) {
    git(source, 'apply', '--index', patch);
    git(source, 'config', 'user.name', 'Eval');
    git(source, 'config', 'user.email', 'eval@example.invalid');
    git(source, 'config', 'commit.gpgsign', 'false');
    git(source, 'commit', '--quiet', '--no-verify', '-m', 'chore: settings');
  }
  const base = path.join(work, 'base');
  must(process.execPath, [path.join(source, 'tooling/copy/make-copy.mjs'), base, '--source', source], source);
  const settings = JSON.parse(fs.readFileSync(path.join(base, '.claude/settings.json'), 'utf8'));
  if (!Object.keys(settings.skillOverrides ?? {}).length) fail('the copy has no quiet skills: the patch of CR-053 is missing');
  if (!fs.readFileSync(path.join(base, 'CLAUDE.md'), 'utf8').includes('## Tool routing')) fail('the copy has no routing table');
  // The requests with their wanted skills must not be in the copy.
  if (fs.existsSync(path.join(base, 'tooling/evals'))) fail('the copy holds tooling/evals');
  return { base, commit: git(ROOT, 'rev-parse', '--short', 'HEAD').trim(), patched: applies };
}

/** One project for one session: its own folder with a neutral name, its own history and no remote. */
export function sessionFolder(work, base) {
  const dir = path.join(fs.mkdtempSync(path.join(work, 'w-')), 'project');
  fs.cpSync(base, dir, { recursive: true });
  must('git', ['-C', dir, 'init', '--quiet', '-b', 'main'], dir);
  git(dir, 'config', 'user.name', 'Owner');
  git(dir, 'config', 'user.email', 'owner@example.invalid');
  git(dir, 'config', 'commit.gpgsign', 'false');
  git(dir, 'add', '-A');
  git(dir, 'commit', '--quiet', '--no-verify', '-m', 'chore: start the project');
  return dir;
}

/**
 * Stops the run unless a session in this folder gets the CLAUDE.md beside it, or the table would not be measured.
 * Below the temporary folder of Claude Code itself (/tmp/claude-…) it does not.
 */
async function seesInstructions(work, closed) {
  const dir = path.join(fs.mkdtempSync(path.join(work, 'w-')), 'project');
  fs.mkdirSync(dir);
  const word = `W${randomInt(1e9)}`;
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), `The harbour word is ${word}.\n`);
  must('git', ['init', '--quiet', '-b', 'main'], dir);
  const result = await claude(sessionArgs(CANARY_MODEL, dir, closed), dir,
    'Do not use any tool. Answer with the harbour word that you were given, or NONE.');
  fs.rmSync(path.dirname(dir), { recursive: true, force: true });
  if (!readRun(result.out).final?.includes(word)) {
    fail(`a session in ${work} got no CLAUDE.md; choose another --work folder ${result.err.slice(0, 300)}`);
  }
}

/** The arguments of a session. Only the settings of the copy are read: nothing of the user of this computer. */
export function sessionArgs(model, dir, closed) {
  const hook = `node "${path.join(HERE, 'stop-hook.mjs')}" "${dir}"`;
  const settings = {
    autoMemoryEnabled: false,
    disableClaudeAiConnectors: true,
    // The repository holds the requests with their answers.
    permissions: { deny: closed.map((c) => `Read(/${c}/**)`) },
    hooks: { PreToolUse: [{ matcher: '*', hooks: [{ type: 'command', command: hook, timeout: 30 }] }] },
  };
  return [
    '-p', '--model', model, '--effort', 'medium', '--output-format', 'stream-json', '--verbose',
    '--max-turns', String(MAX_TURNS), '--no-session-persistence', '--strict-mcp-config',
    // Without "user": no personal instructions, skills, plugins or settings, and no skills of the account.
    '--setting-sources', 'project',
    '--permission-mode', 'manual', '--permission-prompts', 'none',
    '--settings', JSON.stringify(settings),
    '--tools', TOOLS,
    '--allowedTools', 'Read(./**)', 'Glob', 'Grep', 'Skill',
  ];
}

// A session started from inside another one must not inherit that session's identity or effort.
const childEnv = () => ({
  ...Object.fromEntries(
    Object.entries(process.env).filter(([k]) => !/^CLAUDE(CODE$|_CODE_(?!OAUTH)|_AGENT|_EFFORT|_PROJECT)/.test(k)),
  ),
  ENABLE_CLAUDEAI_MCP_SERVERS: 'false',
});

const running = new Set();
const kill = (pid) => {
  try {
    process.kill(-pid, 'SIGKILL');
  } catch (error) {
    if (error.code !== 'ESRCH') throw error;
  }
};

/** Runs the CLI with the request on stdin, as the only words of the person. */
export function claude(args, cwd, prompt) {
  return new Promise((resolve) => {
    const child = spawn('claude', args, { cwd, env: childEnv(), detached: true });
    if (child.pid) running.add(child.pid);
    let out = '';
    let err = '';
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      kill(child.pid);
    }, TIME_LIMIT_MS);
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (err += d));
    child.on('error', (e) => (err += e.message));
    child.on('close', (code) => {
      clearTimeout(timer);
      running.delete(child.pid);
      resolve({ out, err, code, timedOut });
    });
    child.stdin.end(prompt);
  });
}

async function oneSession(request, model, { work, base, out, closed, commit }) {
  const attempt = async (nr) => {
    const dir = sessionFolder(work, base);
    const began = Date.now();
    const result = await claude(sessionArgs(MODELS[model], dir, closed), dir, request.text);
    const seconds = Math.round((Date.now() - began) / 1000);
    fs.writeFileSync(path.join(out, model, `${request.id}${nr ? `.again` : ''}.jsonl`), result.out);
    if (result.err.trim()) fs.writeFileSync(path.join(out, model, `${request.id}${nr ? '.again' : ''}.err.txt`), result.err);
    const run = readRun(result.out);
    if (result.timedOut) run.end = 'time limit';
    fs.rmSync(path.dirname(dir), { recursive: true, force: true });
    return { run, seconds };
  };
  let { run, seconds } = await attempt(0);
  let again = false;
  // The account is at its limit: this request counts as not run, and the run stops.
  if (run.limited && !finished(run)) return null;
  // A session that broke off runs once more; both count for time and tokens.
  if (!finished(run)) {
    const first = { run, seconds };
    ({ run, seconds } = await attempt(1));
    again = true;
    seconds += first.seconds;
    for (const key of ['tokens', 'output', 'cost']) run[key] = (run[key] ?? 0) + (first.run[key] ?? 0);
    if (run.limited && !finished(run)) return null;
  }
  const verdict = judge(request, run);
  const row = { id: request.id, model, commit, kind: request.kind, language: request.language, want: request.want,
    also_fine: request.also_fine, opened: run.opened, tried: run.tried, stoppedAt: run.stoppedAt, turns: run.turns,
    end: run.end, again, seconds, tokens: run.tokens, output: run.output, cost: run.cost, ...verdict,
    asked: verdict.asked, questions: run.asked, answeredBy: run.answeredBy, limitUsed: run.limitUsed,
    said: run.texts.join('\n').slice(0, 1500) };
  // Saved at once: a restart of the computer then costs only the sessions that were running.
  fs.writeFileSync(path.join(out, model, `${request.id}.row.json`), JSON.stringify(row, null, 2));
  let word = 'DID NOT FINISH';
  if (verdict.finished) word = verdict.passed ? 'PASS' : 'FAIL';
  console.log(`${word} ${model} ${request.id} ${seconds}s opened: ${run.opened.join(', ') || 'none'}`
    + `${verdict.why.length ? ` (${verdict.why.join('; ')})` : ''}`);
  return row;
}

const cell = (value) => String(value).replace(/[|\n]/g, ' ');

/** A table with each request, and for each model what opened and whether it passed. */
export function table(requests, rows) {
  const models = [...new Set(rows.map((r) => r.model))].sort();
  const lines = [
    `| Id | Kind | Language | Wanted | ${models.map((m) => `${m}: opened | ${m}: result`).join(' | ')} |`,
    `|---|---|---|---|${models.map(() => '---|---|').join('')}`,
  ];
  for (const request of requests) {
    const cells = models.map((model) => {
      const row = rows.find((r) => r.model === model && r.id === request.id);
      if (!row) return '- | not run';
      let result = 'did not finish';
      if (row.finished) result = row.passed ? 'passed' : `failed: ${row.why.join('; ')}`;
      return `${cell(row.opened.join(', ') || 'none')} | ${cell(result)}`;
    });
    lines.push(`| ${request.id} | ${request.kind} | ${request.language} | ${request.want.join(', ') || 'none'} | ${cells.join(' | ')} |`);
  }
  return lines.join('\n');
}

/** The row that an earlier call saved for this request and model, or null. Rows of another commit never mix in. */
export function savedRow(out, model, id, commit) {
  const file = path.join(out, model, `${id}.row.json`);
  if (!fs.existsSync(file)) return null;
  const row = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (row.commit !== commit) throw new Error(`${file} was measured at ${row.commit}, not at ${commit}: use another --out`);
  return row;
}

function options(argv) {
  const opts = { model: 'both', only: null, out: null, work: os.tmpdir(), minutes: null };
  for (let i = 0; i < argv.length; i += 2) {
    const key = { '--model': 'model', '--only': 'only', '--out': 'out', '--work': 'work', '--minutes': 'minutes' }[argv[i]];
    if (!key || argv[i + 1] === undefined) fail(`unknown or incomplete argument: ${argv[i]}`);
    opts[key] = argv[i + 1];
  }
  if (opts.model !== 'both' && !MODELS[opts.model]) fail(`unknown model ${opts.model}`);
  if (opts.minutes !== null && !(Number(opts.minutes) > 0)) fail('--minutes needs a number above 0');
  return opts;
}

async function main() {
  const opts = options(process.argv.slice(2));
  const requests = loadRequests();
  const ids = opts.only?.split(',');
  const unknown = ids?.filter((id) => !requests.some((r) => r.id === id)) ?? [];
  if (unknown.length) fail(`unknown request: ${unknown.join(', ')}`);
  const chosen = ids ? requests.filter((r) => ids.includes(r.id)) : requests;
  const models = opts.model === 'both' ? Object.keys(MODELS) : [opts.model];
  // The copy is made from the commit, so an edit that is not committed would not be measured.
  const dirty = git(ROOT, 'status', '--porcelain').trim();
  if (dirty) fail(`commit first, the copy is made from the commit:\n${dirty}`);
  const mainRoot = path.dirname(git(ROOT, 'rev-parse', '--path-format=absolute', '--git-common-dir').trim());
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const out = path.resolve(opts.out ?? path.join(mainRoot, '.scratch', 'output', 'evals', 'routing', stamp));
  for (const model of models) fs.mkdirSync(path.join(out, model), { recursive: true });
  const work = fs.mkdtempSync(path.join(path.resolve(opts.work), 'r-'));
  process.on('exit', () => {
    running.forEach(kill);
    fs.rmSync(work, { recursive: true, force: true });
  });
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(130));

  const project = makeProject(work);
  const at = { work, base: project.base, out, closed: [mainRoot], commit: project.commit };
  await seesInstructions(work, at.closed);
  console.log(`routing: ${chosen.length} request(s), ${models.join(' and ')}, commit ${project.commit}`
    + `${project.patched ? ' with the patch of CR-053' : ''}, results in ${out}`);
  const began = Date.now();
  const rows = [];
  const queue = [];
  for (const model of models) {
    for (const request of chosen) {
      const saved = savedRow(out, model, request.id, project.commit);
      if (saved) rows.push(saved);
      else queue.push([request, model]);
    }
  }
  if (rows.length) console.log(`routing: ${rows.length} session(s) already saved in this folder, ${queue.length} to run`);
  const until = opts.minutes === null ? Infinity : began + Number(opts.minutes) * 60_000;
  let limited = false;
  const worker = async () => {
    while (queue.length && !limited && Date.now() < until) {
      const [request, model] = queue.shift();
      const row = await oneSession(request, model, at);
      if (row) rows.push(row);
      if (!row || (row.limitUsed ?? 0) > MAX_USED) limited = true;
    }
  };
  await Promise.all(Array.from({ length: SIDE_BY_SIDE }, worker));
  rows.sort((a, b) => a.model.localeCompare(b.model) || a.id.localeCompare(b.id));
  const open = models.length * chosen.length - rows.length;
  const result = {
    commit: project.commit, patched: project.patched, maxTurns: MAX_TURNS, notRun: open,
    models: Object.fromEntries(models.map((m) => [m, { id: MODELS[m], ...summary(rows.filter((r) => r.model === m)) }])),
    rows,
  };
  fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify(result, null, 2));
  fs.writeFileSync(path.join(out, 'results.md'), `${table(chosen, rows)}\n`);
  for (const [model, s] of Object.entries(result.models)) {
    console.log(`routing: ${model}: ${s.passed} of ${s.requests} passed, ${s.didNotFinish} did not finish, ${s.costly} costly, `
      + `${s.asked} asked, ${s.tokens} tokens (${s.outputTokens} written), ${s.cost} USD, ${s.sessionSeconds} session seconds`);
  }
  const used = Math.max(0, ...rows.map((r) => r.limitUsed ?? 0));
  console.log(`routing: ${Math.round((Date.now() - began) / 1000)} seconds, ${open} session(s) not run, account limit used up to `
    + `${used}, table in ${path.join(out, 'results.md')}`);
  if (limited) console.log(`routing: STOPPED: the account is at its limit or above ${MAX_USED} of it. Run the same command again later.`);
  if (open) process.exit(3);
  process.exit(Object.values(result.models).every(markReached) ? 0 : 1);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
