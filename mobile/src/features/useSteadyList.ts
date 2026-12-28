import { useState } from 'react';

import type { StockItem } from '../domain/stock';

/**
 * Keeps the rows where they are while someone taps plus and minus. Without this an item would jump away under the
 * thumb as soon as it is above its minimum. The list is picked again when `key` changes, or when items come or go.
 */
export function useSteadyList(items: StockItem[], pick: (items: StockItem[]) => StockItem[], key: string): StockItem[] {
  const now = `${key}|${items.map(({ id }) => id).join()}`;
  const [kept, setKept] = useState(() => ({ key: now, ids: pick(items).map(({ id }) => id) }));
  let { ids } = kept;
  if (kept.key !== now) {
    ids = pick(items).map(({ id }) => id);
    setKept({ key: now, ids });
  }
  return ids.flatMap((id) => items.find((item) => item.id === id) ?? []);
}
