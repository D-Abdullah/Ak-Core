#!/usr/bin/env bash
# Puts the skeleton, the design exports, the code rule check and this example together in a new folder.
# It installs and builds nothing. Run: bash tooling/copy/page-example/assemble.sh <new folder>
set -euo pipefail
example="$(cd "$(dirname "$0")" && pwd)"
repo="$(cd "$example/../../.." && pwd)"
target="${1:?give the folder to create}"
if [ -e "$target" ]; then
  echo "$target exists already; give a new folder" >&2
  exit 1
fi

mkdir -p "$target/design/ak-default/exports" "$target/tooling/code-rules" "$target/tooling/patterns"
cp -r "$repo/tooling/copy/skeleton/." "$target/"
cp -r "$repo/tooling/copy/code-rules/." "$target/tooling/code-rules/"
cp -r "$repo/tooling/copy/skeleton-patterns/." "$target/tooling/patterns/"
cp -r "$repo/design/ak-default/exports/." "$target/design/ak-default/exports/"
cp -r "$example/files/." "$target/"
# Fails, and says where, when the skeleton has changed under the patch.
patch --directory "$target" --strip 1 --forward <"$example/skeleton.patch"
echo "assembled in $target"
