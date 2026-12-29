# secure-file-upload

The starting application takes no files: it reads JSON of at most 16 kB and has no reader for forms with files. So an upload is a new feature. Its flow (private storage, the states until a file is `ready`, the cards of the page) is designed with `ak-product-modules`; this file is what a review asks of it, and of a download or an import.

| Ask | Must hold | Harmless proof |
|---|---|---|
| Who may send and who may fetch? | Checked against the record at every request, not only when the link is made | Another tenant and a visitor ask for the key |
| What decides where it is stored? | A key that the server makes. The sender's name is a text in a column, never part of a path | Send the name `../mark.txt`; nothing may appear outside the store |
| What decides the type? | The first bytes, against a short list. Not the name, not `Content-Type` | A text file named `mark.pdf` is refused |
| Is a file ever replaced? | No: a new upload gets a new key | Send the same name twice; both are still there |
| How large, how many? | A limit on the way in, before the whole file is held in memory, and per tenant | One byte over the limit |
| Where is it served from? | Private storage, never the web folder. SVG and HTML never from the application's own address | Look at the headers of a download with `curl -sI` |
| Was it looked at? | Where the owner wants a virus scan, a tool that the project adds after a yes; until then the page does not say "safe" | An unscanned file is not `ready` |
| What happens on delete and on failure? | The bytes go too; a job finds what has no row | Stop the flow in the middle in a test, then look for leftovers |

```ts
// libs/domain/<module>/src/files.ts
import { randomUUID } from 'node:crypto';

const KINDS = [
  { type: 'application/pdf', start: [0x25, 0x50, 0x44, 0x46, 0x2d] },
  { type: 'image/png', start: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { type: 'image/jpeg', start: [0xff, 0xd8, 0xff] },
];

/** The type by the first bytes, or nothing. The name and the Content-Type are only the word of the sender. */
export function typeOf(content: Uint8Array): string | undefined {
  return KINDS.find((kind) => kind.start.every((byte, at) => content[at] === byte))?.type;
}

/** Nothing of the key comes from the sender. */
export const objectKey = (tenantId: string): string => `${tenantId}/${randomUUID()}`;

const LONGEST = 100;

/** Cuts a long name between letters, so that a letter keeps its marks, and keeps a short ending. */
function shorten(name: string): string {
  const points = (text: string) => [...text].length;
  if (points(name) <= LONGEST) return name;
  const ending = /\.[A-Za-z0-9]{1,10}$/.exec(name)?.[0] ?? '';
  let start = '';
  for (const { segment } of new Intl.Segmenter().segment(name.slice(0, name.length - ending.length))) {
    if (points(start + segment) + ending.length > LONGEST) break;
    start += segment;
  }
  return `${start || 'file'}${ending}`;
}

/** Headers of a download. Arabic names and quotes are safe here; a header with raw Arabic text would throw. */
export function downloadHeaders(name: string, type: string): Record<string, string> {
  // Control characters and marks that turn the direction can make `exe` read as `pdf`. A very long name
  // would make a header that a client cannot read.
  const shown = shorten(name.toWellFormed().replace(/[\p{Cc}\u202a-\u202e\u2066-\u2069]/gu, '')) || 'file';
  const plain = shown.replace(/[^\x20-\x7e]|["\\]/g, '_');
  const encoded = encodeURIComponent(shown).replace(/['()*]/g, (one) => `%${one.charCodeAt(0).toString(16).toUpperCase()}`);
  return {
    'content-type': type,
    'content-disposition': `attachment; filename="${plain}"; filename*=UTF-8''${encoded}`,
    'x-content-type-options': 'nosniff',
    'content-security-policy': "default-src 'none'; sandbox",
    'cache-control': 'private, no-store',
  };
}
```

`type` is the value that `typeOf` gave when the file came in, read from the row, never a header of the request.

First bytes prove little. A file can start like a PDF and be something else after that; a PDF can carry scripts and attached files; a photo can carry the place where it was taken. So: images are decoded and written again before others see them, which also removes that data (the library is a new dependency, after a yes). A small file can unpack to a huge picture, so the width times height is read from its header and limited before the picture is unpacked. Further: a PDF is served as a download only; archives are refused unless the owner needs them, and then the size is limited after unpacking.

Sources, read on 2026-12-28: OWASP File Upload Cheat Sheet, no version, <https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html>.
