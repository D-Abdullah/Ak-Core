#!/usr/bin/env node
// Prints where the work stands, from the heads of the task files and the state of each feature, what waits for
// the owner (the table in STATUS.md) and the newest lessons. It writes nothing, so there is no second place
// where progress is kept.
// Usage (from the project root): node scripts/report/progress.mjs [--root <dir>]
// Exit codes: 0 = printed; 2 = usage error.
import fs from 'node:fs';
import path from 'node:path';
import { Usage, parseArgs } from '../docs/lib.mjs';
import { byId, section } from '../plan/model.mjs';
import { command, flat, git, projectPlan, stateOf } from './lib.mjs';

const USAGE = 'node scripts/report/progress.mjs [--root <dir>]';

/** The day and the tasks of the last commit that touched a task file, plus tasks that are not committed. */
function lastChange(plan) {
  if (!plan.tasks.length) return 'no task yet';
  const files = plan.tasks.map((t) => t.file);
  const named = (list) => plan.tasks.filter((t) => list.includes(t.file)).map((t) => t.id).join(', ');
  const log = git(plan.root, ['log', '-1', '--format=%cs', '--name-only', '--', ...files]);
  if (log.status !== 0 || !log.stdout.trim()) return 'unknown: no commit holds a task file';
  const [day, ...changed] = log.stdout.split('\n').filter(Boolean);
  const open = git(plan.root, ['status', '--porcelain', '--untracked-files=all', '--', ...files]).stdout.split('\n').filter(Boolean).map((l) => l.slice(3));
  return `${day} (${named(changed)})${open.length ? `, not yet committed: ${named(open)}` : ''}`;
}

const LESSONS = 'docs/13-operations/LESSONS.md';
const SHOWN = 5;
const textOf = (root, rel) => (fs.existsSync(path.join(root, rel)) ? fs.readFileSync(path.join(root, rel), 'utf8') : '');
/** The rows of the table in some lines, without its head and rule. */
const rowsOf = (lines) => lines.filter((l) => l.startsWith('|')).slice(2).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));

/** What waits for the owner. A page that is missing or not filled in never reads as "nothing". */
function ownerItems(root) {
  const lines = section(textOf(root, 'STATUS.md').replaceAll('\r\n', '\n'), 'Waiting for the owner');
  if (!lines) return '- unknown: STATUS.md has no section "Waiting for the owner"';
  const rows = rowsOf(lines).filter(([, step]) => step);
  const open = rows.filter(([, step]) => !step.includes('[[FILL'));
  const items = open.map(([, step, why]) => `- ${flat(step)}${why ? ` (${flat(why)})` : ''}`);
  if (open.length < rows.length) items.push('- unknown: the table in STATUS.md is not filled in yet');
  return items.join('\n') || '- nothing';
}

/** The newest lessons, so that a person sees them without opening the file. */
function lessons(root) {
  const rows = rowsOf(textOf(root, LESSONS).split(/\r?\n/)).filter(([, lesson]) => lesson);
  const items = rows.slice(-SHOWN).map(([date, lesson]) => `- ${flat(date)} ${flat(lesson)}`);
  if (rows.length > SHOWN) items.push(`- ${rows.length - SHOWN} older in ${LESSONS}`);
  return items.join('\n') || '- none';
}

command((argv) => {
  const { opts, rest } = parseArgs(argv, { options: ['root'] });
  if (rest.length) throw new Usage(`unknown argument: ${rest[0]}`);
  const plan = projectPlan(opts.root);
  const { tasks } = plan;
  const done = tasks.filter((t) => t.status === 'done');
  const next = tasks.filter((t) => t.status === 'planned' && t.needs.every((n) => done.some((d) => d.id === n)));
  const listed = (items) => [...items].sort(byId).map((t) => `- ${t.id} ${flat(t.title)}`).join('\n') || '- nothing';
  const unnamed = plan.missing.filter((f) => f.startsWith('docs/15-plan/features/'));
  console.log([
    `Progress: ${done.length} of ${tasks.length} done (${tasks.length ? Math.floor((100 * done.length) / tasks.length) : 0}%)`,
    `Last change: ${lastChange(plan)}`,
    `Done:\n${listed(done)}`,
    `Running:\n${listed(tasks.filter((t) => t.status === 'running'))}`,
    `Next:\n${listed(next)}`,
    `Blocked:\n${listed(tasks.filter((t) => t.status === 'blocked'))}`,
    `Features:\n${plan.features.map((f) => `${f.id} ${flat(f.title)}: ${stateOf(plan, f)}`).join('\n') || '- none'}`,
    ...(unnamed.length ? [`Features without a README: ${unnamed.join(', ')}`] : []),
    `Waiting for the owner:\n${ownerItems(plan.root)}`,
    `Lessons:\n${lessons(plan.root)}`,
  ].join('\n\n'));
  return 0;
}, USAGE);
