// AK Default — tokens: release and modes. Import tokens from ../model.ts, not from here.

export const VERSION: string = '1.0.1';
// The last release the owner approved (D-07: only the owner approves; agents never move a version into this constant without that record).
export const LAST_RELEASE = { version: '1.0.1', date: '2026-12-22', decision: 'PD-131' } as const; // its components: APPROVED_COMPONENTS in inventory.ts
// Release status of VERSION. When the owner approves it: update LAST_RELEASE (version, date, decision) and write the same approval here; the build compares them.
export const RELEASE_STATUS: string = 'APPROVED by the owner 2026-12-22 (PD-131)';
export const MODES = ['light', 'dark', 'hc', 'hc-dark'] as const;
export type Mode = (typeof MODES)[number];
export const DENSITIES = ['compact', 'default', 'touch'] as const;
export type Density = (typeof DENSITIES)[number];
