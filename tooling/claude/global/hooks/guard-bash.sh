#!/usr/bin/env bash
# Generic PreToolUse(Bash) guard for ~/.claude (all projects): blocks destructive commands, secret and credential
# reads, environment dumps, force/main pushes, unpinned global installs, @latest, piping into a shell, and
# exec-capable flags of find/rg/sort/awk/git. Project-specific rules (gate approval, adapter-only Codex) live in each
# repository's own .claude/hooks/ (D-13). Pattern checks are defense in depth, not a sandbox.
# Derived from the AK-Core project guard (.claude/hooks/guard-bash.sh) with the project-only rules removed;
# self-test: tooling/claude/global/hooks/tests/test-guard.sh (AC-06).
# Exit 0 = allow; exit 2 = block (stderr is shown to Claude).
set -uo pipefail
ak_input="$(cat)"
ak_block() { printf 'guard: %s\n' "$1" >&2; exit 2; }
# Fail closed: without jq the tool input cannot be read.
ak_require_jq() { command -v jq >/dev/null 2>&1 || ak_block "jq is required by the guard hook; install jq"; }
ak_field() { printf '%s' "$ak_input" | jq -r "$1 // empty" 2>/dev/null; }
ak_require_jq
printf '%s' "$ak_input" | jq -e . >/dev/null 2>&1 || ak_block "unparseable hook input"
cmd="$(ak_field '.tool_input.command')"
[[ -z "$cmd" ]] && exit 0

c="$(printf '%s' "$cmd" | tr '\n' ' ')"
dequote() { tr -d "\"'\\\\"; }
cn="$(printf '%s' "$c" | dequote)"

# ---------- Whole-command rules ----------
# Credential stores and tokens (any spelling that names them).
cn_cred="$(printf '%s' "$cn" | sed -E 's/\.nvmrc([[:space:]/;|&)]|$)/\1/g')"  # only the exact .nvmrc is safe
printf '%s' "$cn_cred" | grep -Eq '\.cred|(^|[[:space:]/])\.cr[^[:space:]/]*|\.claude/\.[^[:space:]/]*\.json|auth\.json|\.codex/a[^/[:space:]]*|\.n[^/[:space:]]*rc|\.git-credentials|\.pgpass|\.docker/config|\.config/g[^/[:space:]]*/|/proc/[^[:space:]]*/env|(\.ssh|\.aws|\.gnupg|\.kube)(/|[[:space:]]|$)|id_(rsa|ed25519|ecdsa)' \
  && ak_block "credential stores and key files are never read"
# OS keyring, keyring wrapper and backup age identity (reviews M-02, N-02): agents never retrieve secrets. Commit
# message text is stripped first (as for .env below). The tool and wrapper names, keyring/kwallet directories and
# age identity/key names are matched anywhere; the bare word "keyring" only as a command word or path component, so
# `pip install keyring` or `grep -r keyring docs/` stay allowed.
kscan="$(printf '%s' "$c" \
  | sed -E "s/(-m|--message)[[:space:]]*\"[^\"]*\"//g; s/(-m|--message)[[:space:]]*'[^']*'//g; s/--message=[^[:space:]]+//g" \
  | dequote)"
printf '%s' "$kscan" | grep -Eiq 'secret-?tool|keyring-?exec|\.local/share/(keyrings|kwalletd)|(^|[[:space:]/~.])(gnome-)?keyrings?/|/(gnome-)?keyrings?([[:space:];|&)]|$)|kwallet-?(query|cli|d)|age[-_]?identity|age-keygen|AGE-SECRET-KEY|\.agekey|-m[[:space:]]+keyring([[:space:]]|$)' \
  && ak_block "keyring, keyring wrapper and age identity access is owner-only"
while IFS= read -r kseg; do
  read -r -a kw <<< "$kseg"
  i=0; while (( i < ${#kw[@]} )) && [[ "${kw[i]}" =~ ^([A-Za-z_][A-Za-z0-9_]*=.*|sudo|doas|env|command|exec|nohup|time|nice)$ ]]; do i=$((i+1)); done
  (( i < ${#kw[@]} )) || continue
  kb="${kw[i]##*/}"
  case "$kb" in
    keyring|gnome-keyring|gnome-keyring-daemon|kwallet*|secret-tool|age-keygen) ak_block "keyring, keyring wrapper and age identity access is owner-only";;
    age|rage) for a in "${kw[@]:i+1}"; do [[ "$a" == -d || "$a" == --decrypt || "$a" == -*d ]] && ak_block "decrypting backups is owner-only"; done;;
  esac
done <<< "$(printf '%s' "$kscan" | sed -E 's/(\&\&|\|\||\$\(|[;|&()`])/\n/g')"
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

# ---------- Command-word parsing (security review 2026-12-17) ----------
# judge_seg <segment>: skips grouping tokens, NAME=value assignments and wrappers; parses `env` options properly
# (bare env, or env with only options/assignments and no command, is an environment dump); blocks a command word
# built from a glob (* ? [) or an expansion ($, backtick), which could spell a blocked tool (secr?t-tool, $X).
# Argument globs (ls *.md) stay allowed. Sets JCORE to the segment from the command word on.
JCORE=""
judge_seg() {
  local -a t; read -r -a t <<< "$1"
  local n=${#t[@]} i=0 w a
  JCORE=""
  while (( i < n )); do
    w="${t[i]}"
    if [[ "$w" != '((' && "$w" =~ ^[\(\{]+(.+)$ ]]; then w="${BASH_REMATCH[1]}"; t[i]="$w"; fi
    case "$w" in
      '('|'{'|'!'|sudo|doas|command|builtin|exec|nohup|time|nice) i=$((i+1)); continue;;
    esac
    [[ "$w" =~ ^[A-Za-z_][A-Za-z0-9_]*= ]] && { i=$((i+1)); continue; }
    if [[ "${w##*/}" == env ]]; then
      i=$((i+1))
      while (( i < n )); do
        a="${t[i]}"
        if [[ "$a" =~ ^[A-Za-z_][A-Za-z0-9_]*= ]]; then i=$((i+1)); continue; fi
        case "$a" in
          --) i=$((i+1)); break;;
          -|-i|-0|-v|--ignore-environment|--null|--debug|--list-signal-handling) i=$((i+1));;
          --help|--version) return 0;;
          --unset=*|--chdir=*|--default-signal|--default-signal=*|--ignore-signal|--ignore-signal=*|--block-signal|--block-signal=*) i=$((i+1));;
          --unset|--chdir) i=$((i+2));;
          -S*|--split-string*) ak_block "env -S runs a command from a string; run the command directly";;
          --*) ak_block "env with an unknown option: $a";;
          -*)
            local cl="${a#-}" k ch
            for (( k=0; k<${#cl}; k++ )); do
              ch="${cl:k:1}"
              case "$ch" in
                i|0|v) ;;
                u|C) [[ -z "${cl:k+1}" ]] && i=$((i+1)); break;;
                S) ak_block "env -S runs a command from a string; run the command directly";;
                *) ak_block "env with an unknown option: -$ch";;
              esac
            done
            i=$((i+1));;
          *) break;;
        esac
      done
      (( i < n )) || ak_block "dumping or reading the environment can leak secrets"
      continue
    fi
    break
  done
  (( i < n )) || return 0
  w="${t[i]}"
  if [[ "$w" != '[' && "$w" != '[[' && "$w" != '((' ]] \
     && ! [[ "$w" =~ ^(\$HOME|\$\{HOME\})(/[A-Za-z0-9._+-]+)*/?$ ]] \
     && [[ "$w" == *[\*\?\[\$\`]* ]]; then
    ak_block "command word built from a glob or expansion is not allowed: $w"
  fi
  JCORE="${t[*]:i}"
}
# Top-level segments (split on operators only, so `$X args` and `$(...) args` keep their command position).
while IFS= read -r tseg; do
  judge_seg "$tseg"
done <<< "$(printf '%s' "$cn" | sed -E 's/(\&\&|\|\||[;|&])/\n/g')"

# ---------- Segment rules ----------
segments="$(printf '%s' "$cn" | sed -E 's/(\&\&|\|\||\$\(|[;|&()`])/\n/g')"
while IFS= read -r seg; do
  seg="$(printf '%s' "$seg" | sed -E 's/^[[:space:]]+//; s/[[:space:]]+$//')"
  [[ -z "$seg" ]] && continue
  # Drop grouping, assignments, wrappers and `env [options] [NAME=value]` to find the command word (judge_seg
  # blocks env dumps and glob/expansion command words, also inside $(...) and backticks).
  judge_seg "$seg"; core="$JCORE"
  [[ -z "$core" ]] && continue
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
        printf '%s' "$core" | grep -Eq '[[:space:]](main|master|HEAD)$' && ak_block "push to main/master is never allowed; push a branch and open a PR"
      fi
      printf '%s' "$args" | grep -Eq '(^|[[:space:]])-c[[:space:]]|--up[a-z-]*|--receive-p[a-z-]*|--ext[a-z-]*|--output(=|[[:space:]])|--exec(=|[[:space:]])' \
        && ak_block "git with config override or exec/output flags is not allowed"
      printf '%s' "$args" | grep -Eq '(^|[[:space:]])credential([[:space:]]|$)' && ak_block "git credential helpers are never invoked";;
    gh)
      printf '%s' "$args" | grep -Eq 'auth[[:space:]]+token|--show-token' && ak_block "printing GitHub tokens is never allowed";;
    find)
      printf '%s' "$args" | grep -Eq '(^|[[:space:]])-(exec|execdir|ok|okdir|delete|fprint|fprintf|fls)([[:space:]]|$)' \
        && ak_block "find with exec/delete/write actions is not allowed";;
    rg)   printf '%s' "$args" | grep -Eq '(^|[[:space:]])--pre' && ak_block "rg --pre runs a program";;
    sort) printf '%s' "$args" | grep -Eq '(^|[[:space:]])--com' && ak_block "sort --compress-program runs a program";;
    printenv|export|declare|typeset|compgen|set)
      if [[ "$word" == printenv ]] || [[ -z "${args// /}" ]] || printf '%s' "$args" | grep -Eq '^[[:space:]]*-(0|p|x|v|e)([[:space:]]|$)'; then
        ak_block "dumping or reading the environment can leak secrets"
      fi;;
    codex)
      printf '%s' "$args" | grep -Eq 'danger-full-access|--dangerously-bypass-approvals-and-sandbox|--yolo' && ak_block "Codex with sandbox-bypass flags is never allowed";;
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
done <<< "$segments"
exit 0
