#!/usr/bin/env bash
# Makes a private project copy from the published tag of AK-Core, checks it, gives it a history of its own and proves that what was committed
# is what was checked. It creates nothing on GitHub: block 4 of ../release-2.0/owner-copy.md does that afterwards.
# Usage, in the main folder of AK-Core, with names.sh beside this file: bash copy.sh <folder for the copy>
# Both files must be the ones of the published tag: the block of owner-copy.md takes them from it.
# The copy is built in a folder of its own beside the target and moved there only when all is done, so that after a stop the same command works
# again. It removes nothing that it did not make in this run. Only the last line "copy complete" means success.
set -euo pipefail
shopt -s inherit_errexit
export LC_ALL=C GIT_NO_REPLACE_OBJECTS=1
unset GIT_DIR GIT_WORK_TREE GIT_COMMON_DIR GIT_INDEX_FILE GIT_OBJECT_DIRECTORY GIT_NAMESPACE GIT_CONFIG

say() { printf -- '-- %s\n' "$*"; }
refuse() { printf 'REFUSED: %s\n' "$*" >&2; exit 1; }
[[ $# == 1 && -n $1 ]] || { echo 'usage: bash copy.sh <folder for the copy>' >&2; exit 2; }
SELF="$(realpath -e -- "${BASH_SOURCE[0]}")"
HERE="$(dirname -- "$SELF")"
# shellcheck source-path=SCRIPTDIR source=names.sh
source "$HERE/names.sh"
URL="git@github.com:${GH_REPO}.git"
API="repos/$GH_REPO"
HOST_REPO="github.com/$GH_REPO"
T="$CORE_TAG"
DIR="$(realpath -m -- "$1")"
case "$DIR" in *FILL-*) refuse 'the folder still holds the placeholder' ;; esac

found="$(git config --list --name-only | awk -v name="remote.$URL." '/\.(push)?insteadof$/ { rule = 1 } index($0, name) == 1 { remote = 1 } END { print rule + 0, remote + 0 }')"
case "$found" in 1*) refuse 'a Git rule that rewrites addresses is set, remove it first' ;; esac
case "$found" in *1) refuse 'a Git remote is named like the address, remove it first' ;; esac
hooks="$(git config --get core.hooksPath || true)"
[[ -z $hooks ]] || refuse 'the Git setting core.hooksPath is set: your hooks would run on the first commits of the copy. Remove it for this run'
common="$(git rev-parse --path-format=absolute --git-common-dir)" || refuse 'run this in the main folder of AK-Core'
AK="$(dirname -- "$common")"
case "$DIR/" in "$AK/"*) refuse 'the folder is inside AK-Core' ;; esac
free_target() { # the target does not exist, or it is an empty folder
  local inside
  [[ -e $DIR ]] || return 0
  [[ -d $DIR ]] || refuse "$DIR is not a folder"
  inside="$(ls -A "$DIR")"
  [[ -z $inside ]] || refuse "the folder $DIR is not empty"
}
free_target
node_version="$(node --version)"
case "$node_version" in v24.*) ;; *) refuse "Node 24 is needed, this is $node_version" ;; esac

O="$(gh api --hostname github.com "$API/git/ref/tags/$T" --jq .object.sha)"
verified="$(gh api --hostname github.com "$API/git/tags/$O" --jq .verification.verified)"
[[ $verified == true ]] || refuse "GitHub does not verify the signature of $T"
draft="$(gh release view "$T" --repo "$HOST_REPO" --json isDraft --jq .isDraft)"
[[ $draft == false ]] || refuse "the release $T is not published"

S="$(mktemp -d)"
say "cloning $T into $S"
git clone -q --branch "$T" "$URL" "$S/ak-core"
cloned="$(git -C "$S/ak-core" rev-parse "refs/tags/$T")"
[[ $cloned == "$O" ]] || refuse "the clone holds another object under $T than GitHub named"
KEY="$(cut -d ' ' -f 1,2 "$HOME/.ssh/id_rsa.pub")"
printf 'owner %s\n' "$KEY" > "$S/signers"
git -C "$S/ak-core" cat-file tag "$O" > "$S/tag"
awk '/^-----BEGIN SSH SIGNATURE-----$/ { exit } { print }' "$S/tag" > "$S/payload"
awk '/^-----BEGIN SSH SIGNATURE-----$/ { on = 1 } on' "$S/tag" > "$S/signature"
[[ "$(awk 'NR == 3' "$S/tag")" == "tag $T" ]] || refuse "the tag object is not named $T"
ssh-keygen -Y verify -f "$S/signers" -I owner -n git -s "$S/signature" < "$S/payload" > /dev/null 2>&1 || refuse "the tag $T is not signed with your key"
at="$(git -C "$S/ak-core" rev-parse HEAD)"
tagged="$(git -C "$S/ak-core" rev-parse "$O^{commit}")"
[[ $at == "$tagged" ]] || refuse 'the clone is not at the commit of the tag'
for name in copy.sh names.sh; do
  mine="$(git hash-object --no-filters -- "$HERE/$name")"
  theirs="$(git -C "$S/ak-core" rev-parse --verify "$tagged:ai/waves/release-2.1/$name")"
  [[ $mine == "$theirs" ]] || refuse "$name here is not the one of the tag $T: take it out of the tag, as the block does"
done

parent="$(dirname -- "$DIR")"
mkdir -p -- "$parent"
STAGE="$(mktemp -d "$parent/.ak-copy-unfinished.XXXXXX")"
on_exit() {
  local rc=$?
  if ((rc != 0)) && [[ -e $STAGE ]]; then
    echo "STOPPED: nothing was put at $DIR. The unfinished copy is in $STAGE: look at it and remove it yourself. The same block can run again." >&2
  fi
  exit "$rc"
}
trap on_exit EXIT
WORK="$STAGE/$(basename -- "$DIR")"

node "$S/ak-core/tooling/copy/make-copy.mjs" "$WORK"
node "$S/ak-core/tooling/copy/check-copy.mjs" "$WORK"

# What was checked: "mode, blob id, path" of every file, as its bytes are, without any filter of this computer.
files_of_folder() {
  (cd "$WORK" && find . -path ./.git -prune -o ! -type d -print) | sed 's#^\./##' > "$S/paths"
  local odd
  odd="$(cd "$WORK" && find . -path ./.git -prune -o ! -type d ! -type f -print)"
  [[ -z $odd ]] || refuse "the copy holds something that is no plain file: $odd"
  (cd "$WORK" && find . -path ./.git -prune -o -type f -perm -u=x -print) | sed 's#^\./##' > "$S/executable"
  (cd "$WORK" && git hash-object --no-filters --stdin-paths < "$S/paths") > "$S/ids"
  paste "$S/ids" "$S/paths" | awk -F '\t' -v list="$S/executable" '
    BEGIN { while ((getline p < list) > 0) x[p] = 1 } { print (($2 in x) ? "100755" : "100644") "\t" $1 "\t" $2 }' | sort
}
files_of_folder > "$S/checked"
[[ -s "$S/checked" ]] || refuse 'the copy holds no file'

git -C "$WORK" init -q -b main --template=
git -C "$WORK" commit -q --allow-empty -m "chore: start the repository"
git -C "$WORK" add -A
git -C "$WORK" commit -q -m "chore: copy the foundation from AK-Core"

git -C "$WORK" ls-tree -r -z --full-tree HEAD | tr '\0' '\n' | awk -F '\t' '{ split($1, m, " "); print m[1] "\t" m[3] "\t" $2 }' | sort > "$S/committed"
if ! cmp -s "$S/checked" "$S/committed"; then
  diff "$S/checked" "$S/committed" | awk -F '\t' 'NF == 3 { print "  " $3 }' | sort -u | head -n 10 >&2 || true
  refuse 'what was committed is not what was checked: the files above differ. A Git filter, a line-ending setting or an ignore rule of this computer changed them'
fi
left="$(git -C "$WORK" status --porcelain)"
[[ -z $left ]] || refuse "the copy holds changes after the commit: $left"
made="$(git -C "$WORK" rev-parse HEAD)"
git -C "$WORK" update-ref refs/ak-copy/checked "$made"
say "the committed files are the checked files"

free_target
mv -T -- "$WORK" "$DIR"
rmdir -- "$STAGE"
echo "checked copy: $made"
echo 'copy complete'
