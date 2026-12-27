// Finds what a plan or a draft still leaves undecided: questions without an answer, "TBD" and the like. It reads
// the whole text and does not ask what kind of plan it is. It cannot tell whether an answer is right.
// The project copy and the ak-plan skill are delivered apart, so the block below stands word for word in both this
// file and plan.mjs of the skill; the test of the draft command fails when they differ.

// Shared rules: start
/** Words that mean "not decided yet", anywhere in the text. */
const UNDECIDED = /(?<![a-z0-9])(?:T\.?B\.?[DCA]|to\s+be\s+(?:decided|confirmed|defined|determined|agreed|clarified|discussed)|not\s+(?:yet\s+)?decided|(?:is|are|still)\s+undecided)(?![a-z0-9])|(?<![a-z0-9])open\s+(?:question|point)s?[*_]*\s*(?::|[–—]|\s-\s)(?![\s*_]*none\b)/i;
/** Markers that are written in capitals; "todo list" is an ordinary word. */
const MARKER = /(?<![A-Za-z0-9])(?:TODO|FIXME)(?![A-Za-z0-9])|\?{3,}/;
/** What stands in an answer cell when there is no answer. */
const NO_ANSWER = /^(?:[^\p{L}\p{N}✓✔✅]*|(?:still |currently )?open(?: question| point)?(?:\s*[(,;:–—].*|\s+-.*)?|later|unknown|unclear|undecided|not sure.*|not (?:yet )?(?:answered|known|clear|decided)(?: yet)?|n\/?a|idk|pending(?:\s*[(,;:–—].*)?|unanswered|unresolved|no (?:answer|decision)(?: yet)?|waiting.*|needs? (?:an? )?(?:answer|decision).*|ask (?:the )?(?:owner|client).*|(?:in|under) discussion|.*\?)$/iu;
const OPEN_LINE = /^[\s>]*(?:(?:[-*+]|\d+[.)])\s*(?:\[[ x]\]\s*)?[*_]*open[*_]*\s*:(?!\s*none\b)|[*_]*open[*_]*\s*:.*\?)/im;
const OPEN_TITLE = /^(?:open|unresolved|unanswered|outstanding) (?:questions?|points?|decisions?|issues?)(?:$|\s*[(:–-]|\s+(?:for|to|from|about|on)\b)|^(?:still open|open|undecided|to decide)$/i;
const QUESTION_TITLE = /^questions?(?:$|\s+(?:and|&)\s+answers?$|\s+(?:for|to|from)\b)/i;
const QUESTION_ID = /^(?:Q|Question)\s*[-.#]?\s*\d+[.:]?$/i;
const QUESTION_LINE = /^[\s>#]*(?:[-*+]\s|\d+[.)]\s)?[\s*_[]*(?:Q|Question)\s*[-.#]?\s*\d+(?![a-z0-9])/i;
const ANSWER_COLUMN = /answer|reply|decided|decision|status|state/i;

/** Text without its decoration, so that a bold or quoted "open" is still "open". */
const plainWords = (s) => s.replace(/<[^>]*>|&nbsp;/g, '').replace(/^[\s*_~`"'([]+|[\s*_~`"')\].!]+$/g, '');
const cellsOf = (row) => row.trim().replace(/`[^`]*`/g, (code) => code.replaceAll('|', '/')).replaceAll('\\|', '/')
  .replace(/^\|/, '').replace(/\|$/, '').split('|').map(plainWords);
const unanswered = (cell) => NO_ANSWER.test(cell) || UNDECIDED.test(cell);

/** Line numbers inside code blocks. A block that never ends is text, or it would hide all that follows it. */
function codeLines(lines) {
  const code = new Set();
  for (let i = 0; i < lines.length; i++) {
    const fence = /^\s*(`{3,}|~{3,})[^`]*$/.exec(lines[i])?.[1];
    const end = fence ? lines.findIndex((l, n) => n > i && l.trim().startsWith(fence) && /^(`+|~+)$/.test(l.trim())) : -1;
    if (end > 0) for (; i < end; i++) code.add(i);
    if (end > 0) code.add(end);
  }
  return code;
}

/** The title and level of a heading line: with "#", underlined, or a bold line, which counts as the lowest level. */
function headingOf(line, next) {
  const m = /^\s{0,3}(#{1,6})\s+(.*)$/.exec(line) ?? /^\s*()((?:\*\*|__).+(?:\*\*|__):?)\s*$/.exec(line);
  const underlined = !m && line.trim() && !line.includes('|') && /^\s{0,3}(?:=+|-{2,})\s*$/.test(next ?? '');
  if (!m && !underlined) return null;
  const title = plainWords(m ? m[2] : line).replace(/^[\d.)\s]+|[\s*_:#]+$/g, '');
  const kind = OPEN_TITLE.test(title) ? 'open' : QUESTION_TITLE.test(title) ? 'questions' : null;
  if (underlined && !kind) return null;
  return { title, kind, level: m ? m[1].length || 7 : /=/.test(next) ? 1 : 2 };
}

/** The words that answer a question on its own line, after the question mark. */
const restOf = (line) => plainWords(line.slice(line.lastIndexOf('?') + 1)).replace(/^[\W_]*(?:answer|a)?\s*[:–—-]\s*/i, '');

/** Every open question and undecided word of the text; an empty list means that nothing is open. */
export function openPoints(text) {
  const lines = text.normalize('NFKC').replace(/\r\n?/g, '\n').replace(/[\u00ad\u200b-\u200d\u2060\ufeff]/g, '').split('\n');
  const code = codeLines(lines);
  const found = [];
  // Backticked text is a name or a command, not a gap.
  const whole = lines.map((l, i) => (code.has(i) ? '' : l.replace(/`[^`]*`/g, ''))).join('\n');
  const gap = UNDECIDED.exec(whole) ?? MARKER.exec(whole);
  if (gap) found.push(`open point in the text: "${gap[0].replace(/\s+/g, ' ')}"`);
  if (OPEN_LINE.test(whole)) found.push('open question: a line starts with "- open:"');

  const parts = [];
  let part = null;
  let columns = null;
  let inTable = false;
  for (const [i, line] of lines.entries()) {
    const heading = code.has(i) ? null : headingOf(line, lines[i + 1]);
    if (heading?.kind) parts.push(part = { ...heading, lines: [] });
    else if (heading && part && heading.level <= part.level) part = null;
    else part?.lines.push(line);

    const questions = part?.kind === 'questions';
    const cells = cellsOf(line);
    const id = QUESTION_ID.test(cells[0]) ? 0 : /^\d*$/.test(cells[0]) && QUESTION_ID.test(cells[1] ?? '') ? 1 : -1;
    if (!line.includes('|') || !(questions || id >= 0 || line.trim().startsWith('|') || inTable)) {
      inTable = false;
      columns = null;
      // A question belongs in the table; elsewhere it counts as answered only when an answer follows it.
      if (!code.has(i) && line.includes('?') && (questions || QUESTION_LINE.test(line)) && unanswered(restOf(line))) {
        found.push(`open question outside the table of ## Questions: "${line.trim()}"`);
      }
      continue;
    }
    if (/^[\s|:-]+$/.test(line) && line.includes('-') && inTable) continue;
    const first = !inTable;
    inTable = true;
    if (first && id < 0 && (!questions || /^id$/i.test(cells[0]))) { columns = cells; continue; }
    if (questions && id !== 0) { found.push(`## Questions has a row that is no complete question: "${line.trim()}"`); continue; }
    const asks = columns?.some((c) => /^(?:open )?questions?$/i.test(c)) ?? false;
    // Outside "## Questions" a row such as "| Q1 | 20 |" counts a quarter; a question has words.
    const asked = questions || asks || (id >= 0 && cells.some((c) => c.endsWith('?') || c.split(/\s+/).length > 2));
    if (!asked) continue;
    const answers = (columns ?? []).flatMap((c, n) => (ANSWER_COLUMN.test(c) ? [n] : []));
    const rest = cells.slice(id + 1);
    const at = Math.max(rest.findIndex((c) => c.endsWith('?')), 0);
    const judged = answers.length ? answers.map((n) => cells[n] ?? '') : rest.filter((_, n) => n !== at);
    const incomplete = (questions && cells.length < 4) || (asks && !answers.length) || !judged.length;
    if (incomplete || judged.some(unanswered)) found.push(`open question ${id < 0 ? `"${line.trim()}"` : cells[id]}: needs an answer and what it decided`);
  }
  for (const { kind, title, level, lines: body } of parts) {
    const words = body.join('\n').replace(/^\s*(?:=+|-{2,})\s*\n/, '').trim();
    // Below a bold line only the first paragraph belongs to it.
    const own = level === 7 ? words.split(/\n\s*\n/)[0] : words;
    if (kind === 'open' && !/^[-*\s]*(?:none|no open questions?)\.?$/i.test(own)) found.push(`open question: ## ${title} is not "None"`);
    if (kind === 'questions' && !/(?<![a-z0-9])Q\d+\b|no questions?\b.*:\s*\S/i.test(words)) found.push('## Questions has no Q rows; write "No questions: <why nothing needed the owner>"');
  }
  return found;
}
// Shared rules: end
