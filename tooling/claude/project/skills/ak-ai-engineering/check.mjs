// Runs the shared skill check on ak-ai-engineering. The skill says that a copy has no AI feature and no model SDK;
// this check fails when that is no longer true. The shared rules are in ../ak/check.mjs.
// Usage: node tooling/claude/project/skills/ak-ai-engineering/check.mjs
import { readdirSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const skeleton = new URL('../../../../copy/skeleton/', import.meta.url);
MAY_BE_MISSING.add('apps/README.md'); // the copy gets it from the skeleton, checked below

run('ak-ai-engineering');
const found = [];
if (!/switches and settings/i.test(readFileSync(new URL('apps/README.md', skeleton), 'utf8'))) found.push('apps/README.md of the skeleton no longer speaks of switches and settings');
for (const name of readdirSync(skeleton, { recursive: true })) {
  if (!name.endsWith('package.json') || name.includes('node_modules')) continue;
  if (/"(@anthropic-ai\/|openai"|@google\/genai|ai"|langchain)/.test(readFileSync(new URL(name, skeleton), 'utf8'))) found.push(`a model SDK is in ${name} now`);
}
for (const p of found) console.log(`FAILED ak-ai-engineering: ${p}`);
if (found.length) process.exitCode = 1;
else console.log('OK ak-ai-engineering: no package.json of the skeleton names @anthropic-ai/*, openai, @google/genai, ai or langchain*; other SDKs are not looked for');
