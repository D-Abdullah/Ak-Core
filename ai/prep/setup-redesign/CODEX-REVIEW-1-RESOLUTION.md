# Codex review 1 — resolution (PR 3 at a741ea0, REQUEST CHANGES, 22 findings)

Source: `ai/runs/codex-review-20261217T191541Z-1750114.json` (gpt-6.3-astra, xhigh). Fixes are uncommitted on branch
`claude/project-thread-gg6s06`. Evidence: `ai/prep/evidence/setup-redesign/round7/test-run.log` (temp homes, stub age),
self-tests listed below. Status of every fix: IMPLEMENTED; VERIFIED (stub age) where a test is named. Real `age` is not
installed, so real encryption is UNPROVEN; the production path was shown to refuse non-age output.

| ID | Sev | Fix | Test (round7 step or self-test) |
|---|---|---|---|
| R-01 | blocker | `--fresh` backs up every managed destination that exists (`.claude`, `.claude.json`, `.config/ak-setup`, `.config/ak-default`, `.codex` with `--with-codex`); absent ones recorded in encrypted `meta.txt.age`; rollback restores scope and removes destinations absent at backup time | "R-01: backup meta records scope and absent destinations"; "R-01: restored state equals the pre-install seed (installed-only dirs removed)" |
| R-02 | blocker | Merge mode no longer redacts: credential-bearing files (`settings*.json`, `.claude.json`, `.codex/config.toml`) backed up only as a verified age archive; refused without `--age-identity` | "R-02: merge without --age-identity -> refused"; "R-02: home unchanged after the refusal"; "R-02/R-17: no plaintext copy … encrypted backup restores the original env value" |
| R-03 | blocker | Without `--with-codex`, `~/.codex` is neither in the backup scope nor wiped | "R-03: fresh without --with-codex"; "R-03: ~/.codex untouched and not in the backup scope" |
| R-04 | blocker | `AGE_BIN`/`AGE_KEYGEN_BIN` removed; production requires the `age-encryption.org/v1` header and deletes non-age output; `--test-stub-age` only for a non-passwd home with the `.ak-setup-test-home` marker (installer and rollback) | "R-04: --test-stub-age refused without the harness marker"; "… refused for the real (passwd) home"; "R-04: rollback --test-stub-age refused without marker"; "R-04: production path with a non-encrypting age on PATH -> refused, nothing wiped"; "R-04: home unchanged and the non-age backup removed" |
| R-05 | blocker | Complete install tree staged and validated (every source required) before any backup; after the wipe only staged bytes are copied | "R-05: missing source directory in repo copy -> fails before backup/wipe"; "M-01/R-05/R-11: home unchanged, no backup dir" |
| R-06 | blocker | Per-home `flock` on `~/.ak-setup.lock` (installer and rollback); exclusive backup dir (`mkdir` without `-p`); sources re-hashed right before the wipe, new managed destinations detected | "R-06: second installer while the home lock is held -> refused"; "R-06: a file changed after the backup -> stop before the wipe"; "R-06: nothing wiped" |
| R-07 | blocker | Any `--test-*` flag switches to a fake secret backend (`FAKE=1`); no `secret-tool` call under test flags | keyring self-test (trap `secret-tool` proves no live lookup) |
| R-08 | major | Allowlist is JSON; match on `var`, absolute `exec` and the exact argv array (no prefix match) | keyring self-test: exact argv, suffix, boundary and missing-argument refusals |
| R-09 | major | Secrets held in an unexported array; exported only inside the subshell that execs the target; work dir removed by an EXIT trap on every path | keyring self-test: static check (one export site), work dir removed, exit code kept |
| R-10 | major | Installer resolves each allowlist command to a canonical path whose file and ancestors are root/owner-owned and not group/other writable, not in volatile or repo paths, and pins its sha256; wrapper re-checks digest and owner | keyring self-test (digest change, PATH hijack, permission checks); "R-10: installed allowlist entries are absolute, sha256-pinned" |
| R-11 | blocker | All plugins `TRIAL-pending` in `plugins.lock.json`; baseline and project delta ship them `false`; installer refuses an enabled non-PINNED plugin; AC-03 FAILs on one (user and project scope) | "R-11: every plugin TRIAL-pending and disabled …"; "R-11: enabled TRIAL-pending plugin in repo copy -> refused"; "R-11: AC-03 FAIL when a TRIAL-pending plugin is enabled" |
| R-12 | major | Baseline `defaultMode: default`; `--enable-accept-edits` only when AK-Core `.claude/settings.json` pins `default` and the gate-approval deny. Owner decision Q10 conflict recorded as CONFLICT-SD-06 (owner decides) | "R-12: baseline defaultMode is default"; "R-12: --enable-accept-edits refused …"; "R-12: … accepted once the project policy is in force" |
| R-13 | major | Merge never sets `sandbox.failIfUnavailable` back to false; `--sandbox-hardened` (needs bwrap probe); `settings.json` removed from the manifest; AC-05 FAILs when the probe fails | "R-13: failIfUnavailable stays true after merge"; "R-13: settings.json not in the manifest"; "R-13: --sandbox-hardened" |
| R-14 | major | Guard treats every newline as a separator (line continuations joined); quoted and heredoc lines judged conservatively | guard self-test: 12 multiline cases (6 fail on the a741ea0 guard, all pass now) |
| R-15 | major | Codex rules: `gh auth status` with the token-display flag first is `forbidden`; other option layouts and `gh auth login/switch/setup-git` are `prompt`; plain `gh auth status` unchanged | codex rules self-test (+9 cases) |
| R-16 | major | Rollback validates metadata scope against versioned roots, archive members against the recorded scope, rejects non-file types and absolute or escaping symlinks, requires the extracted file list to equal the encrypted list, refuses symlinked destination parents | four "R-16: …" crafted-backup steps; "R-16: home unchanged after the rejected rollbacks" |
| R-17 | major | Rollback saves the current state as a verified encrypted archive (no plaintext aside copy); merge backups encrypted for credential files | "R-17: two rollbacks, two aside dirs, each holding only encrypted files" |
| R-18 | major | Validator runs no login shell and no installed script; compares installed guard, test, profiles and rules with the repository (`cmp`) and executes only repository copies | "R-18: validator on a home with planted scripts"; "R-18: no planted script ran; AC-06 reports the modified installed test" |
| R-19 | minor | AC-03 compares full normalized MCP definitions, `.mcp.json` against `projectMcp` with version pins, project plugin pins | "R-19: AC-03 FAIL when the context7 definition differs (env added)" |
| R-20 | minor | AC-06 FAILs when requested project hook tests are missing; exact hook registration (once) | "R-20: requested project hook tests missing -> AC-06 FAIL" |
| R-21 | major | Validator output sanitized (`~`, `<repo>`, `<project>`, `<tmp>`, `<user>`; other projects as counts and opaque ids); redesign evidence under `ai/prep/evidence/setup-redesign/` redacted (24 files) | "R-21: repository evidence has no user name, home or temp paths …"; "R-21: project key reported as count and opaque id only" |
| R-22 | minor | Dispatcher carries a trust-boundary note; the review adapter already wraps material in nonce-delimited untrusted markers | "R-22: dispatcher carries the trust-boundary note" |

## Open items

| Item | Reason |
|---|---|
| Real `age` run | Not installed; owner installs it and repeats the round7 flow without `--test-stub-age` |
| Identity paths in older evidence outside `setup-redesign/` (`ds-1.0.0/`, `codex-rereview*`, `cp2-apply.txt`, `prep04-markdownlint.txt`) and in committed history | Outside this change; history is never rewritten. Proposed: redact the working copies in a separate commit after owner OK |
| CONFLICT-SD-06 (Q10 `acceptEdits`) | Owner decision |
| R-14 heredoc false positives | Conservative by design: a heredoc or quoted line that looks like a blocked command is blocked |
| R-15 prefix limits | Execpolicy matches prefixes; layouts not listed fall to default (`gh auth status --foo -t`), recorded as a residual risk |
| Plugin pins | Each plugin stays disabled until its CATALOG 1.6 inspection records a sha and status `PINNED` |
| Independent re-review | Writer ≠ reviewer: a Codex re-review of this diff is pending |
