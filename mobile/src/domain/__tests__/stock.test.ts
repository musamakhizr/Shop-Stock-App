import { isLow, itemsToOrder, orderHeadline, orderMessage, shelfLevel } from '../stock';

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
  const items = [
    { id: 1, name: 'Basmati rice 5 kg', quantity: 18, minimum: 10 },
    { id: 2, name: 'Cooking oil 1 L', quantity: 4, minimum: 12 },
    { id: 3, name: 'Sugar 1 kg', quantity: 7, minimum: 20 },
  ];
  expect(itemsToOrder(items).map((item) => item.name)).toEqual(['Cooking oil 1 L', 'Sugar 1 kg']);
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

test('the order message has one line for each item', () => {
  const message = orderMessage([{ name: 'Sugar 1 kg', quantity: 7, minimum: 20 }]);
  expect(message).toContain('- Sugar 1 kg (7 left, we keep 20)');
  expect(message.split('\n')).toHaveLength(3);
});
