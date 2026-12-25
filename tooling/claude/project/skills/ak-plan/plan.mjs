#!/usr/bin/env node
// Checks a working plan against docs/standards/10-plan.md and prints its task table and start prompt.
// It writes nothing. It cannot judge whether the plan is good, only whether a required part is missing
// or a question is still open. A draft of the master plan has its own format: the hook refuses open questions and
// wrong headings in it, and the master plan scripts (from-draft.mjs --prompt) judge the rest.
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
// The project copy of the plan scripts holds the same rules in open-points.mjs; its test compares the two.
// Shared rules: start
/** Words that mean "not decided yet", anywhere in the text. */
const UNDECIDED = /(?<![a-z0-9])(?:T\.?B\.?[DCA]|to\s+be\s+(?:decided|confirmed|defined|determined|agreed|clarified|discussed)|not\s+(?:yet\s+)?decided|(?:is|are|still)\s+undecided)(?![a-z0-9])|(?<![a-z0-9])open\s+(?:question|point)s?[*_]*\s*(?::|[–—]|\s-\s)(?![\s*_]*none\b)/i;
/** Markers that are written in capitals; "todo list" is an ordinary word. */
const MARKER = /(?<![A-Za-z0-9])(?:TODO|FIXME)(?![A-Za-z0-9])|\?{3,}/;
/** What stands in an answer cell when there is no answer. */
const NO_ANSWER = /^(?:[^\p{L}\p{N}✓✔✅]*|(?:still |currently )?open(?: question| point)?(?:\s*[(,;:–—].*|\s+-.*)?|later|unknown|unclear|undecided|not sure.*|not (?:yet )?(?:answered|known|clear|decided)(?: yet)?|n\/?a|idk|pending(?:\s*[(,;:–—].*)?|unanswered|unresolved|no (?:answer|decision)(?: yet)?|waiting.*|needs? (?:an? )?(?:answer|decision).*|ask (?:the )?(?:owner|client).*|(?:in|under) discussion|.*\?)$/iu;
const OPEN_LINE = /^[\s>]*(?:(?:[-*+]|\d+[.)])\s*(?:\[[ x]\]\s*)?[*_]*open[*_]*\s*:(?!\s*none\b)|[*_]*open[*_]*\s*:.*\?)/im;
const OPEN_TITLE = /^(?:open|unresolved|unanswered|outstanding) (?:questions?|points?|decisions?|issues?)(?:$|\s*[(:–-]|\s+(?:for|to|from|about|on)\b)|^(?:still open|open|undecided|to decide)$/i;
const QUESTION_TITLE = /^questions?(?:$|\s+(?:and|&)\s+answers?$|\s+(?:for|to|from)\b)/i;
const QUESTION_ID = /^(?:Q|Question)\s*[-.#]?\s*\d+[.:]?$/i;
const QUESTION_LINE = /^[\s>#]*(?:[-*+]\s|\d+[.)]\s)?[\s*_[]*(?:Q|Question)\s*[-.#]?\s*\d+(?![a-z0-9])/i;
const ANSWER_COLUMN = /answer|reply|decided|decision|status|state/i;

/** Text without its decoration, so that a bold or quoted "open" is still "open". */
const plainWords = (s) => s.replace(/<[^>]*>|&nbsp;/g, '').replace(/^[\s*_~`"'([]+|[\s*_~`"')\].!]+$/g, '');
const cellsOf = (row) => row.trim().replace(/`[^`]*`/g, (code) => code.replaceAll('|', '/')).replaceAll('\\|', '/')
  .replace(/^\|/, '').replace(/\|$/, '').split('|').map(plainWords);
const unanswered = (cell) => NO_ANSWER.test(cell) || UNDECIDED.test(cell);

/** Line numbers inside code blocks. A block that never ends is text, or it would hide all that follows it. */
function codeLines(lines) {
  const code = new Set();
  for (let i = 0; i < lines.length; i++) {
    const fence = /^\s*(`{3,}|~{3,})[^`]*$/.exec(lines[i])?.[1];
    const end = fence ? lines.findIndex((l, n) => n > i && l.trim().startsWith(fence) && /^(`+|~+)$/.test(l.trim())) : -1;
    if (end > 0) for (; i < end; i++) code.add(i);
    if (end > 0) code.add(end);
  }
  return code;
}

/** The title and level of a heading line: with "#", underlined, or a bold line, which counts as the lowest level. */
function headingOf(line, next) {
  const m = /^\s{0,3}(#{1,6})\s+(.*)$/.exec(line) ?? /^\s*()((?:\*\*|__).+(?:\*\*|__):?)\s*$/.exec(line);
  const underlined = !m && line.trim() && !line.includes('|') && /^\s{0,3}(?:=+|-{2,})\s*$/.test(next ?? '');
  if (!m && !underlined) return null;
  const title = plainWords(m ? m[2] : line).replace(/^[\d.)\s]+|[\s*_:#]+$/g, '');
  const kind = OPEN_TITLE.test(title) ? 'open' : QUESTION_TITLE.test(title) ? 'questions' : null;
  if (underlined && !kind) return null;
  return { title, kind, level: m ? m[1].length || 7 : /=/.test(next) ? 1 : 2 };
}

/** The words that answer a question on its own line, after the question mark. */
const restOf = (line) => plainWords(line.slice(line.lastIndexOf('?') + 1)).replace(/^[\W_]*(?:answer|a)?\s*[:–—-]\s*/i, '');

/** Every open question and undecided word of the text; an empty list means that nothing is open. */
export function openPoints(text) {
  const lines = text.normalize('NFKC').replace(/\r\n?/g, '\n').replace(/[\u00ad\u200b-\u200d\u2060\ufeff]/g, '').split('\n');
  const code = codeLines(lines);
  const found = [];
  // Backticked text is a name or a command, not a gap.
  const whole = lines.map((l, i) => (code.has(i) ? '' : l.replace(/`[^`]*`/g, ''))).join('\n');
  const gap = UNDECIDED.exec(whole) ?? MARKER.exec(whole);
  if (gap) found.push(`open point in the text: "${gap[0].replace(/\s+/g, ' ')}"`);
  if (OPEN_LINE.test(whole)) found.push('open question: a line starts with "- open:"');

  const parts = [];
  let part = null;
  let columns = null;
  let inTable = false;
  for (const [i, line] of lines.entries()) {
    const heading = code.has(i) ? null : headingOf(line, lines[i + 1]);
    if (heading?.kind) parts.push(part = { ...heading, lines: [] });
    else if (heading && part && heading.level <= part.level) part = null;
    else part?.lines.push(line);

    const questions = part?.kind === 'questions';
    const cells = cellsOf(line);
    const id = QUESTION_ID.test(cells[0]) ? 0 : /^\d*$/.test(cells[0]) && QUESTION_ID.test(cells[1] ?? '') ? 1 : -1;
    if (!line.includes('|') || !(questions || id >= 0 || line.trim().startsWith('|') || inTable)) {
      inTable = false;
      columns = null;
      // A question belongs in the table; elsewhere it counts as answered only when an answer follows it.
      if (!code.has(i) && line.includes('?') && (questions || QUESTION_LINE.test(line)) && unanswered(restOf(line))) {
        found.push(`open question outside the table of ## Questions: "${line.trim()}"`);
      }
      continue;
    }
    if (/^[\s|:-]+$/.test(line) && line.includes('-') && inTable) continue;
    const first = !inTable;
    inTable = true;
    if (first && id < 0 && (!questions || /^id$/i.test(cells[0]))) { columns = cells; continue; }
    if (questions && id !== 0) { found.push(`## Questions has a row that is no complete question: "${line.trim()}"`); continue; }
    const asks = columns?.some((c) => /^(?:open )?questions?$/i.test(c)) ?? false;
    // Outside "## Questions" a row such as "| Q1 | 20 |" counts a quarter; a question has words.
    const asked = questions || asks || (id >= 0 && cells.some((c) => c.endsWith('?') || c.split(/\s+/).length > 2));
    if (!asked) continue;
    const answers = (columns ?? []).flatMap((c, n) => (ANSWER_COLUMN.test(c) ? [n] : []));
    const rest = cells.slice(id + 1);
    const at = Math.max(rest.findIndex((c) => c.endsWith('?')), 0);
    const judged = answers.length ? answers.map((n) => cells[n] ?? '') : rest.filter((_, n) => n !== at);
    const incomplete = (questions && cells.length < 4) || (asks && !answers.length) || !judged.length;
    if (incomplete || judged.some(unanswered)) found.push(`open question ${id < 0 ? `"${line.trim()}"` : cells[id]}: needs an answer and what it decided`);
  }
  for (const { kind, title, level, lines: body } of parts) {
    const words = body.join('\n').replace(/^\s*(?:=+|-{2,})\s*\n/, '').trim();
    // Below a bold line only the first paragraph belongs to it.
    const own = level === 7 ? words.split(/\n\s*\n/)[0] : words;
    if (kind === 'open' && !/^[-*\s]*(?:none|no open questions?)\.?$/i.test(own)) found.push(`open question: ## ${title} is not "None"`);
    if (kind === 'questions' && !/(?<![a-z0-9])Q\d+\b|no questions?\b.*:\s*\S/i.test(words)) found.push('## Questions has no Q rows; write "No questions: <why nothing needed the owner>"');
  }
  return found;
}
// Shared rules: end

/** The click that ends plan mode without starting the work (tested in a terminal, see the standard). */
export const END_PLANNING = 'To start in a new conversation: at the approval window press Esc (no "Yes", and not Shift+Tab there), press Shift+Tab until the bottom line says auto mode, type /clear, paste.';

/** The plan split into its head and its `##` sections; text inside code fences is kept out of both. */
export function parse(text) {
  const sections = new Map();
  const twice = new Set();
  const head = [];
  let current = null;
  let fenced = false;
  for (const line of text.replace(/\r\n/g, '\n').split('\n')) {
    if (/^\s*```/.test(line)) { fenced = !fenced; continue; }
    if (fenced) continue;
    const title = /^## (.+?)\s*$/.exec(line)?.[1];
    if (title) {
      if (sections.has(title)) twice.add(title);
      current = sections.get(title) ?? [];
      sections.set(title, current);
    } else (current ?? head).push(line);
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
  return { title: head.join('\n').match(/^# Plan: *(.+)$/m)?.[1], version: field('Version'), size: field('Size')?.toLowerCase(), sections, tasks, twice };
}

/** Changes when the plan changes; progress (status lines, Log, Result) does not count. */
export function planId(text) {
  let skip = false;
  let inTasks = false;
  const kept = text.replace(/\r\n/g, '\n').split('\n').filter((line) => {
    const title = /^## (.+?)\s*$/.exec(line)?.[1];
    if (title) { skip = title === 'Log' || title === 'Result'; inTasks = title === 'Tasks'; }
    // Only the status of a task is progress; the same words elsewhere are part of the plan.
    return !skip && !(inTasks && /^- status:/.test(line));
  });
  return createHash('sha256').update(kept.join('\n').trimEnd()).digest('hex').slice(0, 12);
}

const filled = (lines) => (lines ?? []).some((l) => l.trim() && !/^\|[-| :]+\|$/.test(l.trim()));
const needsOf = (task) => (task.fields.needs ?? '').match(/T\d+/g) ?? [];

/** Every reason to refuse the plan; an empty list means it passed. */
export function problems(text) {
  const plan = parse(text);
  const found = [];
  for (const name of plan.twice) found.push(`## ${name} stands twice; keep one`);
  if (!plan.title) found.push('no "# Plan: <title>" line');
  if (!/^\d+$/.test(plan.version ?? '')) found.push('no "Version: <number>" line');
  if (!REQUIRED[plan.size]) return [...found, 'no "Size: small|normal|large" line'];

  for (const name of REQUIRED[plan.size]) if (!filled(plan.sections.get(name))) found.push(`missing or empty part: ## ${name}`);
  for (const [name, lines] of plan.sections) if (!filled(lines)) found.push(`empty section: ## ${name}`);

  found.push(...openPoints(text));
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
  // A path with a space or a quote must reach the shell as one word.
  const word = /^[\w./-]+$/.test(path) ? path : `'${path.replaceAll("'", "'\\''")}'`;
  const plan = parse(text);
  const id = planId(text);
  const goal = (plan.sections.get('Goal') ?? []).find((l) => l.trim())?.trim() ?? '';
  const done = new Set(plan.tasks.filter((t) => t.fields.status === 'done').map((t) => t.id));
  const ready = plan.tasks.filter((t) => ['planned', 'running'].includes(t.fields.status) && needsOf(t).every((n) => done.has(n)));
  const none = plan.tasks.length ? 'no task is ready; ask me what blocks them' : 'the first line under "## Steps"';
  const first = ready.length ? ready.map((t) => `${t.id} ${t.title} (${t.fields.by})`).join('; ') : none;
  return [
    '```text',
    `Carry out the plan ${path} (version ${plan.version}, id ${id}).`,
    `First run: node .claude/skills/ak-plan/plan.mjs verify ${word} --version ${plan.version} --id ${id}`,
    'If it refuses, change nothing and tell me why.',
    'Pasting this prompt is my approval of this version of the plan.',
    'If the owner pasted this prompt, write this approval first: the line below under "## Log" of the plan, with today\'s date;',
    'a subagent, or the session that made the plan, never writes it.',
    `approved: version ${plan.version}, ${id}, YYYY-MM-DD, by the prompt of the owner`,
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

/** The headings of a draft that name an item, in order: `{ word, id }`, or `{ wrong }` for one in the wrong form. */
function draftItems(text) {
  const level = { Round: 2, Phase: 3, Task: 4, Feature: 2 };
  return text.replace(/\r\n/g, '\n').replace(/^\s*```[\s\S]*?^\s*```/gm, '').split('\n').flatMap((line) => {
    const m = /^(#{2,4}) (Round|Phase|Task|Feature) ([A-Z]+[-_.]?\d+) \S/.exec(line);
    if (m && m[1].length === level[m[2]]) return [{ word: m[2], id: m[3] }];
    return /^\s{0,3}#{1,6}\s*(?:round|phase|task|feature)s?\s+[A-Z]+[-_.]?\d/i.test(line) ? [{ wrong: line.trim() }] : [];
  });
}

/** Whether the text is a draft of the master plan: it has the headings of one and no size of a working plan. */
export function isDraft(text) {
  if (parse(text).size) return false;
  const words = new Set(draftItems(text).map((i) => i.word));
  return ['Round', 'Phase', 'Task'].every((w) => words.has(w)) || (words.has('Feature') && /^### \S/m.test(text));
}

/** What the hook can refuse in a draft without the project: headings that carry no plan, and open questions. */
export function draftProblems(text) {
  const items = draftItems(text);
  const found = items.filter((i) => i.wrong).map((i) => `not an item heading of a draft: ${i.wrong}`);
  let round = false;
  let phase = false;
  for (const { word, id } of items) {
    if (word === 'Phase' && !round) found.push(`${id} stands before its round`);
    if (word === 'Task' && !phase) found.push(`${id} stands before its phase`);
    if (word === 'Round') { round = true; phase = false; }
    if (word === 'Phase') phase = true;
  }
  // A draft of features alone has no task that says what is to be done, so each feature must say it.
  if (!items.some((i) => i.word === 'Task')) {
    for (const part of text.replace(/\r\n/g, '\n').split(/^(?=## )/m).filter((p) => p.startsWith('## Feature '))) {
      for (const name of ['In plain words', 'What must be finished']) {
        if (!new RegExp(`^### ${name}\\s*\\n(?:\\s*\\n)*(?!#)\\s*\\S`, 'm').test(part)) found.push(`${part.split('\n')[0]}: missing or empty part: ### ${name}`);
      }
    }
  }
  return [...found, ...openPoints(text)];
}

const DRAFT = (file) => `this is a draft of the master plan. It is checked, and its start prompt is printed, by: node scripts/plan/from-draft.mjs "${file}" --prompt (in AK-Core: tooling/copy/scripts/plan/from-draft.mjs)`;

function main([command, ...args]) {
  if (command === 'hook') {
    // Only exit code 2 blocks, so what cannot be read ends with 2 as well.
    let found;
    try {
      const plan = JSON.parse(readFileSync(0, 'utf8')).tool_input?.plan ?? '';
      // A draft has no parts of a working plan; from-draft.mjs judges what needs the project.
      found = isDraft(plan) ? draftProblems(plan) : problems(plan);
    } catch {
      console.error('The plan could not be read, so it was not checked. Present it again.');
      return 2;
    }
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
  if (isDraft(text)) { console.error([`REFUSED: ${DRAFT(file)}`, ...draftProblems(text)].join('\n- ')); return 1; }
  const found = problems(text);
  if (found.length) { console.error(`REFUSED:\n- ${found.join('\n- ')}`); return 1; }
  console.log(command === 'prompt' ? startPrompt(text, resolve(file)) : 'OK: no missing part and no open question.');
  return 0;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
