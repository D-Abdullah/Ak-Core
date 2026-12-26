// AK Default — component inventory, family "overlays". Merged by ../inventory.ts.
import { I, type Inv } from './row.ts';
export const ROWS: Inv[] = [
  I('Dialog', 1, 'Web · Admin · APP', 'dialog / alertdialog', 'CDK Dialog (focus trap, return)', 'Modal'),
  I('Toast', 1, 'all', 'status (polite) / alert', 'CDK LiveAnnouncer + overlay', 'Animated view + AccessibilityInfo.announce'),
  I('Tooltip', 1, 'Web · Admin', 'tooltip', 'popover + anchor positioning; CDK overlay fallback', 'n/a (long-press hint)'),
  I('CommandPalette', 2, 'Admin', 'dialog + combobox + listbox', '@angular/aria combobox, CDK Dialog', '—'),
  I('Popover', 3, 'Web · Admin', 'dialog (non-modal)', 'popover + anchor positioning; CDK overlay', 'sheet'),
  I('Drawer', 4, 'Web · Admin', 'dialog', 'CDK Dialog (side)', '—'),
  I('BottomSheet', 6, 'APP', 'dialog', '—', '@gorhom/bottom-sheet or Modal'),
  I('ActionSheet', 6, 'APP', 'menu', '—', 'ActionSheetIOS / sheet'),
  I('ConsentBanner', 4, 'Web', 'region + dialog (settings)', 'CDK Dialog', '—'),
  I('StickyActionBar', 9, 'Web · APP', 'group (amount + main action)', 'native; position: sticky', 'View pinned above the safe area'),
  I('NotificationCentre', 9, 'Web · Admin · APP', 'button + dialog (non-modal) / list; status for new ones', 'popover + CDK LiveAnnouncer', 'screen with a section list'),
];
