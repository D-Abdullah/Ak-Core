#!/usr/bin/env node
// Checks the task graph of a wave plan.
// Usage: node tooling/waves/check-graph.mjs [graph.json] [--ready]
//   graph.json   default: ai/waves/ak-default-2.0.json
//   --ready      also print the planned tasks whose "needs" and "after" are all joined
// Fails on: a duplicate id, an unknown need, a cycle, a missing or invalid field, and two tasks that own
// overlapping files while neither comes after the other ("needs", or "after" for order only); and a task that is
// joined or running although a task in its "needs" is not joined.
// Exit codes: 0 = pass; 1 = check failed or could not run; 2 = usage error.
import { parseArgs } from 'node:util';
import { GRAPH, fieldProblems, help, overlap, readGraph, stop } from './lib.mjs';

let args;
try {
  args = parseArgs({ allowPositionals: true, options: { ready: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } });
} catch (e) { stop(2, e.message); }
if (args.values.help) { help(import.meta.url); process.exit(0); }
if (args.positionals.length > 1) stop(2, 'give one graph file at most');

let tasks;
try { ({ tasks } = readGraph(args.positionals[0] ?? GRAPH)); } catch (e) { stop(1, `FAIL could not read the graph: ${e.message}`); }

const report = (problems) => { if (problems.length) stop(1, [...problems.map((p) => `FAIL ${p}`), `${problems.length} problem(s)`].join('\n')); };
report(tasks.flatMap(fieldProblems)); // the checks below rely on valid fields

const byId = new Map(tasks.map((t) => [t.id, t]));
const before = (t) => [...t.needs, ...t.after];
const problems = tasks.filter((t) => byId.get(t.id) !== t).map((t) => `${t.id}: duplicate id`);
for (const t of tasks) for (const id of before(t)) if (!byId.has(id)) problems.push(`${t.id}: unknown task "${id}" in needs or after`);
report(problems);

// Every task that comes before `t`, directly or indirectly.
const ancestors = new Map(tasks.map((t) => {
  const seen = new Set(); const open = before(t);
  while (open.length) {
    const id = open.pop();
    if (!seen.has(id)) { seen.add(id); open.push(...before(byId.get(id))); }
  }
  return [t.id, seen];
}));
for (const t of tasks) if (ancestors.get(t.id).has(t.id)) problems.push(`${t.id}: part of a cycle`);
report(problems);

tasks.forEach((a, i) => tasks.slice(i + 1).forEach((b) => {
  if (ancestors.get(a.id).has(b.id) || ancestors.get(b.id).has(a.id)) return;
  for (const x of a.owns) for (const y of b.owns) if (overlap(x, y)) problems.push(`${a.id} and ${b.id} have no order but own overlapping files: ${x} | ${y}`);
}));
report(problems);

for (const t of tasks.filter((x) => ['joined', 'running'].includes(x.status))) for (const id of t.needs) {
  if (byId.get(id).status !== 'joined') problems.push(`${t.id}: is ${t.status}, but ${id} is not joined`);
}
report(problems);

console.log(`GRAPH OK: ${tasks.length} tasks`);
const unnamed = tasks.filter((t) => !t.owns.length || t.ownsNote).map((t) => t.id);
if (unnamed.length) console.log(`"ownsNote" present, paths not fully compared: ${unnamed.join(', ')}`);
if (args.values.ready) {
  const joined = (id) => byId.get(id).status === 'joined';
  for (const t of tasks.filter((x) => x.status === 'planned' && before(x).every(joined))) {
    console.log(`READY ${t.id} ${t.title}${t.needsNote ? ` (${t.needsNote})` : ''}`);
  }
}
