// Checks the skill ak-luxury-finish with the shared rules of skills, and that the rules of the whole page (its end,
// the scroll on a phone, half screens, Arabic vowel marks) are still in it.
// Usage: node tooling/claude/project/skills/ak-luxury-finish/check.mjs
// It does not judge the advice; the trial runs do that.
import { readFileSync } from 'node:fs';
import { run } from '../ak/check.mjs';

/** Each rule: the words in SKILL.md that carry it, among them its line in the list of blockers. */
const RULES = {
  'a page ends with one action': ['every page ends with one named action and a way to reach', 'unless it is the one that ends the page', 'apart from the action at its end', 'does not end with one named action'],
  'no destination': ['ask once', 'clearly marked as open', 'as open, in both languages', 'nor the open destination that step 2 allows', 'name it in the hand over', 'Open destination: <'],
  'nothing invented at the end': ['Never an invented address, phone number or price'],
  'the phone page may grow by a missing end': ['not counting an end that was missing'],
  'the scroll on a phone': ['with motion on', 'scroll the whole page slowly at 390 px in both languages', 'runs through the fixed header or the logo', 'runs through the header or the logo'],
  'half screens': ['a half without content has a reason', 'no half screen is empty without a reason'],
  'Arabic vowel marks': ['that no mark touches the line above', 'a mark that touches the line above'],
};
/** Old words that pull against a rule above and must not come back. */
const GONE = ['longer than before.'];

run('ak-luxury-finish');
const text = readFileSync(new URL('SKILL.md', import.meta.url), 'utf8');
for (const old of GONE.filter((w) => text.includes(w))) {
  console.log(`FAILED ak-luxury-finish: an old rule is back, SKILL.md says again: ${old}`);
  process.exitCode = 1;
}
for (const [rule, words] of Object.entries(RULES)) {
  for (const word of words.filter((w) => !text.includes(w))) {
    console.log(`FAILED ak-luxury-finish: the rule "${rule}" is gone, SKILL.md no longer says: ${word}`);
    process.exitCode = 1;
  }
}
