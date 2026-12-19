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
import { redactSecrets } from "../lib/redact.mjs";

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

function exitCodeOf(hook) {
  const input = hook.tool_input ?? hook.toolInput ?? {};
  if (input.run_in_background === true) return null; // SEC-09: started, not finished
  const resp = hook.tool_response ?? hook.toolResponse;
  const explicit = resp && typeof resp === "object" ? resp.exitCode ?? resp.exit_code : undefined;
  if (Number.isInteger(explicit)) return explicit;
  const event = hook.hook_event_name ?? hook.hookEventName;
  const tool = hook.tool_name ?? hook.toolName;
  // SEC-12: success is inferred only from the shape of a finished Bash result (stdout and stderr strings, not
  // interrupted). A result that names a background task, or any other shape, is unknown.
  if (event === "PostToolUse" && tool === "Bash" && resp && typeof resp === "object") {
    const backgrounded = Object.keys(resp).some((k) => /background/i.test(k) && resp[k]);
    const finished = typeof resp.stdout === "string" && typeof resp.stderr === "string" && resp.interrupted !== true;
    return finished && !backgrounded ? 0 : null;
  }
  if (event === "PostToolUseFailure") {
    const m = /^Exit code (\d+)/.exec(String(hook.error ?? ""));
    if (m) return Number(m[1]);
  }
  return null;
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
  // R-98: the exit code comes only from the hook payload. An explicit numeric exitCode wins. Otherwise a
  // PostToolUse event for Bash with an object tool_response (not interrupted) is the documented success signal, and a
  // PostToolUseFailure "Exit code N" first line is a failure. Anything else is unknown (null), which never counts as
  // a passing gate and never logs a commit.
  const exitCode = exitCodeOf(hook);

  if (!command) return;

  const [{ ensureDirs }, ledger, git, { appendEntry }] = await Promise.all([
    import("../lib/paths.mjs"),
    import("../lib/ledger.mjs"),
    import("../lib/git.mjs"),
    import("../worklog.mjs"),
  ]);

  if (!git.isRepo(cwd)) return;
  const paths = ensureDirs(cwd);
  const events = ledger.read(paths.ledger);

  // ---- gate-shaped command: record the claim's evidence, no worklog line
  // SEC-09 / R-113: the Bash status counts for the gate only when it is attributable to it (see
  // gateExitAttributable). A backgrounded call has no result yet (exitCodeOf returns null).
  if (ledger.isGateCommand(command) && exitCode !== null && ledger.gateExitAttributable(command)) {
    ledger.append(paths.ledger, {
      kind: "command",
      projectPath: cwd,
      sessionId,
      // SEC-03/SEC-06: only fixed vocabulary (an id of allowlisted task words) and the gate name; never command text.
      id: ledger.commandId(command),
      gate: ledger.gateName(command),
      exitCode,
    });
  }

  // ---- a commit: one entry, deduped by the sha git actually produced
  if (!ledger.isCommitInvocation(command)) return;
  if (exitCode !== 0) return; // a failed or unknown commit is not work done

  const head = git.headCommit(cwd);
  if (!head) return;

  // R-100: the commit event records discovery; the worklog entry is published separately. A retry that finds the
  // commit event but no entry for it reconciles the missing entry instead of returning.
  let commit = events.find((e) => e.kind === "commit" && e.sha === head.sha);
  if (!commit) {
    // R-98: only a commit this invocation produced. The HEAD reflog's newest record must be a `commit` that moved
    // HEAD to this sha, written during this tool call.
    if (!git.headReflogShowsNewCommit(cwd, head.sha, Number(hook.duration_ms) || 0)) return;
    const { area, summary } = git.areaFromSubject(redactSecrets(head.subject));
    const unpushed = git.unpushedCount(cwd);
    commit = {
      kind: "commit",
      projectPath: cwd,
      sessionId,
      sha: head.sha,
      short: head.short,
      // R-103: secret shapes are masked before anything is persisted.
      subject: redactSecrets(head.subject),
      area,
      summary,
      branch: git.branch(cwd),
      files: head.files,
      fileCount: head.fileCount,
      insertions: head.insertions,
      deletions: head.deletions,
      truncatedFiles: head.truncatedFiles,
      unpushed,
    };
    ledger.append(paths.ledger, commit);
  }
  const published = events.some((e) => e.kind === "entry" && (e.cites?.shas ?? []).includes(commit.short));
  if (published) return; // already logged (retry, or --amend of a logged commit)

  const { area, summary } = commit.area ? commit : git.areaFromSubject(commit.subject);
  appendEntry({
    text: summary,
    area,
    // `unpushed` is a real status, not a guess: it is the count of commits ahead of the tracked upstream. With no
    // upstream configured the claim is meaningless, so it stays `done`.
    status: commit.unpushed && commit.unpushed > 0 ? "unpushed" : "done",
    shas: [commit.short],
    metrics: [`files=${commit.fileCount}`, `diff=+${commit.insertions}/-${commit.deletions}`],
    project: cwd,
  });

  if (DEBUG) process.stderr.write(`[daily-report] logged ${commit.short} ${commit.subject}\n`);
}

main()
  .catch((e) => {
    // Failure is silent by design; DAILY_REPORT_HOOK_DEBUG=1 surfaces it on stderr for diagnosis.
    const msg = redactSecrets(e?.stack ?? e);
    if (DEBUG) process.stderr.write(`[daily-report] hook error: ${msg}\n`);
    try {
      if (process.env.DAILY_REPORT_HOOK_LOG) appendFileSync(process.env.DAILY_REPORT_HOOK_LOG, `${new Date().toISOString()} ${msg}\n`);
    } catch { /* nothing left to try */ }
  })
  .finally(() => process.exit(0));
