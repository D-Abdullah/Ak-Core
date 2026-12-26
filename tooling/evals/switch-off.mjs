#!/usr/bin/env node
// Rehearses one switched-off feature in a fresh project copy: the request for it is refused with the documented code
// (payment.test.ts) and the critical flows still work with each optional switch off (switches.test.ts). It needs
// Docker, builds the copy's test image under its own compose project and removes that project afterwards. It writes
// no test of its own: both come with the skeleton.
// Usage: node tooling/evals/switch-off.mjs
// Exit codes: 0 = passed; 1 = failed.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'ak-switch-'));
const copy = path.join(work, 'copy');
const project = `ak-switch-${process.pid}`;
const run = (cmd, args, cwd) => spawnSync(cmd, args, { cwd, encoding: 'utf8', maxBuffer: 1 << 28, timeout: 900_000 });
const compose = (...args) => run('docker', ['compose', '-p', project, ...args], copy);

const began = Date.now();
let passed = false;
let output = '';
try {
  const made = run(process.execPath, [path.join(ROOT, 'tooling/copy/make-copy.mjs'), copy], ROOT);
  if (made.status !== 0) throw new Error(`make-copy failed: ${made.stderr}`);
  const tests = compose('run', '--rm', '--build', 'tools', 'pnpm', 'exec', 'vitest', 'run', 'switches', 'stock/payment.test', '--reporter=verbose');
  output = `${tests.stdout}${tests.stderr}`;
  // Both files must have run: a filter that finds nothing must not count as a pass.
  passed = tests.status === 0 && output.includes('switches.test') && output.includes('payment.test') && output.includes('stock.payments off');
} catch (error) {
  output += error.message;
} finally {
  if (fs.existsSync(copy)) compose('--profile', 'tools', 'down', '--volumes', '--remove-orphans', '--rmi', 'local');
  fs.rmSync(work, { recursive: true, force: true });
}
console.log(output.split('\n').filter((l) => !l.startsWith('{') && /✓|✗|×|Test Files|Tests |FAIL|Error/.test(l)).join('\n'));
console.log('%s switch-off in %ds', passed ? 'PASS' : 'FAIL', Math.round((Date.now() - began) / 1000));
process.exitCode = passed ? 0 : 1;
