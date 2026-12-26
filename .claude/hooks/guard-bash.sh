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
while IFS= read -r eseg; do
  eseg="$(printf '%s' "$eseg" | sed -E 's/^[[:space:]]+//')"
  [[ -z "$eseg" ]] && continue
  eword="${eseg%%[[:space:]]*}"
  # `echo '.env' >> .gitignore` style edits of ignore files are allowed.
  if [[ "$eword" == echo || "$eword" == printf ]] && printf '%s' "$eseg" | grep -Eq '>>?[[:space:]]*[^[:space:]]*[.](git|docker|claude)ignore[[:space:]]*$'; then continue; fi
  printf '%s' "$eseg" | grep -Eq -- "$ENVRE|[A-Za-z0-9_-][.]env([.][a-z][a-z0-9_-]*)*([[:space:];|&)#}>]|$)" && ak_block "reading or writing .env files is never allowed"
done <<< "$(printf '%s' "$envscan" | sed -E 's/(\&\&|\|\||\$\(|[;|&`])/\n/g')"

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

# judge <command> [read]: "read" says that segments.awk read the command as a shell does, so quoted text is still one word.
# Two kinds of rules need that: they would refuse a text that only talks about a merge.
judge() {
  local seg core word args pkgs p how="${2:-}"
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
      fi;;
    gh)
      printf '%s' "$args" | grep -Eq 'auth[[:space:]]+token|--show-token' && ak_block "printing GitHub tokens is never allowed"
      if [[ "$how" == read ]]; then check_merge "$args"; fi;;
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
segments="$(printf '%s' "$cn" | sed -E 's/(\&\&|\|\||\$\(|[;|&()`])/\n/g')"
while IFS= read -r seg; do judge "$seg"; done <<< "$segments"

# ---------- Second split: as a shell reads it ----------
# It sees what the first one misses: a command on its own line, behind `then`, `do`, `!`, `{`, `timeout` or `xargs`, and
# inside `sh -c "..."` or `eval`.
WORD='[^[:space:]]+'
WRAP="[A-Za-z_][A-Za-z0-9_]*=[^[:space:]]*|command|builtin|exec|nohup|coproc|time([[:space:]]+-p)?|env([[:space:]]+[A-Za-z_][A-Za-z0-9_]*=[^[:space:]]*)+"
WRAP="$WRAP|sudo([[:space:]]+-$WORD)*|nice([[:space:]]+-n[[:space:]]+-?[0-9]+|[[:space:]]+-$WORD)*"
WRAP="$WRAP|timeout([[:space:]]+-[ks][[:space:]]+$WORD|[[:space:]]+-$WORD)*[[:space:]]+[0-9.]+[smhd]?"
WRAP="$WRAP|xargs([[:space:]]+-[InPLdsa][[:space:]]+$WORD|[[:space:]]+-$WORD)*"
WRAP="$WRAP|if|then|elif|else|while|until|do|!|[{]"
bare() { printf '%s' "$1" | sed -E "s#^(($WRAP)[[:space:]]+)*##"; }

judge_read() { # text, how deep `sh -c` is nested
  local list seg core
  list="$(printf '%s' "$1" | LC_ALL=C awk -f "$(dirname "$0")/segments.awk")" \
    || list="$list"$'\n'"$(printf '%s' "$1" | dequote | sed -E 's/(\&\&|\|\||\$\(|[;|&()`])/\n/g')"  # an open quote: split roughly as well
  while IFS= read -r seg; do
    [[ -z "${seg// /}" ]] && continue
    # No rule looks at these words, and each command costs about 20 ms.
    [[ "$seg" =~ ^[[:space:]]*(echo|printf|cd|ls|cat|head|tail|mkdir|cp|test)([[:space:]]|$) ]] && continue
    has "$seg" "^[[:space:]]*((export|env|[A-Za-z_][A-Za-z0-9_]*=[^[:space:]]*)[[:space:]]+)*GIT_CONFIG_(KEY_[0-9]+|PARAMETERS)=[^[:space:]]*core[.]hookspath" \
      && ak_block "git with config override is not allowed"
    judge "$seg" read
    core="$(bare "$seg" | sed -E 's/^[[:space:]]+//')"
    if [[ "$core" =~ ^([^[:space:]]*/)?(ba|z|da|k)?sh([[:space:]]+[-+][^[:space:]]+([[:space:]]+[^-[:space:]][^[:space:]]*)?)*[[:space:]]+-[a-z]*c[[:space:]]+(.*)$ ]]; then core="${BASH_REMATCH[5]}"
    elif [[ "$core" =~ ^eval[[:space:]]+(.*)$ ]]; then core="${BASH_REMATCH[1]}"
    else continue; fi
    (( $2 < 4 )) || ak_block "shells nested this deep cannot be checked"
    judge_read "$(printf '%s' "$core" | LC_ALL=C tr '\001\002\003\004\005\006\007\010\016\017\020\021\022\023\024\025' ' \t\n;|&()<>#`{}!$')" $(( $2 + 1 ))
  done <<< "$list"
}
judge_read "$cmd" 0
exit 0
