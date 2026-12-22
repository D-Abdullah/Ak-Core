#!/usr/bin/env bash
# Write or check design/ak-default/SHA256SUMS: the sha256 of the staged content (the git blob) of every tracked file of the design system except the list itself.
# Usage: tooling/validators/ds-checksums.sh [--check]
#   no argument: write the list (stage new files with git add first; only tracked files are listed)
#   --check:     compare the list with the files, write nothing; exit 1 if a file is missing, extra or changed
# The list is sorted by the byte order of the paths (LC_ALL=C), the same on every machine. The list of 1.0.0 used the same command with
# LC_ALL=en_US.UTF-8 (byte for byte reproduced from tag ak-default-v1.0.0 on 2026-12-20).
# It refuses input that the list could describe wrongly: a symlink or another special file, a path with a part that starts with "-" or with a
# line break or backslash, a folder on the way to it that is a symlink, and files of this folder that are changed but not staged or not tracked (the list must describe what is committed).
# It also refuses a folder whose bytes are not those of the staged blobs: a line-ending conversion, a filter or a file that git was told not to look at
# hides the difference from git diff, and the list would not fit a clean export (PRB-DS-253). Tests: tests/ds-checksums.test.mjs.
# --check also needs the list itself to be tracked and staged, because the commit takes the staged list: it compares both, the list in the folder and the staged blob.
set -euo pipefail
refuse() { echo "ds-checksums: $1" >&2; exit 1; }
MODE="${1:-}"; [[ $# -le 1 && ( -z "$MODE" || "$MODE" == --check ) ]] || { echo "usage: tooling/validators/ds-checksums.sh [--check]" >&2; exit 2; }
ROOT="$(git rev-parse --show-toplevel)" || refuse "not inside a repository"
ROOT="$(cd -- "$ROOT" && pwd -P)" || refuse "the repository folder cannot be opened"
for d in design design/ak-default; do [[ ! -L "$ROOT/$d" && -d "$ROOT/$d" ]] || refuse "$d is a symlink or not a folder"; done # before the cd, which would follow the link
cd -- "$ROOT/design/ak-default" || refuse "design/ak-default cannot be opened"
[[ "$(pwd -P)" == "$ROOT/design/ak-default" ]] || refuse "design/ak-default is not where it must be"
[[ ! -L SHA256SUMS ]] || refuse "SHA256SUMS is a symlink"
[[ ! -e SHA256SUMS || -f SHA256SUMS ]] || refuse "SHA256SUMS is not a regular file"
git diff --quiet -- . ':(exclude)SHA256SUMS' || refuse "changes under design/ak-default are not staged (git add them first)"
if [[ "$MODE" == --check ]]; then
  git ls-files --error-unmatch -- SHA256SUMS > /dev/null 2>&1 || refuse "SHA256SUMS is not tracked (git add it first)"
  git diff --quiet -- SHA256SUMS || refuse "SHA256SUMS is not staged as it is in the folder (git add it first)"
fi
[[ -z "$(git ls-files --others --exclude-standard -- .)" ]] || refuse "untracked files under design/ak-default (git add or remove them first)"
files=(); sums=""; while IFS= read -r -d '' f; do
  [[ "$f" == SHA256SUMS ]] && continue
  case "/$f" in */-*) refuse "path with a part that starts with '-': $f";; *$'\n'*|*\\*) refuse "path with a line break or a backslash: $f";; esac
  [[ ! -L "$f" && -f "$f" ]] || refuse "not a regular file: $f"
  blob="$(git cat-file blob ":design/ak-default/$f" | sha256sum)" || refuse "no staged content: $f"
  files+=("$f"); sums+="${blob%% *}  $f"$'\n'
done < <(git ls-files -z | LC_ALL=C sort -z)
[[ ${#files[@]} -gt 0 ]] || refuse "no tracked files"
tmp="$(mktemp ./.SHA256SUMS.XXXXXX)"; trap 'rm -f -- "$tmp"' EXIT
printf '%s' "$sums" > "$tmp"
[[ "$(wc -l < "$tmp")" -eq ${#files[@]} ]] || refuse "the list does not have one line per file"
differ="$(LC_ALL=C sha256sum --check --quiet -- "$tmp" 2> /dev/null)" || refuse "the folder has files that are not the bytes that are staged (a line-ending conversion, a filter, or a change hidden from git):
$differ"
case "$MODE" in
  "") chmod 644 "$tmp"; mv -f -- "$tmp" SHA256SUMS; echo "SHA256SUMS written: ${#files[@]} files" ;;
  --check) diff "$tmp" SHA256SUMS || refuse "SHA256SUMS does not match the files"
    git cat-file blob :design/ak-default/SHA256SUMS | diff "$tmp" - || refuse "the staged SHA256SUMS, which the commit takes, does not match the files"
    echo "SHA256SUMS OK: ${#files[@]} files" ;;
esac
