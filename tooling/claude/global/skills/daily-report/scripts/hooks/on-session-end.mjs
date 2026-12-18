#!/usr/bin/env node
/**
 * daily-report — SessionEnd hook: flush work that never got logged.
 *
 * The commit hook covers committed work. This is the safety net for the rest: a session that edited files, ran
 * gates, and ended without committing would otherwise leave the day silent — which is exactly what happened
 * before this skill existed.
 *
 * What it writes is marked `[auto-draft]` and contains only what it can PROVE from the ledger and from git:
 * which gate-shaped commands ran (never the working tree, SEC-02) and whether they passed. It never guesses intent, and
 * the report lists auto-drafts separately so a machine summary is never presented as a reviewed claim.
 *
 * Same contract as the commit hook: exit 0 always, silent, read-only, idempotent per session id.
 */
import { redactSecrets } from "../lib/redact.mjs";
const DEBUG = process.env.DAILY_REPORT_HOOK_DEBUG === "1";

function readStdin(timeoutMs = 1_500) {
  return new Promise((resolve) => {
    if (process.stdin.isTTY) return resolve("");
    let data = "";
    const done = (v) => { try { process.stdin.pause(); } catch { /* ignore */ } resolve(v); };
    const timer = setTimeout(() => done(data), timeoutMs);
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (c) => { data += c; });
    process.stdin.on("end", () => { clearTimeout(timer); done(data); });
    process.stdin.on("error", () => { clearTimeout(timer); done(data); });
    process.stdin.resume();
  });
}

async function main() {
  const raw = await readStdin();
  let hook = {};
  try { hook = raw.trim() ? JSON.parse(raw) : {}; } catch { /* ignore */ }

  const cwd = hook.cwd ?? process.cwd();
  const sessionId = hook.session_id ?? hook.sessionId ?? `anon-${process.ppid}`;

  const [{ ensureDirs }, ledger, git, { appendEntry }] = await Promise.all([
    import("../lib/paths.mjs"),
    import("../lib/ledger.mjs"),
    import("../lib/git.mjs"),
    import("../worklog.mjs"),
  ]);

  if (!git.isRepo(cwd)) return;
  const paths = ensureDirs(cwd);
  const events = ledger.read(paths.ledger);

  if (ledger.hasSessionFlush(events, sessionId)) return; // this session was already flushed

  const day = ledger.today();
  const mine = events.filter((e) => e.sessionId === sessionId);
  const commits = mine.filter((e) => e.kind === "commit");
  const commands = mine.filter((e) => e.kind === "command");

  // Committed work is already logged, entry by entry. Nothing to add.
  if (commits.length > 0) {
    ledger.append(paths.ledger, { kind: "session", phase: "flush", projectPath: cwd, sessionId, skipped: "commits-already-logged", commits: commits.length });
    return;
  }

  // SEC-02: no `git status` here. Status reads the working tree and can run repository-configured filters and
  // fsmonitor commands in an agent-controlled repository; the draft relies on ledger evidence only.
  const dirty = [];
  // Nothing measurable happened: no gate ran and the tree is clean. Silence is the correct output.
  if (dirty.length === 0 && commands.length === 0) {
    ledger.append(paths.ledger, { kind: "session", phase: "flush", projectPath: cwd, sessionId, skipped: "no-evidence" });
    return;
  }

  const passed = commands.filter((c) => c.exitCode === 0);
  const failed = commands.filter((c) => c.exitCode !== 0);
  const parts = [];
  if (dirty.length) parts.push(`${dirty.length} file(s) changed and not committed`);
  if (passed.length) parts.push(`${passed.length} gate command(s) passed`);
  if (failed.length) parts.push(`${failed.length} failed`);

  appendEntry({
    text: `session ended without a commit — ${parts.join(", ")}. Review and rewrite this line, or delete it.`,
    area: "session",
    // `open` on purpose: an unreviewed machine draft is precisely an open item, and that is what puts it in
    // front of you in the report's Next section instead of letting it pass as finished work.
    status: "open",
    autoDraft: true,
    files: dirty.slice(0, 5).map((f) => f.path),
    cmds: [...new Set(passed.map((c) => c.id))].slice(0, 4),
    project: cwd,
    day,
  });

  ledger.append(paths.ledger, {
    kind: "session",
    phase: "flush",
    projectPath: cwd,
    sessionId,
    dirtyFiles: dirty.length,
    commandsPassed: passed.length,
    commandsFailed: failed.length,
  });

  if (DEBUG) process.stderr.write(`[daily-report] session flush: ${parts.join(", ")}\n`);
}

main()
  .catch((e) => { if (DEBUG) process.stderr.write(`[daily-report] session hook error: ${redactSecrets(e?.stack ?? e)}\n`); })
  .finally(() => process.exit(0));
