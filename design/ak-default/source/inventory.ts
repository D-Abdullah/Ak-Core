// Component inventory — the contract for Batches 1–9 (all in release 1.0.0, approved by the owner 2026-12-14, PD-016). A new batch is IMPLEMENTED until the owner approves it.
// Angular column: primitive to build on (Angular CDK, @angular/aria headless directives — names to re-verify at AK1).
// RN column: Expo / React Native base. ARIA: WAI-ARIA Authoring Practices pattern.
// This file is the index: the rows are in inventory/<family>.ts. A card with two rows fails the build (inventoryProblems in checks.ts).
import type { Inv } from './inventory/row.ts';
import { ROWS as base } from './inventory/base.ts';
import { ROWS as buttons } from './inventory/buttons.ts';
import { ROWS as forms } from './inventory/forms.ts';
import { ROWS as navigation } from './inventory/navigation.ts';
import { ROWS as overlays } from './inventory/overlays.ts';
import { ROWS as shell } from './inventory/shell.ts';
import { ROWS as data } from './inventory/data.ts';
import { ROWS as content } from './inventory/content.ts';
import { ROWS as pageHome } from './inventory/page-home.ts';
import { ROWS as publicPages } from './inventory/public.ts';
import { ROWS as work } from './inventory/work.ts';
import { ROWS as pagePublic } from './inventory/page-public.ts';
import { ROWS as pageAccount } from './inventory/page-account.ts';
import { ROWS as pageTransaction } from './inventory/page-transaction.ts';
import { ROWS as pageCommerce } from './inventory/page-commerce.ts';
export type { Inv } from './inventory/row.ts';

// The components of the last approved release, 2.0.0 (PD-186). A frozen record: only the owner's approval of a
// release changes it, together with LAST_RELEASE in model.ts. A new or renamed component is not in it, so it is never shown as approved (1.0.1).
export const APPROVED_COMPONENTS: readonly string[] = [
  'Button', 'IconButton', 'Link', 'Icons', 'FormField', 'TextField', 'Textarea', 'Select', 'Combobox', 'Checkbox', 'Radio', 'Switch', 'Dialog',
  'Toast', 'Tooltip', 'Tabs', 'Badge', 'StatusTag', 'Table', 'ButtonGroup', 'SplitButton', 'FAB', 'Password', 'NumberStepper', 'PhoneInput',
  'OtpInput', 'MultiSelect', 'Slider', 'DatePicker', 'DateRangePicker', 'TimePicker', 'FileUpload', 'SearchField', 'TopNav', 'MobileDrawer',
  'Sidebar', 'Breadcrumbs', 'SegmentedControl', 'Pagination', 'Stepper', 'TabBar', 'CommandPalette', 'Footer', 'Card', 'List', 'DataGrid',
  'BulkActionsBar', 'Filters', 'DescriptionList', 'Avatar', 'Popover', 'Timeline', 'Accordion', 'TreeView', 'KpiStat', 'ChartKit', 'PriceDisplay',
  'Rating', 'CodeBlock', 'Kbd', 'Divider', 'Alert', 'InlineMessage', 'Drawer', 'BottomSheet', 'ActionSheet', 'Progress', 'Skeleton', 'Spinner',
  'ReskinDemo', 'EmptyState', 'ErrorState', 'OfflineBanner', 'PermissionDenied', 'ConsentBanner', 'AssistantChat', 'Hero', 'SectionHeader',
  'FeatureGrid', 'LogoStrip', 'Testimonial', 'PricingTable', 'Faq', 'CtaBand', 'NewsletterSignup', 'ContactForm', 'Gallery', 'VideoShell', 'MapCard',
  'SafeAreaScaffold', 'LargeTitleHeader', 'PullToRefresh', 'SwipeActions', 'PermissionPriming', 'InAppNotification', 'DataGridAdvanced',
  'LocaleReference', 'TemplateWebHome', 'TemplateDetail', 'TemplateFlow', 'TemplateAdminList', 'TemplateAdminDetail', 'TemplateAppHome',
  'TemplateAdminDetailStates', 'TemplateAdminStates', 'TemplateFlowStates', 'TemplateAppStates', 'TemplateDocument',
  'Illustrations', 'Preferences', 'ChoiceCard', 'ChoiceChips', 'MoneyField', 'StickyActionBar', 'NotificationCentre', 'PriceBreakdown',
  'MonthCalendar', 'CardRail', 'MediaViewer', 'ChatThread', 'TemplateDashboard', 'TemplateAssistant', 'TemplateLegal', 'TemplateBlog',
  'TemplateContact', 'TemplateAbout', 'TemplateSearch', 'TemplateArticle', 'TemplatePricing', 'TemplateSignIn', 'TemplateOnboarding',
  'TemplateSettings', 'TemplateProfile', 'TemplateNotifications', 'TemplateCheckout', 'TemplateConfirmation', 'TemplateReview', 'TemplateChooseTime',
  'TemplateStates', 'TemplateNotFound', 'TemplateServerError', 'TemplateSessionExpired', 'TemplateMaintenance', 'TemplateProduct', 'TemplateCart',
  'TemplateInvoice', 'TemplateEmail',
];
// The order of the output: the approved components in the order of the list above, then every other card in the order of the families here.
const place = (r: Inv) => { const i = APPROVED_COMPONENTS.indexOf(r.name); return i < 0 ? APPROVED_COMPONENTS.length : i; };
export const INVENTORY: Inv[] = [...base, ...buttons, ...forms, ...navigation, ...overlays, ...shell, ...data, ...content, ...pageHome, ...publicPages, ...work, ...pagePublic, ...pageAccount, ...pageTransaction, ...pageCommerce].sort((a, b) => place(a) - place(b));
