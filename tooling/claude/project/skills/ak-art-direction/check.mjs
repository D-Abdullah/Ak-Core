// Checks the skill ak-art-direction with the shared rules of skills, and that the rules of the pictures and of the
// end of a page are still in it.
// Usage: node tooling/claude/project/skills/ak-art-direction/check.mjs
// It does not judge the advice; the trial runs do that.
import { readFileSync } from 'node:fs';
import { run } from '../ak/check.mjs';

const SKILL = 'SKILL.md';
const PICTURES = 'references/picture-direction.md';
/** Each rule: the file, and the words that carry it. */
const RULES = {
  'the views are listed before building': [PICTURES, ['Before anything is built, the list holds the views the page needs', 'the whole thing the page offers', 'where its size shows', 'in use or being made', 'one detail', '| View |', 'only with its reason']],
  'no view twice': [PICTURES, ['No two places on a page show the same view', 'another crop, colour or small turn of one shot is still that view']],
  'no view twice, where the pages are planned': [SKILL, ['list of views is written before anything is built', 'no two places on a page show the same view']],
  'live scenes are planned too': [SKILL, ['live product scenes or a film']],
  'each picture at its largest size': [PICTURES, ['at the largest size at which any screen width shows it', 'a row without it is not done']],
  'a weak picture is not shipped': [PICTURES, ['is not shipped', 'take a free-licence photograph', 'else leave the place out']],
  'a page ends with one action': [SKILL, ['every page ends with one named action and a way to reach', 'End of the page: <']],
  'no destination': [SKILL, ['ask once', 'clearly marked as open', 'as open, in both languages', 'the hand over names it']],
  'nothing invented at the end': [SKILL, ['Never an invented address, phone number or price']],
  'the open mark never reaches a visitor': [SKILL, ['the owner sees it, a visitor never', 'a real way replaces it, or the whole block goes']],
  'the default AI look': [SKILL, ['That is the default AI look', 'needs a reason from step 1 or 2, else change it']],
  'the main action leads': [SKILL, ['It looks switched off', 'the buttons of one page have different shapes']],
  'Arabic marks after each change': [SKILL, ['again after each change of that headline']],
};

run('ak-art-direction');
for (const [rule, [file, words]] of Object.entries(RULES)) {
  const text = readFileSync(new URL(file, import.meta.url), 'utf8');
  for (const word of words.filter((w) => !text.includes(w))) {
    console.log(`FAILED ak-art-direction: the rule "${rule}" is gone, ${file} no longer says: ${word}`);
    process.exitCode = 1;
  }
}
