import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { parseAmount } from '../domain/number';
import { categoriesOf, itemProblem, type StockItem } from '../domain/stock';
import { Button } from '../kit/components/Button';
import { Chips } from '../kit/components/Choices';
import { Field } from '../kit/components/Field';
import { Sheet } from '../kit/components/Sheet';
import { Trash } from '../kit/icons';
import { space } from '../kit/theme/tokens';
import { useOpenCount } from './useOpenCount';

export type ItemDraft = Omit<StockItem, 'id' | 'ordered'>;

type Props = {
  open: boolean;
  items: StockItem[];
  /** The item to change. Without it the form is for a new one. */
  item?: StockItem;
  onClose: () => void;
  onSave: (draft: ItemDraft) => void;
  onRemove?: () => void;
};

export function ItemForm(props: Props) {
  const opened = useOpenCount(props.open);
  return <Form key={opened} {...props} />;
}

const whole = (text: string) => Math.floor(parseAmount(text));

function Form({ open, items, item, onClose, onSave, onRemove }: Props) {
  const [name, setName] = useState(item?.name ?? '');
  const [quantity, setQuantity] = useState('');
  const [minimum, setMinimum] = useState(item ? String(item.minimum) : '');
  const [cost, setCost] = useState(item?.cost ? String(item.cost) : '');
  const [category, setCategory] = useState(item?.category ?? '');
  const [tried, setTried] = useState(false);
  const saved = useRef(false);

  const found = itemProblem({ name, quantity: item ? null : quantity, minimum }, items.filter(({ id }) => id !== item?.id));
  const wrong = (field: string) => (tried && found?.field === field ? found.text : null);
  const categories = categoriesOf(items);

  function save() {
    if (found) return setTried(true);
    if (saved.current) return; // a second fast tap, while the sheet slides away
    saved.current = true;
    // "snacks" joins "Snacks" instead of standing next to it.
    const known = categories.find((other) => other.toLowerCase() === category.trim().toLowerCase());
    onSave({ name: name.trim(), quantity: item ? item.quantity : whole(quantity), minimum: whole(minimum), cost: whole(cost), category: known ?? category.trim() });
  }

  return (
    <Sheet open={open} title={item ? 'Change the item' : 'New item'} onClose={onClose} footer={<Button label={item ? 'Save the item' : 'Add item'} onPress={save} />}>
      <Field label="Item name" placeholder="Milk 1 L" value={name} onChangeText={setName} error={wrong('name')} />
      <View style={styles.row}>
        {item ? null : <Field label="Quantity" placeholder="0" keyboardType="number-pad" value={quantity} onChangeText={setQuantity} error={wrong('quantity')} style={{ flex: 1 }} />}
        <Field label="Minimum" placeholder="0" keyboardType="number-pad" value={minimum} onChangeText={setMinimum} error={wrong('minimum')} style={{ flex: 1 }} />
        {item ? <CostField value={cost} onChange={setCost} /> : null}
      </View>
      {item ? null : <CostField value={cost} onChange={setCost} />}
      <Field label="Category (optional)" placeholder="Groceries" autoCapitalize="words" value={category} onChangeText={setCategory} />
      {categories.length ? <Chips label="Your categories" options={categories.map((value) => ({ value, label: value }))} value={category} onChange={(next) => setCategory(next === category ? '' : next)} /> : null}
      {onRemove ? <Button kind="danger" icon={Trash} label="Remove this item" onPress={onRemove} /> : null}
    </Sheet>
  );
}

function CostField({ value, onChange }: { value: string; onChange: (text: string) => void }) {
  return <Field label="Cost of one (optional)" prefix="Rs" placeholder="0" keyboardType="number-pad" value={value} onChangeText={onChange} style={{ flex: 1.4 }} />;
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', gap: space.s } });
