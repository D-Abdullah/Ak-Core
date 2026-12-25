#!/usr/bin/env node
// Checks the master plan: IDs, missing parts, tasks that wait in a circle, features without a task,
// requirements without a feature, pages on mock data, second plans, built pages and approvals. It reads only.
// The rules about the plan items are in rules.mjs. It cannot prove who typed an approval line; on a working
// branch, --base refuses any new one. --base compares with the last commit that the branch and the base share,
// so that work which reached the base later does not count against the branch.
// Usage (from the project root): node scripts/plan/check.mjs [--root <dir>] [--base <git ref>] [--current]
//   --base     for a task branch: also refuses built pages and approvals that differ from that ref
//   --current  also refuses built pages that are out of date (for the joined branch)
// Exit codes: 0 = clean; 1 = findings; 2 = usage error.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Usage, localLinks, parseArgs, run } from '../docs/lib.mjs';
import { PLAN, decisionsOf, exists, hash, loadPlan, read } from './model.mjs';
import { BLOCK, builtPages, isWholePage, rendered } from './pages.mjs';
import { mockPages, quietRoles, unreachedMocks } from './gaps.mjs';
import { phaseGaps, planFindings } from './rules.mjs';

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

/** On a task branch, built pages and approvals stay as they are on the base. A plan is approved on a branch of its own. */
function checkBase(plan, base, report) {
  // Git variables of a hook would point at another repository.
  const clean = Object.fromEntries(Object.entries(process['env']).filter(([k]) => !k.startsWith('GIT_')));
  const git = (...args) => spawnSync('git', ['-C', plan.root, ...args], { env: clean, encoding: 'utf8', maxBuffer: 1 << 26 });
  if (git('rev-parse', '--verify', '--quiet', `${base}^{commit}`).status !== 0) throw new Usage(`no such ref: ${base}`);
  const common = git('merge-base', base, 'HEAD');
  if (common.status !== 0) throw new Usage(`no common commit with ${base}: fetch the full history`);
  const from = common.stdout.trim();
  const before = git('ls-tree', '-r', '-z', '--name-only', from, '--', PLAN).stdout.split('\0').filter((f) => f.endsWith('.md'));
  const blocks = (text) => (text.match(BLOCK) ?? []).join('');
  const ids = new Set([...plan.rounds, ...plan.phases, ...plan.tasks, ...plan.features].map((x) => x.id));
  // Only the places of items are read: a task may keep files of its own with numbers in their names.
  const places = (parts) => (parts[0] === 'features' ? parts.slice(1, 2) : parts[0] === 'roles' ? [] : parts.slice(0, 3));
  const had = before.flatMap((f) => places(f.slice(PLAN.length + 1).split('/'))).map((n) => n.match(/^[A-Za-z]+(?:[-_.]?\d+)+(?=[-_.])/)?.[0]).filter(Boolean);
  for (const id of new Set(had)) {
    // A custom ID may end before what looks like a number of the name, so a longer match still counts.
    if (![...ids].some((x) => x === id || id.startsWith(`${x}-`))) report(PLAN, `the ID ${id} of ${base} is gone: an ID never changes and is never used again`);
  }
  for (const file of new Set([...before, ...plan.files.filter((f) => f.endsWith('.md'))])) {
    // Line ends are made equal on both sides, as read() does for the working file.
    const was = before.includes(file) ? git('show', `${from}:./${file}`).stdout.replace(/\r\n/g, '\n') : '';
    const is = exists(plan.root, file) ? read(plan.root, file) : '';
    if (blocks(was) !== blocks(is)) report(file, `a working branch does not change a built page (compared with ${base})`);
    if (file === `${PLAN}/DECISIONS.md`) {
      const old = new Set(decisionsOf(was).approvals.map((a) => a.line));
      for (const a of decisionsOf(is).approvals) if (!old.has(a.line)) report(file, `invented approval: this branch adds "${a.line}", but an approval never comes with a task branch`);
    }
  }
}

/** Every finding of the plan below `root`, as `file: message`. */
export function findings(root, { base, current } = {}) {
  const plan = loadPlan(root);
  const out = [];
  const report = (file, message) => out.push(`${file}: ${message}`);
  for (const x of planFindings(plan)) report(x.file, x.message);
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
    const plan = loadPlan(opts.root);
    for (const q of quietRoles(plan)) console.log(`note: ${q.round} has no task for the role ${q.role}`);
    const unreached = new Set(unreachedMocks(plan));
    for (const file of mockPages(plan)) console.log(`note: ${file} is on mock data${unreached.has(file) ? ' and no feature reaches it' : ''}`);
    for (const p of plan.phases) {
      const gaps = phaseGaps(plan, p).length;
      if (gaps) console.log(`note: phase ${p.id} is NOT READY, ${gaps} reason(s): see its PROMPT.md`);
    }
    console.log(JSON.stringify({ findings: out.length }));
    return out.length ? 1 : 0;
  }, 'node scripts/plan/check.mjs [--root <dir>] [--base <ref>] [--current]');
}
