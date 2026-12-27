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

test('refuses a question that is not really answered', () => {
  const answer = (a, d) => problems(sample.replace('| The day after the due date | ', `| ${a} | `).replace(/(\| Q1 \|[^|]*\|[^|]*\|)[^|]*\|/, `$1 ${d} |`)).join('\n');
  for (const [a, d] of [['TBC', 'not decided yet'], ['later', 'x y'], ['??', 'x y'], ['n/a', 'x y'], ['yes', 'not yet decided']]) assert.match(answer(a, d), /open (question|point)/, `${a} / ${d}`);
  const row = (line) => problems(sample.replace(/(\| Q1 \|.*\n)/, `$1${line}\n`)).join('\n');
  for (const line of ['| 2 |  |  |  |', '| | | | |', 'Q2 | who pays? | | ', '| Q2 | who pays? |', '- Q2: who pays?']) assert.match(row(line), /## Questions|open question/, line);
});
test('a second section of the same name does not hide the first', () => {
  const twice = `${sample}\n## Questions\n\n| ID | Question | Answer | Decided |\n|---|---|---|---|\n| Q1 | a | b | c |\n`;
  assert.match(problems(twice).join('\n'), /## Questions stands twice/);
});
test('ordinary words are not open points', () => {
  assert.deepEqual(problems(sample.replace('Out: SMS', 'Out: the todo list of staff, SMS')), []);
  assert.match(problems(sample.replace('Out: SMS', 'Out: TODO')).join('\n'), /open point/);
});
test('a "- status:" line outside the tasks changes the id', () => {
  assert.notEqual(planId(sample.replace('Out: SMS', 'Out: SMS\n- status: refunds are now in scope')), planId(sample.replace('Out: SMS', 'Out: SMS\n- status: no refunds')));
});
test('the approval line in the log keeps the id, and the prompt says who writes it', () => {
  const approved = `${sample.trimEnd()}\n\n## Log\n\napproved: version 1, ${planId(sample)}, 2026-12-25, by the prompt of the owner\n`;
  assert.equal(planId(approved), planId(sample));
  assert.deepEqual(problems(approved), []);
  const prompt = startPrompt(sample, "/p/my plans/it's.md");
  assert.match(prompt, /If the owner pasted this prompt, write this approval first/);
  assert.match(prompt, /a subagent, or the session that made the plan, never writes it/);
  assert.match(prompt, new RegExp(`approved: version 1, ${planId(sample)}, `));
  assert.ok(prompt.includes(`verify '/p/my plans/it'\\''s.md' --version 1`));
});
test('a blocked task is not offered as the first one', () => {
  assert.doesNotMatch(startPrompt(sample.replace('- status: planned', '- status: blocked'), '/p.md'), /Start with: T1/);
  assert.match(startPrompt(sample.replaceAll('- status: planned', '- status: blocked'), '/p.md'), /Start with: no task is ready/);
});
test('the hook blocks what it cannot read, and points a master plan draft to its own check', () => {
  const hook = (input) => spawnSync(process.execPath, [SCRIPT, 'hook'], { encoding: 'utf8', input });
  for (const input of ['not json', '', '{}', 'null', '{"tool_input":{"plan":7}}']) assert.equal(hook(input).status, 2, input);
  const draft = '# Plan: shop\n\n## Round R1 first\n\n### Phase P01 base\n\n#### Task T001 start\n';
  assert.equal(hook(JSON.stringify({ tool_input: { plan: draft } })).status, 0);
  assert.equal(hook(JSON.stringify({ tool_input: { plan: '# Plan: x\n\n## Round R1 only a heading\n' } })).status, 2);
  const dir = mkdtempSync(join(tmpdir(), 'ak-plan-'));
  writeFileSync(join(dir, 'd.md'), draft);
  for (const command of ['check', 'prompt']) {
    const r = spawnSync(process.execPath, [SCRIPT, command, join(dir, 'd.md')], { encoding: 'utf8' });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /draft of the master plan[\s\S]*from-draft\.mjs.*--prompt/);
    assert.doesNotMatch(r.stderr, /Version|Size/);
  }
  rmSync(dir, { recursive: true });
});
