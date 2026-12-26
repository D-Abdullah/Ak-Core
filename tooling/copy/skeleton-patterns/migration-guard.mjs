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

/** The text cannot be read with certainty. The message says what to write instead. */
class Unreadable extends Error {}

const CLOSES = { ')': '(', ']': '[' };

/**
 * Cuts SQL into statements of tokens. A token is a word (upper case in `up`), a quoted name, a string, a
 * dollar-quoted body or one sign. Comments are dropped. It knows only the plain spellings: what PostgreSQL
 * would decode or join (character codes, strings in two parts) throws `Unreadable`, because the text that
 * runs would not be the text that was read.
 */
function cutSql(sql) {
  const statements = [[]];
  const open = [];
  let i = 0;
  const push = (type, text, value = text) => statements.at(-1).push({ type, text, value, up: type === 'word' ? text.toUpperCase() : '' });
  const pushString = (text, value) => {
    if (statements.at(-1).at(-1)?.type === 'string') throw new Unreadable('PostgreSQL joins two strings in a row: write one string');
    push('string', text, value);
  };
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
        if (i >= sql.length && level > 0) throw new Unreadable('a comment does not end');
      } while (level > 0);
    } else if (/^U&['"]/i.test(rest)) {
      throw new Unreadable('a U& text holds character codes: write the letters themselves');
    } else if ((match = /^E'((?:[^'\\]|'')*)(['\\])/i.exec(rest))) {
      if (match[2] === '\\') throw new Unreadable('a backslash in an E string is a character code: write a plain string');
      pushString(match[0], match[1].replaceAll("''", "'"));
      i += match[0].length;
    } else if ((match = /^'(?:[^']|'')*'/.exec(rest))) {
      pushString(match[0], match[0].slice(1, -1).replaceAll("''", "'"));
      i += match[0].length;
    } else if ((match = /^"(?:[^"]|"")+"/.exec(rest))) {
      push('name', match[0], match[0].slice(1, -1).replaceAll('""', '"'));
      i += match[0].length;
    } else if ((match = /^(\$(?:[A-Za-z_][A-Za-z0-9_]*)?\$)([\s\S]*?)\1/.exec(rest))) {
      push('body', match[0], match[2]);
      i += match[0].length;
    } else if ((match = /^[A-Za-z_][A-Za-z0-9_$]*/.exec(rest))) {
      if (rest[match[0].length] === "'") throw new Unreadable(`${match[0]} stands directly before a string: write a plain string, or a space between them`);
      push('word', match[0]);
      i += match[0].length;
    } else if ((match = /^\d+(\.\d+)?/.exec(rest) ?? /^\$\d+/.exec(rest))) {
      push('number', match[0]);
      i += match[0].length;
    } else if (/^['"]/.test(rest)) {
      throw new Unreadable('a string or a quoted name does not end');
    } else if (rest[0] === '$') {
      throw new Unreadable('a $ that starts no $$ text, $tag$ text (letters a to z) or parameter such as $1');
    } else if (!/^[()[\],;.:=<>+\-*/%^|&!~?@#`]/.test(rest)) {
      throw new Unreadable(`the character ${JSON.stringify(String.fromCodePoint(rest.codePointAt(0)))} outside a string: put a name with it in double quotes`);
    } else {
      const sign = rest[0];
      if (sign === '(' || sign === '[') open.push(sign);
      if (CLOSES[sign] && open.pop() !== CLOSES[sign]) throw new Unreadable('the brackets do not match');
      if (sign === ';' && open.length === 0) statements.push([]);
      else push('sign', sign);
      i += 1;
    }
  }
  if (open.length) throw new Unreadable('a bracket does not close');
  return statements.filter((statement) => statement.length);
}

/** The statements of the text, or the reason why they cannot be read: one of the two. */
function readSql(sql) {
  try {
    return { statements: cutSql(sql) };
  } catch (error) {
    if (!(error instanceof Unreadable)) throw error;
    return { why: `cannot read the SQL text: ${error.message}` };
  }
}

/** The statements of the text as tokens, or null when it cannot be read with certainty. */
export const tokenize = (sql) => readSql(sql).statements ?? null;

/** The statement as one line, the form that a clean-up record copies. */
export const show = (tokens) => tokens.map((t) => t.text).join(' ').replace(/\s+/g, ' ');

/** One part of a name as PostgreSQL knows it: an unquoted one folds to small letters. */
function nameOf(token) {
  if (token?.type === 'word') return token.text.toLowerCase();
  if (token?.type !== 'name') return undefined;
  return /^[a-z_][a-z0-9_$]*$/.test(token.value) ? token.value : `"${token.value.replaceAll('"', '""')}"`;
}

const isSign = (token, ...signs) => token?.type === 'sign' && signs.includes(token.text);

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
    /**
     * A table, column or other name, with its schema unless that is `public`. A part that PostgreSQL would
     * not write bare stays in quotes: "public.orders" is one name and not the table orders. Undefined when
     * no whole name comes next.
     */
    name() {
      const parts = [];
      do {
        const token = tokens[at];
        if (token?.type !== 'word' && token?.type !== 'name') return undefined;
        at += 1;
        parts.push(nameOf(token));
      } while (self.sign('.'));
      if (parts.length === 2 && parts[0] === 'public') parts.shift();
      return parts.join('.');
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
    if (isSign(token, '(', '[')) level += 1;
    if (isSign(token, ')', ']')) level -= 1;
    if (isSign(token, ',') && level === 0) parts.push([]);
    else parts.at(-1).push(token);
  }
  return parts;
}

/** The tokens outside every bracket, with the outermost brackets themselves. */
function outside(tokens) {
  let level = 0;
  return tokens.filter((token) => {
    if (isSign(token, ')', ']')) level -= 1;
    const keep = level === 0;
    if (isSign(token, '(', '[')) level += 1;
    return keep;
  });
}

/** Functions a backfill or a column default may call. Any other could change data on its own. */
const PLAIN_FUNCTIONS = new Set(
  ['NOW', 'CLOCK_TIMESTAMP', 'GEN_RANDOM_UUID', 'UUIDV7', 'COALESCE', 'NULLIF', 'LOWER', 'UPPER', 'TRIM', 'BTRIM', 'LENGTH', 'CHAR_LENGTH', 'SUBSTR', 'SUBSTRING', 'SPLIT_PART', 'CONCAT', 'ROUND', 'MAKE_INTERVAL', 'CAST', 'DATE_TRUNC', 'LEAST', 'GREATEST'],
);
/** Words that may stand before a bracket without being a function. */
const NOT_A_CALL = new Set(['IN', 'AND', 'OR', 'NOT', 'AS', 'IS', 'CASE', 'WHEN', 'THEN', 'ELSE', 'ON', 'WHERE', 'SET', 'DEFAULT', 'ANY', 'ALL', 'EXISTS', 'VARCHAR', 'CHAR', 'CHARACTER', 'NUMERIC', 'DECIMAL', 'TIMESTAMP', 'TIMESTAMPTZ', 'BIT', 'VARYING', 'VALUES', 'SELECT', 'FROM', 'JOIN']);

/** What a function of a migration may call too: counting, building a value, and the depth of triggers. */
const BODY_FUNCTIONS = new Set([...PLAIN_FUNCTIONS, 'PG_TRIGGER_DEPTH', 'COUNT', 'SUM', 'MIN', 'MAX', 'ABS', 'FORMAT', 'TO_JSONB', 'JSONB_BUILD_OBJECT']);
/** Words of a function body that may stand before a bracket. */
const BODY_WORDS = new Set(['IF', 'ELSIF', 'WHILE', 'RETURN', 'PERFORM', 'BY', 'USING', 'LIMIT', 'CHECK']);

const isCall = (tokens, i) => (tokens[i].type === 'word' || tokens[i].type === 'name') && isSign(tokens[i + 1], '(');

/** The first function that is called and not known. One with a schema is not the built-in one of that name. */
const unknownCall = (tokens, functions = PLAIN_FUNCTIONS, except = () => false) =>
  tokens.find(
    (token, i) =>
      isCall(tokens, i) &&
      !except(i) &&
      !NOT_A_CALL.has(token.up) &&
      !(token.up === 'CONFLICT' && tokens[i - 1]?.up === 'ON') &&
      (isSign(tokens[i - 1], '.') || !functions.has(token.up)),
  );

/** A call of a system function that reaches files, other sessions, settings or other databases. */
const systemCall = (tokens) => tokens.find((token, i) => isCall(tokens, i) && /^(DBLINK|PG_(?!TRIGGER_DEPTH$)|LO_|SET_CONFIG$|QUERY_TO_XML)/.test(token.value.toUpperCase()));

/** Functions and words that give a value whatever they are given, for the default of a required column. */
const FILLED_CALLS = new Set(['NOW', 'CLOCK_TIMESTAMP', 'GEN_RANDOM_UUID', 'UUIDV7', 'MAKE_INTERVAL', 'CAST']);
const FILLED_WORDS = new Set(['TRUE', 'FALSE', 'ARRAY', 'CURRENT_TIMESTAMP', 'CURRENT_DATE', 'CURRENT_USER', 'AS', 'PRECISION', 'VARYING', 'WITH', 'WITHOUT', 'TIME', 'ZONE']);

/** Whether a default is one of the forms that are never NULL: a literal, a cast, a list, now() and the like. */
function alwaysFilled(tokens) {
  return (
    tokens.length > 0 &&
    tokens.every((token, i) => {
      const before = tokens[i - 1];
      if (token.type === 'string' || token.type === 'number') return true;
      if (token.type === 'word') {
        if (isSign(tokens[i + 1], '(') && !isSign(before, ':') && before?.up !== 'AS') return FILLED_CALLS.has(token.up);
        // A type stands after `::` or AS, or before its own text: interval '1 day'.
        return FILLED_WORDS.has(token.up) || (token.up !== 'NULL' && (isSign(before, ':') || before?.up === 'AS' || tokens[i + 1]?.type === 'string'));
      }
      // `[` starts a list or belongs to a type, as in text[]; anywhere else it picks an element, or none.
      if (isSign(token, '[')) return before?.up === 'ARRAY' || isSign(before, '[', ',') || isSign(tokens[i + 1], ']');
      return isSign(token, '(', ')', ']', ',', ':', '+', '-');
    })
  );
}

/**
 * Judges one column that ALTER TABLE adds: it must not fail on the rows that are there, nor put a rule on
 * them.
 */
function addedColumn(read, statement, found) {
  read.take('IF', 'NOT', 'EXISTS');
  // A rule word that is not quoted is a rule, not a column of that name.
  if (['NOT', 'NULL', 'LIKE', 'CONSTRAINT', 'PRIMARY', 'UNIQUE', 'CHECK', 'FOREIGN', 'EXCLUDE'].includes(read.peek()?.up)) {
    return found.push(refuse('a new rule on filled data: ADD CONSTRAINT <name> CHECK (<column> IS NOT NULL) NOT VALID, and VALIDATE CONSTRAINT in a later migration', statement));
  }
  const column = read.name();
  if (column === undefined || read.done) return found.push(refuse('cannot read the added column', statement));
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
  if (notNull && !alwaysFilled(expression)) {
    found.push(refuse('a new required column needs a default that is never NULL (a literal, a list, now(), gen_random_uuid()): old rows and the old release have no value for it', statement));
  }
  const call = unknownCall(expression);
  if (call) found.push(refuse(`the default calls ${call.text}, which the guard does not know`, statement));
}

/** One action of ALTER TABLE. */
function alterAction(tokens, table, statement, found, known, migration) {
  const read = reader(tokens);
  const constraint = () => {
    const name = read.take('CONSTRAINT') ? read.name() : undefined;
    const rule = [['CHECK'], ['FOREIGN', 'KEY'], ['UNIQUE'], ['PRIMARY', 'KEY'], ['EXCLUDE']].some((words) => words.every((word, i) => read.peek(i)?.up === word));
    // A table of the same migration holds no row that the rule could refuse.
    if (rule && known.created.get(table) === migration) return true;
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
      if (!alwaysFilled(value)) found.push(removal('this default stops new rows from getting a value', statement));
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

/** What may stand around the body of a function. SET is not here: it would change a setting while it runs. */
const FUNCTION_OPTIONS = new Set(['LANGUAGE', 'AS', 'IMMUTABLE', 'STABLE', 'VOLATILE', 'STRICT', 'CALLED', 'ON', 'NULL', 'INPUT', 'RETURNS', 'SECURITY', 'INVOKER', 'DEFINER', 'PARALLEL', 'SAFE', 'RESTRICTED', 'UNSAFE', 'COST', 'ROWS']);

/** A function or procedure: its body runs later, so it may not remove data or build SQL from text. */
function functionBody(read, statement, found, known) {
  const no = (message) => found.push(refuse(message, statement));
  const name = read.name();
  if (name === undefined || read.group() === undefined) return no('cannot read the function');
  const rest = outside(read.rest());
  // RETURNS and the type it gives come first; everything after the type is an option.
  const options = rest.findIndex((t) => FUNCTION_OPTIONS.has(t.up) && t.up !== 'RETURNS');
  const isOption = (t, i) => FUNCTION_OPTIONS.has(t.up) || t.type === 'body' || t.type === 'number' || rest[i - 1]?.up === 'LANGUAGE';
  if (rest.some((t, i) => (t.up === 'SET' || i >= options) && !isOption(t, i))) return no('the guard does not know an option of this function');
  const after = (word) => {
    const places = rest.flatMap((t, i) => (t.up === word ? [i] : []));
    return places.length === 1 ? rest[places[0] + 1] : undefined;
  };
  const language = String(after('LANGUAGE')?.value ?? '').toLowerCase();
  if (language !== 'plpgsql' && language !== 'sql') return no('only plpgsql and sql functions can be read');
  const body = after('AS');
  if (body?.type !== 'body') return no('write the body of the function between $$ and $$');
  const { statements, why } = readSql(body.value);
  if (why) return no(`in the body of the function: ${why}`);
  for (const tokens of statements) {
    tokens.forEach((token, i) => {
      if (BANNED_IN_BODY.has(token.up)) no(`a function of a migration may not use ${token.up}`);
      if (token.up === 'UPDATE') {
        // Only a table made in the same migration: nothing in it can be older than this code.
        const target = reader(tokens.slice(i + 1)).name();
        if (known.created.get(target) !== known.now) no(`the function changes rows of ${target}, which this migration did not create`);
      }
      // SET belongs to an UPDATE; on its own it changes a setting of the connection.
      let start = i - 1;
      while (isSign(tokens[start - 1], '.')) start -= 2;
      if (token.up === 'SET' && tokens[start - 1]?.up !== 'UPDATE') no('a function of a migration may not change a setting');
    });
    // INSERT INTO table (columns): the table stands before a bracket and is not called.
    const noCall = (i) => {
      let start = i;
      while (isSign(tokens[start - 1], '.')) start -= 2;
      return BODY_WORDS.has(tokens[i].up) || (tokens[start - 1]?.up === 'INTO' && tokens[start - 2]?.up === 'INSERT');
    };
    const call = systemCall(tokens) ?? unknownCall(tokens, BODY_FUNCTIONS, noCall);
    if (call) no(`a function of a migration may not call ${call.text}, which the guard does not know`);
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
  // `column IS NULL`, joined to the rest by AND only.
  const empty = new Set(
    condition.filter((t, i) => condition[i + 1]?.up === 'IS' && condition[i + 2]?.up === 'NULL' && (i === 0 || condition[i - 1].up === 'AND') && (!condition[i + 3] || condition[i + 3].up === 'AND')).map(nameOf),
  );
  // With OR the condition can reach filled rows; BETWEEN and CASE hold an AND that does not join conditions.
  const or = condition.some((t) => ['OR', 'BETWEEN', 'CASE'].includes(t.up));
  const columns = set.map((part) => (isSign(part[1], '=') ? nameOf(part[0]) : undefined));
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
  const call = systemCall(tokens);
  if (call) return no(`calls ${call.text}, which a migration may not`);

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
    if (concurrently) {
      if (!known.apart) return no('CONCURRENTLY cannot run inside a transaction: give this migration the line `transaction = false`, with this statement alone in it');
      // A build that failed leaves a broken index: IF NOT EXISTS would skip it and call the migration done.
      if (mayExist || index === undefined) return no('CREATE INDEX CONCURRENTLY has a name and no IF NOT EXISTS, so that a build that failed is seen');
    }
    if (!unique || known.created.get(table) === migration) return;
    if (concurrently) return void known.concurrent.set(index, migration);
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
  // The harmless ones, each in its whole form: nothing may follow that was not read.
  const plain = (...types) => read.rest().every((t) => types.includes(t.type));
  if (read.take('CREATE', 'TYPE')) {
    const whole = read.name() !== undefined && read.take('AS') && (read.take('ENUM'), read.group() !== undefined) && read.done;
    return whole ? undefined : no('cannot read this type: CREATE TYPE name AS ENUM (...) or AS (...)');
  }
  if (read.take('CREATE', 'SEQUENCE') || read.take('CREATE', 'EXTENSION')) {
    ifNotExists();
    return read.name() !== undefined && plain('word', 'name', 'number') ? undefined : no();
  }
  if (read.take('CREATE', 'VIEW')) {
    const whole = read.name() !== undefined && (read.group(), read.take('AS', 'SELECT'));
    if (!whole || tokens.some((t) => ['INSERT', 'UPDATE', 'DELETE', 'MERGE', 'INTO'].includes(t.up))) return no('cannot read this view: CREATE VIEW name AS SELECT ...');
    return;
  }
  if (read.take('COMMENT', 'ON')) {
    const [is, text] = tokens.slice(-2);
    const target = tokens.slice(2, -2).every((t) => t.type === 'word' || t.type === 'name' || isSign(t, '.', ',', '(', ')'));
    return is?.up === 'IS' && (text.type === 'string' || text.up === 'NULL') && target ? undefined : no("cannot read this comment: COMMENT ON ... IS 'one plain text'");
  }
  if (read.take('ALTER', 'TYPE') && read.name() !== undefined && read.take('ADD', 'VALUE')) {
    ifNotExists();
    return plain('word', 'string') ? undefined : no();
  }
  if (['DROP', 'TRUNCATE', 'DELETE'].includes(tokens[0].up)) return found.push(removal('removes data or a part of the schema', statement));
  if (tokens[0].up === 'ALTER' && tokens.some((t) => t.up === 'RENAME')) return found.push(removal('renames: the running release still uses the old name', statement));
  return no();
}

// ------------------------------------------------------------------------------------------------ TypeScript

/**
 * A file with a migration only declares. Code that runs on its own, or the tools that change an object from
 * the outside, could put another `up` in the place of the one that was read.
 */
function declaresOnly(ts, file, helpers, keyOf, problem) {
  const DECLARES = ['ImportDeclaration', 'ExportDeclaration', 'FunctionDeclaration', 'ClassDeclaration', 'InterfaceDeclaration', 'TypeAliasDeclaration', 'EnumDeclaration', 'VariableStatement'];
  for (const statement of file.statements) {
    if (!DECLARES.some((kind) => statement.kind === ts.SyntaxKind[kind])) problem(statement, 'a file with a migration only declares: imports, types, functions, classes and constants');
  }
  const CHANGES = ['assign', 'defineProperty', 'defineProperties', 'setPrototypeOf', 'getPrototypeOf'];
  const walk = (node) => {
    const key = ts.isPropertyAssignment(node) || ts.isShorthandPropertyAssignment(node) || (ts.isMethodDeclaration(node) && ts.isObjectLiteralExpression(node.parent)) ? keyOf(node.name) : undefined;
    if (key === 'up' || key === 'down') problem(node, 'only the class of a migration has `up` and `down`');
    if (ts.isIdentifier(node)) {
      const { parent } = node;
      const own = !(ts.isPropertyAccessExpression(parent) && parent.name === node);
      if (own && ['Reflect', 'Proxy', 'eval', 'globalThis'].includes(node.text)) problem(parent, `${node.text} can replace what was read: keep it out of a file with a migration`);
      if (own && node.text === 'Function' && (ts.isNewExpression(parent) || ts.isCallExpression(parent))) problem(parent, 'code from text cannot be read');
      if (own && node.text === 'Object' && !(ts.isPropertyAccessExpression(parent) && !CHANGES.includes(parent.name.text)) && !ts.isTypeReferenceNode(parent)) problem(parent, 'this use of Object can replace what was read: keep it out of a file with a migration');
      // A helper of a migration is declared, called and exported. Any other use could give it another body.
      const plain = (ts.isFunctionDeclaration(parent) && parent.name === node) || (ts.isCallExpression(parent) && parent.expression === node) || ts.isExportSpecifier(parent);
      if (own && !plain && helpers.has(node.text)) problem(parent, `${node.text} is used by a migration: a file only declares, calls and exports it`);
    }
    ts.forEachChild(node, walk);
  };
  walk(file);
}

/**
 * Reads the migrations of the given sources. Returns what it refused, each with its file and line, and the
 * names of the migrations it read.
 */
export function checkSources(ts, sources) {
  const problems = [];
  const migrations = [];
  const scripts = [];
  const registered = [];
  // Migrations that run without a transaction.
  const apart = new Map();
  const mentions = [];

  for (const { path, text } of sources) {
    const file = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, /\.[jt]sx$/.test(path) ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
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

    // The name of a member as the program sees it, whatever its spelling. Undefined when it is worked out.
    const keyOf = (node) => {
      if (node === undefined) return undefined;
      if (ts.isIdentifier(node)) return node.text;
      if (ts.isComputedPropertyName(node)) return written(node.expression);
      return written(node);
    };
    const written = (node) => {
      if (ts.isStringLiteralLike(node) || ts.isNumericLiteral(node)) return node.text;
      if (ts.isIdentifier(node)) return constants.get(node.text);
      if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node)) return written(node.expression);
      if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
        const [left, right] = [written(node.left), written(node.right)];
        return left === undefined || right === undefined ? undefined : left + right;
      }
      return undefined;
    };

    const classesHere = new Set();
    // The functions of this file that its migrations call.
    const helpers = new Set();
    let holdsMigration = false;
    const visitClass = (node) => {
      const members = node.members;
      const isMigration =
        node.heritageClauses?.some((c) => c.types.some((t) => /(^|\.)MigrationInterface$/.test(t.expression.getText(file)))) ||
        // An ordinary class may count `up` and `down`. It is a migration when its name, or what these methods
        // take or do, says so. A class in a list of migrations that is not seen here is refused at the list.
        members.some(
          (m) =>
            ['up', 'down'].includes(keyOf(m.name)) &&
            (/\d{13}$/.test(node.name?.text ?? '') || /\bQueryRunner\b|\.query\b/.test(m.getText(file))),
        );
      if (!isMigration) return;
      holdsMigration = true;
      const name = node.name?.text ?? '';
      if (!name) return problem(node, 'a migration class needs a name');
      // A decorator, or code beside the class, can put another `up` in the place of the one that is read.
      if (ts.canHaveDecorators(node) && ts.getDecorators(node)?.length) return problem(node, 'a migration has no decorator');
      if (members.some((m) => ts.canHaveDecorators(m) && ts.getDecorators(m)?.length)) return problem(node, 'a migration has no decorator');
      // Only a class at the top of the file can be the one that the list names.
      if (ts.isSourceFile(node.parent)) classesHere.add(name);
      // TypeORM orders migrations by this number, and so does the guard.
      if (!/\d{13}$/.test(name)) return problem(node, 'a migration name ends in its time stamp of 13 digits');
      if (migrations.includes(name)) return problem(node, 'two migrations have the same name');
      migrations.push(name);
      if (node.heritageClauses?.some((c) => c.token === ts.SyntaxKind.ExtendsKeyword)) return problem(node, 'a migration may not extend a class: the guard cannot see what it inherits');
      for (const member of members) {
        const key = member.name && ts.isIdentifier(member.name) ? member.name.text : undefined;
        const plain = (member.modifiers ?? []).every((m) => [ts.SyntaxKind.AsyncKeyword, ts.SyntaxKind.PublicKeyword, ts.SyntaxKind.PrivateKeyword, ts.SyntaxKind.ReadonlyKeyword].includes(m.kind));
        const value = ts.isPropertyDeclaration(member) && member.initializer && ts.isAsExpression(member.initializer) ? member.initializer.expression : member.initializer;
        const field =
          (key === 'name' && value && ts.isStringLiteralLike(value) && value.text === name) ||
          (key === 'transaction' && [ts.SyntaxKind.TrueKeyword, ts.SyntaxKind.FalseKeyword].includes(value?.kind));
        const known = ts.isMethodDeclaration(member) ? key !== undefined && member.body && !member.asteriskToken : ts.isPropertyDeclaration(member) && field;
        if (!known || !plain) problem(member, 'a migration holds methods and nothing else, except `name` (the name of the class) and `transaction = false`');
        else if (key === 'transaction' && value.kind === ts.SyntaxKind.FalseKeyword) apart.set(name, at(member));
      }
      const up = members.filter((m) => ts.isMethodDeclaration(m) && keyOf(m.name) === 'up' && m.body);
      if (up.length !== 1) return problem(node, 'a migration has exactly one method `up`, written as a method');
      const methods = new Map(members.filter((m) => ts.isMethodDeclaration(m) && m.body).map((m) => [keyOf(m.name), m]));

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
            const { statements, why } = readSql(sql);
            if (why) return problem(expression, why);
            scripts.push({ where: at(expression), migration: name, statements });
            return;
          }
          // A function of this file, or a method of this class, read with the same rules.
          let helper;
          if (ts.isIdentifier(target) && !env.has(target.text)) helper = functions.get(target.text);
          if (ts.isPropertyAccessExpression(target) && target.expression.kind === ts.SyntaxKind.ThisKeyword) helper = methods.get(target.name.text);
          if (helper && ts.isIdentifier(target)) helpers.add(target.text);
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

    // Settings that change the schema without a migration, or bring migrations that nobody read.
    const setting = (node, key, value) => {
      if (key === 'synchronize' && value?.kind !== ts.SyntaxKind.FalseKeyword) problem(node, '`synchronize` changes the schema without a migration: it must be false');
      if (key === 'dropSchema' && value?.kind !== ts.SyntaxKind.FalseKeyword) problem(node, '`dropSchema` deletes the database');
      if (key === 'migrationsTransactionMode' && !(value && written(value) === 'each')) problem(node, "`migrationsTransactionMode` is 'each': a migration that fails half way must leave nothing behind");
      if (key !== 'migrations') return;
      if (value && ts.isArrayLiteralExpression(value)) {
        for (const element of value.elements) registered.push({ classesHere, where: at(element), text: element.getText(file) });
      } else if (!/^\w+\.flatMap\(\((\w+)\) => \1\.migrations\)$/.test(value?.getText(file) ?? '')) {
        problem(node, 'list the migration classes of this file by name, so that each one is read');
      }
    };
    const SETTINGS = ['synchronize', 'dropSchema', 'migrationsTransactionMode', 'migrations'];
    // A key that is worked out cannot be read. It matters in an object that sets up a connection: one that is
    // passed to `new DataSource` or to `super` of a class that extends it, typed `DatabaseParts` or
    // `DataSourceOptions`, or in a class that implements one of them. Names, fields, assignments, spreads,
    // `Object.assign` and `Object.freeze` are followed within this file. An object that comes from another
    // file, out of any other function call, or in through a parameter of a function is not followed.
    const PARTS = /\b(DatabaseParts|DataSourceOptions)\b/;
    const flows = new Map(); // name in this file -> every expression that can put something into it
    const roots = new Set(); // expressions, and classes, that are a connection or part of one
    const names = new Set();
    const queue = [];
    const flow = (name, value) => flows.set(name, [...(flows.get(name) ?? []), value]);
    const nameOf = (target) => {
      if (ts.isIdentifier(target)) return target.text;
      if (ts.isPropertyAccessExpression(target) && target.expression.kind === ts.SyntaxKind.ThisKeyword) return target.name.text;
      if (ts.isPropertyAccessExpression(target) || ts.isElementAccessExpression(target)) return nameOf(target.expression);
      return undefined;
    };
    const merges = (call) => ['Object.assign', 'Object.freeze'].includes(call.expression.getText(file));
    const follow = (name) => {
      if (name === undefined || names.has(name)) return; // each name once, so a cycle ends
      names.add(name);
      queue.push(name);
    };
    // Which names of this file stand inside an expression. A property name is not one.
    const handed = (node) => {
      if (ts.isIdentifier(node)) follow(node.text);
      else if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) follow(nameOf(node));
      else if (ts.isObjectLiteralExpression(node)) {
        for (const one of node.properties) {
          if (ts.isPropertyAssignment(one)) handed(one.initializer);
          else if (ts.isShorthandPropertyAssignment(one)) follow(one.name.text);
          else if (ts.isSpreadAssignment(one)) handed(one.expression);
        }
      } else if (ts.isCallExpression(node)) {
        if (merges(node)) node.arguments.forEach(handed);
      } else if (!ts.isFunctionLike(node)) ts.forEachChild(node, handed);
    };
    const connection = (node) => {
      roots.add(node);
      handed(node);
    };
    const parentOf = (node) => {
      let owner = node;
      while (owner && !ts.isClassLike(owner)) owner = owner.parent;
      return owner?.heritageClauses?.find((c) => c.token === ts.SyntaxKind.ExtendsKeyword)?.types[0].expression.getText(file);
    };
    const returned = (node) => {
      if (ts.isReturnStatement(node) && node.expression) connection(node.expression);
      else if (!ts.isFunctionLike(node)) ts.forEachChild(node, returned);
    };
    const collect = (node) => {
      if ((ts.isVariableDeclaration(node) || ts.isPropertyDeclaration(node)) && (ts.isIdentifier(node.name) || ts.isPrivateIdentifier(node.name))) {
        if (node.initializer) flow(node.name.text, node.initializer);
        if (node.type && PARTS.test(node.type.getText(file))) follow(node.name.text);
      }
      if (ts.isBinaryExpression(node) && node.operatorToken.kind >= ts.SyntaxKind.FirstAssignment && node.operatorToken.kind <= ts.SyntaxKind.LastAssignment) {
        const name = nameOf(node.left);
        if (name !== undefined) flow(name, node.right);
      }
      if (ts.isCallExpression(node) && node.expression.getText(file) === 'Object.assign' && node.arguments.length) {
        const name = nameOf(node.arguments[0]);
        if (name !== undefined) node.arguments.slice(1).forEach((value) => flow(name, value));
      }
      if (ts.isNewExpression(node) && /(^|\.)DataSource$/.test(node.expression.getText(file))) node.arguments?.forEach(connection);
      if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.SuperKeyword && /(^|\.)DataSource$/.test(parentOf(node) ?? '')) node.arguments.forEach(connection);
      if ((ts.isAsExpression(node) || ts.isSatisfiesExpression(node)) && PARTS.test(node.type.getText(file))) connection(node.expression);
      if (ts.isFunctionLike(node) && node.type && node.body && PARTS.test(node.type.getText(file))) {
        if (ts.isBlock(node.body)) returned(node.body);
        else connection(node.body);
      }
      if (ts.isClassLike(node) && node.heritageClauses?.some((c) => c.token === ts.SyntaxKind.ImplementsKeyword && PARTS.test(c.getText(file)))) roots.add(node);
      ts.forEachChild(node, collect);
    };
    collect(file);
    while (queue.length) for (const value of flows.get(queue.pop()) ?? []) connection(value);
    const configures = (node) => {
      // In such a class only its own members count, not the objects inside its methods.
      if (roots.has(node.parent) && ts.isClassLike(node.parent)) return true;
      for (let at = node; at.parent; at = at.parent) {
        if (roots.has(at) && !ts.isClassLike(at)) return true;
        const { parent } = at;
        if (ts.isCallExpression(parent) && parent.expression !== at && !merges(parent) && !roots.has(at)) return false;
      }
      return false;
    };
    const walk = (node) => {
      if (ts.isClassDeclaration(node) || ts.isClassExpression(node)) visitClass(node);
      if (ts.isPropertyAssignment(node) || ts.isShorthandPropertyAssignment(node) || ts.isPropertyDeclaration(node) || ts.isAccessor(node) || ts.isMethodDeclaration(node)) {
        const key = keyOf(node.name);
        if (key === undefined && !ts.isPrivateIdentifier(node.name) && configures(node)) problem(node, 'this key is worked out, so the guard cannot tell which setting it is: write its name');
        // A method of a class is behaviour of that class, not a setting of a connection.
        if (!(ts.isMethodDeclaration(node) && ts.isClassLike(node.parent))) {
          setting(node, key, ts.isPropertyAssignment(node) || ts.isPropertyDeclaration(node) ? node.initializer : undefined);
        }
      }
      if (ts.isBindingElement(node) && SETTINGS.includes(keyOf(node.propertyName ?? node.name))) problem(node, 'the list of migrations is written once, where the module declares it');
      // The title of a test may be any word.
      const title = ts.isCallExpression(node.parent ?? file) && /^(describe|it|test)$/.test(node.parent.expression.getText(file));
      if (ts.isStringLiteralLike(node) && ts.isCallExpression(node.parent) && !title && SETTINGS.includes(node.text)) problem(node, 'write this setting where the connection is made');
      // Other ways to the same settings, which the reading above would not see.
      const member = ts.isPropertyAccessExpression(node) ? node.name.text : ts.isElementAccessExpression(node) ? written(node.argumentExpression) : undefined;
      const gathered = ts.isArrowFunction(node.parent ?? file) && node.parent.body === node && node.parent.parent?.expression?.name?.text === 'flatMap';
      // `Object.prototype.hasOwnProperty.call(...)` only reads.
      const reads =
        ts.isPropertyAccessExpression(node) && node.expression.getText(file) === 'Object' &&
        ts.isPropertyAccessExpression(node.parent) && ['hasOwnProperty', 'toString'].includes(node.parent.name.text) &&
        ts.isPropertyAccessExpression(node.parent.parent) && node.parent.parent.name.text === 'call' &&
        ts.isCallExpression(node.parent.parent.parent) && node.parent.parent.parent.expression === node.parent.parent;
      if ((member === 'prototype' || member === '__proto__') && !reads) problem(node, 'changing a prototype can replace what was read');
      if (member === 'migrations' && !gathered) problem(node, 'the list of migrations is written once, where the module declares it');
      const assigned = ts.isBinaryExpression(node.parent ?? file) && node.parent.left === node && node.parent.operatorToken.kind >= ts.SyntaxKind.FirstAssignment && node.parent.operatorToken.kind <= ts.SyntaxKind.LastAssignment;
      const used = assigned || (ts.isCallExpression(node.parent ?? file) && node.parent.expression === node);
      // A class with no parent that calls its own method of this name does not reach a connection.
      let owner = node;
      while (owner && !ts.isClassLike(owner)) owner = owner.parent;
      const ownMethod =
        node.expression?.kind === ts.SyntaxKind.ThisKeyword && !assigned && owner && !owner.heritageClauses?.length &&
        owner.members.some((m) => ts.isMethodDeclaration(m) && keyOf(m.name) === member);
      if (['synchronize', 'dropSchema', 'migrationsTransactionMode'].includes(member) && used && !ownMethod) problem(node, 'the schema changes through migrations only');
      if (member === 'up' && assigned) problem(node, 'this can replace the method `up` that was read');
      if (ts.isIdentifier(node)) mentions.push({ node, name: node.text, problem });
      ts.forEachChild(node, walk);
    };
    walk(file);
    if (holdsMigration) declaresOnly(ts, file, helpers, keyOf, problem);
  }

  // A migration is named where it is declared and in its list. Any other use, in any file, could change it or
  // put another class under its name.
  for (const { node, name, problem } of mentions) {
    if (!migrations.includes(name)) continue;
    const { parent } = node;
    const declared = ts.isClassDeclaration(parent) && parent.name === node;
    const listed = ts.isArrayLiteralExpression(parent) && ts.isPropertyAssignment(parent.parent) && parent.parent.name.getText() === 'migrations';
    if (!declared && !listed) problem(parent, `${name} is a migration: its name stands at its class and in the list \`migrations\` only`);
  }

  // In the order in which they run, so that "a later migration" means what it says. `created` holds each new
  // table with the migration that made it: for every later one the table may be full.
  const known = { created: new Map(), notValid: new Map(), concurrent: new Map(), now: '', apart: false };
  const stamp = (name) => name.slice(-13);
  for (const { where, migration, statements } of [...scripts].sort((a, b) => stamp(a.migration).localeCompare(stamp(b.migration)))) {
    known.now = migration;
    known.apart = apart.has(migration);
    const found = [];
    for (const tokens of statements) judge(tokens, found, known, migration);
    for (const one of found) problems.push({ where, migration, ...one });
  }

  // Without a transaction a failure in the middle would leave half a migration, so there is no middle.
  for (const [migration, where] of apart) {
    const all = scripts.filter((script) => script.migration === migration).flatMap((script) => script.statements);
    if (all.length !== 1 || !all[0].some((t) => t.up === 'CONCURRENTLY')) {
      problems.push({ where, migration, ...refuse('a migration with `transaction = false` holds one CREATE INDEX CONCURRENTLY and nothing else', 'transaction = false') });
    }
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
      else if (/\.([cm]?[jt]s|[jt]sx)$/.test(name) && !/\.d\.[cm]?ts$/.test(name)) found.push({ path: relative(root, path), text: readFileSync(path, 'utf8') });
    }
  };
  for (const folder of ['libs', 'apps']) if (existsSync(join(root, folder))) walk(join(root, folder));
  return found;
}

function main(args) {
  const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
  const root = resolve(option('--root') ?? '.');
  let ts;
  try {
    ts = createRequire(join(root, 'package.json'))('typescript');
  } catch (error) {
    if (error.code !== 'MODULE_NOT_FOUND') throw error;
    process.stderr.write('Nothing was checked: TypeScript is not installed here. Run: docker compose run --rm --build tools node tooling/patterns/migration-guard.mjs\n');
    process.exitCode = 2;
    return;
  }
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
