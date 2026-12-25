// AK Default — the shape of an inventory row; the columns are explained in ../inventory.ts.
export type Inv = { name: string; batch: number; platforms: string; aria: string; angular: string; rn: string };
export const I = (name: string, batch: number, platforms: string, aria: string, angular: string, rn: string): Inv => ({ name, batch, platforms, aria, angular, rn });
