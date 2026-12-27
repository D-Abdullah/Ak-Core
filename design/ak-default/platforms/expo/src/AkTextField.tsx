import { useEffect, useState } from 'react';
import { AccessibilityInfo, Text, TextInput, View, type KeyboardTypeOptions, type TextInputProps } from 'react-native';
import { controlBorderWidth, textStyle, useAkTheme } from './theme.tsx';

/** Visible label (never placeholder-only), hint, and an error that says how to fix it. Validate on blur and on submit. `optional` adds "(optional)" to the label and the name. Say in `hint` why a field is disabled or read-only. */
export function AkTextField({ label, value, onChangeText, hint, error, keyboardType, autoComplete, ltr = false, onBlur, optional = false, optionalText, disabled = false, readOnly = false }: {
  label: string; value: string; onChangeText: (v: string) => void; hint?: string; error?: string;
  keyboardType?: KeyboardTypeOptions; autoComplete?: TextInputProps['autoComplete']; ltr?: boolean; onBlur?: () => void;
  optional?: boolean; optionalText?: string; disabled?: boolean; readOnly?: boolean;
}) {
  const t = useAkTheme(); const [focused, setFocused] = useState(false);
  const marker = optional ? optionalText ?? (t.lang === 'ar' ? '(اختياري)' : '(optional)') : '';
  const name = marker ? `${label} ${marker}` : label;
  useEffect(() => { if (error) AccessibilityInfo.announceForAccessibility(`${name}: ${error}`); }, [error, name]); // iOS has no live regions
  const off = t.c.action.disabled;
  const borderColor = disabled ? off.border : error ? t.c.feedback.danger.border : focused ? t.c.border.focus : t.c.border.strong;
  return (
    <View style={{ rowGap: t.space.s4 }}>
      <Text style={[textStyle(t, 'label'), { color: t.c.text.primary }]}>{label}{marker ? <Text style={{ color: t.c.text.muted }}> {marker}</Text> : null}</Text>
      <TextInput readOnly={disabled || readOnly} accessibilityState={{ disabled }} value={value} onChangeText={onChangeText} keyboardType={keyboardType} autoComplete={autoComplete}
        // React Native has no invalid state: the error goes into the name so it is read first, and is announced when it appears (round 8, D-47)
        accessibilityLabel={error ? `${name}, ${error}` : name} accessibilityHint={hint}
        onFocus={() => setFocused(true)} onBlur={() => { setFocused(false); onBlur?.(); }}
        // the focus ring is outside the border, as on the web: the border colour alone does not show the focus next to an error or in high contrast (R3 P3-07)
        style={[textStyle(t, 'bodyMd'), { outlineWidth: focused ? t.borderWidth.focus : 0, outlineOffset: t.space.s2, outlineColor: t.c.focus.ring, minHeight: t.size.controlTouch, minWidth: t.size.controlTouch, paddingHorizontal: t.space.s12, borderWidth: focused || error ? t.borderWidth.strong : controlBorderWidth(t), borderColor,
          borderRadius: t.radius.control, color: disabled ? off.text : t.c.text.primary, backgroundColor: disabled ? off.bg : readOnly ? t.c.bg.surfaceSunken : t.c.bg.surface, writingDirection: ltr ? 'ltr' : t.dir, textAlign: ltr && t.dir === 'rtl' ? 'right' : 'auto' }]} />
      {hint ? <Text style={[textStyle(t, 'caption'), { color: t.c.text.muted }]}>{hint}</Text> : null}
      {error ? <Text style={[textStyle(t, 'caption'), { color: t.c.feedback.danger.text }]}>{error}</Text> : null}
    </View>
  );
}
