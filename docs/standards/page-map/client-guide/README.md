# Client guide: How the work runs

`PROPOSED`, version 0.1.0, 2026-12-22. Two pages, A4, for the client. It goes out together with the client file.

| File | For |
|---|---|
| [how-the-work-runs.html](how-the-work-runs.html) | The source, both orders of work. Values come from AK Default; there is no colour in the file itself |
| [how-the-work-runs.normal.pdf](how-the-work-runs.normal.pdf) | Every project in the normal order |
| [how-the-work-runs.design-first.pdf](how-the-work-runs.design-first.pdf) | Only the first client project, only after the owner has approved change request CR-038 |

## Rules for a project copy

1. A copy lives in the client's project, never here. It gets the language of the client, the theme file of the project, and the client's name.
2. It names no price for building, no tool, no model and no internal ID.
3. It promises nothing that the client file does not say. Features, dates and conditions stay in the client file.
4. Two pages stay two pages. What does not fit belongs in the client file.
5. A native speaker reads the translation before it goes out.

## Making the PDF

From the root of the repository, with any current Chromium browser; once per order:

```bash
google-chrome --headless --no-pdf-header-footer \
  --print-to-pdf=docs/standards/page-map/client-guide/how-the-work-runs.normal.pdf \
  "file://$PWD/docs/standards/page-map/client-guide/how-the-work-runs.html?order=normal"
```

For the other file use `design-first` in both places. Then look at both pages: nothing cut, two pages each.

The repository ships no font files, so the PDFs here use the fallback fonts of the computer that made them. A project copy is made with the project's fonts installed.
