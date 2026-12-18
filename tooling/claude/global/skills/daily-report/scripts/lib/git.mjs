/**
 * daily-report — read-only git.
 *
 * Every function here is a READ. The capture hooks must never mutate a repository: a logging system that can
 * change your tree is a logging system you have to audit before you can trust the log.
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

/** ASCII unit separator. A commit subject may contain anything EXCEPT a control character, so this is the one
 *  delimiter a commit message cannot forge. Written as an escape, never as a literal — an invisible byte in
 *  source defeats grep and silently breaks the next edit. */
const US = "\u001f";

/** Repository-local configuration is agent-controlled data (security review SEC-02): fsmonitor, hooks, external
 *  diff, textconv, pager and similar keys could run code. System config is ignored, those keys are forced off, and
 *  optional locks are not taken. */
const SAFE = ["-c", "core.fsmonitor=false", "-c", "core.hooksPath=/dev/null", "-c", "diff.external=",
  "-c", "core.pager=cat", "-c", "core.untrackedCache=false", "-c", "status.showUntrackedFiles=normal",
  "--no-pager"];
const SAFE_ENV = { ...process.env, GIT_CONFIG_NOSYSTEM: "1", GIT_OPTIONAL_LOCKS: "0", GIT_EXTERNAL_DIFF: "",
  GIT_PAGER: "cat", GIT_TERMINAL_PROMPT: "0" };
delete SAFE_ENV.GIT_DIR; delete SAFE_ENV.GIT_WORK_TREE;
function git(cwd, args) {
  const a = args[0] === "show" ? ["show", "--no-ext-diff", "--no-textconv", ...args.slice(1)] : args;
  try {
    return execFileSync("git", [...SAFE, ...a], {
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

export const isRepo = (cwd) => existsSync(join(cwd, ".git")) || git(cwd, ["rev-parse", "--git-dir"]) !== null;

export const branch = (cwd) => git(cwd, ["branch", "--show-current"]) || null;

/**
 * The HEAD commit as facts, not as the string the user typed.
 *
 * A hook fires AFTER the commit, so `git log -1` is the authority: it survives `--amend`, a message rewritten
 * by a template, a pre-commit hook that changed files, and a heredoc the tool call only partially contained.
 * Parsing the argv instead would record what was REQUESTED rather than what landed.
 */
export function headCommit(cwd) {
  const raw = git(cwd, ["log", "-1", `--format=%H${US}%h${US}%an${US}%aI${US}%s`]);
  if (!raw) return null;
  // The subject goes LAST so that a separator-shaped byte inside it could never shift the earlier fields.
  const [sha, short, author, authoredAt, ...rest] = raw.split(US);
  const subject = rest.join(US);
  const shortstat = git(cwd, ["show", "--shortstat", "--format=", "HEAD"]) ?? "";
  const files = git(cwd, ["show", "--name-only", "--format=", "HEAD"])?.split("\n").filter(Boolean) ?? [];
  const m = /(\d+) files? changed(?:, (\d+) insertions?\(\+\))?(?:, (\d+) deletions?\(-\))?/.exec(shortstat);
  return {
    sha,
    short,
    subject: subject.slice(0, 120),
    author,
    authoredAt,
    // Bounded on purpose: a 700-file merge must not put 700 paths in the ledger.
    files: files.slice(0, 20),
    fileCount: m ? Number(m[1]) : files.length,
    insertions: m && m[2] ? Number(m[2]) : 0,
    deletions: m && m[3] ? Number(m[3]) : 0,
    truncatedFiles: files.length > 20,
  };
}

/** Does this sha exist in this repo? The V1 validator rule. */
export const shaExists = (cwd, sha) => git(cwd, ["cat-file", "-e", `${sha}^{commit}`]) !== null;

/** The subject of a given sha, so V1 can check the entry still describes the commit it cites. */
export const subjectOf = (cwd, sha) => git(cwd, ["log", "-1", "--format=%s", sha]);

/** Commits on HEAD not present on the tracked upstream — the evidence behind an `unpushed` status. */
export function unpushedCount(cwd) {
  const upstream = git(cwd, ["rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{u}"]);
  if (!upstream) return null; // no upstream configured, so "unpushed" is not a meaningful claim
  const out = git(cwd, ["rev-list", "--count", `${upstream}..HEAD`]);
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
