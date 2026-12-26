// AK Default — the list of known findings must be empty in a release (2.0, T0.6). Usage: node gate-release.ts; exit code 1 when the version in source/ is a release and the list is not empty.
// A version is a release (or its candidate) when it has no suffix: 2.0.0 is one, 2.0.0-dev is not. RELEASE_STATUS cannot tell: a candidate is "pending" until the owner approves it, and it is exactly
// the candidate that must be clean.
import { readFileSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../source/tokens/release.ts';

export const releaseProblem = (version: string, known: number): string => (known && !version.includes('-') ? `${version} is a release version, but qa/known-findings.json still holds ${known} entries` : '');

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) { // the real paths: a call through a link must not do nothing
  const known = JSON.parse(readFileSync(join(import.meta.dirname, 'known-findings.json'), 'utf8')).length, problem = releaseProblem(VERSION, known);
  console.log(problem ? `RELEASE CHECK FAILED: ${problem}` : `RELEASE CHECK OK: version ${VERSION}, ${known} known finding(s)`);
  process.exit(problem ? 1 : 0);
}
