# Client

**Belongs here:** The client file (proposal and acceptance summary), the built PDF or DOCX, the signed copy. Files from the client go to [received/](received/README.md).

**Does not belong here:** Contracts, personal data and owner notes: they go to `private/`, which Git ignores.

**Template:** [client-file.md](../standards/templates/client-file.md)

## The client asks for something new

1. Write it down in the words of the client, at the feature that it is closest to:

   ```bash
   node scripts/report/notes.mjs add F001 --kind wish --against none --words "<their words>" --effect "<what it does to size and order>"
   ```

   The command adds a note to `CLIENT-NOTES.md` in the folder of the feature, and makes the list `docs/01-client/NEW-WISHES.md`. Do not write that list by hand. While the plan has no feature yet, put the message into [received/](received/README.md) and its question into [DECISIONS.md](../15-plan/DECISIONS.md) as an open question.
2. Only the owner decides. Nothing is built from the list. The decision goes into [DECISIONS.md](../15-plan/DECISIONS.md) with its date.
3. After a yes, the requirement is written first, then the plan changes, then the work starts.
