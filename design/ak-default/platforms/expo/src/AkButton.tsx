import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { CONTROL_WEIGHT, controlBorderWidth, textStyle, useAkTheme } from './theme.tsx';

type Variant = 'primary' | 'secondary' | 'ghost' | 'destructive';
/**
 * Verb + noun label (glossary rule 1). Touch target ≥ size.controlTouch (48) in both dimensions (minHeight and minWidth). Busy keeps the label and full colour, is announced as busy
 * (not disabled) and ignores presses; when both flags are set, busy wins (1.0.1, P3-16). The spinner stands still when the system asks for less motion, and until the system has said what it asks for. Disabled uses the disabled colour roles, only while submitting or with the reason shown next to it.
 * The spinner and the padding take about 70 px beside the label, so give a button that can be busy more room than its label needs; in a very narrow one the label breaks inside words.
 */
export function AkButton({ label, onPress, variant = 'secondary', busy = false, disabled = false, accessibilityHint }: {
  label: string; onPress: () => void; variant?: Variant; busy?: boolean; disabled?: boolean; accessibilityHint?: string;
}) {
  const t = useAkTheme(); const off = disabled && !busy; const a = off ? t.c.action.disabled : t.c.action[variant];
  const bgActive = 'bgActive' in a ? a.bgActive : a.bg;
  const bgFor = (pressed: boolean) => (pressed && !busy ? bgActive : a.bg);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: off, busy }} disabled={off} onPress={busy ? undefined : onPress}
      style={({ pressed }) => ({ minHeight: t.size.controlTouch, minWidth: t.size.controlTouch, paddingHorizontal: t.density.touch.controlPaddingInline, borderRadius: t.radius.control, borderWidth: controlBorderWidth(t),
        // a variant without a border role uses its own background, so the border does not show (P3-17)
        borderColor: 'border' in a ? a.border : bgFor(pressed), backgroundColor: bgFor(pressed), alignItems: 'center', justifyContent: 'center' })}>
      {/* the label gives way and wraps; the spinner keeps its size (React Native does not shrink by default, R2-P3-07) */}
      <View style={{ flexDirection: 'row', alignItems: 'center', columnGap: t.density.touch.controlGap, maxWidth: '100%' }}>
        {!busy ? null : t.reduceMotion
          // a ring with one open side: an ActivityIndicator cannot stand still on Android, where it is hidden when it does not animate
          ? <View accessibilityElementsHidden importantForAccessibility="no" style={{ width: t.size.iconMd, height: t.size.iconMd, borderRadius: t.radius.full, borderWidth: t.borderWidth.strong, borderColor: a.text, borderTopColor: 'transparent' }} />
          : <ActivityIndicator color={a.text} accessibilityElementsHidden importantForAccessibility="no" />}
        <Text style={[textStyle(t, 'bodyMd', CONTROL_WEIGHT), { color: a.text, flexShrink: 1, textAlign: 'center' }]}>{label}</Text>
      </View>
    </Pressable>
  );
}
