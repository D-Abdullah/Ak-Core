/**
 * daily-report — read-only git.
 *
 * Every function here is a READ. The capture hooks must never mutate a repository: a logging system that can
 * change your tree is a logging system you have to audit before you can trust the log.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { redactSecrets } from "./redact.mjs";

/** ASCII unit separator. A commit subject may contain anything EXCEPT a control character, so this is the one
 *  delimiter a commit message cannot forge. Written as an escape, never as a literal — an invisible byte in
 *  source defeats grep and silently breaks the next edit. */
const US = "\u001f";

/** Repository-local configuration is agent-controlled data (security reviews SEC-02, SEC-04, SEC-05). Only plumbing
 *  commands are used (rev-parse, symbolic-ref, cat-file, diff-tree, rev-list): none of them verifies signatures,
 *  runs a pager, textconv or external diff, or reads the working tree. The -c overrides and the environment stay as
 *  defence in depth: signature programs are /bin/false, lazy fetches of missing objects and every transport are off,
 *  system config is ignored and no optional lock is taken. */
const SAFE = ["-c", "core.fsmonitor=false", "-c", "core.hooksPath=/dev/null", "-c", "diff.external=",
  "-c", "core.pager=cat", "-c", "core.untrackedCache=false", "-c", "log.showSignature=false",
  "-c", "gpg.program=/bin/false", "-c", "gpg.ssh.program=/bin/false", "-c", "gpg.x509.program=/bin/false",
  "-c", "core.sshCommand=/bin/false", "-c", "protocol.allow=never", "--no-pager"];
const SAFE_ENV = { ...process.env, GIT_CONFIG_NOSYSTEM: "1", GIT_OPTIONAL_LOCKS: "0", GIT_EXTERNAL_DIFF: "",
  GIT_PAGER: "cat", GIT_TERMINAL_PROMPT: "0", GIT_NO_LAZY_FETCH: "1", GIT_ALLOW_PROTOCOL: "none",
  GIT_SSH_COMMAND: "/bin/false", GIT_SSH: "/bin/false", GIT_ASKPASS: "/bin/false", SSH_ASKPASS: "/bin/false" };
for (const k of ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE", "GIT_OBJECT_DIRECTORY", "GIT_ALTERNATE_OBJECT_DIRECTORIES",
  "GIT_CONFIG", "GIT_CONFIG_PARAMETERS", "GIT_CONFIG_COUNT", "GIT_EXEC_PATH"]) delete SAFE_ENV[k];
function git(cwd, args) {
  try {
    return execFileSync("git", [...SAFE, ...args], {
      cwd,
      env: SAFE_ENV,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 3_000,
    }).trim();
  } catch {
    return null;
  }
}
const isSha = (s) => /^[0-9a-f]{40}([0-9a-f]{24})?$/.test(s ?? "");

export const isRepo = (cwd) => existsSync(join(cwd, ".git")) || git(cwd, ["rev-parse", "--git-dir"]) !== null;

export const branch = (cwd) => git(cwd, ["symbolic-ref", "--short", "-q", "--end-of-options", "HEAD"]) || null;

/** Parse a raw commit object (`git cat-file commit`): parents, author, timestamp and subject. */
function parseCommit(raw) {
  const cut = raw.indexOf("\n\n");
  const head = cut < 0 ? raw : raw.slice(0, cut);
  const body = cut < 0 ? "" : raw.slice(cut + 2);
  const parents = []; let author = "", authoredAt = null;
  for (const line of head.split("\n")) {
    if (line.startsWith("parent ")) parents.push(line.slice(7));
    else if (line.startsWith("author ")) {
      const m = /^author (.*) <[^>]*> (\d+) [+-]\d{4}$/.exec(line);
      if (m) { author = m[1]; authoredAt = new Date(Number(m[2]) * 1000).toISOString(); }
    }
  }
  // SEC-07: a crafted object could carry any text here; only well-formed object ids are accepted.
  if (!parents.every(isSha)) return null;
  return { parents, author, authoredAt, subject: (body.split("\n")[0] ?? "").trim() };
}

/**
 * The HEAD commit as facts, not as the string the user typed.
 *
 * A hook fires AFTER the commit, so the commit object HEAD points to is the authority: it survives `--amend`, a
 * message rewritten by a template, a pre-commit hook that changed files, and a heredoc the tool call only partially
 * contained. Parsing the argv instead would record what was REQUESTED rather than what landed.
 */
export function headCommit(cwd) {
  const sha = git(cwd, ["rev-parse", "--verify", "-q", "--end-of-options", "HEAD^{commit}"]);
  if (!isSha(sha)) return null;
  const raw = git(cwd, ["cat-file", "commit", "--end-of-options", sha]);
  if (raw === null) return null;
  const c = parseCommit(raw);
  if (!c) return null;
  const short = git(cwd, ["rev-parse", "--short", "--end-of-options", sha]) || sha.slice(0, 7);
  // SEC-07: one validated commit id and no parent taken from object text; git resolves the first parent itself.
  const numstat = git(cwd, ["diff-tree", "--no-ext-diff", "--no-textconv", "--no-renames", "--root", "-r", "--numstat",
    "--end-of-options", sha]) ?? "";
  const rows = numstat.split("\n").filter((l) => /^(\d+|-)\t(\d+|-)\t/.test(l));
  const files = rows.map((l) => l.split("\t").slice(2).join("\t"));
  const sum = (i) => rows.reduce((n, l) => n + (Number(l.split("\t")[i]) || 0), 0);
  return {
    sha,
    short,
    // SEC-08: mask secret shapes in the FULL subject first; truncating first could cut a token below the pattern.
    subject: redactSecrets(c.subject).slice(0, 120),
    author: c.author,
    authoredAt: c.authoredAt,
    // Bounded on purpose: a 700-file merge must not put 700 paths in the ledger.
    files: files.slice(0, 20),
    fileCount: files.length,
    insertions: sum(0),
    deletions: sum(1),
    truncatedFiles: files.length > 20,
  };
}

/**
 * R-98: did a `git commit` just move HEAD to `sha`? The newest HEAD reflog record must be a commit-type update
 * (commit, commit (amend), commit (initial), commit (merge)) whose new value is `sha`, written within this tool
 * call (`durationMs` plus a small allowance). The reflog file is read directly; no git program runs.
 */
export function headReflogShowsNewCommit(cwd, sha, durationMs = 0) {
  const rel = git(cwd, ["rev-parse", "--git-path", "logs/HEAD"]);
  if (!rel) return false;
  let text = "";
  try { text = readFileSync(isAbsolute(rel) ? rel : join(cwd, rel), "utf8"); } catch { return false; }
  const last = text.trimEnd().split("\n").pop() ?? "";
  const m = /^([0-9a-f]{40,64}) ([0-9a-f]{40,64}) .*> (\d+) [+-]\d{4}\t(.*)$/.exec(last);
  if (!m || m[2] !== sha || !/^commit( \((amend|initial|merge)\))?: /.test(m[4])) return false;
  const age = Date.now() / 1000 - Number(m[3]);
  return age >= -5 && age <= Math.max(0, durationMs) / 1000 + 30;
}

/** Does this sha exist in this repo? The V1 validator rule. */
export const shaExists = (cwd, sha) => /^[0-9a-f]{4,64}$/.test(sha ?? "") && git(cwd, ["cat-file", "-e", "--end-of-options", `${sha}^{commit}`]) !== null;

/** The subject of a given sha, so V1 can check the entry still describes the commit it cites. */
export function subjectOf(cwd, sha) {
  if (!/^[0-9a-f]{4,64}$/.test(sha ?? "")) return null;
  const full = git(cwd, ["rev-parse", "--verify", "-q", "--end-of-options", `${sha}^{commit}`]);
  if (!isSha(full)) return null;
  const raw = git(cwd, ["cat-file", "commit", "--end-of-options", full]);
  return raw === null ? null : parseCommit(raw)?.subject ?? null;
}

/** Commits on HEAD not present on the tracked upstream — the evidence behind an `unpushed` status. */
export function unpushedCount(cwd) {
  const upstream = git(cwd, ["rev-parse", "--abbrev-ref", "--symbolic-full-name", "--end-of-options", "@{u}"]);
  if (!upstream) return null; // no upstream configured, so "unpushed" is not a meaningful claim
  const out = git(cwd, ["rev-list", "--count", "--end-of-options", `${upstream}..HEAD`]);
  return out === null ? null : Number(out);
}

/**
 * `type(scope): summary` → an area label for the worklog.
 *
 * The commit convention already carries this, so the area is DERIVED rather than guessed. Scope wins because it
 * names the surface a manager recognises ("admin", "web"); the type is the fallback.
 */
export function areaFromSubject(subject) {
  const m = /^(\w+)(?:\(([^)]+)\))?!?:\s*(.+)$/.exec(subject ?? "");
  if (!m) return { area: "general", summary: (subject ?? "").trim() };
  return { area: (m[2] ?? m[1]).trim(), summary: m[3].trim(), type: m[1] };
}
