import { dayOf, dayTitle, shiftDays, type Day } from '../kit/logic/calendar';
import type { StockItem } from './stock';

export type Kind = 'sale' | 'arrival' | 'count';

export type Movement = {
  id: number;
  itemId: number;
  kind: Kind;
  /** Below zero: it left the shelf. */
  change: number;
  /** Local time, like "2026-12-28T14:05". */
  at: string;
  /** Made with the plus and minus buttons, so the next tap may join it. */
  tapped: boolean;
};

export function timeText(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${dayOf(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const dayOfMovement = (movement: Pick<Movement, 'at'>): Day => movement.at.slice(0, 10);

const JOIN_MINUTES = 5;

/**
 * Eight taps on the minus button are one sale of eight, not eight lines in the history. A tap on the other button
 * takes one back. Gives the new change for the last movement, or null when the tap starts a movement of its own.
 */
export function joinTap(last: Movement | null, change: number, at: string): number | null {
  if (!last?.tapped) return null;
  const minutes = (Date.parse(at) - Date.parse(last.at)) / 60_000;
  return minutes >= 0 && minutes <= JOIN_MINUTES ? last.change + change : null;
}

/** `text` as it was typed. */
export function moveProblem(kind: Kind, amount: number, text: string, item: Pick<StockItem, 'quantity'>): string | null {
  if (kind === 'count') return text.trim() ? null : 'Please write how many there are.';
  if (!(amount > 0)) return 'Please write a number.';
  if (kind === 'sale' && amount > item.quantity) return item.quantity ? `Only ${item.quantity} are left.` : 'Nothing is left.';
  return null;
}

/** What a number in the form means for the stock. */
export function changeOf(kind: Kind, amount: number, item: Pick<StockItem, 'quantity'>): number {
  if (kind === 'count') return amount - item.quantity;
  return kind === 'sale' ? -amount : amount;
}

export type MovementWithStock = Movement & { /** What was on the shelf afterwards. */ after: number };
type DayGroup = { day: Day; movements: MovementWithStock[] };

/** The history of one item, the newest first. `movements` must be in that order already. */
export function groupByDay(quantity: number, movements: Movement[]): DayGroup[] {
  let after = quantity;
  const groups: DayGroup[] = [];
  for (const movement of movements) {
    const row = { ...movement, after };
    const day = dayOfMovement(movement);
    const group = groups.at(-1);
    if (group?.day === day) group.movements.push(row);
    else groups.push({ day, movements: [row] });
    after -= movement.change;
  }
  return groups;
}

/** The year is only said when it is another one. */
export function dayWords(day: Day, today: Day): string {
  if (day === today) return 'Today';
  if (day === shiftDays(today, -1)) return 'Yesterday';
  return day.slice(0, 4) === today.slice(0, 4) ? dayTitle(day).slice(0, -5) : dayTitle(day);
}

/** "Mon", for the columns of a chart. */
export function shortWeekday(day: Day): string {
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(`${day}T00:00:00Z`).getUTCDay()]!;
}

const soldIn = (movement: Movement) => (movement.kind === 'sale' ? -movement.change : 0);

/** Pieces sold on each of the last days, today last. */
export function soldEachDay(movements: Movement[], today: Day, days: number): { day: Day; sold: number }[] {
  const sums = new Map<Day, number>();
  for (const movement of movements) sums.set(dayOfMovement(movement), (sums.get(dayOfMovement(movement)) ?? 0) + soldIn(movement));
  return Array.from({ length: days }, (_, index) => {
    const day = shiftDays(today, index - days + 1);
    return { day, sold: sums.get(day) ?? 0 };
  });
}

/** So many days count for "best sellers", "slow" and "enough for". */
export const PERIOD = 30;

type ItemSales = { item: StockItem; sold: number; /** Days until the shelf is empty at this speed. null: nothing was sold. */ lasts: number | null };

/** What was sold in the last 30 days, the best seller first. */
export function salesByItem(items: StockItem[], movements: Movement[], today: Day): ItemSales[] {
  const from = shiftDays(today, 1 - PERIOD);
  const sold = new Map<number, number>();
  for (const movement of movements) if (dayOfMovement(movement) >= from) sold.set(movement.itemId, (sold.get(movement.itemId) ?? 0) + soldIn(movement));
  return items
    .map((item) => {
      const count = sold.get(item.id) ?? 0;
      return { item, sold: count, lasts: count ? Math.floor(item.quantity / (count / PERIOD)) : null };
    })
    .sort((a, b) => b.sold - a.sold || a.item.name.localeCompare(b.item.name));
}
