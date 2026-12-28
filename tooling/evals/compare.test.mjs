// Tests of --compare and --trigger. A stand-in for the `claude` command answers, so no session starts and nothing
// costs usage.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { compare, loadCases, makeCopy, readStream, sessionArgs, skillJob, trigger } from './run.mjs';

const RUNNER = path.join(path.dirname(fileURLToPath(import.meta.url)), 'run.mjs');
const SKILL = 'ak-copy-ar-en';
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'eval-compare-'));

/** Puts a `claude` first on PATH that opens the skill where the copy still holds it and reports a cost. */
async function withStub({ ignoreSwitch = false }, work) {
  const bin = temp();
  fs.writeFileSync(path.join(bin, 'claude'), `#!${process.execPath}
const fs = require('node:fs');
const say = (e) => console.log(JSON.stringify(e));
const held = ${ignoreSwitch} || fs.existsSync('.claude/skills/${SKILL}/SKILL.md');
say({ type: 'system', subtype: 'init', model: 'stub', skills: held ? ['${SKILL}'] : [] });
if (held) say({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Skill', input: { skill: '${SKILL}' } }] } });
say({ type: 'result', subtype: 'success', result: '{"pass": true, "why": "stub"}', total_cost_usd: 0.25,
  usage: { input_tokens: 10 } });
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

test('opened skills and the cost are read from the stream', () => {
  const use = (name, input) => ({ type: 'tool_use', name, input });
  const seen = readStream([
    { type: 'assistant', message: { content: [use('Skill', { skill: 'a' }), use('Skill', { skill: 'a' }),
      use('Read', { file_path: '/x/.claude/skills/b/SKILL.md' })] } },
    { type: 'result', subtype: 'success', total_cost_usd: 0.5 },
  ].map((e) => JSON.stringify(e)).join('\n'));
  assert.deepEqual(seen.opened, ['a', 'b']);
  assert.equal(seen.cost, 0.5);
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
