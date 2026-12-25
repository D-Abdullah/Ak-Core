#!/usr/bin/env node
// Checks the master plan: IDs, missing parts, tasks that wait in a circle, features without a task, built
// pages changed by hand and approvals. It reads only. It cannot prove who typed an approval line; on a
// working branch, --base refuses any new one.
// Usage (from the project root): node scripts/plan/check.mjs [--root <dir>] [--base <git ref>] [--current]
//   --base     also refuses built pages and approvals that differ from that ref
//   --current  also refuses built pages that are out of date (for the joined branch)
// Exit codes: 0 = clean; 1 = findings; 2 = usage error.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Usage, localLinks, parseArgs, run } from '../docs/lib.mjs';
import { FEATURE_PARTS, PLAN, ROLES, STATUSES, TASK_SECTIONS, decisionsOf, exists, featureRows, hash, listOf, loadPlan, orderFindings, read, section, taskIdsIn } from './model.mjs';
import { BLOCK, builtPages, isWholePage, rendered } from './pages.mjs';

const ROUND_SECTIONS = ['Features', 'Phases'];
const PHASE_SECTIONS = ['Goal', 'What can be seen when it ends', 'Waves', 'Done when'];

function checkIds(plan, report) {
  const seen = new Map();
  for (const x of [...plan.rounds, ...plan.phases, ...plan.tasks, ...plan.features]) {
    if (seen.has(x.id)) report(x.file, `double ID ${x.id}, also in ${seen.get(x.id)}`);
    else seen.set(x.id, x.file);
  }
}

function checkParts(plan, report) {
  for (const file of plan.missing) report(file, 'missing part: the folder has no README.md');
  for (const file of plan.unknown) report(file, 'not recognised as a part of the plan: a task is a file or folder of a phase folder, named by its ID');
  for (const [list, names] of [[plan.rounds, ROUND_SECTIONS], [plan.phases, PHASE_SECTIONS]]) {
    for (const x of list) if (x.text) for (const n of names) if (section(x.text, n) === null) report(x.file, `missing part: ## ${n}`);
  }
  const roles = listOf(plan.master?.match(/^roles:\s*(.*)$/m)?.[1]);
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

/** Roles that a project uses and that a round with tasks has not planned. A note, not a finding. */
export function quietRoles(plan) {
  const roles = listOf(plan.master?.match(/^roles:\s*(.*)$/m)?.[1]);
  return plan.rounds.flatMap((r) => {
    const tasks = plan.tasks.filter((t) => t.round === r.id);
    return tasks.length ? roles.filter((role) => !tasks.some((t) => t.head.role === role)).map((role) => `${r.id} has no task for the role ${role}`) : [];
  });
}

function checkOrder(plan, report) {
  for (const o of orderFindings(plan)) report(o.file, o.message);
}

function checkFeatures(plan, report) {
  for (const f of plan.features) {
    const mine = plan.tasks.filter((t) => t.head.feature === f.id);
    // A feature of a later round may wait while that round has no task file at all.
    const later = f.head.round && plan.rounds.some((r) => r.id === f.head.round) && !plan.tasks.some((t) => t.round === f.head.round);
    if (!mine.length && !later) report(f.file, `feature without a task: ${f.id}`);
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

/** The pages that the built blocks link to. A page that was built once must keep its block. */
function linkedPages(plan) {
  const out = new Set();
  let any = false;
  for (const file of plan.files.filter((f) => f.endsWith('.md'))) {
    for (const [, , body] of read(plan.root, file).matchAll(BLOCK)) {
      any = true;
      for (const l of localLinks(file, body.split('\n'))) out.add(l.file);
    }
  }
  // Nothing links to the three index pages, so one built block anywhere shows that they were built.
  if (any) for (const f of ['README.md', 'features/README.md', 'roles/README.md']) out.add(`${PLAN}/${f}`);
  return out;
}

function checkBuilt(plan, report, current) {
  for (const file of plan.files.filter((f) => f.endsWith('.md'))) {
    const text = read(plan.root, file);
    const blocks = [...text.matchAll(BLOCK)];
    for (const [, sum, body] of blocks) if (hash(body) !== sum) report(file, 'built page changed by hand: build it again');
    const marks = text.match(/<!-- \/?built:plan/g)?.length ?? 0;
    if (marks !== blocks.length * 2) report(file, 'built page changed by hand: a marker is damaged');
    if (isWholePage(file) && text.replace(BLOCK, '').trim()) report(file, 'built page changed by hand: it holds only what the script writes');
  }
  const pages = builtPages(plan);
  const linked = linkedPages(plan);
  for (const file of pages.keys()) {
    if (linked.has(file) && !(exists(plan.root, file) && read(plan.root, file).match(BLOCK))) report(file, 'built page changed by hand: its built block is gone');
  }
  if (!current) return;
  for (const [file, page] of pages) {
    if (!exists(plan.root, file) || read(plan.root, file) !== rendered(plan.root, file, page)) report(file, 'out of date: run scripts/plan/build.mjs');
  }
}

/** On a working branch, built pages and approvals stay as they are on the base. */
function checkBase(plan, base, report) {
  // Git variables of a hook would point at another repository.
  const clean = Object.fromEntries(Object.entries(process['env']).filter(([k]) => !k.startsWith('GIT_')));
  const git = (...args) => spawnSync('git', ['-C', plan.root, ...args], { env: clean, encoding: 'utf8', maxBuffer: 1 << 26 });
  if (git('rev-parse', '--verify', '--quiet', `${base}^{commit}`).status !== 0) throw new Usage(`no such ref: ${base}`);
  const before = git('ls-tree', '-r', '-z', '--name-only', base, '--', PLAN).stdout.split('\0').filter((f) => f.endsWith('.md'));
  const blocks = (text) => (text.match(BLOCK) ?? []).join('');
  for (const file of new Set([...before, ...plan.files.filter((f) => f.endsWith('.md'))])) {
    const was = before.includes(file) ? git('show', `${base}:./${file}`).stdout : '';
    const is = exists(plan.root, file) ? read(plan.root, file) : '';
    if (blocks(was) !== blocks(is)) report(file, `a working branch does not change a built page (compared with ${base})`);
    if (file === `${PLAN}/DECISIONS.md`) {
      const old = new Set(decisionsOf(was).approvals.map((a) => a.line));
      for (const a of decisionsOf(is).approvals) if (!old.has(a.line)) report(file, `invented approval: this branch adds "${a.line}", which only the owner does`);
    }
  }
}

/** Every finding of the plan below `root`, as `file: message`. */
export function findings(root, { base, current } = {}) {
  const plan = loadPlan(root);
  const out = [];
  const report = (file, message) => out.push(`${file}: ${message}`);
  for (const check of [checkIds, checkParts, checkOrder, checkFeatures, checkApprovals]) check(plan, report);
  checkBuilt(plan, report, current);
  if (base) checkBase(plan, base, report);
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  run((argv) => {
    const { opts, rest } = parseArgs(argv, { options: ['root', 'base'], flags: ['current'] });
    if (rest.length) throw new Usage(`unknown argument: ${rest[0]}`);
    if (!exists(opts.root, `${PLAN}/README.md`)) throw new Usage(`${PLAN}/README.md is missing: is ${opts.root} the project root?`);
    const out = findings(opts.root, opts);
    for (const f of out) console.error(f);
    for (const note of quietRoles(loadPlan(opts.root))) console.log(`note: ${note}`);
    console.log(JSON.stringify({ findings: out.length }));
    return out.length ? 1 : 0;
  }, 'node scripts/plan/check.mjs [--root <dir>] [--base <ref>] [--current]');
}
