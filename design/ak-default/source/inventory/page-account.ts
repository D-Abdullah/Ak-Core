// Inventory rows of the account pages: sign-in, onboarding, profile, settings, notifications.
import { I, type Inv } from './row.ts';

export const ROWS: Inv[] = [
  I('TemplateSignIn', 7, 'Web', 'banner + main + contentinfo', 'route + standalone components', '—'),
  I('TemplateOnboarding', 7, 'Web', 'banner + main + contentinfo', 'route + standalone components', '—'),
  I('TemplateSettings', 7, 'Web', 'banner + main + contentinfo', 'route + standalone components', '—'),
  I('TemplateProfile', 7, 'Web', 'banner + main + contentinfo', 'route + standalone components', '—'),
  I('TemplateNotifications', 7, 'Web', 'banner + main + contentinfo', 'route + standalone components', '—'),
];
