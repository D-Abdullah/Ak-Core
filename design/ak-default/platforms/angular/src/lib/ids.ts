let seq = 0;
/** Stable, unique ids for label/description wiring (aria-describedby, label[for]). */
export const akId = (prefix: string): string => `ak-${prefix}-${++seq}`;
