// Offline solver for the categorical data-viz palette (run: node source/viz-solve.ts).
// Goal: 8 colors per mode, each ≥ 3:1 against color-bg-surface, cat-1 anchored to the accent hue,
// maximize the minimum pairwise OKLab ΔE across normal vision + protan/deutan/tritan simulation.
// The result is copied into model.ts (VIZ); build.ts re-verifies it on every build.
import { oklchHex, wcag, deltaE, SIMS } from './color.ts';

function solve(surface: string, Ls: number[], anchor: [number, number, number], maxC: number, hues?: number[]) {
  const cands: { hex: string; lch: number[] }[] = [];
  const seen = new Set<string>();
  for (const L of Ls) for (let C = 0.02; C <= maxC + 1e-9; C += 0.02) for (let H = 0; H < 360; H += 10) {
    const c = oklchHex(L, C, H);
    if (seen.has(c.hex) || wcag(c.hex, surface) < 3) continue;
    seen.add(c.hex); cands.push(c);
  }
  const minAll = (a: string, b: string) => Math.min(...SIMS.map((s) => deltaE(a, b, s)));
  // hue-diversity rule: chromatic picks (C ≥ 0.05) keep ≥ 30° hue distance so legends name distinct colors
  const hd = (x: number, y: number) => { const d = Math.abs(x - y) % 360; return Math.min(d, 360 - d); };
  const clash = (p: { lch: number[] }[], c: { lch: number[] }, skip = -1) => p.some((q, k) => k !== skip && q.lch[1] >= 0.05 && c.lch[1] >= 0.05 && hd(q.lch[2], c.lch[2]) < 30);
  const fits = (c: { lch: number[] }, i: number) => !hues || (hd(c.lch[2], hues[i]) <= 15 && (hues[i] < 0 || true));
  const pick = [oklchHex(...anchor)];
  while (pick.length < 8) {
    let best = cands[0], bv = -1;
    const idx = pick.length;
    for (const c of cands) { if (clash(pick, c) || !fits(c, idx)) continue; const v = Math.min(...pick.map((p) => minAll(p.hex, c.hex))); if (v > bv) { bv = v; best = c; } }
    pick.push(best);
  }
  // local search: replace any non-anchor member if it raises the palette minimum
  const score = (p: typeof pick) => { let m = 1e9; for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) m = Math.min(m, minAll(p[i].hex, p[j].hex)); return m; };
  let cur = score(pick), improved = true;
  while (improved) {
    improved = false;
    for (let i = 1; i < pick.length; i++) for (const c of cands) {
      if (clash(pick, c, i) || !fits(c, i)) continue; const trial = pick.slice(); trial[i] = c; const s = score(trial);
      if (s > cur + 1e-6) { pick.splice(0, pick.length, ...trial); cur = s; improved = true; }
    }
  }
  return { pick, min: cur };
}

const light = solve('#fdfcfb', [0.4, 0.45, 0.5, 0.55, 0.6, 0.65], [0.5, 0.085, 208], 0.16);
const dark = solve('#1a1816', [0.62, 0.67, 0.72, 0.77, 0.82, 0.87], [0.72, 0.09, 208], 0.15, light.pick.map((p) => p.lch[2]));
for (const [name, r] of [['light', light], ['dark', dark]] as const) {
  console.log(name, 'min ΔE all pairs, all sims =', r.min.toFixed(1));
  for (const p of r.pick) console.log('  ', p.hex, JSON.stringify(p.lch));
}
