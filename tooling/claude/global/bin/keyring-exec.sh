#!/usr/bin/env bash
# keyring-exec.sh — run one ALLOWLISTED command with secrets read from the OS keyring for that process only
# (Q12 revised 2026-12-17; reviews M-02, N-01, security review, Codex review R-07..R-10).
# Usage: keyring-exec.sh VAR_NAME[,VAR_NAME...] -- <command> [args...]
# Allowlist (fixed path, no environment override): <passwd home>/.config/ak-setup/keyring-exec.allow.json, written by
# the installer from tooling/claude/global/keyring-exec.allow.json. Owner = caller, no group/other write. Format:
#   {"entries":[{"var":"NAME","exec":"/canonical/file","pathDir":"/dir/of/launcher","sha256":"<hex>",
#                "command":"npx","argv":["-y","pkg@1.2.3"]}]}
# A request matches an entry when argv[0] equals "command" or "exec" and the remaining arguments equal "argv" exactly,
# element by element and in number (no prefixes, no extra arguments). The wrapper then checks the sha256 of "exec",
# and runs exactly that file with PATH=/usr/local/bin:/usr/bin:/bin:<pathDir>.
# Order: parse and match → verify the target → create the work dir (cleanup trap on every exit path) → read the
# secrets into UNEXPORTED variables → scrub the environment → start the target in a subshell that exports only the
# secrets it was granted. Helper processes never inherit a secret.
# The target runs with HOME, PATH, TERM, LANG, LC_ALL (if set), USER, LOGNAME, npm_config_userconfig=~/.npmrc,
# npm_config_globalconfig=/etc/npmrc and its secrets only, in a fresh mode-700 dir ~/.cache/ak-keyring-exec.XXXXXX.
# Shells, interpreters, env/sudo wrappers and inline-code flags are refused even if listed.
# Preferred targets: the absolute path of a globally installed, version-pinned binary rather than `npx -y`.
# Store a secret once (owner, interactive prompt, value never on the command line):
#   secret-tool store --label "ak-setup <VAR_NAME>" service ak-setup account <VAR_NAME>
# Secrets are looked up with the fixed provider SECRET_TOOL_BIN in an environment reduced to HOME, PATH and the two
# session-bus variables; the environment is scrubbed and tracing is off BEFORE any lookup (Codex review R-34).
# Test seam: the repository copy has TEST_SEAM=1. --test-fake-secrets (and any other --test-* flag) switches to the fake
# backend (a fixed non-secret value); --test-secret-tool <file> instead runs the production lookup path against an
# instrumented provider (R-35). The installed copy has TEST_SEAM=0 and refuses all test flags.
set +x
set -uo pipefail
unset BASH_XTRACEFD
TEST_SEAM=1
SECRET_TOOL_BIN=/usr/bin/secret-tool
SAFE_PATH=/usr/local/bin:/usr/bin:/bin
export PATH="$SAFE_PATH"
die() { echo "keyring-exec: $1" >&2; exit "${2:-64}"; }

uhome="$(getent passwd "$(id -u)" | cut -d: -f6)"
[[ "$uhome" == /* ]] || die "cannot resolve the home of uid $(id -u)" 77
myuid="$(id -u)"; uname_="$(id -un)"
ALLOW="$uhome/.config/ak-setup/keyring-exec.allow.json"
WBASE="$uhome/.cache"
FAKE=0; PROVIDER=""
while [[ "${1:-}" == --test-* ]]; do
  (( TEST_SEAM )) || die "refused: test flags are disabled in the installed copy" 64
  FAKE=1   # every test flag forces the fake backend unless an instrumented provider is given (R-07, R-35)
  case "$1" in
    --test-allowlist) [[ $# -ge 2 ]] || die "--test-allowlist needs a file"; ALLOW="$2"; shift 2;;
    --test-fake-secrets) shift;;
    --test-workdir-base) [[ $# -ge 2 ]] || die "--test-workdir-base needs a dir"; WBASE="$2"; shift 2;;
    --test-secret-tool) [[ $# -ge 2 && "$2" == /* ]] || die "--test-secret-tool needs an absolute file"; PROVIDER="$2"; shift 2;;
    *) die "unknown test flag: $1";;
  esac
done
if [[ -n "$PROVIDER" ]]; then FAKE=0; SECRET_TOOL_BIN="$PROVIDER"; fi
[[ $# -ge 3 && "$2" == "--" ]] || die "usage: keyring-exec.sh VAR[,VAR...] -- command [args...]"
names="$1"; shift 2
req=("$@")

JQ=/usr/bin/jq; [[ -x "$JQ" ]] || die "jq not found at $JQ" 69
owner_ok() { # owner_ok <path>: owned by root or the caller and not group/other writable
  local p="$1" u m
  u="$(stat -L -c '%u' "$p")" || return 1; m="$(stat -L -c '%a' "$p")" || return 1
  [[ "$u" == 0 || "$u" == "$myuid" ]] && (( (8#$m & 8#022) == 0 ))
}
[[ -f "$ALLOW" && ! -L "$ALLOW" ]] || die "allowlist missing: $ALLOW" 77
[[ "$(stat -c '%u' "$ALLOW")" == "$myuid" ]] || die "allowlist not owned by the current user: $ALLOW" 77
owner_ok "$ALLOW" || die "allowlist is group/other writable: $ALLOW" 77
"$JQ" -e '.entries | type == "array"' "$ALLOW" >/dev/null 2>&1 || die "allowlist is not valid: $ALLOW" 77

refuse_cmd() {
  case "${1##*/}" in
    sh|bash|zsh|dash|ksh|mksh|fish|csh|tcsh|busybox|python|python[0-9]*|perl|ruby|php|lua|node|deno|bun|osascript|env|sudo|doas|xargs|exec|eval|nohup|setsid|timeout|nice|ionice|stdbuf|script|expect|awk|gawk|mawk|sed)
      die "refused: '${1##*/}' is a shell, interpreter or wrapper" 77;;
  esac
}
refuse_cmd "${req[0]}"
for a in "${req[@]:1}"; do
  case "$a" in
    -c|-e|--eval|--exec|--print|-p|--command|--require|-r|--import|--loader|--call) die "refused: inline-code flag '$a'" 77;;
  esac
done

# Exact argv match (R-08): the request's arguments as a JSON array must equal the entry's "argv".
reqjson="$(printf '%s\0' "${req[@]:1}" | "$JQ" -Rs 'split("\u0000") | .[:-1]')" || die "cannot encode the request" 64
[[ ${#req[@]} -gt 1 ]] || reqjson='[]'
IFS=',' read -r -a vars <<< "$names"
target=""; tsha=""; tpdir=""
for v in "${vars[@]}"; do
  [[ "$v" =~ ^[A-Z_][A-Z0-9_]*$ ]] || die "invalid variable name: $v"
  hit="$("$JQ" -c --arg v "$v" --arg c "${req[0]}" --argjson a "$reqjson" \
    '[.entries[] | select(.var == $v and (.exec | startswith("/")) and ($c == .command or $c == .exec) and .argv == $a)] | first // empty' "$ALLOW")"
  [[ -n "$hit" ]] || die "refused: '$v' is not allowlisted for exactly this command and these arguments (see $ALLOW)" 77
  e="$("$JQ" -r '.exec' <<< "$hit")"; s="$("$JQ" -r '.sha256 // ""' <<< "$hit")"; d="$("$JQ" -r '.pathDir // ""' <<< "$hit")"
  [[ -z "$target" || "$target" == "$e" ]] || die "refused: variables map to different commands" 77
  target="$e"; tsha="$s"; tpdir="$d"
done
refuse_cmd "$target"
[[ -f "$target" && -x "$target" ]] || die "allowlisted command not found or not executable: $target" 69
owner_ok "$target" || die "allowlisted command is not owned by root/you or is group/other writable: $target" 77
[[ "$tsha" =~ ^[0-9a-f]{64}$ ]] || die "allowlist entry has no sha256 for $target" 77
[[ "$(sha256sum < "$target" | cut -d' ' -f1)" == "$tsha" ]] || die "sha256 of $target differs from the allowlist (changed since install)" 77
if [[ -n "$tpdir" ]]; then [[ "$tpdir" == /* && -d "$tpdir" ]] && owner_ok "$tpdir" || die "pathDir is not a trusted directory: $tpdir" 77; fi

# Work dir first, with cleanup on every exit path (R-09); only then read secrets.
mkdir -p "$WBASE" || die "cannot create $WBASE" 73
[[ -d "$WBASE" && ! -L "$WBASE" && "$(stat -c '%u' "$WBASE")" == "$myuid" ]] || die "work dir base not owned by the current user: $WBASE" 77
wdir="$(mktemp -d "$WBASE/ak-keyring-exec.XXXXXX")" || die "cannot create a work dir under $WBASE" 73
cleanup() { cd / 2>/dev/null; [[ -n "${wdir:-}" ]] && rm -rf -- "$wdir"; }
trap cleanup EXIT
chmod 700 "$wdir"; cd "$wdir" || die "cannot enter $wdir" 73
if (( ! FAKE )); then
  [[ -x "$SECRET_TOOL_BIN" ]] || die "secret-tool (libsecret-tools) is not installed at $SECRET_TOOL_BIN" 69
fi

# Scrub the environment BEFORE any lookup (R-34): no inherited variable (or export attribute) survives; only the
# session-bus variables are kept for the provider and removed again before the target starts.
keep_term="${TERM:-dumb}"; keep_lang="${LANG:-C.UTF-8}"; keep_lcall="${LC_ALL:-}"
keep_dbus="${DBUS_SESSION_BUS_ADDRESS:-}"; keep_xrd="${XDG_RUNTIME_DIR:-}"
while IFS= read -r ev; do unset "$ev" 2>/dev/null || die "cannot scrub environment variable $ev" 77; done < <(compgen -e)
export HOME="$uhome" PATH="$SAFE_PATH"
[[ -n "$keep_dbus" ]] && export DBUS_SESSION_BUS_ADDRESS="$keep_dbus"
[[ -n "$keep_xrd" ]] && export XDG_RUNTIME_DIR="$keep_xrd"

declare -A SEC=()   # never exported in this process
unset val; declare +x val
for v in "${vars[@]}"; do
  if (( FAKE )); then val="test-only-not-a-secret"
  else val="$("$SECRET_TOOL_BIN" lookup service ak-setup account "$v" 2>/dev/null)" || die "no keyring entry for $v" 65; fi
  [[ -n "$val" ]] || die "empty keyring entry for $v" 65
  SEC[$v]="$val"
done
unset val

unset DBUS_SESSION_BUS_ADDRESS XDG_RUNTIME_DIR
export PATH="$SAFE_PATH${tpdir:+:$tpdir}" TERM="$keep_term" LANG="$keep_lang" USER="$uname_" LOGNAME="$uname_"
[[ -n "$keep_lcall" ]] && export LC_ALL="$keep_lcall"
export npm_config_userconfig="$uhome/.npmrc" npm_config_globalconfig=/etc/npmrc

exec 3<&0
( for v in "${!SEC[@]}"; do export "$v=${SEC[$v]}"; done; exec "$target" "${req[@]:1}" ) 0<&3 3<&- &
child=$!
for v in "${!SEC[@]}"; do SEC[$v]=""; done; unset SEC
trap 'kill -TERM "$child" 2>/dev/null' TERM INT HUP
rc=0
while :; do
  wait "$child"; rc=$?
  kill -0 "$child" 2>/dev/null || break   # wait returns early when a trapped signal arrives
done
exit "$rc"   # the EXIT trap removes the work dir on this and every other path
