// The code rules of this project that no compiler or lint checks: the size of a file, repeated code, doc
// comments, comments that should not be there, and the README of each library. It reads files and changes
// nothing. Module borders are checked by lint, unused names by tsc and lint. Run it from the project root:
// node tooling/code-rules/check.mjs   (exit codes: 0 = clean, 1 = faults, 2 = TypeScript is not installed)
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, join, relative } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const SOURCE = /\.(ts|tsx|mts|cts|js|mjs|cjs)$/;
const TEST = /\.(test|spec|testkit)\.[a-z]+$/;
const SECTIONS = ['Purpose', 'Public entry', 'Events', 'Run and test', 'Common faults'];
const TASK_CODE = /\b((?<!\b(TLS|SSL|DTLS) )T\d{1,2}\.\d{1,2}|CR-\d{3}|(FR|NFR|ACC|BUG|JIRA|TICKET)-\d+|[Rr]eview (finding|comment)|[Ff]inding #?\d+)\b/;
// "Cursor" and "Gemini" are also ordinary words and company names, so they count with a capital letter and
// only where the sentence does not go on.
const TOOL_AUTHOR = /[Cc]o-[Aa]uthored-[Bb]y|\b([Gg]enerated|[Ww]ritten|[Cc]reated|[Aa]uthored|[Pp]roduced)\s+(by|with)\s+(an?\s+)?((AI|[Cc]laude|[Cc]odex|[Cc]opilot|ChatGPT|[Gg]rok)\b|(Cursor|Gemini)(?=\s*($|[.,;)]|AI\b)))/;

/** The settings that come with these checks. */
export const defaults = () => JSON.parse(readFileSync(new URL('./settings.json', import.meta.url), 'utf8'));

/** All source files under a folder. A folder that cannot be read throws. */
function walk(folder, skip, found = []) {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) {
      if (!skip.includes(entry.name)) walk(path, skip, found);
    } else if (SOURCE.test(entry.name)) found.push(path);
  }
  return found;
}

/** Every comment of a parsed file, in order. Read from the tree, so text inside a string is not taken. */
function commentsOf(ts, file) {
  const ranges = new Map();
  const visit = (node) => {
    for (const range of [...(ts.getLeadingCommentRanges(file.text, node.pos) ?? []), ...(ts.getTrailingCommentRanges(file.text, node.end) ?? [])]) {
      ranges.set(range.pos, range);
    }
    // Doc comments appear as children of their node too; their ranges are already taken above.
    for (const child of node.getChildren(file)) if (!ts.isJSDoc(child)) visit(child);
  };
  visit(file);
  return [...ranges.values()].sort((a, b) => a.pos - b.pos);
}

const lineOf = (file, pos) => file.getLineAndCharacterOfPosition(pos).line + 1;

/** True when the text of a comment is code that was switched off. Prose does not parse, so it passes. */
function isCode(ts, text) {
  if (!/[;{}]\s*$/m.test(text)) return false;
  const parsed = ts.createSourceFile('comment.ts', text, ts.ScriptTarget.Latest, true);
  if (parsed.parseDiagnostics.length) return false;
  return parsed.statements.some(
    (s) =>
      ts.isVariableStatement(s) || ts.isImportDeclaration(s) || ts.isIfStatement(s) || ts.isFunctionDeclaration(s) ||
      ts.isClassDeclaration(s) || (ts.isReturnStatement(s) && s.expression) ||
      (ts.isExpressionStatement(s) && (ts.isCallExpression(s.expression) || ts.isAwaitExpression(s.expression) || ts.isBinaryExpression(s.expression))),
  );
}

function forbiddenComments(ts, file, comments, fault) {
  // Line comments that follow each other are one text, so that a block of switched-off code is seen whole.
  const blocks = [];
  for (const { pos, end, kind } of comments) {
    const line = lineOf(file, pos);
    const raw = file.text.slice(pos, end);
    const single = kind === ts.SyntaxKind.SingleLineCommentTrivia;
    const lines = single ? [raw.slice(2)] : raw.slice(2, -2).replace(/^[ \t]*\* ?/gm, '').split('\n');
    // A comment behind code belongs to that line alone.
    const alone = !file.text.slice(file.text.lastIndexOf('\n', pos - 1) + 1, pos).trim();
    const last = blocks.at(-1);
    if (single && alone && last?.single && last.alone && last.end + 1 === line) {
      last.end = line;
      last.lines.push(...lines);
    } else blocks.push({ line, end: line, single, alone, doc: raw.startsWith('/**'), lines });
  }
  for (const block of blocks) {
    for (const [i, text] of block.lines.entries()) {
      if (TASK_CODE.test(text)) fault(block.line + i, 'a comment names a review or task code', 'say what the code does or why; the history of the change belongs in Git');
      if (TOOL_AUTHOR.test(text)) fault(block.line + i, 'a comment names a tool as the author', 'remove the line');
    }
    // A doc comment may show an example of use.
    if (block.doc) continue;
    const off = isCode(ts, block.lines.join('\n')) ? 0 : // After a line that ends in a colon stands an example or a formula, which belongs to the prose.
    block.lines.findIndex((text, i) => !block.lines[i - 1]?.trimEnd().endsWith(':') && isCode(ts, text.trim()));
    if (off >= 0) fault(block.line + off, 'commented-out code', 'delete it; Git keeps the old version');
  }
}

function docComments(ts, file, fault) {
  const text = file.text;
  if (!/^(#!.*\n)?\s*\/[/*]/.test(text)) fault(1, 'the file has no opening comment', 'start it with what it does and what it does not do');
  if (!/\.(ts|tsx|mts|cts)$/.test(file.fileName) || TEST.test(file.fileName)) return;
  // The comment at the very top describes the file, not the first thing in it, unless nothing else stands
  // between it and the first declaration and there is no other statement before.
  const opening = ts.getLeadingCommentRanges(text, 0)?.[0]?.pos;
  const documented = (node) =>
    (ts.getLeadingCommentRanges(text, node.pos) ?? []).some((r) => r.pos !== opening && text.startsWith('/**', r.pos));
  const missing = (node, name) => fault(lineOf(file, node.getStart(file)), `\`${name}\` has no doc comment`, 'write /** ... */ above it: what it is for, and why if it is a rule');
  // Overloads of a function share the comment above the first of them.
  const described = new Set();
  for (const node of file.statements) {
    const exported = ts.canHaveModifiers(node) && ts.getModifiers(node)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
    const named = ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node) || ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node) || ts.isEnumDeclaration(node);
    const overload = ts.isFunctionDeclaration(node) ? node.name?.text : undefined;
    if (overload && documented(node)) described.add(overload);
    if (exported && (named || ts.isVariableStatement(node)) && !documented(node) && !described.has(overload)) {
      const name = node.name?.text ?? node.declarationList?.declarations[0].name.getText(file) ?? 'default';
      // A type that only names the shape of the schema of the same name is described there.
      const shapeOf = ts.isTypeAliasDeclaration(node) && new RegExp(`^z\\.(infer|input|output)<typeof ${name}>$`).test(node.type.getText(file));
      if (!shapeOf) missing(node, name);
    }
    if (ts.isClassDeclaration(node) && ts.getDecorators(node)?.some((d) => /^@Entity\b/.test(d.getText(file)))) {
      for (const member of node.members) {
        if (ts.isPropertyDeclaration(member) && !documented(member)) missing(member, `${node.name.text}.${member.name.getText(file)}`);
      }
    }
  }
}

/** The lines that count for the duplicate check: no comment, no space, no import, not only brackets. */
function codeLines(ts, file, comments) {
  const blank = comments.map((r) => [r.pos, r.end]);
  for (const node of file.statements) {
    if (ts.isImportDeclaration(node) || (ts.isExportDeclaration(node) && node.moduleSpecifier)) blank.push([node.getStart(file), node.end]);
  }
  let text = file.text;
  for (const [from, to] of blank) text = text.slice(0, from) + text.slice(from, to).replace(/[^\n]/g, ' ') + text.slice(to);
  return text
    .split('\n')
    .map((line, i) => ({ line: i + 1, code: line.replace(/\s+/g, '') }))
    .filter(({ code }) => /[A-Za-z0-9\u0600-\u06ff]/.test(code));
}

function duplicates(files, size, fault) {
  const seen = new Map();
  for (const { path, lines } of files) {
    let covered = 0;
    for (let i = 0; i + size <= lines.length; i += 1) {
      const key = lines.slice(i, i + size).map((l) => l.code).join('\n');
      const first = seen.get(key);
      if (!first) seen.set(key, { path, at: i });
      else if (first.path !== path || i - first.at >= size) {
        // One fault for each repeated stretch, not one for each window of it.
        if (i >= covered) fault(path, lines[i].line, `the same ${size} lines of code as in ${first.path}`, 'keep them in one place and use it from both');
        covered = i + size;
      }
    }
  }
}

/** Each library, found by its package.json, has a README with the five parts. */
function readmes(root, folder, skip, fault) {
  const entries = readdirSync(folder, { withFileTypes: true });
  if (entries.some((e) => e.name === 'package.json')) {
    const readme = join(folder, 'README.md');
    const path = relative(root, readme);
    const repair = `give it a heading or a bold line for each of: ${SECTIONS.join(', ')}`;
    if (!existsSync(readme)) return fault(path, 1, 'the library has no README', repair);
    const text = readFileSync(readme, 'utf8');
    for (const section of SECTIONS) {
      if (!new RegExp(`^(#+ |\\*\\*)${section}`, 'mi').test(text)) fault(path, 1, `the README has no part "${section}"`, repair);
    }
    return;
  }
  for (const e of entries) if (e.isDirectory() && !skip.includes(e.name)) readmes(root, join(folder, e.name), skip, fault);
}

/** Runs every check below `root`. Returns the faults, the warnings and the number of files read. */
export function check(root, settings = defaults()) {
  const ts = createRequire(join(root, 'package.json'))('typescript');
  const faults = [];
  const warnings = [];
  const fault = (path, line, what, repair) => faults.push({ path, line, what, repair });
  const skip = settings.generated.folders;
  const paths = [];
  for (const folder of settings.roots.paths) {
    try {
      paths.push(...walk(join(root, folder), skip));
    } catch (error) {
      fault(folder, 1, `the folder cannot be read (${error.code})`, 'run from the project root, or correct `roots` in settings.json');
    }
  }
  const repeated = [];
  for (const full of paths.sort()) {
    const path = relative(root, full).replaceAll('\\', '/');
    let text;
    try {
      text = readFileSync(full, 'utf8');
    } catch (error) {
      fault(path, 1, `the file cannot be read (${error.code})`, 'make it readable');
      continue;
    }
    const file = ts.createSourceFile(basename(path), text, ts.ScriptTarget.Latest, true);
    const here = (line, what, repair) => fault(path, line, what, repair);
    const broken = file.parseDiagnostics[0];
    if (broken) {
      here(lineOf(file, broken.start), `the file does not parse: ${ts.flattenDiagnosticMessageText(broken.messageText, ' ')}`, 'correct the syntax; the other checks skip this file until then');
      continue;
    }
    const length = text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
    const limit = settings.size.exceptions.find((e) => e.path === path) ?? (TEST.test(path) ? settings.size.tests : settings.size.source);
    if (!limit.reason) here(1, 'a size limit without a reason', 'say why in settings.json');
    if (length > limit.fail) here(limit.fail + 1, `${length} lines, the limit is ${limit.fail}`, 'split it by what changes for different reasons');
    else if (length > limit.warn) warnings.push({ path, line: 1, what: `${length} lines, more than ${limit.warn}`, repair: 'plan where to split it' });
    const comments = commentsOf(ts, file);
    forbiddenComments(ts, file, comments, here);
    docComments(ts, file, here);
    if (settings.duplicates.includeTests || !TEST.test(path)) repeated.push({ path, lines: codeLines(ts, file, comments) });
  }
  if (paths.length === 0) fault('.', 1, 'no source file was found', 'run from the project root, or correct `roots` in settings.json');
  duplicates(repeated, settings.duplicates.lines, fault);
  try {
    readmes(root, join(root, 'libs'), skip, fault);
  } catch (error) {
    fault('libs', 1, `the folder cannot be read (${error.code})`, 'run from the project root');
  }
  return { faults, warnings, files: paths.length };
}

/** Without the packages of the project there is no TypeScript to read with: one line instead of a stack trace. */
function run() {
  try {
    return check(process.cwd());
  } catch (error) {
    if (error.code !== 'MODULE_NOT_FOUND') throw error;
    process.stderr.write('Nothing was checked: TypeScript is not installed here. Run: docker compose run --rm --build tools node tooling/code-rules/check.mjs\n');
    process.exit(2);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { faults, warnings, files } = run();
  const show = (kind) => (f) => process.stdout.write(`${kind} ${f.path}:${f.line} ${f.what}. Repair: ${f.repair}.\n`);
  warnings.forEach(show('warning'));
  faults.forEach(show('fault'));
  process.stdout.write(`${files} files read, ${faults.length} faults, ${warnings.length} warnings\n`);
  process.exitCode = faults.length ? 1 : 0;
}
