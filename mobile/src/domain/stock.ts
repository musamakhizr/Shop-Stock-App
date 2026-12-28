export type StockItem = {
  id: number;
  name: string;
  quantity: number;
  minimum: number;
  /** What one piece costs you, in whole rupees. 0: not known. */
  cost: number;
  /** Empty: none. */
  category: string;
  /** Pieces that were ordered and have not arrived yet. */
  ordered: number;
};

type Level = Pick<StockItem, 'quantity' | 'minimum'>;

/** Exactly the minimum is still enough. */
export function isLow(item: Level): boolean {
  return item.quantity < item.minimum;
}

/** What is on the way already does not have to be ordered again. */
export function itemsToOrder<T extends Level & Pick<StockItem, 'ordered'>>(items: T[]): T[] {
  return items.filter((item) => isLow(item) && !item.ordered);
}

export function itemsOnTheWay<T extends Pick<StockItem, 'ordered'>>(items: T[]): T[] {
  return items.filter(({ ordered }) => ordered > 0);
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

/** Fills the shelf up to twice the minimum. */
export function suggestedOrder(item: Level): number {
  return Math.max(1, item.minimum * 2 - item.quantity);
}

export type Filter = 'all' | 'low' | 'enough';

export function filterItems(items: StockItem[], filter: Filter, category: string, search: string): StockItem[] {
  const words = search.trim().toLowerCase();
  return items.filter((item) => {
    const fits = filter === 'all' || isLow(item) === (filter === 'low');
    return fits && (!category || item.category === category) && `${item.name} ${item.category}`.toLowerCase().includes(words);
  });
}

/** What is low comes first, the emptiest at the top. Everything else by name. */
export function sortByNeed(items: StockItem[]): StockItem[] {
  return [...items].sort((a, b) => {
    if (isLow(a) !== isLow(b)) return isLow(a) ? -1 : 1;
    return (isLow(a) ? shelfLevel(a) - shelfLevel(b) : 0) || a.name.localeCompare(b.name);
  });
}

/** Each category once, in the order of the alphabet. */
export function categoriesOf(items: Pick<StockItem, 'category'>[]): string[] {
  return [...new Set(items.map(({ category }) => category).filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

export function stockValue(items: Pick<StockItem, 'quantity' | 'cost'>[]): number {
  return items.reduce((sum, { quantity, cost }) => sum + quantity * cost, 0);
}

export function valueByCategory(items: StockItem[]): { label: string; value: number }[] {
  return ['', ...categoriesOf(items)]
    .map((category) => ({ label: category || 'Other', value: stockValue(items.filter((item) => item.category === category)) }))
    .filter(({ value }) => value > 0)
    .sort((a, b) => b.value - a.value);
}

type OrderLine = { item: StockItem; amount: number };

/** One message for the supplier with every item and how many to bring. */
export function orderMessage(lines: OrderLine[], shop: string): string {
  const list = lines.map(({ item, amount }) => `- ${item.name}: ${amount}`);
  return ['Assalam o alaikum! We need to order:', ...list, 'Please tell me the price and the delivery day.', shop.trim()].filter(Boolean).join('\n');
}

type ItemProblem = { field: 'name' | 'quantity' | 'minimum'; text: string };

/** The texts as they were typed. A number may be 0, but it must be there. */
export function itemProblem(draft: { name: string; quantity: string | null; minimum: string }, others: Pick<StockItem, 'name'>[]): ItemProblem | null {
  const name = draft.name.trim();
  if (!name) return { field: 'name', text: 'Please write a name.' };
  const same = others.find((other) => other.name.toLowerCase() === name.toLowerCase());
  if (same) return { field: 'name', text: `${same.name} is already in the list.` };
  if (draft.quantity !== null && !draft.quantity.trim()) return { field: 'quantity', text: 'Please write how many there are.' };
  if (!draft.minimum.trim()) return { field: 'minimum', text: 'Please write a minimum.' };
  return null;
}
