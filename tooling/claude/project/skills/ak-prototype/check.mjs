// Runs the shared skill check on ak-prototype, and checks the starter page: both copies are one file, every
// file it loads exists in the design system, and it asks no other server. The shared rules are in ../ak/check.mjs.
// Usage: node tooling/claude/project/skills/ak-prototype/check.mjs
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

// Made by the person who follows the skill, and the address that the viewer prints.
MAY_BE_MISSING.add('design/ak-default/qa/results/prototype').add('http://127.0.0.1:4173/');

const repo = new URL('../../../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, repo), 'utf8');
const problems = (page) => {
  const found = [];
  if (/(?:src|href)="(?:https?:)?\/\//.test(page)) found.push('the starter page asks another server');
  const links = [...page.matchAll(/<link rel="stylesheet" href="\/([^"]+)"/g)].map((m) => m[1]);
  if (!links.length) found.push('the starter page loads no style of the design system');
  for (const l of links) if (!existsSync(fileURLToPath(new URL(`design/ak-default/${l}`, repo)))) found.push(`the starter page loads a missing file: ${l}`);
  if (!page.includes('dir="rtl"') || !page.includes('data-en=')) found.push('the starter page does not hold both languages');
  return found;
};

run('ak-prototype');
const page = read('tooling/claude/project/skills/ak-prototype/page.html');
const found = problems(page);
if (page !== read('.claude/skills/ak-prototype/page.html')) found.push('the two copies of page.html differ');
if (!problems(page.replace('/tokens.css', 'https://example.com/a.css')).length) found.push('a broken starter page passed');
for (const p of found) console.log(`FAILED ak-prototype: ${p}`);
if (found.length) process.exitCode = 1;
else console.log('OK ak-prototype: the starter page passed, a broken one is refused');
