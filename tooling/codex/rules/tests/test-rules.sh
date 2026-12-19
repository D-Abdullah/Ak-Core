#!/usr/bin/env bash
# Self-test for the Codex execpolicy rules (global + AK-Core project layer). Needs the codex CLI.
# Usage: tooling/codex/rules/tests/test-rules.sh [global.rules] [project.rules]   (exit 0 = all pass)
set -uo pipefail
D="$(cd "$(dirname "$0")/.." && pwd)"
G="$(realpath "${1:-$D/ak-protected.rules}")"
P="$(realpath "${2:-$D/../../../.codex/rules/ak-project.rules}")"
command -v codex >/dev/null 2>&1 || { echo "codex CLI not found" >&2; exit 2; }
pass=0; fail=0
chk() { # chk <rules-file> <expected decision> <command...>
  local f="$1" exp="$2"; shift 2
  local got
  got="$(codex execpolicy check --rules "$f" -- "$@" 2>&1 | jq -r '.decision // "none"' 2>/dev/null)"
  if [[ "$got" == "$exp" ]]; then pass=$((pass+1)); else fail=$((fail+1)); echo "FAIL ${f##*/}: expected $exp got ${got:-error}: $*"; fi
}
while read -r exp line; do
  [[ -z "$exp" || "$exp" == \#* ]] && continue
  read -r -a argv <<< "$line"; chk "$G" "$exp" "${argv[@]}"
done <<'EOF'
forbidden git push origin main
forbidden git push origin master
forbidden git push origin HEAD:main
forbidden git push origin HEAD:refs/heads/main
forbidden git push origin +main
forbidden git push -u origin main
forbidden git push --set-upstream origin main
forbidden git push --set-upstream origin HEAD:master
forbidden git push --no-verify origin main
forbidden git push -u --no-verify origin main
forbidden git push -f
forbidden git push --force origin x
forbidden git push --force-with-lease origin x
forbidden git push --mirror
forbidden git push --delete origin x
forbidden gh pr merge 1
forbidden gh auth token
forbidden gh auth status -t
forbidden gh auth status --show-token
forbidden gh auth status --show-token=true
prompt gh auth status -h github.com -t
prompt gh auth status --hostname github.com --show-token
prompt gh auth status -a -t
prompt gh auth status --hostname=github.com -t
prompt gh auth status -at
prompt gh auth status -ht
prompt gh auth status --json hosts
prompt gh auth login
prompt gh auth switch -u x
forbidden secret-tool lookup service ak-setup account X
forbidden keyring-exec.sh X -- npx foo
forbidden age -d -i id.txt backup.tar.zst.age
forbidden age-keygen -y id.txt
prompt git push origin feature/x
prompt git push -u origin agent/codex/t1
forbidden git push origin main --force
prompt git push origin feature/x --force
prompt git -C . push origin main
prompt git tag v1
prompt gh release create v1
none git status
prompt gh auth status
none ls -la
none pnpm install
EOF
while read -r exp line; do
  [[ -z "$exp" || "$exp" == \#* ]] && continue
  read -r -a argv <<< "$line"; chk "$P" "$exp" "${argv[@]}"
done <<'EOF'
forbidden ak approve AK-SPEC
forbidden pnpm ak approve AK-SPEC
forbidden npx ak approve AK-SPEC
forbidden node ak.js approve AK-SPEC
forbidden pnpm exec ak approve AK-SPEC
none pnpm ak state
none ak status
EOF
# The global layer must stay project-agnostic (D-13): no gate-approval rule there.
chk "$G" none pnpm ak approve AK-SPEC
echo "codex rules self-test: pass=$pass fail=$fail"
(( fail == 0 ))
