import { useRouter } from 'expo-router';
import ClipboardList from 'lucide-react-native/icons/clipboard-list';
import MessageCircle from 'lucide-react-native/icons/message-circle';
import PackageCheck from 'lucide-react-native/icons/package-check';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import * as repository from '../data/stockRepository';
import { whatsappNumber } from '../domain/phone';
import { itemsOnTheWay, itemsToOrder, orderHeadline, orderMessage, sortByNeed, suggestedOrder, type StockItem } from '../domain/stock';
import { Button, IconButton } from '../kit/components/Button';
import { Card } from '../kit/components/Card';
import { Checkbox } from '../kit/components/Choices';
import { useConfirm, useToast } from '../kit/components/Feedback';
import { Divider, ListRow } from '../kit/components/List';
import { Screen } from '../kit/components/Screen';
import { Sheet } from '../kit/components/Sheet';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { Minus, Plus } from '../kit/icons';
import { useTheme } from '../kit/theme/ThemeProvider';
import { space } from '../kit/theme/tokens';
import { openWhatsApp } from '../whatsapp';
import { AmountForm } from './AmountForm';
import { useStock } from './useStock';

export function OrderScreen() {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const { colors } = useTheme();
  const { items, shop, supplier, change, move } = useStock();
  const [amounts, setAmounts] = useState<Record<number, number>>({});
  const [leftOut, setLeftOut] = useState<number[]>([]);
  const [extra, setExtra] = useState<number[]>([]);
  const [adding, setAdding] = useState(false);
  const [typing, setTyping] = useState<StockItem | null>(null);

  const low = itemsToOrder(items);
  const listed = sortByNeed(items.filter((item) => !item.ordered && (low.includes(item) || extra.includes(item.id))));
  const others = sortByNeed(items.filter((item) => !item.ordered && !listed.includes(item)));
  const waiting = itemsOnTheWay(items);
  const amountOf = (item: StockItem) => amounts[item.id] ?? suggestedOrder(item);
  const lines = listed.filter(({ id }) => !leftOut.includes(id)).map((item) => ({ item, amount: amountOf(item) }));

  const setAmount = (item: StockItem, amount: number) => setAmounts({ ...amounts, [item.id]: amount });

  async function send() {
    try {
      await openWhatsApp(orderMessage(lines, shop), whatsappNumber(supplier));
    } catch {
      toast({ tone: 'bad', text: 'WhatsApp could not be opened.' });
      return;
    }
    const sent = await confirm({ title: 'Did you send the order?', text: 'Then these items are marked as on the way, so nobody orders them twice.', confirm: 'Yes, it is ordered', cancel: 'Not yet' });
    if (!sent) return;
    if (!(await change((db) => repository.setOrdered(db, lines.map(({ item, amount }) => ({ id: item.id, ordered: amount })))))) return;
    setAmounts({});
    setLeftOut([]);
    setExtra([]);
  }

  function arrive(arrived: StockItem[]) {
    const text = arrived.length === 1 ? `${arrived[0]!.ordered} ${arrived[0]!.name} put on the shelf.` : `${arrived.length} items put on the shelf.`;
    void move(arrived.map((item) => ({ item, kind: 'arrival' as const, change: item.ordered })), text);
  }

  const onTheWay = waiting.length ? (
    <Card title="On the way">
      {waiting.map((item) => (
        <ListRow
          key={item.id}
          testID="waiting"
          title={item.name}
          detail={`${item.ordered} ordered`}
          trailing={<Button small kind="quiet" label="Arrived" accessibilityLabel={`${item.name} arrived`} onPress={() => arrive([item])} />}
        />
      ))}
      {waiting.length > 1 ? <Button kind="quiet" icon={PackageCheck} label="Everything arrived" onPress={() => arrive(waiting)} /> : null}
    </Card>
  ) : null;

  return (
    <>
      <Screen
        title="Order"
        hero={<Text testID="order-count" color={colors.onHeroMute}>{`${orderHeadline(low.length)}${waiting.length ? `, ${waiting.length} on the way` : ''}`}</Text>}
      >
        {listed.length ? null : onTheWay}
        {listed.length ? (
          <Card title="Order list">
            {listed.map((item, index) => {
              const chosen = !leftOut.includes(item.id);
              return (
                <View key={item.id} testID="order-line" style={{ gap: space.s }}>
                  {index ? <Divider /> : null}
                  <Checkbox
                    label={item.name}
                    detail={`${item.quantity} left, you keep ${item.minimum}`}
                    value={chosen}
                    onChange={() => setLeftOut(chosen ? [...leftOut, item.id] : leftOut.filter((id) => id !== item.id))}
                  />
                  {chosen ? <Amount item={item} amount={amountOf(item)} onChange={(amount) => setAmount(item, amount)} onType={() => setTyping(item)} /> : null}
                </View>
              );
            })}
          </Card>
        ) : waiting.length ? null : (
          <EmptyState
            icon={items.length ? PackageCheck : ClipboardList}
            title={items.length ? 'Nothing to order' : 'No items yet'}
            text={items.length ? 'Items below their minimum appear here by themselves.' : 'After you add items, everything below its minimum appears here.'}
            action={items.length ? undefined : { label: 'Go to the stock', onPress: () => router.navigate('/') }}
          />
        )}
        {others.length ? <Button kind="quiet" icon={Plus} label="Add another item" onPress={() => setAdding(true)} /> : null}
        {listed.length ? <Button icon={MessageCircle} label="Send order list" disabled={!lines.length} onPress={send} /> : null}
        {listed.length ? onTheWay : null}
      </Screen>

      <AmountForm
        item={typing}
        amount={typing ? amountOf(typing) : 0}
        onClose={() => setTyping(null)}
        onSave={(amount) => {
          setAmount(typing!, amount);
          setTyping(null);
        }}
      />
      <Sheet open={adding} title="Add to the order" onClose={() => setAdding(false)}>
        {others.map((item) => (
          <ListRow
            key={item.id}
            title={item.name}
            detail={`${item.quantity} on the shelf`}
            trailing={<Plus size={20} color={colors.link} />}
            accessibilityLabel={`Order ${item.name}`}
            onPress={() => {
              setExtra([...extra, item.id]);
              setLeftOut(leftOut.filter((id) => id !== item.id));
              setAdding(false);
            }}
          />
        ))}
      </Sheet>
    </>
  );
}

function Amount({ item, amount, onChange, onType }: { item: StockItem; amount: number; onChange: (amount: number) => void; onType: () => void }) {
  return (
    <View style={styles.amount}>
      <Text variant="small" mute style={{ flex: 1 }}>Order</Text>
      <IconButton icon={Minus} label={`Order one less ${item.name}`} disabled={amount <= 1} onPress={() => onChange(amount - 1)} />
      <Button kind="link" label={String(amount)} accessibilityLabel={`Order ${amount} ${item.name}, type another number`} onPress={onType} style={{ minWidth: 48 }} />
      <IconButton icon={Plus} label={`Order one more ${item.name}`} onPress={() => onChange(amount + 1)} />
    </View>
  );
}

const styles = StyleSheet.create({ amount: { flexDirection: 'row', alignItems: 'center', gap: space.s } });
