#!/usr/bin/env bash
# Reproduce the AK Default build and QA from a clean scratch copy (AK-PREP PREP-07 step 3).
# Usage: tooling/validators/ds-qa-round.sh <round-dir>   e.g. ai/prep/evidence/ds-1.0.0/round-0
# First checks design/ak-default/SHA256SUMS against the files. Copies design/ak-default to a temp dir, then: build twice (determinism), npm ci (qa, platforms/angular, platforms/expo),
# pinned Playwright chromium, typecheck, platform typechecks, QA runner (in parallel parts, see qa/run.ts), then the QA result itself: it must be a whole gate with tests above zero, and the list of known findings must be empty for a release version. Full logs per step into <round-dir>.
# Never modifies design/ak-default. Exit 0 only if every step passes.
# The overall result starts with DRAFT- when the tree is dirty or Node is not the version in .nvmrc: such a run is no release evidence.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)"
OUT="$(realpath -m -- "${1:?round dir}")"; mkdir -p "$OUT"
T="$(mktemp -d)"; cp -a design/ak-default "$T/ds"; D="$T/ds"
fail=0
sums() { ( cd "$1" && find . -type f -not -path '*/node_modules/*' -not -path './qa/results/part*.json' -print0 | sort -z | xargs -0 sha256sum | sed 's#\./##' ); } # part*.json: local files of the runner, not in git
step() { # step <name> <dir> <command...>
  local name="$1" dir="$2"; shift 2
  { echo "# $(date -u +%FT%TZ) step=$name dir=${dir#"$T"/}"; echo "\$ $*"; ( cd "$dir" && "$@" ); echo "exit=$?"; } > "$OUT/$name.log" 2>&1
  local rc; rc="$(tail -1 "$OUT/$name.log" | sed 's/exit=//')"
  sed -i -e "s#${HOME}#~#g" -e "s#${T}#<scratch>#g" "$OUT/$name.log"
  printf '%-28s %s\n' "$name" "$([[ "$rc" == 0 ]] && echo PASS || echo "FAIL ($rc)")" | tee -a "$OUT/SUMMARY.txt"
  [[ "$rc" == 0 ]] || fail=1
}
if [[ -n "$(git status --porcelain -- design/ak-default)" && "${AK_DS_ALLOW_DIRTY:-0}" != 1 ]]; then
  echo "design/ak-default has uncommitted changes; commit first (or AK_DS_ALLOW_DIRTY=1 for a draft run)" >&2; rm -rf "$T"; exit 2; fi
NODE_PIN="$(tr -d '[:space:]v' < .nvmrc)"; NODE_NOW="$(node --version | tr -d v)"; NODE_OK=1; [[ -n "$NODE_PIN" && "$NODE_NOW" == "$NODE_PIN" ]] || NODE_OK=0
DIRTY_START=0; [[ -n "$(git status --porcelain -- design/ak-default)" ]] && DIRTY_START=1
: > "$OUT/SUMMARY.txt"
{ echo "# ds-qa-round $(date -u +%FT%TZ) head=$(git rev-parse HEAD) node=$(node --version) npm=$(npm --version)"
  echo "# ds-content=$(cd "$D" && find . -type f -not -path '*/node_modules/*' -not -path './qa/results/part*.json' -print0 | sort -z | xargs -0 sha256sum | sha256sum | cut -c1-16) (sha256 of the tested copy's file list, before build)"; } >> "$OUT/SUMMARY.txt"
step 00-checksums          "$PWD" tooling/validators/ds-checksums.sh --check # the list must match the tree that is tested (TA-4)
step 01-build-1            "$D" node source/build.ts
sums "$D" > "$OUT/build-1.sha256"
step 02-build-2            "$D" node source/build.ts
sums "$D" > "$OUT/build-2.sha256"
if cmp -s "$OUT/build-1.sha256" "$OUT/build-2.sha256"; then echo "03-determinism             PASS" | tee -a "$OUT/SUMMARY.txt"; else echo "03-determinism             FAIL" | tee -a "$OUT/SUMMARY.txt"; fail=1; fi
diff <(sums design/ak-default) "$OUT/build-2.sha256" > "$OUT/04-rebuild-vs-repo.diff"
if [[ -s "$OUT/04-rebuild-vs-repo.diff" ]]; then echo "04-rebuild-equals-repo      FAIL (see 04-rebuild-vs-repo.diff)" | tee -a "$OUT/SUMMARY.txt"; fail=1; else echo "04-rebuild-equals-repo      PASS" | tee -a "$OUT/SUMMARY.txt"; fi
step 05-npm-ci-qa          "$D/qa" npm ci --no-audit --no-fund
step 06-playwright-chromium "$D/qa" npx --no-install playwright install chromium
step 07-typecheck          "$D/qa" npm run typecheck
step 08-npm-ci-angular     "$D/platforms/angular" npm ci --no-audit --no-fund
step 09-npm-ci-expo        "$D/platforms/expo" npm ci --no-audit --no-fund
step 10-platforms          "$D/qa" npm run platforms
rm -f "$D/qa/results/latest.json" # the result must come from this run; without one the next step fails
step 11-qa                 "$D/qa" npm run qa
step 12-qa-result          "$D/qa" node -e '
  const r = JSON.parse(require("fs").readFileSync("results/latest.json", "utf8")), cards = JSON.parse(require("fs").readFileSync("cards.json", "utf8")).length;
  const checks = Object.values(r.counts).reduce((a, b) => a + b, 0), log = require("fs").readFileSync(process.argv[1], "utf8"), more = Number(/^chromium \S+; (\d+) checks, failed: 0$/m.exec(log)?.[1] ?? 0);
  console.log(`${r.pages} of ${cards} cards, ${checks} checks, ${r.findings.length} findings, ${(r.open ?? []).length} on the open list; behaviour checks: ${more}`);
  if (r.partial || !cards || r.pages !== cards || !checks || r.findings.length || !more) process.exit(1);' "$OUT/11-qa.log"
step 13-known-findings     "$D/qa" node gate-release.ts # a release version needs an empty qa/known-findings.json
[[ -d "$D/qa/results" ]] && cp -a "$D/qa/results" "$OUT/qa-results"
rm -rf "$T"
DIRTY=$DIRTY_START; [[ -n "$(git status --porcelain -- design/ak-default)" ]] && DIRTY=1
res="$([[ $fail -eq 0 ]] && echo PASS || echo FAIL)"; [[ $DIRTY == 1 || $NODE_OK == 0 ]] && res="DRAFT-$res"
echo "node=$NODE_NOW pinned=$NODE_PIN" | tee -a "$OUT/SUMMARY.txt"
[[ $NODE_OK == 1 ]] || echo "DRAFT: Node $NODE_NOW is not the version in .nvmrc ($NODE_PIN), so this run is no release evidence" | tee -a "$OUT/SUMMARY.txt"
echo "dirty=$DIRTY" | tee -a "$OUT/SUMMARY.txt"
echo "overall=$res" | tee -a "$OUT/SUMMARY.txt"
exit $fail
