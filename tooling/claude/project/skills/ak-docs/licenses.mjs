#!/usr/bin/env node
// Lists the licences of the packages that the lock file names, grouped by licence, from what pnpm reports.
// It reads only. It does not judge a licence: that is for the owner and a professional.
// Usage (from the project root, after an install): node .claude/skills/ak-docs/licenses.mjs [--prod] [<report.json>]
// Without a file it runs `corepack pnpm licenses list --json --recursive`. With --prod: what runs in the product.
// Exit codes: 0 = listed; 2 = it could not run, or the report is empty.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const argv = process.argv.slice(2);
const prod = argv.includes('--prod');
const [file, extra] = argv.filter((a) => a !== '--prod');

function main() {
  if (extra || file?.startsWith('--')) return fail(`unknown argument: ${extra ?? file}`);
  let report;
  try {
    const text = file ? fs.readFileSync(file, 'utf8')
      : execFileSync('corepack', ['pnpm', 'licenses', 'list', '--json', '--recursive', ...(prod ? ['--prod'] : [])], { encoding: 'utf8', maxBuffer: 1 << 28 });
    report = JSON.parse(text);
  } catch (e) {
    return fail(e.message.split('\n')[0]);
  }
  const groups = Object.entries(report);
  if (!groups.length) return fail('the report names no package');
  for (const [licence, packages] of groups.sort(([a], [b]) => a.localeCompare(b))) {
    const names = packages.map((p) => `${p.name}@${p.versions.join(',')}`).sort();
    console.log(`${licence} (${names.length}): ${names.slice(0, 8).join(' ')}${names.length > 8 ? ` … ${names.length - 8} more` : ''}`);
  }
  console.log(JSON.stringify({ scope: prod ? 'prod' : 'all', licences: groups.length, packages: groups.reduce((n, [, p]) => n + p.length, 0) }));
  return 0;
}

function fail(message) {
  console.error(`licenses: ${message}`);
  return 2;
}

process.exitCode = main();
