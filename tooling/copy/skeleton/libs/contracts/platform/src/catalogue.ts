/**
 * The catalogue of stable error codes: what each means, what usually causes it and what to do first. Log
 * lines and error answers name a code, never a free sentence. Lint refuses a code that is not listed here.
 * It holds data only and imports nothing, so that the browser, the server, lint and the debug commands read
 * this one file.
 */
/** What is known about one code. */
export interface CatalogueEntry {
  meaning: string;
  cause: string;
  firstStep: string;
}

const entry = (meaning: string, cause: string, firstStep: string): CatalogueEntry => ({ meaning, cause, firstStep });

/** Every code that a log line or an error answer may name. */
export const CATALOGUE = {
  REQUEST_INVALID: entry('The request is not valid', 'A field breaks the contract, or the body is not JSON', 'Read the path and status of the line, then compare the sender with the contract'),
  NOT_FOUND: entry('Not found', 'A wrong address, or a record that is gone', 'Compare the path with the routes that are served'),
  REQUEST_TOO_LARGE: entry('The request body is too large', 'A sender packs more than the limit allows', 'Check how the sender builds its batch'),
  RATE_LIMITED: entry('Too many requests', 'A sender loops, or somebody floods a public address', 'Find the sender; check for a retry loop'),
  SERVICE_UNAVAILABLE: entry('A service is not available', 'The database or the queue cannot be reached', 'Look at `docker compose ps` and the log of the part that is down'),
  INTERNAL_ERROR: entry('Something went wrong', 'A fault in the code of the server', 'Open the trace and read the error name and stack of the first failing line'),
  QUEUE_UNAVAILABLE: entry('The queue reported an error', 'Valkey is down or refuses the connection', 'Check the queue container and VALKEY_URL'),
  OUTBOX_PUBLISH_FAILED: entry('Events could not be published', 'The queue or the database is not reachable; events stay in the outbox', 'Check the queue, then look for events with no published time'),
  SWEEP_FAILED: entry('The check for failed jobs failed', 'The queue cannot be read', 'Check the queue container'),
  JOB_FAILED: entry('One attempt of a job failed', 'A fault in the handler or in something it calls', 'Read the error of the line; the job is tried again'),
  JOB_ABANDONED: entry('A job failed for good', 'Every attempt failed, or the worker died with the job twice', 'Find the first JOB_FAILED of the same trace'),
  JOB_GIVEUP_FAILED: entry('A failed job could not be recorded', 'The database was away when the job gave up', 'Wait for the next sweep, then check the record'),
  FRAMEWORK_WARNING: entry('The framework warns', 'A setting or a wiring it does not like', 'Read the detail field'),
  FRAMEWORK_ERROR: entry('The framework failed', 'A module could not be built or started', 'Read the detail field; check the imports of the module'),
  CLIENT_UNCAUGHT: entry('An error was not handled in the page', 'A fault in the code of the page', 'Read the frames in the line and open the source there'),
  CLIENT_REJECTION: entry('A promise failed and nobody handled it', 'A missing catch in the page', 'Read the frames; find the call without error handling'),
  CLIENT_API_FAILED: entry('A call of the page failed', 'The server refused or did not answer', 'Open the trace and look at the server lines'),
  CLIENT_API_SLOW: entry('A call of the page was slow', 'A slow query, a slow provider or a slow network', 'Compare the time in the server lines with the time the page measured'),
  CLIENT_BLANK_SCREEN: entry('The page showed nothing', 'The code of the page did not start', 'Look for an earlier uncaught error or a failed file'),
  CLIENT_ASSET_FAILED: entry('A file of the page did not load', 'A release removed it, or the address is wrong', 'Request the file and check the release'),
  CLIENT_FORM_FAILED: entry('A step of a form failed', 'Validation or the call behind the step', 'Look at the call of the same trace'),
  CLIENT_STORAGE: entry('The browser storage failed', 'Storage is refused or full', 'Check private mode and quota'),
  CLIENT_SERVICE_WORKER: entry('The service worker or the sync failed', 'A release mismatch or no storage', 'Compare the release of the page with the deployed one'),
  CLIENT_SLOW_PAGE: entry('A page measure is poor', 'Large files, long tasks or layout shifts', 'Read the measure and value, then measure the page'),
  CLIENT_LINES_DROPPED: entry('The page dropped log lines', 'It was offline for long, or it failed very often', 'Expect gaps; look at the first error that arrived'),
  CLIENT_LOG_REFUSED: entry('The log address refused batches', 'A broken or hostile sender', 'Count the refusals; block the sender at the proxy if it goes on'),
  SOLD_OUT: entry('Nothing is left to take', 'The stock is used up, often by many buyers at once', 'No step: compare with the stock if it was not expected'),
  HOLD_ENDED: entry('The hold has ended', 'The buyer was too slow, or the hold was paid already', 'Read the hold, then take a new one'),
  KEY_REUSED: entry('The idempotency key belongs to another request', 'A sender reuses a key, or two senders share one', 'Make a new key for each new step and keep it for its retries'),
  PAYMENT_IN_PROGRESS: entry('A payment of this hold is still open', 'A second try before the first one ended', 'Send the first key again, or wait for the provider message'),
  FEATURE_OFF: entry('This feature is switched off', 'The owner or an operator switched it off', 'Read the history of the setting'),
  SETTING_UNREADABLE: entry('A setting could not be read', 'The database is away or the table is missing', 'The safe side of the setting is in use; look at the database'),
  SETTING_INVALID: entry('A stored setting is not valid', 'Somebody wrote it past the program', 'Read the history of the setting and set it again'),
  PAYMENT_UNKNOWN: entry('The payment provider gave no answer', 'The provider is slow or down', 'Do not charge again with a new key; wait for its message; if none comes, the daily matching shows it and a person settles it'),
  PAYMENT_AMOUNT_DIFFERS: entry('The provider took another amount than asked', 'A fault in the adapter or at the provider', 'Compare the payment with the provider; a paid item stays sold, so a person settles the difference'),
  PAYMENT_REFUND_DUE: entry('Money arrived that must go back', 'It was paid after the hold ended, or the amount differs', 'Refund it at the provider'),
  PROVIDER_MESSAGE_REFUSED: entry('A message of the provider was refused', 'A wrong signature or a wrong form', 'Compare the secret and the format with the provider'),
  DEVICE_SILENT: entry('A device stopped sending heartbeats', 'Power, network or a crashed program', 'Check the device and its link'),
  DEVICE_GAP: entry('Messages of a device are missing', 'Lost on the way or dropped from a full queue', 'Compare the sequence numbers with the device'),
  DEVICE_CLOCK_SKEW: entry('The clock of a device is off', 'The device lost its time', 'Sort by receive time and set the clock'),
  DEVICE_DUPLICATE: entry('A device sent a message twice', 'A replay after a lost answer', 'Check that the receiver ignores the repeat'),
  DEVICE_REJECTED: entry('A message of a device was refused', 'Wrong format or a value out of range', 'Read the detail of the line'),
} as const satisfies Record<string, CatalogueEntry>;

/** A code of the catalogue. */
export type LogCode = keyof typeof CATALOGUE;
