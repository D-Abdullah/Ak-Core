# dependency-boundary-enforcement

The rules are `depConstraints` in `eslint.config.mjs`, over the tags in each `package.json`. Every rule that matches one of a project's tags must hold. `tooling/eslint/module-borders.mjs` adds "How to fix". `pnpm lint` enforces; `node scripts/app/border-test.mjs` plants wrong imports and fails when one is **not** refused.

**Refused (tried):** contracts using the kernel (also `import type`), the browser using server code, a relative path into another library, a circle, a path deeper than a public entry from a module.

**Not caught by lint (tried). Do this instead:**

| Case | What happens | Do instead |
|---|---|---|
| A module imports another module | allowed | Keep the "may call" table of the architecture document and check it in review, or add a rule (below) |
| `platform:` tag missing | any platform allowed | Give both tags; check with `pnpm exec nx show project <name> --json` |
| `type:` tag missing | any layer allowed | The same |
| Library outside the workspace globs | nothing checked, lint green | Add the glob, then plant a wrong import and see it refused |
| `// eslint-disable` in the web page | switches the rule off | Never write it; search with `git grep -n "eslint-disable" -- apps libs` before review. The config ignores such comments in modules, contracts, kernel, API and worker |
| A dependency missing in `package.json` | lint green, the type check fails | Run `pnpm typecheck` with lint; declare it, then lint again, because a circle shows only then |

A project with no tags at all is the loud case: its imports are refused, though the message does not say that a tag is missing.

**One module may not use another** (here: notes reaches ping only through events). Add to each `package.json` one more tag, `scope:notes` and `scope:ping`, and to `depConstraints`:

```js
  { sourceTag: 'scope:notes', notDependOnLibsWithTags: ['scope:ping'] },
```

and prove it in the list `planted` of `scripts/app/border-test.mjs`:

```js
  ['libs/domain/notes/src/planted.ts', "export { pingDatabase } from '@app/ping';\n", 'can not depend on libs tagged with'],
```

While you try it, the folder of the planted file exists and `@app/notes` declares `@app/ping` (then `pnpm install`). Run the border test: all planted imports refused. Take the constraint out once: the test must fail. Put it back. Keep the planted case; take the dependency out again.

**A failing border test** means a rule stopped refusing, or the code rules or the migration guard fail on the project itself (it runs them too): read the lines with `NOT REFUSED` and `fault`. Loosening a rule or deleting a planted case changes the structure: a record and the owner's yes.
