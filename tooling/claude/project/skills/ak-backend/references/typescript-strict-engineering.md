# typescript-strict-engineering

`tsconfig.base.json` sets `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `noUnusedLocals`, `noUnusedParameters`, `module: nodenext` and decorator metadata. Do not loosen one to make an error go away. Lint refuses `any`.

| Situation | Do |
|---|---|
| `rows[0]` is `Row \| undefined` | `const first = rows[0]; if (!first) ...`, not `rows[0]!` |
| A value from outside (`unknown`) | Parse it with a schema. A cast (`as Note`) checks nothing |
| `catch (error)` is `unknown` | `error instanceof ...`, or `violatedConstraint(error)` |
| An ID of one kind passed as another | A branded type from the contract: `z.uuid().brand<'NoteId'>()` |
| A relative import | Ends in `.js`, also for a `.ts` file |
| Only a type is needed | `import type`. **Never for a class that Nest injects**: its name is gone at run time |
| An entity field | `name!: string`; the database fills it, so keep `\| null` true by hand |

A `switch` over a fixed set that must not forget a case:

```ts
export function holdText(state: 'held' | 'paid' | 'expired'): string {
  switch (state) {
    case 'held':
      return 'reserved';
    case 'paid':
      return 'sold';
    case 'expired':
      return 'free again';
    default: {
      // A new state stops the type check here, and a wrong value from a database stops the run.
      const left: never = state;
      throw new Error(`Unknown state ${String(left)}`);
    }
  }
}
```

Tests run on the compiled files, so a type error stops them: `docker compose run --rm --build tools` for the whole check.
