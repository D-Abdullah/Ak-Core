/**
 * daily-report — an exclusive lock for `worklog.md` and atomic file replacement.
 *
 * Several Claude sessions run against this machine at once, and two of them rewriting the same markdown file with
 * read-modify-write would interleave or lose a line. Append-only JSONL needs no lock (a single `O_APPEND` write is
 * atomic), but the human worklog is grouped under date headings, so writing it means reading it first.
 *
 * The lockfile is published with an exclusive hard link and records the holder's pid and process start time. A lock is
 * reclaimed only when its holder is provably gone, never because of its age: a suspended holder keeps its lock
 * (Codex review 5, R-101). Reclamation is single-winner per observed lockfile (R-107, see reclaim()). A caller that cannot get the lock within MAX_WAIT_MS gets `{ ok: false }` and its
 * callback is NOT run: a mutating callback never runs without exclusive ownership.
 *
 * writeAtomic() replaces a file by writing a temporary file in the same directory, flushing it, and renaming it
 * over the target, so a crash or ENOSPC can never leave a truncated worklog or archive (R-88, R-100).
 */
import { closeSync, existsSync, fstatSync, fsyncSync, mkdirSync, linkSync, lstatSync, openSync, readFileSync, readlinkSync, renameSync, rmSync, statSync, symlinkSync, unlinkSync, writeSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { randomBytes } from "node:crypto";

const MAX_WAIT_MS = Number(process.env.DAILY_REPORT_LOCK_WAIT_MS) > 0 ? Number(process.env.DAILY_REPORT_LOCK_WAIT_MS) : 3_000;
const RETRY_MS = 40;
// Older versions could leave a lockfile without a readable pid.
const NO_PID_TTL_MS = 10_000;

const sleep = (ms) => {
  // Synchronous by design: hooks are short-lived processes. Atomics.wait blocks without spinning the CPU.
  const shared = new Int32Array(new SharedArrayBuffer(4));
  Atomics.wait(shared, 0, 0, ms);
};

function alive(pid) {
  try { process.kill(pid, 0); return true; } catch (e) { return e?.code === "EPERM"; }
}

/** A process's start time (Linux /proc, clock ticks since boot), so a reused pid is not mistaken for the owner. */
function startOf(pid) {
  try {
    const stat = readFileSync(`/proc/${pid}/stat`, "utf8");
    return stat.slice(stat.lastIndexOf(")") + 2).split(" ")[19] ?? null;
  } catch { return null; }
}
const OWNER = () => `${process.pid} ${startOf(process.pid) ?? "-"}\n`;

/** True when the owner recorded in `text` is provably gone. */
function ownerGone(text, mtimeMs) {
  const [pidText, start] = String(text).trim().split(/\s+/);
  const pid = Number(pidText);
  if (!(Number.isInteger(pid) && pid > 0)) return Date.now() - mtimeMs > NO_PID_TTL_MS;
  if (!alive(pid)) return true;
  const now = startOf(pid);
  return Boolean(start && start !== "-" && now && now !== start);
}

const ident = (st) => `${st.dev}-${st.ino}-${st.ctimeNs}`;

// Never replace a claim: two contenders that see it dead must compete for the same successor.
function claimReclamation(base) {
  for (let n = 0; ; n++) {
    const marker = n === 0 ? base : `${base}.${n}`;
    try {
      symlinkSync(OWNER(), marker);
      return n;
    } catch (e) {
      if (e?.code !== "EEXIST") return null;
    }
    try {
      const st = lstatSync(marker);
      if (st.isSymbolicLink()) {
        if (!ownerGone(readlinkSync(marker), st.mtimeMs)) return null;
      } else if (!(n === 0 && st.isFile() && st.size === 0 && Date.now() - st.mtimeMs > NO_PID_TTL_MS)) {
        return null;
      }
    } catch { return null; }
  }
}

function reclaim(lockPath) {
  let fd;
  try { fd = openSync(lockPath, "r"); } catch { return; }
  // Pin the inode while checking and unlinking so a stale observation cannot match a reused inode.
  try {
    const st = fstatSync(fd, { bigint: true });
    if (!ownerGone(readFileSync(fd, "utf8"), Number(st.mtimeMs))) return;
    const identity = ident(st);
    const base = `${lockPath}.reclaim.${identity}`;
    const claim = claimReclamation(base);
    if (claim === null) return;
    let present;
    try { present = ident(statSync(lockPath, { bigint: true })) === identity; }
    catch (e) { if (e?.code !== "ENOENT") return; present = false; }
    if (present) unlinkSync(lockPath);
    // Claims become disposable only after the inode is unreachable via the lock path.
    for (let n = claim; n >= 0; n--) {
      try { unlinkSync(n === 0 ? base : `${base}.${n}`); } catch { /* best effort */ }
    }
  } catch { /* path unavailable */ }
  finally { closeSync(fd); }
}

/** True when a lockfile exists and its owner is not provably gone. */
function abandoned(lockPath) {
  try { return ownerGone(readFileSync(lockPath, "utf8"), statSync(lockPath).mtimeMs); } catch { return false; }
}

/**
 * Run `fn` holding the lock. Returns `{ ok: true, value }`, or `{ ok: false }` when the lock could not be acquired
 * within MAX_WAIT_MS; then `fn` was not run. Release removes the lockfile only if the path still names the file this
 * call created.
 */
export function withLock(lockPath, fn) {
  mkdirSync(dirname(lockPath), { recursive: true });
  const deadline = Date.now() + MAX_WAIT_MS;
  const pending = `${lockPath}.${process.pid}.${randomBytes(6).toString("hex")}.tmp`;
  const fd = openSync(pending, "wx", 0o600);
  let acquired = false;
  try {
    writeSync(fd, OWNER());
    fsyncSync(fd);
    while (!acquired) {
      try {
        linkSync(pending, lockPath);
        acquired = true;
      } catch (e) {
        if (e?.code !== "EEXIST") throw e;
        reclaim(lockPath);
        if (existsSync(lockPath)) {
          if (Date.now() >= deadline) return { ok: false };
          sleep(RETRY_MS);
        }
      }
    }
  } finally {
    try { unlinkSync(pending); } catch { /* best effort */ }
    if (!acquired) closeSync(fd);
  }
  const mine = fstatSync(fd, { bigint: true });
  try {
    return { ok: true, value: fn() };
  } finally {
    try {
      const now = statSync(lockPath, { bigint: true });
      if (now.dev === mine.dev && now.ino === mine.ino) unlinkSync(lockPath);
    } catch { /* already gone */ }
    try { closeSync(fd); } catch { /* already closed */ }
  }
}

/** Replace `path` with `data` atomically: temp file in the same directory, fsync, rename, fsync the directory. */
export function writeAtomic(path, data, mode = 0o644) {
  const dir = dirname(path);
  mkdirSync(dir, { recursive: true });
  const tmp = join(dir, `.${basename(path)}.${process.pid}.${randomBytes(6).toString("hex")}.tmp`);
  const buf = Buffer.isBuffer(data) ? data : Buffer.from(String(data), "utf8");
  let fd = null;
  try {
    fd = openSync(tmp, "wx", mode);
    let off = 0;
    while (off < buf.length) off += writeSync(fd, buf, off, buf.length - off);
    fsyncSync(fd);
    closeSync(fd); fd = null;
    renameSync(tmp, path);
  } catch (e) {
    if (fd !== null) { try { closeSync(fd); } catch { /* ignore */ } }
    rmSync(tmp, { force: true });
    throw e;
  }
  try { const d = openSync(dir, "r"); try { fsyncSync(d); } finally { closeSync(d); } } catch { /* best effort */ }
}

/** True when a lockfile exists and its holder is alive — used by doctor.mjs to report a wedged lock. */
export function locked(lockPath) {
  return existsSync(lockPath) && !abandoned(lockPath);
}

/** The pid recorded in the lockfile, for diagnostics. */
export function lockHolder(lockPath) {
  try { return readFileSync(lockPath, "utf8").trim(); } catch { return null; }
}
