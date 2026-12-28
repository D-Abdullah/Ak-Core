# stack-agnostic-technology-selection

Choose from the need, the limits, the cost and the risk, not from preference. Then see what this stack already does.

1. Write the need without a product name: what goes in, what comes out, how much, what may fail.
2. Look at what a copy has first: PostgreSQL, Valkey with BullMQ jobs, the outbox, Caddy, and the parts that `libs/kernel/backend/platform/src/index.ts` exports.
3. A dependency, store or service that runs in the product is the owner's choice: record it (`docs/standards/06-adr.md`, section 2), pin the exact version, add nothing before the yes.
4. The comparison, with sources and dates, is `ak-research`; the checks on an outside tool are `ak-agent-safety`.
5. A package for an outside service goes into a folder `adapters/` only: [hexagonal-architecture](hexagonal-architecture.md). Lint refuses it elsewhere in `libs/domain`, `libs/contracts`, `apps/api/src` and `apps/worker/src` only (not in `*.test.ts` and `*.testkit.ts`). In the web application, `libs/kernel` and tests nobody looks: look there by hand.
6. Say how to leave: which of our data would have to move.

A project that replaces a part of the stack itself (another framework, another database) decides about the whole template, not about one feature: its own record, before any code.
