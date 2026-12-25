// AK Default — component inventory, family "buttons". Merged by ../inventory.ts.
import { I, type Inv } from './row.ts';
export const ROWS: Inv[] = [
  I('Button', 1, 'Web · APP · Admin', 'button', 'native <button> + CDK a11y', 'Pressable'),
  I('IconButton', 1, 'Web · APP · Admin', 'button (aria-label), toggle (aria-pressed)', 'native <button>', 'Pressable + accessibilityLabel'),
  I('Link', 1, 'Web · Admin', 'link', 'RouterLink', 'Link (expo-router)'),
  I('ButtonGroup', 2, 'Web · Admin', 'group / toolbar', '@angular/aria toolbar', 'View'),
  I('SplitButton', 2, 'Web · Admin', 'button + menu', '@angular/aria menu', 'ActionSheet'),
  I('Spinner', 8, 'all', 'aria-busy on owner', 'native', 'ActivityIndicator'),
];
