---
name: ak-product-modules
description: The common parts that almost every company product needs - admin pages, a record of who did what, employees and departments, files and attachments, import and export, connections to other systems, notifications, and an own look for each customer. Use for "build an admin panel", "who changed this", "add departments", "upload attachments", "export to Excel", "import a CSV", "connect our accounting system", "email the customer when", "each client wants their own logo". The same requests in Arabic count. Not for exact business rules (ak-requirements), not for tables, deletion or moving old data (ak-database), not for sign-in, roles or invitations (ak-access-tenancy), not for webhooks or an API contract (ak-api), and not for the list of all pages (ak-page-map).
---
# ak-product-modules: the parts every company builds again

**AK-Core has no finished module for any of these.** It has a starting application with one sample module, and the design system. It has no sign-in, no file store, no mail sender, no scheduled job and no push to the page. Say this before you promise a date or a scope: each part below is built, tested and reviewed like any other work.

## How to use this

1. Find the part, ask the owner its **Decide** questions once, numbered, recommendation first. No answer is not a yes. A new package, service or outside account needs a yes, pinned.
2. Build the **First** slice only, with `ak-slice`; list **Later** as left out. In **Never**, each sentence becomes a test.
3. Pages: the named cards are folders of `design/ak-default/components/`; read the card's `README.md` before use. The Angular kit (`design/ak-default/platforms/angular/`) has button, choice, dialog, tabs, text field and toast only; the rest is built in `libs/ui` from the card.
4. Rules elsewhere, not repeated here: tables and deletion `ak-database`, who may `ak-access-tenancy`, module and job `ak-backend`, contract `ak-api`.

Where records about people are kept or removed, the period and the duties are **to be confirmed by a professional**; this holds for audit records, staff data, files, exports and messages.

## admin-console-information-architecture

- **Decide:** the five tasks staff do most, who does each, on which screen size. **Data:** none of its own. **Order the menu by task,** not by table.
- **Never:** an admin page or address reachable before sign-in exists (the starting stack serves everybody); a list that loads all rows; a right hidden in the menu only. `apps/admin` does not exist yet.
- **First:** one list and one record: `Sidebar`, `TemplateAdminList`, `TemplateAdminDetail`, with loading, empty, error and no access (`TemplateAdminStates`, `TemplateAdminDetailStates`). **Later:** `TemplateDashboard` (first what waits for the reader, then numbers someone acts on), `CommandPalette`, `BulkActionsBar`, saved filters.

## audit-record-retention-evidence

- **Decide:** which actions, who reads the record, how long, whether reading sensitive data counts too. **Data:** tenant, actor ID, action, target ID, time, trace ID, the names of changed fields; old and new value only for fields that name no person.
- **The log is not this record:** its lines have no actor, and Docker keeps three files of 10 MB for each service.
- **Never:** a change saved without its record (same transaction); the application able to change or remove a record (`rights`: `SELECT`, `INSERT`); names, e-mail or free text in a table that only grows. Copy the refusing triggers from `libs/kernel/backend/platform/src/runtime-settings.ts`, `TRUNCATE` too. They refuse the clean-up after the retention time as well: the way to remove old records is its own decision, taken before the first row.
- **First:** one action recorded and listed on the record's page (`Timeline`, whose card wants the name of the person and no raw field names: the page translates the stored IDs and field names). **Later:** search over all, export, a chain of hashes. A table owner can still change it: do not call it tamper proof.

## employee-organization-structure

- **Decide:** is an employee always a user of the system (usually not), one department or several, who is whose manager, does history matter. **Data:** employee apart from the login (the member of `ak-access-tenancy`), department with `parent_id`, assignment with from and to.
- **States:** invited, active, left. Leaving closes the access the same moment (`ak-access-tenancy`); the record stays.
- **Never:** a right that follows from a job title; a loop (two moves at once can make one, so lock that tenant's tree and check inside the transaction); an employee row removed because they left.
- **First:** departments as a flat list, employees with one department (`Table`; `Select`, or `Combobox` above about 15 departments). **Later:** a tree (`TreeView`, more than two levels), managers in approvals, history reports.

## file-media-document-lifecycle

- **Decide:** which types, largest size, who sees each file, how long, scanning. **Data:** a row (tenant, owner record, stored key, original name, type, size, state, a checksum or the object's version, so that a later upload to the same key is noticed); the bytes elsewhere, normally an object store, a new service.
- **The stack refuses this today:** the API reads JSON bodies up to 16 kB and no multipart; `Caddyfile.local` sends `X-Frame-Options: DENY`, so a preview in a frame stays empty; the database backup of `ak-recovery` holds no files.
- **States:** uploading, checking, ready, refused, deleted. `FileUpload` shows choosing, progress and a failed file; `Progress` (length unknown) the checking. **Never:** a file served that is not `ready` (waiting or refused); a download that gives anything but the exact stored object that passed its checks (a new upload gets a new key), or without asking the right to the record again; bytes outside private storage or at a public address; the uploader's name as the path; the type taken from the name or the `Content-Type`; SVG or HTML shown from the application's own address; a row deleted and the bytes left (a job removes them, and a clean-up finds orphans).
- **First:** one type (PDF or image), small, download only. A signed download link outlives a lost right: serve through the API, or keep the link very short. **Later:** previews (`MediaViewer` shows pictures and video, it is no PDF reader), resizing, versions, direct upload to the store.

## import-export-data-onboarding

- **Decide:** who may, which columns, what an existing record does (refuse, skip, update), the largest file. A move from an old system once: `ak-database`, data-migration-planning.
- **States:** uploaded, checked with an error for each row, confirmed by a person, running, done with counts (`Stepper`; the row errors in a `Table`). **Data:** the import with its counts, each row's outcome, a key of the source that is unique for each tenant.
- **Never:** write before the preview is confirmed; a second run that doubles rows (a job can run twice); an export without its permission or its audit record; one huge query (a statement of the application ends after 5 seconds: read in pages).
- **CSV opened in a spreadsheet:** a text cell from a person that begins with `=`, `+`, `-`, `@`, tab, carriage return or line feed can run as a formula. Quote each field, double inner quotes, put `'` before such text; not before numbers the server formats itself. It changes the value and is no full protection: say so. Try Arabic text in the owner's own spreadsheet program.
- **First:** export of one list as CSV; then import with preview. **Later:** XLSX (a package), column mapping, schedules.

## integration-catalog-credential-lifecycle

- **Decide:** which system, which direction, who owns the record on a conflict, one account for the installation or one for each customer, what happens while it is down. **Data:** tenant, provider, state (connected, failing, revoked), secret, its end date, last success.
- **Where a key lives:** one for the installation: an environment setting. One for each tenant: a table, encrypted with a key that is not in the database. Never `setting_values` (yes/no and whole numbers only).
- **Never:** process an incoming message before its signature and freshness are checked (`ak-api`); take its tenant from the body (it is the tenant of the connection whose secret verified the message; with one account for the whole installation, the tenant of our own stored record that the message refers to); let one tenant, provider and event ID take effect twice, or be lost: the ID is stored, unique, in the same transaction as its effect, so that two copies give one effect and a retry after an unclear end completes it; send a stored secret back to the page (show the last four characters; a new one goes into a field of type password with `autocomplete="off"` in `FormField`, not the `Password` card, which is for a person's own password); put it in a log, a job payload or an address; call an address the customer typed without limits (`ak-security`).
- **First:** one adapter with its fake: success, refusal, slow, down, repeated message (`docs/standards/12-system-patterns.md`, sections 4 and 5); connect, test, revoke. **Later:** rotation without a gap, a catalogue page.

- **A send to the other system** has no common transaction: store it as pending with our own ID first (the provider's key, where it takes one), mark it as sending before the call, then done or failed. No answer is unknown, and so is a row that a crash left as sending: settle it by asking the provider or by matching, else by a person; never send it again under a new key.

## notification-delivery-preferences

- **Decide:** which events, who gets each, which channels, what a person may switch off, quiet hours. **Data:** delivery (tenant, event ID, person, channel, state, tries) and preferences; the address is read at send time.
- **States:** waiting, sent, failed, unknown (no answer: do not simply send again).
- **Never:** send inside the request (`addToOutbox`); send twice when the job runs again (unique on tenant, event, person, channel, claimed before the send); two handlers for one event (the worker refuses: publish a second event); send to someone who lost access; secret content in a subject line.
- **First:** one event in the product (`TemplateNotifications`, `NotificationCentre`; the page asks, nothing pushes). **Later:** e-mail (`TemplateEmail`: send the files of `design/ak-default/exports/email/`, which have no plain-text version; a provider), preferences (`TemplateSettings`), digests (a scheduled job the project adds).

## tenant-branding-white-label

- **Decide:** what a customer changes (logo, name, colours, domain, sender of mail), and who sets it: we or the customer.
- **A theme is built, not typed in:** add it to `THEMES` in `design/ak-default/source/tokens/theme.ts`, run `node design/ak-default/source/build.ts` (it fails on poor contrast), add `design/ak-default/exports/brands/<name>.css` to `styles` in the `angular.json` of the web application and set the attributes that its first lines name: `design/ak-default/foundations/01-brand-layer.md`. A colour field in an admin page passes no such check.
- **Never:** CSS or HTML from a customer; the tenant decided by the host name (`ak-access-tenancy`); one customer's logo from a shared cache; a domain live before its ownership is proven and TLS stands.
- **First:** name, and one of a few themes we prepared. **Later:** logo upload (the files part first), own domain, own mail sender.

## Check

Each **Never** of the slice has a test that was seen failing (`ak-tests`): two tenants, a second run, Arabic text, a failed call. Hand over: what was built, what is **Later**, the open decisions, what a professional has to confirm. Then `ak-review`; with rights, secrets or deletion it is high risk: two reviewers.

Sources, read 2026-12-28: <https://community.owasp.org/attacks/CSV_Injection>, <https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html>. The rest is read from the files named here.
