// AK Default — component inventory, family "shell". Merged by ../inventory.ts.
import { I, type Inv } from './row.ts';
export const ROWS: Inv[] = [
  I('FAB', 6, 'APP', 'button', '—', 'Pressable'),
  I('Sidebar', 2, 'Admin', 'navigation + disclosure (sections)', 'disclosure buttons + RouterLink (no tree or menu roles)', 'drawer navigator'),
  I('TabBar', 6, 'APP', 'navigation + aria-current="page" (web, DS-45)', '—', 'expo-router Tabs'),
  I('SafeAreaScaffold', 6, 'APP', '—', '—', 'SafeAreaView'),
  I('LargeTitleHeader', 6, 'APP', 'heading', '—', 'Stack header (large title)'),
  I('PullToRefresh', 6, 'APP', 'status', '—', 'RefreshControl'),
  I('SwipeActions', 6, 'APP', 'buttons revealed (+ visible alternative)', '—', 'react-native-gesture-handler Swipeable'),
  I('PermissionPriming', 6, 'APP', 'dialog / screen', '—', 'screen + expo permissions'),
  I('InAppNotification', 6, 'APP', 'status', '—', 'Animated view'),
];
