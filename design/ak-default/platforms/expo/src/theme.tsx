import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AccessibilityInfo, I18nManager, useColorScheme } from 'react-native';
import { borderWidth, borderWidthControl, colors, density, fontFamilies, fontFamiliesAr, radius, size, space, textScales, type, type Mode } from '../../../exports/expo/theme.ts';

type Family = keyof typeof fontFamilies;
/** Maps a family + weight to the name your font loader registered (e.g. expo-font with per-weight files: "IBMPlexSansArabic_600SemiBold"). */
export type FontResolver = (family: string, weight: string) => string;
const defaultFont: FontResolver = (family) => family;

/** The shape of a token group with its literal values widened, so that the values of another brand fit. */
type Widen<T> = T extends string ? string : T extends number ? number : { readonly [K in keyof T]: Widen<T[K]> };

/**
 * A brand: the token groups that differ from AK Default, in the shape of exports/expo/theme.ts. Pass a generated file of
 * exports/expo/brands/, as in `import * as brand from '…/brands/<name>'`; do not type values by hand.
 */
export type AkBrand = {
  colors?: Widen<typeof colors>; radius?: Widen<typeof radius>; space?: Widen<typeof space>; type?: Widen<typeof type>;
  fontFamilies?: Widen<typeof fontFamilies>; fontFamiliesAr?: Widen<typeof fontFamiliesAr>;
  /** The motion level of the brand, for the `motion` group of theme.ts. */
  motionLevel?: 'quiet' | 'standard';
};

export type AkTheme = {
  mode: Mode; c: Widen<(typeof colors)[Mode]>; space: Widen<typeof space>; radius: Widen<typeof radius>; size: typeof size; density: typeof density;
  borderWidth: typeof borderWidth; type: Widen<typeof type>; lang: 'ar' | 'en'; dir: 'rtl' | 'ltr'; font: FontResolver;
  fontFamilies: Widen<typeof fontFamilies>; fontFamiliesAr: Widen<typeof fontFamiliesAr>; motionLevel: 'quiet' | 'standard';
  /** The factor of the text size chosen in the app; 1 when none is. */
  textScale: number;
  /** The system asks for less motion: components then do not animate. */
  reduceMotion: boolean;
};
const Ctx = createContext<AkTheme | null>(null);

/** Border width of a control in the active mode (2 in high contrast). `theme.borderWidth.control` stays the light and dark value, with its literal type (R2-DS102A-12). */
export const controlBorderWidth = (t: AkTheme): number => borderWidthControl[t.mode];

/** A yes/no accessibility setting of the system, read once and then followed. False while unknown and on a platform that does not have it. */
function useSystemSetting(read: () => Promise<boolean>, signal: 'reduceMotionChanged' | 'darkerSystemColorsChanged' | 'highTextContrastChanged'): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let live = true;
    read().then((v) => { if (live) setOn(v); }, () => {});
    const sub = AccessibilityInfo.addEventListener(signal, setOn);
    return () => { live = false; sub.remove(); };
  }, [read, signal]);
  return on;
}
const readReduceMotion = () => AccessibilityInfo.isReduceMotionEnabled();
const readDarkerColors = () => AccessibilityInfo.isDarkerSystemColorsEnabled(); // iOS "Increase Contrast"
const readHighTextContrast = () => AccessibilityInfo.isHighTextContrastEnabled(); // Android "High contrast text"

/**
 * Mode: follows the OS appearance (light/dark) and the OS contrast setting. `highContrast` is the person's own choice in the app: as on
 * the web it can only ask for more contrast, and it also raises a `mode` that the app forced. The system setting leaves a forced `mode` alone.
 * Brand: `brand` replaces the groups that it holds. Text size: React Native already scales every Text with the OS setting; `textSize` is the
 * person's choice in the app and multiplies on top of it, as on the web. It reaches text styled with textStyle().
 * Direction: Arabic is primary. Native rows and gestures follow I18nManager, which changes only with a reload. At startup, and again when
 * the language changes (a reload runs the startup code again, so reload only when needed, and once):
 *   const rtl = lang === 'ar';
 *   if (I18nManager.isRTL === rtl) clearTried();
 *   else { I18nManager.allowRTL(rtl); I18nManager.forceRTL(rtl); if (tried() !== lang) { setTried(lang); reload(); } }
 * `tried` is one stored value of the app (for example in AsyncStorage; wait for the write before the reload). It stops a loop on a build
 * that cannot apply the direction, such as Android without supportsRtl (R2-P3-04). Components also read `dir` for writing direction
 * (round 8, D-48). Both calls are needed: with allowRTL(true) an English app stays RTL on a device set to Arabic, because React
 * Native then follows the device language whatever forceRTL(false) says (1.0.1, P3-06).
 */
export function AkThemeProvider({ children, highContrast = false, lang = 'ar', mode: forced, font = defaultFont, brand, textSize }: {
  children: ReactNode; highContrast?: boolean; lang?: 'ar' | 'en'; mode?: Mode; font?: FontResolver; brand?: AkBrand; textSize?: keyof typeof textScales;
}) {
  const scheme = useColorScheme();
  const reduceMotion = useSystemSetting(readReduceMotion, 'reduceMotionChanged');
  const darkerColors = useSystemSetting(readDarkerColors, 'darkerSystemColorsChanged');
  const highTextContrast = useSystemSetting(readHighTextContrast, 'highTextContrastChanged');
  const base: Mode = forced ?? (scheme === 'dark' ? 'dark' : 'light');
  const more = highContrast || (!forced && (darkerColors || highTextContrast));
  const mode: Mode = !more ? base : base === 'dark' || base === 'hc-dark' ? 'hc-dark' : 'hc';
  const dir: 'rtl' | 'ltr' = lang === 'ar' ? 'rtl' : 'ltr';
  if (__DEV__ && (dir === 'rtl') !== I18nManager.isRTL) console.warn(`AK Default: lang=${lang} but I18nManager.isRTL=${I18nManager.isRTL}; call I18nManager.allowRTL(${dir === 'rtl'}) and I18nManager.forceRTL(${dir === 'rtl'}), then reload the app once (see AkThemeProvider).`);
  const value = useMemo<AkTheme>(() => ({
    mode, c: (brand?.colors ?? colors)[mode], space: brand?.space ?? space, radius: brand?.radius ?? radius, size, density, borderWidth, type: brand?.type ?? type,
    fontFamilies: brand?.fontFamilies ?? fontFamilies, fontFamiliesAr: brand?.fontFamiliesAr ?? fontFamiliesAr, motionLevel: brand?.motionLevel ?? 'standard',
    textScale: textSize ? textScales[textSize] : 1, lang, dir, font, reduceMotion,
  }), [mode, lang, dir, font, brand, textSize, reduceMotion]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function useAkTheme(): AkTheme { const t = useContext(Ctx); if (!t) throw new Error('Wrap the app in <AkThemeProvider>'); return t; }

/** System type style incl. the loaded font family (Arabic faces for lang=ar; round 8, D-44). */
export const textStyle = (t: AkTheme, name: 'bodyMd' | 'bodySm' | 'label' | 'caption' | 'headingSm' | 'headingMd', weight?: '500') => {
  const s = t.type[(t.lang === 'ar' ? `${name}Ar` : name) as keyof typeof t.type];
  const fam = (t.lang === 'ar' ? t.fontFamiliesAr : t.fontFamilies)[s.fontFamily as Family];
  const w = weight ?? (s.fontWeight as '400' | '500' | '600');
  return { fontFamily: t.font(fam, w), fontSize: s.fontSize * t.textScale, lineHeight: s.lineHeight * t.textScale, fontWeight: w,
    letterSpacing: s.letterSpacing, writingDirection: t.dir } as const;
};
