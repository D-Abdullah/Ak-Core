#!/usr/bin/env bash
# PreToolUse(Bash): block destructive, secret-reading, unpinned-install and gate-approval commands.
# Source: AK-CORE.md 24.4; AK-PREP prompt PREP-01.4; reviews in ai/prep/reviews/ (PREP-01 review + re-review).
# Design: the command is split into segments (&&, ||, ;, |, &, newline, parentheses, backticks, $( ) and each
# segment is judged by its command word. `git push` is allowlisted to one safe form instead of denylisted, because
# denylisting push targets proved bypassable. Pattern checks are defense in depth, not a sandbox: a command can be
# written in a way they do not see. The server side stops a merge or a push only where branch protection is on.
# Project-only rules (gate approval, Codex adapters) are disabled in the global copy: the installer sets
# AK_GUARD_PROJECT_RULES default to 0 (D-13).
source "$(dirname "$0")/lib.sh"
ak_require_jq
printf '%s' "$ak_input" | jq -e . >/dev/null 2>&1 || ak_block "unparseable hook input"
cmd="$(ak_field '.tool_input.command')"
[[ -z "$cmd" ]] && exit 0
PROJECT_RULES="${AK_GUARD_PROJECT_RULES:-1}"

# Claude Code stops this script after the 10 seconds of the settings. `onFailure: "block"` beside it then refuses the
# command, but only since version 2.1.295; before that the command would run. So the script gives up earlier by itself.
started="${EPOCHSECONDS:-0}"
in_time() { (( ${EPOCHSECONDS:-0} - started < 7 )) || ak_block "this command takes too long to check; write a long file with the Write tool, and split other work into smaller commands"; }

c="$(printf '%s' "$cmd" | tr '\n' ' ')"
dequote() { tr -d "\"'\\\\"; }
cn="$(printf '%s' "$c" | dequote)"

# ---------- Whole-command rules ----------
# Credential stores and tokens (any spelling that names them).
cn_cred="$(printf '%s' "$cn" | sed -E 's/\.nvmrc([[:space:]/;|&)]|$)/\1/g')"  # only the exact .nvmrc is safe
printf '%s' "$cn_cred" | grep -Eq '\.cred|(^|[[:space:]/])\.cr[^[:space:]/]*|\.claude/\.[^[:space:]/]*\.json|auth\.json|\.codex/a[^/[:space:]]*|\.n[^/[:space:]]*rc|\.git-credentials|\.pgpass|\.docker/config|\.config/g[^/[:space:]]*/|/proc/[^[:space:]]*/env|(\.ssh|\.aws|\.gnupg|\.kube)(/|[[:space:]]|$)|id_(rsa|ed25519|ecdsa)' \
  && ak_block "credential stores and key files are never read"
# Piping anything into a shell interpreter (curl|sh, base64 -d|bash, ...).
printf '%s' "$cn" | grep -Eq '\|[[:space:]]*(sudo[[:space:]]+)?(/[^[:space:]]*/)?(ba|z|da|k|fi)?sh([[:space:]]|$)' \
  && ak_block "piping data into a shell is never allowed"

# .env files: strip commit messages and exclude/glob flag values first, then look for any spelling of a dot-env
# filename (globs and braces included). *.example files are documentation.
envscan="$(printf '%s' "$c" \
  | sed -E "s/(-m|--message)[[:space:]]*\"[^\"]*\"//g; s/(-m|--message)[[:space:]]*'[^']*'//g; s/--message=[^[:space:]]+//g" \
  | dequote \
  | sed -E 's/--(exclude|exclude-dir)(=|[[:space:]]+)[^[:space:]]+//g; s/--(glob|iglob)(=|[[:space:]]+)![^[:space:]]+//g; s/(^|[[:space:]])-g[[:space:]]+![^[:space:]]+//g; s/(^|[[:space:]])-g=?([^[:space:]!])/\1-g \2/g; s/\.env[.A-Za-z0-9_-]*\.example//g; s/(process|import[.]meta)[.]env//g')"
# Only exclusions are stripped (grep --exclude*, rg --glob/--iglob/-g with a leading '!'); an include glob that selects
# a dot-env file is still checked (Codex review R-01, 2026-12-08).
ENVRE='(^|[^A-Za-z0-9_])[.](e|[?]|[*]|\[[^]]*\]|[{][^}]*[}])(n|[?]|[*]|\[[^]]*\])(v|[?]|[*]|\[[^]]*\])?(rc)?[*?]*([.][A-Za-z0-9_*?{},-]+)*([[:space:];|&)#}>]|$)'
ENVRE="$ENVRE|[A-Za-z0-9_-][.]env([.][a-z][a-z0-9_-]*)*([[:space:];|&)#}>]|$)"
# One question about all parts at once: a long file has hundreds, and each one costs several processes.
while IFS= read -r eseg; do
  eseg="$(printf '%s' "$eseg" | sed -E 's/^[[:space:]]+//')"
  [[ -z "$eseg" ]] && continue
  eword="${eseg%%[[:space:]]*}"
  # `echo '.env' >> .gitignore` style edits of ignore files are allowed.
  if [[ "$eword" == echo || "$eword" == printf ]] && printf '%s' "$eseg" | grep -Eq '>>?[[:space:]]*[^[:space:]]*[.](git|docker|claude)ignore[[:space:]]*$'; then continue; fi
  printf '%s' "$eseg" | grep -Eq -- "$ENVRE" && ak_block "reading or writing .env files is never allowed"
done <<< "$(printf '%s' "$envscan" | sed -E 's/(\&\&|\|\||\$\(|[;|&`])/\n/g' | grep -aE -- "$ENVRE")"

# awk running commands (checked on the whole command: the program text contains parentheses).
printf '%s' "$cn" | grep -Eq '(^|[^A-Za-z0-9_])(g|m)?awk[[:space:]].*(system[[:space:]]*\(|[|][[:space:]]*getline)' && ak_block "awk running commands is not allowed"

# ---------- Rules of one command, used by both ways to split (at the end of this file) ----------
opt='([[:space:]]+-[^[:space:]]+([[:space:]]+[^-[:space:]][^[:space:]]*)?)*'  # flags before a subcommand, each with one value at most
has() { printf '%s' "$1" | grep -Eiq -- "$2"; }

# core.hooksPath switches the Git hooks off or to other scripts. Reading it is fine. $1 = the words after `config`.
check_hooks_path() {
  has " $1" '[[:space:]](core[.]hookspath([[:space:]=]|$)|(--)?(remove|rename)-section[[:space:]]+core([[:space:]]|$))' || return 0
  has " $1" '^[[:space:]]*(get|list)[[:space:]]|[[:space:]](--get(-all|-regexp|-urlmatch)?|--list|-l)([[:space:]]|$)' && return 0
  # What is left is a change when it names an action or gives a value behind the name.
  if has " $1" '^[[:space:]]*(set|unset|remove-section|rename-section)[[:space:]]|[[:space:]]--(add|unset|unset-all|replace-all|remove-section|rename-section)([[:space:]]|$)|core[.]hookspath([[:space:]]+-[^[:space:]]+)*[[:space:]]+[^-[:space:]]'; then
    ak_block "changing core.hooksPath switches the Git hooks off; only the owner does that"
  fi
}

# Merging is for the owner. Only the subcommand counts, so a title that holds the word "merge" passes. $1 = words after `gh`.
check_merge() {
  if has "$1" "^${opt}[[:space:]]+pr${opt}[[:space:]]+merge([[:space:]]|\$)" && ! has "$1" 'merge([[:space:]]+[^-[:space:]]+)?[[:space:]]+(--help|-h)[[:space:]]*$'; then
    ak_block "merging a pull request is owner-only"
  fi
  has "$1" "^${opt}[[:space:]]+api[[:space:]]" || return 0
  has "$1" '(mergePullRequest|enablePullRequestAutoMerge|enqueuePullRequest|mergeBranch)' && ak_block "merging through the GitHub API is owner-only"
  # A call without a method and without fields only asks whether the pull request is merged.
  if has "$1" '(pulls/[^[:space:]/]+/merge|/merges)([[:space:]?]|$)' \
     && ! has "$1" '[[:space:]](-X|--method)[[:space:]=]?get([[:space:]]|$)' \
     && has "$1" '[[:space:]](-X|--method|-f|--field|--raw-field|--input)'; then
    ak_block "merging through the GitHub API is owner-only"
  fi
}

# Tags and releases are made by the owner. Listing and reading them is fine. $1 = the words after `git`.
OWNER_TAG="tags and releases are made, changed and pushed by the owner only"
check_tag() {
  local words=() w i dir making=0 listing=0 names=0
  if [[ "$1" =~ ^${opt}[[:space:]]+update-ref[[:space:]](.*)$ && "${BASH_REMATCH[3]}" == *refs/tags/* ]]; then ak_block "$OWNER_TAG"; fi
  if [[ "$1" =~ ^[[:space:]]+push([[:space:]]+(-u|--set-upstream))?[[:space:]]+origin[[:space:]]+([^[:space:]]+)$ ]]; then
    w="${BASH_REMATCH[3]}"
    # The name of a version without a folder in front, such as v1.2.0, is a tag; branches are named agent/<agent>/<task>.
    if [[ "$w" == refs/tags/* || "$w" != */* && "$w" =~ (^|[-_])v?[0-9]+(\.[0-9]+)+([-+.][A-Za-z0-9.]+)?$ ]]; then ak_block "$OWNER_TAG"; fi
    for dir in "$(ak_field .cwd)" "$(ak_root)"; do
      [[ -d "$dir" ]] || continue
      if git -C "$dir" show-ref --verify --quiet "refs/tags/$w" && ! git -C "$dir" show-ref --verify --quiet "refs/heads/$w"; then ak_block "$OWNER_TAG"; fi
    done
    return 0
  fi
  [[ "$1" =~ ^${opt}[[:space:]]+tag([[:space:]]+(.*))?$ ]] || return 0
  read -r -a words <<< "${BASH_REMATCH[4]:-}"
  for (( i = 0; i < ${#words[@]}; i++ )); do
    w="${words[i]}"
    case "$w" in
      --help|-h) return 0;;
      --li*|--contains*|--no-contains*|--merged*|--no-merged*|--points-at*|--verify) listing=1;;
      --del*|--an*|--si*|--forc*|--mes*|--fi*|--loc*|--ed*|--cl*|--create-reflog|--tr*) making=1;;
      --*) ;;
      -*[adsfmFue]*) making=1;;
      -*[lnv]*) listing=1;;
      -*) ;;
      *) names=1;;
    esac
  done
  if (( making || (names && ! listing) )); then ak_block "$OWNER_TAG"; fi
}
check_release() { # $1 = the words after `gh`
  [[ "$1" =~ ^${opt}[[:space:]]+release${opt}[[:space:]]+([^-[:space:]][^[:space:]]*)(.*)$ ]] || return 0
  case "${BASH_REMATCH[5]}" in list|ls|view|download|verify|verify-asset) return 0;; esac
  [[ " ${BASH_REMATCH[6]} " == *" --help "* ]] || ak_block "$OWNER_TAG"
}

# segments.awk puts one control character in the place of each sign that stood in quotes, and \030 in front of a part
# that the shell fills in, such as "$x" or $(cat f).
MARKS='\001\002\003\004\005\006\007\010\016\017\020\021\022\023\024\025'
unmark() { printf '%s' "$1" | LC_ALL=C tr -d '\026\030' | LC_ALL=C tr "$MARKS" ' \t\n;|&()<>#`{}!$'; }
filled() { [[ "$1" == *$'\030'* || "$1" == *'$'* ]]; }

# Writing to main through the GitHub API is a push to main. Reads pass, and writes to other branches where the branch
# stands in the command. Reads $raw, the command as segments.awk gives it.
MAIN_API="changing main/master through the GitHub API is never allowed; push a branch and open a PR"
check_api() {
  local all=() i j w ch rest key value method='' address='' input=0 write=0 take='' fields=() raw_address branch=''
  read -r -a all <<< "$(bare "${raw#"${raw%%[![:space:]]*}"}")"
  i=1
  while [[ "${all[i]:-}" == -* ]]; do
    if [[ "${all[i]}" == -R || "${all[i]}" == --repo ]]; then i=$((i+1)); fi
    i=$((i+1))
  done
  if [[ "${all[i]:-}" == repo && "${all[i+1]:-}" == sync ]]; then
    [[ " ${all[*]} " == *" --help "* ]] || ak_block "gh repo sync can move main/master on GitHub; use git fetch and git merge"
    return 0
  fi
  [[ "${all[i]:-}" == api ]] || return 0
  for (( i = i + 1; i < ${#all[@]}; i++ )); do
    w="${all[i]}"
    if [[ -n "$take" ]]; then
      case "$take" in method) method="$w";; field) fields+=("$w");; input) input=1;; esac
      take=''; continue
    fi
    case "$w" in
      --method=*) method="${w#*=}";;
      --field=*|--raw-field=*) fields+=("${w#*=}");;
      --input=*) input=1;;
      --method) take=method;; --field|--raw-field) take=field;; --input) take=input;;
      --header|--hostname|--jq|--template|--preview|--cache) take=other;;
      --*) ;;
      -?*)
        for (( j = 1; j < ${#w}; j++ )); do
          ch="${w:j:1}"; rest="${w:j+1}"; rest="${rest#=}"
          case "$ch" in X) take=method;; [fF]) take=field;; [Hpqt]) take=other;; *) continue;; esac
          if [[ -n "$rest" ]]; then
            case "$take" in method) method="$rest";; field) fields+=("$rest");; esac
            take=''
          fi
          break
        done;;
      *) [[ -n "$address" ]] || address="$w";;
    esac
  done
  if [[ -n "$method" ]]; then
    case "$(unmark "${method^^}")" in GET|HEAD) ;; *) write=1;; esac
  elif (( ${#fields[@]} || input )); then write=1; fi

  # The address as GitHub reads it: no host in front, no %2F, no query behind.
  raw_address="$address"; address="$(unmark "$address")"
  for (( i = 0; i < 100; i++ )); do
    [[ "$address" =~ %([0-9A-Fa-f][0-9A-Fa-f]) ]] || break
    printf -v ch '%b' "\\x${BASH_REMATCH[1]}"
    address="${address/"${BASH_REMATCH[0]}"/"$ch"}"
  done
  address="${address,,}"; address="${address%%[?#]*}"
  if [[ "$address" =~ ^https?://[^/]+/(.*)$ ]]; then address="${BASH_REMATCH[1]}"; fi
  while [[ "$address" == *//* ]]; do address="${address//\/\///}"; done
  address="${address#/}"; address="${address#api/v3/}"; address="${address#api/graphql}"; address="${address%/}"

  if [[ "$address" == graphql || -z "$address" ]]; then
    # A query that comes from a file, a variable or another command cannot be read here, so a merge in it would pass.
    if (( input || inside_filled )); then ak_block "$QUERY_HERE"; fi
    for w in ${fields[@]+"${fields[@]}"}; do
      filled "${w%%=*}" && ak_block "$QUERY_HERE"
      key="$(unmark "${w%%=*}")"; value="${w#*=}"
      [[ "$key" == query ]] || continue
      if filled "$value"; then ak_block "$QUERY_HERE"; fi
      value="$(unmark "$value")"
      if [[ "$value" == @* ]]; then ak_block "$QUERY_HERE"; fi
      has "$value" '(createCommitOnBranch|createRef|updateRef|deleteRef|(create|update|delete)(BranchProtectionRule|RepositoryRuleset))' && ak_block "$MAIN_API"
    done
    return 0
  fi
  (( write )) || return 0
  if [[ "$address" =~ (^|/)releases(/|$) && ! "$address" =~ /releases/generate-notes$ || "$address" =~ (^|/)git/(tags$|refs/tags(/|$)) ]]; then ak_block "$OWNER_TAG"; fi
  if [[ "$address" =~ (^|/)git/refs$ ]]; then
    (( input )) && ak_block "$OWNER_TAG"
    for w in ${fields[@]+"${fields[@]}"}; do
      if filled "$w" || [[ "$(unmark "$w")" == ref=refs/tags/* || "$(unmark "$w")" == ref=@* ]]; then ak_block "$OWNER_TAG"; fi
    done
  fi
  if filled "$raw_address" && [[ "$address" != */* ]]; then ak_block "write the address of a changing gh api call into the command, so that it can be read"; fi
  if [[ "$address" =~ (^|/)(pulls/[^/]+/merge|merges)$ ]]; then ak_block "merging through the GitHub API is owner-only"; fi
  if [[ "$address" =~ (^|/)git/refs/heads/(main|master|\{branch\}|:branch|.*\$.*)$ || "$address" =~ (^|/)git/refs/heads$ \
     || "$address" =~ (^|/)branches/[^/]+/protection(/|$) || "$address" =~ (^|/)branches/(main|master)/rename$ || "$address" =~ (^|/)rulesets(/|$) ]] \
     || { filled "$raw_address" && [[ "$address" =~ (^|/)git/refs/heads/_?$ ]]; }; then ak_block "$MAIN_API"; fi
  # These write to the default branch unless another one is named.
  if [[ "$address" =~ [^/]/contents(/|$) || "$address" =~ (^|/)merge-upstream$ ]]; then
    for w in ${fields[@]+"${fields[@]}"}; do
      if filled "${w%%=*}"; then branch=main; break; fi
      [[ "$(unmark "${w%%=*}")" == branch ]] || continue
      value="$(unmark "${w#*=}")"; value="${value#refs/heads/}"
      case "$value" in ''|@*|main|master|HEAD) branch=main; break;; esac
      if filled "${w#*=}"; then branch=main; break; fi
      branch="$value"
    done
    if (( input )) || [[ -z "$branch" || "$branch" == main ]]; then ak_block "$MAIN_API"; fi
  fi
  return 0
}
QUERY_HERE="write the GraphQL query into the command, so that it can be read; one from a file or a variable is refused"

# ---------- Shell commands that write to a protected path ----------
# The list is the one of guard-paths.sh, so what the edit tools may not change is not changed by the usual shell commands
# either: redirects, and the commands in WRITERS when they write, move or remove a file they name.
# WHAT STAYS OPEN, in this part and in the one on the GitHub API above. This guard is a second line, not a wall:
#   - a path or an address that stands in a variable, in braces such as {a,b}, or comes through xargs;
#   - what a script, an interpreter (node, python), a patch, `git apply`, `git stash`, `git merge` or a tar file writes;
#   - a folder that is copied over the whole project, and a command that is not in WRITERS;
#   - the GitHub API through curl or another program, and a `gh` alias or extension;
#   - a tag whose name looks like the name of a branch and that this repository does not know.
# Behind it stand the review of the pull request and, where it is on, the branch protection of GitHub.
WRITERS='sed|perl|tee|cp|mv|install|ln|rsync|rm|unlink|shred|truncate|touch|chmod|chown|chgrp|patch|dd|sort|curl|wget|git'
MANY=2000  # paths that one command may name, wildcards opened
from=()    # folders that a relative path may start from
last=''    # the folder that the last `cd` led to
enter() {  # a folder the command changes into; the ones before it stay, because a `cd` in ( ) ends with it
  local dir="$1" old
  if [[ "$dir" == $'\030_/'* ]]; then dir="$(ak_root)/${dir#*/}"; fi
  dir="$(unmark "$dir")"
  case "$dir" in
    # `cd -` or a folder that is not written out: it may be the one the session started in.
    -|_*|*'$'*) dir="$session";;
    "~") dir="${HOME:-/}";;
    "~/"*) dir="${HOME:-}/${dir#"~/"}";;
    /*) ;;
    *) dir="$last/$dir";;
  esac
  last="$dir"
  for old in "${from[@]}"; do [[ "$old" != "$dir" ]] || return 0; done
  from+=("$dir")
  (( ${#from[@]} <= 40 )) || ak_block "this command changes the folder too often to be checked; split it"
}
is_folder() {
  local dir
  if [[ "$1" == /* ]]; then [[ -d "$1" ]]; return; fi
  for dir in "${from[@]}"; do [[ -d "$dir/$1" ]] || return 1; done
}
start_folder() {
  session="$(ak_field .cwd)"; session="${session:-$(ak_root)}"
  from=("$session"); last="$session"
  # `cd <folder> && ...` in front: everything after it starts there. Any other `cd` only adds a folder.
  if [[ "$cmd" =~ ^[[:space:]]*cd[[:space:]]+([A-Za-z0-9_./~+-]+)[[:space:]]*(&&|;|$'\n') ]]; then
    enter "${BASH_REMATCH[1]}"
    if [[ -d "$last" ]]; then from=("$last"); written=("${written[@]:1}"); else from=("$session"); last="$session"; fi
  fi
}

# no_write <path> [tree]: notes a path that the command writes. "tree": a protected path below it counts too.
# judge_targets looks at all of them at the end, after every other rule, in one go.
declare -A looked=()
targets=(); trees=()
no_write() {
  local path="$1" how="${2:-}" dir full
  # `$(git rev-parse --show-toplevel)/x` and other commands in front of a path: most likely the project.
  if [[ "$path" == $'\030_/'* ]]; then path="$(ak_root)/${path#*/}"; fi
  if [[ "$path" == *[$'\001'-$'\026'$'\030']* ]]; then path="$(unmark "$path")"; fi
  case "$path" in ''|-|_|/dev/*|[0-9]) return 0;; esac
  case "$path" in
    "~/"*|'$HOME/'*|'${HOME}/'*) path="${HOME:-}/${path#*/}";;
    '$PWD/'*|'${PWD}/'*) path="./${path#*/}";;
    '$CLAUDE_PROJECT_DIR/'*|'${CLAUDE_PROJECT_DIR}/'*) path="$(ak_root)/${path#*/}";;
  esac
  for dir in "${from[@]}"; do
    full="$path"; [[ "$path" == /* ]] || full="$dir/$path"
    [[ -z "${looked["$how:$full"]:-}" ]] || continue
    looked["$how:$full"]=1
    if [[ "$how" == tree ]]; then trees+=("$full"); else targets+=("$full"); fi
    (( ${#targets[@]} + ${#trees[@]} <= MANY )) || ak_block "this command names too many files to be checked; split it or name a folder"
  done
}
# Adds what the wildcards among the paths open. A pattern can open a whole disk, so a child process does it, with an end.
open_wildcards() { # name of the list
  local -n list="$1"
  local path wild=() found=() text code
  for path in ${list[@]+"${list[@]}"}; do [[ "$path" != *[*?[]* ]] || wild+=("$path"); done
  (( ${#wild[@]} )) || return 0
  text="$(set -o pipefail; timeout -k 1 2 bash -c 'shopt -s globstar; for p; do compgen -G "$p"; done; exit 0' _ "${wild[@]}" 2>/dev/null | head -n "$((MANY + 1))")"; code=$?
  [[ -z "$text" ]] || mapfile -t found <<< "$text"
  if (( code != 0 || ${#list[@]} + ${#found[@]} > MANY )); then ak_block "the wildcards of this command open too many files to be checked; name the folder more exactly"; fi
  list+=(${found[@]+"${found[@]}"})
}
judge_targets() {
  local path n=0 names=() fits=1
  open_wildcards targets; open_wildcards trees
  ak_resolve ${targets[@]+"${targets[@]}"} ${trees[@]+"${trees[@]}"}
  # With many paths `grep` first asks about all of them in one go; mostly none fits a rule. Its status 1 is a clear no.
  if (( ${#targets[@]} + ${#trees[@]} > 20 )); then
    ak_load_rules
    for path in ${targets[@]+"${targets[@]}"} ${trees[@]+"${trees[@]}"}; do in_time; ak_name_path "$path"; names+=("${ak_names[@]}"); done
    printf '%s\n' "${names[@]}" | grep -E -- "$ak_joined" >/dev/null
    (( PIPESTATUS[1] != 1 )) || fits=0
  fi
  for path in ${targets[@]+"${targets[@]}"} '' ${trees[@]+"${trees[@]}"}; do
    in_time
    if [[ -z "$path" ]]; then n=1; continue; fi  # from here on: trees
    [[ "$path" =~ (^|/)\.env(\.[A-Za-z0-9_-]+)*\.example(\.[^/]*)?$ ]] && continue
    if { (( fits )) && ak_protected "$path"; } || { (( n )) && ak_holds_protected "$path"; }; then
      ak_block "a shell command that writes to protected path '${ak_names[0]}' (rule: $ak_rule)"
    fi
  done
}

judge_write() { # one simple command as segments.awk gives it
  local core word w ch rest i j n skip out into value='' dest='' script=0 inside=0 remote=0 staged=0 made=0 files=() all=()
  if [[ "$1" == $'\027'* ]]; then no_write "${1:1}"; return 0; fi
  if [[ "$1" =~ ^[[:space:]]*(builtin[[:space:]]+)?(cd|pushd)([[:space:]]+-[PLe@-]+)*([[:space:]]+([^[:space:]]+))?[[:space:]]*$ ]]; then
    enter "${BASH_REMATCH[5]:-"~"}"; return 0
  fi
  [[ "$1" =~ (^|[[:space:]/])($WRITERS)([[:space:]]|$) ]] || return 0
  core="${1#"${1%%[![:space:]]*}"}"
  [[ "$core" =~ ^($WRITERS)[[:space:]] ]] || core="$(bare "$core")"
  read -r -a all <<< "$core"
  word="${all[0]:-}"; word="${word##*/}"
  [[ "$word" =~ ^($WRITERS)$ ]] || return 0
  if [[ "$word" == git ]]; then
    # `git -C <folder>` counts for this one command, so `from` and `last` are its own here.
    local base=("${from[@]}") last="$last"
    i=1
    while [[ "${all[i]:-}" == -* ]]; do
      case "${all[i]}" in
        -C) i=$((i+1)); w="$(unmark "${all[i]:-.}")"
            for (( j = 0; j < ${#base[@]}; j++ )); do if [[ "$w" == /* ]]; then base[j]="$w"; else base[j]="${base[j]}/$w"; fi; done;;
        --git-dir|--work-tree|--namespace) i=$((i+1));;
      esac
      i=$((i+1))
    done
    word="${all[i]:-}"
    case "$word" in rm|mv|restore|checkout) ;; *) return 0;; esac
    all=("${all[@]:i}")
    local from=("${base[@]}")
  fi
  # Letters of the options that have a value: `out` a file that is written, `into` a folder that is written into.
  skip=''; out=''; into=''
  case "$word" in
    sed) skip=l;; perl) skip='';;
    cp|mv|ln) into=t; skip=S;;
    install) into=t; skip=Smog;;
    rsync) skip=efBTM@;;
    sort) out=o; skip=ktST;;
    curl) out=oDc; skip=AbCdeEFHKmPQrtTuUwxXyYz;;
    wget) out=Ooa; into=P; skip=UeTtwQlARDIXiB;;
    patch) out=or; into=d; skip=ipBDFgVYz;;
    truncate) skip=sr;; touch) skip=tdr;; shred) skip=ns;;
    restore) skip=s;;
  esac
  for (( i = 1; i < ${#all[@]}; i++ )); do
    w="${all[i]}"
    if [[ -n "$value" ]]; then
      case "$value" in into) dest="$w";; out) no_write "$w";; esac
      value=''; continue
    fi
    case "$w" in
      --) files+=("${all[@]:i+1}"); break;;
      --*)
        # Long options may be cut short: --target, --in-place, --out.
        case "$word:$w" in
          sed:--i*) inside=1;;
          sed:--e*|sed:--fi*) script=1; value=skip;;
          cp:--t*|mv:--t*|ln:--t*|install:--t*|wget:--directory-p*|patch:--di*|curl:--output-dir|curl:--output-dir=*) value=into;;
          sort:--o*|curl:--output|curl:--output=*|curl:--dump-header*|curl:--cookie-jar*|wget:--output*|wget:--append*|patch:--o*|patch:--rej*) value=out;;
          curl:--remote-name*) remote=1;;
          restore:--staged) staged=$((staged | 1));; restore:--worktree) staged=$((staged | 2));;
          checkout:--orphan) return 0;;
          install:--d*) made=1;;
          touch:--d*|touch:--r*|touch:--t*|truncate:--*|install:--[mog]*|sort:--[kfbt]*|restore:--so*|rsync:--exclude*|rsync:--include*|rsync:--filter*|rsync:--rsh*) value=skip;;
        esac
        if [[ -n "$value" && "$w" == *=* ]]; then
          w="${w#*=}"
          case "$value" in into) dest="$w";; out) no_write "$w";; esac
          value=''
        fi;;
      -?*)
        # Short options may be joined, and a value may follow without a blank: -pi, -fsSLo FILE, -oFILE.
        for (( j = 1; j < ${#w}; j++ )); do
          ch="${w:j:1}"; rest="${w:j+1}"
          case "$word:$ch" in
            sed:i|perl:i) inside=1; break;;  # what follows is the ending of the backup
            sed:[ef]|perl:[eE]) script=1; [[ -n "$rest" ]] || value=skip; break;;
            perl:[MmIFxCD]) break;;
            curl:O) remote=1; continue;;
            wget:n) j=$((j+1)); continue;;
            install:d) made=1; continue;;
            restore:S) staged=$((staged | 1)); continue;;
            restore:W) staged=$((staged | 2)); continue;;
            checkout:[bB]) return 0;;
          esac
          if [[ -n "$out" && "$out" == *"$ch"* ]]; then value=out
          elif [[ -n "$into" && "$into" == *"$ch"* ]]; then value=into
          elif [[ -n "$skip" && "$skip" == *"$ch"* ]]; then value=skip
          else continue; fi
          if [[ -n "$rest" ]]; then
            case "$value" in into) dest="$rest";; out) no_write "$rest"; [[ "$word:$ch" != wget:O ]] || remote=-1;; esac
            value=''
          elif [[ "$word:$ch" == wget:O ]]; then remote=-1; fi
          break
        done;;
      *) if [[ "$word:$w" == dd:of=* ]]; then no_write "${w#of=}"; else files+=("$w"); fi;;
    esac
  done
  n=${#files[@]}
  case "$word" in
    sed|perl)
      # Only with -i do they write, and the first word is then the script, unless it came with -e.
      (( inside )) || return 0
      for (( i = script ? 0 : 1; i < n; i++ )); do no_write "${files[i]}"; done;;
    tee|unlink|shred|truncate|touch) for w in ${files[@]+"${files[@]}"}; do no_write "$w"; done;;
    patch) if (( n )); then no_write "${dest:+$dest/}${files[0]}"; fi;;
    restore) if (( staged != 1 )); then for w in ${files[@]+"${files[@]}"}; do no_write "$w" tree; done; fi;;
    rm|chmod|chown|chgrp|checkout) for w in ${files[@]+"${files[@]}"}; do no_write "$w" tree; done;;
    curl|wget)
      # Without a name for the file it takes the last part of the address.
      if [[ "$word" == wget && "$remote" == 0 ]]; then remote=1; fi
      if (( remote > 0 )); then
        for w in ${files[@]+"${files[@]}"}; do w="${w%%\?*}"; w="${w##*/}"; no_write "${dest:-.}/${w:-index.html}"; done
      fi;;
    cp|mv|install|ln|rsync)
      if (( made )); then for w in ${files[@]+"${files[@]}"}; do no_write "$w"; done; return 0; fi
      if [[ -z "$dest" ]]; then (( n > 1 )) || return 0; dest="${files[n-1]}"; n=$((n-1)); fi
      if [[ "$word" != rsync ]] && is_folder "$dest"; then no_write "$dest"; else no_write "$dest" tree; fi
      for (( i = 0; i < n; i++ )); do
        w="${files[i]%/}"
        if [[ "$word" == mv ]]; then no_write "$w" tree; fi
        no_write "${dest%/}/${w##*/}" tree  # into a folder: the new file has the name of the source
      done;;
  esac
  return 0
}

# judge <command> [read]: "read" says that segments.awk read the command as a shell does, so quoted text is still one word.
# Two kinds of rules need that: they would refuse a text that only talks about a merge.
judge() {
  local seg core word args pkgs p how="${2:-}"
  in_time
  seg="$(printf '%s' "$1" | sed -E 's/^[[:space:]]+//; s/[[:space:]]+$//')"
  [[ -z "$seg" ]] && return 0
  # Drop leading assignments and wrappers to find the command word.
  core="$(printf '%s' "$seg" | sed -E 's/^(([A-Za-z_][A-Za-z0-9_]*=[^[:space:]]*|sudo|command|builtin|exec|nohup|time|nice)[[:space:]]+)*//')"
  if [[ "$how" == read ]]; then core="$(bare "$seg")"; fi
  # `env VAR=x cmd` runs cmd: judge cmd; bare `env` or `env -flags` dumps the environment (handled below).
  if [[ "$core" =~ ^env[[:space:]]+[A-Za-z_][A-Za-z0-9_]*= ]]; then
    core="$(printf '%s' "$core" | sed -E 's/^env[[:space:]]+(([A-Za-z_][A-Za-z0-9_]*=[^[:space:]]*)[[:space:]]+)*//')"
  fi
  word="${core%%[[:space:]]*}"; word="${word##*/}"
  args="${core#"${core%%[[:space:]]*}"}"

  case "$word" in
    rm)
      if printf '%s' "$args" | grep -Eq '(^|[[:space:]])(-[a-zA-Z]*[rR][a-zA-Z]*|--recursive)([[:space:]]|$)' \
         && printf '%s' "$args" | grep -Eq '(^|[[:space:]])(/|/\*|~[^[:space:]]*|\$HOME[^[:space:]]*|\$\{HOME\}[^[:space:]]*|/home(/[^[:space:]]*)?|\.\.(/[^[:space:]]*)?|(\./)?\.git/?|/(usr|etc|var|bin|sbin|boot|lib|lib64|opt|root|srv|sys|proc|dev)(/[^[:space:]]*)?)([[:space:]]|$)'; then
        ak_block "recursive delete of a system, home, parent or .git directory"
      fi;;
    git)
      if printf '%s' "$args" | grep -Eq '(^|[[:space:]])push([[:space:]]|$)'; then
        printf '%s' "$core" | grep -Eq '^git[[:space:]]+push([[:space:]]+(-u|--set-upstream))?[[:space:]]+origin[[:space:]]+[A-Za-z0-9][A-Za-z0-9._/-]*$' \
          || ak_block "only 'git push [-u] origin <branch>' is allowed; ask the owner for anything else"
        printf '%s' "$core" | grep -Eq '[[:space:]/+](main|master|HEAD)$' && ak_block "push to main/master (any ref spelling) is never allowed; push a branch and open a PR"
      fi
      printf '%s' "$args" | grep -Eq '(^|[[:space:]])-c[[:space:]]|--up[a-z-]*|--receive-p[a-z-]*|--ext[a-z-]*|--output(=|[[:space:]])|--exec(=|[[:space:]])' \
        && ak_block "git with config override or exec/output flags is not allowed"
      printf '%s' "$args" | grep -Eq '(^|[[:space:]])credential([[:space:]]|$)' && ak_block "git credential helpers are never invoked"
      if [[ "$how" == read ]]; then
        has "$args" '(^|[[:space:]])(--config-env|--config[[:space:]=]+core[.]hookspath)' && ak_block "git with config override is not allowed"
        [[ "$args" =~ ^${opt}[[:space:]]+config[[:space:]]+(.*)$ ]] && check_hooks_path "${BASH_REMATCH[3]}"
        check_tag "$args"
      fi;;
    gh)
      printf '%s' "$args" | grep -Eq 'auth[[:space:]]+token|--show-token' && ak_block "printing GitHub tokens is never allowed"
      if [[ "$how" == read ]]; then check_merge "$args"; check_release "$args"; check_api; fi;;
    find)
      printf '%s' "$args" | grep -Eq '(^|[[:space:]])-(exec|execdir|ok|okdir|delete|fprint|fprintf|fls)([[:space:]]|$)' \
        && ak_block "find with exec/delete/write actions is not allowed";;
    rg)   printf '%s' "$args" | grep -Eq '(^|[[:space:]])--pre' && ak_block "rg --pre runs a program";;
    sort) printf '%s' "$args" | grep -Eq '(^|[[:space:]])--com' && ak_block "sort --compress-program runs a program";;
    env|printenv|export|declare|typeset|compgen|set)
      # `set -e` on its own line of a script prints nothing.
      [[ "$how" == read && "$word" == set && -n "${args// /}" ]] && return 0
      if [[ "$word" == printenv ]] || [[ -z "${args// /}" ]] || printf '%s' "$args" | grep -Eq '^[[:space:]]*-(0|p|x|v|e)([[:space:]]|$)'; then
        ak_block "dumping or reading the environment can leak secrets"
      fi;;
    codex)
      printf '%s' "$args" | grep -Eq 'danger-full-access|--dangerously-bypass-approvals-and-sandbox|--yolo' && ak_block "Codex with sandbox-bypass flags is never allowed"
      if [[ "$PROJECT_RULES" != 0 ]] && printf '%s' "$args" | grep -Eq '(^|[[:space:]])(exec|e|review)([[:space:]]|$)' \
         && ! printf '%s' "$args" | grep -Eq '(^|[[:space:]])(--help|-h)([[:space:]]|$)'; then
        ak_block "call Codex only through tooling/agents/run-codex-review.sh or run-codex-task.sh"
      fi;;
    npm|pnpm|yarn|bun)
      if printf '%s' "$args" | grep -Eq '(^|[[:space:]])(i|install|add)([[:space:]]|$)' \
         && printf '%s' "$args" | grep -Eq '(^|[[:space:]])(-g|--global|--location=global)([[:space:]]|$)'; then
        pkgs="$(printf '%s' "$args" | sed -E 's/.*(^|[[:space:]])(i|install|add)[[:space:]]+//' | tr ' ' '\n' | grep -vE '^-|^$' || true)"
        while read -r p; do
          [[ -z "$p" || "$p" == ./* || "$p" == /* ]] && continue
          printf '%s' "$p" | grep -Eq '@[0-9]+\.[0-9]+\.[0-9]+([-+][0-9A-Za-z.]+)?$' || ak_block "global install without an exact version: $p"
        done <<< "$pkgs"
      fi;;
  esac
  # @latest is checked per segment so documentation searches can mention it.
  if [[ "$word" != grep && "$word" != rg ]] && printf '%s' "$seg" | grep -Eq '@latest([[:space:]]|$)'; then
    ak_block "@latest is never allowed; pin an exact version"
  fi
  if [[ "$word" != grep && "$word" != rg ]] && printf '%s' "$seg" | grep -Eiq 'DROP[[:space:]]+(DATABASE|SCHEMA)'; then
    ak_block "dropping a database or schema is not allowed"
  fi
  if [[ "$PROJECT_RULES" != 0 ]] && printf '%s' "$seg" | grep -Eq '(^|[^A-Za-z0-9_-])ak(\.[cm]?js)?[[:space:]]+approve'; then
    ak_block "gate approval is owner-only"
  fi
  return 0
}

# ---------- First split: at every separator, quoted or not ----------
# Only the parts that a rule of `judge` can touch: its command words, in the form in which `judge` finds them, and the
# three texts it looks for. A new rule there needs its word here.
JUDGED='^[[:space:]]*(([A-Za-z_][A-Za-z0-9_]*=[^[:space:]]*|sudo|command|builtin|exec|nohup|time|nice)[[:space:]]+)*([^[:space:]]*/)?((rm|git|find|gh|rg|sort|printenv|codex|npm|pnpm|yarn|bun)([[:space:]]|$)|(env|export|declare|typeset|compgen|set)[[:space:]]*(-|$)|env[[:space:]]+[A-Za-z_][A-Za-z0-9_]*=)'
JUDGED="$JUDGED|@latest([[:space:]]|\$)|[Dd][Rr][Oo][Pp][[:space:]]|ak(\.[cm]?js)?[[:space:]]+approve"
segments="$(printf '%s' "$cn" | sed -E 's/(\&\&|\|\||\$\(|[;|&()`])/\n/g' | grep -aE -- "$JUDGED")"
# Bash leaves a function at some errors and goes on behind it. So each stage says at its end that it got there.
ended=''
# The body of a here-document is judged too: where it ends, and what runs a stored file later, cannot be seen for sure.
judge_split() {
  local seg
  if [[ "$cmd" == *'<<'* ]]; then ak_hint="; if this stands only in a text for a file, write that file with the Write tool"; fi
  while IFS= read -r seg; do judge "$seg"; done <<< "$segments"
  ak_hint=''; ended+='split '
}
judge_split

# ---------- Second split: as a shell reads it ----------
# It sees what the first one misses: a command on its own line, behind `then`, `do`, `!`, `{`, `timeout` or `xargs`, and
# inside `sh -c "..."` or `eval`.
WORD='[^[:space:]]+'
WRAP="[A-Za-z_][A-Za-z0-9_]*=[^[:space:]]*|command|builtin|exec|nohup|coproc|time([[:space:]]+-p)?|env([[:space:]]+[A-Za-z_][A-Za-z0-9_]*=[^[:space:]]*)+"
WRAP="$WRAP|sudo([[:space:]]+-[ugp][[:space:]]+$WORD|[[:space:]]+-$WORD)*|nice([[:space:]]+-n[[:space:]]+-?[0-9]+|[[:space:]]+-$WORD)*"
WRAP="$WRAP|timeout([[:space:]]+-[ks][[:space:]]+$WORD|[[:space:]]+-$WORD)*[[:space:]]+[0-9.]+[smhd]?"
WRAP="$WRAP|xargs([[:space:]]+-[InPLdsa][[:space:]]+$WORD|[[:space:]]+-$WORD)*"
WRAP="$WRAP|if|then|elif|else|while|until|do|!|[{]"
bare() { printf '%s' "$1" | sed -E "s#^(($WRAP)[[:space:]]+)*##"; }

inside_filled=0  # the text of a `sh -c "..."` holds a part that the outer shell fills in
judge_read() { # text, how deep `sh -c` is nested
  local list raw seg core
  list="$(printf '%s' "$1" | LC_ALL=C awk -f "$(dirname "$0")/segments.awk")" \
    || list="$list"$'\n'"$(printf '%s' "$1" | dequote | sed -E 's/(\&\&|\|\||\$\(|[;|&()`])/\n/g')"  # an open quote: split roughly as well
  while IFS= read -r raw; do
    [[ -z "${raw// /}" ]] && continue
    in_time
    # Writes are judged last: opening paths takes time, and no other rule may wait for that.
    written+=("$raw")
    [[ "$raw" == $'\027'* ]] && continue
    seg="${raw//$'\030'/}"
    # No other rule looks at these words, and each command costs about 20 ms.
    [[ "$seg" =~ ^[[:space:]]*(echo|printf|cd|ls|cat|head|tail|mkdir|cp|test)([[:space:]]|$) ]] && continue
    has "$seg" "^[[:space:]]*((export|env|[A-Za-z_][A-Za-z0-9_]*=[^[:space:]]*)[[:space:]]+)*GIT_CONFIG_(KEY_[0-9]+|PARAMETERS)=[^[:space:]]*core[.]hookspath" \
      && ak_block "git with config override is not allowed"
    judge "$seg" read
    core="$(bare "$seg" | sed -E 's/^[[:space:]]+//')"
    if [[ "$core" =~ ^([^[:space:]]*/)?(ba|z|da|k)?sh([[:space:]]+[-+][^[:space:]]+([[:space:]]+[^-[:space:]][^[:space:]]*)?)*[[:space:]]+-[a-z]*c[[:space:]]+(.*)$ ]]; then core="${BASH_REMATCH[5]}"
    elif [[ "$core" =~ ^eval[[:space:]]+(.*)$ ]]; then core="${BASH_REMATCH[1]}"
    else continue; fi
    (( $2 < 4 )) || ak_block "shells nested this deep cannot be checked"
    if filled "$raw"; then inside_filled=1; fi
    judge_read "$(unmark "$core")" $(( $2 + 1 ))
  done <<< "$list"
  if (( $2 == 0 )); then ended+='read '; fi
}
judge_writes() {
  local seg
  start_folder
  for seg in ${written[@]+"${written[@]}"}; do in_time; judge_write "$seg"; done
  judge_targets
  ended+='writes'
}
written=()
judge_read "$cmd" 0
judge_writes
[[ "$ended" == 'split read writes' ]] || ak_block "the check of this command did not reach its end"
exit 0
