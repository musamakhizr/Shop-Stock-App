import { StyleSheet, View } from 'react-native';

import { isLow, shelfLevel, type StockItem } from '../domain/stock';
import { colors } from '../theme';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Text } from '../ui/Text';

type Props = { item: StockItem; onChange: (change: number) => void; onRemove: () => void };

export function ItemCard({ item, onChange, onRemove }: Props) {
  const low = isLow(item);
  return (
    <Card style={[styles.card, low && { borderColor: colors.pop }]}>
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Text variant="strong">{item.name}</Text>
          <Text variant="small">Order below {item.minimum}</Text>
        </View>
        <Button label="−" kind="quiet" style={styles.step} accessibilityLabel={`One less ${item.name}`} onPress={() => onChange(-1)} />
        <Text
          variant="heading"
          accessibilityLabel={`${item.quantity} ${item.name}`}
          style={[styles.count, low && { color: colors.link }]}
        >
          {item.quantity}
        </Text>
        <Button label="+" kind="quiet" style={styles.step} accessibilityLabel={`One more ${item.name}`} onPress={() => onChange(1)} />
      </View>
      <View style={styles.row}>
        <View style={styles.track}>
          <View style={[styles.level, { width: `${shelfLevel(item) * 100}%`, backgroundColor: low ? colors.pop : '#22a06b' }]} />
        </View>
        <Button label="×" kind="link" small style={styles.remove} accessibilityLabel={`Remove ${item.name}`} onPress={onRemove} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 3, borderColor: 'transparent', paddingVertical: 10, paddingHorizontal: 11 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  step: { width: 44, minHeight: 46, paddingHorizontal: 0 },
  count: { minWidth: 32, textAlign: 'center', fontSize: 22 },
  track: { flex: 1, height: 9, borderRadius: 9, backgroundColor: colors.soft, overflow: 'hidden' },
  level: { height: '100%', borderRadius: 9 },
  remove: { minHeight: 28, width: 24 },
});
