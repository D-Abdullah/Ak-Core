// AK Default — a token name that a product may use does not disappear silently. The names of the last release are kept in check-released-tokens.json;
// each of them is still a token, or the table under "Deprecations" in templates/gov.md.tpl says what replaced it. It does not compare values.
export type Released = { version: string; tokens: string[] };

/** The released names that are gone without a row, and a list of released names that is older than the last release. */
export function renamedTokenProblems(released: Released, now: ReadonlySet<string>, governance: string, lastVersion: string): string[] {
  const out: string[] = [], section = /^## Deprecations$([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(governance)?.[1] ?? '';
  if (released.version !== lastVersion) out.push(`source/check-released-tokens.json holds the names of ${released.version}, but the last release is ${lastVersion}: write the names of its tokens.css there`);
  // only the first cell of a row names what is gone; the second names its replacement
  const rows = new Set(section.split('\n').filter((l) => l.startsWith('|')).flatMap((l) => [...l.split('|')[1].matchAll(/`([^`]+)`/g)].map((m) => m[1])));
  for (const name of released.tokens) if (!now.has(name) && !rows.has(name)) out.push(`${name} of ${released.version} is no token any more: add a row under "Deprecations" in source/templates/gov.md.tpl with \`${name}\` in its first column and what replaces it`);
  return out;
}
