// Turns a loaded plan into the built parts of its pages, as text. The same plan gives the same bytes.
// It reads only; build.mjs writes what this returns. Every state comes from the head of a task file.
import path from 'node:path';
import { PLAN, byId, exists, featureRows, hash, listOf, ownerItems, partsOf, read, rolesOf, section, taskIdsIn } from './model.mjs';
import { NO_ROLES, bareFeatures, mockPages, quietRoles, requirements, uncovered, unreachedMocks } from './gaps.mjs';
import { phaseGaps } from './rules.mjs';
import { idRe, listFiles, loadTable, under } from '../docs/lib.mjs';

/** A marked block that carries the checksum of its own text, so that a change by hand shows. */
export const block = (body) => `<!-- built:plan ${hash(body)} -->\n${body}\n<!-- /built:plan -->\n`;
export const BLOCK = /<!-- built:plan ([0-9a-f]*) -->\n([\s\S]*?)\n<!-- \/built:plan -->\n?/g;
/** Pages that are built as a whole; anything typed into them would be lost, so the check refuses it. */
export const isWholePage = (rel) => /^docs\/15-plan\/(roles\/(?!README\.md)[^/]+|(?!features\/|roles\/)[^/]+\/[^/]+\/PROMPT|features\/[^/]+\/parts\/[^/]+)\.md$/.test(rel);

const link = (from, to, label) => `[${label}](${path.posix.relative(path.posix.dirname(from), to)})`;
const done = (tasks) => `${tasks.filter((t) => t.status === 'done').length} of ${tasks.length} done`;
/** For a feature, only what its tasks say: whether it is reviewed or ready is not a matter of the plan pages. */
const tasksDone = (tasks) => {
  if (!tasks.length) return 'no task yet';
  const count = tasks.filter((t) => t.status === 'done').length;
  const noun = tasks.length === 1 ? 'task' : 'tasks';
  if (count === tasks.length) return `all ${count} ${noun} done`;
  const note = ['blocked', 'running'].find((s) => tasks.some((t) => t.status === s));
  return `${count} of ${tasks.length} ${noun} done${note ? `, ${note}` : ''}`;
};
const state = (tasks) => {
  if (!tasks.length) return 'planned';
  if (tasks.every((t) => t.status === 'done')) return 'done';
  if (tasks.some((t) => t.status === 'blocked')) return 'blocked';
  return tasks.some((t) => t.status === 'running' || t.status === 'done') ? 'running' : 'planned';
};
const order = (a, b) => (a.phase ?? '').localeCompare(b.phase ?? '', 'en', { numeric: true }) || (a.head.wave ?? '').localeCompare(b.head.wave ?? '') || byId(a, b);
const taskLine = (from, t) => `- ${link(from, t.file, `${t.id} ${t.title}`)}: ${t.status}, ${t.head.wave ?? '?'}, ${t.head.role || 'no role'}, ${t.head.owner || 'no owner'}${t.head.branch ? `, branch ${t.head.branch}` : ''}${t.head.pr ? `, PR ${t.head.pr}` : ''}`;
const listed = (from, tasks) => (tasks.length ? tasks.map((t) => taskLine(from, t)).join('\n') : 'Nothing.');

/** Every gap that is still open, by name, so that none hides behind a progress number. */
function openGaps(plan) {
  const line = (label, names, empty = 'none') => `- ${label}: ${names.join(', ') || empty}`;
  return [
    line('Requirements without a feature', uncovered(plan).map(([id]) => id)),
    line('Features without a task', bareFeatures(plan).map((f) => `${f.id} ${f.title}`)),
    line('Pages on mock data', mockPages(plan)),
    line('Mock data that no feature reaches', unreachedMocks(plan)),
    line('Roles without a task', quietRoles(plan).map((q) => `${q.role} in ${q.round}`), rolesOf(plan).length ? 'none' : NO_ROLES),
  ].join('\n');
}

function startPage(plan, file) {
  const next = plan.tasks.filter((t) => t.status === 'planned' && t.needs.every((n) => plan.tasks.find((o) => o.id === n)?.status === 'done')).sort(order);
  const links = [
    plan.master === null ? null : link(file, `${PLAN}/MASTER-PLAN.md`, 'Master plan'),
    exists(plan.root, `${PLAN}/DECISIONS.md`) ? link(file, `${PLAN}/DECISIONS.md`, 'Decisions and approvals') : null,
    link(file, `${PLAN}/features/README.md`, 'Features'),
    link(file, `${PLAN}/roles/README.md`, 'Roles'),
  ].filter(Boolean).join(' · ');
  const rows = plan.phases.map((p) => {
    const tasks = plan.tasks.filter((t) => t.phase === p.id);
    const round = plan.rounds.find((r) => r.id === p.round);
    return `| ${link(file, round.file, p.round)} | ${link(file, p.file, `${p.id} ${p.title}`)} | ${state(tasks)} | ${done(tasks)} |`;
  });
  return ['## Where we are', '', links, '', `Progress: ${done(plan.tasks)}. ${Math.floor((100 * plan.tasks.filter((t) => t.status === 'done').length) / (plan.tasks.length || 1))}%.`, '', '| Round | Phase | State | Tasks |', '|---|---|---|---|', ...rows,
    '', '### Running now', '', listed(file, plan.tasks.filter((t) => t.status === 'running').sort(order)),
    '', '### Blocked', '', listed(file, plan.tasks.filter((t) => t.status === 'blocked').sort(order)),
    '', '### Next', '', listed(file, next),
    '', '### Waiting for the owner', '', ownerItems(plan.root),
    '', '### Open gaps', '', openGaps(plan)].join('\n');
}

function phasePage(plan, phase) {
  const tasks = plan.tasks.filter((t) => t.phase === phase.id).sort(order);
  const waves = [...new Set(tasks.map((t) => t.head.wave ?? '?'))].flatMap((w) => {
    const mine = tasks.filter((t) => (t.head.wave ?? '?') === w);
    return ['', `### ${w}: ${done(mine)}`, '', listed(phase.file, mine)];
  });
  return ['## Tasks by wave', '', `${link(phase.file, `${phase.dir}/PROMPT.md`, 'Start prompt of this phase')} · ${done(tasks)}`, ...(tasks.length ? waves : ['', 'Nothing.'])].join('\n');
}

function roundPage(plan, round) {
  const lines = plan.phases.filter((p) => p.round === round.id).map((p) => {
    const tasks = plan.tasks.filter((t) => t.phase === p.id);
    return `- ${link(round.file, p.file, `${p.id} ${p.title}`)}: ${state(tasks)}, ${done(tasks)}`;
  });
  return ['## Progress', '', done(plan.tasks.filter((t) => t.round === round.id)), '', ...lines].join('\n');
}

function promptPage(plan, phase) {
  const gaps = phaseGaps(plan, phase);
  const tasks = plan.tasks.filter((t) => t.phase === phase.id);
  const body = [
    `Start phase ${phase.id} ${phase.title} of round ${phase.round}.`,
    '',
    `1. Read ${phase.file}, then the task files in ${phase.dir}/.`,
    `2. Read ${PLAN}/DECISIONS.md. Only the owner approves; a task branch never adds an approval there.`,
    '3. Run the tasks wave by wave. Set the status in the head of each task file.',
    '4. At the end, report the result and name the next step.',
  ];
  // The version follows what a session would read, so it changes exactly when the phase changes.
  const version = hash([...body, phase.text.replace(BLOCK, '').trim(), ...tasks.map((t) => t.text)].join('\n')).slice(0, 8);
  const file = `${phase.dir}/PROMPT.md`;
  return [`# Start prompt ${phase.id}`, '', `status: ${gaps.length ? 'NOT READY' : 'READY'} · version: ${version}`, '',
    ...(gaps.length ? ['Stop. Do not start this phase. Tell the owner what is missing:', '', ...gaps.map((g) => `- ${g}`), ''] : []),
    '```text', ...body, '```', '', link(file, phase.file, 'The phase')].join('\n');
}

function rolePage(plan, role) {
  const file = `${PLAN}/roles/${role}.md`;
  const mine = plan.tasks.filter((t) => t.head.role === role);
  const out = [`# Role: ${role}`, '', `Progress: ${done(mine)}.`];
  for (const p of plan.phases) {
    const tasks = mine.filter((t) => t.phase === p.id).sort(order);
    if (!tasks.length) continue;
    const ids = new Set(tasks.map((t) => t.id));
    const waits = plan.tasks.filter((o) => o.head.role !== role && tasks.some((t) => t.needs.includes(o.id)));
    const hands = plan.tasks.filter((o) => o.head.role !== role && o.needs.some((n) => ids.has(n)));
    out.push('', `## ${p.round} ${p.id} ${p.title}`, '', listed(file, tasks), '', 'Waits for:', '', listed(file, waits), '', 'Hands to:', '', listed(file, hands));
  }
  const helps = plan.tasks.filter((t) => listOf(t.head.helpers).includes(role)).sort(order);
  if (helps.length) out.push('', 'Helps with:', '', listed(file, helps));
  return out.join('\n');
}

const featureTasks = (plan, f) => plan.tasks.filter((t) => t.head.feature === f.id).sort(order);
const roundsOf = (plan, f) => [...new Set(featureTasks(plan, f).map((t) => t.round))].join(', ') || f.head.round || '-';

/** What the feature covers and touches: its requirements, the pages that name them and the files of its tasks. */
function featureFacts(plan, f) {
  const ids = listOf(f.head.requirements);
  const defined = requirements(plan);
  const rules = loadTable().trace;
  const pages = listFiles(plan.root).filter((rel) => under(rel, rules.pages) && /\.md$/i.test(rel) && !rel.endsWith('README.md')
    && ids.some((id) => idRe(id).test(read(plan.root, rel))));
  const files = [...new Set(featureTasks(plan, f).flatMap((t) => (section(t.text, 'Files') ?? []).flatMap((l) => l.match(/`[^`]+`/g) ?? [])))];
  return [
    ids.length ? `Requirements: ${ids.map((id) => (defined.has(id) ? link(f.file, defined.get(id), id) : id)).join(', ')}` : null,
    pages.length ? `Pages: ${pages.map((p) => link(f.file, p, path.posix.basename(p, '.md'))).join(', ')}` : null,
    files.length ? `Files of its tasks (tables, API, pages): ${files.join(', ')}` : null,
  ].filter(Boolean);
}

function featurePage(plan, f) {
  const lines = featureRows(f).map(([part, cell]) => {
    const tasks = plan.tasks.filter((t) => taskIdsIn(plan, cell).includes(t.id));
    const what = tasks.length ? `${state(tasks) === 'done' ? tasksDone(tasks) : state(tasks)} (${tasks.map((t) => link(f.file, t.file, t.id)).join(', ')})` : (cell || 'not planned');
    return `- ${part}: ${what}`;
  });
  const parts = partsOf(plan, f).map((x) => link(f.file, x, path.posix.basename(x, '.md')));
  return ['## Progress', '', `${tasksDone(featureTasks(plan, f))}.`, ...featureFacts(plan, f).flatMap((x) => ['', x]), '', ...lines,
    ...(parts.length ? ['', `Part pages: ${parts.join(', ')}`] : [])].join('\n');
}

function featureList(plan, file) {
  const prompt = `${PLAN}/features/PLAN-PROMPT.md`;
  return ['## All features', '', ...(exists(plan.root, prompt) ? [link(file, prompt, 'Master prompt that plans one feature'), ''] : []),
    '| Feature | Requirements | Round | Tasks |', '|---|---|---|---|',
    ...plan.features.map((f) => `| ${link(file, f.file, `${f.id} ${f.title}`)} | ${listOf(f.head.requirements).join(', ') || '-'} | ${roundsOf(plan, f)} | ${tasksDone(featureTasks(plan, f))} |`)].join('\n');
}

/** How one task is checked: one line, or the lines as written when they hold a code block. */
function howToCheck(t) {
  const lines = section(t.text, 'Check') ?? [];
  if (lines.some((l) => /^\s*(`{3}|~{3})/.test(l))) return [`- ${t.id}:`, ...lines.map((l) => `  ${l}`)].join('\n');
  return `- ${t.id}: ${lines.map((l) => l.replace(/^\s*[-*]\s+/, '')).join(' ')}`;
}

function partPage(plan, f, file) {
  const role = path.posix.basename(file, '.md');
  const mine = featureTasks(plan, f).filter((t) => t.head.role === role);
  const ids = new Set(mine.map((t) => t.id));
  const dir = path.posix.dirname(f.file);
  return [`# ${f.id} ${f.title}: ${role}`, '', `Who has it: ${[...new Set(mine.map((t) => t.head.owner).filter(Boolean))].join(', ') || 'nobody yet'}`, '',
    `Read: ${link(file, f.file, 'the feature')}, ${link(file, `${dir}/CONTRACT.md`, 'the contract')}.`, '',
    '## Tasks in order', '', listed(file, mine), '',
    '## Run and test this part alone', '',
    ...(mine.length ? mine.map(howToCheck) : ['Nothing.']),
    '', '## Done when', '', 'Every task above passes its own check.',
    '', '## Waits for', '', listed(file, plan.tasks.filter((o) => !ids.has(o.id) && mine.some((t) => t.needs.includes(o.id)))),
    '', '## Hands to', '', listed(file, plan.tasks.filter((o) => !ids.has(o.id) && o.needs.some((n) => ids.has(n))))].join('\n');
}

/** Every built page of the plan: path to `{ body, whole }`. A whole page holds nothing but the block. */
export function builtPages(plan) {
  const out = new Map();
  const add = (file, body, whole = false) => out.set(file, { body, whole });
  add(`${PLAN}/README.md`, startPage(plan, `${PLAN}/README.md`));
  const roles = [...new Set(plan.tasks.flatMap((t) => [t.head.role, ...listOf(t.head.helpers)]))].filter((r) => /^[a-z]+$/.test(r ?? '')).sort();
  const index = `${PLAN}/roles/README.md`;
  add(index, ['## Roles with tasks', '', ...roles.map((r) => `- ${link(index, `${PLAN}/roles/${r}.md`, r)}: ${done(plan.tasks.filter((t) => t.head.role === r))}`)].join('\n'));
  for (const r of roles) add(`${PLAN}/roles/${r}.md`, rolePage(plan, r), true);
  for (const r of plan.rounds) if (r.text) add(r.file, roundPage(plan, r));
  for (const p of plan.phases) {
    if (!p.text) continue;
    add(p.file, phasePage(plan, p));
    add(`${p.dir}/PROMPT.md`, promptPage(plan, p), true);
  }
  add(`${PLAN}/features/README.md`, featureList(plan, `${PLAN}/features/README.md`));
  for (const f of plan.features) {
    add(f.file, featurePage(plan, f));
    for (const file of partsOf(plan, f)) add(file, partPage(plan, f, file), true);
  }
  return out;
}

/** What the file should hold: hand-written text stays, the built block is replaced or added at the end. */
export function rendered(root, file, { body, whole }) {
  const fresh = block(body);
  if (whole) return fresh;
  const now = exists(root, file) ? read(root, file) : '';
  let placed = false;
  const out = now.replace(BLOCK, () => (placed ? '' : ((placed = true), fresh)));
  return placed ? out : `${out.replace(/\n*$/, '')}\n\n${fresh}`;
}
