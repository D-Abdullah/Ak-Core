// AK Default — component inventory, family "public". Merged by ../inventory.ts.
import { I, type Inv } from './row.ts';
export const ROWS: Inv[] = [
  I('PriceDisplay', 5, 'all', 'text (Intl)', 'pipe', 'Text'),
  I('PricingTable', 5, 'Web', 'table / list', 'native', '—'),
  I('Faq', 5, 'Web', 'region + disclosure (native <details>)', 'native <details>', '—'),
  I('NewsletterSignup', 5, 'Web', 'form', 'forms', '—'),
  I('ContactForm', 5, 'Web', 'form', 'forms', '—'),
];
