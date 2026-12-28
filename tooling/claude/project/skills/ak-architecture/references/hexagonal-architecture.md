# hexagonal-architecture

Here it is used for one thing: **outside services** (payment, mail, SMS, storage, AI). No ports for the database or the framework.

1. The interface stands in the module, as the abstract class in `libs/domain/ping/src/stock/payment-provider.ts`.
2. The real one and the fake stand in a folder `adapters/` beside it. Only a file `*.module.ts` imports them, and names them only inside `@Module(...)`.
3. The fake can succeed, refuse, be slow, be down and repeat a message (`docs/standards/12-system-patterns.md`, section 5), with a time limit, a switch and a written answer to "down".

Lint refuses, in `libs/domain`, `libs/contracts`, `apps/api/src` and `apps/worker/src` (not in `*.test.ts` and `*.testkit.ts`): a package that is not on the short list in `tooling/eslint/providers.mjs`, `fetch` and other ways to the network, and an adapter imported elsewhere. A comment cannot switch it off there. It reads names and is not a sandbox; in the web application, `libs/kernel` and tests nobody looks: look there by hand. A package that reaches no outside service may be added to the list, with the reason in the pull request.
