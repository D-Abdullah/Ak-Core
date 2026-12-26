// AK Default — component inventory, family "work". Merged by ../inventory.ts.
import { I, type Inv } from './row.ts';
export const ROWS: Inv[] = [
  I('AssistantChat', 4, 'Web · APP · Admin', 'log + form', 'CDK a11y LiveAnnouncer', 'FlatList (inverted)'),
  I('TemplateDetail', 7, 'Web', 'main + complementary', 'route + standalone components', '—'),
  I('TemplateFlow', 7, 'Web · APP', 'form + list (steps)', 'route + reactive forms', 'stack screens'),
  I('TemplateAdminList', 7, 'Admin', 'navigation + main', 'route + CDK table', '—'),
  I('TemplateAdminDetail', 7, 'Admin', 'navigation + main + complementary', 'route', '—'),
  I('TemplateAppHome', 7, 'APP', 'screen', '—', 'expo-router screen'),
  I('TemplateAdminDetailStates', 8, 'Admin', 'region per state; status/alert live regions', 'state templates', '—'),
  I('TemplateAdminStates', 8, 'Admin', 'region per state; status/alert live regions', 'state templates', '—'),
  I('TemplateFlowStates', 8, 'Web', 'alert / status; error summary links to fields', 'state templates', '—'),
  I('TemplateAppStates', 8, 'APP', 'status live region', '—', 'expo-router screen states'),
  // 1.0.0 content pass (CONFLICT-PREP-023, owner 2026-12-13): domain-free requirements document page; new in 1.0.0, approved with it (PD-016)
  I('TemplateDocument', 9, 'Web', 'main + region per table (caption, row/column headers)', 'route + standalone components', '—'),
  I('TemplateDashboard', 10, 'Admin', 'navigation + main; chart with its table', 'route', '—'),
  I('TemplateAssistant', 10, 'Web · Admin', 'navigation + main; log + form', 'route', '—'),
];
