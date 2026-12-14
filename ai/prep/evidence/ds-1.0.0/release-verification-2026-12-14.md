# AK Default 1.0.0 — release verification and Claude sync (2026-12-14)

Owner performed the release steps himself (merge, SSH signing setup, signed tag, GitHub Release) and asked for a
read-only check of each step plus the Claude design-system sync (PD-015, PD-016). Checked by Claude Code
2026-12-14 ~15:00–15:15Z.

## Release checks

| Step | Result | Evidence |
|---|---|---|
| PR #1 merged | PASS | `gh pr view 1`: state MERGED, mergedAt 2026-12-14T14:56:24Z, merge commit d91e88a4fd38264c7455cb94b5e995ac76554d69 |
| Tag on origin | PASS | `git ls-remote --tags origin`: `refs/tags/ak-default-v1.0.0` = 2354edd5 (annotated), peeled `^{}` = d91e88a4 (= origin/main) |
| Tag content | PASS | tag tree for `design/ak-default` equals 37119a1 (the reviewed PR head): `git diff --stat ak-default-v1.0.0 37119a1 -- design/ak-default` empty |
| Tag signed | PASS (signature present) | tag object carries one `BEGIN SSH SIGNATURE` block, key type ssh-rsa |
| GitHub "Verified" | **FAIL** | `gh api repos/D-Abdullah/Ak-Core/git/tags/2354edd5…` → `verification.verified=false`, `reason=unknown_key` |
| GitHub Release | PASS | `gh release view ak-default-v1.0.0`: name "AK Default 1.0.0", not draft, not prerelease, published 2026-12-14T14:58:50Z; assets `ak-default-1.0.0.tar.gz` (844704 B) and `SHA256SUMS` (51691 B) |
| Tarball vs SHA256SUMS | PASS | downloaded both assets into an empty folder, extracted; `sha256sum -c --quiet SHA256SUMS` → all OK; 535 files (534 listed + SHA256SUMS) |
| SHA256SUMS asset vs tag | PASS | `cmp` with `git show ak-default-v1.0.0:design/ak-default/SHA256SUMS` → identical; sha256 `e767d2d2a82d599b0e9d3c7c2f9b8e5b5d82662114b38cf7d5e70f01f93c1f86` |

### Why GitHub shows the tag as not Verified

`reason=unknown_key`: GitHub does not know the public key that signed the tag. `gh ssh-key list` shows only the
two **authentication** keys; listing signing keys failed with HTTP 404 because the gh token lacks the
`admin:ssh_signing_key` scope. So the `gh auth refresh -s admin:ssh_signing_key` / `gh ssh-key add … --type signing`
step most likely did not complete. Local config is set (`gpg.format=ssh`, `user.signingkey=~/.ssh/id_rsa.pub`).
Local `git tag -v` cannot run without `gpg.ssh.allowedSignersFile` (not configured; agents may not read key files
to build one).

Fix (owner, interactive login): see "Owner steps" in `ai/prep/HANDOFF.md`. No re-tag should be needed:
ASSUMPTION — GitHub re-evaluates an unverified signature once the signing key is registered; re-check with
`gh api repos/D-Abdullah/Ak-Core/git/tags/2354edd5bda0b08434c49558670bee1ced7324b3 --jq .verification`.
If it still says `unknown_key` after the key is added, the tag was signed with a different key than the one
registered.

## Claude design-system artifact

- Artifact: "AK Default" (Design System type), private to the owner (`read: owner`),
  https://claude.ai/artifact/Va9p3TGuECXCY8hctwgZNr (slug e760db5e-41a4-4994-8ca5-766c52eb0d8b).
- Before: 1.4.0-era content, last published 2026-12-12, version 1797099035-0b68.
- Publishes (publish_files, mode patch), in order:
  1. 1797260669-ad38: moved the 12 renamed domain-specific files (TemplateBookingFlow, TemplateBookingStates,
     TemplateVenueDetail: cards, aria snapshots, preview templates) byte-for-byte to `project/archived/…` and removed
     the old paths, per the Design System type's "move aside" rule (no deletion; all 12 also exist in git history,
     e.g. 51d912e).
  2. 1797260880-6e59: 250 changed/new files from the release tarball.
  3. 1797261105-32b7: 247 more (incl. tokens.css, tokens.json).
  4. 1797261125-377f: `project/design-system.json` last (index re-read first; unchanged since start).
- Source of every file: the extracted GitHub Release tarball (not the working tree).
- Verification at 1797261125-377f (`list_files` sha256 vs the release SHA256SUMS):
  534/534 entries match, 0 missing/mismatched; `project/SHA256SUMS` on the artifact has sha256 e767d2d2…c1f86 (same
  as the release asset). Extra files not in the release: 16, all under `project/archived/` (the 12 moved above plus
  4 pre-existing `archived/source/*.py`).
- The artifact index's `lastChange.note` is the release file byte-for-byte and still says "pending owner approval
  (D-07)"; it was kept unchanged so the artifact matches SHA256SUMS exactly. Owner approval is PD-016.
- Safe to delete later (owner, Files on the artifact page) once checked: the 12 moved files under
  `project/archived/components|qa|source/previews/` (Booking/Venue).
