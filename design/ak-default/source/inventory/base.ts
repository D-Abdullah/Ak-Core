// AK Default — component inventory, family "base". Merged by ../inventory.ts.
import { I, type Inv } from './row.ts';
export const ROWS: Inv[] = [
  I('Icons', 1, 'all', 'presentational (aria-hidden)', 'standalone component, inline SVG', 'react-native-svg'),
  I('Illustrations', 10, 'all', 'presentational (aria-hidden); img when it tells something', 'inline SVG in the template', 'react-native-svg'),
  I('Divider', 8, 'all', 'separator', 'native <hr>', 'View'),
  I('ReskinDemo', 1, 'all', '— (demonstration)', '—', '—'),
  I('Preferences', 10, 'web', 'form with a radio group, checkboxes and a status', 'reactive form; load ak-preferences.js in index.html', '— (device settings)'),
  I('LocaleReference', 7, 'all', 'table', 'Intl pipes (DatePipe, CurrencyPipe with locale)', 'Intl (Hermes)'),
];
