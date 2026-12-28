import { useFocusEffect, useRouter } from 'expo-router';
import Package from 'lucide-react-native/icons/package';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import * as repository from '../data/stockRepository';
import { timeText } from '../domain/movements';
import { categoriesOf, filterItems, itemsOnTheWay, itemsToOrder, orderHeadline, sortByNeed, type Filter } from '../domain/stock';
import { Chips, Segments } from '../kit/components/Choices';
import { useToast } from '../kit/components/Feedback';
import { SearchField } from '../kit/components/Field';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { Plus, Search } from '../kit/icons';
import { useTheme } from '../kit/theme/ThemeProvider';
import { space } from '../kit/theme/tokens';
import { ItemCard } from './ItemCard';
import { ItemForm, type ItemDraft } from './ItemForm';
import { useSteadyList } from './useSteadyList';
import { useStock } from './useStock';

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'low', label: 'Low' },
  { value: 'enough', label: 'Enough' },
];
/** With fewer items a search field is only in the way. */
const SEARCH_FROM = 6;

export function StockScreen() {
  const router = useRouter();
  const toast = useToast();
  const { colors } = useTheme();
  const { items, change, tap } = useStock();
  const [filter, setFilter] = useState<Filter>('all');
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [visit, setVisit] = useState(0);
  useFocusEffect(useCallback(() => setVisit((count) => count + 1), []));

  const toOrder = itemsToOrder(items);
  const onTheWay = itemsOnTheWay(items).length;
  const categories = categoriesOf(items);
  const chosen = categories.includes(category) ? category : '';
  const shown = useSteadyList(items, (all) => sortByNeed(filterItems(all, filter, chosen, search)), [visit, filter, chosen, search].join('|'));

  async function add(draft: ItemDraft) {
    setOpen(false);
    if (await change((db) => repository.addItem(db, draft, timeText(new Date())))) toast({ text: `${draft.name} is in the list.` });
  }

  const details = toOrder.length ? toOrder.map(({ name }) => name).join(', ') : onTheWay ? 'The rest is on the way or above its minimum.' : 'Everything is above its minimum.';

  return (
    <>
      <Screen
        title="Shop stock"
        hero={
          items.length ? (
            <View style={{ gap: space.xs }}>
              <Text testID="order-headline" variant="title" color={colors.onHero}>{orderHeadline(toOrder.length)}</Text>
              <Text color={colors.onHeroMute} numberOfLines={3}>{details}</Text>
            </View>
          ) : null
        }
        fab={items.length ? { label: 'New item', icon: Plus, onPress: () => setOpen(true) } : undefined}
        list={{
          data: shown,
          keyOf: ({ id }) => String(id),
          renderItem: ({ item }) => <ItemCard item={item} onOpen={() => router.push(`/item/${item.id}`)} onTap={(pieces) => tap(item, pieces)} />,
          empty: items.length ? (
            <EmptyState icon={search ? Search : Package} title="Nothing here" text={search ? 'No item fits these words.' : filter === 'low' ? 'No item is below its minimum.' : 'No item fits this choice.'} />
          ) : (
            <EmptyState icon={Package} title="Your list is empty" text="Add what you sell or use, with the number below which you want to order." action={{ label: 'Add the first item', onPress: () => setOpen(true) }} />
          ),
        }}
      >
        {items.length ? <Segments label="Show" options={FILTERS} value={filter} onChange={setFilter} /> : null}
        {categories.length > 1 ? (
          <Chips label="Category" options={categories.map((value) => ({ value, label: value }))} value={chosen || null} onChange={(next) => setCategory(next === chosen ? '' : next)} />
        ) : null}
        {items.length >= SEARCH_FROM || search ? <SearchField label="Search an item" value={search} onChange={setSearch} /> : null}
      </Screen>
      <ItemForm open={open} items={items} onClose={() => setOpen(false)} onSave={add} />
    </>
  );
}
