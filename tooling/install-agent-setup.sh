#!/usr/bin/env bash
# Install the AK-Core canonical agent setup into a user's home (Claude Code, and Codex when enabled).
# What is installed is listed in tooling/agent-setup.inventory (exact file set; DESIGN: ai/prep/setup-redesign/DESIGN.md).
# Usage: tooling/install-agent-setup.sh [--dry-run] [--with-codex] [--home <dir>] [--age-identity <file>]
#            [--enable-accept-edits] [--sandbox-hardened] [--approve-keyring VAR=<sha256>]...
#        tooling/install-agent-setup.sh --fresh --age-identity <file outside home> [--with-codex] [--dry-run]
#            [--home <dir>] [--yes-sessions-closed] [--sandbox-hardened] [--approve-keyring VAR=<sha256>]...
# Order: lock → stage and validate the complete inventory in a private work dir → (fresh) encrypted backup, verified
# with the same validator rollback uses → re-hash → quarantine the managed destinations (moved, not deleted) → verify
# the quarantine against the backup → copy staged bytes → verify installed bytes → manifest from staged bytes →
# delete the quarantine only after success. Shared policy: tooling/lib/ak-setup-lib.sh.
# Merge mode: every existing file that changes (content or mode) is first saved in ONE verified age-encrypted archive
#   (needs --age-identity); the files are re-hashed right before replacement. settings.json: baseline keys set;
#   permission lists unioned; legacy hooks, "agent" and "env" dropped (originals are in the encrypted backup); the
#   sandbox is merged conservatively (existing restrictions kept, allow lists never widened, hardening never undone).
# Concurrency: a lock serializes install and rollback; Claude Code, Claude Desktop and Codex do not take that lock.
#   The control is "close every session" (process check plus typed confirmation); re-hash and quarantine verification
#   detect most late writes, but a write between the last check and the move can still be lost (DESIGN section 6).
# --enable-accept-edits: only when the AK-Core project settings pin defaultMode=default and every gate-approval deny
#   rule of tooling/claude/project/settings.delta.json, and settings.local.json does not change the mode.
# --sandbox-hardened: sets sandbox.failIfUnavailable=true; needs a passing bwrap probe.
# --approve-keyring VAR=<sha256>: activates a keyring-exec allowlist entry whose resolved target has that digest.
#   Approved entries are preserved across reinstalls while the digest is unchanged; package runners (npx …) are never
#   approvable.
# Tools: age, age-keygen, zstd, tar and python3 come from a fixed PATH, must be root-owned package files, and age must
#   pass a behavioural encryption check; their paths, digests and package versions are recorded in the backup README.
#   Every archive operation uses that tar (R-54); TAR_OPTIONS and similar overrides are cleared.
# Inventory (R-58): validated before anything is staged (structure, unique destinations, the mandatory files per
#   mode); the staged set must contain every mandatory file before any backup or quarantine.
# Destinations that did not exist are created without clobbering; a file that appears during the run is never
#   overwritten (R-52). The manifest and install state are written atomically, never through a symlink (R-55).
# Install state (R-60): ~/.config/ak-setup/install-state records whether Codex is installed; a Claude-only update keeps
#   the Codex records of the manifest so AC-08 keeps covering them.
# Test seams (refused unless the home is not your passwd home AND holds the marker .ak-setup-test-home):
#   --test-stub-age <dir>: non-encrypting stub, every age check off (negative tests only);
#   --test-age-dir <dir>: age binaries from <dir> with the behavioural checks on (provenance checks off).
set -euo pipefail
umask 077
export LC_ALL=C

DRY=0; WITH_CODEX=0; FRESH=0; HOME_ARG="$HOME"; AGE_ARG=""; YES=0; ACCEPT_EDITS=0; HARDEN=0; STUBDIR=""; TESTDIR=""
APPROVALS=()
while (( $# )); do
  case "$1" in
    --dry-run) DRY=1;;
    --with-codex) WITH_CODEX=1;;
    --fresh) FRESH=1;;
    --yes-sessions-closed) YES=1;;
    --enable-accept-edits) ACCEPT_EDITS=1;;
    --sandbox-hardened) HARDEN=1;;
    --home) [[ $# -ge 2 && -n "$2" ]] || { echo "--home needs a directory" >&2; exit 64; }; HOME_ARG="$2"; shift;;
    --age-identity) [[ $# -ge 2 && -n "$2" ]] || { echo "--age-identity needs a file" >&2; exit 64; }; AGE_ARG="$2"; shift;;
    --approve-keyring) [[ $# -ge 2 && "$2" =~ ^[A-Z_][A-Z0-9_]*=[0-9a-f]{64}$ ]] || { echo "--approve-keyring needs VAR=<sha256>" >&2; exit 64; }; APPROVALS+=("$2"); shift;;
    --test-stub-age) [[ $# -ge 2 && -n "$2" ]] || { echo "--test-stub-age needs a dir" >&2; exit 64; }; STUBDIR="$2"; shift;;
    --test-age-dir) [[ $# -ge 2 && -n "$2" ]] || { echo "--test-age-dir needs a dir" >&2; exit 64; }; TESTDIR="$2"; shift;;
    -h|--help) sed -n '2,32p' "$0"; exit 0;;
    *) echo "unknown argument: $1" >&2; exit 64;;
  esac; shift
done
REPO="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$REPO/tooling/claude/global"; INV="$REPO/tooling/agent-setup.inventory"
say() { printf '%s\n' "$*"; }
aks_die() { printf 'install-agent-setup: %s\n' "$1" >&2; exit "${2:-1}"; }
die() { aks_die "$@"; }
# shellcheck source=tooling/lib/ak-setup-lib.sh
. "$REPO/tooling/lib/ak-setup-lib.sh"
for bin in node jq install cmp realpath sha256sum flock python3 find; do
  command -v "$bin" >/dev/null 2>&1 || die "missing prerequisite: $bin" 69
done
python3 -c 'import tomllib' 2>/dev/null || die "python3 with tomllib (3.11+) is required" 69
aks_canon_home "$HOME_ARG"
PWHOME="$(realpath "$(getent passwd "$(id -u)" | cut -d: -f6)")"
TS="$(date -u +%Y%m%dT%H%M%SZ)"
BK="$H/backups/ak-setup/$TS"
CL="$H/.claude"; CX="$H/.codex"; AKS="$H/.config/ak-setup"
changes=0; QD=""; SUCCESS=0
# shellcheck disable=SC2088  # "~" is display text
tilde() { local p="$1"; [[ "$p" == "$PWHOME"/* ]] && p="~/${p#"$PWHOME"/}"; printf '%s' "$p"; }

# --- tools and test seams ---
STUB=0; AGE_OK=1
if [[ -n "$STUBDIR" || -n "$TESTDIR" ]]; then
  [[ -z "$STUBDIR" || -z "$TESTDIR" ]] || die "use only one test seam" 64
  [[ "$H" != "$PWHOME" ]] || die "test seams are refused for the real home" 64
  [[ -f "$H/.ak-setup-test-home" ]] || die "test seams need the harness marker $H/.ak-setup-test-home" 64
fi
if [[ -n "$STUBDIR" ]]; then aks_tools stub "$STUBDIR"; STUB=1; say "TEST MODE: stub age — backups are NOT encrypted"
elif [[ -n "$TESTDIR" ]]; then aks_tools testdir "$TESTDIR"; say "TEST MODE: age from a test dir (behaviour checks on)"
else aks_tools prod || AGE_OK=0; fi
age_header_ok() { (( STUB )) && return 0; [[ "$(head -c 21 "$1")" == "age-encryption.org/v1" ]]; }

AGE_ID=""
if [[ -n "$AGE_ARG" ]]; then aks_check_identity "$AGE_ARG"
elif (( FRESH )); then
  (( DRY )) || die "--fresh needs --age-identity <file outside $H> (removable or offline media)"
  say "DRY: WARNING no --age-identity given (a real run stops here)"
fi
age_ready() { # identity + recipient + behavioural check, once
  [[ -n "${RECIP:-}" ]] && return 0
  (( AGE_OK )) || die "age and age-keygen are required as root-owned package binaries on $AKS_SAFE_PATH (nothing was changed)" 69
  if [[ ! -f "$AGE_ID" ]]; then
    mkdir -p "$(dirname "$AGE_ID")"
    "$AGE_KEYGEN" -o "$AGE_ID" >/dev/null 2>&1 || die "age-keygen failed"
    chmod 600 "$AGE_ID"; say "created age identity: $AGE_ID (keep a second offline copy)"
  fi
  RECIP="$("$AGE_KEYGEN" -y "$AGE_ID")" || die "cannot derive the age recipient from $AGE_ID"
  if (( ! STUB )); then aks_age_selfcheck "$tmp" || die "age failed the behavioural encryption check; refusing to back up (nothing was changed)"; fi
}

# --- lock and work dir ---
aks_lock
cleanup() {
  local rc=$?
  rm -rf -- "${tmp:-/nonexistent}"
  if [[ -n "$QD" && -d "$QD" && "$SUCCESS" != 1 ]]; then
    printf 'install-agent-setup: the previous state is kept in %s (moved, not deleted); restore it or use the backup\n' "$QD" >&2
  fi
  aks_unlock; exit "$rc"
}
trap cleanup EXIT
tmp="$(mktemp -d "$H/.ak-setup-work.XXXXXX")"
STAGE="$tmp/stage"; mkdir "$STAGE"; : > "$tmp/stage.list"

scan_names() { # names only, never values; file names are printed as data (R-32)
  local f n
  for f in "$@"; do
    [[ -f "$f" ]] || continue
    while IFS= read -r n; do printf '  %s: %s\n' "$(tilde "$f")" "$n"; done \
      < <(grep -ohE '(^|[^A-Za-z0-9_])(ANTHROPIC|OPENAI)_[A-Za-z0-9_]+' "$f" 2>/dev/null | sed -E 's/^[^A-Z]//' | sort -u)
  done
}
stage_file() { # stage_file <src> <rel> <mode> <manifest 1|0>
  local src="$1" rel="$2" mode="$3" man="$4"
  [[ -f "$src" && ! -L "$src" ]] || die "missing source file: ${src#"$REPO"/} (nothing was changed)"
  mkdir -p "$STAGE/$(dirname "$rel")"
  install -m "$mode" "$src" "$STAGE/$rel"
  printf '%s\t%s\t%s\n' "$mode" "$man" "$rel" >> "$tmp/stage.list"
}

# ---------------------------------------------------------------------------------------------------------------
# 1. Prepare and validate everything; stage the complete inventory. Nothing in the home changes in this step.
# ---------------------------------------------------------------------------------------------------------------
say "== prepare and validate"
[[ -f "$INV" && ! -L "$INV" ]] || die "inventory missing: tooling/agent-setup.inventory"
# R-58: the inventory must be well formed, list each destination once and hold every mandatory file for the mode.
REQ_CLAUDE=("copy .claude/CLAUDE.md" "copy .claude/output-styles/ak-report.md" "copy .claude/hooks/guard-bash.sh"
  "copy .claude/hooks/tests/test-guard.sh" "gen .config/ak-setup/bin/keyring-exec.sh" "gen .config/ak-setup/keyring-exec.allow.json"
  "copy .config/ak-setup/plugins.lock.json" "gen-nm .claude/settings.json" "gen-nm .claude.json")
REQ_CODEX=("codex .codex/AGENTS.md" "codex .codex/ak-review.config.toml" "codex .codex/ak-task.config.toml"
  "codex .codex/research.config.toml" "codex .codex/rules/ak-protected.rules" "codex .codex/rules/tests/test-rules.sh"
  "codex-nm .codex/config.toml")
declare -A INV_KIND=()
while IFS= read -r line || [[ -n "$line" ]]; do
  [[ -z "$line" || "$line" == \#* ]] && continue
  IFS=$'\t' read -r kind mode dest srcrel extra <<< "$line"
  [[ -z "${extra:-}" && -n "${srcrel:-}" ]] || die "inventory: malformed line (need 4 tab-separated fields): $line"
  case "$kind" in copy|gen|gen-nm|gen-opt|codex|codex-nm) ;; *) die "inventory: unknown kind $kind";; esac
  [[ "$mode" =~ ^[0-7]{3}$ ]] || die "inventory: bad mode $mode for $dest"
  [[ "$dest" =~ ^[A-Za-z0-9._/-]+$ && "$srcrel" =~ ^[A-Za-z0-9._/-]+$ ]] || die "inventory: unsupported characters in $dest"
  [[ "/$dest/" != */../* && "/$dest/" != */./* && "/$srcrel/" != */../* && "$dest" != /* && "$srcrel" != /* ]] || die "inventory: path escapes: $dest"
  case "$dest" in .claude/*|.claude.json|.config/ak-setup/*|.config/ak-default/*) [[ "$kind" != codex* ]] || die "inventory: Codex entry outside ~/.codex: $dest";;
    .codex/*) [[ "$kind" == codex* ]] || die "inventory: ~/.codex entry must be a codex kind: $dest";;
    *) die "inventory: destination outside the managed roots: $dest";; esac
  [[ -z "${INV_KIND[$dest]:-}" ]] || die "inventory: destination listed twice: $dest"
  INV_KIND[$dest]="$kind"
done < "$INV"
REQ=("${REQ_CLAUDE[@]}"); if (( WITH_CODEX )); then REQ+=("${REQ_CODEX[@]}"); fi
for r in "${REQ[@]}"; do
  k="${r%% *}"; d="${r#* }"
  [[ "${INV_KIND[$d]:-}" == "$k" ]] || die "inventory incomplete: mandatory $d ($k) missing or of another kind (nothing was changed)"
done
for f in "$SRC"/*.json "$REPO"/tooling/claude/project/*.json; do jq empty "$f" || die "invalid JSON: $f"; done
for f in "$REPO"/tooling/codex/*.toml; do python3 -c 'import sys,tomllib; tomllib.load(open(sys.argv[1],"rb"))' "$f" || die "invalid TOML: $f"; done
for f in "$REPO"/tooling/lib/*.sh "$SRC"/hooks/*.sh "$SRC"/hooks/tests/*.sh "$SRC"/bin/*.sh "$SRC"/bin/tests/*.sh; do bash -n "$f" || die "shell syntax error: $f"; done
"$SRC/hooks/tests/test-guard.sh" "$SRC/hooks/guard-bash.sh" >/dev/null || die "global guard self-test failed; nothing changed"
"$SRC/bin/tests/test-keyring-exec.sh" >/dev/null || die "keyring wrapper self-test failed; nothing changed"

# R-11: an enabled plugin must be PINNED with an immutable sha.
bad_pl="$(jq -r --slurpfile lock "$SRC/plugins.lock.json" '(.enabledPlugins // {}) | to_entries[] | select(.value == true) | .key as $k
  | ($lock[0].user[$k] // $lock[0].project[$k]) as $e | select(($e.status // "") != "PINNED" or (($e.sha // "") | test("^[0-9a-f]{40}$") | not)) | $k' \
  "$SRC/settings.baseline.json" "$REPO/tooling/claude/project/settings.delta.json" | tr '\n' ' ')"
[[ -z "$bad_pl" ]] || die "enabled plugins without an inspected, pinned sha (TRIAL-pending must ship disabled): $bad_pl"

# R-12, R-39: acceptEdits only once the complete project policy is in force.
if (( ACCEPT_EDITS )); then
  need="$(jq -c '[.permissions.deny[] | select(test("approve"))]' "$REPO/tooling/claude/project/settings.delta.json")"
  jq -e --argjson need "$need" '(.permissions.defaultMode == "default") and (($need - (.permissions.deny // [])) | length == 0)' "$REPO/.claude/settings.json" >/dev/null 2>&1 \
    || die "--enable-accept-edits refused: $REPO/.claude/settings.json must pin defaultMode=default and every gate-approval deny rule of the project delta (CR-SD-04/05)"
  if [[ -f "$REPO/.claude/settings.local.json" ]]; then
    jq -e '(.permissions.defaultMode // "default") == "default"' "$REPO/.claude/settings.local.json" >/dev/null 2>&1 \
      || die "--enable-accept-edits refused: .claude/settings.local.json changes the permission mode"
  fi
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
const clone = (x) => JSON.parse(JSON.stringify(x));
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
// R-40: conservative sandbox merge. Existing values win; restrictive lists (deny*) grow; allow lists never grow
// (baseline entries missing from an existing allow list are reported, not added); enabled=true,
// allowUnsandboxedCommands=false; failIfUnavailable=true is never undone.
const relax = [];
const mergeSandbox = (o, bv, path) => {
  for (const [kk, vv] of Object.entries(bv)) {
    if (!(kk in o)) { o[kk] = clone(vv); continue; }
    if (Array.isArray(vv) && Array.isArray(o[kk])) {
      if (/deny|denied|block/i.test(kk)) o[kk] = union(o[kk], vv);
      else { const extra = vv.filter((x) => !o[kk].includes(x)); if (extra.length) relax.push(`${path}${kk}: ${extra.length} baseline entr${extra.length === 1 ? 'y' : 'ies'} not added`); }
    } else if (vv && typeof vv === 'object' && !Array.isArray(vv) && o[kk] && typeof o[kk] === 'object' && !Array.isArray(o[kk])) {
      mergeSandbox(o[kk], vv, `${path}${kk}.`);
    }
  }
};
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
    const was = (c.sandbox && typeof c.sandbox === 'object') ? c.sandbox : null;
    const sb = was ? clone(was) : clone(v);
    if (was) mergeSandbox(sb, v, 'sandbox.');
    sb.enabled = true; sb.allowUnsandboxedCommands = false;
    if ((was && was.failIfUnavailable === true) || harden === '1') sb.failIfUnavailable = true;
    else if (!('failIfUnavailable' in sb)) sb.failIfUnavailable = false;
    r.sandbox = sb;
  } else {
    r[k] = v;
  }
}
// Security hooks are synchronous and hooks are not disabled (R-46).
delete r.disableAllHooks;
for (const groups of Object.values(r.hooks || {})) for (const g of groups) for (const h of (g.hooks || [])) {
  if (typeof h.command === 'string' && h.command.includes('/.claude/hooks/guard-bash.sh')) delete h.async;
}
for (const m of relax) process.stderr.write(`settings.json: ${m} (existing policy kept; widening needs the owner)\n`);
const ordered = { $schema: r.$schema, ...r };
fs.writeFileSync(out, JSON.stringify(ordered, null, 2) + '\n');
NODE
jq -e '[.hooks.PreToolUse[]? | select(.matcher == "Bash") | .hooks[]? | select(.type == "command" and .command == "\"$HOME/.claude/hooks/guard-bash.sh\"" and (.async // false) == false)] | length == 1' "$tmp/settings.json" >/dev/null \
  || die "prepared settings.json does not register the guard hook exactly once (synchronous)"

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

# keyring wrapper: installed copy has the test seam off. Allowlist (R-10, R-33): target resolved through the trusted
# path policy and pinned by sha256; active only when the owner approves that digest (--approve-keyring) or an
# identical approved entry is already installed. Package runners resolve code at run time and are never approvable.
sed 's/^TEST_SEAM=1$/TEST_SEAM=0/' "$SRC/bin/keyring-exec.sh" > "$tmp/keyring-exec.sh"
grep -qx 'TEST_SEAM=0' "$tmp/keyring-exec.sh" || die "cannot disable the keyring-exec test seam"
old_allow='{"entries":[]}'
if [[ -f "$AKS/keyring-exec.allow.json" ]] && aks_contained .config/ak-setup/keyring-exec.allow.json && aks_owner_ok "$AKS/keyring-exec.allow.json"; then
  old_allow="$(jq -c '{entries: (.entries // [])}' "$AKS/keyring-exec.allow.json" 2>/dev/null || echo '{"entries":[]}')"
fi
echo '[]' > "$tmp/allow.entries"
while IFS=$'\t' read -r idx cmd var; do
  case "${cmd##*/}" in npx|npm|pnpm|pnpx|yarn|bunx|bun|deno|uvx|pipx) say "keyring-exec.allow: $var -> '$cmd' is a package runner (code resolved at run time); not approvable — install a pinned binary and list it instead"; continue;; esac
  abs="$(type -P -- "$cmd" 2>/dev/null || true)"
  if [[ "$abs" != /* ]]; then say "keyring-exec.allow: $var -> '$cmd' not found; entry left out"; continue; fi
  canon="$(realpath -e -- "$abs")"; pdir="$(realpath -e -- "$(dirname -- "$abs")")"
  if ! aks_trusted_path "$canon" || ! aks_trusted_path "$pdir"; then say "keyring-exec.allow: $var -> $canon is not on a trusted path; entry left out"; continue; fi
  case "$canon" in /tmp/*|/dev/shm/*|/run/*|"$REPO"/*) say "keyring-exec.allow: $var -> $canon is in a volatile or repository path; entry left out"; continue;; esac
  dig="$(sha256sum < "$canon" | cut -d' ' -f1)"
  ent="$(jq -c --argjson i "$idx" --arg e "$canon" --arg d "$pdir" --arg s "$dig" '.entries[$i] + {exec: $e, pathDir: $d, sha256: $s}' "$SRC/keyring-exec.allow.json")"
  approved=0
  for a in "${APPROVALS[@]}"; do [[ "$a" == "$var=$dig" ]] && approved=1; done
  if (( ! approved )) && jq -e --argjson n "$ent" '[.entries[] | select(.var == $n.var and .exec == $n.exec and .sha256 == $n.sha256 and .argv == $n.argv)] | length == 1' <<< "$old_allow" >/dev/null; then approved=2; fi
  if (( approved )); then
    say "keyring-exec.allow: $var -> $canon sha256 $dig ($( (( approved == 1 )) && echo 'approved now' || echo 'approval kept'))"
    jq --argjson n "$ent" '. + [$n]' "$tmp/allow.entries" > "$tmp/allow.next" && mv "$tmp/allow.next" "$tmp/allow.entries"
  else
    say "keyring-exec.allow: $var -> $canon sha256 $dig NOT ACTIVE: inspect the binary, then re-run with --approve-keyring $var=$dig"
  fi
done < <(jq -r '.entries | to_entries[] | "\(.key)\t\(.value.command)\t\(.value.var)"' "$SRC/keyring-exec.allow.json")
jq -n --slurpfile e "$tmp/allow.entries" '{comment: "generated by tooling/install-agent-setup.sh; owner-approved digests only; do not edit", entries: $e[0]}' > "$tmp/keyring-exec.allow.json"

# Codex base config (R-37): parsed; trust key serialized safely; the staged result must parse and trust the repo.
codex_cfg() { # codex_cfg <base toml> <out> : appends the trust entry unless present
  "$PY" -I - "$1" "$2" "$REPO" <<'PY'
import sys, json, tomllib
src, out, repo = sys.argv[1:4]
raw = open(src, 'rb').read()
try:
    d = tomllib.loads(raw.decode())
except Exception as e:
    print(f"does not parse: {e}", file=sys.stderr); sys.exit(3)
text = raw.decode()
if d.get("projects", {}).get(repo, {}).get("trust_level") != "trusted":
    if repo in d.get("projects", {}):
        print("has a projects entry for the repository without trust_level=trusted; fix it by hand", file=sys.stderr); sys.exit(4)
    text = text.rstrip("\n") + "\n\n[projects." + json.dumps(repo) + "]\ntrust_level = \"trusted\"\n"
open(out, 'w').write(text)
d2 = tomllib.loads(text)
assert d2["projects"][repo]["trust_level"] == "trusted"
assert not d2.get("mcp_servers"), "mcp_servers present"
PY
}

# Stage exactly the inventory (R-36): every listed source must exist.
while IFS=$'\t' read -r kind mode dest srcrel; do
  [[ -z "$kind" || "$kind" == \#* ]] && continue
  case "$kind" in
    copy) stage_file "$REPO/$srcrel" "$dest" "$mode" 1;;
    gen)
      case "$dest" in
        .config/ak-setup/bin/keyring-exec.sh) stage_file "$tmp/keyring-exec.sh" "$dest" "$mode" 1;;
        .config/ak-setup/keyring-exec.allow.json) stage_file "$tmp/keyring-exec.allow.json" "$dest" "$mode" 1;;
        *) die "inventory: unknown generated file $dest";;
      esac;;
    gen-nm)
      case "$dest" in
        .claude/settings.json) stage_file "$tmp/settings.json" "$dest" "$mode" 0;;
        .claude.json) stage_file "$tmp/claude.json" "$dest" "$mode" 0;;
        *) die "inventory: unknown generated file $dest";;
      esac;;
    gen-opt)
      if [[ -f "$REPO/$srcrel" ]]; then printf '%s\n' "$REPO/design/ak-default" > "$tmp/ak-default-path"; stage_file "$tmp/ak-default-path" "$dest" "$mode" 1; fi;;
    codex) if (( WITH_CODEX )); then stage_file "$REPO/$srcrel" "$dest" "$mode" 1; fi;;
    codex-nm)
      (( WITH_CODEX )) || continue
      if (( FRESH )) || [[ ! -f "$CX/config.toml" ]]; then
        codex_cfg "$REPO/$srcrel" "$tmp/codex-config.toml" || die "repository codex config.toml cannot be prepared"
        stage_file "$tmp/codex-config.toml" "$dest" "$mode" 0
      else
        rc=0; codex_cfg "$CX/config.toml" "$tmp/codex-config.toml" 2> "$tmp/codex.err" || rc=$?
        (( rc == 0 )) || die "existing ~/.codex/config.toml $(cat "$tmp/codex.err") (nothing was changed)"
        if ! cmp -s "$tmp/codex-config.toml" "$CX/config.toml"; then stage_file "$tmp/codex-config.toml" "$dest" "$mode" 0; fi
        cmp -s "$REPO/$srcrel" "$CX/config.toml" || say "note: ~/.codex/config.toml differs from tooling/codex/config.toml (merge keeps it; AC-07 checks its security keys)"
      fi;;
    *) die "inventory: unknown kind $kind";;
  esac
done < "$INV"
if (( WITH_CODEX )); then
  command -v codex >/dev/null 2>&1 || die "--with-codex needs the codex CLI to check the staged rules (nothing was changed)"
  "$REPO/tooling/codex/rules/tests/test-rules.sh" "$STAGE/.codex/rules/ak-protected.rules" >/dev/null || die "staged Codex rules fail their policy test (nothing was changed)"
fi
# R-58: every mandatory file is staged before any backup or quarantine (merge may keep an identical Codex config).
for r in "${REQ[@]}"; do
  d="${r#* }"
  if (( ! FRESH )) && [[ "$d" == .codex/config.toml ]]; then continue; fi
  cut -f3 "$tmp/stage.list" | grep -qxF -- "$d" || die "mandatory file not staged: $d (nothing was changed)"
done
nstaged=$(wc -l < "$tmp/stage.list")
say "prepared: $nstaged staged files; JSON/TOML/shell checks, guard, keyring and rules tests, plugin pins passed"

# Files that would change: content, mode, or (fresh) all.
: > "$tmp/changed.list"
while IFS=$'\t' read -r mode man rel; do
  if (( FRESH )) || [[ ! -f "$H/$rel" || -L "$H/$rel" ]] || ! cmp -s "$STAGE/$rel" "$H/$rel" || [[ "$(stat -c %a "$H/$rel")" != "$mode" ]]; then
    printf '%s\n' "$rel" >> "$tmp/changed.list"
  fi
done < "$tmp/stage.list"

# Containment (R-26): no symlink in any managed or written path, nor in the backup location.
mapfile -t MANAGED < <(aks_managed "$WITH_CODEX")
mapfile -t STAGED_RELS < <(cut -f3 "$tmp/stage.list")
MAN_REL=.config/ak-setup/manifest.sha256; STATE_REL=.config/ak-setup/install-state
aks_require_contained "${MANAGED[@]}" "${STAGED_RELS[@]}" backups/ak-setup "$MAN_REL" "$STATE_REL"
for f in "$MAN_REL" "$STATE_REL"; do   # R-55: never written through a symlink or onto a non-regular file
  [[ ! -e "$H/$f" && ! -L "$H/$f" ]] || [[ -f "$H/$f" && ! -L "$H/$f" ]] || die "$f exists and is not a regular file; nothing was changed"
done
# R-60: Codex coverage is sticky. A Claude-only run keeps the Codex records of the previous manifest.
PREV_CODEX=0; : > "$tmp/codex.keep"
if [[ -f "$H/$STATE_REL" ]] && grep -qx 'codex 1' "$H/$STATE_REL"; then PREV_CODEX=1; fi
if (( PREV_CODEX && ! WITH_CODEX )) && [[ -f "$H/$MAN_REL" ]]; then
  while IFS= read -r l; do
    d="${l#*  "$H"/}"
    [[ "$l" =~ ^[0-9a-f]{64}\ \ "$H"/\.codex/ && "${INV_KIND[$d]:-}" == codex ]] && printf '%s\n' "$l" >> "$tmp/codex.keep"
  done < "$H/$MAN_REL"
fi
STATE_CODEX=$(( WITH_CODEX || PREV_CODEX ))

# ---------------------------------------------------------------------------------------------------------------
# 2a. --fresh: preflight, encrypted backup verified by the rollback validator, re-check, quarantine.
# ---------------------------------------------------------------------------------------------------------------
RC_FILES=(.bashrc .bash_profile .bash_login .profile .zshrc .zshenv .zprofile .zlogin)
if (( FRESH )); then
  say "== preflight"
  (( AGE_OK )) || { (( DRY )) && say "DRY: WARNING age/age-keygen missing or untrusted (a real run stops here)" || die "age and age-keygen are required as root-owned package binaries on $AKS_SAFE_PATH (nothing was changed)" 69; }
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
  (( WITH_CODEX )) || say "note: --with-codex not given: ~/.codex is neither backed up nor removed"
  SCOPE=(); ABSENT=(); MPRESENT=()
  for rel in "${MANAGED[@]}"; do if [[ -e "$H/$rel" ]]; then SCOPE+=("$rel"); MPRESENT+=("$rel"); else ABSENT+=("$rel"); fi; done
  for rel in "${RC_FILES[@]}"; do
    if [[ -L "$H/$rel" ]]; then say "note: $rel is a symlink; not backed up (the installer never writes rc files)"
    elif [[ -f "$H/$rel" ]]; then SCOPE+=("$rel"); fi
  done
  if [[ -d "$H/.config/Claude" && ! -L "$H/.config/Claude" ]]; then
    while IFS= read -r -d '' f; do
      b="${f#"$H"/}"
      if [[ "$b" =~ $AKS_DESKTOP_RE && ! -L "$f" ]]; then SCOPE+=("$b"); else say "note: Desktop config file with an unsupported name or a symlink is not backed up (never written by the installer)"; fi
    done < <(find "$H/.config/Claude" -maxdepth 1 \( -type f -o -type l \) -name '*.json' -print0 | sort -z)
  fi
  used_kb=0
  (( ${#SCOPE[@]} )) && used_kb=$( (cd "$H" && du -sk "${SCOPE[@]}" 2>/dev/null || true) | awk '{s+=$1} END{print s+0}')
  need_kb=$(( used_kb * 3 + 10240 )); free_kb=$(df -Pk "$H" | awk 'NR==2{print $4}')
  (( free_kb > need_kb )) || die "not enough disk space: need ${need_kb} KiB, free ${free_kb} KiB"
  aks_require_contained "${SCOPE[@]}"   # R-53: the same checks rollback applies to its restore scope
  say "backup scope: ${#SCOPE[@]} entries (${SCOPE[*]:-none}); absent managed destinations: ${ABSENT[*]:-none}"
  say "ANTHROPIC_*/OPENAI_* names found (names only; INV-02 source hunt; remove them before AC-01):"
  scan_out="$(scan_names "${RC_FILES[@]/#/$H/}" "$H"/.config/Claude/*.json "$CL/settings.json" "$CL/settings.local.json")"
  say "${scan_out:-  none}"
  say "sandbox probe: bwrap $probe$( [[ $probe == OK ]] || echo '; install the AppArmor bwrap profile (owner, sudo); AC-05 FAILs until it passes')"

  say "== backup (age-encrypted, $(tilde "$BK"))"
  if (( DRY )); then
    say "DRY: encrypted archive, file list and metadata; verify with the rollback validator; re-hash; quarantine ${MANAGED[*]}; install"
  else
    age_ready
    mkdir -p "$H/backups/ak-setup"; mkdir "$BK" || die "backup directory already exists: $BK (retry in a second)"
    : > "$tmp/src.sha256"
    aks_list_files "$H" "${SCOPE[@]}" > "$tmp/src.sha256"
    aks_hash_tree "$H" "${MPRESENT[@]}" > "$tmp/tree.managed"
    aks_hash_tree "$H" "${SCOPE[@]}" > "$tmp/tree.all"
    { echo "version 3"; echo "codex $WITH_CODEX"; echo "stub $STUB"
      for s in "${SCOPE[@]}"; do echo "scope $s"; done; for a in "${ABSENT[@]}"; do echo "absent $a"; done; } > "$tmp/meta.txt"
    if (( ${#SCOPE[@]} )); then "$TAR" -C "$H" --numeric-owner -cf - -- "${SCOPE[@]}"; else "$TAR" -cf - -T /dev/null; fi | "$ZSTD" -q -T0 | "$AGE" -r "$RECIP" -o "$BK/backup.tar.zst.age" \
      || die "backup archive failed (nothing was wiped)"
    "$AGE" -r "$RECIP" -o "$BK/files.sha256.age" "$tmp/src.sha256" || die "encrypting the file list failed"
    "$AGE" -r "$RECIP" -o "$BK/meta.txt.age" "$tmp/meta.txt" || die "encrypting the backup metadata failed"
    for f in backup.tar.zst.age files.sha256.age meta.txt.age; do age_header_ok "$BK/$f" || { rm -rf -- "$BK"; die "$f is not age output (refusing an unencrypted backup; removed it; nothing was wiped)"; }; done
    (cd "$BK" && sha256sum backup.tar.zst.age files.sha256.age meta.txt.age > SHA256SUMS)
    { echo "AK-Core agent setup backup $TS (tooling/install-agent-setup.sh --fresh)."
      (( STUB )) && echo "TEST BACKUP — NOT ENCRYPTED (stub age). Never use for real data."
      echo "backup.tar.zst.age : tar + zstd of the backup scope, encrypted with age to the identity below."
      echo "files.sha256.age   : sha256 of every file in the archive (encrypted; NUL-separated records)."
      echo "meta.txt.age       : backup scope and the managed destinations that did not exist (restored as absent)."
      echo "SHA256SUMS         : checksums of the encrypted files."
      echo "Age identity (private key, outside the home): $AGE_ID — keep a second copy offline."
      echo "Tools used (path, sha256, package):"; printf '%s' "$AKS_TOOL_RECORD" | sed 's/^/  /'
      echo "Restore: tooling/rollback-agent-setup.sh --home <home> --age-identity $AGE_ID [--with-rc] $TS"; } > "$BK/README.txt"
    say "== verify backup (the rollback validator, on the decrypted copy)"
    (cd "$BK" && sha256sum -c --quiet SHA256SUMS) || die "SHA256SUMS mismatch (nothing was wiped)"
    "$AGE" -d -i "$AGE_ID" -o "$tmp/v.list" "$BK/files.sha256.age" || die "cannot decrypt files.sha256.age (nothing was wiped)"
    "$AGE" -d -i "$AGE_ID" -o "$tmp/v.meta" "$BK/meta.txt.age" || die "cannot decrypt meta.txt.age (nothing was wiped)"
    cmp -s "$tmp/v.list" "$tmp/src.sha256" && cmp -s "$tmp/v.meta" "$tmp/meta.txt" || die "decrypted file list or metadata differ (nothing was wiped)"
    "$AGE" -d -i "$AGE_ID" "$BK/backup.tar.zst.age" | "$ZSTD" -dq > "$tmp/v.tar" || die "test-decrypt failed (nothing was wiped)"
    why="$(aks_validate_backup "$tmp/v.tar" "$tmp/v.meta" "$tmp/v.list" "$tmp/verify")" \
      || { rm -rf -- "$BK"; die "the backup would not restore ($why); removed it; nothing was wiped. Remove or replace the offending entry and retry"; }
    rm -f "$tmp/v.tar"
    say "backup verified: $(tr -cd '\0' < "$tmp/v.list" | wc -c) files$( (( STUB )) && echo ' (STUB: not encrypted)' || true)"
    # R-06/R-28: nothing may change between the backup and the transition; then quarantine (move, not delete).
    aks_require_contained "${MANAGED[@]}" backups/ak-setup
    aks_hash_tree "$H" "${SCOPE[@]}" > "$tmp/tree.now"
    cmp -s "$tmp/tree.now" "$tmp/tree.all" || die "files changed after the backup was taken (a session may be open); nothing was wiped"
    for a in "${ABSENT[@]}"; do [[ ! -e "$H/$a" && ! -L "$H/$a" ]] || die "$a appeared after the backup was taken; nothing was wiped"; done
    say "== quarantine"
    QD="$(mktemp -d "$H/.ak-setup-quarantine.XXXXXX")"
    for m in "${MPRESENT[@]}"; do mkdir -p "$QD/$(dirname "$m")"; mv -T -- "$H/$m" "$QD/$m"; done
    aks_hash_tree "$QD" "${MPRESENT[@]}" > "$tmp/tree.q"
    if ! cmp -s "$tmp/tree.q" "$tmp/tree.managed"; then
      for m in "${MPRESENT[@]}"; do [[ -e "$H/$m" ]] || mv -T -- "$QD/$m" "$H/$m"; done
      die "the moved state differs from the backup (a writer was active); moved back where possible; nothing installed"
    fi
    say "quarantined: ${MPRESENT[*]:-nothing} (deleted after a verified install)"
  fi
fi

# ---------------------------------------------------------------------------------------------------------------
# 2b. Merge mode: one verified encrypted archive of every existing file that changes (R-02, R-17, R-31).
# ---------------------------------------------------------------------------------------------------------------
if (( ! FRESH )) && [[ -s "$tmp/changed.list" ]]; then
  : > "$tmp/exist.list"
  while read -r rel; do if [[ -e "$H/$rel" || -L "$H/$rel" ]]; then echo "$rel" >> "$tmp/exist.list"; fi; done < "$tmp/changed.list"
  if [[ -s "$tmp/exist.list" ]]; then
    if (( DRY )); then
      say "DRY: encrypted backup of $(wc -l < "$tmp/exist.list") existing file(s) -> $(tilde "$BK")/merge.tar.zst.age$( [[ -z "$AGE_ID" ]] && echo ' (NEEDS --age-identity; a real run stops here)' || true)"
    else
      [[ -n "$AGE_ID" ]] || die "merge would replace $(wc -l < "$tmp/exist.list") existing file(s); pass --age-identity for the encrypted backup (nothing was changed)"
      age_ready
      while read -r rel; do [[ -f "$H/$rel" && ! -L "$H/$rel" ]] || die "$rel is not a regular file; nothing was changed"; done < "$tmp/exist.list"
      (cd "$H" && xargs -d '\n' sha256sum < "$tmp/exist.list") > "$tmp/merge.sha256"
      mkdir -p "$H/backups/ak-setup"; mkdir "$BK" || die "backup directory already exists: $BK (retry in a second)"
      "$TAR" -C "$H" --numeric-owner --verbatim-files-from -cf - -T "$tmp/exist.list" | "$ZSTD" -q | "$AGE" -r "$RECIP" -o "$BK/merge.tar.zst.age" || die "encrypted backup failed (nothing was changed)"
      "$AGE" -r "$RECIP" -o "$BK/merge.sha256.age" "$tmp/merge.sha256" || die "encrypting the file list failed (nothing was changed)"
      for f in merge.tar.zst.age merge.sha256.age; do age_header_ok "$BK/$f" || { rm -rf -- "$BK"; die "$f is not age output (removed it; nothing was changed)"; }; done
      mkdir "$tmp/mv"
      "$AGE" -d -i "$AGE_ID" "$BK/merge.tar.zst.age" | "$ZSTD" -dq | "$TAR" -C "$tmp/mv" --same-permissions --no-same-owner -xf - || die "test-decrypt of the merge backup failed (nothing was changed)"
      (cd "$tmp/mv" && sha256sum -c --quiet --strict "$tmp/merge.sha256") >/dev/null 2>&1 || die "merge backup does not restore the originals (nothing was changed)"
      rm -rf "$tmp/mv"
      (cd "$BK" && sha256sum merge.tar.zst.age merge.sha256.age > SHA256SUMS)
      { echo "AK-Core agent setup merge backup $TS: originals of every replaced file, age-encrypted."
        echo "merge.tar.zst.age / merge.sha256.age (identity: $AGE_ID). Restore by hand: age -d -i <identity> merge.tar.zst.age | zstd -d | tar -x"
        (( STUB )) && echo "TEST BACKUP — NOT ENCRYPTED (stub age)."
        echo "Tools used (path, sha256, package):"; printf '%s' "$AKS_TOOL_RECORD" | sed 's/^/  /'; } > "$BK/README.txt"
      say "merge backup verified: $(wc -l < "$tmp/exist.list") file(s), encrypted$( (( STUB )) && echo ' (STUB: not encrypted)' || true)"
      # R-28: re-hash right before replacement.
      aks_require_contained "${STAGED_RELS[@]}"
      (cd "$H" && xargs -d '\n' sha256sum < "$tmp/exist.list") | cmp -s - "$tmp/merge.sha256" || die "files changed after the backup was taken (a session may be open); nothing was replaced"
    fi
  fi
fi

# ---------------------------------------------------------------------------------------------------------------
# 3. Copy the staged tree, then verify the installed bytes and modes.
# ---------------------------------------------------------------------------------------------------------------
say "== install"
# R-52: a destination is either expected to exist (fresh: never, everything was quarantined; merge: it was backed up
# and re-hashed) or expected to be absent. Absent ones are checked again for all files before the first write and are
# then created without clobbering (hard link of a private temp file: fails if the name exists). Existing ones are
# replaced atomically (rename).
[[ -f "$tmp/exist.list" ]] || : > "$tmp/exist.list"
expect_absent() { (( FRESH )) || ! grep -qxF -- "$1" "$tmp/exist.list"; }
if (( ! DRY )); then
  aks_require_contained "${STAGED_RELS[@]}"
  while IFS= read -r rel; do
    if expect_absent "$rel" && [[ -e "$H/$rel" || -L "$H/$rel" ]]; then die "$rel appeared after the backup was taken (a session may be open); not overwritten, nothing installed"; fi
  done < "$tmp/changed.list"
fi
while IFS=$'\t' read -r mode man rel; do
  grep -qxF -- "$rel" "$tmp/changed.list" || continue
  say "install: $(tilde "$H/$rel")"; changes=$((changes+1))
  (( DRY )) && continue
  mkdir -p "$H/$(dirname "$rel")"
  nt="$(mktemp "$H/$(dirname "$rel")/.ak-setup-new.XXXXXX")"
  cat -- "$STAGE/$rel" > "$nt"; chmod "$mode" "$nt"
  if expect_absent "$rel"; then
    if ! ln -T -- "$nt" "$H/$rel" 2>/dev/null; then rm -f -- "$nt"; die "$rel appeared during the install (a session may be open); not overwritten"; fi
    rm -f -- "$nt"
  else
    [[ -f "$H/$rel" && ! -L "$H/$rel" ]] || { rm -f -- "$nt"; die "$rel is no longer a regular file; not replaced"; }
    mv -T -f -- "$nt" "$H/$rel"
  fi
done < "$tmp/stage.list"
if (( ! DRY )); then
  while IFS=$'\t' read -r mode man rel; do
    [[ -f "$H/$rel" ]] || continue   # merge mode may keep a file it did not stage-change (codex config)
    if grep -qxF -- "$rel" "$tmp/changed.list"; then
      cmp -s "$STAGE/$rel" "$H/$rel" && [[ "$(stat -c %a "$H/$rel")" == "$mode" ]] || die "installed $rel does not match the staged file"
    fi
  done < "$tmp/stage.list"
fi

# ---------------------------------------------------------------------------------------------------------------
# 4. --fresh: restore AK-Core project memory from the verified backup copy.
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
  elif (( DRY )); then say "DRY: restore the project memory folder from the verified backup copy (if present)"
  elif [[ -d "$tmp/verify/$mem" ]]; then
    mkdir -p "$H/$(dirname "$mem")"; cp -a -- "$tmp/verify/$mem" "$H/$mem"
    say "memory restore: $(find "$H/$mem" -type f | wc -l) files (D-01..D-13 and PD-001..PD-013 found)"
  else say "memory restore: nothing to restore (no project memory in the backup)"; fi
fi

# 5. Manifest from the staged bytes (R-48): non-owner-edited files only; AC-08 checks exact membership.
MAN="$AKS/manifest.sha256"
if (( DRY )); then say "DRY: write manifest ($(awk -F'\t' '$2==1' "$tmp/stage.list" | wc -l) files)"
else
  : > "$tmp/manifest"
  while IFS=$'\t' read -r mode man rel; do
    (( man )) || continue
    printf '%s  %s\n' "$(sha256sum < "$STAGE/$rel" | cut -d' ' -f1)" "$H/$rel" >> "$tmp/manifest"
  done < "$tmp/stage.list"
  cat "$tmp/codex.keep" >> "$tmp/manifest"   # R-60: Codex records kept on a Claude-only run
  printf 'codex %s\n' "$STATE_CODEX" > "$tmp/install-state"
  mkdir -p "$AKS"
  aks_require_contained "$MAN_REL" "$STATE_REL"
  put_atomic() { # put_atomic <file> <rel> : write by rename only; never through a symlink or onto a non-regular file
    local t
    [[ ! -e "$H/$2" && ! -L "$H/$2" ]] || [[ -f "$H/$2" && ! -L "$H/$2" ]] || die "$2 is not a regular file; not written"
    t="$(mktemp "$H/$(dirname "$2")/.ak-setup-new.XXXXXX")"; cat -- "$1" > "$t"; chmod 600 "$t"; mv -T -f -- "$t" "$H/$2"
  }
  if [[ -f "$MAN" ]] && cmp -s "$tmp/manifest" "$MAN"; then :; else put_atomic "$tmp/manifest" "$MAN_REL"; say "manifest: $(wc -l < "$tmp/manifest") files"; fi
  if [[ -f "$H/$STATE_REL" ]] && cmp -s "$tmp/install-state" "$H/$STATE_REL"; then :; else put_atomic "$tmp/install-state" "$STATE_REL"; fi
fi

if [[ -n "$QD" && -d "$QD" ]]; then rm -rf -- "$QD"; say "quarantine removed (the previous state is in the encrypted backup)"; fi
SUCCESS=1
bk_note=none
if [[ -d "$BK" ]]; then bk_note="$(tilde "$BK")"; if (( STUB )); then bk_note+=" (STUB, NOT ENCRYPTED)"; fi; fi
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
