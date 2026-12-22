// Type compatibility of AkTheme with 1.0.0 (R2-DS102A-12). `kit` is the theme.tsx under test, `tokens` its exports/expo/theme.ts.
import type { AkTheme } from 'kit';
import { borderWidth } from 'tokens';
declare const theme: AkTheme;
export const strong: typeof borderWidth.strong = theme.borderWidth.strong;
export const focus: typeof borderWidth.focus = theme.borderWidth.focus;
export const control: typeof borderWidth.control = theme.borderWidth.control;
export const all: typeof borderWidth = theme.borderWidth;
// a theme made by hand with the fields of 1.0.0 is still an AkTheme
type Theme100 = Pick<AkTheme, 'mode' | 'c' | 'space' | 'radius' | 'size' | 'borderWidth' | 'type' | 'lang' | 'dir' | 'font'>;
export const made = (t: Theme100): AkTheme => t;
