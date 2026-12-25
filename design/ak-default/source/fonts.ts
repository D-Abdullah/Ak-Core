// AK Default — the shipped fonts (2.0, T1.1; ADR-0022). exports/fonts/fonts.json names every file with its source, size and SHA-256; the files are copied unmodified.
// This module checks the folder against that list and writes the @font-face rules from it: for products (exports/fonts/font-face.css) and for the cards (components/bundle.css).
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export type FontFile = { file: string; for: 'web' | 'app'; weight: string; range?: string; source: string; path: string; bytes: number; sha256: string };
export type FontFamily = { family: string; license: string; licenseFile: string; copyright: string; licenseSha256: string; files: FontFile[] };
export type FontList = { sources: Record<string, { package: string; version: string; address: string; integrity: string }>; families: FontFamily[] };

const sha = (b: Buffer) => createHash('sha256').update(b).digest('hex');
const OFL = 'SIL OPEN FONT LICENSE Version 1.1';

/** What is wrong with the folder: a changed, missing or unknown file, and a family without its licence text. */
export function fontFileProblems(folder: string, list: FontList): string[] {
  const at = 'exports/fonts/', fails: string[] = [], known = new Set(list.families.flatMap((f) => f.files.map((x) => x.file)));
  const read = (f: string) => (f && existsSync(join(folder, f)) ? readFileSync(join(folder, f)) : undefined);
  for (const fam of list.families) {
    const text = read(fam.licenseFile);
    if (!text) fails.push(`${at}fonts.json: ${fam.family} has no licence text (${fam.licenseFile || 'no licenseFile'})`);
    else if (sha(text) !== fam.licenseSha256 || !text.includes(OFL) || !fam.copyright || !text.includes(fam.copyright)) fails.push(`${at}${fam.licenseFile}: is not the recorded licence text of ${fam.family}`);
    if (!fam.files.length) fails.push(`${at}fonts.json: ${fam.family} has no file`);
    for (const f of fam.files) {
      const b = read(f.file);
      if (!b) fails.push(`${at}${f.file}: is missing (${fam.family} ${f.weight})`);
      else if (sha(b) !== f.sha256 || b.length !== f.bytes) fails.push(`${at}${f.file}: is not the recorded file (SHA-256 ${sha(b)}, expected ${f.sha256})`);
      if (!list.sources[f.source]) fails.push(`${at}fonts.json: ${f.file} names no source`);
      if (f.for === 'web' && !f.range) fails.push(`${at}fonts.json: ${f.file} has no unicode range`);
    }
  }
  for (const f of readdirSync(folder, { recursive: true, encoding: 'utf8' }).map((x) => x.replaceAll('\\', '/'))) if (/\.(woff2?|ttf|otf)$/i.test(f) && !known.has(f)) fails.push(`${at}${f}: is not in fonts.json`);
  return fails;
}

/** A font of the computer that stands in until the text face has arrived, with the widths of that face (tokens/type.ts). */
export type Fallback = { family: string; local: readonly string[]; weight: string; size: string; ascent: string; descent: string; range: string };

/** The @font-face rules of the web files. base: where the page finds the folder. optional: the families of the display stack only, so a headline never moves after the first paint. */
export function fontFaceCss(list: FontList, base: string, optional: string[], adjust: Record<string, string>, fallbacks: readonly Fallback[]): string {
  const faces = list.families.flatMap((fam) => fam.files.filter((f) => f.for === 'web').map((f) => `@font-face { font-family: "${fam.family}"; src: url("${base}${f.file}") format("woff2"); font-weight: ${f.weight}; font-style: normal; font-display: ${optional.includes(fam.family) ? 'optional' : 'swap'};${adjust[fam.family] ? ` size-adjust: ${adjust[fam.family]};` : ''} unicode-range: ${f.range}; }`));
  const own = fallbacks.map((f) => `@font-face { font-family: "${f.family}"; src: ${f.local.map((x) => `local("${x}")`).join(', ')}; font-weight: ${f.weight}; font-style: normal; size-adjust: ${f.size}; ascent-override: ${f.ascent}; descent-override: ${f.descent}; line-gap-override: 0%; unicode-range: ${f.range}; }`);
  return [...faces, ...own].join('\n');
}

/** Addresses on another server that a page, a style sheet or a script would ask for, also inside a comment that a reader could copy. Links that a person follows are allowed. */
export function outsideRequests(file: string, text: string): string[] {
  const REQUEST = /(?:url\(\s*["']?|@import\s+["']|<(?:link|script|img|source|video|audio|iframe|use|image)\b[^>]*?\b(?:href|src|srcset|poster)\s*=\s*["']?|\bfetch\(\s*["'`]|\.src\s*=\s*["'`]|\bimport\s*\(?\s*["'`]|\b(?:import|export)\b[^;"'`]*?\bfrom\s*["'])\s*((?:https?:)?\/\/[^"'`)\s>]+)/gi;
  const FONT_HOST = /\b(?:fonts\.(?:googleapis|gstatic|bunny)\.\w+|use\.typekit\.net)\b[^\s"')]*/gi;
  const asked = [...text.matchAll(REQUEST)].map((m) => m[1]), named = [...text.matchAll(FONT_HOST)].map((m) => m[0]).filter((h) => !asked.some((a) => a.includes(h)));
  return [...new Set([...asked, ...named])].map((u) => `${file}: asks another server: ${u}`);
}
