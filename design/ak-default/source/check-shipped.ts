// AK Default — what a product or a reader gets from this folder carries no notes of how it was made: no finding codes, no review rounds, no review
// dates, and a version in the making is not called a release candidate. It reads the shipped text that the build hands over. It does not read the history
// (governance/ keeps its codes), the foundations or the source.

// Identifiers of findings, decisions and reviews. They are never product content, so they fail wherever they stand
const CODE = /(?<![\w-])(?:PRB-[A-Z]{2}-\d+|CONFLICT-[A-Z]+-\d+|BLOCKER-\d+|GAP-[A-Z]+-\d+|(?:DS|DT|DD|TD|DTC|DDC|RR|PD|UD|DQ|TQ)\d*-\d+|RC\d+-R\d+-\d+|[DFKT]-\d+|R\d*-(?:[A-Z]+\d*-)?[A-Z]?\d+|P\d+(?:-[A-Z]+)*-\d+)(?![\w-])/g;
// The words of a review. A product may say "round 2" or name a date, so these fail only inside a comment
const TALK = /(?<![\w-])(?:Codex|review[ -]fix(?:es)?|content round|round[ -]\d|audit \d|wave \d|20\d\d-\d\d-\d\d)(?![\w-])/gi;
const COMMENT = /<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|(?<=^|\s)\/\/[^\n]*/gm;

/** The review notes in one shipped file, one line of text per hit. */
export function reviewNoteProblems(file: string, text: string): string[] {
  const at = (i: number) => `${file}:${text.slice(0, i).split('\n').length}`, out: string[] = [];
  for (const m of text.matchAll(CODE)) out.push(`${at(m.index)}: "${m[0]}" is a code of a review or a decision; say it in plain words (source/check-shipped.ts)`);
  for (const c of text.matchAll(COMMENT)) for (const m of c[0].matchAll(TALK)) out.push(`${at(c.index + m.index)}: a comment speaks of a review ("${m[0]}"); keep what it explains and drop the rest (source/check-shipped.ts)`);
  return out;
}

/** A version with -dev is in development: no generated file may offer it as a release candidate. */
export function devWordingProblems(version: string, files: [name: string, text: string][]): string[] {
  if (!version.includes('-dev')) return [];
  return files.filter(([, text]) => /release candidate, pending|is a release candidate/.test(text)).map(([name]) => `${name}: calls ${version} a release candidate; a version with -dev is "in development"`);
}
