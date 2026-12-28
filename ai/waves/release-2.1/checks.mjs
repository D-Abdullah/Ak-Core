// The checks of a release commit that need more than a shell line: the two approvals, the change list and the released names.
// release.sh puts the files of that commit, this one too, into one folder and runs this from there.
// Usage: node checks.mjs <folder> <design system version> <AK-Core version> [another DECISIONS.md]
// With a fourth value only the two approvals are checked, in that file: the record as main has it now.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const [dir, ds, core, other] = process.argv.slice(2);
const read = (name) => readFileSync(join(dir, name), 'utf8');
const load = (name) => import(pathToFileURL(join(dir, name)).href);
const literal = (text) => text.replaceAll('.', '\\.');
// A name or a version as a whole: 2.0.1 is not 2.0.10, and PD-90 is not PD-901.
const whole = (name) => new RegExp(`(?<![0-9A-Za-z.-])${literal(name)}(?![0-9A-Za-z-]|\\.[0-9])`);
const problems = [];

// ---- the approval of the design system, as its build reads it
const { approvalRecordProblems } = await load('check-approval.ts');
const { LAST_RELEASE: last, RELEASE_STATUS, VERSION } = await load('release.ts');
const record = other ? readFileSync(other, 'utf8') : read('DECISIONS.md');
if (VERSION !== ds || last.version !== ds) {
  problems.push(`the design system of that commit is ${VERSION} and its last approved release is ${last.version}, not ${ds}: the release commit of the design system is missing`);
} else {
  problems.push(...approvalRecordProblems(last, record));
  if (RELEASE_STATUS !== `APPROVED by the owner ${last.date} (${last.decision})`) problems.push(`the release status of the design system is "${RELEASE_STATUS}"`);
}

// ---- the approval of AK-Core: one row of ai/DECISIONS.md whose decision starts with one fixed sentence
const sentence = new RegExp(`^(\\*\\*)?The release of AK-Core ${literal(core)} is approved( \\((PD|CR)-\\d+\\))?\\.(\\*\\*)?( |$)`);
const rows = record.split('\n').filter((l) => /^\| PD-\d+ \| \d{4}-\d{2}-\d{2} \|/.test(l) && sentence.test(l.split('|')[3]?.trim() ?? ''));
const coreRow = rows.length === 1 ? rows[0].split('|').map((cell) => cell.trim()) : null;
const coreDate = coreRow ? coreRow[2] : null;
if (!coreDate) problems.push(`ai/DECISIONS.md must hold one row, not ${rows.length}, whose decision starts "The release of AK-Core ${core} is approved."`);

// ---- a later row that takes an approval back: it names the approval row or the release, and says so
const decisions = record.split('\n').filter((l) => /^\| PD-\d+ \|/.test(l)).map((l) => ({ id: l.split('|')[1].trim(), text: l.split('|').slice(3).join('|') }));
const takesBack = /\b(withdraw\w*|withdrew|revok\w*|revocation|rescind\w*|retract\w*|cancel\w*|taken back|takes back|not approved|no longer approved|not released|on hold)\b/i;
for (const [approval, release] of [[last.decision, `AK Default ${ds}`], [coreRow?.[1], `AK-Core ${core}`]]) {
  if (!approval) continue;
  const names = [whole(approval), whole(release)];
  for (const row of decisions) {
    if (Number(row.id.slice(3)) > Number(approval.slice(3)) && takesBack.test(row.text) && names.some((name) => name.test(row.text))) {
      problems.push(`ai/DECISIONS.md: the row ${row.id} withdraws an approval of ${release}, or reads as if it did`);
    }
  }
}

if (!other) {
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
}

for (const p of problems) console.error(p);
process.exitCode = problems.length ? 1 : 0;
