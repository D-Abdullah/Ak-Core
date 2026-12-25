#!/usr/bin/env node
// Prints where the work stands, from the heads of the task files and the state of each feature. It writes
// nothing, so there is no second place where progress is kept.
// Usage (from the project root): node scripts/report/progress.mjs [--root <dir>]
// Exit codes: 0 = printed; 2 = usage error.
import { Usage, parseArgs } from '../docs/lib.mjs';
import { byId } from '../plan/model.mjs';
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
  ].join('\n\n'));
  return 0;
}, USAGE);
