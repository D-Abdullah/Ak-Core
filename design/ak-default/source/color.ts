// AK Default — color math. OKLCH → sRGB (gamut-mapped by chroma reduction), WCAG 2.x contrast,
// APCA 0.0.98G (advisory), CVD simulation (Machado 2009, severity 1.0) and OKLab ΔE.
export type LCH = [number, number, number];

const rad = (d: number) => (d * Math.PI) / 180;

export function oklchToLinear(L: number, C: number, H: number): [number, number, number] {
  const a = C * Math.cos(rad(H)), b = C * Math.sin(rad(H));
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
const inGamut = (rgb: number[], e = 1e-6) => rgb.every((c) => c >= -e && c <= 1 + e);

export function gamutMap(L: number, C: number, H: number): LCH {
  if (inGamut(oklchToLinear(L, C, H))) return [L, C, H];
  let lo = 0, hi = C;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(oklchToLinear(L, mid, H))) lo = mid; else hi = mid;
  }
  return [L, lo, H];
}
const enc = (c: number) => { c = Math.min(Math.max(c, 0), 1); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const dec = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const r4 = (x: number, d = 4) => Math.round(x * 10 ** d) / 10 ** d;

export function oklchHex(L: number, C: number, H: number): { hex: string; lch: LCH } {
  const [l, c, h] = gamutMap(L, C, H);
  const rgb = oklchToLinear(l, c, h).map((x) => Math.round(enc(x) * 255));
  return { hex: '#' + rgb.map((x) => x.toString(16).padStart(2, '0')).join(''), lch: [r4(l), r4(c), r4(h, 1)] };
}
export const hexRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export function relLum(h: string) { const [r, g, b] = hexRgb(h).map(dec); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
export function wcag(a: string, b: string) { const x = relLum(a), y = relLum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }

export function apca(txt: string, bg: string) {
  const Y = (h: string) => { const [r, g, b] = hexRgb(h); const y = 0.2126729 * r ** 2.4 + 0.7151522 * g ** 2.4 + 0.072175 * b ** 2.4; return y < 0.022 ? y + (0.022 - y) ** 1.414 : y; };
  const yt = Y(txt), yb = Y(bg);
  if (Math.abs(yb - yt) < 0.0005) return 0;
  let out: number;
  if (yb > yt) { const s = (yb ** 0.56 - yt ** 0.57) * 1.14; out = s < 0.1 ? 0 : s - 0.027; }
  else { const s = (yb ** 0.65 - yt ** 0.62) * 1.14; out = s > -0.1 ? 0 : s + 0.027; }
  return Math.round(out * 1000) / 10;
}
export function blendHex(fg: string, alpha: number, bg: string) {
  const f = hexRgb(fg), b = hexRgb(bg);
  return '#' + f.map((x, i) => Math.round((alpha * x + (1 - alpha) * b[i]) * 255).toString(16).padStart(2, '0')).join('');
}

export type Sim = 'protan' | 'deutan' | 'tritan';
const CVD: Record<Sim, number[][]> = {
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
function oklabFromLinear([r, g, b]: number[]) {
  const cb = (x: number) => Math.sign(x) * Math.abs(x) ** (1 / 3);
  const l = cb(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = cb(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = cb(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
/** Relative luminance as a simulated viewer sees it (undefined = normal vision). */
export function simLum(h: string, sim?: Sim) { const lin = hexRgb(h).map(dec), [r, g, b] = sim ? CVD[sim].map((row) => Math.min(Math.max(row[0] * lin[0] + row[1] * lin[1] + row[2] * lin[2], 0), 1)) : lin; return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
export function deltaE(h1: string, h2: string, sim?: Sim) {
  const lab = (h: string) => {
    let lin = hexRgb(h).map(dec);
    if (sim) { const M = CVD[sim]; lin = M.map((row) => Math.min(Math.max(row[0] * lin[0] + row[1] * lin[1] + row[2] * lin[2], 0), 1)); }
    return oklabFromLinear(lin);
  };
  const a = lab(h1), b = lab(h2);
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 100;
}
export const SIMS: (Sim | undefined)[] = [undefined, 'protan', 'deutan', 'tritan'];
