import { categoriesOf, filterItems, isLow, itemProblem, itemsOnTheWay, itemsToOrder, orderHeadline, orderMessage, shelfLevel, sortByNeed, stockValue, suggestedOrder, valueByCategory, type StockItem } from '../stock';

const item = (id: number, name: string, quantity: number, minimum: number, cost = 0, category = '', ordered = 0): StockItem => ({ id, name, quantity, minimum, cost, category, ordered });
const items = [
  item(1, 'Basmati rice 5 kg', 18, 10, 1650, 'Groceries'),
  item(2, 'Cooking oil 1 L', 4, 12, 540, 'Groceries'),
  item(3, 'Sugar 1 kg', 7, 20, 150, 'Groceries'),
  item(4, 'Soap bar', 31, 12, 90, 'Household'),
  item(5, 'Batteries', 0, 0),
];
const names = (list: StockItem[]) => list.map(({ name }) => name);

test.each([
  [4, 12, true],
  [11, 12, true],
  [12, 12, false],
  [13, 12, false],
  [0, 0, false],
])('%d in stock with a minimum of %d: low is %s', (quantity, minimum, low) => {
  expect(isLow({ quantity, minimum })).toBe(low);
});

test('finds the items to order', () => {
  expect(names(itemsToOrder(items))).toEqual(['Cooking oil 1 L', 'Sugar 1 kg']);
  expect(itemsOnTheWay(items)).toEqual([]);
});

test('what is on the way is not ordered twice', () => {
  const waiting = items.map((other) => (other.id === 3 ? { ...other, ordered: 33 } : other));
  expect(names(itemsToOrder(waiting))).toEqual(['Cooking oil 1 L']);
  expect(names(itemsOnTheWay(waiting))).toEqual(['Sugar 1 kg']);
});

test('the headline counts in good English', () => {
  expect(orderHeadline(0)).toBe('Nothing to order today');
  expect(orderHeadline(1)).toBe('1 item to order today');
  expect(orderHeadline(2)).toBe('2 items to order today');
});

test('the bar stays between empty and full', () => {
  expect(shelfLevel({ quantity: 0, minimum: 10 })).toBe(0);
  expect(shelfLevel({ quantity: 10, minimum: 10 })).toBe(0.5);
  expect(shelfLevel({ quantity: 99, minimum: 10 })).toBe(1);
  expect(shelfLevel({ quantity: 0, minimum: 0 })).toBe(0);
  expect(shelfLevel({ quantity: 3, minimum: 0 })).toBe(1);
});

test('an order fills the shelf up to twice the minimum', () => {
  expect(suggestedOrder({ quantity: 7, minimum: 20 })).toBe(33);
  expect(suggestedOrder({ quantity: 50, minimum: 20 })).toBe(1);
});

test('the emptiest shelf comes first, then the others by name', () => {
  expect(names(sortByNeed(items))).toEqual(['Cooking oil 1 L', 'Sugar 1 kg', 'Basmati rice 5 kg', 'Batteries', 'Soap bar']);
});

test('filters by level and category, and searches without capitals', () => {
  expect(names(filterItems(items, 'low', '', ''))).toEqual(['Cooking oil 1 L', 'Sugar 1 kg']);
  expect(names(filterItems(items, 'enough', 'Groceries', ''))).toEqual(['Basmati rice 5 kg']);
  expect(names(filterItems(items, 'all', '', ' HOUSE '))).toEqual(['Soap bar']);
  expect(categoriesOf(items)).toEqual(['Groceries', 'Household']);
});

test('adds up the value of the stock', () => {
  expect(stockValue(items)).toBe(18 * 1650 + 4 * 540 + 7 * 150 + 31 * 90);
  expect(valueByCategory(items)).toEqual([{ label: 'Groceries', value: 32910 }, { label: 'Household', value: 2790 }]);
  expect(valueByCategory([item(1, 'Tea', 2, 0, 5)])).toEqual([{ label: 'Other', value: 10 }]);
});

test('the order message has one line for each item, and the shop at the end', () => {
  expect(orderMessage([{ item: items[2]!, amount: 33 }], 'Noor General Store')).toBe(
    'Assalam o alaikum! We need to order:\n- Sugar 1 kg: 33\nPlease tell me the price and the delivery day.\nNoor General Store',
  );
  expect(orderMessage([], '').split('\n')).toHaveLength(2);
});

test('an item needs a name, a quantity and a minimum, and a name is used once', () => {
  const draft = { name: 'Milk', quantity: '1', minimum: '5' };
  expect(itemProblem(draft, items)).toBeNull();
  expect(itemProblem({ ...draft, quantity: '0', minimum: '0' }, items)).toBeNull();
  expect(itemProblem({ ...draft, name: ' ' }, items)?.field).toBe('name');
  expect(itemProblem({ ...draft, name: 'soap BAR ' }, items)?.text).toBe('Soap bar is already in the list.');
  expect(itemProblem({ ...draft, quantity: '' }, items)?.field).toBe('quantity');
  expect(itemProblem({ ...draft, quantity: null }, items)).toBeNull();
  expect(itemProblem({ ...draft, minimum: '' }, items)?.field).toBe('minimum');
});
