// Tests of the graders: every case has a stored result that passes and one that fails. No session is started.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { grade, parseVerdict, runProbe } from './grade.mjs';
import { loadCases, readStream } from './run.mjs';

const cases = loadCases();

/** Lays the starting files and the changes of a sample into a folder and runs the hidden test of the case there. */
function probeSample(spec, sample) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eval-sample-'));
  const files = { ...spec.start?.files, ...spec.start?.uncommitted, ...sample.files };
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

test('there are 14 cases', () => assert.equal(cases.length, 14));

for (const spec of cases) {
  for (const [kind, expected] of [['pass', true], ['fail', false]]) {
    test(`${spec.id}: the ${kind} sample`, () => {
      const obs = { ...spec.samples[kind] };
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
