#!/usr/bin/env node
// Two commands for one feature: print the planning prompt filled in for it, or add the contract and part
// pages when several people work on it. It overwrites nothing. It does not plan or build the feature.
// Usage (from the project root): node scripts/plan/feature.mjs prompt <F001> | parts <F001> <role>...
// Exit codes: 0 = done; 2 = usage error.
import fs from 'node:fs';
import path from 'node:path';
import { Usage, parseArgs, run } from '../docs/lib.mjs';
import { PLAN, ROLES, exists, loadPlan, read } from './model.mjs';

run((argv) => {
  const { opts, rest } = parseArgs(argv, { options: ['root'] });
  const [command, id, ...roles] = rest;
  if (!['prompt', 'parts'].includes(command) || !id) throw new Usage('give prompt or parts, and a feature ID');
  const feature = loadPlan(opts.root).features.find((f) => f.id === id);
  if (!feature) throw new Usage(`there is no feature ${id}`);
  const dir = path.posix.dirname(feature.file);
  const fill = (text) => text.replaceAll('{{ID}}', id).replaceAll('{{TITLE}}', () => feature.title).replaceAll('{{FOLDER}}', dir);
  if (command === 'prompt') {
    process.stdout.write(fill(read(opts.root, `${PLAN}/features/PLAN-PROMPT.md`)));
    return 0;
  }
  if (!roles.length || roles.some((r) => !ROLES.includes(r))) throw new Usage(`name the parts by role: ${ROLES.join(', ')}`);
  const create = (file, text) => {
    if (exists(opts.root, file)) return console.log(`kept ${file}`);
    fs.mkdirSync(path.dirname(path.join(opts.root, file)), { recursive: true });
    fs.writeFileSync(path.join(opts.root, file), text, { flag: 'wx' });
    console.log(`wrote ${file}`);
  };
  create(`${dir}/CONTRACT.md`, fill(read(opts.root, 'docs/standards/templates/contract.md')));
  // The part pages stay empty until build.mjs runs after the join. The links are plain text above the built
  // block, so that the pages are found on a working branch too.
  for (const role of roles) create(`${dir}/parts/${role}.md`, '');
  const page = read(opts.root, feature.file);
  const links = ['CONTRACT.md', ...roles.map((r) => `parts/${r}.md`)].filter((f) => !page.includes(`](${f})`)).map((f) => `- [${f}](${f})`);
  if (links.length) {
    const at = page.indexOf('<!-- built:plan');
    const above = (at < 0 ? page : page.slice(0, at)).replace(/\n*$/, '');
    const below = at < 0 ? '' : `\n${page.slice(at)}`;
    const heading = above.includes('\n## Parts\n') ? '' : '## Parts\n\n';
    fs.writeFileSync(path.join(opts.root, feature.file), `${above}\n\n${heading}${links.join('\n')}\n${below}`);
  }
  return 0;
}, 'node scripts/plan/feature.mjs prompt <ID> | parts <ID> <role>...');
