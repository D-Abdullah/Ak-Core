// AK Default — component inventory, family "content". Merged by ../inventory.ts.
import { I, type Inv } from './row.ts';
export const ROWS: Inv[] = [
  I('Card', 3, 'all', 'article / group', 'native', 'View'),
  I('List', 3, 'all', 'list', 'native <ul>', 'FlatList'),
  I('DescriptionList', 3, 'all', 'dl', 'native', 'View'),
  I('Avatar', 3, 'all', 'img (alt) / none', 'native', 'Image'),
  I('Timeline', 3, 'all', 'list', 'native', 'FlatList'),
  I('Accordion', 3, 'all', 'disclosure (native <details>)', 'native <details>', 'Pressable + Collapsible'),
  I('TreeView', 3, 'Admin', 'tree', '@angular/aria tree', '—'),
  I('CodeBlock', 3, 'Web · Admin', 'code region', 'native <pre>', 'Text mono'),
  I('Alert', 4, 'all', 'status / alert', 'native + LiveAnnouncer', 'View'),
  I('InlineMessage', 4, 'all', 'status', 'native', 'View'),
  I('Progress', 4, 'all', 'progressbar', 'native <progress>', 'View'),
  I('Skeleton', 4, 'all', 'aria-busy on region', 'native', 'View'),
  I('EmptyState', 4, 'all', 'section; region when it has a name', 'native', 'View'),
  I('ErrorState', 4, 'all', 'alert', 'native', 'View'),
  I('OfflineBanner', 4, 'all', 'status', 'native + navigator.onLine', 'NetInfo'),
  I('PermissionDenied', 4, 'all', 'section; region when it has a name', 'route', 'screen'),
  I('Gallery', 5, 'Web', 'list of buttons + dialog (viewer)', 'native + CDK Dialog', '—'),
  I('VideoShell', 5, 'Web', 'figure + button, then native controls', 'native <video>', 'expo-video'),
  I('MapCard', 5, 'Web · APP', 'region + link', 'native', 'react-native-maps'),
  I('CardRail', 10, 'all', 'region with a scrollable list and two buttons', 'native scroll snap', 'FlatList horizontal'),
];
