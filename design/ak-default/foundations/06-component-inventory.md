# Component inventory

Contract for Batches 1–8 (Batch 8 = state templates). **IMPLEMENTED** = reference CSS in `exports/ak-components.css`, a preview card (Arabic RTL + English LTR, four modes where colour varies) and a guideline. Angular names are the primitives to build on and are re-verified when AK1 starts; RN = Expo / React Native base. Nothing here is VERIFIED in a product yet.

| Component | Status | Platforms | ARIA pattern | Angular | React Native |
| --- | --- | --- | --- | --- | --- |
| Button | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web · APP · Admin | button | native <button> + CDK a11y | Pressable |
| IconButton | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web · APP · Admin | button (aria-label), toggle (aria-pressed) | native <button> | Pressable + accessibilityLabel |
| Link | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web · Admin | link | RouterLink | Link (expo-router) |
| Icons | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | presentational (aria-hidden) | standalone component, inline SVG | react-native-svg |
| FormField | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | label + aria-describedby | ControlValueAccessor host | View + Text |
| TextField | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | textbox | native <input> + CDK text-field | TextInput |
| Textarea | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | textbox (multiline) | native <textarea> + cdkTextareaAutosize | TextInput multiline |
| Select | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | native select / listbox | native <select>; base-select when Baseline | platform picker |
| Combobox | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web · Admin · APP | combobox + listbox | @angular/aria combobox + listbox, CDK overlay | TextInput + FlatList sheet |
| Checkbox | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | checkbox (tri-state) | native <input type=checkbox> | Pressable role=checkbox |
| Radio | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | radiogroup + radio | native radios in <fieldset> | Pressable role=radio |
| Switch | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | switch | native <button role=switch> | Switch |
| Dialog | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web · Admin · APP | dialog / alertdialog | CDK Dialog (focus trap, return) | Modal |
| Toast | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | status (polite) / alert | CDK LiveAnnouncer + overlay | Animated view + AccessibilityInfo.announce |
| Tooltip | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web · Admin | tooltip | popover + anchor positioning; CDK overlay fallback | n/a (long-press hint) |
| Tabs | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | tablist / tab / tabpanel | @angular/aria tabs | top tabs (material-top-tabs) or segmented |
| Badge | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | none (text) | standalone component | View + Text |
| StatusTag | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | none (text + icon) | standalone component | View + Text |
| Table | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web · Admin | table (static) / grid (interactive, Batch 3) | CDK table | FlatList rows |
| ButtonGroup | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web · Admin | group / toolbar | @angular/aria toolbar | View |
| SplitButton | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web · Admin | button + menu | @angular/aria menu | ActionSheet |
| FAB | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | APP | button | — | Pressable |
| Password | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | textbox + toggle button | native input | TextInput secureTextEntry |
| NumberStepper | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | spinbutton | native input type=number | TextInput + buttons |
| PhoneInput | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | combobox + textbox (LTR digits) | @angular/aria combobox | TextInput |
| OtpInput | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | group of textboxes, autocomplete=one-time-code | native inputs | TextInput (textContentType oneTimeCode) |
| MultiSelect | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web · Admin | combobox + listbox (multi) | @angular/aria listbox | sheet with checkboxes |
| Slider | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | slider | native range | @react-native-community/slider |
| DatePicker | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | dialog + grid | @angular/aria grid + CDK overlay | platform date picker |
| DateRangePicker | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web · Admin | dialog + grid | @angular/aria grid | platform picker ×2 |
| TimePicker | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | listbox / spinbutton | @angular/aria listbox | platform picker |
| FileUpload | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | button + list + progressbar | native input type=file, CDK drag-drop | expo-document-picker |
| SearchField | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | searchbox | native input type=search | TextInput |
| TopNav | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web | navigation + disclosure (mega-menu) | disclosure buttons + CDK a11y (no menu roles, DS-30) | — |
| MobileDrawer | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web | dialog (modal navigation) | CDK Dialog | — |
| Sidebar | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Admin | navigation + tree | @angular/aria tree | drawer navigator |
| Breadcrumbs | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web · Admin | navigation + aria-current | RouterLink | — |
| SegmentedControl | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | radiogroup | native radios | SegmentedControl |
| Pagination | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web · Admin | navigation | native buttons | — |
| Stepper | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | list + aria-current=step | CDK stepper | View |
| TabBar | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | APP | navigation + aria-current="page" (web, DS-45) | — | expo-router Tabs |
| CommandPalette | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Admin | dialog + combobox + listbox | @angular/aria combobox, CDK Dialog | — |
| Footer | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web | contentinfo | native | — |
| Card | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | article / group | native | View |
| List | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | list / listbox | @angular/aria listbox (interactive) | FlatList |
| DataGrid | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Admin | grid | @angular/aria grid + CDK table, virtual scroll | — |
| BulkActionsBar | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Admin | toolbar + status | @angular/aria toolbar | — |
| Filters | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web · Admin | group of form controls | forms | sheet |
| DescriptionList | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | dl | native | View |
| Avatar | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | img (alt) / none | native | Image |
| Popover | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web · Admin | dialog (non-modal) | popover + anchor positioning; CDK overlay | sheet |
| Timeline | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | list | native | FlatList |
| Accordion | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | disclosure / accordion | @angular/aria accordion | Pressable + Collapsible |
| TreeView | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Admin | tree | @angular/aria tree | — |
| KpiStat | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web · Admin | group (text) | native | View |
| ChartKit | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web · Admin | img + table alternative | SVG + data table | react-native-svg |
| PriceDisplay | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | text (Intl) | pipe | Text |
| Rating | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | radiogroup (input) / img (display) | native radios | Pressable |
| CodeBlock | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web · Admin | code region | native <pre> | Text mono |
| Kbd | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web · Admin | kbd | native | — |
| Divider | IMPLEMENTED (1.4.0), approval pending | all | separator | native <hr> | View |
| Alert | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | status / alert | native + LiveAnnouncer | View |
| InlineMessage | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | status | native | View |
| Drawer | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web · Admin | dialog / complementary | CDK Dialog (side) | — |
| BottomSheet | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | APP | dialog | — | @gorhom/bottom-sheet or Modal |
| ActionSheet | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | APP | menu | — | ActionSheetIOS / sheet |
| Progress | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | progressbar | native <progress> | View |
| Skeleton | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | aria-busy on region | native | View |
| Spinner | IMPLEMENTED (1.4.0), approval pending | all | aria-busy on owner | native | ActivityIndicator |
| ReskinDemo | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | — (demonstration) | — | — |
| EmptyState | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | status region | native | View |
| ErrorState | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | alert region | native | View |
| OfflineBanner | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | status | native + navigator.onLine | NetInfo |
| PermissionDenied | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | main content | route | screen |
| ConsentBanner | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web | region + dialog (settings) | CDK Dialog | — |
| AssistantChat | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web · APP · Admin | log + form | CDK a11y LiveAnnouncer | FlatList (inverted) |
| Hero | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web | banner/region | native | — |
| SectionHeader | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web | heading | native | — |
| FeatureGrid | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web | list | native | — |
| LogoStrip | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web | list of img | native | — |
| Testimonial | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web | figure + blockquote | native | — |
| PricingTable | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web | table / list | native | — |
| Faq | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web | accordion | @angular/aria accordion | — |
| CtaBand | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web | region | native | — |
| NewsletterSignup | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web | form | forms | — |
| ContactForm | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web | form | forms | — |
| Gallery | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web | carousel (APG) / grid | native + CDK a11y | — |
| VideoShell | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web | region + native controls | native <video> | expo-video |
| MapCard | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web · APP | region + link | native | react-native-maps |
| SafeAreaScaffold | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | APP | — | — | SafeAreaView |
| LargeTitleHeader | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | APP | heading | — | Stack header (large title) |
| PullToRefresh | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | APP | status | — | RefreshControl |
| SwipeActions | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | APP | buttons revealed (+ visible alternative) | — | react-native-gesture-handler Swipeable |
| PermissionPriming | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | APP | dialog / screen | — | screen + expo permissions |
| InAppNotification | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | APP | status | — | Animated view |
| DataGridAdvanced | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Admin | grid (arrow keys) + rowgroup | CDK table + roving cell focus | — |
| LocaleReference | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | all | table | Intl pipes (DatePipe, CurrencyPipe with locale) | Intl (Hermes) |
| TemplateWebHome | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateVenueDetail | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web | main + complementary | route + standalone components | — |
| TemplateBookingFlow | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Web · APP | form + list (steps) | route + reactive forms | stack screens |
| TemplateAdminList | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Admin | navigation + main | route + CDK table | — |
| TemplateAdminDetail | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | Admin | navigation + main + complementary | route | — |
| TemplateAppHome | APPROVED (1.0.0); release 1.4.0 pending owner re-approval | APP | screen | — | expo-router screen |
| TemplateAdminDetailStates | IMPLEMENTED (1.4.0), approval pending | Admin | region per state; status/alert live regions | state templates | — |
| TemplateAdminStates | IMPLEMENTED (1.4.0), approval pending | Admin | region per state; status/alert live regions | state templates | — |
| TemplateBookingStates | IMPLEMENTED (1.4.0), approval pending | Web | alert / status; error summary links to fields | state templates | — |
| TemplateAppStates | IMPLEMENTED (1.4.0), approval pending | APP | status live region | — | expo-router screen states |

## State attributes (DS-26, DS-27)

Native ARIA carries state: `aria-pressed`, `aria-selected`, `aria-checked`, `aria-busy`, `aria-disabled`, `aria-invalid`, `aria-expanded`, `aria-sort`. Visual-only variants use `data-variant`, `data-size`, `data-tone`. `data-ak-state="hover|active|focus"` forces a state for previews and visual tests only. Disabled controls stay focusable with `aria-disabled` and a visible reason.

## Container states

Every container (page, table, list, form, dialog) defines **loading** (skeleton in the final shape, `aria-busy`), **empty** (what is missing + one way forward), **ready**, **error** (reason in the user's words + a way out, input kept) and **warning** where there is risk.
