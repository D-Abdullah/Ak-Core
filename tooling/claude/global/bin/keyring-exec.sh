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
# The target runs with a scrubbed environment: HOME, PATH, TERM, LANG, LC_ALL (if set), USER, LOGNAME,
# npm_config_userconfig=~/.npmrc, npm_config_globalconfig=/etc/npmrc and the requested secrets only, in a fresh
# mode-700 work dir ~/.cache/ak-keyring-exec.XXXXXX that is removed when it exits.
# Preferred allowlist targets: the absolute path of a globally installed, version-pinned binary rather than `npx -y`
# (npx resolves and may download at run time); `npx -y pkg@x.y.z` is accepted until such a binary is installed.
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
WBASE="$uhome/.cache"
FAKE=0
while [[ "${1:-}" == --test-* ]]; do
  (( TEST_SEAM )) || die "refused: test flags are disabled in the installed copy" 64
  case "$1" in
    --test-allowlist) [[ $# -ge 2 ]] || die "--test-allowlist needs a file"; ALLOW="$2"; shift 2;;
    --test-fake-secrets) FAKE=1; shift;;
    --test-workdir-base) [[ $# -ge 2 ]] || die "--test-workdir-base needs a dir"; WBASE="$2"; shift 2;;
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
# Scrubbed environment (security review 2026-12-17): the target gets only a fixed set of variables plus the requested
# secrets, so caller-controlled NODE_OPTIONS, LD_PRELOAD, BASH_ENV, npm_config_* and the like never reach it.
# Done in-process (unset everything, then exec) instead of `env -i VAR=secret ...`, which would put the secret on the
# env command line (/proc/<pid>/cmdline).
keep_term="${TERM:-dumb}"; keep_lang="${LANG:-C.UTF-8}"; keep_lcall="${LC_ALL:-}"
uname_="$(id -un)"; tdir="${target%/*}"
# Fixed, fresh, owner-only working dir (security review 2026-12-17): the caller's cwd may hold a planted .npmrc or
# node_modules/.bin that would hijack an npx target. Created mode 700 under ~/.cache, removed when the target exits.
mkdir -p "$WBASE"
[[ -d "$WBASE" && ! -L "$WBASE" && "$(stat -c '%u' "$WBASE")" == "$(id -u)" ]] || die "work dir base not owned by the current user: $WBASE" 77
wdir="$(mktemp -d "$WBASE/ak-keyring-exec.XXXXXX")" || die "cannot create a work dir under $WBASE" 73
chmod 700 "$wdir"; cd "$wdir" || die "cannot enter $wdir" 73
while IFS= read -r ev; do
  case " ${vars[*]} " in *" $ev "*) continue;; esac
  unset "$ev" 2>/dev/null || die "cannot scrub environment variable $ev" 77
done < <(compgen -e)
export HOME="$uhome" PATH="$SAFE_PATH:${tdir:-/}" TERM="$keep_term" LANG="$keep_lang" USER="$uname_" LOGNAME="$uname_"
[[ -n "$keep_lcall" ]] && export LC_ALL="$keep_lcall"
# npm reads config from the cwd project, the user file and the global file: pin the latter two; these are the only
# npm variables the target receives (the cwd is the empty work dir).
export npm_config_userconfig="$uhome/.npmrc" npm_config_globalconfig=/etc/npmrc
# Run as a child (not exec) so the work dir can be removed afterwards; stdin is passed through explicitly (a
# background job would otherwise read /dev/null) and TERM/INT/HUP are forwarded.
exec 3<&0
"$target" "$@" 0<&3 3<&- &
child=$!
trap 'kill -TERM "$child" 2>/dev/null' TERM INT HUP
rc=0
while :; do
  wait "$child"; rc=$?
  kill -0 "$child" 2>/dev/null || break   # wait returns early when a trapped signal arrives
done
cd / && rm -rf -- "$wdir"
exit "$rc"
