import { changeOf, dayWords, groupByDay, joinTap, moveProblem, salesByItem, shortWeekday, soldEachDay, timeText, type Movement } from '../movements';

const TODAY = '2026-12-28';
const move = (id: number, kind: Movement['kind'], change: number, at: string, itemId = 1, tapped = false): Movement => ({ id, itemId, kind, change, at, tapped });

test('writes the local time', () => {
  expect(timeText(new Date(2026, 11, 8, 9, 5))).toBe('2026-12-08T09:05');
});

test('taps within five minutes become one movement', () => {
  const last = move(1, 'sale', -3, '2026-12-28T10:00', 1, true);
  expect(joinTap(last, -1, '2026-12-28T10:04')).toBe(-4);
  expect(joinTap(last, 1, '2026-12-28T10:05')).toBe(-2);
  expect(joinTap(last, -1, '2026-12-28T10:06')).toBeNull();
  expect(joinTap(last, -1, '2026-12-28T09:00')).toBeNull(); // the clock was set back
  expect(joinTap({ ...last, tapped: false }, -1, '2026-12-28T10:01')).toBeNull();
  expect(joinTap(null, -1, '2026-12-28T10:01')).toBeNull();
});

test('nobody can sell more than there is', () => {
  expect(moveProblem('sale', 4, '4', { quantity: 4 })).toBeNull();
  expect(moveProblem('sale', 5, '5', { quantity: 4 })).toBe('Only 4 are left.');
  expect(moveProblem('sale', 1, '1', { quantity: 0 })).toBe('Nothing is left.');
  expect(moveProblem('arrival', 0, '', { quantity: 4 })).toBe('Please write a number.');
  expect(moveProblem('count', 0, '', { quantity: 4 })).not.toBeNull();
  expect(moveProblem('count', 0, '0', { quantity: 4 })).toBeNull();
});

test('a count sets the number, a sale takes away', () => {
  expect(changeOf('count', 9, { quantity: 12 })).toBe(-3);
  expect(changeOf('sale', 9, { quantity: 12 })).toBe(-9);
  expect(changeOf('arrival', 9, { quantity: 12 })).toBe(9);
});

test('the history shows what was on the shelf after each movement', () => {
  const groups = groupByDay(26, [move(3, 'sale', -4, '2026-12-28T18:00'), move(2, 'arrival', 24, '2026-12-28T09:00'), move(1, 'count', 6, '2026-12-20T09:00')]);
  expect(groups.map(({ day, movements }) => [day, movements.map(({ after }) => after)])).toEqual([['2026-12-28', [26, 30]], ['2026-12-20', [6]]]);
  expect(shortWeekday(TODAY)).toBe('Mon');
  expect(dayWords(TODAY, TODAY)).toBe('Today');
  expect(dayWords('2026-12-27', TODAY)).toBe('Yesterday');
  expect(dayWords('2026-12-08', TODAY)).toBe('8 Dec');
  expect(dayWords('2025-12-08', TODAY)).toBe('8 Dec 2025');
});

const movements = [
  move(1, 'count', 50, '2026-12-01T09:00'),
  move(2, 'sale', -99, '2026-11-28T09:00'),
  move(3, 'sale', -10, '2026-12-26T09:00'),
  move(4, 'sale', -5, '2026-12-28T09:00'),
  move(5, 'count', -2, '2026-12-28T10:00'),
  move(6, 'sale', -3, '2026-12-28T10:00', 2),
];

test('only sales count as sold', () => {
  expect(soldEachDay(movements, TODAY, 3)).toEqual([{ day: '2026-12-26', sold: 10 }, { day: '2026-12-27', sold: 0 }, { day: '2026-12-28', sold: 8 }]);
});

test('the best seller comes first, with the days until the shelf is empty', () => {
  const item = (id: number, quantity: number) => ({ id, name: `Item ${id}`, quantity, minimum: 0, cost: 0, category: '', ordered: 0 });
  expect(salesByItem([item(3, 9), item(2, 1), item(1, 33)], movements, TODAY).map(({ item: { id }, sold, lasts }) => [id, sold, lasts])).toEqual([
    [1, 15, 66],
    [2, 3, 10],
    [3, 0, null],
  ]);
});
