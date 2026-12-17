#!/usr/bin/env bash
# Install the AK-Core canonical agent setup into a user's home (Claude Code, and Codex when enabled).
# Canonical sources live in this repository (DESIGN: ai/prep/setup-redesign/DESIGN.md):
#   tooling/claude/global/  → ~/.claude/{CLAUDE.md, settings.json, agents/, skills/, hooks/, output-styles/},
#                             ~/.claude.json mcpServers (mcp.user.json), ~/.config/ak-setup/{bin/keyring-exec.sh, keyring-exec.allow}
#   tooling/claude/claudeai/ak-default-documents → ~/.claude/skills/ak-default-documents (D-11)
#   tooling/codex/          → ~/.codex/{config.toml, *.config.toml, AGENTS.md, rules/} (only with --with-codex)
# Usage: tooling/install-agent-setup.sh [--dry-run] [--with-codex] [--home <dir>]
#        tooling/install-agent-setup.sh --fresh --age-identity <file outside home> [--with-codex] [--dry-run]
#                                       [--home <dir>] [--yes-sessions-closed]
# Order (review M-01): every input is built and validated in a private temp dir first (settings merge, ~/.claude.json
# merge, JSON/TOML parse, guard syntax + self-test); only then --fresh backs up, verifies and wipes; after the wipe the
# installer only copies prepared files.
# Merge mode: idempotent; each replaced file is copied to ~/backups/ak-setup/<UTC>/ (settings.json with env values
#   redacted, review m-06). settings.json: baseline keys set (permission lists unioned, then allow entries listed in
#   remove-allow.json or shadowed by ask/deny dropped; hooks appended without duplicates; legacy hook commands
#   dropped); keys in remove-allow.json "removeKeys" (agent, env) dropped, names (never values) printed.
# --fresh (DESIGN section 6, owner-run): preflight (versions, running CLI/Desktop sessions + confirmation, disk,
#   names-only ANTHROPIC_*/OPENAI_* scan, bwrap probe) → age-encrypted tar.zst backup + SHA256SUMS → test-decrypt
#   into a 700 dir under the home and compare every file hash → wipe ~/.claude, ~/.claude.json, ~/.codex → copy →
#   restore AK-Core project memory → manifest. The age identity must live OUTSIDE the home (removable or offline
#   media, review M-02); it is created there (mode 600) when missing. Never prints secret values.
#   Test seam: AGE_BIN / AGE_KEYGEN_BIN override the age binaries.
set -euo pipefail
umask 077

DRY=0; WITH_CODEX=0; FRESH=0; H="$HOME"; AGE_ID=""; YES=0
while (( $# )); do
  case "$1" in
    --dry-run) DRY=1;;
    --with-codex) WITH_CODEX=1;;
    --fresh) FRESH=1;;
    --yes-sessions-closed) YES=1;;
    --home) [[ $# -ge 2 && -n "$2" ]] || { echo "--home needs a directory" >&2; exit 64; }; H="$2"; shift;;
    --age-identity) [[ $# -ge 2 && -n "$2" ]] || { echo "--age-identity needs a file" >&2; exit 64; }; AGE_ID="$2"; shift;;
    -h|--help) sed -n '2,24p' "$0"; exit 0;;
    *) echo "unknown argument: $1" >&2; exit 64;;
  esac; shift
done
[[ "$H" == /* && "$H" != / && -d "$H" ]] || { echo "home must be an existing absolute directory other than /: $H" >&2; exit 64; }
H="$(realpath "$H")"
for bin in node jq install cmp realpath sha256sum; do
  command -v "$bin" >/dev/null 2>&1 || { echo "missing prerequisite: $bin" >&2; exit 69; }
done

REPO="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$REPO/tooling/claude/global"
TS="$(date -u +%Y%m%dT%H%M%SZ)"
BK="$H/backups/ak-setup/$TS"
CL="$H/.claude"; CX="$H/.codex"; AKS="$H/.config/ak-setup"
AGE="${AGE_BIN:-age}"; AGE_KEYGEN="${AGE_KEYGEN_BIN:-age-keygen}"
changes=0
INSTALLED=()
# Private work dir under the target home (mode 700 via umask): no plaintext copies in /tmp (review m-05).
tmp="$(mktemp -d "$H/.ak-setup-work.XXXXXX")"; trap 'rm -rf "$tmp"' EXIT

say() { printf '%s\n' "$*"; }
die() { printf 'install-agent-setup: %s\n' "$*" >&2; exit 1; }
run() { if (( DRY )); then say "DRY: $*"; else "$@"; fi; }

if (( FRESH )); then
  if [[ -z "$AGE_ID" ]]; then
    (( DRY )) || die "--fresh needs --age-identity <file outside $H> (removable or offline media; review M-02)"
    AGE_ID="/media/<offline>/ak-setup-age-identity.txt"; say "DRY: WARNING no --age-identity given (a real run stops here)"
  else
    idreal="$(realpath -m "$AGE_ID")"
    [[ "$idreal" != "$H"/* ]] || die "the age identity must live outside the home ($H): $AGE_ID"
    # Volatile locations lose the key on reboot, so the backup could never be restored (review N-04).
    # Removable media is mounted under /run/media/<user>/ (udisks2) or /media/; those pass this prefix check and are
    # judged by the filesystem-type check below (an unmounted /run/media path resolves to tmpfs and is refused).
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
  fi
fi

redact_settings() { # redact_settings <in> <out>  — copy of a settings file with every env value replaced
  node -e 'const fs=require("fs");const t=fs.readFileSync(process.argv[1],"utf8");let o;try{o=JSON.parse(t)}catch{try{o=JSON.parse(t.replace(/,(\s*[}\]])/g,"$1"))}catch{process.exit(3)}}
if(o.env&&typeof o.env==="object")for(const k of Object.keys(o.env))o.env[k]="<redacted>";fs.writeFileSync(process.argv[2],JSON.stringify(o,null,2)+"\n")' "$1" "$2"
}

backup() { # backup <path relative to $H>   (merge mode only; --fresh uses the encrypted archive)
  local rel="$1"
  (( FRESH )) && return 0
  [[ -e "$H/$rel" ]] || return 0
  if (( DRY )); then say "DRY: backup $H/$rel -> $BK/$rel"; return 0; fi
  mkdir -p "$BK/$(dirname "$rel")"
  if [[ "$rel" == .claude/settings*.json ]]; then
    redact_settings "$H/$rel" "$BK/$rel" || die "cannot parse $H/$rel for a redacted backup; nothing changed after this point"
    REDACTED_NOTE=1
  else
    cp -a "$H/$rel" "$BK/$rel"
  fi
}
REDACTED_NOTE=0

install_file() { # install_file <src> <dest> [mode] [manifest:1|0]
  local src="$1" dest="$2" mode="${3:-644}" man="${4:-1}"
  (( man )) && INSTALLED+=("$dest")
  # On --fresh the destination is wiped first, so a dry run reports every file.
  if ! (( FRESH && DRY )) && [[ -f "$dest" ]] && cmp -s "$src" "$dest"; then return 0; fi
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

# Names only, never values: variable names matching ANTHROPIC_*/OPENAI_* in the given files.
scan_names() {
  local f
  for f in "$@"; do
    [[ -f "$f" ]] || continue
    grep -ohE '(^|[^A-Za-z0-9_])(ANTHROPIC|OPENAI)_[A-Za-z0-9_]+' "$f" 2>/dev/null \
      | sed -E 's/^[^A-Z]//' | sort -u | sed "s#^#  ${f/#"$H"/\~}: #"
  done
}

RC_FILES=(.bashrc .bash_profile .bash_login .profile .zshrc .zshenv .zprofile .zlogin)

# ---------------------------------------------------------------------------------------------------------------
# 1. Prepare and validate everything (both modes). Nothing in the home changes in this step.
# ---------------------------------------------------------------------------------------------------------------
say "== prepare and validate"
for f in "$SRC"/*.json "$REPO"/tooling/claude/project/*.json; do jq empty "$f" || die "invalid JSON: $f"; done
if command -v python3 >/dev/null 2>&1 && python3 -c 'import tomllib' 2>/dev/null; then
  for f in "$REPO"/tooling/codex/*.toml; do python3 -c 'import sys,tomllib; tomllib.load(open(sys.argv[1],"rb"))' "$f" || die "invalid TOML: $f"; done
fi
for f in "$SRC"/hooks/*.sh "$SRC"/hooks/tests/*.sh "$SRC"/bin/*.sh; do bash -n "$f" || die "shell syntax error: $f"; done
"$SRC/hooks/tests/test-guard.sh" "$SRC/hooks/guard-bash.sh" >/dev/null || die "global guard self-test failed; nothing changed"
"$SRC/bin/tests/test-keyring-exec.sh" >/dev/null || die "keyring wrapper self-test failed; nothing changed"

cur_settings="$CL/settings.json"; (( FRESH )) && cur_settings="$tmp/none.json"
node - "$cur_settings" "$SRC/settings.baseline.json" "$tmp/settings.json" "$SRC/remove-allow.json" <<'NODE'
const fs = require('fs');
const [cur, base, out, rmFile] = process.argv.slice(2);
const rm = JSON.parse(fs.readFileSync(rmFile, 'utf8'));
const removeAllow = new Set(rm.remove || []);
const removeKeys = rm.removeKeys || [];
const removeHooks = new Set(rm.removeHookCommands || []);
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
for (const k of removeKeys) {
  if (k in r) {
    const names = (r[k] && typeof r[k] === 'object') ? Object.keys(r[k]).join(' ') : '(scalar)';
    process.stderr.write(`settings.json: dropped key "${k}"${k === 'env' ? ` (names only: ${names}; move secrets to the OS keyring)` : ''}\n`);
    delete r[k];
  }
}
if (r.hooks) {
  for (const [ev, groups] of Object.entries(r.hooks)) {
    r.hooks[ev] = groups.map((g) => ({ ...g, hooks: (g.hooks || []).filter((h) => !removeHooks.has(h.command)) }))
      .filter((g) => g.hooks.length);
  }
}
for (const [k, v] of Object.entries(b)) {
  if (k === 'permissions') {
    r.permissions = { ...(c.permissions || {}) };
    r.permissions.defaultMode = v.defaultMode ?? r.permissions.defaultMode;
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
  } else {
    r[k] = v;
  }
}
const ordered = { $schema: r.$schema, ...r };
fs.writeFileSync(out, JSON.stringify(ordered, null, 2) + '\n');
NODE
jq -e '.hooks.PreToolUse[] | select(.matcher=="Bash") | .hooks[] | select(.command | test("hooks/guard-bash.sh"))' "$tmp/settings.json" >/dev/null \
  || die "prepared settings.json does not register the guard hook"

# ~/.claude.json: merge mcpServers from mcp.user.json; every other key (account, projects) is kept.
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
# keyring wrapper (review N-01): ship a copy with the test seam disabled, and an allowlist with absolute command paths.
sed 's/^TEST_SEAM=1$/TEST_SEAM=0/' "$SRC/bin/keyring-exec.sh" > "$tmp/keyring-exec.sh"
grep -qx 'TEST_SEAM=0' "$tmp/keyring-exec.sh" || die "cannot disable the keyring-exec test seam"
while IFS= read -r line; do
  if [[ -z "$line" || "$line" == \#* ]]; then printf '%s\n' "$line"; continue; fi
  read -r var cmd rest <<< "$line"
  if [[ "$cmd" != /* ]]; then
    abs="$(type -P "$cmd" 2>/dev/null || true)"
    if [[ "$abs" == /* ]]; then cmd="$(realpath -s "$abs")"
    else printf '# UNRESOLVED (not on PATH at install time): %s\n' "$line"; say "note: keyring-exec.allow: '$cmd' not found; entry written commented out" >&2; continue; fi
  fi
  printf '%s %s%s\n' "$var" "$cmd" "${rest:+ $rest}"
done < "$SRC/keyring-exec.allow" > "$tmp/keyring-exec.allow"
if [[ -f "$REPO/design/ak-default/README.md" ]]; then printf '%s\n' "$REPO/design/ak-default" > "$tmp/ak-default-path"; fi
say "prepared: settings.json, .claude.json; JSON/TOML/shell checks and guard self-test passed"

# ---------------------------------------------------------------------------------------------------------------
# 2. --fresh: preflight, encrypted backup, verify, wipe (DESIGN section 6 steps 1-5)
# ---------------------------------------------------------------------------------------------------------------
: > "$tmp/src.sha256"
if (( FRESH )); then
  say "== preflight"
  for bin in tar zstd "$AGE" "$AGE_KEYGEN"; do
    if ! command -v "$bin" >/dev/null 2>&1; then
      (( DRY )) || die "missing prerequisite for --fresh: $bin (nothing was changed)"
      say "DRY: WARNING missing prerequisite for --fresh: $bin (a real run stops here)"
    fi
  done
  say "versions: claude=$(claude --version 2>/dev/null | head -1 || echo none) codex=$(codex --version 2>/dev/null | head -1 || echo none) node=$(node --version)"
  if [[ "$H" == "$(realpath "$HOME")" ]]; then
    # CLI, Desktop app and Codex (review m-07). Pattern match is best effort, so an explicit confirmation is also required.
    if command -v pgrep >/dev/null 2>&1 && pgrep -fi '(^|/)(claude|codex)( |$)|claude-desktop|/opt/Claude|Claude\.AppImage|app\.asar.*[Cc]laude' >/dev/null 2>&1; then
      die "Claude Code, Claude Desktop or Codex is running; close every session first (nothing was changed)"
    fi
    if (( ! YES )); then
      (( DRY )) && say "DRY: would ask to confirm that the Claude Desktop app, every Claude Code CLI and every Codex session are closed" || {
        [[ -r /dev/tty ]] || die "no terminal to confirm; re-run with --yes-sessions-closed after closing every session"
        printf 'Type "closed" to confirm Claude Desktop, Claude Code and Codex are all closed: ' > /dev/tty
        read -r ans < /dev/tty; [[ "$ans" == closed ]] || die "not confirmed (nothing was changed)"; }
    fi
  else
    say "session check: skipped (target home is not \$HOME)"
  fi
  SCOPE=()
  for rel in .claude .claude.json .codex "${RC_FILES[@]}"; do [[ -e "$H/$rel" ]] && SCOPE+=("$rel"); done
  if [[ -d "$H/.config/Claude" ]]; then
    while IFS= read -r -d '' f; do SCOPE+=("${f#"$H"/}"); done < <(find "$H/.config/Claude" -maxdepth 1 -type f -name '*.json' -print0 | sort -z)
  fi
  used_kb=0
  (( ${#SCOPE[@]} )) && used_kb=$( (cd "$H" && du -sk "${SCOPE[@]}" 2>/dev/null || true) | awk '{s+=$1} END{print s+0}')
  need_kb=$(( used_kb * 2 + 10240 ))
  free_kb=$(df -Pk "$H" | awk 'NR==2{print $4}')
  (( free_kb > need_kb )) || die "not enough disk space: need ${need_kb} KiB, free ${free_kb} KiB"
  say "backup scope (${#SCOPE[@]} entries): ${SCOPE[*]}"
  say "disk: need ~${need_kb} KiB, free ${free_kb} KiB"
  say "ANTHROPIC_*/OPENAI_* names found (names only; INV-02 source hunt; remove them before AC-01):"
  scan_out="$(scan_names "${RC_FILES[@]/#/$H/}" "$H"/.config/Claude/*.json "$CL/settings.json" "$CL/settings.local.json")"
  say "${scan_out:-  none}"
  if [[ -f "$CL/settings.json" ]]; then
    envnames="$(node -e 'try{const t=require("fs").readFileSync(process.argv[1],"utf8");let s;try{s=JSON.parse(t)}catch{s=JSON.parse(t.replace(/,(\s*[}\]])/g,"$1"))}console.log(Object.keys(s.env||{}).join(" "))}catch{console.log("(unparseable)")}' "$CL/settings.json")"
    say "settings.json env names to move to the OS keyring (Q12 revised; values not shown): ${envnames:-none}"
  fi
  if command -v bwrap >/dev/null 2>&1 && bwrap --ro-bind / / --dev /dev --unshare-all true >/dev/null 2>&1; then
    say "sandbox probe: bwrap OK (AC-05 can be run after install)"
  else
    say "sandbox probe: bwrap FAILED or missing; install the AppArmor bwrap profile (owner, sudo). sandbox.failIfUnavailable stays false; AC-05 stays open"
  fi

  say "== backup (age-encrypted, $BK)"
  if (( ${#SCOPE[@]} == 0 )); then
    say "nothing to back up or wipe (no existing agent setup in $H)"
  elif (( DRY )); then
    say "DRY: create age identity $AGE_ID if missing (mode 600, outside the home)"
    say "DRY: tar -C $H ${SCOPE[*]} | zstd | age -r <recipient> -o $BK/backup.tar.zst.age"
    say "DRY: write $BK/files.sha256.age, $BK/SHA256SUMS, $BK/README.txt"
    say "DRY: test-decrypt into a 700 dir under $H, compare file list and hashes, delete it"
    say "DRY: wipe $CL $H/.claude.json $CX"
  else
    mkdir -p "$BK"
    if [[ ! -f "$AGE_ID" ]]; then
      mkdir -p "$(dirname "$AGE_ID")"
      "$AGE_KEYGEN" -o "$AGE_ID" >/dev/null 2>&1 || die "age-keygen failed"
      chmod 600 "$AGE_ID"; say "created age identity: $AGE_ID (keep a second offline copy)"
    fi
    recip="$("$AGE_KEYGEN" -y "$AGE_ID")" || die "cannot derive the age recipient from $AGE_ID"
    (cd "$H" && find "${SCOPE[@]}" -type f -print0 | sort -z | xargs -0 -r sha256sum) > "$tmp/src.sha256"
    tar -C "$H" -cf - "${SCOPE[@]}" | zstd -q -T0 | "$AGE" -r "$recip" -o "$BK/backup.tar.zst.age" \
      || die "backup archive failed (nothing was wiped)"
    "$AGE" -r "$recip" -o "$BK/files.sha256.age" "$tmp/src.sha256" || die "encrypting the file list failed"
    (cd "$BK" && sha256sum backup.tar.zst.age files.sha256.age > SHA256SUMS)
    cat > "$BK/README.txt" <<EOF
AK-Core agent setup backup $TS (tooling/install-agent-setup.sh --fresh).
backup.tar.zst.age : tar + zstd of the backup scope, encrypted with age to the recipient of the identity below.
files.sha256.age   : sha256 of every file in the archive (encrypted; file names can be private).
SHA256SUMS         : checksums of the two encrypted files.
Age identity (private key, kept outside the home): $AGE_ID — keep a second copy offline; without it this backup
cannot be restored.
Restore: tooling/rollback-agent-setup.sh --home <home> --age-identity $AGE_ID [--with-rc] $TS
EOF
    say "== verify backup"
    (cd "$BK" && sha256sum -c --quiet SHA256SUMS) || die "SHA256SUMS mismatch (nothing was wiped)"
    mkdir "$tmp/verify"   # inside the 700 work dir under $H, never /tmp (review m-05)
    "$AGE" -d -i "$AGE_ID" "$BK/backup.tar.zst.age" | zstd -dq | tar -C "$tmp/verify" -xf - \
      || die "test-decrypt failed (nothing was wiped)"
    (cd "$tmp/verify" && find . -type f -printf '%P\n' | LC_ALL=C sort) > "$tmp/got.list"
    sed -E 's/^[0-9a-f]{64}  //' "$tmp/src.sha256" | LC_ALL=C sort > "$tmp/want.list"
    diff -q "$tmp/want.list" "$tmp/got.list" >/dev/null || die "backup file list differs from source (nothing was wiped)"
    (cd "$tmp/verify" && sha256sum -c --quiet "$tmp/src.sha256") >/dev/null 2>&1 || die "backup hash mismatch (nothing was wiped)"
    nfiles=$(wc -l < "$tmp/want.list")
    rm -rf "$tmp/verify"
    say "backup verified: $nfiles files, hashes equal; temp copy deleted"
    say "== wipe"
    rm -rf -- "$CL" "$CX"; rm -f -- "$H/.claude.json"
    say "wiped: $CL $H/.claude.json $CX"
  fi
fi

# ---------------------------------------------------------------------------------------------------------------
# 3. Copy prepared and canonical files (no further validation can fail after a wipe).
# ---------------------------------------------------------------------------------------------------------------
say "== install"
install_file "$SRC/CLAUDE.md" "$CL/CLAUDE.md"
install_tree "$SRC/agents" "$CL/agents"
install_tree "$SRC/skills" "$CL/skills"
install_tree "$REPO/tooling/claude/claudeai/ak-default-documents" "$CL/skills/ak-default-documents"
install_tree "$SRC/output-styles" "$CL/output-styles"
install_file "$SRC/hooks/statusline.sh" "$CL/hooks/statusline.sh" 755
install_file "$SRC/hooks/guard-bash.sh" "$CL/hooks/guard-bash.sh" 755
install_file "$SRC/hooks/tests/test-guard.sh" "$CL/hooks/tests/test-guard.sh" 755
install_file "$tmp/keyring-exec.sh" "$AKS/bin/keyring-exec.sh" 755
install_file "$tmp/keyring-exec.allow" "$AKS/keyring-exec.allow" 600
install_file "$SRC/plugins.lock.json" "$AKS/plugins.lock.json" 644

if [[ -f "$CL/settings.json" ]] && cmp -s "$tmp/settings.json" "$CL/settings.json"; then INSTALLED+=("$CL/settings.json"); else
  if (( DRY )) && [[ -f "$CL/settings.json" ]] && (( ! FRESH )); then
    say "DRY: settings.json diff (current, env values redacted → merged):"
    redact_settings "$CL/settings.json" "$tmp/cur-redacted.json" 2>/dev/null || echo '"(unparseable)"' > "$tmp/cur-redacted.json"
    diff "$tmp/cur-redacted.json" "$tmp/settings.json" || true
  fi
  install_file "$tmp/settings.json" "$CL/settings.json" 600
fi
install_file "$tmp/claude.json" "$H/.claude.json" 600 0   # rewritten by Claude Code itself: never in the manifest
[[ -f "$tmp/ak-default-path" ]] && install_file "$tmp/ak-default-path" "$H/.config/ak-default/path" 644

if (( WITH_CODEX )); then
  for f in "$REPO"/tooling/codex/*.config.toml "$REPO/tooling/codex/AGENTS.md"; do
    [[ -f "$f" ]] && install_file "$f" "$CX/$(basename "$f")" 600
  done
  install_tree "$REPO/tooling/codex/rules" "$CX/rules"
  # config.toml is also written by Codex (/model, trust): install it only on --fresh or when absent; never in the manifest.
  if (( FRESH )) || [[ ! -f "$CX/config.toml" ]]; then
    install_file "$REPO/tooling/codex/config.toml" "$CX/config.toml" 600 0
  elif ! cmp -s "$REPO/tooling/codex/config.toml" "$CX/config.toml"; then
    say "note: $CX/config.toml differs from tooling/codex/config.toml and is left unchanged (merge mode); compare by hand"
  fi
  has_trust=0
  if [[ -f "$CX/config.toml" ]] && ! (( FRESH && DRY )); then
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

# ---------------------------------------------------------------------------------------------------------------
# 4. --fresh: restore AK-Core project memory (DESIGN section 6 step 7) once the decisions are recorded in the repo.
# ---------------------------------------------------------------------------------------------------------------
if (( FRESH )); then
  enc="$(printf '%s' "$REPO" | sed 's/[^A-Za-z0-9]/-/g')"   # ASSUMPTION: Claude Code's project-folder encoding
  mem=".claude/projects/$enc/memory"
  missing=""
  for d in D-01 D-02 D-03 D-04 D-05 D-06 D-07 D-08 D-09 D-10 D-11 D-12 D-13 \
           PD-001 PD-002 PD-003 PD-004 PD-005 PD-006 PD-007 PD-008 PD-009 PD-010 PD-011 PD-012 PD-013; do
    grep -qw -- "$d" "$REPO/ai/prep/DECISIONS.md" 2>/dev/null || missing+=" $d"
  done
  if [[ -n "$missing" ]]; then
    say "memory restore: SKIPPED, decisions missing from ai/prep/DECISIONS.md:$missing"
  elif (( DRY )); then
    say "DRY: restore $mem from the encrypted backup (if present; D-01..D-13 and PD-001..PD-013 found)"
  elif grep -q "  $mem/" "$tmp/src.sha256"; then
    "$AGE" -d -i "$AGE_ID" "$BK/backup.tar.zst.age" | zstd -dq | tar -C "$H" -xf - "$mem" || die "memory restore failed"
    say "memory restore: $H/$mem ($(find "$H/$mem" -type f | wc -l) files; D-01..D-13 and PD-001..PD-013 found)"
  else
    say "memory restore: nothing to restore ($mem not in backup)"
  fi
fi

# 5. Manifest (non-secret files only; AC-08 runs sha256sum -c on it).
MAN="$AKS/manifest.sha256"
if (( DRY )); then
  say "DRY: write manifest $MAN (${#INSTALLED[@]} files)"
else
  mkdir -p "$AKS"
  printf '%s\0' "${INSTALLED[@]}" | xargs -0 sha256sum > "$tmp/manifest"
  if [[ -f "$MAN" ]] && cmp -s "$tmp/manifest" "$MAN"; then :; else install -m 600 "$tmp/manifest" "$MAN"; say "manifest: $MAN (${#INSTALLED[@]} files)"; fi
fi

bk_note=none
if (( FRESH )); then [[ -d "$BK" ]] && bk_note="$BK (encrypted)"; elif (( changes && !DRY )); then bk_note="$BK"; fi
say "done: $changes change(s); fresh=$FRESH dry-run=$DRY; backup: $( (( DRY )) && echo none || echo "$bk_note")"
if (( REDACTED_NOTE )); then
  say "note: settings backups have env values redacted. Older copies may still hold secret values (earlier"
  say "      ~/backups/ak-setup/*/.claude/settings*.json, ~/.claude/backups/): after moving secrets to the keyring,"
  say "      delete them with 'shred -u <file>' (owner)."
fi
if (( FRESH && !DRY )); then
  say "next (owner): claude (log in) · codex login (Pro) then /model and set model in ~/.codex/*.toml · gh auth login"
  say "              store secrets: secret-tool store --label \"ak-setup NAME\" service ak-setup account NAME"
  say "              shred old plaintext copies of secrets once they are in the keyring"
  say "              tooling/validators/check-agent-setup.sh"
fi
