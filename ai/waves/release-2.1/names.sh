# The names of this release. release.sh reads this file out of the release commit, never out of the folder; copy.sh reads it beside itself.
# For a later release, change the values here: the scripts hold no version.
# shellcheck shell=bash disable=SC2034
GH_REPO=D-Abdullah/Ak-Core

# Line 1: AK-Core. Its version is the file VERSION.
CORE_VERSION=2.1.0
CORE_TAG=ak-core-v2.1.0
CORE_TITLE='AK-Core 2.1.0'
CORE_NOTES=ai/waves/release-2.1/notes-ak-core.md

# Line 2: the design system. Its version is in design/ak-default/source/tokens/release.ts.
DS_VERSION=2.0.1
DS_PREVIOUS=2.0.0
DS_TAG=ak-default-v2.0.1
DS_TITLE='AK Default 2.0.1'
DS_NOTES=ai/waves/release-2.1/notes-ak-default.md
# Where the full gate on the release commit leaves its result (tooling/validators/ds-qa-round.sh <this folder>).
DS_GATE=ai/evidence-staging/ds-2.0.1/release/SUMMARY.txt
# How the heading of the section of qa-report.md starts that speaks of this version. The heading must also name DS_VERSION.
DS_QA_SECTION='## 22. '
