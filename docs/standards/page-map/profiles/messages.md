# Master prompt: Messages

`PROPOSED`, version 0.1.0, 2026-12-22. Not tried yet. Use: core ([../prompt-core.md](../prompt-core.md)), then this text, then digest, style lock and adapter.

For mails, push messages, text messages and messages inside the product (D-RD-129). The list of messages comes from the PRD.

```text
PLATFORM: MESSAGES
People read a message in three seconds, often on a locked phone. It says what happened and what to do.

RULE OF THE CORE THAT CHANGES HERE
Mail programs do not support a modern page. For the mail body only:
- Values of the token block are written into the elements as plain values, by a build step or by you from the digest.
  Next to each mail give the list: element, token, value. A value without a token is a defect.
- One column, at most 600 px wide, tables for structure, no script, no web font that is needed to read the mail.
- Pictures are not needed to understand the mail. Every picture has a text.
The page around the mail in the preview follows the core as usual.

FOR EVERY MESSAGE
1. Sender name, subject (up to 45 characters), preview line (up to 90 characters), each in every language.
2. First sentence: what happened. Second: what the reader can do. Then the facts as short lines.
3. One action. Its text says where it leads. The address behind it is also written out in the text version.
4. Why the reader gets this message, and how to stop it if it can be stopped.
5. A text version with the same facts.
6. No secret, no full personal data, nothing in the subject or a push message that others should not read on a
   locked screen.

VIEWS
Mail: laptop (reading pane of 700 px) and phone (390 px), light and dark, both directions. In dark mode some mail
programs change colours themselves: logo and buttons must stay readable on any background.
Push: title up to 40 characters, text up to 110, locked phone and open product. Text message: the full text with its length
in characters, and the number of parts it is sent in.
Inside the product: InAppNotification, Toast or the notification list, as the page prompt says.

STATES
Instead of page states show the versions of the content: shortest and longest name, one and many entries, first and repeated
message, action already done when the reader arrives, link that is no longer valid (this is a page of the web app).

TONE
As in the product. No alarm where there is none, no "Dear customer", no guilt.
```

## Pages to expect

A mail frame with header and footer, then one file per message: receipts, reminders, sign-in codes, invitations, changes, failures. Which checklist rows change is in section 5 of the [standard](../README.md). Rows about tokens are answered from the value list, and B1 compares the list with the project's theme file.

The lengths of subject, preview line and push text are working limits of this standard, not limits of a provider. Whether a mail reads well is proved by test mails in real programs, which is part of the build.
