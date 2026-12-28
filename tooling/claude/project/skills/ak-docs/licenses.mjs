#!/usr/bin/env node
// Lists the licences of the packages that the lock file names, grouped by licence, from what pnpm reports.
// It reads only. It does not judge a licence: that is for the owner and a professional.
// Usage (from the project root, after an install): node .claude/skills/ak-docs/licenses.mjs [--prod] [--all] [<report.json>]
// Without a file it runs `corepack pnpm licenses list --json --recursive`; --prod leaves out development packages.
// A given file is listed as it is, so --prod is refused with it. --all names every package of a long group.
// Exit codes: 0 = every package has a named licence; 1 = some have none, and all of them are named;
// 2 = it could not run, or the report cannot be read as a licence report with at least one package.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const SHOWN = 8;
/** A group whose name does not say which licence it is. */
const NO_LICENCE = /^\s*(none|n\/a|undefined|null)?\s*$|unknown|unlicensed|see licen[cs]e|^custom/i;

function main(argv) {
  const flags = argv.filter((a) => a.startsWith('--'));
  const [file, extra] = argv.filter((a) => !a.startsWith('--'));
  const odd = flags.find((f) => f !== '--prod' && f !== '--all') ?? extra;
  if (odd) return fail(`unknown argument: ${odd}`);
  const prod = flags.includes('--prod');
  if (prod && file) return fail('--prod cannot filter a given report; run without a file');
  let report;
  try {
    const text = file ? fs.readFileSync(file, 'utf8')
      : execFileSync('corepack', ['pnpm', 'licenses', 'list', '--json', '--recursive', ...(prod ? ['--prod'] : [])], { encoding: 'utf8', maxBuffer: 1 << 28 });
    report = JSON.parse(text);
  } catch (e) {
    return fail(e.message.split('\n')[0]);
  }
  const fault = faultOf(report);
  if (fault) return fail(fault);

  const groups = Object.entries(report).sort(([a], [b]) => a.localeCompare(b));
  const without = [];
  for (const [licence, packages] of groups) {
    const names = packages.map((p) => `${p.name}@${p.versions.join(',')}`).sort();
    if (NO_LICENCE.test(licence)) { without.push(...names.map((n) => `no licence known: ${n} (reported as "${licence}")`)); continue; }
    const shown = flags.includes('--all') ? names : names.slice(0, SHOWN);
    console.log(`${licence} (${names.length}): ${shown.join(' ')}${names.length > shown.length ? ` … ${names.length - shown.length} more (--all shows them)` : ''}`);
  }
  for (const line of without) console.log(line);
  const scope = file ? `given file ${file}` : prod ? 'production dependencies' : 'all dependencies';
  console.log(JSON.stringify({ scope, licences: groups.length, packages: groups.reduce((n, [, p]) => n + p.length, 0), withoutLicence: without.length }));
  return without.length ? 1 : 0;
}

/** Why this is not a licence report with at least one package, or nothing. */
function faultOf(report) {
  if (!report || typeof report !== 'object' || Array.isArray(report)) return 'the report is not a list of licences';
  const groups = Object.entries(report);
  if (!groups.length) return 'the report names no package';
  const word = (v) => typeof v === 'string' && v.trim() !== '';
  for (const [licence, packages] of groups) {
    if (!Array.isArray(packages) || !packages.length) return `the group "${licence}" holds no package`;
    const broken = packages.find((p) => !word(p?.name) || !Array.isArray(p.versions) || !p.versions.length || !p.versions.every(word));
    if (broken !== undefined) return `the group "${licence}" holds a package without a name or a version`;
  }
  return '';
}

function fail(message) {
  console.error(`licenses: ${message}`);
  return 2;
}

process.exitCode = main(process.argv.slice(2));
