#!/usr/bin/env node
// Rehearses one switched-off feature in a fresh project copy: the request for it is refused with the documented code
// (payment.test.ts) and the critical flows still work with each optional switch off (switches.test.ts). It needs
// Docker, builds the copy's test image under its own compose project and removes that project afterwards. It writes
// no test of its own: both come with the skeleton. vitest-report.mjs judges the report of the run.
// Usage: node tooling/evals/switch-off.mjs
// Exit codes: 0 = passed; 1 = failed.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MARKER, switchOffVerdict } from './vitest-report.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'ak-switch-'));
const copy = path.join(work, 'copy');
const project = `ak-switch-${process.pid}`;
const run = (cmd, args, cwd) => spawnSync(cmd, args, { cwd, encoding: 'utf8', maxBuffer: 1 << 28, timeout: 900_000 });
const compose = (...args) => run('docker', ['compose', '-p', project, ...args], copy);

const began = Date.now();
let verdict = { passed: false, lines: [], faults: ['the tests did not run'] };
let output = '';
try {
  const made = run(process.execPath, [path.join(ROOT, 'tooling/copy/make-copy.mjs'), copy], ROOT);
  if (made.status !== 0) throw new Error(`make-copy failed: ${made.stderr}`);
  // The report goes to a file first and is printed after a marker: the application writes its own lines to the output.
  const tests = compose('run', '--rm', '--build', 'tools', 'sh', '-c',
    `pnpm exec vitest run switches stock/payment.test --reporter=json --outputFile=/tmp/report.json; code=$?; echo; echo '${MARKER}'; cat /tmp/report.json; echo; exit $code`);
  output = `${tests.stdout}${tests.stderr}`;
  verdict = switchOffVerdict(tests.status, tests.stdout ?? '');
} catch (error) {
  output += error.message;
} finally {
  if (fs.existsSync(copy)) compose('--profile', 'tools', 'down', '--volumes', '--remove-orphans', '--rmi', 'local');
  fs.rmSync(work, { recursive: true, force: true });
}
console.log([...verdict.lines, ...verdict.faults.map((fault) => `fault: ${fault}`)].join('\n'));
// Without a report the end of the output says why, such as an image that was not built.
if (!verdict.passed && !verdict.lines.length) console.log(output.split('\n').filter((l) => !l.startsWith('{')).slice(-20).join('\n'));
console.log('%s switch-off in %ds', verdict.passed ? 'PASS' : 'FAIL', Math.round((Date.now() - began) / 1000));
process.exitCode = verdict.passed ? 0 : 1;
