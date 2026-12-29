# CR-053: the block that the owner runs once

Status: PROPOSED. Run it only after the agent says that the test with 100 requests (task T46) is over: a corrected row changes the patch.

It adds one commit with [CR-053-owner.patch](CR-053-owner.patch) to the branch `agent/claude/ak-core-2.1`. The commit is made and tested in a copy in a temporary folder. Your folder changes only at the very end, in one step, when every test has passed. It pushes nothing. It takes a few minutes, most of them for the tests.

## What changes for you

- **You never name a skill or a tool.** You write or dictate as you like. The agent looks into a table in `CLAUDE.md`, opens what fits and says in one line what it uses and why. Codex reads the same table.
- **Three things only you start**, by typing the name: `/ak-release-staging`, `/ak-release-production`, `/ak-sync`. The agent tells you when one of them is the next step.
- **Your yes is still asked** for spending money, sending your files to a service, sending messages to people, deleting, production and secrets. Merging, tagging, releasing and publishing stay with you, also after a yes.
- **Each conversation starts lighter.** Of 47 skills, 32 show only their name until the table leads to them.
- **The guards see more.** They now also refuse the usual shell commands that write to a protected file (`sed -i`, `cp`, `rm`, `> file`), the usual ways to change `main` through the GitHub API with `gh`, a query to GitHub that they cannot read, and making, changing or pushing a tag or a release. Your own release scripts in your own terminal are not touched. What they refused before is still refused. If a guard breaks or takes too long, the command does not run (Claude Code 2.1.295 or newer; for an older version its documentation promises nothing).
- **What the guards still do not see.** They read the text of a command and are a second line, not a wall. A script, a program such as Node or Python, a patch, a name inside a variable, or another way to GitHub than `gh` can still get past them. Behind them stand your look at each pull request and, where it is on, the branch protection of GitHub.
- **Answers are in English**, also when you write in Arabic (`AGENTS.md`, rule 10; your decision PD-165).
- **GitHub checks every pull request** of AK-Core: secrets, links, language, guards, skills and the tests of the tools. It is free for a public repository, may only read, and holds no secret. It does not run the full gate of the design system.
- **The switched-off sandbox is written down** as a risk that you accepted (PD-027). The setup check then says `RISK` instead of `FAIL`.
- Ten deny rules of the form `Write(...)` go away. Claude Code never applied them; the `Edit(...)` rules beside them do the work.

## Questions

Without an answer the first option holds, and you can run the block. Answer in the conversation; an agent changes the patch or the files.

1. **In a project that is copied from AK-Core: may an agent change the list of connected tools (`.mcp.json`) by itself?** Whoever adds a tool there gives every later conversation a new program.
   - (a) **Recommended: no.** The agent prepares the change and a person applies it. Built this way.
   - (b) Yes, and the review of the batch looks at it.
2. **Licence notices in a production build.** The build takes the licence notices of outside libraries out of the shipped code. That matters for GSAP and three.js (movement and 3D), which a new project does not have.
   - (a) **Recommended: change nothing for all projects.** A project that adds one of them keeps the notices in its own build; the skill `ak-motion-3d` says how.
   - (b) Keep the notices in the code of every project (`"extractLicenses": false`), also where no such library is used.

## Before you run it

- One terminal, in the main folder of AK-Core, on the branch `agent/claude/ak-core-2.1`, with nothing uncommitted.
- No agent is working in that folder at the same moment. If the branch moves while the tests run, the block stops and changes nothing.

## The block

Copy it as a whole.

```bash
bash -s <<'BLOCK'
main() {
  set -euo pipefail
  branch=agent/claude/ak-core-2.1
  patch=docs/change-requests/CR-053-owner.patch
  title='feat(agents)!: routing table, stronger guards and settings of 2.1.0 (CR-053)'
  work='' reason='' moving=no
  unset CDPATH CLAUDE_PROJECT_DIR
  for name in "${!GIT_@}"; do unset "$name"; done
  trap finish EXIT
  trap 'reason="it was interrupted"; exit 130' INT TERM HUP

  # 1. The folder of the owner is only read.
  reason='this is not the main folder of AK-Core'
  top="$(git rev-parse --show-toplevel)"
  cd "$top"
  test -f "$patch"
  look
  if [ "$now" != "$branch" ]; then stop "the branch here is $now, not $branch"; fi
  if [ -n "$state" ]; then printf '%s\n' "$state"; stop 'there are changes or new files that are not committed'; fi
  before="$head"
  reason='origin/main is not known here; run: git fetch origin'
  base="$(git merge-base HEAD origin/main)"
  reason='Git does not know your name and email address'
  GIT_AUTHOR_NAME="$(git config user.name)"; GIT_AUTHOR_EMAIL="$(git config user.email)"
  export GIT_AUTHOR_NAME GIT_AUTHOR_EMAIL GIT_COMMITTER_NAME="$GIT_AUTHOR_NAME" GIT_COMMITTER_EMAIL="$GIT_AUTHOR_EMAIL"

  # 2. The commit is made and tested in a copy. No commit hook runs, so nothing can slip into it.
  reason='the copy could not be made'
  work="$(mktemp -d)"
  git clone --quiet --no-hardlinks --no-tags --branch "$branch" "$top" "$work/copy"
  cd "$work/copy"
  look
  if [ "$head" != "$before" ] || [ -n "$state" ]; then stop 'the copy is not the same as this folder'; fi
  if git apply --check --index "$patch" 2>"$work/why"; then
    reason='the commit could not be made'
    git apply --index "$patch"
    tree="$(git write-tree)"
    commit="$(git commit-tree "$tree" -p "$before" -m "$title")"
    git update-ref "refs/heads/$branch" "$commit"
    echo '1 of 3: the commit is made, in a copy. Now the tests.'
    tests
  else
    applied_before
    if [ "$found" != "$before" ]; then commit="$before"; tests; fi
    echo 'It was applied before. Nothing was changed.'
    echo 'DONE: CR-053 is in this branch'
    exit 0
  fi
  echo '2 of 3: tested. Now your folder.'

  # 3. The branch of the owner moves to the tested commit, if nothing changed here in the meantime.
  cd "$top"
  look
  if [ "$now" != "$branch" ] || [ "$head" != "$before" ]; then stop 'the branch moved while the tests ran; run the block again'; fi
  if [ -n "$state" ]; then printf '%s\n' "$state"; stop 'the folder changed while the tests ran'; fi
  reason='the tested commit could not be fetched from the copy'
  git fetch --quiet --no-tags "$work/copy" "refs/heads/$branch"
  fetched="$(git rev-parse FETCH_HEAD)"
  if [ "$fetched" != "$commit" ]; then stop 'the fetched commit is not the tested one'; fi
  moving=yes
  trap '' INT TERM HUP
  # In a session of its own, so that Ctrl-C does not reach Git while it writes the files.
  setsid --wait git merge --ff-only --no-overwrite-ignore --quiet "$commit" || echo 'Git did not finish the move.' >&2
  look
  if [ "$head" = "$commit" ] && [ "$now" = "$branch" ] && [ -z "$state" ]; then
    echo '3 of 3: your branch holds the tested commit.'
    echo 'DONE: CR-053 is in this branch'
    exit 0
  fi
  if [ "$head" = "$before" ] && [ -z "$state" ]; then moving=no; stop 'Git refused to move the branch; its reason stands above'; fi
  git --no-pager log --oneline -3
  printf '%s\n' "$state"
  stop 'your branch or folder is not exactly the tested commit; the lines above show it'
}
stop() { reason="$1"; exit 1; }
finish() {
  code=$?
  trap '' INT TERM HUP
  if [ -n "$work" ]; then cd / && rm -rf -- "$work"; fi
  if [ "$code" = 0 ]; then return; fi
  printf 'STOPPED: %s.\n' "$reason" >&2
  if [ "$moving" = no ]; then echo 'Nothing was changed in your folder.' >&2
  else echo 'Do not push. Run the block once more; if it does not end with DONE, tell the agent. What you had committed is not lost.' >&2; fi
}
look() { # each answer of Git is caught first, so a Git that fails stops the block
  reason='Git cannot read the state of the folder'
  now="$(git symbolic-ref --short HEAD)"
  head="$(git rev-parse HEAD)"
  state="$(git status --porcelain)"
}
applied_before() { # a commit of this branch that is exactly its parent with the patch
  found=''
  reason='Git cannot read the history'
  list="$(git rev-list --no-merges --full-history HEAD -- governance/accepted-risks.json)"
  for one in $list; do
    GIT_INDEX_FILE="$work/index" git read-tree "$one^"
    if GIT_INDEX_FILE="$work/index" git apply --cached "$patch" 2>/dev/null; then
      want="$(GIT_INDEX_FILE="$work/index" git write-tree)"
      have="$(git rev-parse "$one^{tree}")"
      if [ "$want" = "$have" ]; then found="$one"; break; fi
    fi
  done
  if [ -z "$found" ]; then cat "$work/why" >&2; stop 'the patch does not fit this state of the branch, and no commit holds exactly the patch; tell the agent'; fi
}
tests() {
  reason='the tests of the guards did not pass'
  .claude/hooks/tests/test-hooks.sh
  reason='the copies of the skills are not up to date; tell the agent'
  node tooling/skills/sync.mjs --check
  reason='the tests of the skills, the edition or the workflows did not pass'
  node --test --test-reporter=dot tooling/skills/skills.test.mjs tooling/copy/edition/check-edition.test.mjs tooling/validators/tests/workflows.test.mjs
  reason='the check of links, language or secrets did not pass'
  node tooling/validators/check-references.mjs
  node tooling/validators/check-language.mjs --base "$base"
  node tooling/validators/scan-secrets.mjs
  look
  if [ "$head" != "$commit" ] || [ -n "$state" ]; then stop 'something changed in the copy while the tests ran'; fi
}
main </dev/null
BLOCK
```

**The last line must be `DONE: CR-053 is in this branch`.** After any other end, the line `STOPPED` gives the reason, and the line below it says whether your folder was changed.

You may run it again at any time. When the commit is already there, it changes nothing; if other commits came after it, it tests that state first.

**If the computer goes off:**

- Before the line `2 of 3`: nothing in your folder has changed. A temporary folder may be left in `/tmp`. Run the block again.
- In the moment between `2 of 3` and `DONE`: run the block again. It ends with `DONE`, or it says that something is not committed. In that case Git was cut off while it wrote the files: tell the agent. What you had committed is not lost.

Then start a new conversation, so that the settings and the table are loaded.

**The way back** after the commit: `git revert --no-edit <the commit>`, in the same folder.

## After it: the tests of your computer's setup

Only you run these, because they make throwaway keys and start the real programs. They change nothing in your home folder. They need the commit of the block: before it, three cases about the sandbox fail.

```bash
bash tooling/tests/test-agent-setup.sh && bash tooling/tests/test-update-agent-setup.sh
```

Expected, twice, as the last line of each: `SUMMARY steps=<n> pass=<n> fail=0` with two equal numbers (by reading, not by a run, the first is 165). Any other ending: send the lines that start with `FAIL` to the agent.

## If you want it

The agent finds places in TypeScript code faster with a language server. Two exact versions, for your computer only: `npm install -g typescript-language-server@6.1.0 typescript@6.0.3`.
