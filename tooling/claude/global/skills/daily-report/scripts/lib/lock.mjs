/**
 * daily-report — a small advisory lock for `worklog.md`.
 *
 * Several Claude sessions run against this machine at once (memory: `concurrent-claude-sessions`), and two of
 * them appending to the same markdown file with read-modify-write would interleave or lose a line. Append-only
 * JSONL needs no lock — a single `O_APPEND` write is atomic — but the human worklog is grouped under date
 * headings, so writing it means reading it first.
 *
 * `wx` (exclusive create) is the primitive: the winner creates the lockfile, everyone else retries. A stale lock
 * from a killed process is reclaimed after LOCK_TTL_MS, so the system can never deadlock itself — and a caller
 * that cannot get the lock does its work anyway, because losing one worklog line is strictly better than a hook
 * that hangs a session.
 */
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, rmSync, statSync, writeSync } from "node:fs";
import { dirname } from "node:path";

const LOCK_TTL_MS = 10_000;
const RETRY_MS = 40;
const MAX_WAIT_MS = 3_000;

const sleep = (ms) => {
  // Synchronous by design: hooks are short-lived processes and an await here would need the whole call chain
  // to be async for no benefit. Atomics.wait on a throwaway buffer blocks without spinning the CPU.
  const shared = new Int32Array(new SharedArrayBuffer(4));
  Atomics.wait(shared, 0, 0, ms);
};

function stale(lockPath) {
  try {
    return Date.now() - statSync(lockPath).mtimeMs > LOCK_TTL_MS;
  } catch {
    return false;
  }
}

/**
 * Run `fn` holding the lock. Returns `{ ok, value }` — `ok:false` means the lock was never acquired and `fn`
 * was still run (unlocked), which the caller may report but must not treat as fatal.
 */
export function withLock(lockPath, fn) {
  mkdirSync(dirname(lockPath), { recursive: true });
  const deadline = Date.now() + MAX_WAIT_MS;
  let fd = null;

  while (Date.now() < deadline) {
    try {
      fd = openSync(lockPath, "wx");
      writeSync(fd, `${process.pid}\n`);
      break;
    } catch {
      if (stale(lockPath)) {
        try { rmSync(lockPath, { force: true }); } catch { /* another process won the reclaim */ }
        continue;
      }
      sleep(RETRY_MS);
    }
  }

  if (fd === null) {
    // Degraded but never blocking. The caller decides whether to warn.
    return { ok: false, value: fn() };
  }
  try {
    return { ok: true, value: fn() };
  } finally {
    try { closeSync(fd); } catch { /* already closed */ }
    try { rmSync(lockPath, { force: true }); } catch { /* already gone */ }
  }
}

/** True when a lockfile exists and is not stale — used by doctor.mjs to report a wedged lock. */
export function locked(lockPath) {
  return existsSync(lockPath) && !stale(lockPath);
}

/** The pid recorded in the lockfile, for diagnostics. */
export function lockHolder(lockPath) {
  try { return readFileSync(lockPath, "utf8").trim(); } catch { return null; }
}
