#!/usr/bin/env bash
# Runs release.sh, copy.sh and the blocks of owner-release.md and owner-copy.md as they are written, without GitHub: the repository is a local
# bare one that a stand-in for ssh reaches, the signing keys are new throwaway keys, and `gh` is a stand-in that writes down its calls. Every
# command runs in an empty environment with a home of its own. Each block goes into an interactive bash and an interactive zsh, as a paste would.
# Nothing is signed with a real key, pushed or published. The release commit does not exist yet, so the test makes one of its own on top of the
# tree of HEAD: the approval rows, the version constants, the lists of released names, the texts, and the release folder and VERSION as they are
# in the working copy. It starts the gate on that commit to take the real first lines of its result, ends it after the first step, and writes the
# other lines itself: the design system is not built here.
# Usage: bash ai/waves/release-2.1/owner-steps-test.sh            all cases, in bash and in zsh
#        AK_GROUPS="check back" SHELLS=bash bash ...              some groups (shape check tag publish status back copy)
#        bash ai/waves/release-2.1/owner-steps-test.sh --mutate   takes out one protection at a time and expects a case to fail for each
#        KEEP=1 keeps the temporary folder. It is made below TMPDIR.
# shellcheck disable=SC2016 # the stand-ins, hooks and pages hold lines and backticks that this file must not expand
set -uo pipefail
SELF="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)/$(basename -- "${BASH_SOURCE[0]}")"

# The verdict of a mutation run: every mutant must have a failing case. A mutant whose run ended without saying so is a failure of the run
# itself, not a caught mutant (BL-116).
verdict() { # <folder> <number of mutants>
  local i red=0 green=0 crashed=0
  for ((i = 1; i <= $2; i++)); do
    if [[ -s $1/$i.red ]]; then
      red=$((red + 1))
      echo "RED     $(cat "$1/$i.name")"
      echo "          by: $(cat "$1/$i.red")"
    elif [[ -f $1/$i.log ]] && grep -q '^SUMMARY pass=[1-9][0-9]* fail=0 ' "$1/$i.log"; then
      green=$((green + 1))
      echo "GREEN   $(cat "$1/$i.name")"
    else
      crashed=$((crashed + 1))
      echo "CRASHED $(cat "$1/$i.name" 2> /dev/null)"
      tail -n 5 "$1/$i.log" 2> /dev/null | cut -c1-200 | sed 's/^/  | /'
    fi
  done
  echo "MUTATION mutants=$2 red=$red green=$green crashed=$crashed"
  (($2 > 0 && green == 0 && crashed == 0 && red == $2))
}

# One line for each mutant as soon as it ends, so that a stopped run keeps what it has found. The verdict at the end counts.
as_it_comes() { # <folder> <number of the mutant>
  local word=CRASHED
  if [[ -s $1/$2.red ]]; then
    word=RED
  elif [[ -f $1/$2.log ]] && grep -q '^SUMMARY pass=[1-9][0-9]* fail=0 ' "$1/$2.log"; then
    word=GREEN
  fi
  printf '%s ended %s %s: %s\n' "$(date +%H:%M:%S)" "$2" "$word" "$(cat "$1/$2.name")"
}

# ──── mutation run: one inner run of one group for each mutant ────
if [[ "${1:-}" == --mutate && -z "${AK_TRIAL_W:-}" ]]; then
  M="$(mktemp -d "${TMPDIR:-/tmp}/ak-release-mutants.XXXXXX")" || exit 2
  count=0
  running=0
  mutant() { # <file> <group> <what it takes away> <sed script>
    [[ " ${AK_ONLY:-tag check publish status back copy} " == *" $2 "* ]] || return 0
    count=$((count + 1))
    echo "$1: $3" > "$M/$count.name"
    {
      AK_MUTANT="$1|$4" AK_GROUPS="$2" SHELLS=bash AK_VERDICT_FILE="$M/$count.red" bash "$SELF" > "$M/$count.log" 2>&1 < /dev/null
      as_it_comes "$M" "$count"
    } &
    running=$((running + 1))
    if ((running >= ${AK_JOBS:-1})); then
      wait -n || true
      running=$((running - 1))
    fi
  }
  # A mutant says nothing when the cases fail without it: each group runs alone and unchanged first, the way a mutant runs it.
  # AK_ONLY="publish back" runs the mutants of those groups only.
  for group in ${AK_ONLY:-tag check publish status back copy}; do
    if ! AK_GROUPS="$group" SHELLS=bash bash "$SELF" > "$M/baseline.log" 2>&1 < /dev/null; then
      grep -v '^PASS' "$M/baseline.log" | tail -n 30 | cut -c1-200
      echo "the unchanged files do not pass the group $group alone: no mutant was run" >&2
      exit 1
    fi
    tail -n 1 "$M/baseline.log" | cut -c1-200
  done
  # shellcheck disable=SC2016
  {
    mutant release.sh tag 'the commit must be in the history of main' 's/git merge-base --is-ancestor "$commit" "$MAIN" || refuse.*/:/'
    mutant release.sh tag 'the release commit must be in the history (squash)' '/merge-base --is-ancestor "$REL" "$commit" ||/,+1d'
    mutant release.sh tag 'the same files outside ai/' '/\[\[ -n $mine && $mine == "$theirs" \]\]/d'
    mutant release.sh tag 'the approval record and the release folder unchanged' 's/\[\[ $mine == "$theirs" \]\] || refuse "$path at commit.*/:/'
    mutant release.sh tag 'the atomic push of both tags' 's/git push --atomic --no-follow-tags "$URL" "${send\[@\]}"/git push --no-follow-tags "$URL" "${send[@]}"/'
    mutant release.sh tag 'the signature check of a tag' '/ssh-keygen -Y verify -f "$TMP\/signers"/d'
    mutant release.sh check 'the gate result is of the release commit' 's/if \[\[ $head == "$REL" \]\]; then/if true; then/'
    mutant release.sh check 'the gate says overall=PASS' '/refuse "the gate did not pass/d'
    mutant release.sh check 'every step of the gate passed' '/refuse "the gate result does not show the step/d'
    mutant release.sh check 'no failed or draft step' '/refuse "the gate result holds a failed/d'
    mutant release.sh check 'the QA section names this version' '/does not name $DS_VERSION: DS_QA_SECTION/d'
    mutant release.sh check 'the phone result is there' '/does not tell the result of the phone test/d'
    mutant release.sh check 'no text still says that it waits' 's/((found == 0)) || refuse.*/:/'
    mutant release.sh check 'no file missing from the checksum list' 's/if ! cmp -s "$TMP\/files" "$TMP\/listed"; then/if false; then/'
    mutant release.sh check 'the script is the one of the commit' '/\[\[ $MINE == "$OF_COMMIT" \]\]/d'
    mutant release.sh check 'one section for the version' '/has more than one section that starts/d'
    mutant release.sh check 'the phone result opens with Passed' 's/ \&\& $result =~ ^Passed.* \]\] ||$/ ]] ||/'
    mutant release.sh check 'no marked place in the notes' 's/^    hits="$(grep -n -E -- "$marks" .*/    status=1/'
    mutant release.sh check 'SECURITY.md is looked at' 's/"all|SECURITY.md" //'
    mutant release.sh check 'README.md does not offer the release before' 's/pattern+="|$download"/:/'
    mutant checks.mjs check 'the date of the change list' 's/if (coreDate \&\& heading/if (false \&\& heading/'
    mutant checks.mjs check 'the approval row of AK-Core' 's/if (!coreDate) problems.push/if (false) problems.push/'
    mutant checks.mjs check 'a later row that withdraws an approval counts' 's/takesBack.test(row.text)/false/'
    mutant checks.mjs check 'whole version numbers' 's/^const whole = .*/const whole = (name) => new RegExp(literal(name));/'
    mutant release.sh tag 'a tag object names itself' '/does not name a commit under its own name/d'
    mutant release.sh tag 'main records the same before the tags are pushed' 's/^    check_records$/    :/'
    mutant release.sh publish 'the files of an archive are compared' '/cmp -s "$TMP\/want" "$TMP\/have" || refuse/d'
    mutant release.sh publish 'drafts are compared before publishing' \
      '0,/^    verify_release "$line"$/s/^    verify_release "$line"$/    list_releases; state_of "$line"; SEEN[$line]="$ROWS"/'
    mutant release.sh publish 'the text of a release is compared' '/is not the reviewed notes file/d'
    mutant release.sh publish 'the tags are on a tested commit' 's/^  check_commit "$AT"$/  :/'
    mutant release.sh publish 'a look again before each publication' 's/^    look_again$/    :/'
    mutant release.sh publish 'the release that became public is compared' 's/^    \[\[ $STATE == public \&\& .*||$/    true ||/'
    mutant release.sh publish 'the last look at the tags' 's/^    .*on GitHub changed while publishing.*/    :/'
    mutant release.sh publish 'all pages of the list' 's/"$API\/releases" --paginate/"$API\/releases"/'
    mutant release.sh publish 'a public release that lacks a file' '/lacks a file. Tell the agent/d'
    mutant release.sh publish 'no pre-release' 's/\[\[ "$(cut -f 4 <<< "$ROWS")" == false \]\] ||/true ||/'
    mutant release.sh publish 'AK-Core is the latest release' 's/\[\[ $latest == "$CORE_TAG" \]\] ||/true ||/'
    mutant release.sh status 'status compares the tags' '/^cmd_status() {/,/^}/s/^  common_commit$/  :/'
    mutant release.sh status 'status knows of a way back that stopped' '/^cmd_status() {/,/^}/s/\[\[ -e $MARK \]\]/false/'
    mutant release.sh back 'a tag is of this release commit' 's/\[\[ $TAG_RELEASE == "$REL" \]\] ||/true ||/'
    mutant release.sh back 'back keeps a public release without withdraw' 's/\[\[ -z $row || $WITHDRAW == withdraw \]\] ||/true ||/'
    mutant release.sh back 'back wants the right to push' 's/\[\[ $push == true \]\] ||/true ||/'
    mutant release.sh back 'an empty list is no proof' 's/^    \[\[ -z $NAMED \]\] ||$/    true ||/'
    mutant release.sh back 'back removes only titles and files of this release' 's/^    \[\[ -z $UNFIT \]\] ||$/    true ||/'
    mutant release.sh back 'back removes no draft without a tag' 's/^    \[\[ -n ${R\[$line\]} \]\] ||$/    true ||/'
    mutant release.sh back 'back looks again before each removal' 's/^      unchanged$/      :/'
    mutant release.sh back 'back says success only when nothing is left' 's/.*is left\. Run status.*/    :/'
    mutant copy.sh copy 'the committed files are the checked files' 's/^if ! cmp -s "$S\/checked" "$S\/committed"; then/if false; then/'
    mutant copy.sh copy 'the copy is checked by check-copy' '/check-copy.mjs" "$WORK"/d'
    mutant copy.sh copy 'the script is the one of the tag' '/here is not the one of the tag/d'
    mutant copy.sh copy 'the copy is built beside its target' 's/^WORK=.*/WORK="$DIR"/'
    mutant owner-copy.md copy 'the block checks the signature before it runs anything of the tag' '/ssh-keygen -Y verify/d'
    mutant owner-copy.md copy 'the block takes only the tag of that name' '/is not the tag ak-core-v2.1.0/d'
    mutant checks.mjs check 'the newest approval row counts' 's/\.at(-1)/.at(0)/g'
    mutant checks.mjs check 'a withdrawal counts only after the newest approval' 's/number(row) <= number(newest) ||//'
    mutant checks.mjs check 'the two approval rows are never read as a withdrawal' 's/counting.includes(row) ||//'
    mutant checks.mjs check 'release.ts names the newest approval' '/but release.ts names/d'
    mutant checks.mjs check 'the other rows are printed' 's/for (const line of toRead) console.log(line);/;/'
    mutant release.sh check 'the phone paragraph is printed' '/on \&\& !NF { exit }/d'
    mutant release.sh publish 'the record is the one of the release commit before anything is made' 's/^  if ((public < 2)); then record_unchanged; fi$/  :/'
    mutant release.sh publish 'the record is looked at again before each publication' '/^look_again() {/,/^}/s/^  record_unchanged$/  :/'
    mutant release.sh publish 'with both public the record is not looked at' 's/((public < 2))/((public < 3))/'
    mutant release.sh publish 'a release that is not public yet: GitHub can lag' 's/^    \[\[ $STATE != draft \]\] ||$/    true ||/'
    mutant release.sh back 'a last look before the tags are removed' 's/^  unchanged$/  :/'
    mutant release.sh back 'what is left after a removal was proven before' 's/.*grep -qxF -- "$row" <<< .*/          :/'
    mutant release.sh back 'only a clear "not found" counts' 's/if \[\[ "$(cat "$TMP\/view.err")" != .release not found. \]\]; then/if false; then/'
    mutant release.sh status 'status names a title or file that is not of this release' '/^cmd_status() {/,/^}/s/if \[\[ -n $UNFIT \]\]; then odd=.*fi$/:/'
  }
  # Without a mutant, because a second check stands behind it: "the tag is on the checked commit" in tag. A tag that exists is on the commit that
  # both tags stand on (common_commit), and a new tag is made on that commit.
  wait
  verdict "$M" "$count"
  rc=$?
  # shellcheck disable=SC2217 # without a terminal on stdin, rm does not ask
  if [[ "${KEEP:-0}" == 1 ]]; then echo "kept: $M"; else rm -r -- "$M" < /dev/null; fi
  exit "$rc"
fi

# ──── outer part: start again in an empty environment ────
if [[ -z "${AK_TRIAL_W:-}" ]]; then
  W="$(mktemp -d "${TMPDIR:-/tmp}/ak-release-test.XXXXXX")" || exit 2
  W="$(cd -- "$W" && pwd -P)"
  NODE="$(command -v node)" || exit 2
  mkdir -p "$W/bin" "$W/home" "$W/tmp"
  exec env -i "PATH=$W/bin:$(dirname -- "$NODE"):/usr/local/bin:/usr/bin:/bin" "HOME=$W/home" LANG=C.UTF-8 GIT_CONFIG_NOSYSTEM=1 \
    GIT_ALLOW_PROTOCOL=file:ssh "GIT_SSH_COMMAND=$W/bin/ssh" GIT_SSH_VARIANT=ssh "GIT_CEILING_DIRECTORIES=$W" "TMPDIR=$W/tmp" \
    "AK_TRIAL_W=$W" "KEEP=${KEEP:-0}" "AK_MUTANT=${AK_MUTANT:-}" "AK_VERDICT_FILE=${AK_VERDICT_FILE:-}" \
    "AK_GROUPS=${AK_GROUPS:-shape check tag publish status back copy}" "SHELLS=${SHELLS:-bash zsh}" bash "$SELF" "$@"
fi
W=$AK_TRIAL_W
HERE="$(dirname -- "$SELF")"
ROOT="$(git -C "$HERE" rev-parse --show-toplevel)" || exit 2
# shellcheck disable=SC2217 # Git objects are read-only; without a terminal on stdin, rm does not ask
remove() { rm -r -- "$1" 2> /dev/null < /dev/null; }
cleanup() { if [[ "$KEEP" == 1 ]]; then echo "kept: $W"; else remove "$W"; fi; }
trap cleanup EXIT
CT=ak-core-v2.1.0
DT=ak-default-v2.0.1
AKURL=git@github.com:D-Abdullah/Ak-Core.git
FOLDER=ai/waves/release-2.1
GATE_FILE=ai/evidence-staging/ds-2.0.1/release/SUMMARY.txt
DUMMY=dummy-5f1c # stands for a secret in the Git settings: no output may hold it
settings() {
  git config --global user.name Test
  git config --global user.email test@example.invalid
  git config --global init.defaultBranch main
  git config --global commit.gpgsign false
  git config --global tag.gpgsign false
  git config --global gpg.format ssh
}
settings
wants() { [[ " $AK_GROUPS " == *" $1 "* ]]; }

# ──── the stand-ins. Their state is below $GH_STATE: keys, releases/<tag>/ and origin.git, and github/<owner>/<name>.git of a copy ────
# The stand-in for gh has what the real one has and a check can depend on: drafts that only a login with the right to push sees, "release not
# found", ids, the pre-release mark, the latest mark and a list in pages of 30. Switches: GH_NOPUSH, GH_EMPTY (a list that comes back empty),
# GH_PAGE, and GH_ON_EDIT / GH_ON_DELETE: a line of Bash that runs in the state folder right after that step, with the tag as $1.
cat > "$W/bin/ssh" <<'SSH'
#!/usr/bin/env bash
# Stand-in for ssh: serves git@github.com from the local repositories of one case.
set -eu
[[ -z "${SSH_FAIL:-}" ]] || exit 255
args=("$@"); n=${#args[@]}
host=${args[n-2]} command=${args[n-1]}
[[ "$host" == git@github.com ]] || exit 255
verb=${command%% *} path=${command#* }
path=${path#\'} path=${path%\'} path=${path#/}
[[ "$verb" == git-upload-pack || "$verb" == git-receive-pack ]] || exit 255
if [[ "$path" == D-Abdullah/Ak-Core.git ]]; then dir="$GH_STATE/origin.git"; else dir="$GH_STATE/github/$path"; fi
exec "$verb" "$dir"
SSH
cat > "$W/bin/gh" <<'GH'
#!/usr/bin/env bash
# Stand-in for gh. It answers with JSON of the shape of the API and runs the --jq expression of the call with jq.
set -euo pipefail
echo "gh $*" >> "$GH_STATE/gh.log"
if [[ -n "${GH_FAIL:-}" && "$*" == *"$GH_FAIL"* ]]; then echo "gh: HTTP 500" >&2; exit 1; fi
origin="$GH_STATE/origin.git"
answer() { if [[ -n "$jq" ]]; then jq -r "$jq"; else cat; fi; }
jq="" json=""
if [[ "$1" == release ]]; then
  cmd=$2 tag=$3; shift 3
  R="$GH_STATE/releases/$tag"
  repo="" dir="" notes="" title="" latest="" draft=0 undraft=0 verify=0 yes=0 files=()
  while (($#)); do
    case "$1" in
      --repo) repo=$2; shift ;; --json) json=$2; shift ;; --jq) jq=$2; shift ;; --dir) dir=$2; shift ;;
      --title) title=$2; shift ;; --notes-file) notes=$2; shift ;; --verify-tag) verify=1 ;; --draft) draft=1 ;;
      --draft=false) undraft=1 ;; --latest=*) latest=${1#*=} ;; --yes) yes=1 ;; -*) exit 1 ;; *) files+=("$1") ;;
    esac
    shift
  done
  [[ "$repo" == github.com/D-Abdullah/Ak-Core ]] || exit 1
  if [[ "$cmd" != create ]] && { [[ ! -d "$R" ]] || { [[ -n "${GH_NOPUSH:-}" && "$(cat "$R/draft")" == true ]]; }; }; then
    echo "release not found" >&2
    exit 1
  fi
  case "$cmd" in
    create)
      ((verify && draft)) || exit 1
      git -C "$origin" rev-parse -q --verify "refs/tags/$tag" > /dev/null || exit 1
      [[ ! -e "$R" ]] || R="$R~2" # GitHub allows a second draft of one name
      mkdir -p "$R/assets"
      id=$(($(cat "$GH_STATE/releases/.next" 2> /dev/null || echo 100) + 1))
      echo "$id" > "$GH_STATE/releases/.next"
      echo "$id" > "$R/id"
      echo true > "$R/draft"
      printf '%s' "$title" > "$R/title"
      cp "$notes" "$R/notes"
      for f in "${files[@]}"; do
        cp "$f" "$R/assets/"
        [[ "${GH_PARTIAL:-}" != "$tag" ]] || { echo "gh: upload failed" >&2; exit 1; }
      done ;;
    view)
      case "$json" in
        name) jq -n --arg v "$(cat "$R/title")" '{name: $v}' | answer ;;
        body) jq -n --rawfile v "$R/notes" '{body: $v}' | answer ;;
        assets) (cd "$R/assets" && find . -type f | sed 's#^\./##') | jq -Rn '{assets: [inputs | {name: .}]}' | answer ;;
        isDraft) jq -n --argjson v "$(cat "$R/draft")" '{isDraft: $v}' | answer ;;
        databaseId) jq -n --argjson v "$(cat "$R/id" 2> /dev/null || echo 7)" '{databaseId: $v}' | answer ;;
        *) exit 1 ;;
      esac ;;
    upload) for f in "${files[@]}"; do [[ ! -e "$R/assets/${f##*/}" ]] || exit 1; cp "$f" "$R/assets/"; done ;;
    download)
      [[ -n "$(ls -A "$R/assets")" ]] || { echo "no assets to download" >&2; exit 1; }
      cp "$R"/assets/* "$dir/"
      if [[ -n "${GH_TAMPER:-}" && -f "$dir/$GH_TAMPER" ]]; then echo changed >> "$dir/$GH_TAMPER"; fi
      if [[ -n "${GH_SWAP:-}" && -f "$dir/$GH_SWAP" ]]; then # the same folder with one file changed
        s="$(mktemp -d)"
        tar -xzf "$dir/$GH_SWAP" -C "$s"
        echo changed >> "$s/${GH_SWAP%.tar.gz}/README.md"
        tar -czf "$dir/$GH_SWAP" -C "$s" "${GH_SWAP%.tar.gz}"
      fi ;;
    edit)
      ((undraft)) || exit 1
      echo false > "$R/draft"
      echo "$latest" > "$R/latest"
      [[ "$latest" != true ]] || echo "$tag" > "$GH_STATE/releases/.latest"
      [[ -z "${GH_MOVE_ON_EDIT:-}" ]] || git -C "$origin" update-ref "refs/tags/$tag" refs/heads/main
      [[ -z "${GH_ON_EDIT:-}" ]] || (cd "$GH_STATE" && bash -c "$GH_ON_EDIT" _ "$tag") ;;
    delete)
      ((yes)) || exit 1
      rm -r "$R" < /dev/null
      [[ ! -e "$R~2" ]] || mv "$R~2" "$R"
      [[ -z "${GH_ON_DELETE:-}" ]] || (cd "$GH_STATE" && bash -c "$GH_ON_DELETE" _ "$tag") ;;
    *) exit 1 ;;
  esac
  exit 0
fi
if [[ "$1 $2" == "repo create" ]]; then
  [[ "$3" == github.com/*/* && "$4" == --private && $# == 4 ]] || exit 1
  B="$GH_STATE/github/${3#github.com/}.git"
  [[ ! -e "$B" ]] || exit 1
  git init -q --bare -b main "$B"
  echo private > "$B/visibility"
  exit 0
fi
[[ "$1 $2 $3" == "api --hostname github.com" ]] || exit 1
path=$4; shift 4
paginate=0
while (($#)); do case "$1" in --jq) jq=$2; shift ;; --paginate) paginate=1 ;; *) exit 1 ;; esac; shift; done
missing() { echo '{"message":"Not Found"}'; echo "gh: Not Found (HTTP 404)" >&2; exit 1; }
case "$path" in
  users/D-Abdullah/ssh_signing_keys) jq -Rn '[inputs | {key: .}]' < "$GH_STATE/keys" | answer ;;
  repos/D-Abdullah/Ak-Core/commits/main) jq -n --arg v "${GH_STALE_MAIN:-$(git -C "$origin" rev-parse refs/heads/main)}" '{sha: $v}' | answer ;;
  repos/D-Abdullah/Ak-Core) jq -n --arg n "${GH_NOPUSH:-}" '{permissions: {push: ($n == "")}}' | answer ;;
  repos/D-Abdullah/Ak-Core/releases/latest)
    t="$(cat "$GH_STATE/releases/.latest" 2> /dev/null)" || missing
    jq -n --arg t "$t" '{tag_name: $t}' | answer ;;
  repos/D-Abdullah/Ak-Core/releases)
    shopt -s nullglob
    page=${GH_PAGE:-30}
    ((paginate == 0)) || page=1000000
    for d in "$GH_STATE"/releases/*; do
      t="${d##*/}"
      [[ -z "${GH_EMPTY:-}" ]] || continue
      [[ -z "${GH_NOPUSH:-}" || "$(cat "$d/draft")" == false ]] || continue
      assets="$(cd "$d/assets" && for f in *; do printf '%s\t%s\n' "$(sha1sum < "$f" | cut -c1-12)" "$f"; done | jq -Rn '[inputs | split("\t") | {id: .[0], name: .[1]}]')"
      jq -n --arg t "${t%~2}" --argjson d "$(cat "$d/draft")" --argjson p "$(cat "$d/prerelease" 2> /dev/null || echo false)" \
        --argjson id "$(cat "$d/id" 2> /dev/null || echo 7)" --arg name "$(cat "$d/title" 2> /dev/null || true)" \
        --arg body "$(cat "$d/notes" 2> /dev/null || true)" --argjson assets "$assets" \
        '{id: $id, tag_name: $t, draft: $d, prerelease: $p, name: $name, body: $body, assets: $assets}'
    done | jq -s ".[0:$page]" | answer ;;
  repos/D-Abdullah/Ak-Core/git/ref/tags/*)
    o="$(git -C "$origin" rev-parse -q --verify "refs/tags/${path##*/}")" || missing
    jq -n --arg v "$o" '{object: {sha: $v}}' | answer ;;
  repos/D-Abdullah/Ak-Core/git/tags/*)
    git -C "$origin" cat-file -e "${path##*/}" || missing
    jq -n --argjson v "${GH_VERIFIED:-true}" '{verification: {verified: $v}}' | answer ;;
  repos/*/*/commits/main)
    p=${path#repos/}
    jq -n --arg v "$(git -C "$GH_STATE/github/${p%/commits/main}.git" rev-parse -q --verify refs/heads/main)" '{sha: $v}' | answer ;;
  repos/*/*)
    B="$GH_STATE/github/${path#repos/}.git"
    [[ -d "$B" ]] || missing
    jq -n --arg v "$(cat "$B/visibility")" '{private: ($v != "public"), visibility: $v}' | answer ;;
  *) exit 1 ;;
esac
GH
chmod +x "$W/bin/ssh" "$W/bin/gh"
[[ "$(command -v gh)" == "$W/bin/gh" ]] || { echo "the stand-in for gh is not first on PATH" >&2; exit 2; }
ssh-keygen -q -t ed25519 -N '' -C test -f "$W/key" || exit 2
ssh-keygen -q -t ed25519 -N '' -C other -f "$W/other-key" || exit 2

# ──── the simulated release commit, on the tree of HEAD (read from this repository, nothing is written into it) ────
COMMON="$(git -C "$ROOT" rev-parse --path-format=absolute --git-common-dir)" || exit 2
HEADTREE="$(git -C "$ROOT" rev-parse 'HEAD^{tree}')" || exit 2
git init -q "$W/src" || exit 2
echo "$COMMON/objects" > "$W/src/.git/objects/info/alternates"
BASE="$(git -C "$W/src" commit-tree "$HEADTREE" -m "test: the tree of HEAD")" || exit 2
git -C "$W/src" update-ref refs/heads/main "$BASE" || exit 2
git -C "$W/src" read-tree main && git -C "$W/src" checkout-index -a || exit 2
mkdir -p "$W/src/$FOLDER"
cp "$HERE"/*.sh "$HERE"/*.md "$HERE"/*.mjs "$W/src/$FOLDER/" || exit 2
cp "$ROOT/VERSION" "$ROOT/SECURITY.md" "$W/src/" || exit 2
if [[ -n "$AK_MUTANT" ]]; then
  f="$W/src/$FOLDER/${AK_MUTANT%%|*}"
  sed -e "${AK_MUTANT#*|}" "$f" > "$W/mutated" || exit 2
  if cmp -s "$W/mutated" "$f"; then echo "the mutant changed nothing" >&2; exit 2; fi
  cp "$W/mutated" "$f"
  case "$f" in *.sh) bash -n "$f" || exit 2 ;; *.mjs) node --check "$f" || exit 2 ;; esac
fi
git -C "$W/src" add -A && git -C "$W/src" commit -q --allow-empty -m "test: the release folder" || exit 2 # empty when HEAD holds it already
PRE="$(git -C "$W/src" rev-parse HEAD)" # before the approvals: main of GitHub before the merge
DS="$W/src/design/ak-default"
sed -i -e "s/^export const VERSION: string = '[^']*'/export const VERSION: string = '2.0.1'/" \
  -e "s/^export const LAST_RELEASE = {[^}]*}/export const LAST_RELEASE = { version: '2.0.1', date: '2027-01-02', decision: 'PD-900' }/" \
  -e "s/^export const RELEASE_STATUS: string = '[^']*'/export const RELEASE_STATUS: string = 'APPROVED by the owner 2027-01-02 (PD-900)'/" "$DS/source/tokens/release.ts"
# What HEAD may hold of the real release already (rows, the entry of the change list, the QA section) is taken out, so that each is there once.
sed -i -e '/The release of AK Default 2\.0\.1 is approved/d' -e '/The release of AK-Core 2\.1\.0 is approved/d' "$W/src/ai/DECISIONS.md"
awk '/^## \[/ { skip = index($0, "## [2.1.0]") == 1 } !skip' "$W/src/CHANGELOG.md" > "$W/changes" && cp "$W/changes" "$W/src/CHANGELOG.md" || exit 2
awk '/^## / { skip = index($0, "## 22. ") == 1 } !skip' "$DS/governance/qa-report.md" > "$W/report" && cp "$W/report" "$DS/governance/qa-report.md" || exit 2
{
  echo '| PD-900 | 2027-01-02 | **The release of AK Default 2.0.1 is approved.** Row of the test. | test |'
  echo '| PD-901 | 2027-01-02 | **The release of AK-Core 2.1.0 is approved.** Row of the test. | test |'
} >> "$W/src/ai/DECISIONS.md"
cat > "$W/lists.mjs" <<'JS'
// Marks every component approved for 2.0.1 and writes the released names from the built files; with a kind, leaves the last name of it out.
import { readFileSync, writeFileSync } from 'node:fs';
const [folder, without] = process.argv.slice(2);
const inventory = `${folder}/foundations/06-component-inventory.md`, list = `${folder}/source/check-released.json`;
const text = readFileSync(inventory, 'utf8').split('\n').map((l) => {
  if (!/^\| [A-Z][A-Za-z0-9]* \| (?!Status)/.test(l)) return l;
  const cells = l.split('|');
  cells[2] = ' APPROVED (2.0.1) ';
  return cells.join('|');
}).join('\n');
writeFileSync(inventory, text);
const released = JSON.parse(readFileSync(list, 'utf8'));
released.version = '2.0.1';
released.components = text.split('\n').filter((l) => /^\| [A-Z][A-Za-z0-9]* \| (?!Status)/.test(l)).map((l) => l.split('|')[1].trim());
released.tokens = [...new Set([...readFileSync(`${folder}/tokens.css`, 'utf8').matchAll(/^\s*(--[a-z0-9-]+)\s*:/gm)].map((m) => m[1]))];
if (without) released[without].pop();
writeFileSync(list, JSON.stringify(released, null, 1) + '\n');
JS
node "$W/lists.mjs" "$DS" || exit 2
awk '/^## \[/ && !done { print "## [2.1.0] — 2027-01-02 — AK-Core\n\n- The entry of the test, with AK Default 2.0.1.\n"; done = 1 } { print }' \
  "$W/src/CHANGELOG.md" > "$W/changes" && cp "$W/changes" "$W/src/CHANGELOG.md" || exit 2
printf '\n## 22. 2.0.1: the section of the test\n\nStatus: APPROVED by the owner 2027-01-02 (PD-900).\n\n**Phone test of the owner.** Passed on two phones, 2027-01-01.\n' \
  >> "$DS/governance/qa-report.md"
sed -i 's/TO-FILL.*/Text of the test./' "$W/src/$FOLDER/notes-ak-core.md" "$W/src/$FOLDER/notes-ak-default.md"
for f in README.md STATUS.md design/README.md design/ak-default/README.md design/ak-default/governance/governance.md \
  design/ak-default/governance/migration.md design/ak-default/governance/phone-test.md design/ak-default/source/templates/gov.md.tpl \
  design/ak-default/foundations/06-component-inventory.md design/ak-default/exports/prompt-digest.txt design/ak-default/tokens.json; do
  sed -i -e 's/[Nn]ot released yet/released/g' -e 's/[Nn]ot yet released/released/g' -e 's/IMPLEMENTED, not released/APPROVED, released/g' \
    -e 's/has not approved/has approved/g' -e 's/pending owner approval/approved/g' \
    -e 's/last released version is 2\.0\.0/last released version is 2.0.1/g' -e 's/last release of AK Default is 2\.0\.0/last release of AK Default is 2.0.1/g' "$W/src/$f"
done
# The sentences of 2026-12-29 that release-commit.md changes, as far as check looks for them.
sed -i -e 's/AK Default, version 2\.0\.0/AK Default, version 2.0.1/' -e 's/ak-default-2\.0\.0/ak-default-2.0.1/g' \
  -e 's/Version 2\.0\.0 passed/The release before it, 2.0.0, passed/' "$W/src/README.md"
sed -i -e 's/"Unreleased"/[2.1.0]/' -e 's/are not released/are approved, not published yet/' "$W/src/STATUS.md"
sed -i -e 's/No version is released yet: use `main`/2.1.x/' "$W/src/SECURITY.md"
sed -i -e 's/last approved release of AK Default is 2\.0\.0/last approved release of AK Default is 2.0.1/' "$W/src/design/README.md"
sed -i -e 's/which waits for the approval of the owner\./which the owner approved./' -e 's/last approved release is `2\.0\.0`/release before it is `2.0.0`/' \
  "$W/src/design/ak-default/README.md"
sed -i -e 's/ Version 2\.0\.1 is a release candidate: its changes wait for the owner (D-07)\.//' \
  "$W/src/design/ak-default/foundations/06-component-inventory.md"
sed -i -e 's/It waits for the approval of the owner\./The owner approved it./' "$W/src/design/ak-default/governance/migration.md"
git -C "$W/src" add -A || exit 2
(cd "$W/src" && bash tooling/validators/ds-checksums.sh) > "$W/sums.log" 2>&1 || { cat "$W/sums.log"; exit 2; }
git -C "$W/src" add -A && git -C "$W/src" commit -q --allow-empty -m "test: the release commit" || exit 2
if wants copy; then # the copy cases need a copy that passes its own check
  # The copy cases test copy.sh, not the copy: check-copy is a stand-in in them, which fails when a case says so. The real one must pass on the
  # release commit before the release; that is task T37, not this test.
  if { node "$W/src/tooling/copy/make-copy.mjs" "$W/probe" && node "$W/src/tooling/copy/check-copy.mjs" "$W/probe"; } > "$W/probe.log" 2>&1; then
    echo "NOTE the real check-copy passes on a copy of this commit; the copy cases run with a stand-in for it"
  else
    echo "NOTE the real check-copy does NOT pass on a copy of this commit ($(tail -n 1 "$W/probe.log")): the copy cases run with a stand-in for it"
  fi
  printf '%s\n' "const bad = process.env.CHECK_COPY_FAIL ? 1 : 0; console.log(JSON.stringify({ check: 'copy', findings: bad })); process.exitCode = bad;" \
    > "$W/src/tooling/copy/check-copy.mjs"
  git -C "$W/src" add -A && git -C "$W/src" commit -q -m "test: a stand-in for check-copy" || exit 2
  [[ ! -e "$W/probe" ]] || remove "$W/probe"
fi
REL="$(git -C "$W/src" rev-parse HEAD)"
git -C "$W/src" checkout -q --detach "$REL" || exit 2
# main is what GitHub makes of the pull request: a merge commit, with the old main first and the release commit second.
MERGE="$(git -C "$W/src" commit-tree "$REL^{tree}" -p "$PRE" -p "$REL" -m "test: the merge of the pull request")" || exit 2
git -C "$W/src" tag ak-default-v2.0.0 "$PRE" || exit 2
git clone -q --bare --local "$W/src" "$W/origin.git" || exit 2
git -C "$W/origin.git" update-ref refs/heads/main "$MERGE" || exit 2
git -C "$W/origin.git" symbolic-ref HEAD refs/heads/main || exit 2

# The real first lines of a gate result of this commit: the gate is started and ended after its first step.
start_gate() {
  local out="$W/gate" pid i
  mkdir -p "$W/gate-tmp"
  (cd "$W/src" && TMPDIR="$W/gate-tmp" exec setsid bash tooling/validators/ds-qa-round.sh "$out") > "$W/gate.log" 2>&1 &
  pid=$!
  for ((i = 0; i < 1200; i++)); do
    grep -q '^00-checksums' "$out/SUMMARY.txt" 2> /dev/null && break
    kill -0 "$pid" 2> /dev/null || break
    sleep 0.1
  done
  kill -- "-$pid" 2> /dev/null
  wait "$pid" 2> /dev/null
  remove "$W/gate-tmp"
  grep -q '^00-checksums *PASS' "$out/SUMMARY.txt" 2> /dev/null
}
start_gate || { cat "$W/gate.log" "$W/gate/SUMMARY.txt"; echo "the gate did not pass its first step" >&2; exit 2; }
GATE_HEADER="$(awk '/^# /' "$W/gate/SUMMARY.txt")"
gate_summary() { # <file> <commit>: a whole green result for that commit, as ds-qa-round.sh writes it
  mkdir -p "$(dirname -- "$1")"
  {
    # For the release commit the lines of the real run stay as they are, so that the form in which the gate names a commit is tested too.
    # shellcheck disable=SC2001
    if [[ $2 == "$REL" ]]; then printf '%s\n' "$GATE_HEADER"; else sed "s/head=[0-9a-f]*/head=$2/" <<< "$GATE_HEADER"; fi
    local step
    for step in 00-checksums 01-build-1 02-build-2 03-determinism 04-rebuild-equals-repo 05-npm-ci-qa 06-playwright-chromium 07-typecheck \
      08-npm-ci-angular 09-npm-ci-expo 10-platforms 11-qa 12-qa-result 13-known-findings; do
      printf '%-28s %s\n' "$step" PASS
    done
    echo 'node=24.0.0 pinned=24.0.0'
    echo 'dirty=0'
    echo 'overall=PASS'
  } > "$1"
}

# ──── results ────
pass=0 fail=0 SH=all T="" RC=0 ended=""
result() { # <0 or 1> <name>
  if [[ "$1" == 0 ]]; then
    pass=$((pass + 1))
    echo "PASS $SH: $2"
    return
  fi
  fail=$((fail + 1))
  echo "FAIL $SH: $2"
  if [[ -n "$T" && -f "$T/err" ]]; then
    echo "  exit $RC"
    grep -E 'REFUSED|STOPPED|rror|fatal' "$T/err" | tail -n 4 | cut -c1-220 | sed 's/^/  | /'
    tail -n 2 "$T/out" | cut -c1-220 | sed 's/^/  | /'
  fi
  if [[ -n "$AK_VERDICT_FILE" ]]; then
    echo "$SH: $2" > "$AK_VERDICT_FILE"
    exit 10
  fi
}
check() { # <name> <condition>...
  local name=$1 c
  shift
  for c in "$@"; do
    if ! eval "$c"; then
      echo "  not true: $c"
      result 1 "$name"
      return
    fi
  done
  result 0 "$name"
}
said() { grep -q -F -- "$1" "$T/out" "$T/err"; }
secret_shown() { grep -q -F -- "$DUMMY" "$T/out" "$T/err"; }
done_() { ! secret_shown && [[ "$RC" == 0 && "$(tail -n 1 "$T/out")" == "$1 complete" ]]; }
stopped() { ! secret_shown && [[ "$RC" != 0 ]] && ! grep -q ' complete$' "$T/out" && said "$1"; }

# ──── one case: an origin, a clone, a home with its own Git settings and key, the state of the stand-in ────
n=0 COPY="" NAME=acct/proj
setup() { # <origin.git to copy> [folder of releases]
  [[ -z "$T" || "$KEEP" == 1 || "$T" != "$W/cases/"* ]] || remove "$T"
  n=$((n + 1))
  T="$W/cases/$n"
  mkdir -p "$T/releases" "$T/github" "$T/tmp" "$T/home/.ssh"
  : > "$T/gh.log"
  export HOME="$T/home"
  settings
  git config --global http.https://example.invalid/.extraheader "Authorization: $DUMMY"
  cp "$W/key" "$T/home/.ssh/id_rsa"
  cp "$W/key.pub" "$T/home/.ssh/id_rsa.pub"
  cut -d ' ' -f 1,2 "$W/key.pub" > "$T/keys"
  cp -a "$1" "$T/origin.git"
  [[ -z "${2:-}" ]] || cp -a "$2/." "$T/releases/"
  git clone -q --no-checkout "$T/origin.git" "$T/repo" && git -C "$T/repo" read-tree HEAD || exit 2
  git -C "$T/repo" remote set-url origin "$AKURL"
  gate_summary "$T/repo/$GATE_FILE" "$REL"
  COPY="$T/project"
}
add_commit() { # <path> <text> [replace]: one more commit on main of origin
  local g="$T/origin.git" blob tree c
  GIT_INDEX_FILE="$T/index" git -C "$g" read-tree main
  blob="$({
    [[ "${3:-}" == replace ]] || git -C "$g" show "main:$1" 2> /dev/null
    [[ -z "$2" ]] || printf '%s\n' "$2"
  } | git -C "$g" hash-object -w --stdin)"
  GIT_INDEX_FILE="$T/index" git -C "$g" update-index --add --cacheinfo "100644,$blob,$1"
  tree="$(GIT_INDEX_FILE="$T/index" git -C "$g" write-tree)"
  c="$(git -C "$g" commit-tree "$tree" -p main -m later)"
  git -C "$g" update-ref refs/heads/main "$c"
}
signed_tag() { # <repository> <name> <key> <target> [release commit that the message names, the tested one when not given]
  git -C "$1" tag -s -u "$3.pub" -m test -m "release commit ${5:-$REL}" "$2" "$4" || exit 2
}
# shellcheck disable=SC2016 # lines for the stand-in, which expands them
MOVE_DS='[[ $1 != ak-default-v2.0.1 ]] || git -C origin.git update-ref refs/tags/ak-default-v2.0.1 refs/heads/main'
withdraw_on_main() { add_commit ai/DECISIONS.md '| PD-902 | 2027-01-03 | **PD-901 is withdrawn: AK-Core 2.1.0 is not released.** | test |'; }
there_release() { [[ -d "$T/releases/$1" ]]; }
drafts_left() { is_draft "$CT" && is_draft "$DT"; }
decoy() { # a rule that sends the address of AK-Core to another repository
  cp -a "$T/origin.git" "$T/decoy-$DUMMY.git"
  git config --global "url.$T/decoy-$DUMMY.git.${1:-insteadOf}" "$AKURL"
}
hook() { # <repository> <name of the hook> <line of sh>
  printf '#!/bin/sh\n%s\n' "$3" > "$1/hooks/$2"
  chmod +x "$1/hooks/$2"
}

block() { # <page> <what follows release.sh"> : the ```bash block of the page that holds that line
  awk -v want="  bash \"\$S/release.sh\" $2" '/^```bash$/ { on = 1; b = ""; hit = 0; next } on && /^```$/ { on = 0; if (hit) printf "%s", b; next }
    on { b = b $0 "\n"; if ($0 == want) hit = 1 }' "$1"
}
paste_() { # <file with a block> [VAR=value ...]: into an interactive shell; sets RC, $T/out and $T/err
  local file=$1
  shift
  local sh=(bash --norc --noprofile -i)
  [[ "$SH" == zsh ]] && sh=(zsh -f -i)
  (cd "$T/repo" && env "HOME=$T/home" "TMPDIR=$T/tmp" "GH_STATE=$T" "$@" setsid -w "${sh[@]}" < "$file") > "$T/out" 2> "$T/err"
  RC=$?
}
PAGE="" AKREL=""
run() { # <tag, publish, status, back or withdraw> [VAR=value ...]; AKREL replaces the id that the owner types, "none" types nothing
  local what=$1 words
  shift
  # shellcheck disable=SC2016
  case "$what" in
    tag | publish | status | back) words="$what "'"${AK_REL}"' ;;
    withdraw) words='back "${AK_REL}" withdraw' ;;
  esac
  {
    case "${AKREL:-}" in
      none) echo ':' ;;
      "") echo "AK_REL=$REL" ;;
      *) echo "AK_REL=$AKREL" ;;
    esac
    block "$PAGE" "$words"
  } > "$T/step.sh"
  paste_ "$T/step.sh" "$@"
}
there() { git -C "$T/origin.git" rev-parse -q --verify "refs/tags/$1" > /dev/null; }
here() { git -C "$T/repo" rev-parse -q --verify "refs/tags/$1" > /dev/null; }
none() { ! there "$CT" && ! there "$DT" && ! here "$CT" && ! here "$DT"; }
both_there() { there "$CT" && there "$DT"; }
object() { git -C "$T/origin.git" rev-parse "refs/tags/$1"; }
at_tag() { git -C "$T/origin.git" rev-parse "$1^{commit}"; }
both_at() { both_there && [[ "$(at_tag "$CT")" == "$1" && "$(at_tag "$DT")" == "$1" ]]; }
is_signed() { git -C "$T/origin.git" cat-file tag "$1" | grep -q 'BEGIN SSH SIGNATURE'; }
is_public() { [[ "$(cat "$T/releases/$1/draft" 2> /dev/null)" == false ]]; }
is_draft() { [[ "$(cat "$T/releases/$1/draft" 2> /dev/null)" == true ]]; }
no_release() { [[ ! -e "$T/releases/$1" ]]; }
nothing_public() { ! is_public "$CT" && ! is_public "$DT"; }
called() { grep -q -F -- "gh $1" "$T/gh.log"; }

# ──── the pages and the verdict, read and not run ────
shape_cases() {
  local page="$HERE/owner-release.md" what words f
  for what in tag publish status back withdraw; do
    # shellcheck disable=SC2016
    case "$what" in withdraw) words='back "${AK_REL}" withdraw' ;; *) words="$what "'"${AK_REL}"' ;; esac
    block "$page" "$words" > "$W/block"
    check "page: the block for $what is one subshell that stops at the first error, without a comment or a placeholder" "[[ -s $W/block ]]" \
      "[[ \$(head -n 1 $W/block) == '(' && \$(tail -n 1 $W/block) == ')' ]]" "grep -q '^  set -eu\$' $W/block" "! grep -q -E '(^|[[:space:]])#|FILL-' $W/block"
  done
  for what in tag publish status back; do
    check "page: it names the last line \"$what complete\", which release.sh prints" "grep -q -F 'Expected last line: \`$what complete\`' $page" \
      "grep -q '^echo \"\$CMD complete\"\$' $HERE/release.sh"
  done
  check "page: the tags go on the newest commit of main, not said to be the merge commit (BL-115)" \
    "tr '\\n' ' ' < $page | grep -q -F 'on the newest commit of \`main\`'" "! grep -q -i -E 'tags? go(es)? on the merge commit' $page"
  check "page: the date of the change list is the date of the approval row, as checks.mjs asks (BL-115)" \
    "grep -q -F 'date of the AK-Core approval row' $page" "grep -q -F 'the date of its approval row' $HERE/checks.mjs"
  check "copy page: it runs the copy.sh of the tag and names its last line" "grep -q -F 'bash \"\$S/copy.sh\" \"\${AK_COPY_DIR}\"' $HERE/owner-copy.md" \
    "grep -q -F 'git show \"\${O}:ai/waves/release-2.1/copy.sh\"' $HERE/owner-copy.md" \
    "grep -q -F 'Expected last line: \`copy complete\`' $HERE/owner-copy.md" "grep -q \"^echo 'copy complete'\$\" $HERE/copy.sh"
  check "copy page: the block checks the signature of the tag before it takes a file from it" \
    "awk '/ssh-keygen -Y verify/ { seen = 1 } /git show .*release-2[.]1/ { n++; if (!seen) bad = 1 } END { exit !(n == 2 && !bad) }' $HERE/owner-copy.md"
  for f in release.sh copy.sh owner-release.md owner-copy.md; do
    check "$f uses no force option, no git -c and no --output" "! grep -q -E -- '--force|--clobber|git (-C [^ ]+ )?-c |--output|git archive [^|]* -o |find .*(-exec|-delete)' $HERE/$f"
  done
  # A mutation run whose group crashed is not a caught mutant (BL-116).
  local v="$W/verdict"
  mkdir -p "$v"
  printf 'a caught mutant\n' > "$v/1.name"
  echo 'some case' > "$v/1.red"
  echo 'a crashed group' > "$v/2.name"
  echo 'syntax error near unexpected token' > "$v/2.log"
  verdict "$v" 2 > "$W/verdict.log"
  local rc=$?
  check "verdict: a crashed group next to a caught mutant fails the run" "[[ $rc != 0 ]]" "grep -q 'mutants=2 red=1 green=0 crashed=1' $W/verdict.log"
  verdict "$v" 1 > "$W/verdict.log"
  rc=$?
  check "verdict: only caught mutants pass" "[[ $rc == 0 ]]"
  verdict "$v" 3 > "$W/verdict.log"
  rc=$?
  check "verdict: a mutant without any log fails the run" "[[ $rc != 0 ]]"
  echo 'SUMMARY pass=3 fail=0 (x)' > "$v/2.log"
  verdict "$v" 2 > "$W/verdict.log"
  rc=$?
  check "verdict: a mutant that no case caught fails the run" "[[ $rc != 0 ]]" "grep -q 'green=1' $W/verdict.log"
  # The pages: no contact with GitHub before the settings of Git were looked at, and what a reader must know before blocks 1 and 2.
  for f in owner-release.md owner-copy.md; do
    awk '/^```bash$/ { on = 1; guard = 0; next } on && /^```$/ { on = 0 } on && /insteadof/ { guard = 1 } on && /git (fetch|clone|push|ls-remote)/ && !guard { print }' "$HERE/$f" > "$W/unguarded"
    check "page $f: each block looks at the address rules before it first reaches GitHub" "[[ ! -s $W/unguarded ]]" "grep -q 'insteadof' $HERE/$f"
  done
  check "page: before block 1 it says that a pushed tag or a public release cannot be called back" \
    "sed -n '/^## 1\./q;p' $page | tr '\\n' ' ' | grep -q 'cannot be called back from those who have it'"
  check "page: the owner's step of the order table names block 0" "grep -q '^| 5 |.*block 0' $page"
  check "page: it says when a new release commit needs a new word of the owner" "tr '\\n' ' ' < $page | grep -q 'say the two sentences again'" \
    "tr '\\n' ' ' < $page | grep -q 'the content is unchanged'" "tr '\\n' ' ' < $page | grep -q 'cannot see this difference'"
  check "page: until publish complete nothing that changes the decisions is merged" \
    "tr '\\n' ' ' < $page | grep -q -F 'merge nothing into \`main\` that changes \`ai/DECISIONS.md\`'"
  check "page: the agent runs the real check of a copy on the release commit" "grep -q -F 'node tooling/copy/check-copy.mjs' $page"
  check "release.sh and the page send a stop to the same place" "grep -q 'STOPPED:.*run block 3.*table' $HERE/release.sh" "grep -q 'what the table says' $page"
  check "SECURITY.md says nothing that the release makes false" "! grep -q -E 'has no release of product code|is .0\\.0\\.0.' $ROOT/SECURITY.md" \
    "grep -q 'ak-core-v' $ROOT/SECURITY.md"
}

# ──── release.sh check, on commits of its own ────
run_check() { # <commit>
  mkdir -p "$W/checking/home" "$W/checking/tmp"
  : > "$W/checking/gh.log"
  (cd "$W/src" && env "HOME=$W/checking/home" "TMPDIR=$W/checking/tmp" "GH_STATE=$W/checking" bash "$FOLDER/release.sh" check "$1") > "$T/out" 2> "$T/err"
  RC=$?
}
VARIANT=""
variant() { git -C "$W/src" checkout -q --detach "$REL" || exit 2; } # then edit, then `seal`
seal() {
  git -C "$W/src" add -u && git -C "$W/src" commit -q -m "test: a variant" || exit 2
  VARIANT="$(git -C "$W/src" rev-parse HEAD)"
  git -C "$W/src" checkout -q --detach "$REL" || exit 2
  # the script that runs is the one of REL, which every variant keeps
  gate_summary "$W/src/$GATE_FILE" "$VARIANT"
}
refused() { # <name> <words of the refusal>: check of the last variant
  run_check "$VARIANT"
  check "check refuses: $1" "stopped '$2'"
}
passes() {
  run_check "$VARIANT"
  check "check passes: $1" "done_ check"
}
gate_case() { # <name> <words> <sed script on a whole green result of the release commit>
  gate_summary "$W/src/$GATE_FILE" "$REL"
  sed -i -e "$3" "$W/src/$GATE_FILE"
  run_check "$REL"
  check "check refuses: $1" "stopped '$2'"
}
check_cases() {
  local f line qa=design/ak-default/governance/qa-report.md notes="$FOLDER/notes-ak-core.md" ds=design/ak-default
  T="$W/check-case"
  mkdir -p "$T"
  check "gate: a real run of ds-qa-round.sh names the whole id of the commit it ran on" "grep -q -E 'head=$REL( |\$)' <<< \"\$GATE_HEADER\""
  gate_summary "$W/src/$GATE_FILE" "$REL"
  run_check "$REL"
  check "check: good, all 14 steps of the gate read, and nothing outside is called" "done_ check" "[[ ! -s $W/checking/gh.log ]]" "said 'passed (14 steps)'"
  rm -- "$W/src/$GATE_FILE"
  run_check "$REL"
  check "check refuses: no gate result" "stopped 'the result of the full gate is missing'"
  gate_summary "$W/src/$GATE_FILE" "$PRE"
  run_check "$REL"
  check "check refuses: the gate result of an older commit (BL-115)" "stopped 'belongs to another commit ($PRE)'"
  variant
  echo x >> "$W/src/ai/HANDOFF.md"
  seal
  gate_summary "$W/src/$GATE_FILE" "$REL"
  run_check "$VARIANT"
  check "check refuses: a newer commit with the gate result of the one before" "stopped 'belongs to another commit ($REL)'"
  gate_case "a draft run of the gate" 'does not end with the one line overall=PASS' 's/^overall=PASS/overall=DRAFT-PASS/'
  gate_case "a gate that failed as a whole" 'does not end with the one line overall=PASS' 's/^overall=PASS/overall=FAIL/'
  # shellcheck disable=SC2016 # a sed script
  gate_case "a line after the result" 'does not end with the one line overall=PASS' '$a later text'
  gate_case "a failed step under overall=PASS" 'holds a failed or a draft step' 's/^11-qa .*/11-qa                        FAIL (1)/'
  gate_case "a step that the result does not show" 'does not show the step 11-qa' '/^11-qa /d'
  gate_case "a run with uncommitted changes" 'no line dirty=0' 's/^dirty=0/dirty=1/'
  gate_case "a result that names no commit" 'it names none' 's/head=[0-9a-f]*//'
  gate_case "an empty result" 'it names none' 'd'
  gate_summary "$W/src/$GATE_FILE" "$REL"
  run_check "${REL:0:12}"
  check "check refuses: a shortened id" "stopped 'the whole id'"
  echo '# changed here' >> "$W/src/$FOLDER/release.sh"
  run_check "$REL"
  check "check refuses: a script that is not the one of the commit" "stopped 'is not the one of commit'"
  git -C "$W/src" checkout -q HEAD -- "$FOLDER/release.sh"

  variant; sed -i '/^| PD-901 |/d' "$W/src/ai/DECISIONS.md"; seal; refused "no approval row of AK-Core" 'must hold a row whose decision starts'
  variant; echo '| PD-902 | 2027-01-03 | The release of AK-Core 2.1.0 is approved. | test |' >> "$W/src/ai/DECISIONS.md"; seal; refused "a newer approval row of AK-Core whose date the change list does not carry" 'the date of its approval row'
  variant; sed -i 's/\*\*The release of AK-Core 2\.1\.0 is approved\.\*\*/The release of AK-Core 2.1.0 is approved? No./' "$W/src/ai/DECISIONS.md"; seal; refused "an approval that is a question" 'must hold a row whose decision starts'
  variant; sed -i '/^| PD-900 |/d' "$W/src/ai/DECISIONS.md"; seal; refused "no approval row of the design system" 'has no such row'
  variant; sed -i -e "/^export const \(VERSION\|LAST_RELEASE\)/ s/2\.0\.1/2.0.0/" "$W/src/$ds/source/tokens/release.ts"; seal; refused "the design system is still at 2.0.0" 'the release commit of the design system is missing'
  variant; echo 0.0.0 > "$W/src/VERSION"; seal; refused "VERSION is another" 'VERSION of the release commit says'
  variant; sed -i 's/^## \[2\.1\.0\] — 2027-01-02/## [2.1.0] — 2027-01-03/' "$W/src/CHANGELOG.md"; seal; refused "another date in the change list (BL-115)" 'must carry the date of its approval row'
  variant; sed -i 's/^## \[2\.1\.0\].*/## [Unreleased]/' "$W/src/CHANGELOG.md"; seal; refused "no heading in the change list" 'must hold one heading'
  variant; sed -i 's/with AK Default 2\.0\.1/alone/' "$W/src/CHANGELOG.md"; seal; refused "the change list does not name the design system" 'does not name "AK Default 2.0.1"'
  variant; echo 'TO-FILL: more.' >> "$W/src/$notes"; seal; refused "notes that are not finished" "$notes:"
  variant; sed -i '1s/.*/# AK-Core 2.0.0/' "$W/src/$notes"; seal; refused "notes of another version" 'must start with the line'
  variant; echo '# AK-Core 2.1.0' > "$W/src/$notes"; seal; refused "notes that are only a title" 'says nothing below its title'
  variant; git -C "$W/src" rm -q "$notes"; seal; refused "no notes" 'the release commit has no'
  for f in README.md STATUS.md design/README.md $ds/README.md $ds/governance/phone-test.md $ds/foundations/06-component-inventory.md \
    $ds/exports/prompt-digest.txt $ds/tokens.json "$FOLDER/notes-ak-default.md" $ds/governance/governance.md \
    $ds/source/templates/gov.md.tpl $ds/governance/migration.md CHANGELOG.md $qa; do
    case "$f" in
      *governance.md | *gov.md.tpl | *migration.md) line='2.0.1 is not released yet.' ;;
      design/README.md) line='The last release of AK Default is 2.0.0 (tag x).' ;;
      *) line='This release is not released yet.' ;;
    esac
    variant
    case "$f" in
      CHANGELOG.md) sed -i "/^## \[2\.1\.0\]/a $line" "$W/src/$f" ;;
      *) printf '%s\n' "$line" >> "$W/src/$f" ;; # the section of qa-report.md is the last one of the file
    esac
    seal
    refused "a waiting text in $f" "$f:"
  done
  # The sentences as the files of 2026-12-29 hold them, each alone in its file.
  while IFS='|' read -r f line; do
    variant
    case "$f" in
      CHANGELOG.md) sed -i "/^## \[2\.1\.0\]/a $line" "$W/src/$f" ;;
      *) printf '%s\n' "$line" >> "$W/src/$f" ;;
    esac
    seal
    refused "today's sentence of $f: ${line:0:60}" "$f:"
  done <<'TODAY'
STATUS.md|What 2.1.0 changes: CHANGELOG.md, "Unreleased".
STATUS.md|2.1.0 and 2.0.1 are not released
SECURITY.md|AK-Core: No version is released yet: use `main`
CHANGELOG.md|AK-Core 2.1.0, with the design system patch AK Default 2.0.1. Not released.
README.md|The design system AK Default, version 2.0.0 ([releases](https://github.com/D-Abdullah/Ak-Core/releases))
README.md|To use it without the rest of AK-Core, download `ak-default-2.0.0.tar.gz` and `SHA256SUMS`
README.md|cd ak-default-2.0.0
README.md|Version 2.0.0 passed its automatic checks and was tried on an iPhone and an Android phone, acceptable on both.
design/README.md|The last approved release of AK Default is 2.0.0 (its tag is `ak-default-v2.0.0`).
design/ak-default/README.md|Release: this folder holds `2.0.1`, which waits for the approval of the owner.
design/ak-default/README.md|The last approved release is `2.0.0` (2026-12-27, PD-186).
design/ak-default/governance/migration.md|2.0.1 is a patch. It waits for the approval of the owner.
design/ak-default/foundations/06-component-inventory.md|Version 2.0.1 is a release candidate: its changes wait for the owner (D-07).
TODAY
  variant
  printf '\n## [1.0.1] older\n\nAK Default 2.0.0 is not released yet.\n' >> "$W/src/CHANGELOG.md"
  sed -i 's/^## 22\. /## 21b. old\n\nStatus: IMPLEMENTED, not released.\n\n&/' "$W/src/$qa"
  echo '| 0.11.0 | IMPLEMENTED; not released yet |' >> "$W/src/$ds/governance/governance.md"
  echo 'AK Default 2.0.1, approved by the owner, not published yet; the last published version is 2.0.0.' >> "$W/src/STATUS.md"
  git -C "$W/src" add -u && (cd "$W/src" && bash tooling/validators/ds-checksums.sh) > "$W/sums.log" 2>&1 || exit 2 # design files changed
  seal
  passes "history lines that say what waited then, and a status that says not published yet"

  check "check: the older section of the QA report has a phone result of its own" "[[ \$(grep -c '^\*\*Phone test of the owner\.\*\*' $W/src/$qa) -ge 2 ]]"
  variant; sed -i '/^## 22\. /,$ { /^\*\*Phone test of the owner/d }' "$W/src/$qa"; seal; refused "a phone result only in an older section (BL-116)" 'does not tell the result of the phone test'
  variant; sed -i '/^## 22\. /,$ s/^\(\*\*Phone test of the owner\.\*\*\).*/\1 /' "$W/src/$qa"; seal; refused "an empty phone result" 'does not tell the result of the phone test'
  variant; sed -i 's/^## 22\. 2\.0\.1:/## 22. 2.0.0:/' "$W/src/$qa"; seal; refused "the section is of another version" 'does not name 2.0.1'
  variant; sed -i 's/^## 22\. /## 23. /' "$W/src/$qa"; seal; refused "no section for this version" 'has no section that starts'
  for f in components tokens; do
    variant; node "$W/lists.mjs" "$W/src/$ds" "$f"; seal; refused "a list of released names that lacks one of the $f" "$f differ"
  done
  variant; sed -i '0,/| APPROVED (2\.0\.1) |/s//| APPROVED (2.0.0); changes wait |/' "$W/src/$ds/foundations/06-component-inventory.md"; seal; refused "a component that is not approved for 2.0.1" 'not APPROVED (2.0.1)'
  variant; echo '/* later */' >> "$W/src/$ds/tokens.css"; seal; refused "a design file that the checksum list does not fit" 'does not fit the files'
  variant; echo x > "$W/src/$ds/extra.md"; git -C "$W/src" add "$ds/extra.md"; seal; refused "a design file that the checksum list does not name" 'does not name each file'
  variant; sed -i '1p;2d' "$W/src/$ds/SHA256SUMS"; seal; refused "a checksum list with one file twice and another left out" 'does not name each file'

  gate_summary "$W/src/$GATE_FILE" "$REL"
  run_check "$REL"
  check "check: its last lines say that it did not look whether the commit is on main" "done_ check" "said 'not looked at: whether this commit is on main'"
  # One section, whole numbers, a passed phone test. The list of checksums is made again, so that only the named check can refuse.
  sealed() { git -C "$W/src" add -u && (cd "$W/src" && bash tooling/validators/ds-checksums.sh) > "$W/sums.log" 2>&1 || exit 2; seal; }
  variant; sed -i '/^## 22\. /,$ { /^\*\*Phone test of the owner/d }' "$W/src/$qa"
  printf '\n## 22. 2.0.0: an older one\n\n**Phone test of the owner.** Passed long ago.\n' >> "$W/src/$qa"; sealed
  refused "two sections of the version, the result in the older one" 'more than one section'
  variant; sed -i 's/^## 22\. 2\.0\.1:/## 22. 2.0.10:/' "$W/src/$qa"; sealed; refused "a section of 2.0.10" 'does not name 2.0.1'
  variant; sed -i 's/with AK Default 2\.0\.1/with AK Default 2.0.10/' "$W/src/CHANGELOG.md"; seal; refused "a change list that names 2.0.10" 'does not name "AK Default 2.0.1"'
  for line in 'Failed on the only phone.' 'Pending.' 'Not done.'; do
    variant; sed -i "/^## 22\. /,\$ s/^\(\*\*Phone test of the owner\.\*\*\).*/\1 $line/" "$W/src/$qa"; sealed
    refused "the phone result \"$line\"" 'does not open with "Passed"'
  done
  for line in 'TODO: say more.' 'It has <NUMBER> parts.' 'See FILL-NAME.'; do
    variant; echo "$line" >> "$W/src/$notes"; seal; refused "notes with a marked place: $line" "$notes:"
  done
  variant; echo '| PD-902 | 2027-01-03 | **PD-901 is withdrawn: AK-Core 2.1.0 is not released.** | test |' >> "$W/src/ai/DECISIONS.md"; seal
  refused "a later row that withdraws the approval of AK-Core" 'withdraws an approval'
  variant; echo '| PD-902 | 2027-01-03 | The approval of AK Default 2.0.1 is revoked. | test |' >> "$W/src/ai/DECISIONS.md"; seal
  refused "a later row that revokes the approval of the design system" 'withdraws an approval'
  variant; echo '| PD-902 | 2027-01-03 | The old home page is withdrawn. Row PD-12 is cancelled. | test |' >> "$W/src/ai/DECISIONS.md"
  echo '| PD-903 | 2027-01-03 | The work on page 4 is stopped. | test |' >> "$W/src/ai/DECISIONS.md"; seal
  passes "later rows that withdraw something else and name no release"
  # Only clear words refuse; the other later rows that name an approval or a release are printed for a reader.
  variant; echo '| PD-902 | 2027-01-03 | AK-Core 2.1.0: the plan to cancel the newsletter stands. | test |' >> "$W/src/ai/DECISIONS.md"; seal
  passes "a harmless row that names the release and has the word cancel"
  variant; sed -i 's/^\(| PD-901 .*approved\.\*\*\).*/\1 Not released yet: the owner does the merge, the tags and AK Default 2.0.1 (PD-900). | test |/' "$W/src/ai/DECISIONS.md"; seal
  passes "the approval row of AK-Core says Not released yet and names the design system"
  variant; sed -i 's/^\(| PD-901 .*approved\.\*\*\).*/\1 The way back would withdraw AK Default 2.0.1 (PD-900) too. | test |/' "$W/src/ai/DECISIONS.md"; seal
  passes "an approval row of this release is never read as a withdrawal"
  variant; echo '| PD-902 | 2027-01-03 | PD-901 no longer stands. | test |' >> "$W/src/ai/DECISIONS.md"
  echo '| PD-903 | 2027-01-03 | AK Default 2.0.1 is on hold. | test |' >> "$W/src/ai/DECISIONS.md"; seal
  passes "rows in other words that name an approval or a release"
  check "check: such rows are printed in full under one line" "said 'read these rows, they came after an approval of this release'" \
    "said '| PD-902 | 2027-01-03 | PD-901 no longer stands. | test |'" "said '| PD-903 | 2027-01-03 | AK Default 2.0.1 is on hold. | test |'"
  variant; echo '| PD-902 | 2027-01-03 | Both approvals are withdrawn. | test |' >> "$W/src/ai/DECISIONS.md"; seal
  passes "a later row without a name"
  check "check: a later row without a name is printed too" "said 'read these rows, they came after an approval of this release'" \
    "said '| PD-902 | 2027-01-03 | Both approvals are withdrawn. | test |'"
  for line in 'The owner takes PD-901 back.' 'The approval of AK Default 2.0.1 is rescinded.' 'AK-Core 2.1.0 is retracted.'; do
    variant; echo "| PD-902 | 2027-01-03 | $line | test |" >> "$W/src/ai/DECISIONS.md"; seal
    refused "the row \"$line\"" 'withdraws an approval'
  done
  # The owner approves again: new rows beside the old ones, and the newest of each line counts.
  approve_again() {
    echo '| PD-960 | 2027-01-05 | **The release of AK Default 2.0.1 is approved.** Said again. | test |' >> "$W/src/ai/DECISIONS.md"
    echo '| PD-961 | 2027-01-05 | **The release of AK-Core 2.1.0 is approved.** Said again. | test |' >> "$W/src/ai/DECISIONS.md"
  }
  follow_ds() {
    sed -i -e "/LAST_RELEASE = /s/2027-01-02/2027-01-05/" -e "/LAST_RELEASE = /s/PD-900/PD-960/" \
      -e "/RELEASE_STATUS/s/2027-01-02 (PD-900)/2027-01-05 (PD-960)/" "$W/src/$ds/source/tokens/release.ts"
  }
  follow_changes() { sed -i 's/^## \[2\.1\.0\] — 2027-01-02/## [2.1.0] — 2027-01-05/' "$W/src/CHANGELOG.md"; }
  variant; approve_again; follow_ds; follow_changes; sealed; passes "new approval rows beside the old ones: the newest of each line counts"
  variant; echo '| PD-950 | 2027-01-04 | **PD-901 is withdrawn.** | test |' >> "$W/src/ai/DECISIONS.md"; approve_again; follow_ds; follow_changes; sealed
  passes "a withdrawal before the newest approval does not count"
  variant; approve_again; follow_ds; follow_changes; echo '| PD-962 | 2027-01-06 | **PD-961 is withdrawn.** | test |' >> "$W/src/ai/DECISIONS.md"; sealed
  refused "a withdrawal after the newest approval" 'withdraws an approval'
  variant; approve_again; follow_changes; seal
  refused "a newer approval of the design system that release.ts does not name" 'the newest approval of AK Default 2.0.1 is PD-960'
  variant; approve_again; follow_ds; sealed; refused "a change list with the date of the older approval row" 'the date of its approval row'
  # The phone result is printed whole: a result can open with Passed and go on otherwise.
  variant; sed -i '/^## 22\. /,$ s/^\*\*Phone test of the owner\.\*\*.*/**Phone test of the owner.** Passed, but the Arabic page failed.\nA second line of the paragraph./' "$W/src/$qa"; sealed
  passes "a result that opens with Passed"
  check "check: it prints the whole paragraph of the phone test under read this" "said 'read this'" "said 'Passed, but the Arabic page failed.'" \
    "said 'A second line of the paragraph.'"
  variant; printf 'AK-Core itself has no release of product code (`VERSION` is `0.0.0`).\n' >> "$W/src/SECURITY.md"; seal
  refused "a SECURITY.md that still says that there is no release" 'SECURITY.md:'
  gate_summary "$W/src/$GATE_FILE" "$REL"
}

# ──── block 1: the tags ────
tag_cases() {
  local v before x
  setup "$W/origin.git"; run tag
  check "tag: good: both tags signed, on GitHub, on the merge commit, verified" "done_ tag" "both_at $MERGE" "is_signed $CT" "is_signed $DT" \
    "called 'api --hostname github.com repos/D-Abdullah/Ak-Core/git/tags/'"
  before="$(object "$CT") $(object "$DT")"
  run tag
  check "tag: a second run only checks" "done_ tag" "said 'nothing is pushed'" "[[ \"\$(object $CT) \$(object $DT)\" == '$before' ]]"

  setup "$W/origin.git"; rm -- "$T/repo/$GATE_FILE"; run tag
  check "tag: no gate result: nothing is signed" "stopped 'the result of the full gate is missing'" none
  setup "$W/origin.git"; gate_summary "$T/repo/$GATE_FILE" "$PRE"; run tag
  check "tag: the gate result of an older commit: nothing is signed" "stopped 'belongs to another commit'" none
  setup "$W/origin.git"; add_commit "$GATE_FILE" "$(cat "$T/repo/$GATE_FILE")" replace; rm -- "$T/repo/$GATE_FILE"; x="$(git -C "$T/origin.git" rev-parse main)"; run tag
  check "tag: the gate result committed on main only" "done_ tag" "both_at $x"
  setup "$W/origin.git"; add_commit "$GATE_FILE" "$(sed "s/head=[0-9a-f]*/head=$PRE/" "$T/repo/$GATE_FILE")" replace; rm -- "$T/repo/$GATE_FILE"; run tag
  check "tag: only an old gate result, committed on main" "stopped 'belongs to another commit'" none

  setup "$W/origin.git"; git -C "$T/origin.git" update-ref refs/heads/main "$(git -C "$T/origin.git" commit-tree "$REL^{tree}" -p "$PRE" -m squashed)"; run tag
  check "tag: a squash merge (BL-115)" "stopped 'is not in the history of'" "said 'merge commit'" none
  setup "$W/origin.git"; git -C "$T/origin.git" update-ref refs/heads/main "$PRE"; run tag
  check "tag: the pull request is not merged" "stopped 'is not in the history of'" none
  setup "$W/origin.git"; add_commit ai/HANDOFF.md x; x="$(git -C "$T/origin.git" rev-parse main)"; run tag
  check "tag: records changed after the merge: the tags go on the newest main (BL-115)" "done_ tag" "both_at $x" "[[ $x != $MERGE ]]"
  setup "$W/origin.git"; add_commit tooling/later.sh x; run tag
  check "tag: code changed on main after the release commit" "stopped 'does not hold the same files'" none
  setup "$W/origin.git"; add_commit ai/DECISIONS.md '| PD-903 | 2027-01-03 | PD-901 is withdrawn. | t |'; run tag
  check "tag: a later decision on main" "stopped 'ai/DECISIONS.md at commit'" none
  setup "$W/origin.git"; add_commit "$FOLDER/notes-ak-core.md" 'a later line'; run tag
  check "tag: the release folder changed on main" "stopped 'ai/waves/release-2.1 at commit'" none

  setup "$W/origin.git"; git config --global gpg.format openpgp; run tag
  check "tag: Git does not sign with SSH" "stopped 'git config gpg.format ssh'" none
  setup "$W/origin.git"; : > "$T/keys"; run tag
  check "tag: the key is not registered on GitHub" "stopped 'not a registered signing key'" none
  setup "$W/origin.git"; : > "$T/home/.ssh/id_rsa.pub"; run tag
  check "tag: the public key file is empty" "stopped 'there is no public key'" none
  setup "$W/origin.git"; cp "$W/other-key" "$T/home/.ssh/id_rsa"; run tag
  check "tag: the private key does not fit the public key" "stopped 'STOPPED'" "! there $CT" "! there $DT"
  setup "$W/origin.git"; decoy; run tag
  check "tag: a rule that rewrites addresses" "stopped 'rewrites addresses'" none "! git -C $T/decoy-$DUMMY.git rev-parse -q --verify refs/tags/$CT > /dev/null"
  check "tag: with that rule the block does not fetch at all" "[[ ! -e $T/repo/.git/FETCH_HEAD ]]" "[[ ! -s $T/gh.log ]]"
  setup "$W/origin.git"; decoy pushInsteadOf; run tag
  check "tag: a rule that rewrites push addresses" "stopped 'rewrites addresses'" none
  setup "$W/origin.git"; git config --global "remote.$AKURL.pushurl" "$T/elsewhere-$DUMMY.git"; run tag
  check "tag: a remote named like the address" "stopped 'named like the address'" none
  setup "$W/origin.git"; run tag SSH_FAIL=1
  check "tag: GitHub cannot be reached by Git" "stopped 'Could not read from remote repository'" none
  setup "$W/origin.git"; run tag GH_FAIL=releases
  check "tag: the list of releases cannot be read" "stopped 'STOPPED'" none
  setup "$W/origin.git"; run tag "GH_STALE_MAIN=$PRE"
  check "tag: GitHub and the fetch do not agree on main" "stopped 'run it again'" none
  setup "$W/origin.git"; AKREL=FILL-RELEASE-COMMIT run tag
  check "tag: the placeholder is still there" "stopped 'FILL-RELEASE-COMMIT'" "[[ ! -s $T/gh.log ]]" none
  setup "$W/origin.git"; AKREL=none run tag
  check "tag: the id was never typed" "stopped 'AK_REL'" "[[ ! -s $T/gh.log ]]" none

  setup "$W/origin.git"; git -C "$T/origin.git" tag "$CT" main; run tag
  check "tag: an unsigned tag of that name is on GitHub" "stopped 'is not a signed tag'" "! there $DT" "! here $DT"
  setup "$W/origin.git"; signed_tag "$T/origin.git" "$DT" "$W/other-key" "$MERGE"; run tag
  check "tag: a tag on GitHub that another key signed" "stopped 'is not signed with your key'" "! there $CT"
  setup "$W/origin.git"; signed_tag "$T/origin.git" "$DT" "$W/key" "$PRE" "$PRE"; run tag
  check "tag: your tag of an earlier try, on a commit without the release commit" "stopped 'was made for release commit $PRE'" "said 'run back with the release commit that it names'" "! there $CT"
  setup "$W/origin.git"; git -C "$T/origin.git" tag -s -u "$W/key.pub" -m test "$DT" "$MERGE"; run tag
  check "tag: your signed tag that names no release commit" "stopped 'names no release commit'" "! there $CT"
  setup "$W/origin.git"; signed_tag "$T/origin.git" another-name "$W/key" "$MERGE"
  git -C "$T/origin.git" update-ref "refs/tags/$DT" "$(git -C "$T/origin.git" rev-parse refs/tags/another-name)"; run tag
  check "tag: a tag object that names itself otherwise" "stopped 'under its own name'" "! there $CT"

  for x in decision changes; do
    setup "$W/origin.git"; hook "$T/origin.git" update "[ \"\$1\" != refs/tags/$DT ]"; run tag
    rm -- "$T/origin.git/hooks/update"
    if [[ $x == decision ]]; then withdraw_on_main; else add_commit CHANGELOG.md 'A later line.'; fi
    run tag
    check "tag: after a push that failed, main records something else ($x): the signed tags are not pushed" \
      "stopped 'main no longer records'" "! there $CT" "! there $DT"
  done
  setup "$W/origin.git"; signed_tag "$T/origin.git" "$DT" "$W/key" "$MERGE"; withdraw_on_main; run tag
  check "tag: one tag is there and the approval was withdrawn on main: the other is not pushed" "stopped 'main no longer records'" "! there $CT"
  setup "$W/origin.git"; run tag GH_NOPUSH=1
  check "tag: a login without the right to push" "stopped 'no right to push'" none
  setup "$W/origin.git"; signed_tag "$T/origin.git" "$DT" "$W/key" "$(git -C "$T/origin.git" commit-tree "$REL^{tree}" -p "$REL" -m side)"; run tag
  check "tag: your tag on a commit that is not in main" "stopped 'is not in the history of main'" "! there $CT"
  setup "$W/origin.git"; git -C "$T/repo" tag "$CT" "$PRE"; run tag
  check "tag: an unsigned tag of that name on this computer" "stopped 'is not a signed tag'" "! there $CT" "! there $DT"
  setup "$W/origin.git"; signed_tag "$T/origin.git" "$DT" "$W/key" "$MERGE"; signed_tag "$T/repo" "$DT" "$W/key" "$REL"; run tag
  check "tag: the tag here is not the one on GitHub" "stopped 'is not the one on GitHub'" "! there $CT"
  setup "$W/origin.git"; signed_tag "$T/repo" "$DT" "$W/key" "$MERGE"; signed_tag "$T/repo" "$CT" "$W/key" "$REL"; run tag
  check "tag: the two tags stand on different commits" "stopped 'stand on different commits'" "! there $CT" "! there $DT"

  setup "$W/origin.git"; run tag; x="$(object "$DT")"; git -C "$T/origin.git" tag -d "$CT" > /dev/null; git -C "$T/repo" tag -d "$CT" > /dev/null; add_commit ai/HANDOFF.md x; run tag
  check "tag: one line has its tag and the other not: the other gets one on the same commit" "done_ tag" "both_at $MERGE" "[[ \$(object $DT) == $x ]]"
  setup "$W/origin.git"; hook "$T/origin.git" update "[ \"\$1\" != refs/tags/$DT ]"; run tag
  check "tag: GitHub refuses one of the two: neither goes out" "stopped 'did not succeed'" "! there $CT" "! there $DT" "here $CT && here $DT"
  before="$(git -C "$T/repo" rev-parse "refs/tags/$CT" "refs/tags/$DT")"
  rm -- "$T/origin.git/hooks/update"; run tag
  check "tag: the next run pushes the same two tag objects" "done_ tag" "both_at $MERGE" "[[ \"\$(git -C $T/repo rev-parse refs/tags/$CT refs/tags/$DT)\" == '$before' ]]"
  setup "$W/origin.git"; run tag GH_VERIFIED=false
  check "tag: GitHub does not verify the signature" "stopped 'does not verify'"
  run tag
  check "tag: the run after that checks the same tags" "done_ tag" "said 'nothing is pushed'"
  setup "$W/origin.git"; mkdir -p "$T/releases/$CT/assets"; echo true > "$T/releases/$CT/draft"; run tag
  check "tag: a draft of that name without a tag" "stopped 'although the tag is not there'" none
}

# ──── block 2: the releases, from a repository that has the two tags ────
publish_cases() {
  local x v
  setup "$W/tagged.git"; run publish
  check "publish: good: two public releases, AK-Core the latest" "done_ publish" "is_public $CT" "is_public $DT" \
    "[[ \$(cat $T/releases/$CT/latest) == true && \$(cat $T/releases/$DT/latest) == false ]]" \
    "[[ \$(ls $T/releases/$CT/assets | tr '\\n' ' ') == 'ak-core-2.1.0.sha256 ak-core-2.1.0.tar.gz ' ]]" \
    "[[ \$(ls $T/releases/$DT/assets | tr '\\n' ' ') == 'SHA256SUMS ak-default-2.0.1.tar.gz ' ]]"
  check "publish: good: the titles and texts are those of the release commit" \
    "[[ \$(cat $T/releases/$CT/title) == 'AK-Core 2.1.0' && \$(cat $T/releases/$DT/title) == 'AK Default 2.0.1' ]]" \
    "git -C $W/src show $REL:$FOLDER/notes-ak-core.md | cmp - $T/releases/$CT/notes" \
    "git -C $W/src show $REL:$FOLDER/notes-ak-default.md | cmp - $T/releases/$DT/notes"
  check "publish: good: the archives hold the licence and VERSION, and their checksum files fit" \
    "(cd $T/releases/$CT/assets && sha256sum --check --quiet ak-core-2.1.0.sha256)" \
    "tar -xzOf $T/releases/$CT/assets/ak-core-2.1.0.tar.gz ak-core-2.1.0/VERSION | grep -qx 2.1.0" \
    "tar -xzOf $T/releases/$DT/assets/ak-default-2.0.1.tar.gz ak-default-2.0.1/LICENSE | cmp - <(git -C $W/src show $REL:design/ak-default/LICENSE)"
  : > "$T/gh.log"; run publish
  check "publish: a second run only compares" "done_ publish" "! called 'release create'" "! called 'release edit'" "! called 'release upload'"

  setup "$W/origin.git"; run publish
  check "publish: without tags" "stopped 'run tag first'" "! called 'release create'"
  setup "$W/tagged.git"; git -C "$T/origin.git" tag -d "$CT" > /dev/null; run publish
  check "publish: with one tag only" "stopped 'run tag first'" "! called 'release create'"
  setup "$W/tagged.git"; run publish "GH_FAIL=release create $DT"
  check "publish: the second draft cannot be made: nothing is public" "stopped 'STOPPED'" nothing_public "is_draft $CT" "no_release $DT"
  run publish
  check "publish: the next run finishes" "done_ publish" "is_public $CT" "is_public $DT"
  setup "$W/tagged.git"; run publish "GH_PARTIAL=$CT"
  check "publish: an upload stops halfway: nothing is public" "stopped 'STOPPED'" nothing_public "[[ \$(ls $T/releases/$CT/assets | wc -l) == 1 ]]"
  run publish
  check "publish: the next run uploads the missing file and finishes" "done_ publish" "said 'uploading 1 missing'" "is_public $CT" "is_public $DT"
  setup "$W/tagged.git"; run publish "GH_FAIL=release edit $CT"
  check "publish: one version public, the other still a draft, and no success" "stopped 'STOPPED'" "is_public $DT" "is_draft $CT"
  run status
  check "status: the half release names the next block" "done_ status" "said 'next: run publish'" "said '$DT: tag on this computer: yes, tag on GitHub: yes, release: public'" \
    "said '$CT: tag on this computer: yes, tag on GitHub: yes, release: draft'"
  run publish
  check "publish: the next run publishes the other one" "done_ publish" "is_public $CT" "is_public $DT"

  setup "$W/tagged.git"; run publish GH_SWAP=ak-core-2.1.0.tar.gz
  check "publish: the downloaded archive has other files: nothing is public" "stopped 'are not the files of the tag'" nothing_public
  setup "$W/tagged.git"; run publish GH_TAMPER=SHA256SUMS
  check "publish: the downloaded checksum list differs: nothing is public" "stopped 'is not the one of the tag'" nothing_public
  setup "$W/tagged.git"; run publish GH_TAMPER=ak-core-2.1.0.sha256
  check "publish: the checksum file does not fit: nothing is public" "stopped 'does not fit its archive'" nothing_public
  setup "$W/tagged.git"; run publish "GH_FAIL=release download"
  check "publish: the files cannot be downloaded: nothing is public" "stopped 'STOPPED'" nothing_public
  setup "$W/tagged.git"; run publish "GH_FAIL=release edit"
  echo x > "$T/releases/$DT/assets/extra.txt"; run publish
  check "publish: a draft with a file too many" "stopped 'a file that does not belong'" nothing_public
  setup "$W/tagged.git"; run publish "GH_FAIL=release edit"
  echo 'a line nobody reviewed' >> "$T/releases/$CT/notes"; run publish
  check "publish: a draft with another text" "stopped 'is not the reviewed notes file'" nothing_public
  setup "$W/tagged.git"; run publish "GH_FAIL=release edit"
  echo other > "$T/releases/$CT/title"; run publish
  check "publish: a draft with another title" "stopped 'another title'" nothing_public
  setup "$W/tagged.git"; run publish "GH_FAIL=release edit"
  cp -a "$T/releases/$CT" "$T/releases/$CT~2"; echo 99 > "$T/releases/$CT~2/id"; run publish
  check "publish: two drafts of one name" "stopped 'more than one release or draft'" nothing_public

  # Something changes between the comparison and a publication, or right after the first one.
  setup "$W/tagged.git"; run publish "GH_ON_EDIT=$MOVE_DS"
  check "publish: a tag moves during the first publication: the second stays a draft" "stopped 'on GitHub is no longer the one that was verified'" "is_public $DT" "is_draft $CT"
  # shellcheck disable=SC2016 # lines for the stand-in
  setup "$W/tagged.git"; run publish 'GH_ON_EDIT=[[ $1 != ak-default-v2.0.1 ]] || echo other >> releases/ak-core-v2.1.0/notes'
  check "publish: the other draft changes during the first publication: it stays a draft" "stopped 'is no longer the one that was verified'" "is_draft $CT"
  # shellcheck disable=SC2016
  setup "$W/tagged.git"; run publish 'GH_ON_EDIT=[[ $1 != ak-default-v2.0.1 ]] || { rm releases/ak-core-v2.1.0/assets/ak-core-2.1.0.sha256; echo x > releases/ak-core-v2.1.0/assets/ak-core-2.1.0.sha256; }'
  check "publish: a file of the other draft is replaced during the first publication" "stopped 'is no longer the one that was verified'" "is_draft $CT"
  setup "$W/tagged.git"; withdraw_on_main; run publish
  check "publish: the approval was withdrawn on main after the tags: nothing becomes public" "stopped 'is not the one of the release commit'" nothing_public
  # While a release is still to be published, the record on main is the one of the release commit, whatever the new row says.
  for x in 'The release of AK-Core 2.1.0 is stopped by the owner.' 'Do not publish AK-Core 2.1.0.' 'PD-901 no longer stands.' \
    'AK-Core 2.1.0 waits: a fault was found.'; do
    setup "$W/tagged.git"; add_commit ai/DECISIONS.md "| PD-902 | 2027-01-03 | $x | test |"; run publish
    check "publish: after the tags main gets the row \"$x\": it is shown, no draft, nothing public" \
      "stopped 'is not the one of the release commit'" "said '$x'" "no_release $CT" "no_release $DT"
  done
  setup "$W/tagged.git"; add_commit ai/DECISIONS.md '| PD-902 | 2027-01-03 | A later row. | test |'
  git -C "$T/origin.git" update-ref refs/heads/later refs/heads/main; git -C "$T/origin.git" update-ref refs/heads/main "$MERGE"
  # shellcheck disable=SC2016
  run publish 'GH_ON_EDIT=[[ $1 != ak-default-v2.0.1 ]] || git -C origin.git update-ref refs/heads/main refs/heads/later'
  check "publish: a row lands on main during the first publication: the second stays a draft" \
    "stopped 'is not the one of the release commit'" "is_public $DT" "is_draft $CT"
  git -C "$T/origin.git" update-ref refs/heads/main "$MERGE"; run publish
  check "publish: when the row has left main again, block 2 finishes" "done_ publish" "is_public $CT"
  setup "$W/published/origin.git" "$W/published/releases"; withdraw_on_main; run publish
  check "publish: both releases are public: the record is not looked at, the files are compared" "done_ publish"
  # shellcheck disable=SC2016
  setup "$W/tagged.git"; run publish 'GH_ON_EDIT=[[ $1 != ak-default-v2.0.1 ]] || echo true > releases/ak-default-v2.0.1/draft'
  check "publish: GitHub does not show the release as public yet: it says that GitHub can lag" "stopped 'GitHub can lag'" "is_draft $CT"
  # The list is read again after the first publication only; the second publication is then the last step.
  # shellcheck disable=SC2016
  setup "$W/tagged.git"; run publish 'GH_ON_EDIT=[[ $1 != ak-core-v2.1.0 ]] || echo changed >> releases/ak-default-v2.0.1/assets/ak-default-2.0.1.tar.gz'
  check "publish: a file changes with the last publication: no success" "[[ \$RC != 0 ]]" "! said 'publish complete'"
  # shellcheck disable=SC2016
  setup "$W/tagged.git"; run publish 'GH_ON_EDIT=[[ $1 != ak-default-v2.0.1 ]] || echo other >> releases/ak-default-v2.0.1/notes'
  check "publish: a release changes with its own publication: the second stays a draft" "stopped 'is not the one that was verified'" "is_draft $CT"

  # The end state: two ordinary releases, AK-Core the latest.
  setup "$W/published/origin.git" "$W/published/releases"; echo true > "$T/releases/$CT/prerelease"; run publish
  check "publish: a public release is marked as a pre-release" "stopped 'marked as a pre-release'"
  setup "$W/tagged.git"; run publish "GH_FAIL=release edit"; echo true > "$T/releases/$DT/prerelease"; run publish
  check "publish: a draft is marked as a pre-release: nothing becomes public" "stopped 'marked as a pre-release'" nothing_public
  setup "$W/published/origin.git" "$W/published/releases"; echo ak-core-v1.0.0 > "$T/releases/.latest"; run publish
  check "publish: another release is marked as the latest" "stopped 'as the latest release'"
  setup "$W/published/origin.git" "$W/published/releases"; rm "$T/releases/$CT/assets/ak-core-2.1.0.sha256"; run publish
  check "publish: a public release lacks a file: nothing is uploaded to it" "stopped 'lacks a file'" "! called 'release upload'"
  setup "$W/tagged.git"; run publish GH_PAGE=1
  check "publish: more releases than one page of the list" "done_ publish" "is_public $CT" "is_public $DT"
  setup "$W/tagged.git"; run publish GH_EMPTY=1
  check "publish: a list that comes back empty is not believed" "stopped 'its list does not show'" "said 'GitHub can lag: wait a minute, then run the same block again'" nothing_public
  setup "$W/tagged.git"; run publish GH_NOPUSH=1
  check "publish: a login without the right to push" "stopped 'no right to push'" "! called 'release create'"
  setup "$W/origin.git"; add_commit tooling/later.sh x; x="$(git -C "$T/origin.git" rev-parse main)"
  signed_tag "$T/origin.git" "$CT" "$W/key" "$x"; signed_tag "$T/origin.git" "$DT" "$W/key" "$x"; run publish
  check "publish: tags of yours on a commit that was not tested" "stopped 'does not hold the same files'" "! called 'release create'"
  setup "$W/tagged.git"; run publish GH_FAIL=releases
  check "publish: the list of releases cannot be read" "stopped 'STOPPED'" "! called 'release create'"
  setup "$W/tagged.git"; run publish GH_VERIFIED=false
  check "publish: GitHub does not verify a tag" "stopped 'does not verify'" "! called 'release create'"
  setup "$W/tagged.git"; git -C "$T/origin.git" tag -d "$DT" > /dev/null; signed_tag "$T/origin.git" "$DT" "$W/key" "$MERGE"; run publish
  check "publish: a tag on GitHub was replaced" "stopped 'is not the one on GitHub'" "! called 'release create'"
  setup "$W/tagged.git"; run publish "GH_MOVE_ON_EDIT=1"
  check "publish: a tag moves while publishing: no success" "stopped 'no longer the one that was verified'" "is_draft $CT"
  # shellcheck disable=SC2016
  setup "$W/tagged.git"; run publish 'GH_ON_EDIT=[[ $1 != ak-core-v2.1.0 ]] || git -C origin.git update-ref refs/tags/ak-default-v2.0.1 refs/heads/main'
  check "publish: a tag moves with the last publication: no success" "stopped 'changed while publishing'"
  setup "$W/tagged.git"; add_commit ai/HANDOFF.md x; run publish
  check "publish: records changed on main after the tags" "done_ publish" "is_public $CT" "is_public $DT"
  setup "$W/tagged.git"; add_commit tooling/later.sh x; run publish
  check "publish: code changed on main after the tags" "done_ publish" "is_public $CT" "is_public $DT"
  setup "$W/tagged.git"; git -C "$T/repo" tag -d "$CT" "$DT" > /dev/null; run publish
  check "publish: the tags are only on GitHub" "done_ publish" "is_public $CT"
  setup "$W/tagged.git"; echo 'VERSION text eol=crlf' > "$T/repo/.git/info/attributes"; run publish
  check "publish: a setting of this computer changes a file of the archive" "stopped 'are not the files of the tag'" "! called 'release create'"
  setup "$W/tagged.git"; rm -- "$T/repo/$GATE_FILE"; run publish
  check "publish: the gate result is gone" "stopped 'the result of the full gate is missing'" "! called 'release create'"
}

status_cases() {
  setup "$W/origin.git"; run status
  check "status: nothing exists yet" "done_ status" "said 'next: run tag'" "said '$CT: tag on this computer: no, tag on GitHub: no, release: none'"
  setup "$W/tagged.git"; run status
  check "status: the tags exist" "done_ status" "said 'next: run publish'"
  setup "$W/published/origin.git" "$W/published/releases"; run status
  check "status: both public: it says that only publish complete counts" "done_ status" "said 'both releases are public'" "said 'that ends with \"publish complete\" counts'" \
    "! said 'nothing to run'" "! called 'release create'" "! called 'release edit'" "! called 'release delete'"
  setup "$W/tagged.git"; run status GH_FAIL=releases
  check "status: the list of releases cannot be read: no answer" "stopped 'STOPPED'" "! said 'next:'"
  setup "$W/published/origin.git" "$W/published/releases"; git -C "$T/origin.git" tag -d "$CT" > /dev/null; signed_tag "$T/origin.git" "$CT" "$W/key" "$MERGE"; run status
  check "status: the tag on GitHub is not the one here: an error with its name" "stopped 'the tag $CT here is not the one on GitHub'" "! said 'next:'"
  setup "$W/published/origin.git" "$W/published/releases"; git -C "$T/origin.git" tag -d "$CT" > /dev/null; signed_tag "$T/origin.git" "$CT" "$W/other-key" "$MERGE"
  git -C "$T/repo" tag -d "$CT" > /dev/null; run status
  check "status: a tag that another key signed" "stopped 'is not signed with your key'" "! said 'next:'"
  setup "$W/tagged.git"; AKREL="$PRE" run status
  check "status: asked about another release commit" "stopped 'was made for release commit $REL'" "! said 'next:'"
  setup "$W/published/origin.git" "$W/published/releases"; run status GH_EMPTY=1
  check "status: a list that comes back empty is not believed" "stopped 'its list does not show'" "! said 'next:'"
  setup "$W/tagged.git"; run status GH_NOPUSH=1
  check "status: a login without the right to push" "stopped 'no right to push'" "! said 'next:'"
  setup "$W/origin.git"; mkdir -p "$T/releases/$CT/assets"; echo true > "$T/releases/$CT/draft"; echo 'AK-Core 2.1.0' > "$T/releases/$CT/title"; run status
  check "status: a draft without a tag: it points to GitHub, not to a block that refuses" "done_ status" "said 'without its tag'" "! said 'next: run tag'" "! said 'next: run publish'"
  setup "$W/tagged.git"; run publish "GH_FAIL=release edit"; echo other > "$T/releases/$CT/title"; run status
  check "status: a draft with another title is named" "done_ status" "said 'next: the release ak-core-v2.1.0 has the title \"other\"'" "! said 'next: run publish'"
  setup "$W/tagged.git"; run publish "GH_FAIL=release edit"; echo x > "$T/releases/$DT/assets/extra.txt"; run status
  check "status: a draft with a file of somebody else is named" "done_ status" "said 'next: the release ak-default-v2.0.1 has the file \"extra.txt\"'" "! said 'next: run publish'"
  setup "$W/tagged.git"; run publish "GH_FAIL=release edit"; hook "$T/origin.git" pre-receive 'exit 1'; run back; run status
  check "status: after a way back that stopped it does not point to publish" "done_ status" "said 'the way back was started'" "! said 'next: run publish'"
  rm -- "$T/origin.git/hooks/pre-receive"; run back; run status
  check "status: after the way back is finished the note is gone" "done_ status" "said 'next: run tag'"
}

# ──── block 4: the way back ────
clean_again() { done_ back && ! there "$CT" && ! there "$DT" && ! here "$CT" && ! here "$DT" && no_release "$CT" && no_release "$DT" && there ak-default-v2.0.0; }
back_cases() {
  local x
  setup "$W/origin.git"; run back
  check "back: nothing exists: nothing to do" "done_ back" "! called 'release delete'"
  setup "$W/tagged.git"; run back
  check "back: after the tags: they are gone here and on GitHub, the tag of 2.0.0 stays" clean_again
  run tag
  check "back: after it the release can be tagged again" "done_ tag" "both_at $MERGE"
  run publish
  check "back: and published" "done_ publish" "is_public $CT" "is_public $DT"
  setup "$W/tagged.git"; run publish "GH_PARTIAL=$CT"; run back
  check "back: after drafts: drafts and tags are gone" clean_again
  setup "$W/tagged.git"; run publish "GH_FAIL=release edit $CT"; run back
  check "back: one release is public: refused, nothing removed" "stopped 'is public'" "both_there" "is_public $DT" "is_draft $CT"
  run withdraw
  check "back: with withdraw everything of the release is gone" "done_ back" "! there $CT" "! there $DT" "no_release $CT" "no_release $DT" "there ak-default-v2.0.0"
  setup "$W/published/origin.git" "$W/published/releases"; run back
  check "back: both public: refused" "stopped 'is public'" both_there "is_public $CT" "is_public $DT" "! called 'release delete'"
  setup "$W/tagged.git"; git -C "$T/origin.git" tag -d "$CT" "$DT" > /dev/null; git -C "$T/repo" tag -d "$CT" "$DT" > /dev/null
  signed_tag "$T/origin.git" "$DT" "$W/key" "$PRE" "$PRE"; x="$(object "$DT")"; run back
  check "back: a tag of another try is not removed" "stopped 'was made for release commit $PRE'" "[[ \$(object $DT) == $x ]]"
  AKREL="$PRE" run back
  check "back: with the release commit of that try the tag is removed" "done_ back" "! there $DT"
  setup "$W/tagged.git"; AKREL="$PRE" run back
  check "back: the id of an older release commit does not remove the tags of a newer one" "stopped 'was made for release commit $REL'" both_there

  setup "$W/origin.git"; mkdir -p "$T/releases/$CT/assets"; echo true > "$T/releases/$CT/draft"; echo 'AK-Core 2.1.0' > "$T/releases/$CT/title"; run back
  check "back: a draft without a tag is not removed" "stopped 'its tag is not on GitHub'" "there_release $CT"
  setup "$W/tagged.git"; run publish "GH_FAIL=release edit"; echo 'my own draft' > "$T/releases/$CT/title"; run back
  check "back: a draft with another title is not removed, and nothing else is" "stopped 'not what this release makes'" "there_release $CT" "there_release $DT" both_there
  setup "$W/tagged.git"; run publish "GH_FAIL=release edit"; echo x > "$T/releases/$DT/assets/mine.zip"; run back
  check "back: a draft with a file of somebody else is not removed" "stopped 'not what this release makes'" "there_release $CT" "there_release $DT" both_there
  setup "$W/tagged.git"; run publish "GH_FAIL=release edit"; run back GH_EMPTY=1
  check "back: an empty list is no proof that there is no draft" "stopped 'its list does not show'" drafts_left both_there
  setup "$W/published/origin.git" "$W/published/releases"; run back GH_EMPTY=1
  check "back: an empty list is no proof that nothing is public" "stopped 'its list does not show'" "is_public $CT" both_there
  setup "$W/tagged.git"; run publish "GH_FAIL=release edit"; run back GH_NOPUSH=1
  check "back: a login without the right to push does not see drafts: refused" "stopped 'no right to push'" drafts_left both_there
  setup "$W/tagged.git"; run publish "GH_FAIL=release edit"
  # shellcheck disable=SC2016
  run back 'GH_ON_DELETE=[[ $1 != ak-core-v2.1.0 ]] || echo false > releases/ak-default-v2.0.1/draft'
  check "back: a draft that becomes public during the removals is not removed" "stopped 'changed since it was looked at'" "is_public $DT" both_there
  setup "$W/tagged.git"; run publish "GH_FAIL=release edit"
  run back "GH_ON_DELETE=$MOVE_DS; git -C origin.git update-ref refs/tags/ak-core-v2.1.0 refs/heads/main"
  check "back: a tag that is replaced during the removals is not removed" "stopped 'no longer the one that was verified'" "there_release $DT" both_there
  setup "$W/tagged.git"; run publish "GH_FAIL=release edit"
  cp -a "$T/releases/$CT" "$T/releases/$CT~2"; echo 99 > "$T/releases/$CT~2/id"
  # shellcheck disable=SC2016
  run back 'GH_ON_DELETE=[[ $1 != ak-core-v2.1.0 || ! -d releases/ak-core-v2.1.0 ]] || echo false > releases/ak-core-v2.1.0/draft'
  check "back: the second draft of one name becomes public during the first removal: it is not removed" \
    "stopped 'changed since it was looked at'" "is_public $CT" both_there
  setup "$W/tagged.git"; run publish "GH_FAIL=release edit"
  # shellcheck disable=SC2016
  run back 'GH_ON_DELETE=[[ $1 != ak-default-v2.0.1 ]] || git -C origin.git update-ref refs/tags/ak-core-v2.1.0 refs/heads/main'
  check "back: a tag is replaced after the last removal: the tags are not removed" "stopped 'no longer the one that was verified'" both_there
  setup "$W/tagged.git"; run back "GH_FAIL=release view"
  check "back: an answer that is not \"not found\" is no proof that there is no release" "stopped 'gave no clear answer'" both_there
  setup "$W/tagged.git"; run publish "GH_FAIL=release edit"
  hook "$T/origin.git" post-receive 'mkdir -p "$GH_STATE/releases/ak-core-v2.1.0/assets" && echo true > "$GH_STATE/releases/ak-core-v2.1.0/draft"'
  run back
  check "back: something appears again after the removals: no success" "stopped 'is left'"
  setup "$W/tagged.git"; git -C "$T/origin.git" tag -d "$DT" > /dev/null; git -C "$T/repo" tag -d "$DT" > /dev/null; signed_tag "$T/origin.git" "$DT" "$W/other-key" "$MERGE"; run back
  check "back: a tag that another key signed: nothing is removed" "stopped 'is not signed with your key'" both_there
  setup "$W/tagged.git"; run publish "GH_FAIL=release edit"
  hook "$T/origin.git" pre-receive 'exit 1'; run back
  check "back: GitHub keeps the tags (a rule): no success, and it says what to do" "stopped 'GitHub did not remove the tags'" both_there "no_release $CT" "no_release $DT"
  rm -- "$T/origin.git/hooks/pre-receive"; run back
  check "back: the run after that removes them" clean_again
  setup "$W/tagged.git"; run publish "GH_FAIL=release edit"; run back "GH_FAIL=release delete"
  check "back: a release cannot be removed: the tags stay" "stopped 'STOPPED'" both_there
}

# ──── the copy ────
copy_run() { # [VAR=value ...]
  {
    printf 'AK_COPY_DIR="%s"\nAK_COPY_REPO="%s"\n' "$COPY" "$NAME"
    # The page of the release folder under test, so that a planted fault in the page is run too.
    awk '/^```bash$/ { on = 1; b = ""; hit = 0; next } on && /^```$/ { on = 0; if (hit) printf "%s", b; next } on { b = b $0 "\n"; if (index($0, "copy.sh")) hit = 1 }' "$W/src/$FOLDER/owner-copy.md"
  } > "$T/step.sh"
  paste_ "$T/step.sh" "$@"
}
block4_of_2_0() {
  {
    printf 'AK_COPY_DIR="%s"\nAK_COPY_REPO="%s"\n' "$COPY" "$NAME"
    awk '/^```bash$/ { on = 1; b = ""; next } on && /^```$/ { on = 0; if (index(b, "step 4 complete")) printf "%s", b; next } on { b = b $0 "\n" }' "$HERE/../release-2.0/owner-copy.md"
  } > "$T/step.sh"
  paste_ "$T/step.sh"
}
from_published() {
  setup "$W/published/origin.git" "$W/published/releases"
  mkdir -p "$T/repo/ai/waves/release-2.1" # the folder of the owner holds another copy.sh than the tag: the block must not run it
  echo 'echo "the copy.sh of the working folder ran"; exit 3' > "$T/repo/ai/waves/release-2.1/copy.sh"
}
copy_cases() {
  from_published; copy_run CHECK_COPY_FAIL=1
  check "copy: a finding of check-copy stops it, and the folder of the copy is not made" "stopped '\"findings\":1'" "[[ ! -e \$COPY ]]"
  copy_run
  check "copy: a second start after a stop works" "done_ copy" "[[ \$(git -C \$COPY rev-list --count HEAD) == 2 ]]"
  from_published; git config --global --unset user.name; git config --global user.useConfigOnly true; copy_run
  check "copy: a commit that fails leaves no half-made copy" "[[ \$RC != 0 ]]" "! said 'copy complete'" "[[ ! -e \$COPY ]]"
  git config --global user.name Test; copy_run
  check "copy: and the next start works" "done_ copy"
  from_published; mkdir "$COPY"; copy_run
  check "copy: an empty folder is taken" "done_ copy" "[[ -f \$COPY/ai/CHANGES-FROM-AK-CORE.md ]]"
  from_published; mkdir "$T/alt"; cp "$W/src/$FOLDER/copy.sh" "$W/src/$FOLDER/names.sh" "$T/alt/"; echo '# changed' >> "$T/alt/copy.sh"
  printf 'bash %q %q\n' "$T/alt/copy.sh" "$COPY" > "$T/step.sh"; paste_ "$T/step.sh"
  check "copy: a script that is not the one of the tag is refused" "stopped 'is not the one of the tag'" "[[ ! -e \$COPY ]]"
  from_published; copy_run
  check "copy: good: two commits, the checked id kept, committed files compared" "done_ copy" "[[ \$(git -C \$COPY rev-list --count HEAD) == 2 ]]" \
    "[[ \$(git -C \$COPY rev-parse refs/ak-copy/checked) == \$(git -C \$COPY rev-parse HEAD) ]]" "[[ -z \$(git -C \$COPY remote) ]]" \
    "said 'the committed files are the checked files'" "grep -q '2.1.0' \$COPY/ai/CHANGES-FROM-AK-CORE.md"
  block4_of_2_0
  check "copy: block 4 of the page of 2.0 takes this copy: private repository, the checked commit" "[[ \$RC == 0 && \$(tail -n 1 $T/out) == 'step 4 complete' ]]" \
    "[[ \$(git -C $T/github/$NAME.git rev-parse main) == \$(git -C \$COPY rev-parse refs/ak-copy/checked) ]]"

  from_published; echo 'CHANGES-FROM-AK-CORE.md filter=mine' > "$T/attributes"; git config --global core.attributesFile "$T/attributes"
  git config --global filter.mine.clean 'sed s/a/A/g'; copy_run
  check "copy: a Git filter changes a file after the check (BL-116)" "stopped 'what was committed is not what was checked'" "said 'CHANGES-FROM-AK-CORE.md'"
  from_published; echo 'CHANGES-FROM-AK-CORE.md' > "$T/ignore"; git config --global core.excludesFile "$T/ignore"; copy_run
  check "copy: an ignore rule hides a file" "stopped 'what was committed is not what was checked'"
  from_published; git config --global core.hooksPath "$T/hooks"; copy_run
  check "copy: core.hooksPath is set: refused before anything" "stopped 'core.hooksPath'" "[[ ! -e \$COPY ]]"
  from_published; echo true > "$T/releases/$CT/draft"; copy_run
  check "copy: the release is a draft" "stopped 'is not published'" "[[ ! -e \$COPY ]]"
  from_published; rm -r "$T/releases/$CT"; copy_run
  check "copy: there is no release" "stopped 'release not found'" "[[ ! -e \$COPY ]]"
  from_published; git -C "$T/origin.git" tag -d "$CT" > /dev/null; signed_tag "$T/origin.git" "$CT" "$W/other-key" "$MERGE"; copy_run
  check "copy: the tag is signed with another key" "stopped 'is not signed with your key'" "[[ ! -e \$COPY ]]"
  from_published
  # shellcheck disable=SC2016
  add_commit ai/waves/release-2.1/copy.sh 'echo ran > "$HOME/ran"; exit 0' replace
  git -C "$T/origin.git" tag -d "$CT" > /dev/null; signed_tag "$T/origin.git" "$CT" "$W/other-key" main; copy_run
  check "copy: a tag that another key signed: the block runs nothing of it" "stopped 'is not signed with your key'" "[[ ! -e $T/home/ran ]]"
  from_published; signed_tag "$T/origin.git" another-name "$W/key" "$MERGE"
  git -C "$T/origin.git" update-ref "refs/tags/$CT" "$(git -C "$T/origin.git" rev-parse refs/tags/another-name)"; copy_run
  check "copy: a tag object of another name under this one is refused" "stopped 'is not the tag ak-core-v2.1.0'" "[[ ! -e \$COPY ]]"
  from_published; copy_run GH_VERIFIED=false
  check "copy: GitHub does not verify the tag" "stopped 'does not verify'" "[[ ! -e \$COPY ]]"
  from_published; mkdir "$COPY"; echo mine > "$COPY/mine.txt"; copy_run
  check "copy: the folder is not empty" "stopped 'is not empty'" "[[ \$(ls -A \$COPY) == mine.txt ]]"
  from_published; COPY="$T/repo/inside"; copy_run
  check "copy: the folder is inside AK-Core" "stopped 'inside AK-Core'" "[[ ! -e \$COPY ]]"
  from_published; COPY="$T/FILL-FOLDER"; copy_run
  check "copy: the placeholder is still there" "stopped 'placeholder'" "[[ ! -e \$COPY ]]"
  from_published; decoy; copy_run
  check "copy: a rule that rewrites addresses" "stopped 'rewrites addresses'" "[[ ! -e \$COPY ]]"
}

fixtures() { # the states that later cases start from, made with the blocks themselves
  setup "$W/origin.git"; run tag
  done_ tag || { result 1 "fixture: block 1"; return 1; }
  cp -a "$T/origin.git" "$W/tagged.git"
  wants publish || wants status || wants back || wants copy || return 0
  setup "$W/tagged.git"; run publish
  done_ publish || { result 1 "fixture: block 2"; return 1; }
  mkdir -p "$W/published"
  cp -a "$T/origin.git" "$T/releases" "$W/published/"
}

PAGE="$W/src/$FOLDER/owner-release.md"
if wants shape; then
  shape_cases
  ended+=" shape"
fi
if wants check; then
  check_cases
  ended+=" check"
fi
for SH in $SHELLS; do
  command -v "$SH" > /dev/null || { result 1 "$SH is not installed"; continue; }
  wants tag || wants publish || wants status || wants back || wants copy || continue
  setup "$W/origin.git"
  printf 'command -v gh\n' > "$T/which.sh"
  paste_ "$T/which.sh"
  [[ "$(cat "$T/out")" == "$W/bin/gh" ]] || { echo "an interactive $SH does not find the stand-in for gh: nothing more runs" >&2; exit 2; }
  for f in "$W/tagged.git" "$W/published"; do [[ ! -e "$f" ]] || remove "$f"; done
  if wants publish || wants status || wants back || wants copy; then fixtures || continue; fi
  for group in tag publish status back copy; do
    wants "$group" || continue
    "${group}_cases"
    ended+=" $SH:$group"
  done
done
T=""
SH=all
expected=""
for group in shape check; do if wants "$group"; then expected+=" $group"; fi; done
for s in $SHELLS; do for group in tag publish status back copy; do if wants "$group"; then expected+=" $s:$group"; fi; done; done
check "every chosen group of cases ran to its end" "[[ '$ended' == '$expected' ]]"
echo "SUMMARY pass=$pass fail=$fail (HEAD $(git -C "$ROOT" rev-parse --short HEAD), simulated release commit on top of its tree; groups: $AK_GROUPS; shells: $SHELLS)"
((fail == 0 && pass > 0))
