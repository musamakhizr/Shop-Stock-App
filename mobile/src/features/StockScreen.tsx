import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import * as repository from '../data/stockRepository';
import { useWriteQueue } from '../data/useWriteQueue';
import { itemsToOrder, orderHeadline, orderMessage, type StockItem } from '../domain/stock';
import { colors, radius } from '../theme';
import { Button } from '../ui/Button';
import { Screen } from '../ui/Screen';
import { Text } from '../ui/Text';
import { UndoBar } from '../ui/UndoBar';
import { openWhatsApp } from '../whatsapp';
import { ItemCard } from './ItemCard';
import { NewItemForm } from './NewItemForm';

export function StockScreen() {
  const db = useSQLiteContext();
  const { enqueue, problem } = useWriteQueue();
  const [items, setItems] = useState<StockItem[] | null>(null);
  const [removed, setRemoved] = useState<StockItem | null>(null);
  const [addProblem, setAddProblem] = useState<string | null>(null);
  const [messageProblem, setMessageProblem] = useState<string | null>(null);

  /** Does the work, then shows what the database holds now. */
  function change(work: () => Promise<void>) {
    enqueue(async () => {
      await work();
      setItems(await repository.listItems(db));
    });
  }

  useEffect(() => {
    enqueue(async () => setItems(await repository.listItems(db)));
  }, [db, enqueue]);

  if (!items) return <Screen problem={problem}>{null}</Screen>;

  const low = itemsToOrder(items);

  function sendOrder() {
    setMessageProblem(null);
    openWhatsApp(orderMessage(low)).catch(() => setMessageProblem('WhatsApp could not be opened.'));
  }

  return (
    <Screen
      problem={problem ?? messageProblem}
      footer={
        removed ? (
          <UndoBar
            key={removed.id}
            message={`${removed.name} is removed.`}
            onUndo={() => {
              change(() => repository.restoreItem(db, removed));
              setRemoved(null);
            }}
            onExpire={() => setRemoved(null)}
          />
        ) : null
      }
    >
      <Text variant="title" accessibilityRole="header">Shop stock</Text>
      <View style={{ backgroundColor: colors.ink, borderRadius: radius.card, padding: 16, gap: 4 }}>
        <Text testID="order-headline" variant="heading" style={{ color: '#fff', fontSize: 21 }}>{orderHeadline(low.length)}</Text>
        <Text variant="small" style={{ color: '#ffc9a8' }}>
          {low.map((item) => item.name).join(', ') || 'Everything is above its minimum.'}
        </Text>
        {low.length > 0 ? (
          <Button label="Send order list" small style={{ alignSelf: 'flex-start', marginTop: 8 }} onPress={sendOrder} />
        ) : null}
      </View>

      {items.map((item) => (
        <ItemCard
          key={item.id}
          item={item}
          onChange={(amount) => change(() => repository.changeQuantity(db, item.id, amount))}
          onRemove={() => {
            change(() => repository.removeItem(db, item.id));
            setRemoved(item);
          }}
        />
      ))}

      <NewItemForm
        problem={addProblem}
        onAdd={(item) =>
          change(async () => {
            const added = await repository.addItem(db, item);
            setAddProblem(added ? null : `${item.name} is already in the list.`);
          })
        }
      />
    </Screen>
  );
}
