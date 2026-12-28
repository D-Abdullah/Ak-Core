// Runs the shared skill check on ak-default-design-system, and checks that what the skill says about a copied project is
// still so in the sources of the copy. The shared rules are in ../ak/check.mjs.
// Usage: node tooling/claude/project/skills/ak-default-design-system/check.mjs
import { existsSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const repo = new URL('../../../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, repo), 'utf8');
const found = [];

// Folders and files of a copied project.
for (const path of ['design/claude-design/', '.scratch/_tmp/', 'ai/CHANGES-FROM-AK-CORE.md', 'design/approved/']) MAY_BE_MISSING.add(path);
// A file in the home of the user.
MAY_BE_MISSING.add('${XDG_CONFIG_HOME:-$HOME/.config}/ak-default/path');

run('ak-default-design-system');
const skill = read('.claude/skills/ak-default-design-system/SKILL.md');
for (const words of ['that folder wins: its pages are built with that version', 'a repository wins over global files', 'holds another version, say so in one line',
  '1. `$AK_DEFAULT_DS_DIR` if set.\n2. Else the first line of']) {
  if (!skill.includes(words)) found.push(`the skill no longer says: ${words}`);
}
for (const path of ['tooling/copy/tree/design/approved/README.md', 'tooling/copy/tree/design/claude-design/Web/README.md',
  'tooling/copy/tree/design/claude-design/APP/README.md', 'tooling/copy/tree/design/claude-design/Admin/README.md',
  'tooling/copy/edition/files/ai/CHANGES-FROM-AK-CORE.md.tpl', 'design/ak-default/exports/prompt-digest.txt',
  'design/ak-default/exports/fonts/font-face.css', 'design/ak-default/exports/ak-components.css',
  'design/ak-default/exports/icons/icons.json', 'design/ak-default/source/tokens/theme.ts', 'design/ak-default/source/checks.ts',
  'design/ak-default/foundations/01-brand-layer.md', 'design/ak-default/foundations/09-sample-data.md',
  'design/ak-default/foundations/10-content-glossary.md', 'design/ak-default/governance/governance.md']) {
  if (!existsSync(new URL(path, repo))) found.push(`gone: ${path}`);
}

for (const p of found) console.log(`FAILED ak-default-design-system: ${p}`);
if (found.length) process.exitCode = 1;
