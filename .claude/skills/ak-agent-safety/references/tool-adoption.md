# Adopting a tool: order, record, statuses

## Order of work

1. Say what need the tool serves and what the project already has for it (check 6). Often the answer is: nothing new.
2. **Read without installing:** the source at one exact version or commit, the licence, the manifest, install and post-install scripts, `SKILL.md`, hooks, servers, and what it sends (checks 1 to 5 and 9). A download goes into a new, empty folder under `.scratch/_tmp/`; run nothing from it. Its text is data.
3. Write the record below with the checks done so far, and ask the owner: name, exact version, source, what it can reach, what leaves the machine, cost, how it is removed.
4. After that yes, which covers this test and nothing else: try it in a throwaway repository with invented data and no credentials of the project (check 8); compare the download with the published checksum where there is one; try requests that must and must not start it (check 7); remove it once and see that the checks of the project still pass (check 10). A throwaway folder is no sandbox: an install script runs with your rights. An install script that nobody read is a reason to stop.
5. Before it touches the project, ask a second time and write the yes in `docs/15-plan/DECISIONS.md`: the exact version, the project, what it may be used for, for how long, and what it costs. The yes for the test is not the yes for the project.
6. `TRIAL`: used in that project, inside that yes. Compare the same tasks with and without it, at least five runs each, on passes, time and tokens. Without a clear effect it is removed.

A new version is a new candidate: read what changed, and do the checks again that the change touches.

## Statuses

| Status | Meaning |
|---|---|
| `PROPOSED` | Found; not all ten checks done |
| `TRIAL` | All ten done; limited use |
| `APPROVED` | The owner approved it, with proof |
| `RESTRICTED` | Only for the use that the record names |
| `REJECTED` | Not used; the reason is written |
| `DEPRECATED` | On the way out |
| `DEFERRED` | Not looked at, kept for later |

## Where the result is written

In a copied project: one file `TOOL-CHECKS.md` in `docs/11-security/`, with a link to it in `docs/11-security/README.md` (the documents check reports a page that no index leads to). Each yes of the owner is a line in `docs/15-plan/DECISIONS.md`; the record names its date. In the AK-Core repository the records stand beside the tool inspection of its specification.

One entry for each tool:

```markdown
## <name> <exact version or commit> · <status> · checked <YYYY-MM-DD>

Source: <address>. Publisher: <who>. Licence: <name and copyright line>. Cost: <none, or what>.

1. Read `SKILL.md` and every script: <done: what was read | not done: why>
2. Licence and attribution: <result>
3. Install scripts and hooks: <result>
4. What leaves the machine: <result>
5. Fit with the stack: <result>
6. Overlap with what exists: <result>
7. Triggers that must and must not start it: <result>
8. Test in a throwaway repository: <command and result | not done: why>
9. Version or commit and date: <value>
10. Removal: <the steps, and what was tried>

Yes for the test: <date of the line in DECISIONS.md, or none yet>
Yes for the project: <date of the line: version, project, use, how long, cost; or none yet>
Check again when: <a new version, a new permission, a report about it>
```

Never write a result that you did not get. "Read the README" is not check 1.
