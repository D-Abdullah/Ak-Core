#!/usr/bin/env node
// Writes the built pages of the master plan from the task files. Run it on the joined branch only. It never
// touches a task file or hand-written text, and a second run changes nothing.
// Usage (from the project root): node scripts/plan/build.mjs [--root <dir>] [--preview]
// Exit codes: 0 = built (or shown); 2 = usage error.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Usage, parseArgs, run } from '../docs/lib.mjs';
import { exists, loadPlan, read } from './model.mjs';
import { BLOCK, builtPages, rendered } from './pages.mjs';

/** Brings every built page up to date and returns the paths that changed. */
export function build(root, { preview = false } = {}) {
  const changed = new Set();
  const write = (file, text) => {
    if (exists(root, file) && read(root, file) === text) return;
    changed.add(file);
    if (preview) return;
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), text);
  };
  // A page that is new in the first pass can be linked by another one, so the plan is read a second time.
  for (let pass = 0; pass < (preview ? 1 : 2); pass++) {
    const plan = loadPlan(root);
    const pages = builtPages(plan);
    for (const [file, page] of pages) write(file, rendered(root, file, page));
    for (const file of plan.files) {
      // A role that lost its last task leaves no old page behind.
      if (/\/roles\/(?!README)[^/]+\.md$/.test(file) && !pages.has(file) && exists(root, file) && read(root, file).match(BLOCK)) {
        changed.add(file);
        if (!preview) fs.rmSync(path.join(root, file));
      }
    }
  }
  return [...changed].sort();
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  run((argv) => {
    const { opts, rest } = parseArgs(argv, { options: ['root'], flags: ['preview'] });
    if (rest.length) throw new Usage(`unknown argument: ${rest[0]}`);
    if (!exists(opts.root, 'docs/15-plan/README.md')) throw new Usage(`docs/15-plan/README.md is missing: is ${opts.root} the project root?`);
    const changed = build(opts.root, opts);
    for (const f of changed) console.log(`${opts.preview ? 'would write' : 'wrote'} ${f}`);
    console.log(JSON.stringify({ changed: changed.length }));
    return 0;
  }, 'node scripts/plan/build.mjs [--root <dir>] [--preview]');
}
