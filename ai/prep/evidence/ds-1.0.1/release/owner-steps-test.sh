#!/usr/bin/env bash
# Runs the blocks 2 and 3 of owner-steps.md as they are written, without GitHub: "origin" is a local bare repository, the key is a new
# throwaway key in a temporary home, and `gh` is a stand-in that answers from that repository. Nothing is pushed or published.
# Usage: bash ai/prep/evidence/ds-1.0.1/release/owner-steps-test.sh <commit>   (a commit with the tested design folder and the reviewed notes)
set -uo pipefail
ROOT="$(git rev-parse --show-toplevel)" || exit 2
COMMIT="$(git -C "$ROOT" rev-parse "$1^{commit}")" || exit 2
DOC="$ROOT/ai/prep/evidence/ds-1.0.1/release/owner-steps.md"
W="$(mktemp -d)" || exit 2
pass=0; fail=0
result() { if [[ "$1" == 0 ]]; then pass=$((pass+1)); echo "PASS $2"; else fail=$((fail+1)); echo "FAIL $2"; fi; }
block() { awk -v n="$1" '/^```bash$/ { k++; on = (k == n); next } /^```$/ { on = 0 } on' "$DOC"; }
block 2 > "$W/2.sh"; block 3 > "$W/3.sh"
if ! grep -q 'step 2 complete' "$W/2.sh" || ! grep -q 'step 3 complete' "$W/3.sh"; then echo "the blocks were not found"; exit 2; fi
if grep -n '#' "$W/2.sh" "$W/3.sh"; then echo "a comment in a block: an interactive zsh does not know comments"; exit 2; fi

mkdir "$W/bin"
cat > "$W/bin/gh" <<'GH'
#!/usr/bin/env bash
# Stand-in: `api .../commits/main`, `api .../git/ref/tags/<tag>`, `api .../git/tags/<object>` and `release create`.
set -euo pipefail
echo "gh $*" >> "$GH_LOG"
if [[ "$1 $2" == "release create" ]]; then [[ " $* " == *" --repo github.com/D-Abdullah/Ak-Core --verify-tag "* ]] || exit 1; test -s notes.md; test -s SHA256SUMS; test -s ak-default-1.0.1.tar.gz; exit 0; fi
[[ "$1 $2 $3" == "api --hostname github.com" ]] || exit 1
case "$4" in
  repos/D-Abdullah/Ak-Core/commits/main) git -C "$GH_ORIGIN" rev-parse refs/heads/main ;;
  repos/D-Abdullah/Ak-Core/git/ref/tags/*) git -C "$GH_ORIGIN" rev-parse --verify "refs/tags/${4##*/}" ;;
  repos/D-Abdullah/Ak-Core/git/tags/*) git -C "$GH_ORIGIN" cat-file -e "${4##*/}"; echo "${GH_VERIFIED:-true}" ;;
  *) exit 1 ;;
esac
GH
chmod +x "$W/bin/gh"

n=0
setup() { # a new origin, a new clone, a new home with a new key
  n=$((n+1)); T="$W/$n"; mkdir -p "$T/home/.ssh"
  ssh-keygen -q -t ed25519 -N '' -C test -f "$T/home/.ssh/id_rsa"
  git init -q --bare -b main "$T/origin.git"; git -C "$ROOT" push -q "$T/origin.git" "$COMMIT:refs/heads/main"
  git clone -q "$T/origin.git" "$T/repo"; : > "$T/gh.log"
  HOME="$T/home" git config --global user.name Test; HOME="$T/home" git config --global user.email test@example.invalid
  HOME="$T/home" git config --global "url.$T/origin.git.insteadOf" git@github.com:D-Abdullah/Ak-Core.git # no test can reach GitHub
}
commit() { # <file> <text>: one more commit on main of origin
  git clone -q "$T/origin.git" "$T/other"; echo "$2" >> "$T/other/$1"; git -C "$T/other" -c user.name=T -c user.email=t@example.invalid commit -qam later; git -C "$T/other" push -q origin main; rm -rf "$T/other"
}
run() { # <block> [VAR=value ...]: the block as it is pasted; the shell is $SH
  local b="$1"; shift
  (cd "$T/repo" && env HOME="$T/home" PATH="$W/bin:$PATH" TMPDIR="$T" GH_LOG="$T/gh.log" GH_ORIGIN="$T/origin.git" "$@" "$SH" "$W/$b.sh") > "$T/out-$b" 2>&1
  [[ "$(tail -n 1 "$T/out-$b")" == "step $b complete" ]]
}
remote_tag() { git -C "$T/origin.git" rev-parse -q --verify refs/tags/ak-default-v1.0.1 > /dev/null; }
published() { grep -q '^gh release create' "$T/gh.log"; }
ok() { if "$@"; then echo 0; else echo 1; fi; }
no() { if "$@"; then echo 1; else echo 0; fi; }
both() { [[ "$1$2" == 00 ]] && echo 0 || echo 1; }

for SH in bash zsh; do
  command -v "$SH" > /dev/null || { result 1 "$SH: not installed"; continue; }
  setup; a="$(ok run 2)"; result "$(both "$a" "$(ok remote_tag)")" "$SH: block 2 signs and pushes the tag"
  a="$(ok run 3)"; result "$(both "$a" "$(ok published)")" "$SH: block 3 builds and publishes"
  a="$(no run 2)"; result "$a" "$SH: block 2 a second time stops"
  setup; commit design/ak-default/README.md x; a="$(no run 2)"; result "$(both "$a" "$(no remote_tag)")" "$SH: another design folder on main: no tag"
  setup; commit ai/prep/evidence/ds-1.0.1/release/release-notes.md x; a="$(no run 2)"; result "$(both "$a" "$(no remote_tag)")" "$SH: other release notes on main: no tag"
  setup; git -C "$T/repo" tag ak-default-v1.0.1; a="$(no run 2)"; result "$(both "$a" "$(no remote_tag)")" "$SH: the tag exists here: it is not pushed"
  setup; git -C "$T/origin.git" tag ak-default-v1.0.1 main; a="$(no run 2)"; result "$(both "$a" "$(no git -C "$T/repo" rev-parse -q --verify refs/tags/ak-default-v1.0.1)")" "$SH: the tag exists on GitHub: no second one"
  setup; git clone -q --bare "$T/origin.git" "$T/fork.git"; git -C "$T/repo" remote set-url origin "$T/fork.git"; a="$(ok run 2)"; b="$(ok remote_tag)"; c="$(no git -C "$T/fork.git" rev-parse -q --verify refs/tags/ak-default-v1.0.1)"
  result "$(both "$(both "$a" "$b")" "$c")" "$SH: origin is a fork: the tag goes to the named repository only"
  setup; ssh-keygen -q -t ed25519 -N '' -C other -f "$T/other"; cp "$T/other" "$T/home/.ssh/id_rsa"; a="$(no run 2)"; result "$(both "$a" "$(no remote_tag)")" "$SH: the private key does not belong to the public key: no push"
  setup; a="$(no run 2 GH_VERIFIED=false)"; result "$a" "$SH: GitHub does not verify the signature: block 2 stops"
  a="$(no run 3 GH_VERIFIED=false)"; result "$(both "$a" "$(no published)")" "$SH: the same in block 3: nothing is published"
  setup; run 2; git -C "$T/origin.git" tag -f ak-default-v1.0.1 main > /dev/null; a="$(no run 3)"; result "$(both "$a" "$(no published)")" "$SH: another tag object on GitHub: nothing is published"
  setup; a="$(no run 3)"; result "$(both "$a" "$(no published)")" "$SH: block 3 without a tag: nothing is published"
done
rm -rf "$W"
echo "SUMMARY pass=$pass fail=$fail (commit $(git -C "$ROOT" rev-parse --short "$COMMIT"))"
(( fail == 0 ))
