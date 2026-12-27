import { Pressable, Switch, Text, View } from 'react-native';
import { textStyle, useAkTheme } from './theme.tsx';

/** Switch: takes effect immediately; label says what happens, hint says where. The whole row is the target. Disabled uses the disabled colour roles; the thumb position shows the value, and in light and dark the track colour too (R3-PLAT-N1). */
export function AkSwitch({ label, hint, value, onValueChange, disabled = false }: { label: string; hint?: string; value: boolean; onValueChange: (v: boolean) => void; disabled?: boolean }) {
  const t = useAkTheme(); const off = t.c.action.disabled;
  return (
    <Pressable accessibilityRole="switch" accessibilityLabel={label} accessibilityHint={hint} accessibilityState={{ checked: value, disabled }}
      disabled={disabled} onPress={() => onValueChange(!value)} style={{ minHeight: t.size.controlTouch, minWidth: t.size.controlTouch, flexDirection: 'row', alignItems: 'center', columnGap: t.space.s12 }}>
      {/* One interactive control (D-10 round-3 review fixes, Codex P3-01): the native Switch only draws the state; pointerEvents none keeps it from taking
          the touch, so one tap calls onValueChange once, through the row's onPress */}
      <View style={{ pointerEvents: 'none' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Switch value={value} disabled={disabled} trackColor={disabled ? { true: off.text, false: off.border } : { true: t.c.action.primary.bg, false: t.c.border.strong }} thumbColor={disabled ? off.bg : t.c.bg.surface} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[textStyle(t, 'bodyMd'), { color: disabled ? t.c.text.disabled : t.c.text.primary }]}>{label}</Text>
        {hint ? <Text style={[textStyle(t, 'caption'), { color: t.c.text.muted }]}>{hint}</Text> : null}
      </View>
    </Pressable>
  );
}

/** Checkbox: choices applied on submit. Mark drawn with borders in its own LTR box: React Native swaps left and right in an RTL layout, and a check mark never mirrors (R2-P3-03). Disabled uses the disabled colour roles, as on the web; the mark still shows the value (R3 P3-06). `checked="mixed"` is the select-all state; a press on it asks for checked. */
export function AkCheckbox({ label, hint, checked, onChange, disabled = false }: { label: string; hint?: string; checked: boolean | 'mixed'; onChange: (v: boolean) => void; disabled?: boolean }) {
  const t = useAkTheme(); const off = t.c.action.disabled; const on = t.c.action.primary.bg;
  return (
    <Pressable accessibilityRole="checkbox" accessibilityLabel={label} accessibilityHint={hint} accessibilityState={{ checked, disabled }} disabled={disabled}
      onPress={() => onChange(checked !== true)} style={{ minHeight: t.size.controlTouch, minWidth: t.size.controlTouch, flexDirection: 'row', alignItems: 'center', columnGap: t.space.s12 }}>
      <View style={{ width: t.size.mark, height: t.size.mark, borderRadius: t.radius.xs, borderWidth: t.borderWidth.strong, borderColor: disabled ? off.border : checked ? on : t.c.border.strong, backgroundColor: disabled ? off.bg : checked ? on : t.c.bg.surface, alignItems: 'center', justifyContent: 'center' }}>
        {checked === 'mixed' ? <View style={{ width: t.space.s8, height: t.borderWidth.strong, backgroundColor: disabled ? off.text : t.c.text.onAccent }} /> : checked ? <View style={{ direction: 'ltr', width: t.space.s8 + t.space.s2, height: t.space.s4 + t.borderWidth.hairline, borderLeftWidth: t.borderWidth.strong, borderBottomWidth: t.borderWidth.strong, borderColor: disabled ? off.text : t.c.text.onAccent, transform: [{ rotate: '-45deg' }] }} /> : null}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[textStyle(t, 'bodyMd'), { color: disabled ? t.c.text.disabled : t.c.text.primary }]}>{label}</Text>
        {hint ? <Text style={[textStyle(t, 'caption'), { color: t.c.text.muted }]}>{hint}</Text> : null}
      </View>
    </Pressable>
  );
}
