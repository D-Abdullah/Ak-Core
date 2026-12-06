# AK-PREP Blockers

| ID | Opened | Phase | Blocker | Options | Status |
|---|---|---|---|---|---|
| BLK-001 | 2026-12-06T19:57Z | PREP-00 | Claude Code Bash sandbox (bubblewrap) failed on every command: `apply-seccomp: write /proc/self/setgroups (nested userns is capability-restricted; caller must provide CAP_SYS_ADMIN): Permission denied` | (a) owner disables sandbox for the session; (b) relax kernel userns/AppArmor restriction; (c) owner runs commands | RESOLVED 2026-12-06T20:08Z — owner disabled the sandbox (option a). Re-evaluate sandbox config in PREP-01 |
| BLK-002 | 2026-12-06T20:08Z | PREP-09 (D-07) | No commit/tag signing configured (`user.signingkey`, `gpg.format` unset; no GPG secret key) | (a) SSH signing with existing ed25519 key (`gpg.format ssh`) + register key as signing key on GitHub; (b) create a GPG key | OPEN — owner decision before CP-4 |
