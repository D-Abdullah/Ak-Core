#!/usr/bin/env node
// Refuses a database migration that can lose data or break the release that still runs. It reads the code of
// the migrations (it does not connect to a database) and allows only what it knows to be safe: anything it
// cannot read is refused, never passed. It reads `up` only; `down` is for a developer database.
// It does not see SQL that runs outside a migration, and it cannot know how much data a table holds.
//
//   node tooling/patterns/migration-guard.mjs [--root <project>] [--records <file>]
//
// The only way past a refused removal is a written record in libs/migration-cleanups.json:
//   [{ "migration": "ClassName", "statement": "<as printed>", "date": "2027-03-01",
//      "reason": "...", "unusedSince": "<release that stopped using it>" }]
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, relative, resolve } from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

/** A refusal. `removal` ones can be lifted by a written record; the others cannot. */
function finding(kind, message, statement) {
  return { kind, message, statement };
}
const removal = (message, statement) => finding('removal', message, statement);
const refuse = (message, statement) => finding('refused', message, statement);

// ---------------------------------------------------------------------------------------------------- SQL

/**
 * Cuts SQL into statements of tokens. A token is a word (upper case in `up`), a quoted name, a string, a
 * dollar-quoted body or one sign. Comments are dropped. Returns null for text that does not end properly.
 */
export function tokenize(sql) {
  const statements = [[]];
  let depth = 0;
  let i = 0;
  const push = (type, text, value = text) => statements.at(-1).push({ type, text, value, up: type === 'word' ? text.toUpperCase() : '' });
  while (i < sql.length) {
    const rest = sql.slice(i);
    let match;
    // Only the spaces of PostgreSQL: any other space character is part of a word there.
    if ((match = /^[ \t\n\r\f\v]+/.exec(rest))) i += match[0].length;
    else if (rest.startsWith('--')) i += /^--[^\n\r]*/.exec(rest)[0].length;
    else if (rest.startsWith('/*')) {
      // PostgreSQL comments nest.
      let level = 0;
      do {
        if (sql.startsWith('/*', i)) [level, i] = [level + 1, i + 2];
        else if (sql.startsWith('*/', i)) [level, i] = [level - 1, i + 2];
        else i += 1;
        if (i >= sql.length && level > 0) return null;
      } while (level > 0);
    } else if ((match = /^[Ee]'(?:[^'\\]|\\[\s\S]|'')*'/.exec(rest))) {
      push('string', match[0], match[0].slice(2, -1));
      i += match[0].length;
    } else if ((match = /^'(?:[^']|'')*'/.exec(rest))) {
      push('string', match[0], match[0].slice(1, -1).replaceAll("''", "'"));
      i += match[0].length;
    } else if ((match = /^"(?:[^"]|"")+"/.exec(rest))) {
      push('name', match[0], match[0].slice(1, -1).replaceAll('""', '"'));
      i += match[0].length;
    } else if ((match = /^(\$(?:[A-Za-z_]\w*)?\$)([\s\S]*?)\1/.exec(rest))) {
      push('body', match[0], match[2]);
      i += match[0].length;
    } else if ((match = /^[\p{L}_][\p{L}\p{N}_$]*/u.exec(rest))) {
      push('word', match[0]);
      i += match[0].length;
    } else if ((match = /^\d+(\.\d+)?/.exec(rest))) {
      push('number', match[0]);
      i += match[0].length;
    } else if (/^['"]/.test(rest) || /^\$(?:[A-Za-z_]\w*)?\$/.test(rest)) {
      return null;
    } else {
      const sign = rest[0];
      if (sign === '(') depth += 1;
      if (sign === ')') depth -= 1;
      if (depth < 0) return null;
      if (sign === ';' && depth === 0) statements.push([]);
      else push('sign', sign);
      i += 1;
    }
  }
  return depth === 0 ? statements.filter((statement) => statement.length) : null;
}

/** The statement as one line, the form that a clean-up record copies. */
export const show = (tokens) => tokens.map((t) => t.text).join(' ').replace(/\s+/g, ' ');

/** A reader over the tokens of one statement. */
function reader(tokens) {
  let at = 0;
  const self = {
    get done() {
      return at >= tokens.length;
    },
    peek: (ahead = 0) => tokens[at + ahead],
    next: () => tokens[at++],
    /** Takes the words if they come next, in this order. */
    take(...words) {
      if (!words.every((word, i) => tokens[at + i]?.up === word)) return false;
      at += words.length;
      return true;
    },
    sign(sign) {
      if (tokens[at]?.type !== 'sign' || tokens[at].text !== sign) return false;
      at += 1;
      return true;
    },
    /** A table, column or other name, with its schema. Undefined when no name comes next. */
    name() {
      const part = () => {
        const token = tokens[at];
        if (token?.type !== 'word' && token?.type !== 'name') return undefined;
        at += 1;
        // PostgreSQL folds an unquoted name to small letters.
        return token.type === 'name' ? token.value : token.text.toLowerCase();
      };
      let name = part();
      while (name !== undefined && self.sign('.')) name = `${name}.${part()}`;
      return name?.replace(/^public\./, '');
    },
    /** Skips a bracketed group and returns its tokens, or undefined when no bracket comes next. */
    group() {
      if (!self.sign('(')) return undefined;
      const start = at;
      let level = 1;
      while (level > 0 && at < tokens.length) {
        const token = tokens[at++];
        if (token.text === '(' && token.type === 'sign') level += 1;
        if (token.text === ')' && token.type === 'sign') level -= 1;
      }
      return tokens.slice(start, at - 1);
    },
    rest: () => tokens.slice(at),
  };
  return self;
}

/** Splits at commas that are not inside brackets. */
function splitList(tokens) {
  const parts = [[]];
  let level = 0;
  for (const token of tokens) {
    if (token.type === 'sign' && token.text === '(') level += 1;
    if (token.type === 'sign' && token.text === ')') level -= 1;
    if (token.type === 'sign' && token.text === ',' && level === 0) parts.push([]);
    else parts.at(-1).push(token);
  }
  return parts;
}

/** The tokens outside every bracket. */
function outside(tokens) {
  let level = 0;
  return tokens.filter((token) => {
    if (token.type === 'sign' && token.text === ')') level -= 1;
    const keep = level === 0;
    if (token.type === 'sign' && token.text === '(') level += 1;
    return keep;
  });
}

/** Functions a backfill or a column default may call. Any other could change data on its own. */
const PLAIN_FUNCTIONS = new Set(
  ['NOW', 'CLOCK_TIMESTAMP', 'GEN_RANDOM_UUID', 'UUIDV7', 'COALESCE', 'NULLIF', 'LOWER', 'UPPER', 'TRIM', 'BTRIM', 'LENGTH', 'CHAR_LENGTH', 'SUBSTR', 'SUBSTRING', 'SPLIT_PART', 'CONCAT', 'ROUND', 'MAKE_INTERVAL', 'CAST', 'DATE_TRUNC', 'LEAST', 'GREATEST'],
);
/** Words that may stand before a bracket without being a function. */
const NOT_A_CALL = new Set(['IN', 'AND', 'OR', 'NOT', 'AS', 'IS', 'CASE', 'WHEN', 'THEN', 'ELSE', 'ON', 'WHERE', 'SET', 'DEFAULT', 'ANY', 'ALL', 'EXISTS', 'VARCHAR', 'CHAR', 'CHARACTER', 'NUMERIC', 'DECIMAL', 'TIMESTAMP', 'TIMESTAMPTZ', 'BIT', 'VARYING', 'VALUES', 'SELECT', 'FROM', 'JOIN']);

// A name with a schema is another function than the built-in one of the same name.
const unknownCall = (tokens) =>
  tokens.find(
    (token, i) =>
      (token.type === 'word' || token.type === 'name') &&
      tokens[i + 1]?.text === '(' &&
      !NOT_A_CALL.has(token.up) &&
      (tokens[i - 1]?.text === '.' || !PLAIN_FUNCTIONS.has(token.up)),
  );

/**
 * Judges one column that ALTER TABLE adds: it must not fail on the rows that are there, nor put a rule on
 * them.
 */
function addedColumn(read, statement, found) {
  read.take('IF', 'NOT', 'EXISTS');
  const column = read.name();
  if (column === undefined) return found.push(refuse('cannot read the added column', statement));
  const tokens = read.rest();
  const top = outside(tokens);
  const has = (word) => top.some((t) => t.up === word);
  for (const word of ['UNIQUE', 'PRIMARY', 'CHECK', 'REFERENCES', 'EXCLUDE', 'CONSTRAINT', 'GENERATED']) {
    if (has(word)) found.push(refuse(`a new column with ${word} puts a rule on filled data: add the column alone, then the rule in the two-step form`, statement));
  }
  if (top.some((t) => t.up === 'SERIAL' || t.up === 'BIGSERIAL' || t.up === 'SMALLSERIAL')) found.push(refuse('a serial column rewrites the table', statement));
  const notNull = top.some((t, i) => t.up === 'NOT' && top[i + 1]?.up === 'NULL');
  const at = tokens.findIndex((t) => t.up === 'DEFAULT');
  // What follows DEFAULT up to the next constraint word. A NULL inside it is no default for a required column.
  const value = at < 0 ? [] : tokens.slice(at + 1);
  const end = value.findIndex((t, i) => (t.up === 'NOT' && value[i + 1]?.up === 'NULL') || t.up === 'COLLATE');
  const expression = end < 0 ? value : value.slice(0, end);
  if (notNull && (expression.length === 0 || expression.some((t) => t.up === 'NULL'))) {
    found.push(refuse('a new required column needs a default: old rows and the old release have no value for it', statement));
  }
  const call = unknownCall(expression);
  if (call) found.push(refuse(`the default calls ${call.text}, which the guard does not know`, statement));
}

/** One action of ALTER TABLE. */
function alterAction(tokens, table, statement, found, known, migration) {
  const read = reader(tokens);
  const constraint = () => {
    const name = read.take('CONSTRAINT') ? read.name() : undefined;
    if (read.take('CHECK') || read.take('FOREIGN', 'KEY')) {
      const top = outside(read.rest());
      const notValid = top.some((t, i) => t.up === 'NOT' && top[i + 1]?.up === 'VALID');
      if (!notValid) found.push(refuse('a new rule on filled data: add it NOT VALID, and VALIDATE CONSTRAINT in a later migration', statement));
      else if (name !== undefined) known.notValid.set(`${table}.${name}`, migration);
      return true;
    }
    if (read.take('UNIQUE') || read.take('PRIMARY', 'KEY')) {
      const index = read.take('USING', 'INDEX') ? read.name() : undefined;
      const made = index === undefined ? undefined : known.concurrent.get(index);
      if (!made || made === migration) {
        found.push(refuse('a new unique rule on filled data: CREATE UNIQUE INDEX CONCURRENTLY in one migration, ADD CONSTRAINT ... UNIQUE USING INDEX in a later one', statement));
      }
      return true;
    }
    if (read.take('EXCLUDE')) {
      found.push(refuse('an exclusion rule on filled data has no two-step form', statement));
      return true;
    }
    return name === undefined ? false : (found.push(refuse('cannot read this constraint', statement)), true);
  };

  if (read.take('ADD')) {
    if (constraint()) return;
    read.take('COLUMN');
    return addedColumn(read, statement, found);
  }
  if (read.take('VALIDATE', 'CONSTRAINT')) {
    const added = known.notValid.get(`${table}.${read.name()}`);
    if (!added || added === migration) found.push(refuse('VALIDATE CONSTRAINT belongs in a later migration than the NOT VALID rule it checks', statement));
    return;
  }
  if (read.take('ALTER')) {
    read.take('COLUMN');
    read.name();
    if (read.take('DROP', 'NOT', 'NULL')) return read.done ? undefined : found.push(refuse('cannot read what follows', statement));
    if (read.take('SET', 'DEFAULT')) {
      const value = read.rest();
      if (value.some((t) => t.up === 'NULL') || unknownCall(value)) found.push(removal('this default stops new rows from getting a value', statement));
      return;
    }
    if (read.take('DROP', 'DEFAULT')) return found.push(removal('the running release may rely on this default', statement));
    if (read.take('TYPE') || read.take('SET', 'DATA', 'TYPE')) {
      return found.push(removal('a changed type can narrow or rewrite a column: add a new column, fill it, switch, and clean up later', statement));
    }
    if (read.take('SET', 'NOT', 'NULL')) return found.push(removal('a new required rule on filled data', statement));
    return found.push(refuse('the guard does not know this change of a column', statement));
  }
  if (read.take('DROP')) return found.push(removal('drops a column or a rule', statement));
  if (read.take('RENAME')) return found.push(removal('renames: the running release still uses the old name', statement));
  return found.push(refuse('the guard does not know this action of ALTER TABLE', statement));
}

/** The words that a function body may not contain, whatever follows. */
const BANNED_IN_BODY = new Set(['DELETE', 'TRUNCATE', 'DROP', 'ALTER', 'RENAME', 'EXECUTE', 'GRANT', 'REVOKE', 'COPY', 'MERGE', 'CALL', 'CREATE', 'DO', 'IMPORT']);

/** A function or procedure: its body runs later, so it may not remove data or build SQL from text. */
function functionBody(read, statement, found, known) {
  const name = read.name();
  if (name === undefined || read.group() === undefined) return found.push(refuse('cannot read the function', statement));
  const rest = read.rest();
  const at = rest.findIndex((t) => t.up === 'LANGUAGE');
  const language = at < 0 ? '' : String(rest[at + 1]?.value ?? '').toLowerCase();
  if (language !== 'plpgsql' && language !== 'sql') return found.push(refuse('only plpgsql and sql functions can be read', statement));
  const as = rest.findIndex((t) => t.up === 'AS');
  const body = rest[as + 1];
  if (as < 0 || (body?.type !== 'body' && body?.type !== 'string')) return found.push(refuse('cannot read the body of the function', statement));
  const statements = tokenize(body.value);
  if (statements === null) return found.push(refuse('cannot read the body of the function', statement));
  for (const tokens of statements) {
    tokens.forEach((token, i) => {
      if (BANNED_IN_BODY.has(token.up)) found.push(refuse(`a function of a migration may not use ${token.up}`, statement));
      if (token.up === 'UPDATE') {
        // Only a table made in the same migration: nothing in it can be older than this code.
        const target = reader(tokens.slice(i + 1)).name();
        if (known.created.get(target) !== known.now) found.push(refuse(`the function changes rows of ${target}, which this migration did not create`, statement));
      }
      if (/^DBLINK|^PG_(?!TRIGGER_DEPTH$)|^LO_|^SET_CONFIG$|^QUERY_TO_XML/.test(token.up)) found.push(refuse(`a function of a migration may not use ${token.text}`, statement));
    });
  }
}

/** A backfill: it may only fill values that are still empty, so nothing that was written is lost. */
function backfill(read, statement, found) {
  read.take('ONLY');
  if (read.name() === undefined) return found.push(refuse('cannot read the table of this UPDATE', statement));
  if (!read.take('SET')) return found.push(refuse('cannot read this UPDATE (no alias, please)', statement));
  const rest = read.rest();
  const top = outside(rest);
  const where = top.find((t) => t.up === 'WHERE');
  const whereAt = rest.indexOf(where);
  const set = splitList(whereAt < 0 ? rest : rest.slice(0, whereAt));
  const condition = whereAt < 0 ? [] : outside(rest.slice(whereAt + 1));
  const readName = (token) => (token?.type === 'name' ? token.value : token?.type === 'word' ? token.text.toLowerCase() : undefined);
  // `column IS NULL`, joined to the rest by AND only.
  const empty = new Set(
    condition.filter((t, i) => condition[i + 1]?.up === 'IS' && condition[i + 2]?.up === 'NULL' && (i === 0 || condition[i - 1].up === 'AND') && (!condition[i + 3] || condition[i + 3].up === 'AND')).map(readName),
  );
  // With OR the condition can reach filled rows; BETWEEN and CASE hold an AND that does not join conditions.
  const or = condition.some((t) => ['OR', 'BETWEEN', 'CASE'].includes(t.up));
  const columns = set.map((part) => (part[1]?.text === '=' ? readName(part[0]) : undefined));
  if (top.some((t) => t.up === 'RETURNING') || columns.some((column) => column === undefined)) return found.push(refuse('cannot read this UPDATE', statement));
  if (or || !columns.every((column) => empty.has(column))) {
    found.push(removal('UPDATE overwrites data: a backfill says `WHERE <column> IS NULL` for every column it sets, without OR', statement));
  }
  const call = unknownCall(rest);
  if (call) found.push(refuse(`the UPDATE calls ${call.text}, which the guard does not know`, statement));
}

/** Judges one statement and records what it creates, for the statements after it. */
function judge(tokens, found, known, migration) {
  const statement = show(tokens);
  const read = reader(tokens);
  const no = (message = 'the guard does not know this statement, so it cannot pass it') => found.push(refuse(message, statement));
  const ifNotExists = () => read.take('IF', 'NOT', 'EXISTS');

  if (read.take('CREATE', 'TABLE')) {
    const mayExist = ifNotExists();
    const table = read.name();
    if (table === undefined || read.group() === undefined) return no('cannot read this table (CREATE TABLE ... AS is not allowed)');
    const tail = read.rest();
    if (tail.length && !(tail[0].up === 'PARTITION' && tail[1]?.up === 'BY')) return no();
    // A table that may have been there before may be full.
    if (!mayExist) known.created.set(table, migration);
    return;
  }
  const unique = read.take('CREATE', 'UNIQUE', 'INDEX');
  if (unique || read.take('CREATE', 'INDEX')) {
    const concurrently = read.take('CONCURRENTLY');
    const mayExist = ifNotExists();
    const index = read.peek()?.up === 'ON' ? undefined : read.name();
    if (!read.take('ON')) return no('cannot read this index');
    read.take('ONLY');
    const table = read.name();
    if (table === undefined) return no('cannot read this index');
    if (!unique || known.created.get(table) === migration) return;
    if (concurrently && !mayExist && index !== undefined) return void known.concurrent.set(index, migration);
    return found.push(refuse('a new unique rule on filled data: CREATE UNIQUE INDEX CONCURRENTLY, then ADD CONSTRAINT ... USING INDEX in a later migration', statement));
  }
  if (read.take('ALTER', 'TABLE')) {
    read.take('IF', 'EXISTS');
    read.take('ONLY');
    const table = read.name();
    if (table === undefined) return no('cannot read the table of this ALTER');
    for (const action of splitList(read.rest())) alterAction(action, table, statement, found, known, migration);
    return;
  }
  if (read.take('CREATE', 'FUNCTION') || read.take('CREATE', 'PROCEDURE')) return functionBody(read, statement, found, known);
  if (read.take('CREATE', 'TRIGGER') || read.take('CREATE', 'CONSTRAINT', 'TRIGGER')) {
    const on = tokens.findIndex((t) => t.up === 'ON');
    const table = reader(tokens.slice(on + 1)).name();
    // A trigger on a full table can drop or rewrite what the running release writes.
    if (on < 0 || known.created.get(table) !== migration) return no(`a trigger is allowed only on a table that this migration creates, not on ${table}`);
    return;
  }
  if (read.take('INSERT', 'INTO')) {
    if (tokens.some((t, i) => t.up === 'DO' && tokens[i + 1]?.up === 'UPDATE')) return found.push(removal('ON CONFLICT DO UPDATE overwrites rows', statement));
    if (tokens.some((t) => t.up === 'DELETE' || t.up === 'UPDATE')) return no();
    const call = unknownCall(tokens.slice(tokens.findIndex((t) => t.up === 'VALUES' || t.up === 'SELECT')));
    if (call) return no(`the INSERT calls ${call.text}, which the guard does not know`);
    return;
  }
  if (read.take('UPDATE')) return backfill(read, statement, found);
  if (read.take('CREATE', 'TYPE') || read.take('CREATE', 'SEQUENCE') || read.take('CREATE', 'EXTENSION') || read.take('COMMENT', 'ON') || read.take('CREATE', 'VIEW')) return;
  if (read.take('ALTER', 'TYPE') && read.name() !== undefined && read.take('ADD', 'VALUE')) return;
  if (['DROP', 'TRUNCATE', 'DELETE'].includes(tokens[0].up)) return found.push(removal('removes data or a part of the schema', statement));
  if (tokens[0].up === 'ALTER' && tokens.some((t) => t.up === 'RENAME')) return found.push(removal('renames: the running release still uses the old name', statement));
  return no();
}

// ------------------------------------------------------------------------------------------------ TypeScript

/**
 * Reads the migrations of the given sources. Returns what it refused, each with its file and line, and the
 * names of the migrations it read.
 */
export function checkSources(ts, sources) {
  const problems = [];
  const migrations = [];
  const scripts = [];
  const registered = [];

  for (const { path, text } of sources) {
    const file = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
    const at = (node) => `${path}:${file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1}`;
    const problem = (node, message) => problems.push({ where: at(node), ...refuse(message, node.getText(file).split('\n')[0].slice(0, 120)) });
    if (file.parseDiagnostics?.length) {
      problems.push({ where: path, ...refuse('the file does not parse, so its migrations cannot be read', '') });
      continue;
    }

    // Top-level functions and string constants of the file, which a migration may use.
    const functions = new Map();
    const constants = new Map();
    for (const node of file.statements) {
      if (ts.isFunctionDeclaration(node) && node.name && node.body) functions.set(node.name.text, node);
      if (ts.isVariableStatement(node) && node.declarationList.flags & ts.NodeFlags.Const) {
        for (const d of node.declarationList.declarations) {
          if (ts.isIdentifier(d.name) && d.initializer && ts.isStringLiteralLike(d.initializer)) constants.set(d.name.text, d.initializer.text);
        }
      }
    }

    const classesHere = new Set();
    const visitClass = (node) => {
      const members = node.members;
      const isMigration =
        node.heritageClauses?.some((c) => c.types.some((t) => /(^|\.)MigrationInterface$/.test(t.expression.getText(file)))) ||
        members.some((m) => m.name && ['up', 'down'].includes(m.name.getText(file).replace(/^['"[]+|['"\]]+$/g, '')));
      if (!isMigration) return;
      const name = node.name?.text ?? '';
      if (!name) return problem(node, 'a migration class needs a name');
      // A decorator, or code beside the class, can put another `up` in the place of the one that is read.
      if (ts.canHaveDecorators(node) && ts.getDecorators(node)?.length) return problem(node, 'a migration has no decorator');
      if (members.some((m) => ts.canHaveDecorators(m) && ts.getDecorators(m)?.length)) return problem(node, 'a migration has no decorator');
      const loose = file.statements.find((s) => ts.isExpressionStatement(s) || ts.isBlock(s) || ts.isIfStatement(s));
      if (loose) problem(loose, 'a file with a migration only declares; code that runs on its own could change the migration');
      // Only a class at the top of the file can be the one that the list names.
      if (ts.isSourceFile(node.parent)) classesHere.add(name);
      // TypeORM orders migrations by this number, and so does the guard.
      if (!/\d{13}$/.test(name)) return problem(node, 'a migration name ends in its time stamp of 13 digits');
      if (migrations.includes(name)) return problem(node, 'two migrations have the same name');
      migrations.push(name);
      if (node.heritageClauses?.some((c) => c.token === ts.SyntaxKind.ExtendsKeyword)) return problem(node, 'a migration may not extend a class: the guard cannot see what it inherits');
      for (const member of members) {
        if (ts.isConstructorDeclaration(member) || ts.isClassStaticBlockDeclaration?.(member)) problem(member, 'a migration has no constructor or static block');
        else if (member.name && ts.isComputedPropertyName(member.name)) problem(member, 'a migration has no computed member names');
      }
      const up = members.filter((m) => ts.isMethodDeclaration(m) && m.name.getText(file) === 'up' && m.body);
      if (up.length !== 1) return problem(node, 'a migration has exactly one method `up`, written as a method');
      const methods = new Map(members.filter((m) => ts.isMethodDeclaration(m) && m.body).map((m) => [m.name.getText(file), m]));

      // Runs a function body by reading it: every statement must be one the guard understands.
      const run = (declaration, args, stack) => {
        const env = new Map([...constants].map(([key, value]) => [key, { sql: value }]));
        if (declaration.parameters.length < args.length) return problem(declaration, 'more arguments than the function takes');
        for (const [i, parameter] of declaration.parameters.entries()) {
          if (!ts.isIdentifier(parameter.name) || parameter.initializer || parameter.dotDotDotToken) return problem(parameter, 'the guard reads plain parameters only');
          env.set(parameter.name.text, args[i] ?? {});
        }
        const value = (expression) => {
          if (ts.isStringLiteralLike(expression)) return expression.text;
          if (ts.isParenthesizedExpression(expression) || ts.isAsExpression(expression)) return value(expression.expression);
          if (ts.isIdentifier(expression)) return env.get(expression.text)?.sql;
          if (ts.isBinaryExpression(expression) && expression.operatorToken.kind === ts.SyntaxKind.PlusToken) {
            const [left, right] = [value(expression.left), value(expression.right)];
            return left === undefined || right === undefined ? undefined : left + right;
          }
          if (ts.isTemplateExpression(expression)) {
            let sql = expression.head.text;
            for (const span of expression.templateSpans) {
              const part = value(span.expression);
              if (part === undefined) return undefined;
              sql += part + span.literal.text;
            }
            return sql;
          }
          return undefined;
        };
        const literal = (e) => ts.isStringLiteralLike(e) || ts.isNumericLiteral(e) || [ts.SyntaxKind.TrueKeyword, ts.SyntaxKind.FalseKeyword, ts.SyntaxKind.NullKeyword].includes(e.kind);
        const call = (expression) => {
          const target = expression.expression;
          // runner.query('...', [literals])
          if (ts.isPropertyAccessExpression(target) && ts.isIdentifier(target.expression) && env.get(target.expression.text)?.runner && target.name.text === 'query') {
            const [first, params, ...more] = expression.arguments;
            const sql = first && value(first);
            if (sql === undefined) return problem(expression, 'the SQL text is not written out here, so the guard cannot read it');
            if (more.length || (params && !(ts.isArrayLiteralExpression(params) && params.elements.every(literal)))) {
              return problem(expression, 'query parameters must be written out as literals');
            }
            const statements = tokenize(sql);
            if (statements === null) return problem(expression, 'the SQL text does not end properly');
            scripts.push({ where: at(expression), migration: name, statements });
            return;
          }
          // A function of this file, or a method of this class, read with the same rules.
          let helper;
          if (ts.isIdentifier(target) && !env.has(target.text)) helper = functions.get(target.text);
          if (ts.isPropertyAccessExpression(target) && target.expression.kind === ts.SyntaxKind.ThisKeyword) helper = methods.get(target.name.text);
          if (!helper) return problem(expression, 'only runner.query and functions written in this file can be read; write the SQL out');
          if (stack.includes(helper)) return problem(expression, 'a function that calls itself cannot be read');
          const passed = expression.arguments.map((argument) => {
            if (ts.isIdentifier(argument) && env.get(argument.text)?.runner) return { runner: true };
            const sql = value(argument);
            return sql === undefined ? null : { sql };
          });
          if (passed.includes(null)) return problem(expression, 'an argument is not written out, so the guard cannot follow it');
          run(helper, passed, [...stack, helper]);
        };
        for (const statement of declaration.body.statements) {
          if (ts.isVariableStatement(statement) && statement.declarationList.flags & ts.NodeFlags.Const) {
            for (const d of statement.declarationList.declarations) {
              const sql = ts.isIdentifier(d.name) && d.initializer ? value(d.initializer) : undefined;
              if (sql === undefined) problem(statement, 'only constants with written-out text can be read');
              else env.set(d.name.text, { sql });
            }
            continue;
          }
          let expression = ts.isExpressionStatement(statement) || ts.isReturnStatement(statement) ? statement.expression : undefined;
          if (ts.isReturnStatement(statement) && !expression) continue;
          if (expression && ts.isAwaitExpression(expression)) expression = expression.expression;
          if (expression && ts.isCallExpression(expression)) call(expression);
          else problem(statement, 'the guard cannot read this; a migration is a list of runner.query calls');
        }
      };
      run(up[0], [{ runner: true }], [up[0]]);
    };

    const walk = (node) => {
      if (ts.isClassDeclaration(node) || ts.isClassExpression(node)) visitClass(node);
      if (ts.isPropertyAssignment(node) || ts.isShorthandPropertyAssignment(node)) {
        const key = node.name.getText(file).replace(/^['"]|['"]$/g, '');
        const value = ts.isPropertyAssignment(node) ? node.initializer : undefined;
        if (key === 'synchronize' && value?.kind !== ts.SyntaxKind.FalseKeyword) problem(node, '`synchronize` changes the schema without a migration: it must be false');
        if (key === 'dropSchema' && value?.kind !== ts.SyntaxKind.FalseKeyword) problem(node, '`dropSchema` deletes the database');
        if (key === 'migrations') {
          if (value && ts.isArrayLiteralExpression(value)) {
            for (const element of value.elements) registered.push({ node: element, classesHere, where: at(element), text: element.getText(file) });
          } else if (!/^\w+\.flatMap\(\((\w+)\) => \1\.migrations\)$/.test(value?.getText(file) ?? '')) {
            problem(node, 'list the migration classes of this file by name, so that each one is read');
          }
        }
      }
      // Other ways to the same settings, which the reading above would not see.
      const member = ts.isPropertyAccessExpression(node)
        ? node.name.text
        : ts.isElementAccessExpression(node) && ts.isStringLiteralLike(node.argumentExpression)
          ? node.argumentExpression.text
          : undefined;
      const gathered = ts.isArrowFunction(node.parent ?? file) && node.parent.body === node && node.parent.parent?.expression?.name?.text === 'flatMap';
      if (member === 'prototype') problem(node, 'changing a prototype can replace what was read');
      if (member === 'migrations' && !gathered) problem(node, 'the list of migrations is written once, where the module declares it');
      const written = node.parent && (ts.isCallExpression(node.parent) ? node.parent.expression === node : ts.isBinaryExpression(node.parent) && node.parent.left === node);
      if ((member === 'synchronize' || member === 'dropSchema') && written) problem(node, 'the schema changes through migrations only');
      ts.forEachChild(node, walk);
    };
    walk(file);
  }

  // In the order in which they run, so that "a later migration" means what it says. `created` holds each new
  // table with the migration that made it: for every later one the table may be full.
  const known = { created: new Map(), notValid: new Map(), concurrent: new Map(), now: '' };
  const stamp = (name) => name.slice(-13);
  for (const { where, migration, statements } of [...scripts].sort((a, b) => stamp(a.migration).localeCompare(stamp(b.migration)))) {
    known.now = migration;
    const found = [];
    for (const tokens of statements) judge(tokens, found, known, migration);
    for (const one of found) problems.push({ where, migration, ...one });
  }

  // A migration that runs but was not read would pass unseen.
  for (const { classesHere, where, text } of registered) {
    if (!classesHere.has(text)) problems.push({ where, ...refuse('this migration is not a class of the same file, so the guard did not read it', text) });
  }
  return { problems, migrations };
}

// -------------------------------------------------------------------------------------------------- Records

/**
 * Takes the refused removals that a written record allows out of the list, and adds a problem for every
 * record that is incomplete or matches nothing.
 */
export function applyRecords(problems, records, today = new Date().toISOString().slice(0, 10)) {
  const bad = (message, record) => ({ where: 'migration-cleanups.json', ...refuse(message, JSON.stringify(record).slice(0, 160)) });
  if (!Array.isArray(records)) return [...problems, bad('the file holds a list of records', records)];
  const used = new Set();
  const complaints = [];
  const valid = records.filter((r) => {
    const real = typeof r?.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.date) && !Number.isNaN(Date.parse(r.date)) && new Date(r.date).toISOString().startsWith(r.date);
    const ok = real && r.date <= today && [r.migration, r.statement, r.unusedSince].every((v) => typeof v === 'string' && v.trim()) && typeof r.reason === 'string' && r.reason.trim().length >= 10;
    if (!ok) complaints.push(bad('a record needs migration, statement, a past date, a reason and the release that stopped using it (unusedSince)', r));
    return ok;
  });
  const left = problems.filter((problem) => {
    if (problem.kind !== 'removal') return true;
    const i = valid.findIndex((r) => r.migration === problem.migration && r.statement === problem.statement);
    if (i < 0) return true;
    used.add(i);
    return false;
  });
  valid.forEach((r, i) => {
    if (!used.has(i)) complaints.push(bad('this record matches no refused statement: remove it or correct it', r));
  });
  return [...left, ...complaints];
}

// --------------------------------------------------------------------------------------------------- Files

/** Every source file under libs/ and apps/, without build output. */
function sourcesOf(root) {
  const found = [];
  const walk = (folder) => {
    for (const name of readdirSync(folder)) {
      if (['node_modules', 'dist', '.angular'].includes(name)) continue;
      const path = join(folder, name);
      if (statSync(path).isDirectory()) walk(path);
      // Tests too: a list of migrations can be brought from any file.
      else if (/\.(ts|mts|cts|js|mjs|cjs)$/.test(name) && !/\.d\.ts$/.test(name)) {
        const text = readFileSync(path, 'utf8');
        if (/MigrationInterface|QueryRunner|migrations|synchronize|dropSchema|prototype|\bup\b/.test(text)) found.push({ path: relative(root, path), text });
      }
    }
  };
  for (const folder of ['libs', 'apps']) if (existsSync(join(root, folder))) walk(join(root, folder));
  return found;
}

function main(args) {
  const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
  const root = resolve(option('--root') ?? '.');
  const ts = createRequire(join(root, 'package.json'))('typescript');
  const { problems, migrations } = checkSources(ts, sourcesOf(root));
  const file = resolve(root, option('--records') ?? 'libs/migration-cleanups.json');
  let records = [];
  if (existsSync(file)) {
    try {
      records = JSON.parse(readFileSync(file, 'utf8'));
    } catch {
      records = null;
    }
  }
  const left = applyRecords(problems, records);
  for (const p of left) {
    process.stdout.write(`REFUSED ${p.where}${p.migration ? ` (${p.migration})` : ''}: ${p.message}\n  ${p.statement}\n`);
  }
  // Finding nothing to read is a failure: the guard would be looking at the wrong place.
  if (!migrations.length) process.stdout.write(`no migration found under ${root}/libs and ${root}/apps\n`);
  process.stdout.write(`migration guard: ${migrations.length} migrations read, ${left.length} refused\n`);
  process.exitCode = left.length || !migrations.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main(process.argv.slice(2));
