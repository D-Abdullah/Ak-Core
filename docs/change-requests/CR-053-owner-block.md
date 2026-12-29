# CR-053: the block that the owner runs once

Status: PROPOSED. Run it only after the agent says that the test with 100 requests (task T46) is over: a corrected row changes the patch.

It applies [CR-053-owner.patch](CR-053-owner.patch), tests the result and commits it on the branch `agent/claude/ak-core-2.1`. It pushes nothing. It takes a few minutes, most of them for the tests.

## What changes for you

- **You never name a skill or a tool.** You write or dictate as you like. The agent looks into a table in `CLAUDE.md`, opens what fits and says in one line what it uses and why. Codex reads the same table.
- **Three things only you start**, by typing the name: `/ak-release-staging`, `/ak-release-production`, `/ak-sync`. The agent tells you when one of them is the next step.
- **Your yes is still asked** for spending money, sending your files to a service, deleting, merging, releasing, production and secrets.
- **Each conversation starts lighter.** Of 47 skills, 32 show only their name until the table leads to them.
- **The guards stop more.** An agent can no longer change a protected file with a shell command (`sed -i`, `cp`, `rm`, `> file`), nor change `main` through the GitHub API, nor send GitHub a query that the guard cannot read. Everything that was refused before is still refused.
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

- One terminal, in the main folder of AK-Core, on the branch `agent/claude/ak-core-2.1`.
- No agent is working in that folder at the same moment.

## The block

Copy it as a whole.

```bash
bash -s <<'BLOCK'
set -eu
patch=docs/change-requests/CR-053-owner.patch
branch=agent/claude/ak-core-2.1
applied=no
stop() { printf 'STOPPED: %s\n' "$*" >&2; exit 1; }
# Whatever goes wrong before the commit: take the patch out again.
undo() {
  code=$?
  trap - EXIT
  trap '' INT TERM
  rm -f -- "${index:-}"
  if [ "$applied" = yes ]; then
    if [ "$(git rev-parse 'HEAD^{tree}')" = "$want" ]; then echo 'STOPPED: right after the commit, which is complete. Run the block once more, it ends with DONE.' >&2
    elif [ -z "$(git status --porcelain)" ]; then echo 'STOPPED: nothing was changed.' >&2
    elif git apply --reverse --index "$patch"; then echo 'STOPPED: the patch is taken out again, nothing was committed.' >&2
    else echo 'STOPPED: the patch could not be taken out. Do nothing more in this folder and tell the agent.' >&2; fi
    [ "$code" != 0 ] || code=1
  fi
  exit "$code"
}
trap undo EXIT
trap 'exit 130' INT TERM

[ -f "$patch" ] || stop 'this is not the main folder of AK-Core. Nothing was changed.'
[ "$(git branch --show-current)" = "$branch" ] || stop "the branch is not $branch. Nothing was changed."
if [ -z "$(git status --porcelain)" ] && git apply --check --reverse "$patch" 2>/dev/null; then
  echo 'It was applied before. Nothing was changed.'
  echo 'DONE: CR-053 is in this branch'
  exit 0
fi

# The state that the patch must lead to, worked out beside the real one.
index="$(mktemp)"
rm -f -- "$index"
GIT_INDEX_FILE="$index" git read-tree HEAD
GIT_INDEX_FILE="$index" git apply --cached "$patch" || stop 'the patch does not fit this state of the branch. Nothing was changed.'
want="$(GIT_INDEX_FILE="$index" git write-tree)"

if [ -z "$(git status --porcelain)" ]; then
  applied=yes
  git apply --index "$patch"
  echo '1 of 3: applied'
elif [ "$(git write-tree)" = "$want" ] && git diff --quiet && [ -z "$(git ls-files --others --exclude-standard)" ]; then
  applied=yes
  echo '1 of 3: an earlier run stopped after this step, going on from there'
else
  git status --short
  stop 'there are changes that are not committed. Nothing was changed.'
fi

.claude/hooks/tests/test-hooks.sh </dev/null
node tooling/skills/sync.mjs --check </dev/null
node --test --test-reporter=dot tooling/skills/skills.test.mjs tooling/copy/edition/check-edition.test.mjs </dev/null
node tooling/validators/check-references.mjs </dev/null
node tooling/validators/check-language.mjs </dev/null
node tooling/validators/scan-secrets.mjs </dev/null
if [ "$(git write-tree)" != "$want" ] || ! git diff --quiet; then stop 'something changed while the tests ran.'; fi
echo '2 of 3: tested'

git commit --quiet -m 'feat(agents)!: routing table, stronger guards and settings of 2.1.0 (CR-053)' </dev/null
applied=no
[ "$(git rev-parse 'HEAD^{tree}')" = "$want" ] || stop 'the commit does not hold exactly the patch. Do not push it and tell the agent.'
echo '3 of 3: committed'
echo 'DONE: CR-053 is in this branch'
BLOCK
```

**The last line must be `DONE: CR-053 is in this branch`.** Every other end means that nothing was committed, or the line above it says what to do. You may run the block again at any time: a second run changes nothing, and a run after a power cut goes on from there.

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
