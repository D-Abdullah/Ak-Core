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

# Line continuations (Codex review R-41, R-57): bash removes an unquoted backslash-newline without inserting a space,
# but inside quotes it is kept. Only a backslash that is not itself escaped starts a continuation: after an even run
# of backslashes the newline stays a command separator (escape parity, R-57). Both readings are judged: the command is
# re-checked with each continuation replaced by a space, and this run judges it with the continuation removed (bash
# semantics). Either reading that is blocked blocks the command.
ak_cont() { # ak_cont <text> <replacement: "" or " "> : replace backslash-newline continuations, honouring parity
  printf '%s' "$1" | sed -zE ':a
s/(^|[^\\])((\\\\)*)\\\n/\1\2'"$2"'/
ta'
}
# Comments (R-82): in bash a trailing backslash inside a comment does not continue the comment, so the next physical
# line is a command of its own. When a command has continuations and a '#', a third reading judges every physical
# line separately (conservative: a '#' inside quotes also triggers it).
if [[ "$cmd" == *$'\\\n'* && -z "${AK_GUARD_VARIANT:-}" ]]; then
  jq -n --arg c "$(ak_cont "$cmd" ' ')" '{tool_name:"Bash",tool_input:{command:$c}}' | AK_GUARD_VARIANT=space "$0" || exit $?
  if [[ "$cmd" == *'#'* ]]; then
    jq -n --arg c "$(ak_cont "$cmd" '\n')" '{tool_name:"Bash",tool_input:{command:$c}}' | AK_GUARD_VARIANT=lines "$0" || exit $?
  fi
fi
# ---------- Read-only searches with quoted text (CR-046, F17) ----------
# `grep -E 'a|b.*'` runs nothing from its quotes, but the operator split below reads the text after `|` as a command.
# ak_mark puts \x04 before each glob character of such a text, and check_word (only check_word) skips marked
# characters. Every other rule reads the text without marks, as before. A text is marked only when it is one whole
# word in single quotes and an argument of grep, rg, jq or awk, and only when the WHOLE command is simple: ak_mark
# knows a short list of forms (AK_TOKENS below) and of commands, and marks nothing as soon as it meets anything else.
# So a form of bash or zsh that nobody thought of is refused as before. Do not extend the lists with a shell builtin
# that can change a variable, an option or a command (for, printf -v, read, hash, alias, trap, command, builtin ...).
AK_PLAIN_CMDS=' grep egrep fgrep rg jq awk sed cat head tail sort uniq wc cut tr nl paste column comm diff cmp ls stat file du df find tee echo cd pwd true false sleep date basename dirname realpath seq sha256sum mkdir cp mv ln touch rm chmod git gh node npm npx python3 done fi '
AK_RESERVED=' if then else elif while until do '
ak_markable() { # ak_markable <command> <quoted text> <whole command without quotes> <whole command>
  local text="$2" all="$3"
  [[ "$text" == *$'\n'* ]] && return 1
  local env_word='(^|[^A-Za-z0-9_])(env|ENV)([^A-Za-z0-9_]|$)'
  case "$1" in
    grep) return 0;;
    jq) ! [[ "$all" =~ $env_word ]];;  # these print the environment
    # These options run a program. A variable could hold one of them.
    rg) [[ "$all" != *--pre* && "$all" != *--hostname-bin* && "$all" != *'$'* ]];;
    awk)
      # A pipe, getline, system and an indirect call (@f) can run a command; the rest reaches the environment. So the
      # program must be readable: the whole command has no double quote, backslash or variable outside single quotes,
      # each text in single quotes is one whole word (or the value of -F), none of them holds such a form, and no
      # option loads a program from a file (-f, -E, -i, -l, -W, long options; a word that starts with a glob, such as
      # *.md, could become one: write ./*.md).
      local r="$4" rest="" quoted="" opt='(^|[[:space:]])(-(-|[A-Za-z]*[fEilW])|(-[^[:space:]]*)?[*?])'
      while [[ "$r" == *\'*\'* ]]; do
        rest+="${r%%\'*}"; r="${r#*\'}"; quoted+="${r%%\'*} "; r="${r#*\'}"
        [[ "$rest" == *[[:space:]] || "$rest" == *[[:space:]]-F ]] && [[ "$r" == '' || "$r" == [[:space:]\;\|\&]* ]] || return 1
      done
      rest+="$r"
      [[ "$rest" != *[\"\\\$\']* ]] && ! [[ "$rest" =~ $opt ]] \
        && ! [[ "$quoted" =~ [\|@]|getline|system|ENVIRON|PROCINFO|SYMTAB|ARGV ]];;
    *) return 1;;
  esac
}
ak_mark() { # prints the text, with marks where they are allowed
  local s="$1" LC_ALL=C
  local r="$1" all out="" tok text g cw="" want=1 inword=0 m
  local nm='[A-Za-z_][A-Za-z0-9_]*' pl='[A-Za-z0-9_./:,@%+*?~=-]' end='([[:space:];|&]|$)'
  # AK_TOKENS: blanks; separators; redirection to a plain path; '..'; ".." with plain variables; variable; escape; plain
  local t_blank='^[ '$'\t'']+' t_sep='^(&&|\|\||;|\||'$'\n'')' t_red="^(2>&1|[12]?(>>?|<)[ ]*[A-Za-z0-9_./-]+)$end"
  local t_sq="^'([^']*)'" t_dq='^"([^"\\$`!]|\\[^'$'\n'']|\$'"$nm"'|\$\{'"$nm"'\})*"' t_var="^(\\\$$nm|\\\$\\{$nm\\})" t_esc='^\\[^'$'\n'']' t_pl="^$pl+"
  if (( ${#s} > 2000 )) || [[ "$s" != *[\*\?\[\$\~]* || "$s" != *\'* || "$cmd" == *$'\\\n'* || "$s" == *$'\r'* ]]; then printf '%s' "$s"; return; fi
  all="${s//[\"\'\\]/}"
  while [[ -n "$r" ]]; do
    if [[ "$r" =~ $t_blank ]]; then tok="${BASH_REMATCH[0]}"; inword=0
    elif [[ "$r" =~ $t_sep ]]; then
      tok="${BASH_REMATCH[0]}"; m="${r:${#tok}:1}"
      [[ "$tok" != $'\n' && "$m" == [\;\|\&] ]] && break
      inword=0; want=1; cw=""
    elif (( ! inword )) && [[ "$r" =~ $t_red ]]; then tok="${BASH_REMATCH[1]}"; inword=1
      (( want )) && break  # a redirection before the command word
    elif (( want )); then
      # The command word: plain characters only, a known command, no assignment.
      [[ "$r" =~ ^([a-z0-9]+)$end ]] || break
      tok="${BASH_REMATCH[1]}"; inword=1
      if [[ "$AK_RESERVED" != *" $tok "* ]]; then
        [[ "$AK_PLAIN_CMDS" == *" $tok "* ]] || break
        cw="$tok"; want=0
      fi
    elif [[ "$r" =~ $t_sq ]]; then
      tok="${BASH_REMATCH[0]}"; text="${BASH_REMATCH[1]}"; m="${r:${#tok}:1}"
      if (( ! inword )) && [[ "$m" == '' || "$m" == [[:space:]\;\|\&] ]] && [[ "$text" == *[\*\?\[\$\~]* ]] && ak_markable "$cw" "$text" "$all" "$s"; then
        for g in '*' '?' '[' '$' '~'; do text="${text//"$g"/$'\x04'"$g"}"; done
        out+="'$text'"; r="${r:${#tok}}"; inword=1; continue
      fi
      inword=1
    elif [[ "$r" =~ $t_dq ]]; then tok="${BASH_REMATCH[0]}"; inword=1
    elif [[ "$r" =~ $t_var ]]; then tok="${BASH_REMATCH[0]}"; inword=1; [[ "${r:${#tok}:1}" == [\[\(] ]] && break
    elif [[ "$r" =~ $t_esc ]]; then tok="${BASH_REMATCH[0]}"; inword=1
    elif [[ "$r" =~ $t_pl ]]; then tok="${BASH_REMATCH[0]}"; (( ! inword )) && [[ "$tok" == =* ]] && break; inword=1
    else break; fi
    out+="$tok"; r="${r:${#tok}}"
  done
  if [[ -n "$r" ]]; then printf '%s' "$s"; else printf '%s' "$out"; fi
}
[[ "$cmd" == *$'\x04'* ]] && ak_block "control character in a command"

# Newlines are command separators in bash (R-14): every remaining newline (also inside quotes or heredoc bodies)
# becomes a separator, so each line is judged as its own command. Conservative: a quoted or heredoc line that looks
# like a blocked command is blocked too.
cm="$(ak_mark "$(ak_cont "$cmd" '')")"; cm="${cm//$'\r'/}"; cm="${cm//$'\n'/ ; }"
c="${cm//$'\x04'/}"
dequote() { tr -d "\"'\\\\"; }
cn="$(printf '%s' "$c" | dequote)"
cnm="$(printf '%s' "$cm" | dequote)"   # the same text with the marks, for the split into command words only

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
# Pattern-based defense in depth, NOT a security boundary: the real controls are the sandbox, the permission deny rules
# and the keyring-exec allowlist (DESIGN.md section 8).
# judge_seg <segment>: walks the tokens bash would execute as commands. It skips redirections (with their target when
# the operator stands alone), assignments (NAME=, NAME+=, NAME[i]=), reserved words (if then else elif do while until
# time ! { ( coproc) and wrappers (sudo doas command builtin exec nohup nice timeout xargs setsid stdbuf ionice flock
# watch chrt taskset unbuffer env) with their options, option arguments and positional arguments, and judges every
# command word it meets: a word built from a glob (* ? [), an expansion ($, backtick) or a tilde is blocked (only
# plain words and literal paths may run), `eval` is blocked, `env` without a command is an environment dump, the
# string of `sh|bash|zsh|dash|ksh -c` and `flock -c` is judged recursively, and keyring tools are blocked by name.
# A reserved word with nothing after it fails closed. Argument globs (ls *.md) stay allowed.
# Sets JCORE to the segment from the final command word on.
JCORE=""
check_word() {
  local w="$1"
  local rest  # a marked character is quoted text; the split can cut a mark from its character
  while [[ "$w" == *$'\x04'* ]]; do rest="${w#*$'\x04'}"; w="${w%%$'\x04'*}_${rest:1}"; done
  [[ "$w" == '[' || "$w" == '[[' || "$w" == '((' ]] && return 0
  if [[ "$w" == *[\*\?\[\$\`]* || "$w" == \~* ]]; then
    ak_block "command word built from a glob, expansion or tilde is not allowed: $w (use a literal path)"
  fi
}
in_list() { local x="$1"; shift; local y; for y in "$@"; do [[ "$x" == "$y" ]] && return 0; done; return 1; }
judge_seg() {
  local -a t=() g=() raw; local x y; read -r -a raw <<< "$1"
  # t: the words without marks, for every rule; g: the same words with marks, for check_word.
  for x in "${raw[@]}"; do y="${x//$'\x04'/}"; [[ -n "$y" ]] && { t+=("$y"); g+=("$x"); }; done
  local n=${#t[@]} i=0 w a b rw=0 so np j k ch cl
  local -a lo
  JCORE=""
  while (( i < n )); do
    w="${t[i]}"
    if [[ "$w" != '((' && "$w" =~ ^[\(\{]+(.+)$ ]]; then
      w="${BASH_REMATCH[1]}"; t[i]="$w"
      [[ "${g[i]}" =~ ^[\(\{]+(.+)$ ]] && g[i]="${BASH_REMATCH[1]}"
    fi
    # Redirections: 2>&1, >out, > out, <<EOF, &>>log, >|f ... (the target is skipped when the operator stands alone).
    if [[ "$w" =~ ^[0-9]*(\<\<\<|\<\<-|\<\<|\>\>|\<\&|\>\&|\&\>\>|\&\>|\<\>|\>\||\<|\>)(.*)$ ]]; then
      [[ -z "${BASH_REMATCH[2]}" ]] && i=$((i+1))
      i=$((i+1)); continue
    fi
    if [[ "$w" =~ ^[A-Za-z_][A-Za-z0-9_]*(\[[^]]*\])?\+?= ]]; then rw=0; i=$((i+1)); continue; fi   # `do f=$a` is complete
    case "$w" in
      if|then|else|elif|do|while|until|'!'|'{'|'('|coproc) rw=1; i=$((i+1)); continue;;
      time) rw=1; i=$((i+1)); [[ "${t[i]:-}" == -p ]] && i=$((i+1)); continue;;
      fi|done|'esac'|'}'|')'|'))') rw=0; i=$((i+1)); continue;;
      eval) ak_block "eval is not allowed; run the command directly";;
    esac
    check_word "${g[i]}"
    b="${w##*/}"
    case "$b" in
      secret-tool|keyring|gnome-keyring|gnome-keyring-daemon|kwallet*|age-keygen)
        ak_block "keyring, keyring wrapper and age identity access is owner-only";;
      age|rage)
        for a in "${t[@]:i+1}"; do [[ "$a" == -d || "$a" == --decrypt || "$a" =~ ^-[a-zA-Z]*d[a-zA-Z]*$ ]] && ak_block "decrypting backups is owner-only"; done;;
      sh|bash|zsh|dash|ksh|mksh)
        j=$((i+1))
        while (( j < n )) && [[ "${t[j]}" == [-+]* ]]; do
          [[ "${t[j]}" == -- ]] && break
          if [[ "${t[j]}" =~ ^-[a-zA-Z]*c[a-zA-Z]*$ ]]; then judge_seg "${t[*]:j+1}"; return 0; fi
          [[ "${t[j]}" == -o || "${t[j]}" == +o ]] && j=$((j+1))
          j=$((j+1))
        done;;
    esac
    if [[ "$b" == env ]]; then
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
            cl="${a#-}"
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
    so=""; lo=(); np=0
    case "$b" in
      sudo) so="ugCDhprtUT"; lo=(--user --group --close-from --chdir --host --prompt --role --type --other-user --command-timeout);;
      doas) so="uC";;
      command|builtin|nohup|setsid|unbuffer) ;;
      exec) so="a";;
      nice) so="n"; lo=(--adjustment);;
      timeout) so="sk"; lo=(--signal --kill-after); np=1;;
      xargs) so="adEILnPs"; lo=(--arg-file --delimiter --eof --replace --max-lines --max-args --max-procs --max-chars --process-slot-var);;
      stdbuf) so="ioe"; lo=(--input --output --error);;
      ionice) so="cnpPu"; lo=(--class --classdata --pid --pgid --uid);;
      flock) so="wE"; lo=(--wait --timeout --conflict-exit-code); np=1;;
      watch) so="n"; lo=(--interval);;
      chrt) so="TPD"; lo=(--sched-runtime --sched-period --sched-deadline); np=2;;
      taskset) np=1;;
      *) break;;   # a real command word
    esac
    # Wrapper: skip its options and option arguments, then its positional arguments, then judge what it runs.
    i=$((i+1))
    while (( i < n )); do
      a="${t[i]}"
      [[ "$a" == -- ]] && { i=$((i+1)); break; }
      if [[ "$b" == flock && ( "$a" == -c || "$a" == --command ) ]]; then judge_seg "${t[*]:i+1}"; return 0; fi
      [[ "$b" == flock && "$a" == --command=* ]] && { judge_seg "${a#--command=} ${t[*]:i+1}"; return 0; }
      if [[ "$a" == --*=* ]]; then i=$((i+1)); continue; fi
      if [[ "$a" == --* ]]; then in_list "$a" "${lo[@]}" && i=$((i+1)); i=$((i+1)); continue; fi
      if [[ "$a" == -?* ]]; then
        cl="${a#-}"
        for (( k=0; k<${#cl}; k++ )); do
          ch="${cl:k:1}"
          if [[ "$so" == *"$ch"* ]]; then [[ -z "${cl:k+1}" ]] && i=$((i+1)); break; fi
        done
        i=$((i+1)); continue
      fi
      break
    done
    if (( np == 1 && i < n )); then i=$((i+1)); fi
    # flock FILE -c CMD: options may follow the lock file.
    if [[ "$b" == flock ]] && (( i < n )); then
      while (( i < n )) && [[ "${t[i]}" == -* ]]; do
        [[ "${t[i]}" == -c || "${t[i]}" == --command ]] && { judge_seg "${t[*]:i+1}"; return 0; }
        [[ "${t[i]}" == --command=* ]] && { judge_seg "${t[i]#--command=} ${t[*]:i+1}"; return 0; }
        [[ "${t[i]}" =~ ^-[wE]$ || "${t[i]}" == --wait || "${t[i]}" == --timeout || "${t[i]}" == --conflict-exit-code ]] && i=$((i+1))
        i=$((i+1))
      done
    fi
    if (( np == 2 && i < n )) && [[ "${t[i]}" =~ ^[0-9]+$ ]]; then i=$((i+1)); fi   # chrt priority
    rw=0
  done
  if (( i >= n )); then (( rw )) && ak_block "incomplete command after a reserved word"; return 0; fi
  JCORE="${t[*]:i}"
}
# Operator split that keeps redirections intact (2>&1, &>, >| are not command separators).
split_ops() { # split_ops <sed alternation of separators>
  printf '%s' "$cnm" | sed -E 's/>&/>\x02/g; s/<&/<\x02/g; s/&>/\x02>/g; s/>\|/>\x03/g' | sed -E "s/$1/\n/g" | tr '\002\003' '&|'
}
# Top-level segments (split on operators only, so `$X args` and `$(...) args` keep their command position).
while IFS= read -r tseg; do
  judge_seg "$tseg"
done <<< "$(split_ops '(\&\&|\|\||[;|&])')"

# ---------- Segment rules ----------
segments="$(split_ops '(\&\&|\|\||\$\(|[;|&()`])')"
while IFS= read -r seg; do
  seg="$(printf '%s' "$seg" | sed -E 's/^[[:space:]]+//; s/[[:space:]]+$//')"
  [[ -z "$seg" ]] && continue
  # Drop grouping, assignments, wrappers and `env [options] [NAME=value]` to find the command word (judge_seg
  # blocks env dumps and glob/expansion command words, also inside $(...) and backticks).
  judge_seg "$seg"; core="$JCORE"; seg="${seg//$'\x04'/}"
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
        printf '%s' "$core" | grep -Eq '[[:space:]/+](main|master|HEAD)$' && ak_block "push to main/master (any ref spelling) is never allowed; push a branch and open a PR"
      fi
      printf '%s' "$args" | grep -Eq '(^|[[:space:]])-c[[:space:]]|--up[a-z-]*|--receive-p[a-z-]*|--ext[a-z-]*|--output(=|[[:space:]])|--exec(=|[[:space:]])' \
        && ak_block "git with config override or exec/output flags is not allowed"
      printf '%s' "$args" | grep -Eq '(^|[[:space:]])credential([[:space:]]|$)' && ak_block "git credential helpers are never invoked";;
    gh)
      printf '%s' "$args" | grep -Eq 'auth[[:space:]]+token|--show-token' && ak_block "printing GitHub tokens is never allowed"
      # R-43: the short token-display option, alone or combined (-t, -at, -ta), anywhere after `auth status`
      printf '%s' "$args" | grep -Eq 'auth[[:space:]]+status([[:space:]].*)?[[:space:]]-[a-zA-Z]*t[a-zA-Z]*([[:space:]=]|$)' \
        && ak_block "printing GitHub tokens is never allowed";;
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
