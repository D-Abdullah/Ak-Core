#!/usr/bin/env node
// Runs the commands of CR-029 sections 2.9 and 6 exactly as they are written there, in disposable clones.
// Usage: node ai/prep/evidence/a1/cr-029-runbook.mjs <empty work folder>   (prints the log)
// "repo" stands for the repository: a clone of it on a work branch that holds the present files of the change request.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../../..');
const work = fs.realpathSync(process.argv[2]); if (fs.readdirSync(work).length) throw new Error('the work folder is not empty');
const repo = path.join(work, 'repo'); const NEW = path.join(work, 'new'); const OWNER = path.join(work, 'owner');
const git = (d, ...a) => execFileSync('git', ['-C', d, ...a]).toString().trim();
const cr = fs.readFileSync(path.join(root, 'docs/change-requests/CR-029-repository-structure.md'), 'utf8');
const section = (from, to) => cr.slice(cr.indexOf(from), cr.indexOf(to, cr.indexOf(from)));
const blocks = (s) => [...s.matchAll(/^( *)```bash\n([\s\S]*?)^ *```$/gm)].map((m) => m[2].split('\n').map((l) => l.slice(m[1].length)).filter(Boolean));
const steps = blocks(section('### 2.9 ', '\n## 3.')); const checks = blocks(section('In the clone, after `apply`', '### Simulation'));
if (steps.length !== 2 || checks.length !== 1) throw new Error('the command blocks of the change request were not found');

execFileSync('git', ['clone', '-q', root, repo]);
// A clone of a clone: origin/main here is origin/main of the real repository.
git(repo, 'fetch', '-q', root, '+refs/remotes/origin/main:refs/remotes/origin/main');
for (const p of ['docs/change-requests', 'ai/prep/evidence/a1']) fs.cpSync(path.join(root, p), path.join(repo, p), { recursive: true });
git(repo, 'switch', '-q', '-c', 'agent/claude/a1-8-prepare'); git(repo, 'add', '-A'); if (git(repo, 'status', '--porcelain')) git(repo, 'commit', '-qm', 'docs: files of the change request (test)');
let bad = 0;
const run = (cwd, line) => {
  const r = spawnSync('bash', ['-c', line], { cwd, env: { ...process.env, NEW }, maxBuffer: 1 << 28 }); const out = `${r.stdout}${r.stderr}`.trim().split('\n');
  const keep = [...out.filter((l) => /^(FAIL|not ok)|R-84/.test(l)), ...out.filter(Boolean).slice(-2)];
  console.log(`$ ${line}\n  exit=${r.status}${[...new Set(keep)].map((l) => `\n  | ${l.slice(0, 200)}`).join('')}`); return r.status;
};
console.log(`# Work branch ${git(repo, 'branch', '--show-current')}, main ${git(repo, 'rev-parse', '--short', 'origin/main')}`);
console.log('# 2.9 step 3'); for (const l of steps[0]) if (run(repo, l)) { console.log('SUMMARY stopped in step 3'); process.exit(1); }
console.log(`  main:AGENTS.md in the clone: ${git(NEW, 'rev-parse', 'main:AGENTS.md')}`);
console.log('# 2.9 step 4, section 6'); const failed = []; for (const l of checks[0]) if (run(NEW, l)) failed.push(l.split(' #')[0].trim());
console.log('# 2.9 step 5'); for (const l of steps[1]) if (run(repo, l)) bad++;
if (git(repo, 'rev-parse', 'agent/claude/a1-8-moves') !== git(NEW, 'rev-parse', 'agent/claude/a1-8-moves')) bad++;
console.log('# 2.9 step 6, the part of the owner, in one more clone');
execFileSync('git', ['clone', '-q', '-b', 'agent/claude/a1-8-moves', repo, OWNER]); if (run(OWNER, 'git apply docs/change-requests/CR-029-owner.patch')) bad++; if (run(OWNER, 'node tooling/validators/check-references.mjs')) bad++;
console.log(`SUMMARY other failures=${bad}; checks with a failure: ${failed.join(', ') || 'none'}`);
for (const d of [repo, NEW, OWNER]) fs.rmSync(d, { recursive: true });
process.exitCode = bad || failed.length > 1 || (failed[0] && !failed[0].includes('test-agent-setup.sh')) ? 1 : 0;
