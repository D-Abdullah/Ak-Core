// Runs the shared skill check on ak-product-modules, then checks what the skill says about the design system and the
// starting application: every card it names is a folder, the kit holds what it lists, and the limits are those of the code.
// Usage: node tooling/claude/project/skills/ak-product-modules/check.mjs
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const repo = new URL('../../../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, repo), 'utf8');
const SKELETON = 'tooling/copy/skeleton/';
const PLATFORM = `${SKELETON}libs/kernel/backend/platform/src/`;

// Paths of a copied project that this repository keeps elsewhere, and a folder that the project makes.
const HERE = {
  'libs/kernel/backend/platform/src/runtime-settings.ts': `${PLATFORM}runtime-settings.ts`,
  'libs/ui': 'tooling/copy/tree/libs/ui',
};
for (const path of Object.keys(HERE)) MAY_BE_MISSING.add(path);
MAY_BE_MISSING.add('apps/admin');

run('ak-product-modules');
const text = read('tooling/claude/project/skills/ak-product-modules/SKILL.md');
const found = [];
for (const path of Object.values(HERE)) if (!existsSync(new URL(path, repo))) found.push(`gone: ${path}`);

// A backticked word that starts with a capital and has a small letter is a card.
const cards = [...new Set([...text.matchAll(/`([A-Z][a-z][A-Za-z]*)`/g)].map((match) => match[1]))].filter((word) => !['Content'].includes(word));
for (const card of cards) if (!existsSync(new URL(`design/ak-default/components/${card}`, repo))) found.push(`no such card: ${card}`);

const kit = readdirSync(new URL('design/ak-default/platforms/angular/src/lib', repo))
  .filter((name) => name.startsWith('ak-')).map((name) => name.slice(3, -3)).sort().join();
if (kit !== 'button,choice,dialog,tabs,text-field,toast') found.push(`the Angular kit changed: ${kit}`);

const manifests = ['apps/api', 'apps/worker', 'apps/web', 'libs/domain/ping', 'libs/kernel/backend/platform']
  .map((folder) => read(`${SKELETON}${folder}/package.json`)).join() + read(`${SKELETON}package.json`);
const compose = read(`${SKELETON}infra/docker/compose.local.yml`);
const facts = {
  'the body limit is 16 kB': /^const BODY_LIMIT = '16kb';$/m.test(read(`${PLATFORM}http.ts`)),
  'no package reads multipart, stores objects, sends mail or pushes': !/"(multer|busboy|@aws-sdk\/client-s3|minio|nodemailer|socket\.io)"/.test(manifests),
  'the web server refuses frames': /^\s*X-Frame-Options DENY$/m.test(read(`${SKELETON}infra/caddy/Caddyfile.local`)),
  'the log keeps three files of 10 MB': /max-size: "10m"\n\s*max-file: "3"/.test(compose),
  'a statement of the application ends after 5 seconds': /^const TIMEOUT_MS = 5000;$/m.test(read(`${PLATFORM}database.ts`)),
  'a setting is a switch or a whole number': /^export type SettingDefinition = SwitchDefinition \| IntegerDefinition;$/m.test(read(`${PLATFORM}runtime-settings.ts`)),
  'the history refuses TRUNCATE': /BEFORE TRUNCATE ON setting_changes/.test(read(`${PLATFORM}runtime-settings.ts`)),
  'there is no admin application': !existsSync(new URL(`${SKELETON}apps/admin`, repo)),
};
for (const [fact, holds] of Object.entries(facts)) if (!holds) found.push(`no longer true: ${fact}`);

const MUST_SAY = ['AK-Core has no finished module for any of these', 'to be confirmed by a professional', 'The log is not this record', 'no full protection', 'two reviewers'];
for (const words of MUST_SAY) if (!text.includes(words)) found.push(`the skill no longer says: ${words}`);

for (const problem of found) console.log(`FAILED ak-product-modules: ${problem}`);
if (found.length) process.exitCode = 1;
else console.log(`OK ak-product-modules: ${cards.length} cards exist, ${Object.keys(facts).length} facts of the skeleton hold`);
