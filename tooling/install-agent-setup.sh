#!/usr/bin/env bash
# Install the AK-Core canonical agent setup into a user's home (Claude Code, and Codex when enabled).
# Idempotent, backup-first, with --dry-run. Canonical sources live in this repository:
#   tooling/claude/global/  → ~/.claude/{CLAUDE.md, settings.json (merged), agents/, skills/, hooks/}
#   .claude/hooks/guard-bash.sh + lib.sh → ~/.claude/hooks/ak-guard-bash.sh + ak-hook-lib.sh (project-only rules off)
#   tooling/codex/          → ~/.codex/ (only with --with-codex)
# Usage: tooling/install-agent-setup.sh [--dry-run] [--with-codex] [--home <dir>]
# settings.json merge: keys present in settings.baseline.json are set to the baseline value (permissions lists are
# unioned, then allow entries listed in remove-allow.json or shadowed by ask/deny are dropped; hooks are appended
# without duplicates); every other existing key is kept unchanged. Never touches credential files.
set -euo pipefail
umask 077

DRY=0; WITH_CODEX=0; H="$HOME"
while (( $# )); do
  case "$1" in
    --dry-run) DRY=1;;
    --with-codex) WITH_CODEX=1;;
    --home) [[ $# -ge 2 && -n "$2" ]] || { echo "--home needs a directory" >&2; exit 64; }; H="$2"; shift;;
    -h|--help) sed -n '2,10p' "$0"; exit 0;;
    *) echo "unknown argument: $1" >&2; exit 64;;
  esac; shift
done
for bin in node jq install cmp realpath; do
  command -v "$bin" >/dev/null 2>&1 || { echo "missing prerequisite: $bin" >&2; exit 69; }
done

REPO="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$REPO/tooling/claude/global"
TS="$(date -u +%Y%m%dT%H%M%SZ)"
BK="$H/backups/ak-setup/$TS"
CL="$H/.claude"; CX="$H/.codex"
changes=0
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT

say() { printf '%s\n' "$*"; }
run() { if (( DRY )); then say "DRY: $*"; else "$@"; fi; }

backup() { # backup <path relative to $H>
  local rel="$1"
  [[ -e "$H/$rel" ]] || return 0
  if (( DRY )); then say "DRY: backup $H/$rel -> $BK/$rel"; return 0; fi
  mkdir -p "$BK/$(dirname "$rel")"; cp -a "$H/$rel" "$BK/$rel"
}

install_file() { # install_file <src> <dest> [mode]
  local src="$1" dest="$2" mode="${3:-644}"
  if [[ -f "$dest" ]] && cmp -s "$src" "$dest"; then return 0; fi
  backup "${dest#"$H"/}"
  say "install: $dest"; changes=$((changes+1))
  run mkdir -p "$(dirname "$dest")"
  run install -m "$mode" "$src" "$dest"
}

install_tree() { # install_tree <src dir> <dest dir>  (files only; never deletes extra files — remove stale ones by hand)
  local src="$1" dest="$2" f rel
  while IFS= read -r -d '' f; do
    rel="${f#"$src"/}"
    install_file "$f" "$dest/$rel" "$( [[ -x "$f" ]] && echo 755 || echo 644 )"
  done < <(find "$src" -type f -print0 | sort -z)
}

# 0. Prepare everything in $tmp first, so a failure (e.g. unparseable settings) changes nothing (review R-18).
node - "$CL/settings.json" "$SRC/settings.baseline.json" "$tmp/settings.json" "$SRC/remove-allow.json" <<'NODE'
const fs = require('fs');
const [cur, base, out, rmFile] = process.argv.slice(2);
const removeAllow = new Set(JSON.parse(fs.readFileSync(rmFile, 'utf8')).remove);
// Strict parse first; fall back to removing trailing commas only outside strings (review R-09).
const stripTrailingCommas = (t) => {
  let o = '', inStr = false, esc = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (inStr) { o += ch; if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') inStr = false; continue; }
    if (ch === '"') { inStr = true; o += ch; continue; }
    if (ch === ',') { let j = i + 1; while (j < t.length && /\s/.test(t[j])) j++; if (t[j] === '}' || t[j] === ']') continue; }
    o += ch;
  }
  return o;
};
const parse = (t) => { try { return JSON.parse(t); } catch { return JSON.parse(stripTrailingCommas(t)); } };
const c = fs.existsSync(cur) ? parse(fs.readFileSync(cur, 'utf8')) : {};
const b = JSON.parse(fs.readFileSync(base, 'utf8'));
const union = (x = [], y = []) => [...new Set([...y, ...x])];
const r = { ...c };
for (const [k, v] of Object.entries(b)) {
  if (k === 'permissions') {
    r.permissions = { ...(c.permissions || {}) };
    r.permissions.defaultMode = v.defaultMode ?? r.permissions.defaultMode;
    for (const list of ['allow', 'ask', 'deny']) r.permissions[list] = union(c.permissions?.[list], v[list]);
    const strict = new Set([...r.permissions.ask, ...r.permissions.deny]);
    r.permissions.allow = r.permissions.allow.filter((x) => !strict.has(x) && !removeAllow.has(x));
  } else if (k === 'hooks') {
    r.hooks = { ...(c.hooks || {}) };
    for (const [ev, groups] of Object.entries(v)) {
      const have = r.hooks[ev] || [];
      const cmds = new Set(have.flatMap((g) => (g.hooks || []).map((h) => h.command)));
      r.hooks[ev] = [...have, ...groups.filter((g) => !(g.hooks || []).every((h) => cmds.has(h.command)))];
    }
  } else {
    r[k] = v;
  }
}
const ordered = { $schema: r.$schema, ...r };
fs.writeFileSync(out, JSON.stringify(ordered, null, 2) + '\n');
NODE
node -e 'JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"))' "$tmp/settings.json"

# Global guard: single source is the project hook; project-only rules (ak approve, codex adapters) are disabled (D-13).
cp "$REPO/.claude/hooks/lib.sh" "$tmp/ak-hook-lib.sh"
sed -e 's#source "$(dirname "$0")/lib.sh"#source "$(dirname "$0")/ak-hook-lib.sh"#' \
    -e '/\t\[project\] /d' \
    -e 's#AK_GUARD_PROJECT_RULES:-1#AK_GUARD_PROJECT_RULES:-0#g' \
    "$REPO/.claude/hooks/guard-bash.sh" > "$tmp/ak-guard-bash.sh"
grep -q 'ak-hook-lib.sh' "$tmp/ak-guard-bash.sh" || { echo "guard-bash source line not found" >&2; exit 1; }
if grep -q '\[project\]' <(grep -v '^#' "$tmp/ak-guard-bash.sh"); then echo "project-only rule left in global guard" >&2; exit 1; fi
bash -n "$tmp/ak-guard-bash.sh"

# 1. Global CLAUDE.md, agents, skills, statusline, guard.
install_file "$SRC/CLAUDE.md" "$CL/CLAUDE.md"
install_tree "$SRC/agents" "$CL/agents"
install_tree "$SRC/skills" "$CL/skills"
install_file "$SRC/hooks/ak-statusline.sh" "$CL/hooks/ak-statusline.sh" 755
install_file "$tmp/ak-hook-lib.sh" "$CL/hooks/ak-hook-lib.sh" 644
install_file "$tmp/ak-guard-bash.sh" "$CL/hooks/ak-guard-bash.sh" 755

# 2. settings.json.
if [[ -f "$CL/settings.json" ]] && cmp -s "$tmp/settings.json" "$CL/settings.json"; then :; else
  if (( DRY )) && [[ -f "$CL/settings.json" ]]; then
    say "DRY: settings.json diff (current, normalized → merged):"
    diff <(node -e 'const t=require("fs").readFileSync(process.argv[1],"utf8");let o;try{o=JSON.parse(t)}catch{o=JSON.parse(t.replace(/,(\s*[}\]])/g,"$1"))}console.log(JSON.stringify(o,null,2))' "$CL/settings.json" 2>/dev/null || cat "$CL/settings.json") "$tmp/settings.json" || true
  fi
  install_file "$tmp/settings.json" "$CL/settings.json" 600
fi

# 3. AK Default design-system locator (D-13: configurable path, no hard-coded personal path in global files).
DS=""
for cand in "$REPO/design/ak-default" "$REPO/ai/AK_Default_Design_System"; do [[ -f "$cand/README.md" ]] && { DS="$cand"; break; }; done
if [[ -n "$DS" ]]; then
  printf '%s\n' "$DS" > "$tmp/ak-default-path"
  install_file "$tmp/ak-default-path" "$H/.config/ak-default/path" 644
fi

# 4. Codex (opt-in): profiles, global AGENTS.md, trusted-project entry for this repository.
if (( WITH_CODEX )); then
  for f in "$REPO"/tooling/codex/*.config.toml "$REPO/tooling/codex/AGENTS.md"; do
    [[ -f "$f" ]] && install_file "$f" "$CX/$(basename "$f")" 600
  done
  # Trust entry exists in any TOML spelling? (review R-23, N-06; python3 tomllib, fall back to a regex).
  has_trust=0
  if [[ -f "$CX/config.toml" ]]; then
    if command -v python3 >/dev/null 2>&1 && python3 -c 'import tomllib' 2>/dev/null; then
      python3 -c 'import sys,tomllib; d=tomllib.load(open(sys.argv[1],"rb")); sys.exit(0 if sys.argv[2] in d.get("projects",{}) else 1)' "$CX/config.toml" "$REPO" && has_trust=1
    else
      grep -Fq "$REPO" "$CX/config.toml" && has_trust=1
    fi
  fi
  if (( ! has_trust )); then
    backup ".codex/config.toml"
    say "append: [projects.\"$REPO\"] trust_level = \"trusted\" -> $CX/config.toml"; changes=$((changes+1))
    if (( ! DRY )); then mkdir -p "$CX"; printf '\n[projects."%s"]\ntrust_level = "trusted"\n' "$REPO" >> "$CX/config.toml"; fi
  fi
fi

say "done: $changes change(s); dry-run=$DRY; backup dir: $( (( changes && !DRY )) && echo "$BK" || echo none )"
