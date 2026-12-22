# Decision sheet: the 18 pending owner decisions (plan task A2.6)

Date: 2026-12-20. Author: Claude Code (Phase A). Status: PROPOSED. **Nothing here is decided; only the owner decides.**
**Update 2026-12-22:** the owner answered every entry. Entry 5 (leaked token) is answered by PD-034: deleted; the statement on the security log is still missing. The answers to the other entries are PD-050 to PD-073 in `ai/prep/DECISIONS.md`: recommendation `a` everywhere, except X1 (option d, deferred). The text below stays as it was given to the owner.
Source list: `ai/prep/PROBLEM-REGISTER.md` section 7. State checked on 2026-12-20 at commit `219d7c5`.

## How to answer

- **Option `a` is always the recommendation.** Read what `a` says: for two risks in entry 18 it means "reject" (18.2 and 18.4).
- **An answer is a decision, not proof.** An action stays open until it is done and recorded. Your word is recorded as your
  statement with a date. No answer sets anything to VERIFIED, and an approved text closes its conflict only when it is applied.
- One code per entry: `6a 7a 9b`. Entries 1 and 14 to 18 have points. Without a point number only `a` is valid there; it covers every point.
  Any other letter needs the number: `16a 16.3b` means "all recommendations of 16, but option b for point 3".
- All recommendations in one line: `1a 2a 3a 4a 5a 6a 7a 8a 9a 10a 11a 12a 13a 14a 15a 16a 17a 18a`,
  and for the extra answers at the end: `X1a X2a X3a X4a X5a`.
- The agent then writes one `PD` entry per answer. An entry without an answer stays open, and A2.6 stays open with it.

| Group | Entries |
|---|---|
| Already decided or done, confirm | 3, 4, 8 |
| Still open: a check or your statement is missing | 6, 14 |
| Recommend to decide now | 1, 2, 5, 7, 12, 13, 15, 16, 17, 18 |
| Recommend to defer with a trigger | 9, 10, 11 |

Entries 5 and 13 are the two owner actions of task A2.5. They wait for nothing.

## Already decided or done, confirm

| # | What it is | State today, with proof | Options | If nothing is done |
|---|---|---|---|---|
| 3 | Skills for Codex were left out of the installation until their format is verified | You confirmed this on 2026-12-18 (`ai/prep/setup-redesign/CRs.md`, row CR-SD-08) | **a** Confirm. Trigger to reopen: the Codex skill format is verified, at the latest when AK3 builds the skill sync · **b** Reopen now | Nothing changes |
| 4 | Install the new agent setup on your real home and merge pull request 3 | Done. Validator on the real home on 2026-12-19: `fails=0` (`ai/prep/evidence/agent-setup-check-20261219T010407Z-L4xvxL.txt`). That was before PD-027; check AC-05 fails now, see entry 8. The checks that the validator marks MANUAL belong to A2.3. You merged pull request 3 on 2026-12-19 (`d9f3faa`) | **a** Confirm: installed and merged · **b** Reopen | Nothing changes |
| 8 | Make the operating-system sandbox work for Claude Code | Decided: you switched the sandbox off permanently (PD-027). BLK-004 is closed | **a** Confirm the decision; the follow-up is CR-034 (A2.9, on branch `agent/claude/a2-isolation-sandbox`, merged after this one) · **b** Reopen the sandbox question | Check AC-05 fails by design (PD-027) until CR-034 is decided and applied |

## Still open: a check or your statement is missing

`6a` and `14a` keep the missing checks open with a trigger. They mark nothing as done.
`14.3a` rests on an inference: its `PD` entry must say "not checked".

| Point | What it is | State today | Options | If nothing is done |
|---|---|---|---|---|
| 6 | Something outside the repository redirected Claude to other models | Open. Check AC-01 passes on the real home (validator file of entry 4), but it reads files only. No record shows which provider a running session uses | **a** Keep open; trigger: the `/status` check of A2.3 is recorded. You run it · **b** Close now on AC-01 alone; the `PD` entry says that no running session was checked | A redirect in a running process stays unseen until A2.3 |
| 14.1 | Upload the documents skill to claude.ai | Open. The session of 2026-12-20 lists a skill `ak-default-documents` from claude.ai. Nobody compared its text with the repository | **a** Keep open; trigger: A3.9 uploads it again with 1.0.1, and the text is compared then · **b** You state that the uploaded text is the one of 1.0.0 | An old text may stay on claude.ai until A3.9 |
| 14.2 | Archive the old session | Open. Only you can see it | **a** Keep open; trigger: your statement, at the latest for A2.8 · **b** You state that it is archived · **c** Drop the step | An old session can wake up again, as it did once (`ai/prep/HANDOFF.md:165`) |
| 14.3 | Log in again for the `remember` plugin | No record of a login. Check AC-03 of 2026-12-19 allows only plugins with the status PINNED, and none has it, so the plugin was not enabled then (INFERENCE: the check does not name it). The login has no use now | **a** Record "not applicable, plugin state not checked"; trigger: somebody enables the plugin · **b** Keep the step | Nothing |

## Recommend to decide now

### Entry 5: Leaked access token

State: rotation record missing (PRB-SD-030).

- **a** Do the token step of A2.5 now: delete the token on GitHub, read the security log, and give the agent the date
  for the record · **b** It is done already: give the date, and the agent records it as your statement.
- The entry stays open until the rotation record exists. If nothing is done: no push happens (PD-033, in `ai/prep/DECISIONS.md` on branch `agent/claude/phase-a-state`), and A2 cannot close. A deferral is not offered.

### Entry 13: Signing key

GitHub does not know your signing key. Checked today (`github-facts.txt`): the tag `ak-default-v1.0.0` is `verified: false`, `unknown_key`, and
the public list of signing keys of the account is empty (BLK-002).

- **a** You register the key now, yourself; an agent never does. First check that `gh` is signed in as `D-Abdullah` and that the public key
  has the fingerprint of the key that signed the tag, `SHA256:N5I/3owk/ciC7N/BhDTT1mqwkWCJJuXv+G1TuHAkuS8`. The commands under "RELEASED" in
  `ai/prep/HANDOFF.md` are only a reference · **b** Defer to the start of A3.8 at the latest.
- The entry stays open until GitHub shows the tag as verified. If nothing is done: releases 1.0.1 (A3.8) and 2.0 (A4.6) cannot be published.

### Entry 1: Leftovers of the last Codex review of the setup

| Point | What it is and state today | Options | If nothing is done |
|---|---|---|---|
| 1.1 | When the old setup was moved aside on 2026-12-18, an unencrypted copy stayed under `~/backups/ak-setup/`. Codex has no rule that stops it from reading there (PRB-SD-190). Whether the copy still exists was not checked | **a** In this order: (1) make the moved folder unreachable for a moment, and check in a new terminal that Codex and one adapter self-test run; (2) compare the copy with the encrypted file list of the archive: each file of the copy is listed with the same checksum; (3) restore one file from the archive into an empty folder and compare it; (4) only then move the unencrypted copy off this machine or delete it. **If one check fails or cannot be shown, keep the copy.** Today the `codex` command points to `~/.codex`, not to the copy, but none of these checks is recorded · **b** Accept the risk with a `PD` entry | Old settings and session files stay readable for every program of your user |
| 1.2 | The fixes of that round (`732ff56`, follow-up in `33ff695`) were merged with pull request 3 (`d9f3faa`). An automated security scan ran, but no independent review is recorded (PRB-SD-016). Besides the daily-report skill they change the backup, the installer, the validator and the global settings. Recorded Codex reviews cover the changes after `945f3d4`; the one review before that looked only at the validator change | **a** One independent review of the whole range `d4130b5..945f3d4`, nothing left out, before A2.8 (27 files outside `ai/`) · **b** Accept without a review; trigger: the next change of one of these files | Rule 2 of `AGENTS.md` was not met before this merge. **A later review finds errors, but it does not repair that.** With `a` and with `b` the `PD` entry records the exception |
| 1.3 | Your rule for that round ("fix blockers only, the rest are known issues") is not in `DECISIONS.md` (PRB-SD-017) | **a** The agent writes it as a `PD` entry, marked as relayed · **b** Leave it in the review file only | The deferral of R-114 to R-117 has no first-hand record |

### Entry 2: Setup change requests

Your patch of 2026-12-18 is applied (`bc87329`). One thing is left: the catalog does not list our own agents and skills
(CONFLICT-SD-07). The exact text is in `docs/change-requests/CR-032-catalog-agent-setup-rows.md`.

- **a** Approve CR-032 as written. CONFLICT-SD-07 closes when it is applied, except the plugin rows · **b** Only the five agent
  rows; the conflict stays open for the skills · **c** Defer everything to plan task T4.4; the conflict stays open.
- If nothing is done: the catalog stays incomplete. Nothing breaks.

### Entry 7: claude.ai connectors in Claude Code sessions

In the session of 2026-12-20, at least 19 connectors of your claude.ai account (mail, files, marketplaces and others) were loaded, also in
AK-Core. State: still on. The setup template switches them off (`tooling/claude/global/settings.baseline.json:181`), but you
kept them on (`ai/prep/setup-redesign/HANDOFF.md:113`), and no `PD` entry says so. PD-028 switched off plugins, not connectors.

- **a** Off for AK-Core only: you add `"disableClaudeAiConnectors": true` to `.claude/settings.json`, and switch them off in
  Desktop when you work on AK-Core. Reason: text from files and web pages could misuse tools that send messages or spend
  money, and the sandbox is off. ASSUMPTION: the project setting works in the terminal; a new session must prove it.
  Desktop ignores it (GAP-SD-01)
- **b** Keep them on, with a `PD` entry, and correct the template
- **c** Off everywhere, with a managed settings file
- If nothing is done: the connectors stay on, and the template and your real setup disagree.

### Entry 12: Your user name in old evidence files

Old logs contain the path of your home folder. A new count finds 26 files, all under `ai/prep/evidence/`; the register
knew two. Your name is public in the commits anyway.

- **a** Accept and leave the files. Evidence stays exactly as it was recorded. Trigger: these folders are copied into a
  client project · **b** Replace the path in a separate commit. Git history keeps it in any case.
- If nothing is done: the same as `a`, but without a record.

### Entry 15: Housekeeping

| Point | State today | Options | If nothing is done |
|---|---|---|---|
| 15.1 Old cards in the Claude artifact "AK Default" | Not checked; they were moved to an archive folder there | **a** Delete them when 1.0.1 is published (trigger: A3.9) · **b** Keep them | Old domain-specific cards stay in the private artifact |
| 15.2 Release tarball in the repository folder | Done: no such file in the folder, ignored by `.gitignore`, and an asset of the GitHub release (`github-facts.txt`) | **a** Confirm closed · **b** Reopen | Nothing |
| 15.3 Second worktree made by Kilo | Still there, at `45c547a` | **a** You remove it with `git worktree remove`, which refuses if it holds changes · **b** Keep it because you use Kilo | It keeps an old copy of the repository; no harm |

### Entry 16: Specification and plan

| Point | What it is and state today | Options | If nothing is done |
|---|---|---|---|
| 16.1 | Two checksums for the old design ZIP. `ai/prep/GAPS.md` GAP-031 explains it: one is the original export, the other a re-packed copy. PD-009 says that no other design project needs an export | **a** Accept the explanation, and state again that no other project needs an export (PD-009). The `PD` entry must say that this is your statement and that **no archive was checked**. D0.6 becomes "not applicable", not "done" · **b** Search for the original file | The conflict stays open without any effect |
| 16.2 | Repository public or private. GitHub shows it as public (`github-facts.txt`) | **a** Confirm: it stays public, your decision D-RD-444 · **b** Reopen | Nothing |
| 16.3 | May each product have its own hand-made `tokens.json`? The prompt P31 and the catalog say yes, the rule C-02 says no | **a** No: a product has a brand layer as input, and `tokens.json` is generated from it (fits D-RD-027). CR-031 sets the theme rules for AK Default, and a follow-up in phase B, batch 4, corrects P31 and the catalog · **b** Yes: change C-02 | Two rules contradict each other until a product is started |
| 16.4 | The specification is not consistent about document IDs, priorities and statuses (CONFLICT-PREP-024). One of six points is done (the label `ASSUMPTION`) | **a** Put it into the document standards, plan task B4.1 · **b** A separate change request now | B4.1 could miss it |
| 16.5 | Node 24 or Node 26 | **a** Confirm the decision: Node 24 (PD-012, CR-017 option a). The Node 26 test in CI is planned, not built. Next review: DD-04 in AK8 · **b** Reopen | Nothing |
| 16.6 | Business rule BR-10 (no real client data in development tools) has no requirement with an ID, and the business goals are not linked to measurable requirements | **a** Add the requirement as SEC-09 in phase B, batch 2, with CR-RD-10, and link the goals in B6 · **b** Defer both to AK1 | The traceability check of AK1 reports a gap |
| 16.7 | The plan needs new effort estimates | **a** Confirm: it is plan task B6, and you decide the duration at CP-5 · **b** Estimate now | Nothing; it is scheduled |

### Entry 17: Design system

| Point | What it is and state today | Options | If nothing is done |
|---|---|---|---|
| 17.1 | The font files are not shipped (`design/ak-default/exports/fonts/` has only CSS and a README). The work is in A4 (PD-022); the source is open | **a** Decide the typefaces and the source together in CR-031 (A4.1): files with an open licence (OFL), exact version, checksum · **b** Decide the source now for the present typefaces · **c** Ship no files; each product fetches them at build time | A4.1 stops at this question |
| 17.2 | Four choices of review round 1 that you may revisit: text wraps instead of being cut; what counts as accent use; the Angular ID service; the status label of batch 8 (`design/ak-default/governance/governance.md:108`) | **a** Keep all four; they are part of the released 1.0.0 · **b** Name the one to change; it goes to 2.0 | They stay, without an owner record |

### Entry 18: Risks that only the writer accepted

| Point | Risk | Checked today | `a` (recommended) | `b` | Trigger |
|---|---|---|---|---|---|
| 18.1 PRB-TG-034 | A setting that we remove from the template is not removed from your machine | Still true in a new form: `tooling/update-agent-setup.sh` only adds to `settings.json` and reports every other difference (lines 12 to 15) | **Accept**: you read the report | Reject: build a removal step | An update report shows a removed `allow` rule |
| 18.2 PRB-TG-043 | A personal preference sits in a file that every project uses | Still there, and in more files than the register says: `tooling/codex/AGENTS.md:65` and the three copies of `ak-report.md` (line 28) set one Arabic dialect | **Reject and fix**: "reply in the user's language", as in the global Claude file (patch 3 in `path-parity-before-moves.md`; then you run `tooling/update-agent-setup.sh`, or AC-07 and AC-08 fail). AK-Core must stay neutral | Accept | - |
| 18.3 PRB-TG-047 | Old agents or skills stay on your machine after we remove them here | Still true, and now visible: the update prints each one and leaves it (`tooling/update-agent-setup.sh:131`) | **Accept** | Reject: build a clean-up step | The report lists an agent or skill that is still loaded |
| 18.4 PRB-TG-050 | `.mcp.json` is not a protected file, so an agent can edit it | The reason for accepting was that new servers need approval. But the approval list holds names only (`enabledMcpjsonServers`), so an edit could change the command behind the approved name `playwright` (INFERENCE, not tested) | **Reject and reduce**: patch 2 in `path-parity-before-moves.md`, and block 3 of CR-033 if you approve that CR. Then you run `tooling/update-agent-setup.sh`, or AC-07 and AC-08 fail. It blocks direct edits by Claude. **It is not a border:** a shell command or Codex can still change the file (tested for the shell). You accept that rest; your review of the diff and check AC-03 can find it | Accept the whole risk without the patch | The decision on ADR-0025 (B5; same branch as CR-034), or an enforced Codex path rule |
| 18.5 PRB-TG-060 | The Codex command rules compare only the beginning of a command, so unusual spellings pass | Nothing changed | **Accept**: reviews run read-only, tasks run in a worktree | Reject: no known way to fix it in the rules | Codex can match arguments, or a real case happens |
| 18.6 PRB-TG-067 | The command guard can be bypassed; it is not a security border | **The old reason is no longer true.** It said "the sandbox remains the control", and the sandbox is off (PD-027) | **Accept with a new reason**: deny rules, guard, secret scan and your review before each merge; real unattended runs stay locked | Reject: switch the sandbox on again | The decision on ADR-0025 (B5), or any agent that runs without you |
| 18.7 PRB-SD-153 | The backup trusts the installed `age` program without a signature check | Nothing changed; its package and behaviour are checked | **Accept** | Reject: add a signature check | `age` is installed from another source than the system packages |

If nothing is done with entry 18: the risks stay accepted only by the agent that wrote the code, and A2.8 cannot confirm them.

## Recommend to defer with a trigger

| # | What it is | State today | Options | Trigger | If nothing is done |
|---|---|---|---|---|---|
| 9 | Choose which Claude Code plugins to inspect and switch on | All are off, with status `TRIAL-pending`; every `sha` is still `PENDING-CATALOG-1.6-INSPECTION` (`tooling/claude/global/plugins.lock.json`) | **a** Defer; all stay off · **b** Inspect `typescript-lsp` now · **c** Give up the plugins | Plan task T4.8, with `typescript-lsp` first | The same as `a` |
| 10 | An access key for the documentation service Context7 | It works without a key | **a** Defer · **b** Install a fixed program version and a key now | The service limits us, or asks for a key | The same as `a` |
| 11 | A record of your approval for each program that may read the keyring | No program is approved: "0 active entr(ies)" (validator file of entry 4, line `AC-08`) | **a** Defer; the first approval gets a `PD` entry before it is activated · **b** Write a rule now | The first active entry | The same as `a` |

## Five more answers from tasks A2.4 and A2.2

These are not part of the 18. Details: `docs/change-requests/CR-033-unattended-runs-spec-text.md` and the end of
`ai/prep/setup-redesign/CRs.md`.

| Code | Question | Options |
|---|---|---|
| `X1` | CR-033, the specification text for unattended runs. The letters are the options of the CR | **a** CR-033 (a): blocks 1 and 2, applied in phase B, batch 1. **You also approve four rules that CR-SD-09 does not have:** no verification or release in VS Code; unattended runs only for building, so documentation, design, integration and verification stay attended; no unattended start from Desktop; and you read `settings.local.json` before each verification or release. CONFLICT-SD-10 and -12 close when applied · **b** CR-033 (b): block 1 only. You also approve two new rules: no verification or release in VS Code, and you read `settings.local.json` before each of them. The text on unattended runs waits for ADR-0025. Only CONFLICT-SD-10 closes, when applied · **c** CR-033 (c): reject. Nothing closes · **d** Decide later, in batch 1. **This approves nothing and closes nothing** |
| `X2` | CONFLICT-SD-08: a full reinstallation first moves the Codex program away, then the installer refuses. The machine then has no working setup, and no tested way brings Codex back | **a** Accept until the next full installation, a second machine or a second developer; a tested way is built then, before anything is moved · **b** Fix the scripts now |
| `X3` | CONFLICT-SD-09: an open Claude app recreates files during a full reinstallation, and the installer refuses. The old setup is already moved aside | **a** Accept, same trigger · **b** Fix the text of the script now |
| `X4` | CONFLICT-SD-16: deny rules that have no effect but that two checks require | **a** Accept until the launcher is unlocked or T3.2. The conflict stays open, also after CR-033 · **b** Change it now |
| `X5` | A2.2 asks for a "reserved" mark in each list, but the settings file is JSON and cannot hold one | **a** Accept the mark in `protected-paths.conf` (patch 1) as the substitute for the settings rules · **b** No exception: A2.2 stays open for this list until T4.2, T4.7 and S1b.1 create the folders |

For entry 2 the letters are also the options of the CR: `2a` is CR-032 (a), `2b` is (b), `2c` is (c).

CONFLICT-SD-17 needs no code: the specification says that GitHub enforces your review, and it does not. `X1a` and `X1b` correct the
text; the control itself comes with S1b and T4.7. Until then your own look before each merge is the control.

## Limits of this check

- Not checked: your claude.ai account, the Claude artifact, the backup folder, and the process environment. The guard
  blocks reading the environment, and the backup folder can hold credentials.
- The GitHub facts (tag, release assets, pull request 3, signing keys, protection of `main`) were read from the API on
  2026-12-20. The output is in `github-facts.txt` in this folder.
