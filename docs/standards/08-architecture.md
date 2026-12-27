# Architecture standard

Status `PROPOSED`, version 0.1.0. Common rules and the closing check: [README.md](README.md).

## 1. What it is

The architecture document is the map of the built software: what runs, which module owns what, the rules that hold it together and the check that guards each rule. It is kept true after every change; the TRD is the plan, this is the map. Reasons live in ADRs.

- **Reader:** every builder and agent before the first change.
- **Written from:** the TRD, the system design and the ADRs.
- **After reading, a person can:** name the folder for a new piece of work and the rule that would stop a wrong one.

## 2. Structure

The sections follow arc42, cut to what a project uses.

| # | Section | Must contain | Finished when |
|---|---|---|---|
| 0 | Decision brief | The style in one paragraph, what differs from the kernel, debts | One page |
| 1 | Goals and constraints | The ranked quality goals, cited by `NFR` | No goal is restated in other words |
| 2 | Context | C4 level 1 as text: people and outside systems | Every `IR` is an arrow |
| 3 | Containers | C4 level 2: apps, stores, queue, proxy | Each box names its folder |
| 4 | Modules and rules | Table: module, owns, may call; `ARCH-NN` rules with their guard | Every rule names a check, or "none" with the reason |
| 5 | Cross-cutting | Sign-in, permissions, errors, logging, configuration, languages | One place for each; no copy of the kernel text |
| 6 | Deployment | Environments and where each container runs | Matches the infrastructure folder |
| 7 | Decisions and risks | ADRs in force, open `RISK`, known shortcuts with their end date | No superseded ADR is listed |

## 3. Required IDs

`ARCH-NN` for a rule the structure must obey. `MOD-NN` as in the TRD.

## 4. Rules

1. **Diagrams as text**, with one sentence below each. A picture without a source is not accepted.
2. **The map follows the code.** A change that moves a border changes this file in the same pull request.
3. **Describe what is built.** A planned part says `PLANNED`.

## 5. Quality checklist

| Check | Question | Who |
|---|---|---|
| AR1 | Does every module of the code appear, and every box exist in the code or say `PLANNED`? | Reviewer |
| AR2 | Does each rule have a guard that was run? | Reviewer |
| AR3 | Could a new builder place a feature without asking? | Reviewer who did not write it |
| AR4 | Are the diagrams and the tables the same about who calls whom? | Reviewer |

## 6. Short sample

Invented product Toolshelf, as in the other samples.

```markdown example
flowchart LR
  member --> web --> api --> db[(database)]
  api --> queue --> worker --> email
Only the worker talks to the email service.
| Module | Folder | Owns | May call |
|---|---|---|---|
| MOD-02 lending | libs/domain/lending | items | MOD-01 public interface |
ARCH-01: a module does not read the tables of another. Guard: the import check of the pipeline.
```
