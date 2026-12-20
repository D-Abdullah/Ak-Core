#!/usr/bin/env bash
# Write or check design/ak-default/SHA256SUMS: the sha256 of every tracked file of the design system except the list itself.
# Usage: tooling/validators/ds-checksums.sh [--check]
#   no argument: write the list (stage new files with git add first; only tracked files are listed)
#   --check:     compare the list with the files, write nothing; exit 1 if a file is missing, extra or changed
# The list is sorted by the byte order of the paths (LC_ALL=C), the same on every machine. The list of 1.0.0 used the same command with
# LC_ALL=en_US.UTF-8 (byte for byte reproduced from tag ak-default-v1.0.0 on 2026-12-20).
set -euo pipefail
cd "$(git rev-parse --show-toplevel)/design/ak-default"
list() { git ls-files -z | grep -zvx 'SHA256SUMS' | LC_ALL=C sort -z | xargs -0 sha256sum; }
case "${1:-}" in
  "") new="$(list)"; printf '%s\n' "$new" > SHA256SUMS; echo "SHA256SUMS written: $(wc -l < SHA256SUMS) files" ;;
  --check) new="$(list)"; if diff <(printf '%s\n' "$new") SHA256SUMS; then echo "SHA256SUMS OK: $(wc -l < SHA256SUMS) files"; else echo "SHA256SUMS does not match the files" >&2; exit 1; fi ;;
  *) echo "usage: tooling/validators/ds-checksums.sh [--check]" >&2; exit 2 ;;
esac
