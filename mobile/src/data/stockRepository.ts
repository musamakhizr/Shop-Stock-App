import type { SQLiteDatabase } from 'expo-sqlite';

import { joinTap, type Kind, type Movement } from '../domain/movements';
import type { StockItem } from '../domain/stock';

export type Settings = { shop: string; /** The WhatsApp number of the supplier, as it was typed. */ supplier: string };
export type Shop = Settings & { items: StockItem[]; /** The newest first. */ movements: Movement[]; onlyExamples: boolean };

export async function loadShop(db: SQLiteDatabase): Promise<Shop> {
  const settings = await db.getFirstAsync<Settings & { examples: number }>('SELECT shop, supplier, examples FROM settings');
  return {
    items: await db.getAllAsync<StockItem>('SELECT id, name, quantity, minimum, cost, category, ordered FROM items ORDER BY id'),
    movements: (await db.getAllAsync<Row>(`${MOVEMENT} ORDER BY at DESC, id DESC`)).map(toMovement),
    shop: settings?.shop ?? '',
    supplier: settings?.supplier ?? '',
    onlyExamples: settings?.examples === 1,
  };
}

const MOVEMENT = 'SELECT id, item_id AS itemId, kind, change, at, tapped FROM movements';
type Row = Omit<Movement, 'tapped'> & { tapped: number };
const toMovement = (row: Row): Movement => ({ ...row, tapped: row.tapped === 1 });

type NewMovement = { itemId: number; kind: Kind; change: number; at: string; tapped?: boolean };

/**
 * The one way in which a quantity changes: the movement and the new number are saved together.
 * Never call it outside of a transaction. Gives null when there is nothing to move, for example a sale from an empty shelf.
 */
async function insertMovement(db: SQLiteDatabase, { itemId, kind, change, at, tapped = false }: NewMovement): Promise<number | null> {
  const item = await db.getFirstAsync<{ quantity: number }>('SELECT quantity FROM items WHERE id = ?', itemId);
  if (!item) return null;
  const possible = Math.max(-item.quantity, change);
  if (possible === 0) return null;
  await db.runAsync('UPDATE items SET quantity = quantity + ? WHERE id = ?', possible, itemId);
  const result = await db.runAsync('INSERT INTO movements (item_id, kind, change, at, tapped) VALUES (?, ?, ?, ?, ?)', itemId, kind, possible, at, tapped ? 1 : 0);
  return result.lastInsertRowId;
}

/** What is needed to take a change back. */
export type Moved = { movements: number[]; ordered: Pick<StockItem, 'id' | 'ordered'>[] };

/** One change from a form, or a whole delivery. What arrives is no longer on the way. */
export async function addMovements(db: SQLiteDatabase, movements: NewMovement[]): Promise<Moved> {
  const moved: Moved = { movements: [], ordered: [] };
  await db.withTransactionAsync(async () => {
    for (const movement of movements) {
      const id = await insertMovement(db, movement);
      if (id === null) continue;
      moved.movements.push(id);
      if (movement.kind !== 'arrival') continue;
      const before = await db.getFirstAsync<{ id: number; ordered: number }>('SELECT id, ordered FROM items WHERE id = ? AND ordered > 0', movement.itemId);
      if (before) moved.ordered.push(before);
      await db.runAsync('UPDATE items SET ordered = MAX(0, ordered - ?) WHERE id = ?', movement.change, movement.itemId);
    }
  });
  return moved;
}

/** Takes a change back, as far as the shelf allows. */
export async function undoMovements(db: SQLiteDatabase, moved: Moved): Promise<void> {
  await db.withTransactionAsync(async () => {
    for (const id of moved.movements) {
      await db.runAsync('UPDATE items SET quantity = MAX(0, quantity - (SELECT change FROM movements WHERE id = ?)) WHERE id = (SELECT item_id FROM movements WHERE id = ?)', id, id);
      await db.runAsync('DELETE FROM movements WHERE id = ?', id);
    }
    for (const { id, ordered } of moved.ordered) await db.runAsync('UPDATE items SET ordered = ? WHERE id = ?', ordered, id);
  });
}

/** Remembers what is on the way. 0: nothing any more. */
export async function setOrdered(db: SQLiteDatabase, orders: Pick<StockItem, 'id' | 'ordered'>[]): Promise<void> {
  await db.withTransactionAsync(async () => {
    for (const { id, ordered } of orders) await db.runAsync('UPDATE items SET ordered = ? WHERE id = ?', ordered, id);
  });
}

/** One tap on plus or minus. It stops at zero, and joins the taps just before it. */
export async function tap(db: SQLiteDatabase, itemId: number, change: 1 | -1, at: string): Promise<void> {
  await db.withTransactionAsync(async () => {
    const item = await db.getFirstAsync<{ quantity: number }>('SELECT quantity FROM items WHERE id = ?', itemId);
    if (!item || item.quantity + change < 0) return;
    const row = await db.getFirstAsync<Row>(`${MOVEMENT} WHERE item_id = ? ORDER BY at DESC, id DESC LIMIT 1`, itemId);
    const joined = joinTap(row && toMovement(row), change, at);
    if (joined === null) {
      await insertMovement(db, { itemId, kind: change < 0 ? 'sale' : 'arrival', change, at, tapped: true });
      return;
    }
    await db.runAsync('UPDATE items SET quantity = quantity + ? WHERE id = ?', change, itemId);
    if (joined === 0) await db.runAsync('DELETE FROM movements WHERE id = ?', row!.id);
    else await db.runAsync('UPDATE movements SET change = ?, kind = ?, at = ? WHERE id = ?', joined, joined < 0 ? 'sale' : 'arrival', at, row!.id);
  });
}

export async function addItem(db: SQLiteDatabase, { name, quantity, minimum, cost, category }: Omit<StockItem, 'id' | 'ordered'>, at: string): Promise<void> {
  await db.withTransactionAsync(async () => {
    const { lastInsertRowId } = await db.runAsync('INSERT INTO items (name, quantity, minimum, cost, category) VALUES (?, 0, ?, ?, ?)', name, minimum, cost, category);
    await insertMovement(db, { itemId: lastInsertRowId, kind: 'count', change: quantity, at });
  });
}

/** Everything except the quantity, which only changes with a movement. */
export async function updateItem(db: SQLiteDatabase, { id, name, minimum, cost, category }: Omit<StockItem, 'quantity' | 'ordered'>): Promise<void> {
  await db.runAsync('UPDATE items SET name = ?, minimum = ?, cost = ?, category = ? WHERE id = ?', name, minimum, cost, category, id);
}

/** Its history goes with it. */
export async function removeItem(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM items WHERE id = ?', id);
}

/** Puts a removed item back in the same place with its history, unless the name was added again meanwhile. */
export async function restoreItem(db: SQLiteDatabase, item: StockItem, movements: Movement[]): Promise<void> {
  await db.withTransactionAsync(async () => {
    const { changes } = await db.runAsync(
      'INSERT INTO items (id, name, quantity, minimum, cost, category, ordered) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING',
      item.id,
      item.name,
      item.quantity,
      item.minimum,
      item.cost,
      item.category,
      item.ordered,
    );
    if (!changes) return;
    for (const { id, itemId, kind, change, at, tapped } of movements) {
      await db.runAsync('INSERT INTO movements (id, item_id, kind, change, at, tapped) VALUES (?, ?, ?, ?, ?, ?)', id, itemId, kind, change, at, tapped ? 1 : 0);
    }
  });
}

export async function saveSettings(db: SQLiteDatabase, { shop, supplier }: Settings): Promise<void> {
  await db.runAsync('INSERT INTO settings (id, shop, supplier) VALUES (1, ?, ?) ON CONFLICT (id) DO UPDATE SET shop = excluded.shop, supplier = excluded.supplier', shop, supplier);
}
