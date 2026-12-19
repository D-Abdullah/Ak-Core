# Codex review 2 (R-23..R-51): resolution

Source: `ai/reviews/codex-review-20261218T002528Z-33887.json` (re-review at 77ad1b8, REQUEST CHANGES).
Status: IMPLEMENTED; tests in `ai/prep/evidence/setup-redesign/round8/test-run.log` (temp homes, real age 1.2.1 for
every positive flow, identity on `/var/tmp`; the age stub is used only in negative tests). Not committed.
Shared policy now lives in one library: `tooling/lib/ak-setup-lib.sh` (sourced by installer and rollback).

| ID | Sev | Fix | Test (round8 log step names) |
|---|---|---|---|
| R-23 | blocker | One archive validator (`aks_validate_backup`) runs before the wipe and in rollback; backups use `--hard-dereference`; absolute or escaping symlinks refuse the run before any change | "R-23: absolute symlink ... refused before the wipe"; hard links + relative symlinks round trip |
| R-24 | blocker | `bk_note ... \|\| true` replaced by an explicit `if` (coordinator fix kept) | "R-24: production run printed the completion line" (exit 0 + `done:` on real-age runs) |
| R-25 | blocker | Lock is a directory `~/.ak-setup.lock.d` created with `mkdir` (O_EXCL), reused only if it is a non-symlink dir owned by the caller; `flock -n` on that dir fd with inode re-check; no file is ever opened for writing; dry-run writes nothing in the home | symlinked lock dir refused, target untouched; legacy `.ak-setup.lock` symlink never opened; dry-runs leave the home byte-identical; held lock refuses a second run |
| R-26 | blocker | `aks_canon_home` (realpath, not `/`, owned by caller); `aks_require_contained` refuses any managed, staged or backup path with a symlink component | `.config` symlinked out of the home refused (fresh and merge), linked dir untouched; home resolving to `/` refused |
| R-27 | blocker | Metadata validated: version, unique and disjoint scope/absent, absent ⊆ managed set, managed ⊆ scope ∪ absent, scope roots present in the archive; REMOVE only within the managed set; rc files only with `--with-rc` | rc file in `absent`, missing scope root, incomplete metadata, duplicate entry: all refused, home unchanged |
| R-28 | blocker | Re-hash after backup; destinations are moved to `~/.ak-setup-quarantine.*` and verified against the backup hash (moved back on mismatch); deleted only after a verified install. Merge re-hashes before replacing. Remaining window is documented (DESIGN §6): a writer between the final hash and the `mv` is not detectable; control = all sessions closed | change during backup: fresh, merge and rollback all stop with nothing replaced |
| R-29 | blocker | age, age-keygen, zstd, tar resolved from the fixed PATH `/usr/local/bin:/usr/bin:/bin`, root-owned, not writable by others, package-owned (`dpkg-query -S`/`rpm -qf`); behavioural age self-check (two identities, ciphertext must not contain plaintext, wrong identity must fail); path, sha256 and package recorded in the backup README | fake age first on PATH ignored, README shows `/usr/bin/age` + sha256 + package; header-preserving non-encrypting age refused by the self-check |
| R-30 | major | Rollback runs `aks_check_identity`: outside the home, regular file, owned by the caller, no group/other bits, not on tmpfs | identity inside the home refused; identity mode 644 refused |
| R-31 | blocker | Merge mode: every changed file goes into one encrypted `merge.tar.zst.age` (+ `merge.sha256.age`); no plaintext copies | backup dir holds only encrypted files + README/SHA256SUMS; marker text not found in backups; decrypt restores the original values |
| R-32 | blocker | Validator sanitizer uses bash literal replacement (no sed program built from paths); result withdrawn if a raw path remains | home path holding `# & [ ]`: no raw path in the result |
| R-33 | major | Keyring allowlist entries are inactive unless approved: `--approve-keyring VAR=<sha256>` or an identical installed entry; package runners (`npx` etc.) never approvable | unapproved, wrong digest, npx: inactive; approved digest active and kept on re-install |
| R-34 | major | Environment scrubbed before lookup; `unset val; declare +x val`; bus variables unset before exec | keyring self-test: provider sees only allowed names and no secret value |
| R-35 | major | `--test-secret-tool <abs>` makes the test drive the real lookup path; production copy refuses the flag | keyring self-test (provider called twice; prod refuses the flag) |
| R-36 | major | Exact staging inventory `tooling/agent-setup.inventory`; with `--with-codex` the staged rules must pass `test-rules.sh` | rules file missing refused; one agent file missing refused |
| R-37 | major | Existing `config.toml` parsed (malformed or untrusted trust entry refuses); output generated and re-parsed before any change | malformed config.toml refused; installed config parses and trusts the repo |
| R-38 | major | Empty scope handled in backup, verify and rollback; rollback removes parent dirs it emptied | empty home: fresh + rollback back to the marker only |
| R-39 | major | `--enable-accept-edits` requires every delta approve-deny rule in the project deny list, `defaultMode` default, and no mode change in `settings.local.json` | unrelated approve rule refused; local mode change refused; full policy accepted |
| R-40 | major | Conservative sandbox merge: existing values win, deny lists grow (union), allow lists never grow (missing baseline entries reported), `enabled`=true, `allowUnsandboxedCommands`=false, `failIfUnavailable`=true never undone; AC-05 FAILs on allowed domains outside the baseline | existing deny/domains kept; AC-05 FAIL on wider allow list |
| R-41 | major | Guard re-checks the command with backslash-newline as a space (variant) and as removal | guard self-test 261/0 |
| R-42 | major | Push refspec ending in `/main`, `+main` (or master/HEAD) blocked, e.g. `refs/heads/main` | guard self-test (refs/heads/main, refs/heads/master, heads/main) |
| R-43 | major | `gh auth status` with `-t` in any short-option cluster blocked; Codex rule family prompts | guard self-test; codex rules self-test 52/0 |
| R-44 | major | `plugins.lock.json` `projectMcp` holds full definitions; AC-03 compares `.mcp.json` `mcpServers` with `==`, file required when servers declared | substituted definition FAIL; missing file FAIL |
| R-45 | major | Records matched by scope (and `projectPath` for project scope, ASSUMPTION); exactly one match required | enabled PINNED plugin with no record FAIL; revision mismatch FAIL |
| R-46 | major | AC-06: installed guard must be executable; exactly one synchronous registration; `disableAllHooks` in any scope FAILs. Installer repairs modes | async hook, disabled hooks, non-executable guard: FAIL; merge repairs the mode |
| R-47 | major | Project hook tests run only for the validator's own repo, committed and unmodified | planted project test not executed; other project FAIL |
| R-48 | major | AC-08: well-formed lines, inside the home, no duplicates, exact membership vs inventory, `sha256sum -c` exit checked, copy hashes equal repository bytes | one-entry, duplicate, malformed, empty manifest: FAIL |
| R-49 | major | AC-07: base `sandbox_mode`, `approval_policy`, `web_search`, `sandbox_workspace_write.network_access` equal the repo policy; rule probes not run = PENDING | `danger-full-access` FAIL |
| R-50 | major | HANDOFF path replaced by `<usb-mount>`; validator prints inspected values only from a safe charset, else an opaque id; redaction test covers setup docs and evidence | "no user name, personal mount or home path in setup docs and evidence" |
| R-51 | minor | OPEN. Not cheap: needs an adversarial behavioural test of the agent files. Recorded as residual risk | none |

## Open items

| Item | Note |
|---|---|
| R-51 | Prompt-injection hardening of embedded directives: residual risk, separate task |
| Concurrency window | Between the final re-hash and `mv` a concurrent writer is undetectable; the control is "close all sessions" (`--yes-sessions-closed`) |
| age provenance | Package ownership + behaviour are checked; the package itself is trusted as installed (no signature check of the binary) |
| Context7 keyring entry | `npx` runner is never approvable; the entry stays inactive until a pinned non-runner command exists |
| Plugin pins | All plugins stay `TRIAL-pending` and disabled |
| `projectPath` key | ASSUMPTION for project-scope plugin records; verify against a real project install |
| Independent re-review | Writer ≠ reviewer: Codex re-review of this diff pending |
