// The rules of the plan itself, as one list of findings, and what they mean for the start of a phase. The check
// command and the built pages both ask here, so a phase cannot be READY while the check reports on it.
// It reads only. Built pages and the comparison with a base branch are checked in check.mjs.
import path from 'node:path';
import { FEATURE_PARTS, PLAN, ROLES, STATUSES, TASK_SECTIONS, exists, featureRows, hasCommand, listOf, orderFindings, partsOf, rolesOf, section, taskIdsIn } from './model.mjs';
import { NO_ROLES, bareFeatures, calledDone, mockOwners, mockPages, secondPlans, uncovered, unreachedMocks } from './gaps.mjs';

const ROUND_SECTIONS = ['Features', 'Phases'];
const PHASE_SECTIONS = ['Goal', 'What can be seen when it ends', 'Waves', 'Done when'];

function checkIds(plan, report) {
  const seen = new Map();
  for (const x of [...plan.rounds, ...plan.phases, ...plan.tasks, ...plan.features]) {
    if (seen.has(x.id)) report(x.file, `double ID ${x.id}, also in ${seen.get(x.id)}`, [x.id]);
    else seen.set(x.id, x.file);
  }
}

function checkParts(plan, report) {
  for (const file of plan.missing) report(file, 'missing part: the folder has no README.md');
  for (const file of plan.unknown) report(file, 'not recognised as a part of the plan: a task is a file or folder of a phase folder, named by its ID');
  for (const [list, names] of [[plan.rounds, ROUND_SECTIONS], [plan.phases, PHASE_SECTIONS]]) {
    for (const x of list) if (x.text) for (const n of names) if (section(x.text, n) === null) report(x.file, `missing part: ## ${n}`);
  }
  const roles = rolesOf(plan);
  // Without the roles of the project nobody can say which of them has no task.
  if (plan.tasks.length && !roles.length) report(`${PLAN}/MASTER-PLAN.md`, NO_ROLES);
  for (const r of roles) if (!ROLES.includes(r)) report(`${PLAN}/MASTER-PLAN.md`, `unknown role ${r}`);
  for (const t of plan.tasks) {
    for (const k of ['status', 'wave', 'role']) if (!t.head[k]) report(t.file, `missing part: ${k} in the head`);
    for (const n of TASK_SECTIONS) {
      const lines = section(t.text, n);
      if (lines === null) report(t.file, `missing part: ## ${n}`);
      // Result is written at the end of the work, so it may wait.
      else if (!lines.length && n !== 'Result') report(t.file, `empty part: ## ${n}`);
    }
    if (t.status && !STATUSES.includes(t.status)) report(t.file, `status is one of ${STATUSES.join(', ')}`);
    if (t.head.wave && !/^W\d{2}$/.test(t.head.wave)) report(t.file, 'wave is W and two digits');
    if (t.head.role && !(roles.length ? roles : ROLES).includes(t.head.role)) report(t.file, `${t.head.role} is not a role of this project`);
    if (t.head.feature && !plan.features.some((f) => f.id === t.head.feature)) report(t.file, `there is no feature ${t.head.feature}`);
    if (['running', 'done'].includes(t.status) && !t.head.owner) report(t.file, 'missing part: a task that has started names its owner');
  }
}

function checkOrder(plan, report) {
  for (const o of orderFindings(plan)) report(o.file, o.message, o.tasks);
}

/** The rules of the work itself: who has a task, on which branch, what came out of it. */
function checkWork(plan, report) {
  const roles = rolesOf(plan);
  for (const t of plan.tasks) {
    for (const r of listOf(t.head.helpers)) if (!(roles.length ? roles : ROLES).includes(r)) report(t.file, `${r} is not a role of this project`);
    if (t.status === 'running' && !t.head.branch) report(t.file, 'missing part: a running task names its branch in the head');
    if (t.status === 'done' && !section(t.text, 'Result')?.length) report(t.file, `${t.id} is done but ## Result is empty`);
    const phase = plan.phases.find((p) => p.id === t.phase);
    if (t.head.wave && phase?.text && !(section(phase.text, 'Waves') ?? []).some((l) => l.includes(t.head.wave))) {
      report(t.file, `wave ${t.head.wave} is not named under Waves in ${phase.file}`);
    }
  }
}

function checkGaps(plan, report) {
  for (const [id, file] of uncovered(plan)) report(file, `${id}: no feature covers this requirement`);
  const unreached = new Set(unreachedMocks(plan));
  for (const file of mockPages(plan).filter((f) => calledDone(plan, f))) {
    report(file, unreached.has(file) ? 'on mock data and no task lists it: name it under ## Files of its task' : 'still on mock data, but its work is done', mockOwners(plan, file));
  }
  for (const file of secondPlans(plan)) report(file, `a second plan: the only plan is ${PLAN}/, so move it there or to .scratch/`);
  for (const f of plan.features) {
    for (const file of partsOf(plan, f)) {
      const role = path.posix.basename(file, '.md');
      const mine = plan.tasks.filter((t) => t.head.feature === f.id && t.head.role === role);
      if (!mine.length) report(file, `no test command: the feature has no task for ${role}`);
      for (const t of mine) if (!hasCommand(t)) report(file, `${t.id} has no test command: write it in backticks or in a code block under its ## Check`);
    }
  }
}

function checkFeatures(plan, report) {
  const bare = bareFeatures(plan);
  for (const f of plan.features) {
    const mine = plan.tasks.filter((t) => t.head.feature === f.id);
    if (bare.includes(f)) report(f.file, `feature without a task: ${f.id}`);
    const rows = featureRows(f);
    for (const part of FEATURE_PARTS) if (!rows.some((r) => r[0] === part)) report(f.file, `missing part: the row "${part}"`);
    if (!mine.length) continue;
    for (const [part, cell] of rows) {
      const ids = taskIdsIn(plan, cell);
      if (/^not needed/i.test(cell)) {
        if (!/^not needed\W+\w/i.test(cell)) report(f.file, `${part}: say why it is not needed`);
      } else if (!ids.length) report(f.file, `missing part: "${part}" names no task and does not say "not needed"`);
      for (const id of ids) if (!plan.tasks.some((t) => t.id === id)) report(f.file, `${part}: there is no task ${id}`);
    }
  }
}

function checkApprovals(plan, report) {
  const at = `${PLAN}/DECISIONS.md`;
  if (!exists(plan.root, at)) report(at, 'missing part: the file of decisions and approvals');
  for (const line of plan.decisions.bad) report(at, `not an approval of the owner: ${line.trim()}`);
  const known = new Set([...plan.rounds, ...plan.phases, ...plan.features].map((x) => x.id).concat('MASTER-PLAN'));
  for (const a of plan.decisions.approvals) {
    if (!known.has(a.what) && !/^draft \S+ [0-9a-f]{12}$/.test(a.what)) report(at, `invented approval: ${a.what} does not exist`);
  }
  if (plan.approved) return;
  if (/^status:\s*approved/im.test(plan.master ?? '') || /^Approved by:[ \t]*(?!_)[^\s_]/m.test(plan.master ?? '')) {
    report(`${PLAN}/MASTER-PLAN.md`, `invented approval: ${at} has no approval of MASTER-PLAN`);
  }
  for (const t of plan.tasks) if (['running', 'done'].includes(t.status)) report(t.file, `missing approval: ${t.id} is ${t.status} but the owner has not approved MASTER-PLAN`);
}

/** An open question must name something that exists, or nobody would ever see that it holds work back. */
function checkQuestions(plan, report) {
  for (const q of unknownQuestions(plan)) report(`${PLAN}/DECISIONS.md`, `open question for ${q.at}, which does not exist: ${q.question}`);
}

function unknownQuestions(plan) {
  const known = new Set([...plan.rounds, ...plan.phases, ...plan.tasks, ...plan.features].map((x) => x.id).concat('all', 'MASTER-PLAN'));
  return plan.decisions.open.filter((q) => !known.has(q.at));
}

const cache = new WeakMap();

/** Every finding of the plan as `{ file, message, ids }`; `ids` names the tasks or features it concerns. */
export function planFindings(plan) {
  if (!cache.has(plan)) {
    const out = [];
    const report = (file, message, ids = []) => out.push({ file, message, ids });
    for (const check of [checkIds, checkParts, checkOrder, checkWork, checkFeatures, checkGaps, checkApprovals, checkQuestions]) check(plan, report);
    cache.set(plan, out);
  }
  return cache.get(plan);
}

/** What stops a phase from being started, in plain words; empty means READY. */
export function phaseGaps(plan, phase) {
  const tasks = plan.tasks.filter((t) => t.phase === phase.id);
  const features = plan.features.filter((f) => tasks.some((t) => t.head.feature === f.id
    || featureRows(f).some(([, cell]) => taskIdsIn(plan, cell).includes(t.id))));
  const ids = new Set([phase, ...tasks, ...features].map((x) => x.id));
  const folders = [phase.dir, ...features.map((f) => path.posix.dirname(f.file))];
  const gaps = [];
  if (!plan.approved) gaps.push('the owner has not approved the master plan');
  if (!tasks.length) gaps.push('the phase has no task yet');
  for (const t of tasks) {
    if (!t.head.owner) gaps.push(`${t.id} is not complete: owner`);
    for (const n of t.needs) {
      const other = plan.tasks.find((o) => o.id === n);
      if (other && other.phase !== phase.id && other.status !== 'done') gaps.push(`${t.id} waits for ${n}, which is not done`);
    }
  }
  for (const f of features) if (featureRows(f).some((r) => !r[1])) gaps.push(`${f.id} is not planned completely`);
  for (const x of planFindings(plan)) {
    if (folders.some((d) => x.file.startsWith(`${d}/`)) || x.ids.some((id) => ids.has(id))) gaps.push(`${x.file}: ${x.message}`);
  }
  // A question with a mistyped target holds every phase, because nobody knows which one it was meant for.
  const unknown = new Set(unknownQuestions(plan));
  for (const q of plan.decisions.open) {
    if (q.at === 'all' || q.at === phase.round || ids.has(q.at) || unknown.has(q)) gaps.push(`open question: ${q.question}`);
  }
  return gaps;
}
