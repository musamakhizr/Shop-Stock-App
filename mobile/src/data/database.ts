import type { SQLiteDatabase } from 'expo-sqlite';

import { migrate } from '../kit/data/database';
import { EXAMPLES } from './examples';

export const DATABASE_NAME = 'shop-stock.db';

/**
 * Each entry moves the database one version up. Never edit an entry that has shipped: add a new one.
 */
const MIGRATIONS = [
  `CREATE TABLE items (
     -- AUTOINCREMENT: the id of a removed row is never given away, so Undo can use it again.
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     name TEXT NOT NULL COLLATE NOCASE UNIQUE,
     quantity INTEGER NOT NULL CHECK (quantity >= 0),
     minimum INTEGER NOT NULL CHECK (minimum >= 0)
   );

   -- Examples, so the first screen is not empty.
   INSERT INTO items (name, quantity, minimum) VALUES
     ('Basmati rice 5 kg', 18, 10),
     ('Cooking oil 1 L', 4, 12),
     ('Tea 200 g', 26, 15),
     ('Sugar 1 kg', 7, 20),
     ('Soap bar', 31, 12);`,

  // Version 2 keeps every change. What was in stock becomes the first count of each item.
  `ALTER TABLE items ADD COLUMN cost INTEGER NOT NULL DEFAULT 0 CHECK (cost >= 0);
   ALTER TABLE items ADD COLUMN category TEXT NOT NULL DEFAULT '';
   -- Pieces that were ordered and have not arrived yet.
   ALTER TABLE items ADD COLUMN ordered INTEGER NOT NULL DEFAULT 0 CHECK (ordered >= 0);
   CREATE TABLE movements (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     item_id INTEGER NOT NULL REFERENCES items (id) ON DELETE CASCADE,
     kind TEXT NOT NULL CHECK (kind IN ('sale', 'arrival', 'count')),
     change INTEGER NOT NULL CHECK (change <> 0),
     at TEXT NOT NULL,
     tapped INTEGER NOT NULL DEFAULT 0 CHECK (tapped IN (0, 1))
   );
   CREATE INDEX movements_of_item ON movements (item_id);
   INSERT INTO movements (item_id, kind, change, at)
     SELECT id, 'count', quantity, strftime('%Y-%m-%dT%H:%M', 'now', 'localtime') FROM items WHERE quantity > 0 ORDER BY id;

   -- One row at most. No row means: nothing was set yet.
   CREATE TABLE settings (
     id INTEGER PRIMARY KEY CHECK (id = 1),
     shop TEXT NOT NULL DEFAULT '',
     supplier TEXT NOT NULL DEFAULT '',
     -- 1 while the app holds nothing but the invented examples.
     examples INTEGER NOT NULL DEFAULT 0 CHECK (examples IN (0, 1))
   );`,
];

/** What the person has written, parents before children. For backup, restore and delete. */
export const TABLES = ['items', 'movements', 'settings'];

export async function prepareDatabase(db: SQLiteDatabase): Promise<void> {
  const version = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  await migrate(db, MIGRATIONS);
  // Only a new installation gets examples. Whoever used version 1 keeps exactly what they had.
  if (!version?.user_version) await db.withTransactionAsync(() => db.execAsync(EXAMPLES));
}
