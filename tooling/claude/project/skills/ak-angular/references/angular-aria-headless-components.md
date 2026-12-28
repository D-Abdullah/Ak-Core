# angular-aria-headless-components: on trial, use the Angular CDK

Angular Aria (`@angular/aria`) is a set of directives for the patterns of WAI-ARIA: they bring keyboard, focus and ARIA attributes, and no look. It is on trial for AK-Core. **Until the result stands here, do not add it. Use native elements first, then the Angular CDK** (`angular-cdk-accessibility.md`).

## What to use now

| Pattern | Now |
|---|---|
| Accordion | `<details>` and `<summary>`, or a button with `aria-expanded` |
| Tabs | The markup and script of the Tabs card of AK Default, or `AkTabs` of the kit |
| Select | `<select>`; with search the Combobox card of AK Default |
| List to choose from | `cdkListbox` |
| Menu, menu bar | `cdkMenu`, `cdkMenuBar` |
| Tree | `@angular/cdk/tree` |
| Toolbar, grid | The card of AK Default if there is one; else a plain group of buttons, a plain table |
| Dialog | `<dialog>` or the CDK `Dialog`; Angular Aria has none |

## If someone asks for it

- The official guide presents it for building an own design system. For ready components and for simple forms it sends the reader elsewhere: to Angular Material and to native elements.
- Say that it is on trial, build the pattern with the table above, and write the wish down with the pattern it is for.
- A project that already has it keeps it. Its version must fit the major and minor of `@angular/core`; read the guide of that version before a change, not from memory.

---
Source, Angular 22.3.4, read on 2026-12-28: <https://angular.dev/guide/aria/overview>. No component of Angular Aria was tried for this file.
