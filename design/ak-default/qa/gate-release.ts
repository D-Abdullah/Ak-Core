// AK Default — in a release the list of known findings is empty and every declared signature moment is built. Usage: node gate-release.ts; exit code 1
// when the version in source/ is a release and one of the two is not so. It does not look at the pages: the build compares each moment with them.
// A version is a release (or its candidate) when it has no suffix: 2.0.0 is one, 2.0.0-dev is not. RELEASE_STATUS cannot tell: a candidate is "pending" until the owner approves it, and it is exactly
// the candidate that must be clean.
import { readFileSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../source/tokens/release.ts';
import { SIGNATURE_MOMENTS } from '../source/tokens/motion.ts';

/** What stops a release, or nothing. A version with a suffix is in the making and may have both. */
export function releaseProblem(version: string, known: number, unbuilt: string[] = []): string {
  if (version.includes('-')) return '';
  return [known ? `${version} is a release version, but qa/known-findings.json still holds ${known} entries` : '',
    unbuilt.length ? `${version} is a release version, but these signature moments are declared and not built: ${unbuilt.join(', ')}` : ''].filter(Boolean).join('; ');
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) { // the real paths: a call through a link must not do nothing
  const known = JSON.parse(readFileSync(join(import.meta.dirname, 'known-findings.json'), 'utf8')).length, problem = releaseProblem(VERSION, known, SIGNATURE_MOMENTS.filter((s) => !s.built).map((s) => s.id));
  console.log(problem ? `RELEASE CHECK FAILED: ${problem}` : `RELEASE CHECK OK: version ${VERSION}, ${known} known finding(s)`);
  process.exit(problem ? 1 : 0);
}
