# typescript-language-server 6.1.0, trial of 2026-12-28

Installed with `npm install --prefix .scratch/tools/typescript-language-server-6.1.0 --ignore-scripts
typescript-language-server@6.1.0 typescript@6.0.3`, and asked `textDocument/references` over stdio in a copy of the
skeleton. The question: who calls `Recorder.report` of the web application?

| Way | Result |
|---|---|
| `grep -rnw report apps libs --include=*.ts` | 57 lines: other functions, parameters and comments named `report` |
| Server, file opened: `apps/web/src/app/app.ts` | the 12 calls (4 in `app.ts`, 8 in `recorder.ts`) and the declaration |
| Server, file opened: `apps/web/src/app/recorder.ts` | **8 only**: the 4 calls in `app.ts` are missing, without a warning |
| The same, after adding `apps/web/tsconfig.json` with `{ "extends": "./tsconfig.app.json" }` | 12 |

The cause of the short answer: `apps/web` has `tsconfig.app.json` but no `tsconfig.json`, so the server guesses a project
from the opened file. **Proposed:** the skeleton gets that one-line `tsconfig.json` before anybody relies on the server.
Not checked: that `pnpm build` and `pnpm typecheck` stay green with the file.

`typescript` 7 is not used: the skeleton is on 6.0.3, and the server with TypeScript 7 was not tried.

It needs an install on the laptop to work as a plugin, so it is only listed for the owner.

Guide read: <https://github.com/typescript-language-server/typescript-language-server> (2026-12-28, inspection T21).
