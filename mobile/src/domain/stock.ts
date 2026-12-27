export type StockItem = { id: number; name: string; quantity: number; minimum: number };

type Level = Pick<StockItem, 'quantity' | 'minimum'>;

/** Exactly the minimum is still enough. */
export function isLow(item: Level): boolean {
  return item.quantity < item.minimum;
}

export function itemsToOrder<T extends Level>(items: T[]): T[] {
  return items.filter(isLow);
}

/** How full the bar is, from 0 to 1. Twice the minimum counts as a full shelf. */
export function shelfLevel(item: Level): number {
  if (item.minimum === 0) return item.quantity > 0 ? 1 : 0;
  return Math.min(1, item.quantity / (item.minimum * 2));
}

export function orderHeadline(count: number): string {
  if (count === 0) return 'Nothing to order today';
  return `${count} ${count === 1 ? 'item' : 'items'} to order today`;
}

/** One message for the supplier with every low item. */
export function orderMessage(low: Omit<StockItem, 'id'>[]): string {
  const lines = low.map((item) => `- ${item.name} (${item.quantity} left, we keep ${item.minimum})`);
  return ['Assalam o alaikum! We need to order:', ...lines, 'Please tell me the price and the delivery day.'].join('\n');
}
