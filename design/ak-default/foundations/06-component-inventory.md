# Component inventory

Contract for Batches 1–9 (Batch 8 = state templates, Divider and Spinner; Batch 9 = TemplateDocument). Every row has reference CSS in `exports/ak-components.css`, a preview card (Arabic RTL + English LTR, four modes where colour varies) and a guideline. **APPROVED (2.0.0)** = in the release the owner approved on 2026-12-27 (PD-186). Version 2.0.1 is a release candidate: its changes wait for the owner (D-07). There are no PLANNED rows: anything not listed here is not part of the system. Angular names are the primitives to build on and are re-verified when AK1 starts; RN = Expo / React Native base. Nothing here is VERIFIED in a product yet.

| Component | Status | Platforms | ARIA pattern | Angular | React Native |
| --- | --- | --- | --- | --- | --- |
| Button | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · APP · Admin | button | native `<button>` + CDK a11y | Pressable |
| IconButton | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · APP · Admin | button (aria-label), toggle (aria-pressed) | native `<button>` | Pressable + accessibilityLabel |
| Link | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · Admin | link | RouterLink | Link (expo-router) |
| Icons | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | presentational (aria-hidden) | standalone component, inline SVG | react-native-svg |
| FormField | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | label + aria-describedby | ControlValueAccessor host | View + Text |
| TextField | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | textbox | native `<input>` + CDK text-field | TextInput |
| Textarea | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | textbox (multiline) | native `<textarea>` + cdkTextareaAutosize | TextInput multiline |
| Select | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | combobox (native select) | native `<select>`; base-select when Baseline | platform picker |
| Combobox | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · Admin · APP | combobox + listbox | @angular/aria combobox + listbox, CDK overlay | TextInput + FlatList sheet |
| Checkbox | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | checkbox (tri-state) | native `<input type=checkbox>` | Pressable role=checkbox |
| Radio | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | radiogroup + radio | native radios in `<fieldset>` | Pressable role=radio |
| Switch | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | switch | native `<button role=switch>` | Switch |
| Dialog | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · Admin · APP | dialog / alertdialog | CDK Dialog (focus trap, return) | Modal |
| Toast | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | status (polite) / alert | CDK LiveAnnouncer + overlay | Animated view + AccessibilityInfo.announce |
| Tooltip | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · Admin | tooltip | popover + anchor positioning; CDK overlay fallback | n/a (long-press hint) |
| Tabs | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | tablist / tab / tabpanel | @angular/aria tabs | top tabs (material-top-tabs) or segmented |
| Badge | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | none (text) | standalone component | View + Text |
| StatusTag | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | none (text + icon) | standalone component | View + Text |
| Table | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · Admin | table (selected rows: data-selected + a labelled checkbox) | CDK table | FlatList rows |
| ButtonGroup | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · Admin | group / toolbar | @angular/aria toolbar | View |
| SplitButton | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · Admin | button + menu | @angular/aria menu | ActionSheet |
| FAB | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | APP | button | — | Pressable |
| Password | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | textbox + toggle button | native input | TextInput secureTextEntry |
| NumberStepper | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | spinbutton | native input type=number | TextInput + buttons |
| PhoneInput | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | button (listbox popup) + textbox (LTR digits) | @angular/aria listbox, CDK overlay | TextInput |
| OtpInput | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | textbox (one input, autocomplete=one-time-code) | one native `<input>`, digits spaced by CSS | one TextInput (textContentType oneTimeCode) |
| MultiSelect | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · Admin | combobox + listbox (multi) | @angular/aria combobox + listbox | sheet with checkboxes |
| Slider | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | slider | native range | @react-native-community/slider |
| DatePicker | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | textbox + dialog with grid | @angular/aria grid + CDK overlay | platform date picker |
| DateRangePicker | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · Admin | group + dialog with grid | @angular/aria grid + CDK overlay | platform picker ×2 |
| TimePicker | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | combobox + listbox | @angular/aria combobox + listbox, CDK overlay | platform picker |
| FileUpload | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | input type=file + list + progressbar | native input type=file, CDK drag-drop | expo-document-picker |
| SearchField | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | searchbox | native input type=search | TextInput |
| TopNav | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | navigation + disclosure (mega-menu) | disclosure buttons + CDK a11y (no menu roles) | — |
| MobileDrawer | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | dialog (modal navigation) | CDK Dialog | — |
| Sidebar | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Admin | navigation + disclosure (sections) | disclosure buttons + RouterLink (no tree or menu roles) | drawer navigator |
| Breadcrumbs | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · Admin | navigation + aria-current | RouterLink | — |
| SegmentedControl | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | radiogroup | native radios | SegmentedControl |
| Pagination | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · Admin | navigation | RouterLink | — |
| Stepper | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | list + aria-current=step | native `<ol>` | View |
| TabBar | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | APP | navigation + aria-current="page" (web) | — | expo-router Tabs |
| CommandPalette | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Admin | dialog + combobox + listbox | @angular/aria combobox, CDK Dialog | — |
| Footer | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | contentinfo | native | — |
| Card | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | article / group | native | View |
| List | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | list | native `<ul>` | FlatList |
| DataGrid | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Admin | table (Tab moves between controls; cell navigation with role=grid is DataGridAdvanced) | CDK table, virtual scroll | — |
| BulkActionsBar | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Admin | region + status | native buttons | — |
| Filters | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · Admin | group + dialog (panel) | forms + CDK overlay | sheet |
| DescriptionList | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | dl | native | View |
| Avatar | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | img (alt) / none | native | Image |
| Popover | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · Admin | dialog (non-modal) | popover + anchor positioning; CDK overlay | sheet |
| Timeline | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | list | native | FlatList |
| Accordion | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | disclosure (native `<details>`) | native `<details>` | Pressable + Collapsible |
| TreeView | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Admin | tree | @angular/aria tree | — |
| KpiStat | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · Admin | group (text) | native | View |
| ChartKit | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · Admin | img + table alternative | SVG + data table | react-native-svg |
| PriceDisplay | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | text (Intl) | pipe | Text |
| Rating | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | radiogroup (input) / img (display) | native radios | Pressable |
| CodeBlock | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · Admin | code region | native `<pre>` | Text mono |
| Kbd | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · Admin | kbd | native | — |
| Divider | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | separator | native `<hr>` | View |
| Alert | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | status / alert | native + LiveAnnouncer | View |
| InlineMessage | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | status | native | View |
| Drawer | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · Admin | dialog | CDK Dialog (side) | — |
| BottomSheet | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | APP | dialog | — | @gorhom/bottom-sheet or Modal |
| ActionSheet | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | APP | menu | — | ActionSheetIOS / sheet |
| Progress | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | progressbar | native `<progress>` | View |
| Skeleton | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | aria-busy on region | native | View |
| Spinner | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | aria-busy on owner | native | ActivityIndicator |
| ReskinDemo | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | — (demonstration) | — | — |
| EmptyState | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | section; region when it has a name | native | View |
| ErrorState | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | alert | native | View |
| OfflineBanner | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | status | native + navigator.onLine | NetInfo |
| PermissionDenied | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | section; region when it has a name | route | screen |
| ConsentBanner | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | region + dialog (settings) | CDK Dialog | — |
| AssistantChat | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · APP · Admin | log + form | CDK a11y LiveAnnouncer | FlatList (inverted) |
| Hero | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | region | native | — |
| SectionHeader | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | heading | native | — |
| FeatureGrid | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | list | native | — |
| LogoStrip | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | list of img | native | — |
| Testimonial | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | figure + blockquote | native | — |
| PricingTable | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | table / list | native | — |
| Faq | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | region + disclosure (native `<details>`) | native `<details>` | — |
| CtaBand | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | region | native | — |
| NewsletterSignup | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | form | forms | — |
| ContactForm | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | form | forms | — |
| Gallery | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | list of buttons + dialog (viewer) | native + CDK Dialog | — |
| VideoShell | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | figure + button, then native controls | native `<video>` | expo-video |
| MapCard | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · APP | region + link | native | react-native-maps |
| SafeAreaScaffold | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | APP | — | — | SafeAreaView |
| LargeTitleHeader | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | APP | heading | — | Stack header (large title) |
| PullToRefresh | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | APP | status | — | RefreshControl |
| SwipeActions | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | APP | buttons revealed (+ visible alternative) | — | react-native-gesture-handler Swipeable |
| PermissionPriming | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | APP | dialog / screen | — | screen + expo permissions |
| InAppNotification | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | APP | status | — | Animated view |
| DataGridAdvanced | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Admin | grid (arrow keys) + rowgroup | CDK table + roving cell focus | — |
| LocaleReference | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | table | Intl pipes (DatePipe, CurrencyPipe with locale) | Intl (Hermes) |
| TemplateWebHome | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateDetail | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | main + complementary | route + standalone components | — |
| TemplateFlow | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · APP | form + list (steps) | route + reactive forms | stack screens |
| TemplateAdminList | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Admin | navigation + main | route + CDK table | — |
| TemplateAdminDetail | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Admin | navigation + main + complementary | route | — |
| TemplateAppHome | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | APP | screen | — | expo-router screen |
| TemplateAdminDetailStates | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Admin | region per state; status/alert live regions | state templates | — |
| TemplateAdminStates | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Admin | region per state; status/alert live regions | state templates | — |
| TemplateFlowStates | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | alert / status; error summary links to fields | state templates | — |
| TemplateAppStates | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | APP | status live region | — | expo-router screen states |
| TemplateDocument | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | main + region per table (caption, row/column headers) | route + standalone components | — |
| Illustrations | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | presentational (aria-hidden); img when it tells something | inline SVG in the template | react-native-svg |
| Preferences | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | web | form with a radio group, checkboxes and a status | reactive form; load ak-preferences.js in index.html | — (device settings) |
| ChoiceCard | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | radiogroup / group of checkboxes | native radios or checkboxes in `<fieldset>` | Pressable role=radio or checkbox |
| ChoiceChips | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | radiogroup / group of checkboxes | native radios or checkboxes in `<fieldset>` | Pressable role=radio or checkbox |
| MoneyField | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | textbox + currency | native `<input inputmode=decimal>` | TextInput keyboardType=decimal-pad |
| StickyActionBar | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · APP | group (amount + main action) | native; position: sticky | View pinned above the safe area |
| NotificationCentre | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · Admin · APP | button + dialog (non-modal) / list; status for new ones | popover + CDK LiveAnnouncer | screen with a section list |
| PriceBreakdown | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | region + list + status (total) | native list and `<details>` | View + Text |
| MonthCalendar | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | grid (arrow keys) + status (chosen day) | @angular/aria grid | platform calendar list |
| CardRail | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | region with a scrollable list and two buttons | native scroll snap | FlatList horizontal |
| MediaViewer | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | dialog (modal) with a picture region | CDK Dialog | Modal + zoomable view |
| ChatThread | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | all | log with a message form | native + LiveAnnouncer | FlatList (inverted) + TextInput |
| TemplateDashboard | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Admin | navigation + main; chart with its table | route | — |
| TemplateAssistant | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web · Admin | navigation + main; log + form | route | — |
| TemplateLegal | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateBlog | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateContact | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateAbout | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateSearch | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateArticle | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplatePricing | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateSignIn | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateOnboarding | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateSettings | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateProfile | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateNotifications | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateCheckout | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateConfirmation | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateReview | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateChooseTime | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateStates | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateNotFound | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateServerError | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateSessionExpired | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateMaintenance | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateProduct | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateCart | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateInvoice | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | banner + main + contentinfo | route + standalone components | — |
| TemplateEmail | APPROVED (2.0.0); 2.0.1 changes pending owner approval (D-07) | Web | main + presentation tables | server-side mail template | — |

## State attributes (DS-26, DS-27)

Native ARIA carries state: `aria-pressed`, `aria-selected`, `aria-checked`, `aria-busy`, `aria-disabled`, `aria-invalid`, `aria-expanded`, `aria-sort`. The native `disabled` attribute, also on a `<fieldset>` around the control, looks the same as `aria-disabled`. Visual-only variants use `data-variant`, `data-size`, `data-tone`. `data-ak-state="hover|active|focus"` forces a state for previews and visual tests only. Disabled controls stay focusable with `aria-disabled` and a visible reason.

## Container states

Every container (page, table, list, form, dialog) defines **loading** (skeleton in the final shape, `aria-busy`), **empty** (what is missing + one way forward), **ready**, **error** (reason in the user's words + a way out, input kept) and **warning** where there is risk.
