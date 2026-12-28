#!/usr/bin/env bash
# The release of two version lines, AK-Core and the design system AK Default. The names come from names.sh of the release commit.
# Usage: bash release.sh check|tag|publish|status <release commit>
#        bash release.sh back <release commit> [withdraw]
#   check    reads only: is this commit fit to be released? The agent runs it.
#   tag      the owner: signs the two tags on one commit of main and pushes both in one atomic step.
#   publish  the owner: makes both releases as drafts, downloads and compares their files, and only then publishes both.
#   status   reads only: what exists of this release, here and on GitHub.
#   back     the owner: removes what a release that stopped halfway has made. With "withdraw" also releases that are public.
# Every command may run again after a stop: it checks what exists and does what is missing. Only the last line "<command> complete" means success.
# Never call a function of this file in a condition (if, ||, &&): Bash then ignores the errors inside it.
set -euo pipefail
shopt -s inherit_errexit
export LC_ALL=C GIT_NO_REPLACE_OBJECTS=1
unset GIT_DIR GIT_WORK_TREE GIT_COMMON_DIR GIT_INDEX_FILE GIT_OBJECT_DIRECTORY GIT_NAMESPACE GIT_CONFIG
FOLDER=ai/waves/release-2.1

say() { printf -- '-- %s\n' "$*"; }
refuse() { printf 'REFUSED: %s\n' "$*" >&2; exit 1; }
usage() { echo 'usage: bash release.sh check|tag|publish|status <release commit> | back <release commit> [withdraw]' >&2; exit 2; }

CMD="${1:-}" REL="${2:-}" WITHDRAW="${3:-}"
case "$CMD" in
  check | tag | publish | status) [[ $# == 2 ]] || usage ;;
  back) [[ $# == 2 || ($# == 3 && $WITHDRAW == withdraw) ]] || usage ;;
  *) usage ;;
esac
[[ "$REL" =~ ^[0-9a-f]{40}$ ]] || refuse "the release commit must be the whole id, 40 characters, not \"$REL\""
SELF="$(realpath -e -- "${BASH_SOURCE[0]}")"
ROOT="$(git rev-parse --show-toplevel)"
cd -- "$ROOT"
git cat-file -e "$REL^{commit}" 2> /dev/null || refuse "this repository does not hold the commit $REL (after a squash or a rebase it is not part of main)"

TMP="$(mktemp -d)"
on_exit() {
  local rc=$?
  rm -r -- "$TMP" 2> /dev/null || true
  if ((rc != 0)) && [[ $CMD == check ]]; then
    echo 'check did not pass' >&2
  elif ((rc != 0)); then
    echo "STOPPED: \"$CMD\" did not finish. Do not go on. Run the status block and tell the agent the last lines." >&2
  fi
  exit "$rc"
}
trap on_exit EXIT

# The script that runs must be the reviewed one, and the names come from the same commit.
OF_COMMIT="$(git rev-parse --verify -q "$REL:$FOLDER/release.sh")" || refuse "commit $REL holds no $FOLDER/release.sh"
MINE="$(git hash-object --no-filters -- "$SELF")"
[[ $MINE == "$OF_COMMIT" ]] || refuse "this script is not the one of commit $REL: take it out of that commit, as the block does"
git show "$REL:$FOLDER/names.sh" > "$TMP/names.sh"
# shellcheck source-path=SCRIPTDIR source=names.sh
source "$TMP/names.sh"
for name in GH_REPO CORE_VERSION CORE_TAG CORE_TITLE CORE_NOTES DS_VERSION DS_PREVIOUS DS_TAG DS_TITLE DS_NOTES DS_GATE DS_QA_SECTION; do
  [[ -n "${!name:-}" ]] || refuse "names.sh gives no $name"
done
[[ $CORE_TAG == "ak-core-v$CORE_VERSION" && $DS_TAG == "ak-default-v$DS_VERSION" ]] || refuse "names.sh: a tag does not fit its version"
URL="git@github.com:${GH_REPO}.git"
API="repos/$GH_REPO"
HOST_REPO="github.com/$GH_REPO"
OWNER="${GH_REPO%%/*}"
declare -A TAG=([core]="$CORE_TAG" [ds]="$DS_TAG") TITLE=([core]="$CORE_TITLE" [ds]="$DS_TITLE")
declare -A R=([core]='' [ds]='') L=([core]='' [ds]='')
declare -A ASSETS=([core]="ak-core-$CORE_VERSION.tar.gz ak-core-$CORE_VERSION.sha256" [ds]="ak-default-$DS_VERSION.tar.gz SHA256SUMS")
MAIN=''

# ──── the settings of this computer ────

check_settings() { # nothing may send the address of the repository somewhere else; the setting is not printed, it can hold a token
  local found
  found="$(git config --list --name-only | awk -v name="remote.$URL." '/\.(push)?insteadof$/ { rule = 1 } index($0, name) == 1 { remote = 1 } END { print rule + 0, remote + 0 }')"
  case "$found" in 1*) refuse 'a Git rule that rewrites addresses is set (url.<base>.insteadOf or pushInsteadOf), remove it first' ;; esac
  case "$found" in *1) refuse 'a Git remote is named like the address of the repository, remove it first' ;; esac
}

load_key() {
  KEY_FILE="$HOME/.ssh/id_rsa.pub"
  [[ -s $KEY_FILE ]] || refuse "there is no public key at $KEY_FILE"
  KEY="$(cut -d ' ' -f 1,2 "$KEY_FILE")"
  [[ $KEY == ssh-* ]] || refuse "$KEY_FILE does not hold a public SSH key"
  printf 'owner %s\n' "$KEY" > "$TMP/signers"
}

check_signing() {
  local format list
  format="$(git config --get gpg.format || true)"
  [[ $format == ssh ]] || refuse 'Git here does not sign with an SSH key. Run once in this folder: git config gpg.format ssh'
  list="$(gh api --hostname github.com "users/$OWNER/ssh_signing_keys" --paginate --jq '.[].key')"
  list="$(cut -d ' ' -f 1,2 <<< "$list")"
  grep -qxF -- "$KEY" <<< "$list" || refuse "the key of $KEY_FILE is not a registered signing key of $OWNER on GitHub"
}

# ──── what the release commit holds ────

fetch_main() {
  local said
  said="$(gh api --hostname github.com "$API/commits/main" --jq .sha)"
  git fetch --quiet --no-tags "$URL" main
  MAIN="$(git rev-parse --verify 'FETCH_HEAD^{commit}')"
  [[ $MAIN == "$said" ]] || refuse "GitHub says that main is at $said, the fetch brought $MAIN: run it again"
}

of_rel() { # <path> <name in the work folder>
  git show "$REL:$1" > "$TMP/$2" || refuse "the release commit has no $1"
}

check_texts() { # no text may still say that this release waits, and each release needs finished notes
  local version pair file first lines waits previous how start status hits found=0 ds=design/ak-default
  version="$(git show "$REL:VERSION")"
  [[ $version == "$CORE_VERSION" ]] || refuse "VERSION of the release commit says \"$version\", not $CORE_VERSION"
  for pair in "$CORE_NOTES|$CORE_TITLE" "$DS_NOTES|$DS_TITLE"; do
    file="${pair%%|*}"
    of_rel "$file" notes
    first="$(head -n 1 "$TMP/notes")"
    [[ $first == "# ${pair#*|}" ]] || refuse "$file must start with the line \"# ${pair#*|}\""
    lines="$(awk 'NR > 1 && NF' "$TMP/notes" | wc -l)"
    ((lines > 0)) || refuse "$file says nothing below its title"
  done
  previous="${DS_PREVIOUS//./\\.}"
  waits='not released yet|not yet released|IMPLEMENTED, not released|has not approved|not yet approved|owner approves the release'
  waits+="|$previous\`? is the last release|last release of AK Default is $previous|last released version is( $previous|\$)"
  waits+='|release candidate, pending|pending owner approval|git switch agent/|git switch` line below'
  waits+='|A real phone was not part of the gate, and|Not checked\.\*\* A real phone|<PHONE_RESULT>|<PD>|TO-FILL'
  # all: the whole file, which describes the present. section: from the heading that starts so to the next one of its level.
  # lines: only the lines that name this version or its placeholder; older versions tell there what was true then.
  local texts=(
    "all|README.md" "all|STATUS.md" "all|design/README.md" "all|$ds/README.md" "all|$ds/governance/phone-test.md"
    "all|$ds/foundations/06-component-inventory.md" "all|$ds/exports/prompt-digest.txt" "all|$ds/tokens.json"
    "all|$CORE_NOTES" "all|$DS_NOTES"
    "section|CHANGELOG.md|## [$CORE_VERSION]" "section|$ds/governance/qa-report.md|$DS_QA_SECTION"
    "lines|$ds/governance/governance.md" "lines|$ds/source/templates/gov.md.tpl" "lines|$ds/governance/migration.md"
  )
  for pair in "${texts[@]}"; do
    IFS='|' read -r how file start <<< "$pair"
    of_rel "$file" text
    case "$how" in
      all) cp -- "$TMP/text" "$TMP/part" ;;
      section)
        awk -v start="$start" 'index($0, start) == 1 { on = 1; print; next } on && /^## / { exit } on' "$TMP/text" > "$TMP/part"
        [[ -s "$TMP/part" ]] || refuse "$file has no section that starts \"$start\"" ;;
      lines) awk -v v="$DS_VERSION" 'index($0, v) || /\{\{VERSION\}\}/' "$TMP/text" > "$TMP/part" ;;
    esac
    status=0
    hits="$(grep -n -i -E -- "$waits" "$TMP/part")" || status=$?
    ((status < 2)) || refuse "grep failed on $file"
    if ((status == 0)); then
      found=1
      while IFS= read -r start; do printf '%s: %.160s\n' "$file" "$start" >&2; done <<< "$hits"
    fi
  done
  ((found == 0)) || refuse 'the lines above say that the release still waits, or lack a result'
}

check_phone_result() { # read from the section of this version only, so that the result of an older release never counts
  local heading result
  of_rel design/ak-default/governance/qa-report.md report
  awk -v start="$DS_QA_SECTION" 'index($0, start) == 1 { on = 1; print; next } on && /^## / { exit } on' "$TMP/report" > "$TMP/section"
  [[ -s "$TMP/section" ]] || refuse "qa-report.md has no section that starts \"$DS_QA_SECTION\""
  heading="$(head -n 1 "$TMP/section")"
  [[ $heading == *"$DS_VERSION"* ]] || refuse "the section \"$heading\" of qa-report.md does not name $DS_VERSION: DS_QA_SECTION in names.sh points at another version"
  result="$(sed -n 's/^\*\*Phone test of the owner\.\*\* *//p' "$TMP/section")"
  [[ -n "${result//[[:space:]]/}" ]] || refuse "the section of $DS_VERSION in qa-report.md does not tell the result of the phone test"
}

check_checksums() { # the list of the design system against the files of the release commit, none missing and none extra
  local listed files
  mkdir "$TMP/sums"
  git archive --format=tar "$REL:design/ak-default" | tar -x -C "$TMP/sums"
  [[ -s "$TMP/sums/SHA256SUMS" ]] || refuse 'design/ak-default/SHA256SUMS of the release commit is missing or empty'
  listed="$(wc -l < "$TMP/sums/SHA256SUMS")"
  files="$(find "$TMP/sums" -type f | wc -l)"
  ((listed > 0 && files == listed + 1)) || refuse "SHA256SUMS lists $listed files and the design system has $((files - 1)) beside the list"
  (cd "$TMP/sums" && sha256sum --check --quiet --strict SHA256SUMS) || refuse 'SHA256SUMS does not fit the files of the release commit'
}

check_release() {
  say "checking the release commit $REL"
  local file
  mkdir "$TMP/rel"
  for file in design/ak-default/source/tokens/release.ts design/ak-default/source/check-approval.ts ai/DECISIONS.md CHANGELOG.md \
    design/ak-default/source/check-released.json design/ak-default/tokens.css "$FOLDER/checks.mjs"; do
    of_rel "$file" "rel/${file##*/}"
  done
  of_rel design/ak-default/foundations/06-component-inventory.md rel/inventory.md
  node "$TMP/rel/checks.mjs" "$TMP/rel" "$DS_VERSION" "$CORE_VERSION" || refuse 'the release commit does not pass the checks above'
  check_texts
  check_phone_result
  check_checksums
}

check_gate() { # the full gate counts only when it ran on the release commit itself, whole, clean and green
  local candidate head file='' other='' seen=0 name lines count=0
  if [[ -f $DS_GATE ]]; then cp -- "$DS_GATE" "$TMP/gate.disk"; fi
  if [[ -n $MAIN ]] && git cat-file -e "$MAIN:$DS_GATE" 2> /dev/null; then git show "$MAIN:$DS_GATE" > "$TMP/gate.main"; fi
  for candidate in "$TMP/gate.disk" "$TMP/gate.main"; do
    [[ -f $candidate ]] || continue
    seen=1
    head="$(awk '/^# ds-qa-round / { for (i = 1; i <= NF; i++) if (index($i, "head=") == 1) print substr($i, 6) }' "$candidate")"
    if [[ $head == "$REL" ]]; then
      file="$candidate"
      break
    fi
    other="$head"
  done
  ((seen)) || refuse "the result of the full gate is missing: $DS_GATE. The gate must run on the release commit: tooling/validators/ds-qa-round.sh ${DS_GATE%/*}/"
  [[ -n $file ]] || refuse "the gate result $DS_GATE belongs to another commit (${other:-it names none}), not to the release commit $REL. Run the gate again on the release commit"
  lines="$(awk '$0 ~ /^overall=/' "$file")"
  [[ $lines == 'overall=PASS' && "$(tail -n 1 "$file")" == 'overall=PASS' ]] || refuse "the gate did not pass: $DS_GATE does not end with the one line overall=PASS"
  lines="$(awk '$0 ~ /^dirty=/' "$file")"
  [[ $lines == 'dirty=0' ]] || refuse "the gate ran with uncommitted changes, or does not say: $DS_GATE has no line dirty=0"
  lines="$(awk '/FAIL|DRAFT/' "$file")"
  [[ -z $lines ]] || refuse "the gate result holds a failed or a draft step: $lines"
  git show "$REL:tooling/validators/ds-qa-round.sh" > "$TMP/gate.sh"
  { awk '$1 == "step" && $2 ~ /^[0-9]/ { print $2 }' "$TMP/gate.sh"; printf '03-determinism\n04-rebuild-equals-repo\n'; } > "$TMP/steps"
  while IFS= read -r name; do
    count=$((count + 1))
    lines="$(awk -v step="$name" '$1 == step && $2 == "PASS" && NF == 2' "$file" | wc -l)"
    ((lines == 1)) || refuse "the gate result does not show the step $name as passed"
  done < "$TMP/steps"
  ((count > 2)) || refuse 'no step of the gate could be read from ds-qa-round.sh of the release commit'
  say "the full gate ran on the release commit and passed ($count steps)"
}

check_commit() { # <commit that the tags go on>
  local commit=$1 mine theirs path
  git merge-base --is-ancestor "$commit" "$MAIN" || refuse "commit $commit is not in the history of main"
  git merge-base --is-ancestor "$REL" "$commit" ||
    refuse "the release commit $REL is not in the history of $commit. A squash or a rebase leaves it out: the pull request needs a merge commit"
  mine="$(git ls-tree -r --full-tree "$REL" | awk -F '\t' 'index($2, "ai/") != 1')"
  theirs="$(git ls-tree -r --full-tree "$commit" | awk -F '\t' 'index($2, "ai/") != 1')"
  [[ -n $mine && $mine == "$theirs" ]] || refuse "commit $commit does not hold the same files as the release commit outside ai/, so it was not tested"
  for path in ai/DECISIONS.md "$FOLDER"; do
    mine="$(git rev-parse --verify "$REL:$path")"
    theirs="$(git rev-parse --verify -q "$commit:$path" || true)"
    [[ $mine == "$theirs" ]] || refuse "$path at commit $commit is not the one of the release commit. See: git diff $REL $commit -- $path"
  done
}

# ──── tags ────

verify_tag() { # <object> <name>: a tag of that name, signed with your key; sets TAG_COMMIT
  local object=$1 name=$2 kind
  kind="$(git cat-file -t "$object" 2> /dev/null || true)"
  [[ $kind == tag ]] || refuse "the tag $name exists and is not a signed tag (object $object). Nothing was changed. Look at it before you remove it"
  git cat-file tag "$object" > "$TMP/tag"
  TAG_COMMIT="$(awk 'NR == 1 && $1 == "object" { print $2 }' "$TMP/tag")"
  [[ "$(awk 'NR == 2' "$TMP/tag")" == 'type commit' && "$(awk 'NR == 3' "$TMP/tag")" == "tag $name" ]] || refuse "the tag $name does not name a commit under its own name"
  awk '/^-----BEGIN SSH SIGNATURE-----$/ { exit } { print }' "$TMP/tag" > "$TMP/payload"
  awk '/^-----BEGIN SSH SIGNATURE-----$/ { on = 1 } on' "$TMP/tag" > "$TMP/signature"
  [[ -s "$TMP/signature" ]] || refuse "the tag $name carries no SSH signature"
  ssh-keygen -Y verify -f "$TMP/signers" -I owner -n git -s "$TMP/signature" < "$TMP/payload" > /dev/null 2>&1 || refuse "the tag $name is not signed with your key"
}

read_tags() { # R: the tag objects on GitHub, L: the ones here; empty when there is none
  local list line
  list="$(git ls-remote --tags "$URL")"
  for line in core ds; do
    R[$line]="$(awk -v ref="refs/tags/${TAG[$line]}" '$2 == ref { print $1 }' <<< "$list")"
    L[$line]="$(git rev-parse -q --verify "refs/tags/${TAG[$line]}" || true)"
  done
}

fetch_tags() {
  local line
  for line in core ds; do
    [[ -z ${R[$line]} ]] || git fetch --quiet --no-tags "$URL" "refs/tags/${TAG[$line]}"
  done
}

common_commit() { # every tag that exists is signed by you and they all stand on one commit; sets AT (empty without tags)
  local line object
  AT=''
  for line in core ds; do
    if [[ -n ${R[$line]} && -n ${L[$line]} && ${R[$line]} != "${L[$line]}" ]]; then
      refuse "the tag ${TAG[$line]} here is not the one on GitHub. Nothing was changed. After a look, \"git tag -d ${TAG[$line]}\" removes the one here"
    fi
  done
  for line in core ds; do
    object="${R[$line]:-${L[$line]}}"
    [[ -n $object ]] || continue
    verify_tag "$object" "${TAG[$line]}"
    if [[ -z $AT ]]; then
      AT="$TAG_COMMIT"
    elif [[ $AT != "$TAG_COMMIT" ]]; then
      refuse "the two tags stand on different commits ($AT and $TAG_COMMIT). Run status, then back, or tell the agent"
    fi
  done
}

check_github_tags() {
  local line said
  for line in core ds; do
    said="$(gh api --hostname github.com "$API/git/ref/tags/${TAG[$line]}" --jq .object.sha)"
    [[ $said == "${L[$line]}" ]] || refuse "GitHub shows another object under the tag ${TAG[$line]}"
    said="$(gh api --hostname github.com "$API/git/tags/${L[$line]}" --jq .verification.verified)"
    [[ $said == true ]] || refuse "GitHub does not verify the signature of ${TAG[$line]}"
  done
}

# ──── releases ────

read_releases() { # one line "tag<TAB>draft" for every release and draft; the call must work, an empty answer is not a failed one
  RELEASES="$(gh api --hostname github.com "$API/releases" --paginate --jq '.[] | [.tag_name, .draft] | @tsv')"
}

state_of() { # <line>: sets STATE to none, draft, public or several
  local rows
  rows="$(awk -F '\t' -v tag="${TAG[$1]}" '$1 == tag { print $2 }' <<< "$RELEASES")"
  case "$rows" in
    '') STATE=none ;;
    true) STATE=draft ;;
    false) STATE=public ;;
    *) STATE=several ;;
  esac
}

check_archive() { # <archive> <folder inside> <tree>: the same paths, bytes and executable bits as the tree, nothing more
  local archive=$1 prefix=$2 tree=$3 dir odd
  dir="$(mktemp -d "$TMP/unpacked.XXXXXX")"
  tar -xzf "$archive" -C "$dir"
  [[ "$(ls -A "$dir")" == "$prefix" && -d "$dir/$prefix" ]] || refuse "${archive##*/} does not hold the one folder $prefix"
  git ls-tree -r -z --full-tree "$tree" | tr '\0' '\n' | awk -F '\t' '{ split($1, m, " "); print m[1] "\t" m[3] "\t" $2 }' | sort > "$TMP/want"
  odd="$(cd "$dir/$prefix" && find . ! -type d ! -type f)"
  [[ -z $odd ]] || refuse "${archive##*/} holds something that is no plain file"
  (cd "$dir/$prefix" && find . -type f) | sed 's#^\./##' > "$TMP/paths"
  (cd "$dir/$prefix" && find . -type f -perm -u=x) | sed 's#^\./##' > "$TMP/executable"
  (cd "$dir/$prefix" && git hash-object --no-filters --stdin-paths < "$TMP/paths") > "$TMP/ids"
  paste "$TMP/ids" "$TMP/paths" | awk -F '\t' -v list="$TMP/executable" '
    BEGIN { while ((getline p < list) > 0) x[p] = 1 } { print (($2 in x) ? "100755" : "100644") "\t" $1 "\t" $2 }' | sort > "$TMP/have"
  [[ -s "$TMP/want" ]] || refuse "no file could be read from the tag for ${archive##*/}"
  cmp -s "$TMP/want" "$TMP/have" || refuse "the files of ${archive##*/} are not the files of the tag"
  rm -r -- "$dir"
}

build_assets() { # from the tag objects, never from the folder
  local ds="$TMP/assets/ds" core="$TMP/assets/core" name
  mkdir -p "$ds" "$core"
  git show "${L[ds]}^{commit}:$DS_NOTES" > "$TMP/ds.notes"
  git show "${L[core]}^{commit}:$CORE_NOTES" > "$TMP/core.notes"
  git show "${L[ds]}^{commit}:design/ak-default/SHA256SUMS" > "$ds/SHA256SUMS"
  name="ak-default-$DS_VERSION"
  git archive --format=tar.gz --prefix="$name/" "${L[ds]}^{commit}:design/ak-default" > "$ds/$name.tar.gz"
  check_archive "$ds/$name.tar.gz" "$name" "${L[ds]}^{commit}:design/ak-default"
  name="ak-core-$CORE_VERSION"
  git archive --format=tar.gz --prefix="$name/" "${L[core]}^{commit}" > "$core/$name.tar.gz"
  check_archive "$core/$name.tar.gz" "$name" "${L[core]}^{commit}"
  (cd "$core" && sha256sum "$name.tar.gz" > "$name.sha256")
}

verify_release() { # <line>: title, text and files of the release on GitHub; a missing file of a draft is uploaded
  local line=$1 tag=${TAG[$1]} title body names name got missing=()
  local down="$TMP/download.$1"
  title="$(gh release view "$tag" --repo "$HOST_REPO" --json name --jq .name)"
  [[ $title == "${TITLE[$line]}" ]] || refuse "the release $tag has another title: \"$title\""
  body="$(gh release view "$tag" --repo "$HOST_REPO" --json body --jq .body)"
  [[ "${body//$'\r'/}" == "$(cat "$TMP/$line.notes")" ]] || refuse "the text of the release $tag is not the reviewed notes file"
  names="$(gh release view "$tag" --repo "$HOST_REPO" --json assets --jq '.assets[].name')"
  while IFS= read -r name; do
    [[ -z $name || " ${ASSETS[$line]} " == *" $name "* ]] || refuse "the release $tag holds a file that does not belong to it: $name"
  done <<< "$names"
  for name in ${ASSETS[$line]}; do
    grep -qxF -- "$name" <<< "$names" || missing+=("$TMP/assets/$line/$name")
  done
  if ((${#missing[@]})); then
    state_of "$line"
    [[ $STATE == draft ]] || refuse "the public release $tag lacks a file. Tell the agent"
    say "uploading ${#missing[@]} missing file(s) to the draft $tag"
    gh release upload "$tag" "${missing[@]}" --repo "$HOST_REPO"
  fi
  if [[ -e $down ]]; then rm -r -- "$down"; fi
  mkdir "$down"
  gh release download "$tag" --repo "$HOST_REPO" --dir "$down"
  got="$(cd "$down" && find . -type f | sed 's#^\./##' | sort | tr '\n' ' ')"
  names="$(tr ' ' '\n' <<< "${ASSETS[$line]}" | sort | tr '\n' ' ')"
  [[ $got == "$names" ]] || refuse "the release $tag holds \"$got\" and not \"$names\""
  if [[ $line == ds ]]; then
    cmp "$TMP/assets/ds/SHA256SUMS" "$down/SHA256SUMS" || refuse "SHA256SUMS of the release $tag is not the one of the tag"
    check_archive "$down/ak-default-$DS_VERSION.tar.gz" "ak-default-$DS_VERSION" "${L[ds]}^{commit}:design/ak-default"
  else
    check_archive "$down/ak-core-$CORE_VERSION.tar.gz" "ak-core-$CORE_VERSION" "${L[core]}^{commit}"
    got="$(cd "$down" && sha256sum "ak-core-$CORE_VERSION.tar.gz")"
    [[ "$(cat "$down/ak-core-$CORE_VERSION.sha256")" == "$got" ]] || refuse "the checksum file of the release $tag does not fit its archive"
  fi
  say "the files of the release $tag are those of its tag"
}

# ──── the commands ────

cmd_tag() {
  local line commit send=()
  check_settings
  load_key
  check_signing
  fetch_main
  check_release
  check_gate
  read_tags
  read_releases
  for line in core ds; do
    state_of "$line"
    [[ $STATE == none || -n ${R[$line]} ]] || refuse "GitHub has a release or a draft named ${TAG[$line]} although the tag is not there. Run back, or look at it on GitHub"
  done
  fetch_tags
  common_commit
  commit="${AT:-$MAIN}"
  if [[ -n $AT ]] && ! git merge-base --is-ancestor "$REL" "$AT"; then
    refuse "there are tags of this version already, on commit $AT, which does not hold the release commit $REL. A tag is never moved: if an earlier try made them, run back with the release commit of that try"
  fi
  check_commit "$commit"
  say "both tags belong on commit $commit (main is at $MAIN)"
  for line in core ds; do
    if [[ -z ${L[$line]} ]]; then
      if [[ -n ${R[$line]} ]]; then
        git update-ref "refs/tags/${TAG[$line]}" "${R[$line]}" ''
      else
        git tag -s -u "$KEY_FILE" -m "${TITLE[$line]}" "${TAG[$line]}" "$commit"
      fi
      L[$line]="$(git rev-parse --verify "refs/tags/${TAG[$line]}")"
    fi
    verify_tag "${L[$line]}" "${TAG[$line]}"
    [[ $TAG_COMMIT == "$commit" ]] || refuse "the tag ${TAG[$line]} is not on commit $commit"
  done
  for line in core ds; do
    if [[ -z ${R[$line]} ]]; then send+=("${L[$line]}:refs/tags/${TAG[$line]}"); fi
  done
  if ((${#send[@]})); then
    git push --atomic --no-follow-tags "$URL" "${send[@]}" ||
      refuse 'the push of the tags did not succeed. It is atomic: GitHub took all of them or none. The signed tags stay on this computer; run tag again'
  else
    say 'both tags are on GitHub already: nothing is pushed'
  fi
  check_github_tags
  say "signed, on GitHub and verified there: $CORE_TAG and $DS_TAG"
}

cmd_publish() {
  local line latest
  check_settings
  load_key
  fetch_main
  check_release
  check_gate
  read_tags
  for line in core ds; do
    [[ -n ${R[$line]} ]] || refuse "the tag ${TAG[$line]} is not on GitHub: run tag first"
  done
  fetch_tags
  common_commit
  check_commit "$AT"
  for line in core ds; do
    if [[ -z ${L[$line]} ]]; then
      git update-ref "refs/tags/${TAG[$line]}" "${R[$line]}" ''
      L[$line]="${R[$line]}"
    fi
  done
  check_github_tags
  read_releases
  for line in core ds; do
    state_of "$line"
    [[ $STATE != several ]] || refuse "GitHub has more than one release or draft named ${TAG[$line]}. Run back, or remove one on GitHub"
  done
  build_assets
  for line in core ds; do
    state_of "$line"
    if [[ $STATE == none ]]; then
      say "making the draft ${TAG[$line]}"
      # shellcheck disable=SC2086 # the two file names hold no space
      (cd "$TMP/assets/$line" && gh release create "${TAG[$line]}" --repo "$HOST_REPO" --verify-tag --draft --title "${TITLE[$line]}" --notes-file "$TMP/$line.notes" ${ASSETS[$line]})
    fi
  done
  read_releases
  for line in core ds; do
    state_of "$line"
    [[ $STATE == draft || $STATE == public ]] || refuse "GitHub does not show one release named ${TAG[$line]} (it shows: $STATE)"
    verify_release "$line"
  done
  say 'both releases hold the right files; publishing'
  for line in ds core; do
    state_of "$line"
    if [[ $STATE == draft ]]; then
      latest=false
      if [[ $line == core ]]; then latest=true; fi
      gh release edit "${TAG[$line]}" --repo "$HOST_REPO" --draft=false "--latest=$latest"
    fi
  done
  read_releases
  for line in core ds; do
    state_of "$line"
    [[ $STATE == public ]] || refuse "the release ${TAG[$line]} is not public (it shows: $STATE)"
    verify_release "$line"
  done
  read_tags
  for line in core ds; do
    [[ ${R[$line]} == "${L[$line]}" ]] || refuse "the tag ${TAG[$line]} on GitHub changed while publishing"
  done
  check_github_tags
  say "published: https://$HOST_REPO/releases/tag/$CORE_TAG"
  say "published: https://$HOST_REPO/releases/tag/$DS_TAG"
}

cmd_status() {
  local line here there tagged=0 public=0 several=0
  check_settings
  read_tags
  read_releases
  for line in core ds; do
    state_of "$line"
    here=no there=no
    if [[ -n ${L[$line]} ]]; then here=yes; fi
    if [[ -n ${R[$line]} ]]; then there=yes; tagged=$((tagged + 1)); fi
    if [[ $STATE == public ]]; then public=$((public + 1)); fi
    if [[ $STATE == several ]]; then several=1; fi
    printf '%s: tag on this computer: %s, tag on GitHub: %s, release: %s\n' "${TAG[$line]}" "$here" "$there" "$STATE"
  done
  if ((several)); then
    echo 'next: there are two releases with one name. Run back, or tell the agent'
  elif ((tagged == 2 && public == 2)); then
    echo 'next: both versions are released, nothing to run. status does not compare the files: publish does'
  elif ((tagged == 2)); then
    echo 'next: run publish (it goes on where it stopped)'
  elif ((public > 0)); then
    echo 'next: a release is public and a tag is missing on GitHub. Tell the agent'
  else
    echo 'next: run tag (it goes on where it stopped)'
  fi
}

cmd_back() {
  local line object rows tries send=()
  check_settings
  load_key
  read_tags
  read_releases
  fetch_tags
  # Everything is checked before the first thing is removed.
  for line in core ds; do
    for object in ${R[$line]} ${L[$line]}; do
      verify_tag "$object" "${TAG[$line]}"
      git merge-base --is-ancestor "$REL" "$TAG_COMMIT" ||
        refuse "the tag ${TAG[$line]} (commit $TAG_COMMIT) does not hold the release commit $REL: it is of another try. Run back with the release commit of that try. Nothing was removed"
    done
    rows="$(awk -F '\t' -v tag="${TAG[$line]}" '$1 == tag && $2 == "false"' <<< "$RELEASES")"
    [[ -z $rows || $WITHDRAW == withdraw ]] ||
      refuse "the release ${TAG[$line]} is public. Finish with publish. To take the whole release back, run: back $REL withdraw. Nothing was removed"
  done
  for line in core ds; do
    state_of "$line"
    tries=0
    while [[ $STATE != none ]]; do
      ((++tries <= 5)) || refuse "the release ${TAG[$line]} is still there after five removals"
      say "removing a release or draft named ${TAG[$line]}"
      gh release delete "${TAG[$line]}" --repo "$HOST_REPO" --yes
      read_releases
      state_of "$line"
    done
  done
  for line in core ds; do
    if [[ -n ${R[$line]} ]]; then send+=(":refs/tags/${TAG[$line]}"); fi
  done
  if ((${#send[@]})); then
    say 'removing the tags on GitHub'
    git push --atomic --no-follow-tags "$URL" "${send[@]}" ||
      refuse 'GitHub did not remove the tags; the releases and drafts are gone, the tags stay. If a rule protects them (Settings, Rulesets), set it to Disabled, run back again, then set it to Active'
  fi
  read_tags
  for line in core ds; do
    [[ -z ${R[$line]} ]] || refuse "the tag ${TAG[$line]} is still on GitHub"
    if [[ -n ${L[$line]} ]]; then git update-ref -d "refs/tags/${TAG[$line]}" "${L[$line]}"; fi
  done
  read_tags
  read_releases
  for line in core ds; do
    state_of "$line"
    [[ -z ${R[$line]}${L[$line]} && $STATE == none ]] || refuse "something of ${TAG[$line]} is left. Run status"
  done
  say 'no tag and no release of this version is left, here or on GitHub'
}

case "$CMD" in
  check)
    check_release
    check_gate
    ;;
  tag) cmd_tag ;;
  publish) cmd_publish ;;
  status) cmd_status ;;
  back) cmd_back ;;
esac
echo "$CMD complete"
