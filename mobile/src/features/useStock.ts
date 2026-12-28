import * as repository from '../data/stockRepository';
import type { StockItem } from '../domain/stock';
import { timeText } from '../domain/movements';
import { useToast } from '../kit/components/Feedback';
import { useToday } from '../kit/useToday';
import { useData } from '../store';

export function useStock() {
  const { data, change } = useData();
  const today = useToday();
  const toast = useToast();

  /** Changes the stock, says so, and offers to take it back. */
  async function move(movements: { item: StockItem; kind: 'sale' | 'arrival' | 'count'; change: number }[], text: string) {
    let moved: repository.Moved | null = null;
    const at = timeText(new Date());
    const done = await change(async (db) => {
      moved = await repository.addMovements(db, movements.map(({ item, kind, change: pieces }) => ({ itemId: item.id, kind, change: pieces, at })));
    });
    if (!done || !moved) return;
    const undo = moved;
    toast({ text, action: { label: 'Undo', onPress: () => void change((db) => repository.undoMovements(db, undo)) } });
  }

  function tap(item: StockItem, pieces: 1 | -1) {
    void change((db) => repository.tap(db, item.id, pieces, timeText(new Date())));
  }

  return { ...data, today, change, move, tap };
}
