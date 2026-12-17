#!/usr/bin/env bash
# Install the AK-Core canonical agent setup into a user's home (Claude Code, and Codex when enabled).
# Canonical sources live in this repository (DESIGN: ai/prep/setup-redesign/DESIGN.md):
#   tooling/claude/global/  → ~/.claude/{CLAUDE.md, settings.json, agents/, skills/, hooks/, output-styles/},
#                             ~/.claude.json mcpServers (mcp.user.json),
#                             ~/.config/ak-setup/{bin/keyring-exec.sh, keyring-exec.allow.json, plugins.lock.json}
#   tooling/claude/claudeai/ak-default-documents → ~/.claude/skills/ak-default-documents (D-11)
#   tooling/codex/          → ~/.codex/{config.toml, *.config.toml, AGENTS.md, rules/} (only with --with-codex)
# Usage: tooling/install-agent-setup.sh [--dry-run] [--with-codex] [--home <dir>] [--age-identity <file>]
#                                       [--enable-accept-edits] [--sandbox-hardened]
#        tooling/install-agent-setup.sh --fresh --age-identity <file outside home> [--with-codex] [--dry-run]
#                                       [--home <dir>] [--yes-sessions-closed] [--sandbox-hardened]
# Order (reviews M-01, Codex R-05): every input is staged as a complete tree in a private work dir under the home and
# validated first; only then are backups written; after a --fresh wipe the installer only copies staged bytes.
# A per-home lock (~/.ak-setup.lock, shared with tooling/rollback-agent-setup.sh) serializes install and rollback (R-06).
# Merge mode: idempotent. Every file that would change is backed up first into ~/backups/ak-setup/<UTC>/ (exclusive
#   directory): credential-bearing files (settings*.json, ~/.claude.json, ~/.codex/config.toml) only as a verified
#   age-encrypted archive (needs --age-identity; refused without it), other files as plain copies (R-02, R-17).
#   settings.json: baseline keys set (permission lists unioned; remove-allow.json entries dropped; hooks appended
#   without duplicates; legacy hooks dropped; "agent" and "env" keys dropped after the encrypted backup).
#   Hardening is never undone: sandbox.failIfUnavailable stays true once set (R-13).
# --fresh (DESIGN section 6, owner-run): preflight → age-encrypted backup of every managed destination that exists
#   (~/.claude, ~/.claude.json, ~/.config/ak-setup, ~/.config/ak-default, and ~/.codex only with --with-codex) plus
#   shell rc files and Desktop config; absent destinations are recorded (R-01, R-03) → verify by decrypting the
#   encrypted file list and archive (the rollback path, R-04) → re-hash the sources right before deletion and stop on
#   any change (R-06) → wipe the managed destinations → copy the staged tree → restore project memory → manifest.
#   The age identity must live outside the home, not on tmpfs (removable media under /run/media/<user>/ is accepted).
# --enable-accept-edits: sets permissions.defaultMode=acceptEdits only when the AK-Core project already pins
#   defaultMode=default and the gate-approval deny rules (CR-SD-04/05 applied); otherwise refused (R-12).
# --sandbox-hardened: sets sandbox.failIfUnavailable=true; needs a passing bwrap probe (R-13).
# Test seam (R-04): --test-stub-age <dir> uses <dir>/age and <dir>/age-keygen (no encryption). Refused unless the
#   target home is not the caller's passwd home AND contains the harness marker .ak-setup-test-home. Production runs
#   require real age output (the age header is checked). Never prints secret values.
set -euo pipefail
umask 077

DRY=0; WITH_CODEX=0; FRESH=0; H="$HOME"; AGE_ID=""; YES=0; ACCEPT_EDITS=0; HARDEN=0; STUBDIR=""
while (( $# )); do
  case "$1" in
    --dry-run) DRY=1;;
    --with-codex) WITH_CODEX=1;;
    --fresh) FRESH=1;;
    --yes-sessions-closed) YES=1;;
    --enable-accept-edits) ACCEPT_EDITS=1;;
    --sandbox-hardened) HARDEN=1;;
    --home) [[ $# -ge 2 && -n "$2" ]] || { echo "--home needs a directory" >&2; exit 64; }; H="$2"; shift;;
    --age-identity) [[ $# -ge 2 && -n "$2" ]] || { echo "--age-identity needs a file" >&2; exit 64; }; AGE_ID="$2"; shift;;
    --test-stub-age) [[ $# -ge 2 && -n "$2" ]] || { echo "--test-stub-age needs a dir" >&2; exit 64; }; STUBDIR="$2"; shift;;
    -h|--help) sed -n '2,36p' "$0"; exit 0;;
    *) echo "unknown argument: $1" >&2; exit 64;;
  esac; shift
done
[[ "$H" == /* && "$H" != / && -d "$H" ]] || { echo "home must be an existing absolute directory other than /: $H" >&2; exit 64; }
H="$(realpath "$H")"
for bin in node jq install cmp realpath sha256sum flock; do
  command -v "$bin" >/dev/null 2>&1 || { echo "missing prerequisite: $bin" >&2; exit 69; }
done

REPO="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$REPO/tooling/claude/global"
TS="$(date -u +%Y%m%dT%H%M%SZ)"
BK="$H/backups/ak-setup/$TS"
CL="$H/.claude"; CX="$H/.codex"; AKS="$H/.config/ak-setup"
PWHOME="$(realpath "$(getent passwd "$(id -u)" | cut -d: -f6)")"
changes=0
INSTALLED=()

say() { printf '%s\n' "$*"; }
die() { printf 'install-agent-setup: %s\n' "$1" >&2; exit 1; }

# --- age binaries and the test seam (R-04) ---
STUB=0
if [[ -n "$STUBDIR" ]]; then
  [[ "$H" != "$PWHOME" ]] || die "--test-stub-age is refused for the real home"
  [[ -f "$H/.ak-setup-test-home" ]] || die "--test-stub-age needs the harness marker $H/.ak-setup-test-home"
  AGE="$STUBDIR/age"; AGE_KEYGEN="$STUBDIR/age-keygen"; STUB=1
  say "TEST MODE: stub age from $STUBDIR — backups are NOT encrypted"
else
  AGE="$(command -v age || echo age)"; AGE_KEYGEN="$(command -v age-keygen || echo age-keygen)"
fi
have_age() { [[ -x "$AGE" && -x "$AGE_KEYGEN" ]] || { command -v "$AGE" >/dev/null 2>&1 && command -v "$AGE_KEYGEN" >/dev/null 2>&1; }; }
age_header_ok() { (( STUB )) && return 0; [[ "$(head -c 21 "$1")" == "age-encryption.org/v1" ]]; }

check_identity() {
  local idreal fst idprobe
  idreal="$(realpath -m "$AGE_ID")"
  [[ "$idreal" != "$H"/* ]] || die "the age identity must live outside the home ($H): $AGE_ID"
  # Removable media is mounted under /run/media/<user>/ (udisks2) or /media/; an unmounted /run/media path resolves
  # to tmpfs and is refused by the filesystem-type check below (N-04).
  case "$idreal" in
    /run/media/*/*) ;;
    /tmp/*|/run/*|/dev/shm/*|/proc/*|/sys/*) die "the age identity must not live on a volatile path: $idreal";;
  esac
  idprobe="$idreal"; while [[ ! -e "$idprobe" && "$idprobe" != / ]]; do idprobe="$(dirname "$idprobe")"; done
  if command -v findmnt >/dev/null 2>&1; then
    fst="$(findmnt -T "$idprobe" -no FSTYPE 2>/dev/null | head -1)"
    [[ "$fst" != tmpfs && "$fst" != ramfs ]] || die "the age identity must not live on $fst ($idreal); use removable or offline media"
  fi
  AGE_ID="$idreal"
}
if [[ -n "$AGE_ID" ]]; then check_identity
elif (( FRESH )); then
  (( DRY )) || die "--fresh needs --age-identity <file outside $H> (removable or offline media)"
  AGE_ID="/media/<offline>/ak-setup-age-identity.txt"; say "DRY: WARNING no --age-identity given (a real run stops here)"
fi
ensure_identity() { # create the identity when missing, then derive the recipient
  have_age || die "age and age-keygen are required for an encrypted backup (nothing was changed)"
  if [[ ! -f "$AGE_ID" ]]; then
    mkdir -p "$(dirname "$AGE_ID")"
    "$AGE_KEYGEN" -o "$AGE_ID" >/dev/null 2>&1 || die "age-keygen failed"
    chmod 600 "$AGE_ID"; say "created age identity: $AGE_ID (keep a second offline copy)"
  fi
  RECIP="$("$AGE_KEYGEN" -y "$AGE_ID")" || die "cannot derive the age recipient from $AGE_ID"
}

# --- lock and work dir (R-06) ---
exec 9>"$H/.ak-setup.lock"
flock -n 9 || die "another install or rollback is running for $H (lock $H/.ak-setup.lock)"
tmp="$(mktemp -d "$H/.ak-setup-work.XXXXXX")"; trap 'rm -rf "$tmp"' EXIT
STAGE="$tmp/stage"; mkdir "$STAGE"; : > "$tmp/stage.list"

RC_FILES=(.bashrc .bash_profile .bash_login .profile .zshrc .zshenv .zprofile .zlogin)
SENSITIVE_RE='^(\.claude/settings[^/]*\.json|\.claude\.json|\.codex/config\.toml)$'

scan_names() { # names only, never values
  local f
  for f in "$@"; do
    [[ -f "$f" ]] || continue
    grep -ohE '(^|[^A-Za-z0-9_])(ANTHROPIC|OPENAI)_[A-Za-z0-9_]+' "$f" 2>/dev/null \
      | sed -E 's/^[^A-Z]//' | sort -u | sed "s#^#  ${f/#"$H"/\~}: #"
  done
}
stage_file() { # stage_file <src> <rel> <mode> <manifest 1|0>
  local src="$1" rel="$2" mode="$3" man="$4"
  [[ -f "$src" ]] || die "missing source file: ${src#"$REPO"/} (nothing was changed)"
  mkdir -p "$STAGE/$(dirname "$rel")"
  install -m "$mode" "$src" "$STAGE/$rel"
  printf '%s %s %s\n' "$mode" "$man" "$rel" >> "$tmp/stage.list"
}
stage_tree() { # stage_tree <src dir> <rel dir>
  local src="$1" rel="$2" f n=0
  [[ -d "$src" ]] || die "missing source directory: ${src#"$REPO"/} (nothing was changed)"
  find "$src" -type f -print0 > "$tmp/tree.lst" || die "cannot list $src (nothing was changed)"
  while IFS= read -r -d '' f; do
    stage_file "$f" "$rel/${f#"$src"/}" "$( [[ -x "$f" ]] && echo 755 || echo 644 )" 1; n=$((n+1))
  done < <(sort -z "$tmp/tree.lst")
  (( n > 0 )) || die "empty source directory: ${src#"$REPO"/} (nothing was changed)"
}
owner_ok() { local u m; u="$(stat -L -c '%u' "$1")" || return 1; m="$(stat -L -c '%a' "$1")" || return 1
  [[ "$u" == 0 || "$u" == "$(id -u)" ]] && (( (8#$m & 8#022) == 0 )); }
trusted_path() { # canonical file and every ancestor directory owned by root/owner and not group/other writable
  local p="$1"; owner_ok "$p" || return 1
  while [[ "$p" != / ]]; do p="$(dirname "$p")"; owner_ok "$p" || return 1; done
}

# ---------------------------------------------------------------------------------------------------------------
# 1. Prepare and validate everything; stage the complete tree. Nothing in the home changes in this step.
# ---------------------------------------------------------------------------------------------------------------
say "== prepare and validate"
for f in "$SRC"/*.json "$REPO"/tooling/claude/project/*.json; do jq empty "$f" || die "invalid JSON: $f"; done
if command -v python3 >/dev/null 2>&1 && python3 -c 'import tomllib' 2>/dev/null; then
  for f in "$REPO"/tooling/codex/*.toml; do python3 -c 'import sys,tomllib; tomllib.load(open(sys.argv[1],"rb"))' "$f" || die "invalid TOML: $f"; done
fi
for f in "$SRC"/hooks/*.sh "$SRC"/hooks/tests/*.sh "$SRC"/bin/*.sh "$SRC"/bin/tests/*.sh; do bash -n "$f" || die "shell syntax error: $f"; done
"$SRC/hooks/tests/test-guard.sh" "$SRC/hooks/guard-bash.sh" >/dev/null || die "global guard self-test failed; nothing changed"
"$SRC/bin/tests/test-keyring-exec.sh" >/dev/null || die "keyring wrapper self-test failed; nothing changed"

# R-11: an enabled plugin must be PINNED with an immutable sha in plugins.lock.json.
bad_pl="$(jq -r --slurpfile lock "$SRC/plugins.lock.json" '(.enabledPlugins // {}) | to_entries[] | select(.value == true) | .key as $k
  | ($lock[0].user[$k] // $lock[0].project[$k]) as $e | select(($e.status // "") != "PINNED" or (($e.sha // "") | test("^[0-9a-f]{40}$") | not)) | $k' \
  "$SRC/settings.baseline.json" "$REPO/tooling/claude/project/settings.delta.json")"
[[ -z "$bad_pl" ]] || die "enabled plugins without an inspected, pinned sha (TRIAL-pending must ship disabled): $(echo $bad_pl)"

# R-12: acceptEdits only once the project policy is in force.
if (( ACCEPT_EDITS )); then
  jq -e '(.permissions.defaultMode == "default") and ([.permissions.deny[]? | select(test("approve"))] | length >= 1)' "$REPO/.claude/settings.json" >/dev/null 2>&1 \
    || die "--enable-accept-edits refused: $REPO/.claude/settings.json must pin defaultMode=default and the gate-approval deny rules first (CR-SD-04/05)"
fi
probe=FAILED
if command -v bwrap >/dev/null 2>&1 && bwrap --ro-bind / / --dev /dev --unshare-all true >/dev/null 2>&1; then probe=OK; fi
(( ! HARDEN )) || [[ "$probe" == OK ]] || die "--sandbox-hardened refused: the bwrap probe fails on this machine"

cur_settings="$CL/settings.json"; (( FRESH )) && cur_settings="$tmp/none.json"
node - "$cur_settings" "$SRC/settings.baseline.json" "$tmp/settings.json" "$SRC/remove-allow.json" "$ACCEPT_EDITS" "$HARDEN" <<'NODE'
const fs = require('fs');
const [cur, base, out, rmFile, acceptEdits, harden] = process.argv.slice(2);
const rm = JSON.parse(fs.readFileSync(rmFile, 'utf8'));
const removeAllow = new Set(rm.remove || []);
const removeKeys = rm.removeKeys || [];
const removeHooks = new Set(rm.removeHookCommands || []);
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
for (const k of removeKeys) {
  if (k in r) {
    const names = (r[k] && typeof r[k] === 'object') ? Object.keys(r[k]).join(' ') : '(scalar)';
    process.stderr.write(`settings.json: dropping key "${k}"${k === 'env' ? ` (names only: ${names}; the original is kept in the encrypted backup; move secrets to the OS keyring)` : ''}\n`);
    delete r[k];
  }
}
if (r.hooks) {
  for (const [ev, groups] of Object.entries(r.hooks)) {
    r.hooks[ev] = groups.map((g) => ({ ...g, hooks: (g.hooks || []).filter((h) => !removeHooks.has(h.command)) }))
      .filter((g) => g.hooks.length);
  }
}
const wasHardened = c.sandbox && c.sandbox.failIfUnavailable === true;
for (const [k, v] of Object.entries(b)) {
  if (k === 'permissions') {
    r.permissions = { ...(c.permissions || {}) };
    r.permissions.defaultMode = acceptEdits === '1' ? 'acceptEdits' : v.defaultMode;
    for (const list of ['allow', 'ask', 'deny']) r.permissions[list] = union(c.permissions?.[list], v[list]);
    const strict = new Set([...r.permissions.ask, ...r.permissions.deny]);
    r.permissions.allow = r.permissions.allow.filter((x) => !strict.has(x) && !removeAllow.has(x));
  } else if (k === 'hooks') {
    r.hooks = { ...(r.hooks || {}) };
    for (const [ev, groups] of Object.entries(v)) {
      const have = r.hooks[ev] || [];
      const cmds = new Set(have.flatMap((g) => (g.hooks || []).map((h) => h.command)));
      r.hooks[ev] = [...have, ...groups.filter((g) => !(g.hooks || []).every((h) => cmds.has(h.command)))];
    }
  } else if (k === 'sandbox') {
    r.sandbox = JSON.parse(JSON.stringify(v));
    if (wasHardened || harden === '1') r.sandbox.failIfUnavailable = true;   // never undo hardening (R-13)
  } else {
    r[k] = v;
  }
}
const ordered = { $schema: r.$schema, ...r };
fs.writeFileSync(out, JSON.stringify(ordered, null, 2) + '\n');
NODE
jq -e '[.hooks.PreToolUse[]? | select(.matcher == "Bash") | .hooks[]? | select(.type == "command" and .command == "\"$HOME/.claude/hooks/guard-bash.sh\"")] | length == 1' "$tmp/settings.json" >/dev/null \
  || die "prepared settings.json does not register the guard hook exactly once"

cur_cj="$H/.claude.json"; (( FRESH )) && cur_cj="$tmp/none.json"
node - "$cur_cj" "$SRC/mcp.user.json" "$tmp/claude.json" <<'NODE'
const fs = require('fs');
const [cur, frag, out] = process.argv.slice(2);
const c = fs.existsSync(cur) ? JSON.parse(fs.readFileSync(cur, 'utf8')) : {};
const f = JSON.parse(fs.readFileSync(frag, 'utf8'));
c.mcpServers = { ...(c.mcpServers || {}), ...f.mcpServers };
fs.writeFileSync(out, JSON.stringify(c, null, 2) + '\n');
NODE
jq empty "$tmp/claude.json"

# keyring wrapper: installed copy has the test seam off; allowlist commands resolved through a trusted-path policy and
# pinned by sha256 (R-10). The owner reviews the printed resolution.
sed 's/^TEST_SEAM=1$/TEST_SEAM=0/' "$SRC/bin/keyring-exec.sh" > "$tmp/keyring-exec.sh"
grep -qx 'TEST_SEAM=0' "$tmp/keyring-exec.sh" || die "cannot disable the keyring-exec test seam"
echo '[]' > "$tmp/allow.entries"
while IFS=$'\t' read -r idx cmd; do
  abs="$(type -P "$cmd" 2>/dev/null || true)"
  if [[ "$abs" != /* ]]; then say "keyring-exec.allow: '$cmd' not found; entry left out"; continue; fi
  canon="$(realpath "$abs")"; pdir="$(realpath "$(dirname "$abs")")"
  if ! trusted_path "$canon" || ! trusted_path "$pdir"; then say "keyring-exec.allow: '$cmd' -> $canon is not on a trusted path; entry left out"; continue; fi
  case "$canon" in /tmp/*|/dev/shm/*|/run/*|"$REPO"/*) say "keyring-exec.allow: '$cmd' -> $canon is in a volatile or repository path; entry left out"; continue;; esac
  dig="$(sha256sum < "$canon" | cut -d' ' -f1)"
  say "keyring-exec.allow: $cmd -> $canon (sha256 $dig, PATH dir $pdir) — owner: confirm this is the intended binary"
  jq --argjson i "$idx" --arg e "$canon" --arg d "$pdir" --arg s "$dig" --slurpfile src "$SRC/keyring-exec.allow.json" \
    '. + [$src[0].entries[$i] + {exec: $e, pathDir: $d, sha256: $s}]' "$tmp/allow.entries" > "$tmp/allow.next" && mv "$tmp/allow.next" "$tmp/allow.entries"
done < <(jq -r '.entries | to_entries[] | "\(.key)\t\(.value.command)"' "$SRC/keyring-exec.allow.json")
jq -n --slurpfile e "$tmp/allow.entries" '{comment: "generated by tooling/install-agent-setup.sh; do not edit", entries: $e[0]}' > "$tmp/keyring-exec.allow.json"

# Stage the complete tree (R-05): every source must exist; after a wipe only these bytes are copied.
stage_file "$SRC/CLAUDE.md" .claude/CLAUDE.md 644 1
stage_tree "$SRC/agents" .claude/agents
stage_tree "$SRC/skills" .claude/skills
stage_tree "$REPO/tooling/claude/claudeai/ak-default-documents" .claude/skills/ak-default-documents
stage_tree "$SRC/output-styles" .claude/output-styles
stage_file "$SRC/hooks/statusline.sh" .claude/hooks/statusline.sh 755 1
stage_file "$SRC/hooks/guard-bash.sh" .claude/hooks/guard-bash.sh 755 1
stage_file "$SRC/hooks/tests/test-guard.sh" .claude/hooks/tests/test-guard.sh 755 1
stage_file "$tmp/keyring-exec.sh" .config/ak-setup/bin/keyring-exec.sh 755 1
stage_file "$tmp/keyring-exec.allow.json" .config/ak-setup/keyring-exec.allow.json 600 1
stage_file "$SRC/plugins.lock.json" .config/ak-setup/plugins.lock.json 644 1
stage_file "$tmp/settings.json" .claude/settings.json 600 0      # owner may harden it later: checked by keys, not hash (R-13)
stage_file "$tmp/claude.json" .claude.json 600 0                   # rewritten by Claude Code itself
if [[ -f "$REPO/design/ak-default/README.md" ]]; then
  printf '%s\n' "$REPO/design/ak-default" > "$tmp/ak-default-path"; stage_file "$tmp/ak-default-path" .config/ak-default/path 644 1
fi
if (( WITH_CODEX )); then
  for f in ak-review.config.toml ak-task.config.toml research.config.toml AGENTS.md; do
    stage_file "$REPO/tooling/codex/$f" ".codex/$f" 600 1
  done
  stage_tree "$REPO/tooling/codex/rules" .codex/rules
  # config.toml is also written by Codex (/model, trust): staged on --fresh or when absent, or when the trust entry is
  # missing; never in the manifest.
  trust_block="$(printf '\n[projects."%s"]\ntrust_level = "trusted"\n' "$REPO")"
  if (( FRESH )) || [[ ! -f "$CX/config.toml" ]]; then
    { cat "$REPO/tooling/codex/config.toml"; printf '%s\n' "$trust_block"; } > "$tmp/codex-config.toml"
    stage_file "$tmp/codex-config.toml" .codex/config.toml 600 0
  elif ! python3 -c 'import sys,tomllib; d=tomllib.load(open(sys.argv[1],"rb")); sys.exit(0 if sys.argv[2] in d.get("projects",{}) else 1)' "$CX/config.toml" "$REPO" 2>/dev/null; then
    { cat "$CX/config.toml"; printf '%s\n' "$trust_block"; } > "$tmp/codex-config.toml"
    stage_file "$tmp/codex-config.toml" .codex/config.toml 600 0
  elif ! cmp -s "$REPO/tooling/codex/config.toml" "$CX/config.toml"; then
    say "note: $CX/config.toml differs from tooling/codex/config.toml and is left unchanged (merge mode); compare by hand"
  fi
fi
nstaged=$(wc -l < "$tmp/stage.list")
say "prepared: $nstaged staged files; JSON/TOML/shell checks, guard and keyring self-tests, plugin pins passed"

# Files that would change (all staged files on --fresh).
: > "$tmp/changed.list"
while read -r mode man rel; do
  if (( FRESH )) || ! [[ -f "$H/$rel" ]] || ! cmp -s "$STAGE/$rel" "$H/$rel"; then printf '%s\n' "$rel" >> "$tmp/changed.list"; fi
done < "$tmp/stage.list"

# ---------------------------------------------------------------------------------------------------------------
# 2a. --fresh: preflight, encrypted backup of everything it removes or overwrites, verify, re-check, wipe.
# ---------------------------------------------------------------------------------------------------------------
MANAGED=(.claude .claude.json .config/ak-setup .config/ak-default)
(( WITH_CODEX )) && MANAGED+=(.codex)
: > "$tmp/src.sha256"
if (( FRESH )); then
  say "== preflight"
  for bin in tar zstd; do command -v "$bin" >/dev/null 2>&1 || { (( DRY )) && say "DRY: WARNING missing $bin (a real run stops here)" || die "missing prerequisite for --fresh: $bin (nothing was changed)"; }; done
  have_age || { (( DRY )) && say "DRY: WARNING age/age-keygen missing (a real run stops here)" || die "missing prerequisite for --fresh: age, age-keygen (nothing was changed)"; }
  say "versions: claude=$(claude --version 2>/dev/null | head -1 || echo none) codex=$(codex --version 2>/dev/null | head -1 || echo none) node=$(node --version)"
  if [[ "$H" == "$PWHOME" ]]; then
    if command -v pgrep >/dev/null 2>&1 && pgrep -fi '(^|/)(claude|codex)( |$)|claude-desktop|/opt/Claude|Claude\.AppImage|app\.asar.*[Cc]laude' >/dev/null 2>&1; then
      die "Claude Code, Claude Desktop or Codex is running; close every session first (nothing was changed)"
    fi
    if (( ! YES )); then
      if (( DRY )); then say "DRY: would ask to confirm that the Claude Desktop app, every Claude Code CLI and every Codex session are closed"
      else
        [[ -r /dev/tty ]] || die "no terminal to confirm; re-run with --yes-sessions-closed after closing every session"
        printf 'Type "closed" to confirm Claude Desktop, Claude Code and Codex are all closed: ' > /dev/tty
        read -r ans < /dev/tty; [[ "$ans" == closed ]] || die "not confirmed (nothing was changed)"
      fi
    fi
  else
    say "session check: skipped (target home is not the passwd home)"
  fi
  (( WITH_CODEX )) || say "note: --with-codex not given: ~/.codex is neither backed up nor removed (R-03)"
  SCOPE=(); ABSENT=()
  for rel in "${MANAGED[@]}"; do if [[ -e "$H/$rel" || -L "$H/$rel" ]]; then SCOPE+=("$rel"); else ABSENT+=("$rel"); fi; done
  for rel in "${RC_FILES[@]}"; do [[ -e "$H/$rel" ]] && SCOPE+=("$rel"); done
  if [[ -d "$H/.config/Claude" ]]; then
    while IFS= read -r -d '' f; do SCOPE+=("${f#"$H"/}"); done < <(find "$H/.config/Claude" -maxdepth 1 -type f -name '*.json' -print0 | sort -z)
  fi
  used_kb=0
  (( ${#SCOPE[@]} )) && used_kb=$( (cd "$H" && du -sk "${SCOPE[@]}" 2>/dev/null || true) | awk '{s+=$1} END{print s+0}')
  need_kb=$(( used_kb * 2 + 10240 )); free_kb=$(df -Pk "$H" | awk 'NR==2{print $4}')
  (( free_kb > need_kb )) || die "not enough disk space: need ${need_kb} KiB, free ${free_kb} KiB"
  say "backup scope (${#SCOPE[@]} entries): ${SCOPE[*]:-none}; absent managed destinations: ${ABSENT[*]:-none}"
  say "ANTHROPIC_*/OPENAI_* names found (names only; INV-02 source hunt; remove them before AC-01):"
  scan_out="$(scan_names "${RC_FILES[@]/#/$H/}" "$H"/.config/Claude/*.json "$CL/settings.json" "$CL/settings.local.json")"
  say "${scan_out:-  none}"
  say "sandbox probe: bwrap $probe$( [[ $probe == OK ]] || echo '; install the AppArmor bwrap profile (owner, sudo); AC-05 FAILs until it passes')"

  say "== backup (age-encrypted, $BK)"
  if (( DRY )); then
    say "DRY: tar -C $H ${SCOPE[*]:-<nothing>} | zstd | age -r <recipient> -o $BK/backup.tar.zst.age; files.sha256.age; meta.txt.age; SHA256SUMS"
    say "DRY: decrypt files.sha256.age, meta.txt.age and the archive into a 700 dir under $H, compare; re-hash sources; then wipe ${MANAGED[*]}"
  else
    ensure_identity
    mkdir -p "$H/backups/ak-setup"; mkdir "$BK" || die "backup directory already exists: $BK (retry in a second)"
    if (( ${#SCOPE[@]} )); then (cd "$H" && find "${SCOPE[@]}" -type f -print0 | sort -z | xargs -0 -r sha256sum) > "$tmp/src.sha256"; fi
    { echo "version 2"; echo "codex $WITH_CODEX"; echo "stub $STUB"
      for s in "${SCOPE[@]}"; do echo "scope $s"; done; for a in "${ABSENT[@]}"; do echo "absent $a"; done; } > "$tmp/meta.txt"
    if (( ${#SCOPE[@]} )); then tar -C "$H" -cf - "${SCOPE[@]}"; else tar -cf - -T /dev/null; fi | zstd -q -T0 | "$AGE" -r "$RECIP" -o "$BK/backup.tar.zst.age" \
      || die "backup archive failed (nothing was wiped)"
    "$AGE" -r "$RECIP" -o "$BK/files.sha256.age" "$tmp/src.sha256" || die "encrypting the file list failed"
    "$AGE" -r "$RECIP" -o "$BK/meta.txt.age" "$tmp/meta.txt" || die "encrypting the backup metadata failed"
    for f in backup.tar.zst.age files.sha256.age meta.txt.age; do age_header_ok "$BK/$f" || { rm -rf -- "$BK"; die "$f is not age output (refusing an unencrypted backup; removed it; nothing was wiped)"; }; done
    (cd "$BK" && sha256sum backup.tar.zst.age files.sha256.age meta.txt.age > SHA256SUMS)
    { echo "AK-Core agent setup backup $TS (tooling/install-agent-setup.sh --fresh)."
      (( STUB )) && echo "TEST BACKUP — NOT ENCRYPTED (stub age). Never use for real data."
      echo "backup.tar.zst.age : tar + zstd of the backup scope, encrypted with age to the identity below."
      echo "files.sha256.age   : sha256 of every file in the archive (encrypted)."
      echo "meta.txt.age       : backup scope and the managed destinations that did not exist (restored as absent)."
      echo "SHA256SUMS         : checksums of the encrypted files."
      echo "Age identity (private key, outside the home): $AGE_ID — keep a second copy offline."
      echo "Restore: tooling/rollback-agent-setup.sh --home <home> --age-identity $AGE_ID [--with-rc] $TS"; } > "$BK/README.txt"
    say "== verify backup (rollback path)"
    (cd "$BK" && sha256sum -c --quiet SHA256SUMS) || die "SHA256SUMS mismatch (nothing was wiped)"
    mkdir "$tmp/verify"
    "$AGE" -d -i "$AGE_ID" -o "$tmp/verify.list" "$BK/files.sha256.age" || die "cannot decrypt files.sha256.age (nothing was wiped)"
    "$AGE" -d -i "$AGE_ID" -o "$tmp/verify.meta" "$BK/meta.txt.age" || die "cannot decrypt meta.txt.age (nothing was wiped)"
    cmp -s "$tmp/verify.list" "$tmp/src.sha256" && cmp -s "$tmp/verify.meta" "$tmp/meta.txt" || die "decrypted file list or metadata differ (nothing was wiped)"
    "$AGE" -d -i "$AGE_ID" "$BK/backup.tar.zst.age" | zstd -dq | tar -C "$tmp/verify" -xf - || die "test-decrypt failed (nothing was wiped)"
    (cd "$tmp/verify" && find . -type f -printf '%P\n' | LC_ALL=C sort) > "$tmp/got.list"
    sed -E 's/^[0-9a-f]{64}  //' "$tmp/verify.list" | LC_ALL=C sort > "$tmp/want.list"
    diff -q "$tmp/want.list" "$tmp/got.list" >/dev/null || die "backup file list differs from source (nothing was wiped)"
    (cd "$tmp/verify" && sha256sum -c --quiet "$tmp/verify.list") >/dev/null 2>&1 || die "backup hash mismatch (nothing was wiped)"
    rm -rf "$tmp/verify"
    say "backup verified: $(wc -l < "$tmp/want.list") files$( (( STUB )) && echo ' (STUB: not encrypted)' )"
    # R-06: nothing may change between the backup and the wipe.
    if (( ${#SCOPE[@]} )); then (cd "$H" && find "${SCOPE[@]}" -type f -print0 | sort -z | xargs -0 -r sha256sum) > "$tmp/now.sha256"; else : > "$tmp/now.sha256"; fi
    cmp -s "$tmp/now.sha256" "$tmp/src.sha256" || die "files changed after the backup was taken (a session may be open); nothing was wiped"
    for a in "${ABSENT[@]}"; do [[ ! -e "$H/$a" && ! -L "$H/$a" ]] || die "$a appeared after the backup was taken; nothing was wiped"; done
    say "== wipe"
    for m in "${MANAGED[@]}"; do rm -rf -- "${H:?}/$m"; done
    say "wiped: ${MANAGED[*]}"
  fi
fi

# ---------------------------------------------------------------------------------------------------------------
# 2b. Merge mode: back up every file that will change before changing it (R-02, R-17).
# ---------------------------------------------------------------------------------------------------------------
if (( ! FRESH )) && [[ -s "$tmp/changed.list" ]]; then
  : > "$tmp/sens.list"; : > "$tmp/plain.list"
  while read -r rel; do
    [[ -e "$H/$rel" ]] || continue
    if [[ "$rel" =~ $SENSITIVE_RE ]]; then echo "$rel" >> "$tmp/sens.list"; else echo "$rel" >> "$tmp/plain.list"; fi
  done < "$tmp/changed.list"
  if (( DRY )); then
    while read -r rel; do say "DRY: plain backup $rel -> $BK/$rel"; done < "$tmp/plain.list"
    while read -r rel; do say "DRY: encrypted backup $rel -> $BK/sensitive.tar.zst.age$( [[ -z "$AGE_ID" ]] && echo ' (NEEDS --age-identity; a real run stops here)')"; done < "$tmp/sens.list"
  elif [[ -s "$tmp/sens.list" || -s "$tmp/plain.list" ]]; then
    if [[ -s "$tmp/sens.list" ]]; then
      [[ -n "$AGE_ID" ]] || die "merge would replace credential-bearing files ($(echo $(cat "$tmp/sens.list"))); pass --age-identity for an encrypted backup (nothing was changed)"
      command -v zstd >/dev/null 2>&1 && command -v tar >/dev/null 2>&1 || die "tar and zstd are required for the encrypted backup (nothing was changed)"
      ensure_identity
    fi
    mkdir -p "$H/backups/ak-setup"; mkdir "$BK" || die "backup directory already exists: $BK (retry in a second)"
    while read -r rel; do mkdir -p "$BK/$(dirname "$rel")"; cp -a "$H/$rel" "$BK/$rel"; done < "$tmp/plain.list"
    if [[ -s "$tmp/sens.list" ]]; then
      (cd "$H" && xargs -d '\n' sha256sum < "$tmp/sens.list") > "$tmp/sens.sha256"
      tar -C "$H" -cf - -T "$tmp/sens.list" | zstd -q | "$AGE" -r "$RECIP" -o "$BK/sensitive.tar.zst.age" || die "encrypted backup failed (nothing was changed)"
      "$AGE" -r "$RECIP" -o "$BK/sensitive.sha256.age" "$tmp/sens.sha256" || die "encrypting the file list failed (nothing was changed)"
      for f in sensitive.tar.zst.age sensitive.sha256.age; do age_header_ok "$BK/$f" || { rm -rf -- "$BK"; die "$f is not age output (removed it; nothing was changed)"; }; done
      mkdir "$tmp/sv"
      "$AGE" -d -i "$AGE_ID" "$BK/sensitive.tar.zst.age" | zstd -dq | tar -C "$tmp/sv" -xf - || die "test-decrypt of the encrypted backup failed (nothing was changed)"
      (cd "$tmp/sv" && sha256sum -c --quiet "$tmp/sens.sha256") >/dev/null 2>&1 || die "encrypted backup does not restore the originals (nothing was changed)"
      rm -rf "$tmp/sv"
      (cd "$BK" && sha256sum sensitive.tar.zst.age sensitive.sha256.age > SHA256SUMS)
      say "encrypted backup verified: $(wc -l < "$tmp/sens.list") credential-bearing file(s)$( (( STUB )) && echo ' (STUB: not encrypted)' )"
    fi
    { echo "AK-Core agent setup merge backup $TS. Plain copies of non-credential files that were replaced."
      [[ -s "$tmp/sens.list" ]] && echo "sensitive.tar.zst.age: age-encrypted originals of: $(echo $(cat "$tmp/sens.list")) (identity: $AGE_ID)"
      (( STUB )) && echo "TEST BACKUP — NOT ENCRYPTED (stub age)."; true; } > "$BK/README.txt"
  fi
fi

# ---------------------------------------------------------------------------------------------------------------
# 3. Copy the staged tree (no validation can fail after a wipe; only copies).
# ---------------------------------------------------------------------------------------------------------------
say "== install"
while read -r mode man rel; do
  (( man )) && INSTALLED+=("$H/$rel")
  grep -qxF -- "$rel" "$tmp/changed.list" || continue
  say "install: ${H/#"$PWHOME"/\~}/$rel"; changes=$((changes+1))
  (( DRY )) && continue
  mkdir -p "$H/$(dirname "$rel")"
  install -m "$mode" "$STAGE/$rel" "$H/$rel"
done < "$tmp/stage.list"

# ---------------------------------------------------------------------------------------------------------------
# 4. --fresh: restore AK-Core project memory once the decisions are recorded in the repo.
# ---------------------------------------------------------------------------------------------------------------
if (( FRESH )); then
  enc="$(printf '%s' "$REPO" | sed 's/[^A-Za-z0-9]/-/g')"   # ASSUMPTION: Claude Code's project-folder encoding
  mem=".claude/projects/$enc/memory"
  missing=""
  for d in D-01 D-02 D-03 D-04 D-05 D-06 D-07 D-08 D-09 D-10 D-11 D-12 D-13 \
           PD-001 PD-002 PD-003 PD-004 PD-005 PD-006 PD-007 PD-008 PD-009 PD-010 PD-011 PD-012 PD-013; do
    grep -qw -- "$d" "$REPO/ai/prep/DECISIONS.md" 2>/dev/null || missing+=" $d"
  done
  if [[ -n "$missing" ]]; then say "memory restore: SKIPPED, decisions missing from ai/prep/DECISIONS.md:$missing"
  elif (( DRY )); then say "DRY: restore the project memory folder from the encrypted backup (if present)"
  elif grep -q "  $mem/" "$tmp/src.sha256"; then
    "$AGE" -d -i "$AGE_ID" "$BK/backup.tar.zst.age" | zstd -dq | tar -C "$H" -xf - "$mem" || die "memory restore failed"
    say "memory restore: $(find "$H/$mem" -type f | wc -l) files (D-01..D-13 and PD-001..PD-013 found)"
  else say "memory restore: nothing to restore (no project memory in the backup)"; fi
fi

# 5. Manifest (non-secret, non-owner-edited files only; AC-08 runs sha256sum -c on it).
MAN="$AKS/manifest.sha256"
if (( DRY )); then say "DRY: write manifest (${#INSTALLED[@]} files)"
else
  mkdir -p "$AKS"
  printf '%s\0' "${INSTALLED[@]}" | xargs -0 sha256sum > "$tmp/manifest"
  if [[ -f "$MAN" ]] && cmp -s "$tmp/manifest" "$MAN"; then :; else install -m 600 "$tmp/manifest" "$MAN"; say "manifest: ${#INSTALLED[@]} files"; fi
fi

bk_note=none; [[ -d "$BK" ]] && bk_note="${BK/#"$PWHOME"/\~}$( (( STUB )) && echo ' (STUB, NOT ENCRYPTED)' )"
say "done: $changes change(s); fresh=$FRESH codex=$WITH_CODEX dry-run=$DRY; backup: $bk_note"
if (( !DRY )); then
  say "note: older plaintext backups (~/backups/ak-setup/*/ from earlier installer versions, ~/.claude/backups/) may hold"
  say "      secret values; after moving secrets to the keyring, delete them with 'shred -u <file>' (owner)."
fi
if (( FRESH && !DRY )); then
  say "next (owner): claude (log in) · codex login (Pro) · gh auth login"
  say "              store secrets: secret-tool store --label \"ak-setup NAME\" service ak-setup account NAME"
  say "              tooling/validators/check-agent-setup.sh; after AC-05 passes: re-run with --sandbox-hardened"
fi
