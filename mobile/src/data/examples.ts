type Example = {
  name: string;
  quantity: number;
  minimum: number;
  cost: number;
  category: string;
  /** Sold `sells` pieces on every `every`-th day. 0: never. */
  every: number;
  sells: number;
  /** Days ago and pieces. */
  arrivals: [number, number][];
};

const ITEMS: Example[] = [
  { name: 'Basmati rice 5 kg', quantity: 18, minimum: 10, cost: 1650, category: 'Groceries', every: 3, sells: 2, arrivals: [[16, 20]] },
  { name: 'Cooking oil 1 L', quantity: 4, minimum: 12, cost: 540, category: 'Groceries', every: 2, sells: 3, arrivals: [[19, 24]] },
  { name: 'Tea 200 g', quantity: 26, minimum: 15, cost: 420, category: 'Groceries', every: 2, sells: 2, arrivals: [[9, 24]] },
  { name: 'Sugar 1 kg', quantity: 7, minimum: 20, cost: 150, category: 'Groceries', every: 1, sells: 3, arrivals: [[21, 40], [12, 30]] },
  { name: 'Soap bar', quantity: 31, minimum: 12, cost: 90, category: 'Household', every: 2, sells: 1, arrivals: [[14, 24]] },
  { name: 'Biscuits', quantity: 40, minimum: 24, cost: 45, category: 'Snacks', every: 1, sells: 4, arrivals: [[17, 48], [6, 48]] },
  { name: 'Shoe polish', quantity: 14, minimum: 6, cost: 180, category: 'Household', every: 0, sells: 0, arrivals: [] },
];
const DAYS = 28;

const at = (daysAgo: number, time: string) => `date('now', 'localtime', '-${daysAgo} days') || 'T${time}'`;

/** The movements of one item. The first count is what was there before all of them. */
function history(item: Example, id: number): string[] {
  const rows: { daysAgo: number; order: number; sql: string; change: number }[] = [];
  for (let daysAgo = DAYS; item.every && daysAgo >= 1; daysAgo -= item.every) {
    rows.push({ daysAgo, order: 1, change: -item.sells, sql: `(${id}, 'sale', ${-item.sells}, ${at(daysAgo, '18:30')})` });
  }
  for (const [daysAgo, pieces] of item.arrivals) rows.push({ daysAgo, order: 0, change: pieces, sql: `(${id}, 'arrival', ${pieces}, ${at(daysAgo, '10:15')})` });
  const start = item.quantity - rows.reduce((sum, { change }) => sum + change, 0);
  return [
    `(${id}, 'count', ${start}, ${at(DAYS + 6, '09:00')})`,
    ...rows.sort((a, b) => b.daysAgo - a.daysAgo || a.order - b.order).map(({ sql }) => sql),
  ];
}

/** Invented items for a look around. The days count back from today, so the overview is never empty. */
export const EXAMPLES = `
  DELETE FROM movements;
  DELETE FROM items;
  INSERT INTO items (id, name, quantity, minimum, cost, category) VALUES
    ${ITEMS.map((item, index) => `(${index + 1}, '${item.name}', ${item.quantity}, ${item.minimum}, ${item.cost}, '${item.category}')`).join(',\n    ')};
  INSERT INTO movements (item_id, kind, change, at) VALUES
    ${ITEMS.flatMap((item, index) => history(item, index + 1)).join(',\n    ')};
  INSERT INTO settings (id, examples) VALUES (1, 1);
`;
