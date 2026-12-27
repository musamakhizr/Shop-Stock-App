import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { parseAmount } from '../domain/number';
import type { StockItem } from '../domain/stock';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Field } from '../ui/Field';
import { Text } from '../ui/Text';

type Props = {
  /** What went wrong with the last item, such as a name that is already in the list. */
  problem: string | null;
  onAdd: (item: Omit<StockItem, 'id'>) => void;
};

export function NewItemForm({ problem, onAdd }: Props) {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [minimum, setMinimum] = useState('');
  const [hint, setHint] = useState<string | null>(null);

  function add() {
    if (!name.trim() || !quantity.trim() || !minimum.trim()) {
      setHint('Please fill in the name, the quantity and the minimum.');
      return;
    }
    onAdd({ name: name.trim(), quantity: Math.floor(parseAmount(quantity)), minimum: Math.floor(parseAmount(minimum)) });
    setName('');
    setQuantity('');
    setMinimum('');
    setHint(null);
  }

  const message = hint ?? problem;
  return (
    <Card style={{ gap: 8 }}>
      <View style={styles.row}>
        <Field label="Item name" placeholder="New item" value={name} onChangeText={setName} style={{ flex: 1 }} />
        <Field label="Quantity" placeholder="Qty" keyboardType="number-pad" value={quantity} onChangeText={setQuantity} style={styles.number} />
        <Field label="Minimum" placeholder="Min" keyboardType="number-pad" value={minimum} onChangeText={setMinimum} style={styles.number} />
      </View>
      {message ? <Text variant="small" accessibilityRole="alert">{message}</Text> : null}
      <Button label="Add item" onPress={add} />
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  number: { width: 68, textAlign: 'center', paddingHorizontal: 4 },
});
