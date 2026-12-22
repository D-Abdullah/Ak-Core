// Do the options of `npm run qa -- …` reach run.ts, and does the behaviour suite run only after a successful run? (RC101-R2-07)
// The real package.json and wrapper run in a temporary folder with two stand-ins that print their options. usage: node qa-args.mjs [qa folder]
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
const QA = resolve(process.argv[2] ?? join(import.meta.dirname, '../../../../../../design/ak-default/qa')), dir = mkdtempSync(join(tmpdir(), 'qa-args-'));
let bad = 0; const check = (name, ok, got) => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} RC101-R2-07 ${name}${ok ? '' : ` (got ${JSON.stringify(got)})`}`); };
try {
  for (const f of ['package.json', 'qa.ts']) if (existsSync(join(QA, f))) copyFileSync(join(QA, f), join(dir, f));
  for (const f of ['run.ts', 'behaviour.test.ts']) writeFileSync(join(dir, f), `console.log('CALL ${f} ' + process.argv.slice(2).join(' ')); process.exit(+(process.env.${f === 'run.ts' ? 'RUN' : 'BEHAVIOUR'}_EXIT ?? 0));`);
  const qa = (options, env = {}) => { const r = spawnSync('npm', ['run', 'qa', ...options], { cwd: dir, env: { ...process.env, ...env }, encoding: 'utf8' }); return { calls: r.stdout.split('\n').filter((l) => l.startsWith('CALL ')).map((l) => l.slice(5).trim()), status: r.status }; };
  const is = (r, calls, ok) => r.calls.join('|') === calls.join('|') && (r.status === 0) === ok;
  let r = qa([]); check('without options: all cards with --aria, then the behaviour suite', is(r, ['run.ts --aria', 'behaviour.test.ts'], true), r);
  r = qa(['--', '--only', 'SwipeActions', '--modes', 'light,dark']); check('-- --only SwipeActions --modes light,dark: run.ts gets them, the behaviour suite gets none', is(r, ['run.ts --aria --only SwipeActions --modes light,dark', 'behaviour.test.ts'], true), r);
  r = qa(['--', '--only', 'X'], { RUN_EXIT: '1' }); check('a run with findings: the script fails and the behaviour suite does not run', is(r, ['run.ts --aria --only X'], false), r);
  r = qa([], { BEHAVIOUR_EXIT: '1' }); check('a failed behaviour suite fails the script', is(r, ['run.ts --aria', 'behaviour.test.ts'], false), r);
} finally { rmSync(dir, { recursive: true, force: true }); }
console.log(`failed: ${bad}`); process.exit(bad ? 1 : 0);
