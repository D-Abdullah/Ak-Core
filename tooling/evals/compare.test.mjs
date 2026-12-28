// Tests of --compare and --trigger. A stand-in for the `claude` command answers, so no session starts and nothing
// costs usage.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { compare, loadCases, makeCopy, readStream, readVerdict, sessionArgs, skillJob, table, trigger } from './run.mjs';

const RUNNER = path.join(path.dirname(fileURLToPath(import.meta.url)), 'run.mjs');
const SKILL = 'ak-copy-ar-en';
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'eval-compare-'));

/**
 * Puts a `claude` first on PATH that opens the skill where the copy still holds it and reports a cost.
 * `grader`: how the grading session breaks off. `openFails`: the Skill tool answers with an error.
 * `listed`: the skill list of the start event in a copy without the skill; null leaves the list out.
 */
async function withStub({ ignoreSwitch = false, grader, openFails = false, listed = [] }, work) {
  const bin = temp();
  fs.writeFileSync(path.join(bin, 'claude'), `#!${process.execPath}
const fs = require('node:fs');
const say = (e) => console.log(JSON.stringify(e));
const held = ${ignoreSwitch} || fs.existsSync('.claude/skills/${SKILL}/SKILL.md');
const broken = process.argv.includes('--safe-mode') ? ${JSON.stringify(grader ?? null)} : null;
const skills = held ? ['${SKILL}'] : ${JSON.stringify(listed)};
say({ type: 'system', subtype: 'init', model: 'stub', ...(skills ? { skills } : {}) });
if (held) {
  say({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 't1', name: 'Skill', input: { skill: '${SKILL}' } }] } });
  say({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 't1', is_error: ${openFails} }] } });
}
const result = { type: 'result', subtype: 'success', result: '{"pass": true, "why": "stub"}', total_cost_usd: 0.25,
  usage: { input_tokens: 10 } };
if (broken === 'limit') say({ ...result, subtype: 'error_max_turns' });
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
const spec = () => skillJob(['--compare', SKILL], loadCases()).spec;

test('an unknown option, skill or case ends with exit code 2 and starts nothing', () => {
  for (const args of [['--nothing'], ['--compare'], ['--compare', 'no-such-skill'], ['--compare', '../x'],
    ['--compare', SKILL, '--skip'], ['--compare', SKILL, '--case', 'none'], ['--compare', SKILL, '--request', 'x'],
    ['--trigger', SKILL, '--request'], ['--compare', 'ak-debug'], ['--all', '--compare', SKILL]]) {
    const run = spawnSync(process.execPath, [RUNNER, ...args], { encoding: 'utf8', timeout: 20_000 });
    assert.equal(run.status, 2, `${args.join(' ')}: ${run.stderr}`);
    assert.match(run.stderr, /usage:/);
  }
});

test('the case of a skill, a named case and own words are chosen', () => {
  assert.equal(spec().id, '03-page-ar-en');
  assert.equal(skillJob(['--compare', SKILL, '--case', '02-small-typo'], loadCases()).spec.id, '02-small-typo');
  assert.equal(skillJob(['--trigger', SKILL, '--request', 'write labels'], loadCases()).spec.request, 'write labels');
});

test('a switched-off skill is not in the copy and is switched off in the settings', () => {
  const dir = temp();
  try {
    makeCopy({}, dir, { off: SKILL });
    assert.ok(!fs.existsSync(path.join(dir, '.claude/skills', SKILL)));
    assert.ok(!fs.existsSync(path.join(dir, 'tooling/claude/project/skills', SKILL)));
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
    makeCopy({}, dir, { off: SKILL });
    const left = fs.readdirSync(dir, { recursive: true }).filter((p) => `/${p}/`.includes(`/skills/${SKILL}/`));
    assert.deepEqual(left, []);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('compare saves both results side by side with their cost', () => withStub({}, async (out) => {
  await compare(SKILL, spec(), out);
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
    assert.equal(await compare(SKILL, spec(), out), 1);
    assert.match(read(out, 'without', 'result.json').reasons.join(), /was not switched off/);
  },
));

test('trigger says which skill a request opens', () => withStub({}, async (out) => {
  assert.equal(await trigger(SKILL, spec(), out), 0);
  assert.equal(await trigger('ak-debug', spec(), out), 1);
  assert.deepEqual(read(out, 'trigger.json').skills, [SKILL]);
}));

for (const grader of ['limit', 'is_error', 'no result']) {
  test(`a grading session that broke off (${grader}) leaves the run unfinished`, () => withStub(
    { grader }, async (out) => {
      assert.equal(await compare(SKILL, spec(), out), 1);
      const row = read(out, 'with', 'result.json');
      assert.equal(row.finished, false);
      assert.match(row.reasons.join(), /grading session/);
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

test('a comparison in which the skill never opened is not valid', () => withStub({ openFails: true }, async (out) => {
  assert.equal(await compare(SKILL, spec(), out), 1);
  const both = read(out, 'compare.json');
  assert.equal(both.valid, false);
  assert.match(both.reason, /never opened/);
  assert.match(fs.readFileSync(path.join(out, 'compare.md'), 'utf8').split('\n').slice(0, 3).join('\n'), /never opened/);
}));

test('a comparison with two finished runs and an opened skill is valid', () => withStub({}, async (out) => {
  assert.equal(await compare(SKILL, spec(), out), 0);
  assert.equal(read(out, 'compare.json').valid, true);
}));

test('the skill under a plugin name counts as not switched off', () => withStub(
  { listed: [`some-plugin:${SKILL}`] }, async (out) => {
    assert.equal(await compare(SKILL, spec(), out), 1);
    assert.match(read(out, 'without', 'result.json').reasons.join(), /was not switched off/);
  },
));

test('a start event without a skill list does not prove that the skill is off', () => withStub(
  { listed: null }, async (out) => {
    assert.equal(await compare(SKILL, spec(), out), 1);
    assert.match(read(out, 'without', 'result.json').reasons.join(), /no skill list/);
  },
));

test('a skill that HEAD lacks or that has uncommitted changes stops with exit code 2', () => {
  const root = temp();
  const put = (name, text) => {
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    fs.writeFileSync(path.join(root, name), text);
  };
  const git = (...args) => assert.equal(spawnSync('git', ['-C', root, ...args]).status, 0, args.join(' '));
  const job = () => spawnSync(process.execPath, ['--input-type=module', '-e',
    `import { skillJob } from ${JSON.stringify(pathToFileURL(RUNNER).href)};
skillJob(['--trigger', 's', '--request', 'x'], [], ${JSON.stringify(root)});`], { encoding: 'utf8', timeout: 20_000 });
  const stops = (pattern) => {
    const run = job();
    assert.equal(run.status, 2, run.stderr);
    assert.match(run.stderr, pattern);
  };
  try {
    git('init', '-q', '-b', 'main');
    git('config', 'user.name', 'T');
    git('config', 'user.email', 't@example.invalid');
    git('config', 'commit.gpgsign', 'false');
    put('a.txt', 'a');
    git('add', '-A');
    git('commit', '-q', '-m', 'one');
    put('.claude/skills/s/SKILL.md', 'one');
    stops(/HEAD lacks/);
    git('add', '-A');
    git('commit', '-q', '-m', 'two');
    assert.equal(job().status, 0, job().stderr);
    put('.claude/skills/s/SKILL.md', 'two');
    stops(/uncommitted/);
    put('.claude/skills/s/SKILL.md', 'one');
    put('.agents/skills/s/new.md', 'new');
    stops(/uncommitted/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
