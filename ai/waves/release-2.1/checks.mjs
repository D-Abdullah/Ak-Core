// The checks of a release commit that need more than a shell line: the two approvals, the change list and the released names.
// release.sh puts the files of that commit, this one too, into one folder and runs this from there.
// Usage: node checks.mjs <folder> <design system version> <AK-Core version>
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const [dir, ds, core] = process.argv.slice(2);
const read = (name) => readFileSync(join(dir, name), 'utf8');
const load = (name) => import(pathToFileURL(join(dir, name)).href);
const literal = (text) => text.replaceAll('.', '\\.');
// A name or a version as a whole: 2.0.1 is not 2.0.10, and PD-90 is not PD-901.
const whole = (name) => new RegExp(`(?<![0-9A-Za-z.-])${literal(name)}(?![0-9A-Za-z-]|\\.[0-9])`);
const problems = [];

// ---- the approval rows of ai/DECISIONS.md: the decision starts with one fixed sentence. The newest row of each line counts (the highest
// number); older ones stay as history
const record = read('DECISIONS.md');
const number = (row) => Number(row.id.slice(3));
const decisions = record.split('\n').filter((l) => /^\| PD-\d+ \|/.test(l)).map((line) => {
  const cells = line.split('|').map((cell) => cell.trim());
  return { line, id: cells[1], date: cells[2], decision: cells[3] ?? '', text: line.split('|').slice(3).join('|') };
});
const approvals = (sentence) => decisions.filter((row) => /^\d{4}-\d{2}-\d{2}$/.test(row.date) && sentence.test(row.decision)).sort((a, b) => number(a) - number(b));
const dsRows = approvals(new RegExp(`^(\\*\\*)?The release of AK Default ${literal(ds)} is approved( \\(([A-Z]\\d+(\\.\\d+)*|(PD|CR)-\\d+)\\))?\\.(\\*\\*)?( |$)`));
const coreRows = approvals(new RegExp(`^(\\*\\*)?The release of AK-Core ${literal(core)} is approved( \\((PD|CR)-\\d+\\))?\\.(\\*\\*)?( |$)`));

// ---- the approval of the design system, as its build reads it; release.ts names the newest row
const { approvalRecordProblems } = await load('check-approval.ts');
const { LAST_RELEASE: last, RELEASE_STATUS, VERSION } = await load('release.ts');
if (VERSION !== ds || last.version !== ds) {
  problems.push(`the design system of that commit is ${VERSION} and its last approved release is ${last.version}, not ${ds}: the release commit of the design system is missing`);
} else {
  problems.push(...approvalRecordProblems(last, record));
  const newest = dsRows.at(-1);
  if (newest && newest.id !== last.decision) problems.push(`the newest approval of AK Default ${ds} is ${newest.id}, but release.ts names ${last.decision}: LAST_RELEASE and RELEASE_STATUS go after the newest row`);
  if (RELEASE_STATUS !== `APPROVED by the owner ${last.date} (${last.decision})`) problems.push(`the release status of the design system is "${RELEASE_STATUS}"`);
}

// ---- the approval of AK-Core
const coreRow = coreRows.at(-1);
const coreDate = coreRow?.date;
if (!coreDate) problems.push(`ai/DECISIONS.md must hold a row whose decision starts "The release of AK-Core ${core} is approved."`);

// ---- the rows after an approval. One that names it with a clear word takes it back and stops the check; every other one, with or without a name, is
// printed for a reader, who sees what no list of words can
// "take back" also with one word between, as in "takes PD-901 back".
const takesBack = /\b(withdraw\w*|withdrew|revok\w*|revocation\w*|rescind\w*|resciss\w*|retract\w*|(take|takes|taken|taking|took)( \S+)? back)\b/i;
const counting = [dsRows.at(-1), coreRows.at(-1)];
const toRead = new Set();
for (const [rows, release] of [[dsRows, `AK Default ${ds}`], [coreRows, `AK-Core ${core}`]]) {
  const newest = rows.at(-1);
  if (!newest) continue;
  const names = [release, ...rows.map((row) => row.id)].map(whole);
  for (const row of decisions) {
    if (counting.includes(row) || number(row) <= number(newest)) continue;
    if (names.some((name) => name.test(row.text)) && takesBack.test(row.text)) problems.push(`ai/DECISIONS.md: the row ${row.id} withdraws an approval of ${release}, or reads as if it did`);
    else toRead.add(row.line);
  }
}
if (toRead.size) {
  console.log('read these rows, they came after an approval of this release');
  for (const line of toRead) console.log(line);
}

// ---- the change list: one heading for this version, with the day of the approval row, and it names the design system
const changes = read('CHANGELOG.md').split('\n');
const at = changes.flatMap((line, i) => (line.startsWith(`## [${core}]`) ? [i] : []));
if (at.length !== 1) {
  problems.push(`CHANGELOG.md must hold one heading that starts "## [${core}]", not ${at.length}`);
} else {
  const heading = changes[at[0]];
  if (coreDate && heading !== `## [${core}] — ${coreDate}` && !heading.startsWith(`## [${core}] — ${coreDate} `)) {
    problems.push(`the heading of ${core} in CHANGELOG.md must carry the date of its approval row, ${coreDate}: it is "${heading}"`);
  }
  const rest = changes.slice(at[0] + 1);
  const end = rest.findIndex((line) => line.startsWith('## ['));
  const section = rest.slice(0, end < 0 ? rest.length : end).join('\n');
  if (!whole(`AK Default ${ds}`).test(section)) problems.push(`the section of ${core} in CHANGELOG.md does not name "AK Default ${ds}"`);
}

// ---- what is called released, against the built files: the build does not see a component left pending or a new token that is missing
const released = JSON.parse(read('check-released.json'));
const table = read('inventory.md').split('\n').filter((l) => /^\| [A-Z][A-Za-z0-9]* \| (?!Status)/.test(l)).map((l) => l.split('|').map((cell) => cell.trim()));
const components = table.map((r) => r[1]);
const tokens = [...new Set([...read('tokens.css').matchAll(/^\s*(--[a-z0-9-]+)\s*:/gm)].map((m) => m[1]))];
const gap = (built, listed) => [...built.filter((n) => !listed.includes(n)), ...listed.filter((n, i) => !built.includes(n) || listed.indexOf(n) !== i)].slice(0, 5).join(', ');
const waiting = table.filter((r) => r[2] !== `APPROVED (${ds})`).map((r) => r[1]);
if (!components.length || !tokens.length) problems.push(`no names were read: ${components.length} components, ${tokens.length} tokens`);
if (released.version !== ds) problems.push(`check-released.json is of version ${released.version}, not ${ds}`);
if (gap(components, released.components)) problems.push(`components differ between the built inventory and check-released.json: ${gap(components, released.components)}`);
if (gap(tokens, released.tokens)) problems.push(`tokens differ between tokens.css and check-released.json: ${gap(tokens, released.tokens)}`);
if (waiting.length) problems.push(`not APPROVED (${ds}) in the built inventory: ${waiting.length}, first ${waiting[0]}`);
if (!problems.length) console.log(`released names: ${components.length} components and ${tokens.length} tokens`);

for (const p of problems) console.error(p);
process.exitCode = problems.length ? 1 : 0;
