# delivery-roadmap

The roadmap is the list of rounds and phases in the master plan, not a second document.

1. A round says what the client can use at its end. A phase says what can be seen at its end; "backend done" cannot be seen.
2. First phase: the thinnest path from a page to stored data, so that the risky parts meet early.
3. Before each phase, name what has to arrive from outside (content, accounts, a provider's approval) and by which phase it is needed.
4. No date that nobody can defend. A date follows [estimation-and-sizing](estimation-and-sizing.md) or comes from the owner.

A new or changed roadmap is a draft judged by `node scripts/plan/from-draft.mjs <draft.md> --prompt`; the owner approves it by pasting the prompt.
