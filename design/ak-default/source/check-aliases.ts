// AK Default — a token name that a product may use does not disappear silently. The names of the last release are kept in check-released.json;
// each of them is still a token, or the table under "Deprecations" in templates/gov.md.tpl says what replaced it. A token that such a row replaces
// and that is still there as an alias is for products only: our own component styles and previews may not read it. It does not compare values.
export type Released = { version: string; tokens: string[] };

/** The names in the first cell of the rows under "Deprecations": the old ones. The second cell names the replacement. */
function replacedNames(governance: string): Set<string> {
  const section = /^## Deprecations$([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(governance)?.[1] ?? '';
  return new Set(section.split('\n').filter((l) => l.startsWith('|')).flatMap((l) => [...l.split('|')[1].matchAll(/`([^`]+)`/g)].map((m) => m[1])));
}

/** Each place in the shipped styles or previews that reads a replaced token which is still defined, one message per place. */
export function aliasReadProblems(files: ReadonlyArray<readonly [string, string]>, now: ReadonlySet<string>, governance: string): string[] {
  const aliases = [...replacedNames(governance)].filter((n) => n.startsWith('--') && now.has(n));
  return files.flatMap(([file, text]) => aliases.flatMap((name) => [...text.matchAll(new RegExp(`var\\(\\s*${name}\\s*[,)]`, 'g'))]
    .map((m) => `${file}:${text.slice(0, m.index).split('\n').length}: reads ${name}, which a row under "Deprecations" replaces: read the new token`)));
}

/** The released names that are gone without a row, and a list of released names that is older than the last release. */
export function renamedTokenProblems(released: Released, now: ReadonlySet<string>, governance: string, lastVersion: string): string[] {
  const out: string[] = [];
  if (released.version !== lastVersion) out.push(`source/check-released.json holds the names of ${released.version}, but the last release is ${lastVersion}: write the names of its tokens.css there`);
  const rows = replacedNames(governance);
  for (const name of released.tokens) if (!now.has(name) && !rows.has(name)) out.push(`${name} of ${released.version} is no token any more: add a row under "Deprecations" in source/templates/gov.md.tpl with \`${name}\` in its first column and what replaces it`);
  return out;
}
