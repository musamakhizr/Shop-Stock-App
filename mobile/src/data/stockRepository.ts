import type { SQLiteDatabase } from 'expo-sqlite';

import type { StockItem } from '../domain/stock';

export function listItems(db: SQLiteDatabase): Promise<StockItem[]> {
  return db.getAllAsync<StockItem>('SELECT id, name, quantity, minimum FROM items ORDER BY id');
}

/** Returns false when an item with this name is already in the list. */
export async function addItem(db: SQLiteDatabase, item: Omit<StockItem, 'id'>): Promise<boolean> {
  const { changes } = await db.runAsync(
    'INSERT INTO items (name, quantity, minimum) VALUES (?, ?, ?) ON CONFLICT (name) DO NOTHING',
    item.name,
    item.quantity,
    item.minimum,
  );
  return changes > 0;
}

/** Adds to or takes from the stock. It stops at zero. */
export async function changeQuantity(db: SQLiteDatabase, id: number, change: number): Promise<void> {
  await db.runAsync('UPDATE items SET quantity = MAX(0, quantity + ?) WHERE id = ?', change, id);
}

export async function removeItem(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM items WHERE id = ?', id);
}

/** Puts a removed item back in the same place, unless the name was added again meanwhile. */
export async function restoreItem(db: SQLiteDatabase, item: StockItem): Promise<void> {
  await db.runAsync(
    'INSERT INTO items (id, name, quantity, minimum) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING',
    item.id,
    item.name,
    item.quantity,
    item.minimum,
  );
}
