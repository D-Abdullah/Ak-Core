// Inventory rows of the checkout, call time, check-your-request, confirmation, system pages and the states page.
import { I, type Inv } from './row.ts';

export const ROWS: Inv[] = [
  I('TemplateCheckout', 9, 'Web', 'banner + main + contentinfo', 'route + standalone components', '—'),
  I('TemplateConfirmation', 9, 'Web', 'banner + main + contentinfo', 'route + standalone components', '—'),
  I('TemplateReview', 9, 'Web', 'banner + main + contentinfo', 'route + standalone components', '—'),
  I('TemplateChooseTime', 9, 'Web', 'banner + main + contentinfo', 'route + standalone components', '—'),
  I('TemplateStates', 9, 'Web', 'banner + main + contentinfo', 'route + standalone components', '—'),
  I('TemplateNotFound', 9, 'Web', 'banner + main + contentinfo', 'route + standalone components', '—'),
  I('TemplateServerError', 9, 'Web', 'banner + main + contentinfo', 'route + standalone components', '—'),
  I('TemplateSessionExpired', 9, 'Web', 'banner + main + contentinfo', 'route + standalone components', '—'),
  I('TemplateMaintenance', 9, 'Web', 'banner + main + contentinfo', 'route + standalone components', '—'),
];
