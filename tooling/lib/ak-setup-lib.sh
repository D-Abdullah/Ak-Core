# shellcheck shell=bash
# Shared functions for tooling/install-agent-setup.sh and tooling/rollback-agent-setup.sh (Codex review 2:
# R-23, R-25, R-26, R-27, R-29, R-30, R-38). Sourced, never executed. Callers define aks_die <message> [exit code].
# Policy in one place: canonical home, containment (no symlinked ancestors inside the home), one non-truncating lock,
# age identity location and permissions, trusted tool resolution, and ONE archive validator used both before the
# --fresh wipe and by rollback, so an installation never deletes data that rollback would refuse to restore.

AKS_SAFE_PATH=/usr/local/bin:/usr/bin:/bin
AKS_BASE_MANAGED=(.claude .claude.json .config/ak-setup .config/ak-default)
AKS_RC_RE='^\.(bashrc|bash_profile|bash_login|profile|zshrc|zshenv|zprofile|zlogin)$'
AKS_DESKTOP_RE='^\.config/Claude/[A-Za-z0-9._-]+\.json$'

aks_owner_ok() { # owned by root or the caller, not group/other writable (follows the final link)
  local u m; u="$(stat -L -c '%u' -- "$1" 2>/dev/null)" || return 1; m="$(stat -L -c '%a' -- "$1")" || return 1
  [[ "$u" == 0 || "$u" == "$(id -u)" ]] && (( (8#$m & 8#022) == 0 ))
}
aks_trusted_path() { # canonical file and every ancestor directory pass aks_owner_ok
  local p; p="$(realpath -e -- "$1" 2>/dev/null)" || return 1
  aks_owner_ok "$p" || return 1
  while [[ "$p" != / ]]; do p="$(dirname -- "$p")"; aks_owner_ok "$p" || return 1; done
}

aks_canon_home() { # aks_canon_home <dir> : sets H to the canonical home (R-26)
  [[ "$1" == /* && -d "$1" ]] || aks_die "home must be an existing absolute directory: $1" 64
  H="$(realpath -e -- "$1")" || aks_die "cannot resolve the home: $1" 64
  [[ "$H" != / ]] || aks_die "the home resolves to /" 64
  [[ "$(stat -c %u -- "$H")" == "$(id -u)" ]] || aks_die "the home is not owned by you: $H" 64
}
aks_contained() { # aks_contained <rel> : no component of $H/<rel> (the path itself included) is a symlink (R-26)
  local rel="$1" p="$H" part
  [[ "$rel" != /* && "$rel" != *..* ]] || return 1
  local IFS=/; local -a parts; read -r -a parts <<< "$rel"
  for part in "${parts[@]}"; do
    [[ -n "$part" ]] || continue
    p="$p/$part"; [[ -L "$p" ]] && return 1; [[ -e "$p" ]] || return 0
  done
  return 0
}
aks_require_contained() { local r; for r in "$@"; do aks_contained "$r" || aks_die "unsafe path in the home (symlink in $r or its parents); nothing was changed"; done; }

# Lock (R-25, R-28): a directory created with mkdir (atomic, never truncates), held with flock on a read-only fd to the
# directory; the inode is re-checked after locking; removed on exit. Dry runs leave nothing behind.
aks_lock() {
  AKS_LOCKDIR="$H/.ak-setup.lock.d"; AKS_LOCK_HELD=0
  if ! mkdir -m 700 -- "$AKS_LOCKDIR" 2>/dev/null; then
    [[ -d "$AKS_LOCKDIR" && ! -L "$AKS_LOCKDIR" && "$(stat -c %u -- "$AKS_LOCKDIR")" == "$(id -u)" ]] \
      || aks_die "lock path $AKS_LOCKDIR exists and is not your directory; nothing was changed"
  fi
  exec 9<"$AKS_LOCKDIR" || aks_die "cannot open the lock directory"
  flock -n 9 || aks_die "another install or rollback is running for this home (lock $AKS_LOCKDIR)"
  [[ "$(stat -L -c %i /dev/fd/9)" == "$(stat -c %i -- "$AKS_LOCKDIR" 2>/dev/null)" ]] || aks_die "the lock was replaced while acquiring it; retry"
  AKS_LOCK_HELD=1
}
aks_unlock() { if [[ "${AKS_LOCK_HELD:-0}" == 1 ]]; then rmdir -- "$AKS_LOCKDIR" 2>/dev/null; AKS_LOCK_HELD=0; fi; return 0; }

# Age identity (R-30): outside the home, not volatile; an existing file must be yours and not group/other readable.
aks_check_identity() { # aks_check_identity <path> : sets AGE_ID to the canonical path
  local idreal fst idprobe
  idreal="$(realpath -m -- "$1")"
  [[ "$idreal" != "$H" && "$idreal" != "$H"/* ]] || aks_die "the age identity must live outside the home ($H): $1"
  case "$idreal" in
    /run/media/*/*) ;;   # removable media (udisks2); an unmounted path resolves to tmpfs and is refused below
    /tmp/*|/run/*|/dev/shm/*|/proc/*|/sys/*) aks_die "the age identity must not live on a volatile path: $idreal";;
  esac
  idprobe="$idreal"; while [[ ! -e "$idprobe" && "$idprobe" != / ]]; do idprobe="$(dirname -- "$idprobe")"; done
  if command -v findmnt >/dev/null 2>&1; then
    fst="$(findmnt -T "$idprobe" -no FSTYPE 2>/dev/null | head -1)"
    [[ "$fst" != tmpfs && "$fst" != ramfs ]] || aks_die "the age identity must not live on $fst ($idreal); use removable or offline media"
  fi
  if [[ -e "$idreal" || -L "$1" ]]; then
    [[ -f "$idreal" && ! -L "$1" ]] || aks_die "the age identity is not a regular file: $idreal"
    [[ "$(stat -c %u -- "$idreal")" == "$(id -u)" ]] || aks_die "the age identity is not owned by you: $idreal"
    (( (8#$(stat -c %a -- "$idreal") & 8#077) == 0 )) || aks_die "the age identity is readable by others (chmod 600): $idreal"
  fi
  # shellcheck disable=SC2034  # used by the sourcing script
  AGE_ID="$idreal"
}

# Tools (R-29, R-33): resolved from a fixed PATH, root-owned on a trusted path and owned by an installed package.
# Production age is also checked by behaviour: real encryption (header, plaintext absent from ciphertext, an
# unrelated identity cannot decrypt). Test modes: stub (no checks, never encrypts; negative tests only) and
# test-age-dir (binaries from a dir, behaviour checks ON, provenance checks off).
aks_pkg() { # aks_pkg <file> : prints "package version" or fails
  local p n
  if command -v dpkg-query >/dev/null 2>&1; then
    p="$(dpkg-query -S -- "$1" 2>/dev/null | head -1)" || return 1; n="${p%%:*}"; n="${n%%,*}"
    [[ -n "$n" ]] || return 1
    printf '%s %s' "$n" "$(dpkg-query -W -f='${Version}' "$n" 2>/dev/null)"
  elif command -v rpm >/dev/null 2>&1; then rpm -qf -- "$1" 2>/dev/null | head -1
  else return 1; fi
}
aks_resolve_tool() { # aks_resolve_tool <name> : prints the absolute path, or fails
  local p; p="$(PATH="$AKS_SAFE_PATH" command -v -- "$1" 2>/dev/null)" || return 1
  [[ "$p" == /* ]] || return 1
  p="$(realpath -e -- "$p")" || return 1
  [[ "$(stat -c %u -- "$p")" == 0 ]] && aks_trusted_path "$p" || return 1
  printf '%s' "$p"
}
aks_tools() { # aks_tools <mode: prod|stub|testdir> [dir] : sets AGE AGE_KEYGEN ZSTD TAR and AKS_TOOL_RECORD
  local mode="$1" dir="${2:-}" t p pk
  AKS_TOOL_RECORD=""
  for t in zstd tar; do
    p="$(aks_resolve_tool "$t")" || aks_die "$t not found as a root-owned binary on $AKS_SAFE_PATH" 69
    pk="$(aks_pkg "$p")" || aks_die "$p is not owned by an installed package" 69
    printf -v "${t^^}" '%s' "$p"
    AKS_TOOL_RECORD+="$t $p sha256=$(sha256sum < "$p" | cut -d' ' -f1) package=$pk"$'\n'
  done
  case "$mode" in
    prod)
      for t in age age-keygen; do
        p="$(aks_resolve_tool "$t")" || return 1
        pk="$(aks_pkg "$p")" || aks_die "$p is not owned by an installed package (provenance unknown)" 69
        [[ "$t" == age ]] && AGE="$p" || AGE_KEYGEN="$p"
        AKS_TOOL_RECORD+="$t $p sha256=$(sha256sum < "$p" | cut -d' ' -f1) package=$pk"$'\n'
      done;;
    stub|testdir)
      AGE="$dir/age"; AGE_KEYGEN="$dir/age-keygen"
      [[ -x "$AGE" && -x "$AGE_KEYGEN" ]] || aks_die "test age binaries missing in $dir" 69
      AKS_TOOL_RECORD+="age $AGE (TEST $mode)"$'\n'"age-keygen $AGE_KEYGEN (TEST $mode)"$'\n';;
  esac
}
aks_age_selfcheck() { # aks_age_selfcheck <work dir> : behavioural proof that $AGE really encrypts
  local w="$1/agecheck" marker
  mkdir -m 700 -- "$w" || return 1
  "$AGE_KEYGEN" -o "$w/id1" >/dev/null 2>&1 && "$AGE_KEYGEN" -o "$w/id2" >/dev/null 2>&1 || return 1
  marker="AKSETUP-PLAINTEXT-$(head -c 16 /dev/urandom | od -An -tx1 | tr -d ' \n')"
  { for _ in $(seq 64); do printf '%s\n' "$marker"; done; } > "$w/plain"
  "$AGE" -r "$("$AGE_KEYGEN" -y "$w/id1")" -o "$w/ct" "$w/plain" || return 1
  [[ "$(head -c 21 "$w/ct")" == "age-encryption.org/v1" ]] || return 1
  ! grep -qaF -- "$marker" "$w/ct" || return 1
  "$AGE" -d -i "$w/id1" -o "$w/dec" "$w/ct" && cmp -s "$w/dec" "$w/plain" || return 1
  ! "$AGE" -d -i "$w/id2" -o "$w/dec2" "$w/ct" 2>/dev/null || return 1
  rm -rf -- "$w"
}

aks_managed() { # aks_managed <codex 0|1> : prints the managed destinations for the mode
  printf '%s\n' "${AKS_BASE_MANAGED[@]}"; [[ "$1" == 1 ]] && echo .codex; return 0
}

# One archive validator (R-23, R-27, R-38). Inputs: plain tar, decrypted metadata and file list. On success the
# archive is extracted into <dir>, and AKS_SCOPE / AKS_ABSENT / AKS_CODEX describe it.
aks_validate_backup() { # aks_validate_backup <tar> <meta> <files.sha256> <extract dir>
  local tarf="$1" meta="$2" list="$3" dir="$4" e m l tgt root t
  grep -qx 'version 2' "$meta" || { echo "unsupported backup metadata version"; return 1; }
  AKS_CODEX="$(sed -n 's/^codex //p' "$meta")"; [[ "$AKS_CODEX" == 0 || "$AKS_CODEX" == 1 ]] || { echo "bad codex flag in metadata"; return 1; }
  mapfile -t AKS_SCOPE < <(sed -n 's/^scope //p' "$meta")
  mapfile -t AKS_ABSENT < <(sed -n 's/^absent //p' "$meta")
  local -A seen=() managed=()
  while IFS= read -r m; do managed[$m]=1; done < <(aks_managed "$AKS_CODEX")
  for e in "${AKS_SCOPE[@]}"; do
    [[ -n "$e" && -z "${seen[$e]:-}" ]] || { echo "duplicate or empty scope entry"; return 1; }; seen[$e]=1
    [[ -n "${managed[$e]:-}" || "$e" =~ $AKS_RC_RE || "$e" =~ $AKS_DESKTOP_RE ]] || { echo "scope entry outside the allowed roots: $e"; return 1; }
  done
  for e in "${AKS_ABSENT[@]}"; do
    [[ -n "$e" && -z "${seen[$e]:-}" ]] || { echo "absent entry duplicated or also in scope: $e"; return 1; }; seen[$e]=1
    [[ -n "${managed[$e]:-}" ]] || { echo "absent entry is not a managed destination: $e"; return 1; }
  done
  for m in "${!managed[@]}"; do [[ -n "${seen[$m]:-}" ]] || { echo "metadata does not cover managed destination $m"; return 1; }; done
  tar -tvf "$tarf" > "$dir.long" 2>/dev/null && tar -tf "$tarf" > "$dir.members" 2>/dev/null || { echo "cannot list the archive"; return 1; }
  if cut -c1 "$dir.long" | grep -qv '^[-dl]$'; then echo "archive holds entries that are not files, directories or symlinks (hard links, devices)"; return 1; fi
  local -A present=()
  while IFS= read -r m; do
    m="${m%/}"
    [[ "$m" != /* && "$m" != .. && "$m" != ../* && "$m" != */../* && "$m" != */.. ]] || { echo "archive member escapes the home: $m"; return 1; }
    root=""; for e in "${AKS_SCOPE[@]}"; do [[ "$m" == "$e" || "$m" == "$e"/* ]] && { root="$e"; break; }; done
    [[ -n "$root" ]] || { echo "archive member outside the recorded scope: $m"; return 1; }
    present[$root]=1
  done < "$dir.members"
  for e in "${AKS_SCOPE[@]}"; do [[ -n "${present[$e]:-}" ]] || { echo "recorded scope entry missing from the archive: $e"; return 1; }; done
  mkdir -m 700 -- "$dir" || return 1
  tar -C "$dir" --no-same-owner -xf "$tarf" || { echo "extraction failed"; return 1; }
  while IFS= read -r -d '' l; do
    tgt="$(readlink -- "$l")"; [[ "$tgt" != /* ]] || { echo "symlink with an absolute target: ${l#"$dir"/}"; return 1; }
    t="$(realpath -m -- "$(dirname -- "$l")/$tgt")"
    root=""; for e in "${AKS_SCOPE[@]}"; do [[ "${l#"$dir"/}" == "$e" || "${l#"$dir"/}" == "$e"/* ]] && root="$e"; done
    [[ "$t" == "$dir/$root" || "$t" == "$dir/$root"/* ]] || { echo "symlink escapes its scope root: ${l#"$dir"/}"; return 1; }
  done < <(find "$dir" -type l -print0)
  (cd "$dir" && find . -type f -printf '%P\n' | LC_ALL=C sort) > "$dir.got"
  sed -E 's/^[0-9a-f]{64}  //' "$list" | LC_ALL=C sort > "$dir.want"
  diff -q "$dir.want" "$dir.got" >/dev/null || { echo "archive files differ from the encrypted file list"; return 1; }
  if [[ -s "$list" ]]; then
    (cd "$dir" && sha256sum -c --quiet --strict -- "$list") >/dev/null 2>&1 || { echo "archive files do not match the recorded hashes"; return 1; }
  fi
  return 0
}
aks_hash_tree() { # aks_hash_tree <base> <rel>... : sha256 list of regular files (sorted), symlinks by target text
  local base="$1"; shift; (( $# )) || return 0
  (cd "$base" && find "$@" -type f -print0 | LC_ALL=C sort -z | xargs -0 -r sha256sum
   find "$@" -type l -printf 'link %p -> %l\n' | LC_ALL=C sort)
}
