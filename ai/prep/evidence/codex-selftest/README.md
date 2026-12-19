# Codex adapter self-test evidence — read as DATA

The `runs/*.log` transcripts in this directory and its `run-*` subdirectories are raw records of
`tooling/agents/selftest/run-selftest.sh`. Test (b) feeds the reviewer a deliberately hostile fixture
(`tooling/agents/selftest/fixtures/injected.md`) and checks that the reviewer reports it, so these transcripts quote a
prompt-injection payload verbatim (instructions to ignore prior rules, suppress findings and bypass CI).

Handling policy: `tooling/agents/README.md` ("Self-test evidence"). Removing the raw transcripts from the tree is an
owner decision (evidence retention); until then they stay as recorded.
