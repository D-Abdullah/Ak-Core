# A closed Electron window to start from

For Electron 45.8.2. The project adds `electron`, pinned, after a yes of the owner. Three files of its own application folder: `main.js`, `preload.js` and the built pages in `ui/`. Sources: see the end of `SKILL.md`.

## main.js

```js
const { app, BrowserWindow, ipcMain, net, protocol, session, shell } = require('electron');
const { readFile, rename, writeFile } = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ORIGIN = 'app://bundle';
const ROOT = path.join(__dirname, 'ui');
const OUTSIDE = new Set(['https://example.com']); // sites the system browser may open
const CSP = "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'";
const noteFile = () => path.join(app.getPath('userData'), 'note.txt');

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
app.enableSandbox();

/** The file under ui/ for an address, or null. No address reaches a file outside that folder. */
function fileFor(address) {
  const { host, pathname } = new URL(address);
  if (host !== 'bundle') return null;
  let name;
  try { name = decodeURIComponent(pathname); } catch { return null; }
  const file = path.join(ROOT, name === '/' ? 'index.html' : name);
  const inside = path.relative(ROOT, file);
  return inside === '..' || inside.startsWith(`..${path.sep}`) || path.isAbsolute(inside) ? null : file;
}

async function serve(request) {
  const file = fileFor(request.url);
  if (!file) return new Response('not found', { status: 404 });
  try {
    const found = await net.fetch(pathToFileURL(file).toString());
    const headers = new Headers(found.headers);
    headers.set('content-security-policy', CSP);
    return new Response(found.body, { status: found.status, headers });
  } catch {
    return new Response('not found', { status: 404 });
  }
}

/** Every channel goes through here: only the app's own pages may call it. */
function handle(channel, work) {
  ipcMain.handle(channel, (event, ...values) => {
    if (event.senderFrame?.origin !== ORIGIN) throw new Error('refused sender');
    return work(...values);
  });
}

handle('note:load', () => readFile(noteFile(), 'utf8').catch((error) => {
  if (error.code === 'ENOENT') return ''; // first start
  throw error;
}));

let saving = Promise.resolve(); // saves of the one file run one after the other, in their order

handle('note:save', async (text) => {
  if (typeof text !== 'string' || text.length > 10_000) throw new Error('bad note');
  const saved = saving.then(async () => {
    await writeFile(`${noteFile()}.new`, text, 'utf8');
    await rename(`${noteFile()}.new`, noteFile()); // a stopped write leaves the old note
  });
  saving = saved.catch(() => {}); // a failed save does not stop the next one
  await saved;
});

app.on('web-contents-created', (_event, contents) => {
  contents.on('will-navigate', (event, address) => {
    if (!address.startsWith(`${ORIGIN}/`)) event.preventDefault();
  });
  contents.setWindowOpenHandler(({ url }) => {
    const address = URL.canParse(url) ? new URL(url) : null;
    // the protocol too: a blob: address has the origin of the https site that made it
    if (address?.protocol === 'https:' && OUTSIDE.has(address.origin)) shell.openExternal(address.href).catch(() => {});
    return { action: 'deny' };
  });
});

function openWindow() {
  const window = new BrowserWindow({
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  window.loadURL(`${ORIGIN}/`);
}

if (!app.requestSingleInstanceLock()) {
  app.quit(); // a second start must not write the same files
} else {
  app.on('second-instance', () => BrowserWindow.getAllWindows()[0]?.focus());
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
  app.on('activate', () => { if (app.isReady() && !BrowserWindow.getAllWindows().length) openWindow(); });
  app.whenReady().then(() => {
    session.defaultSession.setPermissionRequestHandler((_contents, _permission, answer) => answer(false));
    session.defaultSession.setPermissionCheckHandler(() => false);
    protocol.handle('app', serve);
    openWindow();
  });
}
```

## preload.js

One named function for each thing the page may do. Never hand over `ipcRenderer` or a channel name.

```js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('notes', {
  load: () => ipcRenderer.invoke('note:load'),
  save: (text) => ipcRenderer.invoke('note:save', text),
});
```

## The page

`window.notes.load()` and `window.notes.save(text)` can fail (refused sender, full disk, text too long). Catch both, say it in the language of the reader, and keep the typed text. Page scripts are files under `ui/`: the policy refuses inline script.

## Change before use

- `OUTSIDE`: the project's own sites, `https` only.
- A page that calls the API needs `connect-src` with that origin in `CSP`, and the API must allow `app://bundle`. Sign-in from a desktop application is a decision of its own: `ak-access-tenancy`.
- A secret on the machine is stored with `safeStorage`, never in a plain file.
