// AK Default — the open list of the browser gate (qa/known-findings.json): what an entry holds, and when a place is worse than its entry says.
// An entry is found by card, check, rule, first line of the finding and place. That is not enough to tell two controls with one label apart, so each place also holds how much was
// found there: the number of faults, or, where a fault is measured, one measure each, the weakest first. More faults or a weaker measure fail (review of wave 0, D1).
import type { Finding } from './gate-parts.ts';

export type Amount = number | number[];
export type Known = { card: string; check: string; rule: string; finding: string; places: Record<string, Amount>; task: string };

export const placeOf = (f: Finding) => `${f.mode}@${f.density ?? 'default'}@${f.dir ?? 'ltr'}`;
export const keyOf = (card: string, check: string, rule: string, finding: string, place: string) => [card, check, rule, finding, place].join('\0');
const keyOfFinding = (f: Finding) => keyOf(f.page, f.check, f.rule, f.detail.split('\n')[0], placeOf(f)); // the measure stands on the second line
export const byPlace = (findings: Finding[]) => { const out = new Map<string, Finding[]>(); for (const f of findings) { const k = keyOfFinding(f); out.set(k, [...(out.get(k) ?? []), f]); } return out; };
export const amountOf = (findings: Finding[]): Amount => (findings.every((f) => f.measure !== undefined) ? findings.map((f) => f.measure!).sort((a, b) => a - b) : findings.reduce((n, f) => n + (f.nodes ?? 1), 0));

const validAmount = (a: unknown) => (Array.isArray(a) ? a.length > 0 && a.every((x, i) => Number.isFinite(x) && x >= 0 && (!i || a[i - 1] <= x)) : Number.isInteger(a) && (a as number) > 0);
export const valid = (k: Known) => !!(k.card && k.check && k.rule && k.finding && /^T\d+\.\d+$/.test(k.task ?? '') && k.places && typeof k.places === 'object' && !Array.isArray(k.places) && Object.keys(k.places).length && Object.values(k.places).every(validAmount));

const count = (a: Amount) => (Array.isArray(a) ? a.length : a);
const show = (a: Amount) => (Array.isArray(a) ? `${a.length} (${a.map((x) => `${x} %`).join(', ')} of the floor)` : `${a}`);
// what is worse than the entry says, or nothing. One point of a measure is its rounding
export const worse = (now: Amount, listed: Amount): string => (count(now) > count(listed) || Array.isArray(now) !== Array.isArray(listed) || (Array.isArray(now) && Array.isArray(listed) && now.some((x, i) => x < listed[i] - 1)) ? `found ${show(now)}, the list has ${show(listed)}` : '');
export const fewer = (now: Amount | undefined, listed: Amount) => now === undefined || count(now) < count(listed);

// The entries for a list of findings, one for each card, check, rule and first line
export const entriesOf = (findings: Finding[], task: (card: string) => string): Known[] => {
  const out = new Map<string, Known>();
  for (const fs of byPlace(findings).values()) { const f = fs[0], finding = f.detail.split('\n')[0], k = keyOf(f.page, f.check, f.rule, finding, ''), e = out.get(k) ?? { card: f.page, check: f.check, rule: f.rule, finding, places: {}, task: task(f.page) }; e.places[placeOf(f)] = amountOf(fs); out.set(k, e); }
  return [...out.values()];
};
