#!/usr/bin/env node
// Makes the working folder of one person in .scratch/ and points plan mode of this machine at it. With
// --plan it also starts one dated plan file. It overwrites no plan and no note, and it does not commit.
// Usage (from the project root): node scripts/plan/person.mjs <name> [--plan "<topic>"] [--date YYYY-MM-DD]
// Exit codes: 0 = done; 1 = refused, nothing written; 2 = usage error.
import fs from 'node:fs';
import path from 'node:path';
import { Usage, parseArgs, run, slugOf } from '../docs/lib.mjs';
import { exists, read } from './model.mjs';

const RULES = `# Working plans and notes

Every person has a folder here: plans/ for working plans, notes/ for notes. Write only in your own folder; others may read it. An agent writes in the folder of the person who started it. There is no shared list here, so nobody meets a conflict. _tmp/ holds logs and other output, and Git ignores it.

The plan of the project is in docs/15-plan/. When a working plan differs from it, that plan wins: write a result, a decision, a new task or a change of scope there. Commit a working plan before a start prompt points at it, and remove it when its work is done; Git keeps the history.
`;

// Claude Code reads plansDirectory relative to the project root, and the local settings file stays out of Git
// (https://code.claude.com/docs/en/settings-reference, read 2026-12-25).
const SETTINGS = '.claude/settings.local.json';

run((argv) => {
  const { opts, rest } = parseArgs(argv, { options: ['root', 'plan', 'date'] });
  const [name, ...more] = rest;
  if (more.length || !name || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) throw new Usage('give one short name in small letters, such as ana');
  if (!exists(opts.root, 'docs/15-plan/README.md')) throw new Usage(`docs/15-plan/README.md is missing: is ${opts.root} the project root?`);
  const date = opts.date ?? new Date().toLocaleDateString('en-CA');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Usage('--date is YYYY-MM-DD');
  const slug = opts.plan === undefined ? null : slugOf(opts.plan);
  if (slug === '') throw new Usage('give the topic in English letters or digits');
  const home = `.scratch/${name}`;
  const file = slug && `${home}/plans/${date}-${slug}.md`;

  // Everything is checked before the first write.
  const refuse = (why) => { console.error(`${why}\nNothing was written.`); return 1; };
  if (file && exists(opts.root, file)) return refuse(`${file} already exists`);
  let settings = {};
  if (exists(opts.root, SETTINGS)) {
    try { settings = JSON.parse(read(opts.root, SETTINGS)); } catch { return refuse(`${SETTINGS} is not valid JSON: repair it first`); }
    if (!settings || typeof settings !== 'object' || Array.isArray(settings)) return refuse(`${SETTINGS} does not hold an object`);
  }

  const write = (rel, text) => {
    fs.mkdirSync(path.dirname(path.join(opts.root, rel)), { recursive: true });
    fs.writeFileSync(path.join(opts.root, rel), text);
    console.log(`wrote ${rel}`);
  };
  for (const dir of ['plans', 'notes']) fs.mkdirSync(path.join(opts.root, home, dir), { recursive: true });
  if (!exists(opts.root, '.scratch/README.md')) write('.scratch/README.md', RULES);
  const folder = `${home}/plans`;
  if (settings.plansDirectory !== folder) write(SETTINGS, `${JSON.stringify({ ...settings, plansDirectory: folder }, null, 2)}\n`);
  if (file) {
    write(file, `# ${opts.plan}\n\ndate: ${date} · by: ${name}\n\nA working plan: how one person or session does a task. What is done, and when, stands in docs/15-plan/.\n\n`);
  }
  return 0;
}, 'node scripts/plan/person.mjs <name> [--plan "<topic>"] [--date YYYY-MM-DD]');
