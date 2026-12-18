#!/usr/bin/env bash
# check-agent-setup.sh — scripted probes for the agent-setup acceptance checks AC-01..AC-09
# (ai/prep/setup-redesign/DESIGN.md section 7). Read-only for the checked home; writes one result file.
# Usage: tooling/validators/check-agent-setup.sh [--home <dir>] [--project <repo>] [--run-project-hook-tests]
#            [--with-codex | --claude-only] [out-dir]
#   Expected Codex coverage comes from the flag, else from ~/.config/ak-setup/install-state, never from the manifest
#   under inspection (Codex review R-60).
#   out-dir defaults to ai/prep/evidence/ (in the repository). Result file: agent-setup-check-<UTC>.txt
# Statuses: PASS, FAIL, PENDING (a recorded prerequisite is still open), MANUAL (needs a live session; the line says
# how). Exit 1 if any FAIL, else 0.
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
OUT="${OUT:-$REPO/ai/prep/evidence}"; mkdir -p "$OUT"
command -v jq >/dev/null 2>&1 || { echo "jq is required" >&2; exit 69; }
TS="$(date -u +%Y%m%dT%H%M%SZ)"; RES="$OUT/agent-setup-check-$TS.txt"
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
safev() { if [[ "$1" =~ ^[A-Za-z0-9@._:/+-]{1,80}$ ]]; then printf '%s' "$1"; else printf '<opaque:%s>' "$(opaque "$1")"; fi; }
{
  echo "# check-agent-setup $TS"
  echo "# home=$( (( REAL_HOME )) && echo '~ (real home)' || echo '<test home>') project=$( [[ "$PROJ" == "$REPO" ]] && echo '<repo>' || echo '<other project>') repo_head=$(git -C "$REPO" rev-parse --short HEAD 2>/dev/null || echo none)"
  echo "# claude=$(safev "$(claude --version 2>/dev/null | head -1 || echo none)") codex=$(safev "$(codex --version 2>/dev/null | head -1 || echo none)")"
} > "$RES"
r() { # r <id> <status> <detail>
  printf '%-6s %-8s %s\n' "$1" "$2" "$3" | san | tee -a "$RES"
  [[ "$2" == FAIL ]] && fails=$((fails+1))
  return 0
}
SCOPES=("$CL/settings.json" "$CL/settings.local.json" "$PROJ/.claude/settings.json" "$PROJ/.claude/settings.local.json")

# AC-01 — no base-URL / model remap: names only, static reads; no startup file is executed (R-18).
remap_re='ANTHROPIC_BASE_URL|ANTHROPIC_DEFAULT_[A-Z0-9_]*_MODEL|ANTHROPIC_MODEL|ANTHROPIC_SMALL_FAST_MODEL'
hits=()
for f in "${SCOPES[@]}" "$H"/.config/Claude/*.json "$H"/.bashrc "$H"/.bash_profile "$H"/.bash_login "$H"/.profile "$H"/.zshrc "$H"/.zshenv "$H"/.zprofile "$H"/.zlogin \
         "$H"/.config/environment.d/*.conf "$H"/.pam_environment; do
  [[ -f "$f" ]] || continue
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
  [[ -f "$f" ]] || continue; seen=$((seen+1))
  v="$(jq 'has("agent")' "$f" 2>/dev/null || echo parse-error)"
  [[ "$v" == false ]] || bad+=("$(opaque "$f")=$v")
done
if (( ${#bad[@]} )); then r AC-02 FAIL "agent key present or unparseable in ${#bad[@]} file(s): ${bad[*]}"
else r AC-02 PASS "has(\"agent\") is false in $seen settings file(s)"; fi

# AC-03 — plugins and MCP servers equal the canonical policy (R-11, R-19, R-44, R-45).
LOCK="$SRC/plugins.lock.json"; IP="$CL/plugins/installed_plugins.json"
d3=(); p3=()
[[ ! -f "$AKS/plugins.lock.json" ]] || cmp -s "$AKS/plugins.lock.json" "$LOCK" || d3+=("installed plugins.lock.json differs from the repository")
want_user="$(jq -r '.user | to_entries[] | select(.value.status == "PINNED") | .key' "$LOCK" | sort)"
have_user="$(jq -r '(.enabledPlugins // {}) | to_entries[] | select(.value==true) | .key' "$CL/settings.json" 2>/dev/null | sort)"
[[ "$want_user" == "$have_user" ]] || d3+=("user enabledPlugins differ from the PINNED user entries ($(printf '%s' "$have_user" | grep -c . || true) enabled)")
have_proj="$(jq -r '(.enabledPlugins // {}) | to_entries[] | select(.value==true) | .key' "$PROJ/.claude/settings.json" "$PROJ/.claude/settings.local.json" 2>/dev/null | sort -u)"
check_plugin() { # check_plugin <name> <scope>
  local name="$1" scope="$2" st sha got n
  st="$(jq -r --arg p "$name" --arg s "$scope" '.[$s][$p].status // "unlisted"' "$LOCK")"
  sha="$(jq -r --arg p "$name" --arg s "$scope" '.[$s][$p].sha // ""' "$LOCK")"
  [[ "$st" == PINNED && "$sha" =~ ^[0-9a-f]{40}$ ]] || { d3+=("$scope plugin $(safev "$name") enabled but $(safev "$st")"); return; }
  n="$(jq -r --arg p "$name" --arg s "$scope" --arg pp "$PROJ" '[(.plugins[$p] // [])[] | select(.scope == $s and ($s == "user" or .projectPath == $pp))] | length' "$IP" 2>/dev/null || echo 0)"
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
  elif ! pl_out="$(timeout 60 claude plugin list 2>&1)"; then d3+=("'claude plugin list' failed")
  else
    plist="checked"
    extra="$(printf '%s\n' "$pl_out" | grep -oE '[A-Za-z0-9._-]+@[A-Za-z0-9._-]+' | sort -u | grep -vxF -f <(printf '%s\n' $want_user $have_proj __none__) || true)"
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
lbl() { case "$1" in true|false) printf '%s' "$1";; null|"") printf 'unset';; *) printf 'invalid';; esac; }
d5=(); declare -A eff=()
for f in "${SCOPES[@]}"; do   # lowest to highest precedence: user, user-local, project, project-local
  [[ -f "$f" ]] || continue
  if ! jq -e 'type == "object"' "$f" >/dev/null 2>&1; then d5+=("a settings scope does not parse ($(opaque "$f"))"); continue; fi
  if ! jq -e '(.sandbox // {}) | type == "object"' "$f" >/dev/null 2>&1; then d5+=("sandbox is not an object in a settings scope ($(opaque "$f"))"); continue; fi
  for k in enabled allowUnsandboxedCommands failIfUnavailable; do
    v="$(jq -c --arg k "$k" '(.sandbox // {}) | if has($k) then .[$k] else null end' "$f")"; l="$(lbl "$v")"
    [[ "$l" == invalid ]] && d5+=("sandbox.$k has a non-boolean value in a settings scope ($(opaque "$f"))")
    [[ "$l" == true || "$l" == false ]] && eff[$k]="$l"
  done
  [[ "$(jq -c '(.sandbox // {}) | if has("enabled") then .enabled else null end' "$f")" == false ]] && d5+=("sandbox disabled in a settings scope ($(opaque "$f"))")
  [[ "$(jq -c '(.sandbox // {}) | if has("allowUnsandboxedCommands") then .allowUnsandboxedCommands else null end' "$f")" == true ]] && d5+=("allowUnsandboxedCommands=true in a settings scope ($(opaque "$f"))")
  wide="$(jq -r --slurpfile b "$SRC/settings.baseline.json" 'if ((.sandbox.network.allowedDomains // []) | type) != "array" then "invalid" else ((.sandbox.network.allowedDomains // []) - ($b[0].sandbox.network.allowedDomains // [])) | length end' "$f" 2>/dev/null || echo invalid)"
  [[ "$wide" == 0 ]] || d5+=("network allow list in a settings scope ($(opaque "$f")) has $wide entr(ies) outside the baseline")
done
[[ "${eff[enabled]:-unset}" == true ]] || d5+=("effective sandbox.enabled is ${eff[enabled]:-unset}")
[[ "${eff[allowUnsandboxedCommands]:-unset}" == false ]] || d5+=("effective allowUnsandboxedCommands is ${eff[allowUnsandboxedCommands]:-unset}")
probe=FAILED; command -v bwrap >/dev/null 2>&1 && bwrap --ro-bind / / --dev /dev --unshare-all true >/dev/null 2>&1 && probe=OK
sb="enabled=${eff[enabled]:-unset} allowUnsandboxedCommands=${eff[allowUnsandboxedCommands]:-unset} failIfUnavailable=${eff[failIfUnavailable]:-unset} domains=$(jq -r '(.sandbox.network.allowedDomains // []) | if type == "array" then length else "invalid" end' "$CL/settings.json" 2>/dev/null || echo invalid)"
if (( ${#d5[@]} )); then r AC-05 FAIL "${d5[*]}"
elif [[ "$probe" != OK ]]; then r AC-05 FAIL "bwrap probe failed: isolation unavailable ($sb)"
elif [[ "${eff[failIfUnavailable]:-unset}" == true ]]; then r AC-05 MANUAL "hardened (effective over all scopes): $sb; bwrap OK. Live check: write outside the workspace and fetch a non-allowlisted domain; both must be blocked"
else r AC-05 MANUAL "effective over all scopes: $sb; bwrap OK. Live check (write outside workspace, non-allowlisted fetch, both blocked), then re-run the installer with --sandbox-hardened"; fi

# AC-06 — guards (R-18, R-20, R-46, R-47).
g6=()
for pair in "hooks/guard-bash.sh" "hooks/tests/test-guard.sh"; do
  if [[ ! -f "$CL/$pair" || -L "$CL/$pair" ]]; then g6+=("FAIL missing ~/.claude/$pair"); continue; fi
  cmp -s "$CL/$pair" "$SRC/$pair" || g6+=("FAIL ~/.claude/$pair differs from the repository copy")
  [[ -x "$CL/$pair" ]] || g6+=("FAIL ~/.claude/$pair is not executable")
done
gout="$("$SRC/hooks/tests/test-guard.sh" "$SRC/hooks/guard-bash.sh" 2>&1)"; grc=$?; gout="${gout##*$'\n'}"
(( grc == 0 )) && g6+=("repository guard: $gout") || g6+=("FAIL repository guard: $gout")
if jq -e '[.hooks.PreToolUse[]? | select(.matcher == "Bash") | .hooks[]? | select(.type == "command" and .command == "\"$HOME/.claude/hooks/guard-bash.sh\"" and (.async // false) == false)] | length == 1' "$CL/settings.json" >/dev/null 2>&1; then
  g6+=("registered exactly once, synchronous, in hooks.PreToolUse[matcher=Bash]")
else g6+=("FAIL guard not registered exactly once and synchronously as \"\$HOME/.claude/hooks/guard-bash.sh\" under hooks.PreToolUse[matcher=Bash]"); fi
for f in "${SCOPES[@]}"; do
  [[ -f "$f" ]] || continue
  [[ "$(jq -r '.disableAllHooks // false' "$f" 2>/dev/null)" == false ]] || g6+=("FAIL hooks disabled (disableAllHooks) in a settings scope ($(opaque "$f"))")
done
if (( RUN_PROJ_TESTS )); then
  if [[ "$PROJ" != "$REPO" ]]; then g6+=("FAIL project hook tests run only for the validator's own repository (another project is inspection data)")
  elif ! git -C "$REPO" ls-files --error-unmatch .claude/hooks/tests/test-hooks.sh >/dev/null 2>&1; then g6+=("FAIL project hook tests requested but missing or not committed")
  elif ! git -C "$REPO" diff --quiet HEAD -- .claude/hooks; then g6+=("FAIL project hooks differ from the committed version; not executed")
  else
    pout="$("$REPO/.claude/hooks/tests/test-hooks.sh" 2>&1)"; prc=$?; pout="${pout##*$'\n'}"
    (( prc == 0 )) && g6+=("project hooks (committed): $pout") || g6+=("FAIL project hooks: $pout")
  fi
fi
detail6="$(IFS=';'; echo "${g6[*]}")"
if [[ "$detail6" == *FAIL* ]]; then r AC-06 FAIL "$detail6"
elif (( RUN_PROJ_TESTS )); then r AC-06 PASS "$detail6"
else r AC-06 PENDING "$detail6; project hook tests not run (pass --run-project-hook-tests)"; fi

# AC-07 — Codex (R-18, R-49).
d7=(); p7=()
for f in ak-review.config.toml ak-task.config.toml research.config.toml AGENTS.md rules/ak-protected.rules rules/tests/test-rules.sh; do
  if [[ ! -f "$CX/$f" ]]; then d7+=("missing $f"); elif ! cmp -s "$CX/$f" "$REPO/tooling/codex/$f"; then d7+=("$f differs from the repository"); fi
done
if [[ ! -f "$CX/config.toml" ]]; then d7+=("missing config.toml")
elif ! command -v python3 >/dev/null 2>&1 || ! python3 -c 'import tomllib' 2>/dev/null; then d7+=("python3 with tomllib is required to check config.toml")
else
  # R-63: every failure of the check (parse, unexpected types, crash) is a FAIL with a fixed message; no traceback.
  sec="$(python3 -I - "$CX/config.toml" "$REPO/tooling/codex/config.toml" "$PROJ" 2>/dev/null <<'PY'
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
  [[ -f "$f" ]] || continue
  python3 -I -c 'import sys,tomllib; d=tomllib.load(open(sys.argv[1],"rb")); sys.exit(1 if "mcp_servers" in d else 0)' "$f" 2>/dev/null \
    || d7+=("$(safev "${f##*/}") defines mcp_servers or does not parse")
done
if command -v codex >/dev/null 2>&1; then
  dec="$(codex execpolicy check --rules "$REPO/tooling/codex/rules/ak-protected.rules" -- git push origin main 2>/dev/null | jq -r '.decision // "none"' 2>/dev/null)"
  [[ "$dec" == forbidden ]] || d7+=("rules: 'git push origin main' decision=$(safev "$dec"), expected forbidden")
  rules_note="rule probes executed"
else p7+=("rule probes NOT RUN (codex CLI missing)"); rules_note="rule probes not run"; fi
PR="$PROJ/.codex/rules/ak-project.rules"
if [[ ! -f "$PR" ]]; then d7+=("project rules missing: .codex/rules/ak-project.rules")
elif command -v codex >/dev/null 2>&1; then
  dec="$(codex execpolicy check --rules "$PR" -- pnpm ak "appr""ove" X 2>/dev/null | jq -r '.decision // "none"' 2>/dev/null)"
  [[ "$dec" == forbidden ]] || d7+=("project rules: gate approval decision=$(safev "$dec"), expected forbidden")
fi
for f in config.toml ak-review.config.toml ak-task.config.toml research.config.toml; do
  [[ -f "$CX/$f" ]] || continue
  m="$(grep -E '^[[:space:]]*model[[:space:]]*=' "$CX/$f" | head -1 | sed -E 's/.*=[[:space:]]*"([^"]*)".*/\1/')"
  if [[ -z "$m" || "$m" == SET-AFTER* ]]; then p7+=("$f:model-not-set"); continue; fi
  if [[ -f "$CX/models_cache.json" ]]; then
    jq -e --arg m "$m" '[.models[]?.slug] | index($m)' "$CX/models_cache.json" >/dev/null 2>&1 || d7+=("$f model $(safev "$m") not in models cache")
  else p7+=("$f:no-models-cache"); fi
done
p7+=("adapter isolation selftest (tooling/agents/selftest/run-selftest.sh 5/5 + isolation) is required before readiness; MANUAL after codex login")
if (( ${#d7[@]} )); then r AC-07 FAIL "${d7[*]}"
else r AC-07 PENDING "files equal the repository, base security keys match, no MCP; $rules_note; open: ${p7[*]}"; fi

# AC-08 — integrity (R-48, R-60, R-61): the expected file set comes from the inventory and the install mode (flag or
# install state, never the manifest itself); the manifest must hold exactly those records, well formed and inside the
# home; nothing named by the manifest is opened. Each expected path is checked to be a regular file with no symlink
# component and hashed here; hashes must equal the manifest and, where derivable, the repository bytes.
MAN="$AKS/manifest.sha256"; STATE="$AKS/install-state"
d8=()
if [[ -n "$CODEX_FLAG" ]]; then codexmode="$CODEX_FLAG"; state_note="flag"
elif [[ -f "$STATE" && ! -L "$STATE" ]] && grep -qxE 'codex [01]' "$STATE"; then codexmode="$(sed -n 's/^codex //p' "$STATE")"; state_note="install state"
else codexmode=0; state_note="none"; d8+=("install state missing or invalid (pass --with-codex or --claude-only)"); fi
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
if [[ -L "$MAN" ]] || { [[ -e "$MAN" ]] && [[ ! -f "$MAN" ]]; }; then d8+=("manifest is not a regular file")
elif [[ ! -f "$MAN" ]]; then d8+=("manifest missing")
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
      codex) (( codexmode )) && echo "$H/$dest";;
    esac
  done < "$INV" | sort > "${RES}.want"
  cut -c67- "$MAN" | sort > "${RES}.have"
  if ! diff -q "${RES}.want" "${RES}.have" >/dev/null; then
    d8+=("manifest membership differs from the inventory for codex=$codexmode ($(comm -23 "${RES}.want" "${RES}.have" | grep -c . || true) missing, $(comm -13 "${RES}.want" "${RES}.have" | grep -c . || true) extra)"); ok_records=0
  fi
  if (( ok_records )); then   # R-61: only the independently enumerated, contained regular files are opened
    nbad=0; miss=0
    while IFS= read -r pth; do
      if ! safe_file "$pth"; then miss=$((miss+1)); continue; fi
      have="$(awk -v p="$pth" 'substr($0,67) == p {print substr($0,1,64)}' "$MAN")"
      [[ "$(sha256sum < "$pth" | cut -d' ' -f1)" == "$have" ]] || nbad=$((nbad+1))
    done < "${RES}.want"
    (( miss == 0 )) || d8+=("$miss expected file(s) missing, not regular or behind a symlink")
    (( nbad == 0 )) || d8+=("$nbad installed file(s) differ from the manifest")
  else d8+=("installed files not hashed (manifest rejected)"); fi
  rm -f "${RES}.want" "${RES}.have"
  while IFS=$'\t' read -r kind _mode dest srcrel; do
    [[ "$kind" == copy || ( "$kind" == codex && "$codexmode" == 1 ) ]] || continue
    want="$(sha256sum < "$REPO/$srcrel" | cut -d' ' -f1)"
    have="$(awk -v p="$H/$dest" 'substr($0,67) == p {print substr($0,1,64)}' "$MAN")"
    [[ "$want" == "$have" ]] || d8+=("manifest hash of $(safev "$dest") differs from the repository")
  done < <(grep -v '^#' "$INV")
  kx="$(sed 's/^TEST_SEAM=1$/TEST_SEAM=0/' "$SRC/bin/keyring-exec.sh" | sha256sum | cut -d' ' -f1)"
  grep -qxF -- "$kx  $H/.config/ak-setup/bin/keyring-exec.sh" "$MAN" || d8+=("manifest hash of keyring-exec.sh differs from the repository-derived copy")
fi
if (( ${#d8[@]} )); then r AC-08 FAIL "${d8[*]}"
else r AC-08 PASS "manifest: $(wc -l < "$MAN") files = inventory (codex=$codexmode from $state_note); installed files hashed: OK; hashes equal the repository-derived bytes"; fi

# AC-09 — Desktop parity: needs a Desktop Code tab session.
r AC-09 MANUAL "from a Desktop Code tab in AK-Core run this script (or the AC-02..AC-04 probes) and compare with this file"

echo "# result: fails=$fails file=${RES#"$REPO"/}" | san | tee -a "$RES"
# The sanitizer must have removed every identifying path; otherwise the evidence file is withdrawn (R-32).
if grep -qF -- "$PWHOME" "$RES" || { [[ "$H" != "$PWHOME" ]] && grep -qF -- "$H" "$RES"; }; then
  mv -f "$RES" "$RES.withdrawn"; echo "sanitizer failure: result withdrawn to an unlisted file; do not commit it" >&2; exit 2
fi
(( fails == 0 ))
