#!/usr/bin/env bash
# Apply the diff blocks of the change requests in docs/change-requests/ in canonical order, with plain `git apply`.
#
# Usage: tooling/validators/apply-crs.sh [--in-place] [--keep] [CR ...]
#   CR          optional subset, e.g. `001 002 005` or `CR-017`; applied in canonical order, not argument order
#   --keep      keep the temporary copy and print its path (to run validators inside it)
#   --in-place  after a successful run in the temporary copy, apply the same blocks to the real working tree
#
# Default: the repository (tracked and untracked, not ignored files) is copied to a temporary directory and the
# blocks are applied there; the real working tree is never touched unless --in-place is given.
# A block is a fenced code block whose info string is exactly `diff` (three or more backticks). Fences with other
# info strings (for example `diff option-b`) are alternatives and are not applied.
# Exit codes: 0 = every block applied; 1 = a block failed (the CR id and block number are printed); 2 = usage error.
set -euo pipefail

ORDER=(001 002 003 004 005 006 007 008 009 010 011 012 013 014 015 016 017 018 019 020 021 022 024 025 026 027 023)

in_place=0; keep=0; sel=()
for a in "$@"; do
  case "$a" in
    --in-place) in_place=1 ;;
    --keep) keep=1 ;;
    -h|--help) sed -n '2,13p' "$0"; exit 0 ;;
    CR-[0-9][0-9][0-9]|[0-9][0-9][0-9]) sel+=("${a#CR-}") ;;
    *) echo "unknown argument: $a" >&2; exit 2 ;;
  esac
done

repo=$(git rev-parse --show-toplevel)
crdir="$repo/docs/change-requests"
for id in "${sel[@]}"; do
  [[ " ${ORDER[*]} " == *" $id "* ]] || { echo "CR-$id is not in the canonical order" >&2; exit 2; }
done

tmp=$(mktemp -d "${TMPDIR:-/tmp}/apply-crs.XXXXXX")
cleanup() { if (( keep )); then echo "temp tree kept: $tmp"; else rm -rf "$tmp"; fi; }
trap cleanup EXIT

work="$tmp/tree"; mkdir -p "$work" "$tmp/patches"
(cd "$repo" && git ls-files -co --exclude-standard -z | xargs -0 -I{} sh -c 'test -f "$1" && printf "%s\0" "$1"' _ {} \
  | tar --null -T - -cf -) | tar -xf - -C "$work"
git -C "$work" init -q
git -C "$work" add -A
git -C "$work" -c user.name=apply-crs -c user.email=apply-crs@localhost commit -qm base

# Extract the diff blocks of one CR file into numbered patch files; prints the number of blocks.
extract() {
  awk -v out="$2" '
    !inb && match($0, /^`{3,}diff[ \t]*$/) { fence = $0; sub(/diff[ \t]*$/, "", fence); inb = 1; n++; f = sprintf("%s.%02d.patch", out, n); printf "" > f; next }
    inb && $0 == fence { inb = 0; close(f); next }
    inb { print >> f }
    END { print n + 0 }
  ' "$1"
}

applied=0; blocks_total=0; summary=()
patches=()
for id in "${ORDER[@]}"; do
  if (( ${#sel[@]} )) && [[ " ${sel[*]} " != *" $id "* ]]; then continue; fi
  files=("$crdir"/CR-"$id"-*.md)
  [[ -f "${files[0]}" ]] || { echo "CR-$id: file not found" >&2; exit 1; }
  n=$(extract "${files[0]}" "$tmp/patches/CR-$id")
  if (( n == 0 )); then summary+=("CR-$id  no diff blocks"); continue; fi
  for ((b = 1; b <= n; b++)); do
    p=$(printf '%s/patches/CR-%s.%02d.patch' "$tmp" "$id" "$b")
    if ! err=$(git -C "$work" apply "$p" 2>&1); then
      printf '%s\n' "${summary[@]}"
      echo "FAIL CR-$id block $b ($(basename "${files[0]}")):"
      echo "$err"
      exit 1
    fi
    patches+=("$p")
  done
  blocks_total=$((blocks_total + n)); applied=$((applied + 1))
  summary+=("CR-$id  $n block(s) applied")
done

printf '%s\n' "${summary[@]}"
git -C "$work" add -A
echo "OK: $applied CR(s), $blocks_total block(s) applied with plain git apply"
git -C "$work" diff --cached --shortstat

if (( in_place )); then
  for p in "${patches[@]}"; do git -C "$repo" apply "$p"; done
  echo "applied in place to $repo"
fi
