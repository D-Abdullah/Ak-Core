#!/usr/bin/env bash
# Write or check design/ak-default/SHA256SUMS: the sha256 of every tracked file of the design system except the list itself.
# Usage: tooling/validators/ds-checksums.sh [--check]
#   no argument: write the list (stage new files with git add first; only tracked files are listed)
#   --check:     compare the list with the files, write nothing; exit 1 if a file is missing, extra or changed
# The list is sorted by the byte order of the paths (LC_ALL=C), the same on every machine. The list of 1.0.0 used the same command with
# LC_ALL=en_US.UTF-8 (byte for byte reproduced from tag ak-default-v1.0.0 on 2026-12-20).
# It refuses input that the list could describe wrongly: a symlink or another special file, a path with a part that starts with "-" or with a
# line break or backslash, and files of this folder that are changed but not staged or not tracked (the list must describe what is committed).
set -euo pipefail
cd "$(git rev-parse --show-toplevel)/design/ak-default"
refuse() { echo "ds-checksums: $1" >&2; exit 1; }
[[ ! -L . && ! -L SHA256SUMS ]] || refuse "SHA256SUMS or the folder is a symlink"
[[ ! -e SHA256SUMS || -f SHA256SUMS ]] || refuse "SHA256SUMS is not a regular file"
git diff --quiet -- . ':(exclude)SHA256SUMS' || refuse "changes under design/ak-default are not staged (git add them first)"
[[ -z "$(git ls-files --others --exclude-standard -- .)" ]] || refuse "untracked files under design/ak-default (git add or remove them first)"
files=(); while IFS= read -r -d '' f; do
  [[ "$f" == SHA256SUMS ]] && continue
  case "/$f" in */-*) refuse "path with a part that starts with '-': $f";; *$'\n'*|*\\*) refuse "path with a line break or a backslash: $f";; esac
  [[ ! -L "$f" && -f "$f" ]] || refuse "not a regular file: $f"
  files+=("$f")
done < <(git ls-files -z | LC_ALL=C sort -z)
[[ ${#files[@]} -gt 0 ]] || refuse "no tracked files"
tmp="$(mktemp ./.SHA256SUMS.XXXXXX)"; trap 'rm -f -- "$tmp"' EXIT
sha256sum -- "${files[@]}" > "$tmp"
[[ "$(wc -l < "$tmp")" -eq ${#files[@]} ]] || refuse "the list does not have one line per file"
case "${1:-}" in
  "") chmod 644 "$tmp"; mv -f -- "$tmp" SHA256SUMS; echo "SHA256SUMS written: ${#files[@]} files" ;;
  --check) if diff "$tmp" SHA256SUMS; then echo "SHA256SUMS OK: ${#files[@]} files"; else echo "SHA256SUMS does not match the files" >&2; exit 1; fi ;;
  *) echo "usage: tooling/validators/ds-checksums.sh [--check]" >&2; exit 2 ;;
esac
