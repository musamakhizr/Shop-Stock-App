import { useRouter } from 'expo-router';
import ChartColumn from 'lucide-react-native/icons/chart-column';
import { View } from 'react-native';

import { PERIOD, salesByItem, shortWeekday, soldEachDay } from '../domain/movements';
import { formatRupees, shortAmount } from '../domain/money';
import { isLow, stockValue, valueByCategory } from '../domain/stock';
import { Button } from '../kit/components/Button';
import { Card } from '../kit/components/Card';
import { BarChart, DonutChart } from '../kit/components/Charts';
import { ListRow } from '../kit/components/List';
import { Meter } from '../kit/components/Progress';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { useTheme } from '../kit/theme/ThemeProvider';
import { space } from '../kit/theme/tokens';
import { useStock } from './useStock';

const CHART_DAYS = 7;
const BEST = 5;
/** Items that last this many days or less are named before they are low. */
const SOON = 7;

export function OverviewScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { items, movements, today } = useStock();

  if (!items.length) {
    return (
      <Screen title="Overview">
        <EmptyState icon={ChartColumn} title="No numbers yet" text="After you add items you see here what your stock is worth and what sells best." action={{ label: 'Go to the stock', onPress: () => router.navigate('/') }} />
      </Screen>
    );
  }

  const value = stockValue(items);
  const priced = items.filter(({ cost }) => cost > 0).length;
  const parts = valueByCategory(items);
  const sales = salesByItem(items, movements, today);
  const best = sales.filter(({ sold }) => sold > 0).slice(0, BEST);
  const soon = sales.filter(({ item, lasts }) => lasts !== null && lasts <= SOON && !isLow(item) && !item.ordered);
  const still = sales.filter(({ item, sold }) => !sold && item.quantity > 0);
  const open = (id: number) => router.push(`/item/${id}`);

  return (
    <Screen
      title="Overview"
      hero={
        <View>
          <Text color={colors.onHeroMute}>Your stock is worth</Text>
          <Text testID="stock-value" variant="huge" color={colors.onHero} adjustsFontSizeToFit numberOfLines={1}>{formatRupees(value)}</Text>
          <Text variant="small" color={colors.onHeroMute}>{priced === items.length ? 'At the price you pay' : `${priced} of ${items.length} items have a cost`}</Text>
        </View>
      }
    >
      {parts.length > 1 ? (
        <Card title="Where the money is">
          <DonutChart label="Value of the stock by category" slices={parts} format={shortAmount} middle={shortAmount(value)} />
        </Card>
      ) : null}

      {best.length ? (
        <Card title="Sold in the last 7 days">
          <Text variant="small" mute>Pieces of all items together</Text>
          <BarChart
            label="Pieces sold on each day"
            height={120}
            format={String}
            bars={soldEachDay(movements, today, CHART_DAYS).map(({ day, sold }) => ({ label: shortWeekday(day), value: sold }))}
          />
        </Card>
      ) : null}

      {soon.length ? (
        <Card title="Empty within a week">
          {soon.map(({ item, lasts }) => (
            <ListRow key={item.id} title={item.name} detail={`${item.quantity} left, enough for about ${lasts} ${lasts === 1 ? 'day' : 'days'}`} arrow accessibilityLabel={`Open ${item.name}, almost empty`} onPress={() => open(item.id)} />
          ))}
        </Card>
      ) : null}

      {best.length ? (
        <Card title="Best sellers" style={{ gap: space.l }}>
          <Text variant="small" mute>{`Pieces in the last ${PERIOD} days`}</Text>
          {best.map(({ item, sold }) => (
            <View key={item.id} testID="best" style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', gap: space.s }}>
                <Text variant="strong" numberOfLines={1} style={{ flex: 1 }}>{item.name}</Text>
                <Text variant="small" mute>{sold}</Text>
              </View>
              <Meter label={`Sales of ${item.name}`} value={sold} limit={best[0]!.sold} color={colors.link} />
            </View>
          ))}
        </Card>
      ) : (
        <EmptyState icon={ChartColumn} title="No sales yet" text="Tap minus when something is sold. Then your best sellers appear here." />
      )}

      {best.length && still.length ? (
        <Card title="Standing still">
          <Text variant="small" mute>{`Nothing sold in ${PERIOD} days`}</Text>
          {still.map(({ item }) => (
            <ListRow
              key={item.id}
              title={item.name}
              detail={`${item.quantity} on the shelf${item.cost ? `, ${formatRupees(stockValue([item]))}` : ''}`}
              trailing={<Button small kind="quiet" label="Open" accessibilityLabel={`Open ${item.name}, standing still`} onPress={() => open(item.id)} />}
            />
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}
