// AK Default — component inventory, family "navigation". Merged by ../inventory.ts.
import { I, type Inv } from './row.ts';
export const ROWS: Inv[] = [
  I('Tabs', 1, 'all', 'tablist / tab / tabpanel', '@angular/aria tabs', 'top tabs (material-top-tabs) or segmented'),
  I('TopNav', 2, 'Web', 'navigation + disclosure (mega-menu)', 'disclosure buttons + CDK a11y (no menu roles, DS-30)', '—'),
  I('MobileDrawer', 2, 'Web', 'dialog (modal navigation)', 'CDK Dialog', '—'),
  I('Breadcrumbs', 2, 'Web · Admin', 'navigation + aria-current', 'RouterLink', '—'),
  I('Pagination', 2, 'Web · Admin', 'navigation', 'RouterLink', '—'),
  I('Stepper', 2, 'all', 'list + aria-current=step', 'native <ol>', 'View'),
  I('Footer', 2, 'Web', 'contentinfo', 'native', '—'),
];
