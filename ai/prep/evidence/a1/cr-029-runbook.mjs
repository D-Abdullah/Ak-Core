#!/usr/bin/env node
// Runs the commands of CR-029 sections 2.9 and 6 exactly as they are written there, in disposable clones.
// Usage: node ai/prep/evidence/a1/cr-029-runbook.mjs <empty work folder> [--skip-long]   (prints the log)
// "origin" is a local bare repository that stands for GitHub; its main holds the present files of the change request.
// --skip-long leaves out test-agent-setup.sh (23 to 35 minutes, twice). `gh pr create` never runs: only its syntax is checked.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../../..');
const work = fs.realpathSync(process.argv[2]); if (fs.readdirSync(work).length) throw new Error('the work folder is not empty');
const skip = process.argv[3] === '--skip-long'; const LONG = 'tooling/tests/test-agent-setup.sh';
const origin = path.join(work, 'origin.git'); const repo = path.join(work, 'repo'); const NEW = path.join(work, 'new');
const git = (d, ...a) => execFileSync('git', ['-C', d, ...a]).toString().trim();
const cr = fs.readFileSync(path.join(root, 'docs/change-requests/CR-029-repository-structure.md'), 'utf8');
const section = (from, to) => cr.slice(cr.indexOf(from), cr.indexOf(to, cr.indexOf(from)));
const blocks = (s) => [...s.matchAll(/^( *)```bash\n([\s\S]*?)^ *```$/gm)].map((m) => m[2].split('\n').map((l) => l.slice(m[1].length)).filter(Boolean));
const steps = blocks(section('### 2.9 ', '\n### 2.10 ')); const checks = blocks(section('In the clone, after `apply`', '### Simulation'));
if (steps.length !== 6 || checks.length !== 1) throw new Error('the command blocks of the change request were not found');
const [prepare, move, fetch, owner, again, publish] = steps;

// main of the stand-in: this branch with the present files, as after the merge of the change request.
const seed = path.join(work, 'seed'); execFileSync('git', ['clone', '-q', root, seed]);
for (const p of ['docs/change-requests', 'ai/prep/evidence/a1']) fs.cpSync(path.join(root, p), path.join(seed, p), { recursive: true });
git(seed, 'add', '-A'); if (git(seed, 'status', '--porcelain')) git(seed, 'commit', '-qm', 'docs: files of the change request (test)');
execFileSync('git', ['init', '-q', '--bare', '-b', 'main', origin]); git(seed, 'push', '-q', origin, 'HEAD:refs/heads/main'); fs.rmSync(seed, { recursive: true });
execFileSync('git', ['clone', '-q', origin, repo]);

let bad = 0; console.log(`base ${git(root, 'rev-parse', '--short', 'HEAD')}, node ${process.version}`);
// Only exit status 0 is a pass. After a signal, or when the command did not start, the status is null: a failure with its reason.
const why = (r) => `exit=${r.status}${r.signal ? ` signal=${r.signal}` : ''}${r.error ? ` error=${r.error.message}` : ''}`;
const run = (cwd, line) => {
  if (skip && line.includes(LONG)) { console.log(`$ ${line}\n  SKIPPED (--skip-long)`); return true; }
  const r = spawnSync('bash', ['-c', line], { cwd, env: { ...process.env, NEW }, maxBuffer: 1 << 28 }); const out = `${r.stdout}${r.stderr}`.trim().split('\n');
  const keep = [...out.filter((l) => /^(FAIL|not ok)|R-84/.test(l)), ...out.filter(Boolean).slice(-2)];
  console.log(`$ ${line}\n  ${why(r)}${[...new Set(keep)].map((l) => `\n  | ${l.slice(0, 400)}`).join('')}`); return r.status === 0;
};
const must = (title, cwd, lines) => { console.log(`# ${title}`); for (const l of lines) if (!run(cwd, l)) { console.log(`SUMMARY stopped in: ${title}`); process.exit(1); } };
const check = (title, cwd, lines) => { console.log(`# ${title}`); for (const l of lines) if (!run(cwd, l)) bad++; };
must('2.9 step 1', repo, prepare); console.log(`  branch: ${git(repo, 'branch', '--show-current')}`);
must('2.9 step 3', repo, move); console.log(`  main:AGENTS.md in the clone: ${git(NEW, 'rev-parse', 'main:AGENTS.md')}`);
check('2.9 step 4, section 6', NEW, checks[0]);
must('2.9 step 5', repo, fetch); if (git(repo, 'rev-parse', 'agent/claude/a1-8-moves') !== git(NEW, 'rev-parse', 'agent/claude/a1-8-moves')) bad++;
must('2.9 step 7, the owner patch', repo, owner); console.log(`  ${git(repo, 'log', '-1', '--format=%s', '--shortstat').replace(/\n+/g, ' |')}`);
check('2.9 step 7, the checks again', repo, again);
if (git(repo, 'status', '--porcelain')) { bad++; console.log('  the working tree is not clean'); }
must('2.9 step 8, the push (to the stand-in)', repo, publish.filter((l) => l.startsWith('git push')));
for (const l of publish.filter((x) => !x.startsWith('git push'))) { const r = spawnSync('bash', ['-n', '-c', l]); if (r.status !== 0) bad++; console.log(`$ ${l}\n  NOT RUN, syntax check ${why(r)}`); }
console.log(`SUMMARY failures=${bad}${skip ? `; ${LONG}: skipped` : ''}`);
for (const d of [origin, repo, NEW]) fs.rmSync(d, { recursive: true });
process.exitCode = bad ? 1 : 0;
