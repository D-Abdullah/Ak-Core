// Inventory rows of the public pages: pricing, about, contact, article, blog, legal, search.
import { I, type Inv } from './row.ts';

export const ROWS: Inv[] = [
  I('TemplateLegal', 9, 'Web', 'banner + main + contentinfo', 'route + standalone components', '—'),
  I('TemplateBlog', 9, 'Web', 'banner + main + contentinfo', 'route + standalone components', '—'),
  I('TemplateContact', 9, 'Web', 'banner + main + contentinfo', 'route + standalone components', '—'),
  I('TemplateAbout', 9, 'Web', 'banner + main + contentinfo', 'route + standalone components', '—'),
  I('TemplateSearch', 9, 'Web', 'banner + main + contentinfo', 'route + standalone components', '—'),
  I('TemplateArticle', 9, 'Web', 'banner + main + contentinfo', 'route + standalone components', '—'),
  I('TemplatePricing', 9, 'Web', 'banner + main + contentinfo', 'route + standalone components', '—'),
];
