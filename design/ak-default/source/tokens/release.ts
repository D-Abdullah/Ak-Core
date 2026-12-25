// AK Default — tokens: release and modes. Import tokens from ../model.ts, not from here.

// x.y.z-dev = in the making (2.0, T0.10): it is never approved, and only it may have entries in qa/known-findings.json. A release and its candidate have no suffix.
export const VERSION: string = '2.0.0-dev';
// The last release the owner approved (D-07: only the owner approves; agents never move a version into this constant without that record).
export const LAST_RELEASE = { version: '1.0.1', date: '2026-12-22', decision: 'PD-131' } as const; // its components: APPROVED_COMPONENTS in inventory.ts
// Release status of VERSION. When the owner approves it: update LAST_RELEASE (version, date, decision) and write the same approval here; the build compares them.
export const RELEASE_STATUS: string = 'IMPLEMENTED, release candidate, pending owner approval (D-07)';
export const MODES = ['light', 'dark', 'hc', 'hc-dark'] as const;
export type Mode = (typeof MODES)[number];
export const DENSITIES = ['compact', 'default', 'touch'] as const;
export type Density = (typeof DENSITIES)[number];
