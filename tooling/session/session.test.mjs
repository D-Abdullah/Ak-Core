// Tests of the session tools. Run: node --test tooling/session/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { contextWindow, readTranscript } from './context.mjs';

const here = import.meta.dirname;
const hook = path.join(here, 'context-hook.mjs');

const temp = (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'session-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
};
// A home of its own, so that the settings of whoever runs the tests play no part.
const sandbox = (dir) => ({ PATH: process.env.PATH, HOME: path.join(dir, 'home'), CLAUDE_PROJECT_DIR: dir });
const reply = (tokens) => JSON.stringify({
  type: 'assistant', isSidechain: false, timestamp: new Date().toISOString(),
  message: { model: 'claude-sample-1', content: [], usage: { input_tokens: 2, cache_creation_input_tokens: 0, cache_read_input_tokens: tokens - 2 } },
});
const boundary = (at = Date.now()) => JSON.stringify({ type: 'system', subtype: 'compact_boundary', timestamp: new Date(at).toISOString() });
const session = (t) => {
  const dir = temp(t);
  const file = path.join(dir, 'transcript.jsonl');
  fs.writeFileSync(file, '');
  const send = (event = 'PostToolUse', more = {}, raw) => {
    const input = raw ?? JSON.stringify({ hook_event_name: event, session_id: 's1', transcript_path: file, cwd: dir, ...more });
    const r = spawnSync(process.execPath, [hook], { input, env: sandbox(dir), encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stderr, '');
    return r.stdout ? JSON.parse(r.stdout).hookSpecificOutput : null;
  };
  const add = (...lines) => fs.appendFileSync(file, `${lines.join('\n')}\n`);
  return { dir, file, send, add };
};
const HANDOVER = /gives the handover/;
const NOTICE = /no new large task/;

test('the sample transcript counts the last reply of the main conversation', () => {
  assert.equal(readTranscript(path.join(here, 'sample-transcript.jsonl')).tokens, 50_000);
});

test('below the limit it says nothing', (t) => {
  const s = session(t);
  s.add(reply(139_000));
  assert.equal(s.send(), null);
});

test('from 70% it asks for no new large task, once', (t) => {
  const s = session(t);
  s.add(reply(145_000));
  assert.match(s.send().additionalContext, NOTICE);
  assert.equal(s.send(), null);
});

test('past 80% it gives the handover once and blocks nothing', (t) => {
  const s = session(t);
  s.add(reply(170_000));
  const out = s.send();
  assert.deepEqual(Object.keys(out), ['hookEventName', 'additionalContext']);
  assert.match(out.additionalContext, HANDOVER);
  assert.match(out.additionalContext, /85%/);
  s.add(reply(180_000));
  assert.equal(s.send(), null);
  assert.equal(s.send('UserPromptSubmit'), null);
});

test('after an earlier compaction the handover is due at once, and again only after the next one', (t) => {
  const s = session(t);
  s.add(reply(190_000), boundary(Date.now() - 1000), reply(30_000));
  assert.match(s.send().additionalContext, /compacted earlier/);
  assert.equal(s.send(), null);
  s.add(boundary(Date.now() + 1000));
  assert.match(s.send().additionalContext, HANDOVER);
});

test('the reply from before a compaction does not count', (t) => {
  const s = session(t);
  const summary = JSON.stringify({ type: 'user', isCompactSummary: true, timestamp: new Date().toISOString() });
  s.add(reply(190_000), boundary(1000), summary);
  assert.deepEqual(readTranscript(s.file), { tokens: null, model: null, compactedAt: 1000 });
});

test('the start after a compaction gives the handover, and the next tool call does not repeat it', (t) => {
  const s = session(t);
  s.add(reply(170_000));
  assert.match(s.send().additionalContext, HANDOVER);
  s.add(boundary());
  const out = s.send('SessionStart', { source: 'compact' });
  assert.equal(out.hookEventName, 'SessionStart');
  assert.match(out.additionalContext, /just compacted/);
  assert.equal(s.send(), null);
  assert.equal(s.send('SessionStart', { source: 'startup' }), null);
});

test('subagents are not told', (t) => {
  const s = session(t);
  s.add(reply(190_000));
  assert.equal(s.send('PostToolUse', { agent_id: 'x' }), null);
});

test('a missing, broken or half-written transcript and broken input stay silent', (t) => {
  const s = session(t);
  assert.equal(s.send('PostToolUse', { transcript_path: path.join(s.dir, 'none') }), null);
  assert.equal(s.send('PostToolUse', {}, 'not json'), null);
  s.add('{"usage"', 'null', '["usage"]');
  assert.equal(s.send(), null);
  fs.appendFileSync(s.file, `${reply(170_000)}\n{"type":"assistant","message":{"usage":`);
  assert.match(s.send().additionalContext, HANDOVER);
});

test('only the end of a large transcript is read', (t) => {
  const s = session(t);
  s.add(reply(190_000), 'x'.repeat(5000));
  assert.equal(readTranscript(s.file, 1000).tokens, null);
  s.add(reply(1234));
  assert.equal(readTranscript(s.file, 1000).tokens, 1234);
});

test('when the state cannot be kept it stays silent', (t) => {
  const s = session(t);
  s.add(reply(190_000));
  fs.writeFileSync(path.join(s.dir, '.scratch'), 'a file where the folder should be');
  assert.equal(s.send(), null);
});

test('parallel tool calls give one handover', async (t) => {
  const s = session(t);
  s.add(reply(190_000));
  const input = JSON.stringify({ hook_event_name: 'PostToolUse', session_id: 's1', transcript_path: s.file });
  const outputs = await Promise.all(Array.from({ length: 6 }, () => new Promise((done) => {
    const child = spawn(process.execPath, [hook], { env: sandbox(s.dir) });
    let out = '';
    child.stdout.on('data', (d) => { out += d; });
    child.on('close', () => done(out));
    child.stdin.end(input);
  })));
  assert.equal(outputs.filter(Boolean).length, 1);
});

test('the window comes from the flag, the environment, the settings, then the default', (t) => {
  const dir = temp(t);
  const put = (name, value) => {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), JSON.stringify(value));
  };
  const ask = (more = {}) => contextWindow({ project: dir, model: 'claude-sample-1-20260101', environment: sandbox(dir), ...more });
  assert.equal(ask(), 200_000);
  put('home/.claude/settings.json', { autoCompactWindow: 300_000 });
  assert.equal(ask(), 300_000);
  put('.claude/settings.json', { autoCompactWindow: 500_000, modelSettings: { 'claude-sample-1': { autoCompactWindow: 250_000 } } });
  assert.equal(ask(), 250_000);
  assert.equal(ask({ environment: { ...sandbox(dir), CLAUDE_CODE_AUTO_COMPACT_WINDOW: '400k' } }), 400_000);
  assert.equal(ask({ given: '150000' }), 150_000);
});

const repo = (t) => {
  const dir = temp(t);
  const clean = Object.fromEntries(Object.entries(process.env)
    .filter(([key]) => !key.startsWith('GIT_') && key !== 'NODE_TEST_CONTEXT'));
  spawnSync('git', ['init', '-q'], { cwd: dir, env: clean });
  const check = (more = {}, script = path.join(here, 'quick-check.mjs')) => spawnSync(process.execPath, [script], {
    input: JSON.stringify({ hook_event_name: 'Stop', cwd: dir, ...more }), env: { ...clean, CLAUDE_PROJECT_DIR: dir }, encoding: 'utf8',
  });
  const write = (name, text) => fs.writeFileSync(path.join(dir, name), text);
  return { dir, check, write };
};

test('the stop check sends a broken changed file back once', (t) => {
  const r = repo(t);
  assert.equal(r.check().status, 0);
  r.write('a.mjs', 'const = ;\n');
  const first = r.check();
  assert.equal(first.status, 2, first.stderr);
  assert.match(first.stderr, /a\.mjs/);
  assert.equal(r.check().status, 0, 'no change since the last run');
  r.write('b.json', '{');
  assert.equal(r.check({ stop_hook_active: true }).status, 0, 'never twice in a row');
  assert.match(r.check().stderr, /b\.json/);
});

test('the stop check passes good files and survives bad input', (t) => {
  const r = repo(t);
  r.write('a.mjs', 'export const a = 1;\n');
  r.write('b.sh', 'echo ok\n');
  assert.equal(r.check().status, 0);
  assert.equal(spawnSync(process.execPath, [path.join(here, 'quick-check.mjs')], { input: 'no' }).status, 0);
});

test('the stop check runs the commands of the project and skips a tool that is not there', (t) => {
  const r = repo(t);
  const tools = temp(t);
  const script = path.join(tools, 'quick-check.mjs');
  fs.copyFileSync(path.join(here, 'quick-check.mjs'), script);
  const checks = (command) => fs.writeFileSync(path.join(tools, 'quick-check.json'),
    JSON.stringify({ checks: [{ match: '\\.ts$', command }] }));
  checks(['no-such-tool']);
  r.write('a.ts', 'x\n');
  assert.equal(r.check({}, script).status, 0);
  checks([process.execPath, '-e', 'console.log("type error in", process.argv[1]); process.exit(1)']);
  r.write('a.ts', 'xx\n');
  const out = r.check({}, script);
  assert.equal(out.status, 2);
  assert.match(out.stderr, /type error in a\.ts/);
});

test('the stop check leaves alone what is not broken: JSX, JSON with a mark or comments, a tool that is not installed', (t) => {
  const r = repo(t);
  r.write('view.js', 'export const View = () => <p>hello</p>;\n');
  r.write('mark.json', '\uFEFF{"a": 1}');
  r.write('notes.json', '{\n  // why\n  "a": "http://x"\n}');
  assert.equal(r.check().status, 0, r.check().stderr);
  r.write('url.json', '{"a": "http://x",}');
  assert.match(r.check().stderr, /url\.json/, 'an address in a text is no comment');
  r.write('url.json', '{}');
  const tools = temp(t);
  const script = path.join(tools, 'quick-check.mjs');
  fs.copyFileSync(path.join(here, 'quick-check.mjs'), script);
  const checks = (command) => fs.writeFileSync(path.join(tools, 'quick-check.json'),
    JSON.stringify({ checks: [{ match: '\\.ts$', files: false, command }] }));
  // A stand-in for the launcher: it is believed only when the command starts with its name.
  const npx = path.join(tools, 'npx');
  const says = (text) => { fs.writeFileSync(npx, `#!/bin/sh\necho '${text}' >&2; exit 1\n`, { mode: 0o755 }); return [npx]; };
  [() => ['no-such-tool-at-all'], () => says('npm error npx canceled due to missing packages and no YES option: ["tsc@6.0.3"]'),
    () => says('npm error code E404'), () => says(' ERR_PNPM_RECURSIVE_EXEC_FIRST_FAIL  Command "tsc" not found')].forEach((command, i) => {
    checks(command());
    r.write('a.ts', 'x'.repeat(i + 1));
    const out = r.check({}, script);
    assert.equal(out.status, 0, out.stderr);
  });
  checks(says('a.ts(1,1): error TS2304: Cannot find name'));
  r.write('a.ts', 'broken');
  assert.equal(r.check({}, script).status, 2, 'a real fault is still reported');
});

test('the stop check reports a checker that ran, also when its words are those of a launcher', (t) => {
  const r = repo(t);
  const tools = temp(t);
  const script = path.join(tools, 'quick-check.mjs');
  fs.copyFileSync(path.join(here, 'quick-check.mjs'), script);
  const npx = path.join(tools, 'npx');
  const cases = [
    ['sh', 'echo "a.ts: missing packages field" >&2; exit 1'],
    ['sh', 'echo "npm error code E404" >&2; exit 1'],
    [npx, 'echo "a.ts: missing packages field" >&2; exit 1'],
    [npx, 'echo "a.ts: Command \\"build\\" not found" >&2; exit 1'],
  ];
  cases.forEach(([command, body], i) => {
    fs.writeFileSync(npx, `#!/bin/sh\n${body}\n`, { mode: 0o755 });
    fs.writeFileSync(path.join(tools, 'quick-check.json'),
      JSON.stringify({ checks: [{ match: '\\.ts$', files: false, command: command === 'sh' ? ['sh', '-c', body] : [npx] }] }));
    r.write('a.ts', 'x'.repeat(i + 1));
    assert.equal(r.check({}, script).status, 2, body);
  });
});

test('the stop check does not count a file as checked while its check could not run', (t) => {
  const r = repo(t);
  const tools = temp(t);
  const script = path.join(tools, 'quick-check.mjs');
  fs.copyFileSync(path.join(here, 'quick-check.mjs'), script);
  const checker = path.join(tools, 'checker');
  fs.writeFileSync(path.join(tools, 'quick-check.json'), JSON.stringify({ checks: [{ match: '\\.ts$', command: [checker] }] }));
  r.write('a.ts', 'x\n');
  assert.equal(r.check({}, script).status, 0, 'the tool cannot start');
  fs.writeFileSync(checker, '#!/bin/sh\nkill -9 $$\n', { mode: 0o755 });
  r.write('b.ts', 'x\n');
  assert.equal(r.check({}, script).status, 0, 'the tool does not finish');
  fs.writeFileSync(checker, '#!/bin/sh\necho "bad: $*"; exit 1\n', { mode: 0o755 });
  assert.equal(r.check({}, script).status, 0, 'no new change, no new try');
  r.write('c.json', '{}');
  const out = r.check({}, script);
  assert.equal(out.status, 2, out.stderr);
  assert.match(out.stderr, /bad: a\.ts b\.ts/);
  assert.equal(r.check({}, script).status, 0, 'reported once');
});

test('the stop check still reports real faults beside comments and in .js files', (t) => {
  const r = repo(t);
  const faults = {
    'cut.json': '{"url": "https://x.y',
    'comment.json': '{\n  // why\n  "b": }',
    'package.json': '{\n  // why\n  "a": 1\n}',
    'less.js': 'const v = < 5;\n',
    'empty.js': 'const a = <;\n',
    'hole.json': '[/* note */,]',
    'object.json': '{/* note */,}',
    'comma.json': '{,}',
    'gap.json': '[1,,2]',
    'tail.json': '// why\n[1,,]',
    'open.json': '"abc/*\n*/def"',
    'tsconfig.json': '{"compilerOptions": }',
    'jsconfig.json': '[,]',
    'devcontainer.json': '{"a": 1,, }',
    '.vscode/settings.json': '{"a": 1 "b": 2}',
  };
  fs.mkdirSync(path.join(r.dir, '.vscode'));
  for (const [name, text] of Object.entries(faults)) {
    r.write(name, text);
    const out = r.check();
    assert.equal(out.status, 2, name);
    assert.ok(out.stderr.includes(name), out.stderr);
  }
});

test('the stop check accepts comments and a last comma where editors and compilers do', (t) => {
  const r = repo(t);
  fs.mkdirSync(path.join(r.dir, '.vscode'));
  for (const name of ['tsconfig.base.json', 'jsconfig.json', 'devcontainer.json', '.vscode/settings.json']) {
    r.write(name, '{\n  "a": [1, "x,]", {"b": true,},], // why\n  /* why */\n}\n');
  }
  r.write('tsconfig.json', '{"a": [1,],}');
  const out = r.check();
  assert.equal(out.status, 0, out.stderr);
});

test('the stop check says once that it cannot check JSX, unless a command of the project does', (t) => {
  const r = repo(t);
  r.write('view.js', 'export const View = () => <p>hello</p>;\nconst broken = ;\n');
  const out = r.check();
  assert.equal(out.status, 0, out.stderr);
  assert.match(JSON.parse(out.stdout).systemMessage, /did not check view\.js/);
  assert.equal(r.check().stdout, '', 'once');
  const tools = temp(t);
  const script = path.join(tools, 'quick-check.mjs');
  fs.copyFileSync(path.join(here, 'quick-check.mjs'), script);
  fs.writeFileSync(path.join(tools, 'quick-check.json'), JSON.stringify({ checks: [{ match: '\\.js$', command: ['true'] }] }));
  r.write('view.js', 'export const View = () => <p>bye</p>;\n');
  assert.equal(r.check({}, script).stdout, '');
});

test('the stop check keeps the word about JSX until no broken file hides it', (t) => {
  const r = repo(t);
  r.write('view.js', 'export const View = () => <p>hello</p>;\n');
  r.write('b.json', '{');
  assert.equal(r.check().status, 2);
  r.write('b.json', '{}');
  assert.match(JSON.parse(r.check().stdout).systemMessage, /view\.js/);
});

test('the stop check reports a file once, also when another file changes', (t) => {
  const r = repo(t);
  r.write('a.json', '{');
  assert.equal(r.check().status, 2);
  r.write('b.json', '{}');
  assert.equal(r.check().status, 0, 'a.json did not change');
  r.write('a.json', '{ ');
  assert.match(r.check().stderr, /a\.json/);
});

test('the stop check reads the worktree of the session, not the project folder', (t) => {
  const main = repo(t);
  const tree = repo(t);
  main.write('main.json', '{');
  tree.write('tree.json', '{');
  const out = main.check({ cwd: tree.dir });
  assert.match(out.stderr, /tree\.json/);
  assert.doesNotMatch(out.stderr, /main\.json/);
  assert.match(main.check({ cwd: path.join(tree.dir, 'gone') }).stderr, /main\.json/, 'without a usable folder the project folder counts');
});

test('the stop check says when there are too many files', (t) => {
  const r = repo(t);
  for (let i = 0; i < 101; i++) r.write(`f${i}.json`, '{');
  const out = r.check();
  assert.equal(out.status, 0);
  assert.match(JSON.parse(out.stdout).systemMessage, /101 files/);
  assert.equal(r.check().stdout, '');
});

test('the stop check checks a skipped batch when it gets small enough, and meanwhile what changes', (t) => {
  const r = repo(t);
  for (let i = 0; i < 101; i++) r.write(`f${i}.json`, '{}');
  r.write('broken.json', '{');
  assert.match(JSON.parse(r.check().stdout).systemMessage, /102 files/);
  r.write('late.json', '{');
  const late = r.check();
  assert.equal(late.status, 2, 'a file changed after the warning');
  assert.doesNotMatch(late.stderr, /broken\.json/);
  fs.rmSync(path.join(r.dir, 'late.json'));
  fs.rmSync(path.join(r.dir, 'f0.json'));
  assert.equal(r.check().stdout, '', 'the same batch is announced once');
  fs.rmSync(path.join(r.dir, 'f1.json'));
  const out = r.check();
  assert.equal(out.status, 2, out.stderr);
  assert.match(out.stderr, /broken\.json/);
  assert.equal(r.check().status, 0);
});

test('the stop check does not repeat an unfinished check at every turn beside a skipped batch', (t) => {
  const r = repo(t);
  const tools = temp(t);
  const script = path.join(tools, 'quick-check.mjs');
  fs.copyFileSync(path.join(here, 'quick-check.mjs'), script);
  const checker = path.join(tools, 'checker');
  const log = path.join(tools, 'log');
  fs.writeFileSync(checker, `#!/bin/sh\necho run >> '${log}'\nkill -9 $$\n`, { mode: 0o755 });
  fs.writeFileSync(path.join(tools, 'quick-check.json'), JSON.stringify({ checks: [{ match: '\\.ts$', command: [checker] }] }));
  for (let i = 0; i < 101; i++) r.write(`f${i}.json`, '{}');
  assert.match(JSON.parse(r.check({}, script).stdout).systemMessage, /101 files/);
  r.write('late.ts', 'x\n');
  for (let i = 0; i < 3; i++) assert.equal(r.check({}, script).status, 0);
  assert.equal(fs.readFileSync(log, 'utf8'), 'run\n', 'one try for one change');
  r.write('new.json', '{');
  assert.match(r.check({}, script).stderr, /new\.json/, 'the next change is still checked');
});

test('the run log keeps one line per slice and shows the failed and repeated ones', (t) => {
  const dir = temp(t);
  const run = (...args) => spawnSync(process.execPath, [path.join(here, 'run-log.mjs'), ...args], { cwd: dir, encoding: 'utf8' });
  const file = path.join(dir, '.scratch/notes/run-log.md');
  assert.match(run('show').stdout, /no runs logged/);
  assert.equal(run('start', '--task', 'T1', '--model', 'sample').status, 0);
  assert.equal(run('mistake', '--what', 'a', '--kind', 'guard', '--cause', 'x | y').status, 0);
  assert.equal(run('start', '--task', 'T2', '--model', 'sample').status, 0);
  assert.equal(run('end', '--task', 'T1', '--result', 'failed').status, 1, 'a failure needs its reason');
  assert.equal(run('end', '--task', 'T1', '--result', 'failed', '--reason', 'timeout').status, 0);
  assert.equal(run('end', '--task', 'T1', '--result', 'joined').status, 1, 'already ended');
  run('mistake', '--what', 'b', '--kind', 'Guard', '--cause', 'z');
  const text = fs.readFileSync(file, 'utf8');
  assert.equal(text.match(/^\| T\d /gm).length, 2);
  assert.ok(text.indexOf('| T2 ') < text.indexOf('## Mistakes'), 'a slice stays in its table');
  const shown = run('show').stdout;
  assert.match(shown, /failed: T1 \(sample\): timeout/);
  assert.match(shown, /repeated mistake: guard, 2 times/);
  assert.match(text, /^\| When \| What \| Kind \| Real cause \| Guard \|$/m, 'the columns the log already uses');
});

test('writers at the same time keep every row of the run log', async (t) => {
  const dir = temp(t);
  const start = (i) => new Promise((done) => {
    spawn(process.execPath, [path.join(here, 'run-log.mjs'), 'start', '--task', `T${i}`, '--model', 'sample'], { cwd: dir }).on('close', done);
  });
  const codes = await Promise.all(Array.from({ length: 12 }, (_, i) => start(i)));
  assert.deepEqual(codes, Array(12).fill(0));
  const folder = path.join(dir, '.scratch/notes');
  assert.equal(fs.readFileSync(path.join(folder, 'run-log.md'), 'utf8').match(/^\| T\d+ /gm).length, 12);
  assert.deepEqual(fs.readdirSync(folder), ['run-log.md'], 'no lock or half-written file stays');
});

test('a run log that stays locked is an error that names the lock, not a silent loss', (t) => {
  const dir = temp(t);
  fs.mkdirSync(path.join(dir, '.scratch/notes'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.scratch/notes/run-log.md.lock'), '');
  const out = spawnSync(process.execPath, [path.join(here, 'run-log.mjs'), 'start', '--task', 'T1', '--model', 'sample'], { cwd: dir, encoding: 'utf8' });
  assert.equal(out.status, 1);
  assert.match(out.stderr, /nothing written, .*run-log\.md\.lock/);
});

test('both copies of the ak skill tell the agent to write the run log', () => {
  for (const file of ['.claude/skills/ak/SKILL.md', 'tooling/claude/project/skills/ak/SKILL.md']) {
    const text = fs.readFileSync(path.join(here, '../..', file), 'utf8');
    for (const word of ['run-log.mjs start --task', 'end --task', 'mistake --what']) assert.ok(text.includes(word), `${file}: ${word}`);
  }
});

test('the hook lines name scripts that exist', () => {
  const { hooks } = JSON.parse(fs.readFileSync(path.join(here, 'settings-hooks.json'), 'utf8'));
  for (const { command } of Object.values(hooks).flat().flatMap((e) => e.hooks)) {
    assert.ok(fs.existsSync(path.join(here, command.split('/').at(-1))), command);
  }
});

const runLog = (dir) => (...args) => spawnSync(process.execPath, [path.join(here, 'run-log.mjs'), ...args], { cwd: dir, encoding: 'utf8' });
const fault = ['mistake', '--what', 'sent the mail twice', '--kind', 'retry', '--cause', 'no key', '--guard', 'give each send a key'];

test('show prints beside a repeated kind the guard or the lesson of each cause, and nothing of another kind', (t) => {
  const dir = temp(t);
  fs.mkdirSync(path.join(dir, 'docs/13-operations'), { recursive: true });
  const run = runLog(dir);
  const mistake = (kind, cause, ...more) => assert.equal(run('mistake', '--what', 'w', '--kind', kind, '--cause', cause, ...more).status, 0);
  mistake('retry', 'no key', '--lesson', 'A send needs a key');
  mistake('Retry', 'the clock of the device', '--guard', 'take the time of the server', '--lesson', 'Device clocks are wrong');
  mistake('retry', 'No key');
  mistake('retry', 'nobody looked');
  mistake('layout', 'a fixed width', '--lesson', 'Widths are not fixed');
  assert.deepEqual(run('show').stdout.trim().split('\n'), [
    'no runs logged',
    'repeated mistake: retry, 4 times',
    '  no key: lesson: A send needs a key',
    '  the clock of the device: take the time of the server',
    '  nobody looked: no guard or lesson yet',
  ]);
  // The lessons file keeps its own columns: a lesson is not copied into "What we do now".
  assert.match(fs.readFileSync(path.join(dir, 'docs/13-operations/LESSONS.md'), 'utf8'), /\| A send needs a key \| retry \|  \|/);
});

test('a lesson goes into the tracked file, once, and the rest of the run log does not', (t) => {
  const dir = temp(t);
  fs.mkdirSync(path.join(dir, 'docs/13-operations'), { recursive: true });
  const run = runLog(dir);
  assert.equal(run('lessons').stdout, 'no lessons kept\n');
  for (const args of [[...fault, '--lesson', 'A send needs a key'], [...fault, '--lesson', 'a send needs a KEY'], fault]) assert.equal(run(...args).status, 0);
  const kept = fs.readFileSync(path.join(dir, 'docs/13-operations/LESSONS.md'), 'utf8');
  assert.equal(kept.match(/a send needs a key/gi).length, 1);
  assert.doesNotMatch(kept, /sent the mail twice|no key/);
  assert.match(run('lessons').stdout, /^\d{4}-\d{2}-\d{2}: A send needs a key \(do: give each send a key\)\n$/);
});

test('a lesson that cannot be kept writes nothing, so the command can be run again', (t) => {
  const dir = temp(t);
  const run = runLog(dir);
  const none = run(...fault, '--lesson', 'A send needs a key');
  assert.equal(none.status, 1);
  assert.match(none.stderr, /--lessons/);
  assert.ok(!fs.existsSync(path.join(dir, '.scratch/notes/run-log.md')) && !fs.existsSync(path.join(dir, 'docs')));
  fs.writeFileSync(path.join(dir, 'other.md'), '# Notes\n');
  assert.match(run(...fault, '--lesson', 'x', '--lessons', 'other.md').stderr, /no table/);
  assert.equal(fs.readFileSync(path.join(dir, 'other.md'), 'utf8'), '# Notes\n');
  assert.equal(run(...fault, '--lesson', 'x', '--lessons', 'team/lessons.md').status, 0);
  assert.match(fs.readFileSync(path.join(dir, 'team/lessons.md'), 'utf8'), /\| x \| retry \|/);
});
