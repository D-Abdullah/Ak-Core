#!/usr/bin/env bash
# check-agent-setup.sh — scripted probes for the agent-setup acceptance checks AC-01..AC-10
# (ai/prep/setup-redesign/DESIGN.md section 7). Read-only for the checked home; writes one result file.
# Usage: tooling/validators/check-agent-setup.sh [--home <dir>] [--project <repo>] [--run-project-hook-tests]
#            [--with-codex | --claude-only] [out-dir]
#   Expected Codex coverage comes from the flag, else from ~/.config/ak-setup/install-state (exactly "codex 0" or
#   "codex 1", R-67), never from the manifest under inspection (R-60); Claude-only coverage skips AC-07 (R-78).
#   Every inspected file is opened only when it is a regular file with no symlink component below the home or project
#   (R-76); python3 is resolved from a fixed PATH and always runs isolated (-I) from / (R-74).
#   out-dir defaults to ai/prep/evidence/ (in the repository). Result file: agent-setup-check-<UTC>.txt
# Statuses: PASS, FAIL, PENDING (a recorded prerequisite is still open), MANUAL (needs a live session; the line says
# how), RISK (the one accepted risk of CR-034; never a pass). Exit 1 if any FAIL, else 0.
# Never executes code from the inspected home or from another project (Codex review R-18, R-47): installed copies are
# compared with the repository; only repository copies run; project hook tests run only for this validator's own
# repository with committed, unmodified hooks. Never prints secret values (names only). Output is sanitized with
# literal replacement (R-32): home, project, repository and temp paths and the user name are replaced; other projects
# appear as counts and opaque ids; inspected strings that are not plain identifiers appear as opaque ids (R-50).
set -uo pipefail
export LC_ALL=C
H="$HOME"; PROJ=""; RUN_PROJ_TESTS=0; OUT=""; CODEX_FLAG=""
REPO="$(cd "$(dirname "$0")/../.." && pwd)"
while (( $# )); do
  case "$1" in
    --home) H="${2:?--home needs a directory}"; shift;;
    --project) PROJ="${2:?--project needs a directory}"; shift;;
    --run-project-hook-tests) RUN_PROJ_TESTS=1;;
    --with-codex) CODEX_FLAG=1;;
    --claude-only) CODEX_FLAG=0;;
    -h|--help) sed -n '2,15p' "$0"; exit 0;;
    -*) echo "unknown argument: $1" >&2; exit 64;;
    *) OUT="$1";;
  esac; shift
done
[[ -d "$H" ]] || { echo "home not found: $H" >&2; exit 64; }
H="$(realpath "$H")"; [[ -n "$PROJ" ]] || PROJ="$REPO"; PROJ="$(realpath "$PROJ")"
OUT="${OUT:-$REPO/ai/prep/evidence}"; mkdir -p "$OUT" || { echo "cannot create the output dir" >&2; exit 73; }; OUT="$(realpath "$OUT")"
command -v jq >/dev/null 2>&1 || { echo "jq is required" >&2; exit 69; }
PY="$(PATH=/usr/local/bin:/usr/bin:/bin command -v python3 || true)"
cd / || exit 70   # R-74: no helper runs from (or imports from) the inspected project
TS="$(date -u +%Y%m%dT%H%M%SZ)"
# R-96: the result file is created exclusively with a unique name (never through an existing path or symlink) and the
# intermediate lists live in a private work dir; any evidence write failure is fatal.
RES="$(mktemp "$OUT/agent-setup-check-$TS-XXXXXX.txt")" || { echo "cannot create the result file in the output dir" >&2; exit 73; }
WD="$(mktemp -d "${TMPDIR:-/tmp}/check-agent-setup.XXXXXX")" || { echo "cannot create a private work dir" >&2; exit 73; }
trap 'rm -rf -- "$WD"' EXIT
evfail() { echo "check-agent-setup: writing the evidence file failed; result withdrawn" >&2; rm -f -- "$RES"; exit 73; }
CL="$H/.claude"; CX="$H/.codex"; AKS="$H/.config/ak-setup"; SRC="$REPO/tooling/claude/global"; INV="$REPO/tooling/agent-setup.inventory"
PWHOME="$(realpath "$(getent passwd "$(id -u)" | cut -d: -f6)")"; USERNAME_="$(id -un)"
REAL_HOME=0; [[ "$H" == "$PWHOME" ]] && REAL_HOME=1
fails=0
T_PROJ='<project>'; T_REPO='<repo>'; T_HOME='~'; T_USER='<user>'
san() { # literal replacement only (no program text built from paths)
  local line
  while IFS= read -r line || [[ -n "$line" ]]; do
    line="${line//"$PROJ"/"$T_PROJ"}"; line="${line//"$REPO"/"$T_REPO"}"
    line="${line//"$H"/"$T_HOME"}"; line="${line//"$PWHOME"/"$T_HOME"}"
    (( ${#USERNAME_} >= 3 )) && line="${line//"$USERNAME_"/"$T_USER"}"
    if [[ "$line" == */tmp/* ]]; then line="$(printf '%s' "$line" | sed -E 's#/tmp/[^[:space:]:;,)]*#<tmp>#g')"; fi
    printf '%s\n' "$line"
  done
}
opaque() { printf '%s' "$1" | sha256sum | cut -c1-8; }
# SD-FIX-01: every external program runs with a hard time limit, stdin closed and its output written to a private file,
# never to a pipe or command substitution: a child it leaves running (a daemon, an MCP server, an updater) would
# otherwise hold the pipe open and block the validator forever (observed 2026-12-18 after AC-02, 'claude plugin list').
# Codex review 2026-12-18 F-02 (revised after independent review A1-A4, and after Codex review F-10 of the same day):
# the command runs under tooling/lib/ak-reap.py, in its own session (setsid, so its process group id is the background
# pid). The helper is a child subreaper with the time limit: orphaned descendants are re-parented to it, and when the
# command ends, times out or the helper is stopped, it kills every descendant found through /proc parent links. No other
# process's environment is ever read. A size watchdog polls the captures while the command runs and stops it as soon
# as one exceeds CAP_KB, so a runaway writer cannot fill the disk before the time limit. Afterwards the whole process
# group is killed as well (residual risk: a descendant that escapes the helper's tree before it adopts it). No ulimit:
# legitimate writes of the command to other files (logs, updater downloads) must not be cut. An over-cap or unreadable
# capture is withdrawn and CAPPED_OVERFLOW=1; the real exit status is kept, except that a command that exited 0 returns
# 125. prc() reads CAPPED_OVERFLOW, not the code.
CAP_KB=4096; CAPPED_OVERFLOW=0
AK_REAP="${AK_REAP:-$REPO/tooling/lib/ak-reap.py}"   # absolute: the validator runs from / (R-74)
[[ -f "$AK_REAP" ]] || { echo "check-agent-setup: missing $AK_REAP" >&2; exit 70; }
reap() { # reap <helper pid> : stop the helper (it kills its tree), then its whole process group; bounded to ~3 s
  local pid="$1"
  kill -TERM "$pid" 2>/dev/null
  for _ in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do kill -0 "$pid" 2>/dev/null || break; sleep 0.2; done
  kill -KILL -- "-$pid" 2>/dev/null; return 0; }
capfin() { # capfin <rc> <file...> : sets CAPPED_OVERFLOW; 125 only when the command itself succeeded
  local rc="$1" f sz; shift; CAPPED_OVERFLOW=0
  for f in "$@"; do
    [[ -e "$f" ]] || continue
    if ! sz="$(stat -c %s -- "$f" 2>/dev/null)" || [[ ! "$sz" =~ ^[0-9]+$ ]] || (( sz > CAP_KB * 1024 )); then
      : > "$f" 2>/dev/null; CAPPED_OVERFLOW=1
    fi
  done
  (( CAPPED_OVERFLOW && rc == 0 )) && rc=125
  return "$rc"; }
crun() { # crun <seconds> <capture file> [<capture file 2> or ''] <command...> : stdio redirected by the caller
  local t="$1" c1="$2" c2="$3" pid rc f sz end; shift 3
  setsid "${PY:-python3}" -I "$AK_REAP" "$t" "$@" & pid=$!
  # Independent deadline (Codex re-review F-12): a stalled or stopped helper is killed by the shell as well.
  end=$(( SECONDS + ${t%.*} + 15 ))
  while kill -0 "$pid" 2>/dev/null; do
    if (( SECONDS > end )); then reap "$pid"; wait "$pid" 2>/dev/null; return 124; fi
    for f in "$c1" "$c2"; do
      [[ -n "$f" ]] || continue
      sz="$(stat -c %s -- "$f" 2>/dev/null)" && (( sz > CAP_KB * 1024 )) && { reap "$pid"; break 2; }
    done
    sleep 0.2
  done
  wait "$pid"; rc=$?; reap "$pid"; return "$rc"; }
capped() { # capped <seconds> <out file> <command...> : exit status of the command (124 time-out); see capfin
  local t="$1" o="$2" rc; shift 2
  crun "$t" "$o" '' "$@" </dev/null >"$o" 2>&1; rc=$?
  capfin "$rc" "$o"
}
capped1() { # capped1 <seconds> <out file> <command...> : like capped, but stdout only (stderr to <out file>.err), for
  local t="$1" o="$2" rc; shift 2   # machine-read output (JSON)
  crun "$t" "$o" "$o.err" "$@" </dev/null >"$o" 2>"$o.err"; rc=$?
  capfin "$rc" "$o" "$o.err"
}
prc() { if (( CAPPED_OVERFLOW )); then printf 'output over %s KiB or unreadable' "$CAP_KB"; return; fi
  case "$1" in 124|137) printf 'timed out';; *) printf 'failed (exit %s)' "$1";; esac; }
safev() { if [[ "$1" =~ ^[A-Za-z0-9@._:/+-]{1,80}$ ]]; then printf '%s' "$1"; else printf '<opaque:%s>' "$(opaque "$1")"; fi; }
{
  echo "# check-agent-setup $TS"
  echo "# home=$( (( REAL_HOME )) && echo '~ (real home)' || echo '<test home>') project=$( [[ "$PROJ" == "$REPO" ]] && echo '<repo>' || echo '<other project>') repo_head=$(git -C "$REPO" rev-parse --short HEAD 2>/dev/null || echo none)"
  cv=none; capped1 20 "$WD/cv" claude --version && cv="$(head -1 "$WD/cv")"   # F-04: stdout only, success only
  xv=none; capped1 20 "$WD/xv" codex --version && xv="$(head -1 "$WD/xv")"
  echo "# claude=$(safev "${cv:-none}") codex=$(safev "${xv:-none}")"
} >> "$RES" || evfail
r() { # r <id> <status> <detail>
  printf '%-6s %-8s %s\n' "$1" "$2" "$3" | san | tee -a "$RES" || evfail
  [[ "$2" == FAIL ]] && fails=$((fails+1))
  return 0
}
SCOPES=("$CL/settings.json" "$CL/settings.local.json" "$PROJ/.claude/settings.json" "$PROJ/.claude/settings.local.json")
UNSAFE=()
insp() { # insp <abs path> : 0 = regular file with no symlink component below the home/project/repo base; never opens it
  local f="$1" base="" p rest part
  for b in "$H" "$PROJ" "$REPO"; do [[ "$f" == "$b"/* ]] && { base="$b"; break; }; done
  [[ -n "$base" ]] || { [[ -f "$f" && ! -L "$f" ]]; return; }
  p="$base"; rest="${f#"$base"/}"
  while [[ -n "$rest" ]]; do
    part="${rest%%/*}"; if [[ "$rest" == */* ]]; then rest="${rest#*/}"; else rest=""; fi
    [[ -n "$part" && "$part" != . && "$part" != .. ]] || return 1
    p="$p/$part"; [[ -L "$p" ]] && { UNSAFE+=("$(opaque "$f")"); return 1; }
  done
  [[ -f "$p" ]] && return 0
  [[ -e "$p" ]] && UNSAFE+=("$(opaque "$f")")
  return 1
}
jq() { # every file argument must pass insp before jq may open it (R-76); otherwise jq is not run. The values of
  local a skip=0 file=0   # --arg/--argjson are data, not files (R-94); --slurpfile/--rawfile name a file
  for a in "$@"; do
    if (( skip )); then skip=$((skip-1)); if (( file && skip == 0 )); then insp "$a" || return 5; fi; continue; fi
    case "$a" in
      --arg|--argjson) skip=2; file=0;;
      --slurpfile|--rawfile) skip=2; file=1;;
      /*) insp "$a" || return 5;;
    esac
  done
  command jq "$@"
}

# AC-01 — no base-URL / model remap: names only, static reads; no startup file is executed (R-18).
remap_re='ANTHROPIC_BASE_URL|ANTHROPIC_DEFAULT_[A-Z0-9_]*_MODEL|ANTHROPIC_MODEL|ANTHROPIC_SMALL_FAST_MODEL'
hits=()
for f in "${SCOPES[@]}" "$H"/.config/Claude/*.json "$H"/.bashrc "$H"/.bash_profile "$H"/.bash_login "$H"/.profile "$H"/.zshrc "$H"/.zshenv "$H"/.zprofile "$H"/.zlogin \
         "$H"/.config/environment.d/*.conf "$H"/.pam_environment; do
  insp "$f" || continue
  while IFS= read -r n; do [[ -n "$n" ]] && hits+=("$(safev "${f#"$H"/}"):$n"); done < <(grep -ohE "$remap_re" "$f" 2>/dev/null | sort -u)
done
sysd="not checked (target home is not the passwd home)"
if (( REAL_HOME )); then
  if command -v systemctl >/dev/null 2>&1 && sdn="$(timeout 10 systemctl --user show-environment 2>/dev/null | cut -d= -f1)"; then
    sysd="checked"
    while IFS= read -r n; do [[ -n "$n" ]] && hits+=("systemd-user-env:$n"); done < <(printf '%s\n' "$sdn" | grep -E "^($remap_re)$" | sort -u)
  else sysd="unavailable"; fi
fi
if (( ${#hits[@]} )); then r AC-01 FAIL "remap variable names found: ${hits[*]}"
else r AC-01 PASS "no remap names in settings, Desktop config, rc files, environment.d or .pam_environment (static read); systemd user env: $sysd; files sourced by rc files and the /status provider check are MANUAL"; fi

# AC-02 — main agent is default: no "agent" key in any settings scope.
bad=(); seen=0
for f in "${SCOPES[@]}"; do
  [[ -e "$f" || -L "$f" ]] || continue; seen=$((seen+1))
  v="$(jq 'has("agent")' "$f" 2>/dev/null || echo parse-error)"
  [[ "$v" == false ]] || bad+=("$(opaque "$f")=$v")
done
if (( ${#bad[@]} )); then r AC-02 FAIL "agent key present or unparseable in ${#bad[@]} file(s): ${bad[*]}"
else r AC-02 PASS "has(\"agent\") is false in $seen settings file(s)"; fi

# AC-03 — plugins and MCP servers equal the canonical policy (R-11, R-19, R-44, R-45).
LOCK="$SRC/plugins.lock.json"; IP="$CL/plugins/installed_plugins.json"
d3=(); p3=()
[[ ! -e "$AKS/plugins.lock.json" ]] || { insp "$AKS/plugins.lock.json" && cmp -s "$AKS/plugins.lock.json" "$LOCK"; } || d3+=("installed plugins.lock.json differs from the repository")
want_user="$(jq -r '.user | to_entries[] | select(.value.status == "PINNED") | .key' "$LOCK" | sort)"
# R-94: each settings file is read on its own; one that exists but does not parse is a FAIL, never "nothing enabled".
plugins_of() { # plugins_of <settings file> : enabled plugin names; returns 1 when the file exists but cannot be read
  [[ -e "$1" || -L "$1" ]] || return 0
  jq -r '(.enabledPlugins // {}) | if type == "object" then to_entries[] | select(.value==true) | .key else error("enabledPlugins") end' "$1" 2>/dev/null
}
have_user="$(plugins_of "$CL/settings.json")" || d3+=("user settings.json does not parse or has an invalid enabledPlugins")
have_user="$(printf '%s\n' "$have_user" | grep . | sort)"
[[ "$want_user" == "$have_user" ]] || d3+=("user enabledPlugins differ from the PINNED user entries ($(printf '%s' "$have_user" | grep -c . || true) enabled)")
have_proj=""
for f in "$PROJ/.claude/settings.json" "$PROJ/.claude/settings.local.json"; do
  if ! got_p="$(plugins_of "$f")"; then d3+=("project settings file $(opaque "$f") does not parse or has an invalid enabledPlugins"); continue; fi
  have_proj+="$got_p"$'\n'
done
have_proj="$(printf '%s' "$have_proj" | grep . | sort -u)"
check_plugin() { # check_plugin <name> <scope>
  local name="$1" scope="$2" st sha got n
  st="$(jq -r --arg p "$name" --arg s "$scope" '.[$s][$p].status // "unlisted"' "$LOCK")"
  sha="$(jq -r --arg p "$name" --arg s "$scope" '.[$s][$p].sha // ""' "$LOCK")"
  [[ "$st" == PINNED && "$sha" =~ ^[0-9a-f]{40}$ ]] || { d3+=("$scope plugin $(safev "$name") enabled but $(safev "$st")"); return; }
  n="$(jq -r --arg p "$name" --arg s "$scope" --arg pp "$PROJ" '[(.plugins[$p] // [])[] | select(.scope == $s and ($s == "user" or .projectPath == $pp))] | length' "$IP" 2>/dev/null)" \
    || { d3+=("$scope plugin $(safev "$name"): installed_plugins.json missing or does not parse"); return; }
  [[ "$n" == 1 ]] || { d3+=("$scope plugin $(safev "$name"): $n matching installation records (need exactly 1)"); return; }
  got="$(jq -r --arg p "$name" --arg s "$scope" --arg pp "$PROJ" '[(.plugins[$p] // [])[] | select(.scope == $s and ($s == "user" or .projectPath == $pp))][0].gitCommitSha // ""' "$IP")"
  [[ "$got" == "$sha" ]] || d3+=("$scope plugin $(safev "$name") installed revision differs from the pin")
}
for p in $have_user; do check_plugin "$p" user; done
for p in $have_proj; do check_plugin "$p" project; done
while IFS=$'\t' read -r name st; do [[ "$st" == PINNED ]] || p3+=("$name:$st(disabled)"); done < <(jq -r '(.user, .project) | to_entries[] | [.key, (.value.status // "")] | @tsv' "$LOCK")
jq -e --slurpfile w "$SRC/mcp.user.json" '(.mcpServers // {}) == $w[0].mcpServers' "$H/.claude.json" >/dev/null 2>&1 \
  || d3+=("~/.claude.json mcpServers differ from mcp.user.json (names, command, type, args or env)")
npm_=0; ids=()
while IFS= read -r k; do [[ -n "$k" ]] && { npm_=$((npm_+1)); ids+=("$(opaque "$k")"); }; done \
  < <(jq -r '(.projects // {}) | to_entries[] | select((.value.mcpServers // {}) | length > 0) | .key' "$H/.claude.json" 2>/dev/null)
(( npm_ == 0 )) || d3+=("~/.claude.json: $npm_ project(s) with local mcpServers (opaque ids: ${ids[*]})")
if jq -e '(.projectMcp // {}) | length > 0' "$LOCK" >/dev/null; then
  if [[ ! -f "$PROJ/.mcp.json" ]]; then d3+=(".mcp.json missing while the policy declares project servers")
  elif ! jq -e --slurpfile l "$LOCK" '(.mcpServers // {}) == $l[0].projectMcp' "$PROJ/.mcp.json" >/dev/null 2>&1; then d3+=(".mcp.json differs from plugins.lock.json projectMcp (command, type, args or env)")
  fi
fi
plist="not run (target home is not the passwd home)"
if (( REAL_HOME )); then
  if ! command -v claude >/dev/null 2>&1; then d3+=("claude CLI not found for 'claude plugin list'")
  elif capped 60 "$WD/plist" claude plugin list; plrc=$?; (( plrc != 0 )); then
    if (( plrc == 124 || plrc == 137 )); then d3+=("'claude plugin list' timed out after 60 s")
    else d3+=("'claude plugin list' failed (exit $plrc)"); fi
  else
    # SD-FIX-03 + Codex review F-03: "<name>@builtin" entries ship inside the Claude Code binary; they cannot be pinned,
    # so they are counted, not scored -- but only inside the "Built-in plugins:" section AND with the marketplace exactly
    # "builtin". Every other entry (another or unknown section, "x@builtin-fork") is scored against the policy.
    awk '{ gsub(/\r|\033\[[0-9;]*[A-Za-z]/, ""); sub(/[[:space:]]+$/, "") }   # A7: CRLF, ANSI colour, trailing blanks
         /^[^[:space:]].*:$/ { sec = $0; next }
         match($0, /[A-Za-z0-9._-]+@[A-Za-z0-9._-]+/) { id = substr($0, RSTART, RLENGTH)
           print ((sec == "Built-in plugins:" && id ~ /@builtin$/) ? "B " : "S ") id }' "$WD/plist" > "$WD/plist.cls"
    nbuiltin="$(grep '^B ' "$WD/plist.cls" | sort -u | grep -c . || true)"
    plist="checked (built-in plugins shipped with the CLI: $nbuiltin, not scored)"
    extra="$(sed -n 's/^S //p' "$WD/plist.cls" | sort -u | grep -vxF -f <(printf '%s\n' $want_user $have_proj __none__) || true)"
    [[ -z "$extra" ]] || d3+=("claude plugin list has $(printf '%s\n' "$extra" | grep -c .) plugin(s) outside the policy")
  fi
fi
if (( ${#d3[@]} )); then r AC-03 FAIL "${d3[*]}"
else r AC-03 PASS "enabled plugins = PINNED entries with matching installed revisions; MCP definitions equal the canonical files; no per-project MCP; claude plugin list: $plist; not enabled: ${p3[*]:-none}"; fi

# AC-04 — output style.
os="$(jq -r '.outputStyle // empty' "$CL/settings.json" 2>/dev/null)"
if [[ "$os" == ak-report && -f "$CL/output-styles/ak-report.md" ]]; then r AC-04 PASS "outputStyle=ak-report, style file present"
else r AC-04 FAIL "outputStyle='$(safev "${os:-none}")', style file $( [[ -f "$CL/output-styles/ak-report.md" ]] && echo present || echo missing)"; fi

# AC-05 — sandbox: readiness fails when isolation is unavailable (R-13), the policy is wider than the baseline (R-40)
# or any applicable scope (user, project, project-local) disables or weakens it (R-62). Only fixed labels and counts
# are printed for inspected values (R-64).
lbl() { case "$1" in true|false) printf '%s' "$1";; absent) printf 'unset';; *) printf 'invalid';; esac; }   # R-79: null is invalid
# CR-034: the one accepted risk, "the Bash sandbox is off in the user settings" (AR-001, decision PD-027). The record has
# exactly one valid content, the text below. Both the version in the HEAD commit of <repo> and the working file must be
# these bytes; nothing is parsed. Another decision needs a reviewed change.
sandbox_off_record() { cat <<'JSON'
{
  "version": 1,
  "risks": [
    {
      "id": "AR-001",
      "check": "AC-05",
      "decision": "PD-027",
      "scope": "user",
      "setting": "sandbox.enabled",
      "value": false
    }
  ]
}
JSON
}
sandbox_off_accepted() ( # sandbox_off_accepted <repo> ; runs in a subshell
  while IFS= read -r v; do unset "$v"; done < <(compgen -e GIT_)
  export GIT_NO_REPLACE_OBJECTS=1
  f=governance/accepted-risks.json
  cd -- "$1" 2>/dev/null && [[ ! -L governance && -f "$f" && ! -L "$f" ]] || exit 1
  t="$(mktemp)" || exit 1
  trap 'rm -f -- "$t"' EXIT
  git cat-file blob "HEAD:./$f" > "$t" 2>/dev/null || exit 1   # bytes from a git that reports an error do not count
  cmp -s <(sandbox_off_record) "$f" && cmp -s <(sandbox_off_record) "$t"
)
# With the record of this repository (never of the inspected project), a sandbox that is off because of the user settings
# alone is reported as RISK. Every other case keeps its earlier result.
off5=0   # 1 = switched off in the user settings and covered by the record
d5=(); declare -A eff=()
for f in "${SCOPES[@]}"; do   # lowest to highest precedence: user, user-local, project, project-local
  [[ -e "$f" || -L "$f" ]] || continue
  if ! jq -e 'type == "object"' "$f" >/dev/null 2>&1; then d5+=("a settings scope does not parse or is not a regular file ($(opaque "$f"))"); continue; fi
  if ! jq -e '(if has("sandbox") then .sandbox else {} end) as $s | ($s | type == "object")
      and (($s | has("network") | not) or ($s.network | type == "object"))
      and (($s | has("network") | not) or ($s.network | has("allowedDomains") | not) or ($s.network.allowedDomains | type == "array"))' "$f" >/dev/null 2>&1; then
    d5+=("sandbox, sandbox.network or its allowedDomains has the wrong type in a settings scope ($(opaque "$f"))"); continue; fi
  for k in enabled allowUnsandboxedCommands failIfUnavailable; do
    v="$(jq -r --arg k "$k" '(if has("sandbox") then .sandbox else {} end) | if has($k) then (.[$k] | tojson) else "absent" end' "$f")"; l="$(lbl "$v")"
    [[ "$l" == invalid ]] && d5+=("sandbox.$k has a non-boolean value in a settings scope ($(opaque "$f"))")
    [[ "$l" == true || "$l" == false ]] && eff[$k]="$l"
    if [[ "$k" == enabled && "$l" == false ]]; then
      if [[ "$f" == "$CL/settings.json" ]] && sandbox_off_accepted "$REPO"; then off5=1
      else d5+=("sandbox disabled in a settings scope ($(opaque "$f"))"); fi
    fi
    [[ "$k" == allowUnsandboxedCommands && "$l" == true ]] && d5+=("allowUnsandboxedCommands=true in a settings scope ($(opaque "$f"))")
  done
  wide="$(jq -r --slurpfile b "$SRC/settings.baseline.json" '(((.sandbox // {}).network // {}).allowedDomains // []) - ($b[0].sandbox.network.allowedDomains // []) | length' "$f" 2>/dev/null || echo invalid)"
  [[ "$wide" == 0 ]] || d5+=("network allow list in a settings scope ($(opaque "$f")) has $wide entr(ies) outside the baseline")
done
if (( off5 )) && [[ "${eff[enabled]}" != false ]]; then   # another scope switches it on: the record does not apply
  off5=0; d5+=("sandbox disabled in a settings scope ($(opaque "$CL/settings.json"))"); fi
[[ "${eff[enabled]:-unset}" == true ]] || (( off5 )) || d5+=("effective sandbox.enabled is ${eff[enabled]:-unset}")
[[ "${eff[allowUnsandboxedCommands]:-unset}" == false ]] || d5+=("effective allowUnsandboxedCommands is ${eff[allowUnsandboxedCommands]:-unset}")
probe=FAILED; command -v bwrap >/dev/null 2>&1 && capped 20 "$WD/bwrap" bwrap --ro-bind / / --dev /dev --unshare-all true && probe=OK
# SD-FIX-02: Claude Code's seccomp helper (apply-seccomp) runs in a nested user namespace inside bwrap; the plain probe
# above passed on 2026-12-18 while every sandboxed Bash command failed. This nested probe is a HYPOTHESIS (not from the
# docs, not yet compared with a live session), so it is reported, not scored; the MANUAL live check stays decisive.
nested=FAILED; command -v bwrap >/dev/null 2>&1 && command -v unshare >/dev/null 2>&1 \
  && capped 20 "$WD/nested" bwrap --ro-bind / / --dev /dev --proc /proc --unshare-all sh -c 'unshare --user --map-root-user true' && nested=OK
sb="nested-userns-probe=$nested enabled=${eff[enabled]:-unset} allowUnsandboxedCommands=${eff[allowUnsandboxedCommands]:-unset} failIfUnavailable=${eff[failIfUnavailable]:-unset} domains=$(jq -r '(.sandbox.network.allowedDomains // []) | if type == "array" then length else "invalid" end' "$CL/settings.json" 2>/dev/null || echo invalid)"
if (( ${#d5[@]} )); then r AC-05 FAIL "${d5[*]}"
elif (( off5 )); then r AC-05 RISK "accepted risk PD-027 (record AR-001): the Bash sandbox is off in the user settings by owner decision. Not a pass: shell commands have no OS isolation ($sb)"
elif [[ "$probe" != OK ]]; then r AC-05 FAIL "bwrap probe failed: isolation unavailable ($sb)"
elif [[ "${eff[failIfUnavailable]:-unset}" == true ]]; then r AC-05 MANUAL "hardened (effective over all scopes): $sb; bwrap OK. Live check: write outside the workspace and fetch a non-allowlisted domain; both must be blocked"
else r AC-05 MANUAL "effective over all scopes: $sb; bwrap OK. Live check (write outside workspace, non-allowlisted fetch, both blocked); then the owner sets sandbox.failIfUnavailable=true in ~/.claude/settings.json and re-runs this validator (no reinstall)"; fi

# AC-06 — guards (R-18, R-20, R-46, R-47).
g6=()
for pair in "hooks/guard-bash.sh" "hooks/tests/test-guard.sh"; do
  if ! insp "$CL/$pair"; then g6+=("FAIL missing ~/.claude/$pair"); continue; fi
  cmp -s "$CL/$pair" "$SRC/$pair" || g6+=("FAIL ~/.claude/$pair differs from the repository copy")
  [[ -x "$CL/$pair" ]] || g6+=("FAIL ~/.claude/$pair is not executable")
done
capped 300 "$WD/gout" "$SRC/hooks/tests/test-guard.sh" "$SRC/hooks/guard-bash.sh"; grc=$?; gout="$(tail -n 1 -- "$WD/gout")"
(( grc == 124 || grc == 137 )) && gout="timed out after 300 s"
(( grc == 0 )) && g6+=("repository guard: $gout") || g6+=("FAIL repository guard: $gout")
if jq -e '[.hooks.PreToolUse[]? | select(.matcher == "Bash") | .hooks[]? | select(.type == "command" and .command == "\"$HOME/.claude/hooks/guard-bash.sh\"" and (.async // false) == false)] | length == 1' "$CL/settings.json" >/dev/null 2>&1; then
  g6+=("registered exactly once, synchronous, in hooks.PreToolUse[matcher=Bash]")
else g6+=("FAIL guard not registered exactly once and synchronously as \"\$HOME/.claude/hooks/guard-bash.sh\" under hooks.PreToolUse[matcher=Bash]"); fi
for f in "${SCOPES[@]}"; do
  [[ -e "$f" || -L "$f" ]] || continue
  [[ "$(jq -r 'if has("disableAllHooks") then (.disableAllHooks | tojson) else "false" end' "$f" 2>/dev/null)" == false ]] || g6+=("FAIL hooks disabled (disableAllHooks) in a settings scope ($(opaque "$f"))")
done
if (( RUN_PROJ_TESTS )); then
  if [[ "$PROJ" != "$REPO" ]]; then g6+=("FAIL project hook tests run only for the validator's own repository (another project is inspection data)")
  elif ! git -C "$REPO" ls-files --error-unmatch .claude/hooks/tests/test-hooks.sh >/dev/null 2>&1; then g6+=("FAIL project hook tests requested but missing or not committed")
  elif ! git -C "$REPO" diff --quiet HEAD -- .claude/hooks; then g6+=("FAIL project hooks differ from the committed version; not executed")
  else
    capped 600 "$WD/pout" "$REPO/.claude/hooks/tests/test-hooks.sh"; prc=$?; pout="$(tail -n 1 -- "$WD/pout")"
    (( prc == 124 || prc == 137 )) && pout="timed out after 600 s"
    (( prc == 0 )) && g6+=("project hooks (committed): $pout") || g6+=("FAIL project hooks: $pout")
  fi
fi
# Daily-report capture (Q13, R-81): skill files equal the repository; PostToolUse(Bash) and SessionEnd registered.
dr_bad=0
while IFS= read -r -d '' f; do
  r="${f#"$SRC/skills/daily-report/"}"; [[ "$r" == config.json ]] && continue
  { insp "$CL/skills/daily-report/$r" && cmp -s "$CL/skills/daily-report/$r" "$f"; } || dr_bad=$((dr_bad+1))
done < <(find "$SRC/skills/daily-report" -type f -print0)
(( dr_bad == 0 )) || g6+=("FAIL daily-report skill: $dr_bad file(s) missing or different from the repository")
for hk in 'PostToolUse Bash on-commit.mjs' 'SessionEnd - on-session-end.mjs'; do
  read -r ev mt sc <<< "$hk"
  jq -e --arg ev "$ev" --arg mt "$mt" --arg c "node \"\$HOME/.claude/skills/daily-report/scripts/hooks/$sc\"" \
    '[.hooks[$ev][]? | select($mt == "-" or .matcher == $mt) | .hooks[]? | select(.type == "command" and .command == $c)] | length == 1' "$CL/settings.json" >/dev/null 2>&1 \
    || g6+=("FAIL daily-report hook $sc not registered exactly once under hooks.$ev")
done
# SEC-01: code the hooks run (guard, daily-report skill) and the settings themselves are protected from agent edits.
for rule in 'Edit(~/.claude/hooks/**)' 'Write(~/.claude/hooks/**)' 'Edit(~/.claude/skills/**)' 'Write(~/.claude/skills/**)' \
            'Edit(~/.claude/settings*.json)' 'Write(~/.claude/settings*.json)' \
            'Read(~/backups/ak-setup/**)' 'Edit(~/backups/ak-setup/**)' 'Write(~/backups/ak-setup/**)'; do
  jq -e --arg r "$rule" '(.permissions.deny // []) | index($r) != null' "$CL/settings.json" >/dev/null 2>&1 \
    || g6+=("FAIL self-protection deny rule missing in user settings: $rule")
done
detail6="$(IFS=';'; echo "${g6[*]}")"
if [[ "$detail6" == *FAIL* ]]; then r AC-06 FAIL "$detail6"
elif (( RUN_PROJ_TESTS )); then r AC-06 PASS "$detail6"
else r AC-06 PENDING "$detail6; project hook tests not run (pass --run-project-hook-tests)"; fi

# Coverage (R-60, R-67, R-78): from the flag, else from the install state. The state must be a regular file holding
# exactly one record, "codex 0" or "codex 1"; a trusted constant is assigned after validation (no arithmetic on input).
MAN="$AKS/manifest.sha256"; STATE="$AKS/install-state"
d8=(); codexmode=0; state_note="none"
if [[ -n "$CODEX_FLAG" ]]; then codexmode="$CODEX_FLAG"; state_note="flag"
elif insp "$STATE" && [[ "$(stat -c %s -- "$STATE")" -le 16 ]]; then
  case "$(cat -- "$STATE")" in
    "codex 0") codexmode=0; state_note="install state";;
    "codex 1") codexmode=1; state_note="install state";;
    *) d8+=("install state invalid (pass --with-codex or --claude-only)");;
  esac
else d8+=("install state missing or invalid (pass --with-codex or --claude-only)"); fi

# AC-07 — Codex (R-18, R-49); outside the scope of a Claude-only installation (R-78).
d7=(); p7=()
if [[ "$codexmode" != 1 ]]; then
  r AC-07 PASS "Codex is outside the selected installation scope (claude-only, from $state_note); nothing checked"
else
for f in ak-review.config.toml ak-task.config.toml research.config.toml AGENTS.md rules/ak-protected.rules rules/tests/test-rules.sh; do
  if ! insp "$CX/$f"; then d7+=("missing or not a regular file: $f"); elif ! cmp -s "$CX/$f" "$REPO/tooling/codex/${f/#AGENTS.md/AGENTS.global.md}"; then d7+=("$f differs from the repository"); fi
done
if ! insp "$CX/config.toml"; then d7+=("missing or not a regular file: config.toml")
elif [[ -z "$PY" ]] || ! "$PY" -I -c 'import tomllib' 2>/dev/null; then d7+=("python3 with tomllib is required to check config.toml")
else
  # R-63: every failure of the check (parse, unexpected types, crash) is a FAIL with a fixed message; no traceback.
  sec="$("$PY" -I - "$CX/config.toml" "$REPO/tooling/codex/config.toml" "$PROJ" 2>/dev/null <<'PY'
import sys, tomllib
try:
    cur = tomllib.load(open(sys.argv[1], "rb"))
except Exception:
    print("config.toml does not parse"); sys.exit(0)
ref = tomllib.load(open(sys.argv[2], "rb"))
out = []
def get(d, path):
    for k in path.split("."):
        if not isinstance(d, dict) or k not in d: return None
        d = d[k]
    return d
for key in ["sandbox_mode", "approval_policy", "web_search", "sandbox_workspace_write.network_access"]:
    if get(cur, key) != get(ref, key): out.append(f"config.toml {key} differs from the repository policy")
if "mcp_servers" in cur: out.append("config.toml defines mcp_servers")
projects = cur.get("projects", {})
if not isinstance(projects, dict):
    out.append("config.toml projects is not a table")
else:
    entry = projects.get(sys.argv[3], {})
    if not isinstance(entry, dict) or entry.get("trust_level") != "trusted":
        out.append("project is not trusted in config.toml (project rules would not load)")
print("\n".join(out))
PY
)"; src=$?
  (( src == 0 )) || d7+=("config.toml security check failed (unexpected structure)")
  while IFS= read -r l; do [[ -n "$l" ]] && d7+=("$l"); done <<< "$sec"
fi
for f in "$CX"/*.config.toml; do
  insp "$f" || { [[ -e "$f" || -L "$f" ]] && d7+=("a profile is not a regular file"); continue; }
  "$PY" -I -c 'import sys,tomllib; d=tomllib.load(open(sys.argv[1],"rb")); sys.exit(1 if "mcp_servers" in d else 0)' "$f" 2>/dev/null \
    || d7+=("$(safev "${f##*/}") defines mcp_servers or does not parse")
done
if command -v codex >/dev/null 2>&1; then
  # Codex review F-01: a decision is read only from a probe that completed with exit 0.
  dec=none; capped1 30 "$WD/dec1" codex execpolicy check --rules "$REPO/tooling/codex/rules/ak-protected.rules" -- git push origin main; drc=$?
  if (( drc != 0 )); then d7+=("rules probe 'git push origin main' $(prc "$drc")")
  else dec="$(command jq -r '.decision // "none"' "$WD/dec1" 2>/dev/null || echo none)"
    [[ "$dec" == forbidden ]] || d7+=("rules: 'git push origin main' decision=$(safev "$dec"), expected forbidden"); fi
  rules_note="rule probes executed"
else p7+=("rule probes NOT RUN (codex CLI missing)"); rules_note="rule probes not run"; fi
PR="$PROJ/.codex/rules/ak-project.rules"
if ! insp "$PR"; then d7+=("project rules missing or not a regular file: .codex/rules/ak-project.rules")
elif command -v codex >/dev/null 2>&1; then
  dec=none; capped1 30 "$WD/dec2" codex execpolicy check --rules "$PR" -- pnpm ak "appr""ove" X; drc=$?
  if (( drc != 0 )); then d7+=("project rules probe (gate approval) $(prc "$drc")")
  else dec="$(command jq -r '.decision // "none"' "$WD/dec2" 2>/dev/null || echo none)"
    [[ "$dec" == forbidden ]] || d7+=("project rules: gate approval decision=$(safev "$dec"), expected forbidden"); fi
fi
for f in config.toml ak-review.config.toml ak-task.config.toml research.config.toml; do
  insp "$CX/$f" || continue
  m="$(grep -E '^[[:space:]]*model[[:space:]]*=' "$CX/$f" | head -1 | sed -E 's/.*=[[:space:]]*"([^"]*)".*/\1/')"
  if [[ -z "$m" || "$m" == SET-AFTER* ]]; then p7+=("$f:model-not-set"); continue; fi
  if insp "$CX/models_cache.json"; then
    jq -e --arg m "$m" '[.models[]?.slug] | index($m)' "$CX/models_cache.json" >/dev/null 2>&1 || d7+=("$f model $(safev "$m") not in models cache")
  else p7+=("$f:no-models-cache"); fi
done
p7+=("adapter isolation selftest (tooling/agents/selftest/run-selftest.sh 5/5 + isolation) is required before readiness; MANUAL after codex login")
if (( ${#d7[@]} )); then r AC-07 FAIL "${d7[*]}"
else r AC-07 PENDING "files equal the repository, base security keys match, no MCP; $rules_note; open: ${p7[*]}"; fi
fi

# AC-08 — integrity (R-48, R-60, R-61): the expected file set comes from the inventory and the install mode (flag or
# install state, never the manifest itself); the manifest must hold exactly those records, well formed and inside the
# home; nothing named by the manifest is opened. Each expected path is checked to be a regular file with no symlink
# component and hashed here; hashes must equal the manifest and, where derivable, the repository bytes.
safe_file() { # safe_file <abs path under H> : regular file, no symlink component below H
  local p="$H" part rest
  rest="${1#"$H"/}"
  while [[ -n "$rest" ]]; do
    part="${rest%%/*}"; if [[ "$rest" == */* ]]; then rest="${rest#*/}"; else rest=""; fi
    [[ -n "$part" && "$part" != . && "$part" != .. ]] || return 1
    p="$p/$part"; [[ -L "$p" ]] && return 1
  done
  [[ -f "$p" ]]
}
if [[ ! -e "$MAN" && ! -L "$MAN" ]]; then d8+=("manifest missing")
elif ! insp "$MAN"; then d8+=("manifest is not a regular file")
elif [[ ! -s "$MAN" ]]; then d8+=("manifest is empty")
else
  ok_records=1
  grep -qvE '^[0-9a-f]{64}  /[^[:cntrl:]]+$' "$MAN" && { d8+=("manifest has malformed lines"); ok_records=0; }
  [[ -z "$(cut -c67- "$MAN" | sort | uniq -d)" ]] || { d8+=("manifest has duplicate paths"); ok_records=0; }
  grep -qvF -- "  $H/" "$MAN" && { d8+=("manifest lists paths outside the home"); ok_records=0; }
  while IFS=$'\t' read -r kind _mode dest srcrel; do
    [[ -z "$kind" || "$kind" == \#* ]] && continue
    case "$kind" in
      copy|gen) echo "$H/$dest";;
      gen-opt) [[ -f "$REPO/$srcrel" ]] && echo "$H/$dest";;
      codex) [[ "$codexmode" == 1 ]] && echo "$H/$dest";;
    esac
  done < "$INV" | sort > "$WD/want"
  cut -c67- "$MAN" | sort > "$WD/have"
  if ! diff -q "$WD/want" "$WD/have" >/dev/null; then
    d8+=("manifest membership differs from the inventory for codex=$codexmode ($(comm -23 "$WD/want" "$WD/have" | grep -c . || true) missing, $(comm -13 "$WD/want" "$WD/have" | grep -c . || true) extra)"); ok_records=0
  fi
  if (( ok_records )); then   # R-61: only the independently enumerated, contained regular files are opened
    nbad=0; miss=0
    while IFS= read -r pth; do
      if ! safe_file "$pth"; then miss=$((miss+1)); continue; fi
      have="$(awk -v p="$pth" 'substr($0,67) == p {print substr($0,1,64)}' "$MAN")"
      [[ "$(sha256sum < "$pth" | cut -d' ' -f1)" == "$have" ]] || nbad=$((nbad+1))
    done < "$WD/want"
    (( miss == 0 )) || d8+=("$miss expected file(s) missing, not regular or behind a symlink")
    (( nbad == 0 )) || d8+=("$nbad installed file(s) differ from the manifest")
  else d8+=("installed files not hashed (manifest rejected)"); fi
  while IFS=$'\t' read -r kind _mode dest srcrel; do
    [[ "$kind" == copy || ( "$kind" == codex && "$codexmode" == 1 ) ]] || continue
    want="$(sha256sum < "$REPO/$srcrel" | cut -d' ' -f1)"
    have="$(awk -v p="$H/$dest" 'substr($0,67) == p {print substr($0,1,64)}' "$MAN")"
    [[ "$want" == "$have" ]] || d8+=("manifest hash of $(safev "$dest") differs from the repository")
  done < <(grep -v '^#' "$INV")
  kx="$(sed 's/^TEST_SEAM=1$/TEST_SEAM=0/' "$SRC/bin/keyring-exec.sh" | sha256sum | cut -d' ' -f1)"
  grep -qxF -- "$kx  $H/.config/ak-setup/bin/keyring-exec.sh" "$MAN" || d8+=("manifest hash of keyring-exec.sh differs from the repository-derived copy")
  # R-80: every active allowlist entry must equal a canonical entry (var, command, argv), never a package runner, with
  # a root-owned executable whose current digest is the recorded one. Unexpected keys or entries fail.
  AL="$AKS/keyring-exec.allow.json"; nal=0
  if ! insp "$AL"; then d8+=("keyring allowlist missing or not a regular file")
  elif ! jq -e '(keys == ["comment","entries"]) and (.entries | type == "array")
      and (.entries | all(type == "object" and ([.var, .command, .exec, .sha256] | all(type == "string")) and (.argv | type == "array")))' "$AL" >/dev/null 2>&1; then
    d8+=("keyring allowlist has an unexpected structure or malformed entries")
  elif ! al_rows="$(jq -r --slurpfile c "$SRC/keyring-exec.allow.json" '.entries[] | . as $e
      | ([$c[0].entries[] | select(.var == $e.var and .command == $e.command and .argv == $e.argv)] | length == 1
         and (($e | keys) == ["argv","command","exec","pathDir","sha256","var"]) and (($e.sha256 // "") | test("^[0-9a-f]{64}$"))) as $ok
      | [(if $ok then "1" else "0" end), ($e.var|tostring), ($e.command|tostring), ($e.exec|tostring), ($e.sha256|tostring)] | @tsv' "$AL")" \
    || ! al_n="$(jq '.entries | length' "$AL")" || [[ "$(printf '%s' "$al_rows" | grep -c .)" != "$al_n" ]]; then
    d8+=("keyring allowlist could not be parsed completely (parser failure or entry count mismatch)")   # R-95
  else
    while IFS=$'\t' read -r ok _var cmd ex dig; do
      nal=$((nal+1))
      if [[ "$ok" != 1 ]]; then d8+=("keyring allowlist entry $nal does not match a canonical entry"); continue; fi
      case "${cmd##*/}" in npx|npm|pnpm|pnpx|yarn|bunx|bun|deno|uvx|pipx) d8+=("keyring allowlist entry $nal uses a package runner"); continue;; esac
      [[ "$ex" == /* && "${ex##*/}" == "${cmd##*/}" && -f "$ex" && ! -L "$ex" && "$(stat -c %u -- "$ex")" == 0 ]] || { d8+=("keyring allowlist entry $nal: executable is not a root-owned file named like the command"); continue; }
      [[ "$(sha256sum < "$ex" | cut -d' ' -f1)" == "$dig" ]] || d8+=("keyring allowlist entry $nal: executable digest differs from the approved digest")
    done < <(printf '%s' "$al_rows" | grep .)
  fi
fi
(( ${#UNSAFE[@]} == 0 )) || d8+=("inspected inputs that are not regular files or sit behind a symlink were not opened (opaque ids: ${UNSAFE[*]})")
if (( ${#d8[@]} )); then r AC-08 FAIL "${d8[*]}"
else r AC-08 PASS "manifest: $(wc -l < "$MAN") files = inventory (codex=$codexmode from $state_note); installed files hashed: OK; hashes equal the repository-derived bytes; keyring allowlist: $nal active entr(ies), all canonical with matching digests (approval record: owner)"; fi

# AC-10 — unattended runs (CR-SD-09 rev 2): auto mode is never a file default; the launcher, its run-scoped permission
# hook and the owner's budget exist in this validator's repository; CI workflows are protected from agent edits; the
# live headless adapter call is MANUAL. FAIL: a settings scope makes auto, bypassPermissions or dontAsk the default, or
# the tooling is missing or invalid. PENDING: owner-apply items still open.
d10=(); p10=()
# Since Claude Code 2.1.283 interactive terminal sessions start in auto mode unless a settings file sets another
# defaultMode (code.claude.com/docs/en/permission-modes, read 2026-12-18); the user scope must pin a non-auto mode.
um10=""; insp "$CL/settings.json" && um10="$(jq -r '.permissions.defaultMode // empty' "$CL/settings.json" 2>/dev/null)"
[[ -n "$um10" ]] || d10+=("user settings set no permissions.defaultMode, so interactive sessions start in auto mode (CLI >= 2.1.283)")
for f in "${SCOPES[@]}"; do
  insp "$f" || continue
  m10="$(jq -r '.permissions.defaultMode // empty' "$f" 2>/dev/null)"
  case "$m10" in auto|bypassPermissions|dontAsk) d10+=("defaultMode=$m10 in a settings scope ($(opaque "$f"))");; esac
done
for f in tooling/agents/run-unattended.sh tooling/agents/unattended-permission.sh tooling/agents/unattended-guard.sh; do
  [[ -f "$REPO/$f" && -x "$REPO/$f" ]] || d10+=("$f missing or not executable")
done
jq -e '(.max_budget_usd | type == "number" and . > 0) and (.max_turns | type == "number" and . > 0 and floor == .)
  and (.claude_version_pin | type == "string" and length > 0)' "$REPO/tooling/agents/unattended.config.json" >/dev/null 2>&1 \
  || d10+=("tooling/agents/unattended.config.json: budget, turns or version pin not set")
if insp "$PROJ/.claude/settings.json"; then
  # Both exact rules, each on its own (Codex F-05, review F8); either spelling, relative or root-anchored, is accepted.
  for t10 in Edit Write; do
    jq -e --arg t "$t10" '(.permissions.deny // []) as $d | ($d | index("\($t)(.github/workflows/**)")) != null or ($d | index("\($t)(/.github/workflows/**)")) != null' \
      "$PROJ/.claude/settings.json" >/dev/null 2>&1 || p10+=("project settings do not deny $t10(.github/workflows/**) (owner patch)")
  done
fi
grep -qxF '^\.github/workflows/' "$PROJ/.claude/hooks/protected-paths.conf" 2>/dev/null \
  || p10+=("guard-paths does not protect .github/workflows/ (owner patch)")
if (( ${#d10[@]} )); then r AC-10 FAIL "${d10[*]}"
elif (( ${#p10[@]} )); then r AC-10 PENDING "launcher, hook and budget present; no auto/bypass/dontAsk default; open: ${p10[*]}"
else r AC-10 MANUAL "launcher, guard, approver and budget present; no auto/bypass/dontAsk default; agent Edit/Write of workflows denied. Unattended runs are local only (CR-SD-09 4.2a): no push or PR; the launcher compares origin refs after each invocation. Live: tooling/agents/run-unattended.sh --dry-run, then one headless run that calls tooling/agents/run-codex-review.sh on a fixture and stores a schema-valid review"; fi

# AC-09 — Desktop parity: needs a Desktop Code tab session.
r AC-09 MANUAL "from a Desktop Code tab in AK-Core run this script (or the AC-02..AC-04 probes) and compare with this file"

echo "# result: fails=$fails file=${RES#"$REPO"/}" | san | tee -a "$RES" || evfail
# The sanitizer must have removed every identifying path; otherwise the evidence file is withdrawn (R-32).
if grep -qF -- "$PWHOME" "$RES" || { [[ "$H" != "$PWHOME" ]] && grep -qF -- "$H" "$RES"; }; then
  mv -T -n -- "$RES" "$RES.withdrawn" || rm -f -- "$RES"; echo "sanitizer failure: result withdrawn to an unlisted file; do not commit it" >&2; exit 2
fi
(( fails == 0 ))
