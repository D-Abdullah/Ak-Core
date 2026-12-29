---
name: ak-copy-ar-en
description: Writes interface text twice, as Arabic and as English, each from the moment the reader is in, never one translated from the other. Use for "write the texts", "labels", "error message", "empty state", "button text", "notification text", "the Arabic sounds translated", "fix the wording", "plural forms". The same requests in Arabic count. Not for documents, marketing articles or emails, and not for code comments or commit messages.
---
# ak-copy-ar-en: two originals, one meaning

## 1. Glossary first

Read `design/ak-default/foundations/10-content-glossary.md`: its terms and its rules. One concept, one word. A new term of the product goes into the project's own glossary table before it is used; the system's table is changed only in `design/ak-default/source/templates/content.md.tpl`.
Check: every main noun and verb of your texts is in the glossary or in your list of new terms.

## 2. Write down each moment

Per text: where it stands, who reads it, what just happened, what they can do next, and what varies (count, name, money, date). Cover the states, not only the happy one: empty, loading, error, success, no permission.
Check: every state the page can show has a text.

## 3. Write both from the moment

Read `.claude/skills/ak-copy-ar-en/faults.md`. Write the Arabic first (Modern Standard Arabic), then the English from the same moment.
Check: hide one column; the other reads like the original, with the same facts in the same tense. The Arabic does not copy the English word order, its "successfully", "your" or "by".

| Kind | Shape |
|---|---|
| Button, menu item | verb and noun in English ("Send request"); verbal noun in Arabic. Never "OK", "Yes" or "Submit" |
| Destructive confirmation | names the object, the number and what is lost; the safe button has focus |
| Error | what happened and what to do next; what was saved or charged only as "Stop and ask" allows |
| Field error | what is wrong with this value and how a right one looks |
| Empty state | what will appear here and the one action that fills it |

## 4. Counts

First look how the application fills a text. Where it picks a form for the count (ICU, or a key per form), every text with a number has all the forms: Arabic has six (`zero`, `one`, `two`, `few`, `many`, `other`), English two. Write the whole sentence per form in the project's message format; never glue a number to a word. Verb, adjective and pronoun change with the form, and the dual changes with its place in the sentence. Where it only puts the value in, or you cannot see that, write no plural syntax: use a wording that is right for each count ("Guests: {count}").
Check: run `node -e "for (const n of [0,1,2,3,11,100]) console.log(n, new Intl.PluralRules('ar-EG').select(n))"` and read your sentence for each of those numbers.

## 5. Address nobody's gender

- Product Arabic has no imperative: buttons are verbal nouns, instructions use an impersonal form. The imperative belongs only to marketing buttons. A suggestion written in the user's own voice may use the imperative (glossary rule 6).
- A name from data has an unknown gender: use a noun phrase, not a verb or adjective that agrees with the name. In English write the name or "they".
- No adjective or participle that describes the reader.

Check: for each Arabic sentence, ask whether it changes when the reader or the named person is a woman.

## 6. Numbers, dates, money

Format with `Intl` in the code, locales `ar-EG-u-nu-latn` (Western digits) and `en-GB`; money from minor units and the product's currency. Isolate Latin pieces inside Arabic (`<bdi>`). No date, amount or currency sign typed into a text.

## 7. Read it back in the page

Put the texts in the page, picture it in both languages at 360 px, and read the Arabic as someone who never saw the English. A button is one to three words; no text is cut at 320 px with 200% text.

## 8. A text that changes later

- Both languages change together, in the same change. One of them alone is a fault, also for "only a typo" when the meaning moves.
- The meaning stays: keep the key. The meaning changes: a new key, and the old one goes, so that no page shows the old promise.
- Look for the same sentence elsewhere (page, email, notification, help text) and for its term in the glossary, and change them too.
- Who reads it before it ships: someone who reads Arabic as a first language, on the page and not in a table. Nobody did: say so under "Not read in the page".

Check: search the project for the old wording in both languages; nothing is left. Every key has a text in both.

## Stop and ask

- What happened to money or data (saved, charged, sent), or a promise (a reply time, a refund), goes into a text only when the code or a requirement proves it. Else the text leaves it out and the question goes to the owner; where trying again could then pay or send twice, the text says how to check first.
- A legal or money term with two possible meanings.

## Hand over

```
| Key | Where and when | Arabic | English | Forms and variables |
New terms: <term: English, Arabic, not to use>
Questions: <numbered, recommendation first>
Not read in the page: <which, or none>
```

## Common English faults

| Weak | Better |
|---|---|
| Are you sure? | Delete 3 files? This cannot be undone. |
| Oops! Something went wrong. | Changes not saved. Your text is still on the page. |
| Request submitted successfully! | Request sent. |
| No data | No requests yet. Your first one appears here. |
| 1 file(s) | "1 file" and "3 files" as two forms, or "Files: 3" (section 4) |
| Please login to continue | Sign in to see your requests. |
| Submit / Click here | Send request / Open report |

The sentences under "Better" are shapes: take only facts that are true in this product.
