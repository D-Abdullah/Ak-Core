import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { I18nManager, useColorScheme } from 'react-native';
import { borderWidth, borderWidthControl, colors, fontFamilies, fontFamiliesAr, radius, size, space, type, type Mode } from '../../../exports/expo/theme.ts';

type Family = keyof typeof fontFamilies;
/** Maps a family + weight to the name your font loader registered (e.g. expo-font with per-weight files: "IBMPlexSansArabic_600SemiBold"). */
export type FontResolver = (family: string, weight: string) => string;
const defaultFont: FontResolver = (family) => family;

export type AkTheme = {
  mode: Mode; c: (typeof colors)[Mode]; space: typeof space; radius: typeof radius; size: typeof size; borderWidth: typeof borderWidth; type: typeof type;
  lang: 'ar' | 'en'; dir: 'rtl' | 'ltr'; font: FontResolver;
};
const Ctx = createContext<AkTheme | null>(null);

/** Border width of a control in the active mode (2 in high contrast). `theme.borderWidth.control` stays the light and dark value, with its literal type (R2-DS102A-12). */
export const controlBorderWidth = (t: AkTheme): number => borderWidthControl[t.mode];

/**
 * Mode: follows the OS appearance (light/dark). High contrast is opt-in from app settings (`highContrast`): React Native exposes no
 * cross-platform "increase contrast" signal (Android's AccessibilityInfo.isHighTextContrastEnabled can feed it).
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
export function AkThemeProvider({ children, highContrast = false, lang = 'ar', mode: forced, font = defaultFont }: {
  children: ReactNode; highContrast?: boolean; lang?: 'ar' | 'en'; mode?: Mode; font?: FontResolver;
}) {
  const scheme = useColorScheme();
  const mode: Mode = forced ?? (scheme === 'dark' ? (highContrast ? 'hc-dark' : 'dark') : highContrast ? 'hc' : 'light');
  const dir: 'rtl' | 'ltr' = lang === 'ar' ? 'rtl' : 'ltr';
  if (__DEV__ && (dir === 'rtl') !== I18nManager.isRTL) console.warn(`AK Default: lang=${lang} but I18nManager.isRTL=${I18nManager.isRTL}; call I18nManager.allowRTL(${dir === 'rtl'}) and I18nManager.forceRTL(${dir === 'rtl'}), then reload the app once (see AkThemeProvider).`);
  const value = useMemo<AkTheme>(() => ({ mode, c: colors[mode], space, radius, size, borderWidth, type, lang, dir, font }), [mode, lang, dir, font]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function useAkTheme(): AkTheme { const t = useContext(Ctx); if (!t) throw new Error('Wrap the app in <AkThemeProvider>'); return t; }

/** System type style incl. the loaded font family (Arabic faces for lang=ar; round 8, D-44). */
export const textStyle = (t: AkTheme, name: 'bodyMd' | 'bodySm' | 'label' | 'caption' | 'headingSm' | 'headingMd') => {
  const s = t.type[(t.lang === 'ar' ? `${name}Ar` : name) as keyof typeof t.type];
  const fam = (t.lang === 'ar' ? fontFamiliesAr : fontFamilies)[s.fontFamily as Family];
  return { fontFamily: t.font(fam, s.fontWeight), fontSize: s.fontSize, lineHeight: s.lineHeight, fontWeight: s.fontWeight as '400' | '500' | '600',
    letterSpacing: s.letterSpacing, writingDirection: t.dir } as const;
};
