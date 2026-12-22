#!/usr/bin/env bash
# Runs every proof of the platform kits. Usage: run-all.sh <design/ak-default> <output folder> <package.json of a folder with playwright installed>
# The tree needs `npm ci` in platforms/angular and platforms/expo. Exit code 0 only when every step passes.
set -euo pipefail
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd); tree=$(cd "$1" && pwd); mkdir -p "$2"; out=$(cd "$2" && pwd); pw=$(realpath "$3")
ng=$tree/platforms/angular; rn=$tree/platforms/expo; tmp=$(mktemp -d); trap 'rm -rf -- "$tmp"' EXIT
rc=0
step() { local name=$1 code=0; shift; "$@" > "$out/$name.log" 2>&1 || code=$?; echo "exit code $code" >> "$out/$name.log"; echo "$name: exit code $code"; if [ "$code" -ne 0 ]; then rc=1; fi; }
typecheck_ng() { (cd "$ng" && node_modules/.bin/ngc -p tsconfig.json --outDir "$tmp/dist"); }
typecheck_rn() { (cd "$rn" && npm run typecheck); }
compat() {
  printf '{"extends":"%s/tsconfig.json","compilerOptions":{"paths":{"kit":["%s/src/theme.tsx"],"tokens":["%s/exports/expo/theme.ts"],"react":["%s/node_modules/@types/react"],"react/*":["%s/node_modules/@types/react/*"]}},"files":["%s/types-compat.ts"],"include":[]}\n' "$rn" "$rn" "$tree" "$rn" "$rn" "$here" > "$tmp/tsconfig.json"
  (cd "$here" && "$rn/node_modules/.bin/tsc" -p "$tmp/tsconfig.json")
}
yoga() {
  local src=$rn/node_modules/react-native/ReactCommon/yoga files; files=$(find "$src/yoga" -name '*.cpp')
  # shellcheck disable=SC2086
  g++ -std=c++20 -O1 -I"$src" "$here/yoga-proof.cpp" $files -o "$tmp/yoga" && "$tmp/yoga"
}
step typecheck-angular typecheck_ng
step typecheck-expo typecheck_rn
step types-compat compat
step ng node "$here/ng-proof.mjs" "$tmp/dist" "$ng" "$pw"
step ssr node "$here/ssr-proof.mjs" "$tmp/dist" "$ng" "$pw"
step rn node "$here/rn-proof.mjs" "$rn/src" "$rn"
step yoga yoga
# The layout styles are written again in yoga-proof.cpp, so the program also runs with the styles of before the fix and must fail there.
old_styles() { if "$tmp/yoga" old; then echo "the old styles passed: the layout proof does not see the defect"; return 1; fi; }
step yoga-old-styles old_styles
exit "$rc"
