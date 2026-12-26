# Code rules

**Purpose:** the rules of `docs/standards/13-code.md` that a compiler and lint do not check. Node and the installed TypeScript, nothing else. In a project this folder is `tooling/code-rules/`.

```
docker compose run --rm --build tools node tooling/code-rules/check.mjs
docker compose run --rm --build tools node --test "tooling/code-rules/*.test.mjs"
```

Run both from the project root. The first prints file, line and repair and ends with code 1 on a fault; an unreadable folder or zero files is a fault. Limits, folders and their reasons are in `settings.json`; an exception to a size is `{ "path", "warn", "fail", "reason" }`.

**What it does not see**

- Meaning: a doc comment that says nothing, is out of date or repeats the name.
- Doc comments on methods, on members of types and on anything not exported (entity fields excepted), and `export { a }` lists. Test files need the opening comment only.
- Commented-out code without `;`, `{` or `}` at a line end, inside a `/** */` comment, or in one line with prose.
- Switched-off `throw` and `export * from` lines, and code after a comment line that ends in a colon.
- A field declared as a constructor parameter of an entity.
- A README heading that only starts like a part (`Purposeless`) or has no text under it; a library that has a `project.json` and no `package.json`; a listed root that holds no source while others do.
- Task codes of a form not listed in `check.mjs`; a tool named in other words.
- Repeated code with other names or shorter than the limit; repeats inside tests.
- Unused code: `tsc` refuses unused locals and parameters, lint unused variables and imports. An export that nothing imports and an unused file or package are not seen.
- Files that are not JavaScript or TypeScript, and folders under `tooling/` other than `tooling/eslint/`.
