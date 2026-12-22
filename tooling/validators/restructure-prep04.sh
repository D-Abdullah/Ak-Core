#!/usr/bin/env bash
# HISTORICAL RECORD: already executed. Do not run it again. It stays because evidence cites it.
# PREP-04 restructure per ai/prep/MIGRATION-MAP.md (approved at CP-1, PD-007). One-off, idempotent where possible.
# Order is fixed (map §3): move DS → restore 12 files → verify checksums → move docs → delete duplicates → remove
# backup-only files. Every removal is appended to ai/prep/OPERATIONS-LOG.md. Backup: ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
LOG=ai/prep/OPERATIONS-LOG.md
BK='~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz'
n=$(grep -c '^| OP-' "$LOG" || true)
log() { n=$((n+1)); printf '| OP-%03d | %s | `%s` | %s | %s |\n' "$n" "$(date -u +%FT%TZ)" "$1" "$2" "$BK" >> "$LOG"; }
same() { [[ "$(sha256sum < "$1")" == "$(sha256sum < "$2")" ]]; }

DS=design/ak-default
SRC="ai/AK Default"

# 1. Move the tracked design system.
if [[ -d "$SRC" && ! -e "$DS" ]]; then
  mkdir -p design
  git mv "$SRC" "$DS"
  log "git mv 'ai/AK Default' design/ak-default" "M-01 design system to its source-of-truth location (D-02, PD-007)"
fi

# 2. Restore the 12 missing files from byte-identical sources (hashes in ai/prep/evidence/ds-restore-sources.txt).
restore() { # restore <source> <target>
  local s="$1" t="$DS/$2"
  if [[ ! -e "$t" ]]; then mkdir -p "$(dirname "$t")"; cp -p -- "$s" "$t"; same "$s" "$t"; fi
}
restore "ai/Claude outputs/design-system.json"   design-system.json
restore "ai/Claude outputs/package.json"         qa/package.json
restore "ai/Claude outputs/package-lock.json"    qa/package-lock.json
restore "ai/Claude outputs/tsconfig.json"        qa/tsconfig.json
restore "ai/Claude outputs/gitignore"            platforms/expo/.gitignore
restore "ai/handoffs/package.json"               platforms/expo/package.json
restore "ai/handoffs/package-lock.json"          platforms/expo/package-lock.json
restore "ai/handoffs/tsconfig.json"              platforms/expo/tsconfig.json
restore "ai/handoffs/ai/gitignore"               platforms/angular/.gitignore
restore "ai/handoffs/ai/package.json"            platforms/angular/package.json
restore "ai/handoffs/ai/package-lock.json"       platforms/angular/package-lock.json
restore "ai/handoffs/ai/tsconfig.json"           platforms/angular/tsconfig.json

# 3. Checksum list into DS governance history, then verify the full signed set.
mkdir -p "$DS/governance/history"
if [[ -e "ai/Claude outputs/SHA256SUMS-ak-default-1.4.0.txt" ]]; then
  git mv "ai/Claude outputs/SHA256SUMS-ak-default-1.4.0.txt" "$DS/governance/history/SHA256SUMS-1.4.0.txt"
  log "git mv 'ai/Claude outputs/SHA256SUMS-ak-default-1.4.0.txt' $DS/governance/history/SHA256SUMS-1.4.0.txt" "M-10 historic integrity list"
fi
( cd "$DS" && sha256sum -c --quiet governance/history/SHA256SUMS-1.4.0.txt )
echo "checksums: OK (526/526)"

# 4. Hand-off documents and the AK-PREP prompt (history; content unchanged).
HD=docs/handoffs/2026-12-05-cowork
mkdir -p "$HD"
for f in AK-CORE-PATH-ANALYSIS.md HANDOFF-claude-code-ak-default-integration.md HANDOFF-codex-ak-default-1.4.0-audit.md \
         codex-prompt-ak-default-1.4.0-audit.txt codex-findings.schema.json; do
  [[ -e "ai/Claude outputs/$f" ]] && { git mv "ai/Claude outputs/$f" "$HD/$f"; log "git mv 'ai/Claude outputs/$f' $HD/$f" "M-11 Cowork hand-off history"; }
done
[[ -e PROMPT-claude-code-AK-PREP.md ]] && { git mv PROMPT-claude-code-AK-PREP.md docs/handoffs/PROMPT-claude-code-AK-PREP.md; log "git mv PROMPT-claude-code-AK-PREP.md docs/handoffs/" "M-12 owner prompt history"; }

# 5. Remove hash-proven duplicates and the now-restored sources (each verified identical to the kept copy first).
rmdup() { # rmdup <file> <kept-identical-copy>
  if [[ -e "$1" ]]; then same "$1" "$2" || { echo "not identical: $1 vs $2" >&2; exit 1; }
    git rm -q -- "$1"; log "git rm '$1'" "duplicate of $2 (M-04..M-09)"; fi
}
rmdup "ai/Claude outputs/README.md"         "$DS/README.md"
rmdup "ai/Claude outputs/governance.md"     "$DS/governance/governance.md"
rmdup "ai/Claude outputs/qa-report.md"      "$DS/governance/qa-report.md"
rmdup "ai/Claude outputs/gov.md.tpl"        "$DS/source/templates/gov.md.tpl"
rmdup "ai/Claude outputs/design-system.json" "$DS/design-system.json"
rmdup "ai/Claude outputs/package.json"      "$DS/qa/package.json"
rmdup "ai/Claude outputs/package-lock.json" "$DS/qa/package-lock.json"
rmdup "ai/Claude outputs/tsconfig.json"     "$DS/qa/tsconfig.json"
rmdup "ai/Claude outputs/gitignore"         "$DS/platforms/expo/.gitignore"
rmdup "ai/handoffs/.gitignore"              "$DS/platforms/expo/.gitignore"
rmdup "ai/handoffs/package.json"            "$DS/platforms/expo/package.json"
rmdup "ai/handoffs/package-lock.json"       "$DS/platforms/expo/package-lock.json"
rmdup "ai/handoffs/tsconfig.json"           "$DS/platforms/expo/tsconfig.json"
rmdup "ai/handoffs/.tsconfig.json"          "$DS/platforms/angular/tsconfig.json"
rmdup "ai/handoffs/ai/gitignore"            "$DS/platforms/angular/.gitignore"
rmdup "ai/handoffs/ai/package.json"         "$DS/platforms/angular/package.json"
rmdup "ai/handoffs/ai/package-lock.json"    "$DS/platforms/angular/package-lock.json"
rmdup "ai/handoffs/ai/tsconfig.json"        "$DS/platforms/angular/tsconfig.json"

# 6. Backup-only files (never committed): api/, archived/, manifest.json left behind in the old folder; and the ZIP.
# Note: `git mv` of the folder carries these untracked paths along, so they are looked up in both locations.
for p in "$SRC/api" "$SRC/archived" "$SRC/manifest.json" "$DS/api" "$DS/archived" "$DS/manifest.json" "ai/AK Default.zip"; do
  if [[ -e "$p" ]]; then rm -r -- "$p"; log "rm -r '$p'" "M-02/M-03/M-13 backup-only (CP-1, PD-007); preserved in the PREP-00 backup"; fi
done
rmdir -- "$SRC" "ai/Claude outputs" "ai/handoffs/ai" "ai/handoffs" 2>/dev/null || true
for d in "$SRC" "ai/Claude outputs" "ai/handoffs"; do [[ -e "$d" ]] && { echo "not empty: $d" >&2; find "$d" >&2; exit 1; }; done
echo "restructure: done"
