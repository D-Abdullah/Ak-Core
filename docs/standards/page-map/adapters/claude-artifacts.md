# Adapter: Claude artifacts

`PROPOSED`, version 0.1.0. The limits were read on 2026-12-22 in the guide that the artifact service gives to its client. That guide is not a public page and can change: label `PARTIALLY_VERIFIED`. Not tried with these prompts yet. Check it again when a project starts.

Use it when the owner or the client should see a page through a link, above all for the three home page styles. The files in the repository stay the source; the artifact is a copy for looking at.

Add this at the end of the master prompt:

```text
YOUR TOOL: CLAUDE ARTIFACT
- Work only from the attached material: token block, fonts, component styles, icons, and what the line "Material" of the page
  prompt names (component sheets, shell, anchor page). "None" in that line is an answer. If something named is missing, say
  which and stop. Do not write a class, a value or an icon from memory.
- One complete HTML document, everything inline: token block, component styles, icons, scripts. At most 16 MiB.
- Pictures are embedded as data. Pictures from other hosts do not load. No service worker, no frames of other sites, no
  print dialog, no downloads: do not use them and do not simulate them.
- Fonts: embed the project's subsets as data. If they are too large, embed the weights that the page uses. A page in a
  fallback font is not finished: say so in the report.
- The view switch sets an attribute on the page that shows the laptop or the phone view in a box of the chosen width. The
  real phone view is checked on a phone or in a narrow window, because media queries follow the window and not the box.
- Links work only between files of the same artifact, with relative paths. Any other page is shown as text.
- First line of the page: "Preview with sample data", and the brand note if colours and logo are provisional.
- Never a password, key, token or other secret in an artifact, its files or its embedded data. Nobody can allow it.
- Invented names and data by default. A client name or logo only with the owner's word. Personal data of real people never.
```

| Point | What to know |
|---|---|
| Who sees it | A new artifact is private. Only the owner shares it, by hand |
| The three home page styles | One artifact with four files in one folder: the comparison sheet as `index.html` and the three home pages next to it. So the links of the sheet work. The sheet alone, with pictures and without links, is only a leaflet and not the choice itself |
| The clickable walk-through | The same way: all pages of the walk-through in one artifact. If they do not fit, it runs in the project's own preview |
| Several files | A publish call takes up to 256 files, 32 MiB each and 64 MiB together |
| New version | An update names the version it replaces. If that one is no longer live, the update is refused; read again, then repeat |
| Client feedback | Comes through the preview of the project or by mail, not through the artifact (D-RD-161) |
| Archive | The approved page is saved as a file with checksum (`AK-CORE.md` 14.1). A link is not an archive |
| The old design site | The separate site closed on 14 December 2026 (`AK-CORE.md` 14.1). No step depends on it |

Because the preview box does not trigger media queries, a page made with this adapter gets the checklist rows on widths and touch size only after it has been opened as a file at the real width.
