# Release steps of AK Default 1.0.1 (owner only)

Approved by the owner on 2026-12-22 (PD-131). Agents do not tag and do not publish. Run the steps in order in the main folder of the
repository, after the release pull request is merged. Stop at the first step that does not give the expected result.

## 1. Register the signing key on GitHub (once; BLK-002)

```bash
gh auth refresh -h github.com -s admin:ssh_signing_key
gh ssh-key add ~/.ssh/id_rsa.pub --type signing --title "AK-Core signing"
gh api repos/D-Abdullah/Ak-Core/git/tags/2354edd5bda0b08434c49558670bee1ced7324b3 --jq .verification.reason
```

Only the public key is sent. Expected from the last line: `valid`. If it still says `unknown_key`, stop here.

## 2. Check that main holds exactly what the gate tested

```bash
git fetch origin main
git rev-parse origin/main:design/ak-default
```

Expected: `a398561f0a0e07e584fd564e989d89402ea93c51`. This is the git id of the folder in the tested commit `72360b6`. Another value means that
something under `design/ak-default` changed after the gate: do not tag.

## 3. Sign the tag and push it

```bash
git tag -s ak-default-v1.0.1 -m "AK Default 1.0.1" origin/main
git push origin ak-default-v1.0.1
gh api repos/D-Abdullah/Ak-Core/git/ref/tags/ak-default-v1.0.1 --jq .object.sha
```

Put the value of the last line in the place of `TAG_ID`:

```bash
gh api repos/D-Abdullah/Ak-Core/git/tags/TAG_ID --jq .verification.verified
```

Expected: `true`.

## 4. Build the files from the tag and check them

```bash
mkdir ~/ak-default-1.0.1-release
git archive --format=tar.gz --prefix=ak-default-1.0.1/ -o ~/ak-default-1.0.1-release/ak-default-1.0.1.tar.gz ak-default-v1.0.1:design/ak-default
git show ak-default-v1.0.1:design/ak-default/SHA256SUMS > ~/ak-default-1.0.1-release/SHA256SUMS
git show ak-default-v1.0.1:ai/prep/evidence/ds-1.0.1/release/release-notes.md > ~/ak-default-1.0.1-release/notes.md
tar -xzf ~/ak-default-1.0.1-release/ak-default-1.0.1.tar.gz -C ~/ak-default-1.0.1-release
(cd ~/ak-default-1.0.1-release/ak-default-1.0.1 && sha256sum --check --quiet SHA256SUMS && echo "files match")
```

Expected: `files match`.

## 5. Publish

```bash
gh release create ak-default-v1.0.1 --verify-tag --title "AK Default 1.0.1" --notes-file ~/ak-default-1.0.1-release/notes.md ~/ak-default-1.0.1-release/ak-default-1.0.1.tar.gz ~/ak-default-1.0.1-release/SHA256SUMS
```

Then tell the agent "1.0.1 is published". The agent checks the published files against the tag, updates the copy in Claude (A3.9) and closes
phase A3 in the records (A3.10).
