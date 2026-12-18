#!/usr/bin/env bash
# Superseded (Codex review R-65): the round-8 runner was a scratch copy with redacted paths and could not run.
# The committed, reproducible harness is tooling/tests/test-agent-setup.sh; this wrapper runs it.
exec "$(cd "$(dirname "$0")/../../../../.." && pwd)/tooling/tests/test-agent-setup.sh" "$@"
