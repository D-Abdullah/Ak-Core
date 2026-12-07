#!/usr/bin/env bash
# PreToolUse(Bash): block destructive, secret-reading, unpinned-install and gate-approval commands.
# Source: AK-CORE.md 24.4; AK-PREP prompt PREP-01.4; independent review ai/prep/reviews/PREP-01-independent-review.md.
# Pattern matching is defense in depth, not a sandbox: binding controls are permission deny rules, CODEOWNERS and
# branch protection. Rules whose reason starts with "[project]" are AK-Core project rules and are stripped from the
# global copy by tooling/install-agent-setup.sh (D-13).
source "$(dirname "$0")/lib.sh"
ak_require_jq
cmd="$(ak_field '.tool_input.command')"
[[ -z "$cmd" ]] && exit 0
c="$(printf '%s' "$cmd" | tr '\n' ' ')"
# De-obfuscated view: drop quotes and backslashes so `.e''nv` or `p\ush` still match (review R-11).
cn="$(printf '%s' "$c" | tr -d "\"'\\\\")"
first="$(printf '%s' "$cn" | sed -E 's/^[[:space:]]*//; s/[[:space:]].*//')"

# Each rule: ERE pattern (grep -E, applied to the de-obfuscated command) <TAB> reason. First match blocks.
RULES=$(cat <<'RULES_EOF'
(^|[;&|(]|[[:space:]])rm[[:space:]]+(-[a-zA-Z]*[rR][a-zA-Z]*|--recursive)[^;&|]*[[:space:]](/|/\*|~|~/[^[:space:]]*|\$HOME[^[:space:]]*|\$\{HOME\}[^[:space:]]*|/home/[^[:space:]]*|\.\.[^[:space:]]*)([[:space:]]|$|[;&|])	recursive delete of /, a home path or a parent directory
(curl|wget)[^|]*\|[[:space:]]*(sudo[[:space:]]+)?(ba|z|da|k)?sh([[:space:]]|$)	piping a download into a shell is never allowed
@latest([[:space:]]|$)	@latest is never allowed; pin an exact version
(~|\$HOME|\$\{HOME\}|/home/[^/[:space:]]+|/root)/\.(ssh|aws|gnupg|kube|netrc|git-credentials|docker/config\.json|config/gh/hosts\.yml|pgpass)	credential stores in the home directory are never read
(\.credentials|\.codex/auth|\.netrc|\.git-credentials|gh/hosts\.yml|\.pgpass|id_(rsa|ed25519|ecdsa)([[:space:]]|$))	credential files are never read
/proc/[^/[:space:]]+/environ	reading a process environment can leak secrets
(^|[;&|(][[:space:]]*)(env|printenv|export[[:space:]]+-p|declare[[:space:]]+-x|set)[[:space:]]*($|[|;&>])	dumping the environment can leak secrets
(^|[;&|(][[:space:]]*)printenv[[:space:]]	reading environment variables through printenv is not allowed
(^|[^A-Za-z0-9_-])ak[[:space:]]+approve	[project] gate approval is owner-only
codex[^;&|]*(danger-full-access|--dangerously-bypass-approvals-and-sandbox|--yolo)	Codex with sandbox-bypass flags is never allowed
(find[[:space:]][^;&|]*[[:space:]]-(exec|execdir|ok|okdir|delete|fprint)|rg[[:space:]][^;&|]*--pre|sort[[:space:]][^;&|]*--com|awk[[:space:]][^;&|]*system[[:space:]]*\()	exec-capable flag on a read-only tool; use a dedicated command instead
git[[:space:]]+(-c[[:space:]]|[^;&|]*[[:space:]]--(up|rec|ext|out|exec|conf)[a-z-]*)	git with config override or exec/output flags is not allowed
RULES_EOF
)

while IFS=$'\t' read -r re reason; do
  [[ -z "$re" ]] && continue
  printf '%s' "$cn" | grep -Eq -- "$re" && ak_block "${reason#\[project\] }"
done <<< "$RULES"

# git push: any segment that runs git ... push (review R-01: -C, global options, combined short flags, refspecs).
segments="$(printf '%s' "$cn" | sed -E 's/(\&\&|\|\||;|\|)/\n/g')"
while IFS= read -r seg; do
  printf '%s' "$seg" | grep -Eq '(^|[[:space:]/])git([[:space:]]|$)' || continue
  printf '%s' "$seg" | grep -Eq '[[:space:]]push([[:space:]]|$)' || continue
  printf '%s' "$seg" | grep -Eq '[[:space:]](-[a-zA-Z]*f[a-zA-Z]*|--force[^[:space:]]*|--mirror|--all|--delete|--prune|-d)([[:space:]]|$)|[[:space:]]:?\+[^[:space:]]+' \
    && ak_block "force, mirror, delete or all-branches push is never allowed"
  printf '%s' "$seg" | grep -Eq '([[:space:]:]|refs/heads/)(main|master)([[:space:]]|$)' \
    && ak_block "push to main/master is never allowed; push a branch and open a PR"
done <<< "$segments"

# .env files (except *.example). Allowed contexts: commit messages, .gitignore edits, grep/rg exclusions (review R-12).
if printf '%s' "$cn" | sed -E 's/\.env[.A-Za-z0-9_-]*\.example//g' | grep -Eq '(^|[[:space:]/=<>])\.(env|\[e\]nv|e\?v|en\?|e\*|en\*)([.][A-Za-z0-9_*?-]+)*([[:space:];|&]|$)'; then
  if ! { [[ "$first" == git ]] && printf '%s' "$cn" | grep -Eq '[[:space:]]commit([[:space:]]|$)'; } \
     && ! printf '%s' "$cn" | grep -Eq '>>?[[:space:]]*[^[:space:]]*\.gitignore([[:space:]]|$)|--(exclude|glob|iglob)[= ]' ; then
    ak_block "reading or writing .env files is never allowed"
  fi
fi

# Database destruction (documentation searches with grep/rg are allowed).
if [[ "$first" != grep && "$first" != rg ]] && printf '%s' "$cn" | grep -Eiq 'DROP[[:space:]]+(DATABASE|SCHEMA)'; then
  ak_block "dropping a database or schema is not allowed"
fi

# [project] Codex only through tooling/agents adapters (help output is allowed).
if [[ -n "${AK_GUARD_PROJECT_RULES:-1}" && "${AK_GUARD_PROJECT_RULES:-1}" != 0 && "$first" != grep && "$first" != rg ]] \
   && printf '%s' "$cn" | grep -Eq '(^|[;&|(][[:space:]]*|[[:space:]])codex[[:space:]]+(exec|e)([[:space:]]|$)' \
   && ! printf '%s' "$cn" | grep -Eq '[[:space:]](--help|-h)([[:space:]]|$)'; then
  ak_block "call Codex only through tooling/agents/run-codex-review.sh or run-codex-task.sh"
fi

# Global npm installs must pin an exact version (pkg@x.y.z).
if printf '%s' "$cn" | grep -Eq '(^|[;&|[:space:]])npm[[:space:]]+(i|install|add)[[:space:]]' \
   && printf '%s' "$cn" | grep -Eq '[[:space:]](-g|--global)([[:space:]]|$)'; then
  pkgs="$(printf '%s' "$cn" | sed -E 's/.*npm[[:space:]]+(i|install|add)[[:space:]]+//; s/[;&|].*//' | tr ' ' '\n' | grep -vE '^-|^$' || true)"
  while read -r p; do
    [[ -z "$p" ]] && continue
    printf '%s' "$p" | grep -Eq '@[0-9]+\.[0-9]+\.[0-9]+([-+][0-9A-Za-z.]+)?$' || ak_block "global npm install without an exact version: $p"
  done <<< "$pkgs"
fi
exit 0
