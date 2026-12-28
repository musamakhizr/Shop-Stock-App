import { StyleSheet, View } from 'react-native';

import { isLow, type StockItem } from '../domain/stock';
import { IconButton } from '../kit/components/Button';
import { Card } from '../kit/components/Card';
import { Press } from '../kit/components/Press';
import { Text } from '../kit/components/Text';
import { Minus, Plus } from '../kit/icons';
import { useTheme } from '../kit/theme/ThemeProvider';
import { space } from '../kit/theme/tokens';
import { LevelBadge, LevelBar } from './Level';

type Props = { item: StockItem; onOpen: () => void; onTap: (change: 1 | -1) => void };

export function ItemCard({ item, onOpen, onTap }: Props) {
  const { colors } = useTheme();
  const low = isLow(item);
  return (
    <Card testID="item" style={[styles.card, low && { borderColor: colors.accent, borderWidth: 2 }]}>
      <View style={styles.row}>
        <Press accessibilityLabel={`Open ${item.name}`} onPress={onOpen} sink={0.985} style={styles.name}>
          <Text variant="strong" numberOfLines={2}>{item.name}</Text>
          <View style={styles.facts}>
            <LevelBadge item={item} />
            <Text variant="tiny" mute>{`Min. ${item.minimum}`}</Text>
          </View>
        </Press>
        <IconButton icon={Minus} label={`One less ${item.name}`} onPress={() => onTap(-1)} />
        <Text variant="heading" accessibilityLiveRegion="polite" accessibilityLabel={`${item.quantity} ${item.name}`} color={low ? colors.link : colors.ink} style={styles.count}>
          {item.quantity}
        </Text>
        <IconButton icon={Plus} label={`One more ${item.name}`} onPress={() => onTap(1)} />
      </View>
      <LevelBar item={item} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: space.m, gap: space.m },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  name: { flex: 1, minWidth: 0, minHeight: 48, justifyContent: 'center', gap: 4 },
  facts: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  count: { minWidth: 34, textAlign: 'center', fontSize: 21 },
});
