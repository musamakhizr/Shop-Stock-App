import { isLow, shelfLevel, type StockItem } from '../domain/stock';
import { Badge } from '../kit/components/List';
import { Meter } from '../kit/components/Progress';
import { useTheme } from '../kit/theme/ThemeProvider';

/** Full at twice the minimum. */
export function LevelBar({ item }: { item: StockItem }) {
  const { colors } = useTheme();
  return <Meter label={`Shelf of ${item.name}`} value={shelfLevel(item)} limit={1} height={8} color={isLow(item) ? colors.accent : colors.good} />;
}

export function LevelBadge({ item }: { item: StockItem }) {
  if (item.ordered) return <Badge testID="level" tone="info" label={`${item.ordered} on the way`} />;
  if (isLow(item)) return <Badge testID="level" tone="bad" label={item.quantity ? 'Low' : 'Empty'} />;
  return <Badge testID="level" tone="good" label="Enough" />;
}
