# Client guide: How the work runs

`PROPOSED`, version 0.1.0, 2026-12-22. Two pages, A4, for the client. It goes out together with the client file.

| File | For |
|---|---|
| [how-the-work-runs.html](how-the-work-runs.html) | The source, both orders of work. Values come from AK Default; there is no colour in the file itself. Fixed measures are the paper size and one screen width, both named in the file |
| [how-the-work-runs.normal.pdf](how-the-work-runs.normal.pdf) | Every project in the normal order |
| [how-the-work-runs.design-first.pdf](how-the-work-runs.design-first.pdf) | Only the one project to which the owner has assigned the exception of change request CR-038; the page map names the record |

## Rules for a project copy

1. A copy lives in the client's project, never here. It gets the language of the client, the theme file of the project, and the client's name.
2. It names no price for building, no tool, no model and no internal ID.
3. The steps promise each page only for the kinds of screen that it is made for. That is true for every profile and for a product with several of them; which page has which views stands in the page map. The part "Laptop and phone" and the tip "on your own phone first, then on a laptop" fit a product with a website or web app. For another product it is written new from the table of views in section 5 of the [standard](../README.md): a store app has an iPhone and an Android design and no laptop page, a desktop program has two window sizes. A product with several profiles names each one with its own sentence.
4. "Up to two rounds" is the number of D-RD-055. If the client file says another number, that one is used. The one approval of the client comes on the finished pages with sample data, before they are connected (D-RD-162); trying the product afterwards finds errors and is no second approval of the design.
5. It promises nothing that the client file does not say. Features, dates and conditions stay in the client file.
6. Two pages stay two pages. What does not fit belongs in the client file.
7. A native speaker reads the translation before it goes out.

## Making the PDF

From the root of the repository, with any current Chromium browser; once per order:

```bash
google-chrome --headless --no-pdf-header-footer \
  --print-to-pdf=docs/standards/page-map/client-guide/how-the-work-runs.normal.pdf \
  "file://$PWD/docs/standards/page-map/client-guide/how-the-work-runs.html?order=normal"
```

For the other file use `design-first` in both places. Then look at both pages: nothing cut, two pages each.

The repository ships no font files, so the PDFs here use the fallback fonts of the computer that made them. A project copy is made with the project's fonts installed.
