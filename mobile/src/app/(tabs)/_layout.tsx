import ChartColumn from 'lucide-react-native/icons/chart-column';
import ClipboardList from 'lucide-react-native/icons/clipboard-list';
import Package from 'lucide-react-native/icons/package';

import { AppTabs } from '../../kit/components/AppTabs';
import { Settings } from '../../kit/icons';

export default function TabsLayout() {
  return (
    <AppTabs
      tabs={[
        { name: 'index', href: '/', label: 'Stock', icon: Package },
        { name: 'order', href: '/order', label: 'Order', icon: ClipboardList },
        { name: 'overview', href: '/overview', label: 'Overview', icon: ChartColumn },
        { name: 'settings', href: '/settings', label: 'Settings', icon: Settings },
      ]}
    />
  );
}
