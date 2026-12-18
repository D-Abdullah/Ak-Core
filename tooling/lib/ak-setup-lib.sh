# shellcheck shell=bash
# Shared functions for tooling/install-agent-setup.sh and tooling/rollback-agent-setup.sh (Codex review 2:
# R-23, R-25, R-26, R-27, R-29, R-30, R-38; Codex review 3: R-53, R-54, R-59, R-61). Sourced, never executed.
# Callers define aks_die <message> [exit code].
# File lists are NUL-delimited end to end (R-53): any file name (spaces, newlines, leading dashes) round-trips.
# Archives are created and extracted only with the resolved "$TAR" (R-54), keeping permissions and hard links (R-59).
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
aks_contained() { # aks_contained <rel> : relative, no "." or ".." component, no symlink on $H/<rel> (R-26, R-53)
  local rel="$1" p="$H" part rest
  [[ -n "$rel" && "$rel" != /* ]] || return 1
  rest="$rel"
  while [[ -n "$rest" ]]; do   # component check first; names may hold any byte except "/" (no IFS splitting)
    part="${rest%%/*}"; if [[ "$rest" == */* ]]; then rest="${rest#*/}"; else rest=""; fi
    [[ "$part" != . && "$part" != .. ]] || return 1
  done
  rest="$rel"
  while [[ -n "$rest" ]]; do
    part="${rest%%/*}"; if [[ "$rest" == */* ]]; then rest="${rest#*/}"; else rest=""; fi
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
aks_tools() { # aks_tools <mode: prod|stub|testdir> [dir] : sets AGE AGE_KEYGEN ZSTD TAR PY and AKS_TOOL_RECORD
  local mode="$1" dir="${2:-}" t p pk
  AKS_TOOL_RECORD=""
  # Environment that changes archive, compression or interpreter behaviour is cleared (R-54).
  unset TAR_OPTIONS TAPE ZSTD_CLEVEL ZSTD_NBTHREADS POSIXLY_CORRECT PYTHONPATH PYTHONHOME PYTHONSTARTUP
  for t in zstd tar python3; do
    p="$(aks_resolve_tool "$t")" || aks_die "$t not found as a root-owned binary on $AKS_SAFE_PATH" 69
    pk="$(aks_pkg "$p")" || aks_die "$p is not owned by an installed package" 69
    if [[ "$t" == python3 ]]; then PY="$p"; else printf -v "${t^^}" '%s' "$p"; fi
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

# Python checks (resolved interpreter, isolated mode). File lists are NUL-delimited records "sha256  name".
# members <tar> <scope file>          : archive structure (names, types, symlink and hard-link targets, scope roots)
# files <dir> <list> <scope file>     : regular files of the extracted scope equal the list and its hashes
# check <base> <list> [skip name]...  : files under <base> match the list (post-restore check)
# Never follows symlinks and never opens anything that is not a regular file.
AKS_PYCHECK='
import sys, os, stat, hashlib, tarfile, posixpath
def die(m):
    print(m); sys.exit(1)
def parts_ok(n):
    return bool(n) and not n.startswith("/") and all(p not in ("", ".", "..") for p in n.split("/"))
def root_of(n, scope):
    for e in scope:
        if n == e or n.startswith(e + "/"):
            return e
    return None
def read_scope(path):
    return [l for l in open(path).read().split("\n") if l]
def read_list(path):
    out = {}
    for rec in open(path, "rb").read().split(b"\0"):
        if not rec:
            continue
        if len(rec) < 67 or rec[64:66] != b"  ":
            die("malformed file list record")
        h, n = rec[:64].decode("ascii", "replace"), os.fsdecode(rec[66:])
        if any(c not in "0123456789abcdef" for c in h):
            die("malformed file list record")
        if n in out:
            die("duplicate file list record")
        out[n] = h
    return out
def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()
def safe_reg(base, n):
    p, st = base, None
    for comp in n.split("/"):
        p = os.path.join(p, comp)
        st = os.lstat(p)
        if stat.S_ISLNK(st.st_mode):
            return False
    return st is not None and stat.S_ISREG(st.st_mode)
mode = sys.argv[1]
if mode == "members":
    scope = read_scope(sys.argv[3])
    seen, present, regs = set(), set(), set()
    with tarfile.open(sys.argv[2], "r:") as t:
        for m in t:
            n = m.name[:-1] if m.name.endswith("/") else m.name
            if not parts_ok(n):
                die("archive member escapes the home")
            if n in seen:
                die("duplicate archive member")
            seen.add(n)
            r = root_of(n, scope)
            if r is None:
                die("archive member outside the recorded scope")
            present.add(r)
            if m.isreg():
                regs.add(n)
            elif m.isdir():
                pass
            elif m.issym():
                if m.linkname.startswith("/"):
                    die("symlink with an absolute target")
                tgt = posixpath.normpath(posixpath.join(posixpath.dirname(n), m.linkname))
                if not (tgt == r or tgt.startswith(r + "/")):
                    die("symlink escapes its scope root")
            elif m.islnk():
                if m.linkname not in regs:
                    die("hard link to a member that is not an earlier regular file")
            else:
                die("archive holds entries that are not files, directories, symlinks or hard links")
    for e in scope:
        if e not in present:
            die("recorded scope entry missing from the archive")
elif mode == "files":
    base, lst, scope = sys.argv[2], read_list(sys.argv[3]), read_scope(sys.argv[4])
    got = {}
    for e in scope:
        top = os.path.join(base, e)
        if not os.path.lexists(top):
            continue
        st = os.lstat(top)
        if stat.S_ISREG(st.st_mode):
            got[e] = sha(top)
            continue
        if not stat.S_ISDIR(st.st_mode):
            continue
        for d, dirs, files in os.walk(top):
            for f in files:
                p = os.path.join(d, f)
                st = os.lstat(p)
                if stat.S_ISLNK(st.st_mode):
                    continue
                if not stat.S_ISREG(st.st_mode):
                    die("special file in the extracted archive")
                got[os.path.relpath(p, base)] = sha(p)
    if set(got) != set(lst):
        die("archive files differ from the encrypted file list")
    if any(got[n] != lst[n] for n in lst):
        die("archive files do not match the recorded hashes")
elif mode == "check":
    base, lst, skip = sys.argv[2], read_list(sys.argv[3]), set(sys.argv[4:])
    for n, h in lst.items():
        if n in skip:
            continue
        if not parts_ok(n):
            die("bad name in the file list")
        try:
            ok = safe_reg(base, n)
        except OSError:
            die("restored file missing")
        if not ok:
            die("restored entry is not a regular file")
        if sha(os.path.join(base, n)) != h:
            die("restored file differs from the backup")
else:
    die("internal: unknown check")
'
aks_py() { "$PY" -I -c "$AKS_PYCHECK" "$@"; }

# One archive validator (R-23, R-27, R-38, R-53, R-59). Inputs: plain tar, decrypted metadata and NUL file list.
# On success the archive is extracted (permissions and hard links kept) into <dir>, and AKS_SCOPE / AKS_ABSENT /
# AKS_CODEX describe it. Used before the --fresh quarantine and by rollback.
aks_validate_backup() { # aks_validate_backup <tar> <meta> <files.sha256 (NUL records)> <extract dir>
  local tarf="$1" meta="$2" list="$3" dir="$4" e m why
  grep -qx 'version 3' "$meta" || { echo "unsupported backup metadata version"; return 1; }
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
  printf '%s\n' "${AKS_SCOPE[@]}" > "$dir.scope"
  why="$(aks_py members "$tarf" "$dir.scope")" || { echo "${why:-cannot read the archive}"; return 1; }
  mkdir -m 700 -- "$dir" || return 1
  "$TAR" -C "$dir" --same-permissions --numeric-owner --no-same-owner -xf "$tarf" || { echo "extraction failed"; return 1; }
  why="$(aks_py files "$dir" "$list" "$dir.scope")" || { echo "${why:-file check failed}"; return 1; }
  return 0
}
aks_hash_tree() { # aks_hash_tree <base> <rel>... : NUL records of every entry (type, mode, link count, path), the
  # sha256 of regular files and symlink targets: detects content, mode, hard-link and structure changes
  local base="$1"; shift; (( $# )) || return 0
  (cd "$base" && find "${@/#/./}" -printf '%y %m %n %p\0' | LC_ALL=C sort -z
   find "${@/#/./}" -type f -print0 | LC_ALL=C sort -z | xargs -0 -r sha256sum -z --
   find "${@/#/./}" -type l -printf 'link %p\0%l\0' | LC_ALL=C sort -z)
}
aks_list_files() { # aks_list_files <base> <rel>... : NUL records "sha256  name" of every regular file (sorted)
  local base="$1"; shift; (( $# )) || return 0
  (cd "$base" && find "${@/#/./}" -type f -printf '%p\0' | sed -z 's#^\./##' | LC_ALL=C sort -z | xargs -0 -r sha256sum -z --)
}
