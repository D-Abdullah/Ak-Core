// AK Default — a report of the contrast of the colour pairs with APCA (Lc, from apca-w3), in the four modes, beside the WCAG 2 ratios that the build
// enforces. It informs only: no value in it fails anything, neither here nor in the gate. Run it alone with `npm run contrast`; a full gate run writes it too.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
// @ts-expect-error apca-w3 ships no type declarations
import { APCAcontrast, sRGBtoY } from 'apca-w3';
import { composite, COMP_PAIRS, PAIRS, resolve } from '../source/checks.ts';
import { MODES, type Mode } from '../source/model.ts';

/** Where a value is marked as weak, by the use of the pair. These marks belong to this report only; they are not a requirement. */
export const MARKS: Record<string, number> = { text: 60, large: 45, ui: 45 };
const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** The Lc of a colour on a background (both #rrggbb): positive for dark on light, negative for light on dark. */
export const lcOf = (fg: string, bg: string): number => Math.round(Number(APCAcontrast(sRGBtoY(channels(fg)), sRGBtoY(channels(bg)))) * 10) / 10;

export type ContrastRow = { fg: string; bg: string; kind: string; lc: Record<Mode, number> };
/** Every pair that the build checks, once; a translucent colour is laid on what is under it, as the build does. */
export function contrastRows(): ContrastRow[] {
  const pairs = new Map([...PAIRS, ...COMP_PAIRS].map((p) => [p.join(' '), p]));
  return [...pairs.values()].map(([fg, bg, kind]) => ({ fg, bg, kind, lc: Object.fromEntries(MODES.map((m) => {
    const under = composite(resolve(bg, m), resolve('color-bg-canvas', m));
    return [m, lcOf(composite(resolve(fg, m), under), under)];
  })) as Record<Mode, number> }));
}

const weak = (r: ContrastRow, m: Mode) => Math.abs(r.lc[m]) < (MARKS[r.kind] ?? 0);
/** The report as Markdown. */
export function contrastReport(rows: ContrastRow[] = contrastRows()): string {
  const count = rows.reduce((n, r) => n + MODES.filter((m) => weak(r, m)).length, 0);
  return `# Contrast of the colour pairs with APCA

Written by qa/gate-contrast.ts (apca-w3); never edit by hand. A report only: the contrast rule of AK Default is WCAG 2, checked by the build. Lc is positive
for dark on light and negative for light on dark. A star marks a value weaker than the mark of its use (${Object.entries(MARKS).map(([k, v]) => `${k} ${v}`).join(', ')}); a
line that only separates (deco) and a disabled control (exempt) have no mark. ${rows.length} pairs, ${count} starred values.

| Foreground | Background | Use | ${MODES.join(' | ')} |
| --- | --- | --- | ${MODES.map(() => '---').join(' | ')} |
${rows.map((r) => `| ${r.fg} | ${r.bg} | ${r.kind} | ${MODES.map((m) => `${r.lc[m]}${weak(r, m) ? ' *' : ''}`).join(' | ')} |`).join('\n')}
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = join(import.meta.dirname, 'results'), rows = contrastRows();
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'contrast-apca.md'), contrastReport(rows));
  console.log(`qa/results/contrast-apca.md: ${rows.length} pairs in ${MODES.length} modes (a report, never a gate)`);
}
