// Checks the skill ak-plan with the shared rules, that its reference files are there, linked and headed by their
// name, that the scripts they name are in a copied project, and that the two copies of its script are one script.
// Usage: node tooling/claude/project/skills/ak-plan/check.mjs
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const repo = new URL('../../../../../', import.meta.url);
// Paths of a copied project that the skill names.
MAY_BE_MISSING.add('scripts/docs/new.mjs').add('scripts/plan/check.mjs');

const SUBJECTS = [
  'project-charter', 'work-breakdown-structure', 'delivery-roadmap', 'dependency-management', 'estimation-and-sizing',
  'product-risk-register', 'risk-and-issue-management', 'progress-tracking', 'stakeholder-status-report',
];

const problems = (skill, files) => {
  const found = [];
  for (const name of SUBJECTS) {
    if (!skill.includes(`](references/${name}.md)`)) found.push(`not linked: references/${name}.md`);
    if (!files[name]?.startsWith(`# ${name}\n`)) found.push(`missing or without its heading: references/${name}.md`);
    else if (!files[name].slice(name.length + 3).trim()) found.push(`only a heading: references/${name}.md`);
  }
  for (const [name, text] of Object.entries(files)) {
    // A script of a copied project is kept under tooling/copy here; the run log is kept where it is named.
    for (const [script] of text.matchAll(/\b(scripts|tooling\/session)\/[\w./-]+\.mjs\b/g)) {
      const here = script.startsWith('scripts/') ? `tooling/copy/${script}` : script;
      if (!existsSync(new URL(here, repo))) found.push(`${name}: names a script that is not there: ${script}`);
    }
  }
  return found;
};

run('ak-plan');
const skill = read('SKILL.md');
const files = Object.fromEntries(readdirSync(new URL('references/', import.meta.url)).map((f) => [f.replace(/\.md$/, ''), read(`references/${f}`)]));
const found = problems(skill, files);
const broken = {
  'a subject not linked': [skill.replace('](references/delivery-roadmap.md)', ']'), files],
  'a subject without a file': [skill, { ...files, 'project-charter': undefined }],
  'a subject with only its heading': [skill, { ...files, 'delivery-roadmap': '# delivery-roadmap\n\n' }],
  'a script that is not there':[skill, { ...files, 'progress-tracking': `${files['progress-tracking']}\nnode scripts/plan/none.mjs\n` }],
};
for (const [label, [text, set]] of Object.entries(broken)) {
  const texts = Object.fromEntries(Object.entries(set).filter(([, t]) => t !== undefined));
  if (problems(text, texts).length <= found.length) found.push(`a broken skill passed (${label})`);
}
if (read('../../../../../.claude/skills/ak-plan/plan.mjs') !== read('plan.mjs')) found.push('the two copies of plan.mjs differ');
for (const p of found) console.log(`FAILED ak-plan: ${p}`);
if (found.length) process.exitCode = 1;
else console.log(`OK ak-plan: ${SUBJECTS.length} subjects are linked and written, ${Object.keys(broken).length} broken skills are refused`);
