# Component inventory

Contract for Batches 1–8 (Batch 8 = state templates, Divider and Spinner). Every row has reference CSS in `exports/ak-components.css`, a preview card (Arabic RTL + English LTR, four modes where colour varies) and a guideline. **APPROVED (0.15.0)** = in the content the owner approved on 2026-12-05; the 1.0.0 release itself is pending (D-07). There are no PLANNED rows: anything not listed here is not part of the system. Angular names are the primitives to build on and are re-verified when AK1 starts; RN = Expo / React Native base. Nothing here is VERIFIED in a product yet.

| Component | Status | Platforms | ARIA pattern | Angular | React Native |
| --- | --- | --- | --- | --- | --- |
| Button | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web · APP · Admin | button | native <button> + CDK a11y | Pressable |
| IconButton | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web · APP · Admin | button (aria-label), toggle (aria-pressed) | native <button> | Pressable + accessibilityLabel |
| Link | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web · Admin | link | RouterLink | Link (expo-router) |
| Icons | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | presentational (aria-hidden) | standalone component, inline SVG | react-native-svg |
| FormField | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | label + aria-describedby | ControlValueAccessor host | View + Text |
| TextField | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | textbox | native <input> + CDK text-field | TextInput |
| Textarea | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | textbox (multiline) | native <textarea> + cdkTextareaAutosize | TextInput multiline |
| Select | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | native select / listbox | native <select>; base-select when Baseline | platform picker |
| Combobox | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web · Admin · APP | combobox + listbox | @angular/aria combobox + listbox, CDK overlay | TextInput + FlatList sheet |
| Checkbox | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | checkbox (tri-state) | native <input type=checkbox> | Pressable role=checkbox |
| Radio | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | radiogroup + radio | native radios in <fieldset> | Pressable role=radio |
| Switch | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | switch | native <button role=switch> | Switch |
| Dialog | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web · Admin · APP | dialog / alertdialog | CDK Dialog (focus trap, return) | Modal |
| Toast | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | status (polite) / alert | CDK LiveAnnouncer + overlay | Animated view + AccessibilityInfo.announce |
| Tooltip | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web · Admin | tooltip | popover + anchor positioning; CDK overlay fallback | n/a (long-press hint) |
| Tabs | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | tablist / tab / tabpanel | @angular/aria tabs | top tabs (material-top-tabs) or segmented |
| Badge | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | none (text) | standalone component | View + Text |
| StatusTag | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | none (text + icon) | standalone component | View + Text |
| Table | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web · Admin | table (static) / grid (interactive, Batch 3) | CDK table | FlatList rows |
| ButtonGroup | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web · Admin | group / toolbar | @angular/aria toolbar | View |
| SplitButton | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web · Admin | button + menu | @angular/aria menu | ActionSheet |
| FAB | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | APP | button | — | Pressable |
| Password | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | textbox + toggle button | native input | TextInput secureTextEntry |
| NumberStepper | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | spinbutton | native input type=number | TextInput + buttons |
| PhoneInput | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | combobox + textbox (LTR digits) | @angular/aria combobox | TextInput |
| OtpInput | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | group of textboxes, autocomplete=one-time-code | native inputs | TextInput (textContentType oneTimeCode) |
| MultiSelect | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web · Admin | combobox + listbox (multi) | @angular/aria listbox | sheet with checkboxes |
| Slider | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | slider | native range | @react-native-community/slider |
| DatePicker | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | dialog + grid | @angular/aria grid + CDK overlay | platform date picker |
| DateRangePicker | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web · Admin | dialog + grid | @angular/aria grid | platform picker ×2 |
| TimePicker | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | listbox / spinbutton | @angular/aria listbox | platform picker |
| FileUpload | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | button + list + progressbar | native input type=file, CDK drag-drop | expo-document-picker |
| SearchField | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | searchbox | native input type=search | TextInput |
| TopNav | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web | navigation + disclosure (mega-menu) | disclosure buttons + CDK a11y (no menu roles, DS-30) | — |
| MobileDrawer | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web | dialog (modal navigation) | CDK Dialog | — |
| Sidebar | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Admin | navigation + tree | @angular/aria tree | drawer navigator |
| Breadcrumbs | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web · Admin | navigation + aria-current | RouterLink | — |
| SegmentedControl | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | radiogroup | native radios | SegmentedControl |
| Pagination | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web · Admin | navigation | native buttons | — |
| Stepper | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | list + aria-current=step | CDK stepper | View |
| TabBar | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | APP | navigation + aria-current="page" (web, DS-45) | — | expo-router Tabs |
| CommandPalette | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Admin | dialog + combobox + listbox | @angular/aria combobox, CDK Dialog | — |
| Footer | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web | contentinfo | native | — |
| Card | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | article / group | native | View |
| List | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | list / listbox | @angular/aria listbox (interactive) | FlatList |
| DataGrid | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Admin | grid | @angular/aria grid + CDK table, virtual scroll | — |
| BulkActionsBar | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Admin | toolbar + status | @angular/aria toolbar | — |
| Filters | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web · Admin | group of form controls | forms | sheet |
| DescriptionList | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | dl | native | View |
| Avatar | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | img (alt) / none | native | Image |
| Popover | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web · Admin | dialog (non-modal) | popover + anchor positioning; CDK overlay | sheet |
| Timeline | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | list | native | FlatList |
| Accordion | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | disclosure / accordion | @angular/aria accordion | Pressable + Collapsible |
| TreeView | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Admin | tree | @angular/aria tree | — |
| KpiStat | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web · Admin | group (text) | native | View |
| ChartKit | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web · Admin | img + table alternative | SVG + data table | react-native-svg |
| PriceDisplay | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | text (Intl) | pipe | Text |
| Rating | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | radiogroup (input) / img (display) | native radios | Pressable |
| CodeBlock | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web · Admin | code region | native <pre> | Text mono |
| Kbd | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web · Admin | kbd | native | — |
| Divider | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | separator | native <hr> | View |
| Alert | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | status / alert | native + LiveAnnouncer | View |
| InlineMessage | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | status | native | View |
| Drawer | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web · Admin | dialog / complementary | CDK Dialog (side) | — |
| BottomSheet | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | APP | dialog | — | @gorhom/bottom-sheet or Modal |
| ActionSheet | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | APP | menu | — | ActionSheetIOS / sheet |
| Progress | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | progressbar | native <progress> | View |
| Skeleton | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | aria-busy on region | native | View |
| Spinner | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | aria-busy on owner | native | ActivityIndicator |
| ReskinDemo | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | — (demonstration) | — | — |
| EmptyState | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | status region | native | View |
| ErrorState | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | alert region | native | View |
| OfflineBanner | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | status | native + navigator.onLine | NetInfo |
| PermissionDenied | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | main content | route | screen |
| ConsentBanner | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web | region + dialog (settings) | CDK Dialog | — |
| AssistantChat | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web · APP · Admin | log + form | CDK a11y LiveAnnouncer | FlatList (inverted) |
| Hero | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web | banner/region | native | — |
| SectionHeader | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web | heading | native | — |
| FeatureGrid | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web | list | native | — |
| LogoStrip | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web | list of img | native | — |
| Testimonial | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web | figure + blockquote | native | — |
| PricingTable | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web | table / list | native | — |
| Faq | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web | accordion | @angular/aria accordion | — |
| CtaBand | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web | region | native | — |
| NewsletterSignup | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web | form | forms | — |
| ContactForm | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web | form | forms | — |
| Gallery | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web | carousel (APG) / grid | native + CDK a11y | — |
| VideoShell | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web | region + native controls | native <video> | expo-video |
| MapCard | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web · APP | region + link | native | react-native-maps |
| SafeAreaScaffold | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | APP | — | — | SafeAreaView |
| LargeTitleHeader | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | APP | heading | — | Stack header (large title) |
| PullToRefresh | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | APP | status | — | RefreshControl |
| SwipeActions | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | APP | buttons revealed (+ visible alternative) | — | react-native-gesture-handler Swipeable |
| PermissionPriming | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | APP | dialog / screen | — | screen + expo permissions |
| InAppNotification | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | APP | status | — | Animated view |
| DataGridAdvanced | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Admin | grid (arrow keys) + rowgroup | CDK table + roving cell focus | — |
| LocaleReference | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | all | table | Intl pipes (DatePipe, CurrencyPipe with locale) | Intl (Hermes) |
| TemplateWebHome | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateDetail | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web | main + complementary | route + standalone components | — |
| TemplateFlow | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web · APP | form + list (steps) | route + reactive forms | stack screens |
| TemplateAdminList | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Admin | navigation + main | route + CDK table | — |
| TemplateAdminDetail | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Admin | navigation + main + complementary | route | — |
| TemplateAppHome | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | APP | screen | — | expo-router screen |
| TemplateAdminDetailStates | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Admin | region per state; status/alert live regions | state templates | — |
| TemplateAdminStates | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Admin | region per state; status/alert live regions | state templates | — |
| TemplateFlowStates | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | Web | alert / status; error summary links to fields | state templates | — |
| TemplateAppStates | APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07) | APP | status live region | — | expo-router screen states |
| TemplateDocument | IMPLEMENTED (1.0.0), pending owner approval (D-07) | Web | main + region per table (caption, row/column headers) | route + standalone components | — |

## State attributes (DS-26, DS-27)

Native ARIA carries state: `aria-pressed`, `aria-selected`, `aria-checked`, `aria-busy`, `aria-disabled`, `aria-invalid`, `aria-expanded`, `aria-sort`. Visual-only variants use `data-variant`, `data-size`, `data-tone`. `data-ak-state="hover|active|focus"` forces a state for previews and visual tests only. Disabled controls stay focusable with `aria-disabled` and a visible reason.

## Container states

Every container (page, table, list, form, dialog) defines **loading** (skeleton in the final shape, `aria-busy`), **empty** (what is missing + one way forward), **ready**, **error** (reason in the user's words + a way out, input kept) and **warning** where there is risk.
