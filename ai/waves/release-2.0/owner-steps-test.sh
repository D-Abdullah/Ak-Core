#!/usr/bin/env bash
# Runs fill.sh and the blocks of owner-release.md and owner-copy.md as they are written, without GitHub: the repository is a local bare
# one that a stand-in for ssh reaches, the signing keys are new throwaway keys, and `gh` is a stand-in. Every command runs in an empty
# environment with a home of its own. Each block goes into an interactive bash and an interactive zsh, as a paste would.
# Nothing is signed with a real key, pushed or published. The release commit does not exist yet, so the test makes one of its own from HEAD:
# an approval row, the release constants, the lists of what is released and the texts. It does not run the design build on it. It starts the
# gate on it, to see that the gate accepts its state, and ends it after the first step.
# Usage: bash ai/waves/release-2.0/owner-steps-test.sh            all cases, in bash and in zsh
#        bash ai/waves/release-2.0/owner-steps-test.sh --mutate   takes out, one at a time, each check line and each protective option of the
#                                                                  blocks, the refusals and the patterns of fill.sh and the fill.sh line of the
#                                                                  list, and changes the order of steps in block 0 and in the list; a case must then fail
#        KEEP=1 keeps the temporary folder.
set -uo pipefail
SELF="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)/$(basename -- "${BASH_SOURCE[0]}")"

# ── Outer part: build an outer home that signs every commit with a counting program, then start again in an empty environment.
# The inner part must never call that program: it would show that something of the person who runs the test reaches the trial.
if [[ -z "${AK_TRIAL_W:-}" ]]; then
  W="$(mktemp -d "${TMPDIR:-/tmp}/ak-release-test.XXXXXX")" || exit 2
  W="$(cd -- "$W" && pwd -P)"
  NODE="$(command -v node)" || exit 2
  mkdir -p "$W/outer" "$W/bin" "$W/home"
  printf '#!/bin/sh\necho called >> "%s/outer/calls"\nexit 1\n' "$W" > "$W/outer/signer"
  chmod +x "$W/outer/signer"
  printf '[commit]\n\tgpgsign = true\n[tag]\n\tgpgsign = true\n[gpg]\n\tprogram = %s/outer/signer\n' "$W" > "$W/outer/.gitconfig"
  export HOME="$W/outer" GIT_CONFIG_GLOBAL="$W/outer/.gitconfig"
  exec env -i "PATH=$W/bin:$(dirname -- "$NODE"):/usr/local/bin:/usr/bin:/bin" "HOME=$W/home" LANG=C.UTF-8 GIT_CONFIG_NOSYSTEM=1 \
    GIT_ALLOW_PROTOCOL=file:ssh "GIT_SSH_COMMAND=$W/bin/ssh" GIT_SSH_VARIANT=ssh "AK_TRIAL_W=$W" "AK_TRIAL_NODE=$NODE" "KEEP=${KEEP:-0}" \
    bash "$SELF" "$@"
fi
W=$AK_TRIAL_W
HERE="$(dirname -- "$SELF")"
ROOT="$(git -C "$HERE" rev-parse --show-toplevel)" || exit 2
cleanup() { if [[ "$KEEP" == 1 ]]; then echo "kept: $W"; else rm -rf -- "$W"; fi; }
trap cleanup EXIT
V=2.0.0
TAG=ak-default-v$V
AKURL=git@github.com:D-Abdullah/Ak-Core.git
SENTENCE="The release of AK Default $V is approved"
NAMES="user.name Test user.email test@example.invalid init.defaultBranch main commit.gpgsign false tag.gpgsign false"
settings() { set -- $NAMES; while (( $# )); do git config --global "$1" "$2"; shift 2; done; }
settings

# ── The stand-ins. Their state is below $GH_STATE: keys, releases/<tag>/ and github/<owner>/<name>.git with a file "visibility".
cat > "$W/bin/ssh" <<'SSH'
#!/usr/bin/env bash
# Stand-in for ssh: serves git@github.com from the local repositories of one case.
set -eu
args=("$@"); n=${#args[@]}
host=${args[n-2]} command=${args[n-1]}
[[ "$host" == git@github.com ]] || exit 255
verb=${command%% *} path=${command#* }
path=${path#\'} path=${path%\'} path=${path#/}
[[ "$verb" == git-upload-pack || "$verb" == git-receive-pack ]] || exit 255
if [[ "$path" == D-Abdullah/Ak-Core.git ]]; then dir="$GH_STATE/origin.git"; else dir="$GH_STATE/github/$path"; fi
exec "$verb" "$dir"
SSH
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
      [[ -z "${GH_CREATE_FAIL:-}" ]] || { echo "gh: HTTP 500" >&2; exit 1; }
      mkdir -p "$R/assets"
      for f in "${files[@]}"; do cp "$f" "$R/assets/"; done
      cp "$notes" "$R/notes.md"
      [[ -z "${GH_MOVE_ON_CREATE:-}" ]] || git -C "$origin" update-ref "refs/tags/$tag" refs/heads/main
      echo "${GH_DRAFT:-false}" > "$R/draft" ;;
    download)
      cp "$R"/assets/* "$dir/"
      [[ -z "${GH_TAMPER_LIST:-}" ]] || echo changed >> "$dir/SHA256SUMS"
      [[ -z "${GH_TAMPER_ARCHIVE:-}" ]] || for f in "$dir"/*.tar.gz; do echo changed >> "$f"; done
      [[ -z "${GH_EXTRA_ASSET:-}" ]] || echo extra > "$dir/extra.txt" ;;
    view) [[ -d "$R" && "$json" == isDraft ]] || { echo "release not found" >&2; exit 1; }; cat "$R/draft" ;;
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
  [[ -z "${GH_PUBLIC_AFTER_PUSH:-}" ]] || { printf '#!/bin/sh\necho public > visibility\n' > "$B/hooks/post-receive"; chmod +x "$B/hooks/post-receive"; }
  exit 0
fi
[[ "$1 $2 $3" == "api --hostname github.com" ]] || exit 1
path=$4; shift 4
jq=""
while (( $# )); do case "$1" in --jq) jq=$2; shift ;; --paginate) ;; *) exit 1 ;; esac; shift; done
missing() { echo '{"message":"Not Found"}'; echo "gh: Not Found (HTTP 404)" >&2; exit 1; }
case "$path" in
  users/D-Abdullah/ssh_signing_keys) cat "$GH_STATE/keys" ;;
  repos/D-Abdullah/Ak-Core/commits/main) echo "${GH_STALE_MAIN:-$(git -C "$origin" rev-parse refs/heads/main)}" ;;
  repos/D-Abdullah/Ak-Core/git/ref/tags/*) echo "${GH_REF_SHA:-$(git -C "$origin" rev-parse -q --verify "refs/tags/${path##*/}")}" ;;
  repos/D-Abdullah/Ak-Core/git/tags/*) git -C "$origin" cat-file -e "${path##*/}"; echo "${GH_VERIFIED:-true}" ;;
  repos/*/*/commits/main) p=${path#repos/}; echo "${GH_OTHER_MAIN:-$(git -C "$GH_STATE/github/${p%/commits/main}.git" rev-parse -q --verify refs/heads/main)}" ;;
  repos/*/*)
    [[ -z "${GH_API_FAIL:-}" ]] || { echo "gh: Service Unavailable (HTTP $GH_API_FAIL)" >&2; exit 1; }
    B="$GH_STATE/github/${path#repos/}.git"
    [[ -d "$B" ]] || missing
    case "$jq" in
      .private) if [[ "$(cat "$B/visibility")" == public ]]; then echo false; else echo true; fi ;;
      .visibility) cat "$B/visibility" ;;
      *) echo '{}' ;;
    esac ;;
  *) exit 1 ;;
esac
GH
# node as it is, except that a test can name another version or spoil the copy just before its check.
cat > "$W/bin/node" <<NODEW
#!/usr/bin/env bash
if [[ -n "\${NODE_SAYS:-}" && "\${1:-}" == --version ]]; then echo "\$NODE_SAYS"; exit 0; fi
if [[ -n "\${SPOIL_COPY:-}" && "\${1:-}" == */check-copy.mjs ]]; then echo spoiled >> "\$2/README.md"; fi
exec "$AK_TRIAL_NODE" "\$@"
NODEW
# awk, sed and cp as they are, except that a test can make one call fail: the call of $FAIL_TOOL whose arguments hold $FAIL_ARG.
for tool in awk sed cp; do
  real="$(command -v "$tool")" || exit 2
  printf '#!/usr/bin/env bash\nif [[ "${FAIL_TOOL:-}" == %s && "$*" == *"$FAIL_ARG"* ]]; then exit 7; fi\nexec %s "$@"\n' "$tool" "$real" > "$W/new-$tool"
done
for tool in awk sed cp; do mv "$W/new-$tool" "$W/bin/$tool"; done
chmod +x "$W/bin/ssh" "$W/bin/gh" "$W/bin/node" "$W/bin/awk" "$W/bin/sed" "$W/bin/cp"
[[ "$(command -v gh)" == "$W/bin/gh" && "$(command -v node)" == "$W/bin/node" ]] || { echo "the stand-ins are not first on PATH" >&2; exit 2; }
ssh-keygen -q -t ed25519 -N '' -C test -f "$W/key" || exit 2
ssh-keygen -q -t ed25519 -N '' -C other -f "$W/other-key" || exit 2

# ── The simulated release commit, on top of HEAD, with the release folder as it is in the working copy now.
git clone -q --no-hardlinks "$ROOT" "$W/src" || exit 2
git -C "$W/src" checkout -q --detach "$(git -C "$ROOT" rev-parse HEAD)" || exit 2
BASE="$(git -C "$W/src" rev-parse HEAD)"
mkdir -p "$W/src/ai/waves/release-2.0" && cp "$HERE"/*.md "$HERE"/fill.sh "$W/src/ai/waves/release-2.0/"
DS="$W/src/design/ak-default"
sed -i -e "s/^export const LAST_RELEASE = {[^}]*}/export const LAST_RELEASE = { version: '$V', date: '2027-01-02', decision: 'PD-900' }/" \
  -e "s/^export const RELEASE_STATUS: string = '[^']*'/export const RELEASE_STATUS: string = 'APPROVED by the owner 2027-01-02 (PD-900)'/" "$DS/source/tokens/release.ts"
echo "| PD-900 | 2027-01-02 | **$SENTENCE.** Row of the test. | test |" >> "$W/src/ai/DECISIONS.md"
# The texts that state what waits, as fill.sh reads them.
TEXTS=(README.md STATUS.md CHANGELOG.md design/README.md design/ak-default/README.md design/ak-default/governance/governance.md
  design/ak-default/governance/migration.md design/ak-default/governance/phone-test.md design/ak-default/governance/qa-report.md
  design/ak-default/source/templates/gov.md.tpl design/ak-default/foundations/06-component-inventory.md
  design/ak-default/exports/prompt-digest.txt design/ak-default/tokens.json ai/waves/release-2.0/release-notes.md)
sed -i -E 's/(APPROVED \(1\.0\.1\); 2\.0\.0 changes|IMPLEMENTED \(2\.0\.0\),) pending owner approval \(D-07\)/APPROVED (2.0.0)/' "$DS/foundations/06-component-inventory.md"
sed -i -e '/^git switch agent\//d' -e 's/The `git switch` line below is temporary:.*`main`\.//' "$W/src/README.md"
sed -i 's/^- A real phone was not part of the gate, and no/- The owner tried three pages on a phone; no/' "$W/src/ai/waves/release-2.0/release-notes.md"
sed -i 's/^\*\*Not checked\.\*\* A real phone, a/**Phone test of the owner.** Passed on two phones, 2027-01-01.\n\n**Not checked.** A/' "$DS/governance/qa-report.md"
# The MIT text that the release archive and the project copy must hold, written out here so that a changed LICENSE shows.
cat > "$W/mit.txt" <<'MIT'
MIT License

Copyright (c) 2026 Abdullah Khaled

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
MIT
cat > "$W/lists.mjs" <<'JS'
// Writes the released names from the built files, or, with a kind, leaves the last name of that kind out.
import { readFileSync, writeFileSync } from 'node:fs';
const [folder, without] = process.argv.slice(2), file = `${folder}/source/check-released.json`;
const list = JSON.parse(readFileSync(file, 'utf8'));
const before = list.tokens;
list.version = '2.0.0';
list.components = readFileSync(`${folder}/foundations/06-component-inventory.md`, 'utf8').split('\n').filter((l) => /^\| [A-Z][A-Za-z0-9]* \| (?!Status)/.test(l)).map((l) => l.split('|')[1].trim());
list.tokens = [...new Set([...readFileSync(`${folder}/tokens.css`, 'utf8').matchAll(/^\s*(--[a-z0-9-]+)\s*:/gm)].map((m) => m[1]))];
if (!before.some((name) => list.tokens.includes(name))) throw new Error('the names are not written as in the list of the last release');
if (without) list[without].pop();
writeFileSync(file, JSON.stringify(list, null, 1) + '\n');
JS
"$AK_TRIAL_NODE" "$W/lists.mjs" "$DS" || exit 2
for f in "${TEXTS[@]}"; do
  sed -i -e 's/[Nn]ot released yet/released/g' -e 's/[Nn]ot yet released/released/g' -e 's/IMPLEMENTED, not released/APPROVED, released/g' \
    -e 's/has not approved/has approved/g' -e 's/the owner approves the release/the owner approved it/g' -e 's/pending owner approval/approved/g' -e 's/release candidate, approved/released/g' \
    -e "s/1\.0\.1\(\`*\) is the last release/$V\1 is the last release/g" -e "s/last release of AK Default is 1\.0\.1/last release of AK Default is $V/g" \
    -e 's/last released version is$/last released version was/' -e "s/last released version is 1\.0\.1/last released version is $V/g" \
    -e "s/^## \[Unreleased\]/## [$V]/" "$W/src/$f"
done
git -C "$W/src" add -A
(cd "$W/src" && bash tooling/validators/ds-checksums.sh) > "$W/sums.log" 2>&1 || { cat "$W/sums.log"; exit 2; }
git -C "$W/src" add -A
list() { sed -n '/^### What the release commit holds/,/^## How to use the blocks/p' "$1" | tr -s ' \n' ' '; } # <owner-release.md>: the list for the agent
list_order() { # <owner-release.md>: the steps of the list whose order matters, in the order in which it names them
  list "$1" | awk '{ n = split("commit:Commit|fill:fill.sh <release commit>|gate:tooling/validators/ds-qa-round.sh|review:Independent review", s, "|")
    for (i = 1; i <= n; i++) { k = index(s[i], ":"); at = index($0, substr(s[i], k + 1)); if (at) print at, substr(s[i], 1, k - 1) } }' | sort -n | cut -d ' ' -f 2 | tr '\n' ' '
}
start_gate() { # starts the gate in the clone and ends it after its first step: 0 when that step passed, else the exit code of the gate or 99
  local out="$W/gate" pid i
  rm -rf -- "$out" "$W/gate-tmp"; mkdir "$W/gate-tmp"
  (cd "$W/src" && TMPDIR="$W/gate-tmp" npm_config_offline=true exec setsid bash tooling/validators/ds-qa-round.sh "$out") > "$W/gate.log" 2>&1 &
  pid=$!
  for ((i = 0; i < 1200; i++)); do
    if grep -q '^00-checksums' "$out/SUMMARY.txt" 2> /dev/null; then
      kill -- "-$pid"; wait "$pid" 2> /dev/null; rm -rf -- "$W/gate-tmp"
      grep -q '^00-checksums *PASS' "$out/SUMMARY.txt" && return 0; return 99
    fi
    kill -0 "$pid" 2> /dev/null || { wait "$pid"; return; }
    sleep 0.1
  done
  kill -- "-$pid"; return 99
}
# Commit and gate come in the order of the list, so a list that sends the agent to the gate too early shows here.
GATE_RC=none
for step in $(list_order "$HERE/owner-release.md"); do
  case "$step" in
    commit) git -C "$W/src" commit -q -m "test: the release commit" || exit 2 ;;
    gate) start_gate; GATE_RC=$? ;;
  esac
done
[[ -z "$(git -C "$W/src" status --porcelain)" ]] || { echo "the list has no commit" >&2; exit 2; }
REL="$(git -C "$W/src" rev-parse HEAD)"
git init -q --bare -b main "$W/origin.git"
# main is what GitHub makes of the pull request: a merge commit, with the old main first and the release commit second.
MAIN="$(git -C "$W/src" commit-tree "$REL^{tree}" -p "$BASE" -p "$REL" -m "test: the merge of the pull request")" || exit 2
git -C "$W/src" push -q "$W/origin.git" "$MAIN:refs/heads/main" || exit 2

# ── Results. In a mutation run the first failing case ends the run of that mutant.
pass=0; fail=0; SH=all; T=""; RC=0; MUT_STEP=""; MUT_EDIT=""; MUTANT=""
result() { # <0 or 1> <name>
  if [[ -n "$MUTANT" ]]; then [[ "$1" == 0 ]] && return; echo "$2" > "$MUTANT"; exit 10; fi
  if [[ "$1" == 0 ]]; then pass=$((pass+1)); echo "PASS $SH: $2"; else
    fail=$((fail+1)); echo "FAIL $SH: $2"
    [[ -z "$T" ]] || { echo "  exit $RC"; tail -n 3 "$T/err" 2> /dev/null | cut -c1-180 | sed 's/^/  | /'; }
  fi
}
check() { local name=$1; shift; local c; for c in "$@"; do if ! eval "$c"; then [[ -n "$MUTANT" ]] || echo "  not true: $c"; result 1 "$name"; return; fi; done; result 0 "$name"; }

# ── fill.sh, once.
FILL_SH="$W/src/ai/waves/release-2.0/fill.sh"
fill() { bash "$FILL_SH" "$1" > "$W/fill.log" 2>&1; }
variant() { git -C "$W/src" checkout -q --detach "$REL" || exit 2; } # then edit, then `seal`
seal() { git -C "$W/src" commit -qam "test: variant" || exit 2; VARIANT="$(git -C "$W/src" rev-parse HEAD)"; git -C "$W/src" checkout -q --detach "$REL"; }
FILLED="$W/filled.md"
fill "$REL"; fill_rc=$?
cp "$W/fill.log" "$W/fill-good.log"
cp "$W/src/.scratch/release-2.0/owner-release.md" "$FILLED" 2> /dev/null || { cat "$W/fill.log"; exit 2; }
fill_cases() {
  check "fill.sh fills the release commit" "[[ $fill_rc == 0 ]]" "grep -q 'REL=$REL' $FILLED"
  local pair f line
  for pair in no-constant:design/ak-default/source/tokens/release.ts no-row:ai/DECISIONS.md; do
    variant; git -C "$W/src" checkout -q "$BASE" -- "${pair#*:}"; seal
    fill "$VARIANT"; local rc=$?
    check "fill.sh refuses a commit without the approval (${pair%%:*})" "[[ $rc != 0 ]]" "grep -q 'does not hold the approval' $W/fill.log"
  done
  for f in "${TEXTS[@]}"; do
    case "$f" in
      CHANGELOG.md) line='AK Default 2.0.0 is not released yet.' ;;
      design/ak-default/governance/qa-report.md) line='Status: IMPLEMENTED, not released; the owner approves the release.' ;;
      design/README.md) line='The last release of AK Default is 1.0.1 (tag x).' ;;
      *) line='2.0.0 is not released yet.' ;;
    esac
    variant
    if [[ "$f" == CHANGELOG.md ]]; then sed -i "0,/^## \[/s/^## \[.*/&\n\n$line/" "$W/src/$f"; else printf '%s\n' "$line" >> "$W/src/$f"; fi
    seal; fill "$VARIANT"; local rc=$?
    check "fill.sh refuses a waiting text in $f" "[[ $rc != 0 ]]" "grep -q '^$f:' $W/fill.log"
  done
  local notes=ai/waves/release-2.0/release-notes.md qa=design/ak-default/governance/qa-report.md
  for pair in 'README.md:Status: release candidate, pending.' 'README.md:git switch agent/claude/ak-default-2.0' \
    'README.md:The `git switch` line below is temporary.' "$notes:- A real phone was not part of the gate, and no screen reader was used." \
    "$qa:**Not checked.** A real phone, a screen reader." "$notes:The owner tried it: <PHONE_RESULT>."; do
    f="${pair%%:*}"; variant; printf '%s\n' "${pair#*:}" >> "$W/src/$f"; seal; fill "$VARIANT"; rc=$?
    check "fill.sh refuses in $f: ${pair#*:}" "[[ $rc != 0 ]]" "grep -q '^$f:' $W/fill.log"
  done
  variant; sed -i '/^\*\*Phone test of the owner\.\*\*/d' "$W/src/$qa"; seal; fill "$VARIANT"; rc=$?
  check "fill.sh refuses a QA report without the result of the phone test" "[[ $rc != 0 ]]" "grep -q 'phone test' $W/fill.log"
  variant; sed -i 's/^\*\*Phone test of the owner\.\*\*.*/**Phone test of the owner.** /' "$W/src/$qa"; seal; fill "$VARIANT"; rc=$?
  check "fill.sh refuses an empty result of the phone test" "[[ $rc != 0 ]]" "grep -q 'phone test' $W/fill.log"
  for f in components tokens; do
    variant; "$AK_TRIAL_NODE" "$W/lists.mjs" "$W/src/design/ak-default" "$f"; seal; fill "$VARIANT"; rc=$?
    check "fill.sh refuses a list of released names that lacks one of the $f" "[[ $rc != 0 ]]" "grep -q '$f differ' $W/fill.log"
  done
  variant; sed -i '0,/| APPROVED (2\.0\.0) |/s//| APPROVED (1.0.1); 2.0.0 changes wait |/' "$W/src/design/ak-default/foundations/06-component-inventory.md"; seal; fill "$VARIANT"; rc=$?
  check "fill.sh refuses a component that is not approved for 2.0.0" "[[ $rc != 0 ]]" "grep -q 'not APPROVED (2.0.0)' $W/fill.log"
  variant
  printf '\n## [1.0.1] older\n\nAK Default 2.0.0 is not released yet.\n' >> "$W/src/CHANGELOG.md"
  sed -i 's/^## 21\. /## 20b. old\n\nStatus: IMPLEMENTED, not released.\n\n&/' "$W/src/design/ak-default/governance/qa-report.md"
  sed -i 's/^## 1\.0\.1 → 2\.0\.0/## 0.9 → 1.0 (old)\n\n1.0.0 is not released yet.\n\n&/' "$W/src/design/ak-default/governance/migration.md"
  echo '| 0.11.0 | IMPLEMENTED; not released yet |' >> "$W/src/design/ak-default/governance/governance.md"
  echo 'AK Default 2.0.0, approved by the owner 2027-01-02 (PD-900), not published yet; the last published version is 1.0.1.' >> "$W/src/STATUS.md"
  seal; fill "$VARIANT"; rc=$?
  check "fill.sh accepts history lines that say what waited then, and a status that says approved, not published yet" "[[ $rc == 0 ]]"
}

tool_cases() { # fill.sh refuses, and writes no page, when a call of awk, sed or cp fails
  local spec rc out="$W/src/.scratch/release-2.0/owner-release.md"
  for spec in 'awk:++n == 2' 'awk:index($0, start)' 'awk:VERSION' 'cp:/part' 'sed:@RELEASE_COMMIT@' 'cp:/owner-release.md'; do
    rm -f -- "$out"
    FAIL_TOOL="${spec%%:*}" FAIL_ARG="${spec#*:}" fill "$REL"; rc=$?
    check "fill.sh refuses when ${spec%%:*} fails (${spec#*:})" "[[ $rc != 0 ]]" "grep -q '^fill: ${spec%%:*} failed' $W/fill.log" "[[ ! -e $out ]]"
  done
}
ORDER='commit fill gate review '
RESULTS=ai/evidence-staging/ds-2.0.0/release/ # where the list and the QA report say that the gate result of the release commit is
list_cases() {
  local page="$HERE/owner-release.md" report="$ROOT/design/ak-default/governance/qa-report.md" counts
  counts="$(grep -o '[0-9]* components and [0-9]* tokens' "$W/fill-good.log")"
  check "the list for the agent: commit, fill.sh, full gate, review" "[[ '$(list_order "$page")' == '$ORDER' ]]"
  check "the gate accepts the state in which the list starts it" "[[ $GATE_RC == 0 ]]"
  check "the list names the counts that fill.sh reads from the built files" "[[ -n '$counts' ]]" "list $page | grep -q -F '$counts'"
  check "the list and the QA report name one place for the gate of the release commit" "list $page | grep -q -F $RESULTS" "grep -q -F $RESULTS $report"
  check "the QA report does not say what changed after gate 3" "grep -q '^| Gate 3, commit .56ba032d' $report" "! grep -q 'After it only' $report"
  check "the list names the row of gate 3, the table of the phone test and the status before publishing" "list $page | grep -q 'row \"Gate 3'" \
    "list $page | grep -q 'table below \"Result\"'" "list $page | grep -q 'not published yet'"
}

# ── One case: an origin, a clone, a home with its own Git settings and keys, the state of the stand-in and a folder for the copy.
BASEDIR="$W/cases"; n=0
DUMMY=dummy-5f1c # stands for a secret in the Git settings: no output of a block may hold it
setup() { # [origin.git to copy] [--work]: --work also checks out the files
  local from=${1:-$W/origin.git}
  n=$((n+1)); T="$BASEDIR/$n"; mkdir -p "$T/releases" "$T/github" "$T/home/.ssh"; : > "$T/gh.log"
  export HOME="$T/home"
  settings
  git config --global http.https://example.invalid/.extraheader "Authorization: $DUMMY"
  cp "$W/key" "$T/home/.ssh/id_rsa"; cp "$W/key.pub" "$T/home/.ssh/id_rsa.pub"
  cut -d ' ' -f 1,2 "$W/key.pub" > "$T/keys"
  cp -a "$from" "$T/origin.git"
  if [[ "${2:-}" == --work ]]; then git clone -q "$T/origin.git" "$T/repo"; else git clone -q --no-checkout "$T/origin.git" "$T/repo" && git -C "$T/repo" read-tree HEAD; fi
  git -C "$T/repo" remote set-url origin "$AKURL"
  COPY="$T/project"; NAME=acct/proj
}
add_commit() { # <path> <text> [replace]: one more commit on main of origin
  local g="$T/origin.git" blob tree c
  GIT_INDEX_FILE="$T/index" git -C "$g" read-tree main
  blob="$( { [[ "${3:-}" == replace ]] || git -C "$g" show "main:$1" 2> /dev/null; [[ -z "$2" ]] || printf '%s\n' "$2"; } | git -C "$g" hash-object -w --stdin)"
  GIT_INDEX_FILE="$T/index" git -C "$g" update-index --add --cacheinfo "100644,$blob,$1"
  tree="$(GIT_INDEX_FILE="$T/index" git -C "$g" write-tree)"
  c="$(git -C "$g" commit-tree "$tree" -p main -m later)"
  git -C "$g" update-ref refs/heads/main "$c"
}
signed_tag() { # <repository> <name> <key> [target]
  git -C "$1" -c gpg.format=ssh -c user.signingkey="$3.pub" tag -f -s "$2" -m test "${4:-$MAIN}" > /dev/null
}
decoy() { # a rule that sends the address of AK-Core, or of the copy, to another repository
  cp -a "$T/origin.git" "$T/decoy-$DUMMY.git"; rm -f "$T/decoy-$DUMMY.git/hooks/pre-receive"
  git config --global "url.$T/decoy-$DUMMY.git.${1:-insteadOf}" "${2:-$AKURL}"
}

block() { # <step>: the ```bash block of the two documents that ends that step; in a mutation run one line of it is left out
  local doc="$FILLED"; [[ $1 == [34] ]] && doc="$HERE/owner-copy.md"
  awk -v want="step $1 complete" '/^```bash$/ { on = 1; b = ""; next } on && /^```$/ { on = 0; if (index(b, want)) printf "%s", b; next } on { b = b $0 "\n" }' "$doc" |
    { if [[ "$MUT_STEP" == "$1" ]]; then sed "$MUT_EDIT"; else cat; fi; }
}
paste() { # <file with a block> [VAR=value ...]: into an interactive shell; sets RC, $T/out and $T/err
  local file=$1; shift
  local sh=(bash --norc --noprofile -i); [[ "$SH" == zsh ]] && sh=(zsh -f -i)
  (cd "$T/repo" && env "HOME=$T/home" "TMPDIR=$T" "GH_STATE=$T" "$@" setsid -w "${sh[@]}" < "$file") > "$T/out" 2> "$T/err"
  RC=$?
}
EDIT=""; VALUES=""
run() { # <step 0, 1, 1a, 2, 3 or 4> [VAR=value ...]; EDIT is a sed script for the block, VALUES replaces the lines that the owner types
  local step=$1; shift
  local f="$T/step$step.sh" values="$VALUES"
  if [[ -z "$values" ]]; then
    case "$step" in 0) values="AK_REL=$REL" ;; 3|4) values="$(printf 'AK_COPY_DIR="%s"\nAK_COPY_REPO="%s"' "$COPY" "$NAME")" ;; *) values=: ;; esac
  fi
  { printf '%s\n' "$values"; block "$step" | sed -e "${EDIT:-s/^//}"; } > "$f"
  paste "$f" "$@"
}
secret_shown() { grep -q -F -- "$DUMMY" "$T/out" "$T/err"; }
done_() { ! secret_shown && [[ "$RC" == 0 && "$(tail -n 1 "$T/out")" == "step $1 complete" ]]; }
stopped() { ! secret_shown && [[ "$RC" != 0 ]] && ! grep -q 'complete$' "$T/out"; }
at() { # the last traced command holds all the words
  local line w; line="$(grep -E '^\++' "$T/err" | tail -n 1)"
  for w in "$@"; do [[ "$line" == *"$w"* ]] || return 1; done
}
said() { grep -q -F -- "$1" "$T/out" "$T/err"; }
there() { git -C "$T/origin.git" rev-parse -q --verify "refs/tags/$TAG" > /dev/null; }
here() { git -C "$T/repo" rev-parse -q --verify "refs/tags/$TAG" > /dev/null; }
released() { [[ -d "$T/releases/$TAG" ]]; }
created() { grep -q '^gh release create' "$T/gh.log"; }
asked() { grep -q '^gh ' "$T/gh.log"; }
repo_dir() { echo "$T/github/$NAME.git"; }
pushed() { git -C "$(repo_dir)" rev-parse -q --verify refs/heads/main > /dev/null 2>&1; }
exists() { [[ -d "$(repo_dir)" ]]; }
made_repo() { grep -q '^gh repo create' "$T/gh.log"; }
OTHER=ffffffffffffffffffffffffffffffffffffffff

# Git reads only the file of GIT_CONFIG in `git config`, and a remote section named like an address changes where that address leads.
moved() { git config --global "remote.$1.${2:-url}" "$T/decoy-$DUMMY.git"; }
other_config() { : > "$T/other-config"; echo "GIT_CONFIG=$T/other-config"; }

# ── Step 0: main, pull, fill.
cases_0() {
  setup "" --work; decoy; VALUES=": nothing typed"; run 0; VALUES=""
  check "0: the release commit was never typed" stopped
  setup "" --work; VALUES="AK_REL=${REL:0:12}"; run 0; VALUES=""
  check "0: a shortened commit id" stopped '[[ ! -e $T/repo/.scratch ]]'
  setup "" --work; decoy; run 0
  check "0: a rule that rewrites addresses" stopped 'said "rule that rewrites"' '[[ ! -e $T/repo/.scratch ]]'
  setup "" --work; decoy; run 0 "$(other_config)"
  check "0: the rule is seen although GIT_CONFIG names another file" stopped 'said "rule that rewrites"' '[[ ! -e $T/repo/.scratch ]]'
  setup "" --work; cp -a "$T/origin.git" "$T/decoy-$DUMMY.git"; moved "$AKURL"; run 0
  check "0: a remote named like the address" stopped 'said "named like the address"' '[[ ! -e $T/repo/.scratch ]]'
  setup "" --work; decoy; mv "$T/home/.gitconfig" "$T/on-main"; settings; git config --global includeIf.onbranch:main.path "$T/on-main"
  git -C "$T/repo" switch -q -c other; run 0
  check "0: a rule that Git reads only on main, while another branch is checked out" stopped 'said "rule that rewrites"' '[[ ! -e $T/repo/.scratch ]]'
  setup "" --work; git -C "$T/repo" commit -q --allow-empty -m local; run 0
  check "0: main here is ahead of GitHub" stopped '[[ ! -e $T/repo/.scratch ]]'
  setup "" --work; echo x >> "$T/repo/ai/waves/release-2.0/fill.sh"; run 0
  check "0: the release folder is changed here" stopped '[[ ! -e $T/repo/.scratch ]]'
  setup "" --work; VALUES="AK_REL=$BASE"; run 0; VALUES=""
  check "0: a commit without the approval" stopped '[[ ! -e $T/repo/.scratch ]]'
}
good_0() {
  setup "" --work; add_commit ai/HANDOFF.md x; run 0
  check "0: good: pulls main and fills the blocks" 'done_ 0' "grep -q 'REL=$REL' $T/repo/.scratch/release-2.0/owner-release.md"
  setup "" --work; git -C "$T/repo" reset -q --hard "$BASE"; run 0
  check "0: good: main here is from before the merge" 'done_ 0' "[[ \$(git -C $T/repo rev-parse main) == $MAIN ]]" \
    "grep -q 'REL=$REL' $T/repo/.scratch/release-2.0/owner-release.md"
}

# ── Step 1: check, sign, push the tag.
cases_1() {
  local v
  for v in REL:RELEASE_COMMIT TREE:DESIGN_TREE NOTES:NOTES_BLOB; do
    setup; EDIT="s/^  ${v%:*}=.*/  ${v%:*}=@${v#*:}@/"; run 1; EDIT=""
    check "1: placeholder ${v%:*} left: stops before it asks anything" stopped '! asked' '! here' '! there'
  done
  setup; decoy; run 1
  check "1: a rule that rewrites addresses" stopped 'said "rule that rewrites"' '! here' '! there' "! git -C $T/decoy-$DUMMY.git rev-parse -q --verify refs/tags/$TAG > /dev/null"
  setup; decoy pushInsteadOf; run 1
  check "1: a rule that rewrites push addresses" stopped 'said "rule that rewrites"' '! there' "! git -C $T/decoy-$DUMMY.git rev-parse -q --verify refs/tags/$TAG > /dev/null"
  setup; decoy; run 1 "$(other_config)"
  check "1: the rule is seen although GIT_CONFIG names another file" stopped 'said "rule that rewrites"' '! here' '! there'
  setup; cp -a "$T/origin.git" "$T/decoy-$DUMMY.git"; moved "$AKURL" pushurl; run 1
  check "1: a remote named like the address" stopped 'said "named like the address"' '! here' '! there' "! git -C $T/decoy-$DUMMY.git rev-parse -q --verify refs/tags/$TAG > /dev/null"
  setup; git config --global push.followTags true; git -C "$T/repo" tag -a note -m note "$REL~1"; git -C "$T/origin.git" tag -d note > /dev/null 2>&1; run 1
  check "1: push.followTags: only the one tag goes out" 'done_ 1' there "! git -C $T/origin.git rev-parse -q --verify refs/tags/note > /dev/null"
  setup; git -C "$T/repo" tag "$TAG" "$REL"; run 1
  check "1: tag exists here" stopped '! there' "at 'test -z' $TAG"
  setup; git -C "$T/origin.git" tag "$TAG" main; run 1
  check "1: tag exists on GitHub" stopped '! here' "at 'test -z' refs/tags/$TAG"
  setup; : > "$T/home/.ssh/id_rsa.pub"; echo > "$T/keys"; run 1
  check "1: the public key file is empty" stopped '! asked' '! there'
  setup; : > "$T/keys"; run 1
  check "1: signing key not registered on GitHub" stopped '! here' '! there'
  setup; v="$(git -C "$T/origin.git" rev-parse main)"; add_commit ai/HANDOFF.md x; run 1 "GH_STALE_MAIN=$v"
  check "1: main moved while the block ran" stopped '! here' '! there'
  setup; EDIT="s/^  TREE=.*/  TREE=$OTHER/"; run 1; EDIT=""
  check "1: the tested tree id is another" stopped '! here' '! there'
  setup; EDIT="s/^  NOTES=.*/  NOTES=$OTHER/"; run 1; EDIT=""
  check "1: the reviewed notes id is another" stopped '! here' '! there'
  setup; add_commit tooling/later.sh x; run 1
  check "1: main moved after the gate (code outside ai/)" stopped '! here' '! there' "at 'git diff --quiet'"
  setup; add_commit design/ak-default/README.md x; run 1
  check "1: design tree differs from the tested one" stopped '! here' '! there'
  setup; add_commit ai/waves/release-2.0/release-notes.md x; run 1
  check "1: release notes changed" stopped '! here' '! there'
  setup; add_commit ai/DECISIONS.md 'no row' replace; run 1
  check "1: approval row gone from main" stopped '! here' '! there'
  setup; add_commit ai/DECISIONS.md "| PD-901 | 2027-01-03 | $SENTENCE? No: withdrawn. | t |" replace; run 1
  check "1: approval row replaced on main" stopped '! here' '! there'
  setup; add_commit ai/DECISIONS.md "| PD-901 | 2027-01-03 | Not so: \"$SENTENCE\" is withdrawn. | t |"; run 1
  check "1: a later line that takes the approval back" stopped '! here' '! there'
  setup; add_commit ai/DECISIONS.md '| PD-901 | 2027-01-03 | PD-900 is withdrawn. | t |'; run 1
  check "1: a withdrawal that does not repeat the sentence" stopped '! here' '! there'
  setup; add_commit ai/DECISIONS.md "$(git -C "$T/origin.git" show main:ai/DECISIONS.md | sed 's/^| PD-900 .*/<!--\n&\n-->/')" replace; run 1
  check "1: a comment around the approval row" stopped '! here' '! there'
  setup; add_commit ai/DECISIONS.md '| PD-900 | 2027-01-02 | Not approved. | t |'; run 1
  check "1: a second row with the number of the approval" stopped '! here' '! there'
  setup; add_commit ai/DECISIONS.md '| PD-901 | 2027-01-03 | A later decision. | t |'; run 1
  check "1: a later decision on main" stopped '! here' '! there'
  setup; v="$T/signer"
  printf '#!/bin/sh\nif [ "$2" = sign ]; then for a; do last=$a; done; exec ssh-keygen -Y sign -n git -f %s "$last"; fi\nexec ssh-keygen "$@"\n' "$W/other-key" > "$v"
  chmod +x "$v"; git config --global gpg.ssh.program "$v"; run 1
  check "1: signed with another key: no push" stopped here '! there' "at verify-tag"
  setup; cp "$W/other-key" "$T/home/.ssh/id_rsa"; run 1
  check "1: private key does not fit the public key" stopped '! there'
  setup; signed_tag "$T/repo" elsewhere "$W/key" "$REL~1"; v="$(git -C "$T/repo" rev-parse refs/tags/elsewhere)"
  printf '#!/bin/sh\n[ "$1" = committed ] || exit 0\nif grep -q " refs/tags/%s$"; then [ -e "%s" ] || { : > "%s"; git update-ref refs/tags/%s %s; }; fi\n' "$TAG" "$T/swapped" "$T/swapped" "$TAG" "$v" > "$T/repo/.git/hooks/reference-transaction"
  chmod +x "$T/repo/.git/hooks/reference-transaction"; run 1
  check "1: the local tag is swapped right after the signature" stopped '! there'
  setup; printf '#!/bin/sh\nexit 1\n' > "$T/origin.git/hooks/pre-receive"; chmod +x "$T/origin.git/hooks/pre-receive"; run 1
  check "1: push of the tag refused" stopped '! there' "at 'git push'"
  setup; run 1 "GH_REF_SHA=$OTHER"
  check "1: GitHub shows another object under the tag" stopped there
  setup; run 1 GH_VERIFIED=false
  check "1: GitHub does not verify the signature" stopped there
  cases_1a
}
later() { add_commit ai/DECISIONS.md '| PD-901 | 2027-01-03 | PD-900 is withdrawn. | t |'; }
cases_1a() { # what a later decision says, after step 1 stopped at it
  setup "" --work; run 0; check "1a: step 0 before it" 'done_ 0'
  later; run 1; check "1a: step 1 stops at the later decision" stopped '! here'
  run 1a; check "1a: shows the added line of the commit that step 1 read" "grep -q '^+| PD-901 .*withdrawn' $T/out" 'done_ 1a' \
    "grep -q \"block 1 read: $(git -C "$T/origin.git" rev-parse main)\" $T/out"
  git -C "$T/repo" fetch -q "$T/origin.git" "$REL"; run 1a
  check "1a: shows it also after another git fetch" 'done_ 1a' "grep -q '^+| PD-901 .*withdrawn' $T/out"
  : > "$T/keys"; run 1; run 1a
  check "1a: a step 1 that stops before it reads main leaves no older answer" stopped
  setup; add_commit ai/HANDOFF.md x; run 1 GH_VERIFIED=false; run 1a
  check "1a: no difference: refused, not silent" stopped 'said "refused: ai/DECISIONS.md is the same"'
  setup; later; run 1; EDIT="s/^  REL=.*/  REL=@RELEASE_COMMIT@/"; run 1a; EDIT=""
  check "1a: placeholder left: stops at its length check" stopped "at 'test 16 ' 40"
}
good_1() {
  setup; run 1
  check "1: good: signs and pushes the tag" 'done_ 1' there "git -C $T/origin.git cat-file tag $TAG | grep -q 'BEGIN SSH SIGNATURE'" \
    "[[ \$(git -C $T/origin.git rev-parse '$TAG^{commit}') == $MAIN ]]"
  run 1; check "1: a second run" stopped "at 'test -z' $TAG"
  setup; add_commit ai/HANDOFF.md x; run 1; check "1: main moved in the records only: allowed" 'done_ 1' there
  setup; add_commit ai/DECISIONS.md '| PD-901 | 2027-01-03 | A later decision. | t |'
  EDIT="s/^  REL=.*/  REL=$(git -C "$T/origin.git" rev-parse main)/"; run 1; EDIT=""
  check "1: the commit of main, which holds the later decision, as release commit: allowed" 'done_ 1' there
  setup; git -C "$T/origin.git" update-ref refs/heads/fork main; git -C "$T/repo" remote set-url origin git@github.com:someone/fork.git; run 1
  check "1: origin is a fork: the tag goes to the named repository" 'done_ 1' there
}

# ── Step 2: build from the tag, publish, compare. $W/tagged.git is an origin that holds the good tag.
cases_2() {
  local v left
  for v in TREE:DESIGN_TREE NOTES:NOTES_BLOB; do
    left="@${v#*:}@"
    setup "$W/tagged.git"; EDIT="s/^  ${v%:*}=.*/  ${v%:*}=$left/"; run 2; EDIT=""
    check "2: placeholder ${v%:*} left: stops at its length check" stopped '! asked' '! released' "at 'test ${#left} ' 40"
  done
  setup "$W/tagged.git"; decoy; run 2
  check "2: a rule that rewrites addresses" stopped 'said "rule that rewrites"' '! created'
  setup "$W/tagged.git"; decoy; run 2 "$(other_config)"
  check "2: the rule is seen although GIT_CONFIG names another file" stopped 'said "rule that rewrites"' '! created'
  setup "$W/tagged.git"; cp -a "$T/origin.git" "$T/decoy-$DUMMY.git"; moved "$AKURL"; run 2
  check "2: a remote named like the address" stopped 'said "named like the address"' '! created'
  setup; run 2
  check "2: no tag" stopped '! created' '! released'
  setup "$W/tagged.git"; git -C "$T/repo" update-ref "refs/tags/$TAG" "$REL"; run 2
  check "2: the local tag is not a tag object" stopped '! created' "at test commit"
  setup "$W/tagged.git"; signed_tag "$T/origin.git" "$TAG" "$W/other-key"; git -C "$T/repo" fetch -q --force "$T/origin.git" "refs/tags/$TAG:refs/tags/$TAG"; run 2
  check "2: the tag is signed with another key" stopped '! created' "at verify-tag"
  setup "$W/tagged.git"; EDIT="s/^  TREE=.*/  TREE=$OTHER/"; run 2; EDIT=""
  check "2: the tested tree id is another" stopped '! created'
  setup "$W/tagged.git"; EDIT="s/^  NOTES=.*/  NOTES=$OTHER/"; run 2; EDIT=""
  check "2: the reviewed notes id is another" stopped '! created'
  setup "$W/tagged.git"; add_commit ai/waves/release-2.0/release-notes.md "" replace; signed_tag "$T/origin.git" "$TAG" "$W/key" main
  git -C "$T/repo" fetch -q --force "$T/origin.git" main "refs/tags/$TAG:refs/tags/$TAG"; EDIT="s/^  NOTES=.*/  NOTES=e69de29bb2d1d6434b8b29ae775ad8c2e48c5391/"; run 2; EDIT=""
  check "2: the release notes are empty" stopped '! created' "at 'test -s'"
  setup "$W/tagged.git"; echo 'SHA256SUMS text eol=crlf' > "$T/repo/.git/info/attributes"; run 2
  check "2: the list in the archive is not the list of the tag" stopped '! created' "at cmp /SHA256SUMS"
  setup "$W/tagged.git"; echo 'README.md text eol=crlf' > "$T/repo/.git/info/attributes"; run 2
  check "2: a file in the archive does not fit the list" stopped '! created'
  setup "$W/tagged.git"; git -C "$T/origin.git" tag -f "$TAG" main > /dev/null; run 2
  check "2: another tag object on GitHub" stopped '! created' '! released'
  setup "$W/tagged.git"; run 2 GH_VERIFIED=false
  check "2: GitHub does not verify the signature" stopped '! created'
  setup "$W/tagged.git"; run 2 GH_CREATE_FAIL=1
  check "2: release creation fails" stopped '! released' "at 'gh release create'"
  setup "$W/tagged.git"; run 2 GH_EXTRA_ASSET=1
  check "2: a third file is published" stopped
  setup "$W/tagged.git"; run 2 GH_TAMPER_LIST=1
  check "2: the published list differs" stopped
  setup "$W/tagged.git"; run 2 GH_TAMPER_ARCHIVE=1
  check "2: the published archive differs" stopped
  setup "$W/tagged.git"; run 2 GH_DRAFT=true
  check "2: the release stays a draft" stopped
  setup "$W/tagged.git"; run 2 GH_MOVE_ON_CREATE=1
  check "2: the tag is replaced while publishing" stopped
}
good_2() {
  setup "$W/tagged.git"; run 2
  check "2: good: publishes the two files of the tag" 'done_ 2' released "[[ \$(ls $T/releases/$TAG/assets | wc -l) == 2 ]]" \
    "git -C $T/origin.git show $TAG:design/ak-default/SHA256SUMS | cmp - $T/releases/$TAG/assets/SHA256SUMS" \
    "cmp $T/releases/$TAG/notes.md $W/src/ai/waves/release-2.0/release-notes.md"
  check "2: good: the release archive holds LICENSE with the MIT text" 'done_ 2' \
    "tar -xzOf $T/releases/$TAG/assets/ak-default-$V.tar.gz ak-default-$V/LICENSE | cmp - $W/mit.txt"
}

# ── Step 3: the copy. $W/published holds an origin with the tag and its release.
from_published() { setup "$W/published/origin.git"; cp -a "$W/published/releases/." "$T/releases/"; }
cases_3() {
  local v
  from_published; COPY="$T/FILL-FOLDER"; run 3
  check "3: folder placeholder left" stopped "[[ ! -e \$COPY ]]"
  from_published; VALUES=": nothing typed"; run 3; VALUES=""
  check "3: the two values were never typed" stopped '! asked'
  from_published; decoy; run 3
  check "3: a rule that rewrites addresses" stopped 'said "rule that rewrites"' "[[ ! -e \$COPY ]]"
  from_published; decoy; run 3 "$(other_config)"
  check "3: the rule is seen although GIT_CONFIG names another file" stopped 'said "rule that rewrites"' "[[ ! -e \$COPY ]]"
  from_published; cp -a "$T/origin.git" "$T/decoy-$DUMMY.git"; moved "$AKURL"; run 3
  check "3: a remote named like the address" stopped 'said "named like the address"' "[[ ! -e \$COPY ]]"
  from_published; COPY="$T/repo/inside"; run 3
  check "3: copy folder inside AK-Core" stopped "[[ ! -e \$COPY ]]"
  from_published; mkdir "$COPY"; echo mine > "$COPY/mine.txt"; run 3
  check "3: copy folder not empty" stopped "[[ \$(ls -A \$COPY) == mine.txt ]]"
  from_published; run 3 NODE_SAYS=v22.0.0
  check "3: another major version of Node" stopped "[[ ! -e \$COPY ]]"
  from_published; run 3 GH_VERIFIED=false
  check "3: GitHub does not verify the tag" stopped "[[ ! -e \$COPY ]]"
  from_published; echo true > "$T/releases/$TAG/draft"; run 3
  check "3: the release is a draft" stopped "[[ ! -e \$COPY ]]"
  from_published; rm -rf "$T/releases/$TAG"; run 3
  check "3: the release is not published" stopped "[[ ! -e \$COPY ]]"
  from_published; signed_tag "$T/origin.git" "$TAG" "$W/other-key"; run 3
  check "3: the tag is signed with another key" stopped "[[ ! -e \$COPY ]]" "at verify-tag"
  from_published; signed_tag "$T/origin.git" second "$W/key"; v="$(git -C "$T/origin.git" rev-parse second)"; run 3 "GH_REF_SHA=$v"
  check "3: GitHub names another tag object" stopped "[[ ! -e \$COPY ]]"
  from_published; add_commit .gitignore '# later'; git -C "$T/origin.git" update-ref "refs/heads/$TAG" main; run 3
  check "3: a branch with the name of the tag" stopped "[[ ! -e \$COPY ]]"
  from_published; run 3 SPOIL_COPY=1
  check "3: copy check fails" stopped "[[ ! -e \$COPY/.git ]]"
  from_published; echo 'README.md' > "$T/ignore"; git config --global core.excludesFile "$T/ignore"; run 3
  check "3: an ignore rule of the owner hides files of the copy" stopped
  from_published; mkdir -p "$T/hooks" "$T/template/hooks"
  local h
  for h in pre-commit prepare-commit-msg commit-msg post-commit reference-transaction post-index-change; do
    printf '#!/bin/sh\ncase "$(pwd -P)/" in "%s"/*) echo %s >> "%s" ;; esac\n' "$COPY" "$h" "$T/hooked" > "$T/hooks/$h"
    cp "$T/hooks/$h" "$T/template/hooks/$h"; chmod +x "$T/hooks/$h" "$T/template/hooks/$h"
  done
  git config --global core.hooksPath "$T/hooks"; git config --global init.templateDir "$T/template"; run 3
  check "3: no hook of the owner runs on the copy, none is put into it, and no setting is written there" 'done_ 3' "[[ ! -e $T/hooked ]]" \
    "[[ -z \$(ls -A \$COPY/.git/hooks 2> /dev/null) ]]" "! git -C \$COPY config --local --get core.hooksPath > /dev/null"
  from_published
  printf '#!/bin/sh\nif [ "$2" = sign ] && [ "$(pwd -P)" = "%s" ] && [ -n "$(git ls-files)" ]; then echo x > left-behind.txt; fi\nexec ssh-keygen "$@"\n' "$COPY" > "$T/signer"
  chmod +x "$T/signer"; git config --global gpg.ssh.program "$T/signer"; git config --global gpg.format ssh
  git config --global user.signingkey "$T/home/.ssh/id_rsa.pub"; git config --global commit.gpgsign true; run 3
  check "3: a signing program of the owner leaves a file behind" stopped "at 'test -z'"
}
good_3() {
  from_published; run 3
  check "3: good: makes the copy with its own history and keeps its id" 'done_ 3' "[[ \$(git -C \$COPY rev-list --count HEAD) == 2 ]]" \
    "! git -C \$COPY cat-file -e $REL 2> /dev/null" "[[ -z \$(git -C \$COPY remote) ]]" "grep -q '\"findings\":0' $T/out" \
    "[[ \$(git -C \$COPY rev-parse refs/ak-copy/checked) == \$(git -C \$COPY rev-parse HEAD) ]]" \
    "grep -q \"checked copy: \$(git -C \$COPY rev-parse HEAD)\" $T/out"
  check "3: good: the copy holds the MIT notice of AK-Core, equal to LICENSE of the release commit, and committed" \
    "cmp \$COPY/docs/00-ak-core/LICENSE-AK-Core.txt $W/mit.txt" \
    "git -C $W/src show $REL:LICENSE | cmp - \$COPY/docs/00-ak-core/LICENSE-AK-Core.txt" \
    "git -C \$COPY ls-files --error-unmatch docs/00-ak-core/LICENSE-AK-Core.txt > /dev/null"
}

# ── Step 4: the private repository. $W/made is a checked copy.
from_copy() { setup; cp -a "$W/made" "$COPY"; }
recheck() { git -C "$COPY" update-ref refs/ak-copy/checked HEAD; } # as if step 3 had checked this state
cases_4() {
  local v
  from_copy; NAME=FILL-ACCOUNT/FILL-NAME; run 4
  check "4: name placeholder left" stopped '! asked'
  from_copy; NAME=proj; run 4
  check "4: a name without its account" stopped '! asked'
  from_copy; NAME=D-Abdullah/Ak-Core; run 4
  check "4: the name is AK-Core" stopped '! made_repo'
  from_copy; mkdir -p "$T/github/acct"; decoy insteadOf git@github.com:acct/proj.git; run 4
  check "4: a rule that rewrites addresses" stopped 'said "rule that rewrites"' '! made_repo'
  from_copy; mkdir -p "$T/github/acct"; decoy insteadOf git@github.com:acct/proj.git; run 4 "$(other_config)"
  check "4: the rule is seen although GIT_CONFIG names another file" stopped 'said "rule that rewrites"' '! made_repo'
  from_copy; cp -a "$T/origin.git" "$T/decoy-$DUMMY.git"; moved git@github.com:acct/proj.git pushurl; run 4
  check "4: a remote named like the address" stopped 'said "named like the address"' '! made_repo'
  from_copy; echo "owner $(cat "$W/key.pub")" > "$T/signers"; git config --global gpg.format ssh; git config --global user.signingkey "$T/home/.ssh/id_rsa.pub"
  git config --global gpg.ssh.allowedSignersFile "$T/signers"
  v="$(git -C "$COPY" commit-tree -S -m "chore: start the repository" 'HEAD~1^{tree}')"
  v="$(git -C "$COPY" commit-tree -S -p "$v" -m second 'HEAD^{tree}')"
  git -C "$COPY" update-ref refs/heads/main "$v"; recheck; git config --global log.showSignature true; run 4
  check "4: signed commits and log.showSignature: allowed" 'done_ 4' pushed "git -C \$COPY cat-file commit HEAD | grep -q '^gpgsig'"
  from_copy; mkdir -p "$COPY/sub/ai"; echo x > "$COPY/sub/ai/CHANGES-FROM-AK-CORE.md"; git -C "$COPY" add -A; git -C "$COPY" commit -qm sub; recheck; COPY="$COPY/sub"; run 4
  check "4: the folder is a subfolder of a repository" stopped '! made_repo'
  from_copy; git -C "$COPY" checkout -q -b other; run 4
  check "4: the copy is on another branch" stopped '! made_repo'
  from_copy; v="$(git -C "$COPY" commit-tree 'HEAD^{tree}' -m another)"; git -C "$COPY" reset -q "$v"; recheck; run 4
  check "4: another history" stopped '! made_repo'
  from_copy; git -C "$COPY" rm -q ai/CHANGES-FROM-AK-CORE.md; git -C "$COPY" commit -qm gone; recheck; run 4
  check "4: the note of origin is gone" stopped '! made_repo'
  from_copy; echo x > "$COPY/new.txt"; run 4
  check "4: the copy holds an uncommitted file" stopped '! made_repo'
  from_copy; git -C "$COPY" remote add upstream git@github.com:acct/other.git; run 4
  check "4: the copy has a remote already" stopped '! made_repo'
  from_copy; git -C "$COPY" commit -q --allow-empty -m third; run 4
  check "4: a commit between the steps" stopped '! made_repo'
  from_copy; git init -q --bare -b main "$(repo_dir)"; echo public > "$(repo_dir)/visibility"; run 4
  check "4: the repository exists and is public" stopped '! made_repo' '! pushed' 'said "exists already"'
  from_copy; git init -q --bare -b main "$(repo_dir)"; echo private > "$(repo_dir)/visibility"; run 4
  check "4: the repository exists already (private)" stopped '! made_repo' '! pushed'
  for v in 503 403 429; do
    from_copy; run 4 "GH_API_FAIL=$v"
    check "4: the lookup fails with $v" stopped '! made_repo' "said 'HTTP $v'"
  done
  from_copy; run 4 GH_NEW_VISIBILITY=public
  check "4: the new repository is public: nothing is pushed" stopped exists '! pushed' "at test false"
  from_copy; run 4 GH_NEW_VISIBILITY=internal
  check "4: the new repository is internal: nothing is pushed" stopped '! pushed'
  from_copy; run 4 GH_COPY_PUSH_REFUSED=1
  check "4: push of the copy refused" stopped '! pushed'
  from_copy; run 4 "GH_OTHER_MAIN=$OTHER"
  check "4: GitHub shows another commit after the push" stopped pushed
  from_copy; run 4 GH_PUBLIC_AFTER_PUSH=1
  check "4: the repository turns public after the push" stopped pushed
}
good_4() {
  from_copy; git config --global push.followTags true; git -C "$COPY" tag -a note -m note; run 4
  check "4: good: creates a private repository and pushes the checked commit, no other tag" 'done_ 4' exists pushed \
    "[[ \$(cat \$(repo_dir)/visibility) == private ]]" "[[ \$(git -C \$(repo_dir) rev-parse main) == \$(git -C \$COPY rev-parse HEAD) ]]" \
    "[[ -z \$(git -C \$(repo_dir) tag -l) ]]"
}

# ── The states that later steps start from, made with the blocks as they are.
fixtures() {
  setup; run 1; done_ 1 || { result 1 "fixture: step 1"; return 1; }
  cp -a "$T/origin.git" "$W/tagged.git"
  setup "$W/tagged.git"; run 2; done_ 2 || { result 1 "fixture: step 2"; return 1; }
  mkdir "$W/published"; cp -a "$T/origin.git" "$T/releases" "$W/published/"
  from_published; run 3; done_ 3 || { result 1 "fixture: step 3"; return 1; }
  cp -a "$COPY" "$W/made"
}

ended=""
shape_cases() {
  local i b
  for i in 0 1 1a 2 3 4; do
    b="$(block "$i")"; printf '%s\n' "$b" > "$W/b$i"
    check "block $i: one subshell, pipefail, its own last line, no comment, no placeholder" "[[ -s $W/b$i ]]" \
      "[[ \$(head -n 1 $W/b$i) == '(' && \$(tail -n 1 $W/b$i) == ')' ]]" "grep -q '^  set -euxo pipefail\$' $W/b$i" \
      "! grep -q -E '(^|[[:space:]])#|=@' $W/b$i"
    check "block $i: no command substitution where its failure would be lost" "! grep -E '\\\$\\(' $W/b$i | grep -q -v -E '^  (if |if test [^;]*; then )?[A-Z0-9_]+=\"\\\$\\(.*\\)\"(\$|; )'"
  done
}

if [[ "${1:-}" == --mutate ]]; then
  SH=bash; fixtures || exit 1
  mutant() { # <name of the file> <what to print> <command that runs the cases>
    local name="$W/mutant-$1" what=$2; shift 2
    ( MUTANT="$name"; BASEDIR="$name.cases"; n=0; "$@" ) > "$name.log" 2>&1
    if [[ $? == 10 ]]; then echo "RED   $what"; echo "        by: $(cat "$name")"; else echo "GREEN $what"; fi
    rm -rf -- "$name.cases"
  }
  mutate_step() { # <step>: every check line of its block, then every protective option in it, one at a time
    local step=$1 k line cut c=0
    local lines; mapfile -t lines < <(block "$step")
    for k in "${!lines[@]}"; do
      line="${lines[$k]}"
      [[ "$line" =~ ^\ \ (test|case|cmp|grep|sha256sum|if|git\ diff\ --quiet|git\ update-ref)\ |verify-tag ]] || continue
      MUT_STEP=$step MUT_EDIT="$((k+1))d" mutant "$step-$((k+1))" "block $step:${line:0:92}" "cases_$step"
    done
    # `git status` is not one of the first commits and runs a hook only at times, so no case can be sure to see its option go.
    for k in "${!lines[@]}"; do
      line="${lines[$k]}"
      for cut in 'env -u GIT_CONFIG ' ' --template=' '-c core.hooksPath=/dev/null ' ' --name-only' ' --no-show-signature'; do
        [[ "$line" == *"$cut"* && "$line" != *' status '* ]] || continue
        c=$((c+1))
        MUT_STEP=$step MUT_EDIT="$((k+1))s@$cut@@" mutant "$step-cut$c" "block $step, without '$cut':${line:0:70}" "cases_$step"
      done
    done
    [[ "$step" == 0 ]] || return 0
    MUT_STEP=0 MUT_EDIT='/^  git switch main$/{h;d;};/named like the address/G' mutant "0-order" "block 0, main checked out after the check of the settings" cases_0
  }
  mutate_fill() { # every refusal of fill.sh after a failed tool, each check of the lists and of the phone test, and each line of patterns, one at a time
    local k file="$W/src/ai/waves/release-2.0/fill-mutant.sh"
    for k in $(grep -n -E '\|\| refuse "(awk|sed|cp) failed' "$FILL_SH" | cut -d : -f 1); do
      sed "${k}s/ || refuse \"[a-z]* failed[^\"]*\"//" "$FILL_SH" > "$file"
      FILL_SH="$file" mutant "fill-$k" "fill.sh line $k, without its refusal" tool_cases
    done
    for k in $(grep -n -E '^WAITS\+=|^if .*differ|^if .*not APPROVED|refuse .*phone test' "$FILL_SH" | cut -d : -f 1); do
      sed "${k}d" "$FILL_SH" > "$file"
      FILL_SH="$file" mutant "fill-$k" "fill.sh without line $k: $(sed -n "${k}p" "$FILL_SH" | cut -c1-70)" fill_cases
    done
  }
  mutate_list() {
    local page="$HERE/owner-release.md" what
    sed '/fill\.sh <release commit>/d' "$page" > "$W/list-0.md"
    sed 's@tooling/validators/ds-qa-round\.sh@GATE@; s@fill\.sh <release commit>@tooling/validators/ds-qa-round.sh@; s@GATE@fill.sh <release commit>@' "$page" > "$W/list-1.md"
    sed 's/Independent review/REVIEW/; s/Commit/Independent review/; s/REVIEW/Commit/' "$page" > "$W/list-2.md"
    for what in '0 without its fill.sh line' '1 with the gate before fill.sh' '2 with the review before the commit'; do
      if [[ "$(list_order "$W/list-${what%% *}.md")" == "$ORDER" ]]; then echo "GREEN the list ${what#* }"; else echo "RED   the list ${what#* }"; fi
    done
  }
  for s in 0 1 1a 2 3 4; do mutate_step "$s" > "$W/mutate-$s.log" & done
  mutate_fill > "$W/mutate-fill.log" &
  mutate_list > "$W/mutate-list.log" &
  wait
  cat "$W"/mutate-*.log
  red=$(cat "$W"/mutate-*.log | grep -c '^RED'); green=$(cat "$W"/mutate-*.log | grep -c '^GREEN')
  echo "MUTATION red=$red green=$green"
  (( green == 0 && red > 0 ))
  exit
fi

shape_cases; list_cases; ended+=" shape"
fill_cases; tool_cases; ended+=" fill"
for SH in bash zsh; do
  command -v "$SH" > /dev/null || { result 1 "not installed"; continue; }
  T=""; rm -rf -- "$W/tagged.git" "$W/published" "$W/made"
  setup; printf 'command -v gh\n' > "$T/which.sh"; paste "$T/which.sh"
  [[ "$(cat "$T/out")" == "$W/bin/gh" ]] || { echo "an interactive $SH does not find the stand-in for gh: nothing more runs" >&2; exit 2; }
  fixtures || continue
  for s in 0 1 2 3 4; do "good_$s"; "cases_$s"; ended+=" $SH$s"; done
done
T=""; SH=all
check "every group of cases ran to its end" "[[ '$ended' == ' shape fill bash0 bash1 bash2 bash3 bash4 zsh0 zsh1 zsh2 zsh3 zsh4' ]]"
check "the outer settings, which sign every commit, were never used" "[[ ! -e $W/outer/calls ]]"
echo "SUMMARY pass=$pass fail=$fail (HEAD $(git -C "$ROOT" rev-parse --short HEAD), simulated release commit on top of it)"
(( fail == 0 && pass > 0 ))
