#!/usr/bin/env bash
# check-agent-setup.sh — scripted probes for the agent-setup acceptance checks AC-01..AC-09
# (ai/prep/setup-redesign/DESIGN.md section 7). Read-only for the checked home; writes one result file.
# Usage: tooling/validators/check-agent-setup.sh [--home <dir>] [--project <repo>] [--run-project-hook-tests] [out-dir]
#   out-dir defaults to ai/prep/evidence/ (in the repository). Result file: agent-setup-check-<UTC>.txt
# Statuses: PASS, FAIL, PENDING (a recorded prerequisite is still open, e.g. a sha placeholder or a model to set
# after login), MANUAL (needs a live session; the line says how). Exit 1 if any FAIL, else 0.
# Never prints secret values: environment and settings probes report variable NAMES only.
set -uo pipefail
H="$HOME"; PROJ=""; RUN_PROJ_TESTS=0; OUT=""
REPO="$(cd "$(dirname "$0")/../.." && pwd)"
while (( $# )); do
  case "$1" in
    --home) H="${2:?--home needs a directory}"; shift;;
    --project) PROJ="${2:?--project needs a directory}"; shift;;
    --run-project-hook-tests) RUN_PROJ_TESTS=1;;
    -h|--help) sed -n '2,8p' "$0"; exit 0;;
    -*) echo "unknown argument: $1" >&2; exit 64;;
    *) OUT="$1";;
  esac; shift
done
[[ -d "$H" ]] || { echo "home not found: $H" >&2; exit 64; }
H="$(realpath "$H")"; [[ -n "$PROJ" ]] || PROJ="$REPO"
OUT="${OUT:-$REPO/ai/prep/evidence}"; mkdir -p "$OUT"
command -v jq >/dev/null 2>&1 || { echo "jq is required" >&2; exit 69; }
TS="$(date -u +%Y%m%dT%H%M%SZ)"; RES="$OUT/agent-setup-check-$TS.txt"
CL="$H/.claude"; CX="$H/.codex"; AKS="$H/.config/ak-setup"
REAL_HOME=0; [[ "$H" == "$(realpath "$HOME")" ]] && REAL_HOME=1
fails=0
{
  echo "# check-agent-setup $TS"
  echo "# home=${H/#"$(realpath "$HOME")"/\~} project=$PROJ repo_head=$(git -C "$REPO" rev-parse --short HEAD 2>/dev/null || echo none)"
  echo "# claude=$(claude --version 2>/dev/null | head -1 || echo none) codex=$(codex --version 2>/dev/null | head -1 || echo none)"
} > "$RES"
r() { # r <id> <status> <detail>
  printf '%-6s %-8s %s\n' "$1" "$2" "$3" | tee -a "$RES"
  [[ "$2" == FAIL ]] && fails=$((fails+1))
  return 0
}
SCOPES=("$CL/settings.json" "$CL/settings.local.json" "$PROJ/.claude/settings.json" "$PROJ/.claude/settings.local.json")

# AC-01 — no base-URL / model remap: names only, in settings scopes, Desktop config, rc files and a fresh login shell.
remap_re='ANTHROPIC_BASE_URL|ANTHROPIC_DEFAULT_[A-Z0-9_]*_MODEL|ANTHROPIC_MODEL|ANTHROPIC_SMALL_FAST_MODEL'
hits=()
for f in "${SCOPES[@]}" "$H"/.config/Claude/*.json "$H"/.bashrc "$H"/.bash_profile "$H"/.bash_login "$H"/.profile "$H"/.zshrc "$H"/.zshenv "$H"/.zprofile "$H"/.zlogin \
         "$H"/.config/environment.d/*.conf "$H"/.pam_environment; do
  [[ -f "$f" ]] || continue
  while IFS= read -r n; do [[ -n "$n" ]] && hits+=("${f/#"$H"/\~}:$n"); done < <(grep -ohE "$remap_re" "$f" 2>/dev/null | sort -u)
done
# systemd user manager environment (names only); it belongs to the real session, so only for the real home.
sysd="not checked (target home is not \$HOME)"
if (( REAL_HOME )); then
  if command -v systemctl >/dev/null 2>&1 && sdn="$(timeout 10 systemctl --user show-environment 2>/dev/null | cut -d= -f1)"; then
    sysd="checked"
    while IFS= read -r n; do [[ -n "$n" ]] && hits+=("systemd-user-env:$n"); done < <(printf '%s\n' "$sdn" | grep -E "^($remap_re)$" | sort -u)
  else sysd="unavailable"; fi
fi
for sh in bash zsh; do
  command -v "$sh" >/dev/null 2>&1 || continue
  names="$(env -i HOME="$H" PATH=/usr/bin:/bin TERM=dumb timeout 20 "$sh" -lc 'env | cut -d= -f1' 2>/dev/null </dev/null | grep -E "^($remap_re)$" | sort -u)"
  while IFS= read -r n; do [[ -n "$n" ]] && hits+=("$sh-login-env:$n"); done <<< "$names"
done
if (( ${#hits[@]} )); then r AC-01 FAIL "remap variable names found: ${hits[*]}"
else r AC-01 PASS "no ANTHROPIC_BASE_URL / model-remap names in settings, Desktop config, rc files, environment.d, .pam_environment or login-shell env (bash, zsh); systemd user env: $sysd; /status provider check is MANUAL"; fi

# AC-02 — main agent is default: no "agent" key in any settings scope.
bad=(); seen=0
for f in "${SCOPES[@]}"; do
  [[ -f "$f" ]] || continue; seen=$((seen+1))
  v="$(jq 'has("agent")' "$f" 2>/dev/null || echo parse-error)"
  [[ "$v" == false ]] || bad+=("${f/#"$H"/\~}=$v")
done
if (( ${#bad[@]} )); then r AC-02 FAIL "agent key present or unparseable: ${bad[*]}"
else r AC-02 PASS "has(\"agent\") is false in $seen settings file(s)"; fi

# AC-03 — only listed plugins and MCP servers; installed plugin shas equal the recorded pins.
LOCK="$AKS/plugins.lock.json"; [[ -f "$LOCK" ]] || LOCK="$REPO/tooling/claude/global/plugins.lock.json"
want_pl="$(jq -r '.user | keys[]' "$LOCK" | LC_ALL=C sort)"
have_pl="$(jq -r '(.enabledPlugins // {}) | to_entries[] | select(.value==true) | .key' "$CL/settings.json" 2>/dev/null | LC_ALL=C sort)"
want_mcp="$(jq -r '.mcpServers | keys[]' "$REPO/tooling/claude/global/mcp.user.json" | LC_ALL=C sort)"
have_mcp="$(jq -r '(.mcpServers // {}) | keys[]' "$H/.claude.json" 2>/dev/null | LC_ALL=C sort)"
pin_ok="$(jq -r '.mcpServers.context7.args | join(" ")' "$H/.claude.json" 2>/dev/null)"
want_pin="$(jq -r '.mcpServers.context7.args | join(" ")' "$REPO/tooling/claude/global/mcp.user.json")"
d3=()
[[ "$want_pl" == "$have_pl" ]] || d3+=("enabledPlugins=[$(echo $have_pl)] expected [$(echo $want_pl)]")
[[ "$want_mcp" == "$have_mcp" ]] || d3+=("mcpServers=[$(echo $have_mcp)] expected [$(echo $want_mcp)]")
[[ "$pin_ok" == "$want_pin" ]] || d3+=("context7 args differ from mcp.user.json")
# Per-project MCP servers stored in ~/.claude.json (local scope) must be empty; project .mcp.json only lists the
# servers recorded in plugins.lock.json "projectMcp" (review m-09).
pmcp="$(jq -r '(.projects // {}) | to_entries[] | select((.value.mcpServers // {}) | length > 0) | "\(.key):\(.value.mcpServers | keys | join(","))"' "$H/.claude.json" 2>/dev/null)"
[[ -z "$pmcp" ]] || d3+=("~/.claude.json projects[*].mcpServers not empty: $(echo $pmcp | sed "s#$H#~#g")")
if [[ -f "$PROJ/.mcp.json" ]]; then
  if ! jq empty "$PROJ/.mcp.json" 2>/dev/null; then d3+=(".mcp.json unparseable")
  else
    extra_p="$(jq -r '(.mcpServers // {}) | keys[]' "$PROJ/.mcp.json" | LC_ALL=C sort | grep -vxF -f <(jq -r '.projectMcp[]? // empty' "$LOCK"; echo __none__) || true)"
    [[ -z "$extra_p" ]] || d3+=(".mcp.json has unlisted servers: $(echo $extra_p)")
  fi
fi
pending=(); IP="$CL/plugins/installed_plugins.json"
while IFS=$'\t' read -r name sha; do
  if [[ "$sha" == PENDING* ]]; then pending+=("$name:sha-not-recorded"); continue; fi
  got="$(jq -r --arg n "$name" '.plugins[$n][0].gitCommitSha // empty' "$IP" 2>/dev/null)"
  [[ -z "$got" ]] && { pending+=("$name:not-installed"); continue; }
  [[ "$got" == "$sha" ]] || d3+=("$name sha $got != $sha")
done < <(jq -r '.user | to_entries[] | [.key, .value.sha] | @tsv' "$LOCK")
plist="not run (target home is not \$HOME)"
if (( REAL_HOME )); then
  if ! command -v claude >/dev/null 2>&1; then d3+=("claude CLI not found for 'claude plugin list'")
  elif ! pl_out="$(timeout 60 claude plugin list 2>&1)"; then d3+=("'claude plugin list' failed")
  else
    plist="checked"
    extra="$(printf '%s\n' "$pl_out" | grep -oE '[A-Za-z0-9._-]+@[A-Za-z0-9._-]+' | LC_ALL=C sort -u | grep -vxF -f <(printf '%s\n' $want_pl) || true)"
    [[ -z "$extra" ]] || d3+=("claude plugin list has unlisted: $(echo $extra)")
  fi
fi
if (( ${#d3[@]} )); then r AC-03 FAIL "${d3[*]}"
elif (( ${#pending[@]} )); then r AC-03 PENDING "lists match (user, per-project, .mcp.json); claude plugin list: $plist; sha pins open: ${pending[*]}"
else r AC-03 PASS "plugins, MCP servers (user, per-project, .mcp.json) and plugin shas match the records; claude plugin list: $plist"; fi

# AC-04 — output style.
os="$(jq -r '.outputStyle // empty' "$CL/settings.json" 2>/dev/null)"
if [[ "$os" == ak-report && -f "$CL/output-styles/ak-report.md" ]]; then r AC-04 PASS "outputStyle=ak-report, style file present"
else r AC-04 FAIL "outputStyle='${os}', style file $( [[ -f "$CL/output-styles/ak-report.md" ]] && echo present || echo missing)"; fi

# AC-05 — sandbox: configuration and bwrap probe are scripted; the blocking behaviour needs a live session.
sb="$(jq -c '{enabled: .sandbox.enabled, failIfUnavailable: .sandbox.failIfUnavailable, allowUnsandboxedCommands: .sandbox.allowUnsandboxedCommands, domains: (.sandbox.network.allowedDomains // [] | length)}' "$CL/settings.json" 2>/dev/null)"
probe=FAILED; command -v bwrap >/dev/null 2>&1 && bwrap --ro-bind / / --dev /dev --unshare-all true >/dev/null 2>&1 && probe=OK
if [[ "$(jq -r '.sandbox.enabled' "$CL/settings.json" 2>/dev/null)" != true ]]; then r AC-05 FAIL "sandbox not enabled: $sb"
elif [[ "$(jq -r '.sandbox.allowUnsandboxedCommands' "$CL/settings.json" 2>/dev/null)" != false ]]; then r AC-05 FAIL "sandbox.allowUnsandboxedCommands is not false (unsandboxed retries allowed): $sb"
else r AC-05 MANUAL "config $sb; bwrap probe $probe. In a session: write outside the workspace and fetch a non-allowlisted domain; both must be blocked, then set failIfUnavailable=true"; fi

# AC-06 — guards: global guard self-test (installed copy); project hook tests on request.
G="$CL/hooks/guard-bash.sh"; T="$CL/hooks/tests/test-guard.sh"
if [[ -x "$G" && -x "$T" ]]; then
  gout="$("$T" "$G" 2>&1)"; grc=$?; gout="${gout##*$'\n'}"
  if (( grc == 0 )); then g6="global guard: $gout"; else g6="FAIL global guard: $gout"; fi
else g6="FAIL global guard or its self-test missing in $CL/hooks"; fi
# The guard only protects if settings.json registers it as a PreToolUse hook on the Bash matcher (review M-04).
if jq -e '[.hooks.PreToolUse[]? | select(.matcher == "Bash") | .hooks[]? | select(.type == "command" and (.command | test("/\\.claude/hooks/guard-bash\\.sh")))] | length >= 1' "$CL/settings.json" >/dev/null 2>&1; then
  g6+="; registered in settings.json hooks.PreToolUse[matcher=Bash]"
else g6="FAIL guard not registered in settings.json hooks.PreToolUse[matcher=Bash] (${g6})"; fi
if (( RUN_PROJ_TESTS )) && [[ -x "$PROJ/.claude/hooks/tests/test-hooks.sh" ]]; then
  pout="$("$PROJ/.claude/hooks/tests/test-hooks.sh" 2>&1)"; prc=$?; pout="${pout##*$'\n'}"
  (( prc == 0 )) && p6="project hooks: $pout" || p6="FAIL project hooks: $pout"
else p6="project hook tests not run (pass --run-project-hook-tests)"; fi
if [[ "$g6" == FAIL* || "$p6" == FAIL* ]]; then r AC-06 FAIL "$g6; $p6"
elif (( RUN_PROJ_TESTS )); then r AC-06 PASS "$g6; $p6"
else r AC-06 PENDING "$g6; $p6"; fi

# AC-07 — Codex: profiles and rules installed, no MCP in config, rules load; models present in the models cache.
d7=(); p7=()
for f in config.toml ak-review.config.toml ak-task.config.toml research.config.toml AGENTS.md rules/ak-protected.rules; do
  [[ -f "$CX/$f" ]] || d7+=("missing $f")
done
# Profiles layer on top of the base config, so the base and every profile must be free of mcp_servers, in any TOML
# spelling ([mcp_servers.x], dotted keys, inline tables). Parsed with tomllib; text fallback without python3 (m-10).
for f in "$CX"/config.toml "$CX"/*.config.toml; do
  [[ -f "$f" ]] || continue
  if command -v python3 >/dev/null 2>&1 && python3 -c 'import tomllib' 2>/dev/null; then
    python3 -c 'import sys,tomllib; d=tomllib.load(open(sys.argv[1],"rb")); sys.exit(1 if d.get("mcp_servers") else 0)' "$f" 2>/dev/null \
      || d7+=("${f##*/} defines mcp_servers or does not parse")
  elif grep -qE '^[[:space:]]*(\[+[[:space:]]*)?"?mcp_servers' "$f"; then d7+=("${f##*/} defines mcp_servers"); fi
done
if command -v codex >/dev/null 2>&1 && [[ -f "$CX/rules/ak-protected.rules" ]]; then
  dec="$(codex execpolicy check --rules "$CX/rules/ak-protected.rules" -- git push origin main 2>/dev/null | jq -r '.decision // "none"' 2>/dev/null)"
  [[ "$dec" == forbidden ]] || d7+=("rules: 'git push origin main' decision=$dec, expected forbidden")
fi
# Project layer (review m-11): <repo>/.codex/rules/ak-project.rules loads only when the repo is trusted.
PR="$PROJ/.codex/rules/ak-project.rules"
if [[ ! -f "$PR" ]]; then d7+=("project rules missing: .codex/rules/ak-project.rules")
elif command -v codex >/dev/null 2>&1; then
  dec="$(codex execpolicy check --rules "$PR" -- pnpm ak "appr""ove" X 2>/dev/null | jq -r '.decision // "none"' 2>/dev/null)"
  [[ "$dec" == forbidden ]] || d7+=("project rules: gate approval decision=$dec, expected forbidden")
fi
if [[ -f "$CX/config.toml" ]] && command -v python3 >/dev/null 2>&1; then
  python3 -c 'import sys,tomllib; d=tomllib.load(open(sys.argv[1],"rb")); sys.exit(0 if d.get("projects",{}).get(sys.argv[2],{}).get("trust_level")=="trusted" else 1)' "$CX/config.toml" "$PROJ" 2>/dev/null \
    || d7+=("project $PROJ is not trusted in ~/.codex/config.toml (project rules would not load)")
fi
for f in config.toml ak-review.config.toml ak-task.config.toml; do
  [[ -f "$CX/$f" ]] || continue
  m="$(grep -E '^[[:space:]]*model[[:space:]]*=' "$CX/$f" | head -1 | sed -E 's/.*=[[:space:]]*"([^"]*)".*/\1/')"
  if [[ -z "$m" || "$m" == SET-AFTER* ]]; then p7+=("$f:model-not-set"); continue; fi
  if [[ -f "$CX/models_cache.json" ]]; then
    jq -e --arg m "$m" '[.models[]?.slug] | index($m)' "$CX/models_cache.json" >/dev/null 2>&1 || d7+=("$f model $m not in models cache")
  else p7+=("$f:no-models-cache"); fi
done
p7+=("adapter selftest (tooling/agents/selftest/run-selftest.sh 5/5 + isolation) is MANUAL after codex login")
if (( ${#d7[@]} )); then r AC-07 FAIL "${d7[*]}"
else r AC-07 PENDING "files present, no MCP, rules load; open: ${p7[*]}"; fi

# AC-08 — integrity of installed files.
MAN="$AKS/manifest.sha256"
if [[ -f "$MAN" && ! -s "$MAN" ]]; then r AC-08 FAIL "manifest is empty: ${MAN/#"$H"/\~}"
elif [[ -f "$MAN" ]]; then
  bad8="$(sha256sum -c --quiet "$MAN" 2>&1 | grep -v '^sha256sum: WARNING' || true)"
  n8=$(wc -l < "$MAN")
  if [[ -z "$bad8" ]]; then r AC-08 PASS "sha256sum -c manifest: $n8/$n8 OK"
  else r AC-08 FAIL "manifest mismatch: $(echo "$bad8" | sed "s#$H#~#g" | tr '\n' ' ')"; fi
else r AC-08 FAIL "manifest missing: ${MAN/#"$H"/\~}"; fi

# AC-09 — Desktop parity: needs a Desktop Code tab session.
r AC-09 MANUAL "from a Desktop Code tab in AK-Core run this script (or the AC-02..AC-04 probes) and compare with this file"

echo "# result: fails=$fails file=${RES#"$REPO"/}" | tee -a "$RES"
(( fails == 0 ))
