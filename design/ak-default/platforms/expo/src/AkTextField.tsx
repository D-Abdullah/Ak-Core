import { useEffect, useState } from 'react';
import { AccessibilityInfo, Text, TextInput, View, type KeyboardTypeOptions, type TextInputProps } from 'react-native';
import { controlBorderWidth, textStyle, useAkTheme } from './theme.tsx';

/** Visible label (never placeholder-only), hint, and an error that says how to fix it. Validate on blur and on submit. */
export function AkTextField({ label, value, onChangeText, hint, error, keyboardType, autoComplete, ltr = false, onBlur }: {
  label: string; value: string; onChangeText: (v: string) => void; hint?: string; error?: string;
  keyboardType?: KeyboardTypeOptions; autoComplete?: TextInputProps['autoComplete']; ltr?: boolean; onBlur?: () => void;
}) {
  const t = useAkTheme(); const [focused, setFocused] = useState(false);
  useEffect(() => { if (error) AccessibilityInfo.announceForAccessibility(`${label}: ${error}`); }, [error, label]); // iOS has no live regions
  const borderColor = error ? t.c.feedback.danger.border : focused ? t.c.border.focus : t.c.border.strong;
  return (
    <View style={{ rowGap: t.space.s4 }}>
      <Text style={[textStyle(t, 'label'), { color: t.c.text.primary }]}>{label}</Text>
      <TextInput value={value} onChangeText={onChangeText} keyboardType={keyboardType} autoComplete={autoComplete}
        // React Native has no invalid state: the error goes into the name so it is read first, and is announced when it appears (round 8, D-47)
        accessibilityLabel={error ? `${label}, ${error}` : label} accessibilityHint={hint}
        onFocus={() => setFocused(true)} onBlur={() => { setFocused(false); onBlur?.(); }}
        style={[textStyle(t, 'bodyMd'), { minHeight: t.size.controlTouch, minWidth: t.size.controlTouch, paddingHorizontal: t.space.s12, borderWidth: focused || error ? t.borderWidth.strong : controlBorderWidth(t), borderColor,
          borderRadius: t.radius.control, color: t.c.text.primary, backgroundColor: t.c.bg.surface, writingDirection: ltr ? 'ltr' : t.dir, textAlign: ltr && t.dir === 'rtl' ? 'right' : 'auto' }]} />
      {hint ? <Text style={[textStyle(t, 'caption'), { color: t.c.text.secondary }]}>{hint}</Text> : null}
      {error ? <Text style={[textStyle(t, 'caption'), { color: t.c.feedback.danger.text }]}>{error}</Text> : null}
    </View>
  );
}
