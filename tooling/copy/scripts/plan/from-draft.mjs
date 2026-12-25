#!/usr/bin/env node
// Makes the plan tree from a draft that the owner approved. It works in a temporary copy first and writes to
// the project only when the whole result passes the check. It keeps every item that already exists. The
// approval is a line in DECISIONS.md that names the draft and its checksum, so a changed draft needs a new one.
// It writes no built page: build.mjs does that after the join.
// Usage (from the project root): node scripts/plan/from-draft.mjs <draft.md> [--root <dir>] [--preview]
// Draft headings: "# Plan: title", "## Round R1 title", "### Phase P01 title", "#### Task T001 title" with its
// head lines and "##### Section" parts, and "## Feature F001 title" with its parts as "### Section".
// Exit codes: 0 = made (or shown); 1 = refused, nothing written; 2 = usage error.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Usage, listFiles, parseArgs, run, slugOf } from '../docs/lib.mjs';
import { PLAN, decisionsOf, exists, hash, read } from './model.mjs';
import { findings } from './check.mjs';

const NEW = fileURLToPath(new URL('../docs/new.mjs', import.meta.url));
const ITEM = /^(#{2,4}) (Round|Phase|Task|Feature) ([A-Z]+\d+) (.+?)\s*$/;
const LEVEL = { round: 2, phase: 3, task: 4, feature: 2 };

/** Splits a draft into its items; the text above the first one belongs to the master plan. */
function parse(draft) {
  const items = [];
  const intro = [];
  let round = null;
  let phase = null;
  let current = null;
  for (const line of draft.split('\n')) {
    const m = line.match(ITEM);
    if (m && m[1].length === LEVEL[m[2].toLowerCase()]) {
      const [, , word, id, title] = m;
      const kind = word.toLowerCase();
      current = { kind, id, title, body: [], parent: kind === 'phase' ? round : phase };
      if (kind === 'round') { round = id; phase = null; }
      if (kind === 'phase') phase = id;
      if ((kind === 'phase' || kind === 'task') && !current.parent) throw new Usage(`${id} stands before its ${kind === 'phase' ? 'round' : 'phase'}`);
      items.push(current);
    } else (current ? current.body : intro).push(line);
  }
  return { items, intro };
}

/** Draft headings inside an item become the `##` headings of its own file. */
const own = (item) => {
  const deeper = `${'#'.repeat(LEVEL[item.kind] + 1)} `;
  return item.body.map((l) => (l.startsWith(deeper) ? `## ${l.slice(deeper.length)}` : l)).join('\n').trim();
};

/** The file of an item that already exists, relative to the root. */
function where(root, kind, id) {
  const found = listFiles(path.join(root, PLAN), { gitIgnore: false }).find((f) => {
    if (f.startsWith('features/') !== (kind === 'feature')) return false;
    const parts = f.split('/');
    const at = parts.at(-1) === 'README.md' ? parts.at(-2) : parts.at(-1);
    return at?.startsWith(`${id}-`);
  });
  return found && `${PLAN}/${found}`;
}

function make(work, items, intro, date) {
  const kept = [];
  for (const item of items) {
    if (where(work, item.kind, item.id)) { kept.push(item.id); continue; }
    const args = [NEW, item.kind, item.title, '--root', work, '--id', item.id, '--date', date];
    if (slugOf(item.title)) args.push('--slug', slugOf(item.title));
    if (item.kind === 'phase') args.push('--round', item.parent);
    if (item.kind === 'task') args.push('--phase', item.parent);
    const r = spawnSync(process.execPath, args, { encoding: 'utf8' });
    if (r.status !== 0) throw new Error(`${item.id}: ${r.stderr.trim()}`);
    const file = where(work, item.kind, item.id);
    const body = own(item);
    // Without text in the draft the template stays, so that the check names what is still to write.
    if (!body) continue;
    const table = item.kind === 'feature' && !body.includes('## What must be finished')
      ? `\n\n${read(work, file).match(/## What must be finished[\s\S]*/)?.[0].trim() ?? ''}` : '';
    fs.writeFileSync(path.join(work, file), `# ${item.id} ${item.title}\n\n${body}${table}\n`);
  }
  const master = `${PLAN}/MASTER-PLAN.md`;
  if (!exists(work, master)) {
    const heading = intro.find((l) => l.startsWith('# ')) ?? '# Master plan';
    const rest = intro.filter((l) => l !== heading).join('\n').trim();
    fs.writeFileSync(path.join(work, master), `# Master plan: ${heading.replace(/^# (Plan: )?/, '')}\n\nstatus: draft · version: 0.1 · date: ${date} · owner: project owner\n\n${rest}\n`);
  }
  return kept;
}

run((argv) => {
  const { opts, rest } = parseArgs(argv, { options: ['root'], flags: ['preview'] });
  if (rest.length !== 1) throw new Usage('give one draft file');
  const file = path.resolve(opts.root, rest[0]);
  if (!fs.existsSync(file)) throw new Usage(`no such file: ${file}`);
  const draft = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const what = `draft ${path.basename(file, '.md')} ${hash(draft)}`;
  const decisions = `${PLAN}/DECISIONS.md`;
  const approval = exists(opts.root, decisions) && decisionsOf(read(opts.root, decisions)).approvals.find((a) => a.what === what);
  if (!approval) {
    console.error(`missing approval: the owner adds this line to ${decisions}, with the date:\n- approved: ${what} · by: owner · date: YYYY-MM-DD\nNothing was written.`);
    return 1;
  }
  const { items, intro } = parse(draft);
  if (!items.length) throw new Usage('the draft holds no round, phase, task or feature');
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'plan-'));
  try {
    fs.cpSync(path.join(opts.root, 'docs'), path.join(work, 'docs'), { recursive: true });
    let kept;
    try {
      kept = make(work, items, intro, approval.date);
    } catch (e) {
      console.error(`${e.message}\nNothing was written.`);
      return 1;
    }
    const bad = findings(work);
    if (bad.length) {
      for (const f of bad) console.error(f);
      console.error('The draft does not give a sound plan. Nothing was written.');
      return 1;
    }
    let count = 0;
    for (const rel of listFiles(path.join(work, 'docs'), { gitIgnore: false })) {
      const next = fs.readFileSync(path.join(work, 'docs', rel));
      const to = path.join(opts.root, 'docs', rel);
      if (fs.existsSync(to) && fs.readFileSync(to).equals(next)) continue;
      count++;
      console.log(`${opts.preview ? 'would write' : 'wrote'} docs/${rel}`);
      if (opts.preview) continue;
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.writeFileSync(to, next);
    }
    if (kept.length) console.log(`kept as they are: ${kept.join(', ')}`);
    console.log(JSON.stringify({ changed: count }));
    return 0;
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
}, 'node scripts/plan/from-draft.mjs <draft.md> [--root <dir>] [--preview]');
