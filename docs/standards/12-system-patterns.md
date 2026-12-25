# System patterns standard

Status `PROPOSED`, version 0.1.0. Nine patterns that are cheap in the first table and costly to add later.

## 1. What the specification already says

Read these first; the sections below add only what is missing. Paths are under `docs/spec/core/`.

| Subject | Already said (file:line) | Missing, and added here |
|---|---|---|
| Switches and settings | Three mechanisms, flag model, kill switches: `part-09-feature-toggling.md`:5, :24, :41. Typed settings registry with versions and audit: `part-08-platform-kernel.md`:103 | What can never be switched off, the answer when the store cannot be read, a stored value that is out of bounds, a test with each optional feature off |
| A database that only grows | Change after freeze, expand then contract, what one release must not do: `part-12-data.md`:70, :74, :81. Migration lint: :86 | What the lint refuses, the written record, a rule for deleting data |
| Limited stock and money | Idempotency and concurrency: `part-11-backend.md`:30, :31. Money as minor units: `part-12-data.md`:24. Payments, states, reconciliation: `part-08-platform-kernel.md`:224. Booking and inventory pack: `part-10-capability-packs.md`:12 | Late, repeated and out-of-order messages, payment after a hold ended, race and load tests |
| Outside services | Adapters: `part-08-platform-kernel.md`:224, :133. Time limits, retries, circuit breakers, degraded mode: `part-11-backend.md`:55, :56, :57, :60 | A fake with failure cases, a rule that keeps the provider inside its adapter, the answer to "down" |
| Work without a connection | Offline-first mobile pack: `part-10-capability-packs.md`:25. Offline page state: `part-15-page-map.md`:170 | What a device may decide alone, the queue, conflicts, device states |
| Two people for sensitive steps | Maker-checker pack: `part-10-capability-packs.md`:10. Audit log: `part-08-platform-kernel.md`:147 | Requester never approves, exports, opening sensitive data is recorded |
| Personal data | Data classes: `part-12-data.md`:12. Retention question: :56. Privacy center: `part-08-platform-kernel.md`:172. Baseline: `part-19-security-and-privacy.md`:29 | One row for each data type with owner and period, consent version |
| Back to work after a failure | Backups and targets: `part-22-observability.md`:12. Restore drill: `part-18-quality.md`:22. Deploy order: `part-12-data.md`:88. Change freeze: `part-21-environments-and-delivery.md`:33 | One command back, freeze during critical hours as a setting of the project |
| A replaceable look | Tokens and theming: `part-08-platform-kernel.md`:111. Design system: `part-14-design-system.md`:63 | A second test theme as the proof |
