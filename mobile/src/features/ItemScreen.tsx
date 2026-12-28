import { useLocalSearchParams, useRouter } from 'expo-router';
import ClipboardCheck from 'lucide-react-native/icons/clipboard-check';
import Package from 'lucide-react-native/icons/package';
import PackagePlus from 'lucide-react-native/icons/package-plus';
import Pencil from 'lucide-react-native/icons/pencil';
import ShoppingBag from 'lucide-react-native/icons/shopping-bag';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import * as repository from '../data/stockRepository';
import { dayWords, groupByDay, PERIOD, salesByItem, shortWeekday, soldEachDay, type Kind, type MovementWithStock } from '../domain/movements';
import { formatRupees } from '../domain/money';
import { stockValue } from '../domain/stock';
import { Button, IconButton } from '../kit/components/Button';
import { Card } from '../kit/components/Card';
import { BarChart } from '../kit/components/Charts';
import { useToast } from '../kit/components/Feedback';
import { IconTile, ListRow } from '../kit/components/List';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import type { LucideIcon } from '../kit/icons';
import { useTheme } from '../kit/theme/ThemeProvider';
import { space } from '../kit/theme/tokens';
import { ItemForm, type ItemDraft } from './ItemForm';
import { LevelBadge, LevelBar } from './Level';
import { MoveForm } from './MoveForm';
import { useStock } from './useStock';

const KINDS: Record<Kind, { icon: LucideIcon; words: string }> = {
  sale: { icon: ShoppingBag, words: 'Sold or used' },
  arrival: { icon: PackagePlus, words: 'Arrived' },
  count: { icon: ClipboardCheck, words: 'Counted' },
};
const CHART_DAYS = 7;
const PAGE = 20;

export function ItemScreen() {
  const router = useRouter();
  const toast = useToast();
  const { colors } = useTheme();
  const { items, movements, today, change, move } = useStock();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [sheet, setSheet] = useState<Kind | 'edit' | null>(null);
  // The kind stays while the sheet slides away, so its title does not change on the way.
  const [kind, setKind] = useState<Kind>('sale');
  const [rows, setRows] = useState(PAGE);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const close = () => setSheet(null);

  const item = items.find((other) => String(other.id) === id);
  if (!item) {
    return (
      <Screen title="Item" onBack={back}>
        <EmptyState icon={Package} title="This item is gone" text="It was removed, or the link is old." action={{ label: 'All items', onPress: back }} />
      </Screen>
    );
  }

  const own = movements.filter(({ itemId }) => itemId === item.id);
  const { sold, lasts } = salesByItem([item], own, today)[0]!;
  const show = (next: Kind) => {
    setKind(next);
    setSheet(next);
  };

  async function saveMove(pieces: number) {
    close();
    if (!pieces) return toast({ text: 'The number was right.' });
    const texts: Record<Kind, string> = { sale: `${-pieces} taken from the shelf.`, arrival: `${pieces} put on the shelf.`, count: `The count is saved.` };
    await move([{ item: item!, kind, change: pieces }], texts[kind]);
  }

  async function saveItem(draft: ItemDraft) {
    close();
    if (await change((db) => repository.updateItem(db, { ...draft, id: item!.id }))) toast({ text: `${draft.name} is saved.` });
  }

  async function remove() {
    const removed = item!;
    close();
    back();
    if (!(await change((db) => repository.removeItem(db, removed.id)))) return;
    toast({ text: `${removed.name} is removed.`, action: { label: 'Undo', onPress: () => void change((db) => repository.restoreItem(db, removed, own)) } });
  }

  const facts = [
    { label: `Sold in ${PERIOD} days`, value: String(sold) },
    { label: 'Enough for', value: lasts === null ? 'No sales yet' : lasts === 0 ? 'Less than a day' : `About ${lasts} ${lasts === 1 ? 'day' : 'days'}` },
    ...(item.cost ? [{ label: 'Value', value: formatRupees(stockValue([item])) }] : []),
  ];

  return (
    <>
      <Screen
        title={item.name}
        subtitle={item.category || undefined}
        onBack={back}
        actions={<IconButton icon={Pencil} label="Change the item" on="hero" onPress={() => setSheet('edit')} />}
        hero={
          <View style={styles.quantity}>
            <Text testID="quantity" variant="huge" color={colors.onHero}>{item.quantity}</Text>
            <Text color={colors.onHeroMute} style={{ flex: 1 }}>on the shelf</Text>
            <LevelBadge item={item} />
          </View>
        }
      >
        <View style={styles.actions}>
          <Action icon={ShoppingBag} title="Sold" label="Write down a sale" onPress={() => show('sale')} />
          <Action icon={PackagePlus} title="Arrived" label="Add new goods" onPress={() => show('arrival')} />
          <Action icon={ClipboardCheck} title="Count" label="Count the shelf" onPress={() => show('count')} />
        </View>

        <Card>
          <View style={styles.line}>
            <Text variant="small" mute style={{ flex: 1 }}>{`Order below ${item.minimum}`}</Text>
            {item.ordered ? <Button small kind="link" label="Not on the way" onPress={() => void change((db) => repository.setOrdered(db, [{ id: item.id, ordered: 0 }]))} /> : null}
          </View>
          <LevelBar item={item} />
          <View style={styles.facts}>
            {facts.map(({ label, value }) => (
              <View key={label} style={styles.line}>
                <Text variant="small" mute style={{ flex: 1 }}>{label}</Text>
                <Text variant="strong">{value}</Text>
              </View>
            ))}
          </View>
        </Card>

        {sold ? (
          <Card title="Sold in the last 7 days">
            <BarChart
              label={`${item.name} sold on each day`}
              height={96}
              format={String}
              bars={soldEachDay(own, today, CHART_DAYS).map(({ day, sold: count }) => ({ label: shortWeekday(day), value: count }))}
            />
          </Card>
        ) : null}

        <Text variant="heading" accessibilityRole="header">History</Text>
        {own.length ? null : <Text mute>Every sale, arrival and count will stand here.</Text>}
        {groupByDay(item.quantity, own.slice(0, rows)).map(({ day, movements: list }) => (
          <View key={day} style={{ gap: space.s }}>
            <Text testID="day" variant="small" mute accessibilityRole="header" style={{ marginLeft: space.xs }}>{dayWords(day, today)}</Text>
            <Card style={{ gap: space.s, paddingVertical: space.s }}>
              {list.map((movement) => <MovementRow key={movement.id} movement={movement} />)}
            </Card>
          </View>
        ))}
        {own.length > rows ? <Button kind="quiet" label="Show older changes" onPress={() => setRows(rows + PAGE)} /> : null}
      </Screen>

      <MoveForm open={sheet !== null && sheet !== 'edit'} kind={kind} item={item} onClose={close} onSave={saveMove} />
      <ItemForm open={sheet === 'edit'} items={items} item={item} onClose={close} onSave={saveItem} onRemove={remove} />
    </>
  );
}

function Action({ icon, title, label, onPress }: { icon: LucideIcon; title: string; label: string; onPress: () => void }) {
  return (
    <Card accessibilityLabel={label} onPress={onPress} style={styles.action}>
      <IconTile icon={icon} size={42} />
      <Text variant="strong">{title}</Text>
    </Card>
  );
}

function MovementRow({ movement }: { movement: MovementWithStock }) {
  const { colors } = useTheme();
  const { icon, words } = KINDS[movement.kind];
  const good = movement.change > 0;
  return (
    <ListRow
      testID="movement"
      leading={<IconTile icon={icon} size={38} color={good ? colors.good : colors.link} back={good ? colors.goodSoft : colors.linkSoft} />}
      title={`${good ? '+' : '−'}${Math.abs(movement.change)}`}
      detail={`${words}, ${movement.at.slice(11)}`}
      trailing={
        <View style={{ alignItems: 'flex-end' }}>
          <Text variant="tiny" mute>Then</Text>
          <Text variant="small">{movement.after}</Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  quantity: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  actions: { flexDirection: 'row', gap: space.s },
  action: { flex: 1, alignItems: 'center', gap: space.s, paddingHorizontal: space.xs },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  facts: { gap: space.s, marginTop: space.xs },
});
