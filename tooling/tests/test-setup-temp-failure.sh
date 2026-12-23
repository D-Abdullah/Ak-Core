#!/usr/bin/env bash
# Usage: bash tooling/tests/test-setup-temp-failure.sh [repo-root-to-test]
set -euo pipefail
ROOT="$(cd "${1:-$(dirname "$0")/../..}" && pwd)"
sandbox="$(mktemp -d)"
trap 'rm -rf -- "$sandbox"' EXIT
mkdir "$sandbox/bin"
export REAL_MKTEMP="$(command -v mktemp)"
cat > "$sandbox/bin/mktemp" <<'STUB'
#!/usr/bin/env bash
case "$2" in
  /var/tmp/*) allocation=identity ;;
  */home.XXXXXX) allocation=home ;;
  *) allocation=test ;;
esac
[[ "$allocation" != "$FAIL_ALLOCATION" ]] || exit 1
exec "$REAL_MKTEMP" -d "$SCRATCH/$allocation.XXXXXX"
STUB
chmod +x "$sandbox/bin/mktemp"

fail=0
for file in test-review6.sh test-setup-review5.sh test-agent-setup.sh; do
  script="$ROOT/tooling/tests/$file"
  for allocation in test identity home; do
    [[ "$file:$allocation" != test-agent-setup.sh:home ]] || continue
    scratch="$sandbox/$file-$allocation"
    mkdir "$scratch"
    # Run only the prologue and one caller. Route an empty home to a canary inside the throwaway directory.
    awk '
      /^T="\$S\/tree"/ || /^# R-86:/ || /^LOG=/ { exit }
      { print }
    ' "$script" | sed 's@"\$h/\.ak-setup-test-home"@"${h:-$SCRATCH}/.ak-setup-test-home"@' > "$scratch/probe.sh"
    if [[ "$allocation" == home ]]; then
      awk '/^[[:alnum:]_]+="\$\(newhome\)"/ { sub(/;.*/, ""); print; exit }' "$script" >> "$scratch/probe.sh"
    fi
    printf ': > "$SCRATCH/continued"\n' >> "$scratch/probe.sh"
    argument="$ROOT"
    [[ "$file" != test-agent-setup.sh ]] || argument="$scratch/evidence"
    rc=0
    SCRATCH="$scratch" FAIL_ALLOCATION="$allocation" PATH="$sandbox/bin:$PATH" TMPDIR="$scratch" \
      bash "$scratch/probe.sh" "$argument" > "$scratch/output" 2>&1 || rc=$?
    if [[ $rc -ne 0 && ! -e "$scratch/continued" && ! -e "$scratch/.ak-setup-test-home" && ! -e "$scratch/evidence" ]] \
        && [[ -z "$(find "$scratch" -mindepth 1 -maxdepth 1 -type d -print -quit)" ]] \
        && grep -q 'cannot allocate' "$scratch/output"; then
      echo "PASS $file $allocation (exit=$rc, no writes after failure)"
    else
      echo "FAIL $file $allocation (exit=$rc, continued=$([[ -e "$scratch/continued" ]] && echo yes || echo no), evidence=$([[ -e "$scratch/evidence" ]] && echo yes || echo no))"
      fail=1
    fi
  done
done
exit "$fail"
