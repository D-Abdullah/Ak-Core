// AK Default — the single source of truth for every token (TypeScript, Node ≥ 22.18 runs it directly).
// Generated from here: tokens.json, tokens.css, components/bundle.css, exports/**, foundations/*.md tables.
// This file is the index: the values are in tokens/*.ts, the names planned for 2.0 in tokens/CONTRACT.md. Import tokens from here only: chart.ts adds its colours to PRIMS and SEM when it is loaded.
export { VERSION, LAST_RELEASE, RELEASE_STATUS, MODES, type Mode, DENSITIES, type Density } from './tokens/release.ts';
export { BRAND, type Brand, DEMO_BRAND, DEMO_RADIUS } from './tokens/theme.ts';
export { type Prim, buildRamps, PRIMS, ALPHA, inkOf, SHADOW_INK_LIGHT, scrimLight, type Sem, SEM, COMP } from './tokens/color.ts';
export { CHART, VIZ } from './tokens/chart.ts';
export { SPACE_SCALE, SPACE_SEM, type Row, RADIUS, type ShadowRow, buildShadows, SHADOW, SIZE, BORDER, OPACITY, BLUR, ZINDEX, LAYOUT, SECTION_SPACE, DENSITY } from './tokens/space.ts';
export { TEXT, FAMILIES_CSS, DISPLAY_STACKS, type TypeRow, TYPE, clamp, FONT_SETS, SIZE_ADJUST, FALLBACKS } from './tokens/type.ts';
export { DURATION, DISTANCE, EASING, SPRINGS, MOTION_LEVELS, type MotionLevel, MOTION, motionValue, REDUCED, type SignatureMoment, SIGNATURE_MOMENTS } from './tokens/motion.ts';
