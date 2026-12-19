# shellcheck shell=bash
# Shared functions for tooling/install-agent-setup.sh and tooling/backup-agent-setup.sh. Sourced, never executed.
# Callers define aks_die <message> [exit code].
# Design v8 (owner decision after Codex review 4): nothing here deletes, moves or overwrites existing files. The
# backup script writes one new encrypted archive and verifies it; the installer writes only into absent or empty
# destinations. Policy in one place: canonical home, containment (no symlinked ancestors inside the home), one
# non-truncating lock, age identity location and permissions, trusted tool resolution (fixed PATH, root-owned,
# package-owned; age also checked by behaviour), NUL-delimited file lists (any file name round-trips).

AKS_SAFE_PATH=/usr/local/bin:/usr/bin:/bin
AKS_BASE_MANAGED=(.claude .claude.json .config/ak-setup .config/ak-default)
# shellcheck disable=SC2034  # used by the sourcing scripts
AKS_FILE_MANAGED=(.claude.json)   # managed destinations that are files, never directories
# shellcheck disable=SC2034  # used by the sourcing scripts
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

aks_canon_home() { # aks_canon_home <dir> : sets H to the canonical home
  [[ "$1" == /* && -d "$1" ]] || aks_die "home must be an existing absolute directory: $1" 64
  H="$(realpath -e -- "$1")" || aks_die "cannot resolve the home: $1" 64
  [[ "$H" != / ]] || aks_die "the home resolves to /" 64
  [[ "$(stat -c %u -- "$H")" == "$(id -u)" ]] || aks_die "the home is not owned by you: $H" 64
}
aks_contained() { # aks_contained <rel> : relative, no "." or ".." component, no symlink on $H/<rel>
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

# Trusted directories (R-86): a directory that already exists on the way to a managed destination or a backup must be
# a real directory owned by you and writable by nobody else. Group write is accepted only for your user private
# group (group named like you, gid = your primary gid, no other members), the usual umask 002 layout.
aks_dir_trusted() { # aks_dir_trusted <dir>
  local u g m gent
  [[ -d "$1" && ! -L "$1" ]] || return 1
  read -r u g m < <(stat -c '%u %g %a' -- "$1") || return 1
  [[ "$u" == "$(id -u)" ]] || return 1
  (( (8#$m & 8#002) == 0 )) || return 1
  if (( (8#$m & 8#020) != 0 )); then
    gent="$(getent group "$g")" || return 1
    [[ "$g" == "$(id -g)" && "${gent%%:*}" == "$(id -un)" ]] || return 1
    [[ -z "${gent##*:}" || "${gent##*:}" == "$(id -un)" ]] || return 1
  fi
}
aks_trusted_rel() { # aks_trusted_rel <rel> : the home and every existing directory on $H/<rel> (itself included) pass
  local p="$H" part rest="$1"   # aks_dir_trusted; an existing component other than the last must be a directory
  aks_dir_trusted "$H" || return 1
  while [[ -n "$rest" ]]; do
    part="${rest%%/*}"; if [[ "$rest" == */* ]]; then rest="${rest#*/}"; else rest=""; fi
    [[ -n "$part" ]] || continue
    p="$p/$part"
    [[ -e "$p" || -L "$p" ]] || return 0
    if [[ -n "$rest" || -d "$p" ]]; then aks_dir_trusted "$p" || return 1; fi
  done
  return 0
}
aks_require_trusted() { local r; for r in "$@"; do aks_trusted_rel "$r" || aks_die "refusing: $r or a directory above it is not a directory you own that only you can write (group or other writable, foreign owner, or a file in the way); nothing was changed" 65; done; }

# Remove a private work tree (R-93): extracted directories may be read-only, so owner rwx is restored on directories
# first (find does not follow symlinks; pre-order, so each directory is opened after its own chmod). Fails when
# anything is left.
aks_rmtree() { # aks_rmtree <dir>
  [[ -e "$1" || -L "$1" ]] || return 0
  [[ -L "$1" ]] || find "$1" -type d ! -perm -u=rwx -exec chmod u+rwx -- {} \; 2>/dev/null
  rm -rf -- "$1" 2>/dev/null
  [[ ! -e "$1" && ! -L "$1" ]]
}

# Lock: a directory created with mkdir (atomic, never truncates), held with flock on a read-only fd to the directory;
# the inode is re-checked after locking; removed on exit.
aks_lock() {
  AKS_LOCKDIR="$H/.ak-setup.lock.d"; AKS_LOCK_HELD=0
  if ! mkdir -m 700 -- "$AKS_LOCKDIR" 2>/dev/null; then
    [[ -d "$AKS_LOCKDIR" && ! -L "$AKS_LOCKDIR" && "$(stat -c %u -- "$AKS_LOCKDIR")" == "$(id -u)" ]] \
      || aks_die "lock path $AKS_LOCKDIR exists and is not your directory; nothing was changed"
  fi
  exec 9<"$AKS_LOCKDIR" || aks_die "cannot open the lock directory"
  flock -n 9 || aks_die "another agent-setup run is active for this home (lock $AKS_LOCKDIR)"
  [[ "$(stat -L -c %i /dev/fd/9)" == "$(stat -c %i -- "$AKS_LOCKDIR" 2>/dev/null)" ]] || aks_die "the lock was replaced while acquiring it; retry"
  AKS_LOCK_HELD=1
}
aks_unlock() { if [[ "${AKS_LOCK_HELD:-0}" == 1 ]]; then rmdir -- "$AKS_LOCKDIR" 2>/dev/null; AKS_LOCK_HELD=0; fi; return 0; }

# Age identity: outside the home, not volatile; an existing file must be yours and not group/other readable.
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

# Tools: resolved from a fixed PATH, root-owned on a trusted path and owned by an installed package. Production age is
# also checked by behaviour (real encryption: header, plaintext absent from ciphertext, an unrelated identity cannot
# decrypt). Modes: base (zstd, tar, python3), prod (base + age), testdir (base + age from a dir; behaviour checks on,
# provenance off; test homes only).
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
aks_tools() { # aks_tools <base|prod|testdir> [dir] : sets ZSTD TAR PY (and AGE AGE_KEYGEN) and AKS_TOOL_RECORD
  local mode="$1" dir="${2:-}" t p pk
  AKS_TOOL_RECORD=""
  # Environment that changes archive, compression or interpreter behaviour is cleared.
  unset TAR_OPTIONS TAPE ZSTD_CLEVEL ZSTD_NBTHREADS POSIXLY_CORRECT PYTHONPATH PYTHONHOME PYTHONSTARTUP
  for t in zstd tar python3; do
    p="$(aks_resolve_tool "$t")" || aks_die "$t not found as a root-owned binary on $AKS_SAFE_PATH" 69
    pk="$(aks_pkg "$p")" || aks_die "$p is not owned by an installed package" 69
    if [[ "$t" == python3 ]]; then PY="$p"; else printf -v "${t^^}" '%s' "$p"; fi
    AKS_TOOL_RECORD+="$t $p sha256=$(sha256sum < "$p" | cut -d' ' -f1) package=$pk"$'\n'
  done
  case "$mode" in
    base) ;;
    prod)
      for t in age age-keygen; do
        p="$(aks_resolve_tool "$t")" || aks_die "$t not found as a root-owned package binary on $AKS_SAFE_PATH" 69
        pk="$(aks_pkg "$p")" || aks_die "$p is not owned by an installed package (provenance unknown)" 69
        if [[ "$t" == age ]]; then AGE="$p"; else AGE_KEYGEN="$p"; fi
        AKS_TOOL_RECORD+="$t $p sha256=$(sha256sum < "$p" | cut -d' ' -f1) package=$pk"$'\n'
      done;;
    testdir)
      AGE="$dir/age"; AGE_KEYGEN="$dir/age-keygen"
      [[ -x "$AGE" && -x "$AGE_KEYGEN" ]] || aks_die "test age binaries missing in $dir" 69
      AKS_TOOL_RECORD+="age $AGE (TEST)"$'\n'"age-keygen $AGE_KEYGEN (TEST)"$'\n';;
    *) aks_die "internal: unknown tool mode $mode";;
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
aks_list_files() { # aks_list_files <base> <rel>... : NUL records "sha256  name" of every regular file (sorted)
  local base="$1"; shift; (( $# )) || return 0
  (cd "$base" && find "${@/#/./}" -type f -printf '%p\0' | sed -z 's#^\./##' | LC_ALL=C sort -z | xargs -0 -r sha256sum -z --)
}

# Tree comparison (resolved python3, isolated mode): every entry under the given relative roots of <a> and <b> must
# match in type, mode, bytes, symlink target (one framed record per path) and hard-link grouping; the NUL file list
# must equal the regular files of <a> and their hashes. Never follows symlinks; never opens non-regular files.
AKS_PYCOMPARE='
import sys, os, stat, hashlib
def die(m):
    print(m); sys.exit(1)
def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()
def snap(base, roots):
    out, groups = {}, {}
    def add(rel):
        p = os.path.join(base, rel); st = os.lstat(p); m = stat.S_IMODE(st.st_mode)
        if stat.S_ISLNK(st.st_mode): out[rel] = ("l", m, os.readlink(p))
        elif stat.S_ISDIR(st.st_mode): out[rel] = ("d", m)
        elif stat.S_ISREG(st.st_mode):
            out[rel] = ("f", m, sha(p)); groups.setdefault((st.st_dev, st.st_ino), []).append(rel)
        else: out[rel] = ("x", m)
    for r in roots:
        if not os.path.lexists(os.path.join(base, r)): continue
        add(r)
        if os.path.isdir(os.path.join(base, r)) and not os.path.islink(os.path.join(base, r)):
            for d, dirs, files in os.walk(os.path.join(base, r)):
                for n in dirs + files:
                    add(os.path.relpath(os.path.join(d, n), base))
    links = sorted(tuple(sorted(g)) for g in groups.values() if len(g) > 1)
    return out, links
a, b, lst, roots = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
sa, la = snap(a, roots); sb, lb = snap(b, roots)
if set(sa) != set(sb): die("entry names differ")
for k in sa:
    if sa[k] != sb[k]: die("entry differs in type, mode, bytes or link target")
if la != lb: die("hard-link groups differ")
recs = {}
for rec in open(lst, "rb").read().split(b"\0"):
    if not rec: continue
    if len(rec) < 67 or rec[64:66] != b"  ": die("malformed file list record")
    recs[os.fsdecode(rec[66:])] = rec[:64].decode("ascii", "replace")
files = {k: v[2] for k, v in sa.items() if v[0] == "f"}
if recs != files: die("file list differs from the archive")
'
aks_compare() { "$PY" -I -c "$AKS_PYCOMPARE" "$@"; }
