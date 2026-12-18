/**
 * daily-report — resolve a Claude Code project slug back to a real path.
 *
 * Claude Code names a project directory by replacing every `/` in the absolute path with `-`. That transform is
 * LOSSY in the other direction, because a directory name may itself contain a dash — and here most of them do:
 *
 *   -data-user-projects-acme-repos-web-app
 *
 * A naive `replace(/-/g, "/")` yields `/data/user/projects/acme/repos/web/app`, which does not
 * exist, so the first version of this code reported the main project as "not a repo" and would have silently
 * dropped it from the merged report. Since a report that quietly omits a day's work is worse than one that
 * errors, the resolver walks the segments and, at each step, tries the longest directory that actually EXISTS —
 * so `acme-repos` and `web-app` are recovered from the filesystem rather than guessed.
 *
 * The ledger's recorded `projectPath` still takes precedence when present; this is the fallback for a project
 * whose log predates the ledger.
 */
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

/**
 * @param {string} slug e.g. `-data-user-projects-acme-repos-web-app`
 * @returns {string|null} the resolved absolute path, or null when nothing on disk matches
 */
export function resolveSlug(slug) {
  const parts = slug.replace(/^-/, "").split("-");
  const found = walk("/", parts);
  if (found) return found;
  // Nothing matched — the directory was deleted or renamed. Return the naive form so callers can still SHOW
  // something, but they will see `existsSync` is false and skip it.
  return null;
}

function walk(base, parts) {
  if (parts.length === 0) return base === "/" ? null : base;

  // Longest-first: prefer joining as many dash-separated tokens as still name a real directory. Greedy on the
  // longest match is what recovers `acme-repos` before it can be misread as `acme/repos`.
  for (let take = parts.length; take >= 1; take--) {
    const candidate = join(base, parts.slice(0, take).join("-"));
    if (!existsSync(candidate)) continue;
    const rest = parts.slice(take);
    if (rest.length === 0) return candidate;
    const deeper = walk(candidate, rest);
    if (deeper) return deeper;
  }
  return null;
}

/**
 * The reverse direction, used when writing: it is exact, because the path is known.
 */
export const slugFor = (absPath) => absPath.replace(/\//g, "-");

/** Every project slug that currently has a directory under ~/.claude/projects. */
export function listSlugs(projectsDir) {
  try {
    return readdirSync(projectsDir).sort();
  } catch {
    return [];
  }
}
