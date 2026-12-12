import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { textStyle, useAkTheme } from './theme.tsx';

type Variant = 'primary' | 'secondary' | 'ghost' | 'destructive';
/**
 * Verb + noun label (glossary rule 1). Touch target ≥ size.controlTouch (48) in both dimensions (minHeight and minWidth). Busy keeps the label and full colour, is announced as busy
 * (not disabled) and ignores presses. Disabled uses the disabled colour roles, only while submitting or with the reason shown next to it.
 */
export function AkButton({ label, onPress, variant = 'secondary', busy = false, disabled = false, accessibilityHint }: {
  label: string; onPress: () => void; variant?: Variant; busy?: boolean; disabled?: boolean; accessibilityHint?: string;
}) {
  const t = useAkTheme(); const a = disabled ? t.c.action.disabled : t.c.action[variant];
  const border = 'border' in a ? a.border : 'transparent';
  const bgActive = 'bgActive' in a ? a.bgActive : a.bg;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled, busy }} disabled={disabled} onPress={busy ? undefined : onPress}
      style={({ pressed }) => ({ minHeight: t.size.controlTouch, minWidth: t.size.controlTouch, paddingHorizontal: t.space.s16, borderRadius: t.radius.control, borderWidth: t.borderWidth.control,
        borderColor: border, backgroundColor: pressed && !busy ? bgActive : a.bg, alignItems: 'center', justifyContent: 'center' })}>
      <View style={{ flexDirection: 'row', alignItems: 'center', columnGap: t.space.s8 }}>
        {busy ? <ActivityIndicator color={a.text} accessibilityElementsHidden importantForAccessibility="no" /> : null}
        <Text style={[textStyle(t, 'label'), { color: a.text }]}>{label}</Text>
      </View>
    </Pressable>
  );
}
