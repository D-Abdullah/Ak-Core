// AK Default — component inventory, family "data". Merged by ../inventory.ts.
import { I, type Inv } from './row.ts';
export const ROWS: Inv[] = [
  I('Badge', 1, 'all', 'none (text)', 'standalone component', 'View + Text'),
  I('StatusTag', 1, 'all', 'none (text + icon)', 'standalone component', 'View + Text'),
  I('Table', 1, 'Web · Admin', 'table (selected rows: data-selected + a labelled checkbox)', 'CDK table', 'FlatList rows'),
  I('DataGrid', 3, 'Admin', 'table (Tab moves between controls; cell navigation with role=grid is DataGridAdvanced)', 'CDK table, virtual scroll', '—'),
  I('BulkActionsBar', 3, 'Admin', 'region + status', 'native buttons', '—'),
  I('Filters', 3, 'Web · Admin', 'group + dialog (panel)', 'forms + CDK overlay', 'sheet'),
  I('KpiStat', 3, 'Web · Admin', 'group (text)', 'native', 'View'),
  I('ChartKit', 3, 'Web · Admin', 'img + table alternative', 'SVG + data table', 'react-native-svg'),
  I('PriceBreakdown', 9, 'all', 'region + list + status (total)', 'native list and <details>', 'View + Text'),
  I('MonthCalendar', 9, 'all', 'grid (arrow keys) + status (chosen day)', '@angular/aria grid', 'platform calendar list'),
  I('DataGridAdvanced', 7, 'Admin', 'grid (arrow keys) + rowgroup', 'CDK table + roving cell focus', '—'),
];
