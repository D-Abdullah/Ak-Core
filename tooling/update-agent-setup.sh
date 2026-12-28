#!/usr/bin/env bash
# update-agent-setup.sh — update an EXISTING AK-Core agent setup in place (CR-SD-09, owner decision 2026-12-18:
# "build a safe update mode"). The fresh-only installer stays the only way to create a setup.
# Usage: tooling/update-agent-setup.sh [--dry-run] [--home <dir>]
# How it stays safe:
#   1. Reference: the unchanged installer (tooling/install-agent-setup.sh) installs into an empty throwaway home inside
#      this run's private work dir, so every staged check of the installer (inventory, JSON/TOML/shell, staged guard
#      self-test, keyring and Codex rules tests, plugin pins) runs on exactly the bytes that will be installed.
#   2. Plan: a managed file (in the manifest) is replaced only when its current bytes equal the bytes recorded at install
#      (the owner never edited it); a file the owner edited stops the whole update (nothing changed). New inventory
#      files are created. Files no longer in the inventory are reported and left in place (never deleted).
#   3. Owner-edited files are never replaced: ~/.claude.json (logins, MCP, history), ~/.codex/config.toml, the
#      daily-report config and the keyring allowlist (owner approvals). ~/.claude/settings.json only GAINS missing
#      permission deny rules; every other baseline difference is reported for the owner, never applied. The owner's
#      permission-mode settings and sandbox values are never changed or removed.
#   4. The plan is derived from snapshots of the manifest and settings.json; every write requires the live file to
#      still have the planned bytes (creates use link(2), which never replaces). Backup of every file it replaces under
#      ~/.config/ak-setup/backups/<UTC>/ (modes kept); atomic replace (rename in the same directory); verification
#      after the write; new manifest last. Each write is journaled first with the digest and mode of the prepared
#      bytes (<UTC>.journal); tooling/undo-agent-setup.sh reverses exactly those writes and skips any file whose bytes or
#      mode differ (CR-SD-09 rev 3).
# Exit: 0 done (or nothing to do); 64 usage; 65 refused (owner-edited file, unclear settings.json, no install, unsafe
#   path); 1 failure.
set -uo pipefail
umask 077
export LC_ALL=C
DRY=0; HOME_ARG="$HOME"
while (( $# )); do
  case "$1" in
    --dry-run) DRY=1;;
    --home) [[ $# -ge 2 && -n "$2" ]] || { echo "--home needs a directory" >&2; exit 64; }; HOME_ARG="$2"; shift;;
    -h|--help) sed -n '2,23p' "$0"; exit 0;;
    *) echo "unknown argument: $1" >&2; exit 64;;
  esac; shift
done
REPO="$(cd "$(dirname "$0")/.." && pwd)"
INV="$REPO/tooling/agent-setup.inventory"
say() { printf '%s\n' "$*"; }
aks_die() { printf 'update-agent-setup: %s\n' "$1" >&2; exit "${2:-1}"; }
die() { aks_die "$@"; }
# shellcheck source=tooling/lib/ak-setup-lib.sh
. "$REPO/tooling/lib/ak-setup-lib.sh"
for bin in jq cmp realpath sha256sum flock find mktemp; do command -v "$bin" >/dev/null 2>&1 || die "missing prerequisite: $bin" 69; done
aks_tools base
cd /
aks_canon_home "$HOME_ARG"
MAN_REL=.config/ak-setup/manifest.sha256; STATE_REL=.config/ak-setup/install-state
aks_require_contained "$MAN_REL" "$STATE_REL"
[[ -f "$H/$MAN_REL" && -f "$H/$STATE_REL" ]] || die "no existing AK-Core setup in this home (manifest or install state missing); use tooling/install-agent-setup.sh" 65
state="$(cat -- "$H/$STATE_REL")"
case "$state" in "codex 0") WITH_CODEX=0;; "codex 1") WITH_CODEX=1;; *) die "install state is not 'codex 0' or 'codex 1'" 65;; esac
KEEP=(.config/ak-setup/keyring-exec.allow.json)   # owner approvals: never replaced by an update

aks_lock
tmp=""
cleanup() { local rc=$?; if [[ -n "$tmp" ]]; then aks_rmtree "$tmp" || { echo "update-agent-setup: could not remove the work dir $tmp" >&2; rc=1; }; fi; aks_unlock; exit "$rc"; }
trap cleanup EXIT
tmp_new="$(mktemp -d "$H/.ak-setup-update.XXXXXX")" && [[ -d "$tmp_new" && ! -L "$tmp_new" ]] || die "cannot create a private work dir; nothing was changed"
tmp="$tmp_new"
REF="$tmp/ref"; mkdir -m 700 "$REF"

# 1. Reference install with the unchanged installer.
say "== reference install (all installer checks run on the bytes to be installed)"
refargs=(--home "$REF"); (( WITH_CODEX )) && refargs+=(--with-codex)
"$REPO/tooling/install-agent-setup.sh" "${refargs[@]}" > "$tmp/ref.log" 2>&1 \
  || { sed 's/^/  ref: /' "$tmp/ref.log" | tail -15 >&2; die "the reference install failed; nothing was changed"; }

# 2. Plan.
declare -A OLD=() NEW=() ACT=() PRE=()
# Snapshots: the plan is derived from these bytes, and every write later requires the live file to still have them
# (Codex re-review F-10).
cp -- "$H/$MAN_REL" "$tmp/manifest.cur" || die "cannot snapshot the manifest; nothing was changed"
MAN_PRE="$(sha256sum < "$tmp/manifest.cur" | cut -d' ' -f1)"
while IFS= read -r line; do sha="${line%%  *}"; p="${line#*  }"; OLD["${p#"$H"/}"]="$sha"; done < "$tmp/manifest.cur"
while IFS= read -r line; do sha="${line%%  *}"; p="${line#*  }"; NEW["${p#"$REF"/}"]="$sha"; done < "$REF/$MAN_REL"
conf=(); creates=(); replaces=(); same=0
for rel in "${!NEW[@]}"; do
  [[ " ${KEEP[*]} " == *" $rel "* ]] && continue
  aks_contained "$rel" || die "unsafe path in the home (symlink in $rel or its parents); nothing was changed" 65
  mode="$(stat -c %a -- "$REF/$rel")"
  if [[ ! -e "$H/$rel" && ! -L "$H/$rel" ]]; then ACT[$rel]=create; PRE[$rel]=absent; creates+=("$rel"); continue; fi
  [[ -f "$H/$rel" && ! -L "$H/$rel" ]] || { conf+=("$rel (not a regular file)"); continue; }
  cur="$(sha256sum < "$H/$rel" | cut -d' ' -f1)"
  if [[ "$cur" == "${NEW[$rel]}" && "$(stat -c %a -- "$H/$rel")" == "$mode" ]]; then same=$((same+1)); continue; fi
  if [[ "$cur" == "${NEW[$rel]}" || "$cur" == "${OLD[$rel]:-none}" ]]; then ACT[$rel]=replace; PRE[$rel]="$cur"; replaces+=("$rel")
  else conf+=("$rel (edited since install)"); fi
done
gone=(); for rel in "${!OLD[@]}"; do [[ -n "${NEW[$rel]:-}" || " ${KEEP[*]} " == *" $rel "* ]] || gone+=("$rel"); done
# Non-manifest inventory files: created when absent, otherwise never touched.
while IFS=$'\t' read -r kind mode dest _; do
  [[ -z "$kind" || "$kind" == \#* ]] && continue
  case "$kind" in *-nm) ;; *) continue;; esac
  [[ "$kind" == codex-nm && $WITH_CODEX -eq 0 ]] && continue
  aks_contained "$dest" || die "unsafe path in the home ($dest); nothing was changed" 65
  if [[ ! -e "$H/$dest" && ! -L "$H/$dest" && -f "$REF/$dest" ]]; then ACT[$dest]=create; PRE[$dest]=absent; creates+=("$dest"); fi
done < "$INV"
if (( ${#conf[@]} )); then
  die "refusing: managed file(s) changed since install: ${conf[*]}. Nothing was changed.
  Move your change into the repository (or restore the file), then run this update again." 65
fi
# settings.json: add missing baseline deny rules; report every other difference.
S_REL=.claude/settings.json; aks_contained "$S_REL" || die "unsafe path: $S_REL" 65
set_note=""; manual=""
if [[ -f "$H/$S_REL" && ! -L "$H/$S_REL" ]]; then
  cp -- "$H/$S_REL" "$tmp/settings.cur" || die "cannot snapshot $H/$S_REL; nothing was changed"
  SET_PRE="$(sha256sum < "$tmp/settings.cur" | cut -d' ' -f1)"
  # jq keeps only the last of two equal names, without a word, and with the first one the owner's own rules would be
  # lost. So the file is read once before anything is prepared from it: exactly one JSON object, no name twice at any
  # depth, and the merged parts of the expected type. Nothing of the file is printed.
  "$PY" -I - "$tmp/settings.cur" >/dev/null 2>&1 <<'PY'
import json, sys

def once(pairs):
    obj = dict(pairs)
    if len(obj) != len(pairs):
        raise ValueError("a name is there twice")
    return obj

def refuse(_):
    raise ValueError("not a JSON number")

try:
    with open(sys.argv[1], encoding="utf-8-sig") as handle:
        settings = json.load(handle, object_pairs_hook=once, parse_constant=refuse)
except (ValueError, RecursionError):
    sys.exit(3)
if not isinstance(settings, dict):
    sys.exit(3)
permissions = settings.get("permissions", {})
if not isinstance(permissions, dict):
    sys.exit(4)
deny = permissions.get("deny", [])
if not isinstance(deny, list) or not all(isinstance(rule, str) for rule in deny):
    sys.exit(5)
PY
  case $? in
    0) ;;
    3) die "$H/$S_REL is not one JSON object with each name once (a repeated name, a second object or broken text); nothing was changed. Correct the file so that it holds one object and each name once, then run this update again." 65;;
    4) die "permissions in $H/$S_REL is not an object; nothing was changed. Correct it, then run this update again." 65;;
    5) die "permissions.deny in $H/$S_REL is not a list of text rules; nothing was changed. Correct it, then run this update again." 65;;
    *) die "cannot check $H/$S_REL; nothing was changed";;
  esac
  jq --slurpfile b "$REF/$S_REL" '
    .permissions.deny = ((.permissions.deny // []) + (($b[0].permissions.deny // []) - (.permissions.deny // [])))' \
    "$tmp/settings.cur" > "$tmp/settings.next" 2>/dev/null || die "cannot prepare settings.json; nothing was changed"
  # jq 1.8 ends well but writes broken text when a file is nested 256 levels deep, so its result is read once more.
  jq -e . "$tmp/settings.next" >/dev/null 2>&1 || die "cannot prepare settings.json; nothing was changed"
  if ! cmp -s <(jq -S . "$tmp/settings.cur" 2>/dev/null) <(jq -S . "$tmp/settings.next" 2>/dev/null); then
    added="$(jq -r --slurpfile c "$tmp/settings.cur" '[(.permissions.deny - ($c[0].permissions.deny // []))[]] | length' "$tmp/settings.next" 2>/dev/null)"
    set_note="settings.json: +$added deny rule(s)"
    ACT[$S_REL]=settings; PRE[$S_REL]="$SET_PRE"
  fi
  manual="$(jq -r --slurpfile c "$tmp/settings.cur" '
    # Every baseline leaf whose path is missing or whose value differs in the live file (review F9); arrays compare
    # as whole values; keys the merge applies are left out.
    def leaves: [paths(type != "object") as $p | select(all($p[]; type == "string"))
                 | {k: ($p | join(".")), v: getpath($p)}];
    ($c[0] | leaves | map({(.k): .v}) | add // {}) as $cur
    | leaves[] | select(.k != "permissions.deny")
    | . as $l | select(($cur | has($l.k) | not) or $cur[$l.k] != $l.v) | $l.k' "$REF/$S_REL" 2>/dev/null | head -20)"
fi

say "== plan"
for r in "${creates[@]}"; do say "create   ~/$r"; done
for r in "${replaces[@]}"; do say "replace  ~/$r"; done
[[ -n "$set_note" ]] && say "merge    ~/$S_REL ($set_note)"
for r in "${gone[@]}"; do say "left     ~/$r (no longer in the inventory; not deleted)"; done
say "unchanged: $same managed file(s)"
[[ -z "$manual" ]] || { say "manual review (baseline settings that differ and are not applied by the update; your values stay; a stricter value of yours is fine):"; printf '%s\n' "$manual" | sed 's/^/  /'; }
# Desired manifest: the reference manifest re-rooted to this home, keeping the recorded line of every KEEP file.
# Any difference from the live manifest is an update action (retired files, an interrupted earlier update) (F-09).
{ while IFS= read -r line; do sha="${line%%  *}"; p="${line#*  }"; r="${p#"$REF"/}"
    [[ " ${KEEP[*]} " == *" $r "* ]] && continue; printf '%s  %s\n' "$sha" "$H/$r"; done < "$REF/$MAN_REL"
  for r in "${KEEP[@]}"; do [[ -n "${OLD[$r]:-}" ]] && printf '%s  %s\n' "${OLD[$r]}" "$H/$r"; done; } > "$tmp/manifest.next"
MAN_ONLY=0
if (( ${#ACT[@]} == 0 )); then
  if cmp -s <(sort "$tmp/manifest.next") <(sort "$tmp/manifest.cur"); then say "nothing to update"; exit 0; fi
  MAN_ONLY=1; say "manifest  ~/$MAN_REL differs from the inventory (retired file or interrupted update): rewrite"
fi
if (( DRY )); then say "done (dry run): nothing was changed"; exit 0; fi

# 3. Backup, then atomic writes.
TS="$(date -u +%Y%m%dT%H%M%SZ)"; B_REL=".config/ak-setup/backups/$TS"
aks_require_contained "$B_REL"
mkdir -p -- "$H/$B_REL" || die "cannot create the backup dir; nothing was changed"
backup() { # backup <rel> : copy with its mode into the backup tree at the same relative path, then compare
  mkdir -p -- "$H/$B_REL/$(dirname "$1")" && cp -p -- "$H/$1" "$H/$B_REL/$1" && cmp -s "$H/$1" "$H/$B_REL/$1" \
    && [[ "$(stat -c %a -- "$H/$1")" == "$(stat -c %a -- "$H/$B_REL/$1")" ]]
}
for rel in "${!ACT[@]}"; do
  [[ "${ACT[$rel]}" == create ]] && continue
  backup "$rel" || die "backup of ~/$rel failed; nothing was changed"
done
backup "$MAN_REL" || die "backup of the manifest failed; nothing was changed"
# Journal (Codex re-review F-11, round 3 F-03/F-08): written BEFORE each write, one line per planned operation:
# "<create|replace>\t<sha256 of the prepared bytes>\t<mode>\t<rel>", taken from the prepared source, never from the
# live file. The undo helper restores an entry only while the live file has exactly those bytes and that mode, so an
# owner edit made at any time (even during the update) is never taken for an update write. An entry whose write never
# happened simply does not match and is reported. Every append is checked; the last line is "end".
# Format 2 (round 4 F-03/F-05/F-09): a header line; each planned write is an entry line followed, only after the write
# succeeded, by "ok\t<rel>"; undo acts only on confirmed entries.
J="$H/$B_REL.journal"; printf 'ak-setup-journal 2\n' > "$J" || die "cannot create the journal; nothing was changed"
journal() { # journal <op> <prepared source> <mode> <rel>
  local d; d="$(sha256sum < "$2" | cut -d' ' -f1)" && [[ "$d" =~ ^[0-9a-f]{64}$ ]] || return 1
  printf '%s\t%s\t%s\t%s\n' "$1" "$d" "$3" "$4" >> "$J"
}
expect() { # expect <prepared source> <mode> <rel> : the live file has the prepared bytes and mode
  cmp -s -- "$1" "$H/$3" && [[ "$(stat -c %a -- "$H/$3")" == "$2" ]]
}
UNDO="$(printf '%q ' "$REPO/tooling/undo-agent-setup.sh" --home "$H" "$TS")"; UNDO="undo (owner, checks each file first): ${UNDO% }"
put() { # put <src> <rel> <mode> [expected sha|absent] : atomic write; refuses when the destination changed since planning
  local t; mkdir -p -- "$H/$(dirname "$2")"
  t="$(mktemp "$H/$(dirname "$2")/.ak-setup-upd.XXXXXX")" || return 1
  cat -- "$1" > "$t" && chmod "$3" "$t" || { rm -f -- "$t"; return 1; }
  if [[ "${4:-}" == absent ]]; then   # create: link(2) never replaces a file that appeared meanwhile
    ln -T -- "$t" "$H/$2" 2>/dev/null || { rm -f -- "$t"; echo "update-agent-setup: ~/$2 appeared during the update; not overwritten" >&2; return 1; }
    rm -f -- "$t"; return 0
  fi
  if [[ -n "${4:-}" ]] && [[ "$(sha256sum < "$H/$2" | cut -d' ' -f1)" != "$4" ]]; then
    rm -f -- "$t"; echo "update-agent-setup: ~/$2 changed during the update; not overwritten" >&2; return 1
  fi
  mv -fT -- "$t" "$H/$2" || { rm -f -- "$t"; return 1; }
}
say "== apply (backup: $H/$B_REL)"
declare -A SRC=() MODE=()
for rel in "${!ACT[@]}"; do
  if [[ "${ACT[$rel]}" == settings ]]; then SRC[$rel]="$tmp/settings.next"; MODE[$rel]=600
  else SRC[$rel]="$REF/$rel"; MODE[$rel]="$(stat -c %a -- "$REF/$rel")"; fi
done
for rel in "${!ACT[@]}"; do
  op=replace; [[ "${ACT[$rel]}" == create ]] && op=create
  journal "$op" "${SRC[$rel]}" "${MODE[$rel]}" "$rel" || die "cannot write the journal before ~/$rel; $UNDO"
  put "${SRC[$rel]}" "$rel" "${MODE[$rel]}" "${PRE[$rel]}" || die "writing ~/$rel failed; $UNDO"
  printf 'ok\t%s\n' "$rel" >> "$J" || die "cannot confirm ~/$rel in the journal; $UNDO"
done
for rel in "${!ACT[@]}"; do
  expect "${SRC[$rel]}" "${MODE[$rel]}" "$rel" || die "verification failed for ~/$rel (bytes or mode differ from the update; changed meanwhile?); $UNDO"
done
# 4. Manifest last: verify it, then report.
journal replace "$tmp/manifest.next" 600 "$MAN_REL" || die "cannot write the journal before the manifest; $UNDO"
put "$tmp/manifest.next" "$MAN_REL" 600 "$MAN_PRE" || die "writing the manifest failed; $UNDO"
printf 'ok\t%s\n' "$MAN_REL" >> "$J" || die "cannot confirm the manifest in the journal; $UNDO"
expect "$tmp/manifest.next" 600 "$MAN_REL" || die "manifest verification failed; $UNDO"
printf 'end\n' >> "$J" || die "cannot close the journal; $UNDO"
say "done: ${#creates[@]} created, ${#replaces[@]} replaced$( [[ -n "$set_note" ]] && echo ", settings merged")$( (( MAN_ONLY )) && echo ", manifest repaired")"
say "$UNDO"
say "next: tooling/validators/check-agent-setup.sh --with-codex --run-project-hook-tests"
