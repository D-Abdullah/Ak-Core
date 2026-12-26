# Recipes for four kinds of product

A recipe says which page cards to build, in which order, and how the product should feel. It is a start, not a rule: leave out what the product does not need, and take everything else from the cards. A recipe names no trade and no market.

Read it this way:

- **Order.** Build the first card as a thin slice that works end to end, then go down the list.
- **Density** is set by the platform: `web` is default and `admin` is compact, both touch below 768 px; `app` is always touch (foundations/04-space-layout.md).
- **Motion** is the highest level of the product; a page can only lower it (foundations/05-motion.md).
- **Theme starting point** gives values for `brand.spacing`, `brand.motion.level` and `brand.signature.motif`. Colours, corners and type are the product's own (foundations/01-brand-layer.md). The two demo themes show the range and are never shipped.

## Public site

| | |
| --- | --- |
| For | A visitor who does not know the product yet and decides whether to get in touch |
| Page cards, in order | `TemplateWebHome`, `TemplateContact`, `TemplateAbout`, `TemplatePricing`, `TemplateArticle`, `TemplateBlog`, `TemplateSearch`, `TemplateLegal`, `TemplateNotFound`, `TemplateServerError`, `TemplateMaintenance` |
| Density | `data-ak-platform="web"`: default, touch on phones |
| Motion | `expressive` on the home page only, `standard` elsewhere |
| Theme starting point | `generous`, `expressive`, motif on |
| Carried by | `TopNav`, `MobileDrawer`, `Hero`, `SectionHeader`, `FeatureGrid`, `Faq`, `CtaBand`, `ContactForm`, `Footer`, `ConsentBanner` |
| Leave out | `TemplatePricing` when nothing is sold by plan; `TemplateBlog` without a few posts a month; `TemplateSearch` on a site of a few pages; invented logos, quotes and figures |

## Self-service portal

| | |
| --- | --- |
| For | A person with an account who sends something in and follows it |
| Page cards, in order | `TemplateSignIn`, `TemplateProduct`, `TemplateCart`, `TemplateFlow`, `TemplateConfirmation`, `TemplateInvoice`, `TemplateEmail`, `TemplateDashboard`, `TemplateDetail`, `TemplateFlowStates`, `TemplateStates`, `TemplateOnboarding`, `TemplateNotifications`, `TemplateSettings`, `TemplateProfile`, `TemplateSessionExpired`, `TemplateNotFound`, `TemplateServerError` |
| Density | `data-ak-platform="web"`: default, touch on phones |
| Motion | `standard` |
| Theme starting point | `regular`, `standard`, motif on |
| Carried by | `TopNav`, `Stepper`, `FormField`, `FileUpload`, `StatusTag`, `Timeline`, `EmptyState`, `ErrorState`, `InlineMessage`, `Toast` |
| Leave out | `TemplateProduct`, `TemplateCart` and `TemplateInvoice` when nothing is sold; `TemplateChooseTime` without appointments; `TemplateReview` and `TemplateCheckout` when nothing is paid or final; tables made for staff; a dashboard with charts nobody acts on |

## Admin back office

| | |
| --- | --- |
| For | Staff who work through many records every day |
| Page cards, in order | `TemplateSignIn`, `TemplateAdminList`, `TemplateAdminDetail`, `TemplateAdminStates`, `TemplateAdminDetailStates`, `TemplateDashboard`, `TemplateSettings`, `TemplateSessionExpired`, `TemplateNotFound`, `TemplateServerError` |
| Density | `data-ak-platform="admin"`: compact, touch on phones |
| Motion | `quiet`, which `data-ak-platform="admin"` sets by itself |
| Theme starting point | `compact`, `quiet`, motif off |
| Carried by | `Sidebar`, `CommandPalette`, `DataGrid`, `Filters`, `BulkActionsBar`, `Drawer`, `Dialog`, `StatusTag`, `PermissionDenied`, `Timeline` |
| Leave out | Marketing blocks, illustrations in daily work, reveals and list stagger; `DataGridAdvanced` until the plain grid is not enough |

## Mobile app

| | |
| --- | --- |
| For | A person who checks and answers on a phone, often with a weak connection |
| Page cards, in order | `TemplateAppHome`, `TemplateAppStates`. The other screens have no app card: build them from the components below, with `TemplateSignIn`, `TemplateFlow`, `TemplateNotifications` and `TemplateSettings` as the reference for content and states at 390 px |
| Density | `data-ak-platform="app"`: touch, 48 px targets |
| Motion | `standard`; `expressive` works like `standard` in an app |
| Theme starting point | `regular`, `standard`, motif on |
| Carried by | `SafeAreaScaffold`, `LargeTitleHeader`, `TabBar`, `List`, `BottomSheet`, `ActionSheet`, `PullToRefresh`, `SwipeActions`, `OfflineBanner`, `PermissionPriming`, `InAppNotification` |
| Leave out | `Sidebar` and data grids; hover-only actions; asking for a permission before the person sees why |
