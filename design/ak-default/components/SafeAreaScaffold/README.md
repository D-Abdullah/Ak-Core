APP screen skeleton: safe areas for status bar and home indicator, header, scrolling body, optional tab bar. One AK identity on iOS and Android with platform conventions kept.

- **Use it for:** Every APP screen.
- **Don't use it for:** Web pages.
- **Platforms:** APP · **ARIA pattern:** — · **Angular:** — · **React Native:** SafeAreaView

**Variants**

| Variant | Use when |
| --- | --- |
| with tab bar | Top-level screens. |
| without | Pushed detail screens. |
| low screen (web, under 480 px high) | The whole screen scrolls, header and tab bar with it. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| SafeAreaView / useSafeAreaInsets | RN |  |
| env(safe-area-inset-*) | web reference |  |

**States**

| State | Behaviour |
| --- | --- |
| keyboard open | KeyboardAvoidingView keeps the focused field and primary action visible. |

**Accessibility** — Role: main + navigation Keyboard: Hardware keyboard and switch control follow visual order. Screen reader: Screen title announced on navigation.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Touch density: every standalone control is at least 48 px.  
**Don't:** Content under the status bar or home indicator.

**Tokens used** (from `exports/ak-components.css`): `--color-bg-canvas`, `--color-text-primary`, `--font-text`, `--space-8`, `--space-inset-md`, `--space-stack-md`
