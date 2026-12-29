# CR-034 — AC-05 reports the switched-off sandbox as an accepted risk

| Field | Value |
|---|---|
| ID | CR-034 |
| Title | The owner's decision to keep the Claude Code sandbox off (PD-027) becomes a record that setup check AC-05 reads |
| Date | 2026-12-20; revision 5 after Codex rounds 1 to 3 and the second-model review |
| Author (agent) | Claude (task A2.9) |
| Status | Approved by the owner on 2026-12-22: 1a, 2a, 3a (PD-074, PD-075). Not applied: the owner applies both patches (section 7) |
| Class | process |
| Sources | PD-027 (replaces the sandbox item of PD-017 and the purpose of PD-025), BLK-004, plan tasks A2.9 and A2.1 |
| Impacted IDs | AC-05; R-13, R-40, R-62, R-79, R-104 (kept); `DESIGN.md` Q11 and AC-05 of SD-2026-12 |

Nothing is applied. The change is in two patch files beside this document.

> **Note of 2026-12-29.** The validator patch has been in the repository since task T32 of the 2.1.0 plan. The record (`CR-034-owner.patch`) goes in with the block in [CR-053-owner-block.md](CR-053-owner-block.md). The notes below mark what no longer holds; the text around them stays as it was approved.

## 1. Reason

PD-027 switched the Bash sandbox off for good. Setup check AC-05 (`tooling/validators/check-agent-setup.sh`) still fails whenever any scope has `sandbox.enabled: false`. So the setup can never be confirmed (plan step A2.1), although the owner decided.

Skipping AC-05 would hide the risk and any later, unplanned weakening. The check must keep failing for everything the owner did not decide.

The Claude Code documentation says that Bash sandboxing "isn't a security boundary" (VERIFIED, <https://code.claude.com/docs/en/sandboxing.md>, 2026-12-20). Switching it off still removes a real limit: shell commands can then write wherever the user can write, and reach any host.

## 2. Changes

### 2.1 The record (`CR-034-owner.patch`, the owner applies it)

New file `governance/accepted-risks.json`: risk AR-001, check AC-05, decision PD-027, user scope, `sandbox.enabled` is `false`.

The file has exactly one valid content, byte for byte. The version in the `HEAD` commit and the working file must both be that text; nothing is parsed. If git reports an error, the record does not count. Another decision needs a reviewed code change. `governance/` is a protected path, so agents cannot write it with their file tools.

### 2.2 Check and tests (`CR-034-validator.patch`)

| File | Change |
|---|---|
| `tooling/validators/check-agent-setup.sh` | The fixed text, the check of the record and the new status `RISK` for AC-05. It names PD-027 and says "Not a pass" |
| `tooling/tests/test-ac05-accepted-risk.sh` | New test: 31 checks, and one more when the record is in the repository |
| `tooling/tests/test-agent-setup.sh` | The full suite runs the new test |

The installer and the template `settings.baseline.json` do not change: a fresh install has the sandbox on, and the owner switches it off in the user settings afterwards. An installer option can come later through its own change request, when a fresh install needs it.

> **Note of 2026-12-29: no longer so.** Since task T32 the template has `sandbox.enabled: false`, so a fresh install has the sandbox off. **CONFLICT:** this paragraph and option (e) of section 6 (rejected) against the approved plan of 2.1.0, task T32 ("a new install follows the decision sandbox off", PD-027). Resolution: the plan is newer and the owner approved it, so it holds. What stays true: AC-05 fails while the sandbox is off and no valid record is there.

### 2.3 Result of AC-05

| Situation | Today | After this change |
|---|---|---|
| Off only because of the user settings, valid record | FAIL | **RISK**, names PD-027 |
| Off, no valid record | FAIL | FAIL |
| Off in a project file, with or without the record | FAIL | FAIL |
| Off for the user, on in the project (effectively on) | FAIL | FAIL |
| `allowUnsandboxedCommands` true or a wider network list | FAIL | FAIL |
| `sandbox.enabled` missing or not a boolean | FAIL | FAIL |
| On, and the `bwrap` probe fails | FAIL | FAIL |
| On and correct | MANUAL | MANUAL |

`RISK` does not count as a failure, so the validator can end with `fails=0` and exit 0. The line stays in the result file. No line ever says PASS for AC-05.

## 3. Questions for the owner

**1. Do you accept this change request?**

- (a) **Recommended: yes, as written.** You apply both patches with the two blocks of section 7.
- (b) Yes, but with the limit of question 2 (b).
- (c) No. AC-05 keeps failing and A2 cannot close.

**2. Who may get `RISK` instead of `FAIL`?** The record sits in a public repository. Anyone whose own user settings switch the sandbox off gets `RISK` when the checkout holds the record, although PD-027 speaks only about your sessions.

- (a) **Recommended: accept this.** The line says "Not a pass", the record switches nothing off, and the launcher asks for another line.
- (b) Limit it: the check also needs a marker on your machine that names the record. A small extra change.

**3. Which value do you want for `sandbox.allowUnsandboxedCommands` in `~/.claude/settings.json`?** PD-027 covers only `sandbox.enabled`. While this second value is `true`, AC-05 fails, with or without the record.

- (a) **Recommended: `false`.** With the sandbox off this has no effect on daily work. It matters when somebody switches the sandbox on again: `true` would let commands leave it.
- (b) `true`. Then AC-05 keeps failing, unless a new decision covers this value too (option (c) of section 6).

## 4. Impact

| Item | Effect |
|---|---|
| Plan | Unblocks A2.1. No task or date changes |
| Unattended runs | None expected. The launcher asks for the line "AC-05 MANUAL hardened", which `RISK` does not match (read in the file, not tested). The lock also stays (ADR-0025 draft) |
| Installer and updater | Not changed. The updater does not write sandbox settings; it only lists the difference |
| Other checks | AC-01 to AC-04 and AC-06 to AC-10 are not changed |
| `ai/prep/setup-redesign/DESIGN.md` | Describes the earlier rule and stays as history; this change request is the newer source |
| Effort | Owner: one commit, and one settings edit if question 3 needs it |

## 5. Risk and rollback

| Risk | Answer |
|---|---|
| The record becomes a general way to silence checks | One fixed combination is accepted |
| An agent writes the record through the shell | It must be committed, and the owner reviews the pull request. This is not a hard barrier |
| Only the validator patch is applied | Nothing weakens: AC-05 fails while the sandbox is off |
| Another person installs from a tree that holds the record | The sandbox is installed on. Question 2 covers the case that they switch it off. A product copy must not take the record over |
| `fails=0` is read as "no risk" | The `RISK` line stands in every result file |

> **Note of 2026-12-29.** "The sandbox is installed on" no longer holds (note in 2.2): a person who installs from this tree has it off, and AC-05 shows `RISK` to them too. The rule on copies is kept: `tooling/copy/manifest.json` leaves `governance/` out.

Rollback: revert the commit and set `sandbox.enabled` to `true`. Without the record, "off" fails again.

## 6. Options

| Option | Consequence |
|---|---|
| **(a) Record in `governance/`, fixed values (recommended)** | Smallest change that keeps every other failure; the owner controls the record |
| (b) Read PD-027 from `ai/prep/DECISIONS.md` | No new file, but free text is hard to check, agents may edit it, and the folder is archived later |
| (c) As (a), and the record also accepts `allowUnsandboxedCommands: true` | No settings edit, but it accepts more than PD-027 says and needs a new decision |
| (d) Remove AC-05 | Hides the risk and all later weakening. Not acceptable for A2.9 |
| (e) Set the template `settings.baseline.json` to `false` | Rejected. The template is public, so every install from it would have the sandbox off, for everyone |
| (f) Reject | AC-05 keeps failing and A2 cannot close |

Assumption: `governance/` is the right home for the record, although the folder does not exist yet.

## 7. Verification

Evidence: `ai/prep/evidence/a2/cr-034-tests.log`, made in throwaway copies with a temporary home and substitutes for the `claude` and `codex` commands.

| Check | Result |
|---|---|
| `git apply --check`, both patches, clean copy | Exit 0 for both |
| New test, unpatched tree | Red: 8 of 31 checks fail |
| New test, validator patch | Green: 31 of 31 |
| New test, both patches | Green: 32 of 32 |
| Two changed validators: RISK line not stored; failed probe reported before RISK | Each turns the test red |
| Symlink in the tooling folder, at the record and at its folder | Refused with exit 2 each time; the target stays unchanged |
| `test-update-agent-setup.sh`, patched tree | 35 of 35 |
| `test-setup-review5.sh`, patched tree | 9 of 9; no test key left behind |
| `shellcheck`, before and after | No new finding; the new file has none |
| The owner's two blocks, under `bash` and `zsh` | Both shells: stop on an unrelated edit, a failing `git status`, a file that is staged during the test, an extra staged file and a later edit. Undisturbed: one commit with exactly the 4 files |

Limits:

- **Nothing is proved about the launcher.** It was not started, and no test covers it. Read in the file only: it asks for the line "AC-05 MANUAL hardened", and the lock is still there. The unlock change of ADR-0025 must add an eligibility check that a test can call.
- The full suite `test-agent-setup.sh` was not run, because it starts the real `claude` and `codex` programs with the real home in their environment.

### For the owner only, after the decision

> **Note of 2026-12-29: do not run the two blocks below.** `git apply` refuses the validator patch, because it is applied already. The block in [CR-053-owner-block.md](CR-053-owner-block.md) takes their place.

Agents do not run these blocks. Use a new branch with nothing uncommitted. A block that does not end with its `DONE` line has stopped, and nothing may be committed then.

Block 1 stops when anything else is changed. It stages the two patches, shows exactly that state, tests it, and stops when it changed during the test.

```bash
( set -eu
  keep="$(git rev-parse --git-dir)/cr-034-tree"; rm -f -- "$keep"
  state="$(git status --porcelain)"; test -z "$state"
  git apply --index docs/change-requests/CR-034-validator.patch docs/change-requests/CR-034-owner.patch
  tree="$(git write-tree)"; git --no-pager diff HEAD "$tree"
  bash tooling/tests/test-ac05-accepted-risk.sh
  test "$(git write-tree)" = "$tree"
  echo "$tree" > "$keep"; echo "DONE: read the diff above, then run block 2" )
```

Block 2 commits only the state that block 1 showed and tested.

```bash
( set -eu
  tree="$(cat "$(git rev-parse --git-dir)/cr-034-tree")"
  test "$(git write-tree)" = "$tree"; git diff --quiet
  git commit -m "feat(setup): report the switched-off sandbox as an accepted risk (CR-034)"
  test "$(git rev-parse 'HEAD^{tree}')" = "$tree"; echo "DONE: committed" )
```

If block 2 made a commit but printed no `DONE` line, do not push that commit.

After the answer to question 3, `tooling/validators/check-agent-setup.sh --run-project-hook-tests` prints `AC-05  RISK     accepted risk PD-027`.
