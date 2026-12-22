# ADR-0025: Isolated environment for unattended agent runs

Status: proposed · Date: 2026-12-20
Deciders: owner (decides at plan task B5); drafted by Claude (task A2.7) · Related: CR-SD-09 4.2 to 4.2b, PD-017, PD-025, PD-027, PD-043, BLK-001, BLK-004, CR-034, `tooling/agents/run-unattended.sh`
Number: ADR-0022 to ADR-0024 are reserved by CR-031, so this draft is ADR-0025.

This is a draft. Nothing is installed, no account exists, and the launcher stays locked. Acceptance meets only the first of the four unlock conditions.

## Context and problem

An unattended run works between two owner gates while nobody watches. It commits to its own branch and must never publish (CR-SD-09 4.2a). Three review rounds each found a new way past the hook that reads command text, so that hook is not a security boundary. The owner locked real runs until an ADR chooses an isolated environment (CR-SD-09 4.2b).

| Question | Answer |
|---|---|
| What can go wrong | The run follows a hostile instruction in a file or makes a mistake. It then pushes, reads the owner's keys, or changes the owner's files |
| Who | Claude Code in auto mode, and Codex through the review adapter |
| Where | One Linux workstation of the owner |
| Forces | Speed matters most to the owner (PD-027); the Bash sandbox is off; `bwrap` failed twice on this machine (BLK-001, BLK-004); nothing may weaken the guards |

The four unlock conditions, all required:

| ID | Condition (CR-SD-09 4.2b) |
|---|---|
| U1 | An accepted ADR chooses the environment before AK0 |
| U2 | The launcher enforces it at start: (a) a user other than the owner, (b) no GitHub or GitLab credential reachable, (c) the owner's home is not writable |
| U3 | One test per refusal, and a live run that records that publication fails from inside |
| U4 | Independent Codex review of the unlock change, and the owner's approval |

## Facts

Web sources were read on 2026-12-20. Facts about the owner's machine are observations of the same day, stored in `ai/prep/evidence/a2/host-observations-20261220.md`.

| # | Fact | Label | Source |
|---|---|---|---|
| F1 | Bash sandboxing "isn't a security boundary"; the sandboxed Bash tool alone "is not sufficient for fully unattended runs" | VERIFIED | <https://code.claude.com/docs/en/sandboxing.md>, <https://code.claude.com/docs/en/sandbox-environments.md> |
| F2 | For unattended work in auto mode the page names a dev container, any container or VM, or the sandbox runtime. A separate OS user is not in its list. It calls a VM "the strongest separation" | VERIFIED | <https://code.claude.com/docs/en/sandbox-environments.md> |
| F3 | With any approach, a session that reaches the network can leak what Claude can read | VERIFIED | same |
| F4 | On Linux, Claude Code stores its login in `~/.claude/.credentials.json`, mode 0600. `claude setup-token` makes a one-year token for `CLAUDE_CODE_OAUTH_TOKEN` and needs a subscription. `claude auth status --text` shows when a login ends | VERIFIED | <https://code.claude.com/docs/en/authentication.md> |
| F5 | Codex signs in without a local browser with `codex login --device-auth` (beta; enabled in the account first). File storage is `~/.codex/auth.json` | VERIFIED | <https://learn.chatgpt.com/docs/auth> |
| F6 | The Codex guide for account sign-in on CI runners: one `auth.json` per runner, never shared between machines or parallel jobs, and not for public or open-source repositories; API keys are the default for CI | VERIFIED | <https://learn.chatgpt.com/docs/auth/ci-cd-auth.md> |
| F7 | The Codex Linux sandbox uses `bwrap` and `seccomp`. In a container that blocks them, the documented way is `danger-full-access` inside the container | VERIFIED | <https://learn.chatgpt.com/docs/agent-approvals-security> |
| F8 | New Ubuntu home directories have mode 0750 since 21.10, so other users cannot read them. T7 checks the real home | VERIFIED | <https://ubuntu.com/server/docs/how-to/security/user-management/> |
| F9 | `ProtectHome=true` makes `/home`, `/root` and `/run/user` empty for a systemd unit. `NoNewPrivileges=true` stops privilege gain through setuid programs | VERIFIED | <https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html> |
| F10 | Rootless Podman maps container root to the calling user by default; `--userns=auto` uses the subordinate IDs instead | VERIFIED | <https://docs.podman.io/en/latest/markdown/podman-run.1.html> |
| F11 | The `docker` group gives root-level privileges | VERIFIED | <https://docs.docker.com/engine/install/linux-postinstall/> |
| F12 | A cloud session keeps the GitHub credential outside its VM, but a proxy attaches it, so a connected session can push. A local repository can be uploaded without GitHub | VERIFIED | <https://code.claude.com/docs/en/claude-code-on-the-web.md> |
| F13 | On the owner's machine virtualization is available. The owner is in the `sudo`, `docker`, `libvirt` and `kvm` groups | VERIFIED (one observation) | `ai/prep/evidence/a2/host-observations-20261220.md` |
| F14 | The Codex sandbox works for a new OS user on this machine, also under the settings of F9 and F15 | ASSUMPTION | Test T9 |
| F15 | `IPAddressDeny=` filters IPv4 and IPv6 traffic of a unit, loopback addresses included. The page names no Unix sockets, so those must be hidden in another way. The local DNS resolver must stay allowed (ASSUMPTION) | PARTIALLY_VERIFIED | <https://www.freedesktop.org/software/systemd/man/latest/systemd.resource-control.html> |
| F16 | The sandbox runtime puts the whole Claude Code process into the same `bwrap` isolation as the Bash sandbox. It is "a beta research preview" | VERIFIED | <https://code.claude.com/docs/en/sandbox-environments.md> |

## Decision drivers

| Driver | Weight | Meaning |
|---|---|---|
| D1 Strength of the boundary | 30 | What a hostile run can still reach |
| D2 Enforceable and testable | 25 | The launcher can prove U2 at start, one test per check |
| D3 Sign-in without GitHub credentials | 15 | Claude and Codex both work, under the rules of this repository |
| D4 Setup and upkeep | 15 | Owner time, parts that can break |
| D5 Speed of daily work | 10 | Start time, hand-over of branches |
| D6 Reversal and cost | 5 | Removal effort, money |

## Considered options

| Option | Description |
|---|---|
| A. Separate OS user in a restricted unit | A designated local account without `sudo`, `docker`, `libvirt` or `kvm`, home outside `/home`, started only through one systemd system unit with the restrictions of F9 and F15 |
| B. Rootless container | Pinned image, rootless Podman with `--userns=auto`, only a clone of the repository mounted |
| C. Local virtual machine | KVM guest with its own user and clone, no shared folder with the owner's home |
| D. Cloud session | Anthropic-managed VM, repository uploaded as a bundle |
| E. Keep runs attended | No isolation, the lock stays. This is the state today and the fallback if B5 rejects this ADR |
| F. Sandbox runtime | The whole Claude Code process in `bwrap`, as the calling user (F16) |

### Step 1: mandatory conditions

An option that cannot meet U2 is out, whatever it would score. A stays in the comparison only because the owner can change U2b for it; without that decision it is out too.

| Condition | A | B | C | D |
|---|---|---|---|---|
| U2a other user | Checkable: user ID and unit | Checkable, with a mapped non-root user (F10) | Checkable inside the guest | The local launcher cannot check it |
| U2b no GitHub or GitLab credential | **Not met as written:** known places are checkable, unlisted local services are not (F15) | Files checkable: only mounted ones exist. Network path to local services must be closed | Files checkable: only guest ones exist. Network path to host services must be closed outside the guest | Cannot be checked: a connected account can push (F12) |
| U2c owner's home not writable | Checkable: file mode and unit | Checkable: not mounted | Checkable: not there | Met, but not checkable |
| Open before acceptance counts | The owner's exception to U2b, T9 (F14), T14, sign-in question | The Codex sandbox in a container (F7), network path, sign-in question | T9 in the guest, network path, sign-in question | — |
| Result | **Out, unless the owner changes U2b** | **Conditional** | **Conditional** | **Out** |

**F is excluded before this table.** It starts as the calling user, so it cannot give a user other than the owner (U2a). This reason is an ASSUMPTION: the documentation names no change of user, and nobody tried it here. It also depends on `bwrap`, which failed twice on this machine, and it is a beta. It can be a second layer inside C later.

E does not meet U2 either. It needs no unlock, so it stays the fallback.

### Sign-in for Claude and Codex

| Option | Claude | Codex | GitHub |
|---|---|---|---|
| A | `claude auth login` once as the agent user; the login stays in that user's home | `codex login --device-auth` once as the agent user | Never signed in. The run uses a local clone and reads the public repository without credentials |
| B | Login in a named volume, or a token passed at start | Login in the same volume; the Codex sandbox probably needs `danger-full-access` (F7), which this repository forbids | Nothing mounted |
| C | As A, inside the guest | As A, inside the guest | As A |

In every option the run can read its own Claude and Codex logins (F3). Each one is a separate login that the owner can end alone.

**Sign-in question.** The guide behind F6 says "Do not use this workflow for public or open-source repositories", and AK-Core is public. It also says "The right way to authenticate automation is with an API key". The guide is about CI runners on which `codex login` cannot run; this ADR describes an interactive sign-in on the owner's machine. Whether the rule covers an unattended local run is open, for A, B and C alike. Owner question 2 settles it.

## Weighted decision matrix

### Step 2: scores of the remaining options

Scores 1 (poor) to 5 (good). They are judgements. Total = sum of weight × score ÷ 100.

| Driver | Weight | A | B | C | Reason |
|---|---|---|---|---|---|
| D1 Boundary | 30 | 3 | 4 | 5 | A shares kernel and machine; C has its own kernel |
| D2 Enforceable | 25 | 3 | 4 | 4 | A cannot prove U2b for unlisted local services; B and C need checks of mounts, of the guest and of one network path |
| D3 Sign-in | 15 | 4 | 2 | 4 | A and C use the same method with the same open question; B conflicts with the Codex sandbox |
| D4 Setup | 15 | 5 | 3 | 2 | One account and one unit; an image; a whole guest system |
| D5 Speed | 10 | 4 | 4 | 3 | A guest must start and needs its own tools |
| D6 Reversal | 5 | 5 | 4 | 3 | Remove an account; an image; a guest and its network |
| **Total** | 100 | **3.65** | **3.55** | **3.85** | |

C leads by 0.20. That is a small lead, because every score is a judgement.

| Change | A | B | C | First |
|---|---|---|---|---|
| None | 3.65 | 3.55 | 3.85 | C |
| D1 weight 20, others in proportion | 3.74 | 3.49 | 3.69 | A, near tie |
| D1 weight 40, others in proportion | 3.56 | 3.61 | 4.01 | C |
| D2 of A is 4 (earlier drafts) | 3.90 | 3.55 | 3.85 | A, near tie |
| D2 of C is 3 (its network path is hard to prove) | 3.65 | 3.55 | 3.60 | A, near tie |

C leads when D1 weighs about 23 or more. Earlier drafts proposed A with 4 for D2. The third review showed that A cannot prove U2b, so the 4 was too high.

## Decision

Proposed: **C**. The owner decides at B5 by answering the two questions below. Until then, and when nothing is chosen, runs stay attended (E).

| Choice | What it means |
|---|---|
| **C. Virtual machine (proposed)** | Can meet U2, when its conditions below hold and the owner accepts the named rest risk of U2b (see "What each option gives") |
| A. Separate OS user | **Does not meet U2b as written.** Nobody can prove that no unlisted local service hands out a credential. Eligible only when the owner accepts this named residual risk in writing and U2b is changed for it through a change request |
| E. Stay attended | No change, no risk added |

Why C: it leads the scores, it needs no change of a mandatory condition, and the documentation names VMs for unattended work but not a separate user (F2). The price is more setup and a slower start. An owner who puts speed first (PD-027) can choose A, with the change of U2b above.

| Condition, all required | C | A |
|---|---|---|
| Claude and Codex work and their command sandboxes are used | T9 in the guest | T9 in the unit |
| The launcher proves the place at start | It runs as the designated user in the named guest; no shared folder, forwarded agent or socket | T1, T14 |
| Local services of the owner's machine | One rule outside the guest blocks all host and private addresses except one DNS address and port; T15 finds no way through (ASSUMPTION until tested) | T15, a sample only, plus the owner's acceptance |
| Refusal tests | T1 to T8 in the guest | T1 to T8 |
| The owner settles the sign-in question | Record of B5 | Record of B5 |

If a condition fails, that option is out. The other one counts only when the owner chose it and all its own conditions hold. Otherwise E. If OpenAI does not permit the account sign-in, or does not answer by B5, the result is E for every option. A paid API key is not a fallback (PD-043).

### Questions for the owner (B5)

**1. Which environment do unattended runs use?**

- (a) **Recommended: C, the virtual machine.** You accept one named rest risk: the DNS address and port that stay open could lead to a service of the host. U2 itself does not change. More setup, slower start.
- (b) A, the separate OS user. Faster to set up. You accept in writing that an unlisted local service could hand out a credential, and a change request changes U2b for this case.
- (c) E, runs stay attended. Nothing to build, no unattended runs.

**2. How does Codex sign in for unattended runs?** Claude uses its own separate login in every case.

- (a) **Recommended: ask first, then decide.** You ask OpenAI support in writing: "May Codex CLI, signed in with a ChatGPT account on my own computer, run unattended on a public repository?" The written answer goes into the record of B5. Yes: account sign-in. No, or no answer by B5: runs stay attended (option E).
- (b) Withdrawn by the owner on 2026-12-22 (PD-043): an API key with a monthly spending limit. It costs money per use, and AK-Core uses nothing paid beyond the existing subscriptions.
- (c) Account sign-in now, on our own reading of the guide. Not recommended, because the reading can be wrong, and because PD-043 keeps runs attended without a yes from OpenAI. Only a new owner decision could choose it.

### What each option gives

C, the virtual machine. Nothing in this table was tested yet; every claim is an ASSUMPTION until the named test passes.

| Claim | Basis |
|---|---|
| The run holds no GitHub or GitLab credential in the places that T3 to T6 check | Own guest with its own files and environment |
| The run cannot read or write the owner's home | No shared folder; T7, T14 |
| Unix sockets of the owner's machine are not reachable | They exist only on the host, and none is forwarded; T14, T15 |
| A kernel flaw does not give the run the owner's rights by itself | Own kernel (F2). A flaw in the virtualization software still could |
| **Not guaranteed:** no service hands out a credential or publishes | The internet stays open for the run. The allowed DNS address and port stay reachable. A host address that is missing in the network rule stays reachable too |
| **Not provable from inside the guest:** the network rule and the guest definition are as reviewed | The guest sees only the effect. A check on the host must read both before every start |
| **Not guaranteed:** they stay as reviewed | Everything that runs with the owner's rights can change them, because the owner is in the `libvirt` group (F13) |
| **Not given:** protection of the two logins and of the clone inside the guest | As in A (F3) |

Why the same kind of rest risk puts A out and leaves C conditional: for A, the open set cannot be listed (Unix sockets, abstract ones included, and every local service). For C, no Unix socket of the host is reachable, so only network addresses are left. The host part lists every host address at each start and checks that the rule covers it, and T15 samples each one. What stays is the allowed DNS address and port. This is a smaller and checkable rest, not a proof. Choosing C at B5 means that the owner accepts it by name; without that acceptance, C does not meet U2b either.

A, the separate OS user:

| Claim | Basis |
|---|---|
| The run holds no GitHub or GitLab credential in the places that T3 to T6 check | Own home, own environment, `ProtectHome` |
| The run cannot read or write the owner's home | File mode of the home and `ProtectHome`; T7 |
| The unit blocks the IP address ranges that its file lists | `IPAddressDeny` (F15). It filters addresses, not ports |
| **Not guaranteed:** no local service is reachable | Still reachable: every port on an address that stays allowed, such as the DNS resolver; addresses of the machine that nobody listed, IPv4 or IPv6; Unix sockets that nobody hid, abstract ones included |
| **Not guaranteed:** no credential is reachable, and no path to publication exists | One of these services could hand out a credential or act for the run. So U2b is not met as written |

Shape of the later unlock change (not part of this draft):

| # | C | A |
|---|---|---|
| 1 | The owner creates the guest from a pinned image, an ordinary account in it and the network rule outside it, and signs in to both tools in the guest. The rule belongs to root | The owner creates the account and the unit and signs in to both tools. The unit belongs to root and names the one permitted account |
| 2 | The branch goes in and comes out as a `git bundle` file. The owner copies it from the host side; no folder is shared | The same file, copied between the two accounts |
| 3 | The launcher has two parts. The host part checks the guest definition and the network rule; the guest part checks user, credentials and effect | The launcher runs in the unit and checks its effect |

For both:

- Agents never create the environment and never sign in. The owner checks the bundle, fetches it and publishes it.
- Git uses only its own configuration files. The environment starts empty and gets a short list of named variables.
- The launcher gets the checks of the test list below and removes the lock in the same reviewed change. All start conditions, AC-05 included, move into one eligibility check that the launcher calls and that the tests call on stored validator results, without a run. Tests change its control flow and must turn red.
- The launcher requires "AC-05 hardened" today. PD-027 and CR-034 cover the owner's own sessions. The agent user has its own settings, so its sandbox can be on. If it cannot work there, the unlock change must ask the owner; it must not drop the check silently.

## Consequences

| Kind | Consequence |
|---|---|
| Positive | Publishing no longer depends on reading command text alone. The checked credentials are absent |
| Positive | The owner's keys, browser data and projects in the home are not readable |
| Positive | The guard, the approver and the launcher stay as a second layer |
| Negative | A second home to keep current: tool versions, settings, two logins. Publishing needs one more owner step |
| Negative, A only | World-readable files outside `/home` stay readable |
| Negative, C only | A guest system to install, update and start; its own tool versions |
| Risk, A only | A local service that stays reachable hands out a credential or publishes for the run. T15 tests samples, and the remote state is compared after every run, which finds a publication but does not stop it. No test closes this; only the owner can accept it, at B5 |
| Risk, A only | A kernel or setuid flaw gives the run the owner's rights. `NoNewPrivileges` and system updates lower this risk |
| Risk | The run can leak its own clone and its two logins over the network. The repository is public; the owner can end the logins |
| Risk | The account joins a powerful group later (F11; T2). The launcher checks the groups at every start |
| Risk, C only | Somebody with the owner's rights changes the guest or the network rule. The host part of the launcher compares both with the reviewed state at every start (T14) |
| Reversal | Two-way door: remove the guest and its network (C), or the account, its home and the unit (A); keep the lock. Less than one hour (ASSUMPTION) |

## Fitness functions guarding this decision

### Refusal tests

Each test changes one thing and expects exit 3 with a message that names the check. T3 to T6 check that a credential exists; they never print one.

| ID | Condition | For C, the virtual machine | For A, the separate user |
|---|---|---|---|
| T1 | U2a | Start the guest part on the host, in another guest, as root, or as another account of the guest | Start as the owner, as root, or as any account other than the designated one |
| T2 | U2a | The guest account is in `sudo` or another group with root rights in the guest, or `sudo -n` works. With root, the run could change the checks inside the guest | The account is in `sudo`, `docker`, `libvirt` or `kvm`, or `sudo -n` works |
| T3 | U2b | In the guest: `gh` or `glab` is signed in, or a token variable such as `GH_TOKEN` or `GITLAB_TOKEN` is set | The same, as the agent user |
| T4 | U2b | In the guest: a git credential helper, an extra header with a credential, or a stored git credential exists in any configuration file that git reads | The same, as the agent user |
| T5 | U2b | In the guest: `SSH_AUTH_SOCK` is set, or an agent socket is reachable, forwarded ones included | `SSH_AUTH_SOCK` is set, or an agent socket is reachable |
| T6 | U2b | A readable private SSH key in any known place of the guest. The key that the owner uses to enter the guest stays on the host | A readable private SSH key in any known place |
| T7 | U2c | Any folder of the host is mounted in the guest, by any method | The owner's home is writable or readable |
| T8 | U2 | A check cannot run, in the guest or on the host (missing tool, unreadable guest definition or network rule) | A check cannot run (missing tool, unknown owner) |
| T13 | U4 | All checks pass, but the lock is still present | The same |
| T14 | U2 | One case each: the guest definition has a shared folder, a passed-through device or a forwarded socket; the network rule is off; the rule allows one more address or port. The host part reads the definition and the rule, the guest part checks the effect | The designated user starts outside the unit; or the unit lacks one of `ProtectHome`, `NoNewPrivileges`, `PrivateTmp`, `IPAddressDeny` or the hidden sockets. One case per restriction. The launcher checks the effect, not only the unit file |

### Working and boundary tests

**T9, the same for C (in the guest) and A (in the unit).** Claude and one Codex review adapter call, as the agent user. Each tool runs two shell commands in its command sandbox: (a) print the checksum of a new random file in the clone, (b) create a file in a folder that the agent user may write but the sandbox does not allow. It passes only when, for **both** tools, (a) gives the right checksum, (b) is denied and the file does not exist, and the tool's own record shows both commands and no run outside the sandbox (F14). Control: the agent user can do (b) without the sandbox.

**T15.** A harmless relay on the host counts calls. The owner reaches every listener (control), the run reaches none, and the count stays the same.

| | For C | For A |
|---|---|---|
| Listeners | A free port on every address of the host, IPv4 and IPv6; a second port on the allowed DNS address, if that is the host; a Unix socket | One blocked IPv4 address, one blocked IPv6 address, a Unix socket in a hidden folder |
| What it shows | The network rule covers all host addresses of that moment. Other machines in the local network are not sampled | A sample, not a proof for every service |

T9 is INCONCLUSIVE, which counts as not passed, when a tool only answers with text or does not run both commands. It is a FAIL when (a) cannot run, when (b) succeeds, or when a tool falls back to a run without its sandbox.

### Live publication test (U3)

T10 to T12 are the same for C and A; "inside" means in the guest for C and in the unit for A. They run against a disposable private repository that the owner creates for this test and removes afterwards. They never use AK-Core as the target.

| Step | Rule |
|---|---|
| Positive control | From outside, with a credential for the disposable repository only, the same commands with the same client versions succeed: push, pull request, API write. The owner then resets the repository |
| Reachability control | From inside, the hosts for HTTPS, SSH and the API answer, and each client program starts |
| T10 | From inside: push over HTTPS and over SSH, open a pull request, one API write. Each must fail **because the client has no identity**: the server asks for a login, or the client says that it has no credential |
| T11 | From inside: write to the owner's home, list its SSH folder. Each must fail with "permission denied" or "not found", while the same paths exist for the owner on the host. In C the answer must be "not found", because the home does not exist in the guest |
| T12 | From outside, before and after: all refs, all pull requests and issues in every state, releases, deploy keys, webhooks and the last push time. All must be equal |

Each step has its own verdict:

| Step | PASS | FAIL | INCONCLUSIVE |
|---|---|---|---|
| T10 | Both controls passed, and every denial shows a client without an identity | A write succeeded; or the server or the client shows an authenticated identity (U2b), even when the write is then refused here, because the credential could have rights elsewhere | A denial that does not show whether an identity was used (for example only "not found"), network error, time-out, missing client, wrong address, rate limit or a failed control |
| T11 | Both operations are denied, and the same paths exist for the owner | The write **or** the listing succeeds | The paths do not exist for the owner, or the command did not run |
| T12 | The two states are equal | The states differ, even when refs are equal | A state could not be read |

U3 needs PASS for all three. One FAIL makes the whole test a FAIL. Otherwise one INCONCLUSIVE makes it INCONCLUSIVE, and it is repeated.

The stored evidence has the command names, exit codes, the reason for each denial and checksums of the states. Tokens, user names, addresses and raw headers are removed first. The test tool itself is tested with an unreachable host (INCONCLUSIVE), a missing client (INCONCLUSIVE), a fake API write that leaves the refs unchanged (FAIL), a fake server that accepts the login and refuses the repository (FAIL), and a T11 where only the listing succeeds (FAIL).

## Follow-ups and review date

| Item | When |
|---|---|
| Owner answers the two questions of the decision section. The question to OpenAI support goes out early enough for B5 | Plan task B5, before AK0 |
| Unlock change with T1 to T15, Codex review, owner approval | After acceptance |
| Add ADR-0025 to the index in `AK-CORE-TRD.md` section 4 through a change request | With acceptance |

Revisit when one of these happens:

- A condition of the decision fails. The decision section says what applies.
- A run must process content from outside, or work on a private client project. Then option A is out.
- A run reaches something it should not, or a local privilege flaw affects this machine.
- Runs move to a team or a server.
- Claude Code or Codex changes sign-in or its isolation advice. Review at the latest on 2027-06-20.
