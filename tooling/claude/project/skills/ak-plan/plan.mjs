#!/usr/bin/env node
// Checks a working plan against docs/standards/10-plan.md and prints its task table and start prompt.
// It writes nothing. It cannot judge whether the plan is good, only whether a required part is missing
// or a question is still open. A draft of the master plan has its own format and is checked by the
// master plan scripts (from-draft.mjs --preview), not here.
// Usage: node .claude/skills/ak-plan/plan.mjs check|table|prompt <plan.md>
//        node .claude/skills/ak-plan/plan.mjs verify <plan.md> --version <n> --id <id>
//        node .claude/skills/ak-plan/plan.mjs hook      (PreToolUse of ExitPlanMode, JSON on stdin)
// Exit codes: 0 = passed; 1 = refused; 2 = wrong use, or a refusal as a hook.
import { createHash } from 'node:crypto';
import { readFileSync, realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SMALL = ['Goal', 'Steps', 'Check'];
const NORMAL = ['Goal', 'Scope', 'Approach', 'Risks', 'Your part', 'Phases', 'Today', 'Tasks', 'Questions', 'Assumptions'];
const LARGE = [...NORMAL, 'Data and way back', 'Security', 'Errors and edge cases', 'Languages', 'Tests', 'After release', 'Terms'];
const REQUIRED = { small: SMALL, normal: NORMAL, large: LARGE };
const TASK_KEYS = ['status', 'needs', 'by', 'files', 'purpose', 'steps', 'interfaces', 'check', 'done when'];
const STATUSES = ['planned', 'running', 'done', 'blocked'];
/** Words that mean "not decided yet", in an answer or anywhere in the text. */
const UNDECIDED = /\b(TBD|TODO|FIXME|to be (decided|confirmed|defined)|open question:)/i;
const NO_ANSWER = /^(|-|\?|open|pending|unanswered|no answer( yet)?|waiting.*)$/i;

/** The click that ends plan mode without starting the work (tested in a terminal, see the standard). */
export const END_PLANNING = 'To start in a new conversation: at the approval window press Esc (no "Yes", and not Shift+Tab there), press Shift+Tab until the bottom line says auto mode, type /clear, paste.';

/** The plan split into its head and its `##` sections; text inside code fences is kept out of both. */
export function parse(text) {
  const sections = new Map();
  const head = [];
  let current = null;
  let fenced = false;
  for (const line of text.replace(/\r\n/g, '\n').split('\n')) {
    if (/^\s*```/.test(line)) { fenced = !fenced; continue; }
    if (fenced) continue;
    const title = /^## (.+?)\s*$/.exec(line)?.[1];
    if (title) { current = []; sections.set(title, current); } else (current ?? head).push(line);
  }
  const field = (name) => head.join('\n').match(new RegExp(`(?:^|\\| *)${name}: *([^|\\n]+)`, 'mi'))?.[1].trim();
  const tasks = [];
  let task = null;
  let key = null;
  for (const line of sections.get('Tasks') ?? []) {
    const start = /^### (T\d+) (.+?)\s*$/.exec(line);
    if (start) { task = { id: start[1], title: start[2], fields: {} }; tasks.push(task); key = null; continue; }
    if (!task) continue;
    const pair = /^- ([a-z][a-z ]*): *(.*)$/.exec(line);
    if (pair) { key = pair[1]; task.fields[key] = pair[2].trim(); }
    else if (key && /^\s+\S/.test(line)) task.fields[key] = `${task.fields[key]} ${line.trim()}`.trim();
  }
  return { title: head.join('\n').match(/^# Plan: *(.+)$/m)?.[1], version: field('Version'), size: field('Size')?.toLowerCase(), sections, tasks };
}

/** Changes when the plan changes; progress (status lines, Log, Result) does not count. */
export function planId(text) {
  let skip = false;
  const kept = text.replace(/\r\n/g, '\n').split('\n').filter((line) => {
    const title = /^## (.+?)\s*$/.exec(line)?.[1];
    if (title) skip = title === 'Log' || title === 'Result';
    return !skip && !/^- status:/.test(line);
  });
  return createHash('sha256').update(kept.join('\n').trimEnd()).digest('hex').slice(0, 12);
}

const filled = (lines) => (lines ?? []).some((l) => l.trim() && !/^\|[-| :]+\|$/.test(l.trim()));
const needsOf = (task) => (task.fields.needs ?? '').match(/T\d+/g) ?? [];

/** Every reason to refuse the plan; an empty list means it passed. */
export function problems(text) {
  const plan = parse(text);
  const found = [];
  if (!plan.title) found.push('no "# Plan: <title>" line');
  if (!/^\d+$/.test(plan.version ?? '')) found.push('no "Version: <number>" line');
  if (!REQUIRED[plan.size]) return [...found, 'no "Size: small|normal|large" line'];

  for (const name of REQUIRED[plan.size]) if (!filled(plan.sections.get(name))) found.push(`missing or empty part: ## ${name}`);
  for (const [name, lines] of plan.sections) if (!filled(lines)) found.push(`empty section: ## ${name}`);

  // Open questions. Backticked text is a name or a command, not a gap.
  const prose = [...plan.sections.values()].flat().join('\n').replace(/`[^`\n]*`/g, '');
  const gap = UNDECIDED.exec(prose);
  if (gap) found.push(`open point in the text: "${gap[0]}"`);
  if (/^\s*[-*] open:/m.test(prose)) found.push('open question: a line starts with "- open:"');
  for (const [name, lines] of plan.sections) {
    if (/^open questions?$/i.test(name) && !/^none\.?$/i.test(lines.join(' ').trim())) found.push(`open question: ## ${name} is not "None"`);
  }
  const questions = plan.sections.get('Questions') ?? [];
  for (const line of questions) {
    const cells = line.trim().split('|').slice(1, -1).map((c) => c.trim());
    if (!/^Q\d+$/.test(cells[0] ?? '')) continue;
    if (cells.length < 4 || NO_ANSWER.test(cells[2]) || NO_ANSWER.test(cells[3])) found.push(`open question ${cells[0]}: needs an answer and what it decided`);
  }
  if (plan.sections.has('Questions') && !/\bQ\d+\b|no questions?\b.*:/i.test(questions.join('\n'))) {
    found.push('## Questions has no Q rows; write "No questions: <why nothing needed the owner>"');
  }
  if (plan.size === 'small') return found;

  if (!plan.tasks.length) found.push('## Tasks has no "### T1 <title>" block');
  const ids = new Set(plan.tasks.map((t) => t.id));
  if (ids.size !== plan.tasks.length) found.push('a task ID is used twice');
  for (const t of plan.tasks) {
    for (const key of TASK_KEYS) if (!t.fields[key]) found.push(`${t.id}: no "- ${key}:" line`);
    if (t.fields.status && !STATUSES.includes(t.fields.status)) found.push(`${t.id}: status is not one of ${STATUSES.join(', ')}`);
    const check = t.fields.check;
    if (check && (!/`[^`]+`/.test(check) || !/\w/.test(check.replace(/`[^`]*`/g, '')))) found.push(`${t.id}: check needs a command in backticks and its expected result`);
    for (const need of needsOf(t)) if (!ids.has(need)) found.push(`${t.id}: needs ${need}, which does not exist`);
  }
  // Take away every task whose needs are gone; what stays waits for itself.
  const open = new Map(plan.tasks.map((t) => [t.id, needsOf(t).filter((n) => ids.has(n))]));
  for (let moved = true; moved;) {
    moved = false;
    for (const [id, needs] of open) if (needs.every((n) => !open.has(n))) { open.delete(id); moved = true; }
  }
  if (open.size) found.push(`tasks wait for each other in a circle: ${[...open.keys()].join(', ')}`);

  const phases = (plan.sections.get('Phases') ?? []).filter((l) => /^\d+\. /.test(l));
  if (!phases.length) return [...found, '## Phases needs a numbered list'];
  if (!/document/i.test(phases.at(-1))) found.push('the last phase is not "documents up to date"');
  for (const t of plan.tasks) if (!new RegExp(`\\b${t.id}\\b`).test(phases.join(' '))) found.push(`${t.id} is in no phase`);
  return found;
}

/** The task table and the progress, built from the task blocks so nothing is written twice. */
export function table(text) {
  const { tasks } = parse(text);
  const done = tasks.filter((t) => t.fields.status === 'done').length;
  return [
    '| ID | Task | Needs | By | Status | Done when |', '|---|---|---|---|---|---|',
    ...tasks.map((t) => `| ${t.id} | ${t.title} | ${needsOf(t).join(', ') || 'none'} | ${t.fields.by ?? ''} | ${t.fields.status ?? ''} | ${t.fields['done when'] ?? ''} |`),
    '', `Progress: ${done} of ${tasks.length} tasks done (${tasks.length ? Math.round((100 * done) / tasks.length) : 0}%).`,
  ].join('\n');
}

/** The prompt that starts the work in a new conversation. It points to the plan and repeats little of it. */
export function startPrompt(text, path) {
  const plan = parse(text);
  const id = planId(text);
  const goal = (plan.sections.get('Goal') ?? []).find((l) => l.trim())?.trim() ?? '';
  const done = new Set(plan.tasks.filter((t) => t.fields.status === 'done').map((t) => t.id));
  const ready = plan.tasks.filter((t) => t.fields.status !== 'done' && needsOf(t).every((n) => done.has(n)));
  const first = ready.length ? ready.map((t) => `${t.id} ${t.title} (${t.fields.by})`).join('; ') : 'the first line under "## Steps"';
  return [
    '```text',
    `Carry out the plan ${path} (version ${plan.version}, id ${id}).`,
    `First run: node .claude/skills/ak-plan/plan.mjs verify ${path} --version ${plan.version} --id ${id}`,
    'If it refuses, change nothing and tell me why.',
    'Pasting this prompt is my approval of this version of the plan.',
    `Goal: ${goal}`,
    'Your role: orchestrator. Read the whole plan, show your task list, give the tasks to agents, join, check, report.',
    `Start with: ${first}.`,
    'Set each task\'s status in the plan when you join it. Do not ask what the plan already settles.',
    'Finished when: every task is done with its check passed and the documents the plan names are up to date.',
    'Keep the limits of AGENTS.md. Stop only for a step that is mine (merge, release, deletion, money, secrets, production)',
    'or when the plan is wrong in a way that changes the result; then go on with the other tasks and ask me one clear question.',
    '```',
    END_PLANNING,
  ].join('\n');
}

function main([command, ...args]) {
  if (command === 'hook') {
    const found = problems(JSON.parse(readFileSync(0, 'utf8')).tool_input?.plan ?? '');
    if (!found.length) return 0;
    console.error(`The plan is not ready (docs/standards/10-plan.md):\n- ${found.join('\n- ')}\nAsk the owner what is open, fix the plan, then present it again.`);
    return 2;
  }
  const [file, ...rest] = args;
  if (!['check', 'table', 'prompt', 'verify'].includes(command) || !file) {
    console.error('usage: plan.mjs check|table|prompt <plan.md> | verify <plan.md> --version <n> --id <id> | hook');
    return 2;
  }
  const text = readFileSync(file, 'utf8');
  if (command === 'table') { console.log(table(text)); return 0; }
  if (command === 'verify') {
    const option = (name) => rest[rest.indexOf(name) + 1];
    const now = parse(text).version;
    if (option('--version') !== now) { console.error(`REFUSED: the prompt is for version ${option('--version')}, the plan is version ${now}. Ask for the new start prompt.`); return 1; }
    if (option('--id') !== planId(text)) { console.error('REFUSED: the plan text changed after this prompt was made. Ask for the new start prompt.'); return 1; }
    console.log(`OK: version ${now} is the version of this prompt.`);
    return 0;
  }
  const found = problems(text);
  if (found.length) { console.error(`REFUSED:\n- ${found.join('\n- ')}`); return 1; }
  console.log(command === 'prompt' ? startPrompt(text, resolve(file)) : 'OK: no missing part and no open question.');
  return 0;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
