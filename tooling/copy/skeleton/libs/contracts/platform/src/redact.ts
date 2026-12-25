/**
 * Removes what must not be in a log from free text, such as the message of an error. It is a net under the
 * rule "do not log personal data", not a replacement: it cannot know that a word is a name.
 */

/** IDs are kept: they are what the reader searches for, and they are made of the digits that are removed. */
const IDS = /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|\b[0-9a-f]{32}\b)/i;

const RULES: [RegExp, string][] = [
  // The user and password inside an address.
  [/:\/\/[^/\s:@"']+:[^/\s@"']+@/g, '://…@'],
  // No slash on either side: the folder of a package, `name@1.2.3/dist/x.js`, is not an address.
  [/[^\s@"'<>(),;:=/]+@[^\s@"'<>(),;/]+\.[a-z]{2,}/gi, '[email]'],
  [/eyJ[\w-]+\.[\w-]+\.[\w-]+/g, '[token]'],
  [/\b(bearer|basic)\s+[\w.~+/=-]+/gi, '$1 [token]'],
  [/\b(pass(?:word|wd)?|secret|token|api[-_]?key|authorization|cookie)(["']?\s*[=:]\s*)("[^"]*"|'[^']*'|[^\s,;&]+)/gi, '$1$2[secret]'],
  // Query strings carry search words and tokens.
  [/\?[^\s"'#)]*=[^\s"'#)]*/g, '?…'],
  // Values that a database quotes back: `Key (email)=(x)` and `invalid input ...: "x"`.
  [/=\([^)]*\)/g, '=(…)'],
  [/: "(?:[^"\\]|\\.)*"/g, ': "…"'],
  // Phone and card numbers.
  [/(?<![\w.-])\+?\d(?:[ ().-]?\d){6,}(?![\w-])/g, '[number]'],
];

/** The text without secrets, addresses and long numbers, cut to `max` characters. */
export function redact(text: string, max = 2000): string {
  return text
    .slice(0, max * 2)
    .split(IDS)
    .map((part, index) => (index % 2 ? part : RULES.reduce((result, [pattern, to]) => result.replace(pattern, to), part)))
    .join('')
    .slice(0, max);
}
