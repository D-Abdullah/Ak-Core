#!/usr/bin/env node
/**
 * daily-report — PostToolUse(Bash) hook: one worklog entry per real commit.
 *
 * A commit is the natural unit of "work done", and it is EVIDENCE: it has a sha, a subject that already follows
 * `type(scope): summary`, a file list and a diffstat. Capturing here means the log is written when the work
 * happens instead of reconstructed at report time — which is how the 2026-08-11 log had to be assembled.
 *
 * It also records gate-shaped commands (build / lint / typecheck / audit / migrate), because the report is only
 * allowed to claim "gates green" when a `command` event with exit 0 exists to back it.
 *
 * CONTRACT WITH THE HARNESS — never violate these:
 *   • exit 0 ALWAYS. A logging hook that can fail a tool call is worse than no logging hook.
 *   • no stdout on the happy path (stdout from a PostToolUse hook is shown to the model).
 *   • never mutate the repository; git is read-only here.
 *   • idempotent: the same sha can be delivered twice (a retry, an amend) and must produce one entry.
 */
import { appendFileSync } from "node:fs";

const DEBUG = process.env.DAILY_REPORT_HOOK_DEBUG === "1";

/** Read the hook payload from stdin, with a hard timeout so a stuck pipe cannot hang the tool call. */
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
  try { hook = raw.trim() ? JSON.parse(raw) : {}; } catch { /* a non-JSON payload is not our problem */ }

  // Claude Code sends snake_case; older builds and some harnesses send camelCase. Same normalisation the repo's
  // own .claude/helpers/hook-handler.cjs performs.
  const toolInput = hook.tool_input ?? hook.toolInput ?? {};
  const command = String(toolInput.command ?? "");
  const cwd = hook.cwd ?? process.cwd();
  const sessionId = hook.session_id ?? hook.sessionId ?? null;
  const exitCode = Number(hook.tool_response?.exitCode ?? hook.toolResponse?.exitCode ?? 0);

  if (!command) return;

  const [{ ensureDirs }, ledger, git, { appendEntry }, { redactCommand, hasSecretShape }] = await Promise.all([
    import("../lib/paths.mjs"),
    import("../lib/ledger.mjs"),
    import("../lib/git.mjs"),
    import("../worklog.mjs"),
    import("../lib/redact.mjs"),
  ]);

  if (!git.isRepo(cwd)) return;
  const paths = ensureDirs(cwd);
  const events = ledger.read(paths.ledger);

  // ---- gate-shaped command: record the claim's evidence, no worklog line
  if (ledger.isGateCommand(command)) {
    ledger.append(paths.ledger, {
      kind: "command",
      projectPath: cwd,
      sessionId,
      // SEC-03: only an id derived from the redacted command and the gate name; never the command text.
      id: hasSecretShape(ledger.commandId(redactCommand(command))) ? "redacted" : ledger.commandId(redactCommand(command)),
      gate: ledger.gateName(command),
      exitCode,
    });
  }

  // ---- a commit: one entry, deduped by the sha git actually produced
  if (!/\bgit\b[^|;]*\bcommit\b/.test(command)) return;
  if (exitCode !== 0) return; // a failed commit is not work done

  const head = git.headCommit(cwd);
  if (!head) return;
  if (ledger.hasCommit(events, head.sha)) return; // already logged (retry, or --amend of a logged commit)

  const { area, summary } = git.areaFromSubject(head.subject);
  const unpushed = git.unpushedCount(cwd);

  ledger.append(paths.ledger, {
    kind: "commit",
    projectPath: cwd,
    sessionId,
    sha: head.sha,
    short: head.short,
    subject: head.subject,
    branch: git.branch(cwd),
    files: head.files,
    fileCount: head.fileCount,
    insertions: head.insertions,
    deletions: head.deletions,
    truncatedFiles: head.truncatedFiles,
    unpushed,
  });

  appendEntry({
    text: summary,
    area,
    // `unpushed` is a real status, not a guess: it is the count of commits ahead of the tracked upstream. With no
    // upstream configured the claim is meaningless, so it stays `done`.
    status: unpushed && unpushed > 0 ? "unpushed" : "done",
    shas: [head.short],
    metrics: [`files=${head.fileCount}`, `diff=+${head.insertions}/-${head.deletions}`],
    project: cwd,
  });

  if (DEBUG) process.stderr.write(`[daily-report] logged ${head.short} ${head.subject}\n`);
}

main()
  .catch((e) => {
    // Failure is silent by design; DAILY_REPORT_HOOK_DEBUG=1 surfaces it on stderr for diagnosis.
    if (DEBUG) process.stderr.write(`[daily-report] hook error: ${e?.stack ?? e}\n`);
    try {
      if (process.env.DAILY_REPORT_HOOK_LOG) appendFileSync(process.env.DAILY_REPORT_HOOK_LOG, `${new Date().toISOString()} ${e?.stack ?? e}\n`);
    } catch { /* nothing left to try */ }
  })
  .finally(() => process.exit(0));
