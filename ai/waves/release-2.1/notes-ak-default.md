# AK Default 2.0.1

A patch of AK Default 2.0. It repairs behaviour faults in sample pages and in the chart adapter, and text of fields that was cut or stayed small at a larger text size. No token or class is added, removed or renamed.

- **Sample cart:** text outside the range brings back the last finished number, and a screen reader hears what the quantity field shows, also when it is empty.
- **Notification list:** rows that arrive in the same step as the end of a load are announced.
- **Sample assistant page:** a finished answer no longer pulls you away from older messages, and the message box stays in sight.
- **Chart adapter:** it refuses a table cell whose number the reader does not see as written.
- **Larger text:** labels, hints and error messages of fields grow with it. At 200% the phone, date range and money fields no longer cut their text where the row is narrow (measured in Chromium and Firefox). On low screens the focused button stays in sight in Firefox.
- **Guides:** the type guide names the limit of Arabic `strong` in heavy text, and the colour guide asks 7:1 for large text in high contrast.
- **Expo reference:** `minimatch` 11.0.10 and `node-forge` 1.5.0.

## What changes for a product

For most products: take the new files in `exports/` (and `exports/charts/` if you use the chart adapter). Act on these:

- If you copied the script of the sample cart, the notification list (also on the notifications page) or the assistant page into your product, copy it again. While you load notifications, add the rows first and then remove `aria-busy`.
- Charts drawn from your own tables: a cell that holds a form control beside its text needs the number in `data-value`, and a number that is hidden or deleted is refused.
- If your CSS gives field labels or the phone, date range or money fields a fixed size, or moves `.ak-phone__country`, check those forms at 320 px with 200% text.
- The sample cart has one new, optional attribute, `data-com-blank`: the word for an empty quantity.
- `qa/run.ts` and `qa/negative.test.ts` stop at an option that they do not know.
- An app made from the Expo reference: check `minimatch` and `node-forge` in its lock file.

The full table: `governance/migration.md`, 2.0.0 → 2.0.1.

## Known limits

- Under the CSS property `zoom` above 1, a popup that the browser centres (calendar, filter panel) can run off the screen.
- The Arabic stand-in font, shown until IBM Plex Sans Arabic arrives, is sized only against Noto Sans Arabic on Linux.
- Arabic `strong` inside text of weight 700 does not stand out by weight; use `em` or `mark` there.
- With only the root font size raised, the labels of checkboxes and radio buttons and the text of buttons keep their size on pages that are not marked as web.
- A value or placeholder that is longer than its field is still cut at the end. In the date range picker the two dates are cut by 3 px at 320 px with usual text.
- In WebKit on Linux two Arabic marks of IBM Plex Sans Arabic, the shadda and the tanween, stand wrongly, also with the font files of the maker.

## What was not tried

- Safari, also on an iPhone, was not looked at on purpose. The owner looked at pages on a phone and found nothing to fix; the phone and browser were not named, and the last changes for large text came after that look.
- No screen reader.
- The Angular and Expo references were not run on a device.
- The email files were never opened in a mail program, and nothing was printed on a printer.

## Files

`ak-default-2.0.1.tar.gz` holds the folder of the design system; `SHA256SUMS` is the checksum list of its files, the same file as inside the
archive. Check an unpacked copy inside its folder with `sha256sum --check --quiet SHA256SUMS`.
