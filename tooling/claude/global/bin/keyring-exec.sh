#!/usr/bin/env bash
# keyring-exec.sh — run one ALLOWLISTED command with secrets read from the OS keyring for that process only
# (Q12 revised 2026-12-17; reviews M-02, N-01).
# Usage: keyring-exec.sh VAR_NAME[,VAR_NAME...] -- <command> [args...]
# Allowlist: <home of the calling uid from the passwd database>/.config/ak-setup/keyring-exec.allow. The path is fixed:
#   no environment variable (HOME, XDG_CONFIG_HOME, ...) can move it. Mode must deny group/other writes; owner = caller.
#   One entry per line:  <VAR_NAME> <ABSOLUTE command path> [leading arguments...]
# A request matches an entry when its command is that absolute path or its basename, and its next arguments start with
# the entry's arguments exactly (no globbing). The wrapper then executes the ABSOLUTE path from the entry (never a PATH
# lookup of the caller's command) with PATH set to a fixed value: /usr/local/bin:/usr/bin:/bin plus the directory of the
# allowlisted command (so a `#!/usr/bin/env node` launcher finds its own runtime). Shells, interpreters, env/sudo
# wrappers and inline-code flags are refused even if listed. The command file must not be group/other writable.
# Each VAR_NAME is looked up with `secret-tool lookup service ak-setup account <VAR_NAME>` and exported only into the
# environment of the command. Nothing is written to disk, printed or exported globally.
# Store a secret once (owner, interactive prompt, value never on the command line):
#   secret-tool store --label "ak-setup <VAR_NAME>" service ak-setup account <VAR_NAME>
# Test seam: the repository copy has TEST_SEAM=1 and accepts --test-allowlist <file> and --test-fake-secrets as the
# first arguments; the installer ships a copy with TEST_SEAM=0, which refuses both flags.
set -euo pipefail
TEST_SEAM=1
SAFE_PATH=/usr/local/bin:/usr/bin:/bin
export PATH="$SAFE_PATH"
die() { echo "keyring-exec: $*" >&2; exit "${2:-64}"; }

uhome="$(getent passwd "$(id -u)" | cut -d: -f6)"
[[ "$uhome" == /* ]] || die "cannot resolve the home of uid $(id -u)" 77
ALLOW="$uhome/.config/ak-setup/keyring-exec.allow"
FAKE=0
while [[ "${1:-}" == --test-* ]]; do
  (( TEST_SEAM )) || die "refused: test flags are disabled in the installed copy" 64
  case "$1" in
    --test-allowlist) [[ $# -ge 2 ]] || die "--test-allowlist needs a file"; ALLOW="$2"; shift 2;;
    --test-fake-secrets) FAKE=1; shift;;
    *) die "unknown test flag: $1";;
  esac
done
[[ $# -ge 3 && "$2" == "--" ]] || die "usage: keyring-exec.sh VAR[,VAR...] -- command [args...]"
names="$1"; shift 2

[[ -f "$ALLOW" && ! -L "$ALLOW" ]] || die "allowlist missing: $ALLOW" 77
[[ "$(stat -c '%u' "$ALLOW")" == "$(id -u)" ]] || die "allowlist not owned by the current user: $ALLOW" 77
perm="$(stat -c '%a' "$ALLOW")"; (( (8#$perm & 8#022) == 0 )) || die "allowlist is group/other writable: $ALLOW" 77

refuse_cmd() {
  case "${1##*/}" in
    sh|bash|zsh|dash|ksh|mksh|fish|csh|tcsh|busybox|python|python[0-9]*|perl|ruby|php|lua|node|deno|bun|osascript|env|sudo|doas|xargs|exec|eval|nohup|setsid|timeout|nice|ionice|stdbuf|script|expect|awk|gawk|mawk|sed)
      die "refused: '${1##*/}' is a shell, interpreter or wrapper" 77;;
  esac
}
refuse_cmd "$1"
for a in "${@:2}"; do
  case "$a" in
    -c|-e|--eval|--exec|--print|-p|--command|--require|-r|--import|--loader|--call) die "refused: inline-code flag '$a'" 77;;
  esac
done

req0="$1"; shift; reqargs="$*"
IFS=',' read -r -a vars <<< "$names"
target=""
for v in "${vars[@]}"; do
  [[ "$v" =~ ^[A-Z_][A-Z0-9_]*$ ]] || die "invalid variable name: $v"
  hit=""
  while read -r var cmd rest; do
    [[ -z "$var" || "$var" == \#* || "$var" != "$v" ]] && continue
    [[ "$cmd" == /* ]] || continue                       # entries without an absolute path never match
    [[ "$req0" == "$cmd" || "$req0" == "${cmd##*/}" ]] || continue
    if [[ -z "$rest" || "$reqargs" == "$rest" || "$reqargs" == "$rest "* ]]; then hit="$cmd"; break; fi
  done < "$ALLOW"
  [[ -n "$hit" ]] || die "refused: '$v' is not allowlisted for this command (see $ALLOW)" 77
  [[ -z "$target" || "$target" == "$hit" ]] || die "refused: variables map to different commands" 77
  target="$hit"
done
refuse_cmd "$target"
[[ -f "$target" && -x "$target" ]] || die "allowlisted command not found or not executable: $target" 69
real="$(realpath "$target")"
for p in "$target" "$real"; do
  cperm="$(stat -L -c '%a' "$p")"; (( (8#$cperm & 8#022) == 0 )) || die "allowlisted command is group/other writable: $p" 77
done

if (( ! FAKE )); then command -v secret-tool >/dev/null 2>&1 || die "secret-tool (libsecret-tools) is not installed" 69; fi
for v in "${vars[@]}"; do
  if (( FAKE )); then val="test-only-not-a-secret"
  else val="$(secret-tool lookup service ak-setup account "$v" 2>/dev/null)" || die "no keyring entry for $v" 65; fi
  [[ -n "$val" ]] || die "empty keyring entry for $v" 65
  export "$v=$val"
done
unset val
export PATH="$SAFE_PATH:$(dirname "$target")"
exec "$target" "$@"
