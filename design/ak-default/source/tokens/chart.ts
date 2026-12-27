// AK Default — tokens: charts: the shapes (chart-*), and the data-viz colours, which it adds to the maps of color.ts. Import tokens from ../model.ts, not from here.
import { oklchHex, type LCH } from '../color.ts';
import { PRIMS, S, a, ad, n, nd } from './color.ts';
import { BORDER, RADIUS, SIZE, SPACE_SCALE, type Row } from './space.ts';

// Chart shapes (ADR-0023): one component group for every chart, whatever draws it. An alias takes its value from its source, so the two cannot differ.
const like = (name: string, source: string, usage: string): Row => {
  const value = [...RADIUS, ...SIZE, ...BORDER].find((r) => r[0] === source)?.[1] ?? SPACE_SCALE.filter((v) => source === `space-${v}`).map((v) => `${v}px`)[0];
  if (!value) throw new Error(`tokens/chart.ts: ${name} takes its value from ${source}, which does not exist`);
  return [name, value, usage, source];
};
export const CHART: Row[] = [
  ['chart-line-width-default', '2px', 'Data line.'],
  ['chart-line-width-emphasis', '3px', 'Line of the series that matters; one per chart.'],
  ['chart-point-size', '8px', 'Diameter of a point on a line.'],
  like('chart-bar-radius', 'radius-xs', 'Outer corners of a bar; the corners on the axis stay square.'),
  like('chart-bar-gap', 'space-8', 'Smallest gap between two bars.'),
  ['chart-area-opacity', '0.16', 'Fill under a line, in the colour of the series.'],
  like('chart-grid-width', 'border-width-hairline', 'Grid lines and the axis.'),
  like('chart-height', 'size-chart', 'Default height of a chart, axis labels included.'),
];

// Data-viz categorical: solved by source/viz-solve.ts (min ΔE all pairs, normal + 3 CVD sims: light 8.0, dark 9.4).
// Each series keeps its hue family across modes (dark hue within ±15° of light).
export const VIZ: { light: LCH; dark: LCH; name: string }[] = [
  { light: [0.5, 0.085, 208], dark: [0.72, 0.09, 208], name: 'ink-teal (accent)' },
  { light: [0.65, 0.1351, 100], dark: [0.82, 0.12, 90], name: 'olive yellow' },
  { light: [0.6, 0.16, 250], dark: [0.82, 0.1, 240], name: 'azure' },
  { light: [0.4, 0.0938, 60], dark: [0.62, 0.14, 50], name: 'umber / copper' },
  { light: [0.4, 0.16, 290], dark: [0.62, 0.14, 280], name: 'indigo' },
  { light: [0.55, 0.16, 30], dark: [0.72, 0.12, 20], name: 'vermilion / coral' },
  { light: [0.6, 0.02, 130], dark: [0.82, 0.04, 140], name: 'sage grey' },
  { light: [0.6, 0.16, 330], dark: [0.62, 0.08, 330], name: 'orchid / mauve' },
];
VIZ.forEach((v, i) => {
  PRIMS[`palette-viz-${i + 1}`] = { ...oklchHex(...v.light), note: `categorical ${i + 1}: ${v.name}` };
  PRIMS[`palette-viz-dark-${i + 1}`] = { ...oklchHex(...v.dark), note: `categorical ${i + 1} (dark-tuned): ${v.name}` };
});
// Diverging (CVD-safe): blue ↔ neutral ↔ orange. Red/green are reserved for status (always with icon + text).
const DIV_L: LCH[] = [[0.45, 0.13, 250], [0.62, 0.1, 248], [0.82, 0.045, 245], [0.93, 0.004, 70], [0.84, 0.05, 62], [0.7, 0.11, 55], [0.55, 0.13, 45]];
const DIV_D: LCH[] = [[0.8, 0.1, 245], [0.64, 0.1, 248], [0.42, 0.07, 250], [0.3, 0.006, 70], [0.44, 0.07, 55], [0.66, 0.12, 55], [0.82, 0.11, 62]];
DIV_L.forEach((v, i) => { PRIMS[`palette-div-${i + 1}`] = { ...oklchHex(...v), note: `diverging ${i + 1} (blue → neutral → orange)` }; });
DIV_D.forEach((v, i) => { PRIMS[`palette-div-dark-${i + 1}`] = { ...oklchHex(...v), note: `diverging ${i + 1}, dark-tuned` }; });

// data viz
VIZ.forEach((v, i) => S(`color-dataviz-cat-${i + 1}`, `palette-viz-${i + 1}`, `palette-viz-dark-${i + 1}`, `palette-viz-${i + 1}`, `palette-viz-dark-${i + 1}`, `Categorical series ${i + 1} (${v.name}). Assign in order; ≤ 8 series; always direct labels or patterns.`));
[[2, 3], [4, 5], [6, 7], [7, 8], [8, 9], [9, 11], [12, 12]].forEach(([l, d], i) => S(`color-dataviz-seq-${i + 1}`, a(l), ad(d), a(l), ad(d), `Sequential step ${i + 1} (low → high), accent family.`));
for (let i = 1; i <= 7; i++) S(`color-dataviz-div-${i}`, `palette-div-${i}`, `palette-div-dark-${i}`, `palette-div-${i}`, `palette-div-dark-${i}`, `Diverging step ${i} (blue = below, orange = above the midpoint). Label both ends and the midpoint.`);
S('color-dataviz-grid', n(5), nd(5), n(8), nd(8), 'Chart gridlines (hairline).');
S('color-dataviz-axis', n(9), nd(9), n(12), nd(12), 'Axis lines and ticks.');
S('color-dataviz-label', n(10), nd(10), n(11), nd(11), 'Axis and data labels (≥ 4.5:1).');
