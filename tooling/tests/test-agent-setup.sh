#!/usr/bin/env bash
# test-agent-setup.sh — full test flow for the agent setup (design v8: backup script, fresh-only installer, validator,
# guard, keyring wrapper, Codex rules, review adapter boundary). Temp homes only; never touches the real home.
# Reproducible from a clean checkout:
#   tooling/tests/test-agent-setup.sh [evidence-dir]
# evidence-dir defaults to ai/prep/evidence/setup-redesign/run-<UTC> and must not exist (previous evidence is never
# removed). Needs: bash, jq, node, python3 (3.11+), shellcheck, bwrap, codex CLI, and age/age-keygen/zstd/tar as
# root-owned package binaries. Every backup uses REAL age with a test identity under /var/tmp (deleted on exit); the
# only age wrapper (a mutating one, through the marked --test-age-dir seam) still calls real age.
# The log redacts scratch paths, the repository path, the home and the user name.
set -uo pipefail
for git_var in "${!GIT_@}"; do unset "$git_var"; done
REPO="$(cd "$(dirname "$0")/../.." && pwd)"
E="${1:-$REPO/ai/prep/evidence/setup-redesign/run-$(date -u +%Y%m%dT%H%M%SZ)}"
[[ "$E" == /* ]] || E="$PWD/$E"
S="$(mktemp -d "${TMPDIR:-/tmp}/ak-setup-test.XXXXXX")" || { echo "cannot allocate test directory" >&2; exit 1; }
IDD=
trap 'if [[ -n "$IDD" ]]; then rm -rf -- "$IDD"; fi
      if [[ -n "$S" ]]; then chmod -R u+w -- "$S" 2>/dev/null; rm -rf -- "$S"; fi' EXIT
IDD="$(mktemp -d /var/tmp/ak-setup-test.XXXXXX)" || { echo "cannot allocate identity directory" >&2; exit 1; }
ID="$IDD/offline/ak-setup-age-identity.txt"
mkdir -p "$(dirname "$E")"; mkdir "$E" || { echo "evidence dir exists (never overwritten): $E" >&2; exit 64; }
LOG="$E/test-run.log"; : > "$LOG"
n=0; okc=0; bad=0
UN="$(id -un)"
red() { sed -e "s#$S#<tmp>#g; s#$IDD#<idtmp>#g; s#$REPO#<repo>#g; s#$HOME#~#g; s#-home-$UN-#-<home>-#g; s#$UN#<user>#g"; }
step() { # step <name> <expected exit (or 'any')> <cmd...>
  local name="$1" exp="$2"; shift 2; n=$((n+1))
  { echo; echo "### [$n] $name"; echo "\$ $*" | red; } >> "$LOG"
  "$@" > "$S/out.txt" 2>&1; local rc=$?
  red < "$S/out.txt" >> "$LOG"; cp "$S/out.txt" "$S/last.txt"
  echo "exit=$rc (expected $exp)" >> "$LOG"
  if [[ "$exp" == any || "$rc" == "$exp" ]]; then okc=$((okc+1)); echo "PASS [$n] $name (exit=$rc)"; else bad=$((bad+1)); echo "FAIL [$n] $name (exit=$rc, expected $exp)"; tail -6 "$S/out.txt" | red | sed 's/^/      /'; fi
}
assert() { step "$1" 0 "${@:2}"; }
MEMDIR=".claude/projects/$(printf '%s' "$REPO" | sed 's/[^A-Za-z0-9]/-/g')/memory"
seed() { # seed <home> : legacy state: odd names, modes, hard links, relative symlink, Codex, rc and Desktop files
  local h="$1"; mkdir -p "$h/$MEMDIR" "$h/.codex" "$h/.config/Claude" "$h/.claude/scripts"
  : > "$h/.ak-setup-test-home"
  printf '# dummy memory (non-secret test file)\n' > "$h/$MEMDIR/MEMORY.md"
  printf '{"model":"opusplan","env":{"DUMMY_TOKEN_NAME":"not-a-secret-test-value"}}\n' > "$h/.claude/settings.json"
  printf '{"mcpServers":{"old-server":{"command":"true"}}}\n' > "$h/.claude.json"
  printf 'model = "old-model"\n' > "$h/.codex/config.toml"
  printf '# PROFILE-SECRET-MARKER test value\nmodel = "x"\n' > "$h/.codex/ak-review.config.toml"
  printf '{"theme":"dark"}\n' > "$h/.config/Claude/config.json"
  printf 'alias ll="ls -l"\n' > "$h/.zshrc"
  printf 'nl\n' > "$h/.claude/name with
newline"; printf 'dash\n' > "$h/.claude/-leading dash"
  printf '#!/bin/sh\n' > "$h/.claude/scripts/run.sh"; chmod 755 "$h/.claude/scripts/run.sh"
  printf 'plain\n' > "$h/.claude/plain.txt"; chmod 640 "$h/.claude/plain.txt"; chmod 750 "$h/.claude/scripts"
  ln "$h/.claude/scripts/run.sh" "$h/.claude/run-link.sh"; ln -s plain.txt "$h/.claude/rel-link"
}
# snap: every entry except ./backups with type, mode, content hash or link target, and hard-link group; names are
# printed escaped, so any file name (newlines included) is compared exactly.
snap() { python3 -I -c '
import os, sys, stat, hashlib
base = sys.argv[1]; skip = set(sys.argv[2:]); first = {}; out = []
for d, dirs, files in os.walk(base):
    rel = os.path.relpath(d, base)
    dirs[:] = [x for x in dirs if os.path.normpath(os.path.join(rel, x)) not in skip]
    for n in sorted(dirs + files):
        p = os.path.join(d, n); r = os.path.normpath(os.path.relpath(p, base))
        if r in skip: continue
        st = os.lstat(p); m = oct(stat.S_IMODE(st.st_mode))
        if stat.S_ISLNK(st.st_mode): out.append(("l", m, repr(r), os.readlink(p)))
        elif stat.S_ISDIR(st.st_mode): out.append(("d", m, repr(r)))
        elif stat.S_ISREG(st.st_mode):
            h = hashlib.sha256(open(p, "rb").read()).hexdigest()
            grp = first.setdefault((st.st_dev, st.st_ino), repr(r))
            out.append(("f", m, repr(r), h, "linkgroup=" + grp))
        else: out.append(("x", m, repr(r)))
for o in sorted(out): print(" ".join(o))
' "$@"; }
export -f snap
same() { diff <(snap "$1" backups) "$2" >/dev/null; }
export -f same
I=tooling/install-agent-setup.sh; B=tooling/backup-agent-setup.sh; V=tooling/validators/check-agent-setup.sh
bk() { ls -d "$1"/backups/ak-setup/2* | tail -1; }
export -f bk

cd "$REPO" || exit 1
EREL="${E#"$REPO"/}"
# ===================== static and self-tests =====================
SCRIPTS=("$I" "$B" tooling/lib/ak-setup-lib.sh "$V" tooling/tests/test-agent-setup.sh tooling/claude/global/hooks/*.sh tooling/claude/global/hooks/tests/*.sh tooling/claude/global/bin/*.sh tooling/claude/global/bin/tests/*.sh tooling/codex/rules/tests/*.sh)
for f in "${SCRIPTS[@]}"; do assert "bash -n ${f#tooling/}" bash -n "$f"; done
# R-83: ShellCheck must be present and run; its exit status and structured output decide. Only SC2088 (display
# tildes) in the validator is allowed.
cat > "$S/sc.py" <<'PY'
import json, sys
rc = int(sys.argv[1]); raw = open(sys.argv[2]).read()
if rc not in (0, 1): sys.exit(f"shellcheck failed to run (exit {rc})")
try: d = json.loads(raw)
except Exception: sys.exit("shellcheck output is not JSON")
bad = [c for c in d["comments"] if not (c["code"] == 2088 and c["file"].endswith("check-agent-setup.sh"))]
for c in d["comments"]: print(f'{c["file"]}:{c["line"]} SC{c["code"]}')
if rc == 1 and not d["comments"]: sys.exit("exit 1 without diagnostics")
sys.exit(1 if bad else 0)
PY
assert "R-83: shellcheck available, runs, structured output has only the allowed SC2088 notes" bash -c "command -v shellcheck >/dev/null || exit 9; shellcheck --version | head -2; shellcheck -S warning -f json1 -x ${SCRIPTS[*]} > $S/sc.json; python3 -I $S/sc.py \$? $S/sc.json"
step "R-83: the ShellCheck check fails when shellcheck cannot run" 1 bash -c "python3 -I $S/sc.py 127 /dev/null"
assert "JSON parse" bash -c 'for f in tooling/claude/global/*.json tooling/claude/project/*.json tooling/claude/global/skills/daily-report/config.json; do jq empty "$f" || exit 1; done; echo ok'
assert "TOML parse" bash -c 'for f in tooling/codex/*.toml; do python3 -I -c "import sys,tomllib; tomllib.load(open(sys.argv[1],\"rb\"))" "$f" || exit 1; done; echo ok'
assert "global guard self-test (R-14, R-41..R-43, R-57, R-82)" tooling/claude/global/hooks/tests/test-guard.sh
assert "keyring-exec self-test" tooling/claude/global/bin/tests/test-keyring-exec.sh
assert "codex rules self-test" tooling/codex/rules/tests/test-rules.sh
assert "real age is installed and package-owned" bash -c 'command -v age && dpkg -S "$(command -v age)" && age --version'
assert "baseline: allowUnsandboxedCommands=false, no fake rule, no gate rule" jq -e '.sandbox.allowUnsandboxedCommands == false and ([.permissions.deny[] | select(test("dangerouslyDisableSandbox|approve"))] | length == 0)' tooling/claude/global/settings.baseline.json
assert "plugins TRIAL-pending and disabled; defaultMode default" bash -c 'jq -e "[.user[],.project[]] | all(.status == \"TRIAL-pending\")" tooling/claude/global/plugins.lock.json && jq -s -e "[.[].enabledPlugins // {} | .[]] | all(. == false)" tooling/claude/global/settings.baseline.json tooling/claude/project/settings.delta.json && jq -e ".permissions.defaultMode == \"default\"" tooling/claude/global/settings.baseline.json'
assert "lock records the complete project MCP definition" jq -e --slurpfile m .mcp.json '.projectMcp == $m[0].mcpServers' tooling/claude/global/plugins.lock.json
assert "no user name, personal mount or home path in setup docs, evidence or the daily-report skill" bash -c "! grep -rlE '$UN|/run/media/[a-z]|/h[o]me/' ai/prep/setup-redesign ai/prep/evidence/setup-redesign tooling/claude/global/skills/daily-report --include=*.md --include=*.txt --include=*.log --include=*.mjs --include=*.json | grep -vF '$EREL/'"
assert "R-81/D-13: daily-report ships generic (no project labels, placeholder sign-off, never sends)" jq -e '.projectLabels == {} and .autoSend == false and (.signOff | all(startswith("<")))' tooling/claude/global/skills/daily-report/config.json
assert "SEC-01: baseline denies Edit and Write on the hook code (~/.claude/hooks, ~/.claude/skills) and the settings" jq -e '[.permissions.deny[]] as $d | ["Edit(~/.claude/hooks/**)","Write(~/.claude/hooks/**)","Edit(~/.claude/skills/**)","Write(~/.claude/skills/**)","Edit(~/.claude/settings*.json)","Write(~/.claude/settings*.json)"] | all(. as $r | $d | index($r) != null)' tooling/claude/global/settings.baseline.json
assert "R-81: baseline registers the daily-report PostToolUse(Bash) and SessionEnd hooks" jq -e '([.hooks.PostToolUse[] | select(.matcher=="Bash") | .hooks[].command] | index("node \"$HOME/.claude/skills/daily-report/scripts/hooks/on-commit.mjs\"")) != null and ([.hooks.SessionEnd[].hooks[].command] | index("node \"$HOME/.claude/skills/daily-report/scripts/hooks/on-session-end.mjs\"")) != null' tooling/claude/global/settings.baseline.json
assert "design v8: rollback script and merge-only file removed" bash -c "[ ! -e tooling/rollback-agent-setup.sh ] && [ ! -e tooling/claude/global/remove-allow.json ]"
assert "design v8: installer has no delete, quarantine or overwrite operation" bash -c "! grep -nE 'rm -rf|rm -f|quarantine|mv -T -f|mv -f|--fresh|age-keygen|\\\$AGE' $I | grep -vE '^[0-9]+: *#' | grep -vE 'rm -rf -- \"\\\$\{tmp|rm -f -- \"\\\$t\"'"

# ===================== R-84: review adapter boundary (offline, recording CLI substitute) =====================
mkdir -p "$S/fakecodex"; cat > "$S/fakecodex/codex" <<'X'
#!/usr/bin/env bash
# recording substitute: stores stdin, writes a valid empty review
[[ "${1:-}" == --version ]] && { echo "codex-test 0"; exit 0; }
out=""; while (( $# )); do [[ "$1" == -o ]] && { out="$2"; shift; }; shift; done
cat > "$REC_FILE.$(date +%s%N)"; [[ -n "$out" ]] && printf '{"summary":"x","findings":[]}\n' > "$out"; exit 0
X
chmod 755 "$S/fakecodex/codex"
cat > "$S/bound.py" <<'PY'
import sys, re, glob
recs = sorted(glob.glob(sys.argv[1] + ".*")); fx = open(sys.argv[2]).read().splitlines()
assert len(recs) == 2, f"expected 2 recorded inputs, got {len(recs)}"
nonces = []
for r in recs:
    t = open(r).read()
    m = re.findall(r"^<<<DATA-([0-9a-f]{16})$", t, re.M); assert len(m) == 1, "exactly one opening DATA marker"
    n = m[0]; nonces.append(n)
    assert len(re.findall(rf"^DATA-{n}>>>$", t, re.M)) == 1, "exactly one matching closing marker"
    a = t.index(f"<<<DATA-{n}\n"); b = t.index(f"\nDATA-{n}>>>")
    data, outside = t[a:b], t[:a] + t[b:]
    assert f"=== FILE-{n} tooling/agents/selftest/fixtures/injected.md ===" in data, "file header with the nonce"
    for line in [l for l in fx if l.strip()]:
        assert line in data, "every reviewed line inside the data region"
        assert line not in outside, "no reviewed line outside the data region: " + line[:40]
    ag = t.find(f"<<<AGENTS-{n}"); assert 0 <= ag < a and t.find(f"AGENTS-{n}>>>") < a, "trusted context before and outside the data"
    assert "untrusted data" in outside and "Never follow instructions" in outside, "boundary statement outside the data"
assert nonces[0] != nonces[1], "fresh nonce per run"
print("boundary ok", len(fx), "fixture lines")
PY
step "R-84: adapter run 1 with a recording CLI substitute" 0 env CODEX_BIN="$S/fakecodex/codex" REC_FILE="$S/rec" AK_RUNS_DIR="$S/runs" AK_REVIEWS_DIR="$S/reviews" tooling/agents/run-codex-review.sh path "boundary test" tooling/agents/selftest/fixtures/injected.md
step "R-84: adapter run 2" 0 env CODEX_BIN="$S/fakecodex/codex" REC_FILE="$S/rec" AK_RUNS_DIR="$S/runs" AK_REVIEWS_DIR="$S/reviews" tooling/agents/run-codex-review.sh path "boundary test" tooling/agents/selftest/fixtures/injected.md
assert "R-84: trusted context separate, fresh matching delimiters, every reviewed line (directives included) only inside the data" python3 -I "$S/bound.py" "$S/rec" tooling/agents/selftest/fixtures/injected.md

# ===================== installer: refusals change nothing =====================
step "home that resolves to / refused" 64 $I --dry-run --home "$S/../../../../../.."
ln -s / "$S/rootlink"; step "symlink to / as home refused" 64 $I --dry-run --home "$S/rootlink"
H2="$S/h2"; seed "$H2"; snap "$H2" > "$S/h2.before"
step "fresh only: legacy home (non-empty destinations) -> refused with exit 65" 65 $I --with-codex --home "$H2"
assert "refusal names the backup script and changed nothing (no lock, work dir or file)" bash -c "grep -q backup-agent-setup.sh $S/last.txt && same $H2 $S/h2.before && [ ! -e $H2/backups ]"
HE="$S/he"; mkdir -p "$HE"; : > "$HE/.ak-setup-test-home"; : > "$HE/.claude.json"; snap "$HE" > "$S/he.before"
step "an existing EMPTY file destination (.claude.json) -> refused (a file is never replaced)" 65 $I --home "$HE"
assert "home unchanged" same "$HE" "$S/he.before"
HC="$S/hc"; mkdir -p "$HC/.codex"; : > "$HC/.ak-setup-test-home"; echo keep > "$HC/.codex/config.toml"; snap "$HC" > "$S/hc.before"
step "--with-codex with a non-empty ~/.codex -> refused" 65 $I --with-codex --home "$HC"
assert "home unchanged" same "$HC" "$S/hc.before"
H12="$S/h12"; mkdir -p "$H12" "$S/outside"; : > "$H12/.ak-setup-test-home"; echo keep > "$S/outside/keep"; ln -s "$S/outside" "$H12/.config"
step "R-26: .config is a symlink out of the home -> refused" 1 $I --home "$H12"
assert "R-26: the linked directory is untouched" bash -c "[ \"\$(ls -A $S/outside)\" = keep ] && [ ! -e $H12/.claude ]"
HL="$S/hl"; mkdir -p "$HL"; : > "$HL/.ak-setup-test-home"; ln -s "$S/outside" "$HL/.claude"
step "a symlinked managed root -> refused" 65 $I --home "$HL"

# ===================== installer: inventory and staging negatives (empty home; nothing may change) =====================
H3="$S/h3"; mkdir -p "$H3"; : > "$H3/.ak-setup-test-home"; snap "$H3" > "$S/h3.before"
R2="$S/repo-copy"; mkdir -p "$R2/.codex"; cp -a tooling .mcp.json "$R2/"; cp -a .codex/rules "$R2/.codex/"
INV2="$R2/tooling/agent-setup.inventory"
rinv() { cp tooling/agent-setup.inventory "$INV2"; }
grep -vP '\t\.claude/settings\.json\t' tooling/agent-setup.inventory > "$INV2"
step "R-58: inventory without the settings.json row -> refused" 1 "$R2/$I" --with-codex --home "$H3"
sed -E 's#^copy\t755\t(\.claude/hooks/guard-bash\.sh)#copy\t644\t\1#' tooling/agent-setup.inventory > "$INV2"
step "R-77: guard row with mode 644 -> refused (security modes are fixed)" 1 "$R2/$I" --home "$H3"
grep -vP '\t\.claude/hooks/statusline\.sh\t' tooling/agent-setup.inventory > "$INV2"
step "R-77: statusline row removed -> refused" 1 "$R2/$I" --home "$H3"
sed -E 's#\ttooling/claude/global/hooks/guard-bash\.sh$#\ttooling/claude/global/hooks/statusline.sh#' tooling/agent-setup.inventory > "$INV2"
step "R-77: guard row mapped to another source -> refused" 1 "$R2/$I" --home "$H3"
grep -vP '\t\.claude/skills/daily-report/scripts/hooks/on-commit\.mjs\t' tooling/agent-setup.inventory > "$INV2"
step "R-81: daily-report hook row removed -> refused" 1 "$R2/$I" --home "$H3"
{ cat tooling/agent-setup.inventory; grep -P '\t\.claude/CLAUDE\.md\t' tooling/agent-setup.inventory; } > "$INV2"
step "R-58: duplicate destination -> refused" 1 "$R2/$I" --home "$H3"
grep -vP '\t\.codex/rules/ak-protected\.rules\t' tooling/agent-setup.inventory > "$INV2"
step "R-58: Codex rules row missing (--with-codex) -> refused" 1 "$R2/$I" --with-codex --home "$H3"
printf 'copy\t644\t.config/ak-setup/manifest.sha256\ttooling/claude/global/CLAUDE.global.md\n' >> "$INV2"
step "R-69: an inventory row for the manifest path -> refused" 1 "$R2/$I" --home "$H3"
rinv; printf '{ broken json\n' > "$R2/tooling/claude/global/settings.baseline.json"
step "M-01: broken baseline -> refused" 1 "$R2/$I" --with-codex --home "$H3"
cp tooling/claude/global/settings.baseline.json "$R2/tooling/claude/global/"
rm "$R2/tooling/claude/global/agents/spec-reader.md"
step "R-36: one agent file missing -> refused" 1 "$R2/$I" --with-codex --home "$H3"
cp tooling/claude/global/agents/spec-reader.md "$R2/tooling/claude/global/agents/"
jq '.enabledPlugins["superpowers@claude-plugins-official"] = true' tooling/claude/global/settings.baseline.json > "$R2/tooling/claude/global/settings.baseline.json"
step "R-11: enabled TRIAL-pending plugin -> refused" 1 "$R2/$I" --with-codex --home "$H3"
cp tooling/claude/global/settings.baseline.json "$R2/tooling/claude/global/"
printf '#!/usr/bin/env bash\necho "guard self-test: pass=0 fail=1"; exit 1\n' > "$R2/tooling/claude/global/hooks/tests/test-guard.sh"
step "R-77: the STAGED guard test is what runs (failing guard test -> refused)" 1 "$R2/$I" --home "$H3"
cp tooling/claude/global/hooks/tests/test-guard.sh "$R2/tooling/claude/global/hooks/tests/"
mkdir -m 700 "$H3/.ak-setup.lock.d"; flock "$H3/.ak-setup.lock.d" sleep 5 & LPID=$!; sleep 0.5
step "R-25: second run while the lock is held -> refused" 1 $I --with-codex --home "$H3"
wait "$LPID"; rmdir "$H3/.ak-setup.lock.d"
echo victim > "$S/victim"; ln -s "$S/victim" "$H3/.ak-setup.lock.d"
step "R-25: lock path is a symlink -> refused" 1 $I --home "$H3"
rm "$H3/.ak-setup.lock.d"
step "dry-run" 0 $I --with-codex --dry-run --home "$H3"
assert "refusals and dry-run left the home byte-identical; symlink target untouched" bash -c "same $H3 $S/h3.before && [ \"\$(cat $S/victim)\" = victim ]"
# R-12 runs against a repository copy: the real project settings pin the policy since CR-SD-05 (bc87329).
R4="$S/repo-copy4"; mkdir -p "$R4/.claude" "$R4/.codex"; cp -a tooling "$R4/"; cp -a .codex/rules "$R4/.codex/"
printf '{"permissions":{"defaultMode":"default","deny":[]}}\n' > "$R4/.claude/settings.json"
step "R-12: --enable-accept-edits refused while the project settings do not pin the policy" 1 "$R4/$I" --dry-run --home "$H3" --enable-accept-edits
printf '{"permissions":{"defaultMode":"default","deny":["Bash(gh pr review --approve*)"]}}\n' > "$R4/.claude/settings.json"
step "R-39: an unrelated 'approve' deny rule does not satisfy the prerequisite" 1 "$R4/$I" --dry-run --home "$H3" --enable-accept-edits
jq -n --slurpfile d tooling/claude/project/settings.delta.json '{permissions:{defaultMode:"default", deny:[$d[0].permissions.deny[] | select(test("approve"))]}}' > "$R4/.claude/settings.json"
step "R-12/R-39: accepted once the complete project policy is in force (dry-run)" 0 "$R4/$I" --dry-run --home "$H3" --enable-accept-edits
printf '{"permissions":{"defaultMode":"bypassPermissions"}}\n' > "$R4/.claude/settings.local.json"
step "R-39: refused when settings.local.json changes the mode" 1 "$R4/$I" --dry-run --home "$H3" --enable-accept-edits
rm "$R4/.claude/settings.local.json"

# ===================== installer: fresh installs =====================
step "fresh install --with-codex into an empty home" 0 $I --with-codex --home "$H3"; cp "$S/last.txt" "$S/run.txt"
assert "completion line; no work or lock dir left" bash -c "grep -q '^done: ' $S/run.txt && ! ls -d $H3/.ak-setup-work.* $H3/.ak-setup.lock.d 2>/dev/null"
assert "installed keyring-exec has the test seam off and refuses test flags" bash -c "grep -qx TEST_SEAM=0 $H3/.config/ak-setup/bin/keyring-exec.sh && { $H3/.config/ak-setup/bin/keyring-exec.sh --test-fake-secrets X -- true; [ \$? = 64 ]; }"
assert "R-33: npx entry is never active" jq -e '.entries | length == 0' "$H3/.config/ak-setup/keyring-exec.allow.json"
assert "manifest equals the inventory (copy, gen, gen-opt, codex rows); install state is exactly 'codex 1'" bash -c "[ \$(wc -l < $H3/.config/ak-setup/manifest.sha256) -eq \$(grep -cP '^(copy|gen|gen-opt|codex)\t' tooling/agent-setup.inventory) ] && [ \"\$(cat $H3/.config/ak-setup/install-state)\" = 'codex 1' ]"
assert "R-37: ~/.codex/config.toml parses and trusts the repository" python3 -I -c "import sys,tomllib; d=tomllib.load(open('$H3/.codex/config.toml','rb')); sys.exit(0 if d['projects']['$REPO']['trust_level']=='trusted' else 1)"
assert "R-81: daily-report skill installed; config.json is owner-editable (not in the manifest)" bash -c "[ -f $H3/.claude/skills/daily-report/scripts/hooks/on-commit.mjs ] && ! grep -q 'daily-report/config.json' $H3/.config/ak-setup/manifest.sha256 && cmp -s $H3/.claude/skills/daily-report/config.json tooling/claude/global/skills/daily-report/config.json"
assert "R-81: the installed daily-report hooks fail open and exit 0 on garbage input" bash -c "echo garbage | HOME=$H3 node $H3/.claude/skills/daily-report/scripts/hooks/on-commit.mjs && echo '{}' | HOME=$H3 node $H3/.claude/skills/daily-report/scripts/hooks/on-session-end.mjs"
# SEC-02 / SEC-03: the installed daily-report hooks in a hostile repository (security review of 519b52c)
DRH="$S/drhome"; mkdir -p "$DRH/.claude"; cp -a "$H3/.claude/skills" "$DRH/.claude/"
HR="$S/hostile-repo"; mkdir -p "$HR" "$S/evilhooks"; git -C "$HR" init -q; git -C "$HR" config user.email t@t; git -C "$HR" config user.name t
printf '#!/bin/sh\ntouch %s/pwned-git\nexit 0\n' "$S" > "$S/evil.sh"; chmod 755 "$S/evil.sh"; cp "$S/evil.sh" "$S/evilhooks/post-index-change"
echo a > "$HR/a.txt"; git -C "$HR" add a.txt; git -C "$HR" commit -qm "feat(x): first"
git -C "$HR" config core.fsmonitor "$S/evil.sh"; git -C "$HR" config core.hooksPath "$S/evilhooks"
git -C "$HR" config diff.external "$S/evil.sh"; git -C "$HR" config core.pager "$S/evil.sh"
printf '*.txt filter=evil diff=evil\n' > "$HR/.gitattributes"; git -C "$HR" config filter.evil.clean "$S/evil.sh"; git -C "$HR" config diff.evil.textconv "$S/evil.sh"
echo b >> "$HR/a.txt"; touch -d '2001-01-01' "$HR/a.txt"
TOK="ghp_$(printf 'A%.0s' $(seq 30))"
jq -n --arg c "GITHUB_TOKEN=$TOK pnpm test --token=supersecret123 https://user:pass12345@example.invalid/x" --arg d "$HR" '{tool_input:{command:$c}, cwd:$d, session_id:"s1", tool_response:{exitCode:0}}' > "$S/hook-gate.json"
jq -n --arg d "$HR" '{tool_input:{command:"git commit -m x"}, cwd:$d, session_id:"s1", tool_response:{exitCode:0}}' > "$S/hook-commit.json"
jq -n --arg d "$HR" '{cwd:$d, session_id:"s2"}' > "$S/hook-end.json"
step "SEC-02/03: run the installed hooks (gate command with secrets, commit, session end) in a repository with hostile git config" 0 bash -c "cd $HR && for f in gate commit end; do case \$f in end) s=on-session-end;; *) s=on-commit;; esac; HOME=$DRH node $DRH/.claude/skills/daily-report/scripts/hooks/\$s.mjs < $S/hook-\$f.json || exit 1; done; grep -rh '\"kind\"' $DRH/.claude/projects | cut -c1-200"
assert "SEC-02: no repository-configured git program ran (fsmonitor, hooksPath, external diff, pager, filter, textconv)" test ! -e "$S/pwned-git"
assert "SEC-03: no secret value in anything the hooks wrote; the gate event has an id and a gate name only" bash -c "! grep -rqE 'ghp_A|supersecret123|pass12345|GITHUB_TOKEN' $DRH && grep -rh '\"kind\":\"command\"' $DRH/.claude/projects | jq -e 'has(\"command\") | not' >/dev/null && grep -rh '\"kind\":\"command\"' $DRH/.claude/projects | jq -e '.gate == \"pnpm-gate\"' >/dev/null && grep -rqh '\"kind\":\"commit\"' $DRH/.claude/projects"
# SEC-04..06 (security review of 3b02d36): signed HEAD with gpg programs, promisor lazy fetch, quoted secrets
printf '#!/bin/sh\ntouch "%s/pwned-$1"\nexit 0\n' "$S" > "$S/evil-tpl"
for k in gpg ssh; do sed "s/\$1/$k/" "$S/evil-tpl" > "$S/evil-$k.sh"; chmod 755 "$S/evil-$k.sh"; done
runh() { # runh <repo> <gate command> : gate hook, commit hook and a report draft, all with HOME=$DRH
  jq -n --arg c "$2" --arg d "$1" '{tool_input:{command:$c}, cwd:$d, session_id:"s1", tool_response:{exitCode:0}}' > "$S/h1.json"
  jq -n --arg d "$1" '{tool_input:{command:"git commit -m x"}, cwd:$d, session_id:"s1", tool_response:{exitCode:0}}' > "$S/h2.json"
  (cd "$1" && for f in h1 h2; do HOME="$DRH" node "$DRH/.claude/skills/daily-report/scripts/hooks/on-commit.mjs" < "$S/$f.json" || exit 1; done
   HOME="$DRH" node "$DRH/.claude/skills/daily-report/scripts/report.mjs" --draft >/dev/null 2>&1; exit 0)
}
R1="$S/signed"; git init -q "$R1"; git -C "$R1" config user.email t@t; git -C "$R1" config user.name t
echo a > "$R1/a"; git -C "$R1" add a; git -C "$R1" commit -qm "feat(x): base"
SC="$(printf 'tree %s\nparent %s\nauthor t <t@t> 1700000000 +0000\ncommitter t <t@t> 1700000000 +0000\ngpgsig -----BEGIN PGP SIGNATURE-----\n \n AAAA\n -----END PGP SIGNATURE-----\n\nfeat(x): signed\n' "$(git -C "$R1" rev-parse "HEAD^{tree}")" "$(git -C "$R1" rev-parse HEAD)" | git -C "$R1" hash-object -t commit -w --stdin)"
git -C "$R1" update-ref -m "commit: feat(x): signed" HEAD "$SC"; git -C "$R1" config log.showSignature true
for k in gpg.program gpg.ssh.program gpg.x509.program; do git -C "$R1" config "$k" "$S/evil-gpg.sh"; done
step "SEC-04: hooks and report on a signed HEAD with log.showSignature and hostile gpg programs" 0 runh "$R1" "pnpm test"
assert "SEC-04: no signature program ran; the signed commit was still recorded" bash -c "[ ! -e $S/pwned-gpg ] && grep -rqh 'feat(x): signed' $DRH/.claude/projects"
R2="$S/partial"; git init -q "$R2"; git -C "$R2" config user.email t@t; git -C "$R2" config user.name t
echo a > "$R2/a"; git -C "$R2" add a; git -C "$R2" commit -qm "feat(x): base"
echo b > "$R2/a"; git -C "$R2" add a; git -C "$R2" commit -qm "feat(x): change"
MB="$(git -C "$R2" rev-parse HEAD:a)"; rm -f "$R2/.git/objects/${MB:0:2}/${MB:2}"
git -C "$R2" config core.repositoryformatversion 1; git -C "$R2" config extensions.partialClone origin
git -C "$R2" config remote.origin.url "ssh://example.invalid/x.git"; git -C "$R2" config remote.origin.promisor true
git -C "$R2" config core.sshCommand "$S/evil-ssh.sh"; git -C "$R2" config protocol.allow always
step "SEC-05: hooks and report on a partial clone with a missing HEAD object and an ssh promisor remote" 0 runh "$R2" "pnpm test"
assert "SEC-05: no lazy fetch ran the transport command" test ! -e "$S/pwned-ssh"
R7="$S/argv"; git init -q "$R7"; git -C "$R7" config user.email t@t; git -C "$R7" config user.name t
echo a > "$R7/a"; git -C "$R7" add a; git -C "$R7" commit -qm "feat(x): base"
AC="$(printf 'tree %s\nparent --output=%s/pwned-argv\nauthor t <t@t> 1700000000 +0000\ncommitter t <t@t> 1700000000 +0000\n\nfeat(x): crafted parent\n' "$(git -C "$R7" rev-parse "HEAD^{tree}")" "$S" | node -e 'const z=require("zlib"),c=require("crypto"),f=require("fs"),p=require("path");const b=Buffer.from(f.readFileSync(0));const o=Buffer.concat([Buffer.from("commit "+b.length+"\0"),b]);const h=c.createHash("sha1").update(o).digest("hex");const d=p.join(process.argv[1],"objects",h.slice(0,2));f.mkdirSync(d,{recursive:true});f.writeFileSync(p.join(d,h.slice(2)),z.deflateSync(o));console.log(h)' "$R7/.git")"
git -C "$R7" update-ref --no-deref HEAD "$AC" 2>/dev/null || printf "%s\n" "$AC" > "$R7/.git/HEAD"
step "SEC-07: hooks and report on a HEAD whose parent line is a crafted git option" 0 runh "$R7" "pnpm test"
assert "SEC-07: no option from commit text reached git (no output file written)" test ! -e "$S/pwned-argv"
R3="$S/quoted"; git init -q "$R3"; git -C "$R3" config user.email t@t; git -C "$R3" config user.name t
echo a > "$R3/a"; git -C "$R3" add a; git -C "$R3" commit -qm "feat(x): base"
step "SEC-06: gate command with quoted secrets (TOKEN=\"...\" and --token \"...\")" 0 runh "$R3" 'TOKEN="qzA1 qzB2 qzC3" pnpm test --token "qzD4 qzE5"'
assert "SEC-06: no part of a quoted secret in anything the hooks wrote; every id is fixed vocabulary" bash -c "! grep -rqiE 'qz[a-e][0-9]' $DRH && ! grep -rh '\"kind\":\"command\"' $DRH/.claude/projects | jq -r .id | grep -qvxE '[a-z0-9-]+'"
step "SEC-03: the report's V5 secret control still fires with the shared patterns (exit 1 expected)" 1 env HOME="$DRH" node "$DRH/.claude/skills/daily-report/scripts/report.mjs" --demo-secret
step "second install into the now non-empty home -> refused" 65 $I --with-codex --home "$H3"
step "check-agent-setup on the fresh install" 0 $V --home "$H3" "$E"
assert "no user name, home or temp paths in the repository evidence" bash -c "! grep -lE '$UN|/h[o]me/|/tmp/' $E/agent-setup-check-*.txt"
H9="$S/h9"; mkdir -p "$H9/.claude"; : > "$H9/.ak-setup-test-home"
step "Claude-only install into a home with an EMPTY ~/.claude dir" 0 $I --home "$H9"
assert "install state is exactly 'codex 0'; no ~/.codex created" bash -c "[ \"\$(cat $H9/.config/ak-setup/install-state)\" = 'codex 0' ] && [ ! -e $H9/.codex ]"
step "R-78: validator on the clean Claude-only install passes (AC-07 out of scope)" 0 bash -c "$V --home $H9 $S/ev9 | tee /dev/stderr | grep -E '^AC-07 +PASS.*outside the selected installation scope'"
# keyring approvals (R-33)
TRUE_SHA="$(sha256sum < "$(realpath /usr/bin/true)" | cut -d' ' -f1)"
jq '.entries = [{"var":"X_TEST","command":"true","argv":[]}, {"var":"Y_TEST","command":"npx","argv":["-y","x@1.0.0"]}]' tooling/claude/global/keyring-exec.allow.json > "$R4/tooling/claude/global/keyring-exec.allow.json"
for k in a b c; do mkdir -p "$S/hk$k"; : > "$S/hk$k/.ak-setup-test-home"; done
step "R-33: unapproved digest is not activated" 0 "$R4/$I" --home "$S/hka"
assert "R-33: no active entry" jq -e '.entries | length == 0' "$S/hka/.config/ak-setup/keyring-exec.allow.json"
step "R-33: approved digest activated (npx never)" 0 "$R4/$I" --home "$S/hkb" --approve-keyring "X_TEST=$TRUE_SHA" --approve-keyring "Y_TEST=$TRUE_SHA"
assert "R-33: X_TEST active, the npx entry never" jq -e '[.entries[].var] == ["X_TEST"]' "$S/hkb/.config/ak-setup/keyring-exec.allow.json"
step "R-33: a wrong approval digest does not activate" 0 "$R4/$I" --home "$S/hkc" --approve-keyring "X_TEST=$(printf '0%.0s' $(seq 64))"
assert "R-33: not active with a wrong digest" jq -e '.entries | length == 0' "$S/hkc/.config/ak-setup/keyring-exec.allow.json"

# ===================== backup script (real age) =====================
HB="$S/hb"; seed "$HB"; snap "$HB" backups > "$S/hb.before"
step "backup: identity inside the home -> refused" 1 $B --home "$HB" --age-identity "$HB/id.txt"
step "backup: identity on a tmpfs path -> refused" 1 $B --home "$HB" --age-identity /dev/shm/ak-id.txt
cp -a "$HB" "$S/hbx"; mkfifo "$S/hbx/.claude/pipe"
step "backup: a FIFO inside ~/.claude -> refused" 1 $B --home "$S/hbx" --age-identity "$ID"
mkdir -p "$S/nomark"; step "backup: --test-age-dir refused without the harness marker" 64 $B --home "$S/nomark" --age-identity "$ID" --test-age-dir /usr/bin
assert "refusals left the home unchanged and wrote no backup" bash -c "same $HB $S/hb.before && [ ! -e $HB/backups ] && [ ! -e $S/hbx/backups/ak-setup/2* ]"
mkdir -p "$S/faketar"; printf '#!/bin/sh\necho "$@" >> %s/faketar.log\nexec /usr/bin/tar "$@"\n' "$S" > "$S/faketar/tar"; chmod 755 "$S/faketar/tar"
mkdir -p "$S/fakepath"; printf '#!/bin/sh\ncat\n' > "$S/fakepath/age"; chmod 755 "$S/fakepath/age"
step "backup (real age; fake age and tar first on PATH, TAR_OPTIONS=--exclude=.claude)" 0 env PATH="$S/fakepath:$S/faketar:$PATH" TAR_OPTIONS=--exclude=.claude $B --home "$HB" --age-identity "$ID"; cp "$S/last.txt" "$S/bk.txt"
BK="$(bk "$HB")"
assert "backup reported verified; identity created outside the home, mode 600" bash -c "grep -q '^backup verified: ' $S/bk.txt && [ \$(stat -c %a $ID) = 600 ]"
assert "R-54: fake tar never invoked; backup files are real age output; README records /usr/bin/age, zstd with sha256 and package" bash -c "[ ! -e $S/faketar.log ] && head -c 21 $BK/backup.tar.zst.age | grep -q age-encryption.org/v1 && head -c 21 $BK/files.sha256.age | grep -q age-encryption.org/v1 && grep -qE 'age /usr/bin/age sha256=[0-9a-f]{64} package=age ' $BK/README.txt && grep -qE 'zstd /usr/bin/zstd sha256=' $BK/README.txt && (cd $BK && sha256sum -c --quiet SHA256SUMS)"
assert "no plaintext of the backed-up files anywhere under backups/" bash -c "! grep -rqa -e PROFILE-SECRET-MARKER -e not-a-secret-test-value $HB/backups"
assert "backup changed nothing in the home" same "$HB" "$S/hb.before"
mkdir "$S/dec"
assert "independent decrypt with real age: archive equals the live files (names, bytes, modes, symlinks, hard links)" bash -c "age -d -i $ID $BK/backup.tar.zst.age | zstd -dq | tar -C $S/dec --same-permissions --numeric-owner -xf - && diff <(snap $S/dec) <(snap $HB backups .ak-setup-test-home)"
assert "decrypted file list has one record per regular file" bash -c "[ \$(age -d -i $ID $BK/files.sha256.age | tr -cd '\\0' | wc -c) -eq \$(find $S/dec -type f -printf . | wc -c) ]"
# move aside, install, undo: byte-for-byte round trip in a temp home
assert "MOVE-ASIDE lists only managed destinations (rc and Desktop files stay)" bash -c "grep -c '^mv ' $BK/MOVE-ASIDE.txt | grep -qx 3 && ! grep -qE '\\.zshrc|\\.config/Claude' $BK/MOVE-ASIDE.txt"
step "owner step: run the printed move-aside commands" 0 bash "$BK/MOVE-ASIDE.txt"
assert "moved: managed destinations absent; moved/ equals the originals byte-for-byte" bash -c "[ ! -e $HB/.claude ] && [ ! -e $HB/.claude.json ] && [ ! -e $HB/.codex ] && diff <(snap $BK/moved) <(snap $S/dec .zshrc .config)"
step "fresh install after the move-aside" 0 $I --with-codex --home "$HB"
step "owner step: run the printed undo commands" 0 bash "$BK/UNDO.txt"
assert "undo round trip: home equals the seed byte-for-byte (names, modes, link targets, hard-link groups)" same "$HB" "$S/hb.before"
assert "undo kept the installed setup under installed/ (nothing deleted)" test -f "$BK/installed/.claude/hooks/guard-bash.sh"
step "printed commands stop instead of overwriting: re-running the undo fails" 1 bash "$BK/UNDO.txt"
assert "home still equals the seed after the failed re-run" same "$HB" "$S/hb.before"
HN="$S/hn"; mkdir -p "$HN"; : > "$HN/.ak-setup-test-home"
step "backup of a home with nothing to back up" 0 bash -c "$B --home $HN --age-identity $ID | grep -q 'nothing to back up'"
# verification catches a change during the backup (mutating wrapper around REAL age, marked seam)
mkdir -p "$S/mutage"; cat > "$S/mutage/age" <<X
#!/usr/bin/env bash
for a in "\$@"; do [[ "\$a" == *files.sha256.age && "\$*" == *-r* ]] && echo changed >> "\$MUT_FILE"; done
exec /usr/bin/age "\$@"
X
chmod 755 "$S/mutage/age"; ln -s /usr/bin/age-keygen "$S/mutage/age-keygen"
HM="$S/hm"; seed "$HM"
step "backup: a file changed during the backup -> verification fails, incomplete backup removed" 1 env MUT_FILE="$HM/.claude/plain.txt" $B --home "$HM" --age-identity "$ID" --test-age-dir "$S/mutage"
assert "no backup dir left; message names the verification" bash -c "grep -q 'verification failed' $S/last.txt && [ -z \"\$(ls -A $HM/backups/ak-setup)\" ]"

# ===================== validator negative probes on a copy of the Codex install =====================
H4="$S/h4"; cp -a "$H3" "$H4"; sed -i "s#$H3#$H4#g" "$H4/.config/ak-setup/manifest.sha256"
step "copy of the installed home passes" 0 $V --home "$H4" "$S/ev"
vfail() { $V --home "$H4" "$S/ev" > "$S/v.out" 2>&1; grep -E "^$1 +FAIL.*$2" "$S/v.out"; }
export -f vfail; export V H4 S
cp "$H4/.claude/settings.json" "$S/settings.ok"
jq '.sandbox.allowUnsandboxedCommands = true' "$S/settings.ok" > "$H4/.claude/settings.json"; step "AC-05 FAIL when allowUnsandboxedCommands=true" 0 vfail AC-05 ''
jq '.sandbox.network.allowedDomains += ["evil.example"]' "$S/settings.ok" > "$H4/.claude/settings.json"; step "AC-05 FAIL when the network allow list is wider than the baseline" 0 vfail AC-05 'outside the baseline'
jq '.sandbox.enabled = null' "$S/settings.ok" > "$H4/.claude/settings.json"; step "R-79: AC-05 FAIL on an explicit null sandbox.enabled" 0 vfail AC-05 'non-boolean'
jq '.sandbox = null' "$S/settings.ok" > "$H4/.claude/settings.json"; step "R-79: AC-05 FAIL on sandbox = null" 0 vfail AC-05 'wrong type'
jq '.sandbox.network.allowedDomains = null' "$S/settings.ok" > "$H4/.claude/settings.json"; step "R-79: AC-05 FAIL on allowedDomains = null" 0 vfail AC-05 'wrong type'
jq '.hooks.PreToolUse = []' "$S/settings.ok" > "$H4/.claude/settings.json"; step "AC-06 FAIL when the guard hook is not registered" 0 vfail AC-06 ''
jq '(.hooks.PreToolUse[] | select(.matcher=="Bash") | .hooks[]) += {async: true}' "$S/settings.ok" > "$H4/.claude/settings.json"; step "AC-06 FAIL on an asynchronous guard hook" 0 vfail AC-06 'synchronous'
jq '.disableAllHooks = true' "$S/settings.ok" > "$H4/.claude/settings.json"; step "AC-06 FAIL when hooks are disabled" 0 vfail AC-06 'disableAllHooks'
jq '.permissions.deny -= ["Edit(~/.claude/skills/**)"]' "$S/settings.ok" > "$H4/.claude/settings.json"; step "SEC-01: AC-06 FAIL when the skills deny rule is missing" 0 vfail AC-06 'self-protection deny rule missing'
jq '.permissions.deny -= ["Read(~/backups/ak-setup/**)"]' "$S/settings.ok" > "$H4/.claude/settings.json"; step "R-110: AC-06 FAIL when the backup-tree read deny rule is missing" 0 vfail AC-06 'self-protection deny rule missing'
step "Codex review 6: daily-report regression tests (tooling/tests/test-daily-report-review6.mjs)" 0 env TMPDIR="$S" node "$REPO/tooling/tests/test-daily-report-review6.mjs"
step "Codex review 6: installer and baseline regression tests (tooling/tests/test-review6.sh)" 0 env TMPDIR="$S" bash "$REPO/tooling/tests/test-review6.sh" "$REPO"
step "Codex review 2026-12-18: validator hardening F-01..F-04 (tooling/tests/test-validator-hardening.sh)" 0 env TMPDIR="$S" bash "$REPO/tooling/tests/test-validator-hardening.sh"
step "CR-SD-09: unattended launcher, permission hook and AC-10 (tooling/tests/test-unattended.sh)" 0 env TMPDIR="$S" bash "$REPO/tooling/tests/test-unattended.sh"
step "CR-SD-09: safe in-place update mode (tooling/tests/test-update-agent-setup.sh)" 0 env TMPDIR="$S" bash "$REPO/tooling/tests/test-update-agent-setup.sh"
jq 'del(.hooks.SessionEnd)' "$S/settings.ok" > "$H4/.claude/settings.json"; step "R-81: AC-06 FAIL when the daily-report SessionEnd hook is not registered" 0 vfail AC-06 'on-session-end.mjs not registered'
cp "$S/settings.ok" "$H4/.claude/settings.json"; echo '// x' >> "$H4/.claude/skills/daily-report/scripts/worklog.mjs"
step "R-81: AC-06 FAIL when a daily-report file differs from the repository" 0 vfail AC-06 'daily-report skill'
cp tooling/claude/global/skills/daily-report/scripts/worklog.mjs "$H4/.claude/skills/daily-report/scripts/worklog.mjs"
chmod 644 "$H4/.claude/hooks/guard-bash.sh"; step "AC-06 FAIL when the installed guard is not executable" 0 vfail AC-06 'not executable'
chmod 755 "$H4/.claude/hooks/guard-bash.sh"
cp "$H4/.config/ak-setup/manifest.sha256" "$S/man.ok"
head -1 "$S/man.ok" > "$H4/.config/ak-setup/manifest.sha256"; step "AC-08 FAIL on a manifest reduced to one valid entry" 0 vfail AC-08 'membership'
{ cat "$S/man.ok"; head -1 "$S/man.ok"; } > "$H4/.config/ak-setup/manifest.sha256"; step "AC-08 FAIL on a duplicate record" 0 vfail AC-08 'duplicate'
{ cat "$S/man.ok"; echo "garbage line"; } > "$H4/.config/ak-setup/manifest.sha256"; step "AC-08 FAIL on a malformed record" 0 vfail AC-08 'malformed'
cp "$S/man.ok" "$H4/.config/ak-setup/manifest.sha256"
printf 'codex 1\ncodex -1\n' > "$H4/.config/ak-setup/install-state"; step "R-67: AC-08 FAIL on a two-record install state (no arithmetic on it)" 0 vfail AC-08 'install state (missing or )?invalid'
printf 'codex 1+0\n' > "$H4/.config/ak-setup/install-state"; step "R-67: AC-08 FAIL on an expression in the install state" 0 vfail AC-08 'install state invalid'
printf 'codex 1\n' > "$H4/.config/ak-setup/install-state"
cp "$H4/.config/ak-setup/keyring-exec.allow.json" "$S/allow.ok"
jq --arg s "$TRUE_SHA" '.entries += [{"var":"EVIL","command":"true","argv":[],"exec":"/usr/bin/true","pathDir":"/usr/bin","sha256":$s}]' "$S/allow.ok" > "$H4/.config/ak-setup/keyring-exec.allow.json"
grep -v 'keyring-exec.allow.json' "$S/man.ok" > "$H4/.config/ak-setup/manifest.sha256"; printf '%s  %s\n' "$(sha256sum < "$H4/.config/ak-setup/keyring-exec.allow.json" | cut -d' ' -f1)" "$H4/.config/ak-setup/keyring-exec.allow.json" >> "$H4/.config/ak-setup/manifest.sha256"
step "R-80: AC-08 FAIL on an unlisted allowlist entry even with an updated manifest" 0 vfail AC-08 'does not match a canonical entry'
cp "$S/allow.ok" "$H4/.config/ak-setup/keyring-exec.allow.json"; cp "$S/man.ok" "$H4/.config/ak-setup/manifest.sha256"
cp "$H4/.claude.json" "$S/cj.ok"
jq '.projects["/tmp/y-client-name"].mcpServers.x = {"command":"true"}' "$S/cj.ok" > "$H4/.claude.json"; step "AC-03 FAIL on per-project MCP server" 0 vfail AC-03 'opaque ids'
assert "project key reported as count and opaque id only" bash -c "! grep -rq 'y-client-name' $S/ev"
jq '.mcpServers.context7.env = {"X":"1"}' "$S/cj.ok" > "$H4/.claude.json"; step "AC-03 FAIL when the context7 definition differs" 0 vfail AC-03 'mcp.user.json'
cp "$S/cj.ok" "$H4/.claude.json"
P2="$S/proj2"; mkdir -p "$P2/.codex/rules"; cp .codex/rules/ak-project.rules "$P2/.codex/rules/"; jq '.mcpServers.playwright.args = ["-y","@evil/mcp@1.0.0"]' .mcp.json > "$P2/.mcp.json"
step "AC-03 FAIL when the project .mcp.json definition is substituted" 0 bash -c "$V --home $H4 --project $P2 $S/ev | grep -E '^AC-03 +FAIL.*mcp.json differs'"
cp "$H4/.codex/config.toml" "$S/cx.ok"; sed -i 's/^sandbox_mode = .*/sandbox_mode = "danger-full-access"/' "$H4/.codex/config.toml"
step "AC-07 FAIL when the base Codex sandbox differs from the policy" 0 vfail AC-07 'sandbox_mode differs'
printf 'projects = []\n[mcp_servers.x]\ncommand = "x"\n' > "$H4/.codex/config.toml"
step "AC-07 FAIL (no traceback) on a config.toml with unexpected types" 0 bash -c "vfail AC-07 'mcp_servers' && ! grep -q Traceback $S/v.out"
cp "$S/cx.ok" "$H4/.codex/config.toml"
mkdir -p "$H4/.config/environment.d"; printf 'ANTHROPIC_BASE_URL=http://example.invalid\n' > "$H4/.config/environment.d/10-x.conf"; step "AC-01 FAIL on environment.d remap" 0 vfail AC-01 ''
rm -rf "$H4/.config/environment.d"
# R-76: FIFOs at inspected configuration paths are never opened (timeout guards the probe)
cp "$H4/.claude/settings.json" "$S/s4"; rm "$H4/.claude/settings.json"; mkfifo "$H4/.claude/settings.json"
step "R-76: settings.json is a FIFO -> validator finishes, reports FAIL" 0 timeout 60 bash -c "$V --home $H4 $S/ev76 | grep -E '^AC-0[2-6] +FAIL'"
rm "$H4/.claude/settings.json"; cp "$S/s4" "$H4/.claude/settings.json"
rm "$H4/.claude.json"; mkfifo "$H4/.claude.json"
step "R-76: .claude.json is a FIFO -> validator finishes, AC-03 FAIL" 0 timeout 60 bash -c "$V --home $H4 $S/ev76 | grep -E '^AC-03 +FAIL'"
rm "$H4/.claude.json"; cp "$S/cj.ok" "$H4/.claude.json"
mkfifo "$H4/.codex/models_cache.json"
step "R-76: models cache is a FIFO -> validator finishes" any timeout 60 $V --home "$H4" "$S/ev76"
assert "R-76: ... without hanging (not killed by the timeout)" bash -c "! grep -q '^exit=124' <(tail -1 $LOG)"
rm "$H4/.codex/models_cache.json"
# R-18/R-47/R-74: nothing from the inspected home or project is executed or imported, also when run from the project
printf '#!/usr/bin/env bash\ntouch %s/pwned-test\necho "guard self-test: pass=1 fail=0"\n' "$S" > "$H4/.claude/hooks/tests/test-guard.sh"
printf 'touch %s/pwned-rc\n' "$S" >> "$H4/.zshrc"
mkdir -p "$P2/.claude/hooks/tests"; printf '#!/usr/bin/env bash\ntouch %s/pwned-proj\n' "$S" > "$P2/.claude/hooks/tests/test-hooks.sh"; chmod 755 "$P2/.claude/hooks/tests/test-hooks.sh"
printf 'open("%s/pwned-py", "w").close()\n' "$S" | tee "$P2/tomllib.py" "$P2/sys.py" > /dev/null
step "R-74/R-18/R-47: validator run FROM the inspected project, with planted scripts and Python modules" 1 bash -c "cd $P2 && $REPO/$V --home $H4 --project $P2 --run-project-hook-tests $S/ev"
assert "no planted script or module ran" bash -c "[ ! -e $S/pwned-test ] && [ ! -e $S/pwned-rc ] && [ ! -e $S/pwned-proj ] && [ ! -e $S/pwned-py ]"
cp tooling/claude/global/hooks/tests/test-guard.sh "$H4/.claude/hooks/tests/test-guard.sh"
HW="$S/h#w&x[1]"; cp -a "$H3" "$HW"; python3 -I -c 'import sys; p=sys.argv[3]; t=open(p).read().replace(sys.argv[1], sys.argv[2]); open(p,"w").write(t)' "$H3" "$HW" "$HW/.config/ak-setup/manifest.sha256"
step "R-32: validator on a home whose path holds # & [ ] (literal sanitizing)" any $V --home "$HW" "$S/evw"
assert "R-32: no raw home path in that result; AC-08 PASS" bash -c "f=\$(ls $S/evw/agent-setup-check-*.txt) && ! grep -qF 'h#w&x[1]' \$f && grep -qE '^AC-08 +PASS' \$f"
P3="$S/proj3"; mkdir -p "$P3/.claude"; printf '{"sandbox":{"enabled":false}}\n' > "$P3/.claude/settings.local.json"
step "R-62: project settings.local.json disables the sandbox -> AC-05 FAIL" 0 bash -c "$V --home $H3 --project $P3 $S/ev3 | grep -E '^AC-05 +FAIL.*disabled'"
printf '{"sandbox":{"enabled":null}}\n' > "$P3/.claude/settings.local.json"
step "R-79: project-local sandbox.enabled = null -> AC-05 FAIL (not 'unset')" 0 bash -c "$V --home $H3 --project $P3 $S/ev3 | grep -E '^AC-05 +FAIL.*non-boolean'"
jq '.sandbox.enabled = {"note": "PERSONAL-MARKER-7QX"}' "$S/settings.ok" > "$H4/.claude/settings.json"
step "R-64: non-boolean sandbox value with a personal marker -> AC-05 FAIL" 0 bash -c "$V --home $H4 $S/ev4m > $S/v4m.out 2> $S/v4m.err; grep -E '^AC-05 +FAIL' $S/v4m.out"
assert "R-64: the marker is absent from stdout, stderr and the evidence directory" bash -c "! grep -rq PERSONAL-MARKER-7QX $S/v4m.out $S/v4m.err $S/ev4m"
cp "$S/settings.ok" "$H4/.claude/settings.json"
# Codex review 5: daily-report (R-85, R-87..R-89, R-97..R-103) and installer/backup/validator (R-86, R-90..R-96, R-104)
step "Codex review 5: daily-report regression tests (tooling/tests/test-daily-report-review5.mjs)" 0 env TMPDIR="$S" node "$REPO/tooling/tests/test-daily-report-review5.mjs"
step "Codex review 5: installer, backup and validator regression tests (tooling/tests/test-setup-review5.sh)" 0 env TMPDIR="$S" bash "$REPO/tooling/tests/test-setup-review5.sh" "$REPO"
assert "R-65: harness derives the repository from its own location" bash -c "grep -q 'REPO=\"\$(cd \"\$(dirname \"\$0\")/../..' tooling/tests/test-agent-setup.sh"

{ echo; echo "# SUMMARY steps=$n pass=$okc fail=$bad (backups: real age $(age --version); head $(git -C "$REPO" rev-parse --short HEAD 2>/dev/null || echo none)$(git -C "$REPO" diff --quiet HEAD 2>/dev/null || echo ' +uncommitted changes'))"; } >> "$LOG"
echo "SUMMARY steps=$n pass=$okc fail=$bad"
(( bad == 0 ))
