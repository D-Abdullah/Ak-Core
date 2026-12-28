/**
 * Removes what must not be in a log from free text, such as the message of an error. It is a net under the
 * rule "do not log personal data", not a replacement: it cannot know that a word is a name, or that a word
 * after "the password is" is one. In doubt it removes too much. Every repetition is bounded or cannot be
 * matched in two ways, so that no text makes it slow.
 */

/** Trace IDs and record IDs. They are kept: the reader searches for them. */
const ID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|(?<![0-9a-f])[0-9a-f]{32}(?![0-9a-f])';
const ONLY_AN_ID = new RegExp(`^(?:${ID})$`, 'i');

/** Marks that turn the direction of Arabic and English text. They stand invisibly around numbers. */
const MARKS = '\\u200e\\u200f\\u202a-\\u202e\\u2066-\\u2069';
const DIGIT = '[\\d٠-٩۰-۹]';
const SPACE = `[\\s${MARKS}]{0,20}`;

/** A quoted value, also with escaped quotes (JSON inside JSON). A text that was cut may lack its end. */
const QUOTED = `"(?:[^"\\\\]|\\\\[^])*"?|'(?:[^'\\\\]|\\\\[^])*'?|(?<slash>\\\\{1,8})(?<quote>["'])[^]*?(?:(?<!\\\\)\\k<slash>\\k<quote>|$)`;
/** A printed list or object. */
const GROUP = '[\\[{](?:[^\\[\\]{}]|[\\[{][^\\[\\]{}]*[\\]}]?)*[\\]}]?';
/** The rest of a value without quotes: up to a space, or a comma before a space. */
const PLAIN = '(?:(?:bearer|basic|digest)\\s{1,5})?(?:[^\\s,;،]|[,;،](?=\\S))+';
/** A position of a stack as it stands on a line of its own, `at name (file:line:column)`, to the end of it. */
const FRAME_BELOW = `\\s{0,20}(?<=\\n[ \\t]{0,20})at\\s[^\\n]{0,300}:\\d{1,7}:\\d{1,7}\\)?(?:[ \\t]\\{)?[ \\t\\r]*(?![^\\n])`;
/**
 * The lines that follow a value which goes on to them: where a line that is removed ends in `password:` or
 * `token =`, the value of that name stands on the next one and goes too. The position of a stack is not one.
 */
const MORE = `(?:(?<=[=:：>][ \\t\\r${MARKS}]{0,20}(?:[\\[{("'][ \\t\\r]{0,20})?)(?!${FRAME_BELOW})\\s{1,20}[^\\n]+)*`;
/**
 * A value of several words without quotes. After a colon it is the rest of the line, because nothing says where
 * a phrase ends. After `=` it ends at a comma, at the next `name=` or at an ID. The position of a stack on the
 * next line is not a value; on the same line, or in another form, the same words are one.
 */
const WORDS =
  `(?!${FRAME_BELOW})(?:(?<=[:：]${SPACE})[^\\n]+|` +
  `${PLAIN}(?:[ \\t]{1,20}(?![\\w.-]{1,40}=|${ID})(?:[^\\s,;،]|[,;،](?=\\S))+)*)${MORE}`;
/** What stands between a name and its value: `=`, `:`, `=>`, also after a closing quote, bracket or tag. */
const BETWEEN = `\\\\{0,8}["']?\\]?${SPACE}(?:[=:：]{1,3}>?|>)${SPACE}`;

/**
 * What may follow the short name `sess` and still name a session: `sess2`, `sess_key`, `sess.sig`, `sess[id]`.
 * A dot counts only before these words, so that `sess.js:10` stays a position.
 */
const SESS_MORE = '\\d{0,3}(?:[_-][A-Za-z\\d]{1,20}){0,3}(?:\\.(?:sig|id|key|data))?(?:\\[[\\w.-]{0,40}\\])?';
/** Names of secrets. They count anywhere in a longer name: `access_token`, `userPassword`, `X-Api-Key`. */
const CODE_NAMES = [
  '(?<![a-z])(?:otp|pin|cvv|cvc)(?![a-z])',
  '(?:verification|access|security|one-time|login|reset|confirmation)[-_ ]?code',
  'رمز\\s{1,5}(?:ال)?(?:مرور|دخول|تحقق|تأكيد|وصول|سري|أمان|امان)[ء-ي]{0,6}',
  'رقم\\s{1,5}(?:ال)?سري[ء-ي]{0,6}',
].join('|');
const SECRET_NAMES = [
  '(?:passw(?:or)?d|passphrase|passcode|pwd|secret|token|jwt|credential|(?:api|private|access|signing|encryption|auth|session)[-_ ]?key|sess(?:ion)?[-_ ]?id)[\\w-]{0,40}',
  // `session=`, `user_session=`, `session.sig=`, `sess:` and `connect.sid=`, but not `sessions=5` or `assess=`.
  `session(?:\\.sig)?(?![a-z])|(?<![a-z])sess(?![a-z])${SESS_MORE}|(?<![a-z])sid(?![a-z])`,
  '(?<![a-z])pass(?![a-z])',
  'كلم[ةه]\\s{1,5}(?:ال)?(?:مرور|سر)[ء-ي]{0,6}',
  'باسوو?رد|توكن|مفتاح',
  CODE_NAMES,
].join('|');

/** Keeps a value that is nothing but an ID; everything else becomes `…`. */
const unlessId = (open: string, value: string, close: string) => open + (ONLY_AN_ID.test(value) ? value : '…') + close;

type Rule = (text: string) => string;
function rule(pattern: string, flags: string, to: string): Rule {
  const compiled = new RegExp(pattern, flags);
  return (text) => text.replace(compiled, to);
}
const QUOTED_VALUE = new RegExp(`([:=]\\s{0,20})(${QUOTED})`, 'g');
/** The word or the number at the very end. */
const TAIL = /(?:\S{1,100}|[+\d٠-٩۰-۹][\d٠-٩۰-۹\s().-]{0,40})$/;

/**
 * In this order: the input that a JSON error quotes is whole only before the other rules change it, and then
 * what follows the name of a secret goes, whatever it looks like.
 */
const RULES: Rule[] = [
  rule('-----BEGIN [^-\\n]{0,40}PRIVATE KEY-----[^]*?(?:-----END [^-\\n]{0,40}-----|$)', 'gu', '[private key]'),
  // `Unexpected token 'J', "Jane Roe" is not valid JSON`. The input can hold quotes and lines of its own. When
  // the end of the message is missing, the rest of the line goes.
  rule(`(Unexpected token [^\\n]{1,12}?, (?:\\.{3})?\\\\{0,8}")(?:[^]{0,300}?(?="(?:\\.{3})? is not valid JSON)|[^\\n]*${MORE})`, 'gu', '$1…'),
  // The same without a token. These two are fixed texts for a value that was never JSON.
  rule('"(?!(?:undefined|\\[object Object\\])")[^"\\n]{0,300}"(?= is not valid JSON)', 'gu', '"…"'),
  // The user and password inside an address. A port, as in `http://web:4000/x@1`, is not a password.
  rule('://(?:[^\\s"\'/:@]{0,200}:(?!\\d{1,5}(?:/|$))[^\\s"\'<>]{0,300}|[^\\s"\'/:@]{1,200})@', 'gu', '://…@'),
  // These headers hold several values, so the whole line goes.
  rule(`((?:cookie|authorization)${BETWEEN})(?:${QUOTED}|${GROUP}|[^\\n]+${MORE})`, 'giu', '$1[secret]'),
  // The name of an error, as in `JsonWebTokenError: invalid signature`, is no secret: one word goes, not all.
  rule(`((?:${SECRET_NAMES})(?<!error|exception)${BETWEEN})(?:${QUOTED}|${GROUP}|${WORDS})`, 'giu', '$1[secret]'),
  rule(`((?:${SECRET_NAMES})(?<=error|exception)${BETWEEN})(?:${QUOTED}|${GROUP}|${PLAIN})`, 'giu', '$1[secret]'),
  // `dbPass`, `userPin` and `userSess`, which only the capital letter tells from `compass`, `spin` and `assess`.
  // All in capitals, `USERSESS` is told from `ASSESS` and `OBSESS` by the letters before it.
  rule(`((?:(?<=[a-z\\d])(?:Pass|Pin|Otp|Sess${SESS_MORE})|(?<=[A-Z])(?<![Ss]|OB)SESS${SESS_MORE})${BETWEEN})(?:${QUOTED}|${WORDS})`, 'gu', '$1[secret]'),
  rule(`((?:${CODE_NAMES})\\s{1,5}(?:(?:is|هو)\\s{1,5})?)${DIGIT}{3,8}`, 'giu', '$1[secret]'),
  rule('\\b(bearer|basic)\\s{1,20}[\\w.~+/=-]+', 'giu', '$1 [token]'),
  // Tokens that can be told by their shape: signed tokens (also cut ones) and the keys of known providers.
  rule('(?<![\\w-])eyJ[\\w-]{5,}(?:\\.[\\w-]*){0,4}', 'gu', '[token]'),
  rule('(?<![A-Za-z0-9])(?:(?:[spr]k|whsec|gh[opusr]|github_pat|glpat|xox[a-z]|shpat)[-_][\\w-]{12,}|npm_[A-Za-z0-9]{30,}|AKIA[A-Z0-9]{12,}|AIza[\\w-]{20,})', 'gu', '[token]'),
  // No slash on either side: the folder of a package, `name@1.2.3/dist/x.js`, is not an address.
  rule('[^\\s@"\'<>(),;:=/…]{1,64}@[^\\s@"\'<>(),;:/]{1,255}\\.(?:xn--[\\w-]{1,59}|\\p{L}{2,})', 'gu', '[email]'),
  // Query strings carry search words and tokens.
  rule('\\?[^\\s"\'#)?]*=[^\\s"\'#)]*', 'gu', '?…'),
  // Values that a database quotes back: `Key (email)=(x) already exists`, `Failing row contains (x, y)`.
  rule(`(Failing row contains )[^\\n]*${MORE}`, 'gu', '$1(…)'),
  (text) => text.replace(/(=\()([^]{0,1000}?)(\))(?= (?:already exists|is not present|is still referenced|conflicts))/g, (_, ...found: string[]) => unlessId(found[0]!, found[1]!, found[2]!)),
  (text) => text.replace(/(=\()((?:[^()]|\([^()]*\)?)*)(\)?)/g, (_, ...found: string[]) => unlessId(found[0]!, found[1]!, found[2]!)),
  // Any other quoted value after `:` or `=`, such as `invalid input: "x"` and the texts of a JSON body.
  (text) =>
    text.replace(QUOTED_VALUE, (_, before: string, value: string) => {
      const [, open = '', inner = '', close = ''] = /^(\\*["'])([^]*?)(\\*["']?)$/.exec(value) ?? [];
      return before + unlessId(open, inner, close);
    }),
];

/** Bank accounts, phone and card numbers, in Arabic and Latin digits. IDs and dates are read first and kept. */
const NUMBERS = new RegExp(
  [
    `(?<keep>${ID}|(?<!\\d)(?:19|20)\\d\\d-(?:0\\d|1[0-2])-(?:[0-2]\\d|3[01])(?![\\d-]))`,
    '(?<account>(?<![A-Za-z\\d])[A-Z]{2}\\d{2}(?: ?[A-Z\\d]{4}){2,7}(?: ?[A-Z\\d]{1,4})?(?![A-Za-z\\d]))',
    `(?<![\\w.-])[+＋]?${DIGIT}(?:[ ().\\-–\\u00a0\\u202f${MARKS}]{0,3}${DIGIT}){6,}(?![\\w-])`,
    // As part of a longer word a long number is still a number.
    `${DIGIT}{9,}`,
  ].join('|'),
  'gu',
);

function removeNumbers(text: string): string {
  return text.replace(NUMBERS, (match: string, ...rest: unknown[]) => {
    const { keep, account } = rest.at(-1) as { keep?: string; account?: string };
    // Words in capitals can look like an account, but they have few digits.
    return keep || (account && account.replace(/\D/g, '').length < 10) ? match : '[number]';
  });
}

/** `%40` and `\u0040` as the character that they stand for. */
function decode(text: string): string {
  return text
    .replace(/(?:%[0-9a-f]{2})+/gi, (run) => {
      try {
        return decodeURIComponent(run);
      } catch {
        return run.replace(/%([0-7][0-9a-f])/gi, (_, code: string) => String.fromCharCode(parseInt(code, 16)));
      }
    })
    .replace(/\\{1,8}(?:u([0-9a-f]{4})|x([0-9a-f]{2}))/gi, (_, long?: string, short?: string) => String.fromCharCode(parseInt((long ?? short)!, 16)));
}

/**
 * The text without secrets, addresses and long numbers, cut to `max` characters. `numbers: false` keeps long
 * numbers, for a field that holds an ID or a time.
 */
export function redact(text: string, max = 2000, { numbers = true } = {}): string {
  const clean = (part: string) => {
    const result = RULES.reduce((left, apply) => apply(left), part);
    return numbers ? removeNumbers(result) : result;
  };
  let part = text.slice(0, max * 2);
  // The cut can fall into an address or a number, which would then not be known as one.
  if (part.length < text.length) part = part.replace(TAIL, '');

  let decoded = part;
  // Encoded twice happens (an address inside an address); more often does not.
  for (let round = 0; round < 3; round += 1) decoded = decode(decoded);
  const cleaned = clean(decoded);
  // Without a finding the reader gets the spelling that was written.
  return (cleaned === decoded ? clean(part) : cleaned).slice(0, max);
}
