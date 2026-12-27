// Checks the skill ak-copy-ar-en: the shared rules of skills, and its page of Arabic samples.
// Usage: node tooling/claude/project/skills/ak-copy-ar-en/check.mjs
// It does not judge the Arabic; a reader of Arabic does that.
import { readFileSync } from 'node:fs';
import { run } from '../ak/check.mjs';

run('ak-copy-ar-en');

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const samples = read('faults.md');

/** What is wrong with a text of the samples page; an empty list means it passed. */
function faultsOfSamples(text) {
  const problems = [];
  // Product text uses Western digits.
  if (/[\u0660-\u0669\u06F0-\u06F9]/.test(text)) problems.push('a digit that is not a Western digit');
  // A missing plural form is how a number ends up glued to the singular noun.
  for (const form of ['zero', 'one', 'two', 'few', 'many', 'other']) {
    if (!text.includes(`| ${form} |`)) problems.push(`no row for the plural form "${form}"`);
  }
  return problems;
}

const problems = faultsOfSamples(samples);
if (samples !== read('../../../../../.claude/skills/ak-copy-ar-en/faults.md')) problems.push('the two copies of faults.md differ');
for (const broken of [samples.replace('3', '\u0663'), samples.replace('| two |', '| |')]) {
  if (!faultsOfSamples(broken).length) problems.push('a broken copy of faults.md passed');
}
for (const p of problems) console.log(`FAIL ak-copy-ar-en: ${p}`);
console.log(`${problems.length ? 'FAILED' : 'OK'} ak-copy-ar-en samples: ${problems.length} problem(s)`);
if (problems.length) process.exitCode = 1;
