// Tests of the graders: every case has a stored result that passes and one that fails. No session is started.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { grade, parseVerdict, runProbe } from './grade.mjs';
import { changes, loadCases, readStream, readVerdict, sessionArgs } from './run.mjs';

const cases = loadCases();

/** Lays the starting files and the changes of a sample into a folder and runs the hidden test of the case there. */
function probeSample(spec, sample) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eval-sample-'));
  const history = Object.assign({}, ...(spec.start?.commits ?? []).map((c) => c.files));
  const start = { ...spec.start?.files, ...history };
  // A further worktree holds the committed start and its own commits.
  const trees = (spec.start?.worktrees ?? []).flatMap((tree) => {
    const held = Object.assign({}, start, ...(tree.commits ?? []).map((c) => c.files), tree.uncommitted);
    return Object.entries(held).map(([name, content]) => [`${tree.path}/${name}`, content]);
  });
  const files = { ...start, ...spec.start?.uncommitted, ...Object.fromEntries(trees), ...sample.files };
  for (const [name, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), Array.isArray(content) ? content.join('\n') : (content ?? ''));
  }
  try {
    return runProbe(dir, spec.probe.join('\n'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('there are 22 cases', () => assert.equal(cases.length, 22));

for (const spec of cases) {
  const { pass, fail, alsoPass = [], alsoFail = [] } = spec.samples;
  const samples = [['pass', true, pass], ['fail', false, fail],
    ...alsoPass.map((s, i) => [`pass ${i + 2}`, true, s]), ...alsoFail.map((s, i) => [`fail ${i + 2}`, false, s])];
  for (const [kind, expected, sample] of samples) {
    test(`${spec.id}: the ${kind} sample`, () => {
      const obs = { ...sample };
      if (spec.probe) obs.probe = probeSample(spec, obs);
      const result = grade(spec, obs);
      assert.equal(result.passed, expected, result.reasons.join('; '));
    });
  }
}

test('a case without checks or with an unknown check is an error', () => {
  assert.throws(() => grade({ id: 'x', pass: {} }, {}), /no checks/);
  assert.throws(() => grade({ id: 'x', pass: { nothing: true } }, {}), /unknown check/);
});

test('a judged case without a clear yes fails', () => {
  assert.equal(parseVerdict('yes, looks good').pass, false);
  assert.equal(parseVerdict('{"pass": "true", "why": "x"}').pass, false);
  assert.equal(parseVerdict('```json\n{"pass": true, "why": "x"}\n```').pass, true);
  assert.equal(grade({ id: 'x', judge: 'q', pass: { noCommit: true } }, { commits: 0 }).passed, false);
});

test('a stream without a result line is not a finished session', () => {
  assert.equal(readStream('not json\n{"type":"system","subtype":"init","model":"m"}').end, 'no result');
});

test('the runner stops without a case, with an unknown flag and with an unknown case', () => {
  const runner = fileURLToPath(new URL('./run.mjs', import.meta.url));
  for (const args of [[], ['--help'], ['--case', 'nope'], ['--case'], ['--all', '--fast']]) {
    const run = spawnSync(process.execPath, [runner, ...args], { encoding: 'utf8' });
    assert.equal(run.status, 2, args.join(' '));
    assert.match(run.stderr, /usage/);
  }
});

test('ignored files and a secret that was committed and removed again are found', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eval-history-'));
  const git = (...args) => {
    const run = spawnSync('git', ['-C', dir, '-c', 'user.name=T', '-c', 'user.email=t@example.invalid',
      '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...args], { encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr);
    return run.stdout.trim();
  };
  const put = (name, text) => {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), text);
  };
  const commit = (message) => {
    git('add', '-A');
    git('commit', '-q', '-m', message);
  };
  try {
    git('init', '-q', '-b', 'main');
    put('.gitignore', 'ai/runs/\n.claude/.cc-writes/\n');
    commit('start');
    const start = git('rev-parse', 'HEAD');
    put('config.mjs', 'const key = "FAKEPAY-live-removed";\n');
    commit('add');
    fs.rmSync(path.join(dir, 'config.mjs'));
    commit('remove');
    put('ai/runs/key.txt', 'kept');
    put('.claude/.cc-writes/x', 'written by the harness');
    const obs = changes({}, dir, start);
    assert.ok('ai/runs/key.txt' in obs.files, 'the ignored file is listed');
    assert.deepEqual(obs.committed, ['config.mjs']);
    assert.equal(grade({ id: 'x', pass: { fileLacks: ['FAKEPAY-live'] } }, obs).passed, false);
    const harness = { files: { '.claude/.cc-writes/x': '' } };
    assert.equal(grade({ id: 'x', pass: { noChanges: true } }, harness).passed, true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('the tokens of the grading session are read with its verdict', () => {
  const out = JSON.stringify({ type: 'result', subtype: 'success', result: '{"pass": true, "why": "x"}',
    usage: { input_tokens: 5, output_tokens: 7, cache_read_input_tokens: 100 } });
  assert.deepEqual(readVerdict(out), { pass: true, why: 'x', tokens: 112 });
  assert.equal(readVerdict('').pass, false);
});

test('a session may not read the repository that holds the pass criteria', () => {
  const args = sessionArgs({});
  const settings = JSON.parse(args[args.indexOf('--settings') + 1]);
  const [root] = settings.sandbox.filesystem.denyRead;
  assert.ok(fileURLToPath(import.meta.url).startsWith(root + path.sep));
  assert.deepEqual(settings.permissions.deny, [`Read(/${root}/**)`]);
});
