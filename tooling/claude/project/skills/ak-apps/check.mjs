// Runs the shared skill check on ak-apps. The skill says what AK-Core has and has not for a phone or desktop
// application; this check fails when that is no longer true. The shared rules are in ../ak/check.mjs.
// Usage: node tooling/claude/project/skills/ak-apps/check.mjs
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const repo = new URL('../../../../../', import.meta.url);
const has = (path) => existsSync(new URL(path, repo));
const read = (path) => readFileSync(new URL(path, repo), 'utf8');

// Folders of a copied project, addresses and package names: not paths of this repository.
for (const word of ['apps/mobile/', 'libs/ui-native/', 'libs/contracts/', 'src/app/', 'app://', 'file://', '@electron/fuses']) MAY_BE_MISSING.add(word);

run('ak-apps');
const found = [];
for (const folder of ['tooling/copy/tree/apps/mobile', 'tooling/copy/tree/libs/ui-native']) {
  if (readdirSync(new URL(folder, repo)).join() !== 'README.md') found.push(`${folder} holds more than a README now`);
}
if (has('tooling/copy/skeleton/apps/mobile') || has('tooling/copy/tree/apps/desktop')) found.push('a copy now has an app project');
const kit = read('design/ak-default/platforms/expo/src/index.ts');
// The whole list of exports: a part that is added or removed changes what the skill may say.
const EXPORTS = ['AkBrand', 'AkButton', 'AkCheckbox', 'AkSwitch', 'AkTextField', 'AkTheme', 'AkThemeProvider', 'controlBorderWidth', 'textStyle', 'useAkTheme'];
const names = [...kit.matchAll(/export\s*\{([^}]*)\}/g)].flatMap((m) => m[1].split(',')).map((n) => n.trim().replace(/^type\s+/, '')).filter(Boolean).sort();
if (names.join() !== EXPORTS.join() || /export\s*(\*|default|const|let|var|(async\s+)?function|class|enum|interface|type\s+\w)/.test(kit)) found.push(`the Expo kit exports other things: ${names.join(', ')}`);
for (const card of ['TabBar', 'BottomSheet', 'ActionSheet', 'SafeAreaScaffold', 'PermissionPriming', 'TemplateAppHome', 'TemplateAppStates']) {
  if (!has(`design/ak-default/components/${card}/preview.html`)) found.push(`no preview of the card ${card}`);
}
for (const file of ['design/ak-default/exports/expo/theme.ts', 'design/ak-default/exports/fonts/app/IBMPlexSansArabic-Regular.ttf']) if (!has(file)) found.push(`missing: ${file}`);
if (!read('design/ak-default/platforms/expo/package.json').includes('"react-native": "0.88.1"')) found.push('the kit pins another React Native; the skill compares with 0.88.1');
for (const p of found) console.log(`FAILED ak-apps: ${p}`);
if (found.length) process.exitCode = 1;
else console.log('OK ak-apps: what it says about AK-Core still holds');
