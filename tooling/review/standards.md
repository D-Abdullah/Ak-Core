# Review standards

The one list that every reviewer uses: Codex, a Claude agent and a person. `review.mjs pack` copies the core list and the
lists that fit the change into the pack. A fault that gets through a review becomes one line here, or a check.

## Core

Judge in this order. The numbers are the `standard` field of the coverage list.

1. Asked: it does all that was asked and "done when", and nothing that was not asked.
2. Correct: edge cases, empty and wrong input, errors, the same action twice, two at the same time, no connection.
3. Security: permissions on the server side for every role, another user's records, injection, secrets, personal data.
4. Integrity: money, stock and totals checked against their source; transactions; migrations and the way back.
5. Borders: contracts and module limits kept; callers of the changed code still work; no harm to other features.
6. Seen by the user: loading, empty and error states, Arabic right-to-left and English, accessibility, design system.
7. Tests: they would fail if the rule were broken. Passing tests are a start, not proof.
8. Speed: only where it matters (repeated queries in a loop, lists without a limit, slow pages).
9. Faults: logs and error messages let someone find the cause, without leaking data.
10. Readable: a new developer understands the names, comments and documents, and they match the code.

## Kind: database

- A migration runs on existing data, can be undone or says why not, and does not lock a large table for long.
- Constraints and indexes enforce what the code assumes (unique, not null, foreign key).

## Kind: api

- Each route checks who is calling and whether this record is theirs.
- Request and response match the contract; errors have the right status; a retry does not repeat the effect.

## Kind: web

- Every state is reachable and correct in both languages and both directions; no text is left untranslated.
- Keyboard works, focus is visible, controls have names; colors and spacing come from tokens.

## Kind: mobile

- Offline, slow network, back button, rotation and a denied permission are handled.
- Right-to-left layout and large text do not break the screen.

## Kind: documents

- Every path, command and number is true when tried; no two documents say different things.

## Kind: plan

- Each task has an owner of its files, a check and a done rule; no cycle; no requirement without a task.

## Kind: agent-setup

- No rule, hook or permission gets weaker; untrusted text cannot steer a command; nothing needs a secret in a file.
- A guard is proven by a case that it refuses.
