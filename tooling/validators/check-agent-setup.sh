#!/usr/bin/env bash
# check-agent-setup.sh — scripted probes for the agent-setup acceptance checks AC-01..AC-09
# (ai/prep/setup-redesign/DESIGN.md section 7). Read-only for the checked home; writes one result file.
# Usage: tooling/validators/check-agent-setup.sh [--home <dir>] [--project <repo>] [--run-project-hook-tests] [out-dir]
#   out-dir defaults to ai/prep/evidence/ (in the repository). Result file: agent-setup-check-<UTC>.txt
# Statuses: PASS, FAIL, PENDING (a recorded prerequisite is still open), MANUAL (needs a live session; the line says
# how). Exit 1 if any FAIL, else 0.
# Never executes code from the inspected home (Codex review R-18): no login-shell probe, no installed scripts are run;
# installed guard, tests and rules are compared byte-for-byte with the repository copies, and only repository copies
# are executed. Never prints secret values (names only). Output is sanitized for the repository (R-21): home, project,
# repository and temp paths and the user name are replaced; other projects are reported as counts and opaque ids.
set -uo pipefail
H="$HOME"; PROJ=""; RUN_PROJ_TESTS=0; OUT=""
REPO="$(cd "$(dirname "$0")/../.." && pwd)"
while (( $# )); do
  case "$1" in
    --home) H="${2:?--home needs a directory}"; shift;;
    --project) PROJ="${2:?--project needs a directory}"; shift;;
    --run-project-hook-tests) RUN_PROJ_TESTS=1;;
    -h|--help) sed -n '2,11p' "$0"; exit 0;;
    -*) echo "unknown argument: $1" >&2; exit 64;;
    *) OUT="$1";;
  esac; shift
done
[[ -d "$H" ]] || { echo "home not found: $H" >&2; exit 64; }
H="$(realpath "$H")"; [[ -n "$PROJ" ]] || PROJ="$REPO"; PROJ="$(realpath "$PROJ")"
OUT="${OUT:-$REPO/ai/prep/evidence}"; mkdir -p "$OUT"
command -v jq >/dev/null 2>&1 || { echo "jq is required" >&2; exit 69; }
TS="$(date -u +%Y%m%dT%H%M%SZ)"; RES="$OUT/agent-setup-check-$TS.txt"
CL="$H/.claude"; CX="$H/.codex"; AKS="$H/.config/ak-setup"; SRC="$REPO/tooling/claude/global"
PWHOME="$(realpath "$(getent passwd "$(id -u)" | cut -d: -f6)")"; USERNAME_="$(id -un)"
REAL_HOME=0; [[ "$H" == "$PWHOME" ]] && REAL_HOME=1
fails=0
san() { # sanitize for repository evidence
  sed -e "s#$PROJ#<project>#g" -e "s#$REPO#<repo>#g" -e "s#$H#~#g" -e "s#$PWHOME#~#g" \
      -e "s#/tmp/[^[:space:]:;,)]*#<tmp>#g" -e "s#\b$USERNAME_\b#<user>#g"
}
{
  echo "# check-agent-setup $TS"
  echo "# home=$( (( REAL_HOME )) && echo '~ (real home)' || echo '<test home>') project=<project> repo_head=$(git -C "$REPO" rev-parse --short HEAD 2>/dev/null || echo none)"
  echo "# claude=$(claude --version 2>/dev/null | head -1 || echo none) codex=$(codex --version 2>/dev/null | head -1 || echo none)"
} > "$RES"
r() { # r <id> <status> <detail>
  printf '%-6s %-8s %s\n' "$1" "$2" "$3" | san | tee -a "$RES"
  [[ "$2" == FAIL ]] && fails=$((fails+1))
  return 0
}
opaque() { printf '%s' "$1" | sha256sum | cut -c1-8; }
SCOPES=("$CL/settings.json" "$CL/settings.local.json" "$PROJ/.claude/settings.json" "$PROJ/.claude/settings.local.json")

# AC-01 — no base-URL / model remap: names only, static reads of settings scopes, Desktop config, rc files,
# environment.d and .pam_environment; systemd user env for the real home. No startup file is executed (R-18).
remap_re='ANTHROPIC_BASE_URL|ANTHROPIC_DEFAULT_[A-Z0-9_]*_MODEL|ANTHROPIC_MODEL|ANTHROPIC_SMALL_FAST_MODEL'
hits=()
for f in "${SCOPES[@]}" "$H"/.config/Claude/*.json "$H"/.bashrc "$H"/.bash_profile "$H"/.bash_login "$H"/.profile "$H"/.zshrc "$H"/.zshenv "$H"/.zprofile "$H"/.zlogin \
         "$H"/.config/environment.d/*.conf "$H"/.pam_environment; do
  [[ -f "$f" ]] || continue
  while IFS= read -r n; do [[ -n "$n" ]] && hits+=("${f/#"$H"/\~}:$n"); done < <(grep -ohE "$remap_re" "$f" 2>/dev/null | sort -u)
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
  [[ -f "$f" ]] || continue; seen=$((seen+1))
  v="$(jq 'has("agent")' "$f" 2>/dev/null || echo parse-error)"
  [[ "$v" == false ]] || bad+=("${f/#"$H"/\~}=$v")
done
if (( ${#bad[@]} )); then r AC-02 FAIL "agent key present or unparseable: ${bad[*]}"
else r AC-02 PASS "has(\"agent\") is false in $seen settings file(s)"; fi

# AC-03 — plugins and MCP servers equal the canonical policy (R-11, R-19).
LOCK="$SRC/plugins.lock.json"
d3=(); p3=()
[[ ! -f "$AKS/plugins.lock.json" ]] || cmp -s "$AKS/plugins.lock.json" "$LOCK" || d3+=("installed plugins.lock.json differs from the repository")
want_pl="$(jq -r '.user | to_entries[] | select(.value.status == "PINNED") | .key' "$LOCK" | LC_ALL=C sort)"
have_pl="$(jq -r '(.enabledPlugins // {}) | to_entries[] | select(.value==true) | .key' "$CL/settings.json" 2>/dev/null | LC_ALL=C sort)"
[[ "$want_pl" == "$have_pl" ]] || d3+=("user enabledPlugins=[$(echo $have_pl)] expected PINNED [$(echo $want_pl)]")
pproj="$(jq -r '(.enabledPlugins // {}) | to_entries[] | select(.value==true) | .key' "$PROJ/.claude/settings.json" "$PROJ/.claude/settings.local.json" 2>/dev/null | LC_ALL=C sort -u)"
for p in $pproj; do
  st="$(jq -r --arg p "$p" '(.project[$p] // .user[$p] // {}).status // "unlisted"' "$LOCK")"
  [[ "$st" == PINNED ]] || d3+=("project plugin $p enabled but $st")
done
IP="$CL/plugins/installed_plugins.json"
while IFS=$'\t' read -r scope name sha st; do
  if [[ "$st" != PINNED ]]; then p3+=("$name:$st(disabled)"); continue; fi
  got="$(jq -r --arg n "$name" '.plugins[$n][0].gitCommitSha // empty' "$IP" 2>/dev/null)"
  [[ -z "$got" ]] && { p3+=("$name:not-installed"); continue; }
  [[ "$got" == "$sha" ]] || d3+=("$scope $name sha $got != $sha")
done < <(jq -r '(.user | to_entries[] | ["user", .key, .value.sha, (.value.status // "")]), (.project | to_entries[] | ["project", .key, .value.sha, (.value.status // "")]) | @tsv' "$LOCK")
# Context7: complete normalized definition (command, transport, argv, env).
jq -e --slurpfile w "$SRC/mcp.user.json" '(.mcpServers // {}) | keys == ($w[0].mcpServers | keys)' "$H/.claude.json" >/dev/null 2>&1 \
  || d3+=("~/.claude.json mcpServers names differ from mcp.user.json")
for s in $(jq -r '.mcpServers | keys[]' "$SRC/mcp.user.json"); do
  jq -e --arg s "$s" --slurpfile w "$SRC/mcp.user.json" '(.mcpServers[$s] | tojson) == ($w[0].mcpServers[$s] | tojson)' "$H/.claude.json" >/dev/null 2>&1 \
    || d3+=("~/.claude.json server $s differs from mcp.user.json (command, type, args or env)")
done
npm_=0; ids=()
while IFS= read -r k; do [[ -n "$k" ]] && { npm_=$((npm_+1)); ids+=("$(opaque "$k")"); }; done \
  < <(jq -r '(.projects // {}) | to_entries[] | select((.value.mcpServers // {}) | length > 0) | .key' "$H/.claude.json" 2>/dev/null)
(( npm_ == 0 )) || d3+=("~/.claude.json: $npm_ project(s) with local mcpServers (opaque ids: ${ids[*]})")
if [[ -f "$PROJ/.mcp.json" ]]; then
  if ! jq empty "$PROJ/.mcp.json" 2>/dev/null; then d3+=(".mcp.json unparseable")
  else
    jq -e --slurpfile l "$LOCK" '((.mcpServers // {}) | keys) == ($l[0].projectMcp | sort)' "$PROJ/.mcp.json" >/dev/null || d3+=(".mcp.json servers differ from plugins.lock.json projectMcp")
    unp="$(jq -r '(.mcpServers // {}) | to_entries[] | select(([.value.args[]? | select(test("@[0-9]+\\.[0-9]+\\.[0-9]+$"))] | length) == 0 or ([.value.args[]? | select(test("@latest"))] | length) > 0) | .key' "$PROJ/.mcp.json")"
    [[ -z "$unp" ]] || d3+=(".mcp.json servers without an exact version pin: $(echo $unp)")
  fi
fi
plist="not run (target home is not the passwd home)"
if (( REAL_HOME )); then
  if ! command -v claude >/dev/null 2>&1; then d3+=("claude CLI not found for 'claude plugin list'")
  elif ! pl_out="$(timeout 60 claude plugin list 2>&1)"; then d3+=("'claude plugin list' failed")
  else
    plist="checked"
    extra="$(printf '%s\n' "$pl_out" | grep -oE '[A-Za-z0-9._-]+@[A-Za-z0-9._-]+' | LC_ALL=C sort -u | grep -vxF -f <(printf '%s\n' $want_pl __none__) || true)"
    [[ -z "$extra" ]] || d3+=("claude plugin list has unlisted: $(echo $extra)")
  fi
fi
if (( ${#d3[@]} )); then r AC-03 FAIL "${d3[*]}"
else r AC-03 PASS "enabled plugins = PINNED entries; MCP definitions equal the canonical files; no per-project MCP; claude plugin list: $plist; not enabled: ${p3[*]:-none}"; fi

# AC-04 — output style.
os="$(jq -r '.outputStyle // empty' "$CL/settings.json" 2>/dev/null)"
if [[ "$os" == ak-report && -f "$CL/output-styles/ak-report.md" ]]; then r AC-04 PASS "outputStyle=ak-report, style file present"
else r AC-04 FAIL "outputStyle='${os}', style file $( [[ -f "$CL/output-styles/ak-report.md" ]] && echo present || echo missing)"; fi

# AC-05 — sandbox: readiness fails when isolation is unavailable (R-13).
sb="$(jq -c '{enabled: .sandbox.enabled, failIfUnavailable: .sandbox.failIfUnavailable, allowUnsandboxedCommands: .sandbox.allowUnsandboxedCommands, domains: (.sandbox.network.allowedDomains // [] | length)}' "$CL/settings.json" 2>/dev/null)"
probe=FAILED; command -v bwrap >/dev/null 2>&1 && bwrap --ro-bind / / --dev /dev --unshare-all true >/dev/null 2>&1 && probe=OK
if [[ "$(jq -r '.sandbox.enabled' "$CL/settings.json" 2>/dev/null)" != true ]]; then r AC-05 FAIL "sandbox not enabled: $sb"
elif [[ "$(jq -r '.sandbox.allowUnsandboxedCommands' "$CL/settings.json" 2>/dev/null)" != false ]]; then r AC-05 FAIL "sandbox.allowUnsandboxedCommands is not false: $sb"
elif [[ "$probe" != OK ]]; then r AC-05 FAIL "bwrap probe failed: isolation unavailable ($sb)"
elif [[ "$(jq -r '.sandbox.failIfUnavailable' "$CL/settings.json")" == true ]]; then r AC-05 MANUAL "hardened: $sb; bwrap OK. Live check: write outside the workspace and fetch a non-allowlisted domain; both must be blocked"
else r AC-05 MANUAL "config $sb; bwrap OK. Live check (write outside workspace, non-allowlisted fetch, both blocked), then re-run the installer with --sandbox-hardened"; fi

# AC-06 — guards (R-18, R-20): installed copies equal the repository; repository copies are executed; exact hook
# registration; requested project tests must exist and pass.
g6=()
for pair in "hooks/guard-bash.sh" "hooks/tests/test-guard.sh"; do
  [[ -f "$CL/$pair" ]] || { g6+=("FAIL missing ~/.claude/$pair"); continue; }
  cmp -s "$CL/$pair" "$SRC/$pair" || g6+=("FAIL ~/.claude/$pair differs from the repository copy")
done
gout="$("$SRC/hooks/tests/test-guard.sh" "$SRC/hooks/guard-bash.sh" 2>&1)"; grc=$?; gout="${gout##*$'\n'}"
(( grc == 0 )) && g6+=("repository guard: $gout") || g6+=("FAIL repository guard: $gout")
if jq -e '[.hooks.PreToolUse[]? | select(.matcher == "Bash") | .hooks[]? | select(.type == "command" and .command == "\"$HOME/.claude/hooks/guard-bash.sh\"")] | length == 1' "$CL/settings.json" >/dev/null 2>&1; then
  g6+=("registered exactly once in hooks.PreToolUse[matcher=Bash]")
else g6+=("FAIL guard not registered exactly as \"\$HOME/.claude/hooks/guard-bash.sh\" under hooks.PreToolUse[matcher=Bash]"); fi
if (( RUN_PROJ_TESTS )); then
  if [[ -x "$PROJ/.claude/hooks/tests/test-hooks.sh" ]]; then
    pout="$("$PROJ/.claude/hooks/tests/test-hooks.sh" 2>&1)"; prc=$?; pout="${pout##*$'\n'}"
    (( prc == 0 )) && g6+=("project hooks: $pout") || g6+=("FAIL project hooks: $pout")
  else g6+=("FAIL project hook tests requested but missing or not executable"); fi
fi
detail6="$(IFS=';'; echo "${g6[*]}")"
if [[ "$detail6" == *FAIL* ]]; then r AC-06 FAIL "$detail6"
elif (( RUN_PROJ_TESTS )); then r AC-06 PASS "$detail6"
else r AC-06 PENDING "$detail6; project hook tests not run (pass --run-project-hook-tests)"; fi

# AC-07 — Codex: installed profiles and rules equal the repository; no MCP anywhere; repository rules decide as
# expected (executed from the repository, R-18); project trusted; models present in the models cache.
d7=(); p7=()
for f in ak-review.config.toml ak-task.config.toml research.config.toml AGENTS.md rules/ak-protected.rules; do
  if [[ ! -f "$CX/$f" ]]; then d7+=("missing $f"); elif ! cmp -s "$CX/$f" "$REPO/tooling/codex/$f"; then d7+=("$f differs from the repository"); fi
done
[[ -f "$CX/config.toml" ]] || d7+=("missing config.toml")
for f in "$CX"/config.toml "$CX"/*.config.toml; do
  [[ -f "$f" ]] || continue
  if command -v python3 >/dev/null 2>&1 && python3 -c 'import tomllib' 2>/dev/null; then
    python3 -c 'import sys,tomllib; d=tomllib.load(open(sys.argv[1],"rb")); sys.exit(1 if d.get("mcp_servers") else 0)' "$f" 2>/dev/null \
      || d7+=("${f##*/} defines mcp_servers or does not parse")
  elif grep -qE '^[[:space:]]*(\[+[[:space:]]*)?"?mcp_servers' "$f"; then d7+=("${f##*/} defines mcp_servers"); fi
done
if command -v codex >/dev/null 2>&1; then
  dec="$(codex execpolicy check --rules "$REPO/tooling/codex/rules/ak-protected.rules" -- git push origin main 2>/dev/null | jq -r '.decision // "none"' 2>/dev/null)"
  [[ "$dec" == forbidden ]] || d7+=("rules: 'git push origin main' decision=$dec, expected forbidden")
fi
PR="$PROJ/.codex/rules/ak-project.rules"
if [[ ! -f "$PR" ]]; then d7+=("project rules missing: .codex/rules/ak-project.rules")
elif command -v codex >/dev/null 2>&1; then
  dec="$(codex execpolicy check --rules "$PR" -- pnpm ak "appr""ove" X 2>/dev/null | jq -r '.decision // "none"' 2>/dev/null)"
  [[ "$dec" == forbidden ]] || d7+=("project rules: gate approval decision=$dec, expected forbidden")
fi
if [[ -f "$CX/config.toml" ]] && command -v python3 >/dev/null 2>&1; then
  python3 -c 'import sys,tomllib; d=tomllib.load(open(sys.argv[1],"rb")); sys.exit(0 if d.get("projects",{}).get(sys.argv[2],{}).get("trust_level")=="trusted" else 1)' "$CX/config.toml" "$PROJ" 2>/dev/null \
    || d7+=("project is not trusted in ~/.codex/config.toml (project rules would not load)")
fi
for f in config.toml ak-review.config.toml ak-task.config.toml research.config.toml; do
  [[ -f "$CX/$f" ]] || continue
  m="$(grep -E '^[[:space:]]*model[[:space:]]*=' "$CX/$f" | head -1 | sed -E 's/.*=[[:space:]]*"([^"]*)".*/\1/')"
  if [[ -z "$m" || "$m" == SET-AFTER* ]]; then p7+=("$f:model-not-set"); continue; fi
  if [[ -f "$CX/models_cache.json" ]]; then
    jq -e --arg m "$m" '[.models[]?.slug] | index($m)' "$CX/models_cache.json" >/dev/null 2>&1 || d7+=("$f model $m not in models cache")
  else p7+=("$f:no-models-cache"); fi
done
p7+=("adapter selftest (tooling/agents/selftest/run-selftest.sh 5/5 + isolation) is MANUAL after codex login")
if (( ${#d7[@]} )); then r AC-07 FAIL "${d7[*]}"
else r AC-07 PENDING "files equal the repository, no MCP, rules decide as expected; open: ${p7[*]}"; fi

# AC-08 — integrity of installed files (settings.json and other owner-edited files are excluded and checked by key).
MAN="$AKS/manifest.sha256"
if [[ -f "$MAN" && ! -s "$MAN" ]]; then r AC-08 FAIL "manifest is empty"
elif [[ -f "$MAN" ]]; then
  bad8="$(sha256sum -c --quiet "$MAN" 2>&1 | grep -v '^sha256sum: WARNING' || true)"
  n8=$(wc -l < "$MAN")
  if [[ -z "$bad8" ]]; then r AC-08 PASS "sha256sum -c manifest: $n8/$n8 OK"
  else r AC-08 FAIL "manifest mismatch: $(echo "$bad8" | tr '\n' ' ')"; fi
else r AC-08 FAIL "manifest missing"; fi

# AC-09 — Desktop parity: needs a Desktop Code tab session.
r AC-09 MANUAL "from a Desktop Code tab in AK-Core run this script (or the AC-02..AC-04 probes) and compare with this file"

echo "# result: fails=$fails file=${RES#"$REPO"/}" | san | tee -a "$RES"
(( fails == 0 ))
