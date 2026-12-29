#!/usr/bin/env bash
# Shared helpers for AK-Core Claude Code hooks. Hook input arrives as JSON on stdin.
# Exit 0 = allow / continue; exit 2 = block, stderr is shown to Claude.
set -uo pipefail
ak_input="$(cat)"
ak_hint=''  # what a guard adds to its answer
ak_block() { printf 'AK-Core guard: %s%s\n' "$1" "$ak_hint" >&2; exit 2; }
# Guards must fail closed: without jq they cannot read the tool input (review R-04).
ak_require_jq() { command -v jq >/dev/null 2>&1 || ak_block "jq is required by AK-Core guard hooks; install jq"; }
ak_field() { printf '%s' "$ak_input" | jq -r "$1 // empty" 2>/dev/null; }
ak_root() { printf '%s' "${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null || pwd)}"; }

# The rules of protected-paths.conf, read once: ak_rules, all of them joined into one, and the plain text that each one
# begins with, up to its first sign that stands for something else, such as `[` or `$`.
ak_rules=(); ak_plain=(); ak_joined=''
ak_load_rules() {
  local conf re plain
  (( ${#ak_rules[@]} )) && return 0
  conf="$(dirname "${BASH_SOURCE[0]}")/protected-paths.conf"
  [[ -r "$conf" ]] || ak_block "protected-paths.conf is missing"
  while IFS= read -r re || [[ -n "$re" ]]; do
    [[ -z "$re" || "$re" == \#* ]] && continue
    plain="${re#^}"; plain="${plain#'(^|/)'}"; plain="${plain//\\./.}"; plain="${plain%%[\[\(\\\$*+?]*}"
    ak_rules+=("$re"); ak_plain+=("$plain"); ak_joined+="${ak_joined:+|}($re)"
  done < "$conf"
  (( ${#ak_rules[@]} )) || ak_block "protected-paths.conf holds no rule"
}

# Links, `..`, `.` and `//` are resolved before a path is matched (review R-03). `realpath` is asked once about each
# folder: a command can name hundreds of files. ak_resolve asks about many paths in one call.
declare -A ak_real=()
ak_split() { # path -> ak_key, what `realpath` is asked about, and ak_leaf, the name behind it
  local abs leaf
  case "$1" in /*) abs="$1";; *) abs="${ak_root_path:=$(ak_root)}/$1";; esac
  leaf="${abs##*/}"; ak_key="${abs%/*}"; ak_leaf="/$leaf"
  if [[ -z "$ak_key" || -z "$leaf" || "$leaf" == . || "$leaf" == .. || -L "$abs" ]]; then ak_key="$abs"; ak_leaf=''; fi
}
ak_resolve() {
  local path i keys=() real=()
  for path in "$@"; do
    ak_split "$path"
    if [[ -z "${ak_real["$ak_key"]:-}" ]]; then ak_real["$ak_key"]="$ak_key"; keys+=("$ak_key"); fi
  done
  (( ${#keys[@]} )) || return 0
  mapfile -d '' -t real < <(realpath -zm -- "${keys[@]}" 2>/dev/null)
  if (( ${#real[@]} != ${#keys[@]} )); then ak_block "a path of this command cannot be resolved"; fi
  for (( i = 0; i < ${#keys[@]}; i++ )); do ak_real["${keys[i]}"]="${real[i]}"; done
}

# Every name that a path is matched under: relative to the project root, absolute, and relative to each checkout or
# worktree that holds it. Fills ak_names; the first one is for messages.
ak_named=''
declare -A ak_tops=()  # folder -> the checkouts that hold it, one per line, looked up once
ak_find_tops() {
  local d="$1" up=''
  # The key ends with a slash, because the folder `/` is an empty text here and Bash takes no empty key.
  [[ -z "${ak_tops["$d/"]+x}" ]] || return 0
  if [[ "$d" == */* ]]; then ak_find_tops "${d%/*}"; up="${ak_tops["${d%/*}/"]}"; fi
  if [[ -n "$d" ]] && [[ -e "$d/.git" || "$d" == */.claude/worktrees/* && "${d##*/.claude/worktrees/}" != */* ]]; then up+="$d"$'\n'; fi
  ak_tops["$d/"]="$up"
}
ak_name_path() {
  local root abs d
  if [[ -n "$1" && "$1" == "$ak_named" ]]; then return 0; fi
  ak_named="$1"
  root="${ak_root_path:=$(ak_root)}"
  ak_resolve "$1"; ak_split "$1"
  abs="${ak_real["$ak_key"]}"
  if [[ -n "$ak_leaf" ]]; then abs="${abs%/}$ak_leaf"; fi
  case "$abs" in "$root"/*) ak_names=("${abs#"$root"/}" "$abs");; *) ak_names=("$abs" "$abs");; esac
  ak_find_tops "${abs%/*}"
  while IFS= read -r d; do [[ -z "$d" ]] || ak_names+=("${abs#"$d"/}"); done <<< "${ak_tops["${abs%/*}/"]}"
}

# True when a rule protects the path; ak_rule is that rule and ak_names[0] the path.
ak_protected() {
  local re name
  ak_load_rules
  ak_name_path "$1"
  # Example env files are documentation, never secrets.
  [[ "${ak_names[1]}" =~ (^|/)\.env(\.[A-Za-z0-9_-]+)*\.example$ ]] && return 1
  for name in "${ak_names[@]}"; do
    # Most paths fit no rule. Status 1 is a clear no; anything else is looked at rule by rule.
    [[ "$name" =~ $ak_joined ]]
    (( $? == 1 )) && continue
    for re in "${ak_rules[@]}"; do
      if [[ "$name" =~ $re ]]; then ak_rule="$re"; return 0; fi
    done
  done
  return 1
}

# True when the path is a folder that a protected path lies in, such as `.claude` or `governance`: whoever removes or
# replaces the folder removes the file. A whole checkout is no such folder: a throwaway clone may be deleted.
ak_holds_protected() {
  local i name
  ak_load_rules
  ak_name_path "$1"
  for (( i = 0; i < ${#ak_rules[@]}; i++ )); do
    for name in "${ak_names[@]}"; do
      if [[ "${ak_plain[i]}" == "$name"/* ]]; then ak_rule="${ak_rules[i]}"; return 0; fi
    done
  done
  return 1
}
