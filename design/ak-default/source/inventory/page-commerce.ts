// Inventory rows of the product, cart, invoice and email pages.
import { I, type Inv } from './row.ts';

export const ROWS: Inv[] = [
  I('TemplateProduct', 9, 'Web', 'banner + main + contentinfo', 'route + standalone components', '—'),
  I('TemplateCart', 9, 'Web', 'banner + main + contentinfo', 'route + standalone components', '—'),
  I('TemplateInvoice', 9, 'Web', 'banner + main + contentinfo', 'route + standalone components', '—'),
  I('TemplateEmail', 9, 'Web', 'main + presentation tables', 'server-side mail template', '—'),
];
