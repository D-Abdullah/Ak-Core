// Tests of the plan check: the sample passes, and each damaged copy of it is refused for its own reason.
// Run: node --test tooling/claude/project/skills/ak-plan/plan.test.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { planId, problems, startPrompt, table } from '../../../../../.claude/skills/ak-plan/plan.mjs';

const SCRIPT = fileURLToPath(new URL('../../../../../.claude/skills/ak-plan/plan.mjs', import.meta.url));
const sample = readFileSync(new URL('sample-plan.md', import.meta.url), 'utf8');

test('the sample plan passes', () => assert.deepEqual(problems(sample), []));

const DAMAGE = {
  'a question without an answer': [(t) => t.replace('| The day after the due date |', '|  |'), /open question Q1/],
  'a question marked open': [(t) => t.replace('| A daily job at 09:00 |', '| open |'), /open question Q1/],
  'TBD in the text': [(t) => t.replace('Out: SMS', 'Out: TBD'), /open point/],
  'an open line': [(t) => t.replace('- Out:', '- open: Q9 who pays?\n- Out:'), /- open:/],
  'an open questions section': [(t) => `${t}\n## Open questions\n- Which language first?\n`, /not "None"/],
  'no questions section': [(t) => t.replace(/## Questions[\s\S]*?(?=## Assumptions)/, ''), /## Questions/],
  'no risks': [(t) => t.replace(/## Risks[\s\S]*?(?=## Your part)/, ''), /## Risks/],
  'a task without a check': [(t) => t.replace(/- check: .*\n/, ''), /T1: no "- check:"/],
  'a check with no expected result': [(t) => t.replace('`npm test -- late` passes with 4 tests.', '`npm test -- late`'), /expected result/],
  'a circle': [(t) => t.replace('- needs: none', '- needs: T3'), /circle/],
  'a last phase without documents': [(t) => t.replace('2. Documents up to date: README and runbook (T3)', '2. Release (T3)'), /last phase/],
};

for (const [name, [damage, reason]] of Object.entries(DAMAGE)) {
  test(`refuses ${name}`, () => {
    const broken = damage(sample);
    assert.notEqual(broken, sample);
    assert.match(problems(broken).join('\n'), reason);
  });
}

test('a large plan needs the further parts', () => {
  assert.match(problems(sample.replace('Size: normal', 'Size: large')).join('\n'), /## Security/);
});

test('progress does not change the id, a change of scope does', () => {
  assert.equal(planId(sample.replace('- status: planned', '- status: done')), planId(sample));
  assert.notEqual(planId(sample.replace('Out: SMS', 'Out: letters')), planId(sample));
});

test('the table and the prompt follow the task status', () => {
  const later = sample.replace('- status: planned', '- status: done');
  assert.match(table(later), /1 of 3 tasks done \(33%\)/);
  assert.match(startPrompt(later, '/p/plan.md'), /Start with: T2 Send the e-mail once/);
});

test('the command line refuses an old prompt and an open plan, and the hook blocks with 2', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ak-plan-'));
  const file = join(dir, 'plan.md');
  const run = (args, input) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8', input });
  writeFileSync(file, sample);
  assert.equal(run(['verify', file, '--version', '1', '--id', planId(sample)]).status, 0);
  writeFileSync(file, sample.replace('Version: 1', 'Version: 2'));
  assert.match(run(['verify', file, '--version', '1', '--id', planId(sample)]).stderr, /version 2/);
  writeFileSync(file, sample.replace('| The day after the due date |', '| ? |'));
  assert.equal(run(['prompt', file]).status, 1);
  const hook = (plan) => run(['hook'], JSON.stringify({ tool_input: { plan } })).status;
  assert.equal(hook(sample), 0);
  assert.equal(hook('Create hello.txt'), 2);
  rmSync(dir, { recursive: true });
});
