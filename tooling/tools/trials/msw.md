# MSW 3.0.13, trial of 2026-12-28

`npm install --ignore-scripts --save-exact msw@3.0.13`: 49 packages, `npm audit` 0 vulnerabilities, 49 registry signatures
verified, no published security notice. No telemetry was found in its code.

In a throwaway copy of the skeleton: two handlers for `/api/v1/pings` with invented rows, and `main.ts` importing them only
when `ngDevMode` is not false. `mockServiceWorker.js` was copied into the built folder, not into the sources.

| Step | Result |
|---|---|
| `ng build --optimization=false`, served, opened in Chrome | one service worker; Arabic right-to-left page with the mock row |
| Send a name | the row appears in the list |
| Send the name that the handler answers with 500 | the page shows its error with a trace ID |
| Switch to English | left-to-right, the same rows and error |
| `ng build` (production) | no chunk for the mocks; no file names `mockServiceWorker`, `setupWorker` or the mock row; no worker file |

Against the way of the skills: `ak-slice` keeps the sample data in one `mock.ts` that stands in for the function that calls
the API, and deletes it with the backend; `ak-prototype` is one HTML file with no application. MSW adds one thing: the real
call code of the page (trace header, check of the answer, error states) runs against the mock. It adds nothing for Arabic
and English: the texts come from the page either way.

Verdict: refused. The error states are checked in the hardening pass against the real API, and Playwright, which the
skeleton already has, can answer a request in a test. MSW would add a second place for mock data, a worker script and a
guard in `main.ts` that each project must keep; `msw init` into a `public` folder would ship the worker to production.
Revisit for a project that builds many pages against an agreed contract long before its API.
