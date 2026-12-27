import type { SQLiteDatabase } from 'expo-sqlite';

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
];

export async function prepareDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = ON');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  for (let version = row?.user_version ?? 0; version < MIGRATIONS.length; version++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(MIGRATIONS[version]!);
      await db.execAsync(`PRAGMA user_version = ${version + 1}`);
    });
  }
}
