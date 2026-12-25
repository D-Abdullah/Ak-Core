// AK Default — tokens: brand layer and demo brand. Import tokens from ../model.ts, not from here.

// ───────────────────────────────────────────── BRAND LAYER (the only values a product replaces)
export const BRAND = {
  accentHue: 208, accentChroma: 0.085,        // brand.accent — deep ink-teal
  signatureHue: 82, signatureChroma: 0.085,   // brand.signature — champagne / brass (≤ 3% of a screen)
  neutralHue: 70, neutralChroma: 0.010,       // brand.neutral.temperature — warm graphite
};
export type Brand = typeof BRAND;

// Re-skin demo brand (Batch 1 proof that components never change): deep aubergine accent, dusty-rose signature,
// cool neutral, "soft" radius personality. Brand-layer values only.
export const DEMO_BRAND: Brand = { accentHue: 335, accentChroma: 0.1, signatureHue: 38, signatureChroma: 0.075, neutralHue: 285, neutralChroma: 0.009 };
export const DEMO_RADIUS = { 'radius-control': '8px', 'radius-card': '12px', 'radius-dialog': '20px' };
