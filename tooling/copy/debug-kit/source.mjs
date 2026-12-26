// Finds the source line of a browser stack frame with the source maps of the same build. The maps are never
// served: copy them out of the built image (see the README). It reads only, and says nothing when it cannot tell.
import { existsSync, readFileSync } from 'node:fs';
import { SourceMap } from 'node:module';
import { join } from 'node:path';
import process from 'node:process';

const FRAME = /([\w-][\w.-]*\.(?:m?js|ts)):(\d+):(\d+)\)?$/;

/** The folder with the maps: DEBUG_KIT_MAPS, or the first usual place that exists. */
export function mapsFolder(env = process.env) {
  return env.DEBUG_KIT_MAPS ?? ['.scratch/debug-kit/source-maps', 'apps/web/dist/web/source-maps'].find((folder) => existsSync(folder));
}

/**
 * `file:line: text` of the source for one frame, or nothing without a map that covers it. A map that is there and
 * cannot be read, such as a copy that was cut off, throws an error that names the file and nothing of its content.
 */
export function sourceOf(frame, folder) {
  const found = folder && FRAME.exec(frame);
  if (!found) return undefined;
  const [, file, line, column] = found;
  const path = join(folder, `${file}.map`);
  // The file name carries the hash of its content, so a map of another build is not found by mistake.
  if (!existsSync(path)) return undefined;
  try {
    const map = JSON.parse(readFileSync(path, 'utf8'));
    const entry = new SourceMap(map).findEntry(Number(line) - 1, Number(column) - 1);
    if (entry?.originalSource === undefined) return undefined;
    const text = map.sourcesContent?.[map.sources.indexOf(entry.originalSource)]?.split('\n')[entry.originalLine];
    return `${entry.originalSource}:${entry.originalLine + 1}${text === undefined ? '' : `: ${text.trim().slice(0, 200)}`}`;
  } catch {
    throw new Error(`Unusable source map ${file}.map: copy the maps of this build again.`);
  }
}
