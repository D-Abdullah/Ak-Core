// AK Default — `npm run qa [-- <options of run.ts>]`: the card runner gets the options, then the behaviour suite runs, only after a run without findings.
// npm adds the options at the end of a script line, so a line with two commands gave them to the second one (1.0.1, RC101-R2-07).
import { spawnSync } from 'node:child_process';

for (const args of [['run.ts', '--aria', ...process.argv.slice(2)], ['behaviour.test.ts']]) {
  const { status } = spawnSync(process.execPath, args, { cwd: import.meta.dirname, stdio: 'inherit' });
  if (status !== 0) process.exit(status ?? 1); // null: ended by a signal
}
