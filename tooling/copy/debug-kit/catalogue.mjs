// Finds the error catalogue of the project. It lives in the application, because the server, the page and
// lint use it; the commands read the same file. It does not keep a copy of its own.
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const PLACE = 'libs/contracts/platform/src/catalogue.ts';
// In a project made from the template the kit sits in tooling/debug-kit; in the template itself, beside the
// skeleton.
const CANDIDATES = [`../../${PLACE}`, `../skeleton/${PLACE}`];

/** The catalogue: code to { meaning, cause, firstStep }. */
export async function loadCatalogue() {
  for (const candidate of CANDIDATES) {
    const file = fileURLToPath(new URL(candidate, import.meta.url));
    if (existsSync(file)) return (await import(pathToFileURL(file).href)).CATALOGUE;
  }
  throw new Error(`The error catalogue (${PLACE}) was not found.`);
}

/** For the commands: a log must be readable without the application beside it, only without the explanations. */
export async function catalogueOrNone() {
  try {
    return { catalogue: await loadCatalogue(), notes: [] };
  } catch {
    return { catalogue: {}, notes: [`The texts of the error catalogue (${PLACE}) are missing here: codes are shown without their meaning.`] };
  }
}
