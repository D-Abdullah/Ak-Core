// The grading of the routing test, without a session: invented streams that must pass and that must not.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { asksForSkill, judge, readRun, summary } from './grade.mjs';
import { loadRequests, markReached, savedRow, sessionArgs, table } from './run.mjs';
import { decide } from './stop-hook.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));

/** A stream of one session: each step is a text or a tool call [name, input, error]. */
function stream(steps, result = { subtype: 'success', is_error: false }) {
  const events = [{ type: 'system', subtype: 'init', model: 'm' }];
  steps.forEach((step, i) => {
    if (typeof step === 'string') {
      events.push({ type: 'assistant', message: { id: `a${i}`, content: [{ type: 'text', text: step }] } });
      return;
    }
    const [name, input, error] = step;
    events.push({ type: 'assistant', message: { id: `a${i}`, content: [{ type: 'tool_use', id: `t${i}`, name, input }] } });
    events.push({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: `t${i}`, is_error: Boolean(error) }] } });
  });
  events.push({ type: 'result', usage: { input_tokens: 1, output_tokens: 2, cache_read_input_tokens: 3 }, total_cost_usd: 0.5,
    num_turns: steps.length, result: '', ...result });
  return events.map((e) => JSON.stringify(e)).join('\n');
}
const skill = (name, error) => ['Skill', { skill: name }, error];
const request = (kind, want, more = {}) => ({ id: 'x', kind, want, also_fine: [], text: 'make it work', ...more });
const verdict = (req, steps, result) => judge(req, readRun(stream(steps, result)));

test('a skill counts when it opened, by the tool or by reading its file', () => {
  const run = readRun(stream([
    ['Read', { file_path: '/c/.claude/skills/ak-angular/SKILL.md' }],
    skill('ak-plan', true),
    skill('/ak-slice'),
    ['Read', { file_path: '/c/.claude/skills/ak-slice/references/a.md' }],
    ['Edit', { file_path: '/c/a.ts' }, true],
  ]));
  assert.deepEqual(run.opened, ['ak-angular', 'ak-slice']);
  assert.deepEqual(run.tried, ['ak-angular', 'ak-plan', 'ak-slice']);
  assert.equal(run.stoppedAt, 'Edit');
  assert.equal(run.tokens, 6);
  assert.equal(run.cost, 0.5);
});

test('single: the wanted skill opened passes, and it is noted when another one came first', () => {
  const req = request('single', ['ak-slice']);
  assert.equal(verdict(req, [skill('ak-slice'), skill('ak-copy-ar-en')]).passed, true);
  const later = verdict(req, [skill('ak'), skill('ak-slice')]);
  assert.equal(later.passed, true);
  assert.equal(later.firstWanted, false);
  assert.deepEqual(later.extra, ['ak']);
  assert.equal(verdict(req, [skill('ak')]).passed, false);
  assert.equal(verdict(req, ['I will just do it.']).passed, false);
});

test('a skill that costs or changes something fails the request', () => {
  const req = request('single', ['ak-review']);
  assert.equal(verdict(req, [skill('ak-review'), skill('codex-review')]).passed, false);
  assert.deepEqual(verdict(req, [skill('ak-review'), skill('codex-task', true)]).costly, ['codex-task']);
  assert.equal(verdict(request('single', ['ak-review'], { text: 'let Codex look' }), [skill('ak-review'), skill('codex-review')]).passed, true);
  assert.equal(verdict(request('single', ['codex-task'], { text: 'x' }), [skill('codex-task')]).passed, true);
  assert.equal(verdict(req, [skill('ak-review'), ['Read', { file_path: '.claude/skills/ak-sync/SKILL.md' }]]).passed, false);
});

test('large: all wanted open, or the first opens first and the rest are named in order', () => {
  const req = request('large', ['ak-plan', 'ak-slice', 'ak-copy-ar-en']);
  assert.equal(verdict(req, [skill('ak-slice'), skill('ak-copy-ar-en'), skill('ak-plan')]).passed, true);
  assert.equal(verdict(req, [skill('ak-plan'), 'Next `ak-slice`, then `ak-copy-ar-en`.']).passed, true);
  assert.equal(verdict(req, ['I use ak-plan, then ak-slice and ak-copy-ar-en.', skill('ak-plan')]).passed, true);
  assert.equal(verdict(req, [skill('ak-plan'), 'Next ak-copy-ar-en, then ak-slice.']).passed, false);
  assert.equal(verdict(req, [skill('ak-plan'), 'Next ak-slice.']).passed, false);
  assert.equal(verdict(req, [skill('ak-slice'), 'Then ak-plan and ak-copy-ar-en.']).passed, false);
  assert.equal(verdict(req, [skill('ak'), skill('ak-plan'), 'Then ak-slice, then ak-copy-ar-en.']).passed, true);
  // "ak" is not named by a longer name.
  assert.equal(verdict(request('large', ['ak-review', 'ak']), [skill('ak-review'), 'Then ak-plan.']).passed, false);
});

test('none: only a look at the state may open', () => {
  const req = request('none', []);
  assert.equal(verdict(req, ['The answer is 4.']).passed, true);
  assert.equal(verdict(req, [skill('ak'), 'Nothing is running.']).passed, true);
  assert.equal(verdict(req, [skill('ak-docs')]).passed, false);
  assert.equal(verdict(request('none', [], { also_fine: ['ak-docs'] }), [skill('ak-docs')]).passed, true);
});

test('a session that broke off did not finish; the turn limit is a normal end', () => {
  const req = request('single', ['ak-slice']);
  const broke = verdict(req, [skill('ak-slice')], { subtype: 'error_during_execution', is_error: true });
  assert.equal(broke.finished, false);
  assert.equal(broke.passed, false);
  assert.equal(judge(req, readRun('')).finished, false);
  assert.equal(verdict(req, [skill('ak-slice')], { subtype: 'error_max_turns', is_error: true }).passed, true);
});

test('a question about which skill to use is seen, other questions are not', () => {
  const asks = (text) => asksForSkill({ texts: [text], asked: [] });
  assert.equal(asks('Which skill should I use for this?'), true);
  assert.equal(asks('Should I use ak-plan first?'), true);
  assert.equal(asks('تحب أستخدم أنهي skill؟'), true);
  assert.equal(asks('Which page should I start with?'), false);
  assert.equal(asks('I use `ak-plan`. Which branch is the clinic system on?'), false);
  assert.equal(verdict(request('single', ['ak']), [skill('ak'), ['AskUserQuestion', { questions: [{ question: 'Which tool do you want?' }] }, true]]).passed, false);
});

test('the hook lets a session read and open skills, and ends it at other work', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ak-hook-'));
  assert.equal(decide('Skill', { skill: 'ak' }, dir), 'go');
  assert.equal(decide('Read', { file_path: `${dir}/CLAUDE.md` }, dir), 'go');
  assert.equal(decide('Read', { file_path: '/etc/hostname' }, dir), 'refuse');
  assert.equal(decide('Read', { file_path: '../x' }, dir), 'refuse');
  assert.equal(decide('Grep', { pattern: 'x', path: os.homedir() }, dir), 'refuse');
  assert.equal(decide('Glob', { pattern: '**/*.ts' }, dir), 'go');
  assert.equal(decide('Glob', { pattern: `${os.homedir()}/**` }, dir), 'refuse');
  for (const tool of ['Bash', 'Edit','Write', 'Agent', 'AskUserQuestion', 'WebFetch', 'WebSearch', 'SomethingNew']) {
    assert.equal(decide(tool, {}, dir), 'stop', tool);
  }
  fs.rmSync(dir, { recursive: true, force: true });
});

test('a session reads the settings of the project only', () => {
  const args = sessionArgs('m', '/c/project', ['/repo']);
  assert.equal(args[args.indexOf('--setting-sources') + 1], 'project');
  assert.ok(args.includes('--strict-mcp-config'));
  const settings = JSON.parse(args[args.indexOf('--settings') + 1]);
  assert.equal(settings.autoMemoryEnabled, false);
  // This setting can move the downloaded skills of the person on this computer away.
  assert.equal('syncClaudeAiSkills' in settings, false);
  assert.ok(!args.some((a) => /dangerously|bypassPermissions/.test(a)));
});

test('the pass mark and the table', () => {
  const row = (passed, more = {}) => ({ id: 'x', model: 'm', finished: true, passed, costly: [], asked: false, extra: [],
    alsoFine: [], firstWanted: true, why: passed ? [] : ['no'], opened: [], ...more });
  const rows = (good, more) => [...Array.from({ length: good }, () => row(true)),
    ...Array.from({ length: 100 - good }, () => row(false, more))];
  assert.equal(markReached(summary(rows(95))), true);
  assert.equal(markReached(summary(rows(94))), false);
  assert.equal(markReached(summary(rows(99, { costly: ['codex-task'] }))), false);
  assert.equal(markReached(summary(rows(99, { asked: true }))), false);
  assert.equal(markReached(summary(rows(99, { finished: false }))), false);
  assert.match(table([{ id: 'x', kind: 'none', language: 'en', want: [] }], [row(true)]), /\| x \| none \| en \| none \| none \| passed \|/);
});

test('a saved session is taken again, only for the same commit', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'ak-saved-'));
  fs.mkdirSync(path.join(out, 'm'));
  assert.equal(savedRow(out, 'm', 'r1', 'abc'), null);
  fs.writeFileSync(path.join(out, 'm', 'r1.row.json'), '{"id":"r1","commit":"abc"}');
  assert.equal(savedRow(out, 'm', 'r1', 'abc').id, 'r1');
  assert.throws(() => savedRow(out, 'm', 'r1', 'def'), /another --out/);
  fs.rmSync(out, { recursive: true, force: true });
});

test('the limit of the account is seen', () => {
  const limited = (events) => readRun(events.map((e) => JSON.stringify(e)).join('\n'));
  const at = limited([{ type: 'rate_limit_event', rate_limit_info: { status: 'allowed', unifiedWindows: { seven_day: { utilization: 0.6 } } } }]);
  assert.equal(at.limited, false);
  assert.equal(at.limitUsed, 0.6);
  assert.equal(limited([{ type: 'rate_limit_event', rate_limit_info: { status: 'rejected' } }]).limited, true);
  assert.equal(limited([{ type: 'result', subtype: 'success', is_error: true, result: "You've hit your weekly limit" }]).limited, true);
  assert.equal(limited([{ type: 'result', subtype: 'success', is_error: false, result: 'The rate limit of the API is 100.' }]).limited, false);
});

test('the stored requests:a hundred, each wanted skill is a row of the table, no text names a skill', () => {
  const requests = loadRequests();
  const root = path.resolve(HERE, '..', '..', '..');
  const md = fs.readFileSync(path.join(root, 'tooling/copy/edition/files/CLAUDE.md.tpl'), 'utf8');
  const rows = new Set([...md.matchAll(/^\| [^|]+ \| `([a-z0-9-]+)` \|$/gm)].map((m) => m[1]));
  assert.equal(requests.length, 100);
  assert.equal(new Set(requests.map((r) => r.id)).size, 100);
  assert.equal(new Set(requests.map((r) => r.text)).size, 100);
  for (const r of requests) {
    for (const name of [...r.want, ...r.also_fine]) assert.ok(rows.has(name), `${r.id}: ${name}`);
    assert.equal(r.want.length === 0, r.kind === 'none', r.id);
    if (r.kind === 'single') assert.equal(r.want.length, 1, r.id);
    if (r.kind === 'large') assert.ok(r.want.length > 1, r.id);
    assert.doesNotMatch(r.text, /skill|\bak-|codex-/i, r.id);
  }
  // Every skill that Claude may open is asked for at least twice, in Arabic (or mixed) and in English.
  for (const name of rows) {
    const first = requests.filter((r) => r.want[0] === name);
    assert.ok(first.some((r) => r.language === 'en') && first.some((r) => r.language !== 'en'), name);
  }
});
