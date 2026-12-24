#!/usr/bin/env node
// Runs a test command and refuses a pass in which no test ran.
// Usage: node tooling/waves/run-check.mjs [--min <n>] -- <command> [args...]
//   --min   the smallest number of tests that must run (default 1)
// Understands `node --test` (spec and TAP reporters) and run.ts, qa.ts, behaviour.test.ts and
// negative.test.ts of design/ak-default/qa. For run.ts the number is the number of pages.
// Skipped, cancelled and todo tests do not count, and neither does a test file without a test.
// Fails when the command fails, or when the number is 0, under --min or cannot be found.
// Exit codes: 0 = pass; 1 = check failed or could not run; 2 = usage error.
import { spawn } from 'node:child_process';
import { stripVTControlCharacters } from 'node:util';
import { help, stop } from './lib.mjs';

const usage = 'usage: run-check.mjs [--min <n>] -- <command> [args...]';
const at = process.argv.indexOf('--');
const options = process.argv.slice(2, at < 0 ? undefined : at);
if (options.includes('--help') || options.includes('-h')) { help(import.meta.url); process.exit(0); }
const [command, ...args] = at < 0 ? [] : process.argv.slice(at + 1);
if (!command) stop(2, usage);
let min = 1;
if (options.length) {
  if (options.length !== 2 || options[0] !== '--min' || !/^[1-9]\d*$/.test(options[1])) stop(2, usage);
  min = Number(options[1]);
}

// The whole summary must be there, in order: with the TAP reporter a test that prints "pass 5" gives the line "# pass 5".
const NODE_SUMMARY = /^(ℹ|#) tests \d+\n\1 suites \d+\n\1 pass (\d+)\n\1 fail (\d+)\n\1 cancelled \d+\n\1 skipped \d+\n\1 todo \d+\n\1 duration_ms /;
// Node reports a file in which no test is declared as one passed test with the name of the file.
const FILE_ENTRY = /^(?:✔|ok \d+ -) .*\.[cm]?[jt]s(?: \([\d.]+ms\))?$/;

// One entry per test run found in the output.
const countTests = (output) => {
  const lines = stripVTControlCharacters(output).replaceAll('\r\n', '\n').split('\n');
  const runs = []; let files = 0; let cases = 0;
  const add = (name, count) => { runs.push({ name, count }); files = 0; cases = 0; };
  lines.forEach((line, i) => {
    let m;
    if (FILE_ENTRY.test(line)) files++;
    else if (/^(PASS|FAIL) \S/.test(line)) cases++;
    else if ((m = lines.slice(i, i + 8).join('\n').match(NODE_SUMMARY))) add('node --test', Number(m[2]) + Number(m[3]) - files);
    else if ((m = line.match(/^chromium \S+; (\d+) checks, failed: \d+$/))) add('behaviour.test.ts', Number(m[1]));
    else if ((m = line.match(/^(\d+) pages · /))) add('run.ts', Number(m[1]));
    else if (/^(NEGATIVE TESTS OK( \(old runner\))?|FAILED \d+)$/.test(line)) add('negative.test.ts', cases);
  });
  return runs;
};

const chunks = [];
const child = spawn(command, args, { stdio: ['inherit', 'pipe', 'inherit'] });
child.stdout.on('data', (chunk) => { chunks.push(chunk); process.stdout.write(chunk); });
child.on('error', (e) => stop(1, `RUN-CHECK FAIL could not run ${command}: ${e.message}`));
child.on('close', (code, signal) => {
  const runs = countTests(Buffer.concat(chunks).toString('utf8'));
  const total = runs.reduce((sum, r) => sum + r.count, 0);
  const problems = [];
  if (code !== 0) problems.push(`the command ended with ${signal ? `signal ${signal}` : `exit code ${code}`}`);
  if (!runs.length) problems.push('the number of tests cannot be found in the output');
  for (const r of runs) if (r.count < 1) problems.push(`${r.name} ran 0 tests`);
  if (runs.length && total < min) problems.push(`${total} test(s) ran, at least ${min} expected`);
  for (const p of problems) console.error(`RUN-CHECK FAIL ${p}`);
  if (!problems.length) console.log(`RUN-CHECK OK: ${total} test(s) ran (${runs.map((r) => `${r.name}: ${r.count}`).join(', ')})`);
  process.exitCode = problems.length ? 1 : 0;
});
