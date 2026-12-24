/**
 * daily-report — the evidence ledger.
 *
 * `worklog.md` is prose for a human. This file is the machine record underneath it, and it is what makes the
 * report's hard block possible: a bullet may claim "gates green" only if a `command` event with exit 0 is here,
 * and may cite a sha only if a `commit` event recorded it and git still resolves it.
 *
 * Append-only JSONL, one event per line. A single `appendFileSync` of a line ending in "\n" is atomic for the
 * sizes involved (well under PIPE_BUF), so concurrent sessions need no lock to append — only the human worklog,
 * which is read-modify-write, needs one.
 *
 * A malformed line is SKIPPED, never fatal: the ledger is diagnostic infrastructure, and one bad line must not
 * take down the reporting for a whole day.
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";

/** Event kinds. Keep this closed — the validator switches on it. */
export const KINDS = ["commit", "command", "session", "entry", "report"];

/** Local calendar day (not UTC): the report groups by the day you actually worked. */
export function today(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function append(ledgerPath, event) {
  const line = JSON.stringify({
    at: new Date().toISOString(),
    day: today(),
    ...event,
  });
  mkdirSync(dirname(ledgerPath), { recursive: true });
  appendFileSync(ledgerPath, `${line}\n`);
  return line;
}

export function read(ledgerPath) {
  if (!existsSync(ledgerPath)) return [];
  const out = [];
  for (const line of readFileSync(ledgerPath, "utf8").split("\n")) {
    if (!line.trim()) continue;
    try {
      out.push(JSON.parse(line));
    } catch {
      // A truncated final line (power loss mid-write) or a hand-edit. Skip it and keep going.
    }
  }
  return out;
}

export const byKind = (events, kind) => events.filter((e) => e.kind === kind);
export const byDay = (events, day) => events.filter((e) => e.day === day);

/** Has this commit already been recorded? The idempotency guard for the commit hook. */
export const hasCommit = (events, sha) => events.some((e) => e.kind === "commit" && e.sha === sha);

/** Has this session already been flushed? Stops a SessionEnd hook double-writing on a retry. */
export const hasSessionFlush = (events, sessionId) =>
  events.some((e) => e.kind === "session" && e.phase === "flush" && e.sessionId === sessionId);

/**
 * Gate-shaped commands only.
 *
 * Recording every Bash call would make the ledger a shell history and bury the evidence that matters. A command
 * earns a `command` event when it is the kind of thing a report would CLAIM: a build, a typecheck, a lint, a
 * test, a migration, or one of this repo's audit gates. Everything else is noise.
 */
const GATE_PATTERNS = [
  /^(?:pnpm (?:exec )?|npx )?turbo run\b/,
  /^pnpm (?:run )?(?:build|lint|typecheck|test|gates?|migrate|format)\b/,
  /^pnpm (?:run )?audit:/,
  /^node (?:\.\/)?(?:tools|scripts)\/[\w./-]*(?:gate|audit|verify|score|print-pdf|measure)[\w./-]*\.mjs\b/,
  /^npx (?:tsc|eslint|vitest|playwright)\b/,
  /^git (?:push|merge|rebase)\b/,
];
const GATE_NAMES = ["turbo", "pnpm-gate", "pnpm-audit", "node-gate", "npx-tool", "git-publish"];

/**
 * The simple commands a shell line would actually run, as argv arrays (Codex review 5, R-98).
 * Quotes and backslashes are honoured, so `printf "pnpm test"` is one printf with one argument, never a gate.
 * Separators: ; & | && || newlines and parentheses. Leading VAR=value assignments and `env` are skipped.
 * Anything this small lexer cannot read safely (an unterminated quote) yields no invocations at all.
 */
export function invocations(cmd) {
  return (segments(cmd) ?? []).map((s) => s.argv).filter((argv) => argv.length);
}

/**
 * The simple commands with the shell operator before and after each one (SEC-09, R-113). Returns null when the
 * line cannot be attributed safely: an unterminated quote, a subshell or group `( )`, command substitution `$(` or a
 * backtick.
 */
export function segments(cmd) {
  const s = String(cmd ?? "");
  const out = []; let argv = []; let tok = null; let q = null; let op = null;
  const endTok = () => { if (tok !== null) { argv.push(tok); tok = null; } };
  const endCmd = (next) => {
    endTok();
    const a = stripPrefix(argv);
    if (argv.length) { out.push({ argv: a, before: op, after: next }); argv = []; op = next; return; }
    // A line break after a binary operator can be a continuation.
    if (next && !(next === ";" && ["&&", "||", "|"].includes(op))) op = next;
  };
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q === "'") { if (c === "'") q = null; else tok += c; continue; }
    if (q === '"') {
      if (c === '"') q = null;
      else if (c === "\\" && i + 1 < s.length) tok += s[++i];
      else if (c === "`" || (c === "$" && s[i + 1] === "(")) return null;
      else tok += c;
      continue;
    }
    if (c === "'" || c === '"') { q = c; tok = tok ?? ""; continue; }
    if (c === "\\" && i + 1 < s.length) { tok = (tok ?? "") + s[++i]; continue; }
    if (c === "`" || c === "(" || c === ")" || (c === "$" && s[i + 1] === "(")) return null;
    if (c === "#" && tok === null) { while (i < s.length && s[i] !== "\n") i++; endCmd(";"); continue; }
    if (c === "&" && s[i + 1] === "&") { endCmd("&&"); i++; continue; }
    if (c === "|" && s[i + 1] === "|") { endCmd("||"); i++; continue; }
    if (c === "|") { endCmd("|"); continue; }
    if (c === "&") {
      if (s[i - 1] === ">" || s[i + 1] === ">") { tok = (tok ?? "") + c; continue; } // 2>&1, &>file
      endCmd("&"); continue;
    }
    if (c === ";" || c === "\n") { endCmd(";"); continue; }
    if (/\s/.test(c)) { endTok(); continue; }
    tok = (tok ?? "") + c;
  }
  if (q) return null;
  endCmd(null);
  return out;
}

function stripPrefix(a) {
  let i = 0;
  while (i < a.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(a[i])) i++;
  if (a[i] === "env") { i++; while (i < a.length && (/^[A-Za-z_][A-Za-z0-9_]*=/.test(a[i]) || a[i].startsWith("-"))) i++; }
  return a.slice(i);
}

/**
 * SEC-09 / R-113: may the whole Bash exit status be read as this gate's result? Only when the gate actually ran and
 * nothing after it can change the status: not after `||` or in a pipeline, not backgrounded, and every later command
 * is joined only by `&&` (so a later success implies the gate succeeded, and a gate failure stops the chain).
 */
export function gateExitAttributable(cmd) {
  const segs = segments(cmd);
  if (!segs) return false;
  const k = segs.findIndex((sg) => GATE_PATTERNS.some((re) => re.test(sg.argv.join(" "))));
  if (k < 0) return false;
  if (["||", "|", "&"].includes(segs[k].before)) return false;
  // SEC-13: every earlier command must be joined by `&&`, or be an allowlisted `cd`; a command that can end the
  // shell or change how its status is reported (exit, exec, return, trap, set, eval, source, .) disqualifies the line;
  // `command` and `builtin` can run any of these; `command -v` and `command -V` only look a name up.
  for (let i = 0; i < k; i++) {
    const [name, option] = segs[i].argv;
    if (name === "command" && (option === "-v" || option === "-V") && segs[i].after === "&&") continue;
    if (["exit", "exec", "return", "trap", "set", "eval", "source", ".", "command", "builtin"].includes(name)) return false;
    // An assignment alone (no name) before the gate cannot change the status of the gate.
    if (segs[i].after !== "&&" && name !== undefined && name !== "cd") return false;
  }
  for (let i = k; i < segs.length; i++) {
    const after = segs[i].after;
    if (after === null || (after === ";" && i === segs.length - 1)) continue;
    if (after !== "&&") return false;
  }
  return true;
}

/** The first invocation in a command line that is a gate, with its gate name, or null. */
export function gateInvocation(cmd) {
  for (const argv of invocations(cmd)) {
    const line = argv.join(" ");
    const k = GATE_PATTERNS.findIndex((re) => re.test(line));
    if (k >= 0) return { argv, gate: GATE_NAMES[k] };
  }
  return null;
}
export const isGateCommand = (cmd) => gateInvocation(cmd) !== null;
/** The gate name of the first gate invocation (stored instead of the command text, SEC-03). */
export const gateName = (cmd) => gateInvocation(cmd)?.gate ?? null;

/** Is there an actual `git commit` invocation (not --dry-run, not help)? Global git options are skipped. */
export function isCommitInvocation(cmd) {
  return invocations(cmd).some((a) => {
    if (a[0] !== "git") return false;
    let i = 1;
    while (i < a.length && a[i].startsWith("-")) { i += ["-C", "-c", "--git-dir", "--work-tree", "--namespace"].includes(a[i]) ? 2 : 1; }
    if (a[i] !== "commit") return false;
    return !a.slice(i + 1).some((x) => x === "--dry-run" || x === "-h" || x === "--help");
  });
}

/**
 * A short stable id for a command, so a worklog bullet can cite it as `cmd:<id>`.
 * The id holds only fixed vocabulary (security review SEC-06): the gate name's tool word plus the allowlisted task
 * words found in the command, so no user text (paths, values, quoted strings, secrets) is ever stored.
 * `pnpm turbo run lint typecheck` -> `turbo-run-lint-typecheck`; `TOKEN="x y" pnpm test --token z` -> `test`.
 */
const TASK_WORDS = new Set(["turbo", "pnpm", "npm", "npx", "node", "git", "tsc", "eslint", "vitest", "playwright",
  "run", "build", "lint", "typecheck", "test", "tests", "e2e", "unit", "gate", "gates", "migrate", "format", "audit",
  "verify", "score", "measure", "check", "push", "merge", "rebase"]);
export function commandId(cmd) {
  // Only the gate invocation's own argv counts (R-98), still filtered to the fixed vocabulary (SEC-06).
  const inv = gateInvocation(cmd);
  const words = (inv ? inv.argv.join(" ") : "").toLowerCase().split(/[^a-z0-9]+/).filter((w) => TASK_WORDS.has(w));
  const seen = []; for (const w of words) if (!seen.includes(w)) seen.push(w);
  const id = (seen[0] === "pnpm" && seen[1] && seen[1] !== "run" ? seen.slice(1) : seen[0] === "pnpm" && seen[1] === "run" ? seen.slice(2) : seen)
    .join("-").slice(0, 48);
  return id || gateName(cmd) || "command";
}

/** Every distinct successful command id on a day — what V2 checks a `cmd:` tag against. */
export function successfulCommandIds(events, day = null) {
  const scoped = day ? byDay(events, day) : events;
  return new Set(
    byKind(scoped, "command")
      .filter((e) => e.exitCode === 0 && e.kind === "command")
      .map((e) => e.id),
  );
}

/** Every sha recorded on a day, with its subject — the raw material for V1. */
export function commitsOf(events, day = null) {
  const scoped = day ? byDay(events, day) : events;
  return byKind(scoped, "commit");
}
