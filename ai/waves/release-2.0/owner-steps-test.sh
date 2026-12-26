#!/usr/bin/env bash
# Runs fill.sh and the four blocks of owner-release.md and owner-copy.md as they are written, without GitHub: the repository is a local bare
# one, the signing key is a new throwaway key in a temporary home, `gh` is a stand-in, and Git may use local files only. Each block goes into
# an interactive bash and an interactive zsh, as a paste would. Nothing is signed with a real key, pushed or published.
# The release commit does not exist yet, so the test makes one of its own from HEAD: an approval row, the release constants and the texts.
# It does not run the design build or the gate on it.
# Usage: bash ai/waves/release-2.0/owner-steps-test.sh [bash|zsh ...]      KEEP=1 keeps the temporary folder.
set -uo pipefail
HERE="$(cd -- "$(dirname -- "$0")" && pwd -P)"
ROOT="$(git -C "$HERE" rev-parse --show-toplevel)" || exit 2
W="$(mktemp -d "${TMPDIR:-/tmp}/ak-release-test.XXXXXX")" || exit 2
W="$(cd -- "$W" && pwd -P)"
cleanup() { if [[ "${KEEP:-0}" == 1 ]]; then echo "kept: $W"; else rm -rf -- "$W"; fi; }
trap cleanup EXIT
NODE="$(command -v node)" || exit 2
SHELLS=("$@"); (( $# )) || SHELLS=(bash zsh)
V=2.0.0
TAG=ak-default-v$V
AKURL=git@github.com:D-Abdullah/Ak-Core.git
pass=0
fail=0

# ── The stand-in for gh. Its state is below $GH_STATE: keys, releases/<tag>/ and github/<owner>/<name>.git with a file "visibility".
mkdir -p "$W/bin"
cat > "$W/bin/gh" <<'GH'
#!/usr/bin/env bash
set -euo pipefail
echo "gh $*" >> "$GH_STATE/gh.log"
origin="$GH_STATE/origin.git"
if [[ "$1" == release ]]; then
  cmd=$2 tag=$3; shift 3
  R="$GH_STATE/releases/$tag"
  repo="" json="" dir="" notes="" files=() verify=0
  while (( $# )); do
    case "$1" in
      --repo) repo=$2; shift ;; --json) json=$2; shift ;; --jq) shift ;; --dir) dir=$2; shift ;;
      --title) shift ;; --notes-file) notes=$2; shift ;; --verify-tag) verify=1 ;; *) files+=("$1") ;;
    esac
    shift
  done
  [[ "$repo" == github.com/D-Abdullah/Ak-Core ]] || exit 1
  case "$cmd" in
    create)
      (( verify )) || exit 1
      git -C "$origin" rev-parse -q --verify "refs/tags/$tag" > /dev/null || exit 1
      [[ ! -e "$R" ]] || exit 1
      [[ -z "${GH_CREATE_FAIL:-}" ]] || { echo "HTTP 500" >&2; exit 1; }
      test -s "$notes"
      mkdir -p "$R/assets"
      for f in "${files[@]}"; do cp "$f" "$R/assets/"; done
      cp "$notes" "$R/notes.md"
      echo "${GH_DRAFT:-false}" > "$R/draft" ;;
    download)
      cp "$R"/assets/* "$dir/"
      [[ -z "${GH_TAMPER:-}" ]] || echo changed >> "$dir/SHA256SUMS" ;;
    view) [[ -d "$R" && "$json" == isDraft ]] || exit 1; cat "$R/draft" ;;
    *) exit 1 ;;
  esac
  exit 0
fi
if [[ "$1 $2" == "repo create" ]]; then
  [[ "$3" == github.com/*/* && "$4" == --private && $# == 4 ]] || exit 1
  B="$GH_STATE/github/${3#github.com/}.git"
  [[ ! -e "$B" ]] || { echo "Name already exists on this account" >&2; exit 1; }
  git init -q --bare -b main "$B"
  echo "${GH_NEW_VISIBILITY:-private}" > "$B/visibility"
  [[ -z "${GH_COPY_PUSH_REFUSED:-}" ]] || { printf '#!/bin/sh\nexit 1\n' > "$B/hooks/pre-receive"; chmod +x "$B/hooks/pre-receive"; }
  exit 0
fi
[[ "$1 $2 $3" == "api --hostname github.com" ]] || exit 1
path=$4; shift 4
jq=""
while (( $# )); do case "$1" in --jq) jq=$2; shift ;; --paginate) ;; *) exit 1 ;; esac; shift; done
case "$path" in
  users/D-Abdullah/ssh_signing_keys) cat "$GH_STATE/keys" ;;
  repos/D-Abdullah/Ak-Core/commits/main) echo "${GH_STALE_MAIN:-$(git -C "$origin" rev-parse refs/heads/main)}" ;;
  repos/D-Abdullah/Ak-Core/git/ref/tags/*) git -C "$origin" rev-parse -q --verify "refs/tags/${path##*/}" ;;
  repos/D-Abdullah/Ak-Core/git/tags/*) git -C "$origin" cat-file -e "${path##*/}"; echo "${GH_VERIFIED:-true}" ;;
  repos/*/*/commits/main) p=${path#repos/}; git -C "$GH_STATE/github/${p%/commits/main}.git" rev-parse -q --verify refs/heads/main ;;
  repos/*/*)
    B="$GH_STATE/github/${path#repos/}.git"
    [[ -d "$B" ]] || { echo '{"message":"Not Found"}'; exit 1; }
    case "$jq" in
      .private) if [[ "$(cat "$B/visibility")" == public ]]; then echo false; else echo true; fi ;;
      .visibility) cat "$B/visibility" ;;
      *) echo '{}' ;;
    esac ;;
  *) exit 1 ;;
esac
GH
chmod +x "$W/bin/gh"
# node as it is, except that a test can spoil the copy just before its check.
cat > "$W/bin/node" <<NODEW
#!/usr/bin/env bash
if [[ -n "\${SPOIL_COPY:-}" && "\${1:-}" == */check-copy.mjs ]]; then echo spoiled >> "\$2/README.md"; fi
exec "$NODE" "\$@"
NODEW
chmod +x "$W/bin/node"

# ── A home without anything of the person who runs the test: own Git settings, own key, no agent, no network protocol.
mkdir -p "$W/home/.ssh"
ssh-keygen -q -t ed25519 -N '' -C test -f "$W/home/.ssh/id_rsa" || exit 2
ssh-keygen -q -t ed25519 -N '' -C other -f "$W/other-key" || exit 2
clean_env=(env -i "PATH=$W/bin:$(dirname -- "$NODE"):/usr/local/bin:/usr/bin:/bin" "HOME=$W/home" LANG=C.UTF-8 GIT_ALLOW_PROTOCOL=file GIT_CONFIG_NOSYSTEM=1)
gitc() { "${clean_env[@]}" git "$@"; }
gitc config --global user.name Test
gitc config --global user.email test@example.invalid
gitc config --global init.defaultBranch main

# ── The simulated release commit, on top of HEAD, with the release folder as it is in the working copy now.
git clone -q --no-hardlinks "$ROOT" "$W/src" || exit 2
git -C "$W/src" checkout -q --detach "$(git -C "$ROOT" rev-parse HEAD)" || exit 2
BASE="$(git -C "$W/src" rev-parse HEAD)"
mkdir -p "$W/src/ai/waves/release-2.0" && cp "$HERE"/*.md "$HERE"/fill.sh "$W/src/ai/waves/release-2.0/"
DS="$W/src/design/ak-default"
sed -i -e "s/^export const LAST_RELEASE = {[^}]*}/export const LAST_RELEASE = { version: '$V', date: '2027-01-02', decision: 'PD-900' }/" \
  -e "s/^export const RELEASE_STATUS: string = '[^']*'/export const RELEASE_STATUS: string = 'APPROVED by the owner 2027-01-02 (PD-900)'/" "$DS/source/tokens/release.ts"
echo '| PD-900 | 2027-01-02 | **The release of AK Default 2.0.0 is approved.** Row of the test. | test |' >> "$W/src/ai/DECISIONS.md"
for f in README.md governance/migration.md governance/governance.md governance/phone-test.md foundations/06-component-inventory.md tokens.json; do
  sed -i -e 's/[Nn]ot released yet/released/g' -e 's/pending owner approval/approved/g' "$DS/$f"
done
git -C "$W/src" add -A
(cd "$W/src" && bash tooling/validators/ds-checksums.sh) > "$W/sums.log" 2>&1 || { cat "$W/sums.log"; exit 2; }
git -C "$W/src" add -A
git -C "$W/src" -c user.name=Test -c user.email=test@example.invalid commit -q -m "test: the release commit" || exit 2
REL="$(git -C "$W/src" rev-parse HEAD)"
git init -q --bare -b main "$W/origin.git"
git -C "$W/src" push -q "$W/origin.git" "$REL:refs/heads/main" || exit 2

result() { # <0 or 1> <name>
  if [[ "$1" == 0 ]]; then pass=$((pass+1)); echo "PASS $SH: $2"; else
    fail=$((fail+1)); echo "FAIL $SH: $2"; [[ -z "${T:-}" ]] || { echo "  exit $RC"; tail -n 4 "$T/err" 2> /dev/null | cut -c1-200 | sed 's/^/  | /'; }
  fi
}
check() { local name=$1; shift; local c; for c in "$@"; do if ! eval "$c"; then echo "  not true: $c"; result 1 "$name"; return; fi; done; result 0 "$name"; }

block() { # <document> <n>: the n-th ```bash block
  awk -v n="$2" '/^```bash$/ { k++; on = (k == n); next } /^```$/ { on = 0 } on' "$1"
}

n=0
setup() { # a new origin, clone, stand-in state and folder for the copy
  n=$((n+1)); T="$W/case$n"; mkdir -p "$T/releases" "$T/github"; : > "$T/gh.log"
  cp -a "$W/origin.git" "$T/origin.git"
  gitc clone -q --no-checkout "$T/origin.git" "$T/repo"
  gitc -C "$T/repo" read-tree HEAD
  cut -d ' ' -f 1,2 "$W/home/.ssh/id_rsa.pub" > "$T/keys"
  rm -f "$W/home/.ssh/id_rsa"*
  cp "$W/key" "$W/home/.ssh/id_rsa"; cp "$W/key.pub" "$W/home/.ssh/id_rsa.pub"
  gitc config --global --unset-all gpg.ssh.program 2> /dev/null
  gitc config --global --remove-section "url.$W/case$((n-1))/origin.git" 2> /dev/null
  gitc config --global --remove-section "url.$W/case$((n-1))/github/" 2> /dev/null
  gitc config --global "url.$T/origin.git.insteadOf" "$AKURL"
  gitc config --global "url.$T/github/.insteadOf" git@github.com:
  COPY="$T/project"; NAME=acct/proj
}
cp "$W/home/.ssh/id_rsa" "$W/key"; cp "$W/home/.ssh/id_rsa.pub" "$W/key.pub"

add_commit() { # <path> <text> [replace]: one more commit on main of origin
  local g="$T/origin.git" idx="$T/index" blob tree c
  GIT_INDEX_FILE=$idx gitc_i -C "$g" read-tree main
  blob="$( { [[ "${3:-}" == replace ]] || gitc -C "$g" show "main:$1" 2> /dev/null; printf '%s\n' "$2"; } | gitc -C "$g" hash-object -w --stdin)"
  GIT_INDEX_FILE=$idx gitc_i -C "$g" update-index --add --cacheinfo "100644,$blob,$1"
  tree="$(GIT_INDEX_FILE=$idx gitc_i -C "$g" write-tree)"
  c="$(gitc -C "$g" commit-tree "$tree" -p main -m later)"
  gitc -C "$g" update-ref refs/heads/main "$c"
}
gitc_i() { "${clean_env[@]}" "GIT_INDEX_FILE=$GIT_INDEX_FILE" git "$@"; }

paste() { # <file with a block> [VAR=value ...]: into an interactive shell; sets RC, $T/out and $T/err
  local file=$1; shift
  local sh=("$SH" --norc --noprofile -i); [[ "$SH" == zsh ]] && sh=(zsh -f -i)
  (cd "$T/repo" && "${clean_env[@]}" "TMPDIR=$T" "GH_STATE=$T" "$@" setsid -w "${sh[@]}" < "$file") > "$T/out" 2> "$T/err"
  RC=$?
}
run() { # <step 1..4> [VAR=value ...]
  local step=$1; shift
  local f="$T/step$step.sh"
  case "$step" in
    1|2) block "$FILLED" "$step" > "$f" ;;
    3|4) { echo "AK_COPY_DIR=\"$COPY\""; echo "AK_COPY_REPO=\"$NAME\""; block "$HERE/owner-copy.md" $((step-1)); } > "$f" ;;
  esac
  paste "$f" "$@"
}
done_() { [[ "$RC" == 0 && "$(tail -n 1 "$T/out")" == "step $1 complete" ]]; }
stopped() { [[ "$RC" != 0 ]] && ! grep -q 'complete$' "$T/out"; }
at() { grep -E '^\+' "$T/err" | tail -n 4 | grep -q -F -- "$1"; } # where it stopped: one of the last traced commands
there() { git -C "$T/origin.git" rev-parse -q --verify "refs/tags/$TAG" > /dev/null; }
here() { git -C "$T/repo" rev-parse -q --verify "refs/tags/$TAG" > /dev/null; }
released() { [[ -d "$T/releases/$TAG" ]]; }
created() { grep -q '^gh release create' "$T/gh.log"; }
repo_dir() { echo "$T/github/$NAME.git"; }
pushed() { git -C "$(repo_dir)" rev-parse -q --verify refs/heads/main > /dev/null 2>&1; }
exists() { [[ -d "$(repo_dir)" ]]; }

# ── The blocks as written: no comment, one subshell each, four of them.
FILLED="$W/filled.md"
"${clean_env[@]}" bash "$W/src/ai/waves/release-2.0/fill.sh" "$REL" > "$W/fill.log" 2>&1; fill_rc=$?
cp "$W/src/.scratch/release-2.0/owner-release.md" "$FILLED" 2> /dev/null || { cat "$W/fill.log"; exit 2; }
SH=all; T=""
for i in 1 2; do block "$FILLED" "$i" > "$W/b$i"; done
for i in 2 3; do block "$HERE/owner-copy.md" "$i" > "$W/b$((i+1))"; done
for i in 1 2 3 4; do
  check "block $i is found, ends with its own line, holds no comment and no placeholder" \
    "[[ \$(head -n 1 $W/b$i) == '(' && \$(tail -n 1 $W/b$i) == ')' ]]" "grep -q 'echo \"step $i complete\"' $W/b$i" \
    "! grep -q -E '(^|[[:space:]])#|=@' $W/b$i"
done
check "fill.sh fills the release commit" "[[ $fill_rc == 0 ]]" "grep -q 'REL=$REL' $FILLED"
unapproved() { # <branch> <path>: the release commit with one file as HEAD has it
  git -C "$W/src" checkout -q -b "$1" "$REL" && git -C "$W/src" checkout -q "$BASE" -- "$2" \
    && git -C "$W/src" -c user.name=Test -c user.email=test@example.invalid commit -qm "test: without the approval"
}
for pair in no-constant:design/ak-default/source/tokens/release.ts no-row:ai/DECISIONS.md; do
  unapproved "${pair%%:*}" "${pair#*:}" || exit 2
  "${clean_env[@]}" bash "$W/src/ai/waves/release-2.0/fill.sh" "${pair%%:*}" > "$W/fill2.log" 2>&1; rc=$?
  check "fill.sh refuses a commit without the approval (${pair%%:*})" "[[ $rc != 0 ]]" "grep -q 'does not hold the approval' $W/fill2.log"
done
git -C "$W/src" checkout -q -b waits "$REL" && echo '2.0.0 is not released yet.' >> "$DS/README.md" \
  && git -C "$W/src" -c user.name=Test -c user.email=test@example.invalid commit -qam "test: a text that waits"
"${clean_env[@]}" bash "$W/src/ai/waves/release-2.0/fill.sh" waits > "$W/fill3.log" 2>&1; rc=$?
check "fill.sh refuses a text that says the version waits" "[[ $rc != 0 ]]" "grep -q 'still say that 2.0.0 waits' $W/fill3.log"
git -C "$W/src" checkout -q --detach "$REL"

for SH in "${SHELLS[@]}"; do
  command -v "$SH" > /dev/null || { result 1 "not installed"; continue; }

  setup; run 1
  check "good: block 1 signs and pushes the tag" 'done_ 1' there \
    "git -C $T/origin.git cat-file tag $TAG | grep -q 'BEGIN SSH SIGNATURE'" "[[ \$(git -C $T/origin.git rev-parse '$TAG^{commit}') == $REL ]]"
  run 2
  check "good: block 2 publishes the two files of the tag" 'done_ 2' released "[[ \$(ls $T/releases/$TAG/assets | wc -l) == 2 ]]" \
    "git -C $T/origin.git show $TAG:design/ak-default/SHA256SUMS | cmp - $T/releases/$TAG/assets/SHA256SUMS" \
    "cmp $T/releases/$TAG/notes.md $W/src/ai/waves/release-2.0/release-notes.md"
  run 1; check "block 1 a second time" stopped "at 'test -z'"

  setup; block "$HERE/owner-release.md" 1 > "$T/raw.sh"; paste "$T/raw.sh"
  check "placeholder left in block 1" stopped '! here' '! there' "! grep -q ssh_signing_keys $T/gh.log"
  setup; block "$FILLED" 1 | sed 's/^  NOTES=.*/  NOTES=@NOTES_BLOB@/' > "$T/raw.sh"; paste "$T/raw.sh"
  check "one placeholder left in block 1" stopped '! here' '! there'
  setup; run 1; block "$HERE/owner-release.md" 2 > "$T/raw.sh"; paste "$T/raw.sh"
  check "placeholder left in block 2" stopped '! created' '! released'

  setup; gitc -C "$T/repo" tag "$TAG" HEAD; run 1
  check "tag exists here" stopped '! there' "at 'test -z'"
  setup; gitc -C "$T/origin.git" tag "$TAG" main; before="$(git -C "$T/origin.git" rev-parse "$TAG")"; run 1
  check "tag exists on GitHub" stopped '! here' "[[ \$(git -C $T/origin.git rev-parse $TAG) == $before ]]" "at 'test -z'"
  setup; old="$(git -C "$T/origin.git" rev-parse main)"; add_commit ai/HANDOFF.md x; run 1 "GH_STALE_MAIN=$old"
  check "main moved while the block ran" stopped '! here' '! there' "at 'test'"
  setup; add_commit tooling/later.sh x; run 1
  check "main moved after the gate (code outside ai/)" stopped '! here' '! there' "at 'git diff --quiet'"
  setup; add_commit ai/HANDOFF.md x; run 1
  check "main moved in the records only: allowed" 'done_ 1' there
  setup; add_commit design/ak-default/README.md x; run 1
  check "design tree differs from the tested one" stopped '! here' '! there' "at 'design/ak-default'"
  setup; add_commit ai/waves/release-2.0/release-notes.md x; run 1
  check "release notes changed" stopped '! here' '! there' "at 'release-notes.md'"
  setup; add_commit ai/DECISIONS.md 'no row' replace; run 1
  check "approval row gone from main" stopped '! here' '! there' "at 'git grep'"
  setup; : > "$T/keys"; run 1
  check "signing key not registered on GitHub" stopped '! here' '! there' "at 'grep -qxF'"
  setup; printf '#!/bin/sh\nfor a; do case "$prev" in -f) set -- "$@" ;; esac; prev=$a; done\nif [ "$2" = sign ]; then last=; for a; do last=$a; done; exec ssh-keygen -Y sign -n git -f %s "$last"; fi\nexec ssh-keygen "$@"\n' "$W/other-key" > "$T/signer"; chmod +x "$T/signer"
  gitc config --global gpg.ssh.program "$T/signer"; run 1
  check "wrong signature (signed with another key): no push" stopped here '! there' "at 'verify-tag'"
  setup; cp "$W/other-key" "$W/home/.ssh/id_rsa"; run 1
  check "private key does not fit the public key" stopped '! there'
  setup; git clone -q --bare "$T/origin.git" "$T/fork.git"; gitc -C "$T/repo" remote set-url origin "$T/fork.git"; run 1
  check "origin is a fork: the tag goes to the named repository only" 'done_ 1' there "! git -C $T/fork.git rev-parse -q --verify refs/tags/$TAG > /dev/null"
  setup; printf '#!/bin/sh\nexit 1\n' > "$T/origin.git/hooks/pre-receive"; chmod +x "$T/origin.git/hooks/pre-receive"; run 1
  check "push of the tag refused" stopped '! there' "at 'git push'"
  setup; run 1 GH_VERIFIED=false
  check "GitHub does not verify the signature" stopped there
  run 2 GH_VERIFIED=false
  check "the same at publishing: nothing is published" stopped '! created' '! released'
  setup; run 1; run 2 GH_CREATE_FAIL=1
  check "release creation fails" stopped '! released' "at 'gh release create'"
  setup; run 1; run 2 GH_TAMPER=1
  check "published file differs from the tag" stopped "at 'cmp SHA256SUMS'"
  setup; run 1; run 2 GH_DRAFT=true
  check "release stays a draft" stopped "at 'test'"
  setup; run 1; git -C "$T/origin.git" tag -f "$TAG" main > /dev/null; run 2
  check "another tag object on GitHub: nothing is published" stopped '! created' '! released'
  setup; run 2
  check "block 2 without a tag" stopped '! created' '! released'

  # The copy. A published release first, made by blocks 1 and 2.
  setup; run 1; run 2; published="$T"
  from_published() { setup; rm -rf "$T/origin.git" "$T/releases"; cp -a "$published/origin.git" "$published/releases" "$T/"; rm -f "$T/origin.git/hooks/pre-receive"; }

  from_published; run 3
  check "good: block 3 makes the copy with its own history" 'done_ 3' "[[ \$(git -C $COPY rev-list --count HEAD) == 2 ]]" \
    "! git -C $COPY cat-file -e $REL 2> /dev/null" "[[ -z \$(git -C $COPY remote) ]]" "grep -q '\"findings\":0' $T/out"
  good="$T"
  run 4
  check "good: block 4 creates a private repository and pushes" 'done_ 4' exists pushed "[[ \$(cat $(repo_dir)/visibility) == private ]]" \
    "[[ \$(git -C $(repo_dir) rev-parse main) == \$(git -C $COPY rev-parse HEAD) ]]"
  made="$COPY"
  from_copy() { setup; COPY="$T/project"; cp -a "$made" "$COPY"; git -C "$COPY" remote remove origin; }

  from_copy; mkdir -p "$(repo_dir)"; git init -q --bare -b main "$(repo_dir)"; echo public > "$(repo_dir)/visibility"; run 4
  check "GitHub repository exists and is public" stopped '! pushed' "! grep -q '^gh repo create' $T/gh.log"
  from_copy; git init -q --bare -b main "$(repo_dir)"; echo private > "$(repo_dir)/visibility"; run 4
  check "GitHub repository exists already (private)" stopped '! pushed' "! grep -q '^gh repo create' $T/gh.log"
  from_copy; run 4 GH_NEW_VISIBILITY=public
  check "new repository turns out public: nothing is pushed" stopped exists '! pushed'
  from_copy; run 4 GH_NEW_VISIBILITY=internal
  check "new repository turns out internal: nothing is pushed" stopped '! pushed'
  from_copy; run 4 GH_COPY_PUSH_REFUSED=1
  check "push of the copy refused" stopped '! pushed' "at 'git -C'"
  from_copy; NAME=D-Abdullah/Ak-Core; run 4
  check "repository name is AK-Core" stopped "! grep -q '^gh repo create' $T/gh.log"
  from_copy; NAME=FILL-ACCOUNT/FILL-NAME; run 4
  check "name placeholder left" stopped "! grep -q '^gh ' $T/gh.log"
  from_copy; echo x > "$COPY/new.txt"; run 4
  check "copy holds an uncommitted file" stopped '! exists'

  from_published; COPY="$T/FILL-FOLDER"; run 3
  check "folder placeholder left" stopped "[[ ! -e $COPY ]]"
  from_published; { block "$HERE/owner-copy.md" 2; } > "$T/unset.sh"; paste "$T/unset.sh"
  check "the two values were never typed" stopped "! grep -q '^gh ' $T/gh.log"
  from_published; mkdir "$COPY"; echo mine > "$COPY/mine.txt"; run 3
  check "copy folder not empty" stopped "[[ \$(ls -A $COPY) == mine.txt ]]" "at 'test -z'"
  from_published; COPY="$T/repo/inside"; run 3
  check "copy folder inside AK-Core" stopped "[[ ! -e $COPY ]]"
  from_published; run 3 SPOIL_COPY=1
  check "copy check fails" stopped "[[ ! -e $COPY/.git ]]" "at 'check-copy.mjs'"
  from_published; rm -rf "$T/releases/$TAG"; run 3
  check "release not published: no copy" stopped "[[ ! -e $COPY ]]"
  from_published; run 3 GH_VERIFIED=false
  check "tag not verified: no copy" stopped "[[ ! -e $COPY ]]"
  from_published; gitc -C "$T/origin.git" -c gpg.format=ssh -c user.signingkey="$W/other-key" tag -f -s "$TAG" -m other "$REL" > /dev/null; run 3
  check "tag signed with another key: no copy" stopped "[[ ! -e $COPY ]]" "at 'verify-tag'"
done
T=""
echo "SUMMARY pass=$pass fail=$fail (HEAD $(git -C "$ROOT" rev-parse --short HEAD), simulated release commit on top of it)"
(( fail == 0 && pass > 0 ))
