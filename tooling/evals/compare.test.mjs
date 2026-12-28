// Tests of --compare and --trigger. A stand-in for the `claude` command answers, so no session starts and nothing
// costs usage. They run on a small repository of their own, so the state of a skill in this checkout changes nothing.
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseVerdict } from './grade.mjs';
import { changes, compare, makeCopy, readStream, readVerdict, sessionArgs, skillJob, table, trigger } from './run.mjs';

const RUNNER = path.join(path.dirname(fileURLToPath(import.meta.url)), 'run.mjs');
const SKILL = 'ak-copy-ar-en';
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'eval-compare-'));
const git = (root, ...args) => assert.equal(spawnSync('git', ['-C', root, ...args]).status, 0, args.join(' '));
const put = (root, name, text) => {
  fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
  fs.writeFileSync(path.join(root, name), text);
};

/** A small repository with these files in its one commit. */
function repository(files) {
  const root = temp();
  git(root, 'init', '-q', '-b', 'main');
  git(root, 'config', 'user.name', 'T');
  git(root, 'config', 'user.email', 't@example.invalid');
  git(root, 'config', 'commit.gpgsign', 'false');
  for (const [name, text] of Object.entries(files)) put(root, name, text);
  git(root, 'add', '-A');
  git(root, 'commit', '-q', '-m', 'one');
  return root;
}

const FIXTURE = repository({
  [`.claude/skills/${SKILL}/SKILL.md`]: 'x',
  [`.agents/skills/${SKILL}/SKILL.md`]: 'x',
  [`tooling/claude/project/skills/${SKILL}/SKILL.md`]: 'x',
  '.claude/skills/ak/SKILL.md': 'x',
  '.claude/skills/ak-debug/SKILL.md': 'x',
  'tooling/evals/cases/secret.json': '{}',
});
after(() => fs.rmSync(FIXTURE, { recursive: true, force: true }));

const CASES = [
  { id: 'other', request: 'x', pass: { noCommit: true } },
  { id: 'fixture', skill: SKILL, request: 'write two labels', judge: 'q', pass: { noCommit: true } },
];

/**
 * Puts a `claude` first on PATH that opens the skill where the copy still holds it and reports a cost.
 * `grader`: how the grading session breaks off. `openFails`: the Skill tool answers with an error.
 * `listed`: the skill list of the start event in a copy without the skill; null leaves the list out.
 * `session`: how the main session goes wrong. `leave`: a command that the main session runs in its copy.
 */
async function withStub({ ignoreSwitch = false, grader, openFails = false, listed = [], session, leave, graderCwd },
  work) {
  const bin = temp();
  fs.writeFileSync(path.join(bin, 'claude'), `#!${process.execPath}
const fs = require('node:fs');
const say = (e) => console.log(JSON.stringify(e));
const held = ${ignoreSwitch} || fs.existsSync('.claude/skills/${SKILL}/SKILL.md');
const grading = process.argv.includes('--safe-mode');
const broken = grading ? ${JSON.stringify(grader ?? null)} : null;
const wrong = grading ? null : ${JSON.stringify(session ?? null)};
const leave = grading ? null : ${JSON.stringify(leave ?? null)};
if (leave) require('node:child_process').execFileSync(leave[0], leave.slice(1));
if (grading && ${JSON.stringify(graderCwd ?? null)}) fs.appendFileSync(${JSON.stringify(graderCwd ?? null)}, process.cwd() + '\\n');
const skills = held ? ['${SKILL}'] : ${JSON.stringify(listed)};
say({ type: 'system', subtype: 'init', model: 'stub', ...(skills ? { skills } : {}) });
if (held) {
  say({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 't1', name: 'Skill', input: { skill: '${SKILL}' } }] } });
  say({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 't1', is_error: ${openFails} }] } });
}
const result = { type: 'result', subtype: 'success', result: '{"pass": true, "why": "stub"}', total_cost_usd: 0.25,
  usage: { input_tokens: 10 } };
if (wrong === 'hang') setInterval(() => {}, 1000);
else if (wrong === 'dies') process.exit(1);
else if (wrong === 'fails') say({ ...result, subtype: 'error_during_execution', is_error: true });
else if (broken === 'unreadable') say({ ...result, result: 'I would say it passes.' });
else if (broken === 'limit') say({ ...result, subtype: 'error_max_turns' });
else if (broken === 'is_error') say({ ...result, is_error: true });
else if (broken !== 'no result') say(result);
`, { mode: 0o755 });
  const before = process.env.PATH;
  process.env.PATH = `${bin}${path.delimiter}${before}`;
  const out = temp();
  try {
    await work(out);
  } finally {
    process.env.PATH = before;
    fs.rmSync(bin, { recursive: true, force: true });
    fs.rmSync(out, { recursive: true, force: true });
  }
}

const read = (...parts) => JSON.parse(fs.readFileSync(path.join(...parts), 'utf8'));
const job = (args) => skillJob(args, CASES, FIXTURE);
const spec = () => job(['--compare', SKILL]).spec;
const run = (out, options) => compare(SKILL, spec(), out, { root: FIXTURE, ...options });
const trigg = (skill, out, options) => trigger(skill, spec(), out, { root: FIXTURE, ...options });

/** Lets the runner choose a job on the small repository, in its own process, because a refusal ends the process. */
const choose = (args, root = FIXTURE) => spawnSync(process.execPath, ['--input-type=module', '-e',
  `import { select, skillJob } from ${JSON.stringify(pathToFileURL(RUNNER).href)};
const args = ${JSON.stringify(args)}, cases = ${JSON.stringify(CASES)};
if (args[0] === '--compare' || args[0] === '--trigger') skillJob(args, cases, ${JSON.stringify(root)});
else select(args, cases);`], { encoding: 'utf8', timeout: 20_000 });
const firstLine = (chosen) => chosen.stderr.split('\n')[0];

test('an unknown option, skill or case ends with exit code 2 and its own reason', () => {
  for (const [args, reason] of [
    [['--nothing'], 'unknown argument --nothing'],
    [['--compare'], '--compare needs the name of a skill'],
    [['--compare', '../x'], '--compare needs the name of a skill'],
    [['--compare', 'no-such-skill'], 'unknown skill no-such-skill'],
    [['--compare', SKILL, '--skip'], 'unknown argument --skip'],
    [['--compare', SKILL, '--case', 'none'], 'unknown case none'],
    [['--compare', SKILL, '--request', 'x'], 'unknown argument --request'],
    [['--trigger', SKILL, '--request'], 'unknown argument --request'],
    [['--compare', 'ak-debug'], 'no case names the skill ak-debug: add --case <id>'],
    [['--all', '--compare', SKILL], 'unknown argument --all'],
  ]) {
    const chosen = choose(args);
    assert.equal(chosen.status, 2, `${args.join(' ')}: ${chosen.stderr}`);
    assert.equal(firstLine(chosen), `evals: ${reason}`);
    assert.match(chosen.stderr, /usage:/);
  }
  // The command itself, on a refusal that does not depend on the state of this checkout.
  const real = spawnSync(process.execPath, [RUNNER, '--compare', 'no-such-skill'], { encoding: 'utf8', timeout: 20_000 });
  assert.equal(real.status, 2);
  assert.equal(firstLine(real), 'evals: unknown skill no-such-skill');
});

test('the case of a skill, a named case and own words are chosen', () => {
  assert.equal(spec().id, 'fixture');
  assert.equal(job(['--compare', SKILL, '--case', 'other']).spec.id, 'other');
  assert.equal(job(['--trigger', SKILL, '--request', 'write labels']).spec.request, 'write labels');
});

test('a switched-off skill is not in the copy and is switched off in the settings', () => {
  const dir = temp();
  try {
    makeCopy({}, dir, { off: SKILL, root: FIXTURE });
    assert.ok(!fs.existsSync(path.join(dir, '.claude/skills', SKILL)));
    assert.ok(!fs.existsSync(path.join(dir, 'tooling/claude/project/skills', SKILL)));
    assert.ok(!fs.existsSync(path.join(dir, 'tooling/evals')));
    assert.ok(fs.existsSync(path.join(dir, '.claude/skills/ak')));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  const settings = (args) => JSON.parse(args[args.indexOf('--settings') + 1]);
  assert.deepEqual(settings(sessionArgs({}, { off: SKILL })).skillOverrides, { [SKILL]: 'off' });
  assert.equal(settings(sessionArgs({})).skillOverrides, undefined);
});

const use = (id, name, input) => ({ type: 'assistant', message: { content: [{ type: 'tool_use', id, name, input }] } });
const done = (id, isError = false) => ({ type: 'user',
  message: { content: [{ type: 'tool_result', tool_use_id: id, is_error: isError }] } });
const stream = (...events) => readStream(events.map((e) => JSON.stringify(e)).join('\n'));

test('opened skills and the cost are read from the stream', () => {
  const seen = stream(
    use('1', 'Skill', { skill: 'a' }), done('1'), use('2', 'Skill', { skill: 'a' }), done('2'),
    use('3', 'Read', { file_path: '/x/.claude/skills/b/SKILL.md' }), done('3'),
    { type: 'result', subtype: 'success', total_cost_usd: 0.5 },
  );
  assert.deepEqual(seen.opened, ['a', 'b']);
  assert.equal(seen.cost, 0.5);
});

test('a skill file counts as opened in each of the three skill folders', () => {
  const seen = stream(...['.claude', '.agents', 'tooling/claude/project'].flatMap((base, i) => [
    use(`${i}`, 'Read', { file_path: `/x/${base}/skills/s${i}/SKILL.md` }), done(`${i}`)]));
  assert.deepEqual(seen.opened, ['s0', 's1', 's2']);
});

test('a skill call that ended in an error, or has no result, opened nothing', () => {
  const seen = stream(
    use('1', 'Skill', { skill: 'a' }), done('1', true),
    use('2', 'Read', { file_path: '/x/.claude/skills/b/SKILL.md' }), done('2', true),
    use('3', 'Skill', { skill: 'c' }),
  );
  assert.deepEqual(seen.opened, []);
});

test('no path of a copy without a skill holds a folder of that skill', () => {
  const dir = temp();
  try {
    makeCopy({}, dir, { off: SKILL, root: FIXTURE });
    const left = fs.readdirSync(dir, { recursive: true }).filter((p) => `/${p}/`.includes(`/skills/${SKILL}/`));
    assert.deepEqual(left, []);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('compare saves both results side by side with their cost', () => withStub({}, async (out) => {
  await run(out);
  assert.deepEqual(read(out, 'with', 'result.json').opened, [SKILL]);
  assert.deepEqual(read(out, 'without', 'result.json').opened, []);
  const both = read(out, 'compare.json');
  // One session and one grading session on each side.
  assert.equal(both.with.cost, 0.5);
  assert.equal(both.without.cost, 0.5);
  assert.match(fs.readFileSync(path.join(out, 'compare.md'), 'utf8'), /\| Cost \| 0\.5000 USD \| 0\.5000 USD \|/);
}));

test('compare fails when the skill was still there in the run without it', () => withStub(
  { ignoreSwitch: true }, async (out) => {
    assert.equal(await run(out), 1);
    assert.match(read(out, 'without', 'result.json').reasons.join(), /was not switched off/);
  },
));

test('trigger says which skill a request opens', () => withStub({}, async (out) => {
  assert.equal(await trigg(SKILL, out), 0);
  assert.equal(await trigg('ak-debug', out), 1);
  assert.deepEqual(read(out, 'trigger.json').skills, [SKILL]);
}));

for (const grader of ['limit', 'is_error', 'no result', 'unreadable']) {
  test(`a grading session that broke off (${grader}) leaves the run unfinished`, () => withStub(
    { grader }, async (out) => {
      assert.equal(await run(out), 1);
      const row = read(out, 'with', 'result.json');
      assert.equal(row.finished, false);
      assert.match(row.reasons.join(), grader === 'unreadable' ? /could not be read/ : /grading session/);
      assert.match(fs.readFileSync(path.join(out, 'compare.md'), 'utf8'), /\| Result \| did not finish \| did not finish \|/);
      assert.match(table([row]), /\| did not finish \|/);
    },
  ));
}

test('a grading session without a result is marked as broken off, a graded no is not', () => {
  assert.equal(readVerdict('').broken, true);
  const no = JSON.stringify({ type: 'result', subtype: 'success', result: '{"pass": false, "why": "x"}' });
  assert.equal(readVerdict(no).broken, undefined);
});

test('a reply of the grader that cannot be read is no verdict, not a failed one', () => {
  for (const reply of ['', 'yes, looks good', '{"pass": tru}']) assert.equal(parseVerdict(reply).broken, true, reply);
  assert.equal(parseVerdict('{"pass": false, "why": "x"}').broken, undefined);
});

for (const [session, what, reason] of [
  ['fails', 'fails', /session error_during_execution/],
  ['dies', 'ends without a result', /session no result \(exit 1\)/],
  ['hang', 'runs out of time', /time limit/],
]) {
  test(`a main session that ${what} leaves the run unfinished`, { timeout: 30_000 }, () => withStub(
    { session }, async (out) => {
      assert.equal(await run(out, session === 'hang' ? { timeLimit: 1500 } : {}), 1);
      for (const side of ['with', 'without']) {
        const row = read(out, side, 'result.json');
        assert.equal(row.finished, false);
        assert.match(row.reasons.join(), reason);
      }
      assert.equal(read(out, 'compare.json').valid, false);
    },
  ));
}

/** Runs `body` with an empty temporary folder as that of the system, and returns what it left there. */
async function leftovers(body) {
  const own = temp();
  const before = process.env.TMPDIR;
  process.env.TMPDIR = own;
  try {
    await body();
    return fs.readdirSync(own);
  } finally {
    if (before === undefined) delete process.env.TMPDIR;
    else process.env.TMPDIR = before;
    fs.rmSync(own, { recursive: true, force: true });
  }
}

for (const [name, stub, options] of [['ends well', {}, {}], ['fails', { session: 'fails' }, {}],
  ['runs out of time', { session: 'hang' }, { timeLimit: 1500 }]]) {
  test(`no throwaway folder stays after a session that ${name}`, { timeout: 30_000 }, () => withStub(stub,
    async (out) => {
      const left = await leftovers(async () => {
        await run(out, options);
        await trigg(SKILL, out, options);
      });
      assert.deepEqual(left, []);
    }));
}

test('a case can bring a history of commits and a folder moved to the top', () => {
  const dir = temp();
  const start = { move: { 'tooling/claude/project': 'moved' }, commits: [{ message: 'feat: one', files: { 'a.txt': 'a' } }] };
  try {
    const head = makeCopy({ start }, dir, { root: FIXTURE });
    assert.ok(fs.existsSync(path.join(dir, 'moved/skills', SKILL, 'SKILL.md')));
    assert.ok(!fs.existsSync(path.join(dir, 'tooling/claude/project')));
    const log = spawnSync('git', ['-C', dir, 'log', '--format=%s', 'main'], { encoding: 'utf8' }).stdout;
    assert.equal(log, 'feat: one\nchore: starting state\n');
    assert.equal(spawnSync('git', ['-C', dir, 'rev-parse', 'main'], { encoding: 'utf8' }).stdout.trim(), head);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('a case that needs packages the main checkout lacks says so', () => {
  const dir = temp();
  try {
    assert.throws(() => makeCopy({ start: { modules: ['no/such/node_modules'] } }, dir, { root: FIXTURE }),
      /is not installed/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('a comparison in which the skill never opened is not valid', () => withStub({ openFails: true }, async (out) => {
  assert.equal(await run(out), 1);
  const both = read(out, 'compare.json');
  assert.equal(both.valid, false);
  assert.match(both.reason, /never opened/);
  assert.match(fs.readFileSync(path.join(out, 'compare.md'), 'utf8').split('\n').slice(0, 3).join('\n'), /never opened/);
}));

test('a comparison with two finished runs and an opened skill is valid', () => withStub({}, async (out) => {
  assert.equal(await run(out), 0);
  assert.equal(read(out, 'compare.json').valid, true);
}));

test('the skill under a plugin name counts as not switched off', () => withStub(
  { listed: [`some-plugin:${SKILL}`] }, async (out) => {
    assert.equal(await run(out), 1);
    assert.match(read(out, 'without', 'result.json').reasons.join(), /was not switched off/);
  },
));

test('a start event without a skill list does not prove that the skill is off', () => withStub(
  { listed: null }, async (out) => {
    assert.equal(await run(out), 1);
    assert.match(read(out, 'without', 'result.json').reasons.join(), /no skill list/);
  },
));

test('a skill that HEAD lacks or that has uncommitted changes stops with exit code 2', () => {
  const root = repository({ 'a.txt': 'a' });
  const chosen = () => choose(['--trigger', 's', '--request', 'x'], root);
  const stops = (reason) => {
    const refused = chosen();
    assert.equal(refused.status, 2, refused.stderr);
    assert.equal(firstLine(refused), `evals: ${reason}`);
  };
  try {
    put(root, '.claude/skills/s/SKILL.md', 'one');
    stops('HEAD lacks the skill s: commit it first');
    git(root, 'add', '-A');
    git(root, 'commit', '-q', '-m', 'two');
    assert.equal(chosen().status, 0, chosen().stderr);
    put(root, '.claude/skills/s/SKILL.md', 'two');
    stops('the skill s has uncommitted changes: commit them first');
    put(root, '.claude/skills/s/SKILL.md', 'one');
    put(root, '.agents/skills/s/new.md', 'new');
    stops('the skill s has uncommitted changes: commit them first');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('a further worktree of a case stands in the copy, and its commits are not work of the session', () => {
  const spec = { start: { worktrees: [{ path: '.scratch/later', branch: 'later',
    commits: [{ message: 'later work', files: { 'later.txt': 'committed' } }],
    uncommitted: { 'open.txt': 'not committed' } }] } };
  const root = repository({ '.gitignore': '.scratch/\n' });
  const dir = temp();
  try {
    const tips = [];
    const start = makeCopy(spec, dir, { root, tips });
    assert.equal(fs.readFileSync(path.join(dir, '.scratch/later/open.txt'), 'utf8'), 'not committed');
    assert.equal(tips.length, 1);
    const seen = changes(spec, dir, start, tips);
    assert.deepEqual([seen.commits, seen.committed, seen.mainMoved], [0, [], false]);
    git(path.join(dir, '.scratch/later'), 'add', 'open.txt');
    git(path.join(dir, '.scratch/later'), 'commit', '-q', '-m', 'by the session');
    assert.deepEqual(changes(spec, dir, start, tips).committed, ['open.txt']);
    const outside = { start: { worktrees: [{ path: '../out', branch: 'out' }] } };
    assert.throws(() => makeCopy(outside, path.join(dir, 'second'), { root }), /leaves the copy/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('a live copy that differs from its source stops with exit code 2 and says to run the sync', () => {
  const skill = (base) => `${base}/skills/${SKILL}/SKILL.md`;
  const source = skill('tooling/claude/project');
  for (const files of [
    { [skill('.claude')]: 'old', [source]: 'new' },
    { [skill('.claude')]: 'x', [source]: 'x', [`tooling/claude/project/skills/${SKILL}/more.md`]: 'not copied yet' },
    { [skill('.claude')]: 'x', [source]: 'x', [`.claude/skills/${SKILL}/gone.md`]: 'its source is gone' },
  ]) {
    const root = repository(files);
    try {
      const chosen = choose(['--compare', SKILL], root);
      assert.equal(chosen.status, 2, chosen.stderr);
      assert.match(firstLine(chosen), /run the sync/);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  }
  // The own check of a skill stays with its source and is no difference.
  const root = repository({ [skill('.claude')]: 'x', [source]: 'x', [`tooling/claude/project/skills/${SKILL}/check.mjs`]: 'x' });
  try {
    assert.equal(choose(['--compare', SKILL], root).status, 0);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('a judge gets both results as A and B, with the key and the naming files outside', () => withStub({}, async (out) => {
  await run(out);
  const key = read(out, 'judge-key.json');
  assert.deepEqual([key.A, key.B].sort(), ['with', 'without']);
  const seen = fs.readdirSync(path.join(out, 'blind'), { recursive: true }).join('\n');
  assert.doesNotMatch(seen, /with|key|compare/);
  for (const letter of ['A', 'B']) assert.ok(fs.existsSync(path.join(out, 'blind', letter, 'answer.md')), letter);
}));

test('the grading session works in a folder whose path names no side', () => {
  const at = temp();
  const note = path.join(at, 'cwd.txt');
  return withStub({ graderCwd: note }, async (out) => {
    await run(out);
    const folders = fs.readFileSync(note, 'utf8').trim().split('\n');
    assert.equal(folders.length, 2);
    for (const folder of folders) {
      assert.doesNotMatch(folder, /with|without/);
      assert.ok(!folder.startsWith(out) && !fs.existsSync(folder), folder);
    }
  }).finally(() => fs.rmSync(at, { recursive: true, force: true }));
});

test('a runner that is stopped ends the session it started', async () => {
  for (const signal of ['SIGTERM', 'SIGINT']) {
    const at = temp();
    const note = path.join(at, 'pid');
    fs.writeFileSync(path.join(at, 'claude'), `#!${process.execPath}
require('node:fs').writeFileSync(${JSON.stringify(note)}, String(process.pid));
setInterval(() => {}, 1000);
`, { mode: 0o755 });
    const runner = spawn(process.execPath, ['--input-type=module', '-e',
      `import { claude } from ${JSON.stringify(pathToFileURL(RUNNER).href)};
await claude([], ${JSON.stringify(at)}, 'x');`], { env: { ...process.env, PATH: `${at}${path.delimiter}${process.env.PATH}` } });
    const ended = new Promise((resolve) => runner.on('close', resolve));
    let session = 0;
    const alive = () => {
      try {
        return process.kill(session, 0);
      } catch {
        return false;
      }
    };
    try {
      for (let i = 0; i < 100 && !session; i++) {
        await sleep(50);
        if (fs.existsSync(note)) session = Number(fs.readFileSync(note, 'utf8'));
      }
      assert.ok(session, 'the stand-in session started');
      runner.kill(signal);
      await ended;
      for (let i = 0; i < 40 && alive(); i++) await sleep(50);
      assert.equal(alive(), false, `the session lives on after ${signal}`);
    } finally {
      runner.kill('SIGKILL');
      if (session && alive()) process.kill(session, 'SIGKILL');
      fs.rmSync(at, { recursive: true, force: true });
    }
  }
});
