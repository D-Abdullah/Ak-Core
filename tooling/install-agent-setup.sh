#!/usr/bin/env bash
# Install the AK-Core canonical agent setup into a home: fresh installs only (design v8, DESIGN section 6).
# Usage: tooling/install-agent-setup.sh [--dry-run] [--with-codex] [--home <dir>] [--enable-accept-edits]
#            [--sandbox-hardened] [--approve-keyring VAR=<sha256>]...
# The installer never deletes, moves or overwrites an existing file. It refuses (and changes nothing) when any managed
# destination (~/.claude, ~/.claude.json, ~/.config/ak-setup, ~/.config/ak-default, and ~/.codex with --with-codex)
# exists, unless it is an empty directory. To replace an existing setup: tooling/backup-agent-setup.sh (verified encrypted backup;
# prints the move-aside and undo commands), the owner runs the move-aside commands, then this script.
# Order: lock -> validate the inventory (structure, unique destinations, mandatory rows with fixed kind, mode and
# source) -> stage and check every file in a private work dir (JSON, TOML, shell syntax, guard tests on the STAGED
# guard, keyring and Codex rules tests, plugin pins) -> containment (no symlink in a destination or its parents) ->
# create each file with a no-clobber link -> verify installed bytes and modes -> manifest and install state (new files
# in the new ~/.config/ak-setup). Shared policy: tooling/lib/ak-setup-lib.sh.
# --enable-accept-edits: only when the AK-Core project settings pin defaultMode=default and every gate-approval deny
#   rule of tooling/claude/project/settings.delta.json, and settings.local.json does not change the mode.
# --sandbox-hardened: the Bash sandbox is off in a new setup (PD-027, PD-059); this switches it on and sets
#   sandbox.failIfUnavailable=true; needs a passing bwrap probe.
# --approve-keyring VAR=<sha256>: activates a keyring-exec allowlist entry whose resolved target has that digest;
#   package runners (npx ...) are never approvable.
set -euo pipefail
umask 077
export LC_ALL=C
DRY=0; WITH_CODEX=0; HOME_ARG="$HOME"; ACCEPT_EDITS=0; HARDEN=0; APPROVALS=()
while (( $# )); do
  case "$1" in
    --dry-run) DRY=1;;
    --with-codex) WITH_CODEX=1;;
    --enable-accept-edits) ACCEPT_EDITS=1;;
    --sandbox-hardened) HARDEN=1;;
    --home) [[ $# -ge 2 && -n "$2" ]] || { echo "--home needs a directory" >&2; exit 64; }; HOME_ARG="$2"; shift;;
    --approve-keyring) [[ $# -ge 2 && "$2" =~ ^[A-Z_][A-Z0-9_]*=[0-9a-f]{64}$ ]] || { echo "--approve-keyring needs VAR=<sha256>" >&2; exit 64; }; APPROVALS+=("$2"); shift;;
    -h|--help) sed -n '2,19p' "$0"; exit 0;;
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
for bin in jq cmp realpath sha256sum flock find ln; do command -v "$bin" >/dev/null 2>&1 || die "missing prerequisite: $bin" 69; done
aks_tools base   # resolved python3 (isolated mode everywhere, R-74), tar, zstd
cd /             # no helper runs from a caller-controlled working directory
"$PY" -I -c 'import tomllib' 2>/dev/null || die "python3 with tomllib (3.11+) is required" 69
aks_canon_home "$HOME_ARG"
mapfile -t MANAGED < <(aks_managed "$WITH_CODEX")

# 1. Fresh only: every managed destination must be absent or an empty directory (a symlink is never accepted); a file
#    destination (.claude.json) must be absent, whatever its type (R-90). Existing directories on the way must be
#    directories only you can write (R-86). Checked before any write, dry run included.
busy=()
for rel in "${MANAGED[@]}"; do
  p="$H/$rel"
  if [[ -L "$p" ]]; then busy+=("$rel (symlink)")
  elif [[ " ${AKS_FILE_MANAGED[*]} " == *" $rel "* ]]; then [[ ! -e "$p" ]] || busy+=("$rel")
  elif [[ -d "$p" ]]; then [[ -z "$(find "$p" -mindepth 1 -maxdepth 1 -print -quit)" ]] || busy+=("$rel")
  elif [[ -e "$p" ]]; then busy+=("$rel"); fi   # a file (even empty) is never replaced
done
if (( ${#busy[@]} )); then
  die "refusing: managed destination(s) exist (only absent destinations or empty directories are accepted): ${busy[*]}. Nothing was changed.
  Run tooling/backup-agent-setup.sh --age-identity <file outside the home>, run the move-aside commands it prints,
  then run this installer again." 65
fi
aks_require_contained "${MANAGED[@]}"
aks_require_trusted "${MANAGED[@]}"

aks_lock
# R-105: only a work dir created by THIS run is ever removed. tmp starts empty (never inherited), is set only after
# mktemp succeeds, and cleanup skips removal while it is empty. There is no fallback path.
tmp=""
cleanup() { local rc=$?; if [[ -n "$tmp" ]]; then aks_rmtree "$tmp" || { echo "install-agent-setup: could not remove the work dir $tmp" >&2; rc=1; }; fi; aks_unlock; exit "$rc"; }
trap cleanup EXIT
tmp_new="$(mktemp -d "$H/.ak-setup-work.XXXXXX")" && [[ -d "$tmp_new" && ! -L "$tmp_new" ]] || { echo "install-agent-setup: cannot create a private work dir; nothing was changed" >&2; exit 1; }
tmp="$tmp_new"
STAGE="$tmp/stage"; mkdir "$STAGE"; : > "$tmp/stage.list"
stage_file() { # stage_file <src> <rel> <mode> <manifest 1|0>
  [[ -f "$1" && ! -L "$1" ]] || die "missing source file: ${1#"$REPO"/} (nothing was changed)"
  mkdir -p "$STAGE/$(dirname "$2")"; cat -- "$1" > "$STAGE/$2"; chmod "$3" "$STAGE/$2"
  printf '%s\t%s\t%s\n' "$3" "$4" "$2" >> "$tmp/stage.list"
}

# 2. Inventory (R-58, R-77): well formed, each destination once, and every mandatory row present with its fixed kind,
#    mode and source (security-sensitive modes are not taken from the inventory). Daily-report (Q13, R-81): every file
#    of the repository skill must be listed.
say "== prepare and validate"
[[ -f "$INV" && ! -L "$INV" ]] || die "inventory missing: tooling/agent-setup.inventory"
G=tooling/claude/global
REQ_CLAUDE=("copy 644 .claude/CLAUDE.md $G/CLAUDE.global.md" "copy 644 .claude/output-styles/ak-report.md $G/output-styles/ak-report.md"
  "copy 755 .claude/hooks/guard-bash.sh $G/hooks/guard-bash.sh" "copy 755 .claude/hooks/tests/test-guard.sh $G/hooks/tests/test-guard.sh"
  "copy 755 .claude/hooks/statusline.sh $G/hooks/statusline.sh"
  "gen 755 .config/ak-setup/bin/keyring-exec.sh $G/bin/keyring-exec.sh" "gen 600 .config/ak-setup/keyring-exec.allow.json $G/keyring-exec.allow.json"
  "copy 644 .config/ak-setup/plugins.lock.json $G/plugins.lock.json" "gen-nm 600 .claude/settings.json $G/settings.baseline.json"
  "gen-nm 600 .claude.json $G/mcp.user.json" "copy-nm 644 .claude/skills/daily-report/config.json $G/skills/daily-report/config.json")
# The skills that the laptop shares with every project: their source is the project's.
for s in ak-default-design-system change-request evidence-capture ak-default-documents; do
  REQ_CLAUDE+=("copy 644 .claude/skills/$s/SKILL.md tooling/claude/project/skills/$s/SKILL.md")
done
while IFS= read -r -d '' f; do
  r="${f#"$REPO/$G/skills/daily-report/"}"; [[ "$r" == config.json ]] && continue
  REQ_CLAUDE+=("copy 644 .claude/skills/daily-report/$r $G/skills/daily-report/$r")
done < <(find "$REPO/$G/skills/daily-report" -type f -print0)
REQ_CODEX=("codex 600 .codex/AGENTS.md tooling/codex/AGENTS.global.md" "codex 600 .codex/ak-review.config.toml tooling/codex/ak-review.config.toml"
  "codex 600 .codex/ak-task.config.toml tooling/codex/ak-task.config.toml" "codex 600 .codex/research.config.toml tooling/codex/research.config.toml"
  "codex 644 .codex/rules/ak-protected.rules tooling/codex/rules/ak-protected.rules"
  "codex 755 .codex/rules/tests/test-rules.sh tooling/codex/rules/tests/test-rules.sh" "codex-nm 600 .codex/config.toml tooling/codex/config.toml")
declare -A ROW=()
while IFS= read -r line || [[ -n "$line" ]]; do
  [[ -z "$line" || "$line" == \#* ]] && continue
  IFS=$'\t' read -r kind mode dest srcrel extra <<< "$line"
  [[ -z "${extra:-}" && -n "${srcrel:-}" ]] || die "inventory: malformed line (need 4 tab-separated fields): $line"
  case "$kind" in copy|copy-nm|gen|gen-nm|gen-opt|codex|codex-nm) ;; *) die "inventory: unknown kind $kind";; esac
  [[ "$mode" =~ ^(644|600|755)$ ]] || die "inventory: unsupported mode $mode for $dest"
  [[ "$dest" =~ ^[A-Za-z0-9._/-]+$ && "$srcrel" =~ ^[A-Za-z0-9._/-]+$ ]] || die "inventory: unsupported characters in $dest"
  [[ "/$dest/" != */../* && "/$dest/" != */./* && "/$srcrel/" != */../* && "$dest" != /* && "$srcrel" != /* ]] || die "inventory: path escapes: $dest"
  case "$dest" in .claude/*|.claude.json|.config/ak-setup/*|.config/ak-default/*) [[ "$kind" != codex* ]] || die "inventory: Codex entry outside ~/.codex: $dest";;
    .codex/*) [[ "$kind" == codex* ]] || die "inventory: ~/.codex entry must be a codex kind: $dest";;
    *) die "inventory: destination outside the managed roots: $dest";; esac
  [[ "$dest" != .config/ak-setup/manifest.sha256 && "$dest" != .config/ak-setup/install-state ]] || die "inventory: reserved destination $dest"
  [[ -z "${ROW[$dest]:-}" ]] || die "inventory: destination listed twice: $dest"
  ROW[$dest]="$kind $mode $dest $srcrel"
done < "$INV"
REQ=("${REQ_CLAUDE[@]}"); if (( WITH_CODEX )); then REQ+=("${REQ_CODEX[@]}"); fi
for r in "${REQ[@]}"; do
  read -r _ _ d _ <<< "$r"
  [[ "${ROW[$d]:-}" == "$r" ]] || die "inventory: mandatory row missing or changed (kind, mode or source): $r (nothing was changed)"
done

for f in "$SRC"/*.json "$REPO"/tooling/claude/project/*.json "$SRC"/skills/daily-report/config.json; do jq empty "$f" || die "invalid JSON: $f"; done
for f in "$REPO"/tooling/codex/*.toml; do "$PY" -I -c 'import sys,tomllib; tomllib.load(open(sys.argv[1],"rb"))' "$f" || die "invalid TOML: $f"; done
for f in "$REPO"/tooling/lib/*.sh "$SRC"/hooks/*.sh "$SRC"/hooks/tests/*.sh "$SRC"/bin/*.sh "$SRC"/bin/tests/*.sh; do bash -n "$f" || die "shell syntax error: $f"; done
"$SRC/bin/tests/test-keyring-exec.sh" >/dev/null || die "keyring wrapper self-test failed; nothing changed"
bad_pl="$(jq -r --slurpfile lock "$SRC/plugins.lock.json" '(.enabledPlugins // {}) | to_entries[] | select(.value == true) | .key as $k
  | ($lock[0].user[$k] // $lock[0].project[$k]) as $e | select(($e.status // "") != "PINNED" or (($e.sha // "") | test("^[0-9a-f]{40}$") | not)) | $k' \
  "$SRC/settings.baseline.json" "$REPO/tooling/claude/project/settings.delta.json" | tr '\n' ' ')"
[[ -z "$bad_pl" ]] || die "enabled plugins without an inspected, pinned sha (TRIAL-pending must ship disabled): $bad_pl"
if (( ACCEPT_EDITS )); then   # R-12, R-39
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

# Generated files: settings.json = baseline (+ options); .claude.json = the canonical MCP servers only.
jq --argjson ae "$ACCEPT_EDITS" --argjson hd "$HARDEN" \
  '(if $ae == 1 then .permissions.defaultMode = "acceptEdits" else . end) | .sandbox.enabled = ($hd == 1) | .sandbox.allowUnsandboxedCommands = false
   | .sandbox.failIfUnavailable = ($hd == 1)' "$SRC/settings.baseline.json" > "$tmp/settings.json"
jq -e '[.hooks.PreToolUse[]? | select(.matcher == "Bash") | .hooks[]? | select(.type == "command" and .command == "\"$HOME/.claude/hooks/guard-bash.sh\"" and (.async // false) == false)] | length == 1' "$tmp/settings.json" >/dev/null \
  || die "prepared settings.json does not register the guard hook exactly once (synchronous)"
jq '{mcpServers: .mcpServers}' "$SRC/mcp.user.json" > "$tmp/claude.json"
sed 's/^TEST_SEAM=1$/TEST_SEAM=0/' "$SRC/bin/keyring-exec.sh" > "$tmp/keyring-exec.sh"
grep -qx 'TEST_SEAM=0' "$tmp/keyring-exec.sh" || die "cannot disable the keyring-exec test seam"
# Keyring allowlist (R-10, R-33): target resolved through the trusted-path policy and pinned by sha256; active only
# when the owner approves that digest. Package runners resolve code at run time and are never approvable.
echo '[]' > "$tmp/allow.entries"
while IFS=$'\t' read -r idx cmd var; do
  case "${cmd##*/}" in npx|npm|pnpm|pnpx|yarn|bunx|bun|deno|uvx|pipx) say "keyring-exec.allow: $var -> '$cmd' is a package runner; not approvable (install a pinned binary and list it instead)"; continue;; esac
  abs="$(PATH="$AKS_SAFE_PATH" type -P -- "$cmd" 2>/dev/null || true)"
  if [[ "$abs" != /* ]]; then say "keyring-exec.allow: $var -> '$cmd' not found on $AKS_SAFE_PATH; entry left out"; continue; fi
  canon="$(realpath -e -- "$abs")"; pdir="$(realpath -e -- "$(dirname -- "$abs")")"
  if ! aks_trusted_path "$canon" || ! aks_trusted_path "$pdir"; then say "keyring-exec.allow: $var -> $canon is not on a trusted path; entry left out"; continue; fi
  dig="$(sha256sum < "$canon" | cut -d' ' -f1)"
  approved=0; for a in "${APPROVALS[@]}"; do [[ "$a" == "$var=$dig" ]] && approved=1; done
  if (( approved )); then
    say "keyring-exec.allow: $var -> $canon sha256 $dig (approved)"
    jq --argjson i "$idx" --arg e "$canon" --arg d "$pdir" --arg s "$dig" --slurpfile src "$SRC/keyring-exec.allow.json" \
      '. + [$src[0].entries[$i] + {exec: $e, pathDir: $d, sha256: $s}]' "$tmp/allow.entries" > "$tmp/allow.next" && mv "$tmp/allow.next" "$tmp/allow.entries"
  else say "keyring-exec.allow: $var -> $canon sha256 $dig NOT ACTIVE: inspect the binary, then re-run with --approve-keyring $var=$dig"; fi
done < <(jq -r '.entries | to_entries[] | "\(.key)\t\(.value.command)\t\(.value.var)"' "$SRC/keyring-exec.allow.json")
jq -n --slurpfile e "$tmp/allow.entries" '{comment: "generated by tooling/install-agent-setup.sh; owner-approved digests only; do not edit", entries: $e[0]}' > "$tmp/keyring-exec.allow.json"
if (( WITH_CODEX )); then   # R-37: base config plus the repository trust entry; the result must parse and trust the repo
  "$PY" -I - "$REPO/tooling/codex/config.toml" "$tmp/codex-config.toml" "$REPO" <<'PY' || die "repository codex config.toml cannot be prepared"
import sys, json, tomllib
src, out, repo = sys.argv[1:4]
text = open(src, "rb").read().decode()
d = tomllib.loads(text)
if repo in d.get("projects", {}):
    sys.exit("the repository codex config already has a projects entry for this path")
text = text.rstrip("\n") + "\n\n[projects." + json.dumps(repo) + "]\ntrust_level = \"trusted\"\n"
d2 = tomllib.loads(text)
assert d2["projects"][repo]["trust_level"] == "trusted" and not d2.get("mcp_servers")
open(out, "w").write(text)
PY
fi

# Stage exactly the inventory (R-36): every listed source must exist.
while IFS=$'\t' read -r kind mode dest srcrel; do
  [[ -z "$kind" || "$kind" == \#* ]] && continue
  case "$kind" in
    copy) stage_file "$REPO/$srcrel" "$dest" "$mode" 1;;
    copy-nm) stage_file "$REPO/$srcrel" "$dest" "$mode" 0;;
    gen|gen-nm)
      case "$dest" in
        .config/ak-setup/bin/keyring-exec.sh) g="$tmp/keyring-exec.sh";;
        .config/ak-setup/keyring-exec.allow.json) g="$tmp/keyring-exec.allow.json";;
        .claude/settings.json) g="$tmp/settings.json";;
        .claude.json) g="$tmp/claude.json";;
        *) die "inventory: unknown generated file $dest";;
      esac
      stage_file "$g" "$dest" "$mode" "$( [[ "$kind" == gen ]] && echo 1 || echo 0)";;
    gen-opt) if [[ -f "$REPO/$srcrel" ]]; then printf '%s\n' "$REPO/design/ak-default" > "$tmp/ak-default-path"; stage_file "$tmp/ak-default-path" "$dest" "$mode" 1; fi;;
    codex) if (( WITH_CODEX )); then stage_file "$REPO/$srcrel" "$dest" "$mode" 1; fi;;
    codex-nm) if (( WITH_CODEX )); then stage_file "$tmp/codex-config.toml" "$dest" "$mode" 0; fi;;
  esac
done < "$INV"
# R-77: the security tests run against the STAGED files and their staged modes.
[[ -x "$STAGE/.claude/hooks/guard-bash.sh" && -x "$STAGE/.claude/hooks/tests/test-guard.sh" ]] || die "staged guard is not executable"
"$STAGE/.claude/hooks/tests/test-guard.sh" "$STAGE/.claude/hooks/guard-bash.sh" >/dev/null || die "staged guard fails its self-test; nothing changed"
if (( WITH_CODEX )); then
  command -v codex >/dev/null 2>&1 || die "--with-codex needs the codex CLI to check the staged rules (nothing was changed)"
  cmp -s "$STAGE/.codex/rules/tests/test-rules.sh" "$REPO/tooling/codex/rules/tests/test-rules.sh" || die "staged Codex rules test differs from the repository"
  "$REPO/tooling/codex/rules/tests/test-rules.sh" "$STAGE/.codex/rules/ak-protected.rules" >/dev/null || die "staged Codex rules fail their policy test (nothing was changed)"
fi
for r in "${REQ[@]}"; do read -r _ _ d _ <<< "$r"; cut -f3 "$tmp/stage.list" | grep -qxF -- "$d" || die "mandatory file not staged: $d"; done
say "prepared: $(wc -l < "$tmp/stage.list") staged files; JSON/TOML/shell checks, staged guard, keyring and rules tests, plugin pins passed"

# 3. Containment (R-26) for every destination, the manifest and the install state; then create without clobbering.
mapfile -t RELS < <(cut -f3 "$tmp/stage.list")
MAN_REL=.config/ak-setup/manifest.sha256; STATE_REL=.config/ak-setup/install-state
aks_require_contained "${RELS[@]}" "$MAN_REL" "$STATE_REL"
put_new() { # put_new <file> <rel> <mode> : create <rel>; fails if the name exists (link(2) never replaces)
  local t; mkdir -p -- "$H/$(dirname "$2")"
  t="$(mktemp "$H/$(dirname "$2")/.ak-setup-new.XXXXXX")"; cat -- "$1" > "$t"; chmod "$3" "$t"
  if ! ln -T -- "$t" "$H/$2" 2>/dev/null; then rm -f -- "$t"; die "$2 appeared during the install (a session may be open); not overwritten. Files created so far are listed in $H/.config/ak-setup/ (if present); remove them by hand or keep them"; fi
  rm -f -- "$t"
}
say "== install"
if (( DRY )); then
  while IFS=$'\t' read -r mode man rel; do say "DRY: create ~/$rel ($mode)"; done < "$tmp/stage.list"
  say "DRY: create ~/$MAN_REL and ~/$STATE_REL"; say "done (dry run): nothing was changed"; exit 0
fi
while IFS=$'\t' read -r mode man rel; do put_new "$STAGE/$rel" "$rel" "$mode"; done < "$tmp/stage.list"
while IFS=$'\t' read -r mode man rel; do
  [[ -f "$H/$rel" && ! -L "$H/$rel" ]] && cmp -s "$STAGE/$rel" "$H/$rel" && [[ "$(stat -c %a "$H/$rel")" == "$mode" ]] || die "installed $rel does not match the staged file"
done < "$tmp/stage.list"
# 4. Manifest (staged bytes of the non-owner-edited files) and install state: new files (R-69).
while IFS=$'\t' read -r mode man rel; do
  (( man )) && printf '%s  %s\n' "$(sha256sum < "$STAGE/$rel" | cut -d' ' -f1)" "$H/$rel"
done < "$tmp/stage.list" > "$tmp/manifest"
printf 'codex %s\n' "$WITH_CODEX" > "$tmp/install-state"
put_new "$tmp/manifest" "$MAN_REL" 600; put_new "$tmp/install-state" "$STATE_REL" 600
say "done: $(wc -l < "$tmp/stage.list") files installed; manifest $(wc -l < "$tmp/manifest") files; codex=$WITH_CODEX"
say "next (owner): claude (log in) · codex login · gh auth login"
say "              set the daily-report fields in ~/.claude/skills/daily-report/config.json"
say "              store secrets: secret-tool store --label \"ak-setup NAME\" service ak-setup account NAME"
if (( HARDEN )); then say "              tooling/validators/check-agent-setup.sh (the sandbox is on and required)"
else say "              tooling/validators/check-agent-setup.sh (the sandbox is off, PD-027: AC-05 is RISK when governance/accepted-risks.json is committed in this repository, else FAIL)"; fi
