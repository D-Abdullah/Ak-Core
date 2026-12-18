/**
 * daily-report — path resolution.
 *
 * Claude Code stores per-project state under `~/.claude/projects/<slug>/`, where the slug is the absolute
 * project path with every `/` replaced by `-`. The worklog lives in that project's `memory/` directory, next
 * to the auto-memory files, so a project's log travels with its memory rather than with its repo.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export const HOME = homedir();
export const CLAUDE_DIR = join(HOME, ".claude");
export const PROJECTS_DIR = join(CLAUDE_DIR, "projects");
export const REPORTS_DIR = join(CLAUDE_DIR, "reports");
export const SKILL_DIR = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");

/**
 * `/data/a/b` → `-data-a-b` (exact) and back again (filesystem-verified; see slug.mjs).
 *
 * Imported AND re-exported, not `export … from`: a bare re-export forwards the name to consumers without
 * creating a local binding, so `slugFor` was undefined inside this module and every path call threw.
 */
import { resolveSlug, slugFor } from "./slug.mjs";

export { resolveSlug, slugFor };

export function memoryDir(projectPath = process.cwd()) {
  return join(PROJECTS_DIR, slugFor(projectPath), "memory");
}

export function worklogPaths(projectPath = process.cwd()) {
  const dir = memoryDir(projectPath);
  return {
    dir,
    worklog: join(dir, "worklog.md"),
    archive: join(dir, "worklog-archive.md"),
    ledgerDir: join(dir, ".worklog"),
    ledger: join(dir, ".worklog", "events.jsonl"),
    lock: join(dir, ".worklog", "worklog.lock"),
  };
}

export function ensureDirs(projectPath = process.cwd()) {
  const p = worklogPaths(projectPath);
  mkdirSync(p.ledgerDir, { recursive: true });
  return p;
}

/**
 * Every project that has a worklog AND whose recorded path still exists as a git repo.
 *
 * The second half of that condition is load-bearing: `~/.claude/projects/` accumulates slugs for directories
 * that were transient (`-tmp` holds 41 lines of junk) or have since been deleted. Merging those into a report
 * that goes to a manager is exactly the kind of noise this filter exists to stop. A slug is resolved back to a
 * path only as a hint — the authoritative path is the one recorded in the ledger's `session` events, because
 * un-slugging is lossy for any directory whose own name contains a dash.
 */
export function discoverProjects() {
  if (!existsSync(PROJECTS_DIR)) return [];
  const out = [];
  for (const slug of readdirSync(PROJECTS_DIR).sort()) {
    const dir = join(PROJECTS_DIR, slug, "memory");
    const worklog = join(dir, "worklog.md");
    if (!existsSync(worklog)) continue;

    // The ledger's own record wins; resolveSlug is the filesystem-verified fallback for older logs.
    const recorded = recordedProjectPath(join(dir, ".worklog", "events.jsonl"));
    const candidate = recorded ?? resolveSlug(slug);
    const exists = Boolean(candidate) && existsSync(candidate);
    const isRepo = exists && existsSync(join(candidate, ".git"));
    const name = exists ? candidate.split("/").filter(Boolean).pop() : slug;

    out.push({ slug, dir, worklog, path: candidate, exists, isRepo, name, recorded: Boolean(recorded) });
  }
  return out;
}

/** The project path as the hooks recorded it — authoritative, unlike un-slugging. */
function recordedProjectPath(ledgerPath) {
  if (!existsSync(ledgerPath)) return null;
  try {
    const lines = readFileSync(ledgerPath, "utf8").trim().split("\n");
    for (let i = lines.length - 1; i >= 0; i--) {
      const ev = JSON.parse(lines[i]);
      if (ev.projectPath) return ev.projectPath;
    }
  } catch { /* a malformed ledger must never break discovery */ }
  return null;
}

export const isDir = (p) => { try { return statSync(p).isDirectory(); } catch { return false; } };
