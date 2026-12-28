// Checks the skill independent-ds-qa with the shared rules of skills, and that the script, the options of the QA runner
// and the words it names are still there.
// Usage: node tooling/claude/project/skills/independent-ds-qa/check.mjs
// It does not judge the method; the audits do that.
import { readFileSync } from 'node:fs';
import { run } from '../ak/check.mjs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

/** What is wrong with this text of the skill, given this text of the QA runner. */
export function faults(skill, runner) {
  const found = [];
  for (const words of ['tooling/validators/ds-qa-round.sh', 'PASS or FAIL with the path of its evidence', 'Never make it green by taking a new baseline', 'The reviewer is never the writer']) {
    if (!skill.includes(words)) found.push(`it no longer says: ${words}`);
  }
  for (const option of ['--only', '--visual', '--compare', '--aria', '--update']) {
    if (!skill.includes(option)) found.push(`it no longer names the option ${option}`);
    if (!runner.includes(option)) found.push(`the QA runner has no option ${option}`);
  }
  if (!runner.includes("rule: 'visual-change'") || !skill.includes('`visual-change`')) found.push('the finding of a changed picture has another name in the runner');
  return found;
}

run('independent-ds-qa');
const skill = read('SKILL.md');
const runner = read('../../../../../design/ak-default/qa/run.ts');
const found = faults(skill, runner);
// The check must be able to turn red.
const broken = {
  'no round script': faults(skill.replaceAll('ds-qa-round.sh', 'build.sh'), runner),
  'another finding name in the runner': faults(skill, runner.replaceAll("rule: 'visual-change'", "rule: 'picture-change'")),
  'no rule about a new baseline': faults(skill.replace('Never make it green', 'Make it green'), runner),
};
for (const [label, list] of Object.entries(broken)) if (list.length <= found.length) found.push(`a broken text passed (${label})`);
for (const fault of found) console.log(`FAILED independent-ds-qa: ${fault}`);
if (found.length) process.exitCode = 1;
