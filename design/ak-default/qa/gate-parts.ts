// AK Default — the parts of one browser gate: how run.ts splits its work, what a part writes down, and the strict merge.
// The work is a list of units: the density matrix (once per run) and each card. A serial run is one part that holds them all, so a serial and a parallel run take
// the same way through merge() and give the same result, byte for byte.
import { fork, type ChildProcess } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import type { Speed } from './gate-speed.ts';

// measure: how strong the thing is that is too weak, in % of what is asked; more is better
export type Finding = { check: string; rule: string; page: string; mode: string; detail: string; nodes?: number; measure?: number; width?: number; density?: string; dir?: string };
// used: the entries of accepted.json that matched something, by their place in the list
// speed: the figures of a page template (gate-speed.ts); other cards have none
export type Unit = { page: string; seconds: number; counts: Record<string, number>; findings: Finding[]; used: number[]; speed?: Speed };
// options: everything that decides what a unit checks; units: what the part was given; done: what it finished
export type Part = { part: number; of: number; tree: string; tools: unknown; options: unknown; units: string[]; done: Unit[] };

// The tested tree: every file of the design system except tools, results and hidden files. skip: folders that this run writes itself
export const treeHash = (root: string, skip: string[] = []): string => {
  const out = ['qa/results', 'qa/visual', ...skip], sum = createHash('sha256');
  const walk = (folder: string) => {
    for (const e of readdirSync(join(root, folder), { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const path = folder ? `${folder}/${e.name}` : e.name;
      if (e.name.startsWith('.') || e.name === 'node_modules' || out.includes(path)) continue;
      if (e.isDirectory()) walk(path);
      else if (e.isFile()) sum.update(`${path}\0${createHash('sha256').update(readFileSync(join(root, path))).digest('hex')}\n`);
    }
  };
  walk('');
  return sum.digest('hex');
};

// Greedy: the dearest unit first, always to the part with the least work so far. first: the unit that belongs to part 1 whatever it costs
export const split = (units: string[], cost: (unit: string) => number, parts: number, first?: string): string[][] => {
  const out = Array.from({ length: parts }, () => ({ sum: 0, units: [] as string[] }));
  const give = (u: string, p = out.reduce((a, b) => (b.sum < a.sum ? b : a))) => { p.units.push(u); p.sum += cost(u); };
  if (first !== undefined && units.includes(first)) give(first, out[0]);
  for (const u of units.filter((x) => x !== first).sort((a, b) => cost(b) - cost(a) || (a < b ? -1 : 1))) give(u);
  return out.map((p) => p.units.sort((a, b) => units.indexOf(a) - units.indexOf(b))); // each part keeps the order of the whole list
};

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const twice = (list: string[]) => [...new Set(list.filter((x, i) => list.indexOf(x) !== i))];
const names = (list: string[]) => `${list.slice(0, 5).join(', ')}${list.length > 5 ? `, … (${list.length})` : ''}`;

// Puts the parts together, or says why they are not one run. want: what this run asked for; plan: the units of each part
export const merge = (want: { tree: string; options: unknown; units: string[] }, plan: string[][], parts: Part[]) => {
  const problems: string[] = [], say = (p: string) => { problems.push(p); };
  plan.forEach((units, i) => {
    const found = parts.filter((p) => p.part === i + 1), p = found[0], who = `part ${i + 1} of ${plan.length}`;
    if (!found.length) return say(`${who} is missing`);
    if (found.length > 1) say(`${who} is there ${found.length} times`);
    if (p.of !== plan.length) say(`${who} belongs to a run of ${p.of} parts`);
    if (!p.units.length || !p.done.length) return say(`${who} is empty`);
    if (!same(p.units, units)) say(`${who} was given other cards than planned`);
    const done = p.done.map((u) => u.page), lost = p.units.filter((u) => !done.includes(u));
    if (lost.length) say(`${who} did not finish ${names(lost)}`);
    const idle = p.done.filter((u) => !Object.values(u.counts).some((n) => n > 0)).map((u) => u.page);
    if (idle.length) say(`${who} checked nothing on ${names(idle)}`);
    if (p.tree !== want.tree) say(`${who} tested another tree (${p.tree.slice(0, 12)}, expected ${want.tree.slice(0, 12)})`);
    if (!same(p.options, want.options)) say(`${who} ran with other options`);
    if (!same(p.tools, parts[0].tools)) say(`${who} ran with other tool versions than part ${parts[0].part}`);
  });
  const strange = parts.filter((p) => !(p.part >= 1 && p.part <= plan.length)); if (strange.length) say(`unknown part ${strange.map((p) => p.part).join(', ')}`);
  // the plan itself is not trusted: together the parts must have done every unit exactly once
  const all = parts.flatMap((p) => p.done.map((u) => u.page)), missing = want.units.filter((u) => !all.includes(u)), extra = all.filter((u) => !want.units.includes(u));
  if (missing.length) say(`never checked: ${names(missing)}`);
  if (twice(all).length) say(`checked more than once: ${names(twice(all))}`);
  if (extra.length) say(`not in the list of this run: ${names(extra)}`);

  const counts: Record<string, number> = {}, findings: Finding[] = [], used = new Set<number>(), units = parts.flatMap((p) => p.done), speed: Record<string, Speed> = {};
  for (const page of want.units) for (const u of units.filter((x) => x.page === page)) { // the order of a serial run
    for (const [k, n] of Object.entries(u.counts)) counts[k] = (counts[k] ?? 0) + n;
    findings.push(...u.findings); u.used.forEach((i) => used.add(i)); if (u.speed) speed[page] = u.speed;
  }
  return { problems, counts, findings, used, speed, tools: parts[0]?.tools };
};

// Starts one process per part file and waits for all of them. A part counts only when its process ended with 0 and left its own file; the first one that fails stops the others
export const startParts = async (script: string, args: string[], files: string[], onUnit: (unit: string) => void) => {
  const problems: string[] = [], parts: Part[] = [], running = new Set<ChildProcess>();
  const stop = () => running.forEach((c) => c.kill());
  for (const signal of ['SIGINT', 'SIGTERM'] as const) process.once(signal, () => { stop(); process.exit(130); });
  files.forEach((f) => rmSync(f, { force: true })); // a file that an earlier run left is no result of this one
  await Promise.all(files.map((file, i) => new Promise<void>((resolve) => {
    const child = fork(script, [...args, '--part', `${i + 1}/${files.length}`], { silent: true }); running.add(child); let output = '';
    for (const stream of [child.stdout!, child.stderr!]) stream.on('data', (d) => { output = (output + d).slice(-4000); });
    child.on('message', (unit) => onUnit(String(unit)));
    child.on('error', (e) => { output += e.message; });
    child.on('close', (code, signal) => {
      running.delete(child);
      try { if (code !== 0) throw new Error(`ended with ${signal ?? `exit code ${code}`}`); parts.push(JSON.parse(readFileSync(file, 'utf8'))); rmSync(file); if (output.trim()) console.error(output.trim()); }
      catch (e) { if (!problems.length) problems.push(`part ${i + 1} of ${files.length}: ${(e as Error).message}${output.trim() ? `\n${output.trim()}` : ''}`); stop(); }
      resolve();
    });
  })));
  return { parts: parts.sort((a, b) => a.part - b.part), problems };
};
